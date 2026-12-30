import { createRng, hashString, type Rng } from '../engine/rng';
import { msg, type Msg } from '../engine/types';
import type { WorldId } from '../learning/types';
import { ADVANCE_WORLDS, WORLD_BY_ID } from '../adventure/levels';
import { BOX, SIDES } from '../engine/shapes';
import { amount, PER, SMALL_OF } from '../engine/measures';
import { frac, fracName } from '../engine/fractions';
import { addWithoutCarry, daysInMonth, smallerFromLarger } from '../engine/math';
import { GATES_PER_RUN, type AdvanceFlightSkill, type FlightChoice, type FlightQuestion as BaseQuestion } from './types';

/**
 * Bee Flight questions for the Advance worlds (a1–a10): the same game with its own bank, so the Class 1
 * flights never change. Every gate is a number of at most three digits; wrong gates are real slips.
 */
type FlightQuestion = BaseQuestion<AdvanceFlightSkill>;
interface Draft { skill: AdvanceFlightSkill; prompt: Msg; help: Msg; ans: number; wrong: number[]; fact?: [number, number] }

export const ADVANCE_SKILLS: Partial<Record<WorldId, readonly AdvanceFlightSkill[]>> = {
  a1: ['worth', 'jump', 'middle', 'biggest', 'even'],
  a2: ['sum2', 'to100', 'three', 'roundAdd'],
  a3: ['take2', 'gapTo', 'roundTake', 'missingTake'],
  a4: ['table', 'tableGap', 'inTable', 'table'],
  a5: ['minutesIn', 'daysIn', 'dateOn', 'monthNo', 'monthLen'],
  a6: ['change', 'tenNotes', 'coinsWorth', 'toRupee', 'total'],
  a7: ['sidesOf', 'cornersTwo', 'boxParts', 'again', 'everyNth'],
  a8: ['inSmall', 'toOne', 'markToMark', 'cupsIn', 'measuresAdd'],
  a9: ['wholeParts', 'topOrBottom', 'restParts', 'unitOf', 'severalOf'],
  a10: ['tallyOf', 'keyTimes', 'picturesFor', 'barGap', 'rowsTotal'],
};
export const isAdvanceWorld = (world: string): world is WorldId => ADVANCE_WORLDS.some((w) => w.id === world);

