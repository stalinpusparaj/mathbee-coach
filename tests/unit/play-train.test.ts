import { describe, it, expect } from 'vitest';
import { playGame, playRounds } from '../../src/play';
import { trainSlip } from '../../src/play/games/train';
import type { PlayRound } from '../../src/play/types';
import { t } from '../../src/i18n/i18n';

/** Pollen Train, worked out a second time from what the child sees: the wagons, the siding and the prompt. */
type R = PlayRound & { train: number[]; given: number; step: number; hidden: boolean; siding: number[] };
const rounds = (tier: 'class1' | 'advance', seed: number) => playRounds(playGame('train')!, tier, seed) as R[];
const ints = (s: string) => (s.match(/\d+/g) ?? []).map(Number);

describe('Pollen Train', () => {
  for (const tier of ['class1', 'advance'] as const) it(`${tier}: one way to build each train, told rightly`, () => {
    const steps = new Set<number>();
    for (let seed = 1; seed <= 200; seed++) rounds(tier, seed).forEach((r, i) => {
      const shown = r.train.slice(0, r.given);
      const prompt = t(r.prompt, 'en');
      // the step, read from the prompt, or found between the first wagons
      const told = ints(prompt);
      const by = r.hidden ? shown[1] - shown[0] : prompt.includes('less') ? -told[0] : told[0];
      expect(told.length).toBe(r.hidden ? 0 : 1);
      expect(ints(t(r.prompt, 'ta'))).toEqual(told);
      if (r.hidden) { expect(shown.length).toBe(i === 4 ? 3 : 2); for (let k = 1; k < shown.length; k++) expect(shown[k] - shown[k - 1]).toBe(by); }
      steps.add(by);
      // play by the rule alone: the next number is there exactly once until only strangers are left
      const left = new Map(r.siding.map((n, k) => [`wagon-${k}`, n]));
      let last = shown[shown.length - 1];
      const way: string[] = [];
      for (;;) {
        const next = [...left].filter(([, n]) => n === last + by);
        if (!next.length) break;
        expect(next).toHaveLength(1);
        way.push(next[0][0]); last = next[0][1]; left.delete(next[0][0]);
      }
      expect(way).toEqual(r.solve);
      expect(shown.length + way.length).toBe(r.train.length);
      expect(way.length).toBeGreaterThanOrEqual(4); expect(way.length).toBeLessThanOrEqual(5);
      const stay = [...left.values()];
      expect(stay.length).toBeGreaterThanOrEqual(1); expect(stay.length).toBeLessThanOrEqual(2);
      for (const n of stay) expect(r.train.some((m) => n === m + by || n === m || n === m - by)).toBe(false);
      // ranges
      const all = [...r.train, ...r.siding];
      const top = tier === 'advance' ? 1000 : Math.abs(by) < 5 ? 20 : Math.abs(by) === 5 ? 50 : 100;
      expect(Math.min(...all)).toBeGreaterThan(0); expect(Math.max(...all)).toBeLessThanOrEqual(top);
      // why: the step, the train and those that stay; hints never print the next number
      for (const lang of ['en', 'ta'] as const) {
        expect(ints(t(r.why, lang))).toEqual([Math.abs(by), ...r.train, ...stay]);
        for (const h of r.hints) for (const n of ints(t(h, lang))) expect(shown).toContain(n);
      }
      // every wagon that does not come next can be explained with a true sentence
      for (const n of r.siding.filter((m) => m !== shown[shown.length - 1] + by)) {
        const a = shown[shown.length - 1];
        const say = t(trainSlip(r, a, n), 'en');
        expect(say).toContain(`${n} is ${Math.abs(n - a)} ${n > a ? 'more' : 'less'} than ${a}.`);
        expect(n - a).not.toBe(by);
        if (!r.hidden) expect(say).toContain(`${Math.abs(by)} ${by > 0 ? 'more' : 'less'}`);
      }
    });
    expect([...steps].sort((a, b) => a - b)).toEqual(tier === 'class1' ? [-10, -5, -2, -1, 1, 2, 5, 10] : [-100, -50, -25, -6, -4, -3, 3, 4, 6, 25, 50, 100]);
  });
  it('a broken round is noticed', () => {
    const g = playGame('train')!;
    const r = rounds('advance', 3)[0];
    expect(g.check(r)).toEqual([]);
    for (const bad of [{ train: r.train.map((n, i) => (i === 3 ? n + 1 : n)) }, { siding: [...r.siding, r.train[r.train.length - 1] + r.step] }, { siding: r.siding.slice(1) }, { siding: r.train.slice(r.given) }]) expect(g.check({ ...r, ...bad } as never)).not.toEqual([]);
  });
});
