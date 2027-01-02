import { useState, type MouseEvent } from 'react';
import { msg, type Msg } from '../../engine/types';
import type { Rng } from '../../engine/rng';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { Sprite } from '../../components/art';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Three Baskets: Squirrel hands over numbered fruits one at a time, and every basket has to carry exactly the number on
 * it. The child adds up what is in a basket, sees what is still missing and plans with the fruits that are to come.
 */
export interface Basket { max: number; /** takes only numbers of this times table */ of?: number }
export interface BasketsRound extends PlayRound { baskets: Basket[]; fruits: number[]; /** the sum in a basket is written on it from the start */ sums: boolean }

/** queue: fruits still to place, the first is in Squirrel's hand; held: the fruits in each basket (indexes into `fruits`) */
export interface BasketsState { queue: number[]; held: number[][] }
export const basketsStart = (r: BasketsRound): BasketsState => ({ queue: r.fruits.map((_, i) => i), held: r.baskets.map(() => []) });
const total = (r: BasketsRound, held: number[]) => held.reduce((s, i) => s + r.fruits[i], 0);

/** Why a fruit cannot go into a basket, with the numbers of this round; null = it can. */
export function refuse(r: BasketsRound, held: number[], fruit: number, b: number): Msg | null {
  const n = r.fruits[fruit];
  const { max, of } = r.baskets[b];
  const sum = total(r, held);
  if (of && n % of) return msg('play.baskets.table', { n, of, k: Math.floor(n / of), rest: n % of });
  if (sum + n <= max) return null;
  return sum === max ? msg('play.baskets.full', { n, max }) : sum ? msg('play.baskets.heavy', { sum, n, all: sum + n, max }) : msg('play.baskets.big', { n, max });
}
/** Puts the fruit in hand into basket b. */
export function put(r: BasketsRound, s: BasketsState, b: number): BasketsState | Msg {
  const [fruit, ...queue] = s.queue;
  return refuse(r, s.held[b], fruit, b) ?? { queue, held: s.held.map((h, i) => (i === b ? [...h, fruit] : h)) };
}
/** Takes a fruit back out: it is the next one in hand. */
export const takeOut = (s: BasketsState, fruit: number): BasketsState => ({ queue: [fruit, ...s.queue], held: s.held.map((h) => h.filter((i) => i !== fruit)) });

/** A basket for every fruit that is still in the queue, so that all baskets end up exact; null = something must come out first. */
export function finish(r: BasketsRound, s: BasketsState): number[] | null {
  if (!s.queue.length) return s.held.every((h, b) => total(r, h) === r.baskets[b].max) ? [] : null;
  for (let b = 0; b < r.baskets.length; b++) {
    const next = put(r, s, b);
    const rest = 'held' in next ? finish(r, next) : null;
    if (rest) return [b, ...rest];
  }
  return null;
}
/** Second hint: the basket for the fruit in hand, or a fruit that had better come out. */
function nextStep(r: BasketsRound, s: BasketsState): { basket?: number; fruit?: number } {
  const way = finish(r, s);
  if (way) return { basket: way[0] };
  const placed = s.held.flat();
  return { fruit: placed.find((f) => finish(r, takeOut(s, f))) ?? placed[placed.length - 1] };
}

