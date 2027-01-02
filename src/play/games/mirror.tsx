import { useState, type CSSProperties } from 'react';
import { msg, type Msg } from '../../engine/types';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Mirror Wings: one wing of a butterfly has spots, the other gets the same ones as in a mirror. A place is named by
 * its line along the fold and by its steps away from the fold, so partners are simply the two places with the same
 * name: same line, same number of steps. That counting is the move.
 */
export const SPOTS = ['dot', 'star', 'tri', 'heart'] as const;
export type SpotKind = (typeof SPOTS)[number];
export interface Spot { line: number; step: number; kind: SpotKind }
export interface MirrorRound extends PlayRound {
  /** the fold lies flat: the finished wing is above it, and lines are columns */
  flat: boolean;
  /** how many lines there are along the fold, and how many steps away from it */
  lines: number; steps: number;
  /** the finished wing */
  spots: Spot[];
  /** what can be picked, in the order of the buttons */
  kinds: SpotKind[];
  /** the second wing is full already, but the partner of spots[of] sits on this step instead of its own */
  stray?: { of: number; step: number };
  /** colours of the wings */
  look: number;
}
type Place = { line: number; step: number };
const same = (a: Place, b: Place) => a.line === b.line && a.step === b.step;
const cell = (p: Place) => `cell-${p.line}-${p.step}`;

/** What a tap on an empty place without a partner says: how far it is from the fold, and how far the spot is. */
export function farMsg(round: MirrorRound, placed: Spot[], at: Place): Msg {
  const f = round.flat ? 'F' : '';
  const line = round.spots.filter((s) => s.line === at.line);
  if (!line.length) return msg(`play.mirror.none${f}`);
  const open = line.filter((s) => !placed.some((p) => same(p, s))).sort((a, b) => Math.abs(a.step - at.step) - Math.abs(b.step - at.step))[0];
  return open ? msg(`play.mirror.far${f}`, { a: at.step, b: open.step }) : msg(`play.mirror.full${f}`, { a: at.step });
}

const SHAPE: Record<SpotKind, string> = {
  dot: 'M20 6a14 14 0 1 0 0 28a14 14 0 1 0 0-28Z',
  star: 'M20 3l5 11 12 1.500-9 8 2.500 12L20 29.500 9.500 35.500 12 23.500 3 15.500 15 14Z',
  tri: 'M20 5L36 33H4Z',
  heart: 'M20 35C6 25 3 18 5 12C8 5 17 5 20 12C23 5 32 5 35 12C37 18 34 25 20 35Z',
};
const SpotArt = ({ kind, flip }: { kind: SpotKind; flip?: boolean }) => (
  <svg viewBox="0 0 40 40" className={`pg-mirror-spot k-${kind} ${flip ? 'flip' : ''}`} aria-hidden><path d={SHAPE[kind]} /></svg>
);
/** One wing, drawn to the right of the fold (x = 0). The other is the same path, mirrored; a flat fold swaps x and y. */
const WING = 'M0 -98C14 -112 44 -124 78 -128C112 -131 121 -104 116 -72C113 -40 111 -14 97 0C110 12 114 40 114 68C114 98 104 116 78 118C42 120 12 112 0 96Z';

