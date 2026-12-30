import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { TEMPLATES, generateQuestion, getTemplate, templatesFor, templatesForSubskill } from '../../src/engine/registry';
import { validateQuestion } from '../../src/engine/validate';
import { checkAnswer } from '../../src/engine/check';
import { createRng } from '../../src/engine/rng';
import { STAGES, type AnswerSpec, type CategoryId, type QuestionInstance, type Response } from '../../src/engine/types';
import { addWithoutCarry, borrows, carries, digitsOf, fromDigits, smallerFromLarger } from '../../src/engine/math';
import { ALL_SUBSKILLS, CATEGORIES, SUBSKILL_BY_ID } from '../../src/curriculum/curriculum';
import { ADVANCE_CATEGORIES, ADVANCE_SUBSKILLS } from '../../src/curriculum/advance';
import { TIERS, parseTiers, tierOf } from '../../src/curriculum/tiers';
import { ADVANCE_LEVELS, LEVEL_BY_ID, friendLevelOf, isExtLevel, levelsOf } from '../../src/adventure/levels';
import { nextLevelId, worldSummaries } from '../../src/adventure/progress';
import { planAdventureLevel } from '../../src/adventure/planner';
import { planAssessment, planDaily, planWorksheet } from '../../src/learning/planner';
import { evaluateAll } from '../../src/learning/mastery';
import { chapterRank, keepRanks, rankKey } from '../../src/learning/academy';
import { ADVANCE_STICKERS, STICKERS, earnedStickers, stickersFor } from '../../src/learning/gamification';
import { buildReport } from '../../src/report/parentReport';
import { createMock, genericConfig } from '../../src/mock/mockEngine';
import { migrate, newProfile } from '../../src/persistence/schema';
import { hasKey, t } from '../../src/i18n/i18n';
import { numberName } from '../../src/i18n/numberNames';
import { SceneView } from '../../src/activities/SceneView';
import { SOLUTION } from '../../src/activities/sceneTypes';
import { hasSprite } from '../../src/assets/manifest';
import type { Attempt, Profile } from '../../src/learning/types';

const TODAY = '2026-12-27';
const CATS = ADVANCE_CATEGORIES.map((c) => c.id);
const SEEDS = Array.from({ length: 60 }, (_, i) => i * 7919 + 13);
const many = (id: string, n = 150): QuestionInstance[] => Array.from({ length: n }, (_, i) => generateQuestion(id, i * 31 + 1));
const adv = (over: Partial<Profile> = {}): Profile => ({ ...newProfile('p1', 'bee', 'Ila', 'en', TODAY, 'advance'), ...over });
const class1 = (over: Partial<Profile> = {}): Profile => ({ ...newProfile('p1', 'bee', 'Ila', 'en', TODAY), ...over });

function correctResponse(a: AnswerSpec): Response {
  switch (a.kind) {
    case 'number': return { kind: 'number', value: a.value };
    case 'choice': return { kind: 'choice', value: a.value };
    case 'order': return { kind: 'order', value: [...a.value] };
    case 'fields': return { kind: 'fields', values: Object.fromEntries(a.fields.map((f) => [f.id, f.value])) };
    case 'time': return { kind: 'time', h: a.h, m: a.m };
  }
}

describe('place-value maths', () => {
  it('splits, joins and counts carries and borrows', () => {
    expect(digitsOf(3047)).toEqual({ th: 3, h: 0, t: 4, o: 7 });
    expect(fromDigits({ th: 3, t: 4, o: 7 })).toBe(3047);
    expect([carries(38, 27), carries(324, 253), carries(368, 275), carries(999, 1)]).toEqual([1, 0, 2, 3]);
    expect([borrows(76, 43), borrows(63, 28), borrows(502, 347), borrows(600, 238)]).toEqual([0, 1, 2, 2]);
    expect(addWithoutCarry(38, 27)).toBe(55);
    expect(smallerFromLarger(63, 28)).toBe(45);
  });
});

