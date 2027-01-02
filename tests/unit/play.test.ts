import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { createElement } from 'react';
import { spriteUrl } from '../../src/assets/manifest';
import { SPRITE } from '../../src/play/games/post';
import { renderToStaticMarkup } from 'react-dom/server';
import { PLAY_GAMES, playRounds } from '../../src/play';
import { PLAY_DAILY_CAP, addPlayTime, awardPlay, cleanPlay, cleanPlayTime, playStars, recordPlay, starsFor } from '../../src/play/progress';
import { PLAY_IDS } from '../../src/play/types';
import { hasKey, keysOf, t } from '../../src/i18n/i18n';
import { minutesPlayed, sessionEndDue } from '../../src/learning/fun';
import type { Profile } from '../../src/learning/types';

/** What every small game of the Play Meadow must keep to. Each game also has its own test, play-<id>.test.ts. */
const TIERS = ['class1', 'advance'] as const;
const draw = (g: (typeof PLAY_GAMES)[number], round: unknown, hint: 0 | 1 | 2, done: boolean) =>
  renderToStaticMarkup(createElement(g.Board, { round, hint, done, onSolved: () => undefined, onSlip: () => undefined } as never));

describe('Play Meadow: every game', () => {
  it('each id has one game', () => {
    expect(PLAY_GAMES.map((g) => g.id)).toEqual([...PLAY_IDS]);
  });
  for (const g of PLAY_GAMES) it(`${g.id}: sound, varied and repeatable rounds, with all their words in both languages`, () => {
    expect(g.rounds).toBeGreaterThanOrEqual(5);
    expect(g.rounds).toBeLessThanOrEqual(8);
    for (const lang of ['en', 'ta'] as const) for (const k of [`play.${g.id}`, `play.${g.id}.about`]) expect(hasKey(k, lang), `${k} ${lang}`).toBe(true);
    for (const tier of TIERS) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 60; seed++) {
        const rounds = playRounds(g, tier, seed);
        expect(rounds).toHaveLength(g.rounds);
        if (seed < 4) expect(JSON.stringify(playRounds(g, tier, seed))).toBe(JSON.stringify(rounds));
        for (const r of rounds) {
          seen.add(JSON.stringify(r));
          expect(g.check(r)).toEqual([]);
          expect(r.solve.length, g.id).toBeGreaterThan(0);
          for (const m of [r.prompt, ...r.hints, r.why]) for (const lang of ['en', 'ta'] as const) {
            for (const k of keysOf(m)) expect(hasKey(k, lang), `${k} ${lang}`).toBe(true);
            expect(t(m, lang)).not.toMatch(/\{|\}|undefined|NaN/);
          }
        }
      }
      expect(seen.size, `${g.id} ${tier}`).toBeGreaterThan(60);
    }
  });
  for (const g of PLAY_GAMES) it(`${g.id}: the board draws in every state, and its first move is on it`, () => {
    for (const tier of TIERS) for (let seed = 1; seed <= 8; seed++) for (const r of playRounds(g, tier, seed)) {
      for (const [hint, done] of [[0, false], [1, false], [2, false], [0, true]] as const) {
        const html = draw(g, r, hint, done);
        expect(html).not.toMatch(/NaN|undefined|\{\w+\}|>play\.\w+/);
      }
      expect(draw(g, r, 0, false)).toContain(`data-testid="${r.solve[0]}"`);
    }
  });
});

describe('Play Meadow: pictures', () => {
  it('uses only pictures that the released Class 1 build ships', () => {
    const art = new RegExp(/ADVANCE_ART = \/(.+)\/;/.exec(readFileSync('vite.config.ts', 'utf8'))![1]);
    const src = readdirSync('src/play/games').map((f) => readFileSync(`src/play/games/${f}`, 'utf8')).join('\n');
    const ids = [...Object.values(SPRITE), ...[...src.matchAll(/<Sprite id="(\w+)"/g)].map((m) => m[1])];
    expect(ids.length).toBeGreaterThan(15);
    expect(new Set(Object.values(SPRITE)).size).toBe(Object.values(SPRITE).length);
    for (const id of ids) {
      expect(art.test(`${id}.webp`), id).toBe(false);
      if (id !== 'turtle') expect(spriteUrl(id), id).toBeTruthy(); // the turtle is drawn
    }
  });
});

describe('Play Meadow: what is kept', () => {
  const p = {} as Profile;
  it('stars only grow, and a game with help still gets one', () => {
    expect([starsFor(0, 6), starsFor(3, 6), starsFor(4, 6), starsFor(6, 6)]).toEqual([1, 1, 2, 3]);
    const a = recordPlay(p, 'bridge', 6);
    const b = recordPlay(a, 'bridge', 1);
    expect(b.play).toEqual({ bridge: { runs: 2, best: 6 } });
    expect([playStars(p, 'bridge', 6), playStars(b, 'bridge', 6)]).toEqual([0, 3]);
  });
  it('a save is cleaned like any untrusted input', () => {
    expect(cleanPlay({ bridge: { runs: 3.7, best: 99 }, nope: { runs: 1 }, pairs: 'x', sling: { runs: -1 } })).toEqual({ bridge: { runs: 3, best: 10 } });
    for (const x of [null, undefined, [], 'a', 5, {}]) expect(cleanPlay(x)).toBeUndefined();
  });
  it('nectar: one for a round, never twice for the same, and at most so many a day; flights keep their own', () => {
    let q = { nectar: 0, awarded: ['flight:2027-01-02#1=x'] } as unknown as Profile;
    for (let i = 0; i < 30; i++) q = awardPlay(awardPlay(q, '2027-01-02', `pairs:1:${i}`), '2027-01-02', `pairs:1:${i}`);
    expect(q.nectar).toBe(PLAY_DAILY_CAP);
    expect(awardPlay(q, '2027-01-03', 'pairs:1:0').nectar).toBe(PLAY_DAILY_CAP + 1);
  });
  it('play counts toward the daily play time of that day only', () => {
    const q = { sessions: [], settings: { dailyLimitMin: 15 } } as unknown as Profile;
    const a = addPlayTime(addPlayTime(q, '2027-01-02', 9 * 60_000), '2027-01-02', 7 * 60_000);
    expect(minutesPlayed(a, '2027-01-02')).toBe(16);
    expect([sessionEndDue(a, '2027-01-02'), sessionEndDue(a, '2027-01-03')]).toEqual([true, false]);
    expect(minutesPlayed(addPlayTime(q, '2027-01-02', 9e9), '2027-01-02')).toBe(15);
    expect(addPlayTime(q, '2027-01-02', -5)).toBe(q);
    const day = (d: unknown) => d === '2027-01-02';
    expect(cleanPlayTime({ date: '2027-01-02', ms: 5000.5 }, day)).toEqual({ date: '2027-01-02', ms: 5000 });
    for (const x of [null, [], 'a', { date: 'x', ms: 1 }]) expect(cleanPlayTime(x, day)).toBeUndefined();
  });
});
