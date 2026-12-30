import type { CategoryId } from '../engine/types';
import type { Profile } from './types';
import { isIndependentEvidence } from './mastery';

/**
 * Honey recipes (Advance tier): three own right answers in a chapter on one day bring in that
 * chapter's flower, at most one a day. A recipe needs flowers from several chapters, so mixing
 * topics is the way to finish one. Recipes are fixed and always shown; nothing is random or spoils.
 */
export const FLOWER: Partial<Record<CategoryId, string>> = { A01: '🍀', A02: '🌼', A03: '🌿', A04: '🌻', A05: '🌺', A06: '🌹', A07: '🌸', A08: '🌷', A09: '🏵️', A10: '💮' };
export const FLOWER_NEEDS = 3;

export interface Recipe { id: string; needs: Partial<Record<CategoryId, number>>; colour: string }
export const RECIPES: Recipe[] = [
  { id: 'meadow', needs: { A01: 1, A02: 1 }, colour: '#f7c948' },
  { id: 'river', needs: { A02: 1, A03: 1 }, colour: '#f0b23a' },
  { id: 'sunny', needs: { A01: 1, A04: 1 }, colour: '#ffd24a' },
  { id: 'dawn', needs: { A05: 1, A06: 1 }, colour: '#ffcf87' },
  { id: 'mosaic', needs: { A04: 1, A07: 1 }, colour: '#e8b45c' },
  { id: 'mango', needs: { A06: 1, A08: 1 }, colour: '#ffb02e' },
  { id: 'bakery', needs: { A04: 1, A09: 1 }, colour: '#f2c078' },
  { id: 'lookout', needs: { A02: 1, A10: 1 }, colour: '#e6c65a' },
  { id: 'evening', needs: { A01: 1, A02: 1, A03: 1 }, colour: '#d98a1f' },
  { id: 'market', needs: { A02: 1, A03: 1, A04: 1 }, colour: '#c9751a' },
  { id: 'forest', needs: { A01: 2, A03: 1, A04: 1 }, colour: '#8a5a2b' },
  { id: 'festival', needs: { A01: 1, A02: 2, A03: 2, A04: 1 }, colour: '#e79a2b' },
  { id: 'rainbow', needs: { A01: 1, A02: 1, A03: 1, A04: 1, A05: 1, A06: 1, A07: 1, A08: 1, A09: 1, A10: 1 }, colour: '#e9a0a0' },
  { id: 'royal', needs: { A01: 2, A02: 2, A03: 2, A04: 2 }, colour: '#b9860b' },
];

/** Flowers ever brought in, per chapter. */
export function flowersFound(p: Pick<Profile, 'attempts'>): Partial<Record<CategoryId, number>> {
  const perDay = new Map<string, number>();
  for (const a of p.attempts) {
    if (!FLOWER[a.category] || !a.firstCorrect || !isIndependentEvidence(a)) continue;
    const k = `${a.category}|${a.date}`;
    perDay.set(k, (perDay.get(k) ?? 0) + 1);
  }
  const out: Partial<Record<CategoryId, number>> = {};
  for (const [k, n] of perDay) if (n >= FLOWER_NEEDS) { const c = k.slice(0, 3) as CategoryId; out[c] = (out[c] ?? 0) + 1; }
  return out;
}

/** Flowers still in the basket (found, minus those stirred into finished honeys). */
export function flowersLeft(p: Pick<Profile, 'attempts' | 'honeys'>): Partial<Record<CategoryId, number>> {
  const left = { ...flowersFound(p) };
  for (const id of p.honeys ?? []) for (const [c, n] of Object.entries(RECIPES.find((r) => r.id === id)?.needs ?? {})) left[c as CategoryId] = Math.max(0, (left[c as CategoryId] ?? 0) - n!);
  return left;
}

export function canMake(p: Pick<Profile, 'attempts' | 'honeys'>, r: Recipe): boolean {
  if (p.honeys?.includes(r.id)) return false;
  const left = flowersLeft(p);
  return Object.entries(r.needs).every(([c, n]) => (left[c as CategoryId] ?? 0) >= n!);
}

export function makeHoney(p: Profile, id: string): Profile {
  const r = RECIPES.find((x) => x.id === id);
  return r && canMake(p, r) ? { ...p, honeys: [...(p.honeys ?? []), id] } : p;
}

export const cleanHoneys = (raw: unknown): string[] | undefined => (Array.isArray(raw) ? RECIPES.map((r) => r.id).filter((id) => raw.includes(id)) : undefined);
