import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { newId, store, useStore } from '../app/store';
import { pushOverlay } from '../app/backNav';
import { E2E_HOOKS } from '../app/platform';
import { sfx } from '../audio/sfx';
import { freshSeed } from '../engine/rng';
import type { Msg } from '../engine/types';
import { t as translate } from '../i18n/i18n';
import { useLang } from '../i18n/useT';
import { todayStr } from '../learning/dates';
import { SKILLS, type NightQuestion, type Topic } from '../grown/bank';
import { GUESS_POINTS, GUESS_QUESTIONS, fmt, guessPoints, guessRound, offBy, type Guess } from '../grown/guess';
import { COMB_ROWS, DAILY_STEPS, NEIGHBOURS, dailyComb, makeComb, step, valueOf, wayOn, type Cell } from '../grown/path';
import { CLIMB_LIVES, SPRINT_MS, endRun, eraseDigit, goOn, passQuestion, scoreOf, startRun, tick, typeDigit, type Run, type RunGame } from '../grown/run';
import { bestKey, combsDone, emptyGrown, recordComb, recordGuess, recordRun, strengths, weightsOf } from '../grown/stats';

/** Night Hive: four games for grown-ups, behind the grown-up question (GATED_ROUTES). */
export type NightGameId = 'path' | 'sprint' | 'climb' | 'guess';

const NONE = emptyGrown();
type T = (m: Msg | string, p?: Msg['p']) => string;
type Sound = 'tick' | 'pop' | 'hmm' | 'bloom' | 'good';

function useNight() {
  const stats = useStore((s) => s.app.grown) ?? NONE;
  const childLang = useLang();
  const lang = stats.lang ?? childLang;
  const t = useCallback<T>((m, p) => translate(m, lang, p), [lang]);
  const on = stats.sound !== false;
  const play = useCallback((s: Sound) => { if (on) sfx[s](); }, [on]);
  return { stats, lang, t, play };
}

/** For browser tests only: the expected answer (never in the Android app). */
const forTests = (v: number) => (E2E_HOOKS && typeof location !== 'undefined' && new URLSearchParams(location.search).has('e2e') ? v : undefined);

function Night({ title, onBack, right, children, testId }: { title: string; onBack: () => void; right?: ReactNode; children: ReactNode; testId: string }) {
  const { t, lang } = useNight();
  useEffect(() => {
    document.body.classList.add('night');
    return () => document.body.classList.remove('night');
  }, []);
  return (
    <div className="screen nh" lang={lang} data-testid={testId}>
      <header className="topbar">
        <button type="button" className="nh-round" onClick={onBack} aria-label={t('ui.back')} data-testid="back">←</button>
        <h1>{title}</h1>
        {right ?? <span className="nh-round ghost" aria-hidden />}
      </header>
      {children}
    </div>
  );
}

const toWelcome = () => store.setRoute({ name: 'welcome' });
const toHive = () => store.setRoute({ name: 'grown' });

