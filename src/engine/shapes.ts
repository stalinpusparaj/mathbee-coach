import type { FlatKind, GalleryItem, SolidKind, StrokeLetter, Tile } from './types';

/**
 * Plain facts about shapes, figures and repeating patterns (Advance chapter A07). Questions, pictures,
 * checks and tests all read them from here, so a picture can never disagree with its answer.
 */

// ---------- flat shapes and solids ----------
export const SIDES: Record<FlatKind, number> = { circle: 0, oval: 0, triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6, star: 10 };
/** Flat faces only: the curved part of a cylinder or a cone is not one. Edges and corners are asked for boxes only. */
export const FLAT_FACES: Record<SolidKind, number> = { cube: 6, cuboid: 6, cylinder: 2, cone: 1, sphere: 0 };
export const BOX = { corners: 8, edges: 12 } as const;

/** The two-line facts a riddle or a sorting rule may use. `null` = a point grown-ups argue about: never used. */
export type ShapeFact = 'flat' | 'solid' | 'sides3' | 'sides4' | 'sides5' | 'sides6' | 'equal' | 'longShort' | 'round' | 'sameWidth' | 'stretched' | 'faces6' | 'faces2' | 'faces1' | 'faces0' | 'squares' | 'notSquares' | 'roundFaces';
export function hasFact(kind: FlatKind | SolidKind, f: ShapeFact): boolean | null {
  const solid = kind in FLAT_FACES;
  if (f === 'flat') return !solid;
  if (f === 'solid') return solid;
  if (solid) {
    const k = kind as SolidKind;
    switch (f) {
      case 'faces6': case 'faces2': case 'faces1': case 'faces0': return FLAT_FACES[k] === Number(f.slice(5));
      case 'squares': return k === 'cube';
      case 'notSquares': return k === 'cuboid';
      case 'roundFaces': return k === 'cylinder' || k === 'cone';
      case 'round': case 'sameWidth': case 'stretched': case 'equal': case 'longShort': return null;
      default: return false;
    }
  }
  const k = kind as FlatKind;
  switch (f) {
    case 'sides3': case 'sides4': case 'sides5': case 'sides6': return SIDES[k] === Number(f.slice(5));
    case 'equal': return k === 'star' ? null : k !== 'rectangle' && SIDES[k] > 0;
    case 'longShort': return k === 'rectangle';
    case 'round': return SIDES[k] === 0;
    case 'sameWidth': return SIDES[k] === 0 ? k === 'circle' : null;
    case 'stretched': return SIDES[k] === 0 ? k === 'oval' : null;
    default: return false;
  }
}
export const kindOf = (i: GalleryItem): FlatKind | SolidKind | null => i.tile?.shape ?? i.solid ?? null;

// ---------- repeating patterns ----------
export const tileKey = (t: Tile) => `${t.shape}${t.small ? '-small' : ''}`;
/** Tile number `n` (from 1) of a pattern that repeats `unit`. */
export const tileAt = (unit: Tile[], n: number): Tile => unit[(n - 1) % unit.length];
export const repeatOf = (unit: Tile[], length: number): Tile[] => Array.from({ length }, (_, i) => tileAt(unit, i + 1));

/** Every tile that some short repeating rule would put into the gap. One entry = the question is fair. */
export function fillsFor(keys: string[], gap: number): string[] {
  const out = new Set<string>();
  for (let p = 1; p <= Math.floor((keys.length - 1) / 2); p++) {
    const seen = new Map<number, string>();
    const fits = keys.every((k, i) => {
      if (i === gap) return true;
      const was = seen.get(i % p);
      seen.set(i % p, k);
      return was === undefined || was === k;
    });
    if (fits && seen.has(gap % p)) out.add(seen.get(gap % p)!);
  }
  return [...out];
}
/** Places (from 0) where changing this one tile would leave a clean repeating pattern. */
export function breaksIn(keys: string[]): number[] {
  return keys.flatMap((k, i) => (fillsFor(keys, i).some((x) => x !== k) ? [i] : []));
}

