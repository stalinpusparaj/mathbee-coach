import type { Generated, TemplateDef } from '../template';
import { choice, diagnoseNumber, numberChoice, opt, responseNumber } from '../template';
import { addWithoutCarry, borrows, carries, smallerFromLarger, sumOf } from '../math';
import { amount, BAGS, farApart, hopsUp, inSmall, KIND_OF, measure, measureOf, PER, SMALL_OF, split, THINGS } from '../measures';
import { joinMsgs, msg, type AnswerSpec, type BagId, type BigUnit, type ErrorTag, type Measure, type Msg, type QuestionInstance, type Quantity, type Response, type RulerItem, type ThingId } from '../types';
import type { Rng } from '../rng';
import { story, storyDiag, type StoryDef } from './a02';

/**
 * A08 Measuring (Advance): Elephant's mango farm. Length, weight and capacity: first with a ruler, a scale, a
 * balance and a jug, then in sums with two units. The workbook has the units, the sums and the stories; reading
 * the tools, comparing and equal packs go beyond it (extension). `L` and `mL` are used because a small l looks like 1.
 */
const text = (s: string): Msg => msg('num', { n: s });
const bag = (id: BagId): Msg => msg(`bagOf.${id}`);
const BAG_IDS = Object.keys(BAGS) as BagId[];
const got = (r: Response): Record<string, number | null> => (r.kind === 'fields' ? r.values : {});

/** The answer in two boxes, one for each unit. */
const twoFields = (u: BigUnit, [big, small]: Measure): AnswerSpec => ({ kind: 'fields', fields: [{ id: 'big', label: msg(`unit.${u}`), value: big }, { id: 'small', label: msg(`unit.${SMALL_OF[u]}`), value: small }] });

/** Four measures to choose from, all in the same kind of unit; candidates are given in the small unit. */
function measureChoice(rng: Rng, u: BigUnit, right: number, wrong: number[]): AnswerSpec {
  const pool = [...new Set(wrong)].filter((v) => v > 0 && v !== right).slice(0, 3);
  for (let d = 1; pool.length < 3; d++) for (const v of [right + d * (PER[u] / 10), right - d * (PER[u] / 10)]) if (v > 0 && !pool.includes(v) && pool.length < 3) pool.push(v);
  return choice([right, ...pool].map((v) => opt(`s${v}`, measureOf(u, v))), `s${right}`, rng);
}
/** 1 kg 30 g written as 1 kg 300 g, or 1 kg 130 g as 1 kg 13 g: the small part in the wrong place. */
const wrongPlace = (u: BigUnit, n: number): number => { const [b, s] = split(u, n); return inSmall(u, [b, s * 10 < PER[u] ? s * 10 : Math.floor(s / 10)]); };
const pickedMeasure = (r: Response): number | null => (r.kind === 'choice' && r.value?.startsWith('s') ? Number(r.value.slice(1)) : null);

// ---------- tools ----------
const RULER_ITEMS: RulerItem[] = ['pencil', 'ribbon', 'leaf', 'stick'];
const rulerDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'ruler' || q.answer.kind !== 'number') return null;
  return responseNumber(r) === q.scene.start + q.scene.length ? 'not-from-zero' : diagnoseNumber(q.answer.value, r);
};
const markDiag: TemplateDef['diagnose'] = (q, r) => {
  const v = responseNumber(r);
  return q.answer.kind !== 'number' || v === null ? 'no-answer' : Math.abs(v - q.answer.value) <= 100 && v !== q.answer.value ? 'misread-mark' : 'other';
};
/** Count up to a round amount: to the next hundred first. */
const upHint = (from: number, to: number): Msg => (from % 100 && hopsUp(from, to).length === 1 ? msg('hint.a08.upTo', { from, to }) : from % 100 ? msg('hint.a08.nextHundred', { from, h: from + hopsUp(from, to)[0], to }) : msg('hint.a08.inHundreds', { from, to }));

function weigh(rng: Rng, grams: number, tray: number[], two: boolean): Generated {
  const item = rng.pick(BAG_IDS);
  return {
    prompt: msg('a08.weigh', { bag: bag(item) }), plain: msg('a08.weighPlain', { bag: bag(item) }),
    scene: { type: 'balance', item, grams, tray },
    answer: two ? twoFields('kg', split('kg', grams)) : { kind: 'number', value: grams, min: 0, max: 1000 },
    hints: [msg('hint.a08.biggestFirst'), msg('hint.a08.addWeights')],
    explain: msg('a08.explainWeigh', { m: two ? measureOf('kg', grams) : amount('g', grams) }),
    plainPicture: true,
  };
}

// ---------- things everybody knows ----------
const WITH_UNIT = (Object.keys(THINGS) as ThingId[]).filter((t) => THINGS[t].unit);
/** Three measures with the same number: the right unit, another of the same kind, and one more. */
const UNIT_CHOICES: Record<Quantity, string[]> = { length: ['cm', 'm', 'km'], weight: ['g', 'kg', 'cm'], capacity: ['mL', 'L', 'g'] };
const SETS: Record<Quantity, ThingId[]> = {
  length: ['ant', 'key', 'pencil', 'banana', 'bed', 'bus', 'train'],
  weight: ['leaf', 'egg', 'mango', 'bag', 'cat', 'bicycle', 'cow', 'engine'],
  capacity: ['spoon', 'teacup', 'glass', 'pot', 'bucket', 'bathtub', 'pool'],
};

