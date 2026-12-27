import type { Category, Subskill } from './curriculum';

/**
 * Advance tier (about ages 7–9): the topics after Class 1. Division, measurement, shapes,
 * fractions and data follow the plan in docs/ADVANCE_PLAN.md. Everything here is listed only
 * through `tiers.ts`, so a Class 1 profile never meets it.
 *
 * `source`: observed = practised in the reference workbook or its model papers; prerequisite =
 * inferred (the workbook's multiplication chapter was not available); extension = beyond it.
 */
export const ADVANCE_CATEGORIES: Category[] = [
  { id: 'A01', icon: 'adv_numbers', map: { x: 18, y: 16 }, topicKey: 'topic.advNumbers', observed: true },
  { id: 'A02', icon: 'adv_add', map: { x: 74, y: 16 }, topicKey: 'topic.advAdd', observed: true },
  { id: 'A03', icon: 'adv_sub', map: { x: 22, y: 47 }, topicKey: 'topic.advSub', observed: true },
  { id: 'A04', icon: 'adv_mul', map: { x: 78, y: 47 }, topicKey: 'topic.advMul', observed: true },
  { id: 'A05', icon: 'adv_time', map: { x: 18, y: 78 }, topicKey: 'topic.advTime', observed: true },
  { id: 'A06', icon: 'adv_money', map: { x: 74, y: 78 }, topicKey: 'topic.advMoney', observed: true },
];

export const ADVANCE_SUBSKILLS: Subskill[] = [
  { id: 'A01.tensOnes', category: 'A01', stage: 'explore', source: 'observed' },
  { id: 'A01.neighbours', category: 'A01', stage: 'explore', source: 'observed' },
  { id: 'A01.ordinals', category: 'A01', stage: 'explore', source: 'observed' },
  { id: 'A01.oddEven', category: 'A01', stage: 'practise', source: 'observed', prereq: ['A01.neighbours'] },
  { id: 'A01.patterns', category: 'A01', stage: 'practise', source: 'observed', prereq: ['A01.neighbours'] },
  { id: 'A01.place3', category: 'A01', stage: 'practise', source: 'observed', prereq: ['A01.tensOnes'] },
  { id: 'A01.compare', category: 'A01', stage: 'practise', source: 'observed', prereq: ['A01.tensOnes'] },
  { id: 'A01.digits', category: 'A01', stage: 'apply', source: 'observed', prereq: ['A01.place3'] },
  { id: 'A01.names3', category: 'A01', stage: 'apply', source: 'observed', prereq: ['A01.place3'] },
  { id: 'A01.moreLess', category: 'A01', stage: 'apply', source: 'observed', prereq: ['A01.place3'] },
  { id: 'A01.place4', category: 'A01', stage: 'apply', source: 'extension', prereq: ['A01.place3'] },
  { id: 'A02.carry2', category: 'A02', stage: 'explore', source: 'observed', prereq: ['A01.tensOnes'] },
  { id: 'A02.makeHundred', category: 'A02', stage: 'explore', source: 'prerequisite', prereq: ['A01.tensOnes'] },
  { id: 'A02.words100', category: 'A02', stage: 'explore', source: 'observed' },
  { id: 'A02.three', category: 'A02', stage: 'practise', source: 'observed', prereq: ['A02.makeHundred'] },
  { id: 'A02.carry3', category: 'A02', stage: 'practise', source: 'observed', prereq: ['A02.carry2', 'A01.place3'] },
  { id: 'A02.stories', category: 'A02', stage: 'apply', source: 'observed', prereq: ['A02.carry3'] },
  { id: 'A02.puzzles', category: 'A02', stage: 'apply', source: 'observed', prereq: ['A02.words100'] },
  { id: 'A02.bigTotals', category: 'A02', stage: 'apply', source: 'observed', prereq: ['A02.carry3'] },
  { id: 'A02.smudge', category: 'A02', stage: 'apply', source: 'extension', prereq: ['A02.carry3'] },
  { id: 'A03.borrow2', category: 'A03', stage: 'explore', source: 'observed', prereq: ['A01.tensOnes'] },
  { id: 'A03.words100', category: 'A03', stage: 'explore', source: 'observed' },
  { id: 'A03.borrow3', category: 'A03', stage: 'practise', source: 'observed', prereq: ['A03.borrow2', 'A01.place3'] },
  { id: 'A03.overZero', category: 'A03', stage: 'practise', source: 'observed', prereq: ['A03.borrow2', 'A01.place3'] },
  { id: 'A03.stories', category: 'A03', stage: 'apply', source: 'observed', prereq: ['A03.borrow3'] },
  { id: 'A03.twoStep', category: 'A03', stage: 'apply', source: 'observed', prereq: ['A03.words100'] },
  { id: 'A03.compareStories', category: 'A03', stage: 'apply', source: 'observed', prereq: ['A03.borrow3'] },
  { id: 'A03.signs', category: 'A03', stage: 'apply', source: 'observed', prereq: ['A03.words100'] },
  { id: 'A04.groups', category: 'A04', stage: 'explore', source: 'observed' },
  { id: 'A04.tables', category: 'A04', stage: 'practise', source: 'observed', prereq: ['A04.groups'] },
  { id: 'A04.turn', category: 'A04', stage: 'practise', source: 'prerequisite', prereq: ['A04.groups'] },
  { id: 'A04.rules', category: 'A04', stage: 'practise', source: 'observed', prereq: ['A04.groups'] },
  { id: 'A04.byOne', category: 'A04', stage: 'apply', source: 'prerequisite', prereq: ['A04.tables', 'A02.carry2'] },
  { id: 'A04.stories', category: 'A04', stage: 'apply', source: 'observed', prereq: ['A04.tables'] },
  { id: 'A04.twoStep', category: 'A04', stage: 'apply', source: 'observed', prereq: ['A04.tables'] },
  { id: 'A05.clock', category: 'A05', stage: 'explore', source: 'observed' },
  { id: 'A05.days', category: 'A05', stage: 'explore', source: 'observed' },
  { id: 'A05.months', category: 'A05', stage: 'practise', source: 'observed' },
  { id: 'A05.units', category: 'A05', stage: 'practise', source: 'observed', prereq: ['A05.clock'] },
  { id: 'A05.weeks', category: 'A05', stage: 'practise', source: 'observed', prereq: ['A05.days'] },
  { id: 'A05.grid', category: 'A05', stage: 'apply', source: 'observed', prereq: ['A05.days'] },
  { id: 'A05.puzzles', category: 'A05', stage: 'apply', source: 'observed', prereq: ['A05.days'] },
  { id: 'A06.coins', category: 'A06', stage: 'explore', source: 'observed' },
  { id: 'A06.make', category: 'A06', stage: 'explore', source: 'observed' },
  { id: 'A06.paise', category: 'A06', stage: 'practise', source: 'observed', prereq: ['A06.coins'] },
  { id: 'A06.list', category: 'A06', stage: 'practise', source: 'observed', prereq: ['A06.coins'] },
  { id: 'A06.change', category: 'A06', stage: 'practise', source: 'observed', prereq: ['A06.make'] },
  { id: 'A06.stories', category: 'A06', stage: 'apply', source: 'observed', prereq: ['A06.change'] },
  { id: 'A06.twoStep', category: 'A06', stage: 'apply', source: 'observed', prereq: ['A06.change'] },
];
