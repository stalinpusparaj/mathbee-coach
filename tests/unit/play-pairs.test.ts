import { describe, it, expect } from 'vitest';
import { playGame, playRounds } from '../../src/play';
import { PAIRS_START, glowing, press, type Face, type PairsRound, type PairsState } from '../../src/play/games/pairs';
import { t } from '../../src/i18n/i18n';

const g = playGame('pairs')!;
const TIERS = ['class1', 'advance'] as const;
const all = (tier: (typeof TIERS)[number], seeds = 160) => Array.from({ length: seeds }, (_, s) => playRounds(g, tier, s + 1) as PairsRound[]);
const at = (id: string) => Number(id.replace('card-', ''));

/** The number of a card, worked out from the signs a child reads on it (not from the game's own rule). */
const text = (f: Face): string => {
  switch (f.k) {
    case 'num': case 'dots': return `${f.n}`;
    case 'sum': return f.parts.join('+');
    case 'minus': return `${f.a}-${f.b}`;
    case 'times': return `${f.a}*${f.b}`;
    case 'part': return `${f.of}/${f.by}`;
  }
};
const worth = (f: Face): number => {
  const [, a, op, b] = text(f).match(/^(\d+)(?:([-*/])(\d+))?$/) ?? [];
  if (!a) return text(f).split('+').reduce((s, x) => s + Number(x), 0);
  return op === '-' ? +a - +b : op === '*' ? +a * +b : op === '/' ? +a / +b : +a;
};
const walk = (cards: Face[], taps: number[]) => taps.reduce((x, i) => { const r = press(cards, x.s, i); return { s: r.s, slips: x.slips + (r.slip ? 1 : 0) }; }, { s: PAIRS_START, slips: 0 } as { s: PairsState; slips: number });

describe('Twin Petals', () => {
  for (const tier of TIERS) it(`${tier}: every number is on exactly two cards, once written and once in another way`, () => {
    for (const rounds of all(tier)) rounds.forEach((r, step) => {
      const by = new Map<number, Face[]>();
      for (const c of r.cards) by.set(worth(c), [...(by.get(worth(c)) ?? []), c]);
      expect(r.cards).toHaveLength(tier === 'class1' && step < 2 ? 6 : 8);
      expect(r.prompt.p).toEqual({ n: by.size });
      for (const [v, fs] of by) {
        expect(fs).toHaveLength(2);
        expect(fs.filter((f) => f.k === 'num')).toHaveLength(1);
        expect(Number.isInteger(v) && v >= 3 && v <= (tier === 'class1' ? 20 : 999)).toBe(true);
      }
      for (const c of r.cards) {
        if (tier === 'class1') expect(['num', 'dots', 'sum']).toContain(c.k);
        if (c.k === 'minus') { expect(c.a).toBeLessThan(100); expect(c.a % 10).toBeLessThan(c.b % 10); expect(c.b).toBeGreaterThan(9); }
        if (c.k === 'sum') expect(Math.min(...c.parts)).toBeGreaterThan(0);
      }
      // the explanation tells the truth, in the words the child reads
      const say = r.why.p!.a;
      const a = typeof say === 'object' ? t(say, 'en') : String(say);
      const signs = r.cards.filter((c) => c.k !== 'num' && worth(c) === r.why.p!.n).map((c) => text(c).match(/\d+/)![0]);
      expect(signs).toHaveLength(1);
      expect(a).toContain(signs[0]);
    });
  });
  for (const tier of TIERS) it(`${tier}: the list solves the round pair by pair, without a slip, and no pair is refused in any order`, () => {
    for (const rounds of all(tier)) for (const r of rounds) {
      const taps = r.solve.map(at);
      expect([...taps].sort((a, b) => a - b)).toEqual(r.cards.map((_, i) => i));
      for (let i = 0; i < taps.length; i += 2) expect(worth(r.cards[taps[i]])).toBe(worth(r.cards[taps[i + 1]]));
      for (const order of [taps, [...taps].reverse()]) {
        const end = walk(r.cards, order);
        expect(end.slips).toBe(0);
        expect(end.s.found).toHaveLength(r.cards.length);
      }
    }
  });
  it('looking is no slip; missing a twin that was seen is one, and the cards wait for the next tap', () => {
    for (const rounds of all('class1', 40)) for (const r of rounds) {
      const [a1, a2, b1, b2, c1] = r.solve.map(at);
      let x = press(r.cards, PAIRS_START, a1);
      x = press(r.cards, x.s, b1);
      expect([x.did, x.slip, x.s.open]).toEqual(['miss', undefined, [a1, b1]]);
      // next tap: both turn back, the tapped one opens; b1 was seen, so the twin of b2 is known
      x = press(r.cards, x.s, b2);
      expect([x.did, x.s.open]).toEqual(['open', [b2]]);
      const slip = press(r.cards, x.s, c1);
      expect(slip.slip?.k).toBe('play.pairs.slip');
      for (const lang of ['en', 'ta'] as const) expect(t(slip.slip!, lang)).not.toMatch(/[{}]|undefined/);
      expect(slip.s.found).toEqual([]);
      expect(press(r.cards, x.s, b1).did).toBe('pair');
      // the same card twice, and a card that has its twin, do nothing
      expect(press(r.cards, x.s, b2).did).toBe('none');
      expect(press(r.cards, walk(r.cards, [a1, a2]).s, a1).did).toBe('none');
      // one of two open cards can be kept
      expect(press(r.cards, slip.s, c1).s.open).toEqual([c1]);
    }
  });
  it('following the glow alone always leads to the end', () => {
    for (const tier of TIERS) for (const rounds of all(tier, 40)) for (const r of rounds) {
      let s = PAIRS_START;
      let n = 0;
      for (; s.found.length < r.cards.length && n < 20; n++) {
        const glow = glowing(r.cards, s);
        const i = s.open.length === 1 ? glow.find((j) => worth(r.cards[j]) === worth(r.cards[s.open[0]]))! : glow[0];
        if (s.open.length === 1 && s.found.length < r.cards.length - 2) expect(glow).toHaveLength(2);
        s = press(r.cards, s, i).s;
      }
      expect(s.found).toHaveLength(r.cards.length);
    }
  });
});