// ---------- stories in one unit ----------
const MORE: StoryDef[] = [{ key: 'a08.one.sacks', fit: 'join' }, { key: 'a08.one.path', fit: 'join' }, { key: 'a08.one.milk', fit: 'join' }];
const LESS: StoryDef[] = [{ key: 'a08.one.rice', fit: 'take' }, { key: 'a08.one.rope', fit: 'take' }, { key: 'a08.one.tank', fit: 'take' }];
const LONGER: StoryDef[] = [{ key: 'a08.longer.ribbon', fit: 'compare' }, { key: 'a08.longer.sack', fit: 'compare' }];
const SHORTER: StoryDef[] = [{ key: 'a08.shorter.rope', fit: 'compare' }, { key: 'a08.shorter.pot', fit: 'compare' }];
const GAP: StoryDef = { key: 'a08.gap.plants', fit: 'compare' };

// ---------- changing units ----------
const bigFor = (rng: Rng, u: BigUnit) => rng.int(u === 'm' ? 2 : 1, u === 'm' ? 6 : 4);
const smallFor = (rng: Rng, u: BigUnit) => (u === 'm' ? rng.int(5, 95) : rng.int(1, 19) * 50);
const UNITS: BigUnit[] = ['m', 'kg', 'L', 'km'];

/** Measures on cards that differ clearly; some in two units, some in the small one alone. */
function cards(rng: Rng, n: number): { unit: BigUnit; items: { id: string; m: Measure; as: 'split' | 'small' }[] } {
  const unit = rng.pick(['m', 'm', 'kg', 'L', 'km'] as BigUnit[]);
  const per = PER[unit];
  const base = rng.int(1, 3);
  // a bare number that looks big but is not, next to one that looks small but is not
  const seeds = rng.shuffle([base * per + per / 20, base * per + per / 5, base * per - per / 20, base * per + per / 2, base * per - per / 5, base * per]);
  const items = seeds.slice(0, n).map((v, i) => ({ id: 'abcd'[i], m: split(unit, v), as: (v < per || (i % 2 === 0 && v % per !== 0) ? 'small' : 'split') as 'split' | 'small' }));
  if (new Set(items.map((i) => i.as)).size < 2) throw new Error('all in one unit'); // the registry re-rolls
  return { unit, items };
}
const written = (unit: BigUnit, c: { m: Measure; as: 'split' | 'small' }): Msg => (c.as === 'small' ? amount(SMALL_OF[unit], inSmall(unit, c.m)) : measure(unit, c.m));
const looksBigger = (q: QuestionInstance, r: Response): ErrorTag => {
  if (q.scene.type !== 'measures' || r.kind !== 'choice') return 'other';
  const [x, y] = q.scene.items.map((i) => (i.as === 'small' ? inSmall(q.scene.type === 'measures' ? q.scene.unit : 'm', i.m) : i.m[0]));
  return r.value === (x > y ? 'a' : 'b') ? 'number-not-unit' : 'other';
};

