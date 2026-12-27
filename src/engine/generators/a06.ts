import type { TemplateDef, Generated } from '../template';
import { choice, diagnoseNumber, notes, numberChoice, opt, responseNumber } from '../template';
import { sumOf } from '../math';
import { msg, type Msg } from '../types';
import type { Rng } from '../rng';
import { pickAddends, story, storyDiag, type StoryDef } from './a02';
import { twoDiag, twoSteps } from './a03';

/**
 * A06 Money (Advance): Bunny's flower market. Coins and notes are counted by what they are worth, never
 * by how many there are; change is counted up from the price, as a shopkeeper does it. All amounts are
 * whole rupees, apart from the two question types about paise.
 */

const text = (s: string): Msg => msg('num', { n: s });
/** coins ₹1, 2, 5; notes ₹10 and up (drawn from the number, never as pictures of real money) */
export const isNote = (v: number) => v >= 10;

function purse(rng: Rng, kinds: number[], n: number): number[] {
  return Array.from({ length: n }, () => rng.pick(kinds)).sort((x, y) => y - x);
}
const line = (list: number[]) => list.map((v) => `₹${v}`).join(' + ');

/** Put down the rest of a price, or give change, with coins and notes. */
function till(mode: 'pay' | 'change', price: number, paid: number): Generated {
  const value = Math.abs(price - paid);
  const from = Math.min(price, paid);
  const ten = Math.ceil((from + 1) / 10) * 10;
  return {
    prompt: msg(mode === 'pay' ? 'a06.payRest' : 'a06.giveChange', { price, paid }),
    plain: msg(mode === 'pay' ? 'a06.payRestPlain' : 'a06.givePlain', { price, paid }),
    scene: { type: 'till', mode, price, paid, tray: [1, 2, 5, 10, 20].filter((v) => v <= Math.max(value, 5)) },
    answer: { kind: 'number', byScene: true, value, min: 0, max: 200 },
    hints: [msg('hint.a06.countUp', { from }), from % 10 && ten < Math.max(price, paid) ? msg('hint.a02.nextTen', { a: from, ten }) : msg('hint.a06.bigFirst')],
    explain: msg('a06.explainUp', { from, value, to: Math.max(price, paid) }),
  };
}
const tillDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'till' || q.answer.kind !== 'number') return null;
  const got = responseNumber(r);
  return got === q.answer.value + 10 ? 'regroup-missed' : got === q.scene.price || got === q.scene.paid ? 'intermediate-step' : diagnoseNumber(q.answer.value, r);
};

function stack(unit: number, goal: number, paise = false): Generated {
  return {
    prompt: msg(paise ? 'a06.paiseCoins' : isNote(unit) ? 'a06.howManyNotes' : 'a06.howManyCoins', { unit, goal: paise ? paiseName(goal) : goal }),
    scene: { type: 'stack', unit, goal, ...(paise ? { paise } : {}) },
    answer: { kind: 'number', value: goal / unit, min: 0, max: 100 },
    hints: [msg(paise ? 'hint.a06.hundredPaise' : 'hint.a06.putDown', { unit }), msg('hint.a04.skip', { cells: unit, seq: [1, 2, 3].filter((k) => k * unit <= goal).map((k) => k * unit).join(', ') })],
    explain: msg('a06.explainStack', { n: goal / unit, unit: paise ? `${unit}p` : `₹${unit}`, goal: paise ? `${goal}p` : `₹${goal}` }),
  };
}
const paiseName = (p: number): Msg => (p % 100 === 0 ? text(`₹${p / 100}`) : msg('a06.paise', { n: p }));
const stackDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'stack' || q.answer.kind !== 'number') return null;
  const got = responseNumber(r);
  return got === q.scene.goal || got === q.scene.unit ? 'count-not-value' : got === q.answer.value + 1 || got === q.answer.value - 1 ? 'one-group-off' : 'other';
};

/** What the stall sells (names: ware.*, shop1.* and shop.* in the text pack). */
export const GOODS = ['kite', 'ball', 'rose', 'pencil', 'balloon', 'banana', 'book', 'top', 'sweet', 'garland'] as const;
function stall(rng: Rng, hi: number) {
  const prices = rng.shuffle(Array.from({ length: hi - 2 }, (_, i) => i + 3)).slice(0, 6);
  return rng.shuffle([...GOODS]).slice(0, 6).map((id, i) => ({ id: id as string, price: prices[i] }));
}
const wares = (id: string, n: number) => (n === 1 ? msg(`shop1.${id}`) : msg(`shop.${id}`, { n }));

