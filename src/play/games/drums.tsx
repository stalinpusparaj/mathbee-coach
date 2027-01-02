import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { joinMsgs, msg, type Msg } from '../../engine/types';
import type { Rng } from '../../engine/rng';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { prefersReduced } from '../../fx/juice';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Frog Drums: numbered lily pads are the beats of a rhythm. Three kinds of round:
 *  beat    one frog drums on a first pad and then every `by` beats: the child counts on and sets the drums
 *  pattern a few sounds go round and round, some beats are empty: which sound belongs there?
 *  both    Little Frog counts in `by`, Big Frog in `by2`: on which beats do both drum?
 * "Listen" plays the pads as they are at that moment, so it never gives a missing beat away.
 */
export type Sound = 'drum' | 'clap' | 'splash' | 'bell';
export const SOUNDS: Record<Sound, { icon: string; play: () => void }> = {
  drum: { icon: '🥁', play: sfx.drop }, clap: { icon: '👏', play: () => sfx.tap(2) }, splash: { icon: '💦', play: sfx.splash }, bell: { icon: '🔔', play: sfx.chime },
};
const BEAT_MS = 340;

interface Round extends PlayRound {
  kind: 'beat' | 'pattern' | 'both';
  len: number; /** pads in a row on a narrow screen */ cols: number;
  /** beat and both: the counts, and the pads the child has to find */
  first: number; by: number; by2: number; beats: number[];
  /** pattern: the part that repeats, the empty beats, and the sounds to choose from */
  unit: Sound[]; blanks: number[]; choices: Sound[];
}

const upTo = (len: number) => Array.from({ length: len }, (_, i) => i + 1);
export const beatsOf = (len: number, first: number, by: number) => upTo(len).filter((n) => n > first && (n - first) % by === 0);
export const bothOf = (len: number, a: number, b: number) => upTo(len).filter((n) => n % a === 0 && n % b === 0);
const soundOn = (unit: Sound[], n: number) => unit[(n - 1) % unit.length];
/** the nearest beat before an empty one that is in the same place of the pattern and was there from the start */
const mate = (r: Round, n: number) => { let k = n - r.unit.length; while (r.blanks.includes(k)) k -= r.unit.length; return k; };

