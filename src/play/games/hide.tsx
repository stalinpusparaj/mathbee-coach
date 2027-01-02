import { useState } from 'react';
import { msg, type Msg } from '../../engine/types';
import type { Rng } from '../../engine/rng';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Where Is Snail?: Snail sits behind one number. The clue and every answer ("bigger than 12") rule numbers out; the
 * child asks about a number that is still possible. Small boards show every number; the hundred board has ten beds of
 * ten, and the child opens a bed first, so every button stays big enough for a finger.
 */
export interface Clue { /** bigger than */ lo?: number; /** smaller than */ hi?: number; /** 0 even, 1 odd */ par?: 0 | 1; tens?: number; ones?: number; fives?: boolean }
interface Round extends PlayRound { max: number; snail: number; clue: Clue }

export const fits = (c: Clue, v: number): boolean => !(v <= (c.lo ?? 0) || v >= (c.hi ?? Infinity) || (c.par !== undefined && v % 2 !== c.par)
  || (c.tens !== undefined && Math.floor(v / 10) !== c.tens) || (c.ones !== undefined && v % 10 !== c.ones) || (c.fives && v % 5));
const from = (a: number, n: number) => Array.from({ length: n }, (_, i) => a + i);

function clueMsg(c: Clue): Msg {
  const kind = c.par === 0 ? msg('play.hide.c.even') : c.par === 1 ? msg('play.hide.c.odd') : c.tens !== undefined ? msg('play.hide.c.tens', { t: c.tens }) : c.ones !== undefined ? msg('play.hide.c.ones', { o: c.ones }) : c.fives ? msg('play.hide.c.fives') : null;
  const range = c.lo !== undefined && c.hi !== undefined ? msg('play.hide.c.in', { lo: c.lo, hi: c.hi }) : c.lo !== undefined ? msg('play.hide.c.lo', { lo: c.lo }) : c.hi !== undefined ? msg('play.hide.c.hi', { hi: c.hi }) : null;
  return kind && range ? msg('play.hide.c.both', { a: kind, b: range }) : (kind ?? range)!;
}
/** Why a number does not fit the clue: names the part of the clue it breaks. */
function clueSlip(c: Clue, n: number): Msg {
  if (c.lo !== undefined && n <= c.lo) return msg('play.hide.s.lo', { n, lo: c.lo });
  if (c.hi !== undefined && n >= c.hi) return msg('play.hide.s.hi', { n, hi: c.hi });
  if (c.par !== undefined) return msg(c.par ? 'play.hide.s.odd' : 'play.hide.s.even', { n });
  if (c.tens !== undefined) return msg('play.hide.s.tens', { n, t: c.tens, nt: Math.floor(n / 10) });
  if (c.ones !== undefined) return msg('play.hide.s.ones', { n, o: c.ones, no: n % 10 });
  return msg('play.hide.s.fives', { n });
}

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<Round>) {
  const t = useT();
  const { max, snail, clue } = round;
  const beds = max > 20;
  const [lo, setLo] = useState(0);           // the answers so far: bigger than lo …
  const [hi, setHi] = useState(max + 1);     // … and smaller than hi
  const [off, setOff] = useState<number[]>([]); // numbers the clue rules out, found by a try
  const [bed, setBed] = useState<number | null>(null);
  const gone = (v: number) => v <= lo || v >= hi || off.includes(v);
  const bright = (v: number) => hint >= 2 && !done && !gone(v) && fits(clue, v);

  const ask = (n: number) => {
    if (done) return;
    if (n === snail) { onSolved(); return; }
    if (n <= lo) { onSlip(msg('play.hide.knowLo', { n, lo })); return; }
    if (n >= hi) { onSlip(msg('play.hide.knowHi', { n, hi })); return; }
    if (!fits(clue, n)) { setOff((o) => (o.includes(n) ? o : [...o, n])); onSlip(clueSlip(clue, n)); return; }
    sfx.pop();
    if (n < snail) setLo(n); else setHi(n);
  };
  const cell = (n: number) => {
    const here = done && n === snail;
    const label = here ? t('play.hide.found', { n }) : gone(n) ? t('play.hide.gone', { n }) : String(n);
    return (
      <button key={n} type="button" className={`pg-hide-leaf ${here ? 'here' : gone(n) ? 'gone' : bright(n) ? 'lit' : ''}`} onClick={() => ask(n)} disabled={done} aria-label={label} data-testid={`num-${n}`}>
        <span>{n}</span>{here ? <b aria-hidden>🐌</b> : gone(n) && <i aria-hidden>🍂</i>}
      </button>
    );
  };
  const open = done ? Math.floor((snail - 1) / 10) : bed;
  return (
    <div className={`pg-hide ${beds ? 'beds' : ''} ${done ? 'found' : ''}`}>
      <div className="pg-hide-talk">
        <span className="pg-hide-bush" role="img" aria-label={t(done ? 'play.hide.out' : 'play.hide.bush')}><i>{done ? '🐌' : '👀'}</i><b>🌿</b><b>🌿</b></span>
        <p aria-live="polite" data-testid="hide-talk">
          {done ? t('play.hide.here') : lo === 0 && hi > max ? t('play.hide.where') : <>{lo > 0 && <span>{t('play.hide.up', { lo })}</span>}{hi <= max && <span>{t('play.hide.down', { hi })}</span>}</>}
        </p>
      </div>
      {beds && (
        <div className="pg-hide-beds" role="group" aria-label={t('play.hide.beds')}>
          {from(0, 10).map((b) => {
            const row = from(b * 10 + 1, 10);
            return (
              <button key={b} type="button" className={`pg-hide-bed ${row.every(gone) ? 'gone' : ''}`} onClick={() => { sfx.tap(b); setBed(b); }} disabled={done} aria-pressed={open === b} aria-label={t(row.every(gone) ? 'play.hide.bedGone' : 'play.hide.bed', { a: row[0], b: row[9] })} data-testid={`bed-${b}`}>
                <span>{row[0]}–{row[9]}</span>
                <span className="pg-hide-dots" aria-hidden>{row.map((v) => <i key={v} className={gone(v) ? 'gone' : bright(v) ? 'lit' : ''} />)}</span>
              </button>
            );
          })}
        </div>
      )}
      <div className={`pg-hide-grid n${beds ? 10 : max}`}>
        {!beds ? from(1, max).map(cell) : open !== null ? from(open * 10 + 1, 10).map(cell) : <p className="pg-hide-pick">{t('play.hide.pick')}</p>}
      </div>
    </div>
  );
}

