import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { store, useProfile, useStore } from '../app/store';
import { launch } from '../app/actions';
import { useT } from '../i18n/useT';
import { TRANSLATION_STATUS } from '../i18n/i18n';
import { buildReport } from '../report/parentReport';
import { todayStr } from '../learning/dates';
import { ENABLED_TIERS, TIERS, tierOf } from '../curriculum/tiers';
import { STATE_RANK } from '../learning/mastery';
import type { Competition, Settings, TierId } from '../learning/types';
import { exportPayload, validateImport } from '../persistence/schema';
import { BackButton, Modal } from '../components/ui';
import { narrationAvailable } from '../audio/speech';
import { AVATARS } from './WelcomeScreens';
import { Sprite } from '../components/art';
import { canPrint, printPage, saveTextFile, shareTextFile } from '../app/platform';
import { inShell, installVoice, onVoicesChange } from '../app/shell';
import { pushOverlay } from '../app/backNav';
import { music } from '../audio/music';
import { ParentPlay } from './PlayScreens';
import { flightInsights } from '../report/flightReport';
import { GATES_PER_RUN } from '../flight/types';
import { WORLD_BY_ID } from '../adventure/levels';
import { worldIdForTheme } from './FlightScreen';
import { FriendFace } from '../components/Fun';
import type { Profile } from '../learning/types';
import { GROWN_UPS } from '../grown/flag';

const pct = (c: number, n: number) => (n ? `${c}/${n} (${Math.round((100 * c) / n)}%)` : '—');

