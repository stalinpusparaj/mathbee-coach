import type { TemplateDef, Generated } from '../template';
import { choice, diagnoseNumber, notes, numberChoice, opt, responseNumber } from '../template';
import { addWeekdays, daysInMonth, FACT_VALUE, nthWeekdayOfMonth, weekdayOf, WEEKDAY_KEYS } from '../math';
import { msg, type ErrorTag, type FactId, type Msg, type QuestionInstance, type Response } from '../types';
import type { Rng } from '../rng';

/**
 * A05 Time and calendar (Advance): Owl's time tower. The words of the clock ("quarter to 5"), days and
 * months in order, what a unit is worth, and walking on a real calendar. A date question always says
 * whether both ends count, because that is where real papers catch children out.
 */

// ---------- the clock in words ----------
const nextHour = (h: number) => (h % 12) + 1;
const prevHour = (h: number) => ((h + 10) % 12) + 1;
/** "quarter past 4", "20 minutes to 5" */
export function clockWords(h: number, m: number): Msg {
  if (m === 0) return msg('time.oclock', { h });
  if (m === 15) return msg(`time.quarterPast.${h}`);
  if (m === 30) return msg(`time.halfPast.${h}`);
  if (m === 45) return msg(`time.quarterTo.${nextHour(h)}`);
  return m < 30 ? msg('time.past', { m, h }) : msg('time.to', { m: 60 - m, h: nextHour(h) });
}
const MINUTES = [5, 10, 15, 15, 20, 25, 30, 35, 40, 45, 45, 50, 55];
const pickTime = (rng: Rng): [number, number] => [rng.int(1, 12), rng.pick(MINUTES)];
const tid = (h: number, m: number) => `t${h}:${m}`;
/** The real slips: past and to mixed up, and "to" said with the hour that has already struck. */
function clockSlips(h: number, m: number): [number, number][] {
  if (m === 30) return [[nextHour(h), 30], [prevHour(h), 30], [h, 0], [6, (h % 12) * 5]];
  return [[m > 30 ? nextHour(h) : prevHour(h), 60 - m], [m > 30 ? prevHour(h) : nextHour(h), m], [h, 60 - m], [m > 30 ? nextHour(h) : prevHour(h), m]];
}
const clockHints = (h: number, m: number) => [
  msg(m > 30 ? 'hint.a05.nearly' : 'hint.a05.justPast', { h: m > 30 ? nextHour(h) : h }),
  m === 30 ? msg('hint.a05.half') : msg(m > 30 ? 'hint.a05.stillTo' : 'hint.a05.gonePast', { m: m > 30 ? 60 - m : m }),
];
const explainClock = (h: number, m: number) => msg('a05.explainClock', { words: clockWords(h, m), t: `${h}:${String(m).padStart(2, '0')}` });
const timeOf = (r: Response): [number, number] | null => {
  if (r.kind === 'time') return [r.h, r.m];
  const hit = r.kind === 'choice' && r.value ? /^t(\d+):(\d+)$/.exec(r.value) : null;
  return hit ? [Number(hit[1]), Number(hit[2])] : null;
};
const clockDiag = (q: QuestionInstance, r: Response): ErrorTag | null => {
  const got = timeOf(r);
  if (!got || q.scene.type !== 'clock') return 'no-answer';
  const { h, m } = q.scene;
  if (got[0] === h && got[1] === m) return null;
  if (got[1] === 60 - m) return 'past-to-mixed';
  return got[1] === m ? 'hour-hand-position' : 'other';
};

// ---------- days, months ----------
const day = (d: number) => msg(`day.${WEEKDAY_KEYS[d]}`);
const month = (m: number) => msg(`month.${m}`);
const wrapMonth = (m: number) => ((m - 1 + 12) % 12) + 1;