export function NightHomeScreen() {
  const { stats, lang, t } = useNight();
  const done = combsDone(stats, todayStr());
  const { strong, grow } = strengths(stats);
  const names = (xs: readonly string[]) => xs.map((s) => t(`night.topic.${s}`)).join(', ');
  const best = (key: string) => (stats.best[key] ? t('night.best', { n: stats.best[key] }) : t('night.new'));
  const games: { id: NightGameId; icon: string; news: string }[] = [
    { id: 'path', icon: '3', news: t('night.today', { n: done.length }) },
    { id: 'sprint', icon: '60', news: best('sprint:all') },
    { id: 'climb', icon: '▲', news: best('climb') },
    { id: 'guess', icon: '≈', news: stats.best.guess ? t('night.bestOf', { n: stats.best.guess, of: GUESS_QUESTIONS * GUESS_POINTS }) : t('night.new') },
  ];
  return (
    <Night title={t('night.title')} onBack={toWelcome} testId="night-home">
      <p className="nh-lead">{t('night.lead')}</p>
      <div className="nh-games">
        {games.map((g) => (
          <button key={g.id} type="button" className="nh-game" onClick={() => store.setRoute({ name: 'grown-game', game: g.id })} data-testid={`night-${g.id}`}>
            <span className="nh-icon" aria-hidden>{g.icon}</span>
            <span className="nh-game-text">
              <strong>{t(`night.${g.id}`)}</strong>
              <span>{t(`night.${g.id}.about`)}</span>
              <em data-testid={`night-${g.id}-news`}>{g.news}</em>
            </span>
          </button>
        ))}
      </div>
      {(strong.length > 0 || grow.length > 0) && (
        <div className="nh-card" data-testid="night-strengths">
          {strong.length > 0 && <p>{t('night.strong', { list: names(strong) })}</p>}
          {grow.length > 0 && <p>{t('night.grow', { list: names(grow) })}</p>}
        </div>
      )}
      <footer className="nh-foot">
        <button type="button" className="nh-btn quiet" onClick={() => store.updateGrown((s) => ({ ...s, sound: s.sound === false }))} aria-pressed={stats.sound !== false} data-testid="night-sound">{t(stats.sound === false ? 'night.soundOff' : 'night.soundOn')}</button>
        <button type="button" className="nh-btn quiet" onClick={() => store.updateGrown((s) => ({ ...s, lang: lang === 'ta' ? 'en' : 'ta' }))} lang={lang === 'ta' ? 'en' : 'ta'} data-testid="night-lang">{t('night.language')}</button>
        {stats.days > 0 && <span data-testid="night-days">{t('night.days', { n: stats.days })}</span>}
      </footer>
    </Night>
  );
}

export function NightGameScreen({ game }: { game: NightGameId }) {
  if (game === 'path') return <CombGame />;
  if (game === 'guess') return <GuessGame />;
  return <RunGameScreen game={game} />;
}

/** Number pad; digits, Backspace and (where there is one) Enter also work on a keyboard. */
function Pad({ onDigit, onErase, corner, onEnter, off = false }: { onDigit: (d: number) => void; onErase: () => void; corner: { label: string; onClick: () => void; testId: string }; onEnter?: () => void; off?: boolean }) {
  const { t } = useNight();
  const latest = useRef({ onDigit, onErase, onEnter, off });
  latest.current = { onDigit, onErase, onEnter, off };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const now = latest.current;
      if (now.off || e.altKey || e.ctrlKey || e.metaKey) return;
      if (/^[0-9]$/.test(e.key)) now.onDigit(Number(e.key));
      else if (e.key === 'Backspace') now.onErase();
      else if (e.key === 'Enter' && now.onEnter) now.onEnter();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  return (
    <div className="nh-pad" role="group" aria-label={t('night.typed')}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button key={d} type="button" onClick={() => onDigit(d)} disabled={off} data-testid={`n-key-${d}`}>{d}</button>)}
      <button type="button" className="fn" onClick={corner.onClick} disabled={off} data-testid={corner.testId}>{corner.label}</button>
      <button type="button" onClick={() => onDigit(0)} disabled={off} data-testid="n-key-0">0</button>
      <button type="button" className="fn erase" onClick={onErase} disabled={off} aria-label={t('night.erase')} data-testid="n-erase">⌫</button>
    </div>
  );
}

/** "7 × 8 = 56", or the missing number filled in. */
const solved = (q: NightQuestion, t: T) => (q.skill === 'gap' ? t(q.text).replace('?', String(q.ans)) : `${t(q.text)} = ${q.ans}`);

