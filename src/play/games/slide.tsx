import { useState, useRef, type CSSProperties } from 'react';
import { msg } from '../../engine/types';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { prefersReduced } from '../../fx/juice';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Ice Slide: Penguin starts with a number, and every gate on the slope changes it. All gates can be seen from the
 * start, so the child plans a route whose changes lead exactly to the number on the flag. Nothing slides before "Slide!".
 */
export type Gate = { op: '+' | '−' | '×'; n: number };
export interface SlideRound extends PlayRound { start: number; forks: [Gate, Gate][]; flag: number }

export const pass = (v: number, g: Gate): number => (g.op === '+' ? v + g.n : g.op === '−' ? v - g.n : v * g.n);
const label = (g: Gate) => `${g.op === '×' ? '×' : g.op}${g.n}`;
/** The number before the first gate and after each one. */
const along = (start: number, gates: Gate[]): number[] => gates.reduce((out, g) => [...out, pass(out[out.length - 1], g)], [start]);
/** "6 + 2 = 8, 8 − 3 = 5": every step that was really made. A sum never breaks over two lines. */
export const steps = (start: number, gates: Gate[]): string => { const v = along(start, gates); return gates.map((g, i) => `${v[i]}\u00a0${g.op}\u00a0${g.n}\u00a0=\u00a0${v[i + 1]}`).join(', '); };
/** Every route down the slope, as 0 (first gate) or 1 (second gate) for each fork. */
const routes = (forks: number): number[][] => Array.from({ length: 1 << forks }, (_, m) => Array.from({ length: forks }, (_, i) => (m >> i) & 1));
const taken = (r: Pick<SlideRound, 'forks'>, route: number[]) => route.map((side, i) => r.forks[i][side]);
const end = (r: Pick<SlideRound, 'start' | 'forks'>, route: number[]) => along(r.start, taken(r, route)).at(-1)!;

