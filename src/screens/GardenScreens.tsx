import { useMemo, useState, type CSSProperties } from 'react';
import { store, useProfile } from '../app/store';
import { launch, launchLevel, restoreItem } from '../app/actions';
import { useLang, useT } from '../i18n/useT';
import { narrationAvailable, speak } from '../audio/speech';
import { ALL_SUBSKILLS, CATEGORIES, CATEGORY_BY_ID, GARDEN_ITEMS } from '../curriculum/curriculum';
import { tierOf } from '../curriculum/tiers';
import { chapterRank } from '../learning/academy';
import { PlayCard } from './PlayScreens';
import { AcademyCorner } from './AcademyScreens';
import { evaluateAll, categoryBloom, isSecure, STATE_RANK } from '../learning/mastery';
import { dueReviews } from '../learning/review';
import { isUnlocked } from '../learning/planner';
import { todayStr } from '../learning/dates';
import { Sprite } from '../components/art';
import { BackButton, BeeSays } from '../components/ui';
import { ParentEntry } from '../components/ParentGate';
import { nextLevelId } from '../adventure/progress';
import { LEVEL_BY_ID, WORLD_BY_ID } from '../adventure/levels';
import { hasSprite, spriteUrl, pickSprite } from '../assets/manifest';
import { LevelBadge, RewardReveal, CountUp } from './RewardScreens';
import { displayName } from '../learning/gamification';
import { MusicToggle } from '../components/MusicToggle';
import { sfx } from '../audio/sfx';
import { JourneyFinale } from '../components/JourneyTrack';
import { hostFor, themeFor } from '../activities/journey';
import type { CategoryId, Stage } from '../engine/types';
import { use3D } from '../three/support';
import { Garden3D, With3D } from '../three/Lazy3D';
import { QuestCard, GiftBox, RestNote, HatBee, FriendFace } from '../components/Fun';
import { currentHat, friendsMet } from '../learning/fun';
import { STAGES } from '../engine/types';
import type { Profile, SessionRecord } from '../learning/types';
import { Modal } from '../components/ui';
import { worldVars, type JourneyTheme } from '../activities/journey';
import { emptyFlightStats, flightWorldSummary } from '../flight/rewards';
import { worldIdForTheme } from './FlightScreen';
import { FLIGHT_WORLD_ORDER } from '../report/flightReport';

/**
 * The garden card's flight world: the one chosen last (picker or last finished flight), else the
 * world of the child's adventure position. Unknown values fall back.
 */
/**
 * The world of the child's adventure position (next unplayed level, else the last one played;
 * meadow at first): the flight world when none has been chosen yet. Shared by the garden card
 * and the home scene so both always show the same "current flight world".
 */
export function adventureFlightWorld(profile: Profile, ev: ReturnType<typeof evaluateAll>): JourneyTheme {
  const nextLevel = profile.familiarised ? nextLevelId(profile, ev) : null;
  return WORLD_BY_ID[LEVEL_BY_ID[nextLevel ?? profile.adventure?.lastLevelId ?? '']?.world]?.theme ?? 'meadow';
}

/** The current flight world with its fallback worked out from the profile (home scene, garden card). */
export function homeFlightWorld(profile: Profile): JourneyTheme {
  if (profile.flight?.lastWorld && FLIGHT_WORLD_ORDER.includes(profile.flight.lastWorld)) return profile.flight.lastWorld;
  return adventureFlightWorld(profile, evaluateAll(profile.attempts, profile.settings.mastery));
}

export function currentFlightWorld(p: Pick<Profile, 'flight'>, fallback: JourneyTheme): JourneyTheme {
  const w = p.flight?.lastWorld;
  return w && FLIGHT_WORLD_ORDER.includes(w) ? w : fallback;
}

/** Choose the next flight world (kept as `flight.lastWorld`, the same field a finished flight sets). */
export function withNextFlightWorld<P extends Pick<Profile, 'flight'>>(p: P, world: JourneyTheme): P {
  if (!FLIGHT_WORLD_ORDER.includes(world)) return p;
  return { ...p, flight: { ...(p.flight ?? emptyFlightStats()), lastWorld: world } };
}

/**
 * The stars earned in a flight world, earned ones only (like the world picker): no hollow ☆ that
 * would read as missed stars. An unflown world says "new" instead, so there is never an empty score.
 */
