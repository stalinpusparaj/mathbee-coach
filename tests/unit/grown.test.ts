import { describe, expect, it } from 'vitest';
import { MAX_LEVEL, SKILLS, nightQuestion } from '../../src/grown/bank';
import { CLIMB_LIVES, SPRINT_MS, eraseDigit, goOn, passQuestion, scoreOf, startRun, tick, typeDigit, type Run } from '../../src/grown/run';
import { CELL_COUNT, COMB_ROWS, DAILY_STEPS, NEIGHBOURS, dailyComb, makeComb, step, valueOf, wayOn } from '../../src/grown/path';
import { GUESS_KINDS, GUESS_QUESTIONS, fmt, guessPoints, guessRound } from '../../src/grown/guess';
import { cleanGrown, combsDone, emptyGrown, recordComb, recordGuess, recordRun, strengths, weightsOf } from '../../src/grown/stats';
import { parseGrownUps } from '../../src/grown/flag';
import { hasKey, keysOf, t } from '../../src/i18n/i18n';
import { emptyState, exportPayload, migrate, validateImport } from '../../src/persistence/schema';
import { isValidDateStr } from '../../src/learning/dates';
import { GATED_ROUTES } from '../../src/app/store';

const answer = (run: Run, n = run.q.ans) => [...String(n)].reduce((r, d) => typeDigit(r, Number(d)), run);
/** a wrong number of the same length */
const wrong = (run: Run) => answer(run, run.q.ans % 10 === 9 ? run.q.ans - 1 : run.q.ans + 1);

/** Works the question out again from its text alone. */
function solve(text: string): number {
  const n = (text.match(/\d+/g) ?? []).map(Number);
  if (text.includes('?')) return text.includes('×') ? (n[n.length - 1] - (n.length === 3 ? n[1] : 0)) / n[0] : n[1] - n[0];
  if (text.includes('%')) return (n[0] * n[1]) / 100;
  if (text.includes('/')) return (n[0] / n[1]) * n[2];
  if (text.includes('²')) return n[0] ** 2;
  if (text.includes('³')) return n[0] ** 3;
  if (text.includes('√')) return Math.sqrt(n[0]);
  return text.includes('+') ? n[0] + n[1] : text.includes('−') ? n[0] - n[1] : text.includes('×') ? n[0] * n[1] : n[0] / n[1];
}

describe('Night Hive questions', () => {
  it('every skill at every level has the right whole answer, in both languages, and repeats for its seed', () => {
    for (const skill of SKILLS) for (let level = 1; level <= MAX_LEVEL; level++) for (let seed = 1; seed <= 60; seed++) {
      const q = nightQuestion(seed, 3, level, skill);
      const text = t(q.text, 'en');
      expect(q.skill).toBe(skill);
      expect(Number.isInteger(q.ans) && q.ans >= 1 && q.ans < 100_000, text).toBe(true);
      expect(solve(text), text).toBeCloseTo(q.ans, 9);
      expect(keysOf(q.text).every((k) => hasKey(k, 'ta'))).toBe(true);
      expect(nightQuestion(seed, 3, level, skill)).toEqual(q);
    }
  });

  it('mixes the skills, never the same one twice running, and asks weak ones more often', () => {
    const seen: Record<string, number> = {};
    let before: (typeof SKILLS)[number] | undefined;
    for (let i = 0; i < 4000; i++) {
      const q = nightQuestion(7, i, 5, 'all', { pct: 3 }, before);
      expect(q.skill).not.toBe(before);
      before = q.skill;
      seen[q.skill] = (seen[q.skill] ?? 0) + 1;
    }
    expect(Object.keys(seen)).toHaveLength(SKILLS.length);
    expect(seen.pct).toBeGreaterThan(1.6 * seen.add);
  });
});

describe('Sixty Seconds', () => {
  it('checks a number as soon as it is long enough, pays the level, and climbs after two in a row', () => {
    let r = startRun('r1', 'sprint', 11);
    expect([r.level, r.left]).toEqual([2, SPRINT_MS]);
    r = answer(answer(r));
    expect([r.right, r.points, r.level, r.place]).toEqual([2, 4, 3, 2]);
    expect(answer(r).points).toBe(7);
  });

  it('a slip keeps the question for one point; a pass goes on, a level lower; digits can be taken back', () => {
    const r = startRun('r1', 'sprint', 12);
    const s = wrong(r);
    expect([s.q, s.typed, s.slips, s.phase]).toEqual([r.q, '', 1, 'play']);
    const done = answer(s);
    expect([done.right, done.points, done.log[0].right]).toEqual([0, 1, false]);
    const p = passQuestion(r);
    expect([p.place, p.level, p.points, p.log[0].right]).toEqual([1, 1, 0, false]);
    const long = { ...r, q: { ...r.q, ans: 123 } };
    expect(eraseDigit(typeDigit(typeDigit(long, 0), 5)).typed).toBe(''); // a leading zero is replaced
  });

  it('ends exactly when the time is up and then ignores every key', () => {
    let r = startRun('r1', 'sprint', 13);
    for (let i = 0; i < 599; i++) r = tick(r, 100);
    expect(r.phase).toBe('play');
    r = tick(r, 100);
    expect([r.phase, r.left]).toEqual(['over', 0]);
    expect(answer(r)).toEqual(r);
    expect(passQuestion(r)).toEqual(r);
  });
});