const GEN: Record<AdvanceFlightSkill, (rng: Rng, focus: [number, number][]) => Omit<Draft, 'skill'>> = {
  worth: (rng) => {
    const [h, t, o] = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const [d, k] = rng.pick([[h, 100], [t, 10], [t, 10]]);
    return { prompt: msg('aflight.p.worth', { n: h * 100 + t * 10 + o, d }), help: msg('aflight.h.worth', { d }), ans: d * k, wrong: [d, d * 10, d * 100] };
  },
  jump: (rng) => {
    const k = rng.pick([10, 100]);
    const n = rng.int(120, 880);
    const up = rng.bool();
    return { prompt: msg(up ? 'a01.more' : 'a01.less', { k, n }), help: msg('aflight.h.jump', { k }), ans: up ? n + k : n - k, wrong: [up ? n - k : n + k, up ? n + 1 : n - 1, up ? n + k / 10 : n - k / 10] };
  },
  middle: (rng) => {
    const n = rng.bool() ? rng.int(2, 98) * 10 : rng.int(102, 988);
    return { prompt: msg('aflight.p.middle', { a: n - 1, b: n + 1 }), help: msg('aflight.h.middle', { a: n - 1 }), ans: n, wrong: [n + 2, n - 2, n + 10] };
  },
  biggest: (rng) => {
    const [x, y, z] = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const all = [x * 100 + y * 10 + z, x * 100 + z * 10 + y, y * 100 + x * 10 + z];
    const up = rng.bool();
    const ans = up ? Math.max(...all) : Math.min(...all);
    return { prompt: msg(up ? 'aflight.p.biggest' : 'aflight.p.smallest'), help: msg('hint.a01.biggestShelfDiffers'), ans, wrong: all.filter((n) => n !== ans) };
  },
  even: (rng) => {
    const even = rng.bool();
    const pick = (odd: boolean) => rng.int(6, 49) * 2 + (odd ? 1 : 0);
    const ans = pick(!even);
    return { prompt: msg(even ? 'aflight.p.even' : 'aflight.p.odd'), help: msg('hint.a01.even'), ans, wrong: [pick(even), pick(even), pick(even), pick(even)] };
  },
  sum2: (rng) => {
    const a = rng.int(13, 68);
    const b = rng.int(13, 99 - a);
    return { prompt: msg('eq.add', { a, b }), help: msg('aflight.h.sum2', { x: a % 10, y: b % 10 }), ans: a + b, wrong: [addWithoutCarry(a, b), a + b + 10, a + b - 1, a + b - 10] };
  },
  to100: (rng) => {
    const a = rng.int(11, 94);
    return { prompt: msg('a02.topUpPlain', { a }), help: msg('hint.a02.nextTen', { a, ten: Math.ceil(a / 10) * 10 }), ans: 100 - a, wrong: [110 - a, 90 - a, 101 - a].filter((n) => n > 0) };
  },
  three: (rng) => {
    const x = rng.int(2, 8);
    const y = rng.int(2, 9);
    const [a, b, c] = rng.shuffle([x, 10 - x, y]);
    return { prompt: msg('eq.add3', { a, b, c }), help: msg('hint.a02.findTen'), ans: 10 + y, wrong: [9 + y, 11 + y, y + x] };
  },
  roundAdd: (rng) => {
    const a = rng.int(2, 8) * 100 + rng.int(1, 4) * 10;
    const b = rng.int(1, 5) * 10;
    return { prompt: msg('eq.add', { a, b }), help: msg('aflight.h.strips'), ans: a + b, wrong: [a + b * 10, a + b / 10, a - b, a + b + 10].filter((n) => n < 1000) };
  },
  take2: (rng) => {
    const a = rng.int(31, 98);
    const b = rng.int(12, a - 6);
    return { prompt: msg('eq.sub', { a, b }), help: msg('aflight.h.take2'), ans: a - b, wrong: [smallerFromLarger(a, b), a - b + 10, a - b - 1, a - b + 1] };
  },
  gapTo: (rng) => {
    const b = rng.int(24, 78);
    const a = b + rng.int(6, 21);
    return { prompt: msg('a03.gapPlain', { a, b }), help: msg('hint.a03.hopTen', { b, ten: Math.ceil((b + 1) / 10) * 10 }), ans: a - b, wrong: [a - b + 10, a - b + 1, a - b - 1] };
  },
  roundTake: (rng) => {
    const b = rng.int(1, 9) * 10;
    const a = rng.int(2, 9) * 100;
    return { prompt: msg('eq.sub', { a, b }), help: msg('aflight.h.openFrame'), ans: a - b, wrong: [a - 100 + b, a + b, a - b - 100].filter((n) => n > 0 && n < 1000) };
  },
  missingTake: (rng) => {
    const a = rng.int(21, 90);
    const left = rng.int(6, a - 5);
    return { prompt: msg('aflight.p.missingTake', { a, left }), help: msg('aflight.h.missingTake'), ans: a - left, wrong: [a - left + 10, a - left + 1, a - left - 1, left] };
  },
  table: (rng, focus) => {
    const [x, y] = focus.length && rng.bool(0.7) ? rng.pick(focus) : [rng.int(2, 9), rng.int(2, 9)];
    const [a, b] = rng.bool() ? [x, y] : [y, x];
    return { prompt: msg('eq.mul', { a, b }), help: msg('aflight.h.table', { a, b }), ans: a * b, wrong: [a * b + b, a * b - b, a + b, a * b + 1], fact: [a, b] };
  },
  tableGap: (rng, focus) => {
    const [a, b] = focus.length && rng.bool(0.7) ? rng.shuffle(rng.pick(focus)) : [rng.int(2, 9), rng.int(2, 9)];
    return { prompt: msg('a04.rowsPlain', { cells: b, total: a * b }), help: msg('hint.a04.addRows', { cells: b }), ans: a, wrong: [a + 1, a - 1, a + 2], fact: [a, b] };
  },
  inTable: (rng) => {
    const k = rng.int(3, 9);
    const n = k * rng.int(3, 9);
    return { prompt: msg('aflight.p.inTable', { k }), help: msg('aflight.h.inTable', { k }), ans: n, wrong: [n + 1, n - 1, n + 2].filter((x) => x % k !== 0) };
  },
  minutesIn: (rng) => {
    const n = rng.int(1, 6);
    return { prompt: msg('aflight.p.minutesIn', { n }), help: msg('aflight.h.minutesIn'), ans: 60 * n, wrong: rng.shuffle([100 * n, 50 * n, 24 * n, 60 * n + 10]) };
  },
  daysIn: (rng) => {
    const n = rng.int(2, 9);
    return { prompt: msg('aflight.p.daysIn', { n }), help: msg('aflight.h.daysIn'), ans: 7 * n, wrong: rng.shuffle([7 * n - 7, 7 * n + 7, 5 * n, 7 + n]) };
  },
  dateOn: (rng) => {
    const w = rng.int(1, 3);
    const d = rng.int(2, 28 - w * 7);
    return { prompt: msg(w === 1 ? 'aflight.p.dateWeek' : 'aflight.p.dateOn', { d, w }), help: msg('aflight.h.dateOn'), ans: d + w * 7, wrong: [d + w, d + w * 7 - 1, d + w * 7 + 1, d + w * 7 - 7].filter((n) => n !== d) };
  },
  monthNo: (rng) => {
    const m = rng.int(2, 12);
    return { prompt: msg('aflight.p.monthNo', { m: msg(`month.${m}`) }), help: msg('hint.a05.januaryIsOne'), ans: m, wrong: rng.shuffle([m - 1, m + 1, m + 2]) };
  },
  monthLen: (rng) => {
    // February is left out: it has two right answers
    const m = rng.pick([1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const ans = daysInMonth(2027, m);
    return { prompt: msg('a05.howLong', { m: msg(`month.${m}`) }), help: msg('hint.a05.knuckleRule'), ans, wrong: [ans === 30 ? 31 : 30, rng.pick([28, 29, 32])] };
  },
  change: (rng) => {
    const note = rng.pick([20, 50, 100]);
    const price = rng.int(note === 20 ? 4 : 12, note - 3);
    return { prompt: msg('aflight.p.change', { price, note }), help: msg('hint.a06.countUp', { from: price }), ans: note - price, wrong: [note - price + 10, note - price - 1, note - price + 1] };
  },
  tenNotes: (rng) => {
    const n = rng.int(2, 9);
    return { prompt: msg('aflight.p.tenNotes', { goal: n * 10 }), help: msg('aflight.h.tenNotes'), ans: n, wrong: rng.shuffle([n * 10, n + 1, n - 1, n + 10]) };
  },
  coinsWorth: (rng) => {
    const u = rng.pick([2, 5, 5]);
    const n = rng.int(3, 9);
    return { prompt: msg('aflight.p.coinsWorth', { n, unit: u }), help: msg('aflight.h.coinsWorth', { unit: u }), ans: n * u, wrong: rng.shuffle([n + u, n * u + u, n * u - u, n]) };
  },
  toRupee: (rng) => {
    const p = rng.int(2, 19) * 5;
    return { prompt: msg('aflight.p.toRupee', { p }), help: msg('hint.a06.hundredPaise'), ans: 100 - p, wrong: [110 - p, 90 - p, 105 - p] };
  },
  total: (rng) => {
    const a = rng.int(6, 58);
    const b = rng.int(6, 98 - a);
    return { prompt: msg('aflight.p.total', { a, b }), help: msg('aflight.h.sum2', { x: a % 10, y: b % 10 }), ans: a + b, wrong: [addWithoutCarry(a, b), a + b + 10, a + b - 1, a + b - 10] };
  },
  sidesOf: (rng) => {
    const shape = rng.pick(['triangle', 'square', 'rectangle', 'pentagon', 'hexagon'] as const);
    const ans = SIDES[shape];
    return { prompt: msg('aflight.p.sidesOf', { shape: msg(`shape.${shape}`) }), help: msg('aflight.h.sidesOf'), ans, wrong: rng.shuffle([3, 4, 5, 6, 8]) };
  },
  cornersTwo: (rng) => {
    const [a, b] = rng.shuffle(['triangle', 'square', 'rectangle', 'pentagon', 'hexagon'] as const);
    const ans = SIDES[a] + SIDES[b];
    return { prompt: msg('aflight.p.cornersTwo', { a: msg(`shape.${a}`), b: msg(`shape.${b}`) }), help: msg('aflight.h.cornersTwo'), ans, wrong: rng.shuffle([ans - 1, ans + 1, ans + 2, SIDES[b]]) };
  },
  boxParts: (rng) => {
    const solid = msg(`solid.${rng.pick(['cube', 'cuboid'])}`);
    const ask = rng.pick(['Corners', 'Edges', 'Faces'] as const);
    const ans = ask === 'Corners' ? BOX.corners : ask === 'Edges' ? BOX.edges : 6;
    return { prompt: msg(`aflight.p.box${ask}`, { solid }), help: msg(ask === 'Corners' ? 'hint.a07.frontCorners' : ask === 'Edges' ? 'hint.a07.frontEdges' : 'hint.a07.allAround'), ans, wrong: rng.shuffle([6, 8, 12, 4]) };
  },
  again: (rng) => {
    const unit = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
    const shown = rng.int(6, 8);
    return { prompt: msg('aflight.p.again', { list: Array.from({ length: shown }, (_, i) => unit[i % 3]).join(', ') }), help: msg('aflight.h.again'), ans: unit[shown % 3], wrong: [unit[(shown + 1) % 3], unit[(shown + 2) % 3]] };
  },
  inSmall: (rng) => {
    // a gate has room for three digits: metres open into centimetres, the thousands are tied up
    const n = rng.int(2, 9);
    if (rng.bool(0.4)) return { prompt: msg('aflight.p.inSmall', { a: amount('m', n), small: msg('unit.cm') }), help: msg('hint.a08.oneIs', { one: amount('m', 1), many: amount('cm', 100) }), ans: n * 100, wrong: rng.shuffle([n * 10, n * 110, n]) };
    const unit = rng.pick(['kg', 'L', 'km'] as const);
    return { prompt: msg('aflight.p.inSmall', { a: amount(SMALL_OF[unit], n * 1000), small: msg(`unit.${unit}`) }), help: msg('hint.a08.oneIs', { one: amount(unit, 1), many: amount(SMALL_OF[unit], 1000) }), ans: n, wrong: rng.shuffle([n * 10, n * 100, n + 1]) };
  },
  toOne: (rng) => {
    const unit = rng.pick(['m', 'kg', 'L'] as const);
    const step = PER[unit] / 20;
    const have = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18]) * step; // half would show its own answer
    const ans = PER[unit] - have;
    return { prompt: msg('aflight.p.toOne', { a: amount(SMALL_OF[unit], have), small: msg(`unit.${SMALL_OF[unit]}`), one: amount(unit, 1) }), help: msg('hint.a08.oneIs', { one: amount(unit, 1), many: amount(SMALL_OF[unit], PER[unit]) }), ans, wrong: rng.shuffle([ans + 2 * step, ans - 2 * step, ans + step, have]).filter((x) => x > 0 && x <= 999) };
  },
  markToMark: (rng) => {
    const from = rng.int(2, 9);
    const ans = rng.int(3, 11);
    return { prompt: msg('aflight.p.markToMark', { a: from, b: from + ans }), help: msg('aflight.h.markToMark', { a: from }), ans, wrong: rng.shuffle([from + ans, ans + 1, ans - 1]) };
  },
  cupsIn: (rng) => {
    const [cup, size] = rng.pick([[100, 1000], [200, 1000], [250, 1000], [500, 1000], [500, 2000], [500, 3000], [250, 2000], [200, 2000], [100, 500], [250, 500]] as const);
    const ans = size / cup;
    return { prompt: msg('aflight.p.cupsIn', { cup: amount('mL', cup), size: size % 1000 ? amount('mL', size) : amount('L', size / 1000) }), help: msg('aflight.h.cupsIn', { cup }), ans, wrong: rng.shuffle([ans + 1, ans - 1, ans * 2, ans + 2]) };
  },
  measuresAdd: (rng) => {
    const u = rng.pick(['m', 'kg', 'L', 'km'] as const);
    const a = rng.int(14, 58);
    const b = rng.int(13, 39);
    const ans = a + b;
    return { prompt: msg('aflight.p.measuresAdd', { a: amount(u, a), b: amount(u, b) }), help: msg('aflight.h.sum2', { x: a % 10, y: b % 10 }), ans, wrong: rng.shuffle([ans + 10, ans - 10, ans + 1, ans - 1]) };
  },
  wholeParts: (rng) => {
    const d = rng.pick([2, 3, 4, 5, 6, 8, 10, 12]);
    return { prompt: msg('aflight.p.wholeParts', { name: fracName(1, d) }), help: msg('aflight.h.wholeParts'), ans: d, wrong: rng.shuffle([d + 1, d - 1, d * 2, 1].filter((x) => x > 0 && x !== d)) };
  },
  topOrBottom: (rng) => {
    // the fraction is said in words, so the gate is not printed in the question
    const d = rng.pick([3, 5, 6, 7, 8, 9, 10]);
    const n = rng.int(2, d - 1);
    const top = rng.bool();
    return { prompt: msg(top ? 'aflight.p.numerator' : 'aflight.p.denominator', { name: fracName(n, d) }), help: msg('hint.a09.denominatorDown'), ans: top ? n : d, wrong: [top ? d : n, n + d, d - n] };
  },
  restParts: (rng) => {
    const d = rng.pick([5, 6, 7, 8, 9, 10, 12]);
    const n = rng.pick([1, 2, 3, 4, 5].filter((k) => k < d - 1 && k * 2 !== d));
    return { prompt: msg('aflight.p.restParts', { f: frac(n, d) }), help: msg('aflight.h.restParts'), ans: d - n, wrong: [n, d, d - n + 1, d - n - 1].filter((x) => x > 0) };
  },
  unitOf: (rng) => {
    const d = rng.pick([2, 3, 4, 5, 10]);
    const per = rng.pick([2, 3, 4, 6, 7, 8, 9].filter((k) => k !== d));
    const total = d * per;
    return { prompt: msg('aflight.p.fracOf', { f: frac(1, d), total }), help: msg('hint.a09.shareSet', { total, d }), ans: per, wrong: [total - d, per + 1, per - 1, total - per].filter((x) => x > 0 && x !== d && x !== total) };
  },
  severalOf: (rng) => {
    const d = rng.pick([3, 4, 5]);
    const n = rng.int(2, d - 1);
    const per = rng.pick([2, 3, 4, 5, 6].filter((k) => k !== d && k !== n && k * n !== d));
    const total = d * per;
    return { prompt: msg('aflight.p.fracOf', { f: frac(n, d), total }), help: msg('hint.a09.onePlateFirst', { f: frac(1, d), total }), ans: n * per, wrong: [per, total - n * per, n * per + per, n * per - 1].filter((x) => x > 0 && x !== n && x !== d && x !== total && x !== n * per) };
  },
  tallyOf: (rng) => {
    // the bundles are said in words, so only small numbers are printed in the question
    const b = rng.int(2, 4);
    const one = rng.int(2, 4);
    const ans = b * 5 + one;
    return { prompt: msg('aflight.p.tallyOf', { b, one }), help: msg('hint.a10.bundleFive'), ans, wrong: [b * 4 + one, b + one, ans + 1] };
  },
  keyTimes: (rng) => {
    const key = rng.pick([2, 5, 10]);
    const p = rng.pick([3, 4, 6, 7, 8, 9].filter((k) => k !== key));
    const ans = p * key;
    return { prompt: msg('aflight.p.keyTimes', { key, p }), help: msg('hint.a10.readKey', { key }), ans, wrong: [p + key, ans + key, ans - key] };
  },
  picturesFor: (rng) => {
    const key = rng.pick([2, 5, 10]);
    const p = rng.pick([3, 4, 6, 7, 8, 9].filter((k) => k !== key));
    const v = p * key;
    return { prompt: msg('aflight.p.picturesFor', { key, v }), help: msg('hint.a10.stepsTo', { key, v }), ans: p, wrong: [p + 1, p - 1, v - key].filter((x) => x !== key && x !== v) };
  },
  barGap: (rng) => {
    const y = rng.int(2, 9);
    const d = rng.pick([2, 3, 4, 5, 6, 7, 8].filter((k) => k !== y));
    const x = y + d;
    return { prompt: msg('aflight.p.barGap', { x, y }), help: msg('hint.a10.takeAway'), ans: d, wrong: [x + y, d + 1, d - 1].filter((n) => n !== x && n !== y) };
  },
  rowsTotal: (rng) => {
    const [a, b, c] = [rng.int(11, 28), rng.int(12, 29), rng.int(6, 19)];
    const ans = a + b + c;
    return { prompt: msg('aflight.p.rowsTotal', { a, b, c }), help: msg('hint.a10.addInSteps'), ans, wrong: [a + b, ans + 10, ans - 10] };
  },
  everyNth: (rng) => {
    const k = rng.int(3, 6);
    const n = k * rng.int(3, 8);
    return { prompt: msg('aflight.p.everyNth', { k }), help: msg('aflight.h.everyNth', { k }), ans: n, wrong: rng.shuffle([n + 1, n - 1, n + 2, n - 2]).filter((x) => x % k !== 0) };
  },
};

