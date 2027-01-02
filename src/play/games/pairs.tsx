import { useState } from 'react';
import { msg, type Msg } from '../../engine/types';
import type { Rng } from '../../engine/rng';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { TenFrame } from '../../components/math-models';
import { Sprite } from '../../components/art';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Twin Petals: cards lie face down, and two cards are twins when they show one number in two ways. Nothing on a card
 * looks like its twin, so the child has to work the number out to know what to remember.
 */
export type Face =
  | { k: 'num' | 'dots'; n: number }
  | { k: 'sum'; parts: number[] }
  | { k: 'minus' | 'times'; a: number; b: number }
  | { k: 'part'; of: number; by: 2 | 4 };
export interface PairsRound extends PlayRound { cards: Face[] }

/** The number a card shows. */
export function valueOf(f: Face): number {
  switch (f.k) {
    case 'num': case 'dots': return f.n;
    case 'sum': return f.parts.reduce((s, p) => s + p, 0);
    case 'minus': return f.a - f.b;
    case 'times': return f.a * f.b;
    case 'part': return f.of / f.by;
  }
}
/** What a card says, in words or signs. */
const says = (f: Face): string | Msg => {
  switch (f.k) {
    case 'num': return String(f.n);
    case 'dots': return msg('play.pairs.dots', { n: f.n });
    case 'sum': return f.parts.join(' + ');
    case 'minus': return `${f.a} − ${f.b}`;
    case 'times': return `${f.a} × ${f.b}`;
    case 'part': return msg(f.by === 2 ? 'play.pairs.half' : 'play.pairs.quarter', { n: f.of });
  }
};
const twinOf = (cards: Face[], i: number) => cards.findIndex((c, j) => j !== i && valueOf(c) === valueOf(cards[i]));

/** open: none, one, or two cards that do not fit; seen: every card that was ever open; found: cards in pairs, in order */
export interface PairsState { open: number[]; seen: number[]; found: number[] }
export const PAIRS_START: PairsState = { open: [], seen: [], found: [] };

/** One tap. Two open cards that do not fit wait for the next tap. Only a missed twin that was already seen is a slip. */
export function press(cards: Face[], s: PairsState, i: number): { s: PairsState; did: 'none' | 'open' | 'miss' | 'pair'; slip?: Msg } {
  if (s.found.includes(i) || (s.open.length === 1 && s.open[0] === i)) return { s, did: 'none' };
  const seen = s.seen.includes(i) ? s.seen : [...s.seen, i];
  // after a miss the tapped card is the new first one, also when it is one of the two that are still open
  if (s.open.length !== 1) return { s: { ...s, seen, open: [i] }, did: 'open' };
  const a = s.open[0];
  if (twinOf(cards, a) === i) return { s: { seen, open: [], found: [...s.found, a, i] }, did: 'pair' };
  const slip = s.seen.includes(twinOf(cards, a)) ? msg('play.pairs.slip', { a: says(cards[a]), b: says(cards[i]) }) : undefined;
  return { s: { ...s, seen, open: [a, i] }, did: 'miss', slip };
}

/** Second hint: a card to begin with, or (one card open) its twin among two cards. */
export function glowing(cards: Face[], s: PairsState): number[] {
  const shut = cards.map((_, i) => i).filter((i) => !s.found.includes(i) && !s.open.includes(i));
  if (s.open.length !== 1) return shut.slice(0, 1);
  const twin = twinOf(cards, s.open[0]);
  return [twin, ...shut.filter((i) => i !== twin).slice(-1)];
}

const FRIENDS = ['🐝', '🐸', '🐞', '🦋'];

