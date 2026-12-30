import type { CategoryId } from '../engine/types';
import type { Profile, TierId, WorldId } from '../learning/types';
import { ASSESSMENT_ORDER, CATEGORIES, SUBSKILLS, type Category, type Subskill } from './curriculum';
import { ADVANCE_CATEGORIES, ADVANCE_SUBSKILLS } from './advance';

/**
 * A tier is a named set of topics with its own check-up order and chain of adventure worlds.
 * Ids are global (saves, reviews and backups always resolve); every *list* a child or parent
 * sees comes from the profile's tier, so topics never leak from one tier into another.
 */
export interface TierDef {
  id: TierId;
  nameKey: string;
  categories: Category[];
  subskills: Subskill[];
  assessmentOrder: CategoryId[];
  worlds: WorldId[];
}

export const TIERS: Record<TierId, TierDef> = {
  class1: {
    id: 'class1', nameKey: 'tier.class1', categories: CATEGORIES, subskills: SUBSKILLS, assessmentOrder: ASSESSMENT_ORDER,
    worlds: ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7'],
  },
  advance: {
    id: 'advance', nameKey: 'tier.advance', categories: ADVANCE_CATEGORIES, subskills: ADVANCE_SUBSKILLS, assessmentOrder: ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10'],
    worlds: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10'],
  },
};

/**
 * Which tiers this build offers. Production builds offer Class 1 only until the owner decides how
 * to publish Advance; set `VITE_TIERS=class1,advance` (npm run build:advance) to switch it on.
 */
export function parseTiers(raw: string | undefined, dev: boolean): TierId[] {
  const ids = (raw ?? (dev ? 'class1,advance' : 'class1')).split(',').map((s) => s.trim()).filter((s): s is TierId => s in TIERS);
  return ids.length ? [...new Set(ids)] : ['class1'];
}
export const ENABLED_TIERS: TierId[] = parseTiers(import.meta.env?.VITE_TIERS as string | undefined, !!import.meta.env?.DEV);

/** The profile's tier; a tier this build does not offer falls back to its first one (nothing is lost). */
export function tierOf(p: Pick<Profile, 'tier'>): TierDef {
  const id = p.tier && ENABLED_TIERS.includes(p.tier) ? p.tier : ENABLED_TIERS[0];
  return TIERS[id];
}
/** The chain of story worlds a world belongs to (empty for the bonus world). */
export function chainOf(world: WorldId): WorldId[] {
  return Object.values(TIERS).find((t) => t.worlds.includes(world))?.worlds ?? [];
}
