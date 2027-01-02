import { useState, type CSSProperties } from 'react';
import { msg, type Msg } from '../../engine/types';
import type { Rng } from '../../engine/rng';
import { useT } from '../../i18n/useT';
import { sfx } from '../../audio/sfx';
import { Sprite } from '../../components/art';
import { defineGame, type BoardProps, type PlayRound } from '../types';

/**
 * Garden Post: Frog brings a letter to a place on the map. Places have names, B3 or (3, 4): first along the bottom,
 * then up the side. In later rounds the way starts at the pond: 2 to the right, then 1 up.
 * A place is [column, row], both from 1; row 1 is at the bottom.
 */
export type Place = [number, number];
const FRIENDS = { bunny: 'bunny_florist', hedgehog: 'hedgehog', owl: 'owl_keeper', penguin: 'penguin', squirrel: 'squirrel_gardener', beaver: 'beaver', turtle: 'turtle', bird: 'bluebird' } as const;
const THINGS = { mushroom: 'mushroom', daisy: 'daisy', basket: 'basket', can: 'watering_can', apple: 'apple_red', gift: 'gift', bell: 'bell', lantern: 'lantern', boat: 'boat', key: 'key' } as const;
/** Only pictures that every build ships: the friends of Honey Academy are left out of the Class 1 release. */
export const SPRITE: Record<string, string> = { ...FRIENDS, ...THINGS };
export interface PostRound extends PlayRound {
  /** go: take the letter to a named place; name: which place is it on; walk: follow directions from the pond; way: which directions lead there */
  kind: 'go' | 'name' | 'walk' | 'way';
  /** places are called B3, or (3, 4) */
  abc: boolean;
  size: number;
  items: { at: Place; id: string }[];
  pond: Place | null;
  target: Place;
  /** name and way: the four answers, each as the place it stands for */
  picks: Place[];
}
const same = (a: Place, b: Place) => a[0] === b[0] && a[1] === b[1];
const colName = (abc: boolean, c: number) => (abc ? 'ABCDE'[c - 1] : `${c}`);
export const placeName = (abc: boolean, [c, r]: Place) => (abc ? `${colName(true, c)}${r}` : `(${c}, ${r})`);
const thing = (r: Pick<PostRound, 'items'>, at: Place): Msg | null => { const i = r.items.find((x) => same(x.at, at)); return i ? msg(`play.post.i.${i.id}`) : null; };
const cap = (m: Msg): Msg => msg('cap', { m });

/** "2 to the right, then 1 up": from one place to another. */
export function wayText(from: Place, to: Place): Msg {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const legs = [...(dx ? [msg(dx > 0 ? 'play.post.right' : 'play.post.left', { n: Math.abs(dx) })] : []), ...(dy ? [msg(dy > 0 ? 'play.post.up' : 'play.post.down', { n: Math.abs(dy) })] : [])];
  return legs.length === 2 ? msg('play.post.then', { a: legs[0], b: legs[1] }) : legs[0] ?? msg('play.post.stay');
}

/** What happened when Frog hopped to `at` and it is not the place that was asked for. */
export function slipAt(r: PostRound, at: Place): Msg {
  const [c, w] = r.target, here = placeName(r.abc, at), to = placeName(r.abc, r.target);
  const swapped = at[0] === w && at[1] === c;
  if (r.kind === 'walk') return same(at, r.pond!) ? msg('play.post.atPond', { way: wayText(r.pond!, r.target) }) : msg('play.post.walked', { did: wayText(r.pond!, at), way: wayText(r.pond!, r.target) });
  if (r.kind === 'way') return msg('play.post.ends', { did: cap(wayText(r.pond!, at)), what: thing(r, at)!, aim: thing(r, r.target)! });
  if (r.kind === 'name') return msg(swapped ? 'play.post.nameSwap' : 'play.post.nameOther', { here, what: cap(thing(r, at)!), aim: thing(r, r.target)! });
  const v = r.abc ? 'abc' : 'num', p = { here, to, c: colName(r.abc, c), r: w };
  return msg(`play.post.${swapped ? 'swap' : at[0] === c ? 'col' : at[1] === w ? 'row' : 'other'}.${v}`, p);
}

// ---------- pictures ----------
const Pond = () => <svg viewBox="0 0 48 48" className="pg-post-pond" aria-hidden><path d="M24 7c10 0 20 5 20 15s-6 18-19 18S4 34 4 24 13 7 24 7z" /><path className="wave" d="M13 21q4-4 8 0t8 0M21 31q4-4 8 0t7 0" /><circle cx="33" cy="17" r="4" /></svg>;
const Letter = ({ open }: { open?: boolean }) => <svg viewBox="0 0 24 18" className="pg-post-letter" aria-hidden><rect x="1.500" y="1.500" width="21" height="15" rx="2" /><path d="M2 3l10 8 10-8" />{open && <path className="heart" d="M12 15.500C4 10 7 5.500 10 6c1 0 2 1 2 2 0-1 1-2 2-2 3-.5 6 4-2 9.500z" />}</svg>;
/** The directions of an answer as arrows; the button also says them in words. */
const Arrows = ({ from, to }: { from: Place; to: Place }) => { const dx = to[0] - from[0], dy = to[1] - from[1]; return <span className="pg-post-way" aria-hidden><b>{dx > 0 ? '→' : '←'}</b>{Math.abs(dx)} <b>{dy > 0 ? '↑' : '↓'}</b>{Math.abs(dy)}</span>; };