/** The clue of each round: first plain ranges, then kinds of numbers, then both together. */
function makeClue(rng: Rng, big: boolean, step: number): Clue {
  if (!big) {
    if (step === 0) return { lo: rng.int(3, 5) };
    if (step === 1) return { hi: rng.int(6, 8) };
    if (step === 2) { const lo = rng.int(4, 10); return { lo, hi: lo + rng.int(7, 9) }; }
    if (step === 3) return rng.bool() ? { lo: rng.int(6, 9) } : { hi: rng.int(12, 15) };
    if (step === 4) return { par: 0 };
    return { par: 1, ...(rng.bool() ? { lo: rng.int(3, 7) } : { hi: rng.int(14, 18) }) };
  }
  if (step === 0) { const lo = rng.int(1, 7) * 10; return { lo, hi: lo + 20 }; }
  if (step === 1) return { tens: rng.int(2, 9) };
  if (step === 2) return { ones: rng.int(1, 9) };
  if (step === 3) return { fives: true };
  const lo = rng.int(8, 60);
  return step === 4 ? { par: 0, lo, hi: lo + rng.int(24, 30) } : { par: 1, ...(rng.bool() ? { lo } : { hi: lo + 30 }) };
}

export default defineGame<Round>({
  id: 'hide', icon: '🐌', rounds: 6, Board,
  make(rng, tier, step) {
    const max = tier === 'advance' ? 100 : step < 2 ? 10 : 20;
    const clue = makeClue(rng, tier === 'advance', step);
    // the first and the last number, and the one in the clue, would stand in the question already
    const snail = rng.pick(from(2, max - 2).filter((v) => fits(clue, v) && v !== clue.ones));
    const c = clueMsg(clue);
    const h1 = clue.par !== undefined ? 'par' : clue.tens !== undefined ? 'tens' : clue.ones !== undefined ? 'ones' : clue.fives ? 'fives' : 'range';
    return {
      max, snail, clue,
      prompt: msg('play.hide.ask', { max, clue: c }),
      hints: [msg(`play.hide.h1.${h1}`), msg(max > 20 ? 'play.hide.h2.beds' : 'play.hide.h2')],
      why: msg('play.hide.why', { n: snail, clue: c }),
      solve: [...(max > 20 ? [`bed-${Math.floor((snail - 1) / 10)}`] : []), `num-${snail}`],
    };
  },
  check(r) {
    const errs: string[] = [];
    const left = from(1, r.max).filter((v) => fits(r.clue, v));
    if (!left.includes(r.snail)) errs.push('Snail does not fit the clue');
    if (left.length < 5) errs.push('the clue gives it away');
    if (left.length === r.max) errs.push('the clue says nothing');
    if (r.snail === r.max || Object.values(r.clue).includes(r.snail)) errs.push('the question names the answer');
    if (r.solve.at(-1) !== `num-${r.snail}`) errs.push('the way shown is not the way');
    return errs;
  },
});
