import { describe, it, expect } from 'vitest';
import { playGame, playRounds } from '../../src/play';
import type { PlayRound } from '../../src/play/types';

/** Seed Sling, worked out a second way: the hops are walked one by one, and nothing of the game's own rules is used. */
type R = PlayRound & { min: number; max: number; marks: number[]; named: number[]; small: number; big: number; tol: number; target: number; start: number };
const g = playGame('sling')!;
const all = (tier: 'class1' | 'advance') => Array.from({ length: 160 }, (_, s) => playRounds(g, tier, s + 1) as R[]);

describe('Seed Sling', () => {
  for (const tier of ['class1', 'advance'] as const) it(`${tier}: the way shown lands near enough, and the words tell the truth`, () => {
    for (const rounds of all(tier)) rounds.forEach((r, step) => {
      expect([r.min, r.max]).toEqual(tier === 'class1' ? [0, [10, 10, 20, 20, 100, 100][step]] : step < 2 ? [0, 100] : step < 4 ? [0, 1000] : [200, 400]);
      let at = r.start;
      for (const id of r.solve.slice(0, -1)) {
        const d = ({ 'sling-bb': -r.big, 'sling-b': -r.small, 'sling-f': r.small, 'sling-ff': r.big } as Record<string, number>)[id];
        expect(d, id).toBeDefined();
        at += d;
        if (at < r.min) at = r.min;
        if (at > r.max) at = r.max;
      }
      expect(r.solve.at(-1)).toBe('sling-go');
      expect(r.solve.length).toBeLessThanOrEqual(14);
      expect(Math.abs(at - r.target)).toBeLessThanOrEqual(r.tol);
      // letting go at once is a slip, in either direction
      expect(Math.abs(r.start - r.target)).toBeGreaterThan(r.tol);
      // the number itself is never on the line, and the line goes around it
      expect(r.marks).not.toContain(r.target);
      expect(r.marks).not.toContain(r.start);
      expect(r.target > r.min && r.target < r.max).toBe(true);
      expect(Number.isInteger(r.target) && Number.isInteger(r.start)).toBe(true);
      // the question: the number asked for, and how far off is fine
      expect(r.prompt.p).toEqual(r.tol ? { n: r.target, tol: r.tol } : { n: r.target });
      expect(r.tol / (r.max - r.min)).toBeLessThanOrEqual(0.05);
      // the second hint names the two numbered marks beside it
      const h = r.hints[1].p as { n: number; lo: number; hi: number };
      expect(h.n).toBe(r.target);
      expect(h.lo < r.target && r.target < h.hi).toBe(true);
      expect(r.named.filter((m) => m > h.lo && m < h.hi)).toEqual([]);
      // the explanation adds up
      const w = r.why.p as Record<string, number>;
      expect(w.n).toBe(r.target);
      const gap = Math.min(...r.marks.map((m) => Math.abs(m - r.target)));
      if (r.why.k.endsWith('.more')) expect([w.m + w.d, w.d]).toEqual([r.target, gap]);
      else if (r.why.k.endsWith('.less')) expect([w.m - w.d, w.d]).toEqual([r.target, gap]);
      else if (r.why.k.endsWith('.half')) expect(w.hi - r.target).toBe(r.target - w.lo);
      else expect(r.target - w.lo).toBeLessThan(w.hi - r.target);
    });
  });
  it('the arrow can land near enough to every number of a bed, from any start', () => {
    for (const tier of ['class1', 'advance'] as const) for (const r of all(tier).flat()) {
      // small hops from the start reach every place s ± k·small, so a place at most half a small hop away always exists
      expect(r.small / 2).toBeLessThanOrEqual(r.tol || 0.5);
      if (!r.tol) expect(r.small).toBe(1);
    }
  });
  it('asks no number twice in one game, and both too short and too far can happen', () => {
    for (const tier of ['class1', 'advance'] as const) {
      const games = all(tier);
      for (const rounds of games) for (const s of [0, 2, 4]) expect(rounds[s].target).not.toBe(rounds[s + 1].target);
      const sides = games.flat().map((r) => r.start < r.target);
      expect(sides).toContain(true);
      expect(sides).toContain(false);
    }
  });
});
