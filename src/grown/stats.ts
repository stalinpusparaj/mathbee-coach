import type { DateStr } from '../learning/types';
import { SKILLS, type Skill, type Weights } from './bank';
import { GUESS_POINTS, GUESS_QUESTIONS } from './guess';
import { DAILY_STEPS } from './path';
import { scoreOf, type Run } from './run';

/** The grown-ups' own results: one set per device, never part of any child's record. */
export interface GrownStats {
  lang?: 'en' | 'ta';
  sound?: boolean;
  /** days played, counted once each; it only ever grows (no streak to lose) */
  days: number;
  lastDay?: DateStr;
  /** best results: 'sprint:all', 'sprint:mul' …, 'climb', 'guess' */
  best: Record<string, number>;
  /** answers per skill; halved from time to time, so recent play counts most */
  skills: Partial<Record<Skill, { n: number; right: number }>>;
  /** combs solved ever, and which of one day's three */
  combs: number;
  comb?: { date: DateStr; done: number[] };
  /** last round recorded (recording twice changes nothing) */
  lastId?: string;
}

export const emptyGrown = (): GrownStats => ({ days: 0, best: {}, skills: {}, combs: 0 });

const played = (s: GrownStats, today: DateStr): GrownStats => (s.lastDay === today ? s : { ...s, days: s.days + 1, lastDay: today });
export const bestKey = (run: Pick<Run, 'game' | 'topic'>): string => (run.game === 'sprint' ? `sprint:${run.topic}` : 'climb');

function keepBest(s: GrownStats, key: string, score: number): GrownStats {
  return score > (s.best[key] ?? 0) ? { ...s, best: { ...s.best, [key]: score } } : s;
}

const KEEP = 60;
export function recordRun(s: GrownStats, run: Run, today: DateStr): GrownStats {
  // a run left before the first answer is not a run
  if (s.lastId === run.id || !run.log.length) return s;
  const skills = { ...s.skills };
  for (const { q, right } of run.log) {
    const old = skills[q.skill] ?? { n: 0, right: 0 };
    const now = { n: old.n + 1, right: old.right + (right ? 1 : 0) };
    skills[q.skill] = now.n >= KEEP ? { n: Math.round(now.n / 2), right: Math.round(now.right / 2) } : now;
  }
  return { ...keepBest(played(s, today), bestKey(run), scoreOf(run)), skills, lastId: run.id };
}

export function recordGuess(s: GrownStats, id: string, points: number, today: DateStr): GrownStats {
  return s.lastId === id ? s : { ...keepBest(played(s, today), 'guess', points), lastId: id };
}

/** `i` is the comb of the day (0–2), or null for a practice comb. */
export function recordComb(s: GrownStats, id: string, i: number | null, today: DateStr): GrownStats {
  if (s.lastId === id) return s;
  const done = combsDone(s, today);
  if (i !== null && done.includes(i)) return { ...s, lastId: id };
  return { ...played(s, today), combs: s.combs + 1, lastId: id, ...(i === null ? {} : { comb: { date: today, done: [...done, i].sort() } }) };
}
export const combsDone = (s: GrownStats, today: DateStr): number[] => (s.comb?.date === today ? s.comb.done : []);

const ENOUGH = 8;
/** Skills that go well and skills worth another look, once there are enough answers to say so. */
export function strengths(s: GrownStats): { strong: Skill[]; grow: Skill[] } {
  const rate = (k: Skill) => { const x = s.skills[k]; return x && x.n >= ENOUGH ? x.right / x.n : null; };
  return { strong: SKILLS.filter((k) => (rate(k) ?? 0) >= 0.85), grow: SKILLS.filter((k) => (rate(k) ?? 1) < 0.7) };
}

/** Weaker skills come up more often, at most three times as much. */
export function weightsOf(s: GrownStats): Weights {
  return Object.fromEntries(SKILLS.map((k) => { const x = s.skills[k]; return [k, x && x.n >= 5 ? 1 + 2 * (1 - x.right / x.n) : 1.5]; }));
}

const count = (v: unknown, max = 100_000) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0);
const BEST_KEYS = ['climb', 'guess', 'sprint:all', ...SKILLS.map((k) => `sprint:${k}`)];

/** Results from a save or a backup file: keep only what is well formed. */
export function cleanGrown(raw: unknown, isDate: (d: unknown) => boolean): GrownStats | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const r = raw as Partial<GrownStats>;
  const best: Record<string, number> = {};
  for (const k of BEST_KEYS) { const v = count(r.best?.[k], k === 'guess' ? GUESS_QUESTIONS * GUESS_POINTS : undefined); if (v) best[k] = v; }
  const skills: GrownStats['skills'] = {};
  for (const k of SKILLS) { const n = count(r.skills?.[k]?.n, KEEP); if (n) skills[k] = { n, right: Math.min(n, count(r.skills?.[k]?.right)) }; }
  const done = Array.isArray(r.comb?.done) ? DAILY_STEPS.map((_, i) => i).filter((i) => r.comb!.done.includes(i)) : [];
  return {
    days: count(r.days), best, skills, combs: count(r.combs),
    ...(r.lang === 'en' || r.lang === 'ta' ? { lang: r.lang } : {}),
    ...(r.sound === false ? { sound: false } : {}),
    ...(isDate(r.lastDay) ? { lastDay: r.lastDay } : {}),
    ...(done.length && isDate(r.comb?.date) ? { comb: { date: r.comb!.date, done } } : {}),
    ...(typeof r.lastId === 'string' && r.lastId.length <= 80 ? { lastId: r.lastId } : {}),
  };
}
