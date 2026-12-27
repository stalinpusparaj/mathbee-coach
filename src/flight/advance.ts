import { createRng, hashString, type Rng } from '../engine/rng';
import { msg, type Msg } from '../engine/types';
import type { WorldId } from '../learning/types';
import { ADVANCE_WORLDS, WORLD_BY_ID } from '../adventure/levels';
import { addWithoutCarry, smallerFromLarger } from '../engine/math';
import { GATES_PER_RUN, type AdvanceFlightSkill, type FlightChoice, type FlightQuestion as BaseQuestion } from './types';

/**
 * Bee Flight questions for the Advance worlds (a1–a4): the same game with its own bank, so the Class 1
 * flights never change. Every gate is a number of at most three digits; wrong gates are real slips.
 */
type FlightQuestion = BaseQuestion<AdvanceFlightSkill>;
interface Draft { skill: AdvanceFlightSkill; prompt: Msg; help: Msg; ans: number; wrong: number[]; fact?: [number, number] }

export const ADVANCE_SKILLS: Partial<Record<WorldId, readonly AdvanceFlightSkill[]>> = {
  a1: ['worth', 'jump', 'middle', 'biggest', 'even'],
  a2: ['sum2', 'to100', 'three', 'roundAdd'],
  a3: ['take2', 'gapTo', 'roundTake', 'missingTake'],
  a4: ['table', 'tableGap', 'inTable', 'table'],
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
