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

export const A02: TemplateDef[] = [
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