function FlightStars({ n, runs }: { n: 0 | 1 | 2 | 3; runs: number }) {
  const t = useT();
  if (!runs && !n) return <span className="gx-new">{t('gx.newWorld')}</span>;
  return (
    <span className="gx-stars" role="img" aria-label={t('gx.stars', { n })} data-testid="flight-card-stars" data-stars={n}>
      {Array.from({ length: n }, (_, i) => <span key={i} className="on" aria-hidden>★</span>)}
    </span>
  );
}

/** The garden map's "Bee Flight" card: the current flight world, its stars and best streak, Fly, Change world, My garden. */
function FlightCard({ profile, fallback }: { profile: Profile; fallback: JourneyTheme }) {
  const t = useT();
  const [picking, setPicking] = useState(false);
  const theme = currentFlightWorld(profile, fallback);
  const sum = flightWorldSummary(profile, theme);
  const art = spriteUrl(`world_${theme}`);
  const style = { ...worldVars(theme), ...(art ? { '--world-art': `url(${art})` } : {}) } as CSSProperties;
  // narration (when on): world names are words a pre-reader cannot read alone
  const lang = useLang();
  const canNarrate = !!profile.settings.narration && narrationAvailable(lang);
  const say = (text: string) => { if (canNarrate) speak(text, lang); };
  const worldName = (w: JourneyTheme) => t(WORLD_BY_ID[worldIdForTheme(w)].nameKey);
  const cardLine = `${t('gx.current')}: ${worldName(theme)}.${sum.runs ? '' : ` ${t('gx.newWorld')}`}`;
  const pick = (w: JourneyTheme) => {
    store.updateProfile((p) => withNextFlightWorld(p, w));
    setPicking(false);
    say(worldName(w));
  };
  const openPicker = () => {
    setPicking(true);
    say(t('flightui.pickWorld'));
  };
  return (
    <section className={`gx-flight ${art ? 'has-art' : ''}`} style={style} aria-label={t('gx.card')} data-testid="flight-card" data-world={theme}>
      <div className="gx-art" aria-hidden>
        <FriendFace theme={theme} size={64} />
      </div>
      <div className="gx-body">
        <p className="small gx-kicker">🐝 {t('gx.current')}
          <button type="button" className="icon-btn gx-hear" onClick={() => speak(cardLine, lang)} disabled={!canNarrate} aria-label={t('flight.hear')} title={canNarrate ? t('flight.hear') : t('ui.noVoice')} data-testid="flight-card-hear">🔊</button>
        </p>
        <h2 className="gx-name">{t(WORLD_BY_ID[worldIdForTheme(theme)].nameKey)}</h2>
        <div className="gx-stats">
          <FlightStars n={sum.stars} runs={sum.runs} />
          {sum.bestCombo >= 1 && <span className="gx-streak" data-testid="flight-card-streak">{t('gx.bestStreak', { n: sum.bestCombo })}</span>}
        </div>
        <div className="gx-actions">
          {/* a theme name (not a world id) keeps "back" on the garden map */}
          <button type="button" className="btn primary big" onClick={() => store.setRoute({ name: 'flight', world: theme })} data-testid="flight-btn">🐝 {t('gx.fly')}</button>
          <button type="button" className="btn secondary" onClick={openPicker} data-testid="flight-card-world">🗺️ {t('gx.changeWorld')}</button>
          <button type="button" className="btn secondary" onClick={() => store.setRoute({ name: 'restore' })} data-testid="restore">🌷 {t('gx.myGarden')}</button>
        </div>
      </div>
      {picking && (
        <Modal title={t('flightui.pickWorld')} onClose={() => setPicking(false)}>
          <div className="gx-worlds" role="list">
            {FLIGHT_WORLD_ORDER.map((w) => {
              const here = w === theme;
              const s = flightWorldSummary(profile, w);
              return (
                <button key={w} type="button" role="listitem" className={`gx-world ${here ? 'here' : ''}`} style={worldVars(w) as CSSProperties}
                  onClick={() => pick(w)} aria-current={here || undefined} data-testid={`flight-world-${w}`}>
                  <FriendFace theme={w} size={44} />
                  <span className="gx-world-name">{t(WORLD_BY_ID[worldIdForTheme(w)].nameKey)}</span>
                  {s.stars > 0 && <span className="gx-world-stars" aria-label={t('gx.stars', { n: s.stars })}>{'★'.repeat(s.stars)}</span>}
                  {here && <span className="small gx-world-here">{t('gx.picked')}</span>}
                </button>
              );
            })}
          </div>
          <button type="button" className="btn small secondary" onClick={() => setPicking(false)} data-testid="flight-world-back">{t('flightui.backToPause')}</button>
        </Modal>
      )}
    </section>
  );
}

