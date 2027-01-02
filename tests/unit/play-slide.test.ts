import { describe, it, expect } from 'vitest';
import { playGame, playRounds } from '../../src/play';
import { steps, type Gate, type SlideRound } from '../../src/play/games/slide';
import { t } from '../../src/i18n/i18n';

/** Ice Slide, worked out a second way: all routes at once, gate by gate, instead of one route after the other. */
const g = playGame('slide')!;
const TIERS = ['class1', 'advance'] as const;
const rounds = (tier: (typeof TIERS)[number], seed: number) => playRounds(g, tier, seed) as SlideRound[];
const after = (v: number, { op, n }: Gate) => ({ '+': v + n, '−': v - n, '×': Array.from({ length: n }, () => v).reduce((a, b) => a + b, 0) })[op];
/** Reads "6 + 2 = 8, 8 − 3 = 5" and does every sum again; gives the chain of numbers. */
const readSums = (text: string): number[] => {
  const sums = [...text.matchAll(/(\d+)\s([+−×])\s(\d+)\s=\s(\d+)/g)];
  const out = [Number(sums[0][1])];
  for (const [, a, op, n, e] of sums) { expect(Number(a)).toBe(out[out.length - 1]); expect(after(Number(a), { op: op as Gate['op'], n: Number(n) })).toBe(Number(e)); out.push(Number(e)); }
  return out;
};

describe('Ice Slide', () => {
  for (const tier of TIERS) it(`${tier}: numbers stay in range on every route, and the presses lead to the flag`, () => {
    const forks = new Set<number>();
    let two = 0;
    for (let seed = 1; seed <= 200; seed++) rounds(tier, seed).forEach((r, step) => {
      forks.add(r.forks.length);
      const max = tier === 'advance' ? 200 : step < 2 ? 10 : 20;
      let row = [r.start];
      for (const pair of r.forks) { row = row.flatMap((v) => pair.map((p) => after(v, p))); for (const v of row) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(max); } }
      const hits = row.filter((v) => v === r.flag).length;
      expect(hits).toBeGreaterThan(0);
      expect(hits).toBeLessThanOrEqual(2);
      if (hits === 2) two++;
      expect(r.why.k).toBe(hits === 2 ? 'play.slide.why2' : 'play.slide.why'); // never "the" way when there is another
      expect(new Set(row).size, 'there is something to miss').toBeGreaterThan(1);
      expect(r.solve.at(-1)).toBe('slide-go');
      const way = r.solve.slice(0, -1).map((id, i) => { const [, fork, side] = id.split('-').map(Number); expect(fork).toBe(i); return r.forks[i][side]; });
      expect(way).toHaveLength(r.forks.length);
      expect(way.reduce(after, r.start)).toBe(r.flag);
      for (const lang of ['en', 'ta'] as const) {
        const chain = readSums(t(r.why, lang));
        expect([chain[0], chain.at(-1), chain.length]).toEqual([r.start, r.flag, r.forks.length + 1]);
        const nums = t(r.prompt, lang).match(/\d+/g)!.map(Number);
        expect(nums).toEqual([r.start, r.flag, r.forks.length]);
        for (const h of r.hints) expect(t(h, lang)).not.toMatch(/[+−×=]/); // a hint never names a gate
      }
      if (tier === 'class1') expect(r.forks.flat().some((p) => p.op === '×')).toBe(false);
    });
    expect([...forks].sort()).toEqual(tier === 'advance' ? [3, 4] : [3]);
    expect(two, 'rounds with two ways exist').toBeGreaterThan(0);
  });

  it('a slide that misses tells the sums that were really made', () => {
    for (const tier of TIERS) for (let seed = 1; seed <= 150; seed++) for (const r of rounds(tier, seed)) {
      let missed = 0;
      for (let m = 0; m < 2 ** r.forks.length; m++) {
        const way = r.forks.map((f, i) => f[Math.floor(m / 2 ** i) % 2]);
        const chain = readSums(steps(r.start, way));
        expect(chain).toHaveLength(r.forks.length + 1);
        expect(chain.at(-1)).toBe(way.reduce(after, r.start));
        if (chain.at(-1) !== r.flag) missed++;
      }
      expect(missed).toBeGreaterThan(0);
    }
  });

  it('doubling comes up in the Advance tier', () => {
    const ops = new Set(Array.from({ length: 20 }, (_, s) => rounds('advance', s + 1)).flat().flatMap((r) => r.forks.flat().map((p) => p.op)));
    expect([...ops].sort()).toEqual(['+', '×', '−'].sort());
  });
});
