import type { TemplateDef, Generated } from '../template';
import { clueMsg, diagnoseNumber, numberChoice, responseNumber } from '../template';
import { addWithoutCarry, carries, digitSum, digitsOf, fitsClue, sumOf, WEEKDAY_KEYS, type Place } from '../math';
import { msg, type Clue, type StripKind } from '../types';
import type { Rng } from '../rng';

/**
 * A02 Addition (Advance): two harvests are poured onto the same shelves; ten of one unit are sealed
 * into one of the next. The written columns fill in beside the shelves, so carrying is an action first.
 */

export function columnsAdd(rng: Rng, a: number, b: number, digits: 2 | 3 | 4, keypad = true): Generated {
  const s = a + b;
  const x = digitsOf(a);
  const y = digitsOf(b);
  const c = carries(a, b);
  return {
    prompt: msg('a02.merge', { a, b }),
    plain: msg('eq.add', { a, b }),
    scene: { type: 'columns', op: '+', a, b, digits },
    answer: keypad ? { kind: 'number', value: s, min: 0, max: 9999 }
      : numberChoice(rng, s, [...(c ? [addWithoutCarry(a, b), s - 10] : []), s + 10, s + 100, Math.abs(a - b), s - 1]),
    hints: [
      msg('hint.a02.onesFirst', { x: x.o, y: y.o }),
      msg(c ? 'hint.a02.seal' : 'hint.a02.eachShelf'),
      ...(digits > 2 ? [msg('hint.a02.nextShelf')] : []),
    ],
    explain: msg(c ? 'a02.explainCarry' : 'a02.explain', { a, b, s }),
  };
}

const addDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'columns') return null;
  const { a, b } = q.scene;
  const got = responseNumber(r);
  if (got === null) return 'no-answer';
  if (got === a + b) return null;
  if (got === Math.abs(a - b)) return 'wrong-operation';
  if (carries(a, b) && (got === addWithoutCarry(a, b) || got === a + b - 10 || got === a + b - 100)) return 'regroup-missed';
  return diagnoseNumber(a + b, r);
};

/** Two numbers whose columns carry exactly `want` times, with every total under `limit`. */
export function pickAddends(rng: Rng, lo: number, hi: number, limit: number, want: number, fallback: [number, number]): [number, number] {
  for (let i = 0; i < 300; i++) {
    const a = rng.int(lo, hi);
    const b = rng.int(lo, hi);
    if (a + b < limit && carries(a, b) === want && b % 10 !== 0 && a % 10 !== 0) return [a, b];
  }
  return fallback;
}

/** Fill a jar to a round total: the partner of `a`. */
function topUp(rng: Rng, keypad: boolean): Generated {
  const a = rng.int(11, 94);
  const v = 100 - a;
  // the common slip makes 110: tens to 100 and ones to 10
  return {
    prompt: msg('a02.topUp', { a }),
    plain: msg('a02.topUpPlain', { a }),
    scene: { type: 'line', min: 0, max: 100, values: [a, 100] },
    answer: keypad ? { kind: 'number', value: v, min: 0, max: 100 } : numberChoice(rng, v, [v + 10, v - 10, a, v + 1]),
    hints: [msg('hint.a02.nextTen', { a, ten: Math.ceil(a / 10) * 10 }), msg('hint.a02.thenHundred')],
    explain: msg('a02.explainTopUp', { a, v }),
  };
}
const topUpDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'line') return null;
  const v = 100 - q.scene.values[0];
  return responseNumber(r) === v + 10 ? 'regroup-missed' : diagnoseNumber(v, r);
};

export interface StoryDef { key: string; fit: StripKind }

/** A story question: the strips first, then the sum. */
export function story(rng: Rng, def: StoryDef, a: number, b: number, unknown: 'whole' | 'part' | 'difference' | 'smaller', value: number, explain: string, plain: string): Generated {
  // "join" and "take" are the same part–whole picture seen two ways, so they are never offered together
  const partWhole = def.fit === 'join' || def.fit === 'take';
  const others: StripKind[] = [...(partWhole ? [] : [rng.pick(['join', 'take'] as StripKind[])]), ...(['compare', 'groups'] as StripKind[]).filter((k) => k !== def.fit)];
  return {
    prompt: msg(def.key, { a, b }),
    scene: { type: 'strips', fit: def.fit, a, b, unknown, options: rng.shuffle([def.fit, ...others]) },
    answer: { kind: 'number', value, min: 0, max: 9999 },
    hints: [msg('hint.strips.look'), msg(`hint.strips.${def.fit}`), msg(plain, { a, b })],
    explain: msg(explain, { a, b, s: value }),
  };
}