function Flowers({ n, label }: { n: number; label: string }) {
  return (
    <span className="blooms" aria-label={label}>
      {[0, 1, 2].map((i) => <span key={i} className={i < n ? 'on' : ''} aria-hidden>✿</span>)}
    </span>
  );
}

export function GardenMapScreen() {
  const t = useT();
  const profile = useProfile();
  const [listView, setListView] = useState(false);
  const threeD = use3D();
  const ev = useMemo(() => (profile ? evaluateAll(profile.attempts, profile.settings.mastery) : {}), [profile?.attempts, profile?.settings.mastery]);
  if (!profile) return null;
  const due = dueReviews(profile.reviews, todayStr()).length;
  const tier = tierOf(profile);
  // the painted map and the 3D garden are laid out for the Class 1 places; Advance shows its chapters
  const chapters = tier.id === 'advance';
  const unscreened = tier.assessmentOrder.filter((c) => !profile.screened.includes(c));
  const mission = !profile.familiarised
    ? { label: t('ui.missionControls'), go: () => store.setRoute({ name: 'controls' }), id: 'controls' }
    : unscreened.length > 0
      ? { label: t('ui.missionCheckup', { n: unscreened.length }), go: () => launch('assessment'), id: 'assessment' }
      : due > 0
        ? { label: t('ui.missionReview', { n: due }), go: () => launch('review'), id: 'review' }
        : { label: t('ui.missionDaily'), go: () => launch('daily'), id: 'daily' };
  // the adventure path is the child's main way forward; practice missions stay one tap away
  const nextLevel = profile.familiarised ? nextLevelId(profile, ev) : null;
  const recommendedCat = unscreened[0];
  // Bee Flight from the garden flies in the chosen world, else the world of the child's adventure
  // position (meadow at first)
  const flightWorld = adventureFlightWorld(profile, ev);
  const mapArt = { wide: spriteUrl('bg_map_wide'), tall: spriteUrl('bg_map_tall') };

  const map2d = (
    <div className={`map ${mapArt.wide || mapArt.tall ? 'has-art' : ''}`} role="group" aria-label={t('ui.gardenMap')}
      style={{ ['--map-wide' as string]: mapArt.wide ? `url(${mapArt.wide})` : undefined, ['--map-tall' as string]: `url(${mapArt.tall ?? mapArt.wide})` }}>
      <svg className="map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d="M14 22 C30 10 50 30 62 14 S 86 30 86 22 M14 22 C10 36 20 44 12 46 S 30 50 34 42 S 50 34 58 40 S 80 52 84 48 M12 46 C10 60 18 70 14 72 S 30 74 36 68 S 50 60 58 66 S 76 80 82 74 M36 68 C32 80 28 86 30 90 S 50 96 62 90" stroke="#e8c98f" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <ellipse cx="48" cy="56" rx="9" ry="5" fill="#9fd3ee" />
      </svg>
      <div className="map-ambient" aria-hidden>
        <span className="butterfly b1">🦋</span><span className="butterfly b2">🦋</span><span className="butterfly b3">🦋</span>
        <span className="map-bee"><Sprite id="bee" size={40} decorative /></span>
      </div>
      {GARDEN_ITEMS.filter((g) => profile.garden.includes(g.id) && hasSprite(g.sprite)).map((g) => (
        <span key={g.id} className="garden-item" style={{ left: `${g.x}%`, top: `${g.y}%` }}><Sprite id={g.sprite} size={46} decorative /></span>
      ))}
      {CATEGORIES.map((c) => {
        const bloom = categoryBloom(c.id, ev);
        return (
          <button key={c.id} type="button" className={`location ${recommendedCat === c.id ? 'recommended' : ''}`} style={{ left: `${c.map.x}%`, top: `${c.map.y}%` }}
            onClick={() => store.setRoute({ name: 'category', category: c.id })} data-testid={`loc-${c.id}`}>
            <Sprite id={c.icon} size={58} decorative />
            <span className="loc-name">{t(`cat.${c.id}`)}</span>
            <Flowers n={bloom} label={t('ui.bloomLevel', { n: bloom })} />
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="screen garden">
      <header className="topbar">
        <BackButton onClick={() => store.setRoute({ name: 'welcome' })} label={t('ui.back')} />
        <div className="row">
          <div className="nectar" aria-label={t('ui.nectarCount', { n: profile.nectar })}>🍯 {profile.nectar}</div>
          <MusicToggle compact />
        </div>
        {chapters ? <span /> : <button type="button" className="btn small secondary" onClick={() => setListView((v) => !v)} aria-pressed={listView} data-testid="list-toggle">
          {listView ? t('ui.mapView') : t('ui.listView')}
        </button>}
      </header>

      <div className="progress-row">
        <LevelBadge profile={profile} compact />
        <button type="button" className="btn secondary sticker-btn" onClick={() => store.setRoute({ name: 'stickers' })} data-testid="sticker-book-btn">📒 {t('ui.stickers')}</button>
      </div>

      <section className="mission-card">
        <HatBee hat={currentHat(profile)} size={64} className="bee-idle" />
        <div>
          <p className="small">{t('ui.todaysMission')}</p>
          {nextLevel ? (
            <button type="button" className="btn primary big" onClick={() => launchLevel(nextLevel)} data-testid="adventure-next">
              🌼 {t('ui.nextAdventure', { title: t(LEVEL_BY_ID[nextLevel].titleKey) })}
            </button>
          ) : !profile.familiarised && (
            <button type="button" className="btn primary big" onClick={mission.go} data-testid="mission">{mission.label}</button>
          )}
          <div className="row wrap mission-more">
            <button type="button" className={`btn ${nextLevel || !profile.familiarised ? 'secondary' : 'primary'} adventure-tile`} onClick={() => store.setRoute({ name: 'adventure' })} data-testid="adventure-btn">
              🗺️ {t('ui.adventureWorlds')}
            </button>
            {profile.familiarised && (
              <button type="button" className="btn secondary" onClick={mission.go} data-testid="mission">{mission.label}</button>
            )}
          </div>
        </div>
      </section>

      {chapters ? <AcademyCorner profile={profile} /> : <FlightCard profile={profile} fallback={flightWorld} />}

      <PlayCard />

      <QuestCard profile={profile} />
      <GiftBox profile={profile} />

      <nav className="quick-row" aria-label={t('ui.activities')}>
        <button type="button" className="btn secondary" onClick={() => launch('daily')} data-testid="daily">{t('ui.dailyPractice')}</button>
        <button type="button" className="btn secondary" onClick={() => store.setRoute({ name: 'review-due' })} data-testid="review">{t('ui.review')} {due > 0 && <span className="count">{due}</span>}</button>
      </nav>

      {listView || chapters ? (
        <ul className="cat-list" data-testid="category-list">
          {tier.categories.map((c) => {
            const bloom = categoryBloom(c.id, ev);
            const rank = chapters ? chapterRank(profile, ev, c.id) : null;
            const tried = tier.subskills.some((s) => s.category === c.id && ev[s.id]?.attempts > 0);
            return (
              <li key={c.id}>
                <button type="button" className="cat-row" onClick={() => store.setRoute({ name: 'category', category: c.id })} data-testid={`cat-${c.id}`}>
                  <Sprite id={c.icon.startsWith('bird:') ? c.icon : c.icon} size={48} decorative />
                  <span className="cat-name">{t(`cat.${c.id}`)}<small>{t(c.topicKey)}</small></span>
                  <Flowers n={bloom} label={t('ui.bloomLevel', { n: bloom })} />
                  {rank?.earned ? <span className="chip rank" data-testid={`rank-${c.id}`}>🎓 {t(`rank.${c.id}`)}</span>
                    : <span className="small muted">{!tried ? t('ui.notTriedYet') : rank ? t('rank.progress', { n: rank.secure, total: rank.total }) : ''}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        threeD ? (
          <With3D flat={map2d}>
            <Garden3D
              names={Object.fromEntries(CATEGORIES.map((c) => [c.id, t(`cat.${c.id}`)])) as Record<CategoryId, string>}
              blooms={Object.fromEntries(CATEGORIES.map((c) => [c.id, categoryBloom(c.id, ev)])) as Record<CategoryId, number>}
              recommended={recommendedCat}
              owned={profile.garden}
              onOpen={(c) => store.setRoute({ name: 'category', category: c })}
              onItem={() => { if (profile.settings.sound !== false) sfx.chime(); }}
              label={t('ui.gardenMap')}
              hint={t('ui.drag3d')}
              friends={friendsMet(profile)}
              hat={currentHat(profile)}
            />
          </With3D>
        ) : map2d
      )}
      <footer className="garden-foot">
        <ParentEntry />
      </footer>
    </div>
  );
}

export function CategoryScreen({ category }: { category: CategoryId }) {
  const t = useT();
  const profile = useProfile();
  const ev = useMemo(() => (profile ? evaluateAll(profile.attempts, profile.settings.mastery) : {}), [profile?.attempts, profile?.settings.mastery]);
  if (!profile) return null;
  const cat = CATEGORY_BY_ID[category];
  const stageName = (s: Stage) => t(`stage.${s}`);
  return (
    <div className="screen category">
      <header className="topbar">
        <BackButton onClick={() => store.setRoute({ name: 'map' })} label={t('ui.back')} />
        <h1><Sprite id={cat.icon} size={40} decorative /> {t(`cat.${category}`)}</h1>
        <span />
      </header>
      <p className="lead">{t(`catGoal.${category}`)}</p>
      <div className="stage-cards">
        {STAGES.map((stage) => {
          const subs = ALL_SUBSKILLS.filter((s) => s.category === category && s.stage === stage);
          const open = subs.filter((s) => isUnlocked(s, ev, profile));
          const secure = subs.filter((s) => isSecure(ev[s.id])).length;
          const lessonTarget = open.find((s) => !isSecure(ev[s.id])) ?? open[0];
          return (
            <section key={stage} className={`stage-card ${stage}`} data-testid={`stage-${stage}`}>
              <h2>{stageName(stage)}</h2>
              <p className="small">{t(`stageDesc.${stage}`)}</p>
              <ul className="sub-list">
                {subs.map((s) => (
                  <li key={s.id} className={isUnlocked(s, ev, profile) ? '' : 'locked'}>
                    <span>{t(`subChild.${s.id}`)}</span>
                    {s.source === 'extension' && <span className="chip ext">{t('ui.extension')}</span>}
                    {!isUnlocked(s, ev, profile) && <span className="chip">{t('ui.later')}</span>}
                    <Flowers n={Math.min(3, Math.max(0, STATE_RANK[ev[s.id].state] - 2))} label={t(`state.${ev[s.id].state}`)} />
                  </li>
                ))}
              </ul>
              <div className="row wrap">
                <button type="button" className="btn secondary" onClick={() => lessonTarget && launch('lesson', { subskill: lessonTarget.id, category })} disabled={!lessonTarget} data-testid={`learn-${stage}`}>{t('ui.learn')}</button>
                <button type="button" className="btn primary" onClick={() => launch('practice', { category, stage })} disabled={!open.length} data-testid={`practise-${stage}`}>{t('ui.practise')}</button>
              </div>
              <p className="small muted">{t('ui.secureCount', { n: secure, total: subs.length })}</p>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function ResultsScreen({ record, newNectar }: { record: SessionRecord; newNectar: number }) {
  const t = useT();
  const profile = useProfile();
  const cats = record.categories.map((c) => t(`cat.${c}`)).join(', ');
  const suggestion = profile && dueReviews(profile.reviews, todayStr()).length ? t('ui.suggestReview') : t('ui.suggestDaily');
  // a friend met for the first time on this journey
  const [newFriend] = useState(() => {
    if (!profile || !record.completed || !record.questions || !record.categories.length) return null;
    const theme = themeFor(record.categories);
    if (hostFor(record.categories)) return null; // that friend has a world of their own, not a garden house
    const before = friendsMet({ sessions: profile.sessions.filter((x) => x.id !== record.id) });
    return before.includes(theme) ? null : theme;
  });
  return (
    <div className="screen results" data-testid="results">
      <BeeSays pose={pickSprite('bee_celebrate', 'bee')}>
        <h1>{profile && displayName(profile.nickname)
          ? t(record.completed ? 'ui.wellDoneName' : 'ui.niceWorkName', { name: displayName(profile.nickname) })
          : t(record.completed ? 'ui.wellDone' : 'ui.niceWork')}</h1>
        <p>{record.completed ? t('ui.sessionDone') : t('ui.stoppedEarly')}</p>
      </BeeSays>
      <div className="stat-row">
        <div className="stat pop-in"><strong><CountUp to={record.independentCorrect} /></strong><span>{t('ui.onYourOwn')}</span></div>
        <div className="stat pop-in d2"><strong><CountUp to={record.supportedCompleted} /></strong><span>{t('ui.withHelp')}</span></div>
        <div className="stat pop-in d3"><strong>🍯 <CountUp to={newNectar} /></strong><span>{t('ui.nectarEarned')}</span></div>
      </div>
      {record.questions > 0 && record.categories.length > 0 && (
        <JourneyFinale theme={themeFor(record.categories)} host={hostFor(record.categories)} completed={record.completed} steps={record.questions}
          name={(profile && displayName(profile.nickname)) || t('ui.friend')} hat={profile ? currentHat(profile) : null} />
      )}
      {newFriend && (
        <div className="new-friend pop-in" role="status" data-testid="new-friend">
          <FriendFace theme={newFriend} size={72} />
          <strong>{t('fun.newFriend', { friend: t(`friend.${newFriend}`) })}</strong>
        </div>
      )}
      {profile && <GiftBox profile={profile} />}
      <RewardReveal />
      {profile && <LevelBadge profile={profile} />}
      {profile && <RestNote profile={profile} />}
      {cats && <p className="small">{t('ui.youPractised', { what: cats })}</p>}
      <p className="small">{t('ui.nextIdea')}: {suggestion}</p>
      <div className="row wrap center">
        <button type="button" className="btn primary big" onClick={() => store.setRoute({ name: 'restore' })} data-testid="to-restore">{t('ui.restoreGarden')}</button>
        <button type="button" className="btn secondary" onClick={() => store.setRoute({ name: 'map' })} data-testid="to-map">{t('ui.backToGarden')}</button>
      </div>
    </div>
  );
}

export function RestoreScreen() {
  const t = useT();
  const profile = useProfile();
  const [just, setJust] = useState<string | null>(null);
  if (!profile) return null;
  return (
    <div className="screen restore">
      <header className="topbar">
        <BackButton onClick={() => store.setRoute({ name: 'map' })} label={t('ui.back')} />
        <h1>{t('ui.restoreGarden')}</h1>
        <div className="nectar">🍯 {profile.nectar}</div>
      </header>
      <p className="lead">{t('ui.restoreLead')}</p>
      <div className="restore-grid">
        {GARDEN_ITEMS.filter((g) => hasSprite(g.sprite)).map((g) => {
          const owned = profile.garden.includes(g.id);
          return (
            <div key={g.id} className={`restore-card ${owned ? 'owned' : ''} ${just === g.id ? 'bloom' : ''}`}>
              <Sprite id={g.sprite} size={72} decorative />
              <p>{t(`garden.${g.id}`)}</p>
              {owned ? <span className="chip">{t('ui.inGarden')}</span> : (
                <button type="button" className="btn small" disabled={profile.nectar < g.cost} onClick={() => { restoreItem(g.id); setJust(g.id); }} data-testid={`restore-${g.id}`}>
                  🍯 {g.cost}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ReviewDueScreen() {
  const t = useT();
  const profile = useProfile();
  if (!profile) return null;
  const today = todayStr();
  const due = dueReviews(profile.reviews, today);
  const upcoming = Object.entries(profile.reviews).filter(([, r]) => r.due > today).sort((a, b) => (a[1].due < b[1].due ? -1 : 1)).slice(0, 5);
  return (
    <div className="screen review-due">
      <header className="topbar"><BackButton onClick={() => store.setRoute({ name: 'map' })} label={t('ui.back')} /><h1>{t('ui.review')}</h1><span /></header>
      {due.length ? (
        <>
          <BeeSays><p>{t('ui.reviewLead', { n: due.length })}</p></BeeSays>
          <ul className="sub-list">{due.map((s) => <li key={s}>{t(`subChild.${s}`)}</li>)}</ul>
          <button type="button" className="btn primary big" onClick={() => launch('review')} data-testid="start-review">{t('ui.startReview')}</button>
        </>
      ) : (
        <>
          <BeeSays><p>{t('ui.nothingDue')}</p></BeeSays>
          <button type="button" className="btn primary big" onClick={() => launch('daily')}>{t('ui.dailyPractice')}</button>
        </>
      )}
      {upcoming.length > 0 && (
        <section className="card">
          <h2 className="small">{t('ui.comingUp')}</h2>
          <ul className="sub-list">{upcoming.map(([s, r]) => <li key={s}>{t(`subChild.${s}`)} <span className="muted small">{r.due}</span></li>)}</ul>
        </section>
      )}
    </div>
  );
}