/** a lily pad with its little cut */
const LEAF = (
  <svg className="pg-drums-leaf" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
    <path className="rim" d="M60 31 65 4A48 48 0 1 0 83 14Z" /><path className="in" d="M59 33 62 10A42 42 0 1 0 80 20Z" />
    <path className="vein" d="M33 34Q27 29 23 23M25 52Q17 53 12 51M34 70Q29 76 27 82M57 75Q60 82 60 88M75 62Q81 65 87 66" />
  </svg>
);

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<Round>) {
  const t = useT();
  const { kind, len, cols, first, by, by2, beats, unit, blanks, choices } = round;
  const [found, setFound] = useState<number[]>([]); // right pads (or filled blanks), the newest last
  const [tried, setTried] = useState<number[]>([]); // both: pads where only one frog drums keep that frog's mark
  const [pick, setPick] = useState(blanks[0] ?? 0);
  const [now, setNow] = useState<number | null>(null); // the beat that is playing (0 = just started)
  const timer = useRef(0);
  const halt = () => { window.clearTimeout(timer.current); setNow(null); };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const soundAt = (n: number): Sound | null => kind === 'pattern'
    ? (blanks.includes(n) && !found.includes(n) ? null : soundOn(unit, n))
    : n === first || found.includes(n) ? 'drum' : null;
  const listen = () => {
    if (now !== null) { halt(); return; }
    const strip = upTo(len).map(soundAt);
    const light = !prefersReduced();
    const step = (i: number) => {
      if (i >= len) { setNow(null); return; }
      const s = strip[i];
      if (s) SOUNDS[s].play(); else sfx.tick();
      setNow(light ? i + 1 : 0);
      timer.current = window.setTimeout(() => step(i + 1), BEAT_MS);
    };
    step(0);
  };

  const place = (n: number, goal: number[], play: () => void) => {
    const all = [...found, n];
    setFound(all);
    if (all.length === goal.length) { onSolved(); return; } // the shell plays the success sound
    play();
  };
  const press = (n: number) => {
    if (done) return;
    halt();
    const there = soundAt(n);
    if (there) { SOUNDS[there].play(); return; }
    if (kind === 'pattern') { sfx.tick(); setPick(n); return; }
    if (beats.includes(n)) { place(n, beats, sfx.drop); return; }
    if (kind === 'beat') {
      const last = Math.max(0, ...[first, ...found].filter((x) => x < n));
      onSlip(last ? msg('play.drums.off', { p: n, d: n - last, last, by }) : msg('play.drums.early', { p: n, start: first }));
      return;
    }
    const little = n % by === 0, big = n % by2 === 0;
    if (little || big) setTried((x) => (x.includes(n) ? x : [...x, n]));
    onSlip(little || big ? msg(little ? 'play.drums.little' : 'play.drums.big', { p: n, by: little ? by2 : by }) : msg('play.drums.none', { p: n, a: by, b: by2 }));
  };
  const choose = (s: Sound) => {
    if (done) return;
    halt();
    if (s !== soundOn(unit, pick)) { const back = mate(round, pick); onSlip(msg('play.drums.sound', { p: pick, d: pick - back, back })); return; }
    setPick(blanks.find((b) => b !== pick && !found.includes(b)) ?? 0);
    place(pick, blanks, SOUNDS[s].play);
  };

  // second hint: count the steps from a drum that has no next one yet / light the same place in the pattern / show Big Frog's beats
  const from = kind === 'beat' ? [first, ...beats].find((b) => (b === first || found.includes(b)) && beats.includes(b + by) && !found.includes(b + by)) ?? 0 : 0;
  const step2 = hint === 2 && !done;
  const seat = found[found.length - 1] ?? first;
  const name = (s: Sound) => t(`play.drums.s.${s}`);
  const pad = (n: number) => {
    const s = soundAt(n);
    const seen = kind === 'both' && (done || tried.includes(n));
    const little = seen && n % by === 0, big = kind === 'both' && n % by2 === 0 && (seen || step2);
    const open = kind === 'pattern' && !s;
    const step = step2 && from && n > from && n < from + by ? n - from : 0;
    const cls = ['pg-drums-pad', s ? 'full' : '', open ? 'open' : '', open && n === pick ? 'pick' : '', now === n ? 'on' : '',
      step2 && ((kind === 'pattern' && pick && n === mate(round, pick)) || (from && n === from)) ? 'glow' : ''].join(' ');
    const extra = [s ? name(s) : '', open ? t('play.drums.empty') : '', little ? t('play.drums.lf') : '', big ? t('play.drums.bf') : '', step ? `+${step}` : ''].filter(Boolean);
    return (
      <button key={n} type="button" className={cls} onClick={() => press(n)} aria-label={[t('play.drums.pad', { n }), ...extra].join(', ')}
        aria-pressed={open ? n === pick : undefined} data-testid={`pad-${n}`}>
        {LEAF}
        {(s || open || step > 0) && <span className="pg-drums-what" aria-hidden>{s ? <span key={s} className="pg-drums-icon">{SOUNDS[s].icon}</span> : open ? '?' : <em>+{step}</em>}</span>}
        <b className="num" aria-hidden>{n}</b>
        {kind === 'beat' && n === seat && <span className="pg-drums-sit" aria-hidden>🐸</span>}
        {little && <span className="pg-drums-mark little num" aria-hidden>{by}</span>}
        {big && <span className="pg-drums-mark big num" aria-hidden>{by2}</span>}
      </button>
    );
  };
  const left = kind === 'pattern' ? 0 : beats.length - found.length;
  const Frog = ({ n, size }: { n: number; size: 'little' | 'big' }) => (
    <span className={`pg-drums-frog ${size}`} role="img" aria-label={t(`play.drums.${size}.say`, { n })}>
      <span className="pg-drums-face">🐸</span><span className={`pg-drums-mark ${size} num`}>{n}</span><small className="num">+{n} +{n} …</small>
    </span>
  );
  return (
    <div className={`pg-drums ${kind}`}>
      <div className="pg-drums-stage">
        {kind === 'both' ? <><Frog n={by} size="little" /><Frog n={by2} size="big" /></>
          : <span className="pg-drums-band" aria-hidden><span className="pg-drums-face">🐸</span><b className="num">{kind === 'beat' ? `+${by}` : `${upTo(unit.length).join(' ')} ↻`}</b></span>}
        {kind !== 'pattern' && <span className="pg-drums-left" role="img" aria-label={t('play.drums.left', { n: left })}>{beats.map((b, i) => <span key={b} className={i < left ? '' : 'used'}>🥁</span>)}</span>}
        <button type="button" className="pg-drums-listen" onClick={listen} aria-pressed={now !== null} data-testid="drums-listen"><span aria-hidden>{now !== null ? '■' : '▶'}</span> {t(now !== null ? 'play.drums.stop' : 'play.drums.listen')}</button>
      </div>
      <div className={`pg-drums-pond ${len > 16 ? 'many' : ''}`} style={{ '--c': cols } as CSSProperties} role="group" aria-label={t('play.drums.say', { n: len })}>
        {upTo(len).map(pad)}
      </div>
      {kind === 'pattern' && !done && (
        <div className="pg-drums-tray">
          {choices.map((s) => <button key={s} type="button" onClick={() => choose(s)} data-testid={`sound-${s}`}><span aria-hidden>{SOUNDS[s].icon}</span>{name(s)}</button>)}
        </div>
      )}
    </div>
  );
}

