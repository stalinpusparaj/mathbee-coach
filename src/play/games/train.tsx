import { useState } from 'react';
import { msg, type Msg } from '../../engine/types';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Pollen Train: wagons with numbers wait in a siding. The child hooks them on behind the engine so that every wagon
 * is the same step away from the one in front: counting on and back in steps. A few wagons do not belong and stay.
 */
interface Round extends PlayRound {
  /** the whole train from the engine on; the first `given` wagons are hooked on already */
  train: number[];
  given: number;
  /** + counts on, − counts back */
  step: number;
  /** the step is not told: it has to be found between the wagons that are hooked on */
  hidden: boolean;
  /** the wagons in the siding, in the order they stand there */
  siding: number[];
}

/** "4 more" or "4 less" */
const diff = (d: number): Msg => msg(d > 0 ? 'play.train.more' : 'play.train.less', { n: Math.abs(d) });
/** What hooking on `b` behind `a` would do, told with the numbers of the round. */
export const trainSlip = (r: Pick<Round, 'step' | 'hidden' | 'train'>, a: number, b: number): Msg =>
  r.hidden ? msg('play.train.slipFind', { a, b, d: diff(b - a), x: r.train[0], y: r.train[1] }) : msg('play.train.slip', { a, b, d: diff(b - a), k: diff(r.step) });

const LOADS = ['🌼', '🌷', '🌸', '🌻', '🌺', '💐', '🌹'];

