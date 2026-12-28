import type { Generated, TemplateDef } from '../template';
import { diagnoseNumber, numberChoice, numName, opt, responseNumber } from '../template';
import { cmp, frac, fracChoice, fracFields, fracName, gcd, given, is, nameOpt, rowsFor, same, TREATS, type Frac } from '../fractions';
import { joinMsgs, msg, type ErrorTag, type FigureItem, type Msg, type QuestionInstance, type Response, type TreatId, type WholeShape } from '../types';
import type { Rng } from '../rng';

/**
 * A09 Fractions (Advance): Bear's honey bakery. A fraction starts as a fair share: the knife only cuts equal
 * parts. Then it gets a name and two numbers, a place on the way from the hive to the flower, and at last it
 * is added and taken from a whole. The workbook has naming, shaded figures, adding in stories and what is left;
 * comparing, the path and a fraction of a number go beyond it (extension), and fair cutting comes before it.
 * A fraction typed into two boxes is always one that cannot be written in a second right way.
 */
const range = (a: number, b: number): number[] => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const letter = (i: number): Msg => msg('label.letter', { l: 'ABCD'[i] });
/** A round cake, a honey bar, or a tray in two rows (only when the parts come in pairs). */
const shapeFor = (rng: Rng, d: number): Exclude<WholeShape, 'jar'> => rng.pick(d % 2 === 0 && d >= 4 ? ['circle', 'bar', 'grid'] as const : ['circle', 'bar'] as const);
const sceneOf = <T extends QuestionInstance['scene']['type']>(q: QuestionInstance, type: T) => (q.scene.type === type ? (q.scene as Extract<QuestionInstance['scene'], { type: T }>) : null);

// ---------- words and numbers ----------
const WORDS: Frac[] = [[1, 2], [1, 4], [3, 4], [1, 3], [2, 3], [1, 5], [1, 6], [1, 7], [1, 8], [1, 9], [1, 10], [1, 12]];
const writeIt = (n: number, d: number): Generated => ({
  prompt: msg('a09.write', { name: fracName(n, d) }),
  scene: { type: 'frac', n, d, ask: 'write' },
  answer: fracFields(n, d),
  hints: [msg('hint.a09.partWord'), msg('hint.a09.countWord')],
  explain: msg('a09.explainWrite', { name: fracName(n, d), f: frac(n, d), n, d }),
});
/** Three names and the two numbers simply read out one after the other. */
function sayIt(rng: Rng, n: number, d: number): Generated {
  const slips = ([...(n >= 2 ? [[d, n]] : []), [n, d + 1], [n + 1, d], [n, d - 1], [n - 1, d], [n + 1, d + 1]] as Frac[]).filter(([a, b]) => a >= 1 && b >= 2 && b <= 12 && a !== b);
  const names = fracChoice(rng, [n, d], slips, nameOpt, 3);
  if (names.kind !== 'choice') throw new Error('choice expected');
  return {
    prompt: msg('a09.say'), plain: msg('a09.sayPlain', { f: frac(n, d) }),
    scene: { type: 'frac', n, d, ask: 'say' },
    answer: { ...names, options: rng.shuffle([...names.options, opt('count', msg('frac.countWords', { a: numName(n), b: numName(d) }))]) },
    hints: [msg('hint.a09.bottomName'), msg('hint.a09.topHowMany')],
    explain: msg('a09.explainSay', { f: frac(n, d), name: fracName(n, d) }),
  };
}
const swapDiag: TemplateDef['diagnose'] = (q, r) => {
  const s = sceneOf(q, 'frac');
  if (!s) return null;
  const g = given(r);
  return !g && r.kind === 'fields' ? 'no-answer' : is(g, s.d, s.n) ? 'top-bottom' : 'other';
};

// ---------- pictures ----------
/** Sizes for parts that are clearly not equal. */
function unfair(rng: Rng, d: number): number[] {
  for (let i = 0; i < 40; i++) {
    const w = Array.from({ length: d }, () => rng.pick([2, 3, 5]));
    if (Math.max(...w) / Math.min(...w) >= 1.6) return w;
  }
  return [5, ...Array<number>(d - 1).fill(2)];
}
const readHints = [msg('hint.a09.countAll'), msg('hint.a09.thenColoured')];
/** What a child says about a picture with `k` of `d` parts coloured, when `want` parts were asked for. */
function pictureDiag(q: QuestionInstance, r: Response): ErrorTag | null {
  const s = sceneOf(q, 'parts');
  if (!s) return null;
  const k = s.groups.reduce((a, b) => a + b, 0);
  const g = given(r);
  if (!g) return r.kind === 'fields' ? 'no-answer' : 'other';
  const right: Frac | null = q.answer.kind === 'choice' ? given({ kind: 'choice', value: q.answer.value }) : q.answer.kind === 'fields' ? [q.answer.fields[0].value, q.answer.fields[1].value] : null;
  if (!right) return 'other';
  const other = right[0] === k ? s.d - k : k;
  if (is(g, other, s.d) && other !== right[0]) return 'other-part';
  if (is(g, s.d, right[0])) return 'top-bottom';
  if (g[0] === right[0] && g[1] !== s.d) return 'part-not-whole';
  return 'other';
}

