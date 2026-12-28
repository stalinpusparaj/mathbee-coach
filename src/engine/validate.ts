import type { QuestionInstance } from './types';
import { minSeparation } from './layout';
import { farApart, fewest, inSmall, PER, THINGS } from './measures';
import { BOX, breaksIn, fillsFor, FLAT_FACES, hasFact, kindOf, piecesOf, strokesIn, tileAt, tileKey, type ShapeFact } from './shapes';
import { applyStep, digitsOf, fitsClue, monthGrid, daysInMonth, pairsOf, sequence, sumOf } from './math';

/**
 * Constraint checks applied to every generated question before it is shown.
 * Returns a list of problems (empty = valid).
 */
export function validateQuestion(q: QuestionInstance): string[] {
  const errs: string[] = [];
  const a = q.answer;
  const isInt = (n: number) => Number.isInteger(n) && n >= 0;

  switch (a.kind) {
    case 'number':
      if (!isInt(a.value)) errs.push(`answer not a non-negative integer: ${a.value}`);
      if (a.max !== undefined && a.value > a.max) errs.push('answer above keypad max');
      break;
    case 'choice': {
      const ids = a.options.map((o) => o.id);
      if (new Set(ids).size !== ids.length) errs.push('duplicate option ids');
      if (ids.filter((i) => i === a.value).length !== 1) errs.push('correct option must appear exactly once');
      if (a.options.length < 2) errs.push('too few options');
      const labels = a.options.map((o) => JSON.stringify(o.label));
      if (new Set(labels).size !== labels.length) errs.push('duplicate option labels');
      break;
    }
    case 'order': {
      const ids = a.items.map((i) => i.id).sort();
      const vals = [...a.value].sort();
      if (ids.join() !== vals.join()) errs.push('order answer is not a permutation of items');
      break;
    }
    case 'fields':
      if (a.fields.length === 0) errs.push('no fields');
      a.fields.forEach((f) => { if (!isInt(f.value)) errs.push(`field ${f.id} invalid`); });
      if (new Set(a.fields.map((f) => f.id)).size !== a.fields.length) errs.push('duplicate field ids');
      break;
    case 'time':
      if (a.h < 1 || a.h > 12 || a.m < 0 || a.m > 59 || !Number.isInteger(a.m)) errs.push('bad time');
      break;
  }

  const s = q.scene;
  const uniqueIds = (ids: string[]) => { if (new Set(ids).size !== ids.length) errs.push('duplicate object ids'); };
  switch (s.type) {
    case 'count': {
      uniqueIds(s.objects.map((o) => o.id));
      if (!s.groups && s.objects.length > 1 && minSeparation(s.objects) < 8) errs.push('objects too close / overlapping');
      if (s.groups) {
        const total = s.groups.reduce((t, g) => t + g.filled, 0);
        if (total !== s.objects.length) errs.push('group totals disagree with objects');
        if (s.groups.some((g) => g.filled > g.size || g.filled < 1)) errs.push('group overfilled or empty');
      }
      const expected = a.kind === 'number' ? a.value : a.kind === 'choice' ? Number(a.value.slice(1)) : null;
      if (expected !== null && expected !== s.objects.length) errs.push('count answer disagrees with objects');
      break;
    }
    case 'ferry':
      uniqueIds(s.animals.map((o) => o.id));
      if (s.animals.length > 1 && minSeparation(s.animals) < 8) errs.push('animals overlap');
      break;
    case 'birds':
      uniqueIds(s.birds.map((o) => o.id));
      if (s.birds.length > 1 && minSeparation(s.birds) < 8) errs.push('birds overlap');
      if (a.kind === 'fields') {
        a.fields.forEach((f) => {
          const c = s.birds.filter((b) => b.kind === f.id).length;
          if (c !== f.value) errs.push(`bird count mismatch for ${f.id}`);
        });
      }
      break;
    case 'sizes': {
      const sz = s.items.map((i) => i.size);
      if (new Set(sz).size !== sz.length) errs.push('two items have the same size');
      break;
    }
    case 'lengths': {
      const u = s.planks.map((p) => p.units);
      if (new Set(u).size !== u.length) errs.push('two planks have the same length');
      if (s.planks.some((p) => p.units < 1)) errs.push('empty plank');
      if (s.gap !== undefined && (s.placed ?? 0) >= s.gap) errs.push('gap already filled');
      break;
    }
    case 'pairs':
      uniqueIds(s.flowers.map((o) => o.id));
      if (s.flowers.length > 1 && minSeparation(s.flowers) < 8) errs.push('flowers overlap');
      if (a.kind === 'fields' && s.flowers.length) {
        const { pairs, leftover } = pairsOf(s.flowers.length);
        const f = Object.fromEntries(a.fields.map((x) => [x.id, x.value]));
        if (f.pairs !== pairs || f.left !== leftover) errs.push('pairs answer mismatch');
      }
      break;
    case 'add':
      if (!isInt(s.a) || !isInt(s.b) || s.a + s.b > 100) errs.push('addition out of range');
      break;
    case 'subtract':
      if (!isInt(s.start) || !isInt(s.remove) || s.remove > s.start) errs.push('subtraction would be negative');
      break;
    case 'trail': {
      const known = s.stones.map((v, i) => [v, i] as const).filter(([v]) => v !== null) as [number, number][];
      if (known.length < 2 && s.stones.length > 2) errs.push('trail rule underdetermined');
      if (known.length >= 1) {
        const [v0, i0] = known[0];
        const start = v0 - (s.rule.dir === 'forward' ? 1 : -1) * s.rule.step * i0;
        const full = sequence(start, s.rule.step, s.rule.dir, s.stones.length);
        known.forEach(([v, i]) => { if (full[i] !== v) errs.push('trail inconsistent with stated rule'); });
        // Class 1 trails stay within 100; the Advance tier goes to 10,000
        const top = q.category.startsWith('A') ? 10_000 : 100;
        if (full.some((v) => v < 0 || v > top)) errs.push(`trail out of 0–${top}`);
        const gapsValues = s.stones.map((v, i) => (v === null ? full[i] : null)).filter((v) => v !== null);
        const expected = a.kind === 'number' ? [a.value] : a.kind === 'fields' ? a.fields.map((f) => f.value) : [];
        if (expected.join() !== gapsValues.join()) errs.push('trail answer does not match rule');
      }
      break;
    }
    case 'clock':
      if (s.h < 1 || s.h > 12 || s.m % 1 !== 0 || s.m < 0 || s.m > 59) errs.push('bad clock');
      break;
    case 'calendar': {
      if (s.month < 1 || s.month > 12) errs.push('bad month');
      const len = daysInMonth(s.year, s.month);
      (s.marks ?? []).forEach((d) => { if (d < 1 || d > len) errs.push('mark outside month'); });
      if (s.range && (s.range[0] < 1 || s.range[1] > len || s.range[0] > s.range[1])) errs.push('bad range');
      if (monthGrid(s.year, s.month).flat().filter((d) => d !== null).length !== len) errs.push('grid mismatch');
      break;
    }
    case 'story':
      if (s.op === '-' && s.change > s.start) errs.push('story would be negative');
      break;
    case 'honey': {
      if (!isInt(s.n) || s.n >= 10 ** s.digits || s.n < 1) { errs.push('honey store out of range'); break; }
      const d = digitsOf(s.n);
      if (s.mode === 'build' && a.kind === 'fields' && a.fields.some((f) => f.value !== d[f.id as keyof typeof d])) errs.push('honey digits disagree');
      break;
    }
    case 'columns': {
      const total = s.op === '+' ? s.a + s.b : s.a - s.b;
      if (!isInt(s.a) || !isInt(s.b) || total < 0) errs.push('columns out of range');
      if (Math.max(s.a, s.b, total) >= 10 ** s.digits) errs.push('columns need more places');
      if (!s.smudge && a.kind === 'number' && a.value !== total) errs.push('columns answer mismatch');
      break;
    }
    case 'comb': {
      if (!isInt(s.rows) || !isInt(s.cells) || s.rows < 1 || s.cells < 1) errs.push('empty comb');
      if (s.grid !== 'area' && (s.rows > 10 || s.cells > 10)) errs.push('comb too big to draw');
      if (s.split !== undefined && (s.split < 1 || s.split >= s.cells)) errs.push('bad split');
      if (s.parts && (s.grid !== 'area' || sumOf(s.parts) !== s.cells || s.parts.some((p) => p < 1))) errs.push('area parts disagree');
      break;
    }
    case 'run':
      if (new Set(s.values).size !== s.values.length) errs.push('two stones show the same number');
      if (a.kind === 'choice' && !s.values.map((v) => `n${v}`).includes(a.value)) errs.push('answer is not on a stone');
      break;
    case 'pollen': {
      if (new Set(s.flowers).size !== s.flowers.length) errs.push('two flowers show the same number');
      // exactly one pair may reach the goal, or a right pair could be marked wrong
      const pairs = s.flowers.flatMap((x, i) => s.flowers.slice(i + 1).filter((y) => (s.op === '+' ? x + y : s.op === '×' ? x * y : Math.abs(x - y)) === s.goal));
      if (pairs.length !== 1) errs.push(`${pairs.length} pairs make the goal`);
      break;
    }
    case 'hops':
      if (!isInt(s.from) || s.to <= s.from || s.to > 1000) errs.push('bad hop line');
      break;
    case 'steps': {
      let v = s.start;
      for (const st of s.steps) { v = applyStep(v, st.op, st.n); if (!isInt(v)) errs.push('a step goes below zero or does not divide'); }
      if (a.kind === 'number' && a.value !== v) errs.push('steps answer mismatch');
      break;
    }
    case 'line':
      if (new Set(s.values).size !== s.values.length) errs.push('two cards show the same number');
      if (s.values.some((v) => v < s.min || v > s.max)) errs.push('card off the line');
      break;
    case 'cross': {
      const c = s.cells;
      if (c.length !== 3 || c.some((r) => r.length !== 3) || c.flat().some((v) => !isInt(v))) { errs.push('bad square'); break; }
      const f = (x: number, y: number) => (s.op === '+' ? x + y : x - y);
      if (c.some((r) => f(r[0], r[1]) !== r[2]) || [0, 1, 2].some((k) => f(c[0][k], c[1][k]) !== c[2][k])) errs.push('square does not work both ways');
      if (a.kind === 'number' && a.value !== c[s.hide[0]][s.hide[1]]) errs.push('square answer mismatch');
      break;
    }
    case 'clues': {
      const fit = s.values.filter((v) => s.clues.every((c) => fitsClue(v, c)));
      if (fit.length !== 1 || a.kind !== 'choice' || a.value !== `n${fit[0]}`) errs.push(`${fit.length} stones fit the clues`);
      // every clue must be needed: leaving it out lets another stone in (the first one sets the range)
      s.clues.slice(1).forEach((c) => { if (s.values.filter((v) => s.clues.every((d) => d === c || fitsClue(v, d))).length < 2) errs.push('a clue is not needed'); });
      if (s.values.some((v) => !fitsClue(v, s.clues[0]))) errs.push('a stone fails the first clue');
      break;
    }
    case 'table': {
      if (s.rows.some((r) => r.values.length !== s.cols.length)) errs.push('table is not full');
      const { row, col } = s.pick;
      const total = row !== undefined ? sumOf(s.rows[row].values) : sumOf(s.rows.map((r) => r.values[col!]));
      if (a.kind === 'number' && a.value !== total) errs.push('table answer mismatch');
      break;
    }
    case 'addends':
      if (a.kind === 'number' && a.value !== sumOf(s.values)) errs.push('sum mismatch');
      break;
    case 'signs': {
      const [x, y, z] = s.numbers;
      const fits = [y + z, y - z, z - y, -y - z].filter((d) => x + d === s.total);
      if (fits.length !== 1) errs.push(`${fits.length} pairs of signs fit`);
      break;
    }
    case 'notes':
      if (a.kind === 'choice' && s.notes.map((n) => n.id).sort().join() !== a.options.map((o) => o.id).sort().join()) errs.push('notes and options disagree');
      break;
    case 'year':
      if ([...s.marks, ...(s.target ? [s.target] : [])].some((m) => m < 1 || m > 12)) errs.push('bad month');
      break;
    case 'gallery': {
      uniqueIds(s.items.map((i) => i.id));
      if (a.kind === 'choice' && a.byScene && s.items.map((i) => i.id).join() !== a.options.map((o) => o.id).join()) errs.push('shelf and options disagree');
      if (a.kind === 'order' && new Set(s.items.map((i) => i.tile?.scale)).size !== s.items.length) errs.push('two shapes have the same size');
      if (a.kind === 'choice' && s.fade?.includes(a.value)) errs.push('the hint fades the answer');
      const facts = (m: { k: string }) => m.k.split('.').at(-1) as ShapeFact;
      // a riddle has one shape that fits both cards; a box has one shape that does not fit its sign
      const said = s.clues ? s.items.filter((i) => s.clues!.every((c) => hasFact(kindOf(i)!, facts(c)) !== false)) : s.rule ? s.items.filter((i) => hasFact(kindOf(i)!, facts(s.rule!)) !== true) : null;
      if (said && (said.length !== 1 || a.kind !== 'choice' || said[0].id !== a.value)) errs.push(`${said.length} shapes answer the riddle`);
      break;
    }
    case 'solid': {
      const want = s.ask === 'faces' ? FLAT_FACES[s.solid] : s.ask === 'name' ? null : BOX[s.ask];
      if (want !== null && a.kind === 'choice' && a.value !== `n${want}`) errs.push('wrong number of parts');
      if ((s.ask === 'corners' || s.ask === 'edges') && s.solid !== 'cube' && s.solid !== 'cuboid') errs.push('corners and edges are for boxes only');
      if (s.solid === 'cuboid' && new Set(s.dims).size === 1) errs.push('this cuboid looks like a cube');
      break;
    }
    case 'tiles': {
      const keys = s.tiles.map(tileKey);
      const n = keys.length;
      const got = a.kind === 'choice' ? a.value : '';
      const unit = s.tiles.slice(0, s.unit ?? 0);
      if (s.ask === 'place' && got !== `p${s.from === 'left' ? s.nth! - 1 : n - s.nth!}`) errs.push('wrong place in the row');
      if (s.ask === 'where' && (got !== `n${s.nth}` || keys.filter((k) => k === 'star').length !== 1 || keys[s.from === 'left' ? s.nth! - 1 : n - s.nth!] !== 'star')) errs.push('the star is somewhere else');
      if (s.ask === 'gap' && fillsFor(keys, s.gaps![0]).map((k) => `k-${k}`).join() !== got) errs.push('the gap has more than one fair answer');
      if (s.ask === 'lay' && (a.kind !== 'order' || a.value.join() !== s.gaps!.map((g) => `k-${tileKey(tileAt(unit, g + 1))}`).join())) errs.push('the next tiles are wrong');
      if (s.ask === 'far' && got !== `k-${tileKey(tileAt(unit, s.upTo!))}`) errs.push('wrong tile far along the path');
      if (s.ask === 'break' && breaksIn(keys).map((i) => `p${i}`).join() !== got) errs.push('the broken place is not clear');
      if (s.ask === 'total' && (a.kind !== 'number' || a.value !== Array.from({ length: s.upTo! }, (_, i) => tileAt(unit, i + 1)).filter((t) => tileKey(t) === tileKey(s.star!)).length)) errs.push('wrong number of tiles');
      break;
    }
    case 'ruler':
      if (!isInt(s.length) || s.length < 1 || s.start < 1 || s.start + s.length > s.max) errs.push('the thing does not fit on the ruler');
      if (a.kind !== 'number' || a.value !== s.length) errs.push('wrong length');
      break;
    case 'dial':
      if (s.grams % 50 || s.grams <= 0 || s.grams >= 1000 || (s.goal ?? 1000) <= s.grams) errs.push('the needle is off the scale');
      if (a.kind !== 'number' || a.value !== (s.goal ? s.goal - s.grams : s.grams)) errs.push('wrong weight');
      break;
    case 'balance': {
      const set = fewest(s.grams, s.tray);
      if (sumOf(set) !== s.grams || set.length > 9) errs.push('these weights cannot make it level');
      const total = a.kind === 'number' ? a.value : a.kind === 'fields' ? inSmall('kg', [a.fields[0].value, a.fields[1].value]) : NaN;
      if (total !== s.grams) errs.push('wrong weight');
      break;
    }
    case 'jug': {
      if (s.level < 0 || s.goal <= s.level || s.goal > s.size) errs.push('the jug runs over');
      if (s.mode !== 'space' && sumOf(fewest(s.goal - s.level, s.cups)) !== s.goal - s.level) errs.push('these cups cannot reach the mark');
      if (a.kind !== 'number' || a.value !== (s.mode === 'cups' ? s.size / s.cups[0] : s.goal - s.level)) errs.push('wrong amount');
      break;
    }
    case 'things':
      if (s.items.some((i) => THINGS[i].kind !== s.ask)) errs.push('a thing is measured in another way');
      if (s.items.length > 1 && !farApart(s.items)) errs.push('two things are too close in size');
      if (a.kind === 'choice' && a.value !== `u-${THINGS[s.items[0]].unit}`) errs.push('wrong unit');
      break;
    case 'units': {
      const total = inSmall(s.unit, [s.big, s.small]);
      const said = a.kind === 'number' ? a.value : a.kind === 'fields' ? inSmall(s.unit, [a.fields[0].value, a.fields[1].value]) : NaN;
      if (s.big < 1 || s.small >= PER[s.unit] || said !== total) errs.push('the two ways of writing it differ');
      break;
    }
    case 'measures': {
      const size = (id: string) => inSmall(s.unit, s.items.find((i) => i.id === id)!.m);
      if (a.kind === 'order') { const v = a.value.map(size); if (new Set(v).size !== v.length) errs.push('two measures are the same'); if (v.join() !== [...v].sort((x, y) => (v[0] < v[1] ? x - y : y - x)).join()) errs.push('wrong order'); }
      if (a.kind === 'choice') { const d = size('a') - size('b'); if (a.value !== (d === 0 ? 'same' : d > 0 ? 'a' : 'b')) errs.push('wrong comparison'); }
      break;
    }
    case 'packs':
      if (a.kind !== 'choice' || a.value !== `s${s.each * s.n}`) errs.push('wrong total of the packs');
      break;
    case 'twoUnits': {
      const [x, y] = [inSmall(s.unit, s.a), inSmall(s.unit, s.b)];
      const n = s.op === '+' ? x + y : x - y;
      if (n <= 0 || s.a[1] >= PER[s.unit] || s.b[1] >= PER[s.unit]) errs.push('a measure is out of range');
      const crosses = s.op === '+' ? s.a[1] + s.b[1] >= PER[s.unit] : s.a[1] < s.b[1];
      if (crosses !== !!s.trade) errs.push('a big unit is filled or opened without warning');
      const said = a.kind === 'fields' ? inSmall(s.unit, [a.fields[0].value, a.fields[1].value]) : a.kind === 'choice' ? Number(a.value.slice(1)) : NaN;
      if (said !== n) errs.push('wrong total');
      break;
    }
    case 'pieces':
      if (a.kind !== 'number' || a.value !== piecesOf(s.figure).filter((p) => p.kind === s.ask).length || a.value < 1) errs.push('wrong number of pieces');
      break;
    case 'symbols':
      if (a.kind !== 'number' || a.value !== s.chars.filter((c) => c === s.target).length) errs.push('wrong number of signs');
      break;
    case 'strokes':
      if (a.kind !== 'choice' || a.value !== `n${strokesIn(s.letter, s.ask)}`) errs.push('wrong number of strokes');
      break;
    case 'lettered':
      if (new Set(s.names).size !== s.names.length) errs.push('two corners have the same letter');
      break;
    case 'board':
      if (!s.facts.includes(s.ask) || s.n < 1) errs.push('bad board');
      break;
    case 'weeks':
      if (!isInt(s.days) || s.days < 7 || s.days > 70) errs.push('days out of range');
      break;
    case 'purse': {
      const total = sumOf(s.pieces);
      if (!s.pieces.length || (s.other && !s.other.length)) errs.push('empty purse');
      if (!s.other && a.kind === 'number' && a.value !== total) errs.push('purse answer mismatch');
      if (s.other && a.kind === 'choice' && a.value !== (total === sumOf(s.other) ? 'same' : total > sumOf(s.other) ? 'a' : 'b')) errs.push('purse comparison mismatch');
      break;
    }
    case 'till': {
      const goal = s.mode === 'pay' ? s.price - s.paid : s.paid - s.price;
      if (goal < 1 || !s.tray.includes(1)) errs.push('the counter cannot be settled');
      if (a.kind === 'number' && a.value !== goal) errs.push('counter answer mismatch');
      break;
    }
    case 'stack':
      if (s.goal % s.unit !== 0 || s.goal / s.unit > 20) errs.push('equal coins do not make the amount');
      if (a.kind === 'number' && a.value !== s.goal / s.unit) errs.push('stack answer mismatch');
      break;
    case 'shop': {
      const price = (id: string) => s.items.find((i) => i.id === id)?.price ?? NaN;
      const total = s.basket.reduce((t, b) => t + b.n * price(b.id), 0);
      if (new Set(s.items.map((i) => i.id)).size !== s.items.length || Number.isNaN(total)) errs.push('stall and basket disagree');
      if (a.kind === 'number' && a.value !== total) errs.push('stall answer mismatch');
      if (a.kind === 'choice' && a.value !== `n${total}`) errs.push('stall answer mismatch');
      break;
    }
    case 'strips':
      if (!s.options.includes(s.fit) || new Set(s.options).size !== s.options.length) errs.push('strip pictures wrong');
      if (s.unknown !== 'whole' && s.b > s.a) errs.push('strip part longer than the whole');
      break;
    default:
      break;
  }
  return errs;
}
