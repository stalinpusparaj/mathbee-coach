import type { Category, Subskill } from './curriculum';

/**
 * Advance tier (about ages 6–9): the topics after Class 1. Chapters 5–8 (division, measurement,
 * fractions, data) follow the plan in docs/ADVANCE_PLAN.md. Everything here is listed only
 * through `tiers.ts`, so a Class 1 profile never meets it.
 *
 * `source`: observed = practised in the reference workbook or its model papers; prerequisite =
 * inferred (the workbook's multiplication chapter was not available); extension = beyond it.
 */
export const ADVANCE_CATEGORIES: Category[] = [
  { id: 'A01', icon: 'adv_numbers', map: { x: 18, y: 24 }, topicKey: 'topic.advNumbers', observed: true },
  { id: 'A02', icon: 'adv_add', map: { x: 74, y: 24 }, topicKey: 'topic.advAdd', observed: true },
  { id: 'A03', icon: 'adv_sub', map: { x: 22, y: 70 }, topicKey: 'topic.advSub', observed: true },
  { id: 'A04', icon: 'adv_mul', map: { x: 78, y: 70 }, topicKey: 'topic.advMul', observed: true },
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
  { id: 'A02.smudge', category: 'A02', stage: 'apply', source: 'extension', prereq: ['A02.carry3'] },
  { id: 'A03.borrow2', category: 'A03', stage: 'explore', source: 'observed', prereq: ['A01.tensOnes'] },
  { id: 'A03.words100', category: 'A03', stage: 'explore', source: 'observed' },
  { id: 'A03.borrow3', category: 'A03', stage: 'practise', source: 'observed', prereq: ['A03.borrow2', 'A01.place3'] },
  { id: 'A03.overZero', category: 'A03', stage: 'practise', source: 'observed', prereq: ['A03.borrow2', 'A01.place3'] },
  { id: 'A03.stories', category: 'A03', stage: 'apply', source: 'observed', prereq: ['A03.borrow3'] },
  { id: 'A03.twoStep', category: 'A03', stage: 'apply', source: 'observed', prereq: ['A03.words100'] },
  { id: 'A03.compareStories', category: 'A03', stage: 'apply', source: 'observed', prereq: ['A03.borrow3'] },
  { id: 'A04.groups', category: 'A04', stage: 'explore', source: 'observed' },
  { id: 'A04.tables', category: 'A04', stage: 'practise', source: 'observed', prereq: ['A04.groups'] },
  { id: 'A04.turn', category: 'A04', stage: 'practise', source: 'prerequisite', prereq: ['A04.groups'] },
  { id: 'A04.rules', category: 'A04', stage: 'practise', source: 'observed', prereq: ['A04.groups'] },
  { id: 'A04.byOne', category: 'A04', stage: 'apply', source: 'prerequisite', prereq: ['A04.tables', 'A02.carry2'] },
  { id: 'A04.stories', category: 'A04', stage: 'apply', source: 'observed', prereq: ['A04.tables'] },
];