// ---------- rounds ----------
const none = { first: 0, by: 0, by2: 0, beats: [], unit: [], blanks: [], choices: [] };
const list = (ns: number[]) => ns.join(', ');

function beatRound(first: number, by: number, len: number, cols: number): Round {
  const beats = beatsOf(len, first, by);
  return {
    ...none, kind: 'beat', len, cols, first, by, beats,
    prompt: msg('play.drums.ask', { start: first, by }),
    hints: [msg('play.drums.h1', { start: first, by }), msg('play.drums.h2', { by })],
    why: msg('play.drums.why', { list: list([first, ...beats]), by }),
    solve: beats.map((n) => `pad-${n}`),
  };
}

function bothRound(by: number, by2: number, len: number): Round {
  const beats = bothOf(len, by, by2);
  return {
    ...none, kind: 'both', len, cols: 6, by, by2, beats,
    prompt: msg('play.drums.askBoth', { a: by, b: by2 }),
    hints: [msg('play.drums.both1', { b: by2 }), msg('play.drums.both2', { a: by, b: by2 })],
    why: msg('play.drums.whyBoth', { list: list(beats), a: by, b: by2 }),
    solve: beats.map((n) => `pad-${n}`),
  };
}

function patternRound(rng: Rng, shape: string, from: number, count: number, len: number): Round {
  const bag = rng.shuffle(Object.keys(SOUNDS) as Sound[]);
  const unit = [...shape].map((c) => bag['ABC'.indexOf(c)]);
  const blanks = Array.from({ length: count }, (_, i) => from + i);
  const names: Msg[] = unit.map((s) => msg(`play.drums.s.${s}`));
  return {
    ...none, kind: 'pattern', len, cols: 4, unit, blanks, choices: rng.shuffle(bag.slice(0, 3)),
    prompt: msg('play.drums.askPattern', { n: unit.length, from, to: from + count - 1 }),
    hints: [msg('play.drums.pat1'), msg('play.drums.pat2')],
    why: msg('play.drums.whyPattern', { n: unit.length, unit: joinMsgs(names) }),
    solve: blanks.map((n) => `sound-${soundOn(unit, n)}`),
  };
}

