import type { Profile } from '../learning/types';
import { PLAY_IDS, type PlayId } from './types';

/** Play Meadow results: games finished, and the most rounds solved without a hint or a slip. Both only grow. */
export type PlayStats = Partial<Record<PlayId, { runs: number; best: number }>>;
export type PlayStars = 0 | 1 | 2 | 3;
export const MAX_ROUNDS = 10;

const int = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0);

/** Finished = one star; two thirds of the rounds alone = two; every round alone = three. */
export const starsFor = (alone: number, rounds: number): PlayStars => (alone >= rounds ? 3 : alone * 3 >= rounds * 2 ? 2 : 1);

export function recordPlay(p: Profile, id: PlayId, alone: number): Profile {
  const was = p.play?.[id];
  return { ...p, play: { ...p.play, [id]: { runs: (was?.runs ?? 0) + 1, best: Math.max(was?.best ?? 0, int(alone, MAX_ROUNDS)) } } };
}
export const playStars = (p: Pick<Profile, 'play'>, id: PlayId, rounds: number): PlayStars => { const s = p.play?.[id]; return s?.runs ? starsFor(s.best, rounds) : 0; };

/** Nectar for solved rounds: one each, whether with help or alone, and at most this many a day. Apart from Bee Flight's. */
export const PLAY_DAILY_CAP = 12;
export function awardPlay(p: Profile, date: string, round: string): Profile {
  const today = p.awarded.filter((k) => k.startsWith(`play:${date}#`));
  const key = `play:${date}#${round}`;
  return today.length >= PLAY_DAILY_CAP || today.includes(key) ? p : { ...p, nectar: p.nectar + 1, awarded: [...p.awarded, key] };
}

/** Time in the meadow on one day, for the grown-up's daily limit. A tab that was left open counts for 15 minutes at most. */
export interface PlayTime { date: string; ms: number }
export function addPlayTime(p: Profile, date: string, ms: number): Profile {
  const add = int(ms, 15 * 60_000);
  return add < 1000 ? p : { ...p, playTime: { date, ms: (p.playTime?.date === date ? p.playTime.ms : 0) + add } };
}
export function cleanPlayTime(raw: unknown, isDate: (d: unknown) => boolean): PlayTime | undefined {
  const t = raw as Partial<PlayTime> | null | undefined;
  return t && typeof t === 'object' && isDate(t.date) ? { date: t.date as string, ms: int(t.ms, 24 * 3_600_000) } : undefined;
}

/** From a save or an import: unknown games dropped, numbers clamped. */
export function cleanPlay(raw: unknown): PlayStats | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: PlayStats = {};
  for (const id of PLAY_IDS) {
    const s = (raw as Record<string, unknown>)[id] as { runs?: unknown; best?: unknown } | undefined;
    if (s && typeof s === 'object' && int(s.runs, 1e6)) out[id] = { runs: int(s.runs, 1e6), best: int(s.best, MAX_ROUNDS) };
  }
  return Object.keys(out).length ? out : undefined;
}
