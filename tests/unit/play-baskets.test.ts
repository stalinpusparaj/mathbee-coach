import { describe, it, expect } from 'vitest';
import { playGame, playRounds } from '../../src/play';
import { basketsStart, finish, put, takeOut, type BasketsRound, type BasketsState } from '../../src/play/games/baskets';
import { t } from '../../src/i18n/i18n';

const g = playGame('baskets')!;
const TIERS = ['class1', 'advance'] as const;
const all = (tier: (typeof TIERS)[number], seeds = 150) => Array.from({ length: seeds }, (_, s) => playRounds(g, tier, s + 1) as BasketsRound[]);

/** Every distribution that fits all baskets, by plain counting in base 2 or 3 (not with the game's own search). */
function fits(r: BasketsRound): number[][] {
  const B = r.baskets.length;
  const out: number[][] = [];
  for (let code = 0; code < B ** r.fruits.length; code++) {
    const to = r.fruits.map((_, i) => Math.floor(code / B ** i) % B);
    const sums = r.baskets.map(() => 0);
    to.forEach((b, i) => { sums[b] += r.fruits[i]; });
    if (r.baskets.every((b, k) => sums[k] === b.max && (!b.of || to.every((x, i) => x !== k || r.fruits[i] % b.of! === 0)))) out.push(to);
  }
  return out;
}
const play = (r: BasketsRound, to: number[]) => to.reduce<BasketsState>((s, b) => { const n = put(r, s, b); if (!('held' in n)) throw new Error(t(n, 'en')); return n; }, basketsStart(r));

describe('Three Baskets', () => {
  for (const tier of TIERS) it(`${tier}: numbers, sizes and explanation agree, and every distribution that fits is accepted`, () => {
    for (const rounds of all(tier)) rounds.forEach((r, step) => {
      const sum = r.fruits.reduce((a, b) => a + b, 0);
      expect(r.baskets).toHaveLength(tier === 'class1' && step < 2 ? 2 : 3);
      expect(new Set(r.fruits).size).toBe(r.fruits.length);
      expect(r.baskets.reduce((a, b) => a + b.max, 0)).toBe(sum);
      const top = tier === 'class1' ? [10, 10, 10, 15, 15, 20][step] : [30, 50, 50, 80, 100, 90][step];
      for (const b of r.baskets) { expect(b.max).toBeLessThanOrEqual(top); expect(r.fruits).not.toContain(b.max); }
      expect(r.baskets.some((b) => b.of)).toBe(tier === 'advance' && step === 5);
      expect(r.prompt.k).toBe(r.baskets[0].of ? 'play.baskets.askOf' : 'play.baskets.ask');
      expect(r.why.p).toEqual({ baskets: r.baskets.map((b) => b.max).join(' + '), all: sum });
      const ways = fits(r);
      expect(ways.map(String)).toContain(String(r.solve.map((id) => Number(id.replace('basket-', '')))));
      for (const to of ways) {
        const end = play(r, to);
        expect(end.queue).toEqual([]);
        expect(end.held.map((h) => h.reduce((a, i) => a + r.fruits[i], 0))).toEqual(r.baskets.map((b) => b.max));
      }
    });
  });
  it('a fruit is refused exactly when it does not fit, and the words carry the right numbers', () => {
    const kinds = new Set<string>();
    for (const tier of TIERS) for (const rounds of all(tier, 60)) for (const r of rounds) {
      // everything into one basket until nothing more fits, for every basket
      for (let b = 0; b < r.baskets.length; b++) {
        let s = basketsStart(r);
        let sum = 0;
        while (s.queue.length) {
          const n = r.fruits[s.queue[0]];
          const { max, of } = r.baskets[b];
          const next = put(r, s, b);
          const ok = sum + n <= max && (!of || n % of === 0);
          expect('held' in next).toBe(ok);
          if ('held' in next) { s = next; sum += n; continue; }
          kinds.add(next.k);
          const p = next.p as Record<string, number>;
          expect(p.n).toBe(n);
          if (next.k === 'play.baskets.table') expect([p.k * p.of + p.rest, p.rest > 0 && p.rest < p.of]).toEqual([n, true]);
          else { expect(p.max).toBe(max); expect(sum + n).toBeGreaterThan(max); }
          if (next.k === 'play.baskets.heavy') expect([p.sum, p.all]).toEqual([sum, sum + n]);
          for (const lang of ['en', 'ta'] as const) expect(t(next, lang)).not.toMatch(/[{}]|undefined/);
          s = { ...s, queue: s.queue.slice(1) };
        }
      }
    }
    expect([...kinds].sort()).toEqual(['play.baskets.big', 'play.baskets.full', 'play.baskets.heavy', 'play.baskets.table']);
  });
  it('a fruit that is taken out is the next in hand, and from any muddle the baskets can still be filled', () => {
    for (const tier of TIERS) for (const rounds of all(tier, 40)) for (const r of rounds) {
      let s = basketsStart(r);
      // drop fruits into the first basket that takes them, until one is stuck or all are placed
      for (let go = true; go && s.queue.length;) {
        const next = r.baskets.map((_, b) => put(r, s, b)).find((x) => 'held' in x) as BasketsState | undefined;
        go = !!next;
        if (next) s = next;
      }
      for (const i of s.held.flat()) { s = takeOut(s, i); expect(s.queue[0]).toBe(i); }
      expect([...s.queue].sort()).toEqual(r.fruits.map((_, i) => i));
      const way = finish(r, s)!;
      for (const b of way) s = put(r, s, b) as BasketsState;
      expect(s.held.map((h) => h.reduce((a, i) => a + r.fruits[i], 0))).toEqual(r.baskets.map((b) => b.max));
    }
  });
});
