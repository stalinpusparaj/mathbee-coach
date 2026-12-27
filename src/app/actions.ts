import { store, newId } from './store';
import { createRng, freshSeed } from '../engine/rng';
import type { CategoryId, Mode, Stage } from '../engine/types';
import type { Profile, Slot, MockConfig, TierId } from '../learning/types';
import { ENABLED_TIERS } from '../curriculum/tiers';
import { keepRanks } from '../learning/academy';
import { planFacts, recordSessionFacts } from '../learning/facts';
import { planSeedlings } from '../learning/seedlings';
import { createChallenge, type ChallengeSize } from '../mock/challenge';
import { todayStr } from '../learning/dates';
import { planAssessment, planCategoryPractice, planDaily, planFluency, planLesson, planPractice, planReview, planWorksheet, questionCount } from '../learning/planner';
import { endSession, startSession } from '../learning/session';
import { createMock, scoreMock } from '../mock/mockEngine';
import { GARDEN_ITEMS } from '../curriculum/curriculum';
import { newProfile } from '../persistence/schema';
import { evaluateAll } from '../learning/mastery';
import { sessionEndDue } from '../learning/fun';
import { LEVEL_BY_ID, WORLD_BY_ID } from '../adventure/levels';
import { awardStarBonus, isLevelUnlocked, recordLevelResult, starsOf } from '../adventure/progress';
import { planAdventureLevel } from '../adventure/planner';

function active(): Profile | null {
  const s = store.get();
  return s.app.profiles.find((p) => p.id === s.app.activeProfileId) ?? null;
}

export function createProfile(avatar: string, nickname: string, language: 'en' | 'ta', tier: TierId = ENABLED_TIERS[0]) {
  const id = newId('p');
  const p = newProfile(id, avatar, nickname.trim(), language, todayStr(), tier);
  const app = store.get().app;
  store.setApp({ ...app, profiles: [...app.profiles, p], activeProfileId: id });
  // a new player hears the story first; the intro then leads to the controls practice
  store.setRoute({ name: 'intro' });
}

export function selectProfile(id: string) {
  const app = store.get().app;
  store.setApp({ ...app, activeProfileId: id });
  const p = app.profiles.find((x) => x.id === id);
  store.setRoute(p?.activeSession ? { name: 'session' } : p?.activeMock && !p.activeMock.submitted && !p.activeMock.config.challenge ? { name: 'mock' } : { name: 'map' });
}

export interface LaunchOpts { category?: CategoryId; stage?: Stage; subskill?: string; categories?: CategoryId[] }

/** Build a plan for a mode and start it. Returns false if there is nothing to do (e.g. no reviews due). */
export function launch(mode: Mode, opts: LaunchOpts = {}): boolean {
  const p = active();
  if (!p) return false;
  // the parent's daily limit is checked between runs only (the check-up and grown-up worksheets are exempt)
  if (mode !== 'assessment' && mode !== 'worksheet' && sessionEndDue(p, todayStr())) {
    store.setRoute({ name: 'session-end' });
    return false;
  }
  const rng = createRng(freshSeed());
  const today = todayStr();
  const n = questionCount(p.settings.sessionMinutes);
  let plan: Slot[] = [];
  switch (mode) {
    case 'assessment': plan = planAssessment(rng, p); break;
    case 'lesson': plan = opts.subskill ? planLesson(rng, opts.subskill) : []; break;
    case 'practice':
      plan = opts.subskill ? planPractice(rng, opts.subskill, Math.min(n, 6)) : opts.category && opts.stage ? planCategoryPractice(rng, p, opts.category, opts.stage, Math.min(n, 6)) : [];
      break;
    case 'daily': plan = planDaily(rng, p, today); break;
    case 'review': plan = planReview(rng, p, today, n); break;
    case 'fluency': plan = opts.subskill ? planFluency(rng, opts.subskill) : []; break;
    case 'worksheet': plan = planWorksheet(rng, p, opts.categories ?? [], Math.min(n, 8)); break;
    default: plan = [];
  }
  if (!plan.length) return false;
  store.setLastLaunch({ mode, category: opts.category, stage: opts.stage, subskill: opts.subskill });
  store.updateProfile((pr) => startSession(pr, newId('s'), mode, plan, Date.now(), { category: opts.category, subskill: opts.subskill }));
  store.setRoute({ name: 'session' });
  return true;
}