/** The gates of one flight up to `count`: re-rolled rather than asking the same thing twice. */
function flight(world: WorldId, seed: number, count: number, focus: [number, number][]): FlightQuestion[] {
  const order = createRng(hashString(`aflight:${world}:${seed >>> 0}:order`)).shuffle(ADVANCE_SKILLS[world] ?? ADVANCE_SKILLS.a1!);
  const seen = new Set<string>();
  const out: FlightQuestion[] = [];
  for (let j = 0; j < count; j++) {
    const rng = createRng(hashString(`aflight:${world}:${seed >>> 0}:${j}`));
    const skill = order[j % order.length];
    // the prompt never shows the answer ("62 − 31" is rolled again); a square such as ? × 7 = 49 may
    const again = (x: Omit<Draft, 'skill'>) => (skill !== 'tableGap' && Object.values(x.prompt.p ?? {}).includes(x.ans))
      || (seen.has(JSON.stringify(x.prompt)) && !['biggest', 'even'].includes(skill));
    let d = GEN[skill](rng, focus);
    for (let k = 0; k < 12 && again(d); k++) d = GEN[skill](rng, focus);
    seen.add(JSON.stringify(d.prompt));
    const { ans } = d;
    const wrong = [...new Set(d.wrong.filter((n) => n !== ans && n >= 0 && Number.isInteger(n)))];
    for (let k = 1; wrong.length < 2; k++) if (!wrong.includes(ans + k)) wrong.push(ans + k);
    const choices = rng.shuffle([ans, ...wrong.slice(0, 2)]).map((n, i): FlightChoice => ({ id: `g${i}`, visual: { kind: 'number', n }, correct: n === ans })) as [FlightChoice, FlightChoice, FlightChoice];
    out.push({ id: `${world}:${seed}:${j}`, world: WORLD_BY_ID[world].theme, skill, prompt: d.prompt, choices, help: d.help, ...(d.fact ? { fact: d.fact } : {}) });
  }
  return out;
}

/** Deterministic for (world, seed, index); `focus` are the Table Comb cells the child is lighting now. */
export function advanceFlightQuestion(world: WorldId, seed: number, index: number, focus: [number, number][] = []): FlightQuestion {
  const idx = Math.max(0, Math.floor(index));
  return flight(world, seed, idx + 1, focus)[idx];
}

export const advanceFlightRun = (world: WorldId, seed: number, focus: [number, number][] = []) => flight(world, seed, GATES_PER_RUN, focus);
