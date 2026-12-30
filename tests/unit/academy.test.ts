import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { createRng } from '../../src/engine/rng';
import { generateQuestion, getTemplate, templatesFor } from '../../src/engine/registry';
import { FACT_KEYS, cellState, cleanFacts, factInQuestion, factKey, factOf, factsToLight, litCount, planFacts, recordFact, recordSessionFacts, slotForFact } from '../../src/learning/facts';
import { mistakeGarden, planSeedlings, toTend } from '../../src/learning/seedlings';
import { FLOWER, RECIPES, canMake, cleanHoneys, flowersFound, flowersLeft, makeHoney } from '../../src/learning/honey';
import { CHALLENGE_QUESTIONS, PAPER_TOPICS, bestBefore, challengeOpen, createChallenge, paperMix } from '../../src/mock/challenge';
import { scoreMock } from '../../src/mock/mockEngine';
import { ADVANCE_SKILLS, advanceFlightQuestion, advanceFlightRun, isAdvanceWorld } from '../../src/flight/advance';
import { cleanFlightStats, flightWorldSummary, recordRun } from '../../src/flight/rewards';
import { ADVANCE_LEVELS } from '../../src/adventure/levels';
import { migrate, newProfile } from '../../src/persistence/schema';
import { earnedStickers } from '../../src/learning/gamification';
import { isValidDateStr } from '../../src/learning/dates';
import { hasKey, t } from '../../src/i18n/i18n';
import { SceneView, handsBusy } from '../../src/activities/SceneView';
import type { Attempt, MockResult, Profile } from '../../src/learning/types';

const D = ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04'];
const adv = (over: Partial<Profile> = {}): Profile => ({ ...newProfile('p1', 'bee', 'Ila', 'en', D[0], 'advance'), ...over });
let n = 0;
const attempt = (templateId: string, date: string, ok: boolean, over: Partial<Attempt> = {}): Attempt => {
  const tpl = getTemplate(templateId);
  n++;
  return { id: `x${n}`, sessionId: `s${date}`, slot: n, date, ts: Date.parse(date) + n, templateId, seed: n, category: tpl.category, stage: tpl.stage, subskill: tpl.subskill, format: 'interactive', mode: 'practice', purpose: 'need',
    independent: true, firstCorrect: ok, finalCorrect: true, retries: ok ? 0 : 1, hints: 0, sawSolution: false, skipped: false, activeMs: 9000, interruptions: 0, unannounced: false, ...over };
};

