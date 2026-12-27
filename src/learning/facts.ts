import type { DateStr, Profile, Slot } from './types';
import type { Rng } from '../engine/rng';
import { generateQuestion, getTemplate } from '../engine/registry';
import { isIndependentEvidence } from './mastery';

/**
 * The Table Comb (Advance tier): 36 cells, one for each multiplication fact from 2 × 2 to 9 × 9.
 * 3 × 8 and 8 × 3 are the same cell. The first right answer makes a cell glow, a right answer on a
 * second day lights it for good. A cell never goes dark, and nothing here looks at speed.
 */
export const FACT_KEYS: string[] = [];
for (let b = 2; b <= 9; b++) for (let a = 2; a <= b; a++) FACT_KEYS.push(`${a}x${b}`);

export function factKey(x: number, y: number): string | null {
  const [a, b] = x <= y ? [x, y] : [y, x];
  return a >= 2 && b <= 9 && Number.isInteger(a) && Number.isInteger(b) ? `${a}x${b}` : null;
}
export const factOf = (key: string): [number, number] => key.split('x').map(Number) as [number, number];

/** 0 dark, 1 glowing (right once), 2 lit (right on two days) */
export function cellState(p: Pick<Profile, 'facts'>, key: string): 0 | 1 | 2 {
  return Math.min(2, p.facts?.[key]?.length ?? 0) as 0 | 1 | 2;
}
export const litCount = (p: Pick<Profile, 'facts'>) => FACT_KEYS.filter((k) => cellState(p, k) === 2).length;

/** Remember a right first answer. Only the first two different days matter; the same day counts once. */
export function recordFact<P extends Pick<Profile, 'facts'>>(p: P, x: number, y: number, date: DateStr): P {
  const key = factKey(x, y);
  if (!key) return p;
  const days = p.facts?.[key] ?? [];
  if (days.length >= 2 || days.includes(date)) return p;
  return { ...p, facts: { ...p.facts, [key]: [...days, date] } };
}

/** The fact a comb or seed-tray question practises, if any. */
export function factInQuestion(templateId: string, seed: number): [number, number] | null {
  if (!templateId.startsWith('a04-')) return null;
  const s = generateQuestion(templateId, seed).scene;
  return s.type === 'comb' && s.grid !== 'area' && factKey(s.rows, s.cells) ? [s.rows, s.cells] : null;
}

/** Light the cells earned in one session (own, first-try answers only). Safe to call twice. */
export function recordSessionFacts(p: Profile, sessionId: string): Profile {
  let out = p;
  for (const a of p.attempts) {
    if (a.sessionId !== sessionId || !a.firstCorrect || !isIndependentEvidence(a)) continue;
    const f = factInQuestion(a.templateId, a.seed);
    if (f) out = recordFact(out, f[0], f[1], a.date);
  }
  return out;
}

/** Friendlier tables first. */
const EASE = [2, 5, 3, 4, 6, 9, 8, 7];
const ease = (key: string) => factOf(key).reduce((s, n) => s + EASE.indexOf(n), 0);

/** What to practise next: cells that glow from an earlier day, then dark ones, easy tables first. */
export function factsToLight(p: Pick<Profile, 'facts'>, today: DateStr): string[] {
  const glowing = FACT_KEYS.filter((k) => cellState(p, k) === 1 && !p.facts![k].includes(today));
  const dark = FACT_KEYS.filter((k) => cellState(p, k) === 0).sort((a, b) => ease(a) - ease(b));
  return [...glowing, ...dark];
}

/** A question about exactly this fact (its rows and cells may be the other way round). */
export function slotForFact(rng: Rng, key: string): Slot {
  const [a, b] = factOf(key);
  const templateId = b <= 3 ? 'a04-e-fill' : a >= 7 ? 'a04-p-split' : 'a04-p-comb';
  const from = rng.int(1, 2 ** 30);
  for (let i = 0; i < 4000; i++) {
    const f = factInQuestion(templateId, from + i);
    if (f && factKey(f[0], f[1]) === key) return { templateId, seed: from + i, format: 'interactive', purpose: 'need', subskill: getTemplate(templateId).subskill };
  }
  return { templateId, seed: from, format: 'interactive', purpose: 'need', subskill: getTemplate(templateId).subskill };
}

/** A short round: a few facts to light, each with company from cells already lit. */
export function planFacts(rng: Rng, p: Pick<Profile, 'facts'>, today: DateStr, first?: string): Slot[] {
  const next = factsToLight(p, today).filter((k) => k !== first);
  const lit = rng.shuffle(FACT_KEYS.filter((k) => cellState(p, k) === 2));
  const keys = [...(first ? [first] : []), ...next.slice(0, first ? 3 : 4), ...lit.slice(0, 2)];
  return keys.slice(0, 6).map((k) => slotForFact(rng, k));
}

export function cleanFacts(raw: unknown, isDate: (d: unknown) => boolean): Profile['facts'] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, DateStr[]> = {};
  for (const k of FACT_KEYS) {
    const days = (raw as Record<string, unknown>)[k];
    if (Array.isArray(days)) out[k] = [...new Set(days.filter((d): d is DateStr => isDate(d)))].slice(0, 2);
  }
  return Object.fromEntries(Object.entries(out).filter(([, d]) => d.length));
}
