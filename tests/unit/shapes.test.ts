import { describe, it, expect } from 'vitest';
import { generateQuestion, templatesFor } from '../../src/engine/registry';
import { LETTER_STROKES, partsOf, PICTURE_IDS, piecesOf, strokeKind } from '../../src/engine/shapes';
import { boxDrawing } from '../../src/components/shapes';
import { t } from '../../src/i18n/i18n';
import { ADVANCE_CATEGORIES } from '../../src/curriculum/advance';
import { sheetOptions } from '../../src/mock/sheet';
import { advanceFlightRun } from '../../src/flight/advance';
import type { GalleryItem, Msg, QuestionInstance, Scene, Tile } from '../../src/engine/types';

/**
 * Chapter A07 read as a grown-up would read it: the answers are worked out again from the English words and
 * from the picture, with facts typed in here, not taken from the code that made the question.
 */
const many = (id: string, n = 200): QuestionInstance[] => Array.from({ length: n }, (_, i) => generateQuestion(id, i * 37 + 5));
const en = (m: Msg) => t(m, 'en');
const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
const answerText = (q: QuestionInstance): string => {
  const a = q.answer;
  return a.kind === 'choice' ? en(a.options.find((o) => o.id === a.value)!.label) : a.kind === 'number' ? String(a.value) : '';
};
type Gallery = Extract<Scene, { type: 'gallery' }>;
type Tiles = Extract<Scene, { type: 'tiles' }>;
const gallery = (q: QuestionInstance) => { if (q.scene.type !== 'gallery') throw new Error(q.templateId); return q.scene as Gallery; };
const tiles = (q: QuestionInstance) => { if (q.scene.type !== 'tiles') throw new Error(q.templateId); return q.scene as Tiles; };
const right = (q: QuestionInstance): GalleryItem => gallery(q).items.find((i) => q.answer.kind === 'choice' && i.id === q.answer.value)!;
const wordFor = (x: Tile) => (x.small === undefined ? x.shape : `${x.small ? 'small' : 'big'} ${x.shape}`);

const SIDE_COUNT: Record<string, number> = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
const FLAT = ['circle', 'oval', 'triangle', 'square', 'rectangle', 'pentagon', 'hexagon', 'star'];
const FACES: Record<string, number> = { cube: 6, cuboid: 6, cylinder: 2, cone: 1, sphere: 0 };
const THING: Record<string, string> = { die: 'cube', block: 'cube', brick: 'cuboid', book: 'cuboid', parcel: 'cuboid', tin: 'cylinder', drum: 'cylinder', candle: 'cylinder', hat: 'cone', roadcone: 'cone', ball: 'sphere', orange: 'sphere', globe: 'sphere' };
/** What each sentence on a card or a sign says, checked against the shape's name. */
const TRUE_OF: [RegExp, (k: string) => boolean][] = [
  [/^I have (\d) sides\.$|^(\d) sides$/, () => true],
  [/^All my sides are the same length\.$/, (k) => ['triangle', 'square', 'pentagon', 'hexagon'].includes(k)],
  [/^I have 2 long sides and 2 short sides\.$/, (k) => k === 'rectangle'],
  [/^I am flat and round, with no corners\.$/, (k) => k === 'circle' || k === 'oval'],
  [/^I am the same width every way\.$/, (k) => k === 'circle'],
  [/^I am longer one way\.$/, (k) => k === 'oval'],
  [/^You could pick me up: I am solid\.$/, (k) => k in FACES],
  [/^I have (?:only )?(\d|no) flat faces?\.$/, () => true],
  [/^All my faces are squares\.$/, (k) => k === 'cube'],
  [/^My faces are not all squares\.$/, (k) => k === 'cuboid'],
  [/^I have a flat face that is a circle\.$/, (k) => k === 'cylinder' || k === 'cone'],
];
function says(card: string, k: string): boolean {
  const sides = /^I have (\d) sides\.$/.exec(card);
  if (sides) return SIDE_COUNT[k] === Number(sides[1]);
  const faces = /^I have (?:only )?(\d|no) flat faces?\.$/.exec(card);
  if (faces) return FACES[k] === (faces[1] === 'no' ? 0 : Number(faces[1]));
  const hit = TRUE_OF.find(([r]) => r.test(card));
  if (!hit) throw new Error(card);
  return hit[1](k);
}
const kind = (i: GalleryItem) => i.tile?.shape ?? i.solid!;

