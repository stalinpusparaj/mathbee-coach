import { arr, SOLUTION } from '../sceneTypes';
import type { SkinnedSceneProps } from './skins';
import { FLAT_FACES, kindsIn, LETTER_STROKES, partsOf, piecesOf, strokeKind, tileAt, tileKey, type Point } from '../../engine/shapes';
import { msg, type GalleryItem, type Msg, type Tile } from '../../engine/types';
import { boxDrawing, ItemSvg, NetSvg, PartSvg, SolidShape, TileSvg, toneOf } from '../../components/shapes';
import { shapePoints } from '../../components/art';
import { useT } from '../../i18n/useT';

/** Beaver's workshop: a shelf of shapes, pictures made of shapes, solids, tile paths and small figure puzzles. */
const INK = '#3d2b1f';
const HOT = '#c9472b';
const LIT = '#ffd257';
const LETTERS = 'ABCDEFGHIJKL';
const itemName = (i: GalleryItem): Msg | null => (i.object ? msg(`object.${i.object}`) : i.solid ? msg(`solid.${i.solid}`) : i.tile ? msg(`shape.${i.tile.shape}`) : i.line ? msg(`lineName.${i.line}`) : null);
const flip = (list: number[], i: number) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i]);

/** Shapes on a shelf, each with its letter. The second hint makes some of the wrong ones pale. */
export function GalleryScene({ q, response, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'gallery') return null;
  const { items, clues, rule, fade = [], show } = q.scene;
  const solved = reveal >= SOLUTION;
  const pick = q.answer.kind === 'choice' && !!q.answer.byScene;
  const right = q.answer.kind === 'choice' ? q.answer.value : '';
  const picked = solved ? right : response?.kind === 'choice' ? response.value : null;
  const letters = pick || show === 'order';
  const size = items.length === 1 ? 170 : 84;
  const rank = (id: string) => (q.answer.kind === 'order' ? q.answer.value.indexOf(id) + 1 : 0);
  return (
    <div className={`scene gallery ${bw ? 'bw' : ''} ${items.length === 1 ? 'single' : ''}`} data-testid="gallery">
      {clues && <ul className="clue-cards">{clues.map((c, i) => <li key={c.k} className={!solved && reveal >= 1 && i === (reveal >= 2 ? 1 : 0) ? 'here' : ''}>{t(c)}</li>)}</ul>}
      {rule && <p className="box-sign">{t(rule)}</p>}
      <ul className={`shape-shelf ${rule ? 'box' : ''} n${items.length}`}>
        {items.map((it, i) => {
          const name = itemName(it);
          const off = solved ? pick && it.id !== right : reveal >= 2 && fade.includes(it.id);
          const face = (
            <>
              <ItemSvg item={it} size={size} bw={bw} />
              {letters && <b>{LETTERS[i]}</b>}
              {solved && name && show !== 'order' && items.length > 1 && <small>{t(name)}</small>}
              {solved && show === 'order' && <small>{rank(it.id)}</small>}
            </>
          );
          return (
            <li key={it.id} className={`${picked === it.id ? 'on' : ''} ${off ? 'gone' : ''}`}>
              {pick
                ? <button type="button" onClick={() => setResponse({ kind: 'choice', value: it.id })} disabled={!interactive} aria-pressed={picked === it.id} aria-label={name ? `${LETTERS[i]}: ${t(name)}` : LETTERS[i]} data-pitch={i} data-testid={`pick-${it.id}`}>{face}</button>
                : <div>{face}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** A picture made of two kinds of shape; the second hint pulls the parts away from each other. */
export function PictureScene({ q, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'picture') return null;
  const { picture, tone } = q.scene;
  const kinds = kindsIn(picture);
  const apart = reveal >= 2 ? 0.42 : 0;
  const m = apart ? 24 : 6;
  return (
    <div className={`scene picture ${bw ? 'bw' : ''}`} data-testid="picture">
      <svg viewBox={`${-m} ${-m} ${100 + 2 * m} ${100 + 2 * m}`} role="img" aria-label={t(`picture.${picture}`)}>
        {partsOf(picture).map((p, i) => (
          <PartSvg key={i} part={p} dx={(p.x - 50) * apart} dy={(p.y - 50) * apart} fill={!bw && reveal === 1 && p.shape !== kinds[0] ? '#fff' : toneOf(tone + kinds.indexOf(p.shape) * 2, bw)[1]} />
        ))}
      </svg>
      {reveal >= SOLUTION && (
        <ul className="shape-key">{kinds.map((k, i) => <li key={k}><TileSvg tile={{ shape: k, tone: tone + i * 2 }} size={40} bw={bw} /><span>{t(`shape.${k}`)}</span></li>)}</ul>
      )}
    </div>
  );
}

/** One solid: corners and edges can be touched to keep count; the flat faces open out. */
export function SolidScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'solid') return null;
  const { solid, dims, ask, tone } = q.scene;
  const solved = reveal >= SOLUTION;
  const box = solid === 'cube' || solid === 'cuboid' ? boxDrawing(dims) : null;
  const touch = ask === 'corners' || ask === 'edges';
  const all = Array.from({ length: ask === 'edges' ? 12 : 8 }, (_, i) => i);
  const marked = solved ? all : reveal >= 2 ? [...new Set([0, 1, 2, 3, ...arr<number>(work.marked)])] : arr<number>(work.marked);
  const mark = (i: number) => interactive && setWork({ ...work, marked: flip(arr<number>(work.marked), i) });
  const net = ask === 'faces' && reveal >= 2;
  const group = (i: number) => (i < 4 ? HOT : i < 8 ? '#2b7f9f' : '#487A3D');
  return (
    <div className={`scene solid ask-${ask} ${bw ? 'bw' : ''}`} data-testid="solid">
      <div className="solid-pair">
        <svg className="solid-big" viewBox="-60 -60 120 120" role="img" aria-label={t(`solid.${solid}`)}>
          <SolidShape solid={solid} dims={dims} shades={toneOf(tone, bw)} hiddenEdges={touch || net ? (reveal >= 1 && touch ? 'hot' : 'soft') : undefined} />
          {box && ask === 'edges' && box.edges.map(([a, b], i) => {
            const [p, r] = [box.corners[a], box.corners[b]];
            return (
              <g key={i}>
                {marked.includes(i) && <line x1={p[0]} y1={p[1]} x2={r[0]} y2={r[1]} stroke={solved ? group(i) : HOT} strokeWidth="5" strokeLinecap="round" />}
                {interactive && <line x1={p[0]} y1={p[1]} x2={r[0]} y2={r[1]} stroke="transparent" strokeWidth="13" style={{ cursor: 'pointer', pointerEvents: 'stroke' }} onClick={() => mark(i)} data-testid={`edge-${i}`} />}
              </g>
            );
          })}
          {box && ask === 'corners' && box.corners.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={marked.includes(i) ? 6.5 : 3} fill={marked.includes(i) ? (solved ? group(i) : HOT) : '#fff'} stroke={INK} strokeWidth="1.8" />
              {solved && <text x={x} y={y + 3.4} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">{i + 1}</text>}
              {interactive && <circle cx={x} cy={y} r="11" fill="rgba(0,0,0,0.001)" style={{ cursor: 'pointer' }} onClick={() => mark(i)} data-testid={`corner-${i}`} />}
            </g>
          ))}
        </svg>
        {net && (FLAT_FACES[solid] > 0
          ? <NetSvg solid={solid} dims={dims} tone={tone} numbers={solved} bw={bw} label={t('a07.netLabel')} />
          : <p className="no-face">{t('a07.noFlat')}</p>)}
      </div>
    </div>
  );
}

/** A row of shapes, or a path of tiles that repeats. A hint puts one repeat on each line. */
export function TilesScene({ q, response, setResponse, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'tiles') return null;
  const { ask, tiles, gaps = [], unit = 0, from, nth = 0, upTo, star } = q.scene;
  const solved = reveal >= SOLUTION;
  const row = ask === 'place' || ask === 'where';
  const pick = q.answer.kind === 'choice' && !!q.answer.byScene;
  const right = q.answer.kind === 'choice' ? q.answer.value : '';
  const chosen = solved ? right : response?.kind === 'choice' ? response.value : null;
  const laid = solved && q.answer.kind === 'order' ? q.answer.value : response?.kind === 'order' ? response.value : [];
  const known = (key: string | null | undefined): Tile | null => (key ? tiles.find((x) => `k-${tileKey(x)}` === key) ?? null : null);
  /** what the child has put (or the solution puts) into an empty place */
  const filled = (i: number): Tile | null => {
    if (ask === 'lay') return known(laid[gaps.indexOf(i)]);
    if (ask === 'gap') return solved ? tiles[i] : known(chosen) ?? optionTile(q.answer, chosen);
    return null;
  };
  const place = (i: number) => (from === 'right' ? tiles.length - i : i + 1);
  const rows = !row && reveal >= 2;
  const ghosts = rows && upTo ? Array.from({ length: upTo - tiles.length }, (_, k) => tiles.length + k) : [];
  const far = (i: number) => ask === 'far' && i + 1 === upTo;
  const body = (i: number, tile: Tile | null, ghost: boolean) => (
    <>
      {tile ? <TileSvg tile={tile} size={44} bw={bw} label={pick && !ghost ? undefined : t(tile.small === undefined ? `shape.${tile.shape}` : msg(tile.small ? 'a07.small' : 'a07.big', { shape: msg(`shape.${tile.shape}`) }))} /> : <span className="tile-gap" aria-label={t('a07.empty')}>?</span>}
      {(ask === 'far' || (ask === 'total' && rows)) && <small>{i + 1}</small>}
      {row && (solved ? place(i) <= nth : reveal >= 2 && place(i) < nth) && <small className="count">{place(i)}</small>}
      {pick && !ghost && <b>{LETTERS[i]}</b>}
    </>
  );
  const cls = (i: number, extra = '') => [
    'tile', extra,
    !row && unit && reveal >= 1 && i % unit === 0 ? 'start' : '',
    gaps.includes(i) || far(i) ? 'ask' : '',
    solved && ask === 'total' && star && tileKey(tileAt(tiles, i + 1)) === tileKey(star) ? 'on' : '',
    solved && row && place(i) === nth ? 'on' : '',
    chosen === `p${i}` ? 'on' : '',
  ].filter(Boolean).join(' ');
  return (
    <div className={`scene tiles ask-${ask} ${bw ? 'bw' : ''}`} data-testid="tiles">
      <ol className={`tile-list ${row ? 'one' : 'path'} ${rows ? 'rows' : ''} ${row && reveal >= 1 ? `from-${from}` : ''}`} style={rows ? { gridTemplateColumns: `repeat(${unit}, auto)` } : undefined}>
        {tiles.map((x, i) => {
          const tile = gaps.includes(i) ? filled(i) : solved && ask === 'break' && right === `p${i}` ? star! : x;
          return (
            <li key={i} className={cls(i)}>
              {pick
                ? <button type="button" onClick={() => setResponse({ kind: 'choice', value: `p${i}` })} disabled={!interactive} aria-pressed={chosen === `p${i}`} aria-label={`${LETTERS[i]}: ${t(`shape.${x.shape}`)}`} data-pitch={i} data-testid={`tile-p${i}`}>{body(i, tile, false)}</button>
                : body(i, tile, false)}
            </li>
          );
        })}
        {ghosts.map((i) => <li key={i} className={cls(i, 'ghost')}>{body(i, solved || (far(i) && chosen) ? (solved ? tileAt(tiles.slice(0, unit), i + 1) : optionTile(q.answer, chosen)) : null, true)}</li>)}
      </ol>
      {!row && !rows && (ask === 'far' || ask === 'total') && <p className="goes-on" aria-hidden>…</p>}
    </div>
  );
}
/** The tile drawn on an answer button (a wrong choice may be a shape that is not in the path). */
function optionTile(a: SkinnedSceneProps['q']['answer'], id: string | null): Tile | null {
  const v = a.kind === 'choice' ? a.options.find((o) => o.id === id)?.visual : undefined;
  return v?.type === 'tile' ? v.tile : null;
}

/** A figure cut into small pieces: touch them to colour them in while counting. */
export function PiecesScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'pieces') return null;
  const { figure, ask, tone } = q.scene;
  const pieces = piecesOf(figure);
  const solved = reveal >= SOLUTION;
  const marked = arr<number>(work.marked);
  const xs = pieces.flatMap((p) => p.points.map((c) => c[0]));
  const ys = pieces.flatMap((p) => p.points.map((c) => c[1]));
  const [x0, y0, w, h] = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
  let n = 0;
  return (
    <div className={`scene pieces ${bw ? 'bw' : ''}`} data-testid="pieces">
      <svg viewBox={`${x0 - 0.06} ${y0 - 0.06} ${w + 0.12} ${h + 0.12}`} style={{ maxWidth: 90 * w, maxHeight: 280 }} role="img" aria-label={t('a07.figureLabel')}>
        {pieces.map((p, i) => {
          const hit = p.kind === ask;
          const lit = reveal >= 2 ? hit : marked.includes(i);
          const [cx, cy] = [0, 1].map((k) => p.points.reduce((s, c) => s + c[k], 0) / p.points.length);
          return (
            <g key={i}>
              <polygon points={p.points.map((c) => c.join(',')).join(' ')} fill={lit ? (bw ? '#ddd' : toneOf(tone)[1]) : '#fff'} stroke={INK} strokeWidth="0.035" strokeLinejoin="round"
                style={interactive ? { cursor: 'pointer' } : undefined} onClick={interactive ? () => setWork({ ...work, marked: flip(marked, i) }) : undefined} data-testid={`piece-${i}`} />
              {solved && hit && <text x={cx} y={cy + 0.08} textAnchor="middle" fontSize="0.24" fontWeight="900" fill={INK} pointerEvents="none">{++n}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** One sign among its look-alikes; every touch puts a ring round a card. */
export function SymbolsScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  if (q.scene.type !== 'symbols') return null;
  const { chars, target } = q.scene;
  const solved = reveal >= SOLUTION;
  const marked = arr<number>(work.marked);
  let n = 0;
  return (
    <div className={`scene symbols ${bw ? 'bw' : ''}`} data-testid="symbols">
      <ol className={`symbol-grid ${reveal >= 1 ? 'lines' : ''}`} lang="en">
        {chars.map((c, i) => {
          const hit = c === target;
          return (
            <li key={i} className={`${(solved ? hit : marked.includes(i)) ? 'on' : ''} ${reveal >= 2 && !hit ? 'gone' : ''}`}>
              <button type="button" onClick={() => setWork({ ...work, marked: flip(marked, i) })} disabled={!interactive} aria-pressed={marked.includes(i)} data-testid={`sign-${i}`}>{c}</button>
              {solved && hit && <small>{++n}</small>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** A capital letter built from straight sticks, with a sample stick that shows what is asked for. */
export function StrokesScene({ q, work, setWork, interactive, reveal, bw }: SkinnedSceneProps) {
  if (q.scene.type !== 'strokes') return null;
  const { letter, ask } = q.scene;
  const solved = reveal >= SOLUTION;
  const marked = arr<number>(work.marked);
  const sample: [Point, Point] = ask === 'lying' ? [[-0.9, 0], [0.9, 0]] : ask === 'standing' ? [[0, -0.9], [0, 0.9]] : [[-0.6, 0.8], [0.6, -0.8]];
  let n = 0;
  return (
    <div className={`scene strokes ${bw ? 'bw' : ''}`} data-testid="strokes">
      <svg viewBox="-0.8 -0.8 5.6 7.6" role="img" aria-label={letter}>
        {LETTER_STROKES[letter].map((s, i) => {
          const [[x1, y1], [x2, y2]] = s;
          const hit = strokeKind(s) === ask;
          const lit = reveal >= 2 ? hit : marked.includes(i);
          return (
            <g key={i}>
              <line {...{ x1, y1, x2, y2 }} stroke={INK} strokeWidth="0.85" strokeLinecap="round" />
              <line {...{ x1, y1, x2, y2 }} stroke={lit ? (bw ? '#999' : HOT) : bw ? '#fff' : '#e9c48f'} strokeWidth="0.6" strokeLinecap="round" />
              {interactive && <line {...{ x1, y1, x2, y2 }} stroke="transparent" strokeWidth="1.3" strokeLinecap="round" style={{ cursor: 'pointer', pointerEvents: 'stroke' }} onClick={() => setWork({ ...work, marked: flip(marked, i) })} data-testid={`stroke-${i}`} />}
              {solved && hit && <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 0.2} textAnchor="middle" fontSize="0.6" fontWeight="900" fill={bw ? '#000' : '#fff'}>{++n}</text>}
            </g>
          );
        })}
      </svg>
      {reveal >= 1 && <svg className="sample" viewBox="-1.3 -1.3 2.6 2.6" aria-hidden><line x1={sample[0][0]} y1={sample[0][1]} x2={sample[1][0]} y2={sample[1][1]} stroke={bw ? '#000' : HOT} strokeWidth="0.32" strokeLinecap="round" /></svg>}
    </div>
  );
}

/** A shape with a letter on every corner. The pair that is chosen is drawn, so a line across the middle is easy to see. */
export function LetteredScene({ q, response, reveal, bw }: SkinnedSceneProps) {
  const t = useT();
  if (q.scene.type !== 'lettered') return null;
  const { shape, names, ask, target } = q.scene;
  const solved = reveal >= SOLUTION;
  const pts = shapePoints(shape, shape === 'rectangle' ? 1.55 : 1, 1);
  const n = pts.length;
  const chosen = (solved && q.answer.kind === 'choice' ? q.answer.value : response?.kind === 'choice' ? response.value ?? '' : '').slice(1);
  const ends = [...chosen].map((c) => names.indexOf(c));
  const side = (i: number, colour: string, key: string) => <line key={key} x1={pts[i % n][0]} y1={pts[i % n][1]} x2={pts[(i + 1) % n][0]} y2={pts[(i + 1) % n][1]} stroke={colour} strokeWidth="6" strokeLinecap="round" />;
  const before = (target + n - 1) % n;
  const lit = ask === 'corner' ? (solved || reveal >= 2 ? [before, target] : reveal === 1 ? [before] : []) : [];
  return (
    <div className={`scene lettered ${bw ? 'bw' : ''}`} data-testid="lettered">
      <svg viewBox="-66 -66 132 132" role="img" aria-label={t(`shape.${shape}`)} lang="en">
        <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={bw ? '#fff' : '#fff0c4'} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        {lit.map((i) => side(i, bw ? '#777' : LIT, `l${i}`))}
        {ends.length === 2 && ends.every((e) => e >= 0) && <line x1={pts[ends[0]][0]} y1={pts[ends[0]][1]} x2={pts[ends[1]][0]} y2={pts[ends[1]][1]} stroke={bw ? '#000' : HOT} strokeWidth="5" strokeLinecap="round" />}
        {pts.map(([x, y], i) => {
          const k = 14 / Math.hypot(x, y);
          const here = (ask === 'corner' && chosen === names[i]) || (ask === 'side' && !solved && reveal >= 2 && i === target);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={here ? 6 : 3.4} fill={here ? HOT : INK} />
              <text x={x + x * k} y={y + y * k + 4.6} textAnchor="middle" fontSize="13.5" fontWeight="900" fill={INK}>{names[i]}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
