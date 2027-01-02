import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { msg, type Msg } from '../../engine/types';
import type { Rng } from '../../engine/rng';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { prefersReduced } from '../../fx/juice';
import { Sprite } from '../../components/art';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Bee Path: the child lays a list of arrows, then the bee flies the whole list. The way has to be thought out
 * before the bee starts: so many steps to the hive, or flowers that make the asked number together.
 * Cells are numbered row by row from the top left.
 */
export type Dir = 'up' | 'down' | 'left' | 'right';
export interface PathRound extends PlayRound {
  size: number;
  /** steps: to the hive in exactly `need` steps; sum: collect exactly `need`; home: collect `need` and stop at the hive */
  kind: 'steps' | 'sum' | 'home';
  need: number;
  /** so many arrows fit on the strip */
  max: number;
  start: number;
  /** -1 = no hive in this round */
  hive: number;
  flowers: { at: number; n: number }[];
  stones: number[];
}
const DIRS: Dir[] = ['up', 'left', 'down', 'right'];
const MOVE: Record<Dir, [number, number]> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
const STRIP = 12;

/** The cell one step on, or -1 outside the garden. */
function step(size: number, at: number, d: Dir): number {
  const r = Math.floor(at / size) + MOVE[d][0], c = (at % size) + MOVE[d][1];
  return r < 0 || c < 0 || r >= size || c >= size ? -1 : r * size + c;
}
const apart = (size: number, a: number, b: number) => Math.abs(Math.floor(a / size) - Math.floor(b / size)) + Math.abs((a % size) - (b % size));

export interface Flight { /** cells the bee is on, one after the other, with the start */ stops: number[]; /** indexes of the flowers, in the order they were met; each only once */ got: number[]; /** the card (from 0) that could not be flown */ stuck: number; by: 'stone' | 'edge' | null }
export function fly(r: PathRound, cards: Dir[]): Flight {
  const f: Flight = { stops: [r.start], got: [], stuck: -1, by: null };
  for (const [i, d] of cards.entries()) {
    const to = step(r.size, f.stops[i], d);
    if (to < 0 || r.stones.includes(to)) return { ...f, stuck: i, by: to < 0 ? 'edge' : 'stone' };
    f.stops.push(to);
    const k = r.flowers.findIndex((x) => x.at === to);
    if (k >= 0 && !f.got.includes(k)) f.got.push(k);
  }
  return f;
}
const total = (r: PathRound, got: number[]) => got.reduce((s, k) => s + r.flowers[k].n, 0);
const sumText = (r: PathRound, got: number[]) => (got.length > 1 ? `${got.map((k) => r.flowers[k].n).join(' + ')} = ${total(r, got)}` : `${total(r, got)}`);

/** What to say about a flight; null = it does all that was asked. Any such way is accepted. */
export function judge(r: PathRound, f: Flight): Msg | null {
  if (f.by) return msg(`play.path.${f.by}`, { k: f.stuck + 1 });
  const n = f.stops.length - 1, gap = r.hive < 0 ? 0 : apart(r.size, f.stops[n], r.hive);
  if (r.kind === 'steps') return gap === 0 ? (n === r.need ? null : msg('play.path.count', { n, need: r.need })) : msg(gap === 1 ? 'play.path.beside' : 'play.path.far', { n });
  if (!f.got.length) return msg('play.path.none', { need: r.need });
  if (total(r, f.got) !== r.need) return msg('play.path.sum', { sum: sumText(r, f.got), need: r.need });
  return gap === 0 ? null : msg(gap === 1 ? 'play.path.homeBeside' : 'play.path.home', { need: r.need });
}

/** The fewest steps to the hive, around the stones (Infinity: no way). */
function shortest(r: Omit<PathRound, keyof PlayRound>): number {
  const far = new Map([[r.start, 0]]);
  for (const at of far.keys()) for (const d of DIRS) { const to = step(r.size, at, d); if (to >= 0 && !r.stones.includes(to) && !far.has(to)) far.set(to, far.get(at)! + 1); }
  return far.get(r.hive) ?? Infinity;
}

