import type { ReactNode } from 'react';
import type { FlatKind, GalleryItem, ObjectId, SolidKind, Tile } from '../engine/types';
import type { Part, Point } from '../engine/shapes';
import { shapePoints } from './art';

/** Advance shapes drawn in code: flat tiles, solids with their hidden edges, everyday things, lines and nets. */
const INK = '#3d2b1f';
const HOT = '#c9472b';
/** Each tone in three shades: top, front, side. */
const TONES: [string, string, string][] = [
  ['#ffe69a', '#f7c948', '#d9a520'], ['#c4e8f8', '#86c9ea', '#5aa4c9'], ['#fbc6b4', '#ef9478', '#cf6d50'], ['#cfeabb', '#9bcf86', '#74ab5f'], ['#e2d3f8', '#c0a5ea', '#9a7cc9'],
];
export const toneOf = (n: number, bw?: boolean): [string, string, string] => (bw ? ['#fff', '#fff', '#fff'] : TONES[((n % TONES.length) + TONES.length) % TONES.length]);
const path = (p: Point[]) => p.map((q) => q.map((v) => Math.round(v * 100) / 100).join(',')).join(' ');

/** Corner points of a flat shape inside a box of w × h round the middle (none for round shapes). */
function boxPoints(shape: FlatKind, w: number, h: number): Point[] {
  const raw: Point[] = shape === 'star'
    ? Array.from({ length: 10 }, (_, i) => { const a = ((-90 + 36 * i) * Math.PI) / 180; const r = i % 2 ? 0.45 : 1; return [r * Math.cos(a), r * Math.sin(a)]; })
    : shape === 'oval' ? [] : shapePoints(shape);
  if (!raw.length) return [];
  const [xs, ys] = [raw.map((p) => p[0]), raw.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return raw.map(([x, y]) => [((x - x0) / (x1 - x0) - 0.5) * w, ((y - y0) / (y1 - y0) - 0.5) * h]);
}
/** Natural size of each shape in a 120 × 120 field. */
const SIZE: Record<FlatKind, [number, number]> = { circle: [84, 84], oval: [98, 56], triangle: [84, 74], square: [72, 72], rectangle: [96, 56], pentagon: [86, 82], hexagon: [92, 80], star: [94, 90] };

function Flat({ shape, w, h, fill, dash }: { shape: FlatKind; w: number; h: number; fill: string; dash?: boolean }) {
  const look = { fill, stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeDasharray: dash ? '6 5' : undefined };
  return shape === 'circle' || shape === 'oval' ? <ellipse rx={w / 2} ry={h / 2} {...look} /> : <polygon points={path(boxPoints(shape, w, h))} {...look} />;
}

export function TileSvg({ tile, size = 56, bw, label }: { tile: Tile; size?: number; bw?: boolean; label?: string }) {
  const k = tile.scale ?? (tile.small ? 0.55 : 1);
  const [w, h] = SIZE[tile.shape];
  const s = tile.stretch ?? 1;
  // a stretched shape keeps inside the field: longer one way, thinner the other way
  const [sw, sh] = tile.shape === 'rectangle' && tile.stretch ? [Math.min(100, 62 * Math.max(1, s) * 0.85), Math.min(100, (62 / Math.min(1.9, Math.max(1, s))) * 0.95)] : [w * Math.min(1.15, s), h / Math.max(1, s * 0.8)];
  return (
    <svg className="tile-svg" viewBox="-60 -60 120 120" width={size} height={size} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <g transform={`rotate(${tile.turn ?? 0}) scale(${k})`}><Flat shape={tile.shape} w={tile.stretch ? sw : w} h={tile.stretch ? sh : h} fill={toneOf(tile.tone, bw)[1]} /></g>
    </svg>
  );
}

/** One part of a picture, on a field of 100 × 100. */
export function PartSvg({ part, fill, dx = 0, dy = 0 }: { part: Part; fill: string; dx?: number; dy?: number }) {
  return <g transform={`translate(${part.x + dx} ${part.y + dy}) rotate(${part.turn ?? 0})`}><Flat shape={part.shape} w={part.w} h={part.h} fill={fill} /></g>;
}

// ---------- solids ----------
export interface BoxDrawing { corners: Point[]; edges: [number, number][]; hidden: number[] }
/** Corners 0–3 are the front (from the top left, clockwise), 4–7 the back; edges 0–3 front, 4–7 back, 8–11 between. */
export function boxDrawing([w, h, d]: [number, number, number]): BoxDrawing {
  const [dx, dy] = [d * 0.46, d * 0.36];
  const k = 88 / Math.max(w + dx, h + dy);
  const at = (x: number, y: number): Point => [(x - (w + dx) / 2) * k, (y - (h + dy) / 2) * k];
  const front: Point[] = [at(0, dy), at(w, dy), at(w, dy + h), at(0, dy + h)];
  const back: Point[] = [at(dx, 0), at(w + dx, 0), at(w + dx, h), at(dx, h)];
  return { corners: [...front, ...back], edges: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], hidden: [6, 7, 11] };
}
/** A point on a face: u across, v down (front) or v to the back (top), u to the back (side). */
const on = (a: Point, b: Point, c: Point) => (u: number, v: number): Point => [a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0]), a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1])];

