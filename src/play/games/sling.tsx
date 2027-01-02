import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { msg } from '../../engine/types';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Seed Sling: a flower bed is a number line with few marks. The child judges where the asked number lies, moves the
 * arrow there by big and small hops (or by tapping the bed) and lets the seed go. Near enough, and it grows; if not,
 * a flag with the landed number stays on the line, so every try makes the next one easier.
 */
interface Line { min: number; max: number; /** ticks on the line */ marks: number[]; /** the ticks with a number */ named: number[]; small: number; big: number; /** still grows this far away */ tol: number }
interface Round extends PlayRound, Line { target: number; start: number }

/** One hop of the arrow; the fence at each end stops it. */
export const hop = (l: Pick<Line, 'min' | 'max'>, at: number, d: number) => Math.min(l.max, Math.max(l.min, at + d));
const MOVES = [['bb', -1, 'big'], ['b', -1, 'small'], ['f', 1, 'small'], ['ff', 1, 'big']] as const;

/** The shortest way for the arrow from its start to the place nearest to the target; null = it cannot get near enough. */
function route(r: Line & { target: number; start: number }): string[] | null {
  const way = new Map<number, string[]>([[r.start, []]]);
  for (const at of way.keys()) for (const [id, dir, size] of MOVES) {
    const to = hop(r, at, dir * r[size]);
    if (!way.has(to)) way.set(to, [...way.get(at)!, `sling-${id}`]);
  }
  const best = [...way.keys()].reduce((a, b) => (Math.abs(b - r.target) < Math.abs(a - r.target) ? b : a));
  return Math.abs(best - r.target) <= r.tol ? [...way.get(best)!, 'sling-go'] : null;
}

