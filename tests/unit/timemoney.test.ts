import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { generateQuestion, getTemplate, templatesFor } from '../../src/engine/registry';
import { applyStep, daysInMonth, fitsClue, sumOf, weekdayOf } from '../../src/engine/math';
import { ADVANCE_CATEGORIES } from '../../src/curriculum/advance';
import { hasKey, keysOf, t } from '../../src/i18n/i18n';
import { SceneView } from '../../src/activities/SceneView';
import { SOLUTION } from '../../src/activities/sceneTypes';
import { advanceFlightRun } from '../../src/flight/advance';
import type { Msg, QuestionInstance } from '../../src/engine/types';

const many = (id: string, n = 150): QuestionInstance[] => Array.from({ length: n }, (_, i) => generateQuestion(id, i * 31 + 1));
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const en = (m: Msg) => t(m, 'en');
/** What the child reads as the right answer, in English. */
const answerText = (q: QuestionInstance): string => {
  const a = q.answer;
  return a.kind === 'choice' ? en(a.options.find((o) => o.id === a.value)!.label) : a.kind === 'number' ? String(a.value) : '';
};
const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
/** The time a grown-up would write down after hearing the words. */
function heard(words: string): [number, number] {
  const m = /^(?:(\d+) o’clock|(quarter|half|\d+ minutes) (past|to) (\d+))$/.exec(words);
  if (!m) throw new Error(words);
  if (m[1]) return [Number(m[1]), 0];
  const min = m[2] === 'quarter' ? 15 : m[2] === 'half' ? 30 : parseInt(m[2]);
  const h = Number(m[4]);
  return m[3] === 'past' ? [h, min] : [h === 1 ? 12 : h - 1, 60 - min];
}
/** Every message anywhere inside a question. */
const messages = (o: unknown, out: Msg[] = []): Msg[] => {
  if (Array.isArray(o)) o.forEach((x) => messages(x, out));
  else if (o && typeof o === 'object') { if (typeof (o as Msg).k === 'string') out.push(o as Msg); else Object.values(o).forEach((x) => messages(x, out)); }
  return out;
};

describe('every Honey Academy text', () => {
  it('exists in English and Tamil, with nothing left unfilled', () => {
    const bad = new Set<string>();
    for (const c of ADVANCE_CATEGORIES) for (const tpl of templatesFor(c.id)) for (const q of many(tpl.id, 60)) for (const m of messages(q)) for (const l of ['en', 'ta'] as const) {
      for (const k of keysOf(m)) if (!hasKey(k, l)) bad.add(`${tpl.id} ${l} ${k}`);
      if (/[{}]|undefined|NaN/.test(t(m, l))) bad.add(`${tpl.id} ${l} ${t(m, l)}`);
    }
    expect([...bad]).toEqual([]);
  });
  it('the pictures use no missing words either', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const c of ADVANCE_CATEGORIES) for (const tpl of templatesFor(c.id)) for (const reveal of [0, 1, 2, SOLUTION]) renderToStaticMarkup(createElement(SceneView, { q: generateQuestion(tpl.id, 11), work: {}, setWork: () => {}, setResponse: () => {}, interactive: reveal < SOLUTION, reveal, bw: false }));
    expect(warn.mock.calls.filter((x) => String(x[0]).includes('i18n'))).toEqual([]);
    warn.mockRestore();
  });
});

describe('time: the words say what the clock shows', () => {
  it('reading, choosing and setting the clock', () => {
    for (const q of many('a05-e-words')) if (q.scene.type === 'clock') expect(heard(answerText(q))).toEqual([q.scene.h, q.scene.m]);
    for (const id of ['a05-e-which', 'a05-e-set']) for (const q of many(id)) {
      const said = heard(/(?:shows|clock to) (.*?)[?.]$/.exec(en(q.prompt))![1]);
      expect(q.answer.kind === 'time' ? [q.answer.h, q.answer.m] : q.answer.kind === 'choice' ? q.answer.value.slice(1).split(':').map(Number) : null).toEqual(said);
    }
  });
  it('Tamil names quarter to after the hour that is still running', () => {
    expect([t('time.quarterPast.3', 'ta'), t('time.halfPast.3', 'ta'), t('time.quarterTo.4', 'ta'), t('time.quarterTo.1', 'ta')]).toEqual(['மூன்றேகால் மணி', 'மூன்றரை மணி', 'மூன்றேமுக்கால் மணி', 'பன்னிரண்டேமுக்கால் மணி']);
  });
});

