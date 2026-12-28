import type { Generated, TemplateDef } from '../template';
import { choice, diagnoseNumber, numberChoice, opt, responseNumber } from '../template';
import { BOX, breaksIn, fillsFor, FLAT_FACES, hasFact, kindOf, kindsIn, LETTER_STROKES, PICTURE_IDS, piecesOf, repeatOf, SIDES, strokesIn, tileAt, tileKey, type Figure, type ShapeFact, type StrokeKind } from '../shapes';
import { joinMsgs, msg, type AnswerSpec, type ErrorTag, type FlatKind, type GalleryItem, type Msg, type ObjectId, type QuestionInstance, type Response, type Scene, type ShapeKind, type SolidKind, type StrokeLetter, type Tile } from '../types';
import type { Rng } from '../rng';

/**
 * A07 Shapes and patterns (Advance): Beaver's workshop. Flat shapes and solids, places in a row, tile paths
 * that repeat, and small figure puzzles. Points on which textbooks differ (the edges of a cylinder, the tip of
 * a cone, whether a square is a rectangle) are never asked, and tiles never differ by colour alone.
 */
const FLATS: FlatKind[] = ['circle', 'oval', 'triangle', 'square', 'rectangle', 'pentagon', 'hexagon', 'star'];
const SOLIDS: SolidKind[] = ['cube', 'cuboid', 'cylinder', 'cone', 'sphere'];
const TWIN: Record<FlatKind, FlatKind> = { circle: 'oval', oval: 'circle', triangle: 'square', square: 'rectangle', rectangle: 'square', pentagon: 'hexagon', hexagon: 'pentagon', star: 'pentagon' };
const FLAT_TWIN: Record<SolidKind, FlatKind> = { cube: 'square', cuboid: 'rectangle', cylinder: 'circle', cone: 'triangle', sphere: 'circle' };
const OBJECTS: Record<SolidKind, ObjectId[]> = { cube: ['die', 'block'], cuboid: ['brick', 'book', 'parcel'], cylinder: ['tin', 'drum', 'candle'], cone: ['hat', 'roadcone'], sphere: ['ball', 'orange', 'globe'] };
const TONES = 5;
const letter = (i: number): Msg => msg('label.letter', { l: 'ABCDEFGHIJKL'[i] });
const nameOf = (k: FlatKind | SolidKind): Msg => msg(k in FLAT_FACES ? `solid.${k}` : `shape.${k}`);
const about = (k: FlatKind | SolidKind): Msg => msg(`a07.about.${k}`);
/** A square may stand on its corner: it is still a square. */
const turnFor = (rng: Rng, k: FlatKind) => (k === 'circle' ? 0 : k === 'square' ? rng.pick([0, 0, 15, 45]) : rng.pick([-20, 0, 0, 15, 30]));
const tile = (rng: Rng, shape: FlatKind): Tile => ({ shape, tone: rng.int(0, TONES - 1), turn: turnFor(rng, shape) });

/** Things on a shelf, mixed; the first one given is the answer. */
function shelf(rng: Rng, items: Omit<GalleryItem, 'id'>[], extra: Partial<Extract<Scene, { type: 'gallery' }>> = {}, fadeWhich?: (i: GalleryItem) => boolean): { scene: Extract<Scene, { type: 'gallery' }>; answer: AnswerSpec; at: number } {
  const order = rng.shuffle(items.map((_, i) => i));
  const list = order.map((k, i): GalleryItem => ({ id: `g${i}`, ...items[k] }));
  const at = order.indexOf(0);
  const wrong = list.filter((_, i) => i !== at);
  const fade = (fadeWhich ? wrong.filter(fadeWhich) : wrong.slice(0, 2)).map((i) => i.id);
  return { scene: { type: 'gallery', items: list, fade, ...extra }, answer: { kind: 'choice', byScene: true, options: list.map((g, i) => opt(g.id, letter(i))), value: `g${at}` }, at };
}
const chosen = (q: QuestionInstance, r: Response): GalleryItem | undefined => (q.scene.type === 'gallery' && r.kind === 'choice' ? q.scene.items.find((i) => i.id === r.value) : undefined);

