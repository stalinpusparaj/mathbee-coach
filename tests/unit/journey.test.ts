import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { HOSTS, hostFor, hostOf, themeFor, platformPositions, worldWidth, cameraOffset, storyBeat, THEMES, WORLD_PALETTE, worldVars, type JourneyTheme } from '../../src/activities/journey';
import { CATEGORIES } from '../../src/curriculum/curriculum';
import { hasKey, t } from '../../src/i18n/i18n';
import { ADVANCE_WORLDS, WORLDS } from '../../src/adventure/levels';
import { ADVANCE_CATEGORIES } from '../../src/curriculum/advance';

describe('journey', () => {
  it('every topic has a world; mixed practice goes to the garden hive', () => {
    for (const c of CATEGORIES) expect(THEMES[themeFor([c.id])]).toBeDefined();
    expect(themeFor(['C01', 'C09'])).toBe('garden');
    expect(themeFor(['C09', 'C09'])).toBe('ice');
  });
  it('platforms move left to right and the goal is last', () => {
    for (const n of [1, 4, 8, 16]) {
      const p = platformPositions(n);
      expect(p).toHaveLength(n + 1);
      for (let i = 1; i < p.length; i++) expect(p[i].x).toBeGreaterThan(p[i - 1].x);
      expect(p[0].x).toBeGreaterThan(0);
      expect(p[n].x).toBeLessThan(1);
    }
  });
  it('the camera never scrolls past either end of the world', () => {
    for (const n of [3, 8, 16]) {
      const w = worldWidth(n);
      for (const q of platformPositions(n)) {
        const c = cameraOffset(q.x, w);
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThanOrEqual(w - 1 + 1e-9);
      }
    }
    expect(cameraOffset(0.9, 1)).toBe(0); // short sessions fit on one screen
  });
  it('story beats: intro at the start and a cheer halfway', () => {
    expect(storyBeat(0, 8)).toBe('intro');
    expect(storyBeat(4, 8)).toBe('mid');
    expect(storyBeat(3, 8)).toBeNull();
  });
  it('story text exists for every world in English and Tamil', () => {
    for (const th of Object.keys(THEMES)) {
      for (const lang of ['en', 'ta'] as const) {
        const intro = t({ k: `journey.intro.${th}`, p: { name: 'Mickey' } }, lang);
        expect(intro).toContain('Mickey');
        expect(t(`journey.end.${th}`, lang)).not.toBe(`journey.end.${th}`);
        expect(t(`friend.${th}`, lang)).not.toBe(`friend.${th}`);
      }
    }
  });
  it('the friend at the end of the path is the friend of that world, also where two worlds share scenery', () => {
    for (const w of ADVANCE_WORLDS) {
      const host = hostOf(w.id);
      expect(host ? HOSTS[host] : THEMES[w.theme].goal, w.id).toBe(w.friend);
      // practising the chapter leads to the same friend as its world
      const cat = ADVANCE_CATEGORIES[w.n - 1].id;
      expect(hostFor([cat]), cat).toBe(host);
      expect(themeFor([cat]), cat).toBe(w.theme);
    }
    for (const w of WORLDS) expect(hostOf(w.id), w.id).toBeUndefined();
    expect(hostFor(['A07', 'A08'])).toBeUndefined();
    expect(hostFor(['C03'])).toBeUndefined();
  });
  it('every sentence chosen by a Honey Academy world or chapter exists in English and Tamil', () => {
    const keys = ADVANCE_WORLDS.flatMap((w) => [
      `adv.world.${w.id}`, `adv.friend.${w.id}.intro`, `adv.friend.${w.id}.thanks`, `adv.friend.${w.id}.together`,
      `aflight.topic.${w.id}`, `aflight.intro.${w.id}`, `aflight.finish.${w.id}`,
      `sticker.world-friend-${w.id}`, `stickerDesc.world-friend-${w.id}`,
      `journey.intro.${hostOf(w.id) ?? w.theme}`, `journey.end.${hostOf(w.id) ?? w.theme}`,
      ...(hostOf(w.id) ? [`advui.friend.${w.id}`] : []),
    ]).concat(ADVANCE_CATEGORIES.flatMap((c) => [`cat.${c.id}`, `catGoal.${c.id}`, `rank.${c.id}`, `honeys.flower.${c.id}`]));
    for (const lang of ['en', 'ta'] as const) expect(keys.filter((k) => !hasKey(k, lang)), lang).toEqual([]);
  });
  it('each world has a palette, and the CSS world tokens match it', () => {
    const css = readFileSync('src/styles/features/adventure.css', 'utf8');
    for (const th of Object.keys(THEMES) as JourneyTheme[]) {
      expect(WORLD_PALETTE[th].accent).toMatch(/^#[0-9a-f]{6}$/);
      const rule = css.match(new RegExp(`\\[data-world='${th}'\\]\\s*\\{([^}]*)\\}`));
      expect(rule, th).not.toBeNull();
      for (const [k, v] of Object.entries(worldVars(th))) expect(rule![1], `${th} ${k}`).toContain(`${k}: ${v};`);
    }
  });
});