describe('flat shapes and solids', () => {
  it('the tapped shape is the one that was named, and there is only one of it', () => {
    for (const q of many('a07-e-tap')) {
      const said = /the (\w+)\?/.exec(en(q.prompt))![1];
      expect(gallery(q).items.filter((i) => kind(i) === said).map((i) => i.id)).toEqual([right(q).id]);
    }
    for (const q of many('a07-e-object')) {
      const said = /shape of a (\w+)\?/.exec(en(q.prompt))![1];
      expect(gallery(q).items.filter((i) => THING[i.object!] === said).map((i) => i.id)).toEqual([right(q).id]);
      expect(gallery(q).items.every((i) => THING[i.object!] === i.solid)).toBe(true);
    }
  });
  it('the name fits the picture', () => {
    for (const q of many('a07-e-name')) expect(answerText(q)).toBe(gallery(q).items[0].tile!.shape);
    for (const q of many('a07-e-solid')) expect(q.scene.type === 'solid' && q.scene.solid).toBe(answerText(q));
  });
  it('a picture is made of exactly the two kinds in the answer, and no other answer fits', () => {
    for (const p of PICTURE_IDS) expect(new Set(partsOf(p).map((x) => x.shape)).size, p).toBe(2);
    for (const q of many('a07-e-build')) {
      if (q.scene.type !== 'picture' || q.answer.kind !== 'choice') throw new Error();
      const used = [...new Set(partsOf(q.scene.picture).map((x) => x.shape))].sort().join();
      const fits = q.answer.options.filter((o) => en(o.label).split(' and ').sort().join() === used);
      expect(fits.map((o) => o.id)).toEqual([q.answer.value]);
    }
  });
  it('sizes: the order is right, every step can be seen, and it never starts solved', () => {
    for (const q of many('a07-e-size')) {
      if (q.answer.kind !== 'order') throw new Error();
      const size = (id: string) => gallery(q).items.find((i) => i.id === id)!.tile!.scale!;
      const row = q.answer.value.map(size);
      const up = /smallest/.test(en(q.prompt));
      row.slice(1).forEach((s, i) => expect(up ? s / row[i] : row[i] / s).toBeGreaterThan(1.2));
      const shown = gallery(q).items.map((i) => i.tile!.scale!);
      expect(shown.join()).not.toBe(row.join());
      expect([...shown].reverse().join()).not.toBe(row.join());
    }
  });
  it('corners, edges and flat faces', () => {
    for (const q of many('a07-p-corners')) {
      const p = en(q.prompt);
      expect(p).toMatch(/\b(cube|cuboid)\b/);
      expect(Number(answerText(q)), p).toBe(/corners/.test(p) ? 8 : 12);
    }
    for (const q of many('a07-p-faces')) expect(Number(answerText(q))).toBe(FACES[/this (\w+) have/.exec(en(q.prompt))![1]]);
  });
  it('the drawn box has 8 corners and 12 edges, three of them behind', () => {
    for (const dims of [[1, 1, 1], [1.7, 0.8, 0.8], [0.8, 1.6, 0.8], [1.8, 0.6, 1.1]] as [number, number, number][]) {
      const d = boxDrawing(dims);
      expect(new Set(d.corners.map(String)).size).toBe(8);
      expect(d.edges).toHaveLength(12);
      // the three hidden edges are the ones that meet at one corner
      const ends = d.hidden.flatMap((i) => d.edges[i]);
      expect(d.hidden).toHaveLength(3);
      expect(ends.filter((c) => ends.filter((x) => x === c).length === 3)).toHaveLength(3);
    }
  });
  it('riddles and signs: one shape fits both cards, and one breaks the sign', () => {
    for (const q of many('a07-a-riddle', 400)) {
      const cards = gallery(q).clues!.map(en);
      expect(cards).toHaveLength(2);
      const fits = gallery(q).items.filter((i) => cards.every((c) => says(c, kind(i))));
      expect(fits.map((i) => i.id), cards.join(' ')).toEqual([right(q).id]);
    }
    const RULE: Record<string, (k: string) => boolean> = {
      'Flat shapes': (k) => FLAT.includes(k), 'Solid shapes': (k) => k in FACES, 'Round shapes with no corners': (k) => k === 'circle' || k === 'oval',
    };
    for (const q of many('a07-a-sort', 400)) {
      const sign = en(gallery(q).rule!);
      const n = nums(sign)[0];
      const ok = RULE[sign] ?? (/sides/.test(sign) ? (k: string) => SIDE_COUNT[k] === n : /flat round face/.test(sign) ? (k: string) => k === 'cylinder' || k === 'cone' : /flat faces/.test(sign) ? (k: string) => FACES[k] === n : null);
      expect(ok, sign).toBeTruthy();
      expect(gallery(q).items.filter((i) => !ok!(kind(i))).map((i) => i.id), sign).toEqual([right(q).id]);
    }
  });
});

