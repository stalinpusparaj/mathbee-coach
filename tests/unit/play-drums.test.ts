import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { playGame, playRounds } from '../../src/play';
import { t } from '../../src/i18n/i18n';
import type { PlayRound } from '../../src/play/types';

/** Frog Drums, worked out a second way: by stepping, sets of multiples and plain text, without the game's own functions. */
type R = PlayRound & { kind: 'beat' | 'pattern' | 'both'; len: number; first: number; by: number; by2: number; beats: number[]; unit: string[]; blanks: number[]; choices: string[] };
const g = playGame('drums')!;
const TIERS = ['class1', 'advance'] as const;
const SEEDS = 200;
const all = TIERS.flatMap((tier) => Array.from({ length: SEEDS }, (_, s) => (playRounds(g, tier, s + 1) as R[]).map((r, step) => ({ r, tier, step }))).flat());
const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
const padsOf = (r: R) => r.solve.map((id) => Number(/^pad-(\d+)$/.exec(id)![1]));
const walk = (from: number, by: number, to: number) => { const s = new Set<number>(); for (let n = from; n <= to; n += by) s.add(n); return s; };
const html = (r: R, hint: 0 | 1 | 2, done = false) => renderToStaticMarkup(createElement(g.Board, { round: r, hint, done, onSolved: () => undefined, onSlip: () => undefined }));

describe('Frog Drums', () => {
  it('every kind of round turns up in its tier, inside the number range', () => {
    const kinds = (tier: string) => [...new Set(all.filter((x) => x.tier === tier).map((x) => x.r.kind))].sort();
    expect(kinds('class1')).toEqual(['beat', 'pattern']);
    expect(kinds('advance')).toEqual(['beat', 'both']);
    for (const { r, tier } of all) {
      expect(r.len).toBeGreaterThanOrEqual(tier === 'class1' ? 12 : 18);
      expect(r.len).toBeLessThanOrEqual(tier === 'class1' ? 20 : 24);
      if (tier === 'class1' && r.kind === 'beat') expect([2, 3, 5]).toContain(r.by);
    }
  });

  it('beat: the drums are the numbers the prompt counts, and every other pad is a slip', () => {
    for (const { r } of all.filter((x) => x.r.kind === 'beat')) {
      const [start, by] = nums(t(r.prompt, 'en')); // "… beat 2 … every 3rd …"
      expect(nums(t(r.prompt, 'ta')).slice(0, 2)).toEqual([start, by]);
      const count = walk(start, by, r.len);
      expect(new Set([start, ...padsOf(r)])).toEqual(count);
      expect(new Set([r.first, ...r.beats])).toEqual(count);
      expect(new Set(r.solve).size).toBe(r.solve.length);
      expect(r.solve.length).toBeGreaterThanOrEqual(2);
      expect(r.len - count.size).toBeGreaterThan(0);
      expect(nums(t(r.why, 'en'))).toEqual([...count, by]);
      // the numbers to find are not in the prompt
      for (const n of padsOf(r)) expect([start, by]).not.toContain(n);
    }
  });

  it('both: exactly the beats that are in both counts, with pads of one frog and of none left over', () => {
    for (const { r } of all.filter((x) => x.r.kind === 'both')) {
      const [a, b] = nums(t(r.prompt, 'en'));
      expect(a).toBeLessThan(b); // Little Frog has the smaller step
      const A = walk(a, a, r.len), B = walk(b, b, r.len);
      const meet = [...A].filter((n) => B.has(n));
      expect(padsOf(r)).toEqual(meet);
      expect(r.beats).toEqual(meet);
      expect(meet.length).toBeGreaterThan(0);
      expect(meet.length, 'not simply every beat of Big Frog').toBeLessThan(B.size);
      expect(new Set([...A, ...B]).size).toBeLessThan(r.len);
      for (const n of meet) expect([a, b]).not.toContain(n);
      expect(nums(t(r.why, 'en'))).toEqual([a, b, ...meet]);
    }
  });

  it('pattern: the given beats and the length in the prompt leave one sound for each empty beat', () => {
    for (const { r } of all.filter((x) => x.r.kind === 'pattern')) {
      const [n, from, to] = nums(t(r.prompt, 'en'));
      expect(nums(t(r.prompt, 'ta'))).toEqual([n, from, to]);
      expect(r.blanks).toEqual([...walk(from, 1, to)]);
      const empty = new Set(r.blanks);
      // what the child sees, read from the drawn board
      const seen = new Map<number, string>();
      for (const m of html(r, 0).matchAll(/aria-label="Beat (\d+), (\w+)"/g)) if (m[2] !== 'empty') seen.set(Number(m[1]), m[2]);
      expect(seen.size).toBe(r.len - empty.size);
      const answer = r.solve.map((id) => id.replace('sound-', ''));
      r.blanks.forEach((beat, i) => {
        const same = new Set([...seen].filter(([k]) => Math.abs(k - beat) % n === 0).map(([, s]) => s));
        expect([...same]).toEqual([answer[i]]);
        expect([...seen].some(([k, s]) => k < beat && (beat - k) % n === 0 && s === answer[i]), 'there is one to look back to').toBe(true);
      });
      // no shorter part repeats in what is seen, so "the same n sounds" is true
      const strip = Array.from({ length: r.len }, (_, i) => seen.get(i + 1) ?? answer[i + 1 - from]);
      for (let p = 1; p < n; p++) expect(strip.every((s, i) => i < p || s === strip[i - p])).toBe(false);
      expect(strip.every((s, i) => i < n || s === strip[i - n])).toBe(true);
      expect(new Set(r.choices).size).toBe(3);
      for (const s of answer) expect(r.choices).toContain(s);
    }
  });

  it('a hint lights something up but prints no answer, and a broken round is refused', () => {
    for (const { r, step } of all.slice(0, 120).concat(all.slice(-120))) {
      if (r.kind === 'beat') {
        for (const h of r.hints) expect(nums(t(h, 'en')).filter((n) => r.beats.includes(n))).toEqual([]);
        // the little numbers stop before the next drum
        const marks = [...html(r, 2).matchAll(/aria-label="Beat (\d+), \+(\d+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
        expect(marks).toEqual(Array.from({ length: r.by - 1 }, (_, i) => [r.first + i + 1, i + 1]));
      }
      if (r.kind === 'both') {
        const lit = [...html(r, 2).matchAll(/aria-label="Beat (\d+), Big Frog"/g)].map((m) => Number(m[1]));
        expect(lit).toEqual([...walk(r.by2, r.by2, r.len)]);
      }
      expect(html(r, 0)).not.toContain('glow');
      expect(g.check({ ...r, solve: r.solve.slice(1) }), `${r.kind} ${step}`).not.toEqual([]);
    }
  });
});