// ---------- tiles ----------
const tileName = (t: Tile): Msg => (t.small === undefined ? nameOf(t.shape) : msg(t.small ? 'a07.small' : 'a07.big', { shape: nameOf(t.shape) }));
const tileOpt = (t: Tile) => opt(`k-${tileKey(t)}`, tileName(t), { type: 'tile', tile: t });
/** Different tiles for a pattern; now and then two of them are one shape in two sizes. */
function kinds(rng: Rng, n: number, sizes = true): Tile[] {
  const shapes = rng.shuffle(FLATS.filter((f) => f !== 'oval' && f !== 'pentagon'));
  const first = rng.int(0, TONES - 1);
  const list = shapes.slice(0, n).map((shape, i): Tile => ({ shape, tone: (first + i) % TONES }));
  if (sizes && rng.bool(0.3)) { list[0] = { ...list[0], small: false }; list[1] = { ...list[0], small: true }; }
  return list;
}
const UNITS: Record<3 | 4, string[]> = { 3: ['AAB', 'ABB', 'ABC', 'ABC'], 4: ['AABB', 'ABAC', 'AABC', 'ABBC', 'ABCB', 'ABCD'] };
const unitFrom = (code: string, k: Tile[]) => [...code].map((c) => k['ABCD'.indexOf(c)]);
const listOf = (unit: Tile[]) => joinMsgs(unit.map(tileName));
const repeatHints = (second = 'hint.a07.rows') => [msg('hint.a07.startAgain'), msg(second)];
/** The tiles to choose from: every kind in the pattern, and at least three. */
function tileChoice(rng: Rng, unit: Tile[], right: Tile): AnswerSpec {
  const seen = [...new Map(unit.map((t) => [tileKey(t), t])).values()];
  const more = FLATS.filter((f) => f !== 'oval' && f !== 'pentagon' && !unit.some((t) => t.shape === f)).map((shape): Tile => ({ shape, tone: 0 }));
  const free = [0, 1, 2, 3, 4].filter((x) => !unit.some((t) => t.tone === x));
  const extra = rng.shuffle(more).slice(0, Math.max(1, 3 - seen.length)).map((t, i) => ({ ...t, tone: free[i % free.length] }));
  return choice([...seen, ...extra].map(tileOpt), `k-${tileKey(right)}`, rng);
}
/** One empty place in a path that repeats; re-rolled until only one tile can go there. */
function gapIn(rng: Rng, size: 3 | 4, length: number, gap: number): Generated {
  for (;;) {
    const unit = unitFrom(rng.pick(UNITS[size]), kinds(rng, 4));
    const tiles = repeatOf(unit, length);
    const keys = tiles.map(tileKey);
    if (fillsFor(keys, gap).join() !== keys[gap]) continue;
    return {
      prompt: msg(gap === length - 1 ? 'a07.next' : 'a07.gap'),
      scene: { type: 'tiles', ask: 'gap', tiles, gaps: [gap], unit: size },
      answer: tileChoice(rng, unit, tiles[gap]),
      hints: repeatHints(), explain: msg('a07.explainGap', { list: listOf(unit), tile: tileName(tiles[gap]) }), plainPicture: true,
    };
  }
}
const repeatDiag: TemplateDef['diagnose'] = (q, r) => (r.kind === 'choice' && r.value ? (q.answer.kind === 'choice' && q.answer.value === r.value ? null : 'lost-the-repeat') : 'no-answer');

// ---------- riddles and sorting ----------
const RIDDLES: [FlatKind | SolidKind, ShapeFact, ShapeFact][] = [
  ['triangle', 'equal', 'sides3'], ['square', 'sides4', 'equal'], ['rectangle', 'sides4', 'longShort'], ['pentagon', 'equal', 'sides5'], ['hexagon', 'equal', 'sides6'],
  ['circle', 'round', 'sameWidth'], ['oval', 'round', 'stretched'], ['cube', 'faces6', 'squares'], ['cuboid', 'faces6', 'notSquares'],
  ['cylinder', 'roundFaces', 'faces2'], ['cone', 'roundFaces', 'faces1'], ['sphere', 'solid', 'faces0'],
];
const fact = (f: ShapeFact) => msg(`a07.fact.${f}`);
/** The box signs: what fits, and look-alikes that do not. */
const RULES: { rule: ShapeFact; fit: FlatKind[] | SolidKind[]; out: (FlatKind | SolidKind)[]; objects?: boolean }[] = [
  { rule: 'sides3', fit: ['triangle'], out: ['square', 'pentagon'] },
  { rule: 'sides4', fit: ['square', 'rectangle'], out: ['pentagon', 'triangle', 'oval'] },
  { rule: 'sides6', fit: ['hexagon'], out: ['pentagon', 'circle'] },
  { rule: 'round', fit: ['circle', 'oval'], out: ['hexagon', 'pentagon'] },
  { rule: 'flat', fit: ['circle', 'square', 'triangle', 'rectangle'], out: ['cube', 'cuboid', 'cone', 'sphere'] },
  { rule: 'solid', fit: ['cube', 'cuboid', 'cylinder', 'cone', 'sphere'], out: ['circle', 'square', 'triangle', 'rectangle'] },
  { rule: 'faces6', fit: ['cube', 'cuboid'], out: ['cylinder', 'cone'], objects: true },
  { rule: 'roundFaces', fit: ['cylinder', 'cone'], out: ['cube', 'cuboid', 'sphere'], objects: true },
];
const SCALES = [1, 0.86, 0.72, 0.93];
/** Four that fit: they differ in size, turn and proportions, so the sign is the only thing they share. */
function fitting(rng: Rng, r: (typeof RULES)[number]): Omit<GalleryItem, 'id'>[] {
  if (r.objects) return rng.shuffle((r.fit as SolidKind[]).flatMap((s) => OBJECTS[s].map((object) => ({ solid: s, object })))).slice(0, 4);
  if (r.rule === 'solid') return rng.shuffle(r.fit as SolidKind[]).slice(0, 4).map((solid) => ({ solid }));
  const turns = rng.shuffle([0, 20, 40, 70]);
  const scales = rng.shuffle(SCALES);
  const start = rng.int(0, TONES - 1);
  return Array.from({ length: 4 }, (_, i) => {
    const shape = (r.fit as FlatKind[])[i % r.fit.length];
    return { tile: { shape, tone: (start + i) % TONES, turn: shape === 'circle' ? 0 : turns[i], scale: scales[i], ...(shape === 'triangle' || shape === 'rectangle' ? { stretch: [1, 1.5, 0.7, 1.9][i] } : {}) } };
  });
}