export function ParentDashboard() {
  const t = useT();
  const profile = useProfile();
  const report = useMemo(() => (profile ? buildReport(profile, todayStr()) : null), [profile]);
  if (!profile || !report) return null;
  const tier = tierOf(profile);
  const evidenced = tier.subskills.length - report.totals['not-assessed'];
  const go = (a: (typeof report.nextActions)[number]['action']) => {
    if (a.kind === 'lesson' || a.kind === 'practice') launch(a.kind, { subskill: a.subskill });
    else if (a.kind === 'review') launch('review');
    else if (a.kind === 'assessment') launch('assessment');
    else if (a.kind === 'fluency') launch('fluency', { subskill: a.subskill });
    else if (a.kind === 'worksheet') store.setRoute({ name: 'tests' });
  };
  return (
    <div className="screen parent" data-testid="parent">
      <header className="topbar">
        <BackButton onClick={() => store.setRoute({ name: 'map' })} label={t('ui.back')} />
        <h1>{t('p.title', { name: profile.nickname || t('ui.friend') })}</h1>
        <span />
      </header>
      <nav className="row wrap">
        <button type="button" className="btn small secondary" onClick={() => store.setRoute({ name: 'setup' })} data-testid="to-setup">{t('p.setup')}</button>
        <button type="button" className="btn small secondary" onClick={() => store.setRoute({ name: 'settings' })} data-testid="to-settings">{t('p.settings')}</button>
        <button type="button" className="btn small secondary" onClick={() => store.setRoute({ name: 'tests' })} data-testid="to-tests">{t('pp.tests')}</button>
        {GROWN_UPS && <button type="button" className="btn small secondary" onClick={() => store.setRoute({ name: 'grown' })} data-testid="to-night">🌙 {t('night.title')}</button>}
        {canPrint() && <button type="button" className="btn small secondary" onClick={() => void printPage('Number Garden report')} data-testid="print-report">{t('pp.print')}</button>}
      </nav>

      <section className="card disclosure">
        <h2>{t('p.scope')}</h2>
        <p>{t('p.scopeText', { attempts: report.attemptsTotal, evidenced, total: tier.subskills.length, notAssessed: report.totals['not-assessed'] })}</p>
        <p className="small muted">{t('p.noReadiness')}</p>
      </section>

      <section className="card">
        <h2>{t('p.nextActions')}</h2>
        <ol className="next-actions">
          {report.nextActions.map((a) => (
            <li key={a.key}><span>{t(a.msg)}</span> <button type="button" className="btn tiny" onClick={() => go(a.action)}>{t('p.start')}</button></li>
          ))}
        </ol>
      </section>

      <section className="card home-ideas" data-testid="home-ideas">
        <h2>{t('pp.home')}</h2>
        <p className="small muted">{t('pp.homeNote')}</p>
        <div className="home-cols">
          <div>
            <h3>{t('pp.tryHome')}</h3>
            <ul>{report.home.tryAtHome.map((h) => <li key={h.key}>{t(h.msg)}</li>)}</ul>
          </div>
          <div>
            <h3>{t('pp.playTogether')}</h3>
            <ul>{report.home.playTogether.map((h) => <li key={h.key}>{t(h.msg)}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>{t('p.statements')}</h2>
        {report.statements.length === 0 ? <p className="muted">{t('p.noEvidence')}</p> : (
          <ul className="statements" data-testid="statements">
            {report.statements.filter((s) => s.kind === 'can').map((s) => <li key={`c${s.subskill}`} className="can">✔ {t('p.can', { skill: t(`sub.${s.subskill}`) })}</li>)}
            {report.statements.filter((s) => s.kind === 'support').map((s) => <li key={`s${s.subskill}`} className="support">● {t('p.support', { skill: t(`sub.${s.subskill}`) })}</li>)}
            {report.statements.filter((s) => s.kind === 'assess').map((s) => <li key={`a${s.subskill}`} className="assess">○ {t('p.assess', { topic: t(`cat.${s.subskill.slice(0, 3)}`) })}</li>)}
          </ul>
        )}
      </section>

      {/* the worksheet table lists the Class 1 photographs */}
      {tier.id === 'class1' && <section className="card">
        <h2>{t('p.coverage')}</h2>
        <table className="data">
          <thead><tr><th>{t('p.ref')}</th><th>{t('p.worksheetItem')}</th><th>{t('p.status')}</th></tr></thead>
          <tbody>
            {report.coverage.map((c) => (
              <tr key={c.ref}><td>{c.ref}</td><td>{c.description}{c.readable === 'partial' && <em className="muted"> ({t('p.partlyReadable')})</em>}</td><td className={`status ${c.status}`}>{t(`p.cov.${c.status}`)}</td></tr>
            ))}
          </tbody>
        </table>
      </section>}

      <section className="card">
        <h2>{t('p.byTopic')}</h2>
        <div className="table-scroll">
          <table className="data">
            <thead><tr><th>{t('p.topic')}</th><th>{t('p.independent')}</th><th>{t('p.assisted')}</th><th>{t('p.plainFormat')}</th><th>{t('p.skills')}</th></tr></thead>
            <tbody>
              {report.categories.map((r) => (
                <tr key={r.category}>
                  <td>{t(`cat.${r.category}`)}</td>
                  <td>{pct(r.independent.correct, r.independent.total)}</td>
                  <td>{r.assisted.total ? `${r.assisted.completed}/${r.assisted.total}` : '—'}</td>
                  <td>{pct(r.plain.correct, r.plain.total)}</td>
                  <td className="small">{(Object.entries(r.states) as [keyof typeof r.states, number][]).filter(([, n]) => n > 0).map(([s, n]) => `${n} ${t(`state.${s}`)}`).join(' · ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted">{t('p.independentNote')}</p>
      </section>

      <section className="card">
        <h2>{t('p.errors')}</h2>
        <p className="small muted">{t('p.errorsNote')}</p>
        {report.observations.length === 0 ? <p className="muted">{t('p.noErrors')}</p> : (
          <ul className="observations">
            {report.observations.slice(0, 10).map((o) => (
              <li key={`${o.subskill}${o.tag}`}>
                <strong>{t(`sub.${o.subskill}`)}</strong>: {t(`tag.${o.tag}`)} — {t(`kind.${o.kind}`)}
                <span className="small muted"> · {t('p.seenTimes', { n: o.occurrences })} · {t('p.followUps', { c: o.followUps.correct, n: o.followUps.total })} · {t(`conf.${o.confidence}`)} · {o.evidence.map((e) => e.date).join(', ')}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>{t('p.retention')}</h2>
        {report.retention.length === 0 ? <p className="muted">{t('p.noRetention')}</p> : (
          <ul>{report.retention.map((r) => <li key={r.subskill}>{t(`sub.${r.subskill}`)}: {r.checks.map((c) => `${c.date} ${c.pass ? '✔' : '✗'}`).join(', ')}</li>)}</ul>
        )}
        {report.dueReviews.length > 0 && <p className="small">{t('p.reviewsDue', { n: report.dueReviews.length })}</p>}
      </section>

      <section className="card">
        <h2>{t('p.formats')}</h2>
        <p>{t('p.formatsText', { plain: pct(report.plainOverall.correct, report.plainOverall.total), inter: pct(report.interactiveOverall.correct, report.interactiveOverall.total) })}</p>
      </section>

      <section className="card">
        <h2>{t('p.speed')}</h2>
        <p className="small muted">{t('p.speedNote')}</p>
        {report.speed.length === 0 ? <p className="muted">{t('p.noSpeed')}</p> : (
          <table className="data"><thead><tr><th>{t('p.skill')}</th><th>{t('p.earlier')}</th><th>{t('p.recent')}</th><th>n</th></tr></thead>
            <tbody>{report.speed.map((s) => <tr key={s.subskill}><td>{t(`sub.${s.subskill}`)}</td><td>{(s.earlierMs / 1000).toFixed(1)} s</td><td>{(s.recentMs / 1000).toFixed(1)} s</td><td>{s.n}</td></tr>)}</tbody>
          </table>
        )}
        <FluencyOffers />
      </section>

      <FlightSection profile={profile} />
      <ParentPlay profile={profile} />

      <section className="card">
        <h2>{t('p.history')}</h2>
        <ul className="history">
          {[...profile.sessions].reverse().slice(0, 12).map((s) => (
            <li key={s.id}>{s.date} · {t(`mode.${s.mode}`)} · {t('p.historyRow', { q: s.questions, ind: s.independentCorrect, sup: s.supportedCompleted })}{s.completed ? '' : ` · ${t('p.stoppedEarly')}`}</li>
          ))}
          {[...profile.mockHistory].reverse().slice(0, 6).map((m) => <li key={m.id}>{m.date} · {t(m.kind === 'official' ? 'ui.officialShort' : 'ui.genericShort')} · {m.correct}/{m.total}</li>)}
          {profile.sessions.length + profile.mockHistory.length === 0 && <li className="muted">{t('p.noHistory')}</li>}
        </ul>
      </section>

      <details className="card">
        <summary>{t('p.skillDetail')}</summary>
        <table className="data">
          <thead><tr><th>{t('p.skill')}</th><th>{t('p.state')}</th><th>{t('p.latest')}</th><th>{t('p.missing')}</th></tr></thead>
          <tbody>
            {tier.subskills.map((s) => {
              const e = report.evidence[s.id];
              return (
                <tr key={s.id}>
                  <td>{t(`sub.${s.id}`)}{s.source === 'extension' && <em className="muted"> ({t('ui.extension')})</em>}</td>
                  <td>{t(`state.${e.state}`)}</td>
                  <td>{e.window.length ? `${e.windowCorrect}/${e.window.length}` : '—'}</td>
                  <td className="small">{e.state === 'not-assessed' ? '' : e.missing.map((m) => t(`miss.${m}`)).join(', ')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="small muted">{t('p.masteryNote', { c: profile.settings.mastery.correct, w: profile.settings.mastery.window })}</p>
      </details>
    </div>
  );
}

/** Bee Flight for grown-ups: flights, gates and the best first-try share per world, plus one tip. Never speed. */
function FlightSection({ profile }: { profile: Profile }) {
  const t = useT();
  const fl = useMemo(() => flightInsights(profile), [profile]);
  const worldName = (w: (typeof fl.rows)[number]['world']) => t(WORLD_BY_ID[worldIdForTheme(w)].nameKey);
  return (
    <section className="card gx-parent" data-testid="parent-flight">
      <h2>🐝 {t('gx.p.title')}</h2>
      <p className="small muted">{t('gx.p.note')}</p>
      {fl.runs === 0 ? <p className="muted">{t('gx.p.none')}</p> : (
        <>
          <p data-testid="parent-flight-totals">{t('gx.p.totals', { runs: fl.runs, gates: fl.gates, pct: fl.firstTryPct ?? 0 })}</p>
          <ul className="gx-bars">
            {fl.rows.map((r) => (
              <li key={r.world} className={r.runs ? '' : 'unflown'} data-testid={`parent-flight-${r.world}`}>
                <span className="gx-bar-label"><FriendFace theme={r.world} size={28} /> {worldName(r.world)}</span>
                <span className="gx-bar" role="img"
                  aria-label={r.bestFirstTry === null ? t(r.runs ? 'gx.p.oldDetail' : 'gx.p.noDetail') : t('gx.p.best', { n: r.bestFirstTry, total: GATES_PER_RUN })}>
                  <span className="gx-bar-fill" style={{ width: `${Math.round(100 * (r.share ?? 0))}%` }} />
                </span>
                <span className="small gx-bar-text">
                  {r.runs ? `${t('gx.p.row', { runs: r.runs, gates: r.gates })} · ` : ''}
                  {r.bestFirstTry === null ? t(r.runs ? 'gx.p.oldDetail' : 'gx.p.noDetail') : t('gx.p.best', { n: r.bestFirstTry, total: GATES_PER_RUN })}
                </span>
              </li>
            ))}
          </ul>
          <div className="gx-tip" data-testid="parent-flight-tip">
            <h3>{t('gx.p.tipTitle')}</h3>
            {fl.weakest ? (
              <p>{t('gx.p.tipWorld', { world: worldName(fl.weakest) })} {t(`gx.p.tip.${fl.weakest}`)}</p>
            ) : <p>{t('gx.p.allGood')}</p>}
          </div>
        </>
      )}
    </section>
  );
}

function FluencyOffers() {
  const t = useT();
  const profile = useProfile();
  const report = useMemo(() => (profile ? buildReport(profile, todayStr()) : null), [profile]);
  if (!profile || !report) return null;
  const ready = tierOf(profile).subskills.filter((s) => STATE_RANK[report.evidence[s.id].state] >= STATE_RANK['practising-independently'] && report.evidence[s.id].meetsAccuracy);
  if (!ready.length) return <p className="small muted">{t('p.fluencyLocked')}</p>;
  return (
    <div className="row wrap">
      <span className="small">{t('p.fluencyReady')}</span>
      {ready.slice(0, 4).map((s) => <button key={s.id} type="button" className="btn tiny secondary" onClick={() => launch('fluency', { subskill: s.id })}>{t(`sub.${s.id}`)}</button>)}
    </div>
  );
}

export function ParentSetup() {
  const t = useT();
  const profile = useProfile();
  const [c, setC] = useState<Competition | null>(profile?.competition ?? null);
  if (!profile || !c) return null;
  const save = () => {
    store.updateProfile((p) => ({ ...p, competition: c }));
    store.setRoute({ name: 'parent' });
  };
  const numOrNull = (v: string) => (v === '' ? null : Math.max(1, Math.min(300, Math.round(Number(v)) || 1)));
  return (
    <div className="screen setup">
      <header className="topbar"><BackButton onClick={() => store.setRoute({ name: 'parent' })} label={t('ui.back')} /><h1>{t('p.setup')}</h1><span /></header>
      <form className="card form" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <label className="field-row"><span>{t('p.compName')}</span><input value={c.name} maxLength={60} onChange={(e) => setC({ ...c, name: e.target.value })} data-testid="comp-name" /></label>
        <label className="field-row"><span>{t('p.compDate')}</span><input type="date" value={c.date} onChange={(e) => setC({ ...c, date: e.target.value })} /></label>
        <label className="field-row"><span>{t('p.examLang')}</span>
          <select value={c.examLanguage} onChange={(e) => setC({ ...c, examLanguage: e.target.value as Competition['examLanguage'] })}>
            <option value="">{t('p.notSure')}</option><option value="en">English</option><option value="ta">தமிழ்</option>
          </select>
        </label>
        <fieldset>
          <legend>{t('p.rules')}</legend>
          <p className="small muted">{t('p.rulesNote')}</p>
          <label className="field-row"><span>{t('p.duration')}</span><input type="number" min={1} value={c.durationMin ?? ''} onChange={(e) => setC({ ...c, durationMin: numOrNull(e.target.value) })} /></label>
          <label className="field-row"><span>{t('p.qCount')}</span><input type="number" min={1} value={c.questionCount ?? ''} onChange={(e) => setC({ ...c, questionCount: numOrNull(e.target.value) })} data-testid="comp-count" /></label>
          <label className="field-row"><span>{t('p.marks')}</span><input type="number" min={1} value={c.marksPerQuestion ?? ''} onChange={(e) => setC({ ...c, marksPerQuestion: numOrNull(e.target.value) })} /></label>
          <label className="field-row"><span>{t('p.scoring')}</span><input value={c.scoring} maxLength={120} onChange={(e) => setC({ ...c, scoring: e.target.value })} /></label>
          <label className="field-row"><span>{t('p.navigation')}</span>
            <select value={c.navigation} onChange={(e) => setC({ ...c, navigation: e.target.value as Competition['navigation'] })}>
              <option value="free">{t('p.navFree')}</option><option value="forward">{t('p.navForward')}</option>
            </select>
          </label>
          <label className="check"><input type="checkbox" checked={c.rulesConfirmed} onChange={(e) => setC({ ...c, rulesConfirmed: e.target.checked })} data-testid="rules-confirmed" /> {t('p.confirmRules')}</label>
        </fieldset>
        <button type="submit" className="btn primary" data-testid="save-setup">{t('p.save')}</button>
      </form>
    </div>
  );
}

export function SettingsScreen() {
  const t = useT();
  const profile = useProfile();
  const storage = useStore((s) => s.storage);
  const storageError = useStore((s) => s.storageError);
  const musicOn = useStore((s) => s.app.music !== false);
  const [importMsg, setImportMsg] = useState<{ ok: boolean; lines: string[] } | null>(null);
  const [confirmReset, setConfirmReset] = useState<'profile' | 'all' | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // every hook runs before the early return below (Rules of Hooks)
  const [exportText, setExportText] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
  // re-render when the phone's voice list changes (e.g. after installing the Tamil voice)
  const [, refreshVoices] = useReducer((n: number) => n + 1, 0);
  useEffect(() => onVoicesChange(() => refreshVoices()), []);
  if (!profile) return null;
  const s = profile.settings;
  const set = (patch: Partial<Settings>) => store.updateProfile((p) => ({ ...p, settings: { ...p.settings, ...patch } }));
  const backupFile = () => ({ name: `mathbee-coach-${todayStr()}.json`, json: JSON.stringify(exportPayload(store.get().app, new Date().toISOString()), null, 1) });
  const exportData = async () => {
    const { name, json } = backupFile();
    const res = await saveTextFile(name, json);
    // no save surface available: show the data to copy instead
    setExportText(res === 'unavailable' ? json : null);
    setBackupMsg(res === 'saved' ? t('pp.backupSaved') : res === 'declined' ? t('pp.backupCancelled') : null);
  };
  const shareData = async () => {
    const { name, json } = backupFile();
    const res = await shareTextFile(name, json);
    setExportText(res === 'unavailable' ? json : null);
    setBackupMsg(res === 'shared' ? t('pp.backupShared') : res === 'declined' ? t('pp.backupCancelled') : null);
  };
  const canShare = inShell() || (typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  // fields added for 1.0; older saves may not have them yet
  const openAll = s.adventureOpenAll ?? false;
  const dailyLimit = s.dailyLimitMin ?? 0;
  const haptics = s.haptics ?? true;
  const copyExport = async () => {
    try { await navigator.clipboard.writeText(exportText ?? ''); } catch { (document.getElementById('export-text') as HTMLTextAreaElement | null)?.select(); }
  };
  const importData = async (f: File) => {
    try {
      if (f.size > 20_000_000) throw new Error('too large');
      const res = validateImport(JSON.parse(await f.text()));
      if (res.ok) {
        store.setApp(res.state);
        setImportMsg({ ok: true, lines: [t('s.importOk')] });
      } else setImportMsg({ ok: false, lines: res.errors });
    } catch {
      setImportMsg({ ok: false, lines: [t('s.importBad')] });
    }
  };
  const resetProfile = () => {
    const app = store.get().app;
    store.setApp({ ...app, profiles: app.profiles.filter((p) => p.id !== profile.id), activeProfileId: null });
    store.setRoute({ name: 'welcome' });
  };
  return (
    <div className="screen settings">
      <header className="topbar"><BackButton onClick={() => store.setRoute({ name: 'parent' })} label={t('ui.back')} /><h1>{t('p.settings')}</h1><span /></header>
      <section className="card form">
        <h2>{t('s.child')}</h2>
        <div className="avatar-grid">
          {AVATARS.map((a) => (
            <button key={a} type="button" className={`avatar ${profile.avatar === a ? 'on' : ''}`} onClick={() => store.updateProfile((p) => ({ ...p, avatar: a }))} aria-pressed={profile.avatar === a} aria-label={a}>
              <Sprite id={a} size={48} decorative />
            </button>
          ))}
        </div>
        <label className="field-row"><span>{t('ui.nickname')}</span><input value={profile.nickname} maxLength={20} onChange={(e) => store.updateProfile((p) => ({ ...p, nickname: e.target.value.slice(0, 20) }))} /></label>
        <label className="field-row"><span>{t('ui.language')}</span>
          <select value={profile.language} onChange={(e) => store.updateProfile((p) => ({ ...p, language: e.target.value as 'en' | 'ta' }))} data-testid="language">
            <option value="en">English</option><option value="ta">தமிழ்</option>
          </select>
        </label>
        <p className="small muted">{t('s.tamilStatus', { status: TRANSLATION_STATUS.ta, voice: narrationAvailable('ta') ? t('s.yes') : t('s.no') })}</p>
        {inShell() ? (
          <div className="voice-row">
            <button type="button" className="btn secondary" onClick={() => installVoice('ta')} data-testid="install-voice">{t('pp.installVoice')}</button>
            <p className="small muted">{t('pp.voiceNote')}</p>
          </div>
        ) : <p className="small muted">{t('pp.voiceWeb')}</p>}
      </section>
      <section className="card form">
        <h2>{t('s.play')}</h2>
        <label className="check"><input type="checkbox" checked={s.sound} onChange={(e) => set({ sound: e.target.checked })} /> {t('s.sound')}</label>
        <label className="check"><input type="checkbox" checked={musicOn} onChange={(e) => { store.setMusic(e.target.checked); if (e.target.checked) music.start(); else music.stop(); }} data-testid="music-setting" /> {t('s.music')}</label>
        <label className="check"><input type="checkbox" checked={s.narration} onChange={(e) => set({ narration: e.target.checked })} /> {t('s.narration')}</label>
        <label className="field-row"><span>{t('s.motion')}</span>
          <select value={s.reducedMotion} onChange={(e) => set({ reducedMotion: e.target.value as Settings['reducedMotion'] })}>
            <option value="system">{t('s.motionSystem')}</option><option value="on">{t('s.motionReduce')}</option><option value="off">{t('s.motionFull')}</option>
          </select>
        </label>
        <label className="field-row"><span>{t('s.graphics')}</span>
          <select value={s.graphics ?? 'auto'} onChange={(e) => set({ graphics: e.target.value as Settings['graphics'] })} data-testid="graphics-setting">
            <option value="auto">{t('s.graphicsAuto')}</option><option value="3d">{t('s.graphics3d')}</option><option value="2d">{t('s.graphics2d')}</option>
          </select>
        </label>
        <label className="field-row"><span>{t('s.minutes')}</span><input type="number" min={3} max={30} value={s.sessionMinutes} onChange={(e) => set({ sessionMinutes: Math.max(3, Math.min(30, Number(e.target.value) || 10)) })} data-testid="minutes" /></label>
      </section>
      <section className="card form" data-testid="grown-up-settings">
        <h2>{t('pp.grownUp')}</h2>
        <label className="field-row"><span>{t('pp.dailyLimit')}</span>
          <select value={dailyLimit} onChange={(e) => set({ dailyLimitMin: Number(e.target.value) as Settings['dailyLimitMin'] })} data-testid="daily-limit">
            <option value={0}>{t('pp.limitOff')}</option>
            {[15, 20, 30].map((n) => <option key={n} value={n}>{t('pp.limitMin', { n })}</option>)}
          </select>
        </label>
        <p className="small muted">{t('pp.limitNote')}</p>
        {ENABLED_TIERS.length > 1 && (
          <label className="field-row"><span>{t('tier.pick')}</span>
            <select value={tierOf(profile).id} onChange={(e) => store.updateProfile((p) => ({ ...p, tier: e.target.value as TierId }))} data-testid="tier-setting">
              {ENABLED_TIERS.map((id) => <option key={id} value={id}>{t(TIERS[id].nameKey)}</option>)}
            </select>
            <small className="muted">{t('tier.keepNote')}</small>
          </label>
        )}
        {tierOf(profile).id === 'advance' && <label className="check"><input type="checkbox" checked={!!s.challengeClock} onChange={(e) => set({ challengeClock: e.target.checked })} data-testid="challenge-clock" /> {t('chal.clockSetting')}</label>}
        <label className="check"><input type="checkbox" checked={openAll} onChange={(e) => set({ adventureOpenAll: e.target.checked })} data-testid="open-all" /> {t('pp.openAll')}</label>
        <label className="check"><input type="checkbox" checked={haptics} onChange={(e) => set({ haptics: e.target.checked })} data-testid="haptics-setting" /> {t('pp.haptics')}</label>
      </section>
      <section className="card form">
        <h2>{t('s.learning')}</h2>
        <p className="small muted">{t('s.heuristicNote')}</p>
        <label className="field-row"><span>{t('s.masteryCorrect')}</span><input type="number" min={1} max={20} value={s.mastery.correct} onChange={(e) => set({ mastery: { ...s.mastery, correct: Math.max(1, Math.min(s.mastery.window, Number(e.target.value) || 8)) } })} /></label>
        <label className="field-row"><span>{t('s.masteryWindow')}</span><input type="number" min={3} max={20} value={s.mastery.window} onChange={(e) => set({ mastery: { ...s.mastery, window: Math.max(3, Math.min(20, Number(e.target.value) || 10)) } })} /></label>
        <label className="field-row"><span>{t('s.intervals')}</span>
          <input value={s.reviewIntervals.join(', ')} onChange={(e) => {
            const v = e.target.value.split(/[,\s]+/).map(Number).filter((n) => Number.isInteger(n) && n > 0 && n <= 60);
            if (v.length) set({ reviewIntervals: v });
          }} />
        </label>
        <label className="check"><input type="checkbox" checked={s.unlockRegrouping} onChange={(e) => set({ unlockRegrouping: e.target.checked })} /> {t('s.regroup')}</label>
        <label className="check"><input type="checkbox" checked={s.showExtensions} onChange={(e) => set({ showExtensions: e.target.checked })} /> {t('s.extensions')}</label>
      </section>
      <section className="card form">
        <h2>{t('s.data')}</h2>
        <p className="small">{t(`s.storage.${storage}`)}{storageError ? ` (${storageError})` : ''}</p>
        <p className="small muted">{t('s.privacy')}</p>
        <div className="row wrap">
          <button type="button" className="btn secondary" onClick={exportData} data-testid="export">{t('pp.backup')}</button>
          {canShare && <button type="button" className="btn secondary" onClick={shareData} data-testid="export-share">{t('pp.backupShare')}</button>}
          <button type="button" className="btn secondary" onClick={() => fileRef.current?.click()} data-testid="import">{t('s.import')}</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} data-testid="import-file" />
        </div>
        {exportText !== null && (
          <div className="notice ok">
            <p>{t('s.exportCopy')}</p>
            <textarea id="export-text" readOnly value={exportText} rows={5} style={{ width: '100%' }} />
            <button type="button" className="btn small" onClick={copyExport}>{t('s.copy')}</button>
          </div>
        )}
        {backupMsg && <p className="small" role="status" data-testid="backup-msg">{backupMsg}</p>}
        {importMsg && <div className={`notice ${importMsg.ok ? 'ok' : 'bad'}`} role="status" data-testid="import-msg">{importMsg.lines.map((l, i) => <p key={i}>{l}</p>)}</div>}
        <div className="row wrap">
          <button type="button" className="btn danger" onClick={() => setConfirmReset('profile')} data-testid="reset-profile">{t('s.resetProfile')}</button>
          <button type="button" className="btn danger" onClick={() => setConfirmReset('all')} data-testid="reset-all">{t('s.resetAll')}</button>
        </div>
      </section>
      <section className="card">
        <p className="small muted">{t('s.about')}</p>
        <button type="button" className="btn small secondary" onClick={() => setShowPrivacy(true)} data-testid="privacy-link">{t('pp.privacy')}</button>
      </section>
      {showPrivacy && <PrivacySheet onClose={() => setShowPrivacy(false)} />}
      {confirmReset && (
        <Modal title={t('s.confirmTitle')} onClose={() => setConfirmReset(null)}>
          <p>{t(confirmReset === 'all' ? 's.confirmAll' : 's.confirmProfile')}</p>
          <div className="row">
            <button type="button" className="btn secondary" onClick={() => setConfirmReset(null)} data-testid="reset-cancel">{t('ui.cancel')}</button>
            <button type="button" className="btn danger" onClick={() => { const k = confirmReset; setConfirmReset(null); if (k === 'all') void store.resetAll(); else resetProfile(); }} data-testid="reset-confirm">{t('s.yesReset')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}


/**
 * The bundled privacy policy (public/privacy.html), shown inside the app: the Android app has no
 * internet access, and leaving the app from the grown-up area would be confusing.
 */
function PrivacySheet({ onClose }: { onClose: () => void }) {
  const t = useT();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => pushOverlay(onClose), [onClose]);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => prev?.focus?.();
  }, []);
  return (
    <div className="modal-backdrop privacy-backdrop" role="presentation">
      <div className="privacy-sheet" role="dialog" aria-modal="true" aria-label={t('pp.privacyTitle')} data-testid="privacy-sheet">
        <header className="row spread">
          <h2>{t('pp.privacyTitle')}</h2>
          <button ref={ref} type="button" className="btn small secondary" onClick={onClose} data-testid="privacy-close">{t('pp.close')}</button>
        </header>
        <iframe className="privacy-frame" src={`${import.meta.env.BASE_URL}privacy.html`} title={t('pp.privacyTitle')} sandbox="allow-same-origin" />
      </div>
    </div>
  );
}