describe('The Long Climb', () => {
  it('has no clock, gets harder every third step, and stops after three slips', () => {
    let r = tick(startRun('c1', 'climb', 5), 999_999);
    expect(r.phase).toBe('play');
    for (let i = 0; i < 9; i++) r = answer(r);
    expect([scoreOf(r), r.level, r.lives]).toEqual([9, 4, CLIMB_LIVES]);
    for (let i = 0; i < CLIMB_LIVES; i++) {
      r = wrong(r);
      expect(r.phase).toBe('show'); // the right answer is shown first
      expect(typeDigit(r, 1)).toEqual(r);
      r = goOn(r);
    }
    expect([r.phase, scoreOf(r)]).toEqual(['over', 9]);
  });
  it('stays at the top level for ever', () => {
    let r = startRun('c1', 'climb', 6);
    for (let i = 0; i < 60; i++) r = answer(r);
    expect([r.level, r.right]).toEqual([MAX_LEVEL, 60]);
  });
});

describe('Comb Path', () => {
  it('draws 19 cells in rows of 3, 4, 5, 4 and 3, and every neighbour is a neighbour back', () => {
    expect(COMB_ROWS.map((r) => r.length)).toEqual([3, 4, 5, 4, 3]);
    expect(COMB_ROWS.flat().sort((a, b) => a - b)).toEqual(Array.from({ length: CELL_COUNT }, (_, i) => i));
    expect(COMB_ROWS[2][2]).toBe(0);
    expect(NEIGHBOURS[0]).toHaveLength(6);
    NEIGHBOURS.forEach((ns, i) => ns.forEach((j) => expect(NEIGHBOURS[j]).toContain(i)));
  });

  it('only allows whole numbers from 1 to 999', () => {
    expect([step(12, { op: '÷', n: 3 }), step(13, { op: '÷', n: 3 }), step(5, { op: '−', n: 5 }), step(400, { op: '×', n: 3 })]).toEqual([4, null, null, null]);
  });

  it('four months of daily combs can all be solved in exactly the promised number of steps, no fewer', () => {
    const goals = new Set<string>();
    for (let d = 0; d < 120; d++) {
      const date = new Date(Date.UTC(2027, 0, 1 + d)).toISOString().slice(0, 10);
      DAILY_STEPS.forEach((steps, i) => {
        const comb = dailyComb(date, i);
        const way = wayOn(comb, [])!;
        expect(way, `${date} ${i}`).toHaveLength(steps);
        expect(comb.fewest).toBe(steps);
        // walk it again by hand
        let here = 0;
        let v = comb.start;
        for (const c of way) { expect(NEIGHBOURS[here]).toContain(c); v = step(v, comb.cells[c]!)!; expect(v).not.toBeNull(); here = c; }
        expect(v).toBe(comb.goal);
        expect(valueOf(comb, way)).toBe(comb.goal);
        expect(new Set(way).size).toBe(steps);
        goals.add(`${comb.start}>${comb.goal}`);
      });
    }
    expect(goals.size).toBeGreaterThan(300);
    expect(dailyComb('2027-01-01', 0)).toEqual(dailyComb('2027-01-01', 0));
  });

  it('a hint follows the path already walked, and says so when it leads nowhere', () => {
    const comb = makeComb('x', 4);
    const way = wayOn(comb, [])!;
    expect(wayOn(comb, way.slice(0, 2))).toHaveLength(2);
    const dead = { ...comb, goal: 998, cells: comb.cells.map((c) => c && { op: '+' as const, n: 2 }) };
    expect(wayOn(dead, [way[0]])).toBeNull();
  });
});