describe('places in a row', () => {
  it('counts from the side the words say', () => {
    for (const id of ['a07-e-row', 'a07-e-where']) for (const q of many(id)) {
      const p = en(q.prompt); const row = tiles(q).tiles; const left = / left/.test(p);
      const seen = left ? row : [...row].reverse();
      if (id === 'a07-e-where') {
        expect(row.filter((x) => x.shape === 'star')).toHaveLength(1);
        expect(nums(answerText(q))[0], p).toBe(seen.findIndex((x) => x.shape === 'star') + 1);
      } else if (q.answer.kind === 'choice') expect(row[Number(q.answer.value.slice(1))], p).toBe(seen[nums(p)[0] - 1]);
    }
  });
});

describe('tile paths', () => {
  /** Every short part that could be repeating, found by trying them all. */
  const rules = (row: string[], hole: number[]) => [1, 2, 3, 4, 5].filter((p) => p * 2 <= row.length - hole.length && row.every((k, i) => hole.includes(i) || row.every((m, j) => hole.includes(j) || (i - j) % p !== 0 || k === m)));
  const goesOn = (row: string[], hole: number[], n: number) => [...new Set(rules(row, hole).map((p) => row.find((_, j) => !hole.includes(j) && (n - j) % p === 0)!))];
  const plain = (q: QuestionInstance) => tiles(q).tiles.map(wordFor);

  it('one tile, and only one, can go into the empty place', () => {
    for (const id of ['a07-p-next', 'a07-p-gap']) for (const q of many(id)) expect(goesOn(plain(q), tiles(q).gaps!, tiles(q).gaps![0]), id).toEqual([answerText(q)]);
  });
  it('the next tiles and a tile far along the path', () => {
    for (const q of many('a07-p-lay')) {
      if (q.answer.kind !== 'order') throw new Error();
      const a = q.answer;
      const laid = a.value.map((v) => en(a.items.find((i) => i.id === v)!.label));
      expect(laid).toHaveLength(nums(en(q.prompt))[0]);
      const row = plain(q); const g = tiles(q).gaps!;
      laid.forEach((x, i) => expect(goesOn(row, g, g[i])).toEqual([x]));
    }
    for (const q of many('a07-a-far')) expect(goesOn(plain(q), [], nums(en(q.prompt))[0] - 1)).toEqual([answerText(q)]);
  });
  it('one tile breaks the path: mending it leaves a clean repeat, mending any other does not', () => {
    for (const q of many('a07-a-break')) {
      if (q.answer.kind !== 'choice') throw new Error();
      const row = plain(q);
      expect(rules(row, [])).toEqual([]);
      const mends = row.flatMap((_, i) => (goesOn(row, [i], i).some((k) => k !== row[i]) ? [i] : []));
      expect(mends).toEqual([Number(q.answer.value.slice(1))]);
    }
  });
  it('how many in the first so many tiles, counted one by one', () => {
    for (const q of many('a07-a-total')) {
      const p = en(q.prompt); const n = nums(p)[0]; const want = tiles(q).star!.shape;
      expect(p).toContain(`How many ${want}`);
      const row = plain(q);
      const all = Array.from({ length: n }, (_, i) => goesOn(row, [], i));
      expect(all.every((x) => x.length === 1)).toBe(true);
      expect(Number(answerText(q)), p).toBe(all.filter(([x]) => x === want).length);
    }
  });
  it('no two tiles in one path differ by colour alone', () => {
    for (const tpl of templatesFor('A07')) for (const q of many(tpl.id, 60)) if (q.scene.type === 'tiles' && q.scene.unit) {
      const tone = new Map<string, number>();
      for (const x of q.scene.tiles) { expect(tone.get(wordFor(x)) ?? x.tone).toBe(x.tone); tone.set(wordFor(x), x.tone); }
      if (q.answer.kind === 'choice' && !q.answer.byScene) expect(new Set(q.answer.options.map((o) => en(o.label))).size).toBe(q.answer.options.length);
    }
  });
});

