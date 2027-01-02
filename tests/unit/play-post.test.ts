import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { playGame, playRounds } from '../../src/play';
import { slipAt, type Place, type PostRound } from '../../src/play/games/post';
import { keysOf, t } from '../../src/i18n/i18n';

/** Garden Post: the place is found again from the words on the screen alone. */
const g = playGame('post')!;
/** "B3" or "(3, 4)" in a sentence */
const read = (s: string): Place => { const a = s.match(/\b([A-E])([1-5])\b/); if (a) return [a[1].charCodeAt(0) - 64, Number(a[2])]; const p = s.match(/\((\d), (\d)\)/)!; return [Number(p[1]), Number(p[2])]; };
/** follow "2 to the left, then 1 up" */
function follow(s: string, from: Place): Place {
  const n = (re: RegExp) => Number(s.match(re)?.[1] ?? 0);
  return [from[0] + n(/(\d) to the right/) - n(/(\d) to the left/), from[1] + n(/(\d) up/) - n(/(\d) down/)];
}
const draw = (r: PostRound) => renderToStaticMarkup(createElement(g.Board, { round: r, hint: 0, done: false, onSolved: () => undefined, onSlip: () => undefined } as never));

describe('Garden Post', () => {
  for (const tier of ['class1', 'advance'] as const) it(`${tier}: words, map and answer agree, and every other place has its own sentence`, () => {
    const said = new Set<string>();
    for (let seed = 1; seed <= 160; seed++) for (const [step, round] of playRounds(g, tier, seed).entries()) {
      const r = round as PostRound, words = t(r.prompt, 'en'), key = (p: Place) => p.join('-');
      const thingAt = new Map(r.items.map((i) => [key(i.at), t(`play.post.i.${i.id}`, 'en')]));
      const where = (name: string) => [...thingAt].filter(([, v]) => v === name).map(([k]) => k);
      const html = seed <= 12 ? draw(r) : null;
      expect(r.kind).toBe(tier === 'class1' ? (step % 2 ? 'name' : 'go') : ['go', 'walk', 'name', 'go', 'walk', 'way'][step]);
      expect(r.size).toBeLessThanOrEqual(tier === 'class1' ? 5 : 6);
      let right: string;
      if (r.kind === 'go') right = key(read(words));
      else if (r.kind === 'walk') right = key(follow(words, r.pond!));
      else {
        const aim = words.match(r.kind === 'name' ? /Where is (.+)\?/ : /is for (.+?)\./)![1];
        const at = where(aim);
        expect(at).toHaveLength(1);
        right = at[0];
      }
      expect(key(r.target)).toBe(right);
      expect(thingAt.has(right)).toBe(true);
      expect(thingAt.size).toBe(r.items.length);
      if (r.pond) expect(thingAt.has(key(r.pond))).toBe(false);
      // what the buttons stand for: exactly one of them is right
      if (r.picks.length) {
        expect(r.picks.map((p, i) => (key(p) === right ? `post-pick-${i}` : '')).filter(Boolean)).toEqual(r.solve);
        if (html && r.kind === 'name') expect([...html.matchAll(/post-pick-\d">([^<]+)</g)].map((m) => key(read(m[1])))).toEqual(r.picks.map(key));
        if (html && r.kind === 'way') expect([...html.matchAll(/aria-label="([^"]+)" data-testid="post-pick/g)].map((m) => key(follow(m[1], r.pond!)))).toEqual(r.picks.map(key));
      } else {
        expect(r.solve).toEqual([`post-${right}`]);
        if (html) expect(html.match(/data-testid="post-\d-\d"/g)).toHaveLength(r.size ** 2);
      }
      // swapping the two numbers leads to another place where something stands
      const swap: Place = r.pond ? [r.pond[0] + r.target[1] - r.pond[1], r.pond[1] + r.target[0] - r.pond[0]] : [r.target[1], r.target[0]];
      expect(key(swap)).not.toBe(right);
      expect(thingAt.has(key(swap))).toBe(true);
      if (r.picks.length) expect(r.picks.map(key)).toContain(key(swap));
      // the explanation names the same place; the hints do not
      const why = t(r.why, 'en');
      if (r.pond) expect(key(follow(why, r.pond))).toBe(right); else expect(key(read(why))).toBe(right);
      if (r.kind === 'name') for (const h of r.hints) expect(t(h, 'en')).not.toMatch(/\d|\b[B-D]\b/);
      const all = r.picks.length ? r.picks : Array.from({ length: r.size ** 2 }, (_, i): Place => [(i % r.size) + 1, Math.floor(i / r.size) + 1]);
      for (const p of all) {
        if (key(p) === right) continue;
        const m = slipAt(r, p), s = t(m, 'en');
        said.add(m.k);
        expect(s + t(m, 'ta')).not.toMatch(/[{}]|undefined|NaN|wrong/);
        if (r.kind === 'go' || r.kind === 'name') expect(key(read(s))).toBe(key(p));
        if (r.kind === 'go') {
          expect(m.k.includes('.swap.')).toBe(key(p) === key(swap));
          if (key(p) !== key(swap)) { expect(m.k.includes('.col.')).toBe(p[0] === r.target[0]); expect(m.k.includes('.row.')).toBe(p[1] === r.target[1]); }
        } else if (r.kind === 'walk') { if (key(p) !== key(r.pond!)) expect(key(follow(s.split('. ')[0], r.pond!))).toBe(key(p)); else expect(m.k).toBe('play.post.atPond'); }
        else { expect(s.toLowerCase()).toContain(thingAt.get(key(p))!); expect(s).toContain(thingAt.get(right)!); }
        expect(keysOf(m).length).toBeGreaterThan(0);
      }
    }
    const v = tier === 'class1' ? 'abc' : 'num';
    for (const k of [...['swap', 'col', 'row', 'other'].map((x) => `${x}.${v}`), 'nameSwap', 'nameOther', ...(tier === 'advance' ? ['walked', 'atPond', 'ends'] : [])]) expect([...said], k).toContain(`play.post.${k}`);
  }, 60000);
});