/** Start a short practice from a ready plan (Table Comb, Mistake Garden). */
function launchPlan(make: (p: Profile) => Slot[]): boolean {
  const p = active();
  if (!p) return false;
  if (sessionEndDue(p, todayStr())) { store.setRoute({ name: 'session-end' }); return false; }
  const plan = make(p);
  if (!plan.length) return false;
  store.updateProfile((pr) => startSession(pr, newId('s'), 'practice', plan, Date.now()));
  store.setRoute({ name: 'session' });
  return true;
}
export const launchFacts = (first?: string) => launchPlan((p) => planFacts(createRng(freshSeed()), p, todayStr(), first));
export const launchSeedlings = () => launchPlan((p) => planSeedlings(createRng(freshSeed()), p, todayStr()));

export function startChallenge(size: ChallengeSize) {
  const p = active();
  if (!p) return;
  const m = createChallenge(createRng(freshSeed()), newId('m'), size, Date.now(), !!p.settings.challengeClock);
  store.updateProfile((pr) => ({ ...pr, activeMock: m }));
  store.setRoute({ name: 'challenge-paper' });
}

/**
 * Start an adventure level. Returns false when the level is unknown or still a closed bud,
 * or when the parent's daily limit is reached (checked between levels only — then the
 * calm session-end scene shows instead).
 */
export function launchLevel(levelId: string): boolean {
  const p = active();
  const level = LEVEL_BY_ID[levelId];
  if (!p || !level) return false;
  const today = todayStr();
  if (sessionEndDue(p, today)) {
    store.setRoute({ name: 'session-end' });
    return false;
  }
  if (!isLevelUnlocked(level, p, evaluateAll(p.attempts, p.settings.mastery))) return false;
  const plan = planAdventureLevel(createRng(freshSeed()), p, level, today);
  if (!plan.length) return false;
  const adventure = { levelId, world: level.world, theme: WORLD_BY_ID[level.world].theme };
  store.updateProfile((pr) => startSession(pr, newId('s'), 'adventure', plan, Date.now(), { adventure }));
  store.setRoute({ name: 'session' });
  return true;
}

/** Finish or stop the running session (stopping early has no penalty). */
export function closeSession() {
  const p = active();
  if (!p?.activeSession) return;
  const adv = p.activeSession.adventure;
  const today = todayStr();
  const ended = endSession(p, today, Date.now());
  const { record } = ended;
  const sid = p.activeSession.id;
  const withRanks = (pr: Profile) => keepRanks(pr, evaluateAll(pr.attempts, pr.settings.mastery));
  const profile = withRanks(recordSessionFacts(ended.profile, sid));
  if (adv && record) {
    // adventure: keep the best result, pay each newly reached star once, show the blooms
    const prevStars = starsOf(p, adv.levelId);
    const { profile: withBonus, bonus } = awardStarBonus(recordLevelResult(profile, adv.levelId, record.id, today), adv.levelId);
    store.updateProfile(() => withRanks(withBonus));
    if (record.completed) store.setRoute({ name: 'level-results', levelId: adv.levelId, record, newNectar: record.nectar + bonus, prevStars });
    else store.setRoute({ name: 'adventure-world', world: adv.world });
    return;
  }
  store.updateProfile(() => profile);
  if (record) store.setRoute({ name: 'results', record, newNectar: record.nectar });
  else store.setRoute({ name: 'map' });
}

export function restoreItem(id: string) {
  const item = GARDEN_ITEMS.find((g) => g.id === id);
  store.updateProfile((p) => {
    if (!item || p.garden.includes(id) || p.nectar < item.cost) return p;
    return { ...p, nectar: p.nectar - item.cost, garden: [...p.garden, id] };
  });
}

export function markFamiliarised() {
  store.updateProfile((p) => ({ ...p, familiarised: true }));
}

export function startMock(config: MockConfig) {
  const m = createMock(createRng(freshSeed()), newId('m'), config, Date.now());
  store.updateProfile((p) => ({ ...p, activeMock: m }));
  store.setRoute({ name: 'mock' });
}

export function submitMock() {
  const p = active();
  const m = p?.activeMock;
  if (!p || !m || m.submitted) return;
  const { result, attempts } = scoreMock(m, todayStr());
  store.updateProfile((pr) => ({
    ...pr,
    activeMock: null,
    mockHistory: [...pr.mockHistory.filter((r) => r.id !== result.id), result],
    attempts: [...pr.attempts.filter((a) => a.sessionId !== m.id), ...attempts],
  }));
  store.setRoute(result.challenge ? { name: 'challenge-results', result } : { name: 'mock-results', result });
}