const LESS: StoryDef[] = [{ key: 'a06.less.kite', fit: 'take' }, { key: 'a06.less.bag', fit: 'take' }, { key: 'a06.less.shoes', fit: 'take' }];
const SHORT: StoryDef[] = [{ key: 'a06.short.ball', fit: 'join' }, { key: 'a06.short.book', fit: 'join' }, { key: 'a06.short.gift', fit: 'join' }];
const EACH: StoryDef[] = [{ key: 'a06.each.garland', fit: 'groups' }, { key: 'a06.each.bus', fit: 'groups' }];
const HAD: StoryDef[] = [{ key: 'a06.had.meena', fit: 'take' }, { key: 'a06.had.arun', fit: 'take' }];
const CHEAPER: StoryDef[] = [{ key: 'a06.cheaper.pen', fit: 'compare' }, { key: 'a06.cheaper.lamp', fit: 'compare' }];
const DEARER: StoryDef[] = [{ key: 'a06.dearer.pot', fit: 'compare' }, { key: 'a06.dearer.cap', fit: 'compare' }];

/** Two-step stories about one purse: the hint speaks of rupees, not of "changes". */
const inTurn = (g: Generated, mid: number): Generated => ({ ...g, hints: [msg('hint.a06.oneByOne'), msg('hint.a06.afterFirst', { mid })] });

