import { describe, it, expect } from 'vitest';
import { playGame, playRounds } from '../../src/play';
import { fly, judge, type Dir, type PathRound } from '../../src/play/games/path';
import { t } from '../../src/i18n/i18n';

/** Bee Path, flown a second time with x and y instead of the game's own cells. */
const g = playGame('path')!;
const DX: Record<Dir, number> = { left: -1, right: 1, up: 0, down: 0 }, DY: Record<Dir, number> = { left: 0, right: 0, up: -1, down: 1 };
function sim(r: PathRound, cards: Dir[]) {
  let x = r.start % r.size, y = (r.start - x) / r.size;
  const met = new Set<number>();
  let broke: 'edge' | 'stone' | null = null, at = 0;
  for (const d of cards) {
    at++;
    const nx = x + DX[d], ny = y + DY[d];
    if (nx < 0 || ny < 0 || nx === r.size || ny === r.size) { broke = 'edge'; break; }
    if (r.stones.some((s) => s % r.size === nx && Math.floor(s / r.size) === ny)) { broke = 'stone'; break; }
    x = nx; y = ny;
    const f = r.flowers.find((q) => q.at % r.size === nx && Math.floor(q.at / r.size) === ny);
    if (f) met.add(f.n);
  }
  const sum = [...met].reduce((a, b) => a + b, 0), home = r.hive >= 0 && y * r.size + x === r.hive;
  const ok = !broke && (r.kind === 'steps' ? home && cards.length === r.need : sum === r.need && (r.kind === 'sum' || home));
  return { ok, broke, at, sum, home };
}
const LIMIT = { class1: [5, 10], advance: [5, 50] } as const;
const ALL: Dir[] = ['up', 'down', 'left', 'right'];

describe('Bee Path', () => {
  for (const tier of ['class1', 'advance'] as const) it(`${tier}: each solution flies, and every way is judged as a second reckoning judges it`, () => {
    const said = new Set<string>();
    let odd = 7;
    const rnd = (n: number) => { odd = (odd * 48271) % 2147483647; return odd % n; };
    for (let seed = 1; seed <= 160; seed++) for (const [step, round] of playRounds(g, tier, seed).entries()) {
      const r = round as PathRound, cards = r.solve.slice(0, -1).map((id) => id.replace('path-', '') as Dir);
      expect(r.solve.at(-1)).toBe('path-go');
      expect(sim(r, cards).ok, JSON.stringify(r)).toBe(true);
      expect(cards.length).toBeLessThanOrEqual(r.max);
      expect(r.max).toBeLessThanOrEqual(12);
      // the words carry the numbers of the round
      for (const lang of ['en', 'ta'] as const) {
        const ask = t(r.prompt, lang).match(/\d+/g)!.map(Number);
        expect(ask).toEqual(r.kind === 'home' ? [r.need, r.max] : [r.need]);
      }
      expect(r.kind).toBe(tier === 'advance' ? 'home' : step % 2 ? 'sum' : 'steps');
      if (r.kind === 'steps') expect(r.need).toBeLessThanOrEqual(8);
      else {
        expect(r.need).toBeLessThanOrEqual(LIMIT[tier][1]);
        expect(r.flowers.every((f) => f.n !== r.need)).toBe(true);
      }
      // other ways: changed solutions and free wandering. Right ones are all accepted, the rest get a fitting sentence.
      for (let k = 0; k < 60; k++) {
        const way = k % 2 ? cards.map((d) => (rnd(4) ? d : ALL[rnd(4)])) : Array.from({ length: 1 + rnd(r.max) }, () => ALL[rnd(4)]);
        if (k % 5 === 0) way.pop();
        if (!way.length) continue;
        const s = sim(r, way), say = judge(r, fly(r, way));
        expect(say === null, JSON.stringify({ way, r })).toBe(s.ok);
        if (!say) continue;
        said.add(say.k);
        const words = t(say, 'en');
        expect(words).not.toMatch(/wrong|[{}]|undefined/);
        if (s.broke) { expect(say.k).toBe(`play.path.${s.broke}`); expect(say.p!.k).toBe(s.at); }
        else if (r.kind === 'steps') { expect(say.p!.n).toBe(way.length); expect(say.k === 'play.path.count').toBe(s.home); }
        else if (s.sum === 0) expect(say.k).toBe('play.path.none');
        else if (s.sum !== r.need) expect(words).toMatch(new RegExp(`\\b${s.sum}\\. It should be exactly ${r.need}\\.`));
        else expect(say.k).toMatch(/home/);
      }
    }
    const both = ['stone', 'edge'];
    for (const k of tier === 'class1' ? [...both, 'count', 'beside', 'far', 'none', 'sum'] : [...both, 'none', 'sum', 'home', 'homeBeside']) expect([...said], k).toContain(`play.path.${k}`);
  }, 30000);

  it('the given way to a sum is the shortest there is', () => {
    for (let seed = 1; seed <= 40; seed++) for (const round of playRounds(g, 'class1', seed)) {
      const r = round as PathRound, len = r.solve.length - 1;
      if (len > 5 || r.kind === 'steps') continue;
      // no shorter way than the given one exists
      const go = (way: Dir[]): boolean => (way.length > 0 && sim(r, way).ok) || (way.length < len - 1 && ALL.some((d) => go([...way, d])));
      expect(go([])).toBe(false);
    }
  });
});
