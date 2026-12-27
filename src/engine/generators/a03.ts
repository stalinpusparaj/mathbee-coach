import type { TemplateDef, Generated } from '../template';
import { choice, diagnoseNumber, notes, numberChoice, opt, responseNumber } from '../template';
import { applyStep, borrows, digitsOf, smallerFromLarger } from '../math';
import { msg, type StepOp } from '../types';
import type { Rng } from '../rng';
import { crossSquare, pollen, story, storyDiag, type StoryDef } from './a02';

/**
 * A03 Subtraction (Advance): a friend orders honey from the store. When a shelf runs short the
 * child uncaps one bigger unit into ten, which is what borrowing is.
 */

function columnsTake(rng: Rng, a: number, b: number, digits: 2 | 3, keypad = true): Generated {
  const d = a - b;
  const n = borrows(a, b);
  const overZero = digits === 3 && digitsOf(a).t === 0 && digitsOf(a).o < digitsOf(b).o;
  return {
    prompt: msg('a03.order', { a, b }),
    plain: msg('eq.sub', { a, b }),
    scene: { type: 'columns', op: '-', a, b, digits },
    answer: keypad ? { kind: 'number', value: d, min: 0, max: 9999 }
      : numberChoice(rng, d, [...(n ? [smallerFromLarger(a, b), d + 10] : []), d - 10, a + b, d + 100, d + 1]),
    hints: [
      msg('hint.a03.onesFirst', { x: digitsOf(a).o, y: digitsOf(b).o }),
      msg(overZero ? 'hint.a03.uncapTwice' : n ? 'hint.a03.uncap' : 'hint.a02.eachShelf'),
      msg('hint.a03.check'),
    ],
    explain: msg('a03.explain', { a, b, d }),
  };
}

const takeDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'columns') return null;
  const { a, b } = q.scene;
  const got = responseNumber(r);
  if (got === null) return 'no-answer';
  if (got === a - b) return null;
  if (got === a + b) return 'wrong-operation';
  if (borrows(a, b)) {
    if (got === smallerFromLarger(a, b)) return 'smaller-from-larger';
    if (got === a - b + 10 || got === a - b + 100) return 'regroup-missed';
  }
  return diagnoseNumber(a - b, r);
};

function pickTake(rng: Rng, lo: number, hi: number, want: number, fallback: [number, number]): [number, number] {
  for (let i = 0; i < 300; i++) {
    const a = rng.int(lo, hi);
    const b = rng.int(Math.ceil(lo / 2), a - 3);
    if (borrows(a, b) === want && b % 10 !== 0) return [a, b];
  }
  return fallback;
}

const LEFT_STORIES: StoryDef[] = [
  { key: 'a03.story.mangoes', fit: 'take' },
  { key: 'a03.story.bus', fit: 'take' },
  { key: 'a03.story.rupees', fit: 'take' },
];
const PART_STORIES: StoryDef[] = [
  { key: 'a03.story.book', fit: 'join' },
  { key: 'a03.story.garden', fit: 'join' },
  { key: 'a03.story.beads', fit: 'join' },
];
const COMPARE_STORIES: StoryDef[] = [
  { key: 'a03.story.jumps', fit: 'compare' },
  { key: 'a03.story.towers', fit: 'compare' },
  { key: 'a03.story.saved', fit: 'compare' },
];

const SMALL_LEFT: StoryDef[] = [{ key: 'a03.small.birds', fit: 'take' }, { key: 'a03.small.idlis', fit: 'take' }, { key: 'a03.small.chalk', fit: 'take' }];
const SMALL_PART: StoryDef[] = [{ key: 'a03.small.class', fit: 'join' }, { key: 'a03.small.shelf', fit: 'join' }, { key: 'a03.small.runs', fit: 'compare' }];
/** Two changes in one story: `down` first (or up) and then the other way. */
const TWO_STEP = ['a03.two.tank', 'a03.two.bus', 'a03.two.purse'];
const TWO_AWAY = ['a03.twoAway.pencils', 'a03.twoAway.eggs', 'a03.twoAway.money'];

