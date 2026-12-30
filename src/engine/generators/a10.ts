import type { Generated, TemplateDef } from '../template';
import { diagnoseNumber, expectedNumber, opt, responseNumber } from '../template';
import { bundles, cap, DATA, kid, KIDS, kind, owned, OWNED, ranked, rowOpt, rowsOf, slipChoice, THEMES, totalOf, valueOf } from '../data';
import { joinMsgs, msg, type DataRow, type DataTheme, type ErrorTag, type Msg, type QuestionInstance, type Response } from '../types';
import type { Rng } from '../rng';

/**
 * A10 Data handling (Advance): Peacock's garden count. First the counting itself, with tally marks in bundles of
 * five. Then the same numbers as pictures, as a table and as bars: reading one number, comparing two, finding the
 * most and the least, how many more, and how many altogether. The workbook has tables, picture charts with and
 * without a key, and a column graph; tally marks come before it (prerequisite), and an axis in bigger steps, half
 * pictures, a covered number and "which sentence fits" go beyond it (extension).
 * Every question says what was counted, so a number is always a number of something.
 */
type Chart = Extract<QuestionInstance['scene'], { type: 'chart' }>;
type Show = Chart['show'];
type Diag = NonNullable<TemplateDef['diagnose']>;
const chartOf = (q: QuestionInstance): Chart | null => (q.scene.type === 'chart' ? q.scene : null);
/** The same question in the words of what was counted: visitors came, flowers are in bloom, children like a fruit, jars were filled. */
const ask = (key: string, theme: DataTheme, p?: Msg['p']): Msg => msg(`a10.${key}.${theme}`, p);

const RANGE: Record<Show, [lo: number, hi: number]> = { tally: [3, 19], pictures: [4, 14], table: [9, 35], bars: [2, 10] };
const SIZE: Record<Show, number[]> = { tally: [3, 4], pictures: [4, 5], table: [5, 5, 6], bars: [4, 5] };
/** One chart with one picture, one mark or one step for each thing that was counted. */
function chart(rng: Rng, show: Show, o: { count?: number; tie?: boolean; lo?: number; hi?: number } = {}): Chart {
  const theme = rng.pick(THEMES);
  const count = Math.min(o.count ?? rng.pick(SIZE[show]), Object.keys(DATA[theme].rows).length);
  const rows = rowsOf(rng, theme, count, o.lo ?? RANGE[show][0], o.hi ?? RANGE[show][1], { tie: o.tie });
  return { type: 'chart', show, theme, rows, pick: [], ...(show === 'bars' ? { step: 1 } : {}), ...(show === 'pictures' ? { key: 1 } : {}) };
}
/** A picture chart with a key: each picture stands for 2, 5 or 10. */
function scaled(rng: Rng, o: { key?: number; count?: number; max?: number } = {}): Chart {
  const theme = rng.pick(THEMES);
  const key = o.key ?? rng.pick([2, 5, 5, 10]);
  return { type: 'chart', show: 'pictures', theme, key, rows: rowsOf(rng, theme, o.count ?? rng.pick([4, 5]), key, (o.max ?? 6) * key, { step: key }), pick: [] };
}
const neighbours = (rows: DataRow[], i: number): number[] => [rows[i - 1], rows[i + 1]].filter((x): x is DataRow => !!x).map((x) => x.value);
const others = (s: Chart, id: string): number[] => s.rows.filter((x) => x.id !== id).map((x) => x.value);