describe('days, months and the calendar', () => {
  it('day questions and day puzzles', () => {
    const shift: [RegExp, number][] = [
      [/^The day before yesterday was (\w+)\. What day is the day after tomorrow/, 4], [/^The day after tomorrow is (\w+)\. What day was the day before yesterday/, -4],
      [/^The day before yesterday was (\w+)\. What day is tomorrow/, 3], [/^The day after tomorrow is (\w+)\. What day was yesterday/, -3],
      [/^Yesterday was (\w+)\. What day is tomorrow/, 2], [/^Tomorrow is (\w+)\. What day was yesterday/, -2],
      [/^Today is (\w+)\. What day is the day after tomorrow/, 2], [/^Today is (\w+)\. What day was the day before yesterday/, -2],
      [/^Today is (\w+)\. What day will tomorrow be/, 1], [/^Today is (\w+)\. What day was yesterday/, -1],
    ];
    const seen = new Set<number>();
    for (const id of ['a05-e-shift', 'a05-a-dayTurn', 'a05-a-dayPuzzle']) for (const q of many(id)) {
      const hit = shift.find(([r]) => r.test(en(q.prompt)));
      expect(hit, en(q.prompt)).toBeDefined();
      seen.add(hit![1]);
      expect(answerText(q), en(q.prompt)).toBe(DAYS[(DAYS.indexOf(hit![0].exec(en(q.prompt))![1]) + hit![1] + 7) % 7]);
    }
    expect(seen.size).toBe(8);
  });
  it('months: neighbours, counting, lengths and the gap between two', () => {
    for (const q of many('a05-p-month')) {
      const p = en(q.prompt); const [a, b] = MONTHS.filter((m) => p.includes(m)).map((m) => MONTHS.indexOf(m));
      const right = MONTHS.indexOf(answerText(q));
      if (p.includes('between')) expect([[(right + 11) % 12, (right + 1) % 12].sort(), right]).toEqual([[a, b].sort(), right]);
      else expect(right).toBe((a + (p.includes('after') ? 1 : 11)) % 12);
    }
    for (const q of many('a05-p-nthMonth')) expect(answerText(q)).toBe(MONTHS[nums(en(q.prompt))[0] - 1]);
    for (const q of many('a05-p-monthsGap')) {
      const [a, b] = /between (\w+) and (\w+)/.exec(en(q.prompt))!.slice(1).map((m) => MONTHS.indexOf(m));
      expect(Number(answerText(q))).toBe(b - a - 1);
    }
    for (const q of many('a05-p-monthDays')) {
      const p = en(q.prompt); const named = MONTHS.findIndex((m) => p.includes(m));
      if (named >= 0) expect(nums(answerText(q))[0]).toBe(daysInMonth(2027, named + 1));
      else if (q.answer.kind === 'choice') {
        const fits = q.answer.options.map((o) => MONTHS.indexOf(en(o.label)) + 1).filter((m) => (/shortest|fewer/.test(p) ? m === 2 : daysInMonth(2027, m) === nums(p)[0]));
        expect(fits, p).toEqual([MONTHS.indexOf(answerText(q)) + 1]);
      }
    }
  });
  it('dates: days on, weeks on, the nth weekday, and how long something runs', () => {
    for (const id of ['a05-a-daysOn', 'a05-a-weeksOn']) for (const q of many(id)) {
      const [n, d] = nums(en(q.prompt)); const k = id === 'a05-a-weeksOn' ? n * 7 : n;
      expect(answerText(q), en(q.prompt)).toBe(String(en(q.prompt).includes('before') ? d - k : d + k));
    }
    for (const q of many('a05-a-nthDay')) {
      if (q.scene.type !== 'calendar') throw new Error();
      const { year, month } = q.scene; const p = en(q.prompt); const day = DAYS.findIndex((x) => p.includes(x));
      const dates = Array.from({ length: daysInMonth(year, month) }, (_, i) => i + 1).filter((d) => weekdayOf(year, month, d) === day);
      expect(Number(answerText(q)), p).toBe(dates[nums(p)[0] - 1]);
      expect(p).toContain(MONTHS[month - 1]);
    }
    for (const q of many('a05-a-run')) {
      const [a, b] = nums(en(q.prompt)); const days = b - a + 1;
      expect(Number(answerText(q))).toBe(en(q.prompt).includes('How many weeks') ? days / 7 : days);
    }
  });
  it('units and weeks', () => {
    const per = { minutes: 60, hours: 24, days: 7, months: 12 };
    for (const q of many('a05-p-units')) { const p = en(q.prompt); const u = /How many (\w+)/.exec(p)![1] as keyof typeof per; expect(Number(answerText(q)), p).toBe(per[u] * nums(p)[0]); }
    for (const q of many('a05-p-open')) { const [w, d = 0] = nums(en(q.plain!)); expect(Number(answerText(q))).toBe(w * 7 + d); }
    for (const q of many('a05-p-bundle')) if (q.answer.kind === 'fields') { const [w, d] = q.answer.fields.map((f) => f.value); expect([w * 7 + d, d < 7]).toEqual([nums(en(q.prompt))[0], true]); }
    const TRUE: Record<string, number> = { 'An hour has': 60, 'A day has': 24, 'A week has': 7, 'A year has': 12, 'Most years have': 365, 'Half an hour is': 30, 'A quarter of an hour is': 15, 'Two weeks are': 14 };
    for (const q of many('a05-p-fib')) if (q.answer.kind === 'choice') {
      const wrong = q.answer.options.filter((o) => { const s = en(o.label); return nums(s)[0] !== TRUE[Object.keys(TRUE).find((k) => s.startsWith(k))!]; });
      expect(wrong.map((o) => o.id)).toEqual([q.answer.value]);
    }
  });
});