/** Both tracks of every fork: along the slope 100 units for each fork, across it from 0 to 100. */
const TRACK = (i: number, side: number, lying: boolean) => {
  const p = (a: number, x: number) => (lying ? `${a} ${x}` : `${x} ${a}`);
  const a = i * 100, x = side ? 76 : 24;
  return lying ? `M${p(a, 50)}C${p(a + 22, 50)} ${p(a + 14, x)} ${p(a + 50, x)}S${p(a + 78, 50)} ${p(a + 100, 50)}` : `M${p(a, 50)}L${p(a + 50, x)}L${p(a + 100, 50)}`;
};

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<SlideRound>) {
  const t = useT();
  const { start, forks, flag } = round;
  const n = forks.length;
  const [route, setRoute] = useState<(0 | 1 | null)[]>(() => forks.map(() => null));
  /** Penguin is at the bottom with the number this route made */
  const [down, setDown] = useState(false);
  const [nudge, setNudge] = useState(0);
  const bird = useRef<HTMLSpanElement>(null);
  const open = route.indexOf(null);
  const ready = open < 0;
  const vals = along(start, (ready ? route : route.slice(0, open)).map((s, i) => forks[i][s!]));
  // the numbers on the way: after a slide, and as a help with the second hint
  const count = down || done || hint >= 2;

  const choose = (i: number, side: 0 | 1) => {
    if (done) return;
    sfx.tick();
    setDown(false);
    setNudge(0);
    setRoute(route.map((s, k) => (k === i ? side : s)));
  };
  const go = () => {
    if (done) return;
    if (!ready) { sfx.tap(); setNudge(nudge + 1); return; } // nothing happened yet: only show which forks are open
    sfx.whoosh();
    setDown(true);
    const el = bird.current;
    if (el?.animate && !prefersReduced()) {
      const lying = window.matchMedia('(max-height: 480px)').matches;
      const at = (a: number, x: number) => (lying ? { left: `${a}%`, top: `${x}%` } : { top: `${a}%`, left: `${x}%` });
      el.animate([at(0, 50), ...route.flatMap((s, i) => [at(((i + 0.5) / n) * 100, s ? 76 : 24), at(((i + 1) / n) * 100, 50)])], { duration: 280 * n, easing: 'ease-in' });
    }
    if (vals[n] === flag) onSolved();
    else onSlip(msg('play.slide.miss', { steps: steps(start, taken(round, route as number[])), got: vals[n], flag }));
  };
  const landed = down || done;
  // second hint, when every fork is chosen and the sum does not fit: the one gate to change first
  const full = !route.includes(null);
  const near = full && hint >= 2 && !done && vals[n] !== flag
    ? routes(n).filter((w) => end(round, w) === flag).sort((a, b) => a.filter((s, i) => s !== route[i]).length - b.filter((s, i) => s !== route[i]).length)[0] : null;
  const turn = near ? near.findIndex((s, i) => s !== route[i]) : -1;
  const say = (g: Gate) => t(g.op === '+' ? 'play.slide.plus' : g.op === '−' ? 'play.slide.minus' : 'play.slide.times', { n: g.n });
  return (
    <div className={`pg-slide ${n > 3 ? 'four' : ''}`} style={{ '--n': n } as CSSProperties}>
      <div className="pg-slide-hill">
        <span className="pg-slide-trees" aria-hidden>🌲</span>
        <div className="pg-slide-top" role="img" aria-label={t('play.slide.start', { n: start })}><b className="num">{start}</b></div>
        <div className="pg-slide-track">
          {[false, true].map((lying) => (
            <svg key={String(lying)} className={lying ? 'lying' : 'steep'} viewBox={lying ? `0 0 ${n * 100} 100` : `0 0 100 ${n * 100}`} preserveAspectRatio="none" aria-hidden>
              {(['edge', 'ice', 'way'] as const).map((c) => forks.flatMap((_, i) => [0, 1].filter((s) => c !== 'way' || route[i] === s).map((s) => <path key={`${c}${i}${s}`} className={c} d={TRACK(i, s, lying)} vectorEffect="non-scaling-stroke" />)))}
            </svg>
          ))}
          {forks.map((f, i) => f.map((g, s) => (
            <button key={`${i}-${s}`} type="button" style={{ '--a': i + 0.5, '--x': s ? 76 : 24 } as CSSProperties} onClick={() => choose(i, s as 0 | 1)} aria-pressed={route[i] === s} aria-disabled={done}
              className={`pg-slide-gate ${g.op === '−' ? 'less' : g.op === '×' ? 'times' : 'more'} ${route[i] === s ? 'on' : route[i] !== null ? 'off' : ''} ${(route[i] === null && (nudge || (hint >= 2 && i === open))) || (i === turn && near![i] === s) ? 'look' : ''}`}
              aria-label={t('play.slide.gate', { fork: i + 1, what: say(g) })} data-testid={`gate-${i}-${s}`}>{label(g)}</button>
          )))}
          {count && vals.slice(1, landed ? n : undefined).map((v, i) => <span key={i} className="pg-slide-val num" style={{ '--a': i + 1 } as CSSProperties}>{v}</span>)}
          <span ref={bird} className="pg-slide-bird" style={{ '--a': landed ? n : 0 } as CSSProperties} aria-hidden>🐧</span>
        </div>
        <div className="pg-slide-end">
          {landed && <b className="pg-slide-got num">{vals[n]}</b>}
          <span className="pg-slide-flag" role="img" aria-label={t('play.slide.flag', { n: flag })}><b className="num">{flag}</b></span>
          <button type="button" className={`btn primary pg-slide-go ${ready && !landed ? '' : 'wait'}`} onClick={go} aria-disabled={done} data-testid="slide-go">{t('play.slide.go')}</button>
        </div>
      </div>
    </div>
  );
}