describe('number names', () => {
  it('English, with "and" before the last part', () => {
    expect([0, 13, 40, 85, 100, 342, 507, 1000, 1005, 3047, 9999].map((n) => numberName(n, 'en'))).toEqual([
      'zero', 'thirteen', 'forty', 'eighty-five', 'one hundred', 'three hundred and forty-two', 'five hundred and seven', 'one thousand', 'one thousand and five',
      'three thousand and forty-seven', 'nine thousand nine hundred and ninety-nine']);
  });
  it('Tamil, with the joining forms and the irregular 90 and 900', () => {
    expect([90, 95, 100, 342, 900, 999, 1000, 2015].map((n) => numberName(n, 'ta'))).toEqual([
      'தொண்ணூறு', 'தொண்ணூற்று ஐந்து', 'நூறு', 'முந்நூற்று நாற்பத்து இரண்டு', 'தொள்ளாயிரம்', 'தொள்ளாயிரத்து தொண்ணூற்று ஒன்பது', 'ஆயிரம்', 'இரண்டாயிரத்து பதினைந்து']);
  });
  it('every name from 0 to 9,999 is different in both languages', () => {
    for (const lang of ['en', 'ta'] as const) expect(new Set(Array.from({ length: 10000 }, (_, n) => numberName(n, lang))).size).toBe(10000);
  });
});

describe('Advance questions', () => {
  for (const c of CATS) for (const s of STAGES) {
    it(`${c} ${s}: ≥3 templates, valid over ${SEEDS.length} seeds`, () => {
      const ts = templatesFor(c, s);
      expect(ts.length).toBeGreaterThanOrEqual(3);
      for (const tpl of ts) {
        const seen = new Set<string>();
        for (const seed of SEEDS) {
          const q = generateQuestion(tpl.id, seed);
          expect(validateQuestion(q), `${tpl.id} seed ${seed}`).toEqual([]);
          expect(checkAnswer(q.answer, correctResponse(q.answer))).toBe(true);
          expect(q.hints.length).toBeGreaterThan(0);
          if (q.answer.kind === 'choice') expect(q.answer.options.length, tpl.id).toBeGreaterThanOrEqual(3);
          seen.add(JSON.stringify([q.scene, q.answer]));
        }
        expect(seen.size, `${tpl.id} variety`).toBeGreaterThan(10);
      }
    });
  }
  it('the generators hardly ever fall back to a retry (each seed is its own question)', () => {
    for (const c of CATS) for (const tpl of templatesFor(c)) expect(new Set(SEEDS.map((s) => JSON.stringify(generateQuestion(tpl.id, s).scene))).size, tpl.id).toBeGreaterThan(8);
  });
  it('regrouping appears only where it is taught', () => {
    for (const q of many('a02-p-plain3')) if (q.scene.type === 'columns') expect(carries(q.scene.a, q.scene.b)).toBe(0);
    for (const q of many('a02-e-pour')) if (q.scene.type === 'columns') expect(carries(q.scene.a, q.scene.b)).toBe(1);
    for (const q of many('a03-e-plain')) if (q.scene.type === 'columns') expect(borrows(q.scene.a, q.scene.b)).toBe(0);
    for (const q of many('a03-p-zero')) if (q.scene.type === 'columns') { expect(digitsOf(q.scene.a).t).toBe(0); expect(borrows(q.scene.a, q.scene.b)).toBe(2); }
  });
  it('core numbers stay below 1,000; only the extension uses boxes of 1,000', () => {
    for (const tpl of ['a01-p-build', 'a01-p-read', 'a01-a-numeral']) for (const q of many(tpl)) if (q.scene.type === 'honey') expect(q.scene.n).toBeLessThan(1000);
    for (const q of many('a01-a-build4')) if (q.scene.type === 'honey') expect(q.scene.n).toBeGreaterThanOrEqual(1000);
    expect(SUBSKILL_BY_ID['A01.place4'].source).toBe('extension');
  });
  it('story pictures: one fits, and the two part–whole pictures are never offered together', () => {
    for (const id of ['a02-a-join', 'a02-a-start', 'a03-a-left', 'a03-a-part', 'a03-a-compare', 'a04-a-groups', 'a04-a-money', 'a06-p-less', 'a06-p-short', 'a06-a-one', 'a06-a-price']) for (const q of many(id, 60)) {
      if (q.scene.type !== 'strips') throw new Error(id);
      expect(q.scene.options).toHaveLength(3);
      expect(q.scene.options.includes('join') && q.scene.options.includes('take')).toBe(false);
    }
  });
  it('words are never the clue: "left" and "more" also appear in adding stories, "more" in subtracting ones', () => {
    expect(t('a02.story.stamps', 'en')).toMatch(/left/);
    expect(t('a02.story.shells', 'en')).toMatch(/more/);
    expect(t('a03.story.beads', 'en')).toMatch(/more/);
  });
  it('the typical slips are recognised', () => {
    const q = many('a03-e-borrow', 1)[0];
    if (q.scene.type !== 'columns') throw new Error();
    const d = getTemplate('a03-e-borrow').diagnose!;
    expect(d(q, { kind: 'number', value: smallerFromLarger(q.scene.a, q.scene.b) })).toBe('smaller-from-larger');
    expect(d(q, { kind: 'number', value: q.scene.a + q.scene.b })).toBe('wrong-operation');
    const c = many('a04-p-comb', 1)[0];
    if (c.scene.type !== 'comb') throw new Error();
    expect(getTemplate('a04-p-comb').diagnose!(c, { kind: 'number', value: c.scene.rows + c.scene.cells })).toBe('added-not-multiplied');
  });
});

