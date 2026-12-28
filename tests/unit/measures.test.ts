import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateQuestion, templatesFor } from '../../src/engine/registry';
import { SceneView, handsBusy } from '../../src/activities/SceneView';
import { t } from '../../src/i18n/i18n';
import { advanceFlightRun } from '../../src/flight/advance';
import type { Msg, QuestionInstance } from '../../src/engine/types';

/**
 * Chapter A08 worked out again the way a grown-up would: from the English words, or by reading the picture,
 * with the unit facts and the sizes of things typed in here.
 */
const many = (id: string, n = 200): QuestionInstance[] => Array.from({ length: n }, (_, i) => generateQuestion(id, i * 41 + 3));
const en = (m: Msg) => t(m, 'en').replace(/\u00a0/g, ' ');
const FACT: Record<string, [kind: string, small: number]> = { mm: ['len', 0.1], cm: ['len', 1], m: ['len', 100], km: ['len', 100_000], g: ['wt', 1], kg: ['wt', 1000], mL: ['cap', 1], L: ['cap', 1000] };
/** Every measure written in a text, in cm, g or mL. "3 kg 250 g" is one measure; "3 kg and 250 g" is two. */
function read(text: string): number[] {
  const out: number[] = [];
  const one = '(\\d+) (km|kg|cm|mL|m|g|L)(?![A-Za-z])';
  for (const m of text.matchAll(new RegExp(`${one}(?: ${one})?`, 'g'))) out.push(Number(m[1]) * FACT[m[2]][1] + (m[3] ? Number(m[3]) * FACT[m[4]][1] : 0));
  return out;
}
const say = (q: QuestionInstance): string => {
  const a = q.answer;
  if (a.kind === 'choice') return en(a.options.find((o) => o.id === a.value)!.label);
  if (a.kind === 'fields') return a.fields.map((f) => `${f.value} ${en(f.label!)}`).join(' ');
  return a.kind === 'number' ? String(a.value) : '';
};
/** The answer in the smallest unit of its kind. */
const worth = (q: QuestionInstance): number => { const v = read(say(q)); if (v.length !== 1) throw new Error(`${q.templateId}: ${say(q)}`); return v[0]; };
const numbers = (s: string) => (s.match(/\d+/g) ?? []).map(Number);

const SIZE: Record<string, [lo: number, hi: number]> = {
  'a key': [3, 9], 'a pencil': [10, 20], 'a banana': [12, 25], 'a bed': [170, 220], 'a door': [180, 230], 'a bus': [800, 1400], 'a coconut tree': [1000, 3000], 'the next big city': [2_000_000, 50_000_000], 'the next village': [100_000, 2_000_000],
  'a leaf': [0.1, 5], 'an egg': [40, 75], 'a mango': [150, 500], 'a school bag': [1500, 5000], 'a cat': [2500, 7000], 'a bicycle': [9000, 20_000], 'a cow': [250_000, 800_000],
  'a teaspoon': [4, 6], 'a teacup': [80, 250], 'a drinking glass': [150, 400], 'a cooking pot': [2000, 10_000], 'a bucket': [8000, 20_000], 'a bathtub': [100_000, 300_000],
};
const ORDER = [['an ant', 'a key', 'a pencil', 'a banana', 'a bed', 'a bus', 'a train'], ['a leaf', 'an egg', 'a mango', 'a school bag', 'a cat', 'a bicycle', 'a cow', 'a railway engine'], ['a teaspoon', 'a teacup', 'a drinking glass', 'a cooking pot', 'a bucket', 'a bathtub', 'a swimming pool']];

describe('sizes everybody knows', () => {
  it('the right measure is true of the thing, and no other choice is', () => {
    for (const q of many('a08-e-unit')) {
      const thing = Object.keys(SIZE).filter((k) => en(q.prompt).includes(k)).sort((a, b) => b.length - a.length)[0];
      const [lo, hi] = SIZE[thing];
      const kind = /heavy/.test(en(q.prompt)) ? 'wt' : /water/.test(en(q.prompt)) ? 'cap' : 'len';
      if (q.answer.kind !== 'choice') throw new Error();
      for (const o of q.answer.options) {
        const label = en(o.label);
        const fits = FACT[label.split(' ')[1]][0] === kind && read(label)[0] >= lo && read(label)[0] <= hi;
        expect(fits, `${thing}: ${label}`).toBe(o.id === q.answer.value);
      }
    }
  });
  it('things are put in their true order, in the direction asked for', () => {
    for (const q of many('a08-e-sizes')) {
      if (q.answer.kind !== 'order') throw new Error();
      const { items, value } = q.answer;
      const names = value.map((id) => en(items.find((i) => i.id === id)!.label));
      const row = ORDER.find((o) => names.every((n) => o.includes(n)))!;
      const places = names.map((n) => row.indexOf(n));
      const up = /from the (shortest|lightest|least)/.test(en(q.prompt));
      expect(places, en(q.prompt)).toEqual([...places].sort((a, b) => (up ? a - b : b - a)));
    }
  });
});

