import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateQuestion, getTemplate, templatesFor } from '../../src/engine/registry';
import { validateQuestion } from '../../src/engine/validate';
import { SceneView, handsBusy } from '../../src/activities/SceneView';
import { SOLUTION } from '../../src/activities/sceneTypes';
import { hasKey, keysOf, t } from '../../src/i18n/i18n';
import { fractionName } from '../../src/i18n/numberNames';
import { advanceFlightRun } from '../../src/flight/advance';
import { PAPER_TOPICS } from '../../src/mock/challenge';
import { sheetOptions } from '../../src/mock/sheet';
import type { Msg, QuestionInstance, Response } from '../../src/engine/types';

/**
 * Chapter A09 worked out again the way a grown-up would: from the English words, or by counting the parts
 * that are drawn. The number words and the names of the parts are typed in here, not taken from the app.
 */
type F = [n: number, d: number];
const many = (id: string, n = 200): QuestionInstance[] => Array.from({ length: n }, (_, i) => generateQuestion(id, i * 41 + 3));
const en = (m: Msg) => t(m, 'en');
const NUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const PART: Record<string, number> = { half: 2, halves: 2, third: 3, thirds: 3, quarter: 4, quarters: 4, fifth: 5, fifths: 5, sixth: 6, sixths: 6, seventh: 7, sevenths: 7, eighth: 8, eighths: 8, ninth: 9, ninths: 9, tenth: 10, tenths: 10, eleventh: 11, elevenths: 11, twelfth: 12, twelfths: 12 };
/** A fraction said in words: "three quarters". */
const named = (s: string): F | null => { const m = new RegExp(`\\b(${Object.keys(NUM).join('|')}) (${Object.keys(PART).join('|')})\\b`).exec(s); return m ? [NUM[m[1]], PART[m[2]]] : null; };
/** Every fraction written with numbers in a text. */
const written = (s: string): F[] => [...s.matchAll(/(\d+)\/(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const same = (a: F, b: F) => a[0] * b[1] === b[0] * a[1];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** The answer as a fraction: typed top over bottom, or the chosen label. */
function said(q: QuestionInstance): F {
  const a = q.answer;
  if (a.kind === 'fields') { expect(a.fields.map((f) => en(f.label))).toEqual(['top number', 'bottom number']); return [a.fields[0].value, a.fields[1].value]; }
  if (a.kind !== 'choice') throw new Error(q.templateId);
  const label = en(a.options.find((o) => o.id === a.value)!.label);
  return written(label)[0] ?? named(label)!;
}
const choices = (q: QuestionInstance): F[] => (q.answer.kind === 'choice' ? q.answer.options.map((o) => written(en(o.label))[0] ?? named(en(o.label))).filter((f): f is F => !!f) : []);
const draw = (q: QuestionInstance, reveal = 0, interactive = false) => renderToStaticMarkup(createElement(SceneView, { q, work: {}, setWork: () => undefined, response: undefined, setResponse: () => undefined, interactive, reveal, bw: !interactive } as never));
const count = (html: string, cls: string) => (html.match(new RegExp(`class="${cls}"`, 'g')) ?? []).length;
/** What is drawn: all the parts, the coloured ones, and the ones with a cross. */
const drawn = (html: string) => ({ all: (html.match(/class="part[ "]/g) ?? []).length, on: count(html, 'part on'), gone: count(html, 'cross') });

describe('fraction names', () => {
  it('English: halves and quarters have their own words, and one of them is singular', () => {
    expect([[1, 2], [2, 2], [1, 3], [1, 4], [3, 4], [2, 5], [5, 8], [7, 9], [11, 12]].map(([n, d]) => fractionName(n, d, 'en'))).toEqual(
      ['one half', 'two halves', 'one third', 'one quarter', 'three quarters', 'two fifths', 'five eighths', 'seven ninths', 'eleven twelfths']);
  });
  it('Tamil: அரை, கால், முக்கால், and "of five, two shares" for the rest', () => {
    expect([[1, 2], [1, 4], [3, 4], [1, 3], [2, 5], [2, 4], [7, 10]].map(([n, d]) => fractionName(n, d, 'ta'))).toEqual(
      ['அரை', 'கால்', 'முக்கால்', 'மூன்றில் ஒரு பங்கு', 'ஐந்தில் இரண்டு பங்கு', 'நான்கில் இரண்டு பங்கு', 'பத்தில் ஏழு பங்கு']);
  });
  it('every name is different, and every English name reads back to its fraction', () => {
    for (const lang of ['en', 'ta'] as const) {
      const names = new Set<string>();
      for (let d = 2; d <= 12; d++) for (let n = 1; n <= 12; n++) names.add(fractionName(n, d, lang));
      expect(names.size).toBe(11 * 12);
    }
    for (let d = 2; d <= 12; d++) for (let n = 1; n <= 12; n++) expect(named(fractionName(n, d, 'en'))).toEqual([n, d]);
  });
  it('a fraction is read out in words, never as "three slash eight"', async () => {
    const { sayFractions } = await import('../../src/audio/speech');
    expect(sayFractions('Add: 2/7 + 3/7', 'en')).toBe('Add: two sevenths + three sevenths');
    expect(sayFractions('What is 3/4 of 12?', 'en')).toBe('What is three quarters of 12?');
    expect(sayFractions('12-இல் 3/4 எவ்வளவு?', 'ta')).toBe('12-இல் முக்கால் எவ்வளவு?');
    expect(sayFractions('7/20 and 5 mangoes', 'en')).toBe('7/20 and 5 mangoes');
  });
});

describe('fair shares and pictures', () => {
  it('the name of one share comes from the number of friends', () => {
    for (const q of many('a09-e-cut')) {
      const d = Number(/^(\d+) friends/.exec(en(q.prompt))![1]);
      expect(said(q)).toEqual([1, d]);
      expect(Number(/into (\d+) equal parts/.exec(en(q.plain!))![1])).toBe(d);
      expect(choices(q)).toHaveLength(4);
    }
  });
  it('exactly one picture is cut into equal parts, and the others are clearly not', () => {
    for (const q of many('a09-e-fair')) {
      if (q.scene.type !== 'figures' || q.answer.kind !== 'choice') throw new Error();
      const fair = q.scene.items.filter((i) => !i.weights || new Set(i.weights).size === 1);
      expect(fair.map((i) => i.id)).toEqual([q.answer.value]);
      for (const i of q.scene.items) if (i.weights) { expect(i.weights).toHaveLength(i.d); expect(Math.max(...i.weights) / Math.min(...i.weights)).toBeGreaterThanOrEqual(1.6); }
      expect(en(q.explain)).toContain(`picture ${'ABCD'[q.scene.items.findIndex((i) => i.id === fair[0].id)]} `);
      expect(q.scene.fade).not.toContain(q.answer.value);
    }
  });
  it('what is asked is what is drawn: coloured, not coloured, and left', () => {
    for (const id of ['a09-e-read', 'a09-p-shaded', 'a09-p-unshaded', 'a09-a-left']) for (const q of many(id)) {
      const { all, on, gone } = drawn(draw(q));
      const text = en(q.prompt);
      const want: F = /left\?/.test(text) ? [all - gone, all] : /not coloured/.test(text) ? [all - on, all] : [on, all];
      expect(said(q), `${id} ${text}`).toEqual(want);
      expect(/left\?/.test(text) ? on : gone).toBe(0);
      // the other part of the picture is always offered when there is a choice
      if (q.answer.kind === 'choice' && id !== 'a09-e-read') expect(choices(q).some((f) => f[0] === all - want[0] && f[1] === all), text).toBe(true);
    }
  });
  it('a picture to colour starts empty, and its solution has the right number of parts', () => {
    for (const q of many('a09-e-shade', 80)) {
      const f = named(en(q.prompt))!;
      expect(drawn(draw(q))).toMatchObject({ all: f[1], on: 0 });
      expect(drawn(draw(q, SOLUTION))).toMatchObject({ all: f[1], on: f[0] });
      expect(q.answer).toMatchObject({ kind: 'number', value: f[0] });
      expect(written(en(q.plain!))[0]).toEqual(f);
    }
  });
  it('exactly one picture shows the fraction that is named', () => {
    for (const q of many('a09-e-pick')) {
      if (q.scene.type !== 'figures' || q.answer.kind !== 'choice') throw new Error();
      const f = named(en(q.prompt))!;
      const figures = draw(q).split('<svg').slice(1).map(drawn);
      expect(figures).toHaveLength(4);
      const fits = figures.map((x, i) => (same([x.on, x.all], f) ? q.scene.type === 'figures' && q.scene.items[i].id : null)).filter(Boolean);
      expect(fits, en(q.prompt)).toEqual([q.answer.value]);
    }
  });
  it('pieces told in words: the part that is asked for over all the pieces', () => {
    for (const q of many('a09-p-used')) {
      const [d, n] = (en(q.prompt).match(/\d+/g) ?? []).map(Number);
      expect(said(q)).toEqual([n, d]);
      expect(choices(q).some((f) => f[0] === d - n && f[1] === d)).toBe(true);
    }
  });
});

describe('words and numbers', () => {
  it('a name is written with the right two numbers, and a fraction is said with the right name', () => {
    for (const id of ['a09-e-words', 'a09-p-write']) for (const q of many(id)) expect(said(q), en(q.prompt)).toEqual(named(en(q.prompt)));
    for (const id of ['a09-e-say', 'a09-p-name']) for (const q of many(id)) {
      const f = written(en(q.plain!))[0];
      expect(said(q)).toEqual(f);
      if (q.answer.kind !== 'choice') throw new Error();
      // the two numbers read out one after the other are always among the choices, and are wrong
      const labels = q.answer.options.map((o) => en(o.label));
      expect(labels.filter((l) => !named(l))).toHaveLength(1);
      expect(labels.filter((l) => named(l) && same(named(l)!, f))).toHaveLength(1);
    }
  });
  it('numerator on top, denominator underneath, also when the top number is the bigger one', () => {
    let big = 0;
    for (const q of many('a09-p-top')) {
      const [n, d] = written(en(q.plain!))[0];
      const want = /numerator/.test(en(q.prompt)) ? n : d;
      if (q.answer.kind !== 'choice') throw new Error();
      expect(q.answer.value).toBe(`n${want}`);
      expect(q.answer.options.map((o) => o.id)).toContain(`n${want === n ? d : n}`);
      if (n > d) big++;
    }
    expect(big).toBeGreaterThan(10);
    for (const q of many('a09-p-build')) {
      const text = en(q.prompt);
      expect(said(q)).toEqual([Number(/numerator is (\d+)/.exec(text)![1]), Number(/denominator is (\d+)/.exec(text)![1])]);
    }
  });
});

describe('comparing and the way from 0 to 1', () => {
  it('the bigger piece is the bigger number, and "the same" is only right when they are', () => {
    const seen = new Set<string>();
    for (const q of many('a09-p-bigger', 300)) {
      const [a, b] = written(en(q.plain!));
      if (q.answer.kind !== 'choice') throw new Error();
      const want = a[0] / a[1] === b[0] / b[1] ? 'same' : a[0] / a[1] > b[0] / b[1] ? 'a' : 'b';
      expect(q.answer.value, en(q.plain!)).toBe(want);
      seen.add(want);
      // whole-number thinking picks the bigger bottom number: that slip is recognised
      if (a[0] === b[0] && want !== 'same') expect(getTemplate(q.templateId).diagnose!(q, { kind: 'choice', value: want === 'a' ? 'b' : 'a' })).toBe('bigger-bottom');
    }
    expect([...seen].sort()).toEqual(['a', 'b', 'same']);
  });
  it('fractions are put in their true order, in the direction asked for', () => {
    for (const q of many('a09-p-order')) {
      if (q.answer.kind !== 'order') throw new Error();
      const { items, value } = q.answer;
      const v = value.map((id) => written(en(items.find((i) => i.id === id)!.label))[0]).map(([n, d]) => n / d);
      const up = /smallest first/.test(en(q.prompt));
      expect(v, en(q.prompt)).toEqual([...v].sort((x, y) => (up ? x - y : y - x)));
      expect(new Set(v).size).toBe(v.length);
    }
  });
  it('the bee lands on the right mark, also when the path has smaller steps than the fraction', () => {
    let finer = 0;
    for (const q of many('a09-p-line')) {
      const steps = Number(/(\d+) equal steps/.exec(en(q.plain!))![1]);
      const [n, d] = written(en(q.plain!))[0];
      expect(q.answer).toMatchObject({ kind: 'number', value: (steps * n) / d });
      if (steps !== d) finer++;
      expect(draw(q, SOLUTION)).toContain(`data-at="${(steps * n) / d}"`);
    }
    expect(finer).toBeGreaterThan(20);
    for (const q of many('a09-p-lineRead')) {
      const html = draw(q);
      const steps = (html.match(/<line /g) ?? []).length - 2; // the line itself, and one mark more than there are steps
      expect(said(q)).toEqual([Number(/data-at="(\d+)"/.exec(html)![1]), steps]);
    }
  });
});

describe('adding, and what is left of a whole', () => {
  it('only the top numbers are added, and the sum stays under one whole', () => {
    for (const id of ['a09-a-sum', 'a09-a-add']) for (const q of many(id)) {
      const [a, b] = written(en(q.prompt));
      expect(a[1]).toBe(b[1]);
      expect(said(q), en(q.prompt)).toEqual([a[0] + b[0], a[1]]);
      expect(a[0] + b[0]).toBeLessThan(a[1]);
      // the bottom numbers added too: offered in every story, and named when it is chosen or typed
      const slip: Response = q.answer.kind === 'choice' ? { kind: 'choice', value: `f${a[0] + b[0]}_${a[1] * 2}` } : { kind: 'fields', values: { n: a[0] + b[0], d: a[1] * 2 } };
      if (q.answer.kind === 'choice') expect(q.answer.options.map((o) => o.id)).toContain((slip as { value: string }).value);
      expect(getTemplate(id).diagnose!(q, slip)).toBe('bottoms-added');
    }
  });
  it('"twice as much" is taken two times, and forgetting it is one of the choices', () => {
    for (const q of many('a09-a-three')) {
      const [a, c] = written(en(q.prompt));
      expect(en(q.prompt)).toMatch(/twice as much/);
      expect(said(q)).toEqual([3 * a[0] + c[0], a[1]]);
      expect(3 * a[0] + c[0]).toBeLessThan(a[1]);
      expect(choices(q).some((f) => f[0] === 2 * a[0] + c[0] && f[1] === a[1])).toBe(true);
    }
  });
  it('what is left is one whole less the part that is told', () => {
    for (const q of many('a09-a-rest')) {
      const [n, d] = written(en(q.prompt))[0];
      expect(said(q)).toEqual([d - n, d]);
      expect(en(q.explain)).toContain(`${d}/${d} − ${n}/${d} = ${d - n}/${d}`);
    }
  });
});

describe('a fraction of many', () => {
  it('tiles, small parts and treats: share into as many groups as the bottom number, take as many as the top', () => {
    for (const id of ['a09-a-set', 'a09-a-parts', 'a09-a-share', 'a09-a-several']) for (const q of many(id)) {
      const text = en(q.plain ?? q.prompt);
      const [n, d] = written(text)[0];
      const total = Number(/(?:of the |of |has )(\d+)(?: tiles| small parts|\?)/.exec(text)![1]);
      const want = (total / d) * n;
      expect(Number.isInteger(total / d), text).toBe(true);
      expect(q.answer.kind === 'number' ? q.answer.value : q.answer.kind === 'choice' ? Number(q.answer.value.slice(1)) : NaN, text).toBe(want);
      // the answer is never printed in the question
      expect((text.match(/\d+/g) ?? []).map(Number).filter((x) => x === want && id !== 'a09-a-set' && id !== 'a09-a-parts')).toEqual([]);
    }
  });
  it('the tiles are drawn in whole groups, and the solution colours the right number', () => {
    for (const id of ['a09-a-set', 'a09-a-parts']) for (const q of many(id, 80)) {
      if (q.scene.type !== 'set') throw new Error();
      const { total, cols, d, n } = q.scene;
      expect([total % cols, cols % (total / d)]).toEqual([0, 0]);
      expect(count(draw(q), 'cell ')).toBe(total);
      expect(count(draw(q, SOLUTION), 'cell on')).toBe((total / d) * n);
    }
  });
  it('the keypad waits until every treat is on a plate', () => {
    const q = generateQuestion('a09-a-share', 5);
    if (q.scene.type !== 'plates') throw new Error();
    const rounds = q.scene.total / q.scene.plates;
    expect([handsBusy(q, {}), handsBusy(q, { rounds: rounds - 1 }), handsBusy(q, { rounds })]).toEqual([true, true, false]);
  });
});

describe('what the child did stays on the screen after the answer is checked', () => {
  const after = (q: QuestionInstance, work: Record<string, unknown>) => renderToStaticMarkup(createElement(SceneView, { q, work, setWork: () => undefined, response: undefined, setResponse: () => undefined, interactive: false, reveal: 0 } as never));
  it('coloured parts, coloured tiles, the bee on its mark, and the treats on the plates', () => {
    const shade = generateQuestion('a09-e-shade', 3);
    expect(count(after(shade, { on: [0] }), 'part on')).toBe(1);
    expect(after(shade, { on: [0] })).not.toContain('role="button"');
    const set = generateQuestion('a09-a-set', 3);
    expect(count(after(set, { on: [0, 1, 2] }), 'cell on')).toBe(3);
    const way = generateQuestion('a09-p-line', 3);
    expect(after(way, { at: 2 })).toContain('data-at="2"');
    const share = generateQuestion('a09-a-share', 5);
    expect(after(share, { rounds: 2 })).toContain('data-rounds="2"');
    const sum = generateQuestion('a09-a-sum', 3);
    expect(count(after(sum, { on: [1, 2] }), 'part on')).toBe(2);
  });
});

describe('rules of the chapter', () => {
  const all = templatesFor('A09');
  it('27 question types; a typed fraction has only one right way of being written', () => {
    expect(all).toHaveLength(27);
    for (const tpl of all) for (const q of many(tpl.id, 120)) {
      expect(validateQuestion(q), tpl.id).toEqual([]);
      if (q.answer.kind === 'fields' && q.scene.type !== 'frac') { const [n, d] = said(q); expect(gcd(n, d), `${tpl.id} ${n}/${d}`).toBe(1); }
    }
  });
  it('no two choices are the same amount, and every choice is a real fraction', () => {
    // the two bars of a comparison may be the same amount: then "the same" is the right choice
    for (const tpl of all.filter((x) => x.id !== 'a09-p-bigger')) for (const q of many(tpl.id, 120)) {
      const fs = choices(q);
      for (const [i, f] of fs.entries()) {
        expect(f[0] >= 1 && f[1] >= 1, `${tpl.id} ${f}`).toBe(true);
        for (const g of fs.slice(i + 1)) expect(same(f, g), `${tpl.id}: ${f} and ${g}`).toBe(false);
      }
    }
  });
  it('every sentence exists in both languages, and a worksheet never asks for a tap', () => {
    for (const tpl of all) for (const q of many(tpl.id, 40)) for (const lang of ['en', 'ta'] as const) {
      const options = q.answer.kind === 'choice' ? q.answer.options.map((o) => o.label) : q.answer.kind === 'order' ? q.answer.items.map((o) => o.label) : q.answer.kind === 'fields' ? q.answer.fields.map((f) => f.label) : [];
      for (const m of [q.prompt, q.plain ?? q.prompt, q.explain, ...q.hints, ...options]) {
        for (const k of keysOf(m)) expect(hasKey(k, lang), `${tpl.id} ${k} ${lang}`).toBe(true);
        expect(t(m, lang), tpl.id).not.toMatch(/\{|\}|undefined|NaN/);
      }
      expect(t(q.plain ?? q.prompt, lang), tpl.id).not.toMatch(/\btap\b|தொடு/i);
    }
  });
  it('every scene has its words in both languages, in every state', () => {
    for (const tpl of all) for (const [interactive, reveal] of [[true, 0], [true, 1], [true, 2], [false, 0], [false, SOLUTION]] as const) {
      const html = draw(generateQuestion(tpl.id, 11), reveal, interactive);
      expect(html, tpl.id).not.toMatch(/NaN|undefined|\{\w+\}|(parts|cut|bars|path|set|plates|frac)\.[a-z]+[A-Za-z]*</);
    }
  });
  it('on paper a fraction is printed with a slash, and the model paper has its fraction question', () => {
    const q = generateQuestion('a09-e-read', 3, 'plain');
    if (q.answer.kind !== 'choice') throw new Error();
    expect(sheetOptions(q.answer, 'en')).toMatch(/^a\) \d+\/\d+ {4}b\) \d+\/\d+ {4}c\) \d+\/\d+ {4}d\) \d+\/\d+$/);
    expect(PAPER_TOPICS.find((x) => x.topic === 'fractions')).toMatchObject({ weight: 1 });
    expect(PAPER_TOPICS.reduce((s, x) => s + x.weight, 0)).toBe(100);
    for (const id of PAPER_TOPICS.find((x) => x.topic === 'fractions')!.templates) expect(generateQuestion(id, 1).answer.kind).toBe('choice');
  });
});

describe('Bee Flight at the bakery', () => {
  it('every gate is worked out again from the words', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 300; seed++) for (const q of advanceFlightRun('a9', seed)) {
      const text = t(q.prompt, 'en');
      const ans = (q.choices.find((c) => c.correct)!.visual as { n: number }).n;
      const f = written(text)[0] ?? named(text)!;
      seen.add(q.skill);
      if (q.skill === 'wholeParts') expect(ans, text).toBe(f[1]);
      else if (q.skill === 'topOrBottom') expect(ans, text).toBe(/numerator/.test(text) ? f[0] : f[1]);
      else if (q.skill === 'restParts') expect(ans, text).toBe(f[1] - f[0]);
      else expect(ans, text).toBe((Number(/of (\d+)\?/.exec(text)![1]) / f[1]) * f[0]);
    }
    expect(seen.size).toBe(5);
  });
});
