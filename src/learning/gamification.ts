import type { CategoryId } from '../engine/types';
import type { Profile } from './types';
import { GARDEN_ITEMS } from '../curriculum/curriculum';
import { isIndependentEvidence } from './mastery';
import { ADVANCE_WORLDS, STORY_WORLDS, friendLevelOf } from '../adventure/levels';
import { tierOf } from '../curriculum/tiers';
import { FACT_KEYS, litCount } from './facts';
import { mistakeGarden } from './seedlings';
import { RECIPES } from './honey';

/**
 * Gamification that only ever goes up: garden levels from lifetime nectar and a sticker
 * book. No lives, no rankings, no streaks that can be lost, nothing for speed. All pure,
 * computed from recorded progress, so it can never be inflated by refreshing.
 */

// ---------- garden levels ----------
export const LEVELS = [
  { key: 'seed', at: 0, icon: '🌱' },
  { key: 'sprout', at: 5, icon: '🌿' },
  { key: 'bud', at: 15, icon: '🌷' },
  { key: 'flower', at: 30, icon: '🌸' },
  { key: 'blossom', at: 50, icon: '🌼' },
  { key: 'buzzy', at: 80, icon: '🐝' },
  { key: 'keeper', at: 120, icon: '🍯' },
  { key: 'star', at: 170, icon: '⭐' },
  { key: 'wizard', at: 230, icon: '🌈' },
  { key: 'master', at: 300, icon: '👑' },
] as const;

/** Nectar ever earned (spending on garden items never lowers it). */
export function lifetimeNectar(p: Pick<Profile, 'nectar' | 'garden'>): number {
  const spent = GARDEN_ITEMS.filter((g) => p.garden.includes(g.id)).reduce((s, g) => s + g.cost, 0);
  return p.nectar + spent;
}

export function levelFor(nectar: number) {
  let i = 0;
  for (let k = 0; k < LEVELS.length; k++) if (nectar >= LEVELS[k].at) i = k;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  return {
    index: i,
    key: cur.key,
    icon: cur.icon,
    nextAt: next?.at ?? null,
    progress: next ? (nectar - cur.at) / (next.at - cur.at) : 1,
  };
}

// ---------- stickers ----------
export interface Sticker { id: string; icon: string; earned: (p: Profile) => boolean }

const solvedOwn = (p: Profile) => p.attempts.filter((a) => isIndependentEvidence(a) && a.firstCorrect);
const inCat = (p: Profile, c: CategoryId) => solvedOwn(p).filter((a) => a.category === c).length;
const days = (p: Profile) => new Set(p.attempts.map((a) => a.date)).size;
/** An adventure level is finished (≥ 1 star = bloomed). Stars beyond the first never earn stickers. */
const bloomed = (p: Profile, levelId: string | undefined) => !!levelId && (p.adventure?.levels[levelId]?.stars ?? 0) >= 1;
const ICON_FRIEND: Record<string, string> = { w1: '🐰', w2: '🐸', w3: '🐿️', w4: '🐧', w5: '🦔', w6: '🦉', w7: '🐝', a1: '🏺', a2: '🧺', a3: '🛶', a4: '⬡', a5: '🗓️', a6: '🪙', a7: '🔷', a8: '⚖️', a9: '🍰', a10: '📊' };
/** Class 1 places a child has visited: topics of other tiers never fill these counts. */
const class1 = (cats: CategoryId[]) => new Set(cats.filter((c) => c.startsWith('C'))).size;

