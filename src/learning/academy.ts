import type { CategoryId } from '../engine/types';
import type { Profile } from './types';
import { isSecure, type SkillEvidence } from './mastery';
import { ADVANCE_CATEGORIES, ADVANCE_SUBSKILLS } from '../curriculum/advance';
import { friendLevelOf } from '../adventure/levels';
import { TIERS } from '../curriculum/tiers';

/**
 * Bee Academy ranks (Advance tier): one per chapter, for real skill only. A rank needs every main
 * skill of the chapter to be secure on at least two different days, and the chapter's party level
 * finished. Never for time, days in a row or speed; once earned it is stored and never lost.
 */
export interface ChapterRank {
  category: CategoryId;
  /** main skills secure on two or more days / all main skills (extensions are never needed) */
  secure: number;
  total: number;
  partyDone: boolean;
  earned: boolean;
}

export const rankKey = (c: CategoryId) => `rank:${c}`;

export function chapterRank(p: Pick<Profile, 'adventure' | 'awarded'>, ev: Record<string, SkillEvidence>, category: CategoryId): ChapterRank {
  const main = ADVANCE_SUBSKILLS.filter((s) => s.category === category && s.source !== 'extension');
  const secure = main.filter((s) => isSecure(ev[s.id]) && ev[s.id].sessions >= 2).length;
  const world = TIERS.advance.worlds[ADVANCE_CATEGORIES.findIndex((c) => c.id === category)];
  const party = world && friendLevelOf(world);
  const partyDone = !!party && (p.adventure?.levels[party.id]?.stars ?? 0) >= 1;
  return { category, secure, total: main.length, partyDone, earned: p.awarded.includes(rankKey(category)) || (partyDone && secure === main.length) };
}

/** Store every rank that is earned now, so a later slip can never take it away. */
export function keepRanks(p: Profile, ev: Record<string, SkillEvidence>): Profile {
  const fresh = ADVANCE_CATEGORIES.map((c) => chapterRank(p, ev, c.id)).filter((r) => r.earned && !p.awarded.includes(rankKey(r.category)));
  return fresh.length ? { ...p, awarded: [...p.awarded, ...fresh.map((r) => rankKey(r.category))] } : p;
}
