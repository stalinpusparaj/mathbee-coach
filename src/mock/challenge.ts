import type { Rng } from '../engine/rng';
import type { CategoryId } from '../engine/types';
import type { DateStr, MockResult, MockState, Profile } from '../learning/types';

/**
 * Bee Challenge (Advance tier): a calm practice paper. Topics come in the proportions of a real
 * competition paper (counted over two model papers) and stay at its level: sums within 100. Division
 * and data have no marks in those papers, so every mark is covered. The child is compared only with their own earlier papers.
 */
export type ChallengeSize = 'sprint' | 'half' | 'full';
export const CHALLENGE_QUESTIONS: Record<ChallengeSize, number> = { sprint: 10, half: 25, full: 50 };
/** minutes at the pace of the real paper (used only when a grown-up switches the clock on) */
export const CHALLENGE_MINUTES: Record<ChallengeSize, number> = { sprint: 12, half: 30, full: 60 };

export const PAPER_TOPICS: { topic: string; weight: number; templates: string[] }[] = [
  { topic: 'numbers', weight: 27, templates: ['a01-e-between', 'a01-p-sign', 'a01-p-order', 'a01-e-read', 'a01-p-even', 'a01-e-successor', 'a01-p-rank', 'a01-e-ordinal', 'a01-e-line', 'a01-a-extreme', 'a07-e-row'] },
  { topic: 'patterns', weight: 9, templates: ['a01-p-intruder', 'a01-e-ones', 'a01-p-run'] },
  { topic: 'add', weight: 12, templates: ['a02-p-three', 'a02-e-pour', 'a02-e-story', 'a02-e-choose', 'a02-e-storyStart', 'a02-e-partner', 'a02-a-riddle', 'a02-a-cross'] },
  { topic: 'sub', weight: 17, templates: ['a03-e-story', 'a03-e-borrow', 'a03-e-storyPart', 'a03-e-plain', 'a03-e-choose', 'a03-e-language'] },
  { topic: 'mixed', weight: 4, templates: ['a03-a-two', 'a03-a-twoAway', 'a03-a-notes', 'a03-a-signs'] },
  { topic: 'mul', weight: 5, templates: ['a04-e-repeat', 'a04-p-rules', 'a04-p-comb', 'a04-a-groups', 'a04-a-viaOne'] },
  { topic: 'time', weight: 11, templates: ['a05-a-nthDay', 'a05-e-words', 'a05-p-monthDays', 'a05-p-nthMonth', 'a05-a-dayTurn', 'a05-p-open', 'a05-p-fib', 'a05-a-run'] },
  { topic: 'money', weight: 6, templates: ['a06-p-short', 'a06-e-count', 'a06-p-paiseSum', 'a06-p-three', 'a06-e-sets', 'a06-a-spend'] },
  { topic: 'measures', weight: 4, templates: ['a08-a-three', 'a08-e-story', 'a08-e-longer'] },
  { topic: 'shapes', weight: 4, templates: ['a07-e-name', 'a07-e-build', 'a07-e-solid', 'a07-p-count', 'a07-e-object'] },
  { topic: 'fractions', weight: 1, templates: ['a09-e-read', 'a09-p-unshaded', 'a09-a-left'] },
];

/**
 * Questions per topic for a paper of n: largest remainders, so the parts always add up. Equal remainders are a
 * tie: without `rng` the earlier topic wins; with it, chance decides. So a topic that is worth half a question
 * (fractions in a paper of 50) is in about every second paper, as in the two model papers.
 */
export function paperMix(n: number, rng?: Rng): number[] {
  const total = PAPER_TOPICS.reduce((s, t) => s + t.weight, 0);
  const exact = PAPER_TOPICS.map((t) => (n * t.weight) / total);
  const out = exact.map(Math.floor);
  const topics = exact.map((_, i) => i);
  const order = (rng ? rng.shuffle(topics) : topics).map((i) => [exact[i] - out[i], i] as const).sort((a, b) => (Math.abs(b[0] - a[0]) < 1e-9 ? 0 : b[0] - a[0]));
  for (let k = 0; out.reduce((s, x) => s + x, 0) < n; k++) out[order[k % order.length][1]]++;
  return out;
}

export function createChallenge(rng: Rng, id: string, size: ChallengeSize, now: number, clock = false): MockState {
  const mix = paperMix(CHALLENGE_QUESTIONS[size], rng);
  const ids = PAPER_TOPICS.flatMap((t, i) => {
    const order = rng.shuffle(t.templates);
    return Array.from({ length: mix[i] }, (_, k) => order[k % order.length]);
  });
  return {
    id,
    config: { kind: 'generic', questionCount: ids.length, durationMin: clock ? CHALLENGE_MINUTES[size] : null, navigation: 'free', categories: ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09'] as CategoryId[], marksPerQuestion: 1, challenge: size },
    questions: rng.shuffle(ids).map((templateId) => ({ templateId, seed: rng.int(1, 2 ** 31 - 1), format: 'plain' as const })),
    answers: {}, current: 0, startedAt: now, activeMs: 0, submitted: false,
  };
}

/** Best earlier result of this size (null when there is none). */
export function bestBefore(history: MockResult[], r: MockResult): number | null {
  const older = history.filter((h) => h.challenge === r.challenge && h.id !== r.id).map((h) => h.correct);
  return older.length ? Math.max(...older) : null;
}

/** One bigger paper a day is enough; short ones are always open. */
export function challengeOpen(p: Pick<Profile, 'mockHistory'>, size: ChallengeSize, today: DateStr): boolean {
  return size === 'sprint' || !p.mockHistory.some((h) => h.date === today && (h.challenge === 'half' || h.challenge === 'full'));
}
