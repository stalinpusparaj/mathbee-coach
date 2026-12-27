import { createRng, hashString, type Rng } from '../engine/rng';
import { msg, type Msg } from '../engine/types';

/** Close Enough: everyday estimates (bills, discounts, journeys). No clock; near counts. */
export const GUESS_QUESTIONS = 8;
export const GUESS_POINTS = 3;
export interface Guess { kind: string; text: Msg; ans: number; /** a quick way to get near, shown afterwards */ trick: Msg }

/** Indian digit grouping: 1,23,456 (at most one decimal, and only for small numbers). */
export const fmt = (n: number): string => (Math.abs(n) < 100 ? Math.round(n * 10) / 10 : Math.round(n)).toLocaleString('en-IN');
const near = (n: number, to: number) => Math.max(to, Math.round(n / to) * to);

const KINDS: Record<string, (rng: Rng) => Omit<Guess, 'kind'>> = {
  tip: (rng) => {
    const a = rng.int(612, 2890);
    const p = rng.pick([5, 10, 15]);
    const r = near(a, a < 1000 ? 50 : 100);
    return { text: msg('night.g.tip', { a: fmt(a), p }), ans: (a * p) / 100, trick: msg('night.g.pctTrick', { p, r: fmt(r), x: fmt((r * p) / 100) }) };
  },
  off: (rng) => {
    const a = rng.int(8, 48) * 100 - 1;
    const p = rng.pick([15, 20, 30, 35, 40, 45, 60]);
    return { text: msg('night.g.off', { a: fmt(a), p }), ans: (a * (100 - p)) / 100, trick: msg('night.g.offTrick', { q: 100 - p, r: fmt(a + 1), x: fmt(((a + 1) * (100 - p)) / 100) }) };
  },
  gst: (rng) => {
    const a = rng.int(415, 4890);
    const p = rng.pick([5, 18]);
    const r = near(a, 100);
    return { text: msg('night.g.gst', { a: fmt(a), p }), ans: (a * (100 + p)) / 100, trick: msg('night.g.gstTrick', { a: fmt(a), p, r: fmt(r), x: fmt((r * p) / 100) }) };
  },
  split: (rng) => {
    const k = rng.int(3, 9);
    const a = rng.int(130, 640) * k + rng.int(1, k - 1);
    const each = near(a / k, 10);
    return { text: msg('night.g.split', { a: fmt(a), k }), ans: a / k, trick: msg('night.g.splitTrick', { k, r: fmt(each * k), x: fmt(each) }) };
  },
  year: (rng) => {
    const a = rng.pick([149, 199, 249, 349, 399, 499, 649, 799, 1199, 1499]);
    return { text: msg('night.g.year', { a: fmt(a) }), ans: a * 12, trick: msg('night.g.yearTrick', { r: fmt(a + 1), x: fmt((a + 1) * 12) }) };
  },
  fuel: (rng) => {
    const e = rng.int(12, 24);
    const d = rng.int(160, 890);
    return { text: msg('night.g.fuel', { e, d }), ans: d / e, trick: msg('night.g.fuelTrick', { e, x: e * 10 }) };
  },
  room: (rng) => {
    const [a, b] = [rng.int(11, 24), rng.int(11, 24)];
    return { text: msg('night.g.room', { a, b }), ans: a * b, trick: msg('night.g.roomTrick', { a, b, x: a * 10, y: a * (b - 10), c: b - 10 }) };
  },
  drive: (rng) => {
    const s = rng.int(6, 16) * 5;
    const d = rng.int(Math.ceil(s / 5), Math.floor(s * 1.7));
    return { text: msg('night.g.drive', { d, s }), ans: (d / s) * 60, trick: msg('night.g.driveTrick', { s, x: fmt(s / 6) }) };
  },
  kilo: (rng) => {
    const g = rng.pick([150, 250, 350, 400, 750]);
    const a = rng.int(38, 290);
    return { text: msg('night.g.kilo', { g, a }), ans: (a * 1000) / g, trick: msg('night.g.kiloTrick', { g, x: fmt(1000 / g), a }) };
  },
  times: (rng) => {
    // only pairs with an easy sum close by: round one number, or one up and the other down
    for (;;) {
      const [a, b] = [rng.int(31, 98), rng.int(31, 98)];
      const [lo, hi] = [(n: number) => Math.floor(n / 10) * 10, (n: number) => Math.ceil(n / 10) * 10];
      const off = ([r, s]: number[]) => Math.abs(r * s - a * b) / (a * b);
      const [r, s] = [[near(a, 10), b], [a, near(b, 10)], [lo(a), hi(b)], [hi(a), lo(b)]].sort((x, y) => off(x) - off(y))[0];
      if (a % 10 === 0 || b % 10 === 0 || off([r, s]) > 0.04) continue;
      return { text: msg('night.g.times', { a, b }), ans: a * b, trick: msg('night.g.timesTrick', { r, s, x: fmt(r * s) }) };
    }
  },
};
export const GUESS_KINDS = Object.keys(KINDS);

/** One round: eight different kinds of question. */
export function guessRound(seed: number): Guess[] {
  const rng = createRng(hashString(`guess:${seed >>> 0}`));
  return rng.shuffle(GUESS_KINDS).slice(0, GUESS_QUESTIONS).map((kind) => ({ kind, ...KINDS[kind](rng) }));
}

/** How far off a guess is, as a part of the answer (0.05 = 5%). */
export const offBy = (ans: number, typed: number): number => Math.abs(typed - ans) / ans;

/** 3 within 2%, 2 within 5%, 1 within 10%. The nearest whole number always counts as exact. */
export function guessPoints(ans: number, typed: number): 0 | 1 | 2 | 3 {
  if (Math.abs(typed - ans) <= 0.5) return 3;
  const off = offBy(ans, typed);
  return off <= 0.02 ? 3 : off <= 0.05 ? 2 : off <= 0.1 ? 1 : 0;
}