// ---------- letters and lines ----------
const STROKES = (Object.keys(LETTER_STROKES) as StrokeLetter[]).flatMap((l) => (['lying', 'standing', 'slanting'] as StrokeKind[]).filter((k) => strokesIn(l, k) > 0).map((k) => [l, k] as const));
const CORNER_NAMES: Record<number, string[]> = { 4: ['ABCD', 'PQRS', 'KLMN', 'WXYZ'], 5: ['ABCDE', 'PQRST', 'KLMNO'], 6: ['ABCDEF', 'PQRSTU', 'KLMNOP'] };
const LINES = ['line', 'ray', 'segment'] as const;
const LOOKALIKES: [string, string[]][] = [['6', ['9', '8']], ['9', ['6', '0']], ['2', ['5', '7']], ['5', ['2', '3']], ['3', ['8', '5']], ['8', ['3', '6']], ['7', ['1', '4']], ['M', ['W', 'N']], ['W', ['M', 'V']], ['E', ['F', 'L']], ['O', ['Q', 'C']], ['N', ['M', 'Z']]];

const numberDiag = (special: (q: QuestionInstance, got: number) => ErrorTag | null): TemplateDef['diagnose'] => (q, r) => {
  const got = responseNumber(r);
  const right = q.answer.kind === 'number' ? q.answer.value : q.answer.kind === 'choice' ? Number(q.answer.value.slice(1)) : null;
  if (got === null || right === null) return 'no-answer';
  return got === right ? null : special(q, got) ?? diagnoseNumber(right, r);
};