// ---------- a figure cut into small pieces ----------
export type Point = [number, number];
export interface Piece { kind: 'triangle' | 'square'; points: Point[] }
/** `cuts[cell]`: 0 whole, 1 cut like /, 2 cut like \, 3 cut both ways. */
export function gridPieces(cols: number, cuts: number[]): Piece[] {
  return cuts.flatMap((c, i): Piece[] => {
    const x = i % cols;
    const y = Math.floor(i / cols);
    const [a, b, d, e]: Point[] = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
    const m: Point = [x + 0.5, y + 0.5];
    const tri = (...points: Point[]): Piece => ({ kind: 'triangle', points });
    if (c === 1) return [tri(a, b, e), tri(b, d, e)];
    if (c === 2) return [tri(a, b, d), tri(a, d, e)];
    if (c === 3) return [tri(a, b, m), tri(b, d, m), tri(d, e, m), tri(e, a, m)];
    return [{ kind: 'square', points: [a, b, d, e] }];
  });
}
/** A big triangle in `rows` rows of small ones, or a many-sided figure cut from its middle. */
export function trianglePieces(rows: number): Piece[] {
  const h = Math.sqrt(3) / 2;
  const at = (r: number, k: number): Point => [rows / 2 - r / 2 + k, r * h];
  return Array.from({ length: rows }, (_, r) => r).flatMap((r) => [
    ...Array.from({ length: r + 1 }, (_, k): Piece => ({ kind: 'triangle', points: [at(r, k), at(r + 1, k), at(r + 1, k + 1)] })),
    ...Array.from({ length: r }, (_, k): Piece => ({ kind: 'triangle', points: [at(r, k), at(r, k + 1), at(r + 1, k + 1)] })),
  ]);
}
export function wheelPieces(n: number): Piece[] {
  const at = (i: number): Point => { const a = ((-90 + (360 / n) * i) * Math.PI) / 180; return [1.5 + 1.5 * Math.cos(a), 1.5 + 1.5 * Math.sin(a)]; };
  return Array.from({ length: n }, (_, i): Piece => ({ kind: 'triangle', points: [[1.5, 1.5], at(i), at(i + 1)] }));
}
export type Figure = { cut: 'grid'; cols: number; cuts: number[] } | { cut: 'rows' | 'wheel'; n: number };
export const piecesOf = (f: Figure): Piece[] => (f.cut === 'grid' ? gridPieces(f.cols, f.cuts) : f.cut === 'rows' ? trianglePieces(f.n) : wheelPieces(f.n));