describe('figures, signs and letters', () => {
  const area = (p: [number, number][]) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;
  it('small pieces fill the figure and are counted by their corners', () => {
    for (const q of many('a07-p-count')) {
      if (q.scene.type !== 'pieces') throw new Error();
      const { figure } = q.scene; const list = piecesOf(figure);
      expect(Number(answerText(q))).toBe(list.filter((p) => p.points.length === (/triangles/.test(en(q.prompt)) ? 3 : 4)).length);
      expect(Number(answerText(q))).toBeGreaterThan(0);
      if (figure.cut === 'grid') expect(list.reduce((s, p) => s + area(p.points), 0)).toBeCloseTo(figure.cuts.length);
    }
  });
  it('the sign is counted among its look-alikes', () => {
    for (const q of many('a07-p-symbol')) if (q.scene.type === 'symbols') expect(q.scene.chars.filter((c) => c === /find (\w)\?/.exec(en(q.prompt))![1]).length).toBe(Number(answerText(q)));
  });
  it('lying, standing and leaning lines as they are written by hand', () => {
    const HAND: Record<string, [number, number, number]> = { A: [1, 0, 2], E: [3, 1, 0], F: [2, 1, 0], H: [1, 2, 0], K: [0, 1, 2], L: [1, 1, 0], M: [0, 2, 2], N: [0, 2, 1], T: [1, 1, 0], Z: [2, 0, 1] };
    for (const [l, strokes] of Object.entries(LETTER_STROKES)) expect((['lying', 'standing', 'slanting'] as const).map((k) => strokes.filter((s) => strokeKind(s) === k).length), l).toEqual(HAND[l]);
    for (const q of many('a07-a-strokes')) if (q.scene.type === 'strokes') expect(Number(answerText(q)), en(q.prompt)).toBe(HAND[q.scene.letter][/lie|lying|flat|across/i.test(en(q.prompt)) ? 0 : /lean|slant/i.test(en(q.prompt)) ? 2 : 1]);
  });
  it('sides and corners of a lettered shape', () => {
    for (const q of many('a07-a-letters')) {
      if (q.scene.type !== 'lettered' || q.answer.kind !== 'choice') throw new Error();
      const names = q.scene.names; const n = names.length;
      const isSide = (s: string) => { const d = Math.abs(names.indexOf(s[0]) - names.indexOf(s[1])); return d === 1 || d === n - 1; };
      if (q.scene.ask === 'side') expect(q.answer.options.map((o) => en(o.label)).filter(isSide)).toEqual([answerText(q)]);
      else {
        const [a, b] = /sides (\w\w) and (\w\w)/.exec(en(q.prompt))!.slice(1);
        expect([isSide(a), isSide(b), [...a].filter((c) => b.includes(c))]).toEqual([true, true, [answerText(q)]]);
      }
    }
  });
  it('a line, a line segment or a ray, with only one of it on the shelf', () => {
    for (const q of many('a07-a-ray')) {
      const said = /Tap the (line segment|line|ray)\./.exec(en(q.prompt))![1].replace('line segment', 'segment');
      expect(gallery(q).items.filter((i) => i.line === said).map((i) => i.id)).toEqual([right(q).id]);
    }
  });
});