export const A07: TemplateDef[] = [
  {
    id: 'a07-e-tap', category: 'A07', stage: 'explore', subskill: 'A07.flat', source: 'observed',
    title: 'Find the flat shape by its name (also turned)',
    generate(rng) {
      const k = rng.pick(FLATS);
      const others = [TWIN[k], ...rng.shuffle(FLATS.filter((f) => f !== k && f !== TWIN[k])).slice(0, 4)];
      const { scene, answer, at } = shelf(rng, [k, ...others].map((f) => ({ tile: tile(rng, f) })));
      return { prompt: msg('a07.tap', { shape: nameOf(k) }), plain: msg('a07.tapPlain', { shape: nameOf(k) }), scene, answer, hints: [about(k), msg('hint.a07.twoOut')], explain: msg('a07.explainTap', { l: letter(at), about: about(k) }), plainPicture: true };
    },
    diagnose(q, r) {
      const got = chosen(q, r)?.tile?.shape;
      const right = q.scene.type === 'gallery' && q.answer.kind === 'choice' ? chosen(q, { kind: 'choice', value: q.answer.value })!.tile!.shape : null;
      return !got || !right ? 'no-answer' : got === right ? null : TWIN[right] === got || TWIN[got] === right ? 'look-alike' : 'other';
    },
  },
  {
    id: 'a07-e-name', category: 'A07', stage: 'explore', subskill: 'A07.flat', source: 'observed',
    title: 'Name the flat shape',
    generate(rng) {
      const k = rng.pick(FLATS);
      const others = [TWIN[k], ...rng.shuffle(FLATS.filter((f) => f !== k && f !== TWIN[k])).slice(0, 2)];
      return {
        prompt: msg('a07.name'),
        scene: { type: 'gallery', items: [{ id: 'g0', tile: tile(rng, k) }] },
        answer: choice([k, ...others].map((f) => opt(f, nameOf(f))), k, rng),
        hints: [msg('hint.a07.goRound'), SIDES[k] === 0 ? msg('hint.a07.wideOrLong') : k === 'star' ? msg('hint.a07.points') : msg('hint.a07.sides', { n: SIDES[k] })],
        explain: about(k), plainPicture: true,
      };
    },
    diagnose: (q, r) => (r.kind !== 'choice' || !r.value ? 'no-answer' : q.answer.kind === 'choice' && r.value === q.answer.value ? null : q.answer.kind === 'choice' && TWIN[q.answer.value as FlatKind] === r.value ? 'look-alike' : 'other'),
  },
  {
    id: 'a07-e-build', category: 'A07', stage: 'explore', subskill: 'A07.flat', source: 'observed',
    title: 'Which two shapes make this picture?',
    generate(rng) {
      const picture = rng.pick(PICTURE_IDS);
      const [a, b] = kindsIn(picture);
      const swap = (k: FlatKind) => (TWIN[k] !== a && TWIN[k] !== b ? TWIN[k] : rng.pick(FLATS.filter((f) => f !== a && f !== b)));
      const [x, y] = [swap(a), swap(b)];
      const pair = (p: FlatKind, q: FlatKind) => { const [m, n] = [p, q].sort((i, j) => FLATS.indexOf(i) - FLATS.indexOf(j)); return opt(`${m}-${n}`, joinMsgs([nameOf(m), nameOf(n)])); };
      const right = pair(a, b);
      const more = x === y ? pair(x, FLATS.find((f) => f !== x && f !== a && f !== b)!) : pair(x, y);
      return {
        prompt: msg('a07.build'), scene: { type: 'picture', picture, tone: rng.int(0, TONES - 1) },
        answer: choice([right, pair(x, b), pair(a, y), more], right.id, rng),
        hints: [msg('hint.a07.onePart'), msg('hint.a07.apart')],
        explain: msg('a07.explainBuild', { list: right.label }), plainPicture: true,
      };
    },
    diagnose: (q, r) => (r.kind !== 'choice' || !r.value ? 'no-answer' : q.answer.kind === 'choice' && r.value === q.answer.value ? null : 'look-alike'),
  },
  {
    id: 'a07-e-size', category: 'A07', stage: 'explore', subskill: 'A07.flat', source: 'observed',
    title: 'Put shapes in order of size',
    generate(rng) {
      const shape = rng.pick(FLATS);
      const tone = rng.int(0, TONES - 1);
      // never already in order, from either end
      const sizes = rng.pick([[0.58, 1, 0.4, 0.78], [0.78, 0.4, 1, 0.58], [1, 0.58, 0.78, 0.4], [0.4, 0.78, 0.58, 1], [0.58, 0.4, 1, 0.78], [0.78, 1, 0.4, 0.58], [1, 0.4, 0.78, 0.58], [0.4, 1, 0.58, 0.78]]);
      const up = rng.bool();
      const order = sizes.map((s, i) => [s, i] as const).sort((p, q) => (up ? p[0] - q[0] : q[0] - p[0])).map(([, i]) => i);
      return {
        prompt: msg(up ? 'a07.sizeUp' : 'a07.sizeDown'),
        scene: { type: 'gallery', show: 'order', items: sizes.map((scale, i) => ({ id: `g${i}`, tile: { shape, tone, scale } })) },
        answer: { kind: 'order', items: sizes.map((_, i) => opt(`g${i}`, letter(i))), value: order.map((i) => `g${i}`) },
        hints: [msg(up ? 'hint.a07.smallest' : 'hint.a07.biggest'), msg('hint.a07.startWith', { l: letter(order[0]) })],
        explain: msg('a07.explainOrder', { list: joinMsgs(order.map(letter)) }), plainPicture: true,
      };
    },
    diagnose: (q, r) => (r.kind !== 'order' || !r.value.length ? 'no-answer' : q.answer.kind === 'order' && r.value.join() === [...q.answer.value].reverse().join() ? 'reversed-order' : 'other'),
  },
  {
    id: 'a07-e-solid', category: 'A07', stage: 'explore', subskill: 'A07.solids', source: 'observed',
    title: 'Name the solid shape',
    generate(rng) {
      const k = rng.pick(SOLIDS);
      const others = [FLAT_TWIN[k], ...rng.shuffle(SOLIDS.filter((s) => s !== k)).slice(0, 2)];
      return {
        prompt: msg('a07.name'), scene: solidScene(rng, k, 'name'),
        answer: choice([k, ...others].map((s) => opt(s, nameOf(s))), k, rng),
        hints: [msg('hint.a07.flatOrSolid'), msg(`hint.a07.like.${k}`)], explain: about(k), plainPicture: true,
      };
    },
    diagnose: (q, r) => (r.kind !== 'choice' || !r.value ? 'no-answer' : q.answer.kind === 'choice' && r.value === q.answer.value ? null : r.value in FLAT_FACES ? 'look-alike' : 'flat-not-solid'),
  },
  {
    id: 'a07-e-object', category: 'A07', stage: 'explore', subskill: 'A07.solids', source: 'observed',
    title: 'Find the solid shape in everyday things',
    generate(rng) {
      const k = rng.pick(SOLIDS);
      const things = [k, ...rng.shuffle(SOLIDS.filter((s) => s !== k))].map((solid) => ({ solid, object: rng.pick(OBJECTS[solid]) }));
      const { scene, answer } = shelf(rng, things);
      return { prompt: msg('a07.object', { solid: nameOf(k) }), plain: msg('a07.objectPlain', { solid: nameOf(k) }), scene, answer, hints: [about(k), msg('hint.a07.twoOut')], explain: msg('a07.explainObject', { object: msg(`object.${things[0].object}`), solid: nameOf(k) }), plainPicture: true };
    },
    diagnose: (q, r) => (q.answer.kind === 'choice' && r.kind === 'choice' && r.value ? (r.value === q.answer.value ? null : 'look-alike') : 'no-answer'),
  },
  {
    id: 'a07-e-row', category: 'A07', stage: 'explore', subskill: 'A07.row', source: 'observed',
    title: 'The 3rd shape from the right',
    generate(rng) {
      const { tiles, from, nth } = rowOf(rng, 6, 8);
      const at = from === 'left' ? nth - 1 : tiles.length - nth;
      return {
        prompt: msg(from === 'left' ? 'a07.placeLeft' : 'a07.placeRight', { k: nth }), plain: msg(from === 'left' ? 'a07.placeLeftPlain' : 'a07.placeRightPlain', { k: nth }),
        scene: { type: 'tiles', ask: 'place', tiles, from, nth },
        answer: { kind: 'choice', byScene: true, options: tiles.map((_, i) => opt(`p${i}`, letter(i))), value: `p${at}` },
        hints: [msg(from === 'left' ? 'hint.a07.startLeft' : 'hint.a07.startRight'), msg('hint.a07.countAlong', { k: nth - 1 })],
        explain: msg(from === 'left' ? 'a07.explainLeft' : 'a07.explainRight', { k: nth, l: letter(at), shape: nameOf(tiles[at].shape) }), plainPicture: true,
      };
    },
    diagnose(q, r) {
      if (q.scene.type !== 'tiles' || r.kind !== 'choice' || !r.value) return 'no-answer';
      const [got, nth, n] = [Number(r.value.slice(1)), q.scene.nth!, q.scene.tiles.length];
      const at = q.scene.from === 'left' ? nth - 1 : n - nth;
      return got === at ? null : got === n - 1 - at ? 'other-end' : Math.abs(got - at) === 1 ? 'off-by-one' : 'other';
    },
  },
  {
    id: 'a07-e-where', category: 'A07', stage: 'explore', subskill: 'A07.row', source: 'observed',
    title: 'Which place is the star in?',
    generate(rng) {
      const { tiles, from, nth } = rowOf(rng, 6, 8, 'star');
      const at = from === 'left' ? nth - 1 : tiles.length - nth;
      tiles[at] = { shape: 'star', tone: 0 };
      const a = numberChoice(rng, nth, [tiles.length + 1 - nth, nth - 1, nth + 1, nth + 2].filter((x) => x > 0));
      return {
        prompt: msg(from === 'left' ? 'a07.whereLeft' : 'a07.whereRight'),
        scene: { type: 'tiles', ask: 'where', tiles, from, nth },
        answer: a.kind === 'choice' ? { ...a, options: a.options.map((o) => ({ ...o, label: msg('a07.nth', { k: Number(o.id.slice(1)) }) })) } : a,
        hints: [msg(from === 'left' ? 'hint.a07.startLeft' : 'hint.a07.startRight'), msg('hint.a07.countToStar')],
        explain: msg(from === 'left' ? 'a07.explainWhereLeft' : 'a07.explainWhereRight', { k: nth }), plainPicture: true,
      };
    },
    diagnose: numberDiag((q, got) => (q.scene.type === 'tiles' && got === q.scene.tiles.length + 1 - q.scene.nth! ? 'other-end' : null)),
  },

  // ---------- practise ----------
  {
    id: 'a07-p-next', category: 'A07', stage: 'practise', subskill: 'A07.repeat', source: 'observed',
    title: 'Which tile comes next? (3 repeat)',
    generate(rng) { const n = rng.int(8, 9); return gapIn(rng, 3, n, n - 1); },
    diagnose: repeatDiag,
  },
  {
    id: 'a07-p-gap', category: 'A07', stage: 'practise', subskill: 'A07.repeat', source: 'observed',
    title: 'Which tile is missing in the middle? (4 repeat)',
    generate: (rng) => gapIn(rng, 4, 11, rng.int(4, 7)),
    diagnose: repeatDiag,
  },
  {
    id: 'a07-p-lay', category: 'A07', stage: 'practise', subskill: 'A07.repeat', source: 'observed',
    title: 'Lay the next tiles of the path',
    generate(rng) {
      const size = rng.pick([3, 3, 4]);
      const unit = kinds(rng, size);
      const shown = size * 2 + rng.int(0, size - 1);
      const tiles = repeatOf(unit, shown + size);
      const lay = tiles.slice(shown);
      return {
        prompt: msg('a07.lay', { n: size }), plain: msg('a07.layPlain', { n: size }),
        scene: { type: 'tiles', ask: 'lay', tiles, gaps: lay.map((_, i) => shown + i), unit: size },
        answer: { kind: 'order', items: rng.shuffle(lay).map(tileOpt), value: lay.map((t) => `k-${tileKey(t)}`) },
        hints: repeatHints(), explain: msg('a07.explainLay', { list: listOf(unit), next: listOf(lay) }), plainPicture: true,
      };
    },
    diagnose: (q, r) => (r.kind !== 'order' || !r.value.length ? 'no-answer' : q.answer.kind === 'order' && r.value.join() === q.answer.value.join() ? null : 'lost-the-repeat'),
  },
  {
    id: 'a07-p-corners', category: 'A07', stage: 'practise', subskill: 'A07.parts', source: 'observed',
    title: 'Corners and edges of a cube or a cuboid',
    generate(rng) {
      const k = rng.pick(['cube', 'cuboid', 'cuboid'] as const);
      const ask = rng.pick(['corners', 'edges'] as const);
      return {
        prompt: msg(`a07.${ask}`, { solid: nameOf(k) }), scene: solidScene(rng, k, ask),
        answer: numberChoice(rng, BOX[ask], ask === 'corners' ? [7, 6, 4, 12] : [9, 8, 6, 10]),
        hints: [msg('hint.a07.behind'), msg(ask === 'corners' ? 'hint.a07.frontCorners' : 'hint.a07.frontEdges')],
        explain: msg(`a07.explain.${ask}`), plainPicture: true,
      };
    },
    diagnose: numberDiag((q, got) => (q.scene.type === 'solid' && got === (q.scene.ask === 'corners' ? 7 : 9) ? 'skipped-object' : 'other')),
  },
  {
    id: 'a07-p-faces', category: 'A07', stage: 'practise', subskill: 'A07.parts', source: 'observed',
    title: 'Flat faces of a solid shape',
    generate(rng) {
      const k = rng.pick(SOLIDS);
      const n = FLAT_FACES[k];
      return {
        prompt: msg('a07.faces', { solid: nameOf(k) }), scene: solidScene(rng, k, 'faces'),
        answer: numberChoice(rng, n, n === 6 ? [3, 4, 5, 8] : [0, 1, 2, 3, 4]),
        hints: [msg(n === 6 ? 'hint.a07.allAround' : 'hint.a07.flatParts'), msg('hint.a07.opened')], explain: about(k), plainPicture: true,
      };
    },
    diagnose: numberDiag((q, got) => (q.scene.type === 'solid' && FLAT_FACES[q.scene.solid] === 6 && got < 6 ? 'skipped-object' : 'other')),
  },
  {
    id: 'a07-p-count', category: 'A07', stage: 'practise', subskill: 'A07.count', source: 'observed',
    title: 'Count the small triangles or squares in a figure',
    generate(rng) {
      const { figure, ask } = figureFor(rng);
      const value = piecesOf(figure).filter((p) => p.kind === ask).length;
      return {
        prompt: msg(`a07.count.${ask}`), scene: { type: 'pieces', figure, ask, tone: rng.int(0, TONES - 1) }, answer: { kind: 'number', value, min: 1, max: 20 },
        hints: [msg('hint.a07.touchEach'), msg('hint.a07.coloured')], explain: msg(`a07.explainCount.${ask}`, { n: value }), plainPicture: true,
      };
    },
    diagnose: numberDiag((q, got) => (q.scene.type === 'pieces' && got === piecesOf(q.scene.figure).length ? 'counted-all-not-target' : null)),
  },
  {
    id: 'a07-p-symbol', category: 'A07', stage: 'practise', subskill: 'A07.count', source: 'observed',
    title: 'Count one sign among look-alikes',
    generate(rng) {
      const [target, others] = rng.pick(LOOKALIKES);
      const value = rng.int(4, 8);
      const chars = rng.shuffle(Array.from({ length: 18 }, (_, i) => (i < value ? target : others[i % 3 === 0 ? 1 : 0])));
      return {
        prompt: msg('a07.symbol', { c: target }), scene: { type: 'symbols', chars, target }, answer: { kind: 'number', value, min: 1, max: 20 },
        hints: [msg('hint.a07.rowByRow'), msg('hint.a07.othersPale')], explain: msg('a07.explainSymbol', { c: target, n: value }), plainPicture: true,
      };
    },
    diagnose: numberDiag((q, got) => (q.scene.type === 'symbols' && [...new Set(q.scene.chars)].some((c) => c !== (q.scene as { target: string }).target && (q.scene as { chars: string[] }).chars.filter((x) => x === c).length === got) ? 'look-alike' : null)),
  },

  // ---------- apply ----------
  {
    id: 'a07-a-far', category: 'A07', stage: 'apply', subskill: 'A07.rules', source: 'observed',
    title: 'Which tile will be number 14?',
    generate(rng) {
      const size = rng.pick([3, 3, 4] as const);
      const unit = unitFrom(rng.pick(UNITS[size]), kinds(rng, 4));
      const n = rng.int(size * 3 + 1, 19);
      const right = tileAt(unit, n);
      const last = Math.floor(n / size) * size;
      return {
        prompt: msg('a07.far', { n }), scene: { type: 'tiles', ask: 'far', tiles: repeatOf(unit, size * 2 + 1), unit: size, upTo: n },
        answer: tileChoice(rng, unit, right),
        hints: [msg('hint.a07.every', { n: size }), msg('hint.a07.numberRows')],
        explain: last === n ? msg('a07.explainFarLast', { n, size, tile: tileName(right) }) : msg('a07.explainFar', { last, n, tile: tileName(right) }), plainPicture: true,
      };
    },
    diagnose: repeatDiag,
  },
  {
    id: 'a07-a-break', category: 'A07', stage: 'apply', subskill: 'A07.rules', source: 'observed',
    title: 'Find the tile that breaks the pattern',
    generate(rng) {
      for (;;) {
        const size = rng.pick([3, 3, 4] as const);
        const unit = unitFrom(rng.pick(UNITS[size]), kinds(rng, 4));
        const tiles = repeatOf(unit, size === 3 ? rng.int(9, 11) : 12);
        const at = rng.int(2, tiles.length - 2);
        const was = tiles[at];
        const wrong = unit.filter((t) => tileKey(t) !== tileKey(was));
        tiles[at] = rng.pick(wrong);
        if (breaksIn(tiles.map(tileKey)).join() !== String(at)) continue;
        return {
          prompt: msg('a07.break'), plain: msg('a07.breakPlain'), scene: { type: 'tiles', ask: 'break', tiles, unit: size, star: was },
          answer: { kind: 'choice', byScene: true, options: tiles.map((_, i) => opt(`p${i}`, letter(i))), value: `p${at}` },
          hints: repeatHints('hint.a07.rowsDiffer'), explain: msg('a07.explainBreak', { l: letter(at), right: tileName(was), wrong: tileName(tiles[at]) }), plainPicture: true,
        };
      }
    },
    diagnose: repeatDiag,
  },
  {
    id: 'a07-a-total', category: 'A07', stage: 'apply', subskill: 'A07.rules', source: 'observed',
    title: 'How many stars are in the first 12 tiles?',
    generate(rng) {
      const size = rng.pick([3, 4] as const);
      const unit = unitFrom(rng.pick(UNITS[size]), kinds(rng, 4, false));
      const times = size === 3 ? rng.int(3, 6) : rng.int(3, 5);
      const pick = rng.pick(unit);
      const per = unit.filter((t) => tileKey(t) === tileKey(pick)).length;
      const n = size * times;
      return {
        prompt: msg('a07.total', { shapes: msg(`shapes.${pick.shape}`), n }), scene: { type: 'tiles', ask: 'total', tiles: repeatOf(unit, size * 2), unit: size, upTo: n, star: pick },
        answer: { kind: 'number', value: per * times, min: 1, max: 30 },
        hints: [msg('hint.a07.onePerRepeat', { shapes: msg(`shapes.${pick.shape}`) }), msg('hint.a07.repeats', { n, times })],
        explain: msg('a07.explainTotal', { times, per, value: per * times, shapes: msg(`shapes.${pick.shape}`) }), plainPicture: true,
      };
    },
    diagnose: numberDiag((q, got) => (q.scene.type === 'tiles' && got === q.scene.upTo ? 'counted-all-not-target' : q.scene.type === 'tiles' && got === q.scene.tiles.filter((t) => tileKey(t) === tileKey((q.scene as { star: Tile }).star)).length ? 'lost-the-repeat' : null)),
  },
  {
    id: 'a07-a-strokes', category: 'A07', stage: 'apply', subskill: 'A07.lines', source: 'observed',
    title: 'Lying, standing and leaning lines in a letter',
    generate(rng) {
      const [l, ask] = rng.pick(STROKES);
      const n = strokesIn(l, ask);
      return {
        prompt: msg(`a07.strokes.${ask}`, { l }), scene: { type: 'strokes', letter: l, ask },
        answer: numberChoice(rng, n, [0, 1, 2, 3, LETTER_STROKES[l].length]),
        hints: [msg(`hint.a07.${ask}`), msg('hint.a07.strokesLit')], explain: msg(`a07.explainStrokes.${ask}`, { l, n }), plainPicture: true,
      };
    },
    diagnose: numberDiag((q, got) => (q.scene.type === 'strokes' && got === LETTER_STROKES[q.scene.letter].length ? 'counted-all-not-target' : null)),
  },
  {
    id: 'a07-a-letters', category: 'A07', stage: 'apply', subskill: 'A07.lines', source: 'observed',
    title: 'Name a side or a corner of a lettered shape',
    generate(rng) {
      const shape = rng.pick(['square', 'rectangle', 'pentagon', 'hexagon'] as ShapeKind[]);
      const n = SIDES[shape];
      const names = [...rng.pick(CORNER_NAMES[n])];
      const at = rng.int(0, n - 1);
      const ask = rng.pick(['side', 'corner'] as const);
      const name = (i: number, j: number) => names[i % n] + names[j % n];
      const l = (x: string) => opt(`l${x}`, msg('label.letter', { l: x }));
      if (ask === 'corner') {
        const mid = (at + 1) % n;
        const others = rng.shuffle([0, 1, 2, 3, 4, 5].filter((i) => i < n && i !== mid)).slice(0, 3);
        return {
          prompt: msg('a07.corner', { a: name(at, at + 1), b: name(at + 1, at + 2) }), scene: { type: 'lettered', shape, names, ask, target: mid },
          answer: choice([mid, ...others].map((i) => l(names[i])), `l${names[mid]}`, rng),
          hints: [msg('hint.a07.sideRuns', { s: name(at, at + 1), a: names[at], b: names[mid] }), msg('hint.a07.bothSides')], explain: msg('a07.explainCorner', { a: name(at, at + 1), b: name(at + 1, at + 2), l: names[mid] }), plainPicture: true,
        };
      }
      const across = Array.from({ length: n }, (_, i) => i).flatMap((i) => Array.from({ length: n }, (_, j) => j).filter((j) => j > i + 1 && !(i === 0 && j === n - 1)).map((j) => name(i, j)));
      return {
        prompt: msg('a07.side'), scene: { type: 'lettered', shape, names, ask, target: at },
        answer: choice([name(at, at + 1), ...rng.shuffle(across).slice(0, 3)].map(l), `l${name(at, at + 1)}`, rng),
        hints: [msg('hint.a07.sideJoins'), msg('hint.a07.oneSide', { a: names[at] })], explain: msg('a07.explainSide', { s: name(at, at + 1) }), plainPicture: true,
      };
    },
    diagnose: (q, r) => (r.kind !== 'choice' || !r.value ? 'no-answer' : q.answer.kind === 'choice' && r.value === q.answer.value ? null : 'other'),
  },
  {
    id: 'a07-a-ray', category: 'A07', stage: 'apply', subskill: 'A07.lines', source: 'observed',
    title: 'Line, line segment or ray',
    generate(rng) {
      const k = rng.pick([...LINES]);
      const others = LINES.filter((x) => x !== k);
      const turns = rng.shuffle([0, 25, -30, 60, -65, 90]);
      const { scene, answer, at } = shelf(rng, [k, ...others, rng.pick(others)].map((line, i) => ({ line, turn: turns[i] })));
      return { prompt: msg(`a07.line.${k}`), plain: msg(`a07.linePlain.${k}`), scene, answer, hints: [msg('hint.a07.dotArrow'), msg(`hint.a07.line.${k}`)], explain: msg(`a07.explainLine.${k}`, { l: letter(at) }), plainPicture: true };
    },
    diagnose: (q, r) => (r.kind !== 'choice' || !r.value ? 'no-answer' : q.answer.kind === 'choice' && r.value === q.answer.value ? null : 'look-alike'),
  },
  {
    id: 'a07-a-riddle', category: 'A07', stage: 'apply', subskill: 'A07.riddles', source: 'observed',
    title: 'Shape riddles with two clues',
    generate(rng) {
      const [k, one, two] = rng.pick(RIDDLES);
      const usable = ([...FLATS, ...SOLIDS] as (FlatKind | SolidKind)[]).filter((x) => x !== k && x !== 'star' && hasFact(x, one) !== null);
      const fits = rng.shuffle(usable.filter((x) => hasFact(x, one) && hasFact(x, two) === false));
      const rest = rng.shuffle(usable.filter((x) => !hasFact(x, one)));
      const near = fits.slice(0, 2);
      const list = [k, ...near, ...rest.slice(0, 4 - near.length)];
      const item = (x: FlatKind | SolidKind) => (x in FLAT_FACES ? { solid: x as SolidKind } : { tile: { shape: x as FlatKind, tone: rng.int(0, TONES - 1) } });
      const { scene, answer, at } = shelf(rng, list.map(item), { clues: [fact(one), fact(two)] }, (g) => !hasFact(kindOf(g)!, one));
      return { prompt: msg('a07.riddle'), plain: msg('a07.riddlePlain', { a: fact(one), b: fact(two) }), scene, answer, hints: [msg('hint.a07.firstCard'), msg('hint.a07.pale')], explain: msg('a07.explainTap', { l: letter(at), about: about(k) }), plainPicture: true };
    },
    diagnose: (q, r) => (r.kind !== 'choice' || !r.value ? 'no-answer' : q.answer.kind === 'choice' && r.value === q.answer.value ? null : 'other'),
  },
  {
    id: 'a07-a-sort', category: 'A07', stage: 'apply', subskill: 'A07.riddles', source: 'observed',
    title: 'Which one breaks the rule of the box?',
    generate(rng) {
      const r = rng.pick(RULES);
      const out = rng.pick(r.out);
      const wrong = out in FLAT_FACES ? { solid: out as SolidKind, ...(r.objects ? { object: rng.pick(OBJECTS[out as SolidKind]) } : {}) } : { tile: tile(rng, out as FlatKind) };
      const { scene, answer, at } = shelf(rng, [wrong, ...fitting(rng, r)], { rule: msg(`a07.rule.${r.rule}`) });
      return { prompt: msg('a07.sort'), plain: msg('a07.sortPlain', { rule: msg(`a07.rule.${r.rule}`) }), scene, answer, hints: [msg('hint.a07.checkEach'), msg('hint.a07.twoFit')], explain: msg('a07.explainSort', { l: letter(at), about: about(out) }), plainPicture: true };
    },
    diagnose: (q, r) => (r.kind !== 'choice' || !r.value ? 'no-answer' : q.answer.kind === 'choice' && r.value === q.answer.value ? null : 'other'),
  },
];