function Wings({ flat }: { flat: boolean }) {
  return (
    <svg className="pg-mirror-art" viewBox={flat ? '-120 -116 240 232' : '-116 -120 232 240'} preserveAspectRatio="none" aria-hidden>
      <g transform={flat ? 'matrix(0 1 1 0 0 0)' : undefined}>{[1, -1].map((s) => <path key={s} d={WING} transform={`scale(${s} 1)`} vectorEffect="non-scaling-stroke" />)}</g>
    </svg>
  );
}

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<MirrorRound>) {
  const t = useT();
  const { flat, lines, steps, spots, kinds, stray } = round;
  const [placed, setPlaced] = useState<Spot[]>(() => (stray ? spots.map((s, i) => (i === stray.of ? { ...s, step: stray.step } : s)) : []));
  const [kind, setKind] = useState<SpotKind>(kinds[0]);
  /** the wrong spot has been picked up and waits for its place */
  const [held, setHeld] = useState(false);
  const home = stray && spots[stray.of];
  const isStray = (p: Place) => !!stray && !!home && p.line === home.line && p.step === stray.step;
  const name = (p: Place, k?: SpotKind) => t(`play.mirror.cell${flat ? 'F' : ''}`, { line: p.line + 1, step: p.step, what: t(k ? `play.mirror.${k}` : 'play.mirror.empty') });

  const press = (at: Place) => {
    if (done) return;
    const here = placed.find((p) => same(p, at));
    const partner = spots.find((s) => same(s, at));
    if (stray) {
      if (isStray(at)) { sfx.pop(); setHeld(!held); return; }
      if (here) { onSlip(msg('play.mirror.fits', { a: at.step })); return; }
      if (!partner) { onSlip(farMsg(round, placed, at)); return; }
      sfx.drop(); setHeld(false); setPlaced(spots); onSolved(); // the one free partner: the stray spot goes home
      return;
    }
    if (here) { sfx.pop(); setPlaced(placed.filter((p) => p !== here)); return; }
    if (!partner) { onSlip(farMsg(round, placed, at)); return; }
    if (partner.kind !== kind) { onSlip(msg('play.mirror.kind', { kind: msg(`play.mirror.${partner.kind}`), mine: msg(`play.mirror.${kind}`) })); return; }
    sfx.drop();
    setPlaced([...placed, partner]);
    if (placed.length + 1 === spots.length) onSolved();
  };

  // hint 2 lights up one spot that still waits for its partner, and numbers the steps of its line
  const glow = hint >= 2 && !done ? home ?? spots.find((s) => !placed.some((p) => same(p, s))) : undefined;
  const along = Array.from({ length: lines }, (_, i) => i);
  const away = Array.from({ length: steps }, (_, i) => i + 1);
  const pos = (p: Place, first: boolean): CSSProperties => {
    const d = (first ? steps + 1 - p.step : p.step), l = p.line + 1;
    return flat ? { gridRow: d, gridColumn: l } : { gridRow: l, gridColumn: d };
  };
  const places = along.flatMap((line) => away.map((step) => ({ line, step })));
  const grid = { '--l': lines, '--s': steps } as CSSProperties;
  const n = spots.length;
  return (
    <div className={`pg-mirror ${flat ? 'flat' : ''} look${round.look} ${kinds.length > 1 && !stray ? 'choose' : ''}`} style={grid}>
      <div className={`pg-mirror-fly ${done ? 'flap' : ''}`}>
        <Wings flat={flat} />
        <div className="pg-mirror-wing" role="img" aria-label={`${t('play.mirror.ready')} ${spots.map((s) => name(s, s.kind)).join('; ')}`}>
          {places.map((p) => {
            const s = spots.find((x) => same(x, p));
            return <span key={cell(p)} className={`pg-mirror-cell ${s ? 'full' : ''} ${glow && same(glow, p) ? 'glow' : ''}`} style={pos(p, true)}>{s && <SpotArt kind={s.kind} />}{glow?.line === p.line && <i className="num">{p.step}</i>}</span>;
          })}
        </div>
        <span className="pg-mirror-body" aria-hidden><svg viewBox="0 0 40 24"><path d="M18 22C16 12 12 6 6 5M22 22C24 12 28 6 34 5" /><circle cx="5" cy="5" r="3" /><circle cx="35" cy="5" r="3" /></svg></span>
        <div className="pg-mirror-wing" role="group" aria-label={t('play.mirror.other')}>
          {places.map((p) => {
            const s = placed.find((x) => same(x, p));
            const up = held && isStray(p);
            return (
              <button key={cell(p)} type="button" data-once className={`pg-mirror-cell ${s ? 'full' : ''} ${up ? 'held' : ''}`} style={pos(p, false)} onClick={() => press(p)} aria-disabled={done} aria-pressed={stray ? up : !!s} aria-label={name(p, s?.kind)} data-testid={cell(p)}>
                {s && <SpotArt kind={s.kind} flip={flat} />}{glow?.line === p.line && <i className="num">{p.step}</i>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="pg-mirror-side">
        {kinds.length > 1 && !stray && (
          <div className="pg-mirror-pots" role="group" aria-label={t('play.mirror.pick')}>
            {kinds.map((k, i) => <button key={k} type="button" className={k === kind ? 'on' : ''} onClick={() => { if (!done) { sfx.tap(i); setKind(k); } }} aria-pressed={k === kind} aria-label={t(`play.mirror.${k}`)} data-testid={`pot-${i}`}><SpotArt kind={k} /></button>)}
          </div>
        )}
        {!stray && <p className="pg-mirror-sum num" aria-live="polite">{done ? `${n} + ${n} = ${2 * n}` : `${n} + ${placed.length}`}</p>}
      </div>
    </div>
  );
}

/** [kinds of spot, spots, what is special] for each step */
type Plan = [kinds: number, spots: number, special?: 'flat' | 'find'];
const PLAN: Record<'class1' | 'advance', Plan[]> = {
  class1: [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [2, 5]],
  advance: [[2, 4], [2, 5], [2, 5, 'flat'], [2, 6, 'find'], [3, 6], [3, 7, 'flat']],
};

/** The tests to press: for each kind, pick it (the first is picked already), then tap the partners. */
function way(r: Pick<MirrorRound, 'spots' | 'kinds' | 'stray'>): string[] {
  if (r.stray) { const s = r.spots[r.stray.of]; return [cell({ line: s.line, step: r.stray.step }), cell(s)]; }
  return r.kinds.flatMap((k, i) => [...(i ? [`pot-${i}`] : []), ...r.spots.filter((s) => s.kind === k).map(cell)]);
}

export default defineGame<MirrorRound>({
  id: 'mirror', icon: '🦋', rounds: 6, Board,
  make(rng, tier, step) {
    const big = tier === 'advance';
    const [k, n, special] = PLAN[big ? 'advance' : 'class1'][Math.min(step, 5)];
    const flat = special === 'flat';
    const lines = flat ? 6 : 4, steps = flat ? 2 : 3;
    const kinds = rng.shuffle(SPOTS).slice(0, k);
    const all = rng.shuffle(Array.from({ length: lines * steps }, (_, i) => ({ line: Math.floor(i / steps), step: (i % steps) + 1 })));
    const spots = all.slice(0, n).map((p, i): Spot => ({ ...p, kind: i < k ? kinds[i] : rng.pick(kinds) })).sort((a, b) => a.line - b.line || a.step - b.step);
    let stray: MirrorRound['stray'];
    if (special === 'find') {
      const free = all.slice(n).filter((p) => spots.some((s) => s.line === p.line));
      const to = free.length ? rng.pick(free) : undefined;
      if (to) stray = { of: spots.indexOf(rng.pick(spots.filter((s) => s.line === to.line))), step: to.step };
    }
    const key = special === 'find' ? 'find' : flat ? 'flat' : k > 1 ? 'pick' : 'ask';
    return {
      flat, lines, steps, spots, kinds, stray, look: rng.int(0, 2),
      prompt: msg(`play.mirror.${key}`),
      hints: [msg(special === 'find' ? 'play.mirror.h1find' : 'play.mirror.h1'), msg(special === 'find' ? 'play.mirror.h2find' : flat ? 'play.mirror.h2F' : 'play.mirror.h2')],
      why: big ? msg('play.mirror.why2', { n, all: 2 * n }) : msg('play.mirror.why', { n, all: 2 * n }),
      solve: way({ spots, kinds, stray }),
    };
  },
  check(r) {
    const errs: string[] = [];
    if (r.spots.some((s) => s.line < 0 || s.line >= r.lines || s.step < 1 || s.step > r.steps)) errs.push('a spot is off the wing');
    if (new Set(r.spots.map(cell)).size !== r.spots.length || r.spots.length < 2) errs.push('each spot needs its own place');
    if (new Set(r.kinds).size !== r.kinds.length || r.kinds.some((k) => !r.spots.some((s) => s.kind === k)) || r.spots.some((s) => !r.kinds.includes(s.kind))) errs.push('the spots to pick are not those on the wing');
    // moved over instead of mirrored, the pattern must look different: otherwise the fold does not matter
    if (r.spots.every((s) => r.spots.some((x) => x.line === s.line && x.step === r.steps + 1 - s.step && x.kind === s.kind))) errs.push('a plain copy would fit as well');
    if (new Set(r.spots.map((s) => s.line)).size < 2) errs.push('all spots are in one line');
    if (r.prompt.k === 'play.mirror.find') {
      const home = r.stray && r.spots[r.stray.of];
      if (!r.stray || !home) errs.push('no spot is in the wrong place');
      else if (r.stray.step < 1 || r.stray.step > r.steps || r.spots.some((s) => same(s, { line: home.line, step: r.stray!.step }))) errs.push('the wrong place is taken');
    }
    if (r.solve.join() !== way(r).join()) errs.push('the way to solve it does not fit');
    return errs;
  },
});