/** Two counts that meet inside the strip, but not on every beat of the slower frog. */
const MEET_SOON: [number, number][] = [[2, 3], [2, 5], [3, 4], [3, 5]];
const MEET_LATE: [number, number][] = [[4, 6], [6, 8], [6, 9], [3, 8], [4, 5], [3, 7]];
const lcm = (a: number, b: number) => { let m = b; while (m % a) m += b; return m; };

export default defineGame<Round>({
  id: 'drums', icon: '🥁', rounds: 6, Board,
  make(rng, tier, step) {
    if (tier === 'advance') {
      if (step === 0) { const by = rng.int(3, 4); return beatRound(rng.int(1, by), by, rng.int(18, 24), by === 3 ? 5 : 6); }
      if (step === 1) { const by = rng.pick([6, 9]); return beatRound(rng.int(1, 6), by, 24, 5); }
      if (step === 3) { const by = rng.pick([5, 7, 8]); return beatRound(rng.int(1, by), by, 24, 6); }
      const [a, b] = rng.pick(step === 5 ? MEET_LATE : step === 4 ? MEET_SOON.slice(2) : MEET_SOON);
      return bothRound(a, b, rng.int(Math.max(18, lcm(a, b)), 24));
    }
    if (step === 1) return patternRound(rng, rng.pick(['AB', 'AAB', 'ABB']), 7, 3, 12);
    if (step === 3) return patternRound(rng, rng.pick(['AAB', 'ABB', 'ABC']), rng.int(5, 9), 3, 12);
    if (step === 5) return patternRound(rng, rng.pick(['AABB', 'AAAB', 'ABAC', 'ABBC', 'AABC']), rng.int(9, 11), 4, 16);
    if (step === 0) return beatRound(rng.int(1, 4), 2, rng.int(12, 16), 4);
    if (step === 2) return beatRound(rng.int(1, 3), 3, rng.pick([12, 15, 16]), 4);
    const long = rng.bool();
    return beatRound(rng.int(1, 5), 5, long ? 20 : 16, long ? 5 : 4);
  },
  check(r) {
    const errs: string[] = [];
    const bad = (when: boolean, say: string) => { if (when) errs.push(say); };
    bad(r.len < 12 || r.len > 24, 'the strip has 12 to 24 beats');
    if (r.kind === 'pattern') {
      const L = r.unit.length;
      bad(L < 2 || L > 4 || new Set(r.unit).size < 2, 'a pattern needs 2 to 4 sounds, not all the same');
      // "the same L sounds": no shorter part may repeat
      for (let p = 1; p < L; p++) bad(L % p === 0 && r.unit.every((s, i) => s === r.unit[i % p]), 'a shorter part repeats');
      bad(!r.blanks.length || r.blanks.some((n) => n > r.len || mate(r, n) < 1), 'an empty beat has nothing to look back to');
      bad(r.blanks.some((n, i) => i > 0 && n !== r.blanks[i - 1] + 1), 'the empty beats are not next to each other');
      bad(new Set(r.choices).size !== 3 || r.unit.some((s) => !r.choices.includes(s)), 'the sounds to choose from');
      bad(r.solve.join() !== r.blanks.map((n) => `sound-${soundOn(r.unit, n)}`).join(), 'solve');
      return errs;
    }
    const want: number[] = [];
    if (r.kind === 'beat') for (let n = r.first + r.by; n <= r.len; n += r.by) want.push(n);
    else for (let n = r.by2; n <= r.len; n += r.by2) if (n % r.by === 0) want.push(n);
    bad(r.by < 2 || (r.kind === 'beat' && (r.first < 1 || r.first > 2 * r.by)), 'the count');
    bad(r.kind === 'both' && (r.by >= r.by2 || r.by2 % r.by === 0), 'the frogs must differ, and not always meet');
    bad(!want.length || (r.kind === 'beat' && want.length < 2), 'too few drums to find');
    bad(want.join() !== r.beats.join() || r.solve.join() !== want.map((n) => `pad-${n}`).join(), 'solve');
    return errs;
  },
});