export function twoSteps(key: string, start: number, steps: { op: StepOp; n: number }[], max = 200): Generated {
  const mid = applyStep(start, steps[0].op, steps[0].n);
  const end = applyStep(mid, steps[1].op, steps[1].n);
  return {
    prompt: msg(key, { a: start, b: steps[0].n, c: steps[1].n }),
    scene: { type: 'steps', start, steps, story: true },
    answer: { kind: 'number', value: end, min: 0, max },
    hints: [msg('hint.a03.firstStep'), msg('hint.a03.afterFirst', { mid })],
    explain: msg('a03.explainTwo', { a: start, o1: steps[0].op, b: steps[0].n, mid, o2: steps[1].op, c: steps[1].n, end }),
  };
}
export const twoDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'steps' || q.answer.kind !== 'number') return null;
  const { start, steps } = q.scene;
  const mid = applyStep(start, steps[0].op, steps[0].n);
  return responseNumber(r) === mid ? 'intermediate-step' : diagnoseNumber(q.answer.value, r);
};

type Sum = { a: number; op: '+' | '−'; b: number };
const valueOf = (s: Sum) => applyStep(s.a, s.op, s.b);
const written = (s: Sum) => `${s.a} ${s.op} ${s.b}`;
/** a sum or a take-away within 100 */
const anySum = (rng: Rng): Sum => {
  if (rng.bool()) { const a = rng.int(12, 58); return { a, op: '+', b: rng.int(6, 98 - a) }; }
  const a = rng.int(31, 97);
  return { a, op: '−', b: rng.int(6, a - 8) };
};
const line = (s: string) => msg('num', { n: s });

/** Owl's notes: tap the one that is true, the one that is not, or the one that makes a number. */
function owlsNotes(rng: Rng): Generated {
  const sums: Sum[] = [];
  for (let i = 0; sums.length < 4 && i < 200; i++) { const s = anySum(rng); if (!sums.some((x) => valueOf(x) === valueOf(s))) sums.push(s); }
  const kind = rng.pick(['true', 'false', 'makes'] as const);
  const ids = sums.map((_, i) => `s${i}`);
  // near misses: ten too many or too few (a carry or a borrow forgotten), or one off
  const off = (v: number) => { const x = v + rng.pick([10, -10, 1, -1]); return x > 0 ? x : v + 10; };
  const says = (s: Sum, v: number) => line(`${written(s)} = ${v}`);
  const work = (s: Sum) => line(`= ${valueOf(s)}`);
  const list = sums.map((s, i) => ({
    id: ids[i], work: work(s),
    label: kind === 'makes' ? line(written(s)) : says(s, (kind === 'true') === (i === 0) ? valueOf(s) : off(valueOf(s))),
  }));
  const v = valueOf(sums[0]);
  return {
    prompt: kind === 'makes' ? msg('a03.noteMakes', { v }) : msg(kind === 'true' ? 'a03.noteTrue' : 'a03.noteFalse'),
    ...notes(rng, list, ids[0]),
    hints: [msg('hint.a03.workEach'), msg('hint.a03.onesDigit')],
    explain: says(sums[0], v),
  };
}

const SIGN_PAIRS = [['+', '+'], ['+', '−'], ['−', '+'], ['−', '−']] as const;

