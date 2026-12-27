import type { TemplateDef, Generated } from '../template';
import { choice, diagnoseNumber, num, numName, numberChoice, opt, responseNumber } from '../template';
import { PLACES, PLACE_VALUE, digitsOf, fromDigits, placesFor, sequence, type Place } from '../math';
import { msg, type ErrorTag, type QuestionInstance, type Response } from '../types';
import type { Rng } from '../rng';

/**
 * A01 Numbers (Advance): the honey store. Drops, strips of 10, frames of 100 and boxes of 1,000
 * sit on four shelves, so a number is what the child has built and a zero is an empty shelf.
 */

type Digits = 2 | 3 | 4;

/** "300 + 40 + 2" (empty shelves are left out) */
export const expanded = (n: number): string => {
  const d = digitsOf(n);
  return PLACES.filter((p) => d[p]).map((p) => d[p] * PLACE_VALUE[p]).join(' + ') || '0';
};

/** A number with this many digits; sometimes with an empty shelf in the middle. */
function pickNumber(rng: Rng, digits: Digits, zero = false): number {
  const n = rng.int(10 ** (digits - 1) + 1, 10 ** digits - 1);
  if (!zero || digits === 2) return n;
  const d = digitsOf(n);
  d[rng.pick(placesFor(digits).slice(1, -1))] = 0;
  return fromDigits(d) % 10 === 0 ? fromDigits(d) + rng.int(1, 9) : fromDigits(d);
}

const shelfHints = (digits: Digits) => [msg('hint.a01.biggestFirst'), msg(digits === 2 ? 'hint.a01.shelves2' : digits === 3 ? 'hint.a01.shelves3' : 'hint.a01.shelves4')];

function build(n: number, digits: Digits): Generated {
  const d = digitsOf(n);
  return {
    prompt: msg('a01.build', { name: numName(n) }),
    plain: msg('a01.buildPlain', { name: numName(n) }),
    scene: { type: 'honey', mode: 'build', n, digits },
    answer: { kind: 'fields', byScene: true, fields: placesFor(digits).map((p) => ({ id: p, label: msg(`placeWord.${p}`), value: d[p] })) },
    hints: shelfHints(digits),
    explain: msg('a01.explainStore', { n, sum: expanded(n) }),
  };
}

function read(n: number, digits: Digits): Generated {
  return {
    prompt: msg('a01.read'),
    plain: msg('a01.readPlain', { sum: expanded(n) }),
    scene: { type: 'honey', mode: 'read', n, digits },
    answer: { kind: 'number', value: n, min: 0, max: 10 ** digits - 1 },
    hints: [...shelfHints(digits), ...(String(n).includes('0') ? [msg('hint.a01.emptyShelf')] : [])],
    explain: msg('a01.explainStore', { n, sum: expanded(n) }),
  };
}

/** Which place-value slip explains a wrong number? */
function placeTag(n: number, got: number | null): ErrorTag | null {
  if (got === null) return 'no-answer';
  if (got === n) return null;
  if (String(n).includes('0') && String(got) === String(n).replace(/0/g, '')) return 'zero-place';
  if ([...String(got)].sort().join() === [...String(n)].sort().join()) return 'ones-tens-mixed';
  return null;
}
const storeDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'honey') return null;
  const n = q.scene.n;
  if (r.kind === 'fields') {
    const built = fromDigits(r.values as Partial<Record<Place, number>>);
    // the right amount of honey, but ten of one unit were not sealed into the next
    return built === n ? 'regroup-missed' : placeTag(n, built) ?? 'other';
  }
  return placeTag(n, responseNumber(r)) ?? diagnoseNumber(n, r);
};

function trail(start: number, step: number, count: number, gaps: number[], hint = 'hint.a01.trail'): Generated {
  const full = sequence(start, step, 'forward', count);
  const values = gaps.map((i) => full[i]);
  const answer: Generated['answer'] = gaps.length === 1
    ? { kind: 'number', value: values[0], min: 0, max: 9999 }
    : { kind: 'fields', fields: gaps.map((i, k) => ({ id: `g${k}`, label: msg('label.gap', { n: k + 1 }), value: full[i] })) };
  return {
    prompt: msg(gaps.length === 1 ? 'a01.trail1' : 'a01.trail'),
    plain: msg('a01.trailPlain', { seq: full.map((v, i) => (gaps.includes(i) ? '__' : v)).join(', ') }),
    scene: { type: 'trail', stones: full.map((v, i) => (gaps.includes(i) ? null : v)), rule: { step, dir: 'forward' }, gapIds: gaps.map((_, k) => `g${k}`) },
    answer,
    hints: [msg(hint, { step }), msg('hint.a01.checkTens')],
    explain: msg('a01.explainTrail', { step, seq: full.join(', ') }),
  };
}