/** One way that solves the round: without crossing itself for a number of steps, otherwise the shortest there is. */
export function findWay(r: Omit<PathRound, keyof PlayRound>): Dir[] | null {
  const free = (to: number) => to >= 0 && !r.stones.includes(to);
  if (r.kind === 'steps') {
    const walk = (way: Dir[], seen: number[]): Dir[] | null => {
      const at = seen[seen.length - 1];
      if (at === r.hive) return way.length === r.need ? way : null;
      if (way.length + apart(r.size, at, r.hive) > r.need) return null;
      for (const d of DIRS) { const to = step(r.size, at, d); if (free(to) && !seen.includes(to)) { const w = walk([...way, d], [...seen, to]); if (w) return w; } }
      return null;
    };
    return walk([], [r.start]);
  }
  const seen = new Set([`${r.start}|0`]);
  let edge: { at: number; mask: number; sum: number; way: Dir[] }[] = [{ at: r.start, mask: 0, sum: 0, way: [] }];
  for (let n = 1; n <= r.max && edge.length; n++) {
    const next: typeof edge = [];
    for (const s of edge) for (const d of DIRS) {
      const at = step(r.size, s.at, d);
      if (!free(at)) continue;
      const k = r.flowers.findIndex((x) => x.at === at), fresh = k >= 0 && !(s.mask & (1 << k));
      const mask = fresh ? s.mask | (1 << k) : s.mask, sum = s.sum + (fresh ? r.flowers[k].n : 0), id = `${at}|${mask}`;
      if (sum > r.need || seen.has(id)) continue;
      seen.add(id);
      const way = [...s.way, d];
      if (sum === r.need && (r.hive < 0 || at === r.hive)) return way;
      next.push({ at, mask, sum, way });
    }
    edge = next;
  }
  return null;
}

