import { describe, it, expect } from 'vitest';
import { playGame, playRounds } from '../../src/play';
import { machineSlip, type Rule } from '../../src/play/games/machine';
import type { PlayRound } from '../../src/play/types';
import { t } from '../../src/i18n/i18n';

/** Honey Machine, worked out a second time: the rules are written out here as functions of their own, by their name on the card. */
type R = PlayRound & { find: 'out' | 'rule' | 'in'; rule: Rule; jars: [[number, number], [number, number], [number, number]]; fresh: [number, number]; numbers: number[]; cards: Rule[] };
const rounds = (tier: 'class1' | 'advance', seed: number) => playRounds(playGame('machine')!, tier, seed) as R[];
const ints = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
const ALL: [string, (x: number) => number][] = [['double', (x) => x + x], ['double, then +1', (x) => x + x + 1], ['double, then −1', (x) => x + x - 1]];
for (let k = 1; k <= 120; k++) { ALL.push([`+${k}`, (x) => x + k], [`−${k}`, (x) => x - k]); if (k > 1 && k <= 12) ALL.push([`×${k}`, (x) => x * k]); }
const BY_NAME = new Map(ALL);
const name = (r: Rule) => (r.op === 'dbl' ? (r.n ? `double, then ${r.n > 0 ? '+1' : '−1'}` : 'double') : `${{ add: '+', sub: '−', mul: '×' }[r.op]}${r.n}`);

describe('Honey Machine', () => {
  for (const tier of ['class1', 'advance'] as const) it(`${tier}: the jars allow one answer only, and every other choice can be explained`, () => {
    const names = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) rounds(tier, seed).forEach((r, step) => {
      expect(r.find).toBe(['out', 'out', 'rule', 'rule', 'in', 'in'][step]);
      const possible = ALL.filter(([, f]) => r.jars.every(([x, y]) => f(x) === y));
      expect(possible.length).toBeGreaterThan(0);
      expect(new Set(r.jars.map((j) => j[0])).size).toBe(3);
      names.add(name(r.rule));
      const picked = Number(r.solve[0].slice(5));
      const [x, y] = r.fresh;
      const nums = ints(t(r.prompt, 'en'));
      expect(ints(t(r.prompt, 'ta'))).toEqual(nums);
      let right: number[];
      if (r.find === 'rule') {
        const cards = r.cards.map(name);
        expect(new Set(cards).size).toBe(4);
        right = cards.flatMap((c, i) => (possible.some(([n]) => n === c) ? [i] : []));
        expect(nums).toEqual([]);
      } else {
        expect(new Set(r.numbers).size).toBe(4);
        right = r.numbers.flatMap((n, i) => (possible.some(([, f]) => (r.find === 'out' ? f(x) === n : f(n) === y)) ? [i] : []));
        expect(nums).toEqual([r.find === 'out' ? x : y]);
        expect(nums).not.toContain(r.numbers[picked]);
        for (const h of r.hints) for (const lang of ['en', 'ta'] as const) expect(ints(t(h, lang))).not.toContain(r.numbers[picked]);
      }
      // exactly one choice is right, and it is the one in `solve`
      expect(right).toEqual([picked]);
      // ranges
      const all = [...r.jars.flat(), ...r.fresh, ...r.numbers];
      expect(Math.min(...all)).toBeGreaterThan(0);
      expect(Math.max(...[...r.jars.flat(), ...r.fresh])).toBeLessThanOrEqual(tier === 'class1' ? 20 : 100);
      if (tier === 'class1') { expect(Math.max(...all)).toBeLessThanOrEqual(20); for (const c of [r.rule, ...r.cards]) expect(name(c)).toMatch(/^(\+[1-5]|−[1-3]|double)$/); }
      // the explanation: every sum in it is true and names a jar of this round
      const sums = [...t(r.why, 'en').matchAll(/(\d+(?: [+−×] \d+)+) = (\d+)/g)];
      expect(sums).toHaveLength(r.find === 'rule' ? 3 : 1);
      for (const [, left, sum] of sums) {
        const value = Function(`return ${left.replace(/−/g, '-').replace(/×/g, '*')}`)() as number;
        expect(value).toBe(Number(sum));
        expect([...r.jars, r.fresh]).toContainEqual([Number(left.split(' ')[0]), value]);
      }
      // the slips: each one is true
      for (let i = 0; i < 4; i++) if (i !== picked) {
        const { say, jar } = machineSlip(r, i);
        const text = t(say, 'en');
        if (r.find === 'rule') {
          const z = BY_NAME.get(name(r.cards[i]))!(r.jars[jar][0]);
          expect(z).toBeGreaterThanOrEqual(0); expect(z).not.toBe(r.jars[jar][1]);
          if (tier === 'class1') expect(z).toBeLessThanOrEqual(20);
          expect(text).toBe(`Card “${name(r.cards[i])}”: ${r.jars[jar][0]} would turn into ${z}. But look, ${r.jars[jar][1]} came out.`);
        } else if (r.find === 'in') {
          const z = possible[0][1](r.numbers[i]);
          expect(z).toBeGreaterThanOrEqual(0); expect(z).not.toBe(y); expect(z).toBeLessThanOrEqual(200);
          expect(ints(text)).toEqual([r.numbers[i], z, y]);
        } else {
          const got = r.numbers[i];
          const [a, b] = r.jars[jar];
          const times = text.includes('times');
          expect(ints(text)).toEqual([x, got, times ? got / x : Math.abs(got - x), a, b]);
          expect(times ? b / a : b - a).not.toBe(times ? got / x : got - x);
          expect(text).not.toContain(String(name(r.rule)));
        }
        expect(t(say, 'ta')).not.toMatch(/[{}]|undefined/);
      }
    });
    expect(names.has('+3')).toBe(tier === 'class1');
    for (const n of tier === 'class1' ? ['+1', '+5', '−1', '−3', 'double'] : ['×2', '×10', 'double, then +1', '+25', '−25']) expect(names, n).toContain(n);
  });
  it('wrong cards often fit one of the jars, so that one jar is not enough', () => {
    let some = 0;
    for (let seed = 1; seed <= 150; seed++) for (const r of rounds('advance', seed)) if (r.find === 'rule' && r.cards.some((c) => c !== r.rule && name(c) !== name(r.rule) && r.jars.some(([x, y]) => BY_NAME.get(name(c))!(x) === y))) some++;
    expect(some).toBeGreaterThan(200);
  });
  it('a broken round is noticed', () => {
    const g = playGame('machine')!;
    const [out, , rule] = rounds('class1', 5);
    expect([...g.check(out), ...g.check(rule)]).toEqual([]);
    for (const bad of [{ ...out, jars: [[1, 2], [2, 4], [3, 9]] }, { ...out, numbers: out.numbers.map(() => 1) }, { ...out, jars: [out.jars[0], out.jars[0], out.jars[0]] }, { ...rule, cards: rule.cards.filter((c) => c !== rule.rule) }, { ...rule, cards: [rule.rule, rule.rule, ...rule.cards.slice(0, 2)] }]) expect(g.check(bad as never)).not.toEqual([]);
  });
});