/** The numbered marks left and right of a place. */
const around = (r: Pick<Line, 'named'>, v: number) => ({ lo: Math.max(...r.named.filter((m) => m <= v)), hi: Math.min(...r.named.filter((m) => m >= v)) });
/** Near the right end a flag blows to the left, to stay on the bed. */
const back = (l: Pick<Line, 'min' | 'max'>, f: number) => f - l.min > (l.max - l.min) * 0.8;
/** Flags whose cloths would cover each other get poles of different height. */
function poles(l: Pick<Line, 'min' | 'max'>, flags: number[]): number[] {
  const wide = (l.max - l.min) * 0.16;
  const from = flags.map((f) => (back(l, f) ? f - wide : f));
  const level: number[] = [];
  flags.forEach((_, i) => {
    let h = 0;
    while (h < 3 && from.some((g, j) => j < i && level[j] === h && Math.abs(g - from[i]) < wide)) h++;
    level.push(h);
  });
  return level;
}
const still = () => document.documentElement.classList.contains('reduce-motion') || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<Round>) {
  const t = useT();
  const { min, max, marks, named, small, big, tol, target, start } = round;
  const [at, setAt] = useState(start);
  const [flags, setFlags] = useState<number[]>([]);
  const [fly, setFly] = useState<number | null>(null);
  const [grown, setGrown] = useState<number | null>(null);
  const line = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const flying = useRef(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const x = (v: number) => `${((v - min) / (max - min)) * 100}%`;
  const move = (to: number) => { if (done || flying.current) return; if (to !== at) sfx.hop(); setAt(to); };
  /** A tap on the bed brings the arrow to the nearest place it can stand on. */
  const point = (e: MouseEvent) => {
    const box = line.current?.getBoundingClientRect();
    if (!box?.width) return;
    const v = min + ((e.clientX - box.left) / box.width) * (max - min);
    move(hop(round, start + Math.round((v - start) / small) * small, 0));
  };
  const land = () => {
    flying.current = false;
    setFly(null);
    if (Math.abs(at - target) <= tol) { setGrown(at); onSolved(); return; }
    sfx.drop();
    setFlags((f) => [...f.filter((v) => v !== at), at].slice(-7));
    onSlip(msg(at < target ? 'play.sling.short' : 'play.sling.far', { at, n: target }));
  };
  const go = () => {
    if (done || flying.current) return;
    if (still()) { land(); return; }
    flying.current = true;
    sfx.whoosh();
    setFly(at);
    timer.current = window.setTimeout(land, 480);
  };

  const here = around(round, at);
  const want = around(round, target);
  const level = poles(round, flags);
  const say = [t('play.sling.say', { marks: named.join(', ') }), t(here.lo === here.hi ? 'play.sling.sayOn' : 'play.sling.sayIn', { lo: here.lo, hi: here.hi }), ...(flags.length ? [t('play.sling.sayFlags', { list: [...flags].sort((a, b) => a - b).join(', ') })] : [])].join(' ');
  return (
    <div className={`pg-sling ${done ? 'grown' : ''}`}>
      <div className="pg-sling-bed" onClick={point}>
        <i className="pg-sling-sun" aria-hidden /><i className="pg-sling-hill" aria-hidden /><i className="pg-sling-hill two" aria-hidden />
        <span className={`pg-sling-thrower ${fly !== null ? 'let' : ''}`} aria-hidden>
          <svg viewBox="0 0 40 46" width="40" height="46"><path d="M20 45V26M20 28C11 25 8 17 9 6M20 28c9-3 12-11 11-22" fill="none" stroke="#3d2b1f" strokeWidth="8" strokeLinecap="round" /><path d="M20 45V26M20 28C11 25 8 17 9 6M20 28c9-3 12-11 11-22" fill="none" stroke="#b57a42" strokeWidth="4" strokeLinecap="round" /><path className="band" d="M9 9Q20 20 31 9" fill="none" stroke="#a8452a" strokeWidth="3" strokeLinecap="round" /></svg>
          <b>🐿️</b>
        </span>
        <div className="pg-sling-line" ref={line} role="img" aria-label={say}>
          {hint >= 2 && !done && <span className="pg-sling-lit" style={{ left: x(want.lo), width: `calc(${x(want.hi)} - ${x(want.lo)})` }} />}
          {marks.map((m) => <span key={m} className={`pg-sling-mark ${named.includes(m) ? 'named' : ''}`} style={{ left: x(m) }}>{named.includes(m) && <b>{m}</b>}</span>)}
          {flags.map((f, i) => <span key={f} className={`pg-sling-flag l${level[i]}`} style={{ left: x(f) }}><b className={back(round, f) ? 'back' : ''}>{f}</b></span>)}
          {!done && <span className="pg-sling-arrow" style={{ left: x(at) }}><svg viewBox="0 0 28 26" width="28" height="26"><path d="M14 24 3 10h6V2h10v8h6z" fill="#f7bf35" stroke="#3d2b1f" strokeWidth="2.5" strokeLinejoin="round" /></svg></span>}
          {fly !== null && <span className="pg-sling-seed" style={{ left: x(fly) }}><i /></span>}
          {done && <span className="pg-sling-plant" style={{ left: x(grown ?? target) }}><b>{grown ?? target}</b><span>🌻</span></span>}
          {done && grown !== null && grown !== target && <span className="pg-sling-true" style={{ left: x(target) }}>{target}</span>}
        </div>
      </div>
      <div className="pg-sling-keys">
        {MOVES.map(([id, dir, size]) => (
          <button key={id} type="button" className={`pg-sling-hop ${size}`} onClick={() => move(hop(round, at, dir * (size === 'big' ? big : small)))} disabled={done} aria-label={t(`play.sling.${id}`)} data-testid={`sling-${id}`}>
            <svg viewBox="0 0 48 30" width="48" height="30" style={dir < 0 ? { transform: 'scaleX(-1)' } : undefined} aria-hidden>
              {size === 'big' ? <path d="M5 25C8 2 36 2 40 20M32 15l8 7 5-10" /> : <path d="M14 24c2-11 16-11 18-2M25 17l7 7 5-8" />}
            </svg>
          </button>
        ))}
        <button type="button" className="btn primary pg-sling-go" onClick={go} disabled={done} data-testid="sling-go">{t('play.sling.go')}</button>
      </div>
    </div>
  );
}

const every = (min: number, max: number, by: number) => Array.from({ length: (max - min) / by + 1 }, (_, i) => min + i * by);
/** The bed of each round. `unit`: asked numbers are multiples of it. */
function bed(big: boolean, step: number): Line & { unit: number } {
  const of = (min: number, max: number, marks: number[], small: number, hopBig: number, tol: number, unit: number, named = marks) => ({ min, max, marks, named, small, big: hopBig, tol, unit });
  if (!big) {
    if (step < 2) return of(0, 10, [0, 5, 10], 1, 3, 0, 1);
    if (step < 4) return of(0, 20, every(0, 20, step === 2 ? 5 : 10), 1, 5, 1, 1);
    return of(0, 100, every(0, 100, 10), 2, 10, 3, 1, step === 4 ? undefined : [0, 50, 100]);
  }
  if (step < 2) return of(0, 100, [0, 50, 100], 2, 10, 4, 1);
  if (step < 4) return of(0, 1000, [0, 500, 1000], 20, 100, 40, step === 2 ? 10 : 5);
  return of(200, 400, step === 4 ? [200, 300, 400] : [200, 400], 4, 20, 8, step === 4 ? 2 : 1);
}

export default defineGame<Round>({
  id: 'sling', icon: '🌰', rounds: 6, Board,
  make(rng, tier, step) {
    const { unit, ...line } = bed(tier === 'advance', step);
    const { min, max, marks, tol } = line;
    const span = max - min;
    // not on a mark or right beside one; every second round asks for the odd ones, so two rounds on one bed differ
    const asks = every(min, max, unit).filter((v) => marks.every((m) => Math.abs(v - m) * 2 > tol && v !== m) && (v / unit) % 2 === step % 2);
    const target = rng.pick(asks);
    // the arrow starts away from the target and from every mark, so nobody can simply count hops from a number
    const starts = every(min, max, span > 500 ? 10 : 1).filter((v) => !marks.includes(v) && Math.abs(v - target) >= Math.max(tol + 1, span * 0.2));
    const start = rng.pick(starts);
    const { lo, hi } = around(line, target);
    const near = marks.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a));
    const d = Math.abs(target - near);
    return {
      ...line, target, start,
      prompt: tol ? msg('play.sling.ask', { n: target, tol }) : msg('play.sling.exact', { n: target }),
      hints: [msg('play.sling.h1', { n: target }), msg('play.sling.h2', { n: target, lo, hi })],
      why: target * 2 === lo + hi ? msg('play.sling.half', { n: target, lo, hi }) : near === 0 ? msg('play.sling.near', { n: target, lo, hi }) : msg(target > near ? 'play.sling.more' : 'play.sling.less', { n: target, d, m: near }),
      solve: route({ ...line, target, start }) ?? [],
    };
  },
  check(r) {
    const errs: string[] = [];
    if (r.target <= r.min || r.target >= r.max || r.marks.includes(r.target)) errs.push('the number stands on the line already');
    if (Math.abs(r.start - r.target) <= r.tol) errs.push('the arrow starts at the answer');
    if (r.marks.includes(r.start)) errs.push('the arrow starts on a mark');
    if (!r.named.includes(r.min) || !r.named.includes(r.max) || r.named.some((m) => !r.marks.includes(m))) errs.push('the ends need their numbers');
    if (r.tol > (r.max - r.min) * 0.05) errs.push('too much is near enough');
    if (r.small >= r.big) errs.push('the hops are not small and big');
    const way = route(r);
    if (!way) errs.push('the arrow cannot get near enough'); else if (way.join() !== r.solve.join()) errs.push('the way shown is not the way');
    return errs;
  },
});
