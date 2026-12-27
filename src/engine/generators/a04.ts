import type { TemplateDef, Generated } from '../template';
import { choice, diagnoseNumber, numberChoice, opt, responseNumber } from '../template';
import { sequence } from '../math';
import { msg, type ErrorTag } from '../types';
import type { Rng } from '../rng';
import { pollen, story, type StoryDef } from './a02';
import { twoDiag, twoSteps } from './a03';

/**
 * A04 Multiplication (Advance): the comb is the product. Rows of equal cells are filled one row at a
 * time (skip counting); a wax line splits every row at the same place (6 rows of 7 = 6 of 5 and 6 of 2).
 * Turning uses a square seed tray, because a honeycomb's columns zigzag when it is turned.
 */

const times = (rows: number, cells: number) => ({ rows, cells, total: rows * cells });

function comb(rows: number, cells: number, mode: 'fill' | 'build', split?: number): Generated {
  const p = times(rows, cells);
  return {
    prompt: msg(mode === 'fill' ? 'a04.fill' : 'a04.build', p),
    plain: msg('eq.mul', { a: rows, b: cells }),
    scene: { type: 'comb', grid: 'hex', rows, cells, mode, ...(split ? { split } : {}) },
    answer: { kind: 'number', value: p.total, min: 0, max: 100 },
    hints: split
      ? [msg('hint.a04.wax', { rows, split, rest: cells - split }), msg('hint.a04.waxAdd', { x: rows * split, y: rows * (cells - split) })]
      : [msg(mode === 'build' ? 'hint.a04.meaning' : 'hint.a04.rowByRow', p), msg('hint.a04.skip', { cells, seq: sequence(cells, cells, 'forward', Math.min(3, rows)).join(', ') })],
    explain: split
      ? msg('a04.explainSplit', { ...p, split, rest: cells - split, x: rows * split, y: rows * (cells - split) })
      : msg('a04.explain', p),
  };
}

const mulTag = (rows: number, cells: number, got: number | null): ErrorTag | null => {
  if (got === null) return 'no-answer';
  if (got === rows * cells) return null;
  if (got === rows + cells) return 'added-not-multiplied';
  if (Math.abs(got - rows * cells) === cells || Math.abs(got - rows * cells) === rows) return 'one-group-off';
  return Math.abs(got - rows * cells) === 1 ? 'off-by-one' : 'other';
};
const combDiag: TemplateDef['diagnose'] = (q, r) => (q.scene.type === 'comb' ? mulTag(q.scene.rows, q.scene.cells, responseNumber(r)) : null);

const GROUP_STORIES: StoryDef[] = [
  { key: 'a04.story.jars', fit: 'groups' },
  { key: 'a04.story.petals', fit: 'groups' },
  { key: 'a04.story.benches', fit: 'groups' },
];
const MONEY_STORIES: StoryDef[] = [
  { key: 'a04.story.pens', fit: 'groups' },
  { key: 'a04.story.tickets', fit: 'groups' },
  { key: 'a04.story.weeks', fit: 'groups' },
];
/** a = the size of one group, b = how many groups */
const groupsStory = (rng: Rng, defs: StoryDef[], a: number, b: number): Generated => story(rng, rng.pick(defs), a, b, 'whole', a * b, 'a04.explainStory', 'a04.storySum');
const groupsDiag: TemplateDef['diagnose'] = (q, r) => (q.scene.type === 'strips' ? mulTag(q.scene.b, q.scene.a, responseNumber(r)) : null);

/** Groups first, then some more come or some go. */
const THEN_AWAY = ['a04.then.laddus', 'a04.then.eggs', 'a04.then.stickers'];
const THEN_MORE = ['a04.thenMore.chairs', 'a04.thenMore.shells', 'a04.thenMore.pages'];
const areaPart = (by: number, n: number) => msg('num', { n: `${by} × ${n}` });