describe('content integrity (both tiers)', () => {
  it('every subskill has a template, and every template a matching subskill', () => {
    for (const s of ALL_SUBSKILLS) expect(templatesForSubskill(s.id).length, s.id).toBeGreaterThan(0);
    for (const tpl of TEMPLATES) {
      const s = SUBSKILL_BY_ID[tpl.subskill];
      expect(s, tpl.id).toBeDefined();
      expect([s.category, s.stage], tpl.id).toEqual([tpl.category, tpl.stage]);
    }
  });
  it('every Advance subskill can reach "retained" (two templates) and matches its templates\' source', () => {
    for (const s of ADVANCE_SUBSKILLS) {
      expect(templatesForSubskill(s.id).length, s.id).toBeGreaterThanOrEqual(2);
      for (const tpl of templatesForSubskill(s.id)) expect(tpl.source, tpl.id).toBe(s.source);
      for (const p of s.prereq ?? []) expect(SUBSKILL_BY_ID[p], `${s.id} → ${p}`).toBeDefined();
    }
  });
  it('every error tag a wrong answer can produce has words for the child and the parent', () => {
    const tags = new Set<string>();
    for (const tpl of TEMPLATES) for (let s = 1; s <= 12; s++) {
      const q = generateQuestion(tpl.id, s * 101);
      const a = q.answer;
      const wrongs = a.kind === 'choice' ? a.options.filter((o) => o.id !== a.value).map((o) => ({ kind: 'choice' as const, value: o.id }))
        : a.kind === 'number' ? [1, -1, 10, -10, 100].map((d) => ({ kind: 'number' as const, value: Math.max(0, a.value + d) })) : [];
      for (const r of wrongs) { const tag = tpl.diagnose?.(q, r); if (tag) tags.add(tag); }
    }
    for (const tag of [...tags, 'digit-not-value', 'zero-place', 'smaller-from-larger', 'one-group-off', 'added-not-multiplied', 'compared-last-digit']) {
      if (tag === 'no-answer') continue;
      expect(hasKey(`fb.tag.${tag}`, 'en'), tag).toBe(true);
      expect(hasKey(`fb.tag.${tag}`, 'ta'), tag).toBe(true);
      expect(hasKey(`tag.${tag}`, 'en'), tag).toBe(true);
    }
  });
  it('the tier has its own art: honey kit in two tones, chapter icons, world paintings', () => {
    for (const u of ['o', 't', 'h', 'th']) for (const tone of ['a', 'b']) expect(hasSprite(`honey_${u}_${tone}`)).toBe(true);
    for (const c of ADVANCE_CATEGORIES) expect(hasSprite(c.icon), c.icon).toBe(true);
    for (const w of TIERS.advance.worlds) expect(hasSprite(`world_${w}`), w).toBe(true);
  });
  it('every Advance scene renders in every format and in its solution', () => {
    for (const c of CATS) for (const tpl of templatesFor(c)) for (const [interactive, reveal, bw] of [[true, 0, false], [true, 2, false], [false, 0, true], [false, SOLUTION, false]] as const) {
      const q = generateQuestion(tpl.id, 7);
      const html = renderToStaticMarkup(createElement(SceneView, { q, work: {}, setWork: () => {}, setResponse: () => {}, interactive, reveal, bw }));
      expect(html, tpl.id).toContain('scene');
      expect(html, tpl.id).not.toMatch(/NaN|undefined/);
    }
  });
});

