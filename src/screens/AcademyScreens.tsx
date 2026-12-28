import { useMemo, useState, type CSSProperties } from 'react';
import { store, useProfile } from '../app/store';
import { launchFacts, launchSeedlings, startChallenge } from '../app/actions';
import { useLang, useT } from '../i18n/useT';
import { t as translate } from '../i18n/i18n';
import type { MockResult, Profile } from '../learning/types';
import { todayStr } from '../learning/dates';
import { FACT_KEYS, cellState, factOf, factsToLight, litCount } from '../learning/facts';
import { mistakeGarden, toTend } from '../learning/seedlings';
import { FLOWER, RECIPES, canMake, flowersLeft, makeHoney } from '../learning/honey';
import { CHALLENGE_MINUTES, CHALLENGE_QUESTIONS, bestBefore, challengeOpen, type ChallengeSize } from '../mock/challenge';
import { generateQuestion } from '../engine/registry';
import { ADVANCE_CATEGORIES } from '../curriculum/advance';
import { ADVANCE_WORLDS } from '../adventure/levels';
import { flightWorldSummary } from '../flight/rewards';
import { BackButton, BeeSays } from '../components/ui';
import { FriendFace } from '../components/Fun';
import { pickSprite, spriteUrl } from '../assets/manifest';
import { worldVars } from '../activities/journey';
import { sfx } from '../audio/sfx';
import { haptic } from '../fx/juice';

/**
 * Honey Academy places (Advance tier): the Table Comb, the Mistake Garden, the honey kitchen and the
 * Bee Challenge. Everything only ever grows; nothing here counts mistakes, speed or missed days.
 */
const back = () => store.setRoute({ name: 'map' });

function Top({ title }: { title: string }) {
  const t = useT();
  return <header className="topbar"><BackButton onClick={back} label={t('ui.back')} /><h1>{title}</h1><span /></header>;
}