describe('money', () => {
  it('purses are counted by worth, and the bigger purse is really bigger', () => {
    let fewerPiecesWin = 0;
    for (const q of many('a06-e-count')) if (q.scene.type === 'purse') expect(answerText(q)).toBe(String(sumOf(q.scene.pieces)));
    for (const q of many('a06-e-more')) if (q.scene.type === 'purse') {
      const [a, b] = [sumOf(q.scene.pieces), sumOf(q.scene.other!)];
      expect(q.answer.kind === 'choice' && q.answer.value).toBe(a === b ? 'same' : a > b ? 'a' : 'b');
      if (a !== b && (a > b) === (q.scene.pieces.length < q.scene.other!.length)) fewerPiecesWin++;
    }
    expect(fewerPiecesWin).toBeGreaterThan(40); // counting pieces must not work
  });
  it('paying and giving change can always be done with the tray, within its 20 pieces', () => {
    for (const id of ['a06-e-pay', 'a06-p-shopkeeper']) for (const q of many(id)) {
      if (q.scene.type !== 'till' || q.answer.kind !== 'number') throw new Error();
      let rest = Math.abs(q.scene.price - q.scene.paid); let pieces = 0;
      expect(q.answer.value).toBe(rest);
      expect(q.scene.paid > q.scene.price).toBe(q.scene.mode === 'change');
      for (const v of [...q.scene.tray].sort((x, y) => y - x)) while (rest >= v) { rest -= v; pieces++; }
      expect([rest, pieces <= 20]).toEqual([0, true]);
    }
  });
  it('sets, stacks and paise', () => {
    for (const id of ['a06-e-stack', 'a06-p-paiseCoins']) for (const q of many(id)) if (q.scene.type === 'stack') expect(Number(answerText(q)) * q.scene.unit).toBe(q.scene.goal);
    for (const q of many('a06-e-sets')) if (q.answer.kind === 'choice') {
      const goal = nums(en(q.prompt))[0];
      expect(q.answer.options.filter((o) => { const [k, u] = nums(en(o.label)); return k * u === goal; }).map((o) => o.id)).toEqual([q.answer.value]);
    }
    for (const q of many('a06-p-paiseSum')) if (q.answer.kind === 'choice') expect(q.answer.options.filter((o) => sumOf(nums(en(o.label))) === 100).map((o) => o.id)).toEqual([q.answer.value]);
  });
  it('the price list, change and stories', () => {
    for (const id of ['a06-p-three', 'a06-p-several']) for (const q of many(id)) {
      if (q.scene.type !== 'shop') throw new Error();
      const { items, basket } = q.scene;
      expect(nums(answerText(q))[0]).toBe(sumOf(basket.map((b) => b.n * items.find((i) => i.id === b.id)!.price)));
      for (const b of basket) expect(en(q.prompt)).toContain(en({ k: b.n === 1 ? `shop1.${b.id}` : `shop.${b.id}`, p: { n: b.n } }));
    }
    for (const q of many('a06-p-change')) { const [price, note] = nums(en(q.prompt)); expect(Number(answerText(q))).toBe(note - price); }
    const story: [RegExp, (n: number[]) => number][] = [
      [/less\. How|takes ₹\d+ off|she pays ₹\d+ less/, ([a, b]) => a - b], [/How much more (money does he need|must she save|do they need)/, ([a, b]) => a - b],
      [/^One .* costs/, ([a, b]) => a * b], [/at first\?|before\?/, ([a, b]) => a + b], [/How much cheaper|How much more does/, ([a, b]) => a - b], [/How much is the (big pot|scarf)/, ([a, b]) => a + b],
      [/You have ₹|Grandpa has ₹/, ([a, b, c]) => a - b - c], [/notes of ₹/, ([n, u, c]) => n * u - c], [/cost together/, ([a, b]) => a + a + b],
    ];
    for (const id of ['a06-p-less', 'a06-p-short', 'a06-a-one', 'a06-a-price', 'a06-a-spend', 'a06-a-notes', 'a06-a-both']) for (const q of many(id)) {
      const p = en(q.prompt); const rule = story.find(([r]) => r.test(p));
      expect(rule, p).toBeDefined();
      expect(Number(answerText(q)), p).toBe(rule![1](nums(p)));
    }
  });
});

