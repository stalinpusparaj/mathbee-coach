import { msg, type BagId, type BigUnit, type Measure, type Msg, type Quantity, type SmallUnit, type ThingId } from './types';

/** Metric units in pairs: how many small ones make one big one. All sums are done in the small unit. */
export const SMALL_OF: Record<BigUnit, SmallUnit> = { m: 'cm', km: 'm', kg: 'g', L: 'mL' };
export const PER: Record<BigUnit, number> = { m: 100, km: 1000, kg: 1000, L: 1000 };
export const KIND_OF: Record<BigUnit, Quantity> = { m: 'length', km: 'length', kg: 'weight', L: 'capacity' };

export const inSmall = (u: BigUnit, [big, small]: Measure): number => big * PER[u] + small;
export const split = (u: BigUnit, n: number): Measure => [Math.floor(n / PER[u]), n % PER[u]];
export const amount = (u: BigUnit | SmallUnit, n: number): Msg => msg(`m.${u}`, { n });
/** "3 kg 250 g", "3 kg" or "250 g": a unit that would say 0 is left out. */
export const measure = (u: BigUnit, [big, small]: Measure): Msg => (!small ? amount(u, big) : !big ? amount(SMALL_OF[u], small) : msg('m.two', { a: amount(u, big), b: amount(SMALL_OF[u], small) }));
export const measureOf = (u: BigUnit, n: number): Msg => measure(u, split(u, n));

/** The fewest weights or cups that make an amount. */
export function fewest(goal: number, tray: number[]): number[] {
  const out: number[] = [];
  let left = goal;
  for (const v of [...tray].sort((a, b) => b - a)) while (left >= v) { out.push(v); left -= v; }
  return out;
}

/** The two hops up to a round amount: first to the next hundred, then the rest. */
export function hopsUp(from: number, to: number): number[] {
  const next = Math.min(to, Math.ceil((from + 1) / 100) * 100);
  return from % 100 && next < to ? [next - from, to - next] : [to - from];
}

/**
 * Things a child knows, with a usual size. `n unit` is what the unit question offers; `size` (cm, g or mL)
 * is only used to put things in order, and only things at least five times apart are ever compared.
 */
export interface Thing { kind: Quantity; icon: string; sprite?: string; size: number; n?: number; unit?: BigUnit | SmallUnit; ask?: 'long' | 'tall' | 'far' }
export const THINGS: Record<ThingId, Thing> = {
  ant: { kind: 'length', icon: '🐜', size: 0.5 },
  key: { kind: 'length', icon: '🔑', size: 5, n: 5, unit: 'cm' },
  pencil: { kind: 'length', icon: '✏️', size: 15, n: 15, unit: 'cm' },
  banana: { kind: 'length', icon: '🍌', size: 18, n: 18, unit: 'cm' },
  bed: { kind: 'length', icon: '🛏️', size: 200, n: 2, unit: 'm' },
  door: { kind: 'length', icon: '🚪', size: 200, n: 2, unit: 'm', ask: 'tall' },
  bus: { kind: 'length', icon: '🚌', size: 1000, n: 10, unit: 'm' },
  palm: { kind: 'length', icon: '🌴', size: 1500, n: 15, unit: 'm', ask: 'tall' },
  train: { kind: 'length', icon: '🚆', size: 40_000 },
  city: { kind: 'length', icon: '🏙️', size: 9_000_000, n: 90, unit: 'km', ask: 'far' },
  village: { kind: 'length', icon: '🏡', size: 700_000, n: 7, unit: 'km', ask: 'far' },
  leaf: { kind: 'weight', icon: '🍃', size: 1, n: 1, unit: 'g' },
  egg: { kind: 'weight', icon: '🥚', size: 50, n: 50, unit: 'g' },
  mango: { kind: 'weight', icon: '🥭', size: 250, n: 250, unit: 'g' },
  bag: { kind: 'weight', icon: '🎒', size: 3000, n: 3, unit: 'kg' },
  cat: { kind: 'weight', icon: '🐈', size: 4000, n: 4, unit: 'kg' },
  bicycle: { kind: 'weight', icon: '🚲', size: 15_000, n: 15, unit: 'kg' },
  cow: { kind: 'weight', icon: '🐄', size: 400_000, n: 400, unit: 'kg' },
  engine: { kind: 'weight', icon: '🚂', size: 90_000_000 },
  spoon: { kind: 'capacity', icon: '🥄', size: 5, n: 5, unit: 'mL' },
  teacup: { kind: 'capacity', icon: '☕', size: 100, n: 100, unit: 'mL' },
  glass: { kind: 'capacity', icon: '🥛', size: 200, n: 200, unit: 'mL' },
  pot: { kind: 'capacity', icon: '🍲', size: 5000, n: 5, unit: 'L' },
  bucket: { kind: 'capacity', icon: '', sprite: 'bucket', size: 15_000, n: 15, unit: 'L' },
  bathtub: { kind: 'capacity', icon: '🛁', size: 150_000, n: 150, unit: 'L' },
  pool: { kind: 'capacity', icon: '🏊', size: 100_000_000 },
};
export const BAGS: Record<BagId, string> = { mango: '🥭', potato: '🥔', carrot: '🥕', tomato: '🍅', banana: '🍌', lemon: '🍋' };
/** Any two of these things are clearly different in size. */
export const farApart = (ids: ThingId[]): boolean => {
  const s = ids.map((i) => THINGS[i].size).sort((a, b) => a - b);
  return s.slice(1).every((v, i) => v >= s[i] * 5);
};