// ---------- pictures ----------
const PETALS = [0, 60, 120, 180, 240, 300];
function Flower({ n, tone }: { n: number; tone: number }) {
  return (
    <svg viewBox="0 0 48 48" className={`pg-path-flower t${tone}`} aria-hidden>
      {PETALS.map((a) => <ellipse key={a} cx="24" cy="10.5" rx="8.2" ry="9.3" transform={`rotate(${a} 24 24)`} />)}
      <circle cx="24" cy="24" r="12.5" />
      <text x="24" y="30" textAnchor="middle">{n}</text>
    </svg>
  );
}
const Hive = () => (
  <svg viewBox="0 0 48 48" className="pg-path-hive" aria-hidden>
    <path d="M24 4c8 0 11 6 13 12 4 2 5 7 3 10 3 3 3 9 0 12-1 4-4 5-7 5H15c-3 0-6-1-7-5-3-3-3-9 0-12-2-3-1-8 3-10 2-6 5-12 13-12z" />
    <path d="M12 16h24M8.500 26h31M8.500 36h31" /><ellipse className="door" cx="24" cy="35" rx="5.500" ry="6.500" />
  </svg>
);
const TURN: Record<Dir, number> = { up: 0, right: 90, down: 180, left: 270 };
const Arrow = ({ d }: { d: Dir }) => <svg viewBox="0 0 24 24" className="pg-path-arrow" style={{ transform: `rotate(${TURN[d]}deg)` }} aria-hidden><path d="M12 3l8 9h-5v9H9v-9H4z" /></svg>;

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<PathRound>) {
  const t = useT();
  const { size, kind, max, start, hive, flowers, stones } = round;
  const [cards, setCards] = useState<Dir[]>([]);
  /** the flight on show, and how far the bee has come on it */
  const [trip, setTrip] = useState<{ f: Flight; at: number; pace: number } | null>(null);
  const timer = useRef(0);
  /** set while the bee is flying: brings the flight to its end at once (a tap never waits for the bee) */
  const land = useRef<(() => boolean) | null>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = () => {
    if (done || land.current?.() || !cards.length) return;
    const f = fly(round, cards), last = f.stops.length - 1, pace = Math.round(Math.min(190, 1300 / cards.length));
    const end = () => {
      window.clearTimeout(timer.current);
      land.current = null;
      setTrip({ f, at: last, pace });
      const say = judge(round, f);
      if (say) onSlip(say); else onSolved();
      return !say;
    };
    if (prefersReduced()) { end(); return; }
    land.current = end;
    const on = (at: number) => {
      setTrip({ f, at, pace });
      if (at) { if (flowers.some((x) => x.at === f.stops[at])) sfx.pop(); else sfx.tick(); }
      timer.current = window.setTimeout(() => (at >= last ? end() : on(at + 1)), pace);
    };
    on(0);
  };
  /** every change of the list brings the bee back to its start */
  const edit = (next: Dir[]) => {
    if (done || land.current?.() || next.length > max) return;
    if (next.length > cards.length) sfx.tap(next.length); else sfx.pop();
    setTrip(null);
    setCards(next);
  };

  const path = trip ? trip.f.stops.slice(0, trip.at + 1) : [start];
  const bee = path[path.length - 1];
  const got = trip ? trip.f.got.filter((k) => path.includes(flowers[k].at)) : [];
  const stuck = trip && trip.at === trip.f.stops.length - 1 ? trip.f.stuck : -1;
  // hint 2: the first square of a good way, or the first flower on it
  const way = fly(round, round.solve.slice(0, -1).map((id) => id.slice(5) as Dir));
  const glow = hint < 2 || done ? -1 : kind === 'steps' ? way.stops[1] : flowers[way.got[0]].at;
  const full = cards.length >= max;
  const label = (i: number) => {
    const k = flowers.findIndex((x) => x.at === i), here: Msg[] = [];
    if (i === bee) here.push(msg('play.path.c.bee'));
    if (i === hive) here.push(msg('play.path.c.hive'));
    if (stones.includes(i)) here.push(msg('play.path.c.stone'));
    if (k >= 0) here.push(msg(got.includes(k) ? 'play.path.c.got' : 'play.path.c.flower', { n: flowers[k].n }));
    if (i === glow) here.push(msg('play.path.c.glow'));
    return t('play.path.c', { r: Math.floor(i / size) + 1, c: (i % size) + 1, what: here.length ? t({ k: 'join', p: Object.fromEntries(here.map((m, j) => [`i${j}`, m])) }) : t('play.path.c.free') });
  };
  return (
    <div className="pg-path" style={{ '--n': size } as CSSProperties}>
      <div className="pg-path-map" role="group" aria-label={t('play.path.map')}>
        {Array.from({ length: size * size }, (_, i) => {
          const k = flowers.findIndex((x) => x.at === i);
          return (
            <div key={i} role="img" aria-label={label(i)} className={`pg-path-cell ${(Math.floor(i / size) + i) % 2 ? 'odd' : ''} ${i === start ? 'start' : ''} ${i === glow ? 'glow' : ''} ${k >= 0 && got.includes(k) ? 'got' : ''}`}>
              {i === hive && <Hive />}
              {stones.includes(i) && <Sprite id="rock" size="82%" decorative />}
              {k >= 0 && <Flower n={flowers[k].n} tone={k % 3} />}
              {trip && path.includes(i) && i !== bee && <i className="trail" />}
            </div>
          );
        })}
        <span className={`pg-path-bee ${stuck >= 0 ? 'stuck' : ''} ${done ? 'joy' : ''} ${bee === hive ? 'in' : ''}`} style={{ left: `${((bee % size) * 100) / size}%`, top: `${(Math.floor(bee / size) * 100) / size}%`, transitionDuration: `${trip?.pace ?? 160}ms` }} aria-hidden><Sprite id="bee" size="100%" decorative /></span>
      </div>
      <div className="pg-path-desk">
        {kind !== 'steps' && <p className="pg-path-sum" aria-live="polite"><span>{t('play.path.have')}</span> <b className="num">{sumText(round, got)}</b></p>}
        <ol className="pg-path-strip" aria-label={t('play.path.list', { n: cards.length, max })} data-testid="path-list">
          {Array.from({ length: max }, (_, i) => (
            <li key={i} className={`${cards[i] ? 'laid' : ''} ${i === stuck ? 'bad' : ''} ${trip && !done && i === trip.at - 1 && stuck < 0 ? 'now' : ''}`} aria-label={cards[i] ? t(`play.path.${cards[i]}`) : undefined} aria-hidden={!cards[i]}>{cards[i] && <Arrow d={cards[i]} />}<small aria-hidden>{i + 1}</small></li>
          ))}
        </ol>
        <div className="pg-path-keys">
          {(['left', 'up', 'down', 'right'] as const).map((d) => <button key={d} type="button" className="pg-path-key" onClick={() => edit([...cards, d])} disabled={done} aria-disabled={full} aria-label={t(`play.path.${d}`)} data-testid={`path-${d}`}><Arrow d={d} /></button>)}
        </div>
        <div className="pg-path-keys acts">
          <button type="button" className="pg-path-key soft" onClick={() => edit(cards.slice(0, -1))} disabled={done || !cards.length} data-testid="path-back"><span aria-hidden>↩</span> {t('play.path.back')}</button>
          <button type="button" className="pg-path-key soft" onClick={() => edit([])} disabled={done || !cards.length} data-testid="path-clear"><span aria-hidden>✕</span> {t('play.path.clear')}</button>
          <button type="button" className="pg-path-key go" onClick={go} disabled={done || !cards.length} data-testid="path-go">{t('play.path.go')}</button>
        </div>
      </div>
    </div>
  );
}