/** Stories that need addition. The third uses "gave away" and "left" on purpose: never a keyword trick. */
export const ADD_STORIES: StoryDef[] = [
  { key: 'a02.story.jars', fit: 'join' },
  { key: 'a02.story.trees', fit: 'join' },
  { key: 'a02.story.steps', fit: 'join' },
];
export const ADD_START_STORIES: StoryDef[] = [
  { key: 'a02.story.stamps', fit: 'take' },
  { key: 'a02.story.shells', fit: 'compare' },
  { key: 'a02.story.laddus', fit: 'take' },
];
const storyDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'strips' || q.answer.kind !== 'number') return null;
  const got = responseNumber(r);
  const { a, b } = q.scene;
  if (got === null) return 'no-answer';
  if (got !== q.answer.value && (got === a + b || got === Math.abs(a - b))) return 'wrong-operation';
  if (got === addWithoutCarry(a, b)) return 'regroup-missed';
  return diagnoseNumber(q.answer.value, r);
};
export { storyDiag };

/** Everyday stories with small numbers (sums within 100): most of a real paper's story questions. */
const SMALL_ADD: StoryDef[] = [{ key: 'a02.small.kites', fit: 'join' }, { key: 'a02.small.bus', fit: 'join' }, { key: 'a02.small.bangles', fit: 'join' }];
const SMALL_START: StoryDef[] = [{ key: 'a02.small.marbles', fit: 'take' }, { key: 'a02.small.age', fit: 'compare' }, { key: 'a02.small.bananas', fit: 'take' }];

type PollenOp = '+' | '×' | '−';
const POLLEN_KEY: Record<PollenOp, string> = { '+': 'add', '×': 'times', '−': 'apart' };
const reach = (op: PollenOp, x: number, y: number) => (op === '+' ? x + y : op === '×' ? x * y : Math.abs(x - y));

/** Pollen Pairs: six flowers, exactly one pair makes the goal. */
export function pollen(rng: Rng, pair: [number, number], goal: number, op: PollenOp, lo: number, hi: number): Generated {
  const f = new Set<number>(pair);
  for (let i = 0; f.size < 6 && i < 300; i++) {
    const v = rng.int(lo, hi);
    if (![...f].some((x) => reach(op, x, v) === goal)) f.add(v);
  }
  if (f.size < 6) throw new Error('no flowers'); // the registry re-rolls
  const flowers = rng.shuffle([...f]);
  const [a, b] = [...pair].sort((x, y) => x - y);
  const k = POLLEN_KEY[op];
  return {
    prompt: msg(`pollen.${k}`, { goal }),
    plain: msg(`pollen.${k}Plain`, { goal, list: flowers.join(', ') }),
    scene: { type: 'pollen', flowers, goal, op },
    answer: { kind: 'fields', byScene: true, fields: [{ id: 'lo', label: msg('pollen.first'), value: a }, { id: 'hi', label: msg('pollen.second'), value: b }] },
    hints: [msg(op === '+' ? 'hint.pollen.ones' : op === '×' ? 'hint.pollen.table' : 'hint.pollen.apart', { goal, o: goal % 10 }), msg('hint.pollen.try', { a })],
    explain: op === '+' ? msg('a02.explain', { a, b, s: goal }) : op === '×' ? msg('pollen.explainTimes', { a, b, s: goal }) : msg('a03.explainStory', { a: b, b: a, s: goal }),
  };
}

