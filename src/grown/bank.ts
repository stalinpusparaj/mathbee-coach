import { createRng, hashString, type Rng } from '../engine/rng';
import { msg, type Msg } from '../engine/types';

/** Mental arithmetic for grown-ups: eight skills, ten levels, whole-number answers from 1 up. */
export const SKILLS = ['add', 'sub', 'mul', 'div', 'pct', 'frac', 'power', 'gap'] as const;
export type Skill = (typeof SKILLS)[number];
export type Topic = 'all' | Skill;
export const MAX_LEVEL = 10;

export interface NightQuestion { skill: Skill; level: number; text: Msg; ans: number }

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const at = <T,>(xs: readonly T[], level: number): T => xs[Math.min(MAX_LEVEL, Math.max(1, level)) - 1];

const SIZE = [39, 60, 99, 150, 250, 400, 600, 800, 950, 999] as const;
/** [lowest, highest] of both factors, for × and (backwards) for ÷ */
const FACTORS: readonly (readonly [number, number, number, number])[] = [
  [4, 9, 4, 9], [6, 9, 6, 12], [3, 9, 11, 19], [3, 9, 12, 39], [4, 9, 21, 99],
  [11, 19, 11, 19], [12, 25, 11, 19], [12, 39, 12, 29], [21, 59, 12, 39], [31, 99, 21, 69],
];
const PERCENTS: readonly (readonly number[])[] = [
  [50, 10, 25], [50, 10, 25, 20], [20, 5, 75, 30], [5, 75, 30, 40, 70], [15, 35, 40, 60], [15, 35, 45, 90],
  [12, 45, 65, 85], [12, 18, 65, 85], [16, 24, 48, 95], [17, 23, 37, 62, 8],
];
const PARTS: readonly (readonly number[])[] = [
  [2, 3, 4], [3, 4], [3, 4, 5], [4, 5, 6], [5, 6, 8], [6, 8], [6, 7, 8], [7, 8, 9], [7, 9, 12], [8, 9, 12, 15],
];

const GEN: Record<Skill, (rng: Rng, level: number) => { text: Msg; ans: number }> = {
  add: (rng, l) => {
    const hi = at(SIZE, l);
    const lo = Math.max(11, Math.floor(hi / 3));
    const [a, b] = [rng.int(lo, hi), rng.int(lo, hi)];
    return { text: msg('night.q.add', { a, b }), ans: a + b };
  },
  sub: (rng, l) => {
    const hi = at(SIZE, l);
    const a = rng.int(Math.max(25, Math.floor(hi / 2)), hi);
    const b = rng.int(11, a - 5);
    return { text: msg('night.q.sub', { a, b }), ans: a - b };
  },
  mul: (rng, l) => {
    const [p, q, r, s] = at(FACTORS, l);
    const [a, b] = rng.shuffle([rng.int(p, q), rng.int(r, s)]);
    return { text: msg('night.q.mul', { a, b }), ans: a * b };
  },
  div: (rng, l) => {
    const [p, q, r, s] = at(FACTORS, l);
    const [b, ans] = [rng.int(p, q), rng.int(r, s)];
    return { text: msg('night.q.div', { a: b * ans, b }), ans };
  },
  pct: (rng, l) => {
    const p = rng.pick(at(PERCENTS, l));
    const step = 100 / gcd(p, 100);
    let n = 100;
    // "17% of 100" gives itself away
    while (n === 100) n = step * rng.int(Math.ceil(20 / step), Math.max(3, Math.floor((120 + l * 60) / step)));
    return { text: msg('night.q.pct', { p, n }), ans: (p * n) / 100 };
  },
  frac: (rng, l) => {
    const d = rng.pick(at(PARTS, l));
    const tops = Array.from({ length: d - 1 }, (_, i) => i + 1).filter((n) => gcd(n, d) === 1 && (l < 3 || d === 2 || n > 1));
    const n = rng.pick(tops);
    const k = rng.int(3, 6 + l * 2);
    return { text: msg('night.q.frac', { n, d, m: d * k }), ans: n * k };
  },
  power: (rng, l) => {
    const n = l < 4 ? rng.int(4, 12) : l < 7 ? rng.int(11, 20) : rng.int(16, 35);
    if (l >= 7 && rng.bool(0.3)) { const c = rng.int(3, 12); return { text: msg('night.q.cube', { n: c }), ans: c ** 3 }; }
    return rng.bool() ? { text: msg('night.q.square', { n }), ans: n * n } : { text: msg('night.q.root', { n: n * n }), ans: n };
  },
  gap: (rng, l) => {
    if (l < 4) { const [a, ans] = [rng.int(12, 40 * l), rng.int(12, 40 * l)]; return { text: msg('night.q.gapAdd', { a, s: a + ans }), ans }; }
    const a = l < 8 ? rng.int(3, 9) : rng.int(11, 19);
    const ans = rng.int(4, 10 + l);
    if (l < 6) return { text: msg('night.q.gapMul', { a, s: a * ans }), ans };
    const c = rng.int(3, 9 + l);
    return { text: msg('night.q.gapBoth', { a, c, s: a * ans + c }), ans };
  },
};

export type Weights = Partial<Record<Skill, number>>;

/** The question at one place of a run: always the same for the same seed, place and level. */
export function nightQuestion(seed: number, place: number, level: number, topic: Topic = 'all', weights: Weights = {}, before?: Skill): NightQuestion {
  const rng = createRng(hashString(`night:${seed >>> 0}:${place}:${level}`));
  let skill: Skill;
  if (topic !== 'all') skill = topic;
  else {
    const from = SKILLS.filter((s) => s !== before); // never the same kind twice running
    let x = rng.next() * from.reduce((sum, s) => sum + (weights[s] ?? 1), 0);
    skill = from.find((s) => (x -= weights[s] ?? 1) < 0) ?? from[from.length - 1];
  }
  return { skill, level, ...GEN[skill](rng, level) };
}
