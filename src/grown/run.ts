import { MAX_LEVEL, nightQuestion, type NightQuestion, type Topic, type Weights } from './bank';

/**
 * One run of Sixty Seconds (a clock, no lives) or The Long Climb (three lives, no clock).
 * Pure: every function returns a new run. There is no OK button; a number is checked as soon as
 * it is as long as the answer.
 */
export type RunGame = 'sprint' | 'climb';
export const SPRINT_MS = 60_000;
export const CLIMB_LIVES = 3;

export interface Run {
  id: string;
  game: RunGame;
  topic: Topic;
  seed: number;
  weights: Weights;
  /** how many questions came before this one */
  place: number;
  level: number;
  /** right answers in a row */
  row: number;
  q: NightQuestion;
  typed: string;
  /** a slip was already made on this question */
  missed: boolean;
  points: number;
  right: number;
  left: number;
  lives: number;
  log: { q: NightQuestion; right: boolean }[];
  /** counts slips, so the screen can shake once for each */
  slips: number;
  /** show = the climb pauses on the right answer after a slip */
  phase: 'play' | 'show' | 'over';
}

export function startRun(id: string, game: RunGame, seed: number, topic: Topic = 'all', weights: Weights = {}): Run {
  const level = game === 'sprint' ? 2 : 1;
  return {
    id, game, topic, seed, weights, place: 0, level, row: 0, q: nightQuestion(seed, 0, level, topic, weights), typed: '', missed: false,
    points: 0, right: 0, left: SPRINT_MS, lives: CLIMB_LIVES, log: [], slips: 0, phase: 'play',
  };
}

function next(run: Run, level: number): Run {
  const place = run.place + 1;
  return { ...run, place, level, q: nightQuestion(run.seed, place, level, run.topic, run.weights, run.q.skill), typed: '', missed: false };
}

export function typeDigit(run: Run, digit: number): Run {
  if (run.phase !== 'play') return run;
  const typed = run.typed === '0' ? String(digit) : run.typed + digit;
  if (typed.length < String(run.q.ans).length) return { ...run, typed };
  if (Number(typed) !== run.q.ans) return slip({ ...run, typed });
  const clean = !run.missed;
  const row = clean ? run.row + 1 : 0;
  const right = run.right + (clean ? 1 : 0);
  const done: Run = { ...run, row, right, points: run.points + (clean ? run.level : 1), log: [...run.log, { q: run.q, right: clean }] };
  // sprint: two in a row go up a level; climb: every third step
  const level = run.game === 'climb' ? 1 + Math.floor(right / 3) : run.level + (clean && row % 2 === 0 ? 1 : 0);
  return next(done, Math.min(MAX_LEVEL, level));
}

function slip(run: Run): Run {
  const hit = { ...run, slips: run.slips + 1, row: 0 };
  if (run.game === 'climb') return { ...hit, lives: run.lives - 1, log: [...run.log, { q: run.q, right: false }], phase: 'show' };
  // sprint: the same question stays, a level lower next time
  return { ...hit, typed: '', missed: true };
}

export const eraseDigit = (run: Run): Run => (run.phase === 'play' ? { ...run, typed: run.typed.slice(0, -1) } : run);

/** Sprint only: leave a question that does not come. */
export function passQuestion(run: Run): Run {
  if (run.phase !== 'play' || run.game !== 'sprint') return run;
  return next({ ...run, row: 0, log: [...run.log, { q: run.q, right: false }] }, Math.max(1, run.level - 1));
}

/** Climb only: go on after looking at the right answer. */
export function goOn(run: Run): Run {
  if (run.phase !== 'show') return run;
  return run.lives <= 0 ? { ...run, phase: 'over' } : { ...next(run, run.level), phase: 'play' };
}

export function tick(run: Run, ms: number): Run {
  if (run.game !== 'sprint' || run.phase !== 'play') return run;
  const left = Math.max(0, run.left - ms);
  return { ...run, left, phase: left === 0 ? 'over' : 'play' };
}

export const endRun = (run: Run): Run => ({ ...run, phase: 'over' });

/** What counts for the best result: points in a sprint, steps in a climb. */
export const scoreOf = (run: Run): number => (run.game === 'sprint' ? run.points : run.right);