/** A solid in a size of its own; a cuboid is always clearly not a cube. */
function solidScene(rng: Rng, solid: SolidKind, ask: Extract<Scene, { type: 'solid' }>['ask']): Scene {
  const dims: [number, number, number] = solid === 'cube' ? [1, 1, 1] : solid === 'cuboid' ? rng.pick([[1.7, 0.8, 0.8], [1.5, 1, 0.5], [0.8, 1.6, 0.8], [1.8, 0.6, 1.1], [1, 1.5, 0.5]] as [number, number, number][]) : solid === 'sphere' ? [1, 1, 1] : [rng.pick([0.8, 1, 1.2]), rng.pick([1.1, 1.4, 1.7]), 1];
  return { type: 'solid', solid, dims, ask, tone: rng.int(0, TONES - 1) };
}
/** A row of mixed shapes and a place in it that is a different place from the other end. */
function rowOf(rng: Rng, lo: number, hi: number, without?: FlatKind): { tiles: Tile[]; from: 'left' | 'right'; nth: number } {
  const n = rng.int(lo, hi);
  const pool = FLATS.filter((f) => f !== without);
  const tiles: Tile[] = [];
  while (tiles.length < n) { const shape = rng.pick(pool); if (tiles.at(-1)?.shape !== shape) tiles.push({ shape, tone: FLATS.indexOf(shape) % TONES }); }
  const places = Array.from({ length: n - 2 }, (_, i) => i + 2).filter((k) => k !== n + 1 - k && k <= 6);
  return { tiles, from: rng.pick(['left', 'right', 'right'] as const), nth: rng.pick(places) };
}
function figureFor(rng: Rng): { figure: Figure; ask: 'triangle' | 'square' } {
  const roll = rng.int(1, 10);
  if (roll === 1) return { figure: { cut: 'rows', n: rng.pick([2, 3]) }, ask: 'triangle' };
  if (roll <= 3) return { figure: { cut: 'wheel', n: rng.pick([5, 6, 7, 8]) }, ask: 'triangle' };
  const cols = rng.pick([2, 3, 3]);
  const cells = cols * rng.pick(cols === 2 ? [2, 3] : [2, 3]);
  const cut = rng.pick([1, 2, 2, 3].filter((k) => k < cells));
  const kinds = [...Array.from({ length: cut }, () => rng.pick([1, 2, 1, 2, 3])), ...Array.from({ length: cells - cut }, () => 0)];
  return { figure: { cut: 'grid', cols, cuts: rng.shuffle(kinds) }, ask: rng.pick(['triangle', 'triangle', 'square']) };
}
