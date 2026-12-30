import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateQuestion, getTemplate, templatesFor } from '../../src/engine/registry';
import { validateQuestion } from '../../src/engine/validate';
import { SceneView } from '../../src/activities/SceneView';
import { SOLUTION } from '../../src/activities/sceneTypes';
import { hasKey, keysOf, t } from '../../src/i18n/i18n';
import { advanceFlightRun } from '../../src/flight/advance';
import { PAPER_TOPICS } from '../../src/mock/challenge';
import { EN as DATA_EN } from '../../src/i18n/packs/data';
import type { Msg, QuestionInstance } from '../../src/engine/types';

/**
 * Chapter A10 worked out again the way a grown-up would: the numbers are read from what is drawn (strokes are
 * counted, pictures are counted and multiplied by the printed key, bars are measured against the side), and the
 * question is taken from its English words. Nothing is taken from the scene data or from the generator.
 */
const many = (id: string, n = 200): QuestionInstance[] => Array.from({ length: n }, (_, i) => generateQuestion(id, i * 41 + 3));
const en = (m: Msg) => t(m, 'en');
const draw = (q: QuestionInstance, reveal = 0, interactive = false, work: Record<string, unknown> = {}) =>
  renderToStaticMarkup(createElement(SceneView, { q, work, setWork: () => undefined, response: undefined, setResponse: () => undefined, interactive, reveal, bw: !interactive } as never)).replace(/<!-- -->/g, '');
const count = (html: string, re: RegExp) => (html.match(re) ?? []).length;
const strokes = (html: string) => count(html, /class="stroke( across)?"/g);
const DAYS: Record<string, string> = { Mon: 'monday', Tue: 'tuesday', Wed: 'wednesday', Thu: 'thursday', Fri: 'friday', Sat: 'saturday' };