describe('Close Enough', () => {
  it('asks eight different kinds, with sensible answers and full text in both languages', () => {
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const round = guessRound(seed);
      expect(new Set(round.map((g) => g.kind)).size).toBe(GUESS_QUESTIONS);
      for (const g of round) {
        kinds.add(g.kind);
        expect(g.ans).toBeGreaterThan(5);
        expect(g.ans).toBeLessThan(100_000);
        for (const lang of ['en', 'ta'] as const) for (const m of [g.text, g.trick]) {
          expect(hasKey(m.k, lang), m.k).toBe(true);
          expect(t(m, lang)).not.toMatch(/[{}]|NaN|undefined|Infinity/);
        }
      }
    }
    expect([...kinds].sort()).toEqual([...GUESS_KINDS].sort());
  });

  it('every quick way that ends in a number is itself close enough for at least two points', () => {
    const rupees = (x: string | number) => Number(String(x).replace(/,/g, ''));
    for (let seed = 1; seed <= 600; seed++) for (const g of guessRound(seed)) {
      const x = rupees(g.trick.p!.x as string);
      const end = { tip: x, off: x, split: x, times: x, year: x - 12, gst: x + rupees(g.trick.p!.a as string), room: x + Number(g.trick.p!.y) }[g.kind];
      if (end !== undefined) expect(guessPoints(g.ans, end), `${t(g.text, 'en')} ${t(g.trick, 'en')}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('gives points for being near, and the nearest whole number is always full marks', () => {
    expect([1000, 1020, 981, 1050, 1100, 1101, 0].map((n) => guessPoints(1000, n))).toEqual([3, 3, 3, 2, 1, 0, 0]);
    expect(guessPoints(7.4, 7)).toBe(3);
    expect([fmt(123456.4), fmt(7.44), fmt(99.96)]).toEqual(['1,23,456', '7.4', '100']);
  });
});

describe('the grown-ups’ own results', () => {
  const run = (id: string, n: number) => { let r = startRun(id, 'sprint', 3); for (let i = 0; i < n; i++) r = answer(r); return r; };

  it('keep the best, count each day once, and count a run once', () => {
    let s = recordRun(emptyGrown(), run('a', 5), '2027-01-01');
    const best = s.best['sprint:all'];
    expect(best).toBe(scoreOf(run('a', 5)));
    expect(recordRun(s, run('a', 5), '2027-01-01')).toBe(s);
    s = recordRun(s, run('b', 2), '2027-01-01');
    expect([s.best['sprint:all'], s.days]).toEqual([best, 1]);
    s = recordGuess(s, 'g', 17, '2027-01-09'); // a week away costs nothing
    expect([s.best.guess, s.days]).toEqual([17, 2]);
    expect(recordRun(s, startRun('z', 'climb', 1), '2027-01-10')).toBe(s);
  });

  it('light each daily comb once and start fresh the next day', () => {
    let s = recordComb(emptyGrown(), '1', 1, '2027-01-01');
    s = recordComb(s, '2', 1, '2027-01-01');
    s = recordComb(s, '3', null, '2027-01-01');
    expect([s.combs, combsDone(s, '2027-01-01'), combsDone(s, '2027-01-02')]).toEqual([2, [1], []]);
  });

  it('name strong and weak skills only after enough answers, and lean towards the weak ones', () => {
    const s = { ...emptyGrown(), skills: { add: { n: 20, right: 19 }, pct: { n: 20, right: 8 }, mul: { n: 3, right: 0 } } };
    expect(strengths(s)).toEqual({ strong: ['add'], grow: ['pct'] });
    expect(weightsOf(s).pct!).toBeGreaterThan(weightsOf(s).add!);
  });

  it('survive saving and a backup, stay out of the children’s profiles, and junk is thrown away', () => {
    const grown = recordComb(recordRun(emptyGrown(), run('a', 5), '2027-01-01'), 'b', 0, '2027-01-01');
    const app = { ...emptyState(), grown };
    expect(migrate(JSON.parse(JSON.stringify(app))).grown).toEqual(grown);
    const back = validateImport(JSON.parse(JSON.stringify(exportPayload(app, 'now'))));
    expect(back.ok && back.state.grown).toEqual(grown);
    expect(back.ok && back.state.profiles).toEqual([]);
    expect(migrate(emptyState()).grown).toBeUndefined();
    expect(cleanGrown('x', isValidDateStr)).toBeUndefined();
    expect(cleanGrown({ days: -4, best: { climb: 1e99, guess: 900, evil: 3 }, skills: { add: { n: 5, right: 50 } }, comb: { date: 'no', done: [0, 9] }, lang: 'fr' }, isValidDateStr))
      .toEqual({ days: 0, best: { climb: 100_000, guess: 24 }, skills: { add: { n: 5, right: 5 } }, combs: 0 });
  });
});

describe('where Night Hive is', () => {
  it('is behind the grown-up question and off in production builds unless switched on', () => {
    expect(GATED_ROUTES).toEqual(expect.arrayContaining(['grown', 'grown-game']));
    expect([parseGrownUps(undefined, false), parseGrownUps(undefined, true), parseGrownUps('1', false), parseGrownUps('0', true)]).toEqual([false, true, true, false]);
  });
});