/** The engine: a honey pot on wheels with a flower for a funnel. */
const Engine = () => (
  <svg viewBox="0 0 84 78" className="pg-train-engine" aria-hidden>
    <g className="pg-train-puffs"><circle cx="24" cy="9" r="5" /><circle cx="36" cy="5" r="3.5" /><circle cx="46" cy="9" r="2.5" /></g>
    <g stroke="#3d2b1f" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M21 36V23" fill="none" stroke="#487a3d" strokeWidth="6" />
      <path d="M10 15q5.500 5 11 0q5.500 5 11 0l-4 11H14z" fill="#ed8c70" />
      <path d="M8 36h40v26H10q-5-13-2-26z" fill="#f7bf35" />
      <path d="M8 41h40v5q-5 7-10 0q-5 7-10 0q-5 7-10 0q-5 5-10 0z" fill="#fff3c9" strokeWidth="2" />
      <path d="M46 24h30v38H46z" fill="#7fb069" /><path d="M42 24q19-13 38 0z" fill="#a8452a" />
      <rect x="52" y="29" width="18" height="17" rx="4" fill="#e4f5fb" strokeWidth="2.500" />
      <path d="M76 57h8" />
      <g fill="#fffdf5"><circle cx="17" cy="66" r="8.500" /><circle cx="37" cy="66" r="8.500" /><circle cx="63" cy="65" r="10" /></g>
      <path d="M17 62v8M13 66h8M37 62v8M33 66h8M63 59v12M57 65h12" strokeWidth="2" />
    </g>
    <text x="61" y="43" fontSize="14" textAnchor="middle">🐝</text>
  </svg>
);

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<Round>) {
  const t = useT();
  const { train, given, step, hidden, siding } = round;
  const [on, setOn] = useState(given);
  const [stuck, setStuck] = useState<{ n: number; k: number } | null>(null);
  const last = train[on - 1];
  const hook = (n: number) => {
    if (done || train.slice(0, on).includes(n)) return;
    if (n !== train[on]) { setStuck((s) => ({ n, k: (s?.k ?? 0) + 1 })); onSlip(trainSlip(round, last, n)); return; }
    sfx.drop();
    setStuck(null);
    setOn(on + 1);
    if (on + 1 === train.length) onSolved();
  };
  const jump = `${step > 0 ? '+' : '−'}${Math.abs(step)}`;
  const all = on === train.length;
  /** the small arch above a coupling: the step, or a question mark while it is the child's to find */
  const arch = (i: number): string | null => {
    if (i === 0) return null;
    if (all) return jump;
    if (hint < 2) return null;
    return i === on ? (hidden ? '?' : jump) : hidden && i === 1 ? '?' : null;
  };
  return (
    <div className="pg-train">
      <div className={`pg-train-scene ${all ? 'off' : ''}`} role="img" aria-label={t('play.train.say', { list: train.slice(0, on).join(', '), left: train.length - on })}>
        <span className="pg-train-sun" /><span className="pg-train-hill" /><span className="pg-train-hill b" />
        <div className="pg-train-row" style={{ gridTemplateColumns: `minmax(0, 1.35fr) repeat(${train.length}, minmax(0, 1fr))` }}>
          <Engine />
          {train.map((n, i) => (
            <span key={i} className={`pg-train-place ${i < on ? 'on' : ''} ${i === on && hint ? 'next' : ''} ${i === on - 1 && hint && !all ? 'look' : ''}`}>
              {arch(i) && <i className={`pg-train-arch ${Math.abs(step) > 99 ? 'long' : ''}`}>{arch(i)}</i>}
              {i < on && <><span className="pg-train-load">{LOADS[i % LOADS.length]}</span><b className={`pg-train-box c${i % 3} ${n > 99 ? 'long' : ''}`}>{n}</b><span className="pg-train-wheels" /></>}
              {i >= on && <b className="pg-train-box">{i === on ? '?' : ''}</b>}
            </span>
          ))}
        </div>
      </div>
      <div className="pg-train-siding">
        <span className="pg-train-sign" aria-hidden>🐿️</span>
        {siding.map((n, i) => {
          const gone = train.slice(0, on).includes(n);
          return (
            <button key={i} type="button" className={`pg-train-wagon ${gone ? 'gone' : ''} ${all && !gone ? 'stays' : ''}`} onClick={() => hook(n)} disabled={done} aria-disabled={gone} aria-label={t(gone ? 'play.train.isOn' : all ? 'play.train.stays' : 'play.train.wagon', { n })} data-testid={`wagon-${i}`}>
              <b key={stuck?.n === n ? stuck.k : 0} className={`pg-train-box ${stuck?.n === n ? 'stuck' : ''}`}>{n}</b><span className="pg-train-wheels" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default defineGame<Round>({
  id: 'train', icon: '🚂', rounds: 6, Board,
  make(rng, tier, step) {
    const big = tier === 'advance';
    const hidden = big && step >= 4;
    const given = hidden ? (step === 4 ? 3 : 2) : 1;
    const need = !big && step < 2 ? 4 : hidden ? (step === 4 ? 4 : 5) : rng.int(4, 5);
    const length = given + need;
    const by = (big
      ? [() => rng.pick([3, 4]), () => rng.pick([6, 25]), () => rng.pick([50, 100]), () => -rng.pick([3, 4, 6, 25, 50, 100]), () => rng.pick([3, 4, 6, 25, 50]), () => rng.pick([3, 4, 6, 25, 50, 100, -3, -4, -6, -25, -50, -100])]
      : [() => 1, () => -1, () => 2, () => 10, () => 5, () => -rng.pick([2, 5, 10])])[step]();
    const k = Math.abs(by);
    const span = k * (length - 1);
    // `low` is the smallest number of the train. Young children start on the table of the step; later any number will do.
    const top = big ? (k < 10 ? 60 : k < 50 ? 250 : k < 100 ? 500 : 950) : k < 5 ? 20 : k === 5 ? 50 : 100;
    const grid = k === 1 || (k === 2 && !big) || (big && k < 10 && step > 0) ? 1 : k >= 50 && step > 2 ? 10 : k;
    const low = rng.int(1, Math.max(1, Math.floor((top - span) / grid))) * grid;
    const up = Array.from({ length }, (_, i) => low + i * k);
    const train = by > 0 ? up : up.reverse();
    // wagons that do not belong: near the train's numbers, but no step of the train ever lands on them (counting in ones: the wagon next to them is missing)
    const near = k === 1 ? [low - 3, low - 2, low + span + 2, low + span + 3] : up.flatMap((n) => (k === 2 ? [n + 1] : k < 10 ? [n + 1, n - 1, n + 2] : k === 10 ? [n + 5, n + 1, n + 2] : [n + k / 5, n - k / 5, n + 10, n + 5]));
    const odd = rng.shuffle([...new Set(near)].filter((n) => n > 0 && n <= top && (k === 1 || (n - low) % k !== 0)));
    const extra = odd.slice(0, need === 5 || step < 2 ? 1 : 2);
    const siding = rng.shuffle([...train.slice(given), ...extra]);
    const stay = siding.filter((n) => !train.includes(n)).join(', ');
    return {
      train, given, step: by, hidden, siding,
      prompt: hidden ? msg('play.train.find') : msg('play.train.ask', { d: diff(by) }),
      hints: hidden
        ? [msg('play.train.hFind1', { a: train[0], b: train[1] }), msg('play.train.hFind2')]
        : [msg('play.train.h1'), msg('play.train.h2')],
      why: msg(k === 1 ? 'play.train.why1' : 'play.train.why', { d: diff(by), list: train.join(', '), stay }),
      solve: train.slice(given).map((n) => `wagon-${siding.indexOf(n)}`),
    };
  },
  check(r) {
    const errs: string[] = [];
    const need = r.train.slice(r.given);
    const extra = r.siding.filter((n) => !r.train.includes(n));
    if (!r.step || r.train.some((n, i) => i > 0 && n - r.train[i - 1] !== r.step)) errs.push('the step changes');
    if (need.length < 4 || need.length > 5 || r.given < (r.hidden ? 2 : 1)) errs.push('too few or too many wagons');
    if (new Set(r.siding).size !== r.siding.length || need.some((n) => !r.siding.includes(n)) || r.siding.length !== need.length + extra.length) errs.push('the siding does not hold the train');
    if (r.siding.some((n) => r.train.indexOf(n) >= 0 && r.train.indexOf(n) < r.given)) errs.push('a wagon is there twice');
    if (extra.length < 1 || extra.length > 2) errs.push('one or two wagons must stay behind');
    // "no step of this train lands there" must hold for each one left behind, and none may lengthen the train
    if (extra.some((n) => r.train.includes(n - r.step) || r.train.includes(n + r.step))) errs.push('a wagon left behind would fit');
    if ([...r.train, ...r.siding].some((n) => n < 1 || n > 1000)) errs.push('a number is out of range');
    if (need.every((n, i) => r.siding[i] === n)) errs.push('the siding is in order already');
    return errs;
  },
});