/** The garden page's Academy corner: Bee Flight and the four places, each with one line of news. */
export function AcademyCorner({ profile }: { profile: Profile }) {
  const t = useT();
  const today = todayStr();
  const [picking, setPicking] = useState(false);
  const garden = useMemo(() => mistakeGarden(profile.attempts), [profile.attempts]);
  const ready = RECIPES.filter((r) => canMake(profile, r)).length;
  const paper = profile.activeMock?.config.challenge && !profile.activeMock.submitted;
  const tiles = [
    { id: 'comb', icon: '🔶', name: t('comb.title'), news: t('comb.news', { n: litCount(profile), total: FACT_KEYS.length }) },
    { id: 'seedlings', icon: '🌱', name: t('seed.title'), news: garden.growing.length ? t('seed.news', { n: toTend(profile, today).length }) : t('seed.newsNone') },
    { id: 'honeys', icon: '🍯', name: t('honeys.title'), news: ready ? t('honeys.newsReady') : t('honeys.news', { n: profile.honeys?.length ?? 0, total: RECIPES.length }) },
    { id: 'challenge', icon: '🏵️', name: t('chal.title'), news: paper ? t('chal.newsOpen') : t('chal.news') },
  ] as const;
  return (
    <section className="academy" aria-label={t('academy.title')} data-testid="academy">
      <div className="academy-flight" style={{ '--world-art': `url(${spriteUrl('world_a2')})` } as CSSProperties}>
        <div><h2>🐝 {t('flight.title')}</h2><p className="small">{t('academy.flight')}</p></div>
        <button type="button" className="btn primary big" onClick={() => setPicking((v) => !v)} aria-expanded={picking} data-testid="academy-fly">{t('gx.fly')}</button>
        {picking && (
          <div className="academy-worlds" role="list">
            {ADVANCE_WORLDS.map((w) => {
              const s = flightWorldSummary(profile, w.id);
              return (
                <button key={w.id} type="button" role="listitem" className="gx-world" style={worldVars(w.theme) as CSSProperties} onClick={() => store.setRoute({ name: 'flight', world: w.id })} data-testid={`academy-fly-${w.id}`}>
                  <FriendFace theme={w.theme} friend={w.friend} size={40} />
                  <span className="gx-world-name">{t(`aflight.topic.${w.id}`)}</span>
                  {s.stars > 0 && <span className="gx-world-stars" aria-label={t('gx.stars', { n: s.stars })}>{'★'.repeat(s.stars)}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="academy-tiles">
        {tiles.map((x) => (
          <button key={x.id} type="button" className="academy-tile" onClick={() => store.setRoute({ name: x.id })} data-testid={`academy-${x.id}`}>
            <span className="at-icon" aria-hidden>{x.icon}</span><strong>{x.name}</strong><small>{x.news}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

// ---------- Table Comb ----------
export function TableCombScreen() {
  const t = useT();
  const profile = useProfile();
  const [sel, setSel] = useState<string | null>(null);
  if (!profile) return null;
  const lit = litCount(profile);
  const next = factsToLight(profile, todayStr());
  const [a, b] = sel ? factOf(sel) : [0, 0];
  return (
    <div className="screen comb-screen" data-testid="comb-screen">
      <Top title={t('comb.title')} />
      <BeeSays><p>{t(lit === FACT_KEYS.length ? 'comb.full' : 'comb.lead')}</p></BeeSays>
      <p className="lead center" data-testid="comb-count">{t('comb.count', { n: lit, total: FACT_KEYS.length })}</p>
      <div className="fact-comb" role="group" aria-label={t('comb.title')}>
        {Array.from({ length: 8 }, (_, r) => (
          <div key={r} className="fact-row">
            {FACT_KEYS.filter((k) => factOf(k)[1] === r + 2).map((k) => {
              const [x, y] = factOf(k);
              const st = cellState(profile, k);
              return (
                <button key={k} type="button" className={`fact-cell s${st} ${sel === k ? 'sel' : ''}`} onClick={() => setSel(k)} aria-pressed={sel === k}
                  aria-label={t('comb.cell', { a: x, b: y, state: t(`comb.state.${st}`) })} data-testid={`fact-${k}`}>{x}×{y}</button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="small center comb-key"><span className="hexdot s0" aria-hidden /> {t('comb.state.0')} <span className="hexdot s1" aria-hidden /> {t('comb.state.1')} <span className="hexdot s2" aria-hidden /> {t('comb.state.2')}</p>
      {sel && (
        <section className="card center" aria-live="polite">
          <p className="lead">{cellState(profile, sel) ? `${a} × ${b} = ${a * b}   ·   ${b} × ${a} = ${a * b}` : `${a} × ${b} = ?`}</p>
          <button type="button" className="btn primary" onClick={() => launchFacts(sel)} data-testid="light-this">{t('comb.lightThis')}</button>
        </section>
      )}
      <div className="row wrap center">
        <button type="button" className="btn primary big" onClick={() => launchFacts()} data-testid="light-more">🔶 {t(next.length ? 'comb.lightMore' : 'comb.playAgain')}</button>
        <button type="button" className="btn secondary" onClick={() => store.setRoute({ name: 'flight', world: 'a4' })} data-testid="comb-fly">🐝 {t('comb.fly')}</button>
      </div>
    </div>
  );
}

// ---------- Mistake Garden ----------
export function SeedlingsScreen() {
  const t = useT();
  const profile = useProfile();
  if (!profile) return null;
  const { growing, blooms } = mistakeGarden(profile.attempts);
  const tend = toTend(profile, todayStr());
  return (
    <div className="screen seedlings" data-testid="seedlings">
      <Top title={t('seed.title')} />
      <BeeSays><p>{t(growing.length ? 'seed.lead' : 'seed.empty')}</p></BeeSays>
      {blooms > 0 && <p className="seed-blooms center" role="img" aria-label={t('seed.blooms', { n: blooms })} data-testid="seed-blooms" data-n={blooms}>{Array.from({ length: Math.min(blooms, 24) }, (_, i) => <span key={i}>{['🌸', '🌼', '🌺', '🌷'][i % 4]}</span>)}</p>}
      {growing.length > 0 && (
        <ul className="seed-beds">
          {growing.slice(0, 12).map((s) => (
            <li key={s.templateId} className={`seed-bed st${s.stage}`}>
              <span className="seed-plant" aria-hidden>{s.stage ? '🌷' : '🌱'}</span>
              <span>{t(`subChild.${s.subskill}`)}<small>{t(s.days.includes(todayStr()) ? 'seed.resting' : s.stage ? 'seed.bud' : 'seed.young')}</small></span>
            </li>
          ))}
        </ul>
      )}
      <div className="row wrap center">
        {tend.length > 0
          ? <button type="button" className="btn primary big" onClick={launchSeedlings} data-testid="tend">💧 {t('seed.tend')}</button>
          : <button type="button" className="btn primary big" onClick={back} data-testid="seed-back">{t('ui.backToGarden')}</button>}
      </div>
    </div>
  );
}

// ---------- honey kitchen ----------
export function HoneysScreen() {
  const t = useT();
  const profile = useProfile();
  const [made, setMade] = useState<string | null>(null);
  if (!profile) return null;
  const left = flowersLeft(profile);
  const make = (id: string) => {
    store.updateProfile((p) => makeHoney(p, id));
    setMade(id);
    if (profile.settings.sound !== false) sfx.fanfare();
    haptic('celebrate');
  };
  return (
    <div className="screen honeys" data-testid="honeys">
      <Top title={t('honeys.title')} />
      <BeeSays><p>{t('honeys.lead')}</p></BeeSays>
      <ul className="flower-basket" aria-label={t('honeys.basket')}>
        {ADVANCE_CATEGORIES.map((c) => <li key={c.id}><span aria-hidden>{FLOWER[c.id]}</span> <strong data-testid={`flower-${c.id}`}>{left[c.id] ?? 0}</strong><small>{t(`honeys.flower.${c.id}`)}<br />{t(`cat.${c.id}`)}</small></li>)}
      </ul>
      <ul className="recipes">
        {RECIPES.map((r) => {
          const done = !!profile.honeys?.includes(r.id);
          return (
            <li key={r.id} className={`recipe ${done ? 'done' : ''} ${made === r.id ? 'pop-in' : ''}`} data-testid={`recipe-${r.id}`}>
              <svg viewBox="0 0 40 48" className="jar" aria-hidden><rect x="8" y="2" width="24" height="7" rx="3" fill="#a97038" /><path d="M7 11h26l3 6v24a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V17z" fill={done ? r.colour : '#f3ead6'} stroke="#3d2b1f" strokeWidth="2" /></svg>
              <span className="recipe-body"><strong>{t(`honeys.name.${r.id}`)}</strong>
                <span className="needs">{Object.entries(r.needs).flatMap(([c, n]) => Array.from({ length: n! }, (_, i) => <span key={c + i} className={done || (left[c as 'A01'] ?? 0) > i ? 'have' : 'miss'} aria-hidden>{FLOWER[c as 'A01']}</span>))}</span>
              </span>
              {done ? <span className="chip">{t('honeys.done')}</span>
                : <button type="button" className="btn small" disabled={!canMake(profile, r)} onClick={() => make(r.id)} data-testid={`make-${r.id}`}>{t('honeys.make')}</button>}
            </li>
          );
        })}
      </ul>
      <p className="small muted center">{t('honeys.how')}</p>
    </div>
  );
}

// ---------- Bee Challenge ----------
const SIZES: ChallengeSize[] = ['sprint', 'half', 'full'];

export function ChallengeScreen() {
  const t = useT();
  const profile = useProfile();
  if (!profile) return null;
  const open = profile.activeMock && !profile.activeMock.submitted ? profile.activeMock : null;
  const clock = !!profile.settings.challengeClock;
  return (
    <div className="screen challenge" data-testid="challenge">
      <Top title={t('chal.title')} />
      <BeeSays><p>{t('chal.lead')}</p></BeeSays>
      {open?.config.challenge && (
        <button type="button" className="btn primary big" onClick={() => store.setRoute({ name: 'challenge-paper' })} data-testid="challenge-resume">{t('chal.resume', { n: Object.keys(open.answers).length, total: open.questions.length })}</button>
      )}
      <ul className="chal-sizes">
        {SIZES.map((s) => {
          const best = Math.max(0, ...profile.mockHistory.filter((h) => h.challenge === s).map((h) => h.correct));
          const ok = challengeOpen(profile, s, todayStr());
          return (
            <li key={s} className="card">
              <div><h2>{t(`chal.size.${s}`)}</h2><p className="small">{t('chal.about', { n: CHALLENGE_QUESTIONS[s] })}{clock ? ` · ${t('chal.minutes', { n: CHALLENGE_MINUTES[s] })}` : ''}</p>
                {best > 0 && <p className="small chal-best">🏵️ {t('chal.best', { n: best, total: CHALLENGE_QUESTIONS[s] })}</p>}</div>
              <button type="button" className={`btn ${s === 'sprint' && !open ? 'primary' : 'secondary'}`} disabled={!ok || !!open} onClick={() => startChallenge(s)} data-testid={`challenge-${s}`}>{t(ok ? 'chal.start' : 'chal.tomorrow')}</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Finishing first, then a count (no grade, percentage or rank), a gain if there is one, then what to tend. */
export function ChallengeResultsScreen({ result }: { result: MockResult }) {
  const t = useT();
  const lang = useLang();
  const profile = useProfile();
  if (!profile) return null;
  const before = bestBefore(profile.mockHistory, result);
  const missed = result.items.filter((i) => !i.correct);
  return (
    <div className="screen challenge-results" data-testid="challenge-results">
      <header className="topbar"><BackButton onClick={back} label={t('ui.back')} /><h1>{t('chal.title')}</h1><span /></header>
      <BeeSays pose={pickSprite('bee_celebrate', 'bee')}><h1>{t('chal.finished')}</h1></BeeSays>
      <p className="lead center" data-testid="challenge-score">🌼 {t('chal.score', { n: result.correct, total: result.total })}</p>
      {before !== null && result.correct > before && <p className="lead center chal-gain" data-testid="challenge-gain">🏵️ {t('chal.gain', { n: result.correct - before })}</p>}
      <ul className="chal-petals">
        {ADVANCE_CATEGORIES.filter((c) => result.byCategory[c.id]).map((c) => {
          const { correct, total } = result.byCategory[c.id]!;
          const strong = correct / total >= 0.8;
          return <li key={c.id} className={strong ? 'strong' : ''}><span aria-hidden>{strong ? '🌸' : '🌱'}</span> {t(`cat.${c.id}`)} <small>{t(strong ? 'chal.strong' : 'chal.growing')}</small></li>;
        })}
      </ul>
      <div className="row wrap center">
        {missed.length > 0 && <button type="button" className="btn primary big" onClick={launchSeedlings} data-testid="challenge-tend">💧 {t('chal.tend')}</button>}
        <button type="button" className={`btn ${missed.length ? 'secondary' : 'primary big'}`} onClick={back} data-testid="challenge-done">{t('chal.done')}</button>
      </div>
      {missed.length > 0 && (
        <details className="card" open>
          <summary>{t('chal.look')}</summary>
          <ol className="explain-list">
            {missed.map((it, i) => { const q = generateQuestion(it.templateId, it.seed, it.format); return <li key={i}><p>{translate(q.plain ?? q.prompt, lang)}</p><p className="small">🐝 {translate(q.explain, lang)}</p></li>; })}
          </ol>
        </details>
      )}
    </div>
  );
}