type Plan = { forks: 3 | 4; max: number; start: [number, number]; gate: [number, number]; tens?: boolean; times?: boolean };
const PLAN: Record<'class1' | 'advance', Plan[]> = {
  class1: [
    { forks: 3, max: 10, start: [3, 6], gate: [1, 2] }, { forks: 3, max: 10, start: [3, 7], gate: [1, 3] }, { forks: 3, max: 12, start: [3, 8], gate: [1, 4] },
    { forks: 3, max: 15, start: [5, 10], gate: [1, 5] }, { forks: 3, max: 20, start: [6, 13], gate: [2, 6] }, { forks: 3, max: 20, start: [7, 14], gate: [2, 9] },
  ],
  advance: [
    { forks: 3, max: 60, start: [12, 35], gate: [3, 12] }, { forks: 3, max: 100, start: [25, 60], gate: [5, 40], tens: true }, { forks: 3, max: 100, start: [6, 25], gate: [3, 15], times: true },
    { forks: 3, max: 200, start: [20, 60], gate: [5, 50], tens: true, times: true }, { forks: 4, max: 120, start: [15, 45], gate: [3, 20] }, { forks: 4, max: 200, start: [15, 50], gate: [5, 50], tens: true, times: true },
  ],
};

export default defineGame<SlideRound>({
  id: 'slide', icon: '🐧', rounds: 6, Board,
  make(rng, tier, step) {
    const plan = PLAN[tier === 'advance' ? 'advance' : 'class1'][Math.min(step, 5)];
    const gate = (): Gate => {
      const [lo, hi] = plan.gate;
      return { op: rng.bool(0.55) ? '+' : '−', n: plan.tens ? rng.int(Math.ceil(lo / 5), Math.floor(hi / 5)) * 5 : rng.int(lo, hi) };
    };
    let r = { start: 0, forks: [] as [Gate, Gate][] }, flag = 0, way: number[] = [], many = 1;
    // throw gates until no route leaves the numbers of this step; the doubling gate has one place of its own
    for (let k = 0; k < 400; k++) {
      const forks = Array.from({ length: plan.forks }, (): [Gate, Gate] => [gate(), gate()]);
      if (plan.times) forks[rng.int(0, plan.forks - 1)][rng.int(0, 1)] = { op: '×', n: 2 };
      r = { start: rng.int(...plan.start), forks };
      const all = routes(plan.forks);
      if (forks.some(([a, b]) => label(a) === label(b)) || all.some((w) => along(r.start, taken(r, w)).some((v) => v < 0 || v > plan.max))) continue;
      const ends = all.map((w) => end(r, w));
      const good = all.filter((_, i) => ends[i] !== r.start && ends.filter((e) => e === ends[i]).length <= 2);
      if (!good.length) continue;
      way = rng.pick(good);
      flag = end(r, way);
      many = ends.filter((e) => e === flag).length;
      break;
    }
    return {
      ...r, flag,
      prompt: msg(way.length === 4 ? 'play.slide.ask4' : 'play.slide.ask', { start: r.start, flag }),
      hints: [msg('play.slide.h1', { start: r.start, flag }), msg('play.slide.h2', { flag })],
      why: msg(many > 1 ? 'play.slide.why2' : 'play.slide.why', { steps: steps(r.start, taken(r, way)), flag }),
      solve: [...way.map((s, i) => `gate-${i}-${s}`), 'slide-go'],
    };
  },
  check(r) {
    const errs: string[] = [];
    if (r.forks.length < 3 || r.forks.length > 4) return ['three or four forks are needed'];
    if (r.forks.some(([a, b]) => label(a) === label(b))) errs.push('a fork without a choice');
    if (r.forks.flat().some((g) => g.n < 1)) errs.push('a gate that changes nothing');
    const all = routes(r.forks.length);
    if (all.some((w) => along(r.start, taken(r, w)).some((v) => v < 0 || v > 200))) errs.push('a route leaves the numbers');
    const good = all.filter((w) => end(r, w) === r.flag);
    if (good.length < 1 || good.length > 2) errs.push(`${good.length} routes reach the flag`);
    if (r.flag === r.start) errs.push('the flag says what Penguin has already');
    const way = r.solve.slice(0, -1).map((id) => Number(id.slice(-1)));
    if (way.length !== r.forks.length || end(r, way) !== r.flag) errs.push('the way to solve it does not fit');
    return errs;
  },
});
