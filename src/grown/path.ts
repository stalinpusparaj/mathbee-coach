import { createRng, hashString, type Rng } from '../engine/rng';

/**
 * Comb Path: start in the middle of a comb and step from cell to neighbouring cell. Every cell
 * changes the number (+7, ×2 …). Reach the goal; no cell twice. Three combs a day, the same for
 * everyone on that date, and as many practice combs as you like.
 */
export type Op = '+' | '−' | '×' | '÷';
export interface Cell { op: Op; n: number }
export interface Comb { start: number; goal: number; /** fewest steps that reach the goal */ fewest: number; /** cells[0] is the start cell */ cells: (Cell | null)[] }

/** Axial places of the 19 cells: the middle first, then row by row. */
const ROWS: [number, number][][] = [-2, -1, 0, 1, 2].map((r) => {
  const row: [number, number][] = [];
  for (let q = Math.max(-2, -2 - r); q <= Math.min(2, 2 - r); q++) row.push([q, r]);
  return row;
});
const PLACES: [number, number][] = [[0, 0], ...ROWS.flat().filter(([q, r]) => q || r)];
export const CELL_COUNT = PLACES.length;
/** Cell numbers row by row, for drawing (3, 4, 5, 4 and 3 cells). */
export const COMB_ROWS: number[][] = ROWS.map((row) => row.map(([q, r]) => PLACES.findIndex(([a, b]) => a === q && b === r)));
export const NEIGHBOURS: number[][] = PLACES.map(([q, r]) => PLACES.flatMap(([a, b], i) => (Math.max(Math.abs(a - q), Math.abs(b - r), Math.abs(a + b - q - r)) === 1 ? [i] : [])));

export const MAX_VALUE = 999;
/** The number after a cell, or null when the step is not allowed (not whole, below 1, or too big). */
export function step(value: number, cell: Cell): number | null {
  const v = cell.op === '+' ? value + cell.n : cell.op === '−' ? value - cell.n : cell.op === '×' ? value * cell.n : value / cell.n;
  return Number.isInteger(v) && v >= 1 && v <= MAX_VALUE ? v : null;
}

/** The number at the end of a path (the path leaves out the start cell). */
export const valueOf = (comb: Comb, path: number[]): number => path.reduce((v, i) => step(v, comb.cells[i]!) ?? v, comb.start);

/** Calls `found` for every allowed path of exactly `steps` more steps that ends on the goal. Stops when it returns true. */
function walk(comb: Omit<Comb, 'fewest'>, here: number, value: number, used: Set<number>, steps: number, trail: number[], found: (p: number[]) => boolean): boolean {
  for (const i of NEIGHBOURS[here]) {
    if (i === 0 || used.has(i)) continue;
    const v = step(value, comb.cells[i]!);
    if (v === null) continue;
    trail.push(i);
    if (steps === 1) { if (v === comb.goal && found(trail)) return true; } else if (v !== comb.goal) {
      used.add(i);
      const stop = walk(comb, i, v, used, steps - 1, trail, found);
      used.delete(i);
      if (stop) return true;
    }
    trail.pop();
  }
  return false;
}

/** The shortest way on from a path, or null when the goal cannot be reached within `most` more steps. */
export function wayOn(comb: Comb, path: number[], most = 6): number[] | null {
  const here = path[path.length - 1] ?? 0;
  for (let n = 1; n <= most; n++) {
    const ways: number[][] = [];
    walk(comb, here, valueOf(comb, path), new Set(path), n, [], (p) => ways.push([...p]) > 0);
    if (ways.length) return ways[0];
  }
  return null;
}

function randomCell(rng: Rng): Cell {
  const op = rng.pick<Op>(['+', '+', '+', '−', '−', '−', '×', '×', '÷']);
  return { op, n: op === '×' ? rng.int(2, 4) : op === '÷' ? rng.int(2, 3) : rng.int(2, 15) };
}

const MAX_WAYS = 4;
/** A comb whose goal needs exactly `steps` steps, with only a few ways to do it in that many. */
export function makeComb(seed: string, steps: number): Comb {
  for (let tryNo = 0; ; tryNo++) {
    const rng = createRng(hashString(`comb:${seed}:${steps}:${tryNo}`));
    const cells = PLACES.map((_, i) => (i === 0 ? null : randomCell(rng)));
    const start = rng.int(3, 15);
    // a random walk sets the goal, so there is always a way
    let here = 0;
    let value = start;
    const used = new Set<number>([0]);
    for (let k = 0; k < steps; k++) {
      const open = NEIGHBOURS[here].filter((i) => !used.has(i) && step(value, cells[i]!) !== null);
      if (!open.length) break;
      here = rng.pick(open);
      value = step(value, cells[here]!)!;
      used.add(here);
    }
    if (used.size !== steps + 1 || value === start || value < 5 || value > 300) continue;
    const comb = { start, goal: value, cells };
    let shorter = false;
    for (let n = 1; n < steps && !shorter; n++) shorter = walk(comb, 0, start, new Set(), n, [], () => true);
    if (shorter) continue;
    let ways = 0;
    walk(comb, 0, start, new Set(), steps, [], () => ++ways > MAX_WAYS);
    if (ways <= MAX_WAYS) return { ...comb, fewest: steps };
  }
}

/** Steps needed in the three combs of a day. */
export const DAILY_STEPS = [3, 4, 5] as const;
export const dailyComb = (date: string, i: number): Comb => makeComb(`day:${date}`, DAILY_STEPS[i]);