// ---------- what a wrong number may mean ----------
/** The number of a row that was not asked about. */
const otherRow = (s: Chart, r: Response): ErrorTag | null => { const got = responseNumber(r); return got !== null && s.rows.some((x) => !s.pick.includes(x.id) && x.value === got) ? 'wrong-row' : null; };
/** A bundle counted as four marks, or as one. */
const bundleSlip = (v: number, r: Response): ErrorTag | null => { const got = responseNumber(r); const [b, one] = bundles(v); return got !== null && b > 0 && (got === b * 4 + one || got === b + one) ? 'bundle-of-five' : null; };
const readDiag: Diag = (q, r) => { const s = chartOf(q); return s ? otherRow(s, r) ?? diagnoseNumber(valueOf(s.rows, s.pick[0]), r) : null; };
/** A picture chart with a key: the pictures were counted, or the key was added on and not counted in steps. */
const keyDiag: Diag = (q, r) => {
  const s = chartOf(q);
  if (!s) return null;
  const key = s.key ?? 1;
  const v = valueOf(s.rows, s.pick[0]);
  const got = responseNumber(r);
  if (got === null) return 'no-answer';
  return got === v / key || got === v / key + key ? 'key-ignored' : otherRow(s, r) ?? diagnoseNumber(v, r);
};
/** How many more: the two numbers added, one of them given back, or the pictures counted without the key. */
const gapDiag: Diag = (q, r) => {
  const s = chartOf(q);
  const got = responseNumber(r);
  if (!s) return null;
  if (got === null) return 'no-answer';
  const [x, y] = s.pick.map((id) => valueOf(s.rows, id));
  const d = Math.abs(x - y);
  if (got === x + y) return 'gap-added';
  if ((s.key ?? 1) > 1 && got === d / s.key!) return 'key-ignored';
  return got === x || got === y ? 'intermediate-step' : diagnoseNumber(d, r);
};
/** Two numbers of one chart, or of one row of the children's table. */
const pairOf = (q: QuestionInstance): [number, number] | null => {
  const s = q.scene;
  if (s.type === 'chart') return [valueOf(s.rows, s.pick[0]), valueOf(s.rows, s.pick[1])];
  return s.type === 'table' && s.pick.row !== undefined ? [s.rows[s.pick.row].values[0], s.rows[s.pick.row].values[1]] : null;
};
const someDiag: Diag = (q, r) => {
  const pair = pairOf(q);
  const got = responseNumber(r);
  if (!pair) return null;
  if (got === null) return 'no-answer';
  const [x, y] = pair;
  if (got === Math.abs(x - y)) return 'wrong-operation';
  if (got === x || got === y) return 'intermediate-step';
  return Math.abs(got - (x + y)) === 10 ? 'regroup-missed' : diagnoseNumber(x + y, r);
};
const allDiag: Diag = (q, r) => {
  const s = chartOf(q);
  const got = responseNumber(r);
  if (!s) return null;
  if (got === null) return 'no-answer';
  const total = totalOf(s.rows);
  if ((s.key ?? 1) > 1 && got === total / s.key!) return 'key-ignored';
  if (s.rows.some((x) => got === total - x.value)) return 'row-left-out';
  return Math.abs(got - total) === 10 ? 'regroup-missed' : diagnoseNumber(total, r);
};

// ---------- questions that come in more than one chart ----------
/** How many more, or how many fewer: both ways round are the same sum. */
function gap(rng: Rng, s: Chart, hints: Msg[]): Generated {
  const [hi, lo] = ranked(rng.shuffle(s.rows).slice(0, 2));
  const key = s.key ?? 1;
  const d = hi.value - lo.value;
  return {
    prompt: ask(rng.bool(0.35) ? 'gapFewer' : 'gap', s.theme, { a: kind(hi.id), b: kind(lo.id) }),
    scene: { ...s, pick: [hi.id, lo.id] },
    // one of the two numbers, both added, the pictures without their key; then a near miss
    answer: slipChoice(rng, d, [rng.pick([hi.value, lo.value]), hi.value + lo.value, ...(key > 1 ? [d / key] : [])], [d + key, d - key, hi.value, lo.value].filter((v) => v > 0)),
    hints,
    explain: msg('a10.explainGap', { a: cap(kind(hi.id)), x: hi.value, b: kind(lo.id), y: lo.value, d }),
    plainPicture: true,
  };
}
/** The children's table: a row of things, and how many of them each of two children has. */
function kidsTable(rng: Rng, fix: (x: number, y: number) => number) {
  const [a, b] = rng.pick(KIDS);
  const things = rng.shuffle(OWNED).slice(0, 4);
  const at = rng.int(0, things.length - 1);
  const rows = things.map((id, i) => { const x = rng.int(2, 9); const y = rng.int(2, 9); return { label: owned(id), values: [x, i === at ? fix(x, y) : y] }; });
  const scene: QuestionInstance['scene'] = { type: 'table', cols: [kid(a), kid(b)], rows, pick: { row: at } };
  return { a, b, thing: things[at], x: rows[at].values[0], y: rows[at].values[1], scene };
}