export const A03: TemplateDef[] = [
  {
    id: 'a03-e-language', category: 'A03', stage: 'explore', subskill: 'A03.words100', source: 'observed',
    title: 'The words for taking away: less than, from, the difference',
    generate: (rng) => {
      const a = rng.int(24, 96);
      const b = rng.int(6, a - 8);
      return {
        prompt: msg(rng.pick(['a03.lang.less', 'a03.lang.from', 'a03.lang.difference', 'a03.lang.fewer']), { a, b }),
        scene: { type: 'steps', start: a, steps: [{ op: '−', n: b }], story: true },
        answer: { kind: 'number', value: a - b, min: 0, max: 200 },
        hints: [msg('hint.a03.startBigger', { a }), msg('eq.sub', { a, b })],
        explain: msg('a03.explainStory', { a, b, s: a - b }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'steps' || q.answer.kind !== 'number') return null;
      const { start, steps } = q.scene;
      const got = responseNumber(r);
      return got === start + steps[0].n ? 'wrong-operation' : got !== null && got === smallerFromLarger(start, steps[0].n) && got !== q.answer.value ? 'smaller-from-larger' : diagnoseNumber(q.answer.value, r);
    },
  },
  {
    id: 'a03-a-notes', category: 'A03', stage: 'apply', subskill: 'A03.signs', source: 'observed',
    title: 'Owl’s notes: which one is true, which one is not, which one makes 24?',
    generate: owlsNotes,
    diagnose: () => 'other',
  },
  {
    id: 'a03-a-signs', category: 'A03', stage: 'apply', subskill: 'A03.signs', source: 'observed',
    title: 'Choose the signs: 9 ☐ 4 ☐ 2 = 7',
    generate: (rng) => {
      const [b, c] = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
      const a = rng.int(b + 1, 18);
      const [s1, s2] = rng.pick(SIGN_PAIRS);
      const total = applyStep(applyStep(a, s1, b), s2, c);
      if (total < 0) throw new Error('below zero'); // the registry re-rolls
      const id = (x: string, y: string) => `${x === '+' ? 'p' : 'm'}${y === '+' ? 'p' : 'm'}`;
      return {
        prompt: msg('a03.signs'), plain: msg('a03.signsPlain', { a, b, c, total }),
        scene: { type: 'signs', numbers: [a, b, c], total },
        answer: choice(SIGN_PAIRS.map(([x, y]) => opt(id(x, y), line(`${x}   ${y}`))), id(s1, s2)),
        hints: [msg(total > a ? 'hint.a03.moreThanStart' : 'hint.a03.lessThanStart', { a, total }), msg('hint.a03.tryPair')],
        explain: line(`${a} ${s1} ${b} ${s2} ${c} = ${total}`),
      };
    },
    diagnose: () => 'wrong-operation',
  },
  {
    id: 'a03-a-cross', category: 'A03', stage: 'apply', subskill: 'A03.signs', source: 'observed',
    title: 'Across-and-down square with taking away',
    generate: (rng) => crossSquare(rng, '−'),
    diagnose: (q, r) => (q.answer.kind === 'number' ? diagnoseNumber(q.answer.value, r) : null),
  },
  {
    id: 'a03-e-story', category: 'A03', stage: 'explore', subskill: 'A03.words100', source: 'observed',
    title: 'Small stories: how many are left (within 100)',
    generate: (rng) => { const a = rng.int(18, 95); const b = rng.int(5, a - 4); return story(rng, rng.pick(SMALL_LEFT), a, b, 'part', a - b, 'a03.explainStory', 'eq.sub'); },
    diagnose: storyDiag,
  },
  {
    id: 'a03-e-storyPart', category: 'A03', stage: 'explore', subskill: 'A03.words100', source: 'observed',
    title: 'Small stories: the other part, or how many more (within 100)',
    generate: (rng) => {
      const a = rng.int(18, 90);
      const b = rng.int(6, a - 4);
      const def = rng.pick(SMALL_PART);
      return story(rng, def, a, b, def.fit === 'compare' ? 'difference' : 'part', a - b, 'a03.explainStory', 'eq.sub');
    },
    diagnose: storyDiag,
  },
  {
    id: 'a03-a-two', category: 'A03', stage: 'apply', subskill: 'A03.twoStep', source: 'observed',
    title: 'Two-step story: some come, some go',
    generate: (rng) => {
      const a = rng.int(15, 50);
      const b = rng.int(6, 30);
      const c = rng.int(5, Math.min(40, a + b - 4));
      return twoSteps(rng.pick(TWO_STEP), a, [{ op: '+', n: b }, { op: '−', n: c }]);
    },
    diagnose: twoDiag,
  },
  {
    id: 'a03-a-twoAway', category: 'A03', stage: 'apply', subskill: 'A03.twoStep', source: 'observed',
    title: 'Two-step story: some go, then some more go',
    generate: (rng) => {
      const a = rng.int(35, 95);
      const b = rng.int(6, 20);
      return twoSteps(rng.pick(TWO_AWAY), a, [{ op: '−', n: b }, { op: '−', n: rng.int(4, Math.min(30, a - b - 3)) }]);
    },
    diagnose: twoDiag,
  },
  {
    id: 'a03-a-pollen', category: 'A03', stage: 'apply', subskill: 'A03.compareStories', source: 'observed',
    title: 'Pollen Pairs: tap the two flowers that are 12 apart',
    generate: (rng) => { const goal = rng.int(6, 25); const a = rng.int(5, 60); return pollen(rng, [a, a + goal], goal, '−', 4, 88); },
    diagnose: () => 'other',
  },
  {
    id: 'a03-a-hops', category: 'A03', stage: 'apply', subskill: 'A03.compareStories', source: 'observed',
    title: 'Frog Hops: travel from one number to another in hops of 100, 10 and 1',
    generate: (rng) => {
      const from = rng.int(105, 640);
      const to = from + rng.int(1, 3) * 100 + rng.int(0, 5) * 10 + rng.int(0, 5);
      return {
        prompt: msg('a03.hops', { a: from, b: to }), plain: msg('a03.gapPlain', { a: to, b: from }),
        scene: { type: 'hops', from, to },
        answer: { kind: 'number', value: to - from, min: 0, max: 999 },
        hints: [msg('hint.a03.bigHops'), msg('hint.a03.addHops')],
        explain: msg('a03.explain', { a: to, b: from, d: to - from }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' ? diagnoseNumber(q.answer.value, r) : null),
  },
  {
    id: 'a03-e-plain', category: 'A03', stage: 'explore', subskill: 'A03.borrow2', source: 'observed',
    title: 'Fill an order: two-digit subtraction without borrowing',
    generate: (rng) => {
      const [a, b] = pickTake(rng, 24, 98, 0, [76, 43]);
      return columnsTake(rng, a, b, 2);
    },
    diagnose: takeDiag,
  },
  {
    id: 'a03-e-borrow', category: 'A03', stage: 'explore', subskill: 'A03.borrow2', source: 'observed',
    title: 'Fill an order: two-digit subtraction with one borrow',
    generate: (rng) => {
      const [a, b] = pickTake(rng, 24, 96, 1, [63, 28]);
      return columnsTake(rng, a, b, 2);
    },
    diagnose: takeDiag,
  },
  {
    id: 'a03-e-choose', category: 'A03', stage: 'explore', subskill: 'A03.borrow2', source: 'observed',
    title: 'Two-digit subtraction, choose what is left',
    generate: (rng) => {
      const [a, b] = pickTake(rng, 31, 96, 1, [72, 35]);
      return columnsTake(rng, a, b, 2, false);
    },
    diagnose: takeDiag,
  },
  {
    id: 'a03-p-borrow3', category: 'A03', stage: 'practise', subskill: 'A03.borrow3', source: 'observed',
    title: 'Three-digit subtraction with one or two borrows',
    generate: (rng) => {
      const [a, b] = pickTake(rng, 231, 986, rng.bool(0.65) ? 1 : 2, [542, 318]);
      return columnsTake(rng, a, b, 3);
    },
    diagnose: takeDiag,
  },
  {
    id: 'a03-p-choose3', category: 'A03', stage: 'practise', subskill: 'A03.borrow3', source: 'observed',
    title: 'Three-digit subtraction, choose what is left',
    generate: (rng) => {
      const [a, b] = pickTake(rng, 231, 986, 1, [653, 427]);
      return columnsTake(rng, a, b, 3, false);
    },
    diagnose: takeDiag,
  },
  {
    id: 'a03-p-zero', category: 'A03', stage: 'practise', subskill: 'A03.overZero', source: 'observed',
    title: 'Borrow over an empty shelf (502 − 347)',
    generate: (rng) => {
      const h = rng.int(3, 9);
      const o = rng.int(1, 7);
      const b = rng.int(1, h - 1) * 100 + rng.int(1, 9) * 10 + rng.int(o + 1, 9);
      return columnsTake(rng, h * 100 + o, b, 3);
    },
    diagnose: takeDiag,
  },
  {
    id: 'a03-p-round', category: 'A03', stage: 'practise', subskill: 'A03.overZero', source: 'observed',
    title: 'Take from a round hundred (600 − 238)',
    generate: (rng) => {
      const h = rng.int(2, 9);
      const b = rng.int(0, h - 1) * 100 + rng.int(1, 9) * 10 + rng.int(1, 9);
      return columnsTake(rng, h * 100, b, 3);
    },
    diagnose: takeDiag,
  },
  {
    id: 'a03-a-left', category: 'A03', stage: 'apply', subskill: 'A03.stories', source: 'observed',
    title: 'Story: some are taken away, how many are left?',
    generate: (rng) => {
      const [a, b] = pickTake(rng, 152, 940, rng.int(0, 1), [432, 118]);
      return story(rng, rng.pick(LEFT_STORIES), a, b, 'part', a - b, 'a03.explainStory', 'eq.sub');
    },
    diagnose: storyDiag,
  },
  {
    id: 'a03-a-part', category: 'A03', stage: 'apply', subskill: 'A03.stories', source: 'observed',
    title: 'Story: the whole and one part are known, find the other part',
    generate: (rng) => {
      const [a, b] = pickTake(rng, 120, 860, rng.int(0, 1), [365, 128]);
      return story(rng, rng.pick(PART_STORIES), a, b, 'part', a - b, 'a03.explainStory', 'eq.sub');
    },
    diagnose: storyDiag,
  },
  {
    id: 'a03-a-gap', category: 'A03', stage: 'apply', subskill: 'A03.compareStories', source: 'observed',
    title: 'Frog’s gap: how far from one number to another (count up)',
    generate: (rng) => {
      const lo = rng.int(24, 88);
      const hi = lo + rng.int(9, 48);
      return {
        prompt: msg('a03.gap', { a: hi, b: lo }),
        plain: msg('a03.gapPlain', { a: hi, b: lo }),
        scene: { type: 'line', min: Math.floor(lo / 10) * 10, max: Math.ceil(hi / 10) * 10, values: [lo, hi] },
        answer: { kind: 'number', value: hi - lo, min: 0, max: 100 },
        hints: [msg('hint.a03.hopTen', { b: lo, ten: Math.ceil(lo / 10) * 10 }), msg('hint.a03.addHops')],
        explain: msg('a03.explain', { a: hi, b: lo, d: hi - lo }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' ? (responseNumber(r) === q.answer.value + 10 ? 'regroup-missed' : diagnoseNumber(q.answer.value, r)) : null),
  },
  {
    id: 'a03-a-compare', category: 'A03', stage: 'apply', subskill: 'A03.compareStories', source: 'observed',
    title: 'Story: how many more, how many fewer',
    generate: (rng) => {
      const [a, b] = pickTake(rng, 62, 480, rng.int(0, 1), [184, 126]);
      return story(rng, rng.pick(COMPARE_STORIES), a, b, 'difference', a - b, 'a03.explainStory', 'eq.sub');
    },
    diagnose: storyDiag,
  },
];