describe('reading the tools', () => {
  it('a ruler: the length is the end mark minus the start mark', () => {
    for (const id of ['a08-e-ruler', 'a08-p-ruler']) for (const q of many(id)) {
      if (q.scene.type !== 'ruler') throw new Error();
      expect(Number(say(q))).toBe(q.scene.length);
      const [from, to, n] = id === 'a08-p-ruler' ? numbers(en(q.explain)) : [0, numbers(en(q.explain))[1], numbers(en(q.explain))[2]];
      expect(to - from).toBe(n);
      expect(n).toBe(q.scene.length);
      if (q.scene.start + q.scene.length !== q.scene.length) expect(templatesFor('A08').find((x) => x.id === id)!.diagnose!(q, { kind: 'number', value: q.scene.start + q.scene.length })).toBe('not-from-zero');
    }
  });
  it('scale, balance and jug show amounts that lie on a mark', () => {
    for (const id of ['a08-e-dial', 'a08-p-rest', 'a08-e-weigh', 'a08-p-weigh', 'a08-e-pour', 'a08-p-space']) for (const q of many(id)) {
      const s = q.scene;
      if (s.type === 'dial') { expect(s.grams % 50).toBe(0); expect(Number(say(q))).toBe(s.goal ? s.goal - s.grams : s.grams); }
      if (s.type === 'balance') expect(id === 'a08-p-weigh' ? worth(q) : Number(say(q))).toBe(s.grams);
      if (s.type === 'jug') { expect(s.level % 50 + s.goal % 50).toBe(0); expect(s.level + Number(say(q))).toBe(s.goal); }
    }
  });
  it('the words of "how many more grams" agree with the answer', () => {
    for (const q of many('a08-p-rest')) { const [goal, now] = read(en(q.prompt)); expect(now + Number(say(q))).toBe(goal); }
    for (const q of many('a08-p-space')) { if (q.scene.type !== 'jug') throw new Error(); expect(q.scene.level + Number(say(q))).toBe(read(en(q.prompt))[0]); }
    for (const q of many('a08-e-pour')) { const [level, goal] = read(en(q.plain!)); expect(level + Number(say(q))).toBe(goal); }
  });
  it('the keypad waits until the balance is level or the jug is full', () => {
    const w = generateQuestion('a08-e-weigh', 5);
    if (w.scene.type !== 'balance') throw new Error();
    expect(handsBusy(w, {})).toBe(true);
    expect(handsBusy(w, { put: Array(w.scene.grams / 50).fill(50) })).toBe(false);
    const c = generateQuestion('a08-p-cups', 5);
    if (c.scene.type !== 'jug') throw new Error();
    expect(handsBusy(c, { put: [c.scene.cups[0]] })).toBe(true);
    expect(handsBusy(c, { put: Array(c.scene.size / c.scene.cups[0]).fill(c.scene.cups[0]) })).toBe(false);
    expect(handsBusy(generateQuestion('a08-p-space', 5), {})).toBe(false);
  });
});

describe('units', () => {
  it('both ways of writing a measure are the same amount', () => {
    for (const q of many('a08-p-open')) expect(read(`${say(q)} ${/cm|mL|\bg\b|\bm\b$/.exec(en(q.plain!).split('= ? ')[1])![0]}`)[0]).toBe(read(en(q.plain!).split('=')[0])[0]);
    for (const q of many('a08-p-tie')) {
      expect(worth(q)).toBe(read(en(q.prompt))[0]);
      if (q.answer.kind === 'fields') expect(q.answer.fields[1].value).toBeLessThan(/cm/.test(en(q.prompt)) || /centimetres/.test(en(q.prompt)) ? 100 : 1000);
    }
  });
  it('sums in two units are right, and only the trade questions cross a whole unit', () => {
    for (const id of ['a08-p-add', 'a08-p-take', 'a08-a-addTrade', 'a08-a-takeTrade']) for (const q of many(id)) {
      const text = en(q.prompt);
      const [a, b] = read(text);
      expect(worth(q), text).toBe(text.includes('+') ? a + b : a - b);
      const per = / cm/.test(text) ? 100 : 1000;
      const crosses = text.includes('+') ? (a % per) + (b % per) >= per : a % per < b % per;
      expect(crosses, text).toBe(id.endsWith('Trade'));
    }
  });
  it('cards are compared and ordered by size, not by their numbers', () => {
    let tricky = 0;
    for (const q of many('a08-p-which')) {
      if (q.answer.kind !== 'choice') throw new Error();
      const [a, b] = q.answer.options.slice(0, 2).map((o) => read(en(o.label))[0]);
      expect(q.answer.value).toBe(a === b ? 'same' : a > b ? 'a' : 'b');
      const [x, y] = q.answer.options.slice(0, 2).map((o) => numbers(en(o.label))[0]);
      if (a !== b && x > y !== a > b) tricky++;
    }
    expect(tricky).toBeGreaterThan(30);
    for (const q of many('a08-p-order')) {
      if (q.answer.kind !== 'order') throw new Error();
      const { items, value } = q.answer;
      const v = value.map((id) => read(en(items.find((i) => i.id === id)!.label))[0]);
      expect(v).toEqual([...v].sort((a, b) => (/shortest|lightest|smallest/.test(en(q.prompt)) ? a - b : b - a)));
      expect(new Set(v).size).toBe(4);
    }
  });
  it('cups and packs come out exactly', () => {
    for (const q of many('a08-p-cups')) { const [cup, jug] = read(en(q.prompt)); expect(cup * Number(say(q))).toBe(jug); }
    for (const q of many('a08-p-bags')) { const n = numbers(en(q.prompt))[0]; const [each] = read(en(q.prompt)); expect(worth(q)).toBe(n * each); }
  });
});

