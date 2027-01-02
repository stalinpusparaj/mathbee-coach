import type { ComponentType } from 'react';
import type { Msg } from '../engine/types';
import type { Rng } from '../engine/rng';
import type { TierId } from '../learning/types';

/**
 * Play Meadow: small games in which the move a child makes is the maths. All of them are our own. The shared
 * shell (src/screens/PlayScreens.tsx) brings the question, the hints, the explanation, the nectar and the end;
 * a game brings its rounds and its board. Nothing is timed, nothing is lost, and a slip only says what happened.
 */
export const PLAY_IDS = ['bridge', 'pairs', 'baskets', 'sling', 'train', 'path', 'post', 'mirror', 'drums', 'machine', 'slide', 'hide'] as const;
export type PlayId = (typeof PLAY_IDS)[number];

export interface PlayRound {
  /** what to do, in one or two short sentences */
  prompt: Msg;
  /** two hints: the first says where to look, the second gives the next step, never the answer */
  hints: [Msg, Msg];
  /** said after the round is solved: why it works, with the numbers of this round */
  why: Msg;
  /** test ids to press one after the other, from the untouched board, to solve the round */
  solve: string[];
}
// Pieces that a second press takes back (a plank, a spot) carry `data-once`: the shell then drops a shaky double tap.

export interface BoardProps<R extends PlayRound> {
  round: R;
  /** 0 = no hint yet, 1 or 2 = hints that were asked for: the board may light up the place a hint talks about */
  hint: 0 | 1 | 2;
  /** the round is solved: show the finished board, and take no more moves */
  done: boolean;
  /** call once, when the board is solved */
  onSolved: () => void;
  /** a move that does not fit: says kindly what happened (never just "wrong"). The child goes on from there, and the next press clears it. */
  onSlip: (say: Msg) => void;
}

export interface PlayGame<R extends PlayRound = PlayRound> {
  id: PlayId;
  icon: string;
  /** rounds in one game */
  rounds: number;
  /** `step` runs from 0 to rounds − 1: later rounds are a little harder. The same rng gives the same round. */
  make: (rng: Rng, tier: TierId, step: number) => R;
  /** everything that must be true of a round; empty = sound */
  check: (round: R) => string[];
  Board: ComponentType<BoardProps<R>>;
}
/** For a game file: keeps its own round type inside, and hides it outside. */
export const defineGame = <R extends PlayRound>(g: PlayGame<R>): PlayGame => g as unknown as PlayGame;
