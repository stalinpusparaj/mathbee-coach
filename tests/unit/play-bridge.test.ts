import { describe, expect, it } from 'vitest';
import { playGame, playRounds } from '../../src/play';
import { t } from '../../src/i18n/i18n';
import type { PlayRound } from '../../src/play/types';

/**
 * Plank Bridge, worked out a second way. The board is replayed by its rules as a child meets them (one plank after the
 * other, too long is refused, a full gap with the wrong count is refused) for every order of every choice of planks.
 */
type R = PlayRound & { gap: number; planks: number[]; use: number };
const g = playGame('bridge')!;
const TIERS = ['class1', 'advance'] as const;
const SEEDS = 200;
const all = TIERS.flatMap((tier) => Array.from({ length: SEEDS }, (_, s) => (playRounds(g, tier, s + 1) as R[]).map((r, step) => ({ r, tier, step }))).flat());
const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);

/** every set of planks that fits, by depth-first search instead of bit masks */
function fits(r: R): string[] {
  const out: string[] = [];
  const go = (i: number, left: number, pick: number[]) => {
    if (left === 0) { if (!r.use || pick.length === r.use) out.push(pick.join()); return; }
    if (i === r.planks.length || left < 0) return;
    go(i + 1, left - r.planks[i], [...pick, i]);
    go(i + 1, left, pick);
  };
  go(0, r.gap, []);
  return out.sort();
}
/** lay planks in this order on an empty bridge: what does the child meet? */
function lay(r: R, order: number[]): 'solved' | 'long' | 'count' | 'open' {
  let sum = 0;
  for (const [k, i] of order.entries()) {
    sum += r.planks[i];
    if (sum > r.gap) return 'long';
    if (sum === r.gap) return r.use && k + 1 !== r.use ? 'count' : 'solved';
  }
  return 'open';
}
const orders = (n: number): number[][] => { // every ordered choice of 1 to n planks
  const out: number[][] = [];
  const go = (o: number[]) => { if (o.length) out.push(o); for (let i = 0; i < n; i++) if (!o.includes(i)) go([...o, i]); };
  go([]);
  return out;
};

describe('Plank Bridge', () => {
  it('the prompt says the gap and the count of this round, in both languages', () => {
    for (const { r, step } of all) for (const lang of ['en', 'ta'] as const) {
      expect(nums(t(r.prompt, lang))).toEqual(r.use ? [r.gap, r.use] : [r.gap]);
      expect(r.use).toBe([2, 2, 0, 0, 3, 3][step]);
    }
  });
  it('solve presses different planks that fill the gap exactly, with the count asked for', () => {
    for (const { r } of all) {
      const pick = r.solve.map((id) => Number(/^plank-(\d)$/.exec(id)![1]));
      expect(new Set(pick).size).toBe(pick.length);
      expect(pick.reduce((s, i) => s + r.planks[i], 0)).toBe(r.gap);
      if (r.use) expect(pick).toHaveLength(r.use);
      expect(lay(r, pick)).toBe('solved');
      expect(nums(t(r.why, 'en'))).toEqual([...pick.map((i) => r.planks[i]), r.gap]);
    }
  });
  it('every fitting choice is accepted in every order, and no other', () => {
    const tries = orders(5);
    for (const { r } of all.filter((_, k) => k % 4 === 0)) {
      const good = new Set(fits(r));
      expect(good.size).toBeGreaterThan(0);
      const reached = new Set<string>();
      for (const o of tries) {
        const set = [...o].sort((a, b) => a - b).join();
        if (lay(r, o) === 'solved') { if (o.reduce((s, i) => s + r.planks[i], 0) === r.gap) reached.add(set); } else expect(good.has(set)).toBe(false);
      }
      expect([...reached].sort()).toEqual([...good].sort());
    }
  });
  it('planks differ, none fills the gap alone, and both slips can happen', () => {
    let long = 0, count = 0;
    const tries = orders(5).filter((o) => o.length < 4);
    for (const { r } of all) {
      expect(new Set(r.planks).size).toBe(5);
      for (const p of r.planks) { expect(p).toBeGreaterThanOrEqual(1); expect(p).toBeLessThan(r.gap); }
      const met = new Set(tries.map((o) => lay(r, o)));
      if (met.has('long')) long++;
      if (met.has('count')) count++;
    }
    expect(long).toBeGreaterThan(all.length * 0.9);
    expect(count).toBeGreaterThan(0);
  });
  it('the numbers stay in the range of the tier', () => {
    const range = (tier: string) => { const v = all.filter((x) => x.tier === tier).map((x) => x.r.gap); return [Math.min(...v), Math.max(...v)]; };
    const [lo1, hi1] = range('class1'), [lo2, hi2] = range('advance');
    expect(lo1).toBeGreaterThanOrEqual(5); expect(hi1).toBeLessThanOrEqual(18);
    expect(lo2).toBeGreaterThanOrEqual(12); expect(hi2).toBeLessThanOrEqual(58);
    for (const tier of TIERS) { // later rounds are wider on average
      const mean = (s: number) => { const v = all.filter((x) => x.tier === tier && x.step === s).map((x) => x.r.gap); return v.reduce((a, b) => a + b, 0) / v.length; };
      expect(mean(5)).toBeGreaterThan(mean(0));
    }
  });
});
