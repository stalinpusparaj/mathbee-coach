import { opt } from './template';
import { msg, type AnswerSpec, type ChoiceOption, type DataRow, type DataTheme, type Msg } from './types';
import type { Rng } from './rng';

/**
 * Data handling (A10). A chart is a list of rows: what was counted, and how many of each. Tally marks, pictures,
 * tables and bars are four ways of showing the same rows; every one of them is drawn from these numbers.
 */
export const DATA: Record<DataTheme, { rows: Record<string, string>; /** the rows keep their order (the days of a week) */ ordered?: boolean }> = {
  visitors: { rows: { butterfly: '🦋', bee: '🐝', ladybird: '🐞', snail: '🐌', ant: '🐜', bird: '🐦' } },
  flowers: { rows: { rose: '🌹', sunflower: '🌻', tulip: '🌷', daisy: '🌼', hibiscus: '🌺' } },
  fruit: { rows: { mango: '🥭', banana: '🍌', apple: '🍎', grapes: '🍇', orange: '🍊', melon: '🍉' } },
  // one kind of thing counted on each day: every row has the same picture
  days: { rows: { mon: '🍯', tue: '🍯', wed: '🍯', thu: '🍯', fri: '🍯', sat: '🍯' }, ordered: true },
};
export const THEMES = Object.keys(DATA) as DataTheme[];
export const iconOf = (theme: DataTheme, id: string): string => DATA[theme].rows[id] ?? '';
/**
 * In a chart with a key every row uses the same picture: a star for visitors, a blossom for flowers, a face for
 * children. Each is one round thing, so that half of it is plainly half a picture.
 */
export const KEY_ICON: Record<DataTheme, string> = { visitors: '⭐', flowers: '🌸', fruit: '🙂', days: '🍯' };
/** The picture that is repeated along a row. */
export const pictureOf = (theme: DataTheme, id: string, key: number): string => (key > 1 ? KEY_ICON[theme] : iconOf(theme, id));
/** Every row has a picture of its own (not the days of a week). */
export const ownIcons = (theme: DataTheme): boolean => !DATA[theme].ordered;

/** "butterflies" inside a sentence. */
export const kind = (id: string): Msg => msg(`data.c.${id}`);
/** The same words with a capital letter, for the start of a sentence, a chart or a button. */
export const cap = (m: Msg): Msg => ({ k: 'cap', p: { m } });
export const rowOpt = (id: string): ChoiceOption => opt(id, cap(kind(id)));

/** Two children and the things they collect, for a table with two columns of numbers. */
export const KIDS: [string, string][] = [['anu', 'ravi'], ['meena', 'kavin'], ['ila', 'arun']];
export const OWNED = ['pencil', 'book', 'marble', 'sticker', 'shell', 'ball', 'kite', 'crayon'];
export const kid = (id: string): Msg => msg(`data.kid.${id}`);
export const owned = (id: string): Msg => msg(`data.thing.${id}`);

/** Tally marks: bundles of five, and the single marks after them. */
export const bundles = (n: number): [five: number, single: number] => [Math.floor(n / 5), n % 5];
/** A bar graph always has ten steps on its side. */
export const AXIS_STEPS = 10;

export const valueOf = (rows: DataRow[], id: string): number => rows.find((r) => r.id === id)?.value ?? 0;
export const totalOf = (rows: DataRow[]): number => rows.reduce((s, r) => s + r.value, 0);
/** From the biggest number down. */
export const ranked = (rows: DataRow[]): DataRow[] => [...rows].sort((a, b) => b.value - a.value);

/**
 * Rows for one chart. All the numbers differ, so there is one most, one least and one second most.
 * `tie` makes exactly one pair equal, and never the biggest or the smallest number.
 */
export function rowsOf(rng: Rng, theme: DataTheme, count: number, lo: number, hi: number, o: { step?: number; tie?: boolean } = {}): DataRow[] {
  const all = Object.keys(DATA[theme].rows);
  const ids = DATA[theme].ordered ? all.slice(0, count) : rng.shuffle(all).slice(0, count);
  const step = o.step ?? 1;
  const pool: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) pool.push(v);
  const vs = rng.shuffle(pool).slice(0, ids.length);
  if (vs.length < ids.length || (o.tie && vs.length < 4)) throw new Error('not enough different numbers');
  if (o.tie) { const up = [...vs].sort((a, b) => a - b); vs[vs.indexOf(up[2])] = up[1]; }
  return ids.map((id, i) => ({ id, value: vs[i] }));
}

/**
 * Number choices: the right one, the slips that must be offered (as many as fit), then others to fill up.
 * Every wrong choice is a number a child can really arrive at, and none of them is 0.
 */
export function slipChoice(rng: Rng, right: number, first: number[], more: number[] = [], count = 4): AnswerSpec {
  const out: number[] = [];
  const add = (v: number) => { if (out.length < count - 1 && v !== right && v > 0 && Number.isInteger(v) && !out.includes(v)) out.push(v); };
  first.forEach(add);
  rng.shuffle(more).forEach(add);
  for (let d = 1; out.length < count - 1; d++) { add(right + d); add(right - d); }
  return { kind: 'choice', options: rng.shuffle([right, ...out]).map((v) => opt(`n${v}`, msg('num', { n: v }))), value: `n${right}` };
}
