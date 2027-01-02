import { describe, it, expect } from 'vitest';
import { playGame, playRounds } from '../../src/play';
import { t } from '../../src/i18n/i18n';
import type { PlayRound } from '../../src/play/types';

/** Where Is Snail?, worked out a second way: the clue is read from the English question on the screen, not from the game. */
type R = PlayRound & { max: number; snail: number };
const g = playGame('hide')!;
function possible(question: string): { max: number; nums: number[] } {
  const m = /^Where is Snail, from 1 to (\d+)\? Clue: (.+)\.$/.exec(question)!;
  const clue = m[2];
  const num = (re: RegExp) => { const x = re.exec(clue); return x ? Number(x[1]) : null; };
  const lo = num(/bigger than (\d+)/), hi = num(/smaller than (\d+)/), tens = num(/has (\d+) tens/), ones = num(/ends in (\d)/);
  const nums: number[] = [];
  for (let v = 1; v <= Number(m[1]); v++) {
    const s = String(v);
    if (lo !== null && v <= lo) continue;
    if (hi !== null && v >= hi) continue;
    if (/an even/.test(clue) && !'02468'.includes(s.at(-1)!)) continue;
    if (/an odd/.test(clue) && !'13579'.includes(s.at(-1)!)) continue;
    if (tens !== null && s.slice(0, -1) !== String(tens)) continue;
    if (ones !== null && s.at(-1) !== String(ones)) continue;
    if (/in fives/.test(clue) && !'05'.includes(s.at(-1)!)) continue;
    nums.push(v);
  }
  return { max: Number(m[1]), nums };
}

describe('Where Is Snail?', () => {
  for (const tier of ['class1', 'advance'] as const) it(`${tier}: Snail fits the clue on the screen, and the clue leaves a choice`, () => {
    const spots = new Set<number>();
    for (let seed = 1; seed <= 160; seed++) (playRounds(g, tier, seed) as R[]).forEach((r, step) => {
      const q = t(r.prompt, 'en');
      const { max, nums } = possible(q);
      expect(max).toBe(r.max);
      expect(max).toBe(tier === 'advance' ? 100 : step < 2 ? 10 : 20);
      expect(nums, q).toContain(r.snail);
      expect(nums.length, q).toBeGreaterThanOrEqual(5);
      expect(nums.length, q).toBeLessThan(max); // so a slip against the clue exists
      expect(q.match(/\d+/g)!.map(Number), q).not.toContain(r.snail);
      // Snail is fixed: one press on its number (after opening its bed on the big board) finds it
      expect(r.solve).toEqual(tier === 'advance' ? [`bed-${Math.ceil(r.snail / 10) - 1}`, `num-${r.snail}`] : [`num-${r.snail}`]);
      // the hints give no number of Snail away; the explanation repeats the clue
      for (const h of r.hints) expect(h.p).toBeUndefined();
      expect(r.why.p).toEqual({ n: r.snail, clue: r.prompt.p!.clue });
      // asking in the middle of what is left always ends at Snail, within a handful of questions
      let left = nums;
      let asked = 0;
      for (;;) {
        const mid = left[Math.floor(left.length / 2)];
        asked++;
        if (mid === r.snail) break;
        left = left.filter((v) => (mid < r.snail ? v > mid : v < mid));
        expect(left).toContain(r.snail);
      }
      expect(asked).toBeLessThanOrEqual(7);
      spots.add(r.snail);
    });
    expect(spots.size).toBeGreaterThan(tier === 'advance' ? 60 : 15);
  });
  it('every kind of clue turns up', () => {
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) for (const tier of ['class1', 'advance'] as const) for (const r of playRounds(g, tier, seed)) kinds.add(t(r.prompt, 'en').split('Clue: ')[1].replace(/\d+/g, '#'));
    expect(kinds.size).toBeGreaterThanOrEqual(9);
  });
});
