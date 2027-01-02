import { useState } from 'react';
import { msg, type Msg } from '../../engine/types';
import type { Rng } from '../../engine/rng';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Honey Machine: every jar that goes through is changed by the same rule, and the rule is not told. Three jars have
 * gone through already. First the child says what comes out next, then names the rule, then goes back to what went in.
 */
export type Rule = { op: 'add' | 'sub' | 'mul' | 'dbl'; /** dbl: twice the number and then n more (or less) */ n: number };
type Pair = [number, number];
interface Round extends PlayRound {
  /** find the number that comes out, the rule, or the number that went in */
  find: 'out' | 'rule' | 'in';
  rule: Rule;
  /** the three jars that went through: in, out */
  jars: [Pair, Pair, Pair];
  /** the new jar: only one side of it is shown while the child thinks (not used when the rule is asked) */
  fresh: Pair;
  /** four numbers, or none when the cards are rules */
  numbers: number[];
  cards: Rule[];
}

export const apply = ({ op, n }: Rule, x: number): number => (op === 'add' ? x + n : op === 'sub' ? x - n : op === 'mul' ? x * n : 2 * x + n);
const fits = (r: Rule, jars: readonly Pair[]) => jars.every(([x, y]) => apply(r, x) === y);
const same = (a: Rule, b: Rule) => a.op === b.op && a.n === b.n;
/** Every simple rule a child could think of. */
const RULES: Rule[] = [
  ...Array.from({ length: 100 }, (_, i): Rule => ({ op: 'add', n: i + 1 })), ...Array.from({ length: 100 }, (_, i): Rule => ({ op: 'sub', n: i + 1 })),
  ...Array.from({ length: 9 }, (_, i): Rule => ({ op: 'mul', n: i + 2 })), { op: 'dbl', n: 0 }, { op: 'dbl', n: 1 }, { op: 'dbl', n: -1 },
];
/** The jar with the smallest number on which a wrong rule card shows a different one (never a number below 0); −1 = none. */
export const misfit = (r: Rule, jars: readonly Pair[]): number =>
  jars.reduce((m, [x, y], i) => (apply(r, x) >= 0 && apply(r, x) !== y && (m < 0 || x < jars[m][0]) ? i : m), -1);

const label = ({ op, n }: Rule): Msg =>
  op === 'dbl' ? msg(n === 0 ? 'play.machine.dbl' : n > 0 ? 'play.machine.dblUp' : 'play.machine.dblDown') : msg('play.machine.sign', { s: op === 'add' ? '+' : op === 'sub' ? '−' : '×', n });
const sum = (r: Rule, x: number): string =>
  `${r.op === 'dbl' ? `${x} + ${x}${r.n ? ` ${r.n > 0 ? '+' : '−'} 1` : ''}` : `${x} ${r.op === 'add' ? '+' : r.op === 'sub' ? '−' : '×'} ${r.n}`} = ${apply(r, x)}`;

/** What a wrong choice would mean, told against a jar that went through. `jar` is the one to look at again. */
export function machineSlip(round: Pick<Round, 'find' | 'rule' | 'jars' | 'fresh' | 'numbers' | 'cards'>, i: number): { say: Msg; jar: number } {
  const { jars, fresh: [x, y], rule } = round;
  if (round.find === 'rule') {
    const jar = misfit(round.cards[i], jars);
    return { jar, say: msg('play.machine.slipRule', { rule: label(round.cards[i]), x: jars[jar][0], z: apply(round.cards[i], jars[jar][0]), y: jars[jar][1] }) };
  }
  const got = round.numbers[i];
  if (round.find === 'in') return { jar: -1, say: msg('play.machine.slipIn', { got, z: apply(rule, got), y }) };
  // the same change, tried on the jars: times for a times rule when it can be said so, otherwise more or less
  const times = rule.op === 'mul' && got > x && got % x === 0;
  const jar = jars.findIndex(([a, b]) => (times ? b !== a * (got / x) : b - a !== got - x));
  const d = got - x;
  return { jar, say: msg('play.machine.slipOut', { x, got, d: times ? msg('play.machine.times', { n: got / x }) : msg(d > 0 ? 'play.machine.more' : 'play.machine.less', { n: Math.abs(d) }), a: jars[jar][0], b: jars[jar][1] }) };
}