// ---------- sums in two units ----------
const MANY_BIG = [11, 68] as const;
/** Small parts for a sum that never fills a big unit. */
function smallPair(rng: Rng, u: BigUnit, op: '+' | '−', want: number): [number, number] {
  const top = PER[u];
  for (let i = 0; i < 400; i++) {
    const a = rng.int(top / 10, top - 1);
    const b = rng.int(top / 20, top - 1);
    if (op === '+' ? a + b < top && carries(a, b) === want : a > b && borrows(a, b) === want) return [a, b];
  }
  throw new Error('no pair'); // the registry re-rolls
}
function twoUnits(u: BigUnit, op: '+' | '−', a: Measure, b: Measure, extra: { trade?: boolean } = {}): Generated {
  const n = op === '+' ? inSmall(u, a) + inSmall(u, b) : inSmall(u, a) - inSmall(u, b);
  const s = SMALL_OF[u];
  const loose = a[1] + b[1];
  const change = op === '+' ? carries(a[1], b[1]) : borrows(a[1], b[1]);
  return {
    prompt: msg('a08.sum', { a: measure(u, a), op, b: measure(u, b) }),
    scene: { type: 'twoUnits', unit: u, op, a, b, ...(extra.trade ? { trade: true } : {}) },
    answer: twoFields(u, split(u, n)),
    hints: extra.trade
      ? [msg(op === '+' ? 'hint.a08.fills' : 'hint.a08.openOne', { many: amount(s, PER[u]), small: msg(`unitName.${s}`), one: amount(u, 1) }),
        op === '+' ? msg('hint.a08.looseSum', { a: amount(s, a[1]), b: amount(s, b[1]), c: amount(s, loose), m: measureOf(u, loose) }) : msg('hint.a08.opened', { a: measure(u, a), b: amount(u, a[0] - 1), c: amount(s, a[1] + PER[u]) })]
      : [msg('hint.a08.smallFirst', { small: msg(`unitName.${s}`), big: msg(`unitName.${u}`) }), msg(!change ? 'hint.a08.eachUnit' : op === '+' ? 'hint.a08.carryInside' : 'hint.a08.borrowInside')],
    explain: msg('a08.explainSum', { a: measure(u, a), op, b: measure(u, b), c: measureOf(u, n) }),
  };
}
const twoDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'twoUnits' || q.answer.kind !== 'fields') return null;
  const { unit, op, a, b } = q.scene;
  const { big, small } = got(r);
  const [rightBig, rightSmall] = q.answer.fields.map((f) => f.value);
  if (big == null || small == null) return 'no-answer';
  if (big !== rightBig && small === rightSmall && q.scene.trade) return 'unit-trade';
  if (op === '+' && small === addWithoutCarry(a[1], b[1])) return 'regroup-missed';
  if (op === '−' && small === smallerFromLarger(a[1], b[1])) return 'smaller-from-larger';
  return big * PER[unit] + small === (op === '+' ? inSmall(unit, a) - inSmall(unit, b) : inSmall(unit, a) + inSmall(unit, b)) ? 'wrong-operation' : 'other';
};
/** A story told in two units: the same boxes, but the child finds the sign. */
function twoUnitStory(key: string, u: BigUnit, op: '+' | '−', a: Measure, b: Measure): Generated {
  const g = twoUnits(u, op, a, b);
  return {
    ...g, prompt: msg(key, { a: measure(u, a), b: measure(u, b) }), plain: undefined,
    scene: { type: 'twoUnits', unit: u, op, a, b, story: true },
    hints: [msg(op === '+' ? 'hint.a08.together' : 'hint.a08.apart'), g.hints[0]],
  };
}

/** How many cups fill the jug: sizes in mL that always come out even. */
const CUP_FILLS: [cup: number, jug: number][] = [[100, 1000], [200, 1000], [250, 1000], [500, 1000], [100, 500], [250, 500], [200, 2000], [250, 2000], [500, 2000], [400, 2000], [500, 3000], [300, 1500], [250, 1500], [500, 1500], [300, 3000], [200, 800], [150, 600], [100, 700]];