const compareDiag = (q: QuestionInstance, r: Response): ErrorTag | null => {
  if (q.scene.type !== 'scales' || r.kind !== 'choice' || !r.value) return 'no-answer';
  const { a, b } = q.scene;
  if (r.value === 'eq') return 'other';
  const byLast = a % 10 > b % 10 ? 'gt' : 'lt';
  return r.value === byLast ? 'compared-last-digit' : 'reversed-order';
};

/** Two numbers that are easy to mix up: same digits turned round, one place apart, or a big last digit. */
function closePair(rng: Rng, digits: 2 | 3): [number, number] {
  const a = pickNumber(rng, digits);
  if (rng.bool(0.12)) return [a, a];
  const d = digitsOf(a);
  const kind = rng.int(0, 2);
  if (kind === 0 && d.t !== d.o) return [a, fromDigits({ ...d, t: d.o || 1, o: d.t })];
  if (kind === 1 && digits === 3) return [a, fromDigits({ ...d, h: d.h === 9 ? 8 : d.h + 1, o: Math.max(0, d.o - rng.int(1, 5)) })];
  return [a, fromDigits({ ...d, t: d.t === 9 ? 8 : d.t + 1, o: rng.int(0, 9) })];
}

export const A01: TemplateDef[] = [
  {
    id: 'a01-e-build', category: 'A01', stage: 'explore', subskill: 'A01.tensOnes', source: 'observed',
    title: 'Hear a number to 99 and fill the honey store (tens and ones)',
    generate: (rng) => build(pickNumber(rng, 2), 2),
    diagnose: storeDiag,
  },
  {
    id: 'a01-e-read', category: 'A01', stage: 'explore', subskill: 'A01.tensOnes', source: 'observed',
    title: 'Read a honey store of strips and drops',
    generate: (rng) => read(pickNumber(rng, 2), 2),
    diagnose: storeDiag,
  },
  {
    id: 'a01-e-between', category: 'A01', stage: 'explore', subskill: 'A01.neighbours', source: 'observed',
    title: 'The number before, after or between (to 100)',
    generate: (rng) => trail(rng.bool(0.4) ? rng.int(2, 9) * 10 - rng.int(0, 2) : rng.int(11, 97), 1, 3, [rng.int(0, 2)]),
    diagnose: (q, r) => (q.answer.kind === 'number' ? diagnoseNumber(q.answer.value, r) : null),
  },
  {
    id: 'a01-e-ones', category: 'A01', stage: 'explore', subskill: 'A01.neighbours', source: 'observed',
    title: 'Fill the gaps in a counting trail (ones and twos, to 100)',
    generate: (rng) => {
      const step = rng.bool(0.35) ? 2 : 1;
      const start = step === 2 ? rng.int(10, 43) * 2 : rng.int(21, 93);
      const first = rng.int(1, 3);
      return trail(start, step, 7, rng.bool() ? [first, first + 1] : [first, first + 2]);
    },
  },
  {
    id: 'a01-p-build', category: 'A01', stage: 'practise', subskill: 'A01.place3', source: 'observed',
    title: 'Hear a number to 999 and fill the honey store',
    generate: (rng) => build(pickNumber(rng, 3, rng.bool(0.35)), 3),
    diagnose: storeDiag,
  },
  {
    id: 'a01-p-read', category: 'A01', stage: 'practise', subskill: 'A01.place3', source: 'observed',
    title: 'Read a honey store of frames, strips and drops',
    generate: (rng) => read(pickNumber(rng, 3, rng.bool(0.35)), 3),
    diagnose: storeDiag,
  },
  {
    id: 'a01-p-value', category: 'A01', stage: 'practise', subskill: 'A01.place3', source: 'observed',
    title: 'The value of one digit (40, not 4)',
    generate: (rng) => {
      // three different non-zero digits, so "the 4" is always one digit
      const [h, t, o] = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const n = fromDigits({ h, t, o });
      const mark = rng.pick(['h', 't', 't', 'o'] as Place[]);
      const digit = digitsOf(n)[mark];
      const value = digit * PLACE_VALUE[mark];
      return {
        prompt: msg('a01.value', { digit, n }),
        scene: { type: 'honey', mode: 'read', n, digits: 3, mark },
        answer: numberChoice(rng, value, [digit, digit * 10, digit * 100, digit * 1000].slice(0, mark === 'h' ? 4 : 3), mark === 'h' ? 4 : 3),
        hints: [msg('hint.a01.whichShelf', { digit }), msg('hint.a01.unitWorth')],
        explain: msg('a01.explainValue', { digit, value, place: msg(`place.${mark}`), n }),
      };
    },
    diagnose: (q, r) => (responseNumber(r) === Number(String(q.prompt.p?.digit)) ? 'digit-not-value' : 'ones-tens-mixed'),
  },
  {
    id: 'a01-p-expand', category: 'A01', stage: 'practise', subskill: 'A01.place3', source: 'observed',
    title: 'Find the missing part: 583 = 500 + ? + 3',
    generate: (rng) => {
      const n = fromDigits({ h: rng.int(1, 9), t: rng.int(1, 9), o: rng.int(1, 9) });
      const d = digitsOf(n);
      const gap = rng.pick(['h', 't', 't', 'o'] as Place[]);
      const sum = placesFor(3).map((p) => (p === gap ? '?' : d[p] * PLACE_VALUE[p])).join(' + ');
      return {
        prompt: msg('a01.expand', { n, sum }),
        plain: msg('a01.expandPlain', { n, sum }),
        scene: { type: 'honey', mode: 'read', n, digits: 3, mark: gap },
        answer: { kind: 'number', value: d[gap] * PLACE_VALUE[gap], min: 0, max: 999 },
        hints: [msg('hint.a01.missingShelf'), msg('hint.a01.unitWorth')],
        explain: msg('a01.explainStore', { n, sum: expanded(n) }),
      };
    },
    diagnose: (q, r) => {
      if (q.answer.kind !== 'number') return null;
      const v = q.answer.value;
      const got = responseNumber(r);
      return got !== null && got !== v && got === Number(String(v)[0]) ? 'digit-not-value' : diagnoseNumber(v, r);
    },
  },
  {
    id: 'a01-p-sign', category: 'A01', stage: 'practise', subskill: 'A01.compare', source: 'observed',
    title: 'Set the sign between two honey stores: <, > or =',
    generate: (rng) => {
      const [a, b] = closePair(rng, rng.bool(0.4) ? 2 : 3);
      const value = a > b ? 'gt' : a < b ? 'lt' : 'eq';
      return {
        prompt: msg('a01.sign'),
        plain: msg('a01.signPlain', { a, b }),
        scene: { type: 'scales', a, b },
        answer: choice(['gt', 'lt', 'eq'].map((s) => opt(s, msg(`sign.${s}`))), value),
        hints: [msg('hint.a01.biggestShelfDiffers'), msg('hint.a01.openSide')],
        explain: msg(`a01.explain.${value}`, { a, b }),
      };
    },
    diagnose: compareDiag,
  },
  {
    id: 'a01-p-order', category: 'A01', stage: 'practise', subskill: 'A01.compare', source: 'observed',
    title: 'Put four numbers in order, up or down',
    generate: (rng) => {
      const digits = rng.bool(0.4) ? 2 : 3;
      const set = new Set<number>(closePair(rng, digits));
      for (let i = 0; set.size < 4 && i < 50; i++) set.add(pickNumber(rng, digits));
      const values = [...set].slice(0, 4);
      const up = rng.bool();
      const sorted = [...values].sort((x, y) => (up ? x - y : y - x));
      return {
        prompt: msg(up ? 'a01.orderUp' : 'a01.orderDown'),
        scene: { type: 'line', min: 0, max: digits === 2 ? 100 : 1000, values },
        answer: { kind: 'order', items: rng.shuffle(values).map((v) => opt(`n${v}`, num(v))), value: sorted.map((v) => `n${v}`) },
        hints: [msg('hint.a01.biggestShelfDiffers'), msg(up ? 'hint.a01.startSmall' : 'hint.a01.startBig')],
        explain: msg('a01.explainOrder', { list: sorted.join(up ? ' < ' : ' > ') }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'order' && r.kind === 'order' && [...r.value].reverse().join() === q.answer.value.join() ? 'reversed-order' : 'compared-last-digit'),
  },
  {
    id: 'a01-a-name', category: 'A01', stage: 'apply', subskill: 'A01.names3', source: 'observed',
    title: 'Choose the name of a 3-digit number',
    generate: (rng) => {
      const n = pickNumber(rng, 3, rng.bool(0.3));
      const d = digitsOf(n);
      const wrong = [fromDigits({ ...d, t: d.o, o: d.t }), fromDigits({ ...d, h: d.t || 1, t: d.h }), fromDigits({ ...d, h: d.h === 9 ? 8 : d.h + 1 }), fromDigits({ h: d.h, t: 0, o: d.t || 1 }), n + 10 > 999 ? n - 10 : n + 10];
      const values = [n, ...new Set(wrong.filter((v) => v !== n && v >= 100))].slice(0, 4);
      return {
        prompt: msg('a01.nameOf', { n }),
        scene: { type: 'honey', mode: 'read', n, digits: 3 },
        answer: choice(values.map((v) => opt(`n${v}`, numName(v))), `n${n}`, rng),
        hints: shelfHints(3),
        explain: msg('a01.explainName', { n, name: numName(n) }),
      };
    },
    diagnose: (q, r) => (q.scene.type === 'honey' ? placeTag(q.scene.n, responseNumber(r)) ?? 'ones-tens-mixed' : null),
  },
  {
    id: 'a01-a-numeral', category: 'A01', stage: 'apply', subskill: 'A01.names3', source: 'observed',
    title: 'Write the numeral for a number name',
    generate: (rng) => {
      const n = pickNumber(rng, 3, rng.bool(0.45));
      return {
        prompt: msg('a01.numeral', { name: numName(n) }),
        // the empty store is a tool here: the child may fill it to see the digits
        scene: { type: 'honey', mode: 'build', n, digits: 3 },
        answer: { kind: 'number', value: n, min: 0, max: 999 },
        hints: [...shelfHints(3), ...(String(n).includes('0') ? [msg('hint.a01.emptyShelf')] : [])],
        explain: msg('a01.explainStore', { n, sum: expanded(n) }),
      };
    },
    diagnose: storeDiag,
  },
  {
    id: 'a01-a-more', category: 'A01', stage: 'apply', subskill: 'A01.moreLess', source: 'observed',
    title: '10 or 100 more or less',
    generate: (rng) => {
      const k = rng.pick([10, 10, 100]);
      const less = rng.bool();
      const n = rng.int(120, 880);
      const value = less ? n - k : n + k;
      return {
        prompt: msg(less ? 'a01.less' : 'a01.more', { k, n }),
        scene: { type: 'honey', mode: 'read', n, digits: 3 },
        answer: numberChoice(rng, value, [less ? n + k : n - k, less ? n - 1 : n + 1, less ? n - k / 10 : n + k / 10, less ? n - (110 - k) : n + (110 - k)]),
        hints: [msg('hint.a01.oneUnit', { k }), msg('hint.a01.whichChanges')],
        explain: msg(less ? 'a01.explainLess' : 'a01.explainMore', { k, n, value }),
      };
    },
    diagnose: (q, r) => (q.scene.type === 'honey' && q.answer.kind === 'choice'
      ? (responseNumber(r)! > q.scene.n) !== (Number(q.answer.value.slice(1)) > q.scene.n) ? 'wrong-operation' : 'ones-tens-mixed' : null),
  },
  {
    id: 'a01-a-jump', category: 'A01', stage: 'apply', subskill: 'A01.moreLess', source: 'observed',
    title: 'Big jumps: a trail in tens or hundreds',
    generate: (rng) => {
      const step = rng.pick([10, 10, 100]);
      const start = step === 100 ? rng.int(101, 480) : rng.int(141, 930);
      const g = rng.int(1, 2);
      return trail(start, step, 5, [g, g + 2], 'hint.a01.jump');
    },
  },
  {
    id: 'a01-a-build4', category: 'A01', stage: 'apply', subskill: 'A01.place4', source: 'extension',
    title: 'Fill the honey store with a 4-digit number',
    generate: (rng) => build(pickNumber(rng, 4, rng.bool(0.4)), 4),
    diagnose: storeDiag,
  },
  {
    id: 'a01-a-read4', category: 'A01', stage: 'apply', subskill: 'A01.place4', source: 'extension',
    title: 'Read a honey store with boxes of 1,000',
    generate: (rng) => read(pickNumber(rng, 4, rng.bool(0.4)), 4),
    diagnose: storeDiag,
  },
];