function dayChoice(rng: Rng, right: number) {
  const others = rng.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3).map((k) => addWeekdays(right, k));
  return choice([right, ...others].map((d) => opt(`d${d}`, day(d))), `d${right}`, rng);
}
/** A walk along the week: from a known day, some steps on or back. */
function walk(rng: Rng, key: string, from: number, by: number, hint: Msg): Generated {
  const right = addWeekdays(from, by);
  return {
    prompt: msg(key, { day: day(from) }),
    scene: { type: 'week', start: from, offset: Math.abs(by), direction: by > 0 ? 'after' : 'before' },
    answer: dayChoice(rng, right),
    hints: [hint, msg(by > 0 ? 'hint.c11.walkForward' : 'hint.c11.walkBack', { day: day(from) })],
    explain: msg('a05.explainWalk', { from: day(from), n: Math.abs(by), dir: msg(by > 0 ? 'a05.on' : 'a05.back'), to: day(right) }),
  };
}
const walkDiag: TemplateDef['diagnose'] = (q, r) => {
  if (q.scene.type !== 'week' || r.kind !== 'choice' || !r.value) return 'no-answer';
  const got = Number(r.value.slice(1));
  const { start = 0, offset = 0, direction } = q.scene;
  const by = direction === 'before' ? -offset : offset;
  if (got === addWeekdays(start, by)) return null;
  if (got === addWeekdays(start, -by)) return 'sequence-direction';
  return Math.abs(by) > 1 && got === addWeekdays(start, by - Math.sign(by)) ? 'week-offset-inclusive' : 'other';
};

function monthChoice(rng: Rng, right: number, wrong: number[]): Extract<Generated['answer'], { kind: 'choice' }> {
  const list = [...new Set([right, ...wrong.map(wrapMonth)])].slice(0, 4);
  return { kind: 'choice', options: rng.shuffle(list.map((m) => opt(`m${m}`, month(m)))), value: `m${right}` };
}
const LONG = [1, 3, 5, 7, 8, 10, 12];
const THIRTY = [4, 6, 9, 11];

// ---------- the calendar ----------
const pickMonth = (rng: Rng) => ({ y: rng.int(2025, 2028), m: rng.int(1, 12) });
/** the date shown is tapped on the calendar, or typed */
function onCalendar(y: number, m: number, marks: number[], value: number, tap: boolean, clue?: { column?: number; days?: [number, number] }): Pick<Generated, 'scene' | 'answer' | 'plainPicture'> {
  return { scene: { type: 'calendar', year: y, month: m, marks, ...(tap ? { tap } : {}), ...(clue ? { clue } : {}) }, answer: { kind: 'number', value, min: 1, max: 60 }, plainPicture: true };
}
const dateDiag = (steps: (q: QuestionInstance) => number): TemplateDef['diagnose'] => (q, r) => {
  if (q.answer.kind !== 'number') return null;
  const got = responseNumber(r);
  const by = steps(q);
  // the starting date was counted as step one
  return got !== null && got !== q.answer.value && got === q.answer.value - Math.sign(by) ? 'week-offset-inclusive' : diagnoseNumber(q.answer.value, r);
};

// ---------- units ----------
const FACTS: FactId[] = ['hour', 'day', 'week', 'year'];
/** Statements for Owl's board; `n` is the number a wrong one gets changed in. */
const STATEMENTS: [string, number, number[]][] = [
  ['fact.hour', 60, [50, 100, 30]], ['fact.day', 24, [12, 20, 25]], ['fact.week', 7, [5, 6, 8]], ['fact.year', 12, [10, 11, 24]],
  ['fact.yearDays', 365, [300, 360, 356]], ['fact.halfHour', 30, [50, 20, 15]], ['fact.quarterHour', 15, [25, 20, 10]], ['fact.twoWeeks', 14, [10, 12, 20]],
];