// ---------- comparing ----------
type PairKind = 'unit' | 'sameBottom' | 'sameTop' | 'equal';
const EQUAL: [Frac, Frac][] = [[[1, 2], [2, 4]], [[1, 2], [3, 6]], [[1, 3], [2, 6]], [[1, 4], [2, 8]], [[3, 4], [6, 8]], [[2, 3], [4, 6]], [[1, 2], [4, 8]], [[1, 5], [2, 10]], [[1, 2], [5, 10]]];
const BOTTOMS = [2, 3, 4, 5, 6, 8, 10];
/** Fractions that have something in common, so that one look at the right thing decides. */
function family(rng: Rng, kind: Exclude<PairKind, 'equal'>, count: number): Frac[] {
  if (kind === 'unit') return rng.shuffle(BOTTOMS).slice(0, count).map((d) => [1, d]);
  if (kind === 'sameBottom') { const d = rng.pick(count > 2 ? [6, 8, 10, 12] : [4, 5, 6, 8, 10]); return rng.shuffle(range(1, d - 1)).slice(0, count).map((n) => [n, d]); }
  const n = rng.int(2, 3);
  return rng.shuffle([4, 5, 6, 8, 10, 12].filter((d) => d > n)).slice(0, count).map((d) => [n, d]);
}
const compareHints = (kind: PairKind): Msg[] => (kind === 'equal' ? [msg('hint.a09.lookBars'), msg('hint.a09.lineUp')] : [msg(kind === 'sameBottom' ? 'hint.a09.sameCuts' : 'hint.a09.moreCuts'), msg('hint.a09.lookBars')]);

// ---------- a fraction of a set ----------
const TREAT_IDS = Object.keys(TREATS) as TreatId[];
const setHints = (total: number, d: number, n: number): Msg[] => [msg('hint.a09.shareSet', { total, d }), msg('hint.a09.takeGroups', { n, d })];
/** One group only, the top number taken as a number of things, or a group too many or too few. */
function groupsDiag(per: number, n: number, right: number, r: Response): ErrorTag | null {
  const v = responseNumber(r);
  if (v === null) return 'no-answer';
  if (v === n && n !== per) return 'top-as-count';
  if (v === per && n > 1) return 'intermediate-step';
  return Math.abs(v - right) === per ? 'one-group-off' : diagnoseNumber(right, r);
}
const setDiag: TemplateDef['diagnose'] = (q, r) => {
  const s = sceneOf(q, 'set');
  if (!s) return null;
  const per = s.total / s.d;
  return responseNumber(r) === s.total - s.n * per && s.n * 2 !== s.d ? 'other-part' : groupsDiag(per, s.n, s.n * per, r);
};
const platesDiag: TemplateDef['diagnose'] = (q, r) => { const s = sceneOf(q, 'plates'); return s ? groupsDiag(s.total / s.plates, s.take, (s.take * s.total) / s.plates, r) : null; };

// ---------- adding ----------
const sumHints = (a: number, b: number): Msg[] => [msg('hint.a09.sameBottoms'), msg('hint.a09.addTops', { a, b })];
const addDiag: TemplateDef['diagnose'] = (q, r) => {
  const s = sceneOf(q, 'parts');
  if (!s) return null;
  const g = given(r);
  const [a, b, c] = s.groups;
  const sum = s.groups.reduce((x, y) => x + y, 0);
  if (!g) return r.kind === 'fields' ? 'no-answer' : 'other';
  if (g[0] === sum && g[1] !== s.d) return 'bottoms-added';
  if (c === undefined) return is(g, Math.abs(a - b), s.d) ? 'wrong-operation' : 'other';
  return is(g, a + c, s.d) || is(g, b, s.d) ? 'intermediate-step' : 'other';
};