// ---------- the strokes of a capital letter (4 wide, 6 high) ----------
export type StrokeKind = 'lying' | 'standing' | 'slanting';
export const LETTER_STROKES: Record<StrokeLetter, [Point, Point][]> = {
  A: [[[0, 6], [2, 0]], [[2, 0], [4, 6]], [[0.8, 3.6], [3.2, 3.6]]],
  E: [[[0, 0], [0, 6]], [[0, 0], [4, 0]], [[0, 3], [3.4, 3]], [[0, 6], [4, 6]]],
  F: [[[0, 0], [0, 6]], [[0, 0], [4, 0]], [[0, 3], [3.4, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  K: [[[0, 0], [0, 6]], [[0, 3.2], [3.8, 0]], [[0, 3.2], [4, 6]]],
  L: [[[0, 0], [0, 6]], [[0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0]], [[0, 0], [2, 4]], [[2, 4], [4, 0]], [[4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0]], [[0, 0], [4, 6]], [[4, 6], [4, 0]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  Z: [[[0, 0], [4, 0]], [[4, 0], [0, 6]], [[0, 6], [4, 6]]],
};
export const strokeKind = ([[x1, y1], [x2, y2]]: [Point, Point]): StrokeKind => (y1 === y2 ? 'lying' : x1 === x2 ? 'standing' : 'slanting');
export const strokesIn = (l: StrokeLetter, kind: StrokeKind) => LETTER_STROKES[l].filter((s) => strokeKind(s) === kind).length;

// ---------- pictures built from two kinds of shape ----------
export interface Part { shape: FlatKind; x: number; y: number; w: number; h: number; turn?: number }
export type PictureId = 'house' | 'tree' | 'lolly' | 'fish' | 'rocket' | 'cart' | 'flower' | 'robot' | 'wand' | 'sun' | 'shield' | 'birdhouse';
/** The same shape `n` times round the middle. */
const ring = (shape: FlatKind, n: number, r: number, w: number, h: number): Part[] => Array.from({ length: n }, (_, i) => {
  const a = (360 / n) * i;
  return { shape, x: 50 + r * Math.sin((a * Math.PI) / 180), y: 50 - r * Math.cos((a * Math.PI) / 180), w, h, turn: a };
});
/** x, y = middle; w, h = size, on a field of 100 × 100. Drawn back to front. */
const PICTURES: Record<PictureId, Part[]> = {
  house: [{ shape: 'square', x: 50, y: 66, w: 48, h: 48 }, { shape: 'triangle', x: 50, y: 24, w: 64, h: 34 }],
  tree: [{ shape: 'rectangle', x: 50, y: 80, w: 14, h: 32 }, { shape: 'triangle', x: 50, y: 38, w: 60, h: 56 }],
  lolly: [{ shape: 'rectangle', x: 50, y: 74, w: 9, h: 44 }, { shape: 'circle', x: 50, y: 34, w: 50, h: 50 }],
  fish: [{ shape: 'triangle', x: 82, y: 50, w: 34, h: 26, turn: -90 }, { shape: 'oval', x: 42, y: 50, w: 66, h: 38 }],
  rocket: [{ shape: 'triangle', x: 30, y: 78, w: 20, h: 24 }, { shape: 'triangle', x: 70, y: 78, w: 20, h: 24 }, { shape: 'rectangle', x: 50, y: 58, w: 28, h: 58 }, { shape: 'triangle', x: 50, y: 17, w: 28, h: 24 }],
  cart: [{ shape: 'rectangle', x: 50, y: 45, w: 78, h: 34 }, { shape: 'circle', x: 28, y: 72, w: 24, h: 24 }, { shape: 'circle', x: 72, y: 72, w: 24, h: 24 }],
  flower: [...ring('oval', 5, 27, 22, 36), { shape: 'circle', x: 50, y: 50, w: 26, h: 26 }],
  robot: [{ shape: 'square', x: 50, y: 50, w: 68, h: 68 }, { shape: 'circle', x: 36, y: 42, w: 16, h: 16 }, { shape: 'circle', x: 64, y: 42, w: 16, h: 16 }],
  wand: [{ shape: 'rectangle', x: 50, y: 74, w: 8, h: 44 }, { shape: 'star', x: 50, y: 32, w: 54, h: 54 }],
  sun: [...ring('triangle', 8, 36, 16, 18), { shape: 'circle', x: 50, y: 50, w: 50, h: 50 }],
  shield: [{ shape: 'hexagon', x: 50, y: 50, w: 84, h: 74 }, { shape: 'star', x: 50, y: 50, w: 44, h: 44 }],
  birdhouse: [{ shape: 'pentagon', x: 50, y: 50, w: 80, h: 80 }, { shape: 'circle', x: 50, y: 52, w: 26, h: 26 }],
};
export const PICTURE_IDS = Object.keys(PICTURES) as PictureId[];
export const partsOf = (p: PictureId): Part[] => PICTURES[p];
export const kindsIn = (p: PictureId): FlatKind[] => [...new Set(partsOf(p).map((x) => x.shape))];