// ---------- rounds ----------
type Layout = Omit<PathRound, keyof PlayRound>;
/** What a step of the game asks for. `picks`: flowers that belong to the sum; `slack`: arrows more than the shortest way needs. */
interface Plan { kind: PathRound['kind']; size: number; stones: number; need?: [number, number]; longer?: number; flowers?: number; n?: [number, number]; picks?: number; top?: number; slack?: number }
const PLANS: Record<'class1' | 'advance', Plan[]> = {
  class1: [
    { kind: 'steps', size: 4, stones: 2, need: [3, 4] },
    { kind: 'sum', size: 4, stones: 1, flowers: 3, n: [1, 4], picks: 2, top: 6 },
    { kind: 'steps', size: 4, stones: 4, need: [4, 6] },
    { kind: 'sum', size: 4, stones: 2, flowers: 4, n: [1, 6], picks: 2, top: 9 },
    { kind: 'steps', size: 5, stones: 4, need: [5, 8], longer: 2 },
    { kind: 'sum', size: 5, stones: 3, flowers: 4, n: [1, 7], picks: 3, top: 10 },
  ],
  advance: [
    { kind: 'home', size: 4, stones: 2, flowers: 3, n: [3, 12], picks: 2, top: 20, slack: 2 },
    { kind: 'home', size: 4, stones: 2, flowers: 4, n: [4, 15], picks: 2, top: 25, slack: 1 },
    { kind: 'home', size: 4, stones: 2, flowers: 4, n: [5, 18], picks: 2, top: 30, slack: 1 },
    { kind: 'home', size: 5, stones: 3, flowers: 4, n: [5, 18], picks: 3, top: 40, slack: 2 },
    { kind: 'home', size: 5, stones: 4, flowers: 5, n: [6, 20], picks: 3, top: 45, slack: 1 },
    { kind: 'home', size: 5, stones: 4, flowers: 5, n: [8, 25], picks: 3, top: 50, slack: 0 },
  ],
};
/** One try at a garden for the plan; null when it does not come out. */
function layout(rng: Rng, p: Plan): { l: Layout; way: Dir[] } | null {
  const cells = rng.shuffle(Array.from({ length: p.size * p.size }, (_, i) => i));
  const start = cells.pop()!, hive = p.kind === 'sum' ? -1 : cells.pop()!;
  const stones = cells.splice(0, p.stones);
  const l: Layout = { size: p.size, kind: p.kind, need: 0, max: STRIP, start, hive, flowers: [], stones };
  if (p.kind === 'steps') {
    const near = apart(p.size, start, hive);
    l.need = near + (p.longer ?? 0);
    if (near < 2 || l.need < p.need![0] || l.need > p.need![1]) return null;
    // "the shortest way is too short" has to be true around the stones as well
    if (p.longer && shortest(l) >= l.need) return null;
  } else {
    const [lo, hi] = p.n!;
    const values = rng.shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => i + lo)).slice(0, p.flowers!);
    l.flowers = values.map((n, i) => ({ at: cells[i], n }));
    l.need = values.slice(0, p.picks).reduce((a, b) => a + b, 0);
    if (l.need > p.top! || values.includes(l.need)) return null;
  }
  const way = findWay(l);
  if (!way) return null;
  if (p.kind === 'home') l.max = way.length + p.slack!;
  return l.max > STRIP ? null : { l, way };
}

export default defineGame<PathRound>({
  id: 'path', icon: '🐝', rounds: 6, Board,
  make(rng, tier, s) {
    const p = PLANS[tier === 'advance' ? 'advance' : 'class1'][s];
    let made = layout(rng, p);
    for (let k = 0; k < 300 && !made; k++) made = layout(rng, p);
    if (!made) throw new Error('path: no garden'); // 300 tries: does not happen
    const { l, way } = made, { kind, need, max } = l;
    return {
      ...l,
      prompt: msg(`play.path.ask.${kind}`, kind === 'home' ? { need, max } : { need }),
      hints: kind === 'steps' ? [msg(p.longer ? 'play.path.h1.longer' : 'play.path.h1.steps'), msg('play.path.h2.steps')] : [msg('play.path.h1.sum'), msg('play.path.h2.sum')],
      why: msg(`play.path.why.${kind}`, { need }),
      solve: [...way.map((d) => `path-${d}`), 'path-go'],
    };
  },
  check(r) {
    const errs: string[] = [], cells = r.size * r.size;
    const used = [r.start, ...(r.hive < 0 ? [] : [r.hive]), ...r.stones, ...r.flowers.map((f) => f.at)];
    if (new Set(used).size !== used.length || used.some((c) => c < 0 || c >= cells)) errs.push('two things share a square');
    if (new Set(r.flowers.map((f) => f.n)).size !== r.flowers.length) errs.push('two flowers carry the same number');
    if ((r.kind === 'sum') !== (r.hive < 0) || (r.kind === 'steps') !== !r.flowers.length) errs.push('the garden does not fit the task');
    if (r.flowers.some((f) => f.n === r.need)) errs.push('one flower is enough');
    if (r.flowers.length && total(r, r.flowers.map((_, i) => i)) === r.need) errs.push('every flower is needed');
    if (r.hints[0].k === 'play.path.h1.longer' && shortest(r) >= r.need) errs.push('the shortest way is not too short');
    if (!findWay(r)) errs.push('there is no way');
    const cards = r.solve.slice(0, -1).map((id) => id.slice(5) as Dir);
    if (cards.length > r.max || r.max > STRIP || judge(r, fly(r, cards))) errs.push('the solution does not solve it');
    return errs;
  },
});