export const A04: TemplateDef[] = [
  {
    id: 'a04-a-twelves', category: 'A04', stage: 'apply', subskill: 'A04.byOne', source: 'prerequisite',
    title: 'Tables of 11 and 12: ten rows and a little more',
    generate: (rng) => {
      const n = rng.pick([11, 12, 12]);
      const by = rng.int(2, 9);
      return {
        prompt: msg(n === 12 && rng.bool() ? 'a04.dozen' : 'a04.byten', { n: by, by: n }),
        plain: msg('eq.mul', { a: by, b: n }),
        scene: { type: 'comb', grid: 'area', rows: by, cells: n, mode: 'fill', split: 10 },
        answer: { kind: 'number', value: by * n, min: 0, max: 200 },
        hints: [msg('hint.a04.tenAndMore', { by, n, rest: n - 10 }), msg('hint.a04.waxAdd', { x: by * 10, y: by * (n - 10) })],
        explain: msg('a04.explainArea', { by, n, x: by * 10, y: by * (n - 10), total: by * n }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'comb') return null;
      const got = responseNumber(r);
      return got === q.scene.rows * 10 ? 'intermediate-step' : mulTag(q.scene.rows, q.scene.cells, got);
    },
  },
  {
    id: 'a04-a-by3', category: 'A04', stage: 'apply', subskill: 'A04.byOne', source: 'prerequisite',
    title: 'Three digits by one digit in three parts (3 × 214 = 600 + 30 + 12)',
    generate: (rng) => {
      const by = rng.int(2, 6);
      const h = rng.int(1, Math.floor(9 / by));
      const n = h * 100 + rng.int(1, 9) * 10 + rng.int(1, 9);
      if (by * n >= 1000) throw new Error('past 1,000'); // the registry re-rolls
      const parts = [h * 100, n % 100 - (n % 10), n % 10];
      return {
        prompt: msg('a04.area3', { by, n }), plain: msg('eq.mul', { a: by, b: n }),
        scene: { type: 'comb', grid: 'area', rows: by, cells: n, mode: 'fill', parts },
        answer: { kind: 'fields', fields: [...parts.map((p, i) => ({ id: ['h', 't', 'o'][i], label: areaPart(by, p), value: by * p })), { id: 'all', label: msg('a04.partAll'), value: by * n }] },
        hints: [msg('hint.a04.eachPart'), msg('hint.a04.addAll', { x: by * parts[0], y: by * parts[1], z: by * parts[2] })],
        explain: msg('a04.explainArea3', { by, n, x: by * parts[0], y: by * parts[1], z: by * parts[2], total: by * n }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'comb' || !q.scene.parts || r.kind !== 'fields') return null;
      const [h, t, o] = q.scene.parts.map((p) => p * (q.scene.type === 'comb' ? q.scene.rows : 1));
      return r.values.h === h && r.values.t === t && r.values.o === o ? 'intermediate-step' : r.values.h === h / 100 || r.values.t === t / 10 ? 'zero-place' : 'other';
    },
  },
  {
    id: 'a04-a-mulThen', category: 'A04', stage: 'apply', subskill: 'A04.twoStep', source: 'observed',
    title: 'Two steps: equal groups, then some more come or some go',
    generate: (rng) => {
      const each = rng.int(3, 10);
      const groups = rng.int(2, 6);
      const more = rng.bool(0.4);
      const c = more ? rng.int(3, 20) : rng.int(2, Math.min(20, each * groups - 3));
      return { ...twoSteps(rng.pick(more ? THEN_MORE : THEN_AWAY), each, [{ op: '×', n: groups }, { op: more ? '+' : '−', n: c }]), hints: [msg('hint.a04.groupsFirst', { a: each, b: groups }), msg('hint.a04.thenRest', { mid: each * groups })] };
    },
    diagnose: twoDiag,
  },
  {
    id: 'a04-a-bigger', category: 'A04', stage: 'apply', subskill: 'A04.twoStep', source: 'observed',
    title: 'The price of a bigger set: 2 pens cost ₹8, how much are 6?',
    generate: (rng) => {
      const few = rng.int(2, 5);
      const k = rng.int(2, 5);
      const price = rng.pick([few * rng.int(2, 9), rng.int(5, 20)]);
      const many = few * k;
      return {
        prompt: msg(rng.pick(['a04.set.pens', 'a04.set.guavas']), { few, price, many }),
        scene: { type: 'steps', start: price, steps: [{ op: '×', n: k }], story: true },
        answer: { kind: 'number', value: price * k, min: 0, max: 200 },
        hints: [msg('hint.a04.timesAsMany', { few, many }), msg('hint.a04.priceTimes', { k, price })],
        explain: msg('a04.explainBigger', { few, many, k, price, total: price * k }),
      };
    },
    diagnose: (q, r) => {
      const p = q.prompt.p as Record<string, number>;
      return responseNumber(r) === p.price + p.many - p.few ? 'added-not-multiplied' : 'other';
    },
  },
  {
    id: 'a04-a-viaOne', category: 'A04', stage: 'apply', subskill: 'A04.twoStep', source: 'observed',
    title: 'Find the price of one first: 3 pens cost ₹15, how much are 7?',
    generate: (rng) => {
      const few = rng.int(2, 5);
      const one = rng.int(2, 10);
      const many = rng.int(few + 1, 9);
      if (many % few === 0) throw new Error('a whole number of sets'); // that is the other question type
      return { ...twoSteps('a04.set.pens', few * one, [{ op: '÷', n: few }, { op: '×', n: many }]),
        prompt: msg(rng.pick(['a04.set.pens', 'a04.set.guavas']), { few, price: few * one, many }),
        hints: [msg('hint.a04.findOne', { few, price: few * one }), msg('hint.a04.oneCosts', { one, many })] };
    },
    diagnose: (q, r) => {
      const p = q.prompt.p as Record<string, number>;
      return responseNumber(r) === p.price + p.many - p.few ? 'added-not-multiplied' : twoDiag!(q, r);
    },
  },
  {
    id: 'a04-p-pollen', category: 'A04', stage: 'practise', subskill: 'A04.tables', source: 'observed',
    title: 'Pollen Pairs: tap the two flowers that multiply to 24',
    generate: (rng) => { const a = rng.int(2, 8); const b = rng.int(a + 1, 9); return pollen(rng, [a, b], a * b, '×', 2, 12); },
    diagnose: (q, r) => (q.scene.type === 'pollen' && r.kind === 'fields' && (r.values.lo ?? 0) + (r.values.hi ?? 0) === q.scene.goal ? 'added-not-multiplied' : 'other'),
  },
  {
    id: 'a04-p-rules', category: 'A04', stage: 'practise', subskill: 'A04.rules', source: 'observed',
    title: 'The rules of 0 and 1: 47 + 0, 47 − 47, 47 × 1, 47 × 0',
    generate: (rng) => {
      const n = rng.int(3, 98);
      const [op, k] = rng.pick([['+', 0], ['−', 0], ['−', n], ['×', 1], ['×', 0]] as ['+' | '−' | '×', number][]);
      const value = op === '+' ? n + k : op === '−' ? n - k : n * k;
      return {
        prompt: msg('a04.rules', { n, op, k }), plain: msg('a04.rulesPlain', { n, op, k }),
        scene: { type: 'steps', start: n, steps: [{ op, n: k }] },
        answer: { kind: 'number', value, min: 0, max: 100 },
        hints: [msg(op === '×' ? 'hint.a04.groupsOf' : 'hint.a04.whatHappens', { n, k })],
        explain: msg('a04.explainRules', { n, op, k, value }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' && q.scene.type === 'steps' && q.scene.steps[0].op === '×' && responseNumber(r) === q.scene.start + q.scene.steps[0].n ? 'added-not-multiplied' : 'other'),
  },
  {
    id: 'a04-p-rulesPick', category: 'A04', stage: 'practise', subskill: 'A04.rules', source: 'observed',
    title: 'Which one leaves the number the same?',
    generate: (rng) => {
      const n = rng.int(3, 98);
      const same = rng.pick([['+', 0], ['−', 0], ['×', 1]] as [string, number][]);
      const label = ([op, k]: [string, number]) => msg('num', { n: `${n} ${op} ${k}` });
      const options = [opt('same', label(same)), opt('zero', label(['×', 0])), opt('one', label(['+', 1])), opt('self', label(['−', n]))];
      return {
        prompt: msg('a04.rulesSame', { n }),
        scene: { type: 'steps', start: n, steps: [] },
        answer: choice(options, 'same', rng),
        hints: [msg('hint.a04.tryEach'), msg('hint.a04.nothingChanges')],
        explain: msg('a04.explainSame', { n, op: same[0], k: same[1] }),
      };
    },
    diagnose: () => 'other',
  },
  {
    id: 'a04-e-fill', category: 'A04', stage: 'explore', subskill: 'A04.groups', source: 'observed',
    title: 'Fill the comb row by row (tables of 2, 3, 5 and 10)',
    generate: (rng) => comb(rng.int(2, 5), rng.pick([2, 3, 5, 10]), 'fill'),
    diagnose: combDiag,
  },
  {
    id: 'a04-e-build', category: 'A04', stage: 'explore', subskill: 'A04.groups', source: 'observed',
    title: 'Pull the comb into shape for 4 × 3, then count it',
    generate: (rng) => comb(rng.int(2, 5), rng.int(2, 6), 'build'),
    diagnose: combDiag,
  },
  {
    id: 'a04-e-repeat', category: 'A04', stage: 'explore', subskill: 'A04.groups', source: 'observed',
    title: 'Match equal rows to a repeated addition',
    generate: (rng) => {
      const rows = rng.int(3, 5);
      const cells = rng.pick([2, 3, 4, 5, 6].filter((c) => c !== rows));
      const rep = (k: number) => Array.from({ length: k }, () => cells).join(' + ');
      const sum = (s: string) => msg('num', { n: s });
      const options = [opt('ok', sum(rep(rows))), opt('short', sum(rep(rows - 1))), opt('long', sum(rep(rows + 1))), opt('sum', sum(`${rows} + ${cells}`))];
      return {
        prompt: msg('a04.repeat', times(rows, cells)),
        scene: { type: 'comb', grid: 'hex', rows, cells, mode: 'fill' },
        answer: choice(options, 'ok', rng),
        hints: [msg('hint.a04.rowByRow', times(rows, cells)), msg('hint.a04.countRows')],
        explain: msg('a04.explainRepeat', { ...times(rows, cells), rep: rep(rows) }),
        plainPicture: true,
      };
    },
    diagnose: (_q, r) => (r.kind === 'choice' ? (r.value === 'sum' ? 'added-not-multiplied' : 'one-group-off') : null),
  },
  {
    id: 'a04-p-comb', category: 'A04', stage: 'practise', subskill: 'A04.tables', source: 'observed',
    title: 'Tables of 2 to 6',
    generate: (rng) => comb(rng.int(3, 10), rng.int(2, 6), 'fill'),
    diagnose: combDiag,
  },
  {
    id: 'a04-p-split', category: 'A04', stage: 'practise', subskill: 'A04.tables', source: 'observed',
    title: 'Tables of 6 to 9 with the wax line (split at 5)',
    generate: (rng) => comb(rng.int(3, 9), rng.int(6, 9), 'fill', 5),
    diagnose: combDiag,
  },
  {
    id: 'a04-p-skip', category: 'A04', stage: 'practise', subskill: 'A04.tables', source: 'observed',
    title: 'Skip-count along a table (missing steps)',
    generate: (rng) => {
      const step = rng.int(3, 9);
      const from = rng.int(1, 5);
      const full = sequence(step * from, step, 'forward', 6);
      const g = rng.int(2, 3);
      const gaps = [g, g + 2];
      return {
        prompt: msg('a04.skip', { step }),
        plain: msg('a01.trailPlain', { seq: full.map((v, i) => (gaps.includes(i) ? '__' : v)).join(', ') }),
        scene: { type: 'trail', stones: full.map((v, i) => (gaps.includes(i) ? null : v)), rule: { step, dir: 'forward' }, gapIds: ['g0', 'g1'] },
        answer: { kind: 'fields', fields: gaps.map((i, k) => ({ id: `g${k}`, label: msg('label.gap', { n: k + 1 }), value: full[i] })) },
        hints: [msg('hint.a01.trail', { step }), msg('hint.a04.addStep', { step })],
        explain: msg('a01.explainTrail', { step, seq: full.join(', ') }),
      };
    },
  },
  {
    id: 'a04-p-turn', category: 'A04', stage: 'practise', subskill: 'A04.turn', source: 'prerequisite',
    title: 'Turn the seed tray: 3 × 8 is the same as 8 × ?',
    generate: (rng) => {
      const [a, b] = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]);
      return {
        prompt: msg('a04.turn', { a, b, total: a * b }),
        plain: msg('a04.turnPlain', { a, b }),
        scene: { type: 'comb', grid: 'tray', rows: a, cells: b, mode: 'fill' },
        answer: { kind: 'number', value: a, min: 0, max: 100 },
        hints: [msg('hint.a04.turn'), msg('hint.a04.sameSeeds', { total: a * b })],
        explain: msg('a04.explainTurn', { a, b, total: a * b }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' ? diagnoseNumber(q.answer.value, r) : null),
  },
  {
    id: 'a04-p-rows', category: 'A04', stage: 'practise', subskill: 'A04.turn', source: 'prerequisite',
    title: 'Missing number: ? × 6 = 42 (how many rows?)',
    generate: (rng) => {
      const rows = rng.int(3, 9);
      const cells = rng.int(2, 9);
      return {
        prompt: msg('a04.rows', times(rows, cells)),
        plain: msg('a04.rowsPlain', times(rows, cells)),
        scene: { type: 'comb', grid: 'tray', rows, cells, mode: 'find-rows' },
        answer: { kind: 'number', value: rows, min: 0, max: 100 },
        hints: [msg('hint.a04.addRows', { cells }), msg('hint.a04.skip', { cells, seq: sequence(cells, cells, 'forward', 3).join(', ') })],
        explain: msg('a04.explain', times(rows, cells)),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' ? diagnoseNumber(q.answer.value, r) : null),
  },
  {
    id: 'a04-a-area', category: 'A04', stage: 'apply', subskill: 'A04.byOne', source: 'prerequisite',
    title: 'Two digits by one digit in two parts (4 × 23 = 80 + 12)',
    generate: (rng) => {
      const n = rng.int(1, 4) * 10 + rng.int(2, 9);
      const by = rng.int(2, 6);
      const tens = n - (n % 10);
      return {
        prompt: msg('a04.area', { by, n, tens, ones: n % 10 }),
        plain: msg('eq.mul', { a: by, b: n }),
        scene: { type: 'comb', grid: 'area', rows: by, cells: n, mode: 'fill', split: tens },
        answer: { kind: 'fields', fields: [
          { id: 'tens', label: msg('a04.partTens', { by, tens }), value: by * tens },
          { id: 'ones', label: msg('a04.partOnes', { by, ones: n % 10 }), value: by * (n % 10) },
          { id: 'all', label: msg('a04.partAll'), value: by * n },
        ] },
        hints: [msg('hint.a04.areaTens', { by, t: tens / 10 }), msg('hint.a04.areaAdd')],
        explain: msg('a04.explainArea', { by, n, x: by * tens, y: by * (n % 10), total: by * n }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'comb' || r.kind !== 'fields') return null;
      const { rows, cells, split = 0 } = q.scene;
      if (r.values.tens === (rows * split) / 10) return 'zero-place';
      if (r.values.tens === rows * split && r.values.ones === rows * (cells - split)) return 'intermediate-step';
      return 'other';
    },
  },
  {
    id: 'a04-a-byten', category: 'A04', stage: 'apply', subskill: 'A04.byOne', source: 'prerequisite',
    title: 'Ten times or a hundred times as much (every unit moves up a shelf)',
    generate: (rng) => {
      const by = rng.pick([10, 10, 100]);
      const n = by === 10 ? rng.int(3, 99) : rng.int(2, 9);
      return {
        prompt: msg('a04.byten', { n, by }),
        plain: msg('eq.mul', { a: n, b: by }),
        scene: { type: 'honey', mode: 'read', n, digits: 2 },
        answer: numberChoice(rng, n * by, [n + by, n * by * 10, by === 100 ? n * 10 : n * 100, n * (by + 1)]),
        hints: [msg(by === 10 ? 'hint.a04.moveUp1' : 'hint.a04.moveUp2'), msg('hint.a04.emptyShelves')],
        explain: msg('a04.explainByten', { n, by, total: n * by }),
      };
    },
    diagnose: (q, r) => (responseNumber(r) === Number(q.prompt.p?.n) + Number(q.prompt.p?.by) ? 'added-not-multiplied' : 'zero-place'),
  },
  {
    id: 'a04-a-groups', category: 'A04', stage: 'apply', subskill: 'A04.stories', source: 'observed',
    title: 'Story: equal groups',
    generate: (rng) => groupsStory(rng, GROUP_STORIES, rng.int(3, 9), rng.int(3, 9)),
    diagnose: groupsDiag,
  },
  {
    id: 'a04-a-money', category: 'A04', stage: 'apply', subskill: 'A04.stories', source: 'observed',
    title: 'Story: the cost or amount of several equal things',
    generate: (rng) => groupsStory(rng, MONEY_STORIES, rng.pick([5, 6, 7, 8, 10, 12, 15, 20]), rng.int(2, 7)),
    diagnose: groupsDiag,
  },
];
