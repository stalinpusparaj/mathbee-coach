import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { store, useProfile } from '../app/store';
import { E2E_HOOKS } from '../app/platform';
import { useLang, useT } from '../i18n/useT';
import type { Msg } from '../engine/types';
import { freshSeed } from '../engine/rng';
import { todayStr } from '../learning/dates';
import { tierOf } from '../curriculum/tiers';
import { currentHat, sessionEndDue } from '../learning/fun';
import { narrationAvailable, speak, stopSpeaking } from '../audio/speech';
import { sfx } from '../audio/sfx';
import { haptic } from '../fx/juice';
import { BackButton, BeeSays } from '../components/ui';
import { HatBee } from '../components/Fun';
import { PLAY_GAMES, playGame, playRounds } from '../play';
import { addPlayTime, awardPlay, playStars, recordPlay, starsFor } from '../play/progress';
import type { PlayGame, PlayId } from '../play/types';
import type { Profile } from '../learning/types';

const Stars = ({ n }: { n: number }) => { const t = useT(); return <span className="pg-stars" role="img" aria-label={t('play.stars', { n })}>{[0, 1, 2].map((i) => <span key={i} className={i < n ? 'on' : ''}>★</span>)}</span>; };

/** Open a game, unless the grown-up's daily play time is over: then the calm end of the day, as before a level. */
function openGame(p: Profile, game: PlayId, start: () => void = () => store.setRoute({ name: 'play', game })) {
  if (sessionEndDue(p, todayStr())) store.setRoute({ name: 'session-end' }); else start();
}
/** A second tap within this time on the same piece (`data-once`), or on Hint where Next has just been, is a shaky finger. */
const DOUBLE_TAP_MS = 380;

/** The way into the meadow from the garden page. */
export function PlayCard() {
  const t = useT();
  return (
    <button type="button" className="pg-card" onClick={() => store.setRoute({ name: 'meadow' })} data-testid="play-meadow">
      <span className="pg-card-icons" aria-hidden>{PLAY_GAMES.slice(0, 3).map((g) => <span key={g.id}>{g.icon}</span>)}</span>
      <span><strong>{t('play.title')}</strong><small>{t('play.news')}</small></span>
      <span className="btn primary static" aria-hidden>{t('play.open')}</span>
    </button>
  );
}