/** A 3 × 3 square that works across and down; one number is hidden. */
export function crossSquare(rng: Rng, op: '+' | '−'): Generated {
  const f = (x: number, y: number) => (op === '+' ? x + y : x - y);
  let [a, b, d, e] = [rng.int(3, 19), rng.int(3, 19), rng.int(3, 19), rng.int(3, 19)];
  // taking away needs a big corner so that nothing falls below zero
  if (op === '−') { e = rng.int(3, 12); const [x, y, z] = [rng.int(3, 15), rng.int(3, 15), rng.int(3, 15)]; b = e + x; d = e + y; a = e + x + y + z; }
  const cells = [[a, b, f(a, b)], [d, e, f(d, e)], [f(a, d), f(b, e), f(f(a, d), f(b, e))]];
  const hide = rng.pick([[2, 2], [2, 2], [0, 1], [1, 0], [1, 2], [2, 1], [0, 2]] as [number, number][]);
  const [r, c] = hide;
  const value = cells[r][c];
  return {
    prompt: msg(op === '+' ? 'a02.cross' : 'a03.cross'),
    scene: { type: 'cross', op, cells, hide },
    answer: { kind: 'number', value, min: 0, max: 99 },
    hints: [msg('hint.a02.crossRow'), msg('hint.a02.crossCheck')],
    explain: msg('a02.explainCross', { value, row: `${cells[r][0]} ${op} ${cells[r][1]} = ${cells[r][2]}`, col: `${cells[0][c]} ${op} ${cells[1][c]} = ${cells[2][c]}` }),
    plainPicture: true,
  };
}


/** Four stones, three clues: each clue sends at least one stone away and one stone is left. */
function riddle(rng: Rng): Generated {
  const lo = rng.int(1, 6) * 10;
  const hi = lo + rng.pick([20, 30]);
  const range: Clue = { kind: 'between', lo, hi };
  const inside = Array.from({ length: hi - lo - 1 }, (_, i) => lo + 1 + i);
  const n = rng.pick(inside);
  const parity: Clue = { kind: n % 2 ? 'odd' : 'even' };
  const gap = Math.abs(Math.floor(n / 10) - (n % 10));
  const digits: Clue = !gap || rng.bool(0.7) ? { kind: 'digitSum', n: digitSum(n) } : { kind: 'digitGap', n: gap };
  const rest = rng.shuffle(inside.filter((v) => v !== n));
  const onlyParity = rest.find((v) => fitsClue(v, parity) && !fitsClue(v, digits));
  const onlyDigits = rest.find((v) => !fitsClue(v, parity) && fitsClue(v, digits));
  const neither = rest.find((v) => !fitsClue(v, digits) && v !== onlyParity);
  if (!onlyParity || !onlyDigits || !neither) throw new Error('clues too weak'); // the registry re-rolls
  const values = rng.shuffle([n, onlyParity, onlyDigits, neither]);
  const clues = [range, parity, digits];
  return {
    prompt: msg('a02.riddle'),
    plain: msg('a02.riddlePlain', { a: clueMsg(range), b: clueMsg(parity), c: clueMsg(digits), list: values.join(', ') }),
    scene: { type: 'clues', clues, values },
    answer: { kind: 'choice', byScene: true, options: values.map((v) => ({ id: `n${v}`, label: msg('num', { n: v }) })), value: `n${n}` },
    hints: [msg('hint.a02.oneClue'), msg('hint.a02.sendAway')],
    explain: msg('a02.explainRiddle', { n, a: clueMsg(parity), b: clueMsg(digits) }),
  };
}

