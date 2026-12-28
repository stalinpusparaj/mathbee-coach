import { opt } from './template';
import { msg, type AnswerSpec, type ChoiceOption, type FigureItem, type Msg, type Response } from './types';
import type { Rng } from './rng';

/** Fractions (A09). A fraction is always a pair [top, bottom]; nothing is ever turned into a decimal. */
export type Frac = [n: number, d: number];

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Cannot be written with smaller numbers, so there is only one right way to write it. */
export const lowest = ([n, d]: Frac): boolean => gcd(n, d) === 1;
/** The same amount, whatever the numbers. */
export const same = ([a, b]: Frac, [c, d]: Frac): boolean => a * d === c * b;
/** More than zero when the first is the bigger amount. */
export const cmp = ([a, b]: Frac, [c, d]: Frac): number => a * d - c * b;

/** "3/8" in a sentence. */
export const frac = (n: number, d: number): Msg => msg('frac', { n, d });
/** "three eighths": the name in the child's language. */
export const fracName = (n: number, d: number): Msg => msg('fractionName', { n, d });
export const fracId = (n: number, d: number): string => `f${n}_${d}`;
/** A choice written the school way; the words are for screen readers and printed sheets. */
export const fracOpt = (n: number, d: number): ChoiceOption => opt(fracId(n, d), frac(n, d), { type: 'frac', n, d });
export const nameOpt = (n: number, d: number): ChoiceOption => opt(fracId(n, d), fracName(n, d));
/** The fraction a child picked or typed, if it is one. */
export function given(r: Response): Frac | null {
  if (r.kind === 'choice') { const m = /^f(\d+)_(\d+)$/.exec(r.value ?? ''); return m ? [Number(m[1]), Number(m[2])] : null; }
  if (r.kind === 'fields') { const { n, d } = r.values; return typeof n === 'number' && typeof d === 'number' ? [n, d] : null; }
  return null;
}
export const is = (f: Frac | null, n: number, d: number): boolean => !!f && f[0] === n && f[1] === d;

/** Two boxes, one above the other. Only used when the fraction has one right way of being written. */
export const fracFields = (n: number, d: number): AnswerSpec => ({ kind: 'fields', stack: true, fields: [{ id: 'n', label: msg('frac.top'), value: n }, { id: 'd', label: msg('frac.bottom'), value: d }] });

/**
 * Four fractions to choose from: the right one and three slips. No two of them are the same amount,
 * so a child who knows that 2/4 is a half can never be marked wrong for it.
 */
export function fracChoice(rng: Rng, right: Frac, slips: Frac[], make: (n: number, d: number) => ChoiceOption = fracOpt, count = 4): AnswerSpec {
  const picked: Frac[] = [right];
  const fits = (f: Frac) => f[0] >= 1 && f[1] >= 1 && f[0] <= 12 && f[1] <= 24 && picked.every((p) => !same(p, f));
  for (const f of slips) if (picked.length < count && fits(f)) picked.push(f);
  for (let k = 1; picked.length < count && k < 12; k++) for (const f of [[right[0] + k, right[1]], [right[0] - k, right[1]], [right[0], right[1] + k]] as Frac[]) if (picked.length < count && f[0] !== f[1] && fits(f)) picked.push(f);
  return { kind: 'choice', options: rng.shuffle(picked.map(([n, d]) => make(n, d))), value: fracId(right[0], right[1]) };
}

/** Sizes of the parts of a figure, as shares of the whole. */
export const sharesOf = (f: Pick<FigureItem, 'd' | 'weights'>): number[] => {
  const w = f.weights ?? Array<number>(f.d).fill(1);
  const all = w.reduce((s, x) => s + x, 0);
  return w.map((x) => x / all);
};
export const isFair = (f: Pick<FigureItem, 'd' | 'weights'>): boolean => !f.weights || new Set(f.weights).size === 1;

/** Tiles in rows: a row holds whole groups, so that the groups can be ringed. */
export function rowsFor(d: number, per: number): number {
  for (let g = d; g >= 1; g--) if (d % g === 0 && per * g <= 8) return per * g;
  return per;
}

export const TREATS = { cookie: '🍪', berry: '🍓', mango: '🥭', nut: '🌰' } as const;