export const STICKERS: Sticker[] = [
  { id: 'first-correct', icon: '🌟', earned: (p) => solvedOwn(p).length >= 1 },
  { id: 'fixer', icon: '🔧', earned: (p) => p.attempts.some((a) => !a.firstCorrect && a.finalCorrect && !a.sawSolution) },
  { id: 'hint-hero', icon: '💡', earned: (p) => p.attempts.some((a) => a.hints > 0 && a.finalCorrect) },
  { id: 'ten-own', icon: '🐝', earned: (p) => solvedOwn(p).length >= 10 },
  { id: 'fifty-own', icon: '🏅', earned: (p) => solvedOwn(p).length >= 50 },
  { id: 'hundred-own', icon: '🏆', earned: (p) => solvedOwn(p).length >= 100 },
  { id: 'first-lesson', icon: '📖', earned: (p) => p.sessions.some((s) => s.mode === 'lesson' && s.completed) },
  { id: 'first-session', icon: '🎒', earned: (p) => p.sessions.some((s) => s.completed) },
  { id: 'explorer', icon: '🧭', earned: (p) => new Set(p.attempts.map((a) => a.category)).size >= 7 },
  { id: 'all-places', icon: '🗺️', earned: (p) => class1(p.attempts.map((a) => a.category)) >= 14 },
  { id: 'checkup', icon: '🩺', earned: (p) => class1(p.screened) >= 14 },
  { id: 'counter', icon: '🌼', earned: (p) => inCat(p, 'C01') >= 5 },
  { id: 'pair-maker', icon: '💐', earned: (p) => inCat(p, 'C07') >= 3 },
  { id: 'clock-reader', icon: '🕰️', earned: (p) => inCat(p, 'C12') >= 3 },
  { id: 'calendar-keeper', icon: '📅', earned: (p) => inCat(p, 'C13') >= 3 },
  { id: 'story-helper', icon: '📜', earned: (p) => inCat(p, 'C14') >= 3 },
  { id: 'worksheet-whiz', icon: '📝', earned: (p) => solvedOwn(p).filter((a) => a.format === 'plain').length >= 5 },
  { id: 'remember', icon: '🧠', earned: (p) => Object.values(p.reviews).some((r) => r.history.some((h) => h.pass)) },
  { id: 'gardener', icon: '🌳', earned: (p) => p.garden.length >= 3 },
  { id: 'three-days', icon: '☀️', earned: (p) => days(p) >= 3 },
  { id: 'seven-days', icon: '🌈', earned: (p) => days(p) >= 7 },
  // adventure: finishing earns these — never a perfect score
  { id: 'first-star', icon: '🌠', earned: (p) => Object.values(p.adventure?.levels ?? {}).some((l) => l.stars >= 1) },
  ...STORY_WORLDS.map((w) => ({ id: `world-friend-${w}`, icon: ICON_FRIEND[w], earned: (p: Profile) => bloomed(p, friendLevelOf(w)?.id) })),
  { id: 'adventurer', icon: '🎆', earned: (p) => STORY_WORLDS.every((w) => bloomed(p, friendLevelOf(w)?.id)) },
];

/** Stickers of the Advance tier: each world's friend, and all of them. */
export const ADVANCE_STICKERS: Sticker[] = [
  ...ADVANCE_WORLDS.map(({ id }) => ({ id: `world-friend-${id}`, icon: ICON_FRIEND[id], earned: (p: Profile) => bloomed(p, friendLevelOf(id)?.id) })),
  { id: 'half-comb', icon: '🔶', earned: (p) => litCount(p) >= 18 },
  { id: 'full-comb', icon: '🏵️', earned: (p) => litCount(p) >= FACT_KEYS.length },
  { id: 'seed-bloomer', icon: '🌺', earned: (p) => mistakeGarden(p.attempts).blooms >= 5 },
  { id: 'honey-cook', icon: '🍯', earned: (p) => (p.honeys?.length ?? 0) >= RECIPES.length },
  { id: 'academy-bee', icon: '🎓', earned: (p) => ADVANCE_WORLDS.every((w) => bloomed(p, friendLevelOf(w.id)?.id)) },
];
const ALL_STICKERS = [...STICKERS, ...ADVANCE_STICKERS];
/** needs Class 1 topics or worlds */
const CLASS1_STICKERS = new Set(['explorer', 'all-places', 'checkup', 'counter', 'pair-maker', 'clock-reader', 'calendar-keeper', 'story-helper', 'adventurer', ...STORY_WORLDS.map((w) => `world-friend-${w}`)]);

/** The sticker book of a profile: its tier's stickers, plus any earned in the other tier. */
export function stickersFor(p: Profile): Sticker[] {
  const other = tierOf(p).id === 'advance' ? (id: string) => CLASS1_STICKERS.has(id) : (id: string) => ADVANCE_STICKERS.some((s) => s.id === id);
  return ALL_STICKERS.filter((s) => !other(s.id) || s.earned(p));
}

export function earnedStickers(p: Profile): string[] {
  return ALL_STICKERS.filter((s) => s.earned(p)).map((s) => s.id);
}

/** Stickers earned but not yet shown to the child (announced once on the results screen). */
export function newStickers(p: Profile): string[] {
  const seen = new Set(p.stickersSeen ?? []);
  return earnedStickers(p).filter((id) => !seen.has(id));
}

/** Distinct days with practice — shown as "garden visits", never as a streak that breaks. */
export function gardenVisits(p: Profile): number {
  return days(p);
}

// ---------- cheers ----------
export const CHEERS_NAMED = 12;
export const CHEERS_PLAIN = 8;

/** Pick a cheer different from the previous one (deterministic from a seed). */
export function pickCheer(seed: number, previous: string | null, opts: { named: boolean; fixed: boolean }): string {
  if (opts.fixed) return opts.named ? `cheerFix.named.${(seed % 3) + 1}` : `cheerFix.${(seed % 3) + 1}`;
  const n = opts.named ? CHEERS_NAMED : CHEERS_PLAIN;
  const base = opts.named ? 'cheerName' : 'cheer';
  let k = (seed % n) + 1;
  if (`${base}.${k}` === previous) k = (k % n) + 1;
  return `${base}.${k}`;
}

/** Friendly display form of a nickname ("mickey" → "Mickey"). */
export function displayName(nickname: string): string {
  const n = nickname.trim();
  return n ? n.charAt(0).toLocaleUpperCase() + n.slice(1) : '';
}