export const A09: TemplateDef[] = [
  // ---- Explore ----
  {
    id: 'a09-e-cut', category: 'A09', stage: 'explore', subskill: 'A09.fair', source: 'prerequisite',
    title: 'Cut a cake into fair shares and name one share',
    generate: (rng) => {
      const d = rng.pick([2, 3, 4, 4, 5, 6, 8]);
      const shape = rng.pick(['circle', 'bar'] as const);
      const slips = ([[1, 2], [1, d + 1], [1, d - 1], [1, d + 2], [1, d + 3]] as Frac[]).filter(([, x]) => x >= 2);
      return {
        prompt: msg(`a09.cut.${shape}`, { d }), plain: msg('a09.cutPlain', { d }),
        scene: { type: 'parts', shape, d, groups: [], mode: 'cut' },
        answer: fracChoice(rng, [1, d], slips, nameOpt),
        hints: [msg('hint.a09.sameSize'), msg('hint.a09.nameFrom', { d })],
        explain: msg('a09.explainCut', { d, name: fracName(1, d), f: frac(1, d) }),
      };
    },
    diagnose: () => 'other',
  },
  {
    id: 'a09-e-fair', category: 'A09', stage: 'explore', subskill: 'A09.fair', source: 'prerequisite',
    title: 'Which one is cut into equal parts?',
    generate: (rng) => {
      const right = rng.int(0, 3);
      const items: FigureItem[] = [0, 1, 2, 3].map((i) => {
        const d = rng.pick([2, 3, 4, 4, 6]);
        return { id: 'abcd'[i], shape: rng.pick(['circle', 'bar'] as const), d, k: 0, ...(i === right ? {} : { weights: unfair(rng, d) }) };
      });
      return {
        prompt: msg('a09.fair'), plain: msg('a09.fairPlain'),
        scene: { type: 'figures', ask: 'fair', items, fade: items.filter((_, i) => i !== right).slice(0, 2).map((i) => i.id) },
        answer: { kind: 'choice', byScene: true, options: items.map((it, i) => opt(it.id, letter(i))), value: items[right].id },
        hints: [msg('hint.a09.sameSize'), msg('hint.a09.layOver')],
        explain: msg('a09.explainFair', { l: 'ABCD'[right], d: items[right].d }),
        plainPicture: true,
      };
    },
    diagnose: () => 'unequal-parts',
  },
  {
    id: 'a09-e-shade', category: 'A09', stage: 'explore', subskill: 'A09.share', source: 'observed',
    title: 'Colour one half, one quarter or three quarters',
    generate: (rng) => {
      const [n, d] = rng.pick([[1, 2], [1, 4], [3, 4], [3, 4], [1, 3], [2, 3], [1, 4]] as Frac[]);
      const shape = shapeFor(rng, d);
      return {
        prompt: msg(`a09.shade.${shape}`, { name: fracName(n, d) }), plain: msg('a09.shadePlain', { d, f: frac(n, d) }),
        scene: { type: 'parts', shape, d, groups: [n], mode: 'shade' },
        answer: { kind: 'number', byScene: true, value: n, min: 0, max: 12 },
        hints: [msg('hint.a09.onePart', { name: fracName(1, d) }), msg('hint.a09.countOn', { name: fracName(1, d) })],
        explain: msg('a09.explainShade', { n, d, name: fracName(n, d), f: frac(n, d) }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const s = sceneOf(q, 'parts'); return s && responseNumber(r) === s.d - s.groups[0] && s.d !== 2 * s.groups[0] ? 'other-part' : q.answer.kind === 'number' ? diagnoseNumber(q.answer.value, r) : null; },
  },
  {
    id: 'a09-e-read', category: 'A09', stage: 'explore', subskill: 'A09.share', source: 'observed',
    title: 'One part is coloured: which fraction is it?',
    generate: (rng) => {
      const d = rng.pick([2, 3, 4, 5, 6, 8, 8, 10]);
      const shape = shapeFor(rng, d);
      const slips = ([[1, d - 1], [d - 1, d], [d, 1], [1, d + 1], [1, d * 2], [2, d + 1]] as Frac[]).filter(([a, b]) => b >= 1 && a !== b);
      return {
        prompt: msg(`a09.read.${shape}`), plain: msg('a09.readPlain'),
        scene: { type: 'parts', shape, d, groups: [1], mode: 'show', start: rng.int(0, d - 1) },
        answer: fracChoice(rng, [1, d], slips),
        hints: readHints,
        explain: msg('a09.explainRead', { n: 1, d, f: frac(1, d) }),
        plainPicture: true,
      };
    },
    diagnose: pictureDiag,
  },
  {
    id: 'a09-e-pick', category: 'A09', stage: 'explore', subskill: 'A09.share', source: 'observed',
    title: 'Which picture shows three quarters?',
    generate: (rng) => {
      const [n, d] = rng.pick([[3, 4], [3, 4], [1, 4], [1, 2], [1, 3], [2, 3]] as Frac[]);
      // the other part, the same number of coloured parts in another whole, and one part more or fewer
      const others: Frac[] = [];
      for (const f of [[d - n, d], [n, d + 1], [n, d + 2], [n + 1, d], [n - 1, d], [n + 1, d + 1], [n + 1, d + 2], [n, d + 3]] as Frac[]) {
        if (others.length < 3 && f[0] >= 1 && f[0] < f[1] && !same(f, [n, d]) && !others.some((o) => o[0] === f[0] && o[1] === f[1])) others.push(f);
      }
      const items: FigureItem[] = rng.shuffle([[n, d] as Frac, ...others]).map(([k, parts], i) => ({ id: 'abcd'[i], shape: shapeFor(rng, parts), d: parts, k, start: rng.int(0, parts - 1) }));
      const right = items.findIndex((it) => it.k === n && it.d === d);
      return {
        prompt: msg('a09.pick', { name: fracName(n, d) }),
        scene: { type: 'figures', ask: 'shows', n, d, items, fade: items.filter((it) => it.d !== d).slice(0, 2).map((it) => it.id) },
        answer: { kind: 'choice', byScene: true, options: items.map((it, i) => opt(it.id, letter(i))), value: items[right].id },
        hints: [msg('hint.a09.partsFirst', { d }), msg('hint.a09.thenCount')],
        explain: msg('a09.explainPick', { l: 'ABCD'[right], n, d, name: fracName(n, d) }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => {
      const s = sceneOf(q, 'figures');
      const it = s && r.kind === 'choice' ? s.items.find((i) => i.id === r.value) : undefined;
      return !s || !it ? 'other' : it.d !== s.d ? 'part-not-whole' : it.k === s.d! - s.n! ? 'other-part' : 'other';
    },
  },
  {
    id: 'a09-e-words', category: 'A09', stage: 'explore', subskill: 'A09.words', source: 'observed',
    title: 'Write one half, one quarter and three quarters with numbers',
    generate: (rng) => writeIt(...rng.pick(WORDS)),
    diagnose: swapDiag,
  },
  {
    id: 'a09-e-say', category: 'A09', stage: 'explore', subskill: 'A09.words', source: 'observed',
    title: 'Say a fraction: 1/4 is one quarter',
    generate: (rng) => sayIt(rng, ...rng.pick(WORDS)),
    diagnose: swapDiag,
  },
  // ---- Practise ----
  {
    id: 'a09-p-top', category: 'A09', stage: 'practise', subskill: 'A09.parts', source: 'observed',
    title: 'Numerator and denominator: which number is which?',
    generate: (rng) => {
      // now and then the top number is the bigger one, so "the bigger number is underneath" does not work
      const big = rng.bool(0.2);
      const d = rng.int(big ? 2 : 3, big ? 8 : 12);
      const n = big ? rng.int(d + 1, 12) : rng.int(1, d - 1);
      const ask = rng.pick(['top', 'bottom'] as const);
      const [right, other] = ask === 'top' ? [n, d] : [d, n];
      return {
        prompt: msg(`a09.which.${ask}`), plain: msg(`a09.whichPlain.${ask}`, { f: frac(n, d) }),
        scene: { type: 'frac', n, d, ask },
        answer: numberChoice(rng, right, [other, n + d, Math.abs(d - n)]),
        hints: [msg('hint.a09.denominatorCounts'), msg('hint.a09.denominatorDown')],
        explain: msg('a09.explainWhich', { f: frac(n, d), n, d }),
      };
    },
    diagnose: (q, r) => { const s = sceneOf(q, 'frac'); return s && responseNumber(r) === (s.ask === 'top' ? s.d : s.n) ? 'top-bottom' : 'other'; },
  },
  {
    id: 'a09-p-build', category: 'A09', stage: 'practise', subskill: 'A09.parts', source: 'observed',
    title: 'Write a fraction from its numerator and its denominator',
    generate: (rng) => {
      const d = rng.int(3, 12);
      const n = rng.int(1, d - 1);
      return {
        prompt: msg(rng.bool() ? 'a09.build.nd' : 'a09.build.dn', { n, d }),
        scene: { type: 'frac', n, d, ask: 'build' },
        answer: fracFields(n, d),
        hints: [msg('hint.a09.denominatorCounts'), msg('hint.a09.denominatorDown')],
        explain: msg('a09.explainWhich', { f: frac(n, d), n, d }),
      };
    },
    diagnose: swapDiag,
  },
  {
    id: 'a09-p-shaded', category: 'A09', stage: 'practise', subskill: 'A09.shaded', source: 'observed',
    title: 'Several parts are coloured: write the fraction',
    generate: (rng) => {
      const d = rng.pick([3, 4, 5, 5, 6, 7, 8, 8, 9, 10, 12]);
      const n = rng.pick(range(2, d - 1).filter((k) => gcd(k, d) === 1));
      const shape = shapeFor(rng, d);
      return {
        prompt: msg(`a09.read.${shape}`), plain: msg('a09.readPlain'),
        scene: { type: 'parts', shape, d, groups: [n], mode: 'show', start: rng.int(0, d - 1) },
        answer: fracFields(n, d),
        hints: readHints,
        explain: msg('a09.explainRead', { n, d, f: frac(n, d) }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const s = sceneOf(q, 'parts'); const g = given(r); return s && g && is(g, s.groups[0], s.d - s.groups[0]) ? 'part-not-whole' : pictureDiag(q, r); },
  },
  {
    id: 'a09-p-unshaded', category: 'A09', stage: 'practise', subskill: 'A09.shaded', source: 'observed',
    title: 'What fraction is not coloured?',
    generate: (rng) => {
      const d = rng.pick([4, 5, 6, 8, 8, 10, 12]);
      const n = rng.pick(range(1, d - 1).filter((k) => k * 2 !== d));
      const shape = shapeFor(rng, d);
      const k = d - n;
      return {
        prompt: msg(`a09.not.${shape}`), plain: msg('a09.notPlain'),
        scene: { type: 'parts', shape, d, groups: [n], mode: 'show', start: rng.int(0, d - 1) },
        answer: fracChoice(rng, [k, d], ([[n, d], [k + 1, d], [k - 1, d], [k, d + 1]] as Frac[]).filter(([a, b]) => a >= 1 && a < b)),
        hints: [msg('hint.a09.countAll'), msg('hint.a09.countPlain')],
        explain: msg('a09.explainNot', { k, d, f: frac(k, d) }),
        plainPicture: true,
      };
    },
    diagnose: pictureDiag,
  },
  {
    id: 'a09-p-used', category: 'A09', stage: 'practise', subskill: 'A09.shaded', source: 'observed',
    title: 'Equal pieces in words: 3 of 8 pieces are used',
    generate: (rng) => {
      const d = rng.int(5, 12);
      const n = rng.pick(range(2, d - 2).filter((k) => k * 2 !== d));
      const story = rng.pick(['ribbon', 'dosa', 'bed', 'wall'] as const);
      return {
        prompt: msg(`a09.used.${story}`, { d, n }),
        scene: { type: 'parts', shape: story === 'dosa' ? 'circle' : 'bar', d, groups: [n], mode: 'tool' },
        answer: fracChoice(rng, [n, d], ([[d - n, d], [n + 1, d], [n - 1, d]] as Frac[]).filter(([a, b]) => a >= 1 && a < b)),
        hints: [msg('hint.a09.wholeHas', { d }), msg('hint.a09.askedPart')],
        explain: msg('a09.explainUsed', { n, d, f: frac(n, d) }),
      };
    },
    diagnose: pictureDiag,
  },
  {
    id: 'a09-p-write', category: 'A09', stage: 'practise', subskill: 'A09.names', source: 'observed',
    title: 'Write a fraction from its name: two fifths',
    generate: (rng) => { const d = rng.int(3, 10); return writeIt(rng.int(2, Math.min(7, d - 1)), d); },
    diagnose: swapDiag,
  },
  {
    id: 'a09-p-name', category: 'A09', stage: 'practise', subskill: 'A09.names', source: 'observed',
    title: 'Say a fraction: 4/7 is four sevenths',
    generate: (rng) => { const d = rng.int(3, 10); return sayIt(rng, rng.int(2, Math.min(7, d - 1)), d); },
    diagnose: swapDiag,
  },
  {
    id: 'a09-p-bigger', category: 'A09', stage: 'practise', subskill: 'A09.compare', source: 'extension',
    title: 'Which is more: 1/3 or 1/5? (More parts are smaller parts)',
    generate: (rng) => {
      const kind = rng.pick(['unit', 'unit', 'sameBottom', 'sameTop', 'sameTop', 'equal'] as const);
      const [a, b] = kind === 'equal' ? rng.shuffle(rng.pick(EQUAL)) : family(rng, kind, 2);
      const c = cmp(a, b);
      const [more, less] = c > 0 ? [a, b] : [b, a];
      return {
        prompt: msg('a09.bigger'), plain: msg('a09.biggerPlain', { a: frac(...a), b: frac(...b) }),
        scene: { type: 'bars', kind, items: [{ id: 'a', n: a[0], d: a[1] }, { id: 'b', n: b[0], d: b[1] }] },
        answer: { kind: 'choice', byScene: true, options: [opt('a', frac(...a), { type: 'frac', n: a[0], d: a[1] }), opt('b', frac(...b), { type: 'frac', n: b[0], d: b[1] }), opt('same', msg('a09.same'))], value: c === 0 ? 'same' : c > 0 ? 'a' : 'b' },
        hints: compareHints(kind),
        explain: c === 0 ? msg('a09.explainEqual', { a: frac(...a), b: frac(...b) }) : msg(`a09.explainMore.${kind}`, { a: frac(...more), b: frac(...less) }),
      };
    },
    diagnose: (q, r) => { const s = sceneOf(q, 'bars'); return s && (s.kind === 'unit' || s.kind === 'sameTop') && r.kind === 'choice' && r.value !== 'same' ? 'bigger-bottom' : 'other'; },
  },
  {
    id: 'a09-p-order', category: 'A09', stage: 'practise', subskill: 'A09.compare', source: 'extension',
    title: 'Put fractions in order',
    generate: (rng) => {
      const kind = rng.pick(['unit', 'unit', 'sameBottom', 'sameTop'] as const);
      // three bars: with the order buttons underneath, a fourth would not fit on a phone
      const items = family(rng, kind, 3).map(([n, d], i) => ({ id: 'abc'[i], n, d }));
      const up = rng.bool(0.6);
      const order = [...items].sort((x, y) => cmp([x.n, x.d], [y.n, y.d]) * (up ? 1 : -1));
      return {
        prompt: msg(`a09.order.${up ? 'up' : 'down'}`),
        scene: { type: 'bars', kind, items },
        answer: { kind: 'order', items: items.map((i) => opt(i.id, frac(i.n, i.d))), value: order.map((i) => i.id) },
        hints: compareHints(kind),
        explain: msg('a09.explainOrder', { list: joinMsgs(order.map((i) => frac(i.n, i.d))) }),
      };
    },
    diagnose: (q, r) => {
      const s = sceneOf(q, 'bars');
      const back = q.answer.kind === 'order' && r.kind === 'order' && r.value.join() === [...q.answer.value].reverse().join();
      return !s || !back ? 'other' : s.kind === 'sameBottom' ? 'reversed-order' : 'bigger-bottom';
    },
  },
  {
    id: 'a09-p-line', category: 'A09', stage: 'practise', subskill: 'A09.line', source: 'extension',
    title: 'Send the bee to a fraction on the way from 0 to 1',
    generate: (rng) => {
      // one time in four the path has smaller steps than the fraction, so two or more steps make one part
      const [n, d, steps] = rng.bool(0.25)
        ? rng.pick([[1, 2, 4], [1, 2, 6], [1, 2, 8], [1, 3, 6], [2, 3, 6], [1, 4, 8], [3, 4, 8], [1, 2, 10], [1, 5, 10], [3, 5, 10]])
        : (() => { const parts = rng.pick([3, 4, 5, 6, 8, 10]); return [rng.int(1, parts - 1), parts, parts]; })();
      const at = (n * steps) / d;
      return {
        prompt: msg('a09.fly', { steps, f: frac(n, d) }), plain: msg('a09.flyPlain', { steps, f: frac(n, d) }),
        scene: { type: 'path', steps, n, d, mode: 'fly' },
        answer: { kind: 'number', byScene: true, value: at, min: 0, max: 12 },
        hints: [steps === d ? msg('hint.a09.stepIs', { f: frac(1, steps) }) : msg('hint.a09.smallSteps', { k: steps / d, f: frac(1, d) }), msg('hint.a09.countFromHive')],
        explain: msg('a09.explainFly', { f: frac(n, d), at, steps }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const s = sceneOf(q, 'path'); if (!s || q.answer.kind !== 'number') return null; const v = responseNumber(r); return v === s.steps - q.answer.value && v !== q.answer.value ? 'other-end' : diagnoseNumber(q.answer.value, r); },
  },
  {
    id: 'a09-p-lineRead', category: 'A09', stage: 'practise', subskill: 'A09.line', source: 'extension',
    title: 'How much of the way has the bee flown?',
    generate: (rng) => {
      const d = rng.pick([3, 4, 5, 6, 8, 10]);
      const m = rng.int(1, d - 1);
      return {
        prompt: msg('a09.where'),
        scene: { type: 'path', steps: d, n: m, d, mode: 'read' },
        answer: fracChoice(rng, [m, d], ([[m, d + 1], [d - m, d], [m + 1, d], [m, d - 1]] as Frac[]).filter(([a, b]) => a >= 1 && a < b)),
        hints: [msg('hint.a09.stepsNotMarks'), msg('hint.a09.beeSteps')],
        explain: msg('a09.explainWhere', { m, d, f: frac(m, d) }),
        plainPicture: true,
      };
    },
    diagnose: (q, r) => { const s = sceneOf(q, 'path'); const g = given(r); return !s || !g ? 'other' : is(g, s.n, s.d + 1) ? 'part-not-whole' : is(g, s.d - s.n, s.d) ? 'other-end' : 'other'; },
  },
  // ---- Apply ----
  {
    id: 'a09-a-sum', category: 'A09', stage: 'apply', subskill: 'A09.add', source: 'observed',
    title: 'Add fractions with the same bottom number: 2/7 + 3/7',
    generate: (rng) => {
      const d = rng.pick([5, 6, 7, 8, 9, 10, 11, 12]);
      const s = rng.pick(range(2, d - 1).filter((x) => gcd(x, d) === 1));
      const a = rng.int(1, s - 1);
      return {
        prompt: msg('a09.sum', { a: frac(a, d), b: frac(s - a, d) }),
        scene: { type: 'parts', shape: 'bar', d, groups: [a, s - a], mode: 'tool' },
        answer: fracFields(s, d),
        hints: sumHints(a, s - a),
        explain: msg('a09.explainSum', { a: frac(a, d), b: frac(s - a, d), c: frac(s, d) }),
      };
    },
    diagnose: addDiag,
  },
  {
    id: 'a09-a-add', category: 'A09', stage: 'apply', subskill: 'A09.add', source: 'observed',
    title: 'Fraction stories: two parts of the same whole',
    generate: (rng) => {
      const d = rng.int(5, 12);
      const a = rng.int(1, d - 3);
      const b = rng.pick(range(1, d - 1 - a).filter((x) => x !== a));
      const story = rng.pick(['fence', 'cake', 'way', 'bed', 'pizza'] as const);
      return {
        prompt: msg(`a09.add.${story}`, { d, a: frac(a, d), b: frac(b, d) }),
        scene: { type: 'parts', shape: story === 'cake' || story === 'pizza' ? 'circle' : 'bar', d, groups: [a, b], mode: 'tool' },
        // the bottom numbers added too, one part alone, the two taken from each other
        answer: fracChoice(rng, [a + b, d], ([[a + b, 2 * d], [Math.max(a, b), d], [Math.abs(a - b), d], [a + b + 1, d]] as Frac[]).filter(([x, y]) => x < y)),
        hints: sumHints(a, b),
        explain: msg('a09.explainSum', { a: frac(a, d), b: frac(b, d), c: frac(a + b, d) }),
      };
    },
    diagnose: addDiag,
  },
  {
    id: 'a09-a-three', category: 'A09', stage: 'apply', subskill: 'A09.add', source: 'observed',
    title: 'Three parts, and one is twice as much as another',
    generate: (rng) => {
      const d = rng.pick([8, 9, 10, 11, 11, 12]);
      const a = rng.int(1, Math.floor((d - 2) / 3));
      const fits = range(1, d - 1 - 3 * a).filter((x) => x !== a && x !== 2 * a);
      if (!fits.length) throw new Error('re-roll'); // the registry re-rolls
      const c = rng.pick(fits);
      const sum = 3 * a + c;
      return {
        prompt: msg(`a09.three.${rng.pick(['wall', 'book', 'field'])}`, { a: frac(a, d), c: frac(c, d) }),
        scene: { type: 'parts', shape: 'bar', d, groups: [a, 2 * a, c], mode: 'tool' },
        // the doubled part alone, the doubling forgotten, and one part more
        answer: fracChoice(rng, [sum, d], ([[2 * a, d], [2 * a + c, d], [sum + 1, d], [sum - 1, d]] as Frac[]).filter(([x, y]) => x >= 1 && x < y)),
        hints: [msg('hint.a09.twice', { f: frac(a, d) }), msg('hint.a09.addTops3')],
        explain: msg('a09.explainThree', { a: frac(a, d), b: frac(2 * a, d), c: frac(c, d), t: frac(sum, d) }),
      };
    },
    diagnose: addDiag,
  },
  {
    id: 'a09-a-left', category: 'A09', stage: 'apply', subskill: 'A09.left', source: 'observed',
    title: 'Some parts are gone: what fraction is left?',
    generate: (rng) => {
      const d = rng.pick([4, 5, 6, 8, 8, 10, 12]);
      const n = rng.pick(range(1, d - 1).filter((k) => k * 2 !== d));
      const shape = shapeFor(rng, d);
      const k = d - n;
      return {
        prompt: msg(`a09.left.${shape}`), plain: msg('a09.leftPlain'),
        scene: { type: 'parts', shape, d, groups: [n], mode: 'show', used: true, start: rng.int(0, d - 1) },
        answer: fracChoice(rng, [k, d], ([[n, d], [k + 1, d], [k - 1, d], [k, n]] as Frac[]).filter(([a, b]) => a >= 1 && a < b)),
        hints: [msg('hint.a09.countAllGone'), msg('hint.a09.countLeft')],
        explain: msg('a09.explainLeft', { k, d, f: frac(k, d) }),
        plainPicture: true,
      };
    },
    diagnose: pictureDiag,
  },
  {
    id: 'a09-a-rest', category: 'A09', stage: 'apply', subskill: 'A09.left', source: 'observed',
    title: 'From one whole: the jar is 3/8 full, how much is empty?',
    generate: (rng) => {
      const d = rng.pick([4, 5, 6, 7, 8, 9, 10, 12]);
      const n = rng.pick(range(1, d - 1).filter((k) => gcd(d - k, d) === 1 && k * 2 !== d));
      const story = rng.pick(['jar', 'way', 'book', 'wall'] as const);
      return {
        prompt: msg(`a09.rest.${story}`, { f: frac(n, d) }),
        scene: { type: 'parts', shape: story === 'jar' ? 'jar' : 'bar', d, groups: [n], mode: 'show' },
        answer: fracFields(d - n, d),
        hints: [msg('hint.a09.wholeIs', { w: frac(d, d) }), msg('hint.a09.takeTops', { d, n })],
        explain: msg('a09.explainRest', { w: frac(d, d), f: frac(n, d), r: frac(d - n, d) }),
      };
    },
    diagnose: pictureDiag,
  },
  {
    id: 'a09-a-set', category: 'A09', stage: 'apply', subskill: 'A09.ofSet', source: 'observed',
    title: 'Colour a fraction of many tiles: three quarters of 12',
    generate: (rng) => {
      const d = rng.pick([2, 3, 4, 4, 5, 6, 8]);
      const n = d === 2 || rng.bool(0.25) ? 1 : rng.int(2, d - 1);
      const per = rng.int(2, d >= 6 ? 3 : 4);
      const total = d * per;
      return {
        prompt: msg('a09.set', { name: fracName(n, d), total }), plain: msg('a09.setPlain', { f: frac(n, d), total }),
        scene: { type: 'set', total, cols: rowsFor(d, per), n, d, mode: 'shade' },
        answer: { kind: 'number', byScene: true, value: n * per, min: 0, max: 24 },
        hints: setHints(total, d, n),
        explain: msg('a09.explainSet', { total, d, per, n, v: n * per }),
        plainPicture: true,
      };
    },
    diagnose: setDiag,
  },
  {
    id: 'a09-a-parts', category: 'A09', stage: 'apply', subskill: 'A09.ofSet', source: 'observed',
    title: 'How many small parts show the fraction?',
    generate: (rng) => {
      const [total, bottoms] = rng.pick([[8, [2, 4]], [12, [2, 3, 4, 6]], [16, [2, 4, 8]], [10, [2, 5]], [12, [3, 4, 6]], [16, [4, 8]]] as [number, number[]][]);
      const d = rng.pick(bottoms);
      const n = d === 2 ? 1 : rng.int(2, d - 1);
      const per = total / d;
      const v = n * per;
      return {
        prompt: msg('a09.howMany', { total, f: frac(n, d) }),
        scene: { type: 'set', total, cols: rowsFor(d, per), n, d, mode: 'count' },
        answer: numberChoice(rng, v, [total, total - v, v + per, v - per, n, d].filter((x) => x > 0)),
        hints: setHints(total, d, n),
        explain: msg('a09.explainSet', { total, d, per, n, v }),
        plainPicture: true,
      };
    },
    diagnose: setDiag,
  },
  {
    id: 'a09-a-share', category: 'A09', stage: 'apply', subskill: 'A09.ofNumber', source: 'extension',
    title: 'Share onto plates: one quarter of 20',
    generate: (rng) => {
      const d = rng.pick([2, 3, 4, 4, 5, 6]);
      const per = rng.int(2, d <= 3 ? 8 : 5);
      const total = d * per;
      if (per === d) throw new Error('the answer would be in the story'); // the registry re-rolls
      const item = rng.pick(TREAT_IDS);
      return {
        prompt: msg(`a09.share.${item}`, { total, d, f: frac(1, d) }), plain: msg('a09.ofPlain', { f: frac(1, d), total }),
        scene: { type: 'plates', total, plates: d, take: 1, item },
        answer: { kind: 'number', value: per, min: 0, max: 40 },
        hints: [msg('hint.a09.dealRound', { d }), msg('hint.a09.onePlate')],
        explain: msg('a09.explainShare', { total, d, per, f: frac(1, d) }),
      };
    },
    diagnose: platesDiag,
  },
  {
    id: 'a09-a-several', category: 'A09', stage: 'apply', subskill: 'A09.ofNumber', source: 'extension',
    title: 'Several shares: three quarters of 12',
    generate: (rng) => {
      const d = rng.pick([3, 4, 4, 5, 6, 8]);
      const n = rng.int(2, d - 1);
      const per = rng.int(2, d >= 6 ? 3 : 5);
      const total = d * per;
      if (n * per === d) throw new Error('the answer would be in the story'); // the registry re-rolls
      const item = rng.pick(TREAT_IDS);
      return {
        prompt: msg(`a09.several.${item}`, { total, d, n, f: frac(n, d) }), plain: msg('a09.ofPlain', { f: frac(n, d), total }),
        scene: { type: 'plates', total, plates: d, take: n, item },
        answer: { kind: 'number', value: n * per, min: 0, max: 40 },
        hints: [msg('hint.a09.onePlateFirst', { f: frac(1, d), total }), msg('hint.a09.thenPlates', { n })],
        explain: msg('a09.explainSeveral', { per, n, v: n * per, f: frac(n, d), total }),
      };
    },
    diagnose: platesDiag,
  },
];