export const A02: TemplateDef[] = [
  {
    id: 'a02-a-cross', category: 'A02', stage: 'apply', subskill: 'A02.puzzles', source: 'observed',
    title: 'Across-and-down square: rows and columns both add up',
    generate: (rng) => crossSquare(rng, '+'),
    diagnose: (q, r) => {
      if (q.scene.type !== 'cross' || q.answer.kind !== 'number') return null;
      const [i, j] = q.scene.hide;
      const c = q.scene.cells;
      return j < 2 && responseNumber(r) === c[i][2] + c[i][1 - j] ? 'wrong-operation' : diagnoseNumber(q.answer.value, r);
    },
  },
  {
    id: 'a02-a-riddle', category: 'A02', stage: 'apply', subskill: 'A02.puzzles', source: 'observed',
    title: 'Number riddle: one stone fits every clue',
    generate: riddle,
    diagnose: () => 'other',
  },
  {
    id: 'a02-a-table', category: 'A02', stage: 'apply', subskill: 'A02.stories', source: 'observed',
    title: 'Add the right row or column of a small table',
    generate: (rng) => {
      const first = rng.int(0, 4);
      const days = [0, 1, 2].map((k) => msg(`day.${WEEKDAY_KEYS[first + k]}`));
      const values = days.map(() => [rng.int(12, 39), rng.int(12, 39)]);
      const byDay = rng.bool();
      const at = byDay ? rng.int(0, 2) : rng.int(0, 1);
      const list = byDay ? values[at] : values.map((v) => v[at]);
      const cols = [msg('tbl.roses'), msg('tbl.lilies')];
      return {
        prompt: byDay ? msg('a02.tableDay', { day: days[at] }) : msg('a02.tableKind', { kind: cols[at] }),
        scene: { type: 'table', cols, rows: days.map((label, i) => ({ label, values: values[i] })), pick: byDay ? { row: at } : { col: at } },
        answer: { kind: 'number', value: sumOf(list), min: 0, max: 200 },
        hints: [msg(byDay ? 'hint.a02.tableRow' : 'hint.a02.tableCol'), msg('num', { n: `${list.join(' + ')} = ?` })],
        explain: msg('num', { n: `${list.join(' + ')} = ${sumOf(list)}` }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' ? diagnoseNumber(q.answer.value, r) : null),
  },
  {
    id: 'a02-a-over1000', category: 'A02', stage: 'apply', subskill: 'A02.bigTotals', source: 'observed',
    title: 'Three-digit addition that goes past 1,000',
    generate: (rng) => {
      for (let i = 0; i < 300; i++) {
        const [a, b] = [rng.int(251, 899), rng.int(251, 899)];
        if (a + b > 1000 && a + b < 1700 && carries(a, b) <= 2 && a % 10 && b % 10) return columnsAdd(rng, a, b, 4);
      }
      return columnsAdd(rng, 746, 531, 4);
    },
    diagnose: addDiag,
  },
  {
    id: 'a02-a-addends', category: 'A02', stage: 'apply', subskill: 'A02.bigTotals', source: 'observed',
    title: 'Three 3-digit numbers under each other',
    generate: (rng) => {
      const values = [rng.int(112, 489), rng.int(112, 489), rng.int(112, 489)];
      const s = sumOf(values);
      const ones = sumOf(values.map((v) => v % 10));
      if (ones < 10 || ones > 19 || sumOf(values.map((v) => digitsOf(v).t)) > 18) throw new Error('no carry, or a carry of two'); // the registry re-rolls
      const [a, b, c] = values;
      return {
        prompt: msg('a02.addends', { a, b, c }), plain: msg('eq.add3', { a, b, c }),
        scene: { type: 'addends', values },
        answer: { kind: 'number', value: s, min: 0, max: 9999 },
        hints: [msg('hint.a02.onesOfThree', { x: values.map((v) => v % 10).join(' + '), ones }), msg('hint.a02.carryAll')],
        explain: msg('a02.explainThree', { a, b, c, s }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'addends' || q.answer.kind !== 'number') return null;
      const v = q.scene.values;
      const plain = sumOf(v.map((x) => digitsOf(x).h)) % 10 * 100 + (sumOf(v.map((x) => digitsOf(x).t)) % 10) * 10 + (sumOf(v.map((x) => x % 10)) % 10);
      const got = responseNumber(r);
      return got === plain || got === q.answer.value - 10 || got === q.answer.value - 100 ? 'regroup-missed' : diagnoseNumber(q.answer.value, r);
    },
  },
  {
    id: 'a02-e-pollen', category: 'A02', stage: 'explore', subskill: 'A02.makeHundred', source: 'prerequisite',
    title: 'Pollen Pairs: tap the two flowers that make 100',
    generate: (rng) => { const goal = rng.pick([50, 100, 100]); const a = rng.int(6, goal - 6); return pollen(rng, [a, goal - a], goal, '+', 5, goal - 5); },
    diagnose: (q, r) => (q.scene.type === 'pollen' && r.kind === 'fields' && (r.values.lo ?? 0) + (r.values.hi ?? 0) === q.scene.goal + 10 ? 'regroup-missed' : 'other'),
  },
  {
    id: 'a02-e-story', category: 'A02', stage: 'explore', subskill: 'A02.words100', source: 'observed',
    title: 'Small stories: two parts together (within 100)',
    generate: (rng) => { const a = rng.int(8, 48); const b = rng.int(6, 45); return story(rng, rng.pick(SMALL_ADD), a, b, 'whole', a + b, 'a02.explainStory', 'eq.add'); },
    diagnose: (q, r) => storyDiag!(q, r),
  },
  {
    id: 'a02-e-storyStart', category: 'A02', stage: 'explore', subskill: 'A02.words100', source: 'observed',
    title: 'Small stories: how many at first, or the bigger amount (within 100)',
    generate: (rng) => { const a = rng.int(6, 40); const b = rng.int(5, 45); return story(rng, rng.pick(SMALL_START), a, b, 'whole', a + b, 'a02.explainStory', 'eq.add'); },
    diagnose: (q, r) => storyDiag!(q, r),
  },
  {
    id: 'a02-p-three', category: 'A02', stage: 'practise', subskill: 'A02.three', source: 'observed',
    title: 'Add three numbers: look for a ten first',
    generate: (rng) => {
      const x = rng.int(2, 8);
      const [a, b, c] = rng.shuffle(rng.bool(0.7) ? [x, 10 - x, rng.int(2, 9)] : [rng.int(3, 9), rng.int(3, 9), rng.int(3, 9)]);
      return {
        prompt: msg('a02.three', { a, b, c }), plain: msg('eq.add3', { a, b, c }),
        scene: { type: 'steps', start: a, steps: [{ op: '+', n: b }, { op: '+', n: c }] },
        answer: { kind: 'number', value: a + b + c, min: 0, max: 100 },
        hints: [msg('hint.a02.findTen'), msg('hint.a02.thenThird')],
        explain: msg('a02.explainThree', { a, b, c, s: a + b + c }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' ? diagnoseNumber(q.answer.value, r) : null),
  },
  {
    id: 'a02-p-threeBig', category: 'A02', stage: 'practise', subskill: 'A02.three', source: 'observed',
    title: 'Add three numbers with tens (30 + 8 + 20)',
    generate: (rng) => {
      const [a, b, c] = rng.shuffle([rng.int(1, 4) * 10, rng.int(1, 3) * 10, rng.int(3, 19)]);
      const s = a + b + c;
      return {
        prompt: msg('a02.three', { a, b, c }), plain: msg('eq.add3', { a, b, c }),
        scene: { type: 'steps', start: a, steps: [{ op: '+', n: b }, { op: '+', n: c }] },
        answer: numberChoice(rng, s, [s + 10, s - 10, a + b, s + 1]),
        hints: [msg('hint.a02.tensTogether'), msg('hint.a02.thenThird')],
        explain: msg('a02.explainThree', { a, b, c, s }),
      };
    },
    diagnose: (q, r) => (q.scene.type === 'steps' && responseNumber(r) === q.scene.start + q.scene.steps[0].n ? 'intermediate-step' : 'other'),
  },
  {
    id: 'a02-e-pour', category: 'A02', stage: 'explore', subskill: 'A02.carry2', source: 'observed',
    title: 'Merge two harvests: two-digit addition, one carry',
    generate: (rng) => {
      const [a, b] = pickAddends(rng, 13, 78, 100, 1, [38, 27]);
      return columnsAdd(rng, a, b, 2);
    },
    diagnose: addDiag,
  },
  {
    id: 'a02-e-choose', category: 'A02', stage: 'explore', subskill: 'A02.carry2', source: 'observed',
    title: 'Two-digit addition, choose the total',
    generate: (rng) => {
      const [a, b] = pickAddends(rng, 13, 78, 100, rng.bool(0.75) ? 1 : 0, [46, 35]);
      return columnsAdd(rng, a, b, 2, false);
    },
    diagnose: addDiag,
  },
  {
    id: 'a02-e-hundred', category: 'A02', stage: 'explore', subskill: 'A02.makeHundred', source: 'prerequisite',
    title: 'Top up the jar to 100',
    generate: (rng) => topUp(rng, true),
    diagnose: topUpDiag,
  },
  {
    id: 'a02-e-partner', category: 'A02', stage: 'explore', subskill: 'A02.makeHundred', source: 'prerequisite',
    title: 'Choose the partner that makes 100',
    generate: (rng) => topUp(rng, false),
    diagnose: topUpDiag,
  },
  {
    id: 'a02-p-plain3', category: 'A02', stage: 'practise', subskill: 'A02.carry3', source: 'observed',
    title: 'Three-digit addition without carrying',
    generate: (rng) => {
      const [a, b] = pickAddends(rng, 111, 777, 1000, 0, [324, 253]);
      return columnsAdd(rng, a, b, 3);
    },
    diagnose: addDiag,
  },
  {
    id: 'a02-p-carry3', category: 'A02', stage: 'practise', subskill: 'A02.carry3', source: 'observed',
    title: 'Three-digit addition with one or two carries',
    generate: (rng) => {
      const [a, b] = pickAddends(rng, 114, 779, 1000, rng.bool(0.6) ? 1 : 2, [368, 275]);
      return columnsAdd(rng, a, b, 3);
    },
    diagnose: addDiag,
  },
  {
    id: 'a02-p-choose3', category: 'A02', stage: 'practise', subskill: 'A02.carry3', source: 'observed',
    title: 'Three-digit addition, choose the total',
    generate: (rng) => {
      const [a, b] = pickAddends(rng, 114, 779, 1000, 1, [427, 156]);
      return columnsAdd(rng, a, b, 3, false);
    },
    diagnose: addDiag,
  },
  {
    id: 'a02-a-join', category: 'A02', stage: 'apply', subskill: 'A02.stories', source: 'observed',
    title: 'Story: two parts make a whole',
    generate: (rng) => {
      const [a, b] = pickAddends(rng, 112, 640, 1000, rng.int(0, 1), [245, 138]);
      return story(rng, rng.pick(ADD_STORIES), a, b, 'whole', a + b, 'a02.explainStory', 'eq.add');
    },
    diagnose: storyDiag,
  },
  {
    id: 'a02-a-start', category: 'A02', stage: 'apply', subskill: 'A02.stories', source: 'observed',
    title: 'Story: how many at the start, or the bigger amount ("left" and "more" both mean add here)',
    generate: (rng) => {
      const [a, b] = pickAddends(rng, 34, 380, 1000, rng.int(0, 1), [185, 47]);
      return story(rng, rng.pick(ADD_START_STORIES), a, b, 'whole', a + b, 'a02.explainStory', 'eq.add');
    },
    diagnose: storyDiag,
  },
  {
    id: 'a02-a-smudge', category: 'A02', stage: 'apply', subskill: 'A02.smudge', source: 'extension',
    title: 'Owl’s smudged ledger: find a hidden digit in a sum',
    generate: (rng) => {
      const [a, b] = pickAddends(rng, 124, 679, 1000, rng.int(0, 1), [346, 238]);
      const place = rng.pick(['h', 't', 'o'] as const);
      const value = digitsOf(b)[place as Place];
      return {
        prompt: msg('a02.smudge'),
        plain: msg('a02.smudgePlain', { a, b: String(b).split('').map((c, i) => (['h', 't', 'o'][i] === place ? '?' : c)).join(''), s: a + b }),
        scene: { type: 'columns', op: '+', a, b, digits: 3, smudge: { row: 'b', place } },
        answer: { kind: 'number', value, min: 0, max: 9 },
        hints: [msg('hint.a02.smudgeColumn'), msg('hint.a02.smudgeCarry')],
        explain: msg('a02.explainSmudge', { a, b, s: a + b, v: value }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' && responseNumber(r) === q.answer.value + 1 ? 'regroup-missed' : 'other'),
  },
  {
    id: 'a02-a-smudgeSum', category: 'A02', stage: 'apply', subskill: 'A02.smudge', source: 'extension',
    title: 'Owl’s smudged ledger: find a hidden digit in the total',
    generate: (rng) => {
      const [a, b] = pickAddends(rng, 124, 679, 1000, 1, [457, 326]);
      const place = rng.pick(['h', 't'] as const);
      const s = a + b;
      return {
        prompt: msg('a02.smudge'),
        plain: msg('a02.smudgePlain', { a, b, s: String(s).split('').map((c, i) => (['h', 't', 'o'][i] === place ? '?' : c)).join('') }),
        scene: { type: 'columns', op: '+', a, b, digits: 3, smudge: { row: 'sum', place } },
        answer: { kind: 'number', value: digitsOf(s)[place], min: 0, max: 9 },
        hints: [msg('hint.a02.smudgeColumn'), msg('hint.a02.smudgeCarry')],
        explain: msg('a02.explainSmudge', { a, b, s, v: digitsOf(s)[place] }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' && responseNumber(r) === q.answer.value - 1 ? 'regroup-missed' : 'other'),
  },
];