function RunGameScreen({ game }: { game: RunGame }) {
  const { stats, t, play } = useNight();
  const [topic, setTopic] = useState<Topic>('all');
  const [run, setRun] = useState<Run | null>(null);
  const before = useRef(0);
  const title = t(`night.${game}`);
  const phase = run?.phase;
  const running = !!run && phase !== 'over';
  const change = (fn: (r: Run) => Run) => setRun((r) => r && fn(r));

  const start = () => {
    const r = startRun(newId('n'), game, freshSeed(), game === 'sprint' ? topic : 'all', weightsOf(stats));
    before.current = stats.best[bestKey(r)] ?? 0;
    setRun(r);
  };
  // the clock: at most a quarter second a tick, so a hidden page or a phone call costs no time
  useEffect(() => {
    if (game !== 'sprint' || !running) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const ms = Math.min(250, now - last);
      last = now;
      setRun((r) => r && tick(r, ms));
    }, 100);
    return () => window.clearInterval(id);
  }, [game, running]);
  // back during a run ends it and keeps what was reached
  const stop = useCallback(() => setRun((r) => (r && r.log.length ? endRun(r) : null)), []);
  useEffect(() => (running ? pushOverlay(stop) : undefined), [running, stop]);
  const answered = run?.log.length ?? 0;
  const lastRight = run?.log[answered - 1]?.right;
  useEffect(() => { if (answered && lastRight) play('pop'); }, [answered, lastRight, play]);
  const slips = run?.slips ?? 0;
  useEffect(() => { if (slips) play('hmm'); }, [slips, play]);
  useEffect(() => {
    if (!run || phase !== 'over') return;
    if (scoreOf(run) > before.current) play('bloom');
    store.updateGrown((s) => recordRun(s, run, todayStr()));
    // once, when the run ends (recordRun ignores a second time)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (!run) {
    return (
      <Night title={title} onBack={toHive} testId="night-intro">
        <div className="nh-card nh-intro">
          <p>{t(`night.${game}.about`)}</p>
          <p className="nh-soft">{t(`night.${game}.how`)}</p>
          {game === 'sprint' && (
            <div className="nh-chips" role="group" aria-label={t('night.practise')}>
              {(['all', ...SKILLS] as Topic[]).map((k) => (
                <button key={k} type="button" className={topic === k ? 'on' : ''} aria-pressed={topic === k} onClick={() => setTopic(k)} data-testid={`topic-${k}`}>{t(`night.topic.${k}`)}</button>
              ))}
            </div>
          )}
          {!!stats.best[bestKey({ game, topic: game === 'sprint' ? topic : 'all' })] && <p className="nh-best">{t('night.best', { n: stats.best[bestKey({ game, topic: game === 'sprint' ? topic : 'all' })] })}</p>}
          <button type="button" className="nh-btn main" onClick={start} data-testid="night-start">{t('night.start')}</button>
        </div>
      </Night>
    );
  }

  const score = scoreOf(run);
  if (phase === 'over') {
    const missed = run.log.filter((l) => !l.right).slice(-6);
    return (
      <Night title={title} onBack={toHive} testId="night-result">
        <div className="nh-card nh-result">
          <p className="nh-score" data-testid="night-score" data-n={score}>{t(game === 'sprint' ? 'night.points' : 'night.steps', { n: score })}</p>
          {score > before.current ? <p className="nh-best" data-testid="night-new-best">{t('night.newBest')}</p> : <p className="nh-soft">{before.current ? t('night.best', { n: before.current }) : t('night.noScore')}</p>}
          <p className="nh-soft">{t('night.rightOf', { n: run.right, of: run.log.length })}</p>
          {missed.length > 0 && <><h2>{t('night.look')}</h2><ul className="nh-missed">{missed.map((l, i) => <li key={i}>{solved(l.q, t)}</li>)}</ul></>}
          <button type="button" className="nh-btn main" onClick={start} data-testid="night-again">{t('night.again')}</button>
          <button type="button" className="nh-btn" onClick={toHive} data-testid="night-done">{t('night.home')}</button>
        </div>
      </Night>
    );
  }

  const seconds = Math.ceil(run.left / 1000);
  return (
    <Night title={title} onBack={stop} testId="night-run">
      <div className="nh-status">
        <span data-testid="run-score">{t(game === 'sprint' ? 'night.points' : 'night.steps', { n: score })}</span>
        <span>{t('night.level', { n: run.level })}</span>
        {game === 'sprint'
          ? <span className={seconds <= 10 ? 'low' : ''} role="timer" aria-label={t('night.seconds', { n: seconds })} data-testid="run-clock">{seconds}</span>
          : <span role="img" aria-label={t('night.lives', { n: run.lives })} data-testid="run-lives" data-n={run.lives}>{'⬢'.repeat(run.lives)}{'⬡'.repeat(CLIMB_LIVES - run.lives)}</span>}
      </div>
      {game === 'sprint' && <div className="nh-time" aria-hidden><span style={{ width: `${(100 * run.left) / SPRINT_MS}%` }} /></div>}
      <div key={`${run.place}:${run.slips}`} className={`nh-ask ${run.missed || phase === 'show' ? 'slip' : ''}`} data-testid="run-question" data-answer={forTests(run.q.ans)}>
        <p className="nh-q" aria-live="polite">{phase === 'show' ? solved(run.q, t) : t(run.q.text)}</p>
        {phase === 'show'
          ? <p className="nh-typed wrong"><s>{run.typed}</s></p>
          : <output className="nh-typed" aria-label={t('night.typed')} data-testid="run-typed">{run.typed || ' '}</output>}
      </div>
      {phase === 'show'
        ? <button type="button" className="nh-btn main" autoFocus onClick={() => change(goOn)} data-testid="run-go-on">{t('night.goOn')}</button>
        : (
          <Pad
            onDigit={(d) => { play('tick'); change((r) => typeDigit(r, d)); }}
            onErase={() => change(eraseDigit)}
            corner={game === 'sprint'
              ? { label: t('night.pass'), onClick: () => change(passQuestion), testId: 'run-pass' }
              : { label: 'C', onClick: () => change((r) => ({ ...r, typed: '' })), testId: 'run-clear' }}
          />
        )}
    </Night>
  );
}