export const A06: TemplateDef[] = [
  // ---- Explore ----
  {
    id: 'a06-e-count', category: 'A06', stage: 'explore', subskill: 'A06.coins', source: 'observed',
    title: 'Count the money: coins and notes',
    generate: (rng) => {
      const pieces = purse(rng, [1, 2, 5, 10, 10, 20], rng.int(3, 6));
      const value = sumOf(pieces);
      if (new Set(pieces).size < 2) throw new Error('all the same'); // the registry re-rolls
      return {
        prompt: msg('a06.count'), plain: msg('a06.countPlain', { list: line(pieces) }),
        scene: { type: 'purse', pieces },
        answer: { kind: 'number', value, min: 0, max: 200 },
        hints: [msg('hint.a06.bigFirst'), msg('hint.a06.countOn', { seq: pieces.reduce<number[]>((l, v) => [...l, (l.at(-1) ?? 0) + v], []).slice(0, -1).join(', ') })],
        explain: text(`${line(pieces)} = ₹${value}`),
      };
    },
    diagnose: (q, r) => (q.scene.type === 'purse' && responseNumber(r) === q.scene.pieces.length ? 'count-not-value' : q.answer.kind === 'number' ? diagnoseNumber(q.answer.value, r) : null),
  },
  {
    id: 'a06-e-more', category: 'A06', stage: 'explore', subskill: 'A06.coins', source: 'observed',
    title: 'Which purse has more money? (more coins is not always more money)',
    generate: (rng) => {
      const few = purse(rng, [5, 10, 20], rng.int(1, 3));
      const lots = purse(rng, [1, 2, 5], rng.int(4, 6));
      const [x, y] = [sumOf(few), sumOf(lots)];
      // most of the time the purse with fewer pieces holds more
      if (x < y && rng.bool(0.6)) throw new Error('re-roll');
      const swap = rng.bool();
      const [a, b] = swap ? [lots, few] : [few, lots];
      const [m, n] = [sumOf(a), sumOf(b)];
      return {
        prompt: msg('a06.more'), plain: msg('a06.morePlain', { a: line(a), b: line(b) }),
        scene: { type: 'purse', pieces: a, other: b },
        answer: choice([opt('a', msg('a06.purseA')), opt('b', msg('a06.purseB')), opt('same', msg('a06.purseSame'))], m === n ? 'same' : m > n ? 'a' : 'b'),
        hints: [msg('hint.a06.worthNotMany'), msg('hint.a06.countBoth')],
        explain: msg(m === n ? 'a06.explainSame' : 'a06.explainMore', { a: Math.max(m, n), b: Math.min(m, n) }),
        plainPicture: true,
      };
    },
    diagnose: () => 'count-not-value',
  },
  {
    id: 'a06-e-pay', category: 'A06', stage: 'explore', subskill: 'A06.make', source: 'observed',
    title: 'Pay at the stall: put down the rest of the price',
    generate: (rng) => {
      const paid = rng.pick([5, 10, 10, 20, 20, 50]);
      return till('pay', paid + rng.int(4, 28), paid);
    },
    diagnose: tillDiag,
  },
  {
    id: 'a06-e-stack', category: 'A06', stage: 'explore', subskill: 'A06.make', source: 'observed',
    title: 'How many ₹10 notes make ₹70?',
    generate: (rng) => { const unit = rng.pick([10, 10, 10, 20, 5, 2]); return stack(unit, unit * rng.int(2, unit === 10 ? 10 : unit === 20 ? 5 : 8)); },
    diagnose: stackDiag,
  },
  {
    id: 'a06-e-sets', category: 'A06', stage: 'explore', subskill: 'A06.make', source: 'observed',
    title: 'Which set of coins makes ₹20?',
    generate: (rng) => {
      const goal = rng.pick([10, 20, 20, 30, 40]);
      const sets = [1, 2, 5, 10].filter((u) => goal / u >= 2 && goal / u <= 20).map((u) => [goal / u, u]);
      const right = rng.pick(sets);
      // the usual slips: as many coins as rupees, half the amount, one coin too many
      const wrong = [[goal, 2], [goal, 5], [goal / 2, 5], [right[0] + 1, right[1]], [goal / 10 + 1, 5], [goal / 10, 5]].filter(([k, u]) => Number.isInteger(k) && k > 1 && k * u !== goal);
      const list = [right];
      for (const w of rng.shuffle(wrong)) if (list.length < 4 && !list.some(([k, u]) => k === w[0] && u === w[1])) list.push(w);
      if (list.length < 4) throw new Error('too few sets');
      return {
        prompt: msg('a06.sets', { goal }),
        ...notes(rng, list.map(([k, u]) => ({ id: `s${k}x${u}`, label: msg(isNote(u) ? 'a06.notesOf' : 'a06.coinsOf', { k, u }), work: text(`= ₹${k * u}`) })), `s${right[0]}x${right[1]}`),
        hints: [msg('hint.a06.setWorth'), msg('hint.a06.lookWorth', { goal })],
        explain: text(`${right[0]} × ₹${right[1]} = ₹${goal}`),
      };
    },
    diagnose: (q, r) => (r.kind === 'choice' && r.value?.startsWith(`s${Number(q.prompt.p?.goal)}x`) ? 'count-not-value' : 'other'),
  },
  // ---- Practise ----
  {
    id: 'a06-p-paiseSum', category: 'A06', stage: 'practise', subskill: 'A06.paise', source: 'observed',
    title: 'Which three paise amounts make one rupee?',
    generate: (rng) => {
      const right = rng.pick([[50, 25, 25], [50, 30, 20], [40, 40, 20], [50, 40, 10], [30, 30, 40], [60, 20, 20], [70, 20, 10], [75, 15, 10], [80, 10, 10], [60, 30, 10], [45, 45, 10]]);
      const wrongs = rng.shuffle([[50, 20, 20], [40, 30, 20], [50, 25, 15], [50, 40, 5], [40, 40, 10], [50, 30, 30], [25, 25, 25], [60, 25, 25], [70, 10, 10], [50, 50, 10]]).slice(0, 3);
      const list = [right, ...wrongs].map((p) => rng.shuffle(p));
      return {
        prompt: msg('a06.paiseSum'),
        ...notes(rng, list.map((p, i) => ({ id: `p${i}`, label: text(p.map((v) => `${v}p`).join(' + ')), work: text(`= ${sumOf(p)}p`) })), 'p0'),
        hints: [msg('hint.a06.hundredPaise'), msg('hint.a06.pairFirst')],
        explain: text(`${list[0].map((v) => `${v}p`).join(' + ')} = 100p = ₹1`),
      };
    },
    diagnose: () => 'other',
  },
  {
    id: 'a06-p-paiseCoins', category: 'A06', stage: 'practise', subskill: 'A06.paise', source: 'observed',
    title: 'How many 25-paise coins make ₹1?',
    generate: (rng) => { const [u, g] = rng.pick([[10, 100], [20, 100], [25, 100], [50, 100], [50, 200], [50, 150], [25, 50], [25, 75], [10, 50], [10, 30], [10, 80], [20, 60], [20, 80], [5, 50], [25, 200], [50, 300]]); return stack(u, g, true); },
    diagnose: stackDiag,
  },
  {
    id: 'a06-p-three', category: 'A06', stage: 'practise', subskill: 'A06.list', source: 'observed',
    title: 'Price list: one each of three things',
    generate: (rng) => {
      const items = stall(rng, 20);
      const pick = rng.shuffle(items).slice(0, rng.int(2, 3));
      const value = sumOf(pick.map((i) => i.price));
      const [a, b, c] = pick;
      return {
        prompt: c ? msg('a06.buyThree', { a: wares(a.id, 1), b: wares(b.id, 1), c: wares(c.id, 1) }) : msg('a06.buyTwo', { a: wares(a.id, 1), b: wares(b.id, 1) }),
        scene: { type: 'shop', items, basket: pick.map((i) => ({ id: i.id, n: 1 })) },
        answer: { kind: 'number', value, min: 0, max: 100 },
        hints: [msg('hint.a06.findPrices'), text(`${line(pick.map((i) => i.price))} = ?`)],
        explain: text(`${line(pick.map((i) => i.price))} = ₹${value}`),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' ? diagnoseNumber(q.answer.value, r) : null),
  },
  {
    id: 'a06-p-several', category: 'A06', stage: 'practise', subskill: 'A06.list', source: 'observed',
    title: 'Price list: two or three of one thing and one of another',
    generate: (rng) => {
      const items = stall(rng, 12);
      const [a, b, other] = rng.shuffle(items);
      const n = rng.int(2, 3);
      const value = a.price * n + b.price;
      return {
        prompt: msg('a06.buyTwo', { a: wares(a.id, n), b: wares(b.id, 1) }),
        scene: { type: 'shop', items, basket: [{ id: a.id, n }, { id: b.id, n: 1 }] },
        answer: numberChoice(rng, value, [a.price + b.price, a.price * n + other.price, a.price * n, value + a.price, a.price + b.price + n]),
        hints: [msg('hint.a06.everyOne', { a: wares(a.id, n) }), text(`${line([...Array.from({ length: n }, () => a.price), b.price])} = ?`)],
        explain: text(`${line([...Array.from({ length: n }, () => a.price), b.price])} = ₹${value}`),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'shop') return null;
      const { items, basket } = q.scene;
      // the thing that is bought twice was counted once
      return responseNumber(r) === sumOf(basket.map((b) => items.find((i) => i.id === b.id)!.price)) ? 'one-group-off' : 'other';
    },
  },
  {
    id: 'a06-p-change', category: 'A06', stage: 'practise', subskill: 'A06.change', source: 'observed',
    title: 'Change from ₹50, ₹100, ₹200 or ₹500: count up from the price',
    generate: (rng) => {
      const note = rng.pick([50, 100, 100, 200, 500]);
      const price = note <= 100 ? rng.int(11, note - 6) : note - rng.int(12, 95);
      const value = note - price;
      const ten = Math.ceil(price / 10) * 10;
      return {
        prompt: msg('a06.change', { note, price }), plain: msg('eq.sub', { a: note, b: price }),
        scene: { type: 'line', min: note <= 100 ? 0 : note - 100, max: note, values: [price, note] },
        answer: { kind: 'number', value, min: 0, max: 500 },
        hints: [msg('hint.a06.countUp', { from: price }), ten === note && price % 10 ? msg('hint.a06.onlyOnes', { from: price, note }) : price % 10 ? msg('hint.a06.thenNote', { a: price, ten, note }) : msg('hint.a06.tensUp', { from: price, note })],
        explain: msg('a06.explainUp', { from: price, value, to: note }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' ? (responseNumber(r) === q.answer.value + 10 ? 'regroup-missed' : diagnoseNumber(q.answer.value, r)) : null),
  },
  {
    id: 'a06-p-shopkeeper', category: 'A06', stage: 'practise', subskill: 'A06.change', source: 'observed',
    title: 'Be the shopkeeper: give the change in coins and notes',
    generate: (rng) => { const note = rng.pick([20, 50, 50, 100]); return till('change', note - rng.int(3, note === 20 ? 15 : 38), note); },
    diagnose: tillDiag,
  },
  {
    id: 'a06-p-less', category: 'A06', stage: 'practise', subskill: 'A06.change', source: 'observed',
    title: 'Story: something costs a little less today',
    generate: (rng) => { const a = rng.int(12, 48) * 10; const b = rng.pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]); return story(rng, rng.pick(LESS), a, b, 'part', a - b, 'a06.explainLess', 'eq.sub'); },
    diagnose: storyDiag,
  },
  {
    id: 'a06-p-short', category: 'A06', stage: 'practise', subskill: 'A06.change', source: 'observed',
    title: 'Story: how much more money is needed',
    generate: (rng) => {
      const b = rng.int(8, 60);
      const more = rng.int(6, 39);
      if (more === b) throw new Error('the answer would be in the story'); // the registry re-rolls
      return story(rng, rng.pick(SHORT), b + more, b, 'part', more, 'a03.explainStory', 'eq.sub');
    },
    diagnose: storyDiag,
  },
  // ---- Apply ----
  {
    id: 'a06-a-one', category: 'A06', stage: 'apply', subskill: 'A06.stories', source: 'observed',
    title: 'Money stories: several at one price, or the money at the start',
    generate: (rng) => {
      if (rng.bool()) { const a = rng.int(6, 25); const b = rng.int(2, 6); return story(rng, rng.pick(EACH), a, b, 'whole', a * b, 'a04.explainStory', 'a04.storySum'); }
      const [a, b] = pickAddends(rng, 14, 160, 400, rng.int(0, 1), [65, 48]);
      return story(rng, rng.pick(HAD), a, b, 'whole', a + b, 'a02.explainStory', 'eq.add');
    },
    diagnose: storyDiag,
  },
  {
    id: 'a06-a-price', category: 'A06', stage: 'apply', subskill: 'A06.stories', source: 'observed',
    title: 'Money stories: the cheaper or the dearer price ("more" does not always mean add)',
    generate: (rng) => {
      const b = rng.int(6, 45);
      const a = b + rng.int(12, 90);
      return rng.bool(0.6)
        ? story(rng, rng.pick(CHEAPER), a, b, 'difference', a - b, 'a03.explainStory', 'eq.sub')
        : story(rng, rng.pick(DEARER), a, b, 'whole', a + b, 'a02.explainStory', 'eq.add');
    },
    diagnose: storyDiag,
  },
  {
    id: 'a06-a-spend', category: 'A06', stage: 'apply', subskill: 'A06.twoStep', source: 'observed',
    title: 'Two steps: two things bought from one purse',
    generate: (rng) => {
      const a = rng.pick([50, 100, 100, 200, rng.int(40, 95)]);
      const b = rng.int(9, Math.floor(a / 2));
      return inTurn(twoSteps(rng.pick(['a06.spend.book', 'a06.spend.fruit']), a, [{ op: '−', n: b }, { op: '−', n: rng.int(5, Math.min(60, a - b - 3)) }]), a - b);
    },
    diagnose: twoDiag,
  },
  {
    id: 'a06-a-notes', category: 'A06', stage: 'apply', subskill: 'A06.twoStep', source: 'observed',
    title: 'Two steps: several notes, then something is bought',
    generate: (rng) => {
      const unit = rng.pick([10, 20, 50]);
      const n = rng.int(2, 5);
      return inTurn(twoSteps(rng.pick(['a06.notes.toy', 'a06.notes.fair']), unit, [{ op: '×', n }, { op: '−', n: rng.int(7, unit * n - 4) }], 300), unit * n);
    },
    diagnose: twoDiag,
  },
  {
    id: 'a06-a-both', category: 'A06', stage: 'apply', subskill: 'A06.twoStep', source: 'observed',
    title: 'Two steps: find the second price, then the price of both',
    generate: (rng) => {
      const a = rng.int(8, 45);
      const b = rng.int(4, 30);
      if (a === b) throw new Error('re-roll');
      return { ...twoSteps(rng.pick(['a06.both.pen', 'a06.both.juice']), a, [{ op: '+', n: b }, { op: '+', n: a }]), hints: [msg('hint.a06.dearerFirst'), msg('hint.a06.thenBoth', { mid: a + b })] };
    },
    diagnose: twoDiag,
  },
];