function BoxSvg({ dims, shades, hiddenEdges, children }: { dims: [number, number, number]; shades: [string, string, string]; hiddenEdges?: 'soft' | 'hot'; children?: (f: { front: ReturnType<typeof on>; top: ReturnType<typeof on>; side: ReturnType<typeof on> }) => ReactNode }) {
  const { corners: c, edges, hidden } = boxDrawing(dims);
  const face = (ids: number[], fill: string) => <polygon points={path(ids.map((i) => c[i]))} fill={fill} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />;
  return (
    <>
      {face([4, 5, 1, 0], shades[0])}{face([1, 5, 6, 2], shades[2])}{face([0, 1, 2, 3], shades[1])}
      {children?.({ front: on(c[0], c[1], c[3]), top: on(c[4], c[5], c[0]), side: on(c[1], c[5], c[2]) })}
      {hiddenEdges && hidden.map((i) => <line key={i} x1={c[edges[i][0]][0]} y1={c[edges[i][0]][1]} x2={c[edges[i][1]][0]} y2={c[edges[i][1]][1]} stroke={hiddenEdges === 'hot' ? HOT : INK} strokeWidth={hiddenEdges === 'hot' ? 3.4 : 1.8} strokeDasharray="4 4" />)}
    </>
  );
}
/** Half sizes of a round solid that stands on its flat face. */
function roundSize([w, h]: [number, number, number]) {
  const k = 88 / Math.max(w, h + w * 0.3);
  const rx = (w * k) / 2;
  return { rx, ry: rx * 0.3, half: (h * k) / 2 };
}
const line = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export function SolidShape({ solid, dims, shades, hiddenEdges, children }: { solid: SolidKind; dims?: [number, number, number]; shades: [string, string, string]; hiddenEdges?: 'soft' | 'hot'; children?: ReactNode }) {
  if (solid === 'cube' || solid === 'cuboid') return <BoxSvg dims={dims ?? (solid === 'cube' ? [1, 1, 1] : [1.6, 0.8, 0.8])} shades={shades} hiddenEdges={hiddenEdges} />;
  if (solid === 'sphere') return <><circle r="44" fill={shades[1]} {...line} /><ellipse cx="-15" cy="-19" rx="11" ry="7" fill="#fff" opacity="0.6" transform="rotate(-35 -15 -19)" /><path d="M -44 0 A 44 13 0 0 0 44 0" fill="none" stroke={INK} strokeWidth="1.6" /><path d="M -44 0 A 44 13 0 0 1 44 0" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="4 4" />{children}</>;
  const { rx, ry, half } = roundSize(dims ?? [1, 1.35, 1]);
  const [top, bottom] = [-half, half];
  const base = <path d={`M ${-rx} ${bottom} A ${rx} ${ry} 0 0 1 ${rx} ${bottom}`} fill="none" stroke={INK} strokeWidth="1.6" strokeDasharray="4 4" />;
  if (solid === 'cone') return <><path d={`M 0 ${top - ry} L ${rx} ${bottom} A ${rx} ${ry} 0 0 1 ${-rx} ${bottom} Z`} fill={shades[1]} {...line} />{children}{!children && base}</>;
  return <><path d={`M ${-rx} ${top} L ${-rx} ${bottom} A ${rx} ${ry} 0 0 0 ${rx} ${bottom} L ${rx} ${top}`} fill={shades[1]} {...line} />{children}<ellipse cy={top} rx={rx} ry={ry} fill={shades[0]} {...line} />{!children && base}</>;
}