describe('Advance adventure', () => {
  it('ten worlds, 5–8 questions a level, friend last, titles and friend lines in both languages', () => {
    expect(TIERS.advance.worlds.map((w) => levelsOf(w).length)).toEqual([17, 14, 15, 16, 13, 13, 14, 16, 16, 15]);
    for (const l of ADVANCE_LEVELS) {
      expect(l.questions).toBeGreaterThanOrEqual(5);
      expect(l.questions).toBeLessThanOrEqual(8);
      expect(isExtLevel(l), l.id).toBe(false); // extension levels always have a fallback
      for (const lang of ['en', 'ta'] as const) expect(hasKey(l.titleKey, lang), l.id).toBe(true);
    }
    for (const w of TIERS.advance.worlds) {
      expect(friendLevelOf(w)?.id).toBe(levelsOf(w).at(-1)!.id);
      for (const k of [`adv.world.${w}`, `advui.friend.${w}`, `adv.friend.${w}.intro`, `adv.friend.${w}.thanks`, `adv.friend.${w}.together`, `sticker.world-friend-${w}`, `stickerDesc.world-friend-${w}`]) {
        for (const lang of ['en', 'ta'] as const) expect(hasKey(k, lang), k).toBe(true);
      }
    }
  });
  it('every Advance template is played somewhere, and every level can be planned', () => {
    const used = new Set(ADVANCE_LEVELS.flatMap((l) => l.templates));
    for (const c of CATS) for (const tpl of templatesFor(c)) expect(used.has(tpl.id), tpl.id).toBe(true);
    for (const l of ADVANCE_LEVELS) for (const showExtensions of [true, false]) {
      const p = adv();
      p.settings.showExtensions = showExtensions;
      expect(planAdventureLevel(createRng(5), p, l, TODAY)).toHaveLength(l.questions);
    }
  });
  it('an Advance player starts at a1-01 without playing Class 1, and only sees Advance worlds', () => {
    const p = adv();
    expect(nextLevelId(p, evaluateAll([], p.settings.mastery))).toBe('a1-01');
    expect(worldSummaries(p, evaluateAll([], p.settings.mastery)).map((w) => w.world)).toEqual(['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10']);
  });
});