/** What a chart shows: the name of every row, in small letters, and its number (null under the leaf). */
function read(q: QuestionInstance): Map<string, number | null> {
  const html = draw(q);
  const out = new Map<string, number | null>();
  if (html.includes('show-bars')) {
    const step = Number([...html.matchAll(/class="axis-num"[^>]*>(\d+)</g)][1][1]);
    // the height of one step is measured between two lines of the side
    const lines = [...html.matchAll(/class="gridline [^"]*" x1="[\d.]+" x2="[\d.]+" y1="([\d.]+)"/g)].map((m) => Number(m[1]));
    const one = lines[0] - lines[1];
    expect(one).toBeGreaterThanOrEqual(14);
    const legend = [...html.matchAll(/<li class="[^"]*"><span aria-hidden="true">[^<]*<\/span> ([^<]+)<\/li>/g)].map((m) => m[1].toLowerCase());
    const short = [...html.matchAll(/class="bar-name"[^>]*>([^<]+)</g)].map((m) => DAYS[m[1]]);
    const names = legend.length ? legend : short;
    const bars = [...html.matchAll(/class="col-bar[^"]*"[^>]*height="([\d.]+)"/g)].map((m) => (Number(m[1]) / one) * step);
    expect(names.length).toBe(bars.length);
    names.forEach((n, i) => out.set(n, bars[i]));
    return out;
  }
  const key = Number(/class="chart-key"[^>]*>.*?= (\d+)/.exec(html)?.[1] ?? 1);
  for (const [, body] of html.matchAll(/<tr class="[^"]*" data-row="\w+">(.*?)<\/tr>/g)) {
    const name = /class="row-name">([^<]+)</.exec(body)![1].toLowerCase();
    const num = /class="num">(\d+)</.exec(body)?.[1];
    const value = html.includes('show-tally') ? strokes(body) : html.includes('show-pictures') ? (count(body, /class="pic"/g) + count(body, /class="pic half"/g) / 2) * key : num === undefined ? null : Number(num);
    out.set(name, value);
  }
  return out;
}
/** The table of two children: their names, and for every thing the two numbers. */
function kids(q: QuestionInstance): { names: string[]; rows: Map<string, [number, number]> } {
  const html = draw(q);
  const names = [...html.matchAll(/<th scope="col">([^<]+)<\/th>/g)].map((m) => m[1]);
  const rows = new Map([...html.matchAll(/<th scope="row">([^<]+)<\/th><td class="[^"]*">(\d+)<\/td><td class="[^"]*">(\d+)<\/td>/g)].map((m) => [m[1].toLowerCase(), [Number(m[2]), Number(m[3])] as [number, number]]));
  return { names, rows };
}
const val = (rows: Map<string, number | null>, name: string): number => { const v = rows.get(name.toLowerCase()); if (typeof v !== 'number') throw new Error(`no row ${name} in ${[...rows.keys()]}`); return v; };
/** The answer: the number that is typed or chosen, or the words on the right button. */
const said = (q: QuestionInstance): string => (q.answer.kind === 'number' ? String(q.answer.value) : q.answer.kind === 'choice' ? en(q.answer.options.find((o) => o.id === (q.answer as { value: string }).value)!.label) : '');
const options = (q: QuestionInstance): string[] => (q.answer.kind === 'choice' ? q.answer.options.map((o) => en(o.label)) : []);

// ---- the questions, as an adult reads them ----
const ONE = [/^How many (.+) came to the garden\?$/, /^How many (.+) are in bloom\?$/, /^How many children like (.+) best\?$/, /^How many jars of honey were filled on (.+)\?$/];
const MORE = [/^Did (more|fewer) (.+) or (?:more|fewer) (.+) come to the garden\?$/, /^Are there (more|fewer) (.+) or (?:more|fewer) (.+)\?$/, /^Which do (more|fewer) children like best: (.+) or (.+)\?$/, /^On which day were (more|fewer) jars filled: (.+) or (.+)\?$/];
const GAP = [/^How many (more|fewer) (.+) than (.+) came\?$/, /^How many (more|fewer) (.+) than (.+) are there\?$/, /^How many (more|fewer) children like (.+) best than (.+)\?$/, /^How many (more|fewer) jars were filled on (.+) than on (.+)\?$/];
const SOME = [/^How many (.+) and (.+) came altogether\?$/, /^How many (.+) and (.+) are there altogether\?$/, /^How many children like (.+) or (.+) best\?$/, /^How many jars were filled on (.+) and (.+) together\?$/];
const ALL = /^How many (visitors came|flowers are there|children were asked|jars were filled) altogether\?$/;
const first = (res: RegExp[], text: string): RegExpExecArray => { for (const re of res) { const m = re.exec(text); if (m) return m; } throw new Error(`not understood: ${text}`); };
const one = (q: QuestionInstance) => val(read(q), first(ONE, en(q.prompt))[1]);
const top = (rows: Map<string, number | null>, nth = 0, least = false) => [...rows.entries()].sort((a, b) => (least ? 1 : -1) * ((a[1] ?? 0) - (b[1] ?? 0)))[nth][0];

describe('tally marks', () => {
  it('garden watch: the visitors of the kind that is asked for are counted in the picture', () => {
    for (const q of many('a10-e-mark')) {
      const want = /Tap all the (.+), one by one/.exec(en(q.prompt))![1];
      expect(/^How many (.+) are in the picture\?$/.exec(en(q.plain!))![1]).toBe(want);
      const html = draw(q);
      const shown = [...html.matchAll(/aria-label="([^"]+)" data-kind="\w+"/g)].map((m) => m[1].toLowerCase());
      expect(said(q), en(q.prompt)).toBe(String(shown.filter((x) => x === want).length));
      expect(new Set(shown).size).toBeGreaterThan(1);
      expect(shown.length).toBeLessThanOrEqual(18);
      // on paper there is no tally board, only the picture to count
      expect(html).not.toContain('tally-board');
      expect(strokes(draw(q, SOLUTION))).toBe(Number(said(q)));
    }
  });
  it('reading a tally: every fifth stroke lies across, and two slips with bundles are always offered', () => {
    for (const q of many('a10-e-tally')) {
      const v = one(q);
      expect(said(q), en(q.prompt)).toBe(String(v));
      const [b, rest] = [Math.floor(v / 5), v % 5];
      expect(b >= 1 && rest >= 1, `${v}`).toBe(true);
      expect(options(q).map(Number)).toEqual(expect.arrayContaining([b * 4 + rest, b + rest]));
      expect(en(q.explain)).toBe(`Bundles: ${b} × 5 = ${b * 5}. Single marks: ${rest}. ${b * 5} + ${rest} = ${v}.`);
      expect(getTemplate(q.templateId).diagnose!(q, { kind: 'choice', value: `n${b * 4 + rest}` })).toBe('bundle-of-five');
    }
    const html = draw(generateQuestion('a10-e-tally', 3));
    for (const [, body] of html.matchAll(/<tr class="[^"]*" data-row="\w+">(.*?)<\/tr>/g)) expect(count(body, /class="stroke across"/g)).toBe(Math.floor(strokes(body) / 5));
  });
});

describe('one number', () => {
  it('a row of pictures, a number in a table and the top of a bar', () => {
    for (const id of ['a10-e-count', 'a10-e-read', 'a10-p-bar']) for (const q of many(id)) {
      expect(said(q), `${id} ${en(q.prompt)}`).toBe(String(one(q)));
      expect(options(q)).toHaveLength(4);
    }
  });
  it('a picture chart with one picture for each has no key, and a neighbouring number is always offered', () => {
    for (const q of many('a10-e-count', 120)) {
      expect(draw(q)).not.toContain('chart-key');
      const v = one(q);
      expect(options(q).map(Number).some((x) => Math.abs(x - v) === 1)).toBe(true);
    }
  });
  it('a key: the pictures times what each stands for; the pictures alone are always a wrong choice', () => {
    for (const q of many('a10-p-key')) {
      const html = draw(q);
      const key = Number(/class="chart-key"[^>]*>.*?= (\d+)/.exec(html)![1]);
      expect([2, 5, 10]).toContain(key);
      const v = one(q);
      expect(said(q), en(q.prompt)).toBe(String(v));
      expect(options(q).map(Number)).toContain(v / key);
      expect(getTemplate(q.templateId).diagnose!(q, { kind: 'choice', value: `n${v / key}` })).toBe('key-ignored');
      expect(en(q.hints[0])).toBe(`Read the key first: each picture stands for ${key}.`);
    }
  });
  it('half a picture stands for half as many', () => {
    for (const q of many('a10-p-half')) {
      const v = one(q);
      const html = draw(q);
      const key = Number(/class="chart-key"[^>]*>.*?= (\d+)/.exec(html)![1]);
      expect(said(q), en(q.prompt)).toBe(String(v));
      expect(v % key, `${v} with ${key}`).toBe(key / 2);
      const whole = v - key / 2;
      // the half left out, and the half taken for a whole picture
      expect(options(q).map(Number)).toEqual(expect.arrayContaining([whole, whole + key]));
      expect(getTemplate(q.templateId).diagnose!(q, { kind: 'choice', value: `n${whole}` })).toBe('half-picture');
    }
  });
  it('a side that counts in twos, fives or tens: a bar may end halfway between two lines of a side in twos', () => {
    let between = 0;
    const steps = new Set<number>();
    for (const q of many('a10-p-twos')) {
      const v = one(q);
      expect(said(q), en(q.prompt)).toBe(String(v));
      const step = Number([...draw(q).matchAll(/class="axis-num"[^>]*>(\d+)</g)][1][1]);
      steps.add(step);
      if (v % step) { between++; expect(step).toBe(2); expect(en(q.explain)).toBe(`The bar ends halfway between ${v - 1} and ${v + 1}. That is ${v}.`); expect(options(q).map(Number)).toEqual(expect.arrayContaining([v - 1, v + 1])); }
    }
    expect([...steps].sort((a, b) => a - b)).toEqual([2, 5, 10]);
    expect(between).toBeGreaterThan(30);
  });
});

describe('two rows, and the whole chart', () => {
  it('more or fewer: the right row, or "the same number" when the rows are equal', () => {
    let same = 0;
    for (const q of many('a10-e-more', 300)) {
      const [, word, a, b] = first(MORE, en(q.prompt));
      const rows = read(q);
      const [x, y] = [val(rows, a), val(rows, b)];
      const want = x === y ? 'the same number' : (x > y) === (word === 'more') ? a : b;
      expect(said(q).toLowerCase(), en(q.prompt)).toBe(want.toLowerCase());
      expect(options(q)).toHaveLength(3);
      if (x === y) same++;
    }
    expect(same).toBeGreaterThan(30);
    expect(same).toBeLessThan(100);
  });
  it('two children: who has more, who has fewer, and both together', () => {
    for (const q of many('a10-e-who', 300)) {
      const [, word, thing] = /^Who has (more|fewer) (.+)\?$/.exec(en(q.prompt))!;
      const { names, rows } = kids(q);
      const [x, y] = rows.get(thing)!;
      expect(said(q), en(q.prompt)).toBe(x === y ? 'Both have the same' : (x > y) === (word === 'more') ? names[0] : names[1]);
    }
    let table = 0;
    for (const q of many('a10-a-some', 300)) {
      const m = /^How many (.+) do (.+) and (.+) have altogether\?$/.exec(en(q.prompt));
      if (!m) continue;
      table++;
      const { names, rows } = kids(q);
      expect([m[2], m[3]]).toEqual(names);
      expect(said(q)).toBe(String(rows.get(m[1])![0] + rows.get(m[1])![1]));
    }
    expect(table).toBeGreaterThan(30);
  });
  it('the most, the least and the second most', () => {
    for (const q of many('a10-p-most', 300)) {
      const text = en(q.prompt);
      const least = /least|fewest/.test(text);
      expect(least || /most/.test(text), text).toBe(true);
      const rows = read(q);
      expect(said(q).toLowerCase(), text).toBe(top(rows, 0, least));
      // the other end of the chart is always among the choices
      expect(options(q).map((o) => o.toLowerCase())).toContain(top(rows, 0, !least));
      expect(options(q).length).toBeGreaterThanOrEqual(3);
    }
    for (const q of many('a10-p-second')) {
      const rows = read(q);
      expect(en(q.prompt)).toMatch(/second/);
      expect(said(q).toLowerCase(), en(q.prompt)).toBe(top(rows, 1));
      expect(options(q).map((o) => o.toLowerCase())).toContain(top(rows, 0));
    }
  });
  it('two rows with the same number: exactly one such pair, and never the biggest or the smallest', () => {
    for (const q of many('a10-p-same')) {
      const rows = read(q);
      const values = [...rows.values()] as number[];
      const twins = [...rows.entries()].filter(([, v]) => values.filter((x) => x === v).length > 1);
      expect(twins).toHaveLength(2);
      expect(twins[0][1]).not.toBe(Math.max(...values));
      expect(twins[0][1]).not.toBe(Math.min(...values));
      expect(said(q).toLowerCase(), en(q.prompt)).toBe(`${twins[0][0]} and ${twins[1][0]}`);
      expect(new Set(options(q)).size).toBe(3);
    }
  });
});

describe('how many more, and how many altogether', () => {
  it('how many more is the same sum as how many fewer; the two numbers added is always a wrong choice', () => {
    for (const id of ['a10-p-gap', 'a10-p-gapPic', 'a10-a-keyGap']) {
      const words = new Set<string>();
      for (const q of many(id)) {
        const [, word, a, b] = first(GAP, en(q.prompt));
        const rows = read(q);
        const [x, y] = word === 'more' ? [val(rows, a), val(rows, b)] : [val(rows, b), val(rows, a)];
        words.add(word);
        expect(x, `${id} ${en(q.prompt)}`).toBeGreaterThan(y);
        expect(said(q), `${id} ${en(q.prompt)}`).toBe(String(x - y));
        expect(options(q).map(Number)).toContain(x + y);
        expect(options(q).map(Number).every((n) => n > 0)).toBe(true);
        expect(getTemplate(id).diagnose!(q, { kind: 'choice', value: `n${x + y}` })).toBe('gap-added');
      }
      expect([...words].sort()).toEqual(['fewer', 'more']);
    }
  });
  it('two rows together, and every row together', () => {
    for (const q of many('a10-a-some', 300)) {
      if (/have altogether/.test(en(q.prompt))) continue;
      const [, a, b] = first(SOME, en(q.prompt));
      const rows = read(q);
      expect(said(q), en(q.prompt)).toBe(String(val(rows, a) + val(rows, b)));
      expect(options(q).map(Number).every((n) => n > 0)).toBe(true);
    }
    for (const id of ['a10-a-all', 'a10-a-keyAll']) for (const q of many(id)) {
      expect(en(q.prompt), id).toMatch(ALL);
      const values = [...read(q).values()] as number[];
      const total = values.reduce((s, v) => s + v, 0);
      expect(said(q), `${id} ${en(q.prompt)}`).toBe(String(total));
      expect(total).toBeLessThanOrEqual(120);
      // a total with one row left out is always offered
      expect(options(q).map(Number).some((n) => values.includes(total - n))).toBe(true);
    }
    for (const q of many('a10-a-keyAll', 60)) {
      const html = draw(q);
      const key = Number(/class="chart-key"[^>]*>.*?= (\d+)/.exec(html)![1]);
      expect(options(q).map(Number)).toContain(count(html, /class="pic"/g));
      expect(en(q.explain)).toBe(`There are ${count(html, /class="pic"/g)} pictures altogether. ${count(html, /class="pic"/g)} × ${key} = ${said(q)}.`);
    }
  });
  it('a covered number: the total less the numbers that can be seen', () => {
    for (const q of many('a10-a-missing')) {
      const [, name, total] = /^A leaf covers the number for (.+)\. The total is (\d+)\. Which number is under the leaf\?$/.exec(en(q.prompt))!;
      const html = draw(q);
      const rows = read(q);
      expect(rows.get(name.toLowerCase()), en(q.prompt)).toBeNull();
      const seen = [...rows.values()].filter((v): v is number => v !== null);
      expect(seen).toHaveLength(rows.size - 1);
      expect(said(q)).toBe(String(Number(total) - seen.reduce((s, v) => s + v, 0)));
      // the sum of the numbers that can be seen is always a wrong choice
      if (seen.reduce((s, v) => s + v, 0) !== Number(said(q))) expect(options(q).map(Number)).toContain(seen.reduce((s, v) => s + v, 0));
      // the table prints its total, and the leaf comes off in the solution
      expect(/class="total">.*?class="num">(\d+)</.exec(html)![1]).toBe(total);
      expect(html).toContain('🍃');
      expect(draw(q, SOLUTION)).not.toContain('🍃');
    }
  });
});

describe('drawing a chart', () => {
  it('pictures for a number: the number divided by the key, and never the number in the key', () => {
    for (const q of many('a10-p-draw')) {
      const text = en(q.prompt);
      const v = Number(/\b(\d+)\b/.exec(text.replace(/Each picture stands for \d+\./, ''))![1]);
      const key = Number(/Each picture stands for (\d+)\./.exec(text)![1]);
      expect(said(q), text).toBe(String(v / key));
      expect(v / key, text).not.toBe(key);
      expect(en(q.plain!)).toBe(`A picture chart shows ${v}. Each picture stands for ${key}. How many pictures does it need?`);
      const html = draw(q);
      expect(Number(/class="chart-key"[^>]*>.*?= (\d+)/.exec(html)![1])).toBe(key);
      // the row to fill is empty on paper, and full in the solution
      const row = (h: string) => [...h.matchAll(/<tr class="[^"]*" data-row="\w+">(.*?)<\/tr>/g)].map((m) => count(m[1], /class="pic"/g));
      expect(row(html).filter((n) => n === 0)).toHaveLength(1);
      expect(row(draw(q, SOLUTION))).toContain(v / key);
      expect(row(draw(q, SOLUTION)).filter((n) => n === 0)).toHaveLength(0);
    }
  });
  it('a bar as high as its tally: the strokes under the graph are counted', () => {
    for (const q of many('a10-p-raise')) {
      const name = /^Raise the bar for (.+) as high as its tally says\.$/.exec(en(q.prompt))![1];
      expect(en(q.plain!)).toBe(`How high must the bar for ${name} be? Count its tally.`);
      const html = draw(q);
      const names = [...read(q).keys()];
      const tallies = [...html.matchAll(/<g class="under-tally[^"]*">(.*?)<\/g>/g)].map((m) => strokes(m[1]));
      expect(tallies).toHaveLength(names.length);
      const at = names.indexOf(name.toLowerCase());
      const want = tallies[at];
      expect(said(q), en(q.prompt)).toBe(String(want));
      expect(want).toBeLessThanOrEqual(10);
      // on paper the bar is not drawn yet; every other bar is as high as its own tally
      const bars = [...read(q).values()];
      bars.forEach((h, i) => expect(h).toBe(i === at ? 0 : tallies[i]));
    }
  });
});

describe('which sentence fits the chart', () => {
  const NUMBER = [/^(\d+) (.+) came\.$/, /^There are (\d+) (.+)\.$/, /^(\d+) children like (.+) best\.$/, /^On (.+), (\d+) jars were filled\.$/];
  const MORE_THAN = [/^More (.+) than (.+) came\.$/, /^There are more (.+) than (.+)\.$/, /^More children like (.+) than (.+)\.$/, /^More jars were filled on (.+) than on (.+)\.$/];
  const MOST = [/^The biggest group of visitors is the (.+)\.$/, /^The biggest group of flowers is the (.+)\.$/, /^The favourite fruit is (.+)\.$/, /^The most jars were filled on (.+)\.$/];
  const find = (res: RegExp[], text: string) => res.map((re) => re.exec(text)).find((m) => m) ?? null;
  /** Is this sentence true of the chart? */
  function holds(text: string, rows: Map<string, number | null>): boolean {
    const most = find(MOST, text);
    if (most) return top(rows) === most[1].toLowerCase();
    const more = find(MORE_THAN, text);
    if (more) return val(rows, more[1]) > val(rows, more[2]);
    const num = find(NUMBER, text);
    if (!num) throw new Error(`not understood: ${text}`);
    const [a, b] = [num[1], num[2]];
    return /^\d+$/.test(a) ? val(rows, b) === Number(a) : val(rows, a) === Number(b);
  }
  /** The sentences under the chart, each with its letter. */
  const says = (q: QuestionInstance) => [...draw(q).matchAll(/data-testid="pick-\w"><b aria-hidden="true">(\w)<\/b><span>([^<]+)<\/span>/g)].map((m) => ({ letter: m[1], text: m[2] }));
  it('exactly one of the three sentences is true, and its letter is the marked one', () => {
    const kinds = new Set<string>();
    const letters = new Set<string>();
    for (const q of many('a10-a-true', 300)) {
      const rows = read(q);
      const lines = says(q);
      expect(lines.map((l) => l.letter)).toEqual(['A', 'B', 'C']);
      expect(options(q)).toEqual(['A', 'B', 'C']);
      const truth = lines.filter((l) => holds(l.text, rows));
      expect(truth.map((l) => l.letter), lines.map((l) => l.text).join(' | ')).toEqual([said(q)]);
      kinds.add(find(MOST, truth[0].text) ? 'most' : find(MORE_THAN, truth[0].text) ? 'more' : 'number');
      letters.add(said(q));
    }
    expect([...kinds].sort()).toEqual(['more', 'most', 'number']);
    expect([...letters].sort()).toEqual(['A', 'B', 'C']);
  });
});

describe('what the child did stays on the screen after the answer is checked', () => {
  const after = (q: QuestionInstance, work: Record<string, unknown>) => renderToStaticMarkup(createElement(SceneView, { q, work, setWork: () => undefined, response: undefined, setResponse: () => undefined, interactive: false, reveal: 0 } as never));
  it('the tally marks, the pictures that were put up, and the bar that was raised', () => {
    const watch = generateQuestion('a10-e-mark', 3);
    if (watch.scene.type !== 'watch') throw new Error();
    const { items, target } = watch.scene;
    const mine = items.flatMap((id, i) => (id === target ? [i] : [])).slice(0, 3);
    expect(after(watch, { on: mine })).toContain('data-marks="3"');
    expect(strokes(after(watch, { on: mine }))).toBe(3);
    // a tap on a visitor of another kind never makes a mark
    expect(after(watch, { on: [items.findIndex((id) => id !== target)] })).toContain('data-marks="0"');
    const pics = generateQuestion('a10-p-draw', 3);
    expect(after(pics, { n: 2 })).toContain('data-put="2"');
    expect(after(pics, { n: 2 })).not.toContain('data-testid="pic-more"');
    const bar = generateQuestion('a10-p-raise', 3);
    expect(after(bar, { h: 4 })).toContain('data-put="4"');
    expect(after(bar, { h: 4 })).not.toContain('role="button"');
  });
  it('a hint never draws the answer: the asked row lights up, but nothing is counted for the child', () => {
    for (const id of ['a10-p-key', 'a10-p-half', 'a10-a-keyAll']) {
      const q = generateQuestion(id, 5);
      expect(draw(q, 2, true), id).not.toMatch(/<small>/);
      expect(draw(q, SOLUTION, true), id).toMatch(/<small>\d+<\/small>/);
    }
    for (const id of ['a10-p-most', 'a10-p-second', 'a10-p-same', 'a10-a-true']) {
      const q = generateQuestion(id, 5);
      expect(draw(q, 2, true), id).not.toMatch(/class="(lit|bar-col lit)"/);
    }
    const raise = generateQuestion('a10-p-raise', 5);
    expect(draw(raise, 2, true)).not.toContain('class="guide"');
    expect(draw(raise, 2, true, { h: 3 })).toContain('class="guide"');
  });
});

describe('rules of the chapter', () => {
  const all = templatesFor('A10');
  it('23 question types, every one of them sound, with at least three choices', () => {
    expect(all).toHaveLength(23);
    for (const tpl of all) for (const q of many(tpl.id, 150)) {
      expect(validateQuestion(q), tpl.id).toEqual([]);
      if (q.answer.kind === 'choice') {
        expect(q.answer.options.length, tpl.id).toBeGreaterThanOrEqual(3);
        expect(new Set(options(q)).size, tpl.id).toBe(q.answer.options.length);
      }
    }
  });
  it('every sentence exists in both languages, and a worksheet never asks for a tap', () => {
    for (const tpl of all) for (const q of many(tpl.id, 40)) for (const lang of ['en', 'ta'] as const) {
      const labels = q.answer.kind === 'choice' ? q.answer.options.map((o) => o.label) : [];
      for (const m of [q.prompt, q.plain ?? q.prompt, q.explain, ...q.hints, ...labels]) {
        for (const k of keysOf(m)) expect(hasKey(k, lang), `${tpl.id} ${k} ${lang}`).toBe(true);
        expect(t(m, lang), tpl.id).not.toMatch(/\{|\}|undefined|NaN/);
      }
      expect(t(q.plain ?? q.prompt, lang), tpl.id).not.toMatch(/\btap\b|தட்டு|தொடு|\braise\b|put up|ஒட்டு|உயர்த்து/i);
    }
  });
  it('a name on a chart or a button starts with a capital letter; inside a sentence it does not', () => {
    const q = generateQuestion('a10-p-most', 9);
    for (const o of options(q)) expect(o[0], o).toBe(o[0].toUpperCase());
    expect(t({ k: 'cap', p: { m: { k: 'data.c.bee' } } }, 'en')).toBe('Bees');
    expect(t({ k: 'cap', p: { m: { k: 'data.c.bee' } } }, 'ta')).toBe(t('data.c.bee', 'ta'));
    expect(keysOf({ k: 'cap', p: { m: { k: 'data.c.bee' } } })).toEqual(['data.c.bee']);
  });
  it('every scene has its words in both languages, in every state', () => {
    for (const tpl of all) for (const [interactive, reveal] of [[true, 0], [true, 1], [true, 2], [false, 0], [false, SOLUTION]] as const) for (const seed of [11, 12, 13]) {
      const html = draw(generateQuestion(tpl.id, seed), reveal, interactive);
      expect(html, tpl.id).toContain('scene');
      expect(html, tpl.id).not.toMatch(/NaN|undefined|\{\w+\}|>(data|chart|tally|pics|graph|watch)\.[a-z]+[A-Za-z.]*</);
    }
  });
  it('the words of this chapter are not in any other pack, and the model papers have no data question', () => {
    const others = import.meta.glob<{ EN?: Record<string, string> }>('../../src/i18n/packs/*.ts', { eager: true });
    for (const [file, mod] of Object.entries(others)) if (!file.endsWith('/data.ts')) for (const k of Object.keys(mod.EN ?? {})) expect(k in DATA_EN, `${k} is also in ${file}`).toBe(false);
    expect(PAPER_TOPICS.reduce((s, x) => s + x.weight, 0)).toBe(100);
    expect(PAPER_TOPICS.flatMap((x) => x.templates).some((id) => id.startsWith('a10-'))).toBe(false);
  });
});

describe('Bee Flight at the garden count', () => {
  it('every gate is worked out again from the words', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 300; seed++) for (const q of advanceFlightRun('a10', seed)) {
      const text = t(q.prompt, 'en');
      const ans = (q.choices.find((c) => c.correct)!.visual as { n: number }).n;
      const n = (text.match(/\d+/g) ?? []).map(Number);
      seen.add(q.skill);
      if (q.skill === 'tallyOf') { expect(text).toMatch(/bundles of five and \d single marks/); expect(ans, text).toBe(n[0] * 5 + n[1]); }
      else if (q.skill === 'keyTimes') { expect(text).toMatch(/How many do \d+ pictures stand for/); expect(ans, text).toBe(n[0] * n[1]); }
      else if (q.skill === 'picturesFor') { expect(text).toMatch(/How many pictures show/); expect(ans * n[0], text).toBe(n[1]); }
      else if (q.skill === 'barGap') { expect(text).toMatch(/How much taller is the first bar/); expect(ans, text).toBe(n[0] - n[1]); }
      else { expect(text).toMatch(/How many is that altogether/); expect(ans, text).toBe(n[0] + n[1] + n[2]); }
    }
    expect(seen.size).toBe(5);
  });
});