export function MeadowScreen() {
  const t = useT();
  const profile = useProfile();
  if (!profile) return null;
  return (
    <div className="screen meadow" data-testid="meadow">
      <header className="topbar"><BackButton onClick={() => store.setRoute({ name: 'map' })} label={t('ui.back')} /><h1>{t('play.title')}</h1><span /></header>
      <BeeSays><p>{t('play.lead')}</p></BeeSays>
      <ul className="pg-games">
        {PLAY_GAMES.map((g) => (
          <li key={g.id}>
            <button type="button" className="pg-game" onClick={() => openGame(profile, g.id)} data-testid={`play-${g.id}`}>
              <span className="pg-icon" aria-hidden>{g.icon}</span><strong>{t(`play.${g.id}`)}</strong><small>{t(`play.${g.id}.about`)}</small>
              <Stars n={playStars(profile, g.id, g.rounds)} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PlayScreen({ game }: { game: PlayId }) {
  const profile = useProfile();
  const g = playGame(game);
  const [run, setRun] = useState(0);
  if (!profile || !g) return null;
  return <Run key={`${g.id}:${run}`} g={g} profile={profile} again={() => openGame(profile, g.id, () => setRun((n) => n + 1))} />;
}

/** One game from its first round to its stars. Leaving early loses nothing: every solved round was paid at once. */
function Run({ g, profile, again }: { g: PlayGame; profile: Profile; again: () => void }) {
  const t = useT();
  const lang = useLang();
  // browser tests may name the seed
  const [seed] = useState(() => { const s = E2E_HOOKS ? new URLSearchParams(location.search).get('playseed') : null; return s ? Number(s) : freshSeed(); });
  const rounds = useMemo(() => playRounds(g, tierOf(profile).id, seed), [g, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [hint, setHint] = useState<0 | 1 | 2>(0);
  const [done, setDone] = useState(false);
  const [slip, setSlip] = useState<{ say: Msg; n: number } | null>(null);
  const [alone, setAlone] = useState(0);
  const [over, setOver] = useState(false);
  const helped = useRef(false);
  const solved = useRef(false);
  const next = useRef<HTMLButtonElement>(null);
  const fresh = useRef(0);
  const last = useRef({ id: '', at: 0 });
  const slips = useRef(0);
  const round = rounds[i];
  // what the message box shows is what is read aloud; with an empty box, the question
  const shown: Msg = done ? round.why : slip ? slip.say : hint ? round.hints[hint - 1] : round.prompt;
  const aloud = profile.settings.narration ?? true;
  const hear = () => speak(t(shown), lang);
  const canHear = narrationAvailable(lang);

  useEffect(() => {
    if (!over && aloud) speak(t(shown), lang);
    return () => stopSpeaking();
  }, [i, over, hint, done, slip?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  // play counts toward the daily play time, like levels do
  useEffect(() => {
    if (over) return;
    const from = Date.now();
    return () => store.updateProfile((p) => addPlayTime(p, todayStr(), Date.now() - from));
  }, [over]);
  useEffect(() => { if (E2E_HOOKS) (window as unknown as { __playRound?: unknown }).__playRound = over ? null : { game: g.id, step: i, solve: round.solve }; }, [g, i, over, round]);
  useEffect(() => { if (done) next.current?.scrollIntoView?.({ block: 'nearest' }); }, [done]);

  const onSolved = () => {
    if (solved.current) return;
    solved.current = true;
    setDone(true);
    setSlip(null);
    if (!helped.current) setAlone((n) => n + 1);
    store.updateProfile((p) => awardPlay(p, todayStr(), `${g.id}:${seed}:${i}`));
    sfx.good();
    haptic('success');
  };
  const onSlip = (say: Msg) => {
    if (solved.current) return;
    helped.current = true;
    setSlip({ say, n: ++slips.current });
    sfx.hmm();
  };
  /** Before the board hears a press: a double tap on one piece is dropped, and the last slip is over and done with. */
  const before = (e: MouseEvent) => {
    const el = (e.target as Element).closest<HTMLElement>('button');
    if (!el) return;
    const id = el.dataset.testid ?? '', twice = id === last.current.id && e.timeStamp - last.current.at < DOUBLE_TAP_MS;
    last.current = { id, at: e.timeStamp };
    if (twice && el.closest('[data-once]')) { e.stopPropagation(); return; }
    setSlip(null);
  };
  const askHint = () => {
    if (performance.now() - fresh.current < DOUBLE_TAP_MS) return;
    helped.current = true;
    setSlip(null);
    setHint((h) => (h < 2 ? h + 1 : 2) as 1 | 2);
  };
  const go = () => {
    window.scrollTo?.({ top: 0 });
    if (i + 1 < rounds.length) { fresh.current = performance.now(); last.current = { id: '', at: 0 }; helped.current = false; solved.current = false; setDone(false); setHint(0); setSlip(null); setI(i + 1); return; }
    store.updateProfile((p) => recordPlay(p, g.id, alone));
    setOver(true);
    sfx.fanfare();
    haptic('celebrate');
  };
  const top = <header className="topbar"><BackButton onClick={() => store.setRoute({ name: 'meadow' })} label={t('ui.back')} /><h1>{t(`play.${g.id}`)}</h1>{over ? <span /> : <span className="pg-count" role="img" aria-label={t('play.round', { n: i + 1, total: rounds.length })} data-testid="play-count">{i + 1}/{rounds.length}</span>}</header>;

  if (over) {
    return (
      <div className="screen play-over" data-testid="play-over">
        {top}
        <div className="pg-end">
          <HatBee hat={currentHat(profile)} size={120} className="bee-idle" />
          <Stars n={starsFor(alone, rounds.length)} />
          <h2>{t('play.done', { total: rounds.length })}</h2>
          {alone > 0 && <p className="lead">{t('play.alone', { n: alone })}</p>}
          <button type="button" className="btn primary big" onClick={again} data-testid="play-again">{t('play.again')}</button>
          <button type="button" className="btn secondary" onClick={() => store.setRoute({ name: 'meadow' })} data-testid="play-more">{t('play.more')}</button>
        </div>
      </div>
    );
  }
  const Board = g.Board;
  return (
    <div className="screen pg-screen" data-testid="play" data-game={g.id}>
      {top}
      <div className="pg-ask">
        <p data-testid="play-prompt">{t(round.prompt)}</p>
        {canHear && <button type="button" className="icon-btn" onClick={hear} aria-label={t('play.hear')}>🔊</button>}
      </div>
      <div className={`pg-board ${done ? 'solved' : ''}`} onClickCapture={before}><Board key={i} round={round} hint={hint} done={done} onSolved={onSolved} onSlip={onSlip} /></div>
      <footer className="pg-foot">
        <div className={`pg-say ${done ? 'good' : slip ? 'slip' : hint ? 'hint' : 'empty'}`} role="status" data-testid="play-say" key={slip?.n ?? 0}>
          {done ? <><strong>{t('play.solved')}</strong> {t(round.why)}</> : slip ? t(slip.say) : hint ? <>💡 {t(round.hints[hint - 1])}</> : null}
        </div>
        {done
          ? <button ref={next} type="button" className="btn primary big" onClick={go} data-testid="play-next">{t(i + 1 < rounds.length ? 'play.next' : 'play.finish')}</button>
          : <button type="button" className="btn secondary" onClick={askHint} disabled={hint === 2 && !slip} data-testid="play-hint">💡 {t('play.hint')}</button>}
      </footer>
    </div>
  );
}

/** For grown-ups: which games were played. Play is never judged here. */
export function ParentPlay({ profile }: { profile: Profile }) {
  const t = useT();
  const played = PLAY_GAMES.filter((g) => profile.play?.[g.id]);
  if (!played.length) return null;
  return (
    <section className="card" data-testid="parent-play">
      <h2>{t('play.p.title')}</h2>
      <p>{t('play.p.about')}</p>
      <ul>{played.map((g) => <li key={g.id}>{g.icon} {t(`play.${g.id}`)}: {t(`play.${g.id}.about`)} ({t('play.p.row', { n: profile.play![g.id]!.runs })})</li>)}</ul>
    </section>
  );
}