export const A05: TemplateDef[] = [
  // ---- Explore ----
  {
    id: 'a05-e-words', category: 'A05', stage: 'explore', subskill: 'A05.clock', source: 'observed',
    title: 'Read a clock in words: past, half past, quarter, to',
    generate: (rng) => {
      const [h, m] = pickTime(rng);
      const list = [[h, m] as [number, number], ...clockSlips(h, m)].slice(0, 4);
      return {
        prompt: msg('a05.words'),
        scene: { type: 'clock', h, m, mode: 'read' },
        answer: choice(list.map(([x, y]) => opt(tid(x, y), clockWords(x, y))), tid(h, m), rng),
        hints: clockHints(h, m), explain: explainClock(h, m), plainPicture: true,
      };
    },
    diagnose: clockDiag,
  },
  {
    id: 'a05-e-which', category: 'A05', stage: 'explore', subskill: 'A05.clock', source: 'observed',
    title: 'Which clock shows quarter to 5?',
    generate: (rng) => {
      const [h, m] = pickTime(rng);
      const list = [[h, m] as [number, number], ...clockSlips(h, m)].slice(0, 3);
      return {
        prompt: msg('a05.which', { words: clockWords(h, m) }),
        scene: { type: 'clock', h, m, mode: 'digital', words: clockWords(h, m) },
        answer: choice(list.map(([x, y], i) => opt(tid(x, y), msg('a05.clockName', { n: i + 1 }), { type: 'clock', h: x, m: y })), tid(h, m), rng),
        hints: clockHints(h, m), explain: explainClock(h, m),
      };
    },
    diagnose: clockDiag,
  },
  {
    id: 'a05-e-set', category: 'A05', stage: 'explore', subskill: 'A05.clock', source: 'observed',
    title: 'Set the clock to a time given in words',
    generate: (rng) => {
      const [h, m] = pickTime(rng);
      return {
        prompt: msg('a05.set', { words: clockWords(h, m) }),
        scene: { type: 'clock', h, m, mode: 'set', startH: ((h + rng.int(1, 4)) % 12) + 1, startM: 0 },
        answer: { kind: 'time', h, m },
        hints: clockHints(h, m), explain: explainClock(h, m),
      };
    },
    diagnose: clockDiag,
  },
  {
    id: 'a05-e-shift', category: 'A05', stage: 'explore', subskill: 'A05.days', source: 'observed',
    title: 'Today is Tuesday: the day after tomorrow, the day before yesterday',
    generate: (rng) => {
      const by = rng.pick([1, -1, 2, 2, -2, -2]);
      const key = by === 2 ? 'a05.afterTomorrow' : by === -2 ? 'a05.beforeYesterday' : by === 1 ? 'c11.tomorrow' : 'c11.yesterday';
      return walk(rng, key, rng.int(0, 6), by, msg('hint.a05.todayFirst', { n: Math.abs(by) }));
    },
    diagnose: walkDiag,
  },
  {
    id: 'a05-e-between', category: 'A05', stage: 'explore', subskill: 'A05.days', source: 'observed',
    title: 'The day between two days, and the 4th day from Monday',
    generate: (rng) => {
      if (rng.bool(0.6)) {
        const d = rng.int(0, 6);
        const [a, b] = [addWeekdays(d, -1), addWeekdays(d, 1)];
        return {
          prompt: msg('a05.between', { a: day(a), b: day(b) }),
          scene: { type: 'week', highlight: [a, b] },
          answer: dayChoice(rng, d),
          hints: [msg('hint.a05.afterFirst', { day: day(a) }), msg('hint.c11.wrap')],
          explain: msg('a05.explainBetween', { a: day(a), d: day(d), b: day(b) }),
        };
      }
      const k = rng.int(3, 7);
      return {
        prompt: msg('a05.nthDayOfWeek', { k }),
        scene: { type: 'week', start: 0, offset: k - 1, direction: 'after' },
        answer: dayChoice(rng, k - 1),
        hints: [msg('hint.a05.mondayIsOne'), msg('hint.c11.sing')],
        explain: msg('a05.explainNthDay', { k, day: day(k - 1) }),
      };
    },
    diagnose: () => 'other',
  },
  // ---- Practise ----
  {
    id: 'a05-p-month', category: 'A05', stage: 'practise', subskill: 'A05.months', source: 'observed',
    title: 'The month before, after or between',
    generate: (rng) => {
      const right = rng.int(1, 12);
      const kind = rng.pick(['after', 'before', 'between'] as const);
      const a = wrapMonth(right - 1);
      const b = wrapMonth(right + 1);
      const marks = kind === 'after' ? [a] : kind === 'before' ? [b] : [a, b];
      return {
        prompt: kind === 'between' ? msg('a05.monthBetween', { a: month(a), b: month(b) }) : msg(kind === 'after' ? 'a05.monthAfter' : 'a05.monthBefore', { m: month(marks[0]) }),
        scene: { type: 'year', ask: 'order', marks, target: right },
        answer: monthChoice(rng, right, [right + 2, right - 2, kind === 'before' ? right + 3 : right - 3]),
        hints: [msg('hint.a05.sayMonths'), msg('hint.a05.yearWraps')],
        explain: msg('a05.explainMonths', { a: month(a), m: month(right), b: month(b) }),
      };
    },
    diagnose: () => 'sequence-direction',
  },
  {
    id: 'a05-p-nthMonth', category: 'A05', stage: 'practise', subskill: 'A05.months', source: 'observed',
    title: 'Which is the 9th month?',
    generate: (rng) => {
      const k = rng.int(2, 12);
      return {
        prompt: msg('a05.nthMonth', { k }),
        scene: { type: 'year', ask: 'nth', marks: [], target: k, tap: true },
        answer: { ...monthChoice(rng, k, [k + 1, k - 1, k + 2]), byScene: true },
        hints: [msg('hint.a05.januaryIsOne'), msg('hint.a05.countMonths', { k })],
        explain: msg('a05.explainNthMonth', { m: month(k), k }),
      };
    },
    diagnose: (q, r) => (r.kind === 'choice' && r.value && q.scene.type === 'year' && Math.abs(Number(r.value.slice(1)) - (q.scene.target ?? 0)) === 1 ? 'off-by-one' : 'other'),
  },
  {
    id: 'a05-p-monthDays', category: 'A05', stage: 'practise', subskill: 'A05.months', source: 'observed',
    title: 'How long the months are: 30 days, 31 days, and February',
    generate: (rng) => {
      const kind = rng.pick(['thirty', 'long', 'feb', 'count', 'count'] as const);
      if (kind === 'count') {
        const m = rng.pick([...LONG, ...THIRTY]);
        const n = LONG.includes(m) ? 31 : 30;
        return {
          prompt: msg('a05.howLong', { m: month(m) }),
          scene: { type: 'year', ask: 'length', marks: [m] },
          answer: numberChoice(rng, n, [28, 30, 31, 32].filter((x) => x !== n)),
          hints: [msg('hint.a05.knuckles'), msg('hint.a05.knuckleRule')],
          explain: msg('a05.explainLength', { m: month(m), n }),
        };
      }
      const right = kind === 'feb' ? 2 : rng.pick(kind === 'thirty' ? THIRTY : LONG);
      const others = rng.shuffle(kind === 'thirty' ? [...LONG, 2] : kind === 'long' ? [...THIRTY, 2] : [...LONG, ...THIRTY]);
      return {
        prompt: msg(kind === 'feb' ? rng.pick(['a05.shortest', 'a05.neither']) : 'a05.whichLong', { n: kind === 'thirty' ? 30 : 31 }),
        scene: { type: 'year', ask: 'length', marks: [], target: right },
        answer: choice([right, ...others.slice(0, 3)].map((m) => opt(`m${m}`, month(m))), `m${right}`, rng),
        hints: [msg('hint.a05.knuckles'), msg('hint.a05.knuckleRule')],
        explain: kind === 'feb' ? msg('a05.explainFeb') : msg('a05.explainLength', { m: month(right), n: kind === 'thirty' ? 30 : 31 }),
      };
    },
    diagnose: () => 'month-length',
  },
  {
    id: 'a05-p-monthsGap', category: 'A05', stage: 'practise', subskill: 'A05.months', source: 'observed',
    title: 'How many months lie between two months (the two are not counted)',
    generate: (rng) => {
      const a = rng.int(1, 9);
      const b = rng.int(a + 2, Math.min(12, a + 7));
      return {
        prompt: msg('a05.monthsGap', { a: month(a), b: month(b) }),
        scene: { type: 'year', ask: 'between', marks: [a, b] },
        answer: { kind: 'number', value: b - a - 1, min: 0, max: 12 },
        hints: [msg('hint.a05.startAfter', { m: month(a + 1) }), msg('hint.a05.stopBefore', { m: month(b) })],
        explain: msg('a05.explainMonthsGap', { a: month(a), b: month(b), n: b - a - 1 }),
      };
    },
    diagnose: (q, r) => {
      const over = (responseNumber(r) ?? 0) - (q.answer.kind === 'number' ? q.answer.value : 0);
      return over === 1 || over === 2 ? 'elapsed-vs-inclusive' : 'other';
    },
  },
  {
    id: 'a05-p-units', category: 'A05', stage: 'practise', subskill: 'A05.units', source: 'observed',
    title: 'Minutes in 2 hours, hours in a day, months in 3 years, turns of the long hand',
    generate: (rng) => {
      const [ask, n] = rng.pick([['hour', 1], ['hour', 2], ['hour', 3], ['hour', 4], ['day', 1], ['day', 2], ['week', 2], ['week', 3], ['year', 1], ['year', 2], ['year', 3], ['year', 5]] as [FactId, number][]);
      const per = FACT_VALUE[ask];
      const turns = ask === 'hour' && n < 4 && rng.bool();
      return {
        prompt: msg(turns ? 'a05.turns' : `a05.units.${ask}`, { n }),
        scene: { type: 'board', facts: FACTS, ask, n },
        answer: { kind: 'number', value: per * n, min: 0, max: 300 },
        hints: [msg(turns && n > 1 ? 'hint.a05.oneTurn' : n > 1 ? 'hint.a05.board' : `hint.a05.think.${ask}`), msg(n > 1 ? 'hint.a05.again' : 'hint.a05.readBoard', { per, n, sum: Array.from({ length: n }, () => per).join(' + ') })],
        explain: n > 1 ? msg('a04.explain', { rows: n, cells: per, total: per * n }) : msg(`board.${ask}`, { n: per }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'board') return null;
      const per = FACT_VALUE[q.scene.ask];
      const got = responseNumber(r);
      return got === per && q.scene.n > 1 ? 'intermediate-step' : got === per + q.scene.n ? 'added-not-multiplied' : 'other';
    },
  },
  {
    id: 'a05-p-fib', category: 'A05', stage: 'practise', subskill: 'A05.units', source: 'observed',
    title: 'Three true time facts and one that is not',
    generate: (rng) => {
      const four = rng.shuffle(STATEMENTS).slice(0, 4);
      // "2 weeks = 14 days" beside a wrong week would help or confuse, so a wrong number is always far off
      const list = four.map(([k, n, wrong], i) => ({ id: k.slice(5), label: msg(k, { n: i === 0 ? rng.pick(wrong) : n }), work: msg(i === 0 ? 'a05.noteLook' : 'a05.noteTrue') }));
      return {
        prompt: msg('a05.fib'),
        ...notes(rng, list, list[0].id),
        hints: [msg('hint.a05.checkEach'), msg('hint.a05.lookMark')],
        explain: msg(four[0][0], { n: four[0][1] }),
      };
    },
    diagnose: () => 'other',
  },
  {
    id: 'a05-p-open', category: 'A05', stage: 'practise', subskill: 'A05.weeks', source: 'observed',
    title: 'Weeks and days into days (3 weeks and 2 days = 23 days)',
    generate: (rng) => {
      const w = rng.int(1, 6);
      const extra = w === 1 ? rng.int(1, 6) : rng.bool(0.5) ? 0 : rng.int(1, 6);
      const days = w * 7 + extra;
      return {
        prompt: extra ? msg('a05.weeksDays', { w, d: extra }) : msg('a05.weeks', { w }),
        plain: extra ? msg('a05.weeksDaysPlain', { w, d: extra }) : msg('a05.weeksPlain', { w }),
        scene: { type: 'weeks', days, mode: 'open' },
        answer: { kind: 'number', value: days, min: 0, max: 100 },
        hints: [msg('hint.a05.weekIsSeven'), msg('hint.a05.countSevens', { seq: Array.from({ length: Math.max(1, w - 1) }, (_, i) => (i + 1) * 7).join(', ') })],
        explain: extra ? msg('a05.explainWeeksDays', { w, x: w * 7, d: extra, days }) : msg('a04.explain', { rows: w, cells: 7, total: days }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'weeks') return null;
      const { days } = q.scene;
      const got = responseNumber(r);
      if (got !== null && got !== days && got === Math.floor(days / 7) * 7) return 'intermediate-step';
      return got === days - 7 || got === days + 7 ? 'one-group-off' : diagnoseNumber(days, r);
    },
  },
  {
    id: 'a05-p-bundle', category: 'A05', stage: 'practise', subskill: 'A05.weeks', source: 'observed',
    title: 'Bundle days into weeks: 31 days = 4 weeks and 3 days',
    generate: (rng) => {
      const days = rng.pick([14, 21, 28, 30, 31, 35, rng.int(10, 48), rng.int(10, 48), rng.int(10, 48)]);
      const [w, d] = [Math.floor(days / 7), days % 7];
      return {
        prompt: msg('a05.bundle', { n: days }), plain: msg('a05.bundlePlain', { n: days }),
        scene: { type: 'weeks', days, mode: 'bundle' },
        answer: { kind: 'fields', fields: [{ id: 'w', label: msg('a05.fieldWeeks'), value: w }, { id: 'd', label: msg('a05.fieldDays'), value: d }] },
        hints: [msg('hint.a05.takeSevens'), msg('hint.a05.countSevens', { seq: Array.from({ length: w }, (_, i) => (i + 1) * 7).join(', ') })],
        explain: msg('a05.explainBundle', { n: days, w, d }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'weeks' || r.kind !== 'fields') return null;
      const [w, d] = [r.values.w ?? 0, r.values.d ?? 0];
      return w * 7 + d === q.scene.days ? 'regroup-missed' : w === Math.floor(q.scene.days / 7) ? 'off-by-one' : 'one-group-off';
    },
  },
  // ---- Apply ----
  {
    id: 'a05-a-daysOn', category: 'A05', stage: 'apply', subskill: 'A05.grid', source: 'observed',
    title: 'On a calendar: the date 5 days after or before',
    generate: (rng) => {
      const { y, m } = pickMonth(rng);
      const n = rng.int(3, 10);
      const after = rng.bool(0.6);
      const d = after ? rng.int(1, daysInMonth(y, m) - n) : rng.int(n + 1, daysInMonth(y, m));
      const value = after ? d + n : d - n;
      return {
        prompt: msg(after ? 'a05.daysAfter' : 'a05.daysBefore', { n, d, m: month(m) }),
        ...onCalendar(y, m, [d], value, true),
        hints: [msg('hint.a05.nextIsOne', { d: after ? d + 1 : d - 1 }), msg('hint.a05.rowIsSeven')],
        explain: msg(after ? 'a02.explain' : 'a03.explainStory', { a: d, b: n, s: value }),
      };
    },
    diagnose: dateDiag((q) => (q.prompt.k === 'a05.daysAfter' ? 1 : -1)),
  },
  {
    id: 'a05-a-weeksOn', category: 'A05', stage: 'apply', subskill: 'A05.grid', source: 'observed',
    title: 'On a calendar: the date 2 weeks after or before',
    generate: (rng) => {
      const { y, m } = pickMonth(rng);
      const w = rng.int(1, 3);
      const after = rng.bool(0.6);
      const d = after ? rng.int(1, 28 - w * 7) : rng.int(w * 7 + 1, daysInMonth(y, m));
      const value = after ? d + w * 7 : d - w * 7;
      return {
        prompt: msg(after ? 'a05.weeksAfter' : 'a05.weeksBefore', { w, d, m: month(m) }),
        ...onCalendar(y, m, [d], value, true),
        hints: [msg('hint.a05.sameColumn'), msg(after ? 'hint.a05.rowsDown' : 'hint.a05.rowsUp', { w })],
        explain: msg('a05.explainWeeksOn', { w, days: w * 7, d, op: after ? '+' : '−', value, day: day(weekdayOf(y, m, value)) }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'calendar' || q.answer.kind !== 'number') return null;
      const got = responseNumber(r);
      const d = q.scene.marks?.[0] ?? 0;
      return got !== null && got !== q.answer.value && (got - d) % 7 === 0 ? 'one-group-off' : 'weekday-column';
    },
  },
  {
    id: 'a05-a-nthDay', category: 'A05', stage: 'apply', subskill: 'A05.grid', source: 'observed',
    title: 'On a calendar: the date of the third Saturday',
    generate: (rng) => {
      const { y, m } = pickMonth(rng);
      const wd = rng.int(0, 6);
      const k = rng.int(2, 4);
      const value = nthWeekdayOfMonth(y, m, wd, k)!;
      return {
        prompt: msg('a05.nthDay', { k, day: day(wd), m: month(m) }),
        ...onCalendar(y, m, [], value, true, { column: wd }),
        hints: [msg('hint.c13.findColumn', { day: day(wd) }), msg('hint.a05.countDown', { k, first: nthWeekdayOfMonth(y, m, wd, 1)! })],
        explain: msg('a05.explainNthDate', { k, day: day(wd), list: Array.from({ length: k }, (_, i) => nthWeekdayOfMonth(y, m, wd, i + 1)!).join(', ') }),
      };
    },
    diagnose: (q, r) => {
      if (q.scene.type !== 'calendar' || q.answer.kind !== 'number') return null;
      const got = responseNumber(r);
      return got !== null && got !== q.answer.value && (got - q.answer.value) % 7 === 0 ? 'one-group-off' : 'weekday-column';
    },
  },
  {
    id: 'a05-a-run', category: 'A05', stage: 'apply', subskill: 'A05.grid', source: 'observed',
    title: 'On a calendar: how many days (or weeks) from one date to another, both counted',
    generate: (rng) => {
      const { y, m } = pickMonth(rng);
      const weeks = rng.bool(0.3) ? rng.int(1, 3) : 0;
      const n = weeks ? weeks * 7 : rng.int(4, 15);
      const a = rng.int(1, daysInMonth(y, m) - n + 1);
      const b = a + n - 1;
      return {
        prompt: msg(weeks ? 'a05.runWeeks' : rng.pick(['a05.runCamp', 'a05.runMarket']), { a, b, m: month(m) }),
        ...onCalendar(y, m, [a, b], weeks || n, false, { days: [a, b] }),
        hints: [msg('hint.c13.countBoth'), msg(weeks ? 'hint.a05.bundleRun' : 'hint.c13.plusOne', weeks ? {} : { d: b - a, a, b })],
        explain: weeks ? msg('a05.explainRunWeeks', { a, b, n, w: weeks }) : msg('a05.explainRun', { a, b, e: b - a, n }),
      };
    },
    diagnose: (q, r) => (q.answer.kind === 'number' && responseNumber(r) === q.answer.value - 1 ? 'elapsed-vs-inclusive' : 'other'),
  },
  {
    id: 'a05-a-dayTurn', category: 'A05', stage: 'apply', subskill: 'A05.puzzles', source: 'observed',
    title: 'Yesterday was Monday: what day is tomorrow?',
    generate: (rng) => {
      const on = rng.bool();
      return walk(rng, on ? 'a05.yesterdayWas' : 'a05.tomorrowIs', rng.int(0, 6), on ? 2 : -2, msg('hint.a05.findToday'));
    },
    diagnose: walkDiag,
  },
  {
    id: 'a05-a-dayPuzzle', category: 'A05', stage: 'apply', subskill: 'A05.puzzles', source: 'observed',
    title: 'The day before yesterday was Monday: what is the day after tomorrow?',
    generate: (rng) => {
      const [key, by] = rng.pick([['a05.puzzle4', 4], ['a05.puzzleBack4', -4], ['a05.puzzle3', 3], ['a05.puzzleBack3', -3]] as [string, number][]);
      return walk(rng, key, rng.int(0, 6), by, msg('hint.a05.findToday'));
    },
    diagnose: walkDiag,
  },
];