describe('tiers never mix', () => {
  const cats = (ids: string[]) => new Set(ids.map((s) => SUBSKILL_BY_ID[s].category[0]));
  it('check-up, daily practice, worksheets, tests and the report stay in the profile\'s tier', () => {
    for (const [p, letter] of [[class1(), 'C'], [adv(), 'A']] as const) {
      const tier = tierOf(p);
      for (let s = 1; s <= 25; s++) {
        const rng = createRng(s);
        expect([...cats(planAssessment(rng, p).map((x) => x.subskill))]).toEqual([letter]);
        expect([...cats(planDaily(rng, p, TODAY).map((x) => x.subskill))]).toEqual([letter]);
        expect([...cats(planWorksheet(rng, p, tier.categories.map((c) => c.id), 8).map((x) => x.subskill))]).toEqual([letter]);
        const mock = createMock(rng, 'm', genericConfig(tier.categories.map((c) => c.id) as CategoryId[], 20), 0);
        expect([...new Set(mock.questions.map((q) => q.templateId[0].toUpperCase()))]).toEqual([letter]);
      }
      const r = buildReport(p, TODAY);
      expect(r.categories.map((c) => c.category)).toEqual(tier.categories.map((c) => c.id));
      expect(Object.values(r.totals).reduce((x, y) => x + y, 0)).toBe(tier.subskills.length);
      expect(r.home.tryAtHome.every((h) => h.category[0] === letter)).toBe(true);
    }
  });
  it('the Class 1 lists hold no Advance topics', () => {
    expect(CATEGORIES.every((c) => c.id.startsWith('C'))).toBe(true);
    expect(TIERS.class1.worlds).toEqual(['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7']);
  });
  it('a build offers Class 1 only unless it is asked for more', () => {
    expect(parseTiers(undefined, false)).toEqual(['class1']);
    expect(parseTiers('class1,advance', false)).toEqual(['class1', 'advance']);
    expect(parseTiers('nonsense', false)).toEqual(['class1']);
  });
  it('saves from 1.0.0 (no tier) load as Class 1, and nothing is lost by switching', () => {
    const old = class1({ nectar: 12, garden: ['chair'] }) as Partial<Profile>;
    delete old.tier;
    const p = migrate({ schemaVersion: 1, profiles: [old], activeProfileId: 'p1' }).profiles[0];
    expect([p.tier, p.nectar, p.garden]).toEqual(['class1', 12, ['chair']]);
    expect(migrate({ schemaVersion: 1, profiles: [{ ...p, tier: 'bogus' }], activeProfileId: 'p1' }).profiles[0].tier).toBe('class1');
  });
  it('sticker books: Class 1 is unchanged, Advance has its own, earned ones always show', () => {
    expect(stickersFor(class1())).toEqual(STICKERS);
    const ids = stickersFor(adv()).map((s) => s.id);
    for (const s of ADVANCE_STICKERS) expect(ids).toContain(s.id);
    expect(ids).not.toContain('all-places');
    const both = adv({ adventure: { version: 1, friendsCelebrated: [], lastLevelId: null, levels: { 'w1-12': { stars: 1, bestPetals: 1, maxPetals: 2, plays: 1, firstClearedOn: TODAY, lastPlayedOn: TODAY } } } });
    expect(earnedStickers(both)).toContain('world-friend-w1');
    expect(stickersFor(both).map((s) => s.id)).toContain('world-friend-w1');
    // Advance topics never fill the Class 1 "all places" count
    expect(earnedStickers(adv({ screened: ['C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'C10', 'A01', 'A02', 'A03', 'A04'] }))).not.toContain('checkup');
  });
});

describe('Bee Academy ranks', () => {
  const attempt = (subskill: string, date: string, i: number): Attempt => {
    const ts = templatesForSubskill(subskill);
    const tpl = ts[i % ts.length];
    return { id: `${subskill}${date}${i}`, sessionId: `s${date}`, slot: i, date, ts: Date.parse(date) + i, templateId: tpl.id, seed: i, category: tpl.category, stage: tpl.stage, subskill, format: 'interactive', mode: 'adventure', purpose: 'need',
      independent: true, firstCorrect: true, finalCorrect: true, retries: 0, hints: 0, sawSolution: false, skipped: false, activeMs: 9000, interruptions: 0, unannounced: false };
  };
  const main = ADVANCE_SUBSKILLS.filter((s) => s.category === 'A04' && s.source !== 'extension');
  const work = (days: string[]) => days.flatMap((d) => main.flatMap((s) => [0, 1, 2, 3].map((i) => attempt(s.id, d, i))));
  const party = { version: 1 as const, friendsCelebrated: [], lastLevelId: null, levels: { 'a4-13': { stars: 1 as const, bestPetals: 8, maxPetals: 16, plays: 1, firstClearedOn: TODAY, lastPlayedOn: TODAY } } };
  it('needs every main skill on two days and the party level, and is then kept for good', () => {
    const ev = (p: Profile) => evaluateAll(p.attempts, p.settings.mastery);
    const oneDay = adv({ attempts: work(['2026-12-20']), adventure: party });
    expect(chapterRank(oneDay, ev(oneDay), 'A04').earned).toBe(false);
    const noParty = adv({ attempts: work(['2026-12-20', '2026-12-22']) });
    expect(chapterRank(noParty, ev(noParty), 'A04')).toMatchObject({ secure: main.length, total: main.length, partyDone: false, earned: false });
    const done = adv({ attempts: work(['2026-12-20', '2026-12-22']), adventure: party });
    const kept = keepRanks(done, ev(done));
    expect(kept.awarded).toContain(rankKey('A04'));
    expect(keepRanks(kept, ev(kept))).toBe(kept);
    expect(chapterRank({ ...kept, attempts: [] } as Profile, evaluateAll([], kept.settings.mastery), 'A04').earned).toBe(true);
    expect([LEVEL_BY_ID['a4-13'].kind, LEVEL_BY_ID['a6-13'].kind, LEVEL_BY_ID['a7-14'].kind, LEVEL_BY_ID['a8-16'].kind, LEVEL_BY_ID['a9-16'].kind, LEVEL_BY_ID['a10-15'].kind]).toEqual(['friend', 'friend', 'friend', 'friend', 'friend', 'finale']);
    // a level takes its world from the part of its id before the dash: a10-01 is not in world a1
    expect([LEVEL_BY_ID['a10-01'].world, LEVEL_BY_ID['a1-01'].world, LEVEL_BY_ID['bonus-01'].world]).toEqual(['a10', 'a1', 'bonus']);
  });
});