const Jar = ({ n, out, glow }: { n: number | null; out?: boolean; glow?: boolean }) => (
  <span className={`pg-machine-jar ${out ? 'out' : ''} ${n === null ? 'open' : ''} ${glow ? 'glow' : ''}`}><b>{n ?? '?'}</b></span>
);

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<Round>) {
  const t = useT();
  const { find, rule, jars, fresh, numbers, cards } = round;
  const [tried, setTried] = useState<number[]>([]);
  const [look, setLook] = useState(-1);
  const [right, setRight] = useState(-1);
  const over = done || right >= 0;
  const pick = (i: number) => {
    if (over) return;
    const ok = find === 'rule' ? fits(cards[i], jars) : numbers[i] === fresh[find === 'out' ? 1 : 0];
    if (ok) { sfx.pop(); setRight(i); setLook(-1); onSolved(); return; }
    const slip = machineSlip(round, i);
    setTried((s) => (s.includes(i) ? s : [...s, i]));
    setLook(slip.jar);
    onSlip(slip.say);
  };
  /** the jar with the smallest number shows the rule best */
  const easy = jars.reduce((m, [x], i) => (x < jars[m][0] ? i : m), 0);
  const lanes: { in: number | null; out: number | null }[] = jars.map(([x, y]) => ({ in: x, out: y }));
  if (find !== 'rule') lanes.push({ in: find === 'in' && !over ? null : fresh[0], out: find === 'out' && !over ? null : fresh[1] });
  return (
    <div className={`pg-machine ${find}`}>
      <div className={`pg-machine-works ${over ? 'runs' : ''}`}>
        <div className="pg-machine-body" role="img" aria-label={over ? t('play.machine.sayRule', { rule: label(rule) }) : t('play.machine.sayHidden')}>
          <span className="pg-machine-bee">🐝</span><span className="pg-machine-pipe" />
          <svg viewBox="0 0 62 26" className="pg-machine-eyes" aria-hidden><g stroke="#3d2b1f" strokeWidth="2.5" fill="#fffdf5"><circle cx="17" cy="14" r="10" /><circle cx="45" cy="14" r="10" /></g>{over
            ? <path d="M11 16q6-8 12 0M39 16q6-8 12 0" fill="none" stroke="#3d2b1f" strokeWidth="3" strokeLinecap="round" /> : <g fill="#3d2b1f"><circle cx="18" cy="16" r="4.5" /><circle cx="44" cy="16" r="4.5" /></g>}</svg>
          <b className={`pg-machine-window ${over && rule.op === 'dbl' ? 'words' : ''}`}>{over ? t(label(rule)) : '?'}</b>
          <svg viewBox="0 0 24 24" className="pg-machine-gear" aria-hidden><path d="M10 1h4l.6 3 2.500 1 2.600-1.700 2.800 2.800L20.800 8.700l1 2.300 1.200.4v3l-2.400.6-1 2.400 1.700 2.600-2.800 2.800-2.600-1.700-2.300 1L13 23h-3l-.6-2.400-2.400-1-2.600 1.700-2.800-2.800 1.700-2.600-1-2.400L1 13v-3l2.400-.6 1-2.400L2.700 4.400l2.800-2.800L8.100 3.300z" /><circle cx="12" cy="12" r="4" /></svg>
        </div>
        {lanes.map((l, i) => {
          const isNew = i === jars.length;
          const glow = look === i || (hint === 2 && look < 0 && !over && (isNew || i === easy)) || (hint === 1 && look < 0 && !over && i === easy);
          return (
            <div key={i} className={`pg-machine-lane ${isNew ? 'new' : ''} ${glow ? 'glow' : ''}`} style={{ gridRow: i + 1 }} role="img"
              aria-label={t(l.in === null ? 'play.machine.sayIn' : l.out === null ? 'play.machine.sayOut' : 'play.machine.sayLane', { ...(l.in === null ? {} : { x: l.in }), ...(l.out === null ? {} : { y: l.out }) })}>
              <Jar n={l.in} /><i className="pg-machine-belt" /><i className="pg-machine-belt r" /><Jar n={l.out} out />
            </div>
          );
        })}
      </div>
      <div className={`pg-machine-picks ${find === 'rule' ? 'rules' : ''}`}>
        {(find === 'rule' ? cards.map((c) => t(label(c))) : numbers.map(String)).map((s, i) => (
          <button key={i} type="button" className={`pg-machine-pick ${tried.includes(i) ? 'tried' : ''} ${right === i ? 'right' : ''} ${find === 'rule' && cards[i].op === 'dbl' ? 'words' : ''}`} onClick={() => pick(i)} disabled={done}
            aria-label={`${t(find === 'rule' ? 'play.machine.card' : 'play.machine.jar', { n: s })}${tried.includes(i) ? `, ${t('play.machine.tried')}` : ''}`} data-testid={`pick-${i}`}>{right === i && <i aria-hidden>✓ </i>}{s}</button>
        ))}
      </div>
    </div>
  );
}