function Picture({ face }: { face: Face }) {
  const t = useT();
  const s = says(face);
  const text = typeof s === 'string' ? s : t(s);
  if (face.k !== 'dots') return <span className={`pg-pairs-text ${text.length > 9 ? 'long' : ''}`}>{text}</span>;
  return <span className={`pg-pairs-dots ${face.n > 10 ? 'two' : ''}`}><TenFrame filled={Math.min(10, face.n)} label={text} />{face.n > 10 && <TenFrame filled={face.n - 10} label="" />}</span>;
}

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<PairsRound>) {
  const t = useT();
  const { cards } = round;
  const [s, setS] = useState(PAIRS_START);
  const tap = (i: number) => {
    if (done) return;
    const r = press(cards, s, i);
    if (r.did === 'none') return;
    setS(r.s);
    if (r.did === 'pair') sfx.chime(); else sfx.page();
    if (r.slip) onSlip(r.slip);
    if (r.s.found.length === cards.length) onSolved();
  };
  const glow = hint >= 2 && !done ? glowing(cards, s) : [];
  return (
    <div className={`pg-pairs n${cards.length}`}>
      {cards.map((f, i) => {
        const at = s.found.indexOf(i);
        const found = at >= 0;
        // a finished board is shown open, also when it is drawn without its moves
        const up = found || done || s.open.includes(i);
        const said = says(f);
        const face = typeof said === 'string' ? said : t(said);
        const label = !up ? t(glow.includes(i) ? 'play.pairs.shutGlow' : 'play.pairs.shut', { i: i + 1 }) : t(found ? 'play.pairs.found' : 'play.pairs.open', { i: i + 1, face, n: valueOf(f) });
        return (
          <button key={i} type="button" data-once className={`pg-pairs-card ${up ? 'up' : ''} ${found ? 'found' : ''} ${s.open.length === 2 && up && !found ? 'miss' : ''} ${glow.includes(i) ? 'glow' : ''}`} onClick={() => tap(i)} aria-label={label} data-testid={`card-${i}`}>
            {up
              ? <span className="pg-pairs-face" key="up"><Picture face={f} />{(found || done) && f.k !== 'num' && <span className="pg-pairs-is">= {valueOf(f)}</span>}</span>
              : <span className="pg-pairs-back" key="back" aria-hidden><Sprite id={i % 2 ? 'daisy' : 'tulip'} size="100%" decorative /></span>}
            {found && <span className="pg-pairs-friend" aria-hidden>{FRIENDS[at >> 1]}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ---------- rounds ----------
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const dots = (n: number): Face => ({ k: 'dots', n });
const sum = (rng: Rng, n: number, min: number): Face => { const a = rng.int(min, n - min); return { k: 'sum', parts: [a, n - a] }; };
const times = (rng: Rng, by: number[], lo: number, hi: number): Face => ({ k: 'times', a: rng.int(lo, hi), b: rng.pick(by) });
const part = (rng: Rng, by: 2 | 4, lo: number, hi: number): Face => ({ k: 'part', of: by * rng.int(lo, hi), by });
const noTen = (rng: Rng, lo: number, hi: number) => 10 * rng.int(lo, hi) + rng.int(1, 9);
/** a take-away that has to open a ten: 45 − 18 */
const minus = (rng: Rng, result = noTen(rng, 1, 4)): Face => {
  const b = 10 * rng.int(1, 3) + rng.int(10 - (result % 10), 9);
  return { k: 'minus', a: result + b, b };
};
/** two numbers with the same digits in other places: 345 and 354, or 340 and 304 */
const split = (rng: Rng, zero: boolean): Face[] => {
  const [h, x, y] = rng.shuffle(range(1, 9));
  const of = (t: number, o: number): Face => ({ k: 'sum', parts: [h * 100, t * 10, o].filter(Boolean) });
  return zero ? [of(x, 0), of(0, x)] : [of(x, y), of(y, x)];
};

function class1(rng: Rng, step: number): Face[] {
  if (step < 2) return rng.shuffle(step ? range(7, 15) : range(3, 10)).slice(0, 3).map(dots);
  if (step === 2) { const [a, ...v] = rng.shuffle(range(4, 10)); return [dots(a), ...v.slice(0, 3).map((n) => sum(rng, n, 1))]; }
  if (step === 3) return rng.shuffle(range(5, 10)).slice(0, 4).map((n) => sum(rng, n, 2));
  if (step === 4) return rng.shuffle(range(8, 16)).slice(0, 4).map((n) => sum(rng, n, 2));
  const from = rng.int(11, 17); // four neighbours: a rough guess is not enough
  return rng.shuffle(range(from, from + 3)).map((n) => sum(rng, n, 3));
}
function advance(rng: Rng, step: number): Face[] {
  switch (step) {
    case 0: return [...split(rng, false), times(rng, [2, 5, 10], 3, 9), times(rng, [2, 5, 10], 3, 9)];
    case 1: return [2, 3, 4, 5].map((by) => times(rng, [by], 3, 9));
    case 2: return [part(rng, 2, 6, 20), part(rng, 2, 6, 20), times(rng, [3, 4], 4, 9), times(rng, [6], 3, 9)];
    case 3: return [minus(rng), minus(rng), part(rng, 2, 11, 30), part(rng, 4, 3, 10)];
    case 4: return [...split(rng, true), minus(rng), times(rng, [6, 7, 8], 4, 9)];
    default: { const n = noTen(rng, 1, 3); return [minus(rng, n), minus(rng, n + 10), times(rng, [7, 8], 6, 9), times(rng, [6, 9], 6, 9)]; }
  }
}

export default defineGame<PairsRound>({
  id: 'pairs', icon: '🌷', rounds: 6, Board,
  make(rng, tier, step) {
    const ways = tier === 'advance' ? advance(rng, step) : class1(rng, step);
    const cards = rng.shuffle(ways.flatMap((f): Face[] => [f, { k: 'num', n: valueOf(f) }]));
    const like = ways[ways.length - 1];
    return {
      cards,
      prompt: msg('play.pairs.ask', { n: ways.length }),
      hints: [msg('play.pairs.h1'), msg('play.pairs.h2')],
      why: msg('play.pairs.why', { a: says(like), n: valueOf(like) }),
      solve: cards.flatMap((_, i) => (twinOf(cards, i) > i ? [`card-${i}`, `card-${twinOf(cards, i)}`] : [])),
    };
  },
  check(r) {
    const errs: string[] = [];
    if (r.cards.length !== 6 && r.cards.length !== 8) errs.push('six or eight cards are needed');
    const count = new Map<number, Face[]>();
    for (const c of r.cards) count.set(valueOf(c), [...(count.get(valueOf(c)) ?? []), c]);
    for (const [v, fs] of count) {
      if (!Number.isInteger(v) || v < 1) errs.push(`${v} is no number for a card`);
      if (fs.length !== 2) errs.push(`${v} is on ${fs.length} cards`);
      if (fs.filter((f) => f.k === 'num').length !== 1) errs.push(`${v} is not shown in two different ways`);
    }
    return errs;
  },
});
