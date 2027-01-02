import { createRng, hashString } from '../engine/rng';
import type { TierId } from '../learning/types';
import { PLAY_IDS, type PlayGame, type PlayId, type PlayRound } from './types';

const FILES = import.meta.glob<{ default: PlayGame }>('./games/*.tsx', { eager: true });
const BY_ID = new Map(Object.values(FILES).map((m) => [m.default.id, m.default]));
/** The games in the order of the meadow. */
export const PLAY_GAMES: PlayGame[] = PLAY_IDS.flatMap((id) => BY_ID.get(id) ?? []);
export const playGame = (id: PlayId): PlayGame | undefined => BY_ID.get(id);

/** One sound round: the same game, tier, seed and step always give the same one. A round that fails its own check is rolled again. */
export function playRound(g: PlayGame, tier: TierId, seed: number, step: number): PlayRound {
  let problems: string[] = [];
  for (let k = 0; k < 40; k++) {
    const r = g.make(createRng(hashString(`play:${g.id}:${tier}:${seed >>> 0}:${step}:${k}`)), tier, step);
    problems = g.check(r);
    if (!problems.length) return r;
  }
  throw new Error(`${g.id}: no sound round (${problems.join('; ')})`);
}

/** All rounds of one game, without asking the same thing twice where there is a choice. */
export function playRounds(g: PlayGame, tier: TierId, seed: number): PlayRound[] {
  const seen = new Set<string>();
  return Array.from({ length: g.rounds }, (_, step) => {
    let r = playRound(g, tier, seed, step);
    for (let k = 1; k < 12 && seen.has(JSON.stringify(r)); k++) r = playRound(g, tier, seed + k * 7919, step);
    seen.add(JSON.stringify(r));
    return r;
  });
}