const dot = (p: Point, r: number, key: number, squash = 1) => <ellipse key={key} cx={p[0]} cy={p[1]} rx={r} ry={r * squash} fill={INK} />;
/** Everyday things: the plain solid with a little paint, so the shape stays easy to see. */
function Thing({ object, bw }: { object: ObjectId; bw?: boolean }) {
  const sh = (a: string, b: string, c: string): [string, string, string] => (bw ? ['#fff', '#fff', '#fff'] : [a, b, c]);
  const paint = (c: string) => (bw ? '#fff' : c);
  switch (object) {
    case 'die': return <BoxSvg dims={[1, 1, 1]} shades={sh('#fff', '#fdf6e6', '#e4dac6')}>{({ front, top, side }) => <>{[[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]].map(([u, v], i) => dot(front(u, v), 5, i))}{dot(top(0.5, 0.5), 5.5, 9, 0.6)}{[[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]].map(([u, v], i) => dot(side(u, v), 3.2, 20 + i, 1.5))}</>}</BoxSvg>;
    case 'block': return <BoxSvg dims={[1, 1, 1]} shades={sh('#ffd9cb', '#ef9478', '#cf6d50')}>{({ front }) => { const m = front(0.5, 0.5); return <><polygon points={path([front(0.12, 0.12), front(0.88, 0.12), front(0.88, 0.88), front(0.12, 0.88)])} fill={paint('#fff6dc')} stroke={INK} strokeWidth="1.8" /><text x={m[0]} y={m[1] + 13} textAnchor="middle" fontSize="38" fontWeight="900" fill={INK}>A</text></>; }}</BoxSvg>;
    case 'brick': return <BoxSvg dims={[1.7, 0.6, 0.9]} shades={sh('#e79a7e', '#c9613f', '#a14526')}>{({ top }) => <>{[0.22, 0.5, 0.78].map((u, i) => { const p = top(u, 0.5); return <ellipse key={i} cx={p[0]} cy={p[1]} rx="6.5" ry="4" fill={bw ? '#fff' : '#7d3318'} stroke={INK} strokeWidth="1.6" />; })}</>}</BoxSvg>;
    case 'book': return <BoxSvg dims={[1.1, 1.5, 0.4]} shades={sh('#fffbee', '#7fb6dd', '#fffbee')}>{({ front, side }) => <><polygon points={path([front(0.18, 0.16), front(0.82, 0.16), front(0.82, 0.4), front(0.18, 0.4)])} fill={paint('#fff6dc')} stroke={INK} strokeWidth="1.6" />{[0.3, 0.6].map((u) => <line key={u} x1={side(u, 0.03)[0]} y1={side(u, 0.03)[1]} x2={side(u, 0.97)[0]} y2={side(u, 0.97)[1]} stroke={INK} strokeWidth="1" />)}</>}</BoxSvg>;
    case 'parcel': return <BoxSvg dims={[1.5, 0.95, 0.9]} shades={sh('#e6c79b', '#d2a56b', '#b18246')}>{({ front, top }) => <><polygon points={path([front(0.44, 0), front(0.56, 0), front(0.56, 1), front(0.44, 1)])} fill={paint('#c9472b')} stroke={INK} strokeWidth="1.4" /><polygon points={path([top(0.44, 0), top(0.56, 0), top(0.56, 1), top(0.44, 1)])} fill={paint('#c9472b')} stroke={INK} strokeWidth="1.4" /></>}</BoxSvg>;
    case 'tin': return <SolidShape solid="cylinder" dims={[1, 1.25, 1]} shades={sh('#eef2f4', '#c7d0d6', '#a4afb6')}><path d="M -28.4 -18 A 28.4 8.5 0 0 0 28.4 -18 L 28.4 22 A 28.4 8.5 0 0 1 -28.4 22 Z" fill={paint('#ef9478')} stroke={INK} strokeWidth="1.8" /><circle cy="11" r="10" fill={paint('#d5402a')} stroke={INK} strokeWidth="1.8" /></SolidShape>;
    case 'drum': return <SolidShape solid="cylinder" dims={[1.5, 0.95, 1]} shades={sh('#fff6dc', '#d5503a', '#a93722')}><path d="M -40 -16 L -27 26 L -13 -7 L 0 31 L 13 -7 L 27 26 L 40 -16" fill="none" stroke={paint('#ffe69a')} strokeWidth="3.4" /><path d="M -40 -16 L -27 26 L -13 -7 L 0 31 L 13 -7 L 27 26 L 40 -16" fill="none" stroke={INK} strokeWidth="1" /></SolidShape>;
    case 'candle': return <g transform="translate(0 10) scale(0.86)"><SolidShape solid="cylinder" dims={[0.55, 1.4, 1]} shades={sh('#fff', '#f8efff', '#d9c8f0')}><path d="M -15.5 -8 l 31 -7 m -31 27 l 31 -7 m -31 27 l 31 -7" stroke={paint('#c0a5ea')} strokeWidth="5" fill="none" /></SolidShape><path d="M 0 -41 L 0 -48" {...line} /><path d="M 0 -68 C 8 -58 8 -50 0 -47 C -8 -50 -8 -58 0 -68 Z" fill={paint('#f7a928')} stroke={INK} strokeWidth="2" /></g>;
    case 'hat': return <g transform="translate(0 5) scale(0.92)"><SolidShape solid="cone" dims={[1, 1.3, 1]} shades={sh('#e2d3f8', '#c0a5ea', '#9a7cc9')}>{[[-4, -18], [8, 2], [-13, 8], [2, 24], [-18, 31], [19, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.4" fill={paint('#f7c948')} stroke={INK} strokeWidth="1.4" />)}</SolidShape><circle cy="-54" r="8" fill={paint('#ef9478')} stroke={INK} strokeWidth="2.2" /></g>;
    case 'roadcone': return <SolidShape solid="cone" dims={[1, 1.35, 1]} shades={sh('#ffb27a', '#f07a2c', '#c95d17')}><path d="M -7.7 -21 A 7.7 2.3 0 0 0 7.7 -21 L 13 -5 A 13 3.9 0 0 1 -13 -5 Z M -18.7 12 A 18.7 5.6 0 0 0 18.7 12 L 24 28 A 24 7.2 0 0 1 -24 28 Z" fill="#fff" stroke={INK} strokeWidth="1.6" /></SolidShape>;
    case 'ball': return <><circle r="44" fill={paint('#fff')} {...line} /><path d="M 0 -44 C 26 -30 26 30 0 44 C 60 40 60 -40 0 -44 Z" fill={paint('#ef9478')} stroke={INK} strokeWidth="1.8" /><path d="M 0 -44 C -26 -30 -26 30 0 44 C -60 40 -60 -40 0 -44 Z" fill={paint('#86c9ea')} stroke={INK} strokeWidth="1.8" /><circle cy="-42" r="5" fill={paint('#f7c948')} stroke={INK} strokeWidth="1.6" /><circle r="44" fill="none" {...line} /></>;
    case 'orange': return <><circle r="42" fill={paint('#f59a2d')} {...line} />{[[-18, -6], [-6, 12], [14, 4], [6, -16], [20, 22], [-20, 22], [-2, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill={INK} opacity="0.55" />)}<path d="M 0 -40 C 10 -54 24 -54 30 -46 C 20 -38 8 -38 0 -40 Z" fill={paint('#74ab5f')} stroke={INK} strokeWidth="2" /></>;
    case 'globe': return <><circle r="44" fill={paint('#86c9ea')} {...line} /><path d="M -30 -28 C -12 -38 -4 -24 -12 -14 C -20 -8 -14 2 -22 8 C -34 6 -40 -12 -30 -28 Z M 6 -30 C 22 -36 36 -18 34 -8 C 24 -2 20 -14 10 -12 C 2 -16 0 -26 6 -30 Z M 2 6 C 16 2 28 12 20 24 C 14 36 2 34 0 22 C -4 16 -4 10 2 6 Z" fill={paint('#9bcf86')} stroke={INK} strokeWidth="1.8" /></>;
  }
}

export function SolidSvg({ solid, object, dims, tone = 0, size = 72, bw, hiddenEdges }: { solid: SolidKind; object?: ObjectId; dims?: [number, number, number]; tone?: number; size?: number; bw?: boolean; hiddenEdges?: 'soft' | 'hot' }) {
  return (
    <svg className="solid-svg" viewBox="-56 -56 112 112" width={size} height={size} aria-hidden>
      {object ? <Thing object={object} bw={bw} /> : <SolidShape solid={solid} dims={dims} shades={toneOf(tone, bw)} hiddenEdges={hiddenEdges} />}
    </svg>
  );
}

/** A dot stops the line; an arrow says it goes on and on. */
export function LineSvg({ kind, turn = 0, size = 88 }: { kind: 'line' | 'ray' | 'segment'; turn?: number; size?: number }) {
  const arrow = (dir: 1 | -1) => <path d={`M ${dir * 38} -8 L ${dir * 50} 0 L ${dir * 38} 8`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />;
  const end = (x: number) => <circle cx={x} r="6.5" fill={HOT} stroke={INK} strokeWidth="2" />;
  return (
    <svg viewBox="-58 -58 116 116" width={size} height={size} aria-hidden>
      <g transform={`rotate(${turn})`}>
        <line x1={kind === 'line' ? -48 : -42} x2={kind === 'segment' ? 42 : 48} y1="0" y2="0" stroke={INK} strokeWidth="4" />
        {kind === 'line' ? arrow(-1) : end(-42)}{kind === 'segment' ? end(42) : arrow(1)}
      </g>
    </svg>
  );
}

export function ItemSvg({ item, size, bw }: { item: GalleryItem; size: number; bw?: boolean }) {
  if (item.tile) return <TileSvg tile={item.tile} size={size} bw={bw} />;
  if (item.solid) return <SolidSvg solid={item.solid} object={item.object} tone={['cube', 'cuboid', 'cylinder', 'cone', 'sphere'].indexOf(item.solid)} size={size} bw={bw} />;
  return item.line ? <LineSvg kind={item.line} turn={item.turn} size={size} /> : null;
}

/** The solid opened out: flat faces in colour, the curved part (if any) with a broken edge. */
export function NetSvg({ solid, dims, tone, numbers, bw, label }: { solid: SolidKind; dims: [number, number, number]; tone: number; numbers: boolean; bw?: boolean; label: string }) {
  const fill = toneOf(tone, bw)[0];
  const boxes: { x: number; y: number; w: number; h: number }[] = [];
  const rounds: { x: number; y: number; r: number }[] = [];
  let curved: string | null = null;
  let view = [0, 0, 10, 10];
  if (solid === 'cube' || solid === 'cuboid') {
    const [w, h, d] = dims.map((v) => v * 40);
    boxes.push({ x: 0, y: d, w: d, h }, { x: d, y: d, w, h }, { x: d + w, y: d, w: d, h }, { x: 2 * d + w, y: d, w, h }, { x: d, y: 0, w, h: d }, { x: d, y: d + h, w, h: d });
    view = [-4, -4, 2 * d + 2 * w + 8, 2 * d + h + 8];
  } else if (solid === 'sphere') {
    return null;
  } else {
    const r = dims[0] * 22;
    const h = dims[1] * 44;
    if (solid === 'cylinder') {
      rounds.push({ x: r * 2.6, y: r, r }, { x: r * 2.6, y: r * 3 + h, r });
      curved = `M 0 ${r * 2} H ${r * 5.2} V ${r * 2 + h} H 0 Z`;
      view = [-4, -4, r * 5.2 + 8, r * 4 + h + 8];
    } else {
      rounds.push({ x: h * 0.9, y: h + r, r });
      curved = `M ${h * 0.9} 0 L ${h * 0.14} ${h * 0.72} A ${h} ${h} 0 0 0 ${h * 1.66} ${h * 0.72} Z`;
      view = [-4, -4, h * 1.8 + 8, h + r * 2 + 8];
    }
  }
  const text = (x: number, y: number, n: number) => numbers && <text key={`t${n}`} x={x} y={y + 7} textAnchor="middle" fontSize="20" fontWeight="900" fill={INK}>{n}</text>;
  return (
    <svg className="net-svg" viewBox={view.join(' ')} role="img" aria-label={label}>
      {curved && <path d={curved} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 5" />}
      {boxes.map((b, i) => <g key={i}><rect x={b.x} y={b.y} width={b.w} height={b.h} fill={fill} stroke={INK} strokeWidth="2.6" />{text(b.x + b.w / 2, b.y + b.h / 2, i + 1)}</g>)}
      {rounds.map((c, i) => <g key={i}><circle cx={c.x} cy={c.y} r={c.r} fill={fill} stroke={INK} strokeWidth="2.6" />{text(c.x, c.y, i + 1)}</g>)}
    </svg>
  );
}
