import type { TemplateDef, Generated } from '../template';
import { diagnoseNumber, numberChoice, responseNumber } from '../template';
import { addWithoutCarry, carries, digitsOf, type Place } from '../math';
import { msg, type StripKind } from '../types';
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
export function story(rng: Rng, def: StoryDef, a: number, b: number, unknown: 'whole' | 'part' | 'difference', value: number, explain: string, plain: string): Generated {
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

export const A02: TemplateDef[] = [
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