// ---------- Comb Path ----------
const FREE = 3; // the tab after the three combs of the day
const cellText = (c: Cell) => `${c.op}${c.n}`;

function CombGame() {
  const { stats, t, play } = useNight();
  const [today] = useState(todayStr);
  const done = combsDone(stats, today);
  const firstOpen = DAILY_STEPS.findIndex((_, i) => !done.includes(i));
  const [tab, setTab] = useState(firstOpen < 0 ? FREE : firstOpen);
  const [free, setFree] = useState(() => ({ seed: freshSeed(), steps: 4 }));
  const [path, setPath] = useState<number[]>([]);
  const [note, setNote] = useState<Msg | null>(null);
  const [hint, setHint] = useState<number | null>(null);
  const comb = useMemo(() => (tab === FREE ? makeComb(`free:${free.seed}`, free.steps) : dailyComb(today, tab)), [tab, free, today]);

  const value = valueOf(comb, path);
  const here = path[path.length - 1] ?? 0;
  const won = path.length > 0 && value === comb.goal;
  const open = won ? [] : NEIGHBOURS[here].filter((i) => i !== 0 && !path.includes(i));
  const stuck = !won && !open.some((i) => step(value, comb.cells[i]!) !== null);

  const move = (p: number[]) => { setPath(p); setNote(null); setHint(null); };
  const show = (i: number) => { setTab(i); move([]); };
  const another = () => { setFree({ seed: freshSeed(), steps: 3 + (freshSeed() % 3) }); setTab(FREE); move([]); };
  const tap = (i: number) => {
    if (won) return;
    if (i === here && path.length) return move(path.slice(0, -1));
    if (!open.includes(i)) return;
    const c = comb.cells[i]!;
    const v = step(value, c);
    if (v === null) {
      play('hmm');
      return setNote({ k: c.op === '÷' ? 'night.comb.notWhole' : c.op === '−' ? 'night.comb.tooSmall' : 'night.comb.tooBig', p: { v: value, n: c.n } });
    }
    move([...path, i]);
    if (v !== comb.goal) return play('tick');
    play('bloom');
    store.updateGrown((s) => recordComb(s, tab === FREE ? `free:${free.seed}` : `day:${today}:${tab}`, tab === FREE ? null : tab, today));
  };
  const help = () => {
    const way = wayOn(comb, path);
    if (way) { setHint(way[0]); setNote(null); } else setNote({ k: 'night.comb.wrongWay' });
  };
  const nextOpen = DAILY_STEPS.findIndex((_, i) => i !== tab && !done.includes(i));

  return (
    <Night title={t('night.path')} onBack={toHive} testId="night-comb">
      <div className="nh-chips tight" role="group" aria-label={t('night.path')}>
        {DAILY_STEPS.map((_, i) => (
          <button key={i} type="button" className={tab === i ? 'on' : ''} aria-pressed={tab === i} onClick={() => show(i)} data-testid={`comb-tab-${i}`} data-done={done.includes(i) || undefined}
            aria-label={t('night.comb.day', { n: i + 1 }) + (done.includes(i) ? `, ${t('night.comb.solved')}` : '')}>
            {i + 1}{done.includes(i) && ' ✓'}
          </button>
        ))}
        <button type="button" className={tab === FREE ? 'on' : ''} aria-pressed={tab === FREE} onClick={() => show(FREE)} data-testid="comb-tab-free">{t('night.comb.free')}</button>
      </div>
      <div className="nh-goal">
        <span><small>{t('night.comb.now')}</small><b data-testid="comb-now">{value}</b></span>
        <span aria-hidden>→</span>
        <span className="gold"><small>{t('night.comb.goal')}</small><b data-testid="comb-goal">{comb.goal}</b></span>
        <span className="nh-soft"><small>{t('night.comb.taken', { n: path.length })}</small><small>{t('night.comb.fewest', { n: comb.fewest })}</small></span>
      </div>
      <div className="nh-comb">
        {COMB_ROWS.map((row, r) => (
          <div key={r} className="nh-row">
            {row.map((i) => {
              const at = path.indexOf(i);
              const cls = i === here ? 'here' : i === 0 || at >= 0 ? 'walked' : open.includes(i) ? (step(value, comb.cells[i]!) === null ? 'closed' : 'open') : 'far';
              return (
                <button
                  key={i} type="button" className={`nh-cell ${cls} ${hint === i ? 'hint' : ''} ${won && (i === 0 || at >= 0) ? 'won' : ''}`} onClick={() => tap(i)}
                  disabled={won || !(open.includes(i) || (i === here && path.length > 0))} data-testid={`comb-cell-${i}`} data-hint={hint === i || undefined}
                  aria-label={i === 0 ? `${t('night.comb.start')} ${comb.start}` : cellText(comb.cells[i]!)}
                >
                  {i === 0 ? comb.start : cellText(comb.cells[i]!)}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="nh-note" role="status" data-testid="comb-note">
        {won
          ? <strong data-testid="comb-won">{path.length === comb.fewest ? t('night.comb.perfect', { n: path.length }) : t('night.comb.done', { n: path.length, f: comb.fewest })}</strong>
          : note ? t(note) : stuck ? t('night.comb.stuck') : path.length === 0 ? t('night.comb.how') : ' '}
      </p>
      {won ? (
        <div className="nh-actions">
          {tab !== FREE && nextOpen < 0 && <p className="nh-best">{t('night.comb.all')}</p>}
          {tab !== FREE && nextOpen >= 0
            ? <button type="button" className="nh-btn main" onClick={() => show(nextOpen)} data-testid="comb-next">{t('night.comb.next')}</button>
            : <button type="button" className="nh-btn main" onClick={another} data-testid="comb-another">{t('night.comb.another')}</button>}
        </div>
      ) : (
        <div className="nh-actions three">
          <button type="button" className="nh-btn" onClick={() => move(path.slice(0, -1))} disabled={!path.length} data-testid="comb-undo">{t('night.comb.undo')}</button>
          <button type="button" className="nh-btn" onClick={() => move([])} disabled={!path.length} data-testid="comb-restart">{t('night.comb.restart')}</button>
          <button type="button" className="nh-btn" onClick={help} data-testid="comb-hint">{t('night.comb.hint')}</button>
        </div>
      )}
    </Night>
  );
}

// ---------- Close Enough ----------
const MONEY = ['tip', 'off', 'gst', 'split', 'year', 'kilo'];
interface GuessPlay { id: string; round: Guess[]; i: number; typed: string; shown: 0 | 1 | 2 | 3 | null; total: number }

function GuessGame() {
  const { stats, t, play } = useNight();
  const [g, setG] = useState<GuessPlay | null>(null);
  const before = useRef(0);
  const max = GUESS_QUESTIONS * GUESS_POINTS;
  const over = !!g && g.i >= g.round.length;
  const running = !!g && !over;
  const start = () => {
    before.current = stats.best.guess ?? 0;
    setG({ id: newId('g'), round: guessRound(freshSeed()), i: 0, typed: '', shown: null, total: 0 });
  };
  const leave = useCallback(() => setG(null), []);
  useEffect(() => (running ? pushOverlay(leave) : undefined), [running, leave]);

  if (!g) {
    return (
      <Night title={t('night.guess')} onBack={toHive} testId="night-intro">
        <div className="nh-card nh-intro">
          <p>{t('night.guess.about')}</p>
          <p className="nh-soft">{t('night.guess.how')}</p>
          {!!stats.best.guess && <p className="nh-best">{t('night.bestOf', { n: stats.best.guess, of: max })}</p>}
          <button type="button" className="nh-btn main" onClick={start} data-testid="night-start">{t('night.start')}</button>
        </div>
      </Night>
    );
  }
  if (over) {
    return (
      <Night title={t('night.guess')} onBack={toHive} testId="night-result">
        <div className="nh-card nh-result">
          <p className="nh-score" data-testid="night-score" data-n={g.total}>{t('night.g.of', { n: g.total, of: max })}</p>
          {g.total > before.current ? <p className="nh-best" data-testid="night-new-best">{t('night.newBest')}</p> : <p className="nh-soft">{before.current ? t('night.bestOf', { n: before.current, of: max }) : t('night.noScore')}</p>}
          <button type="button" className="nh-btn main" onClick={start} data-testid="night-again">{t('night.again')}</button>
          <button type="button" className="nh-btn" onClick={toHive} data-testid="night-done">{t('night.home')}</button>
        </div>
      </Night>
    );
  }

  const q = g.round[g.i];
  const unit = MONEY.includes(q.kind) ? '₹' : '';
  const check = () => {
    if (!g.typed || g.shown !== null) return;
    const shown = guessPoints(q.ans, Number(g.typed));
    play(shown === 3 ? 'good' : shown ? 'pop' : 'hmm');
    setG({ ...g, shown, total: g.total + shown });
  };
  const go = () => {
    const i = g.i + 1;
    if (i >= g.round.length) store.updateGrown((s) => recordGuess(s, g.id, g.total, todayStr()));
    setG({ ...g, i, typed: '', shown: null });
  };
  const away = Math.round(100 * offBy(q.ans, Number(g.typed)));
  return (
    <Night title={t('night.guess')} onBack={leave} testId="night-guess-play">
      <div className="nh-status">
        <span>{t('night.g.of', { n: g.i + 1, of: g.round.length })}</span>
        <span data-testid="guess-total">{t('night.points', { n: g.total })}</span>
      </div>
      <div className="nh-ask words" data-testid="guess-question" data-answer={forTests(Math.round(q.ans))}>
        <p className="nh-q" aria-live="polite">{t(q.text)}</p>
        <output className="nh-typed" aria-label={t('night.typed')} data-testid="guess-typed">{g.typed ? unit + fmt(Number(g.typed)) : ' '}</output>
      </div>
      {g.shown === null ? (
        <>
          <Pad
            onDigit={(d) => { play('tick'); setG({ ...g, typed: (g.typed + d).replace(/^0+/, '').slice(0, 6) }); }}
            onErase={() => setG({ ...g, typed: g.typed.slice(0, -1) })}
            corner={{ label: 'C', onClick: () => setG({ ...g, typed: '' }), testId: 'guess-clear' }}
            onEnter={check}
          />
          <button type="button" className="nh-btn main" onClick={check} disabled={!g.typed} data-testid="guess-check">{t('night.check')}</button>
        </>
      ) : (
        <div className="nh-card nh-result" role="status" data-testid="guess-shown" data-points={g.shown}>
          <p className="nh-score small">{t('night.points', { n: g.shown })}</p>
          <p><strong>{t('night.g.real', { n: unit + fmt(q.ans) })}</strong> <span className="nh-soft">{away === 0 ? t('night.g.exact') : t('night.g.away', { p: away })}</span></p>
          <p className="nh-soft">{t('night.g.way')}: {t(q.trick)}</p>
          <button type="button" className="nh-btn main" autoFocus onClick={go} data-testid="guess-next">{t(g.i + 1 < g.round.length ? 'night.g.next' : 'night.g.result')}</button>
        </div>
      )}
    </Night>
  );
}
