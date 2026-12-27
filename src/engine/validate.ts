import type { QuestionInstance } from './types';
import { minSeparation } from './layout';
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