describe('Table Comb', () => {
  it('has one cell for each of the 36 facts from 2 × 2 to 9 × 9, either way round', () => {
    expect(FACT_KEYS).toHaveLength(36);
    expect(new Set(FACT_KEYS).size).toBe(36);
    expect(factKey(8, 3)).toBe('3x8');
    expect([factKey(1, 5), factKey(3, 10), factKey(2, 2)]).toEqual([null, null, '2x2']);
  });
  it('glows on the first day, is lit on the second, and never goes dark or counts one day twice', () => {
    let p = adv();
    p = recordFact(p, 3, 8, D[0]);
    p = recordFact(p, 8, 3, D[0]);
    expect(cellState(p, '3x8')).toBe(1);
    p = recordFact(p, 8, 3, D[1]);
    expect([cellState(p, '3x8'), litCount(p)]).toEqual([2, 1]);
    expect(recordFact(p, 3, 8, D[2])).toBe(p);
    expect(recordFact(p, 1, 8, D[2])).toBe(p);
  });
  it('lights cells from own first-try answers in a session only, and doing it twice changes nothing', () => {
    const slot = slotForFact(createRng(3), '4x7');
    const mk = (over: Partial<Attempt>) => adv({ attempts: [{ ...attempt(slot.templateId, D[0], true), seed: slot.seed, sessionId: 's1', ...over }] });
    const good = recordSessionFacts(mk({}), 's1');
    expect(cellState(good, '4x7')).toBe(1);
    expect(recordSessionFacts(good, 's1')).toBe(good);
    expect(recordSessionFacts(mk({ firstCorrect: false }), 's1').facts).toBeUndefined();
    expect(recordSessionFacts(mk({ independent: false }), 's1').facts).toBeUndefined();
  });
  it('can ask for every single fact', () => {
    for (const k of FACT_KEYS) {
      const s = slotForFact(createRng(7), k);
      const f = factInQuestion(s.templateId, s.seed);
      expect(f && factKey(f[0], f[1]), k).toBe(k);
    }
  });
  it('a round starts with the chosen cell; glowing cells from an earlier day come before dark ones', () => {
    const p = recordFact(recordFact(adv(), 7, 8, D[0]), 2, 2, D[1]);
    expect(factsToLight(p, D[1])[0]).toBe('7x8');
    expect(factsToLight(p, D[1])).not.toContain('2x2');
    const plan = planFacts(createRng(1), p, D[1], '6x9');
    const [a, b] = factInQuestion(plan[0].templateId, plan[0].seed)!;
    expect(factKey(a, b)).toBe('6x9');
    const all = adv({ facts: Object.fromEntries(FACT_KEYS.map((k) => [k, [D[0], D[1]]])) });
    expect(planFacts(createRng(1), all, D[2]).length).toBeGreaterThan(0);
    expect(earnedStickers(all)).toEqual(expect.arrayContaining(['half-comb', 'full-comb']));
  });
  it('cleans untrusted saves', () => {
    expect(cleanFacts({ '3x8': [D[0], D[0], 'junk', D[1], D[2]], '99x1': [D[0]], '2x2': 'no' }, (d) => isValidDateStr(d as string))).toEqual({ '3x8': [D[0], D[1]] });
    expect(cleanFacts('x', () => true)).toBeUndefined();
  });
});

describe('Mistake Garden', () => {
  it('a slip plants, a right twin buds, a right twin on another day blooms', () => {
    const slip = attempt('a02-e-pour', D[0], false);
    expect(mistakeGarden([slip]).growing).toMatchObject([{ templateId: 'a02-e-pour', stage: 0 }]);
    const bud = [slip, attempt('a02-e-pour', D[1], true), attempt('a02-e-pour', D[1], true)];
    expect(mistakeGarden(bud)).toMatchObject({ growing: [{ stage: 1 }], blooms: 0 });
    expect(toTend({ attempts: bud }, D[1])).toEqual([]); // rests until another day
    expect(toTend({ attempts: bud }, D[2])).toHaveLength(1);
    expect(mistakeGarden([...bud, attempt('a02-e-pour', D[2], true)])).toEqual({ growing: [], blooms: 1 });
  });
  it('a later slip plants again but never takes a bloom back; helped answers do not count', () => {
    const story = [attempt('a02-e-pour', D[0], false), attempt('a02-e-pour', D[1], true), attempt('a02-e-pour', D[2], true), attempt('a02-e-pour', D[3], false)];
    expect(mistakeGarden(story)).toMatchObject({ blooms: 1, growing: [{ stage: 0 }] });
    expect(mistakeGarden([attempt('a02-e-pour', D[0], false), attempt('a02-e-pour', D[1], true, { independent: false })]).growing[0].stage).toBe(0);
  });
  it('Class 1 slips and lesson steps plant nothing; missed paper questions do', () => {
    expect(mistakeGarden([attempt('c08-p-tenframe', D[0], false), attempt('a02-e-pour', D[0], false, { phase: 'guided' })]).growing).toEqual([]);
    expect(mistakeGarden([attempt('a02-e-pour', D[0], false, { mode: 'mock', skipped: true })]).growing).toHaveLength(1);
  });
  it('waters at most five at a time', () => {
    const p = { attempts: templatesFor('A01').slice(0, 9).map((x) => attempt(x.id, D[0], false)) };
    expect(planSeedlings(createRng(1), p, D[1])).toHaveLength(5);
  });
});