export const A08: TemplateDef[] = [
  // ---- Explore ----
  {
    id: 'a08-e-unit', category: 'A08', stage: 'explore', subskill: 'A08.units', source: 'observed',
    title: 'Which measure is right: 15 cm, 15 m or 15 km?',
    generate: (rng) => {
      const id = rng.pick(WITH_UNIT);
      const x = THINGS[id];
      const n = x.n!;
      return {
        prompt: msg(`a08.about.${x.ask ?? (x.kind === 'length' ? 'long' : x.kind)}`, { thing: msg(`thing.${id}`) }),
        scene: { type: 'things', ask: x.kind, items: [id] },
        answer: choice(UNIT_CHOICES[x.kind].map((u) => opt(`u-${u}`, amount(u as BigUnit, n))), `u-${x.unit}`, rng),
        hints: [msg(`hint.a08.know.${x.kind}`), msg(`hint.a08.use.${x.kind}`)],
        explain: msg('a08.explainUnit', { thing: msg(`thing.${id}`), m: amount(x.unit!, n) }),
      };
    },
    diagnose: () => 'unit-size',
  },
  {
    id: 'a08-e-sizes', category: 'A08', stage: 'explore', subskill: 'A08.units', source: 'observed',
    title: 'Put four things in order: lightest to heaviest, shortest to longest',
    generate: (rng) => {
      const ask = rng.pick(['length', 'weight', 'capacity'] as Quantity[]);
      const items = rng.shuffle(SETS[ask]).slice(0, 4);
      if (!farApart(items)) throw new Error('two of them are too close'); // the registry re-rolls
      const up = rng.bool(0.6);
      const order = [...items].sort((a, b) => (THINGS[a].size - THINGS[b].size) * (up ? 1 : -1));
      return {
        prompt: msg(`a08.order.${ask}${up ? 'Up' : 'Down'}`),
        scene: { type: 'things', ask, items },
        answer: { kind: 'order', items: items.map((i) => opt(i, msg(`thing.${i}`))), value: order },
        hints: [msg(`hint.a08.first.${ask}${up ? 'Up' : 'Down'}`), msg('hint.a08.startWith', { thing: msg(`thing.${order[0]}`) })],
        explain: msg('a08.explainOrder', { list: joinMsgs(order.map((i) => msg(`thing.${i}`))) }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'order' && r.kind === 'order' && r.value.join() === [...q.answer.value].reverse().join() ? 'reversed-order' : 'other'),
  },
  {
    id: 'a08-e-ruler', category: 'A08', stage: 'explore', subskill: 'A08.tools', source: 'extension',
    title: 'Measure with a ruler: slide the end to 0',
    generate: (rng) => {
      const item = rng.pick(RULER_ITEMS);
      const length = rng.int(3, 10);
      return {
        prompt: msg('a08.ruler', { item: msg(`ruled.${item}`) }), plain: msg('a08.rulerPlain', { item: msg(`ruled.${item}`) }),
        scene: { type: 'ruler', item, length, start: rng.int(1, Math.min(4, 12 - length)), max: 12, slide: true },
        answer: { kind: 'number', value: length, min: 0, max: 20 },
        hints: [msg('hint.a08.toZero', { item: msg(`ruled.${item}`) }), msg('hint.a08.otherEnd')],
        explain: msg('a08.explainRuler', { item: msg(`ruled.${item}`), n: length }),
        plainPicture: true,
      };
    },
    diagnose: rulerDiag,
  },
  {
    id: 'a08-e-weigh', category: 'A08', stage: 'explore', subskill: 'A08.tools', source: 'extension',
    title: 'Weigh a bag: put weights on until the balance is level',
    generate: (rng) => weigh(rng, rng.int(3, 19) * 50, [500, 200, 100, 50], false),
    diagnose: markDiag,
  },
  {
    id: 'a08-e-dial', category: 'A08', stage: 'explore', subskill: 'A08.tools', source: 'extension',
    title: 'Read the kitchen scale between two numbers',
    generate: (rng) => {
      const item = rng.pick(BAG_IDS);
      const named = rng.pick([100, 200] as const);
      const grams = rng.int(1, 19) * 50;
      if (grams % named === 0) throw new Error('on a number'); // the registry re-rolls
      const lo = Math.floor(grams / named) * named;
      return {
        prompt: msg('a08.dial', { bag: bag(item) }),
        scene: { type: 'dial', item, grams, named },
        answer: { kind: 'number', value: grams, min: 0, max: 1000 },
        hints: [msg('hint.a08.between', { lo, hi: lo + named }), msg('hint.a08.smallStep')],
        explain: msg('a08.explainWeigh', { m: amount('g', grams) }),
        plainPicture: true,
      };
    },
    diagnose: markDiag,
  },
  {
    id: 'a08-e-pour', category: 'A08', stage: 'explore', subskill: 'A08.tools', source: 'extension',
    title: 'Pour cups until the water reaches the mark',
    generate: (rng) => {
      const level = rng.pick([100, 150, 200, 250, 300, 400]);
      const goal = level + rng.int(3, (950 - level) / 50) * 50;
      return {
        prompt: msg('a08.pour', { goal: amount('mL', goal) }), plain: msg('a08.pourPlain', { level: amount('mL', level), goal: amount('mL', goal) }),
        scene: { type: 'jug', mode: 'pour', size: 1000, level, goal, cups: [500, 200, 100, 50].filter((c) => c <= goal - level) },
        answer: { kind: 'number', byScene: true, value: goal - level, min: 0, max: 1000 },
        hints: [msg('hint.a08.biggestCup'), msg('hint.a08.stillNeeded', { from: level, to: goal })],
        explain: msg('a08.explainPour', { level, more: goal - level, goal }),
        plainPicture: true,
      };
    },
    diagnose: () => 'misread-mark',
  },
  {
    id: 'a08-e-story', category: 'A08', stage: 'explore', subskill: 'A08.small', source: 'observed',
    title: 'Stories in one unit: metres, kilograms, litres',
    generate: (rng) => {
      if (rng.bool()) { const a = rng.int(14, 58); const b = rng.int(8, 38); return story(rng, rng.pick(MORE), a, b, 'whole', a + b, 'a02.explainStory', 'eq.add'); }
      const a = rng.int(13, 60);
      const b = rng.int(4, a - 5);
      if (a === 2 * b) throw new Error('the answer would be in the story'); // the registry re-rolls
      return story(rng, rng.pick(LESS), a, b, 'part', a - b, 'a03.explainStory', 'eq.sub');
    },
    diagnose: storyDiag,
  },
  {
    id: 'a08-e-longer', category: 'A08', stage: 'explore', subskill: 'A08.small', source: 'observed',
    title: 'Longer than, heavier than ("longer" does not always mean add)',
    generate: (rng) => {
      const b = rng.int(4, 28);
      const a = b + rng.int(5, 40);
      if (a === 2 * b) throw new Error('re-roll');
      if (rng.bool()) return story(rng, rng.pick(LONGER), a, b, 'whole', a + b, 'a02.explainStory', 'eq.add');
      const def = rng.pick([...SHORTER, GAP]);
      return story(rng, def, a, b, def === GAP ? 'difference' : 'smaller', a - b, 'a03.explainStory', 'eq.sub');
    },
    diagnose: storyDiag,
  },
  // ---- Practise ----
  {
    id: 'a08-p-ruler', category: 'A08', stage: 'practise', subskill: 'A08.finer', source: 'extension',
    title: 'A ruler that has lost its beginning',
    generate: (rng) => {
      const item = rng.pick(RULER_ITEMS);
      const length = rng.int(3, 9);
      const start = rng.int(2, 13 - length);
      return {
        prompt: msg('a08.broken', { item: msg(`ruled.${item}`) }),
        scene: { type: 'ruler', item, length, start, max: 13 },
        answer: { kind: 'number', value: length, min: 0, max: 20 },
        hints: [msg('hint.a08.startsAt', { item: msg(`ruled.${item}`), a: start }), msg('hint.a08.countSteps', { a: start, b: start + length })],
        explain: msg('a08.explainBroken', { item: msg(`ruled.${item}`), a: start, b: start + length, n: length }),
        plainPicture: true,
      };
    },
    diagnose: rulerDiag,
  },
  {
    id: 'a08-p-weigh', category: 'A08', stage: 'practise', subskill: 'A08.finer', source: 'extension',
    title: 'Weigh a heavy bag in kg and g',
    generate: (rng) => weigh(rng, rng.int(1, 4) * 1000 + rng.int(1, 19) * 50, [1000, 500, 200, 100, 50], true),
    diagnose: () => 'other',
  },
  {
    id: 'a08-p-space', category: 'A08', stage: 'practise', subskill: 'A08.room', source: 'observed',
    title: 'How much more water fits into the jug?',
    generate: (rng) => {
      const size = rng.pick([1000, 1000, 500]);
      const level = rng.int(1, size / 50 - 1) * 50;
      if (level * 2 === size) throw new Error('re-roll');
      return {
        prompt: msg('a08.space', { size: measureOf('L', size) }),
        scene: { type: 'jug', mode: 'space', size, level, goal: size, cups: [] },
        answer: { kind: 'number', value: size - level, min: 0, max: 1000 },
        hints: [msg(size === 1000 ? 'hint.a08.readJugLitre' : 'hint.a08.readJug', { level }), upHint(level, size)],
        explain: msg('a08.explainSpace', { a: size, b: level, n: size - level }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => (q.scene.type === 'jug' && responseNumber(r) === q.scene.level ? 'other' : markDiag!(q, r)),
  },
  {
    id: 'a08-p-rest', category: 'A08', stage: 'practise', subskill: 'A08.room', source: 'observed',
    title: 'How many more grams make 1 kg?',
    generate: (rng) => {
      const item = rng.pick(BAG_IDS);
      const goal = rng.pick([1000, 1000, 500]);
      const grams = rng.int(1, goal / 50 - 1) * 50;
      if (grams * 2 === goal) throw new Error('re-roll');
      return {
        prompt: msg('a08.rest', { goal: measureOf('kg', goal), grams: amount('g', grams) }),
        scene: { type: 'dial', item, grams, named: 100, goal },
        answer: { kind: 'number', value: goal - grams, min: 0, max: 1000 },
        hints: [goal === 1000 ? msg('hint.a08.oneKilo') : msg('hint.a08.upTo', { from: grams, to: goal }), upHint(grams, goal)],
        explain: msg('a08.explainRest', { a: goal, b: grams, n: goal - grams }),
      };
    },
    diagnose: markDiag,
  },
  {
    id: 'a08-p-open', category: 'A08', stage: 'practise', subskill: 'A08.change', source: 'observed',
    title: 'Open the big units: 3 m 45 cm = ? cm',
    generate: (rng) => {
      const unit = rng.pick(UNITS);
      const m: Measure = [bigFor(rng, unit), rng.bool(0.25) ? 0 : smallFor(rng, unit)];
      const s = SMALL_OF[unit];
      const n = inSmall(unit, m);
      return {
        prompt: msg('a08.open', { m: measure(unit, m), small: msg(`unitName.${s}`) }), plain: msg('a08.openPlain', { m: measure(unit, m), small: msg(`unit.${s}`) }),
        scene: { type: 'units', mode: 'open', unit, big: m[0], small: m[1] },
        answer: { kind: 'number', value: n, min: 0, max: 9999 },
        hints: [msg('hint.a08.oneIs', { one: amount(unit, 1), many: amount(s, PER[unit]) }), m[1] ? msg('hint.a08.openedAll', { a: amount(unit, m[0]), b: amount(s, m[0] * PER[unit]), c: amount(s, m[1]) }) : msg('hint.a08.eachOne', { n: m[0], many: amount(s, PER[unit]) })],
        explain: msg('a08.explainSame', { a: measure(unit, m), b: amount(s, n) }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'units') return null;
      const { unit, big, small } = q.scene;
      const v = responseNumber(r);
      return [10, 100, 1000].some((k) => k !== PER[unit] && v === big * k + small) || v === big + small ? 'unit-size' : 'other';
    },
  },
  {
    id: 'a08-p-tie', category: 'A08', stage: 'practise', subskill: 'A08.change', source: 'observed',
    title: 'Tie the small units together: 2350 g = ? kg ? g',
    generate: (rng) => {
      const unit = rng.pick(UNITS);
      const m: Measure = [bigFor(rng, unit), smallFor(rng, unit)];
      const s = SMALL_OF[unit];
      return {
        prompt: msg('a08.tie', { m: amount(s, inSmall(unit, m)), big: msg(`unitName.${unit}`), small: msg(`unitName.${s}`) }), plain: msg('a08.tiePlain', { m: amount(s, inSmall(unit, m)), big: msg(`unit.${unit}`), small: msg(`unit.${s}`) }),
        scene: { type: 'units', mode: 'tie', unit, big: m[0], small: m[1] },
        answer: twoFields(unit, m),
        hints: [msg('hint.a08.oneIs', { one: amount(unit, 1), many: amount(s, PER[unit]) }), msg('hint.a08.tied', { a: amount(s, m[0] * PER[unit]), b: amount(unit, m[0]) })],
        explain: msg('a08.explainSame', { a: amount(s, inSmall(unit, m)), b: measure(unit, m) }),
      };
    },
    diagnose: (q, r) => { const { big, small } = got(r); return q.scene.type !== 'units' || big == null || small == null ? 'no-answer' : big !== q.scene.big ? 'unit-size' : 'other'; },
  },
  {
    id: 'a08-p-add', category: 'A08', stage: 'practise', subskill: 'A08.columns', source: 'observed',
    title: 'Add in two units: 46 kg 275 g + 23 kg 417 g',
    generate: (rng) => {
      const u = rng.pick(['kg', 'L', 'kg', 'L', 'm'] as BigUnit[]);
      const [a, b] = smallPair(rng, u, '+', rng.int(0, u === 'm' ? 1 : 2));
      return twoUnits(u, '+', [rng.int(...MANY_BIG), a], [rng.int(11, 49), b]);
    },
    diagnose: twoDiag,
  },
  {
    id: 'a08-p-take', category: 'A08', stage: 'practise', subskill: 'A08.columns', source: 'observed',
    title: 'Take away in two units: 58 L 640 mL − 25 L 270 mL',
    generate: (rng) => {
      const u = rng.pick(['kg', 'L', 'kg', 'L', 'm'] as BigUnit[]);
      const [a, b] = smallPair(rng, u, '−', rng.int(0, u === 'm' ? 1 : 2));
      const big = rng.int(24, 89);
      return twoUnits(u, '−', [big, a], [rng.int(11, big - 5), b]);
    },
    diagnose: twoDiag,
  },
  {
    id: 'a08-p-which', category: 'A08', stage: 'practise', subskill: 'A08.compare', source: 'extension',
    title: 'Which is longer: 1 m 5 cm or 95 cm?',
    generate: (rng) => {
      const { unit, items } = cards(rng, 2);
      // now and then the two are the same
      if (rng.bool(0.15)) { items[1] = { ...items[0], id: 'b', as: items[0].as === 'small' ? 'split' : 'small' }; if (items[0].m[0] === 0) throw new Error('re-roll'); }
      const [x, y] = items.map((i) => inSmall(unit, i.m));
      const kind = KIND_OF[unit];
      return {
        prompt: msg(`a08.which.${kind}`), plain: msg(`a08.whichPlain.${kind}`, { a: written(unit, items[0]), b: written(unit, items[1]) }),
        scene: { type: 'measures', unit, items },
        answer: { kind: 'choice', byScene: true, options: [opt('a', written(unit, items[0])), opt('b', written(unit, items[1])), opt('same', msg('a08.theSame'))], value: x === y ? 'same' : x > y ? 'a' : 'b' },
        hints: [msg('hint.a08.sameUnit', { small: msg(`unitName.${SMALL_OF[unit]}`) }), msg('hint.a08.oneIs', { one: amount(unit, 1), many: amount(SMALL_OF[unit], PER[unit]) })],
        explain: msg(x === y ? 'a08.explainEqual' : 'a08.explainWhich', { a: amount(SMALL_OF[unit], Math.max(x, y)), b: amount(SMALL_OF[unit], Math.min(x, y)) }),
      };
    },
    diagnose: looksBigger,
  },
  {
    id: 'a08-p-order', category: 'A08', stage: 'practise', subskill: 'A08.compare', source: 'extension',
    title: 'Put four measures in order',
    generate: (rng) => {
      const { unit, items } = cards(rng, 4);
      const up = rng.bool(0.6);
      const order = [...items].sort((a, b) => (inSmall(unit, a.m) - inSmall(unit, b.m)) * (up ? 1 : -1));
      return {
        prompt: msg(`a08.orderCards.${KIND_OF[unit]}${up ? 'Up' : 'Down'}`),
        scene: { type: 'measures', unit, items },
        answer: { kind: 'order', items: items.map((i) => opt(i.id, written(unit, i))), value: order.map((i) => i.id) },
        hints: [msg('hint.a08.sameUnit', { small: msg(`unitName.${SMALL_OF[unit]}`) }), msg('hint.a08.oneIs', { one: amount(unit, 1), many: amount(SMALL_OF[unit], PER[unit]) })],
        explain: msg('a08.explainOrder', { list: joinMsgs(order.map((i) => written(unit, i))) }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'order' && r.kind === 'order' && r.value.join() === [...q.answer.value].reverse().join() ? 'reversed-order' : 'number-not-unit'),
  },
  {
    id: 'a08-p-cups', category: 'A08', stage: 'practise', subskill: 'A08.packs', source: 'extension',
    title: 'How many 200 mL cups fill a 1 L jug?',
    generate: (rng) => {
      const [cup, size] = rng.pick(CUP_FILLS);
      const value = size / cup;
      return {
        prompt: msg('a08.cups', { cup: amount('mL', cup), size: measureOf('L', size) }),
        scene: { type: 'jug', mode: 'cups', size, level: 0, goal: size, cups: [cup] },
        answer: { kind: 'number', value, min: 0, max: 100 },
        hints: [msg('hint.a08.jugHolds', { m: amount('mL', size) }), msg('hint.a04.skip', { cells: cup, seq: [1, 2, 3].filter((k) => k * cup <= size).map((k) => k * cup).join(', ') })],
        explain: msg('a08.explainCups', { n: value, cup: amount('mL', cup), size: amount('mL', size) }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' && Math.abs((responseNumber(r) ?? -9) - q.answer.value) === 1 ? 'one-group-off' : 'other'),
  },
  {
    id: 'a08-p-bags', category: 'A08', stage: 'practise', subskill: 'A08.packs', source: 'extension',
    title: 'Equal packs: 5 bags of 250 g',
    generate: (rng) => {
      const unit = rng.pick(['kg', 'kg', 'L', 'm'] as BigUnit[]);
      const each = rng.pick(unit === 'm' ? [20, 25, 50, 30, 40, 60] : [200, 250, 500, 300, 400, 150, 750]);
      const n = rng.int(3, 6);
      const total = each * n;
      if (total < PER[unit] || total > 3 * PER[unit]) throw new Error('re-roll');
      return {
        prompt: msg(`a08.packs.${unit}`, { n, each: amount(SMALL_OF[unit], each) }),
        scene: { type: 'packs', unit, each, n },
        answer: measureChoice(rng, unit, total, rng.shuffle([total - each, total + each, wrongPlace(unit, total), total + PER[unit], total - PER[unit] / 10])),
        hints: [msg('hint.a04.skip', { cells: each, seq: [1, 2, 3].map((k) => k * each).join(', ') }), msg('hint.a08.oneIs', { one: amount(unit, 1), many: amount(SMALL_OF[unit], PER[unit]) })],
        explain: msg('a08.explainPacks', { n, each: amount(SMALL_OF[unit], each), a: amount(SMALL_OF[unit], total), b: measureOf(unit, total) }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'packs') return null;
      const { unit, each, n } = q.scene;
      const v = pickedMeasure(r);
      return v === null ? 'no-answer' : Math.abs(v - each * n) === each ? 'one-group-off' : v === wrongPlace(unit, each * n) ? 'unit-size' : 'other';
    },
  },
  // ---- Apply ----
  {
    id: 'a08-a-join', category: 'A08', stage: 'apply', subskill: 'A08.stories', source: 'observed',
    title: 'Stories in two units: put together',
    generate: (rng) => {
      const [key, u] = rng.pick([['a08.join.sacks', 'kg'], ['a08.join.ropes', 'm'], ['a08.join.juice', 'L']] as [string, BigUnit][]);
      const round = u === 'm' ? 5 : 50;
      const s1 = rng.int(1, PER[u] / round / 2) * round;
      const s2 = rng.bool(0.35) ? 0 : rng.int(1, (PER[u] - s1) / round - 1) * round;
      return twoUnitStory(key, u, '+', [rng.int(3, 28), s1], [rng.int(2, 24), s2]);
    },
    diagnose: twoDiag,
  },
  {
    id: 'a08-a-left', category: 'A08', stage: 'apply', subskill: 'A08.stories', source: 'observed',
    title: 'Stories in two units: what is left, and how much more',
    generate: (rng) => {
      const [key, u] = rng.pick([['a08.left.milk', 'L'], ['a08.left.cloth', 'm'], ['a08.more.goat', 'kg'], ['a08.left.rice', 'kg']] as [string, BigUnit][]);
      const round = u === 'm' ? 5 : 50;
      const s1 = rng.int(3, PER[u] / round - 1) * round;
      const b1 = rng.int(6, 29);
      return twoUnitStory(key, u, '−', [b1, s1], [rng.int(2, b1 - 2), rng.int(1, s1 / round - 1) * round]);
    },
    diagnose: twoDiag,
  },
  {
    id: 'a08-a-three', category: 'A08', stage: 'apply', subskill: 'A08.stories', source: 'observed',
    title: 'Three weights or lengths together',
    generate: (rng) => {
      const values = [rng.int(7, 24), rng.int(6, 19), rng.int(5, 16)];
      const value = sumOf(values);
      if (new Set(values).size < 3) throw new Error('re-roll');
      return {
        prompt: msg(rng.pick(['a08.three.bags', 'a08.three.walk', 'a08.three.cans']), { a: values[0], b: values[1], c: values[2] }),
        scene: { type: 'addends', values },
        answer: numberChoice(rng, value, [value + 1, value - 1, value + 10, value - 10]),
        hints: [msg('hint.a08.anyTwo'), msg('hint.a08.thenThird', { ab: values[0] + values[1], c: values[2] })],
        explain: text(`${values.join(' + ')} = ${value}`),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'choice' ? (Math.abs((responseNumber(r) ?? 0) - Number(q.answer.value.slice(1))) === 10 ? 'regroup-missed' : diagnoseNumber(Number(q.answer.value.slice(1)), r)) : null),
  },
  {
    id: 'a08-a-over', category: 'A08', stage: 'apply', subskill: 'A08.cross', source: 'observed',
    title: 'Grams that pass 1 kg: 650 g + 480 g',
    generate: (rng) => {
      const [key, u] = rng.pick([['a08.over.veg', 'kg'], ['a08.over.parcels', 'kg'], ['a08.over.jugs', 'L'], ['a08.over.planks', 'm']] as [string, BigUnit][]);
      const step = u === 'm' ? 1 : 10;
      const a = rng.int(36, 95) * step;
      const b = rng.int(36, 95) * step;
      const n = a + b;
      if (n <= PER[u] || n >= 1.9 * PER[u] || a === b) throw new Error('re-roll');
      const s = SMALL_OF[u];
      return {
        prompt: msg(key, { a: amount(s, a), b: amount(s, b) }),
        scene: { type: 'twoUnits', unit: u, op: '+', a: [0, a], b: [0, b], story: true, trade: true },
        answer: measureChoice(rng, u, n, [wrongPlace(u, n), n + PER[u], ...rng.shuffle([n - PER[u] / 10, n + PER[u] / 10])]),
        hints: [msg('hint.a08.fills', { many: amount(s, PER[u]), small: msg(`unitName.${s}`), one: amount(u, 1) }), msg('hint.a08.looseAll', { a: amount(s, a), b: amount(s, b), c: amount(s, n), one: amount(u, 1) })],
        explain: msg('a08.explainOver', { a: amount(s, a), b: amount(s, b), c: amount(s, n), m: measureOf(u, n) }),
      };
    },
    diagnose: (q, r) => { if (q.scene.type !== 'twoUnits') return null; const { unit, a, b } = q.scene; const v = pickedMeasure(r); return v === wrongPlace(unit, a[1] + b[1]) ? 'unit-size' : v === a[1] + b[1] + PER[unit] ? 'unit-trade' : 'other'; },
  },
  {
    id: 'a08-a-whole', category: 'A08', stage: 'apply', subskill: 'A08.cross', source: 'observed',
    title: 'From whole kilometres: 3 km − 400 m',
    generate: (rng) => {
      const [key, u] = rng.pick([['a08.whole.road', 'km'], ['a08.whole.road', 'km'], ['a08.whole.can', 'L'], ['a08.whole.flour', 'kg'], ['a08.whole.string', 'm']] as [string, BigUnit][]);
      const big = rng.int(2, 6);
      const away = rng.int(2, 18) * (PER[u] / 20);
      if (away * 2 === PER[u]) throw new Error('re-roll');
      const n = big * PER[u] - away;
      const s = SMALL_OF[u];
      return {
        prompt: msg(key, { a: amount(u, big), b: amount(s, away) }),
        scene: { type: 'twoUnits', unit: u, op: '−', a: [big, 0], b: [0, away], story: true, trade: true },
        answer: measureChoice(rng, u, n, [n + PER[u], (big - 1) * PER[u] + away, big * PER[u] + away]),
        hints: [msg('hint.a08.openOne', { many: amount(s, PER[u]), small: msg(`unitName.${s}`), one: amount(u, 1) }), msg('hint.a08.opened', { a: amount(u, big), b: amount(u, big - 1), c: amount(s, PER[u]) })],
        explain: msg('a08.explainWhole', { a: amount(u, big), b: amount(s, away), m: measureOf(u, n), one: amount(s, PER[u]), rest: amount(s, PER[u] - away) }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'twoUnits') return null;
      const { unit, a, b } = q.scene;
      const v = pickedMeasure(r);
      return v === inSmall(unit, a) + b[1] ? 'wrong-operation' : v === inSmall(unit, a) - b[1] + PER[unit] ? 'unit-trade' : 'other';
    },
  },
  {
    id: 'a08-a-addTrade', category: 'A08', stage: 'apply', subskill: 'A08.trade', source: 'extension',
    title: 'Add when the grams fill a kilogram',
    generate: (rng) => {
      const u = rng.pick(['kg', 'L', 'm'] as BigUnit[]);
      const step = PER[u] / 20;
      const a = rng.int(6, 19) * step;
      const b = rng.int(6, 19) * step;
      if (a + b <= PER[u]) throw new Error('re-roll');
      return twoUnits(u, '+', [rng.int(1, 9), a], [rng.int(1, 9), b], { trade: true });
    },
    diagnose: twoDiag,
  },
  {
    id: 'a08-a-takeTrade', category: 'A08', stage: 'apply', subskill: 'A08.trade', source: 'extension',
    title: 'Take away when a kilogram must be opened',
    generate: (rng) => {
      const u = rng.pick(['kg', 'L', 'm'] as BigUnit[]);
      const step = PER[u] / 20;
      const a = rng.int(1, 14) * step;
      const b = rng.int(a / step + 1, 19) * step;
      const big = rng.int(3, 12);
      return twoUnits(u, '−', [big, a], [rng.int(1, big - 2), b], { trade: true });
    },
    diagnose: twoDiag,
  },
];