describe('the question types that round off chapters 1 to 4', () => {
  it('riddles have exactly one stone that fits; across-and-down squares hold in every line', () => {
    for (const q of many('a02-a-riddle')) if (q.scene.type === 'clues') { const { clues, values } = q.scene; expect(values.filter((v) => clues.every((c) => fitsClue(v, c))).map((v) => `n${v}`)).toEqual([q.answer.kind === 'choice' && q.answer.value]); }
    for (const id of ['a02-a-cross', 'a03-a-cross']) for (const q of many(id)) if (q.scene.type === 'cross') {
      const { cells: c, op } = q.scene; const f = (x: number, y: number) => (op === '+' ? x + y : x - y);
      for (const i of [0, 1, 2]) { expect(c[i][2]).toBe(f(c[i][0], c[i][1])); expect(c[2][i]).toBe(f(c[0][i], c[1][i])); }
      expect(Math.min(...c.flat())).toBeGreaterThanOrEqual(1);
    }
  });
  it('signs: one pair only makes the total', () => {
    for (const q of many('a03-a-signs')) if (q.scene.type === 'signs' && q.answer.kind === 'choice') {
      const { numbers: [a, b, c], total } = q.scene;
      const works = ['pp', 'pm', 'mp', 'mm'].filter((s) => applyStep(applyStep(a, s[0] === 'p' ? '+' : '−', b), s[1] === 'p' ? '+' : '−', c) === total);
      expect(works).toEqual([q.answer.value]);
    }
  });
  it('subtraction words, next-door numbers and two-step groups', () => {
    for (const q of many('a03-e-language')) { const [x, y] = nums(en(q.prompt)); expect(Number(answerText(q))).toBe(Math.abs(x - y)); }
    for (const q of many('a01-e-successor')) { const n = nums(en(q.prompt))[0]; expect(Number(answerText(q))).toBe(en(q.prompt).includes('successor') ? n + 1 : n - 1); }
    for (const q of many('a04-a-bigger')) { const [few, price, manyOf] = nums(en(q.prompt)); expect(Number(answerText(q))).toBe((price / few) * manyOf); }
    for (const q of many('a04-a-viaOne')) { const [few, price, manyOf] = nums(en(q.prompt)); expect(Number(answerText(q))).toBe((price / few) * manyOf); }
    for (const q of many('a02-a-over1000')) expect(Number(answerText(q))).toBe(sumOf(nums(en(q.plain!))));
  });
  it('the slips children really make are named', () => {
    const more = many('a06-e-more').find((q) => q.scene.type === 'purse' && q.answer.kind === 'choice' && q.answer.value !== 'same' && (q.answer.value === 'a') === (q.scene.pieces.length < q.scene.other!.length))!;
    expect(getTemplate('a06-e-more').diagnose!(more, { kind: 'choice', value: more.answer.kind === 'choice' && more.answer.value === 'a' ? 'b' : 'a' })).toBe('count-not-value');
    const clock = many('a05-e-words').find((q) => q.scene.type === 'clock' && q.scene.m === 45)!;
    const tags = clock.answer.kind === 'choice' ? clock.answer.options.map((o) => getTemplate('a05-e-words').diagnose!(clock, { kind: 'choice', value: o.id })) : [];
    expect(tags).toContain('past-to-mixed');
  });
});

describe('Bee Flight with time and money', () => {
  it('the gate that is right really answers the question', () => {
    const rules: [RegExp, (n: number[], p: string) => number][] = [
      [/minutes are in/, ([n]) => n * 60], [/days are in/, ([n]) => n * 7], [/one week from now/, ([d]) => d + 7], [/weeks from now/, ([d, w]) => d + 7 * w],
      [/Which number is/, (_, p) => MONTHS.findIndex((m) => p.includes(m)) + 1], [/How much change/, ([price, note]) => note - price], [/₹10 notes make/, ([, goal]) => goal / 10],
      [/coins of/, ([n, u]) => n * u], [/How many days does/, (_, p) => daysInMonth(2027, MONTHS.findIndex((m) => p.includes(m)) + 1)], [/more paise/, ([p]) => 100 - p], [/how much altogether/, ([a, b]) => a + b],
    ];
    const seen = new Set<number>();
    for (const w of ['a5', 'a6'] as const) for (let s = 0; s < 120; s++) for (const q of advanceFlightRun(w, s)) {
      const p = en(q.prompt); const i = rules.findIndex(([r]) => r.test(p));
      expect(i, p).toBeGreaterThanOrEqual(0);
      seen.add(i);
      const right = q.choices.find((c) => c.correct)!.visual;
      expect(right.kind === 'number' && right.n, p).toBe(rules[i][1](nums(p), p));
    }
    expect(seen.size).toBe(rules.length);
  });
});