/** The rule of a round: later steps bring in more kinds. */
function drawRule(rng: Rng, big: boolean, step: number): Rule {
  const add = (): Rule => ({ op: 'add', n: big ? rng.int(11, 40) : rng.int(1, 5) });
  const sub = (): Rule => ({ op: 'sub', n: big ? rng.int(11, 40) : rng.int(1, 3) });
  const mul = (top: number) => (): Rule => ({ op: 'mul', n: rng.int(2, top) });
  const dbl = (n: number) => (): Rule => ({ op: 'dbl', n });
  return rng.pick(big
    ? [[add], [sub, mul(5)], [mul(10), mul(10), sub], [dbl(1), mul(10)], [add, sub, mul(5)], [mul(10), dbl(1)]][step]
    : [[add], [sub], [add, sub], [dbl(0), dbl(0), add], [add], [sub, dbl(0)]][step])();
}
/** The numbers that may go into the machine. */
function inputs(r: Rule, big: boolean): [number, number] {
  if (r.op === 'mul') return [2, 10];
  if (r.op === 'dbl') return [1, big ? 20 : 10];
  if (r.op === 'add') return big ? [5, 100 - r.n] : [1, Math.min(15, 20 - r.n)];
  return big ? [r.n + 2, 100] : [r.n + 1, 20];
}