describe('stories', () => {
  const op: [RegExp, (a: number, b: number) => number][] = [
    [/longer than the short|more than the small|taller|heavier is|left|still|cut|long is the string|have to go|Kumar/, (a, b) => a - b],
    [/together|altogether|in one day|does she walk|longer\. How|heavier\. How|line|how much juice|end to end/i, (a, b) => a + b],
  ];
  it('one unit: the words lead to the answer', () => {
    for (const id of ['a08-e-story', 'a08-e-longer']) for (const q of many(id)) {
      const text = en(q.prompt);
      const [a, b] = numbers(text);
      expect(Number(say(q)), text).toBe(op.find(([r]) => r.test(text))![1](a, b));
    }
    for (const q of many('a08-a-three')) expect(Number(say(q))).toBe(numbers(en(q.prompt)).reduce((x, y) => x + y, 0));
  });
  it('two units: the words lead to the answer, and every choice is a different measure', () => {
    for (const id of ['a08-a-join', 'a08-a-left', 'a08-a-over', 'a08-a-whole']) for (const q of many(id)) {
      const text = en(q.prompt);
      const [a, b] = read(text);
      expect(worth(q), text).toBe(op.find(([r]) => r.test(text))![1](a, b));
      if (q.answer.kind === 'choice') expect(new Set(q.answer.options.map((o) => read(en(o.label))[0])).size).toBe(4);
    }
  });
  it('no English text leaves a placeholder or a unit that says 0', () => {
    for (const tpl of templatesFor('A08')) for (const q of many(tpl.id, 60)) for (const lang of ['en', 'ta'] as const) {
      const all = [q.prompt, q.plain, q.explain, ...q.hints].filter((m): m is Msg => !!m).map((m) => t(m, lang)).join(' | ');
      expect(all, tpl.id).not.toMatch(/[{}]|undefined|NaN/);
      expect(all, tpl.id).not.toMatch(/(^|[^\d])0 (kg|g|L|mL|km|m|cm)\b/);
    }
  });
});

describe('Bee Flight over the farm', () => {
  it('the gate that is right is right by the words', () => {
    let seen = 0;
    for (let seed = 0; seed < 200; seed++) for (const q of advanceFlightRun('a8', seed)) {
      const text = en(q.prompt);
      const right = q.choices.find((c) => c.correct)!.visual;
      if (right.kind !== 'number') throw new Error();
      const small = /how many (km|kg|cm|mL|m|g|L) is that/.exec(text);
      const more = /How many more (g|mL|cm) make/.exec(text);
      const [a, b] = read(text);
      if (small) { expect(right.n * FACT[small[1]][1], text).toBe(a); seen++; }
      else if (more) { expect(right.n + a, text).toBe(b); seen++; }
      else if (/ruler/.test(text)) { const [x, y] = numbers(text); expect(right.n).toBe(y - x); seen++; }
      else if (/cups/.test(text)) { expect(right.n * a, text).toBe(b); seen++; }
      else { const [x, y] = numbers(text); expect(right.n, text).toBe(x + y); seen++; }
    }
    expect(seen).toBeGreaterThan(1000);
  });

  it('the comparing picture shows each number in its own place: the difference is never drawn as a length', () => {
    const seen = new Set<string>();
    for (const q of many('a08-e-longer')) {
      if (q.scene.type !== 'strips') throw new Error('strips expected');
      const { a, b } = q.scene;
      const text = en(q.prompt);
      const html = renderToStaticMarkup(createElement(SceneView, { q, work: {}, setWork: () => undefined, response: undefined, setResponse: () => undefined, interactive: false, reveal: 0, bw: true } as never));
      const [top, base, diff] = [...html.matchAll(/class="seg [^"]*"[^>]*>([^<]*)</g)].map((m) => m[1]);
      const want = /taller is the first/.test(text) ? [`${a}`, `${b}`, '?'] : /short rope\?|small pot hold/.test(text) ? [`${a}`, '?', `+ ${b}`] : ['?', `${a}`, `+ ${b}`];
      expect([top, base, diff], text).toEqual(want);
      seen.add(want.map((x) => (x === '?' ? '?' : 'n')).join(''));
    }
    expect(seen.size).toBe(3);
  });
});