function Board({ round, hint, done, onSolved, onSlip }: BoardProps<PostRound>) {
  const t = useT();
  const { kind, abc, size, items, pond, target, picks } = round;
  /** where Frog is; null = at the post office in the corner */
  const [frog, setFrog] = useState<Place | null>(null);
  const press = kind === 'go' || kind === 'walk';
  const at = frog ?? pond;
  const hop = (to: Place) => {
    if (done) return;
    sfx.hop();
    setFrog(to);
    if (same(to, target)) onSolved(); else onSlip(slipAt(round, to));
  };
  // hint 2 lights the column, or the corner where the first part of the way ends
  const corner: Place | null = pond ? [target[0], pond[1]] : null;
  const lit = (c: number, r: number) => hint === 2 && !done && (corner ? same([c, r], corner) : c === target[0]);
  const from1 = Array.from({ length: size }, (_, i) => i + 1);
  return (
    <div className={`pg-post ${press ? '' : 'with-picks'}`} style={{ '--n': size } as CSSProperties}>
      <div className="pg-post-map" role="group" aria-label={t('play.post.map')}>
        {[...from1].reverse().map((r) => [
          <span key={`r${r}`} className="pg-post-sign" aria-hidden>{r}</span>,
          ...from1.map((c) => {
            const here: Place = [c, r], item = items.find((x) => same(x.at, here)), isPond = pond && same(pond, here);
            const cls = `pg-post-cell ${(c + r) % 2 ? 'odd' : ''} ${lit(c, r) ? 'lit' : ''} ${done && same(here, target) ? 'there' : ''}`;
            const label = t('play.post.cell', { c: colName(abc, c), r, what: isPond ? t('play.post.pond') : item ? thing(round, here)! : t('play.post.free') }) + (lit(c, r) ? `, ${t('play.post.lit')}` : '');
            const inner = <>{isPond && <Pond />}{item && <Sprite id={SPRITE[item.id]} size="78%" decorative />}{done && same(here, target) && <Letter open />}</>;
            return press
              ? <button key={c} type="button" className={cls} onClick={() => hop(here)} disabled={done} aria-label={label} data-testid={`post-${c}-${r}`}>{inner}</button>
              : <div key={c} role="img" className={cls} aria-label={label}>{inner}</div>;
          }),
        ])}
        <span className="pg-post-sign" aria-hidden />
        {from1.map((c) => <span key={c} className={`pg-post-sign ${hint === 2 && !done && !corner && c === target[0] ? 'lit' : ''}`} aria-hidden>{colName(abc, c)}</span>)}
        {(at || press) && <span className={`pg-post-frog ${at ? '' : 'office'}`} style={at ? { left: `calc(var(--s) + ${at[0] - 1} * var(--c))`, top: `calc(${size - at[1]} * var(--c))` } : { left: 0, top: `calc(${size} * var(--c))` }} aria-hidden>
          <Sprite id="frog" size="100%" decorative />{!done && <Letter />}
        </span>}
      </div>
      {!press && (
        <div className="pg-post-picks">
          {picks.map((p, i) => (
            <button key={i} type="button" className={`pg-post-pick num ${done && same(p, target) ? 'there' : ''}`} onClick={() => hop(p)} disabled={done} aria-label={kind === 'way' ? t(wayText(pond!, p)) : undefined} data-testid={`post-pick-${i}`}>{kind === 'way' ? <Arrows from={pond!} to={p} /> : placeName(abc, p)}</button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- rounds ----------
interface Plan { kind: PostRound['kind']; size: number; items: number; /** the way may also go left or down */ any?: boolean }
const PLANS: Record<'class1' | 'advance', Plan[]> = {
  class1: [
    { kind: 'go', size: 4, items: 7 }, { kind: 'name', size: 4, items: 7 }, { kind: 'go', size: 5, items: 9 },
    { kind: 'name', size: 5, items: 9 }, { kind: 'go', size: 5, items: 12 }, { kind: 'name', size: 5, items: 12 },
  ],
  advance: [
    { kind: 'go', size: 5, items: 9 }, { kind: 'walk', size: 6, items: 10 }, { kind: 'name', size: 6, items: 11 },
    { kind: 'go', size: 6, items: 13 }, { kind: 'walk', size: 6, items: 13, any: true }, { kind: 'way', size: 6, items: 13, any: true },
  ],
};
/** The target, the pond and the three places a small mix-up leads to: one thing stands on each of them. */
function places(rng: Rng, p: Plan): { target: Place; pond: Place | null; near: Place[] } {
  const on = ([c, r]: Place) => c >= 1 && r >= 1 && c <= p.size && r <= p.size;
  const some = (): Place => [rng.int(1, p.size), rng.int(1, p.size)];
  for (;;) {
    const target = some();
    if (p.kind === 'go' || p.kind === 'name') {
      const [c, r] = target, other = (not: number) => rng.pick(Array.from({ length: p.size }, (_, i) => i + 1).filter((x) => x !== not));
      if (c !== r) return { target, pond: null, near: [[r, c], [c, other(r)], [other(c), r]] };
      continue;
    }
    const pond = some(), dx = target[0] - pond[0], dy = target[1] - pond[1];
    if (!dx || !dy || Math.abs(dx) === Math.abs(dy) || (dx > 0 && dy > 0) === Boolean(p.any)) continue;
    // the two numbers swapped, one direction turned round, one step too few or too many
    const turned = rng.shuffle([[pond[0] - dx, target[1]], [target[0], pond[1] - dy]] as Place[]).find(on);
    const near = [[pond[0] + dy, pond[1] + dx], turned ?? target, [target[0] + rng.pick([-1, 1]), target[1]]] as Place[];
    if (near.every((x) => on(x) && x[0] !== pond[0] && x[1] !== pond[1]) && new Set([target, ...near].map(String)).size === 4) return { target, pond, near };
  }
}

export default defineGame<PostRound>({
  id: 'post', icon: '💌', rounds: 6, Board,
  make(rng, tier, step) {
    const big = tier === 'advance', p = PLANS[big ? 'advance' : 'class1'][step], abc = !big;
    const { target, pond, near } = places(rng, p), { kind, size } = p;
    const to = [target, ...near];
    const free = Array.from({ length: size * size }, (_, i): Place => [(i % size) + 1, Math.floor(i / size) + 1]).filter((x) => !to.some((y) => same(x, y)) && !(pond && same(x, pond)));
    const spots = [...to, ...rng.shuffle(free)].slice(0, p.items);
    // a letter goes to a friend; the question "where is …" may also be about a thing
    const first = rng.pick(Object.keys(kind === 'name' ? SPRITE : FRIENDS));
    const ids = [first, ...rng.shuffle(Object.keys(SPRITE).filter((x) => x !== first))];
    const items = spots.map((at, i) => ({ at, id: ids[i] }));
    const picks = kind === 'name' || kind === 'way' ? rng.shuffle(to) : [];
    const aim = msg(`play.post.i.${first}`), name = placeName(abc, target), v = abc ? 'abc' : 'num';
    const words = { to: name, c: colName(abc, target[0]), r: target[1], aim, who: cap(aim) };
    return {
      kind, abc, size, items, pond, target, picks,
      prompt: pond ? (kind === 'walk' ? msg('play.post.ask.walk', { way: wayText(pond, target) }) : msg('play.post.ask.way', { aim })) : kind === 'go' ? msg('play.post.ask.go', { to: name }) : msg('play.post.ask.name', { aim }),
      hints: pond ? [msg('play.post.h1.pond'), msg(kind === 'walk' ? 'play.post.h2.walk' : 'play.post.h2.way', kind === 'way' ? { aim } : undefined)] : [msg(`play.post.h1.${kind}.${v}`), msg(`play.post.h2.${kind}`)],
      why: pond ? msg('play.post.why.pond', { way: wayText(pond, target), who: cap(aim) }) : msg(`play.post.why.${kind}.${v}`, words),
      solve: [picks.length ? `post-pick-${picks.findIndex((x) => same(x, target))}` : `post-${target[0]}-${target[1]}`],
    };
  },
  check(r) {
    const errs: string[] = [], has = (x: Place) => r.items.some((i) => same(i.at, x));
    const cells = [...r.items.map((i) => i.at), ...(r.pond ? [r.pond] : [])];
    if (cells.some(([c, w]) => c < 1 || w < 1 || c > r.size || w > r.size)) errs.push('something stands outside the map');
    if (new Set(cells.map(String)).size !== cells.length) errs.push('two things share a place');
    if (new Set(r.items.map((i) => i.id)).size !== r.items.length) errs.push('the same thing is there twice');
    if (!has(r.target)) errs.push('nobody is at the place');
    if (r.pond) {
      const dx = r.target[0] - r.pond[0], dy = r.target[1] - r.pond[1];
      if (!dx || !dy || Math.abs(dx) === Math.abs(dy)) errs.push('swapping the two numbers of the way changes nothing');
      else if (!has([r.pond[0] + dy, r.pond[1] + dx])) errs.push('the swapped way leads to nothing');
    } else if (r.target[0] === r.target[1]) errs.push('swapping column and row changes nothing');
    else if (!has([r.target[1], r.target[0]])) errs.push('the swapped place is empty');
    if ((r.kind === 'name' || r.kind === 'way') !== (r.picks.length === 4) || ((r.kind === 'walk' || r.kind === 'way') !== Boolean(r.pond))) errs.push('the board does not fit the task');
    if (r.picks.length && (new Set(r.picks.map(String)).size !== 4 || r.picks.filter((x) => same(x, r.target)).length !== 1 || !r.picks.every(has))) errs.push('the answers are not four different places with the right one among them');
    return errs;
  },
});
