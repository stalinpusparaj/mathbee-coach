import type { Attempt, DateStr, Profile, Slot } from './types';
import type { Rng } from '../engine/rng';
import { getTemplate } from '../engine/registry';
import { isIndependentEvidence } from './mastery';

/**
 * The Mistake Garden (Advance tier): a slip plants a seedling for that kind of question. A right
 * answer to a fresh twin question makes a bud, and one on a second day makes it bloom. Everything is
 * worked out from the recorded attempts, blooms are never taken back, and no count of mistakes is shown.
 */
export interface Seedling {
  templateId: string;
  subskill: string;
  /** 0 seedling, 1 bud */
  stage: 0 | 1;
  /** days with a right twin since the slip */
  days: DateStr[];
  since: DateStr;
}

/** At most this many are tended in one sitting. */
export const TEND_MAX = 5;

const isSlip = (a: Attempt) => !a.firstCorrect && (a.mode === 'mock' ? true : !a.skipped) && a.phase !== 'worked' && a.phase !== 'guided';

export function mistakeGarden(attempts: Attempt[]): { growing: Seedling[]; blooms: number } {
  const plants = new Map<string, Seedling>();
  let blooms = 0;
  for (const a of [...attempts].sort((x, y) => x.ts - y.ts)) {
    if (!a.category.startsWith('A')) continue;
    if (isSlip(a)) {
      plants.set(a.templateId, { templateId: a.templateId, subskill: a.subskill, stage: 0, days: [], since: a.date });
      continue;
    }
    const s = plants.get(a.templateId);
    if (!s || !a.firstCorrect || !isIndependentEvidence(a) || s.days.includes(a.date)) continue;
    const days = [...s.days, a.date];
    if (days.length >= 2) { plants.delete(a.templateId); blooms++; } else plants.set(a.templateId, { ...s, stage: 1, days });
  }
  return { growing: [...plants.values()], blooms };
}

/** Which to tend now: buds waiting for a second day first, then the oldest seedlings; not twice on one day. */
export function toTend(p: Pick<Profile, 'attempts'>, today: DateStr): Seedling[] {
  return mistakeGarden(p.attempts).growing.filter((s) => !s.days.includes(today))
    .sort((a, b) => b.stage - a.stage || (a.since < b.since ? -1 : a.since > b.since ? 1 : 0)).slice(0, TEND_MAX);
}

export function planSeedlings(rng: Rng, p: Pick<Profile, 'attempts'>, today: DateStr): Slot[] {
  return toTend(p, today).map((s) => ({ templateId: s.templateId, seed: rng.int(1, 2 ** 31 - 1), format: 'interactive', purpose: 'need', subskill: getTemplate(s.templateId).subskill }));
}