export const A10: TemplateDef[] = [
  // ---- Explore ----
  {
    id: 'a10-e-mark', category: 'A10', stage: 'explore', subskill: 'A10.tally', source: 'prerequisite',
    title: 'Garden watch: one tally mark for every visitor of one kind',
    generate: (rng) => {
      const [target, ...rest] = rng.shuffle(Object.keys(DATA.visitors.rows)).slice(0, rng.pick([2, 3, 3]));
      const n = rng.int(4, 9);
      const items = rng.shuffle([...Array<string>(n).fill(target), ...rest.flatMap((id) => Array<string>(rng.int(2, 4)).fill(id))]);
      return {
        prompt: msg('a10.mark', { c: kind(target) }), plain: msg('a10.markPlain', { c: kind(target) }),
        scene: { type: 'watch', theme: 'visitors', items, target },
        answer: { kind: 'number', byScene: true, value: n, min: 0, max: 20 },
        hints: [msg('hint.a10.oneEach'), msg('hint.a10.fifthAcross')],
        explain: msg('a10.explainMark', { n, c: kind(target) }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const v = expectedNumber(q.answer); const got = responseNumber(r); return v === null ? null : got !== null && got < v - 1 ? 'skipped-object' : diagnoseNumber(v, r); },
  },
  {
    id: 'a10-e-tally', category: 'A10', stage: 'explore', subskill: 'A10.tally', source: 'prerequisite',
    title: 'Read tally marks: bundles of five and single marks',
    generate: (rng) => {
      // the row that is asked for has at least one bundle and some single marks
      const fits = (x: DataRow) => x.value > 5 && x.value % 5 !== 0;
      let s = chart(rng, 'tally');
      for (let i = 0; i < 20 && !s.rows.some(fits); i++) s = chart(rng, 'tally');
      const row = rng.pick(s.rows.filter(fits));
      const [b, one] = bundles(row.value);
      return {
        prompt: ask('count', s.theme, { c: kind(row.id) }),
        scene: { ...s, pick: [row.id] },
        answer: slipChoice(rng, row.value, [b * 4 + one, b + one], [row.value + 1, row.value - 1, row.value + 5, ...others(s, row.id)]),
        hints: [msg('hint.a10.bundleFive'), msg('hint.a10.fivesThenOnes')],
        explain: msg('a10.explainTally', { b, fives: b * 5, one, v: row.value }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const s = chartOf(q); return s ? bundleSlip(valueOf(s.rows, s.pick[0]), r) ?? readDiag(q, r) : null; },
  },
  {
    id: 'a10-e-count', category: 'A10', stage: 'explore', subskill: 'A10.picture', source: 'observed',
    title: 'Count one row of a picture chart: one picture for each',
    generate: (rng) => {
      const s = chart(rng, 'pictures');
      const row = rng.pick(s.rows.filter((x) => x.value >= 6));
      return {
        prompt: ask('count', s.theme, { c: kind(row.id) }),
        scene: { ...s, pick: [row.id] },
        // the workbook offers numbers that are one apart, so every picture has to be counted
        answer: slipChoice(rng, row.value, [rng.pick([row.value - 1, row.value + 1])], [row.value - 1, row.value + 1, ...others(s, row.id)]),
        hints: [msg('hint.a10.findRow', { c: kind(row.id) }), msg('hint.a10.pointEach')],
        explain: msg('a10.explainCount', { c: kind(row.id), v: row.value }),
        plainPicture: true,
      };
    },
    diagnose: readDiag,
  },
  {
    id: 'a10-e-more', category: 'A10', stage: 'explore', subskill: 'A10.picture', source: 'observed',
    title: 'Two rows of a picture chart: which has more, which has fewer?',
    generate: (rng) => {
      // four short rows: every row is one line of pictures
      const s = chart(rng, 'pictures', { count: 4, hi: 10 });
      const more = rng.bool();
      const [a, b] = rng.shuffle(s.rows).slice(0, 2);
      // now and then the two rows are equal, so "the same" is a real choice
      const tie = rng.bool(0.2);
      const rows = tie ? s.rows.map((x) => (x.id === b.id ? { ...x, value: a.value } : x)) : s.rows;
      const [win, lose] = (a.value > b.value) === more ? [a, b] : [b, a];
      return {
        prompt: ask(more ? 'more' : 'fewer', s.theme, { a: kind(a.id), b: kind(b.id) }),
        scene: { ...s, rows, pick: [a.id, b.id] },
        answer: { kind: 'choice', options: [rowOpt(a.id), rowOpt(b.id), opt('same', msg('a10.equal'))], value: tie ? 'same' : win.id },
        hints: [msg('hint.a10.twoRows'), msg('hint.a10.countBoth')],
        explain: tie ? msg('a10.explainSame', { a: cap(kind(a.id)), b: kind(b.id), x: a.value }) : msg(more ? 'a10.explainMore' : 'a10.explainFewer', { a: cap(kind(win.id)), x: win.value, b: kind(lose.id), y: lose.value }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => (r.kind === 'choice' && r.value && r.value !== 'same' && q.answer.kind === 'choice' && q.answer.value !== 'same' ? 'most-least' : 'other'),
  },
  {
    id: 'a10-e-read', category: 'A10', stage: 'explore', subskill: 'A10.table', source: 'observed',
    title: 'Read one number from a table',
    generate: (rng) => {
      const s = chart(rng, 'table');
      const i = rng.int(0, s.rows.length - 1);
      const row = s.rows[i];
      return {
        prompt: ask('count', s.theme, { c: kind(row.id) }),
        scene: { ...s, pick: [row.id] },
        // the rows just above and below, then a number that is in no row at all
        answer: slipChoice(rng, row.value, neighbours(s.rows, i), [row.value + 2, row.value - 2, ...others(s, row.id)]),
        hints: [msg('hint.a10.findRow', { c: kind(row.id) }), msg('hint.a10.across')],
        explain: msg('a10.explainRead', { c: kind(row.id), v: row.value }),
        plainPicture: true,
      };
    },
    diagnose: readDiag,
  },
  {
    id: 'a10-e-who', category: 'A10', stage: 'explore', subskill: 'A10.table', source: 'observed',
    title: 'A table of two children: who has more, who has fewer?',
    generate: (rng) => {
      const tie = rng.bool(0.2);
      const more = rng.bool();
      const tb = kidsTable(rng, (x, y) => (tie ? x : y === x ? (x % 8) + 2 : y));
      const first = (tb.x > tb.y) === more;
      const [win, lose, wx, wy] = first ? [tb.a, tb.b, tb.x, tb.y] : [tb.b, tb.a, tb.y, tb.x];
      const item = owned(tb.thing);
      return {
        prompt: msg(more ? 'a10.who.more' : 'a10.who.fewer', { item }),
        scene: tb.scene,
        answer: { kind: 'choice', options: [opt(tb.a, kid(tb.a)), opt(tb.b, kid(tb.b)), opt('same', msg('a10.who.same'))], value: tie ? 'same' : win },
        hints: [msg('hint.a10.findRow', { c: item }), msg('hint.a10.readWord')],
        explain: tie ? msg('a10.explainWho.same', { item, x: tb.x }) : msg(more ? 'a10.explainWho.more' : 'a10.explainWho.fewer', { a: kid(win), x: wx, b: kid(lose), y: wy, item }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => (r.kind === 'choice' && r.value && r.value !== 'same' && q.answer.kind === 'choice' && q.answer.value !== 'same' ? 'most-least' : 'other'),
  },
  // ---- Practise ----
  {
    id: 'a10-p-most', category: 'A10', stage: 'practise', subskill: 'A10.rank', source: 'observed',
    title: 'The most and the least in a whole chart',
    generate: (rng) => {
      const show = rng.pick(['table', 'pictures', 'bars', 'tally', 'key'] as const);
      const s = show === 'key' ? scaled(rng) : chart(rng, show, show === 'pictures' ? { hi: 10 } : {});
      const most = rng.bool();
      const order = most ? ranked(s.rows) : ranked(s.rows).reverse();
      // the other end, the one next to the answer, and one from the middle
      const offered = new Set([order[0], order[order.length - 1], order[1], ...order.slice(2, -1)].slice(0, 4).map((x) => x.id));
      return {
        prompt: ask(most ? 'most' : 'least', s.theme),
        scene: s,
        answer: { kind: 'choice', options: s.rows.filter((x) => offered.has(x.id)).map((x) => rowOpt(x.id)), value: order[0].id },
        hints: [msg(most ? 'hint.a10.biggest' : 'hint.a10.smallest'), msg('hint.a10.compareAll')],
        explain: msg(most ? 'a10.explainMost' : 'a10.explainLeast', { c: cap(kind(order[0].id)), v: order[0].value }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const s = chartOf(q); if (!s || r.kind !== 'choice') return 'other'; const order = ranked(s.rows); return (r.value === order[0].id || r.value === order[order.length - 1].id) ? 'most-least' : 'other'; },
  },
  {
    id: 'a10-p-second', category: 'A10', stage: 'practise', subskill: 'A10.rank', source: 'observed',
    title: 'The second most: put the numbers in order first',
    generate: (rng) => {
      const s = chart(rng, rng.pick(['table', 'table', 'bars', 'tally'] as const), { count: 4 });
      const order = ranked(s.rows);
      const offered = new Set(order.map((x) => x.id));
      return {
        prompt: ask('second', s.theme),
        scene: s,
        answer: { kind: 'choice', options: s.rows.filter((x) => offered.has(x.id)).map((x) => rowOpt(x.id)), value: order[1].id },
        hints: [msg('hint.a10.biggestFirst'), msg('hint.a10.nextDown')],
        explain: msg('a10.explainSecond', { top: cap(kind(order[0].id)), x: order[0].value, c: cap(kind(order[1].id)), v: order[1].value }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const s = chartOf(q); return s && r.kind === 'choice' && r.value === ranked(s.rows)[0].id ? 'most-least' : 'other'; },
  },
  {
    id: 'a10-p-same', category: 'A10', stage: 'practise', subskill: 'A10.rank', source: 'observed',
    title: 'Two rows with the same number',
    generate: (rng) => {
      // a table or a tally: the names of two rows on every button need the room a graph would take
      const s = chart(rng, rng.pick(['table', 'table', 'tally'] as const), { count: 4, tie: true });
      const pair = s.rows.filter((x) => s.rows.some((y) => y.id !== x.id && y.value === x.value));
      // near misses: each of the two with a row that is close to it
      const near = s.rows.filter((x) => !pair.includes(x)).sort((x, y) => Math.abs(x.value - pair[0].value) - Math.abs(y.value - pair[0].value));
      const two = (x: DataRow, y: DataRow) => { const [p, q] = s.rows.indexOf(x) < s.rows.indexOf(y) ? [x, y] : [y, x]; return opt(`${p.id}+${q.id}`, joinMsgs([cap(kind(p.id)), kind(q.id)])); };
      const right = two(pair[0], pair[1]);
      return {
        prompt: ask('same', s.theme),
        scene: s,
        answer: { kind: 'choice', options: rng.shuffle([right, two(pair[0], near[0]), two(pair[1], near[1])]), value: right.id },
        hints: [msg('hint.a10.twice'), msg('hint.a10.inOrder')],
        explain: msg('a10.explainSame', { a: cap(kind(pair[0].id)), b: kind(pair[1].id), x: pair[0].value }),
        plainPicture: true,
      };
    },
    diagnose: () => 'other',
  },
  {
    id: 'a10-p-key', category: 'A10', stage: 'practise', subskill: 'A10.key', source: 'observed',
    title: 'A picture chart with a key: each picture stands for 5',
    generate: (rng) => {
      const s = scaled(rng);
      const key = s.key!;
      const row = rng.pick(s.rows.filter((x) => x.value > key));
      const p = row.value / key;
      return {
        prompt: ask('count', s.theme, { c: kind(row.id) }),
        scene: { ...s, pick: [row.id] },
        // the pictures counted, the key added on; then a picture too many or too few
        answer: slipChoice(rng, row.value, [p, p + key], [row.value + key, row.value - key, ...others(s, row.id)]),
        hints: [msg('hint.a10.readKey', { key }), msg('hint.a10.skipCount', { key, seq: `${key}, ${2 * key}, ${3 * key}` })],
        explain: msg('a10.explainKey', { p, key, v: row.value }),
        plainPicture: true,
      };
    },
    diagnose: keyDiag,
  },
  {
    id: 'a10-p-draw', category: 'A10', stage: 'practise', subskill: 'A10.key', source: 'observed',
    title: 'Put up the pictures for a number: 20 is four pictures of 5',
    generate: (rng) => {
      // the number of pictures is never the number in the key
      const fits = (s: Chart) => s.rows.filter((x) => x.value > s.key! && x.value !== s.key! * s.key!);
      // four rows: on a worksheet the chart stands above a keypad
      let s = scaled(rng, { count: 4 });
      for (let i = 0; i < 20 && !fits(s).length; i++) s = scaled(rng, { count: 4 });
      const key = s.key!;
      const row = rng.pick(fits(s));
      const p = row.value / key;
      return {
        prompt: ask('draw', s.theme, { v: row.value, c: kind(row.id), key }), plain: msg('a10.drawPlain', { v: row.value, key }),
        scene: { ...s, pick: [row.id], fill: row.id },
        answer: { kind: 'number', byScene: true, value: p, min: 0, max: 12 },
        hints: [msg('hint.a10.readKey', { key }), msg('hint.a10.stepsTo', { key, v: row.value })],
        explain: msg('a10.explainDraw', { p, key, v: row.value }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const s = chartOf(q); const p = expectedNumber(q.answer); return !s || p === null ? null : responseNumber(r) === valueOf(s.rows, s.fill ?? '') ? 'key-ignored' : diagnoseNumber(p, r); },
  },
  {
    id: 'a10-p-bar', category: 'A10', stage: 'practise', subskill: 'A10.bars', source: 'observed',
    title: 'Read one bar of a bar graph',
    generate: (rng) => {
      const s = chart(rng, 'bars');
      const i = rng.int(0, s.rows.length - 1);
      const row = s.rows[i];
      return {
        prompt: ask('count', s.theme, { c: kind(row.id) }),
        scene: { ...s, pick: [row.id] },
        answer: slipChoice(rng, row.value, neighbours(s.rows, i), [row.value + 1, row.value - 1, ...others(s, row.id)]),
        hints: [msg('hint.a10.topOfBar', { c: kind(row.id) }), msg('hint.a10.acrossToSide')],
        explain: msg('a10.explainBar', { c: kind(row.id), v: row.value }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const s = chartOf(q); if (!s) return null; const v = valueOf(s.rows, s.pick[0]); const got = responseNumber(r); return otherRow(s, r) ?? (got !== null && Math.abs(got - v) === 1 ? 'misread-mark' : diagnoseNumber(v, r)); },
  },
  {
    id: 'a10-p-raise', category: 'A10', stage: 'practise', subskill: 'A10.bars', source: 'observed',
    title: 'Draw a bar: raise it as high as the tally says',
    generate: (rng) => {
      const s = chart(rng, 'bars', { count: 4, lo: 3 });
      const row = rng.pick(s.rows.filter((x) => x.value >= 6));
      return {
        prompt: msg('a10.raise', { c: kind(row.id) }), plain: msg('a10.raisePlain', { c: kind(row.id) }),
        scene: { ...s, pick: [row.id], fill: row.id },
        answer: { kind: 'number', byScene: true, value: row.value, min: 0, max: 10 },
        hints: [msg('hint.a10.bundleFive'), msg('hint.a10.levelWith')],
        explain: msg('a10.explainRaise', { c: kind(row.id), v: row.value }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const s = chartOf(q); return s ? bundleSlip(valueOf(s.rows, s.pick[0]), r) ?? readDiag(q, r) : null; },
  },
  {
    id: 'a10-p-gap', category: 'A10', stage: 'practise', subskill: 'A10.diff', source: 'observed',
    title: 'How many more? Two bars and a subtraction',
    generate: (rng) => gap(rng, chart(rng, 'bars'), [msg('hint.a10.readBothBars'), msg('hint.a10.takeAway')]),
    diagnose: gapDiag,
  },
  {
    id: 'a10-p-gapPic', category: 'A10', stage: 'practise', subskill: 'A10.diff', source: 'observed',
    title: 'How many more, how many fewer: pictures, a table or tally marks',
    generate: (rng) => gap(rng, chart(rng, rng.pick(['pictures', 'table', 'tally'] as const)), [msg('hint.a10.readBoth'), msg('hint.a10.takeAway')]),
    diagnose: gapDiag,
  },
  {
    id: 'a10-p-twos', category: 'A10', stage: 'practise', subskill: 'A10.scale', source: 'extension',
    title: 'A bar graph that counts in twos, fives or tens',
    generate: (rng) => {
      const step = rng.pick([2, 2, 2, 5, 10]);
      const theme = rng.pick(THEMES);
      const count = Math.min(rng.pick([4, 5]), Object.keys(DATA[theme].rows).length);
      // on a side that counts in twos, a bar may end halfway between two lines
      const rows = step === 2 ? rowsOf(rng, theme, count, 3, 19) : rowsOf(rng, theme, count, step, step * 9, { step });
      const halfway = rows.filter((x) => x.value % step !== 0);
      const row = halfway.length && rng.bool(0.6) ? rng.pick(halfway) : rng.pick(rows.filter((x) => x.value > step));
      const v = row.value;
      const between = v % step !== 0;
      const s: Chart = { type: 'chart', show: 'bars', theme, rows, step, pick: [row.id] };
      return {
        prompt: ask('count', theme, { c: kind(row.id) }),
        scene: s,
        // the lines counted and not what they stand for; a bar between two lines read as one of them
        answer: slipChoice(rng, v, between ? [v - 1, v + 1] : [v / step], [v + step, v - step, Math.floor(v / step), ...others(s, row.id)]),
        hints: [msg('hint.a10.sideSteps', { step }), between ? msg('hint.a10.between', { lo: v - 1, hi: v + 1 }) : msg('hint.a10.acrossToSide')],
        explain: between ? msg('a10.explainBetween', { lo: v - 1, hi: v + 1, v }) : msg('a10.explainBar', { c: kind(row.id), v }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => {
      const s = chartOf(q);
      if (!s) return null;
      const v = valueOf(s.rows, s.pick[0]);
      const step = s.step ?? 1;
      const got = responseNumber(r);
      if (got === null) return 'no-answer';
      if (v % step !== 0 && Math.abs(got - v) === 1) return 'misread-mark';
      return got === Math.floor(v / step) ? 'key-ignored' : otherRow(s, r) ?? diagnoseNumber(v, r);
    },
  },
  {
    id: 'a10-p-half', category: 'A10', stage: 'practise', subskill: 'A10.scale', source: 'extension',
    title: 'Half a picture stands for half as many',
    generate: (rng) => {
      const key = rng.pick([2, 10, 10]);
      const h = key / 2;
      // every number is a whole count of half pictures; the row that is asked for ends in one
      const make = (): Chart => { const theme = rng.pick(THEMES); return { type: 'chart', show: 'pictures', theme, key, rows: rowsOf(rng, theme, rng.pick([4, 5]), h, 5 * key + h, { step: h }), pick: [] }; };
      const fits = (x: DataRow) => x.value > key && x.value % key !== 0;
      let s = make();
      for (let i = 0; i < 30 && !s.rows.some(fits); i++) s = make();
      const row = rng.pick(s.rows.filter(fits));
      const p = Math.floor(row.value / key);
      const w = p * key;
      return {
        prompt: ask('count', s.theme, { c: kind(row.id) }),
        scene: { ...s, pick: [row.id] },
        // the half picture left out, or taken for a whole one; then the pictures counted
        answer: slipChoice(rng, row.value, [w, w + key], [p + 1, w + 1, ...others(s, row.id)]),
        hints: [msg('hint.a10.halfPicture', { key, h }), msg('hint.a10.wholeThenHalf')],
        explain: msg('a10.explainHalf', { p, key, w, h, v: row.value }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => {
      const s = chartOf(q);
      if (!s) return null;
      const key = s.key ?? 1;
      const v = valueOf(s.rows, s.pick[0]);
      const w = Math.floor(v / key) * key;
      const got = responseNumber(r);
      if (got === null) return 'no-answer';
      if (got === w || got === w + key) return 'half-picture';
      return got === w / key || got === w / key + 1 ? 'key-ignored' : otherRow(s, r) ?? diagnoseNumber(v, r);
    },
  },
  // ---- Apply ----
  {
    id: 'a10-a-some', category: 'A10', stage: 'apply', subskill: 'A10.total', source: 'observed',
    title: 'Two rows together',
    generate: (rng) => {
      const hints = (first: Msg) => [first, msg('hint.a10.addTwo')];
      if (rng.bool(0.2)) {
        const tb = kidsTable(rng, (_, y) => y);
        const item = owned(tb.thing);
        return {
          prompt: msg('a10.both', { item, a: kid(tb.a), b: kid(tb.b) }),
          scene: tb.scene,
          answer: slipChoice(rng, tb.x + tb.y, [rng.pick([tb.x, tb.y])], [Math.abs(tb.x - tb.y), tb.x + tb.y + 1, tb.x + tb.y - 1, tb.x, tb.y]),
          hints: hints(msg('hint.a10.findRow', { c: item })),
          explain: msg('a10.explainSome', { x: tb.x, y: tb.y, s: tb.x + tb.y }),
          plainPicture: true,
        };
      }
      const s = chart(rng, rng.pick(['table', 'bars', 'pictures', 'tally'] as const));
      const [i, j] = rng.shuffle(s.rows.map((_, k) => k)).slice(0, 2).sort((x, y) => x - y);
      const [a, b] = [s.rows[i], s.rows[j]];
      const sum = a.value + b.value;
      return {
        prompt: ask('some', s.theme, { a: kind(a.id), b: kind(b.id) }),
        scene: { ...s, pick: [a.id, b.id] },
        // one of the two numbers alone, the two taken from each other; then a ten too many or too few
        answer: slipChoice(rng, sum, [rng.pick([a.value, b.value]), Math.abs(a.value - b.value)], [sum + 10, sum - 10, sum + 1, sum - 1, totalOf(s.rows)]),
        hints: hints(msg('hint.a10.twoRows')),
        explain: msg('a10.explainSome', { x: a.value, y: b.value, s: sum }),
        plainPicture: true,
      };
    },
    diagnose: someDiag,
  },
  {
    id: 'a10-a-all', category: 'A10', stage: 'apply', subskill: 'A10.total', source: 'observed',
    title: 'How many altogether? Every row counts',
    generate: (rng) => {
      const show = rng.pick(['table', 'bars', 'tally', 'pictures'] as const);
      const make = () => chart(rng, show, show === 'table' ? { count: 4, hi: 30 } : {});
      let s = make();
      for (let i = 0; i < 20 && totalOf(s.rows) > 100; i++) s = make();
      const total = totalOf(s.rows);
      return {
        prompt: ask('all', s.theme),
        scene: { ...s, pick: s.rows.map((x) => x.id) },
        // one row left out (the workbook's own slip), then a ten too many or too few
        answer: slipChoice(rng, total, [total - rng.pick(s.rows).value], [total + 10, total - 10, total + 2, total - 2, total - s.rows[0].value]),
        hints: [msg('hint.a10.everyRow'), msg('hint.a10.addInSteps')],
        explain: msg('a10.explainAll', { sum: s.rows.map((x) => x.value).join(' + '), total }),
        plainPicture: true,
      };
    },
    diagnose: allDiag,
  },
  {
    id: 'a10-a-keyAll', category: 'A10', stage: 'apply', subskill: 'A10.total', source: 'observed',
    title: 'The total of a picture chart with a key',
    generate: (rng) => {
      const key = rng.pick([2, 5, 5, 10]);
      const s = scaled(rng, key === 10 ? { key, count: 3, max: 5 } : { key, count: 4 });
      const total = totalOf(s.rows);
      const p = total / key;
      return {
        prompt: ask('all', s.theme),
        scene: { ...s, pick: s.rows.map((x) => x.id) },
        // all the pictures counted without their key, then a row left out
        answer: slipChoice(rng, total, [p, total - rng.pick(s.rows).value], [total + key, total - key, p + key]),
        hints: [msg('hint.a10.readKey', { key }), msg('hint.a10.allPictures', { key })],
        explain: msg('a10.explainKeyAll', { p, key, total }),
        plainPicture: true,
      };
    },
    diagnose: allDiag,
  },
  {
    id: 'a10-a-keyGap', category: 'A10', stage: 'apply', subskill: 'A10.reason', source: 'extension',
    title: 'How many more, in a picture chart with a key',
    generate: (rng) => gap(rng, scaled(rng), [msg('hint.a10.morePictures'), msg('hint.a10.thenKey')]),
    diagnose: gapDiag,
  },
  {
    id: 'a10-a-true', category: 'A10', stage: 'apply', subskill: 'A10.reason', source: 'extension',
    title: 'Which sentence fits the chart?',
    generate: (rng) => {
      // a table or a tally: three sentences to choose from need the room a graph would take
      const s = chart(rng, rng.pick(['table', 'table', 'tally'] as const), { count: 3 });
      const order = ranked(s.rows);
      const [hi, lo] = ranked(rng.shuffle(s.rows).slice(0, 2));
      const [one, wrong] = rng.shuffle(s.rows);
      // each kind of sentence in a true and in a nearly true form: another row's number, the two the wrong way round, the runner-up
      const fits: Record<string, Msg> = { count: ask('say.count', s.theme, { v: one.value, c: kind(one.id) }), more: ask('say.more', s.theme, { a: kind(hi.id), b: kind(lo.id) }), most: ask('say.most', s.theme, { c: kind(order[0].id) }) };
      const fails: Record<string, Msg> = { count: ask('say.count', s.theme, { v: wrong.value, c: kind(one.id) }), more: ask('say.more', s.theme, { a: kind(lo.id), b: kind(hi.id) }), most: ask('say.most', s.theme, { c: kind(order[1].id) }) };
      const [t, f, g] = rng.shuffle(['count', 'more', 'most']);
      // the sentences stand under the chart with a letter each, so the buttons only need the letters
      const lines = rng.shuffle([fits[t], fails[f], fails[g]]);
      const say = lines.map((text, i) => ({ id: 'abc'[i], text }));
      return {
        prompt: msg('a10.true'),
        scene: { ...s, say },
        answer: { kind: 'choice', byScene: true, options: say.map((x, i) => opt(x.id, msg('label.letter', { l: 'ABC'[i] }))), value: say[lines.indexOf(fits[t])].id },
        hints: [msg('hint.a10.checkEach'), msg('hint.a10.oneFits')],
        explain: msg('a10.explainTrue', { s: fits[t] }),
        plainPicture: true,
      };
    },
    diagnose: () => 'other',
  },
  {
    id: 'a10-a-missing', category: 'A10', stage: 'apply', subskill: 'A10.reason', source: 'extension',
    title: 'A covered number: find it from the total',
    generate: (rng) => {
      const s = chart(rng, 'table', { count: 4, lo: 6, hi: 25 });
      const row = rng.pick(s.rows);
      const total = totalOf(s.rows);
      return {
        prompt: msg('a10.missing', { c: kind(row.id), total }),
        scene: { ...s, pick: [row.id], hide: row.id },
        // the numbers that can be seen added up and left at that, then a ten too many or too few
        answer: slipChoice(rng, row.value, [total - row.value], [row.value + 10, row.value - 10, row.value + 2, row.value - 2, row.value + 1]),
        hints: [msg('hint.a10.addKnown'), msg('hint.a10.fromTotal')],
        explain: msg('a10.explainMissing', { known: others(s, row.id).join(' + '), ksum: total - row.value, total, v: row.value }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => {
      const s = chartOf(q);
      const v = expectedNumber(q.answer);
      const got = responseNumber(r);
      if (!s || v === null) return null;
      if (got === null) return 'no-answer';
      const total = totalOf(s.rows);
      if (got === total - v) return 'intermediate-step';
      if (got === total || got === 2 * total - v) return 'wrong-operation';
      return Math.abs(got - v) === 10 ? 'regroup-missed' : diagnoseNumber(v, r);
    },
  },
];