const KIND = ['apple', 'plum', 'pear', 'orange'];
const Fruit = ({ n, i }: { n: number; i: number }) => <span className={`pg-baskets-fruit ${KIND[i % 4]}`}><b>{n}</b></span>;

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<BasketsRound>) {
  const t = useT();
  const { baskets, fruits } = round;
  const [s, setS] = useState(() => basketsStart(round));
  const [hand, ...later] = s.queue;
  const into = (b: number) => {
    if (done || hand === undefined) return;
    const next = put(round, s, b);
    if (!('held' in next)) { onSlip(next); return; }
    sfx.drop();
    setS(next);
    if (!next.queue.length) onSolved();
  };
  const out = (e: MouseEvent<HTMLButtonElement>, fruit: number) => {
    if (done) return;
    sfx.pop();
    // the button goes away with its fruit: keyboard players go on from the basket
    e.currentTarget.closest('.pg-baskets-one')?.querySelector<HTMLElement>('.pg-baskets-body')?.focus({ preventScroll: true });
    setS(takeOut(s, fruit));
  };
  const light = hint >= 2 && !done ? nextStep(round, s) : {};
  const list = (h: number[]) => h.map((i) => fruits[i]).join(' + ');
  return (
    <div className={`pg-baskets ${baskets.length === 2 ? 'two' : ''}`}>
      <div className="pg-baskets-queue">
        <Sprite id="squirrel_gardener" size={64} decorative className="pg-baskets-squirrel" />
        {hand === undefined
          ? <p className="pg-baskets-sums">{s.held.map((h, b) => h.length > 0 && <span key={b}>{list(h)} = {baskets[b].max}</span>)}</p>
          : (
            <div className="pg-baskets-line" role="img" aria-label={later.length ? t('play.baskets.queue', { n: fruits[hand], next: later.map((i) => fruits[i]).join(', ') }) : t('play.baskets.last', { n: fruits[hand] })}>
              <span className="pg-baskets-hand" key={`${hand}:${s.queue.length}`} data-testid="hand"><Fruit n={fruits[hand]} i={hand} /></span>
              <span className="pg-baskets-later">{later.map((i) => <Fruit key={i} n={fruits[i]} i={i} />)}</span>
            </div>
          )}
      </div>
      <div className="pg-baskets-row">
        {baskets.map((k, b) => {
          const sum = total(round, s.held[b]);
          const full = sum === k.max;
          const inside = s.held[b].length ? list(s.held[b]) : msg('play.baskets.none');
          return (
            <div key={b} className={`pg-baskets-one ${full ? 'full' : ''}`}>
              <div className="pg-baskets-in">
                {s.held[b].map((i) => (
                  <button key={i} type="button" className={`pg-baskets-out ${light.fruit === i ? 'glow' : ''}`} onClick={(e) => out(e, i)} disabled={done} aria-label={t(light.fruit === i ? 'play.baskets.outGlow' : 'play.baskets.out', { n: fruits[i] })} data-testid={`fruit-${i}`}><Fruit n={fruits[i]} i={i} /></button>
                ))}
              </div>
              <button type="button" className={`pg-baskets-body ${light.basket === b ? 'glow' : ''}`} onClick={() => into(b)} disabled={done}
                aria-label={`${t(k.of ? 'play.baskets.basketOf' : 'play.baskets.basket', { max: k.max, in: inside, of: k.of ?? 0 })}${light.basket === b ? `. ${t('play.baskets.glow')}` : ''}`} data-testid={`basket-${b}`}>
                {k.of && <span className="pg-baskets-of">{k.of}, {2 * k.of}, {3 * k.of} …</span>}
                <span className="pg-baskets-max">{k.max}{full && <i aria-hidden> ✓</i>}</span>
                {(round.sums || hint > 0) && sum > 0 && !full && <span className="pg-baskets-has">{t('play.baskets.has', { sum })}</span>}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- rounds ----------
/** lo..hi = what a basket carries, n = fruits per basket, min = smallest fruit, unit = all fruits are multiples of it */
interface Plan { lo: number; hi: number; n: number[]; min?: number; unit?: number; of?: boolean }
const CLASS1: Plan[] = [
  { lo: 5, hi: 10, n: [2, 2] }, { lo: 7, hi: 10, n: [3, 2] }, { lo: 6, hi: 10, n: [2, 2, 2] },
  { lo: 9, hi: 15, n: [2, 2, 2] }, { lo: 9, hi: 15, n: [3, 2, 2] }, { lo: 12, hi: 20, n: [3, 2, 2] },
];
const ADVANCE: Plan[] = [
  { lo: 20, hi: 30, n: [2, 2, 2], min: 4 }, { lo: 30, hi: 50, n: [2, 2, 2], min: 6 }, { lo: 30, hi: 50, n: [3, 2, 2], min: 5 },
  { lo: 50, hi: 80, n: [2, 2, 2], min: 12 }, { lo: 60, hi: 100, n: [3, 2, 2], min: 10, unit: 5 }, { lo: 18, hi: 90, n: [3, 2, 2], of: true },
];

/** Would dropping each fruit into the first basket that takes it do the job? Then there is nothing to think about. */
const tooEasy = (r: BasketsRound): boolean => {
  let s = basketsStart(r);
  while (s.queue.length) {
    const next = r.baskets.map((_, b) => put(r, s, b)).find((x): x is BasketsState => 'held' in x);
    if (!next) return false;
    s = next;
  }
  return true;
};

/** One try: fill the baskets with fruits that all differ; null when the numbers run out. */
function harvest(rng: Rng, p: Plan): Pick<BasketsRound, 'baskets' | 'fruits'> | null {
  const used = new Set<number>();
  const tables = rng.shuffle([3, 4, 5, 6]);
  const baskets: Basket[] = [];
  for (const [b, n] of rng.shuffle(p.n).entries()) {
    const unit = p.of ? tables[b] : p.unit ?? 1;
    const parts: number[] = [];
    const max = unit * rng.int(Math.ceil(p.lo / unit), Math.floor(p.hi / unit));
    for (let left = max, k = n; k > 0; k--) {
      const least = p.of ? 2 * unit : p.min ?? 1;
      const top = Math.min(p.of ? 10 * unit : max, left - least * (k - 1));
      if (top < least || (k === 1 && top < left)) return null;
      const f = k === 1 ? left : unit * rng.int(Math.ceil(least / unit), Math.floor(top / unit));
      if (used.has(f)) return null;
      used.add(f);
      parts.push(f);
      left -= f;
    }
    baskets.push(p.of ? { max, of: unit } : { max });
  }
  return { baskets, fruits: rng.shuffle([...used]) };
}

export default defineGame<BasketsRound>({
  id: 'baskets', icon: '🧺', rounds: 6, Board,
  make(rng, tier, step) {
    const plan = (tier === 'advance' ? ADVANCE : CLASS1)[step];
    const words = { prompt: msg(plan.of ? 'play.baskets.askOf' : 'play.baskets.ask'), hints: [msg('play.baskets.h1'), msg('play.baskets.h2')] as [Msg, Msg], why: msg('play.baskets.why'), solve: [] as string[], sums: tier !== 'advance' };
    let r: BasketsRound = { ...words, baskets: [], fruits: [] };
    for (let k = 0; k < 400; k++) {
      const h = harvest(rng, plan);
      if (!h) continue;
      r = { ...words, ...h };
      const shared = !plan.of || r.fruits.some((f) => r.baskets.filter((b) => f % b.of! === 0).length > 1);
      if (new Set(h.baskets.map((b) => b.max)).size === h.baskets.length && shared && (step < 2 || !tooEasy(r))) break;
    }
    return {
      ...r,
      // true for every way to fill them, not only for the one in `solve`
      why: msg('play.baskets.why', { baskets: r.baskets.map((b) => b.max).join(' + '), all: r.fruits.reduce((a, b) => a + b, 0) }),
      solve: (r.fruits.length ? finish(r, basketsStart(r)) ?? [] : []).map((b) => `basket-${b}`),
    };
  },
  check(r) {
    const errs: string[] = [];
    if (r.baskets.length < 2 || r.baskets.length > 3) return ['two or three baskets are needed'];
    if (new Set(r.baskets.map((b) => b.max)).size !== r.baskets.length) errs.push('two baskets carry the same');
    if (new Set(r.fruits).size !== r.fruits.length || r.fruits.some((f) => f < 1)) errs.push('the fruits must differ');
    if (r.baskets.some((b) => r.fruits.includes(b.max))) errs.push('a fruit fills a basket alone');
    if (r.fruits.reduce((a, b) => a + b, 0) !== r.baskets.reduce((a, b) => a + b.max, 0)) errs.push('fruits and baskets do not add up to the same');
    if (!finish(r, basketsStart(r))) errs.push('the baskets cannot be filled');
    return errs;
  },
});