describe('Honey Kitchen', () => {
  const day = (tpl: string, date: string, k = 3) => Array.from({ length: k }, () => attempt(tpl, date, true));
  it('three own right answers in a chapter bring one flower, at most one a day', () => {
    expect(flowersFound({ attempts: day('a01-e-read', D[0], 2) })).toEqual({});
    expect(flowersFound({ attempts: [...day('a01-e-read', D[0], 9), ...day('a01-e-read', D[1])] })).toEqual({ A01: 2 });
  });
  it('a honey uses its flowers once, is made once, and is kept', () => {
    let p = adv({ attempts: [...day('a01-e-read', D[0]), ...day('a02-e-pour', D[0])] });
    const meadow = RECIPES.find((r) => r.id === 'meadow')!;
    expect(canMake(p, meadow)).toBe(true);
    p = makeHoney(p, 'meadow');
    expect(p.honeys).toEqual(['meadow']);
    expect(flowersLeft(p)).toEqual({ A01: 0, A02: 0 });
    expect(makeHoney(p, 'meadow')).toBe(p);
    expect(makeHoney(p, 'sunny')).toBe(p);
  });
  it('every recipe mixes at least two worlds and has a name; every chapter has a flower', () => {
    for (const r of RECIPES) { expect(Object.keys(r.needs).length).toBeGreaterThanOrEqual(2); for (const l of ['en', 'ta'] as const) expect(hasKey(`honeys.name.${r.id}`, l)).toBe(true); }
    expect(Object.keys(FLOWER)).toEqual(['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10']);
    expect(cleanHoneys(['royal', 'x', 'royal'])).toEqual(['royal']);
  });
});

describe('Bee Challenge', () => {
  it('papers have the right size and the mix of a real paper', () => {
    for (const s of ['sprint', 'half', 'full'] as const) {
      const m = createChallenge(createRng(4), 'm', s, 0);
      expect(m.questions).toHaveLength(CHALLENGE_QUESTIONS[s]);
      expect(m.config).toMatchObject({ challenge: s, durationMin: null });
      expect(paperMix(CHALLENGE_QUESTIONS[s]).reduce((a, b) => a + b, 0)).toBe(CHALLENGE_QUESTIONS[s]);
    }
    const mix = Object.fromEntries(PAPER_TOPICS.map((x, i) => [x.topic, paperMix(50)[i]]));
    expect(mix.numbers).toBeGreaterThan(mix.sub);
    expect(mix.sub).toBeGreaterThan(mix.add);
    for (const x of paperMix(10)) expect(x).toBeGreaterThanOrEqual(0);
  });
  it('fractions are worth half a question in a paper of 50: about every second paper has one', () => {
    const papers = Array.from({ length: 200 }, (_, s) => createChallenge(createRng(s + 1), 'm', 'full', 0));
    const withOne = papers.filter((m) => m.questions.some((q) => q.templateId.startsWith('a09-'))).length;
    expect(withOne).toBeGreaterThan(60);
    expect(withOne).toBeLessThan(140);
    for (const m of papers) expect(m.questions).toHaveLength(50);
    expect(paperMix(50)).toEqual(paperMix(50));
  });
  it('the clock is there only when a grown-up asked for it', () => {
    expect(createChallenge(createRng(4), 'm', 'full', 0, true).config.durationMin).toBe(60);
  });
  it('every paper template exists, and its sums stay within 100 like the real papers', () => {
    for (const x of PAPER_TOPICS) for (const id of x.templates) for (let s = 1; s < 25; s++) {
      const q = generateQuestion(id, s * 31, 'plain');
      if (['add', 'sub', 'mixed', 'mul'].includes(x.topic) && q.answer.kind === 'number') expect(q.answer.value, id).toBeLessThanOrEqual(100);
    }
  });
  it('compares only with own earlier papers of the same size; one bigger paper a day', () => {
    const r = (id: string, correct: number, challenge: 'sprint' | 'half', date = D[0]) => ({ id, correct, challenge, date } as MockResult);
    expect(bestBefore([r('a', 6, 'sprint'), r('b', 9, 'half'), r('c', 8, 'sprint')], r('c', 8, 'sprint'))).toBe(6);
    expect(bestBefore([], r('c', 8, 'sprint'))).toBeNull();
    const p = { mockHistory: [r('b', 9, 'half')] };
    expect([challengeOpen(p, 'full', D[0]), challengeOpen(p, 'sprint', D[0]), challengeOpen(p, 'full', D[1])]).toEqual([false, true, true]);
  });
  it('a finished paper keeps its size, and its misses become seedlings', () => {
    const m = createChallenge(createRng(9), 'm1', 'sprint', 0);
    const { result, attempts } = scoreMock(m, D[0]);
    expect(result).toMatchObject({ challenge: 'sprint', total: 10, correct: 0 });
    expect(mistakeGarden(attempts).growing.length).toBeGreaterThan(3);
  });
});