export default defineGame<Round>({
  id: 'machine', icon: '🍯', rounds: 6, Board,
  make(rng, tier, step) {
    const big = tier === 'advance';
    const find = (['out', 'out', 'rule', 'rule', 'in', 'in'] as const)[step];
    const rule = drawRule(rng, big, step);
    const [lo, hi] = inputs(rule, big);
    const xs = new Set<number>();
    while (xs.size < 4) xs.add(rng.int(lo, hi));
    const [f, ...rest] = [...xs];
    const pair = (x: number): Pair => [x, apply(rule, x)];
    const jars = rest.map(pair) as Round['jars'];
    const fresh = pair(f);
    const [x, y] = fresh;

    // numbers: near the answer, and what a mix-up gives (the rule the wrong way round, a neighbour in the table)
    let numbers: number[] = [];
    if (find !== 'rule') {
      const answer = find === 'out' ? y : x;
      const shown = find === 'out' ? x : y;
      const seen = jars.map((j) => j[find === 'out' ? 1 : 0]);
      const back = find === 'out' ? 2 * x - y : 2 * y - x;
      const far = big ? 10 : 2;
      const mix = rule.op === 'mul' && find === 'in' ? [rule.n, answer + 1, answer - 1] : [back, ...(rule.op === 'mul' ? [y + x, y - x, x + rule.n] : rule.op === 'dbl' && find === 'out' ? [y + 1, y - 1, x + 2] : [answer + far, answer - far])];
      const close = [answer + 1, answer - 1, answer + 2, answer - 2, answer + 3, answer + 4];
      const ok = (n: number, k: number, all: number[]) => all.indexOf(n) === k && n !== answer && n !== shown && !seen.includes(n) && n > 0 && (big || n <= 20) && (find === 'out' || apply(rule, n) >= 0);
      numbers = rng.shuffle([answer, ...[...rng.shuffle(mix), ...rng.shuffle(close)].filter(ok).slice(0, 3)]);
    }

    // rule cards: some that fit one of the jars, and neighbours of the rule; each goes wrong on a jar that can be shown
    let cards: Rule[] = [];
    if (find === 'rule') {
      const may = (r: Rule) => (big ? !(r.op === 'dbl' && r.n === 0) && !(r.op === 'mul' && r.n === 1) : r.op === 'dbl' ? r.n === 0 : r.op === 'add' ? r.n <= 5 : r.op === 'sub' && r.n <= 3);
      const other = RULES.filter((r) => may(r) && !fits(r, jars) && misfit(r, jars) >= 0 && (big || apply(r, jars[misfit(r, jars)][0]) <= 20));
      const half = rng.shuffle(other.filter((r) => jars.some((j) => fits(r, [j])))).slice(0, 2);
      const near = other.filter((r) => !half.includes(r) && (r.op === rule.op ? [1, 2, 10].includes(Math.abs(r.n - rule.n)) : r.op === 'dbl' || (r.n === rule.n && r.op !== 'mul') || (rule.op === 'dbl' && r.n <= 5)));
      cards = rng.shuffle([rule, ...half, ...rng.shuffle(near).slice(0, 3 - half.length)]);
    }
    const at = find === 'rule' ? cards.findIndex((c) => same(c, rule)) : numbers.indexOf(find === 'out' ? y : x);
    return {
      find, rule, jars, fresh, numbers, cards,
      prompt: find === 'rule' ? msg('play.machine.askRule') : find === 'out' ? msg('play.machine.askOut', { x }) : msg('play.machine.askIn', { y }),
      hints: [msg('play.machine.h1'), msg(find === 'rule' ? 'play.machine.h2Rule' : find === 'out' ? 'play.machine.h2Out' : 'play.machine.h2In', find === 'out' ? { x } : find === 'in' ? { y } : undefined)],
      why: find === 'rule' ? msg('play.machine.whyRule', { rule: label(rule), list: jars.map((j) => sum(rule, j[0])).join(', ') }) : msg(find === 'out' ? 'play.machine.whyOut' : 'play.machine.whyIn', { rule: label(rule), sum: sum(rule, x), x, y }),
      solve: [`pick-${at}`],
    };
  },
  check(r) {
    const errs: string[] = [];
    const known = RULES.filter((c) => fits(c, r.jars));
    if (!known.some((c) => same(c, r.rule))) errs.push('the rule does not fit the jars');
    if (new Set(r.jars.map((j) => j[0])).size !== 3) errs.push('two jars are the same');
    if ([...r.jars, r.fresh].some(([a, b]) => a < 1 || b < 1 || a === b)) errs.push('a jar is empty or unchanged');
    if (r.jars.some((j) => j[0] === r.fresh[0])) errs.push('the new jar is known already');
    if (r.find === 'rule') {
      if (r.cards.length !== 4 || r.cards.some((c, i) => r.cards.findIndex((d) => same(c, d)) !== i)) errs.push('four different cards are needed');
      if (r.cards.filter((c) => fits(c, r.jars)).length !== 1) errs.push('not exactly one card fits');
      if (r.cards.some((c) => !fits(c, r.jars) && misfit(c, r.jars) < 0)) errs.push('a card cannot be explained');
    } else {
      const answer = r.fresh[r.find === 'out' ? 1 : 0];
      // whatever simple rule a child reads from the jars, the answer has to be the same
      const all = r.find === 'out' ? known.map((c) => apply(c, r.fresh[0])) : known.flatMap((c) => r.numbers.filter((n) => apply(c, n) === r.fresh[1]));
      if (new Set(all).size !== 1 || all[0] !== answer) errs.push('another rule gives another answer');
      if (r.numbers.length !== 4 || new Set(r.numbers).size !== 4 || !r.numbers.includes(answer)) errs.push('four different numbers are needed');
      if (r.numbers.includes(r.fresh[r.find === 'out' ? 0 : 1])) errs.push('a number on offer is in the question');
      if (r.numbers.some((n) => n < 1 || (r.find === 'in' && apply(r.rule, n) < 0))) errs.push('a number on offer does not go through');
    }
    return errs;
  },
});
