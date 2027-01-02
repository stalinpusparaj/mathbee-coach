import { describe, it, expect } from 'vitest';
import { playGame, playRounds } from '../../src/play';
import { farMsg, type MirrorRound } from '../../src/play/games/mirror';
import { t } from '../../src/i18n/i18n';

/** Mirror Wings, worked out a second way: the whole butterfly on one board of cells, where a partner sits at "last − x". */
const g = playGame('mirror')!;
const TIERS = ['class1', 'advance'] as const;
const rounds = (tier: (typeof TIERS)[number], seed: number) => playRounds(g, tier, seed) as MirrorRound[];
const id = (line: number, x: number, r: MirrorRound) => `cell-${line}-${x - r.steps + 1}`;
/** line:x of every spot on the finished wing, x from the outer edge */
const xs = (r: MirrorRound) => r.spots.map((s) => ({ line: s.line, x: r.steps - s.step, kind: s.kind }));

describe('Mirror Wings', () => {
  for (const tier of TIERS) it(`${tier}: the presses put every partner on the other side of the fold, and nothing else`, () => {
    for (let seed = 1; seed <= 160; seed++) rounds(tier, seed).forEach((r, step) => {
      const last = 2 * r.steps - 1;
      const want = new Map(xs(r).map((s) => [id(s.line, last - s.x, r), s.kind]));
      expect(want.size).toBe(r.spots.length);
      if (r.stray) {
        // every other spot is right already; the two presses are the one that is not, and the one place left
        const home = r.spots[r.stray.of];
        const now = r.spots.map((s, i) => `cell-${s.line}-${i === r.stray!.of ? r.stray!.step : s.step}`);
        expect(new Set(now).size).toBe(now.length);
        const odd = now.filter((c) => !want.has(c)), free = [...want.keys()].filter((c) => !now.includes(c));
        expect([odd.length, free.length]).toEqual([1, 1]);
        expect(r.solve).toEqual([odd[0], free[0]]);
        expect(want.get(free[0])).toBe(home.kind);
        return;
      }
      let kind = r.kinds[0];
      const got = new Map<string, string>();
      for (const press of r.solve) { if (press.startsWith('pot-')) kind = r.kinds[Number(press.slice(4))]; else got.set(press, kind); }
      expect([...got].sort()).toEqual([...want].sort());
      expect(r.solve.filter((p) => p.startsWith('cell')).length, `step ${step}`).toBe(r.spots.length);
    });
  });

  for (const tier of TIERS) it(`${tier}: size and steps of the game, and the count in the words`, () => {
    for (let seed = 1; seed <= 160; seed++) {
      const all = rounds(tier, seed);
      if (tier === 'class1') expect(all.map((r) => [r.flat, !!r.stray, r.kinds.length])).toEqual([1, 1, 1, 2, 2, 2].map((k) => [false, false, k]));
      else { expect(all.filter((r) => r.flat)).toHaveLength(2); expect(all.filter((r) => r.stray)).toHaveLength(1); expect(Math.max(...all.map((r) => r.kinds.length))).toBe(3); }
      for (const r of all) {
        expect(r.lines * r.steps).toBe(12);
        const n = r.spots.length;
        for (const lang of ['en', 'ta'] as const) {
          const nums = t(r.why, lang).match(/\d+/g)!.map(Number);
          expect(nums).toEqual(tier === 'class1' ? [n, n, n, n + n] : [n, 2, n, n * 2]);
          if (tier === 'class1') expect(t(r.why, lang)).not.toContain('×');
          for (const m of [r.prompt, ...r.hints]) expect(t(m, lang)).not.toMatch(/\d/);
        }
      }
    }
  });

  it('a place without a partner is told in steps from the fold, truly', () => {
    const keys = new Set<string>();
    for (const tier of TIERS) for (let seed = 1; seed <= 150; seed++) for (const r of rounds(tier, seed)) {
      const spot = (line: number, step: number) => r.spots.some((s) => s.line === line && s.step === step);
      const before = r.stray ? r.spots.filter((_, i) => i !== r.stray!.of) : [];
      for (const placed of [before, r.spots]) for (let line = 0; line < r.lines; line++) for (let step = 1; step <= r.steps; step++) {
        if (spot(line, step)) continue;
        const m = farMsg(r, placed, { line, step });
        keys.add(m.k);
        expect(m.k.endsWith('F')).toBe(r.flat);
        const row = r.spots.filter((s) => s.line === line);
        if (m.k.startsWith('play.mirror.none')) expect(row).toHaveLength(0);
        else {
          expect(m.p!.a).toBe(step);
          const waiting = row.filter((s) => !placed.some((p) => p.line === line && p.step === s.step)).map((s) => s.step);
          if (m.k.startsWith('play.mirror.far')) { expect(waiting).toContain(m.p!.b); expect(t(m, 'en')).toContain(`step ${step} from the fold`); }
          else expect([row.length > 0, waiting.length]).toEqual([true, 0]);
        }
        for (const lang of ['en', 'ta'] as const) expect(t(m, lang)).not.toMatch(/[{}]/);
      }
    }
    expect([...keys].sort()).toEqual(['far', 'farF', 'full', 'fullF', 'none', 'noneF'].map((k) => `play.mirror.${k}`));
  });
});