describe('Bee Flight in the Advance worlds', () => {
  const worlds = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10'] as const;
  it('three different gates of at most three digits, exactly one right, and the prompt never shows it', () => {
    for (const w of worlds) for (let seed = 0; seed < 250; seed++) for (const q of advanceFlightRun(w, seed)) {
      const nums = q.choices.map((c) => (c.visual.kind === 'number' ? c.visual.n : -1));
      expect(new Set(nums).size, q.id).toBe(3);
      expect(nums.every((v) => v >= 0 && v <= 999), `${q.id} ${nums}`).toBe(true);
      expect(q.choices.filter((c) => c.correct)).toHaveLength(1);
      const ans = nums[q.choices.findIndex((c) => c.correct)];
      for (const lang of ['en', 'ta'] as const) {
        const text = t(q.prompt, lang);
        expect(text).not.toMatch(/\{|aflight\./);
        expect(t(q.help, lang)).not.toMatch(/\{\w+\}|aflight\./);
        // a pattern that repeats has to show the number that comes back
        if (q.skill !== 'tableGap' && q.skill !== 'again') expect((text.match(/\d+/g) ?? []).map(Number), `${q.id} ${text}`).not.toContain(ans);
      }
    }
  });
  it('the marked gate really is the answer', () => {
    for (let seed = 0; seed < 300; seed++) for (const w of worlds) for (const q of advanceFlightRun(w, seed)) {
      const g = q.choices.map((c) => ({ n: (c.visual as { n: number }).n, ok: c.correct }));
      const ans = g.find((x) => x.ok)!.n;
      const others = g.filter((x) => !x.ok).map((x) => x.n);
      const p = q.prompt.p as Record<string, number>;
      if (q.prompt.k === 'aflight.p.even') { expect(ans % 2).toBe(0); expect(others.every((x) => x % 2 === 1)).toBe(true); }
      if (q.prompt.k === 'aflight.p.odd') { expect(ans % 2).toBe(1); expect(others.every((x) => x % 2 === 0)).toBe(true); }
      if (q.prompt.k === 'aflight.p.biggest') expect(ans).toBe(Math.max(...g.map((x) => x.n)));
      if (q.prompt.k === 'aflight.p.smallest') expect(ans).toBe(Math.min(...g.map((x) => x.n)));
      if (q.prompt.k === 'aflight.p.inTable') { expect(ans % p.k).toBe(0); expect(others.every((x) => x % p.k !== 0)).toBe(true); }
      if (q.prompt.k === 'eq.add') expect(ans).toBe(p.a + p.b);
      if (q.prompt.k === 'eq.sub') expect(ans).toBe(p.a - p.b);
      if (q.prompt.k === 'eq.mul') { expect(ans).toBe(p.a * p.b); expect(q.fact).toEqual([p.a, p.b]); }
    }
  });
  it('is deterministic, visits every skill, and leans towards the cells the child is lighting', () => {
    expect(advanceFlightQuestion('a4', 5, 3)).toEqual(advanceFlightQuestion('a4', 5, 3));
    for (const w of worlds) { const seen = new Set<string>(); for (let s = 0; s < 60; s++) advanceFlightRun(w, s).forEach((q) => seen.add(q.skill)); expect([...seen].sort()).toEqual([...new Set(ADVANCE_SKILLS[w])].sort()); }
    const focus = ['7x8', '6x9', '4x7', '3x9', '8x8', '6x7'].map(factOf);
    let hit = 0; let all = 0;
    for (let s = 0; s < 80; s++) for (const q of advanceFlightRun('a4', s, focus)) if (q.fact) { all++; if (focus.some(([a, b]) => factKey(a, b) === factKey(...q.fact!))) hit++; }
    expect(hit / all).toBeGreaterThan(0.55);
    expect([isAdvanceWorld('a1'), isAdvanceWorld('w1'), isAdvanceWorld('garden')]).toEqual([true, false, false]);
  });
  it('bests are kept per Advance world and never touch the Class 1 worlds', () => {
    const p = recordRun(adv(), { world: 'trail', advance: 'a1', date: D[0], gates: 8, firstTry: 7, helped: 1, bestCombo: 5 }, 'a1:1');
    expect(flightWorldSummary(p, 'a1')).toEqual({ stars: 2, bestCombo: 5, runs: 1 });
    expect(flightWorldSummary(p, 'trail')).toEqual({ stars: 0, bestCombo: 0, runs: 0 });
    expect(recordRun(p, { world: 'trail', advance: 'a1', date: D[0], gates: 8, firstTry: 8, helped: 0 }, 'a1:1')).toBe(p);
    expect(cleanFlightStats({ ...p.flight, advance: { a1: { runs: 1, combo: 99, firstTry: 7 }, zz: { runs: 5 } } })?.advance).toEqual({ a1: { runs: 1, combo: 8, firstTry: 7 } });
  });
});

describe('mini-games', () => {
  it('every world has at least two mini-game levels', () => {
    for (const w of ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10']) expect(ADVANCE_LEVELS.filter((l) => l.world === w && l.kind === 'mini').length, w).toBeGreaterThanOrEqual(2);
  });
  it('the keypad waits until Frog has arrived', () => {
    const q = generateQuestion('a03-a-hops', 5);
    if (q.scene.type !== 'hops') throw new Error();
    expect(handsBusy(q, {})).toBe(true);
    expect(handsBusy(q, { hops: [q.scene.to - q.scene.from] })).toBe(false);
  });
  it('mini-game scenes show no answer before it is asked for', () => {
    const q = generateQuestion('a03-a-two', 3);
    const html = renderToStaticMarkup(createElement(SceneView, { q, work: {}, setWork: () => {}, setResponse: () => {}, interactive: true, reveal: 0 }));
    expect(html.match(/>\?</g)).toHaveLength(4); // two changes and two results
    expect(html).not.toMatch(/[+−] \d/);
  });
});

describe('saves', () => {
  it('Academy progress survives a save and a load; old saves have none', () => {
    const p = { ...recordFact(recordFact(adv(), 3, 8, D[0]), 3, 8, D[1]), honeys: ['meadow'] };
    const back = migrate(JSON.parse(JSON.stringify({ schemaVersion: 1, profiles: [p], activeProfileId: 'p1' }))).profiles[0];
    expect([cellState(back, '3x8'), back.honeys, back.settings.challengeClock]).toEqual([2, ['meadow'], false]);
    const old = migrate({ schemaVersion: 1, profiles: [newProfile('p2', 'bee', '', 'en', D[0])], activeProfileId: null }).profiles[0];
    expect([old.facts, old.honeys]).toEqual([undefined, undefined]);
  });
});