describe('Bee Flight over the workshop', () => {
  it('every gate has the right number, and only one gate is right', () => {
    const seen = new Set<number>();
    const RULES: [RegExp, (p: string) => (n: number) => boolean][] = [
      [/^How many straight sides does a (\w+) have/, (p) => (n) => n === SIDE_COUNT[/does a (\w+)/.exec(p)![1]]],
      [/how many corners together/, (p) => { const [a, b] = /^A (\w+) and a (\w+)/.exec(p)!.slice(1); return (n) => n === SIDE_COUNT[a] + SIDE_COUNT[b]; }],
      [/^How many corners does a (cube|cuboid)/, () => (n) => n === 8],
      [/^How many edges does a (cube|cuboid)/, () => (n) => n === 12],
      [/^How many flat faces does a (cube|cuboid)/, () => (n) => n === 6],
      [/Which number comes next/, (p) => { const l = nums(p); return (n) => l.every((x, i) => i < 3 || x === l[i - 3]) && n === l[l.length - 3]; }],
      [/tile is a star/, (p) => (n) => n % nums(p)[0] === 0],
    ];
    for (let s = 0; s < 150; s++) for (const q of advanceFlightRun('a7', s)) {
      const p = en(q.prompt); const i = RULES.findIndex(([r]) => r.test(p));
      expect(i, p).toBeGreaterThanOrEqual(0);
      seen.add(i);
      const ok = RULES[i][1](p);
      expect(q.choices.map((c) => c.visual.kind === 'number' && ok(c.visual.n)), p).toEqual(q.choices.map((c) => c.correct));
    }
    expect(seen.size).toBe(RULES.length);
  });
});

describe('on paper', () => {
  it('no Honey Academy worksheet asks the child to tap', () => {
    const bad = new Set<string>();
    for (const c of ADVANCE_CATEGORIES) for (const tpl of templatesFor(c.id)) for (let s = 1; s < 40; s++) {
      const q = generateQuestion(tpl.id, s, 'plain');
      if (/\btap\b/i.test(en(q.plain ?? q.prompt)) || /தொடு/.test(t(q.plain ?? q.prompt, 'ta'))) bad.add(`${tpl.id}: ${en(q.plain ?? q.prompt)}`);
    }
    expect([...bad]).toEqual([]);
  });
  it('choices are lettered to the end, and a lettered picture needs no second list', () => {
    let longest = 0;
    for (const c of ADVANCE_CATEGORIES) for (const tpl of templatesFor(c.id)) for (let s = 1; s < 40; s++) {
      const q = generateQuestion(tpl.id, s, 'plain');
      if (q.answer.kind !== 'choice') continue;
      const line = sheetOptions(q.answer, 'en');
      if (line === null) { expect(['gallery', 'tiles', 'figures', 'chart']).toContain(q.scene.type); continue; }
      longest = Math.max(longest, q.answer.options.length);
      expect(line).not.toContain('undefined');
      expect(line.split('    ').map((x) => x[0]).join('')).toBe('abcdefghijkl'.slice(0, q.answer.options.length));
    }
    expect(longest).toBeGreaterThan(4);
  });
});
