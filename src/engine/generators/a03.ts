import type { TemplateDef, Generated } from '../template';
import { diagnoseNumber, numberChoice, responseNumber } from '../template';
import { borrows, digitsOf, smallerFromLarger } from '../math';
import { msg } from '../types';
import type { Rng } from '../rng';
import { story, storyDiag, type StoryDef } from './a02';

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

export const A03: TemplateDef[] = [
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
