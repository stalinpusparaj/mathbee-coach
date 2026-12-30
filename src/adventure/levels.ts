import type { CategoryId, MiniSkin } from '../engine/types';
import { getTemplate } from '../engine/registry';
import { SUBSKILL_BY_ID } from '../curriculum/curriculum';
import type { JourneyTheme } from '../activities/journey';
import type { Settings, WorldId } from '../learning/types';

/**
 * Adventure Mode data: seven worlds and two bonus levels (81 levels). A level lists only
 * template ids — its subskills, categories and "extension" status are derived from the
 * generators and the curriculum at runtime, so this table can never disagree with them.
 */

export type LevelKind = 'core' | 'mini' | 'memory' | 'friend' | 'finale' | 'bonus';

export interface LevelDef {
  /** `w{n}-{nn}`, `a{n}-{nn}` or `bonus-0n`; the part before the dash is the world */
  id: string;
  world: WorldId;
  /** position inside the world, from 1 */
  n: number;
  titleKey: string;
  kind: LevelKind;
  /** played round-robin */
  templates: string[];
  /** used instead of `templates` when extensions are hidden (all non-extension) */
  fallbackTemplates?: string[];
  /** planned questions (adaptive follow-ups can add at most 2) */
  questions: number;
  /** mini levels: presentation-only skin */
  skin?: MiniSkin;
  /** bonus levels: shown only when this gated subskill is unlocked */
  gatedSubskill?: string;
}

export interface WorldDef {
  id: WorldId;
  /** 1–7, bonus = 8 */
  n: number;
  theme: JourneyTheme;
  /** friend sprite id ('svg:hive' for the Queen Bee); empty for the bonus world */
  friend: string;
  nameKey: string;
}

export const WORLDS: WorldDef[] = [
  { id: 'w1', n: 1, theme: 'meadow', friend: 'bunny_florist', nameKey: 'adv.world.w1' },
  { id: 'w2', n: 2, theme: 'river', friend: 'frog', nameKey: 'adv.world.w2' },
  { id: 'w3', n: 3, theme: 'orchard', friend: 'squirrel_gardener', nameKey: 'adv.world.w3' },
  { id: 'w4', n: 4, theme: 'ice', friend: 'penguin_wave', nameKey: 'adv.world.w4' },
  { id: 'w5', n: 5, theme: 'trail', friend: 'hedgehog', nameKey: 'adv.world.w5' },
  { id: 'w6', n: 6, theme: 'town', friend: 'owl_keeper', nameKey: 'adv.world.w6' },
  { id: 'w7', n: 7, theme: 'garden', friend: 'svg:hive', nameKey: 'adv.world.w7' },
  { id: 'bonus', n: 8, theme: 'garden', friend: '', nameKey: 'adv.world.bonus' },
];
/** Advance tier worlds (listed only for Advance profiles, see tiers.ts). */
export const ADVANCE_WORLDS: WorldDef[] = [
  { id: 'a1', n: 1, theme: 'trail', friend: 'hedgehog', nameKey: 'adv.world.a1' },
  { id: 'a2', n: 2, theme: 'orchard', friend: 'squirrel_gardener', nameKey: 'adv.world.a2' },
  { id: 'a3', n: 3, theme: 'river', friend: 'frog', nameKey: 'adv.world.a3' },
  { id: 'a4', n: 4, theme: 'garden', friend: 'svg:hive', nameKey: 'adv.world.a4' },
  { id: 'a5', n: 5, theme: 'town', friend: 'owl_keeper', nameKey: 'adv.world.a5' },
  { id: 'a6', n: 6, theme: 'meadow', friend: 'bunny_florist', nameKey: 'adv.world.a6' },
  { id: 'a7', n: 7, theme: 'river', friend: 'beaver', nameKey: 'adv.world.a7' },
  { id: 'a8', n: 8, theme: 'orchard', friend: 'elephant', nameKey: 'adv.world.a8' },
  { id: 'a9', n: 9, theme: 'town', friend: 'bear', nameKey: 'adv.world.a9' },
  { id: 'a10', n: 10, theme: 'meadow', friend: 'peacock', nameKey: 'adv.world.a10' },
];
export const WORLD_BY_ID = Object.fromEntries([...WORLDS, ...ADVANCE_WORLDS].map((w) => [w.id, w])) as Record<WorldId, WorldDef>;
/** The seven Class 1 story worlds in order (bonus excluded). */
export const STORY_WORLDS: WorldId[] = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7'];

type Row = [id: string, kind: LevelKind, templates: string[], questions: number, extra?: Partial<LevelDef>];

const ROWS: Row[] = [
  // ---- W1 Bunny's Flower Meadow ----
  ['w1-01', 'core', ['c01-e-row', 'c01-e-dice'], 5],
  ['w1-02', 'core', ['c01-e-zero', 'c01-e-row'], 5],
  ['w1-03', 'core', ['c04-e-big', 'c04-e-small', 'c04-e-match'], 5],
  ['w1-04', 'mini', ['c01-e-row', 'c01-e-dice'], 6, { skin: 'bubbles' }],
  ['w1-05', 'core', ['c07-e-make', 'c07-e-match'], 5],
  ['w1-06', 'core', ['c01-p-rows', 'c01-p-columns'], 6],
  ['w1-07', 'core', ['c01-p-scatter', 'c01-p-columns'], 6],
  ['w1-08', 'core', ['c07-e-toflowers', 'c07-e-make'], 5],
  ['w1-09', 'core', ['c04-p-order-up', 'c04-p-order-down', 'c04-p-smallest'], 6],
  ['w1-10', 'core', ['c07-p-count', 'c07-p-leftover', 'c07-p-worksheet'], 6],
  ['w1-11', 'memory', ['c01-e-dice', 'c01-e-zero', 'c04-e-small', 'c07-e-match', 'c01-p-rows', 'c07-p-worksheet'], 6],
  ['w1-12', 'friend', ['c01-p-scatter', 'c04-e-match', 'c07-p-count', 'c01-p-columns', 'c07-p-worksheet'], 8],
  // ---- W2 Frog's Ferry River ----
  ['w2-01', 'core', ['c02-e-load', 'c02-e-groups'], 5],
  ['w2-02', 'core', ['c02-e-hopon', 'c02-e-groups'], 5],
  ['w2-03', 'core', ['c05-e-long', 'c05-e-short', 'c05-e-arrows'], 5],
  ['w2-04', 'core', ['c03-e-vocab'], 5],
  ['w2-05', 'core', ['c03-e-target', 'c03-e-sort'], 5],
  ['w2-06', 'core', ['c02-p-load3', 'c02-p-table', 'c02-p-worksheet'], 6],
  ['w2-07', 'core', ['c05-p-measure', 'c05-p-find', 'c05-p-order'], 6],
  ['w2-08', 'core', ['c03-p-sortall', 'c03-p-one', 'c03-p-worksheet'], 6],
  ['w2-09', 'mini', ['c02-e-load', 'c02-p-load3', 'c02-e-hopon'], 6, { skin: 'ferry-loader' }],
  ['w2-10', 'memory', ['c02-e-groups', 'c02-p-worksheet', 'c05-e-arrows', 'c03-e-target', 'c03-e-vocab'], 6],
  ['w2-11', 'friend', ['c02-p-table', 'c03-p-worksheet', 'c05-p-find', 'c02-p-worksheet', 'c03-p-one'], 8, {
    fallbackTemplates: ['c02-p-table', 'c03-p-worksheet', 'c05-e-arrows', 'c02-p-worksheet', 'c03-p-one'],
  }],
  // ---- W3 Squirrel's Apple Orchard ----
  ['w3-01', 'core', ['c08-e-baskets', 'c08-e-numberline'], 5],
  ['w3-02', 'core', ['c08-e-words', 'c08-e-baskets'], 5],
  ['w3-03', 'mini', ['c08-e-numberline'], 6, { skin: 'lily-hop' }],
  ['w3-04', 'core', ['c14-e-join'], 5],
  ['w3-05', 'core', ['c08-p-tenframe', 'c08-p-zero'], 6],
  ['w3-06', 'core', ['c08-p-maketen'], 6],
  ['w3-07', 'core', ['c08-p-zero', 'c08-p-tenframe'], 6],
  ['w3-08', 'core', ['c14-p-add'], 6],
  ['w3-09', 'core', ['c08-a-decade', 'c08-p-maketen'], 6],
  ['w3-10', 'memory', ['c08-e-words', 'c08-p-tenframe', 'c08-p-maketen', 'c14-e-join'], 6],
  ['w3-11', 'friend', ['c08-p-tenframe', 'c08-p-maketen', 'c14-p-add', 'c08-a-decade'], 8],
  // ---- W4 Penguin's Ice Floes ----
  ['w4-01', 'core', ['c09-e-boat', 'c09-e-choose'], 5],
  ['w4-02', 'core', ['c09-e-numberline', 'c09-e-choose'], 5],
  ['w4-03', 'core', ['c14-e-separate', 'c14-e-act'], 5],
  ['w4-04', 'core', ['c09-p-within20', 'c09-p-facts'], 6],
  ['w4-05', 'core', ['c09-p-zeroall', 'c09-p-within20'], 6],
  ['w4-06', 'mini', ['c09-e-numberline', 'c09-p-facts'], 6, { skin: 'lily-hop-ice' }],
  ['w4-07', 'core', ['c14-p-sub', 'c14-p-worksheet'], 6],
  ['w4-08', 'core', ['c09-a-tens', 'c09-a-wholetens'], 6],
  ['w4-09', 'memory', ['c09-e-choose', 'c09-p-facts', 'c14-e-separate', 'c08-p-zero', 'c14-p-worksheet'], 6],
  ['w4-10', 'friend', ['c09-p-within20', 'c09-a-wholetens', 'c14-p-sub', 'c14-p-worksheet'], 8],
  // ---- W5 Hedgehog's Stepping-Stone Trail ----
  ['w5-01', 'core', ['c10-e-after'], 5],
  ['w5-02', 'core', ['c10-e-before'], 5],
  ['w5-03', 'core', ['c10-e-gap', 'c10-e-after'], 5],
  ['w5-04', 'mini', ['c10-e-gap', 'c10-p-forward'], 6, { skin: 'lily-hop-stone' }],
  ['w5-05', 'core', ['c10-p-forward', 'c10-p-beforeafter'], 6],
  ['w5-06', 'core', ['c10-p-backward', 'c10-p-beforeafter'], 6],
  ['w5-07', 'core', ['c01-a-tens', 'c01-a-partial'], 6],
  ['w5-08', 'core', ['c01-a-fives', 'c02-a-boats', 'c02-a-subtotals'], 6],
  ['w5-09', 'core', ['c10-a-multi', 'c10-a-between'], 6],
  ['w5-10', 'core', ['c10-a-skip'], 6],
  ['w5-11', 'friend', ['c10-p-forward', 'c10-p-backward', 'c10-a-multi', 'c01-a-tens'], 8, {
    fallbackTemplates: ['c10-p-forward', 'c10-p-backward', 'c10-a-multi', 'c10-p-beforeafter'],
  }],
  // ---- W6 Owl's Clock Town ----
  ['w6-01', 'core', ['c06-e-name', 'c06-e-find'], 5],
  ['w6-02', 'core', ['c06-e-outline', 'c06-e-find'], 5],
  ['w6-03', 'core', ['c06-p-sides', 'c06-p-corners', 'c06-p-worksheet'], 6],
  ['w6-04', 'core', ['c11-e-order', 'c11-e-count', 'c11-e-next'], 5],
  ['w6-05', 'core', ['c11-p-before', 'c11-p-after', 'c11-p-yesterday'], 6],
  ['w6-06', 'core', ['c12-e-read', 'c12-e-set', 'c12-e-match'], 5],
  ['w6-07', 'core', ['c12-p-half', 'c12-p-quarter', 'c12-p-set'], 6],
  ['w6-08', 'mini', ['c11-e-next', 'c11-p-after', 'c11-p-before'], 6, { skin: 'postman' }],
  ['w6-09', 'core', ['c13-e-weekday', 'c13-e-find', 'c13-e-first'], 5],
  ['w6-10', 'core', ['c13-p-last', 'c13-p-length', 'c13-p-named'], 6],
  ['w6-11', 'core', ['c12-a-five', 'c12-a-setfive'], 6],
  ['w6-12', 'friend', ['c06-p-worksheet', 'c11-p-before', 'c12-p-quarter', 'c13-p-named', 'c12-a-five'], 8],
  // ---- W7 Queen Bee's Hive (apply and extension mix) ----
  ['w7-01', 'core', ['c03-a-compare', 'c03-a-howmanymore', 'c03-a-multi'], 6],
  ['w7-02', 'core', ['c04-a-fit', 'c04-a-shelf', 'c04-a-between'], 6],
  ['w7-03', 'core', ['c05-a-build', 'c05-a-missing', 'c05-a-difference'], 6],
  ['w7-04', 'core', ['c06-a-rotated', 'c06-a-compose', 'c06-a-poly'], 6],
  ['w7-05', 'core', ['c07-a-needed', 'c07-a-leftover', 'c07-a-more'], 6],
  ['w7-06', 'core', ['c02-a-missing', 'c02-a-subtotals'], 6],
  ['w7-07', 'core', ['c08-a-tensones', 'c08-a-decade'], 6, { fallbackTemplates: ['c08-a-decade', 'c08-p-maketen'] }],
  ['w7-08', 'core', ['c11-a-after', 'c11-a-before', 'c11-a-howmany', 'c13-a-elapsed', 'c13-a-inclusive'], 6, {
    fallbackTemplates: ['c11-p-after', 'c11-p-before', 'c13-a-elapsed', 'c13-a-inclusive'],
  }],
  ['w7-09', 'core', ['c14-a-missingstart', 'c14-a-missingchange'], 6],
  ['w7-10', 'core', ['c14-a-twostep'], 5],
  ['w7-11', 'core', ['c12-a-elapsed', 'c13-a-transition'], 6],
  ['w7-12', 'finale', ['c01-a-tens', 'c02-a-missing', 'c08-a-tensones', 'c09-a-tens', 'c10-a-multi', 'c12-a-five', 'c13-a-elapsed', 'c14-a-twostep'], 8, {
    fallbackTemplates: ['c01-p-columns', 'c02-p-table', 'c08-a-decade', 'c09-a-wholetens', 'c10-a-multi', 'c12-a-five', 'c13-p-length', 'c14-p-add'],
  }],
  // ---- Bonus: Secret Honeycomb (gated regrouping) ----
  ['bonus-01', 'bonus', ['c08-a-regroup', 'c08-a-tensones'], 6, { gatedSubskill: 'C08.regroup' }],
  ['bonus-02', 'bonus', ['c09-a-regroup', 'c09-a-tens'], 6, { gatedSubskill: 'C09.regroup' }],
];

/** Advance tier: each world goes from hands-on to written, then memory and the friend's party. */
/** Ids never change (saves hold them); the order here is the path, so a later level can slot in anywhere. */
const ADVANCE_ROWS: Row[] = [
  // ---- A1 Hedgehog's Honey Store (numbers) ----
  ['a1-01', 'core', ['a01-e-read', 'a01-e-build'], 5],
  ['a1-02', 'core', ['a01-e-between', 'a01-e-ones'], 5],
  ['a1-15', 'core', ['a01-e-successor', 'a01-e-between'], 5],
  ['a1-03', 'mini', ['a01-e-ordinal', 'a01-e-line'], 6],
  ['a1-04', 'core', ['a01-p-build', 'a01-p-read'], 6],
  ['a1-05', 'core', ['a01-p-even', 'a01-p-nextEven'], 6],
  ['a1-06', 'core', ['a01-p-sign', 'a01-p-order'], 6],
  ['a1-16', 'core', ['a01-p-rank', 'a01-p-sign'], 6],
  ['a1-07', 'mini', ['a01-p-intruder', 'a01-p-run'], 6, { skin: 'lily-hop-stone' }],
  ['a1-08', 'core', ['a01-p-value', 'a01-p-expand', 'a01-p-build'], 6],
  ['a1-17', 'core', ['a01-p-placeSum', 'a01-p-regroup', 'a01-p-expandPick'], 6],
  ['a1-09', 'core', ['a01-a-name', 'a01-a-numeral'], 6],
  ['a1-10', 'core', ['a01-a-more', 'a01-a-jump'], 6],
  ['a1-11', 'core', ['a01-a-form', 'a01-a-extreme'], 6],
  ['a1-12', 'core', ['a01-a-build4', 'a01-a-read4'], 5, { fallbackTemplates: ['a01-p-build', 'a01-p-read'] }],
  ['a1-13', 'memory', ['a01-p-read', 'a01-p-sign', 'a01-p-intruder', 'a01-p-even', 'a01-a-numeral'], 6],
  ['a1-14', 'friend', ['a01-p-build', 'a01-p-order', 'a01-p-value', 'a01-a-more', 'a01-p-intruder'], 8],
  // ---- A2 Squirrel's Two Harvests (addition) ----
  ['a2-01', 'core', ['a02-e-pour', 'a02-e-choose'], 5],
  ['a2-02', 'core', ['a02-e-hundred', 'a02-e-partner'], 5],
  ['a2-03', 'mini', ['a02-e-pollen'], 6],
  ['a2-04', 'core', ['a02-e-story', 'a02-e-storyStart'], 6],
  ['a2-05', 'core', ['a02-p-three', 'a02-p-threeBig'], 6],
  ['a2-06', 'core', ['a02-p-plain3', 'a02-e-pour'], 6],
  ['a2-07', 'core', ['a02-p-carry3', 'a02-p-choose3'], 6],
  ['a2-08', 'core', ['a02-a-join', 'a02-a-start'], 6],
  ['a2-12', 'mini', ['a02-a-cross', 'a02-a-riddle'], 6],
  ['a2-13', 'core', ['a02-a-table', 'a02-a-join'], 6],
  ['a2-14', 'core', ['a02-a-addends', 'a02-a-over1000'], 5],
  ['a2-09', 'mini', ['a02-a-smudge', 'a02-a-smudgeSum'], 5, { fallbackTemplates: ['a02-e-pollen', 'a02-p-three'] }],
  ['a2-10', 'memory', ['a02-e-choose', 'a02-p-carry3', 'a02-e-partner', 'a01-p-value', 'a02-p-three'], 6],
  ['a2-11', 'friend', ['a02-p-carry3', 'a02-a-start', 'a02-e-pollen', 'a02-e-story', 'a02-a-join'], 8],
  // ---- A3 Frog's Honey Orders (subtraction) ----
  ['a3-01', 'core', ['a03-e-plain', 'a03-e-borrow'], 5],
  ['a3-02', 'core', ['a03-e-borrow', 'a03-e-choose'], 6],
  ['a3-03', 'core', ['a03-e-story', 'a03-e-storyPart'], 6],
  ['a3-13', 'core', ['a03-e-language', 'a03-e-storyPart'], 6],
  ['a3-04', 'mini', ['a03-a-hops', 'a03-a-gap'], 6],
  ['a3-05', 'core', ['a03-p-borrow3', 'a03-p-choose3'], 6],
  ['a3-06', 'core', ['a03-a-left', 'a03-a-part'], 6],
  ['a3-07', 'core', ['a03-p-round', 'a03-p-zero'], 6],
  ['a3-08', 'core', ['a03-a-two', 'a03-a-twoAway'], 6],
  ['a3-09', 'mini', ['a03-a-pollen'], 6],
  ['a3-14', 'core', ['a03-a-notes', 'a03-a-signs'], 6],
  ['a3-10', 'core', ['a03-a-compare', 'a03-a-gap'], 6],
  ['a3-15', 'mini', ['a03-a-cross', 'a03-a-signs'], 6],
  ['a3-11', 'memory', ['a03-e-choose', 'a03-p-borrow3', 'a02-p-carry3', 'a03-e-story', 'a01-p-sign'], 6],
  ['a3-12', 'friend', ['a03-p-borrow3', 'a03-a-two', 'a03-a-hops', 'a03-a-compare', 'a02-a-start'], 8],
  // ---- A4 The Queen's Comb Workshop (multiplication) ----
  ['a4-01', 'core', ['a04-e-fill', 'a04-e-repeat'], 5],
  ['a4-02', 'core', ['a04-e-build', 'a04-e-fill'], 5],
  ['a4-03', 'mini', ['a04-p-skip'], 6, { skin: 'lily-hop' }],
  ['a4-04', 'core', ['a04-p-comb', 'a04-p-turn'], 6],
  ['a4-05', 'core', ['a04-p-rules', 'a04-p-rulesPick'], 6],
  ['a4-06', 'core', ['a04-p-split', 'a04-p-comb'], 6],
  ['a4-07', 'mini', ['a04-p-pollen'], 6],
  ['a4-08', 'core', ['a04-p-rows', 'a04-p-turn'], 6],
  ['a4-09', 'core', ['a04-a-groups', 'a04-p-split'], 6],
  ['a4-10', 'core', ['a04-a-byten', 'a04-a-area'], 6],
  ['a4-11', 'core', ['a04-a-money', 'a04-a-groups'], 6],
  ['a4-14', 'core', ['a04-a-twelves', 'a04-a-by3'], 6],
  ['a4-15', 'core', ['a04-a-mulThen', 'a04-a-groups'], 6],
  ['a4-16', 'core', ['a04-a-bigger', 'a04-a-viaOne'], 6],
  ['a4-12', 'memory', ['a04-p-comb', 'a03-p-choose3', 'a04-p-rows', 'a02-p-choose3', 'a04-p-split'], 6],
  ['a4-13', 'friend', ['a04-p-split', 'a02-a-start', 'a04-p-pollen', 'a03-a-two', 'a04-a-money', 'a01-p-order'], 8],
  // ---- A5 Owl's Time Tower (time and calendar) ----
  ['a5-01', 'core', ['a05-e-words', 'a05-e-which'], 5],
  ['a5-02', 'core', ['a05-e-set', 'a05-e-words'], 5],
  ['a5-03', 'mini', ['a05-e-shift'], 6, { skin: 'postman' }],
  ['a5-04', 'core', ['a05-e-between', 'a05-e-shift'], 5],
  ['a5-05', 'core', ['a05-p-month', 'a05-p-nthMonth'], 6],
  ['a5-06', 'core', ['a05-p-monthDays', 'a05-p-monthsGap'], 6],
  ['a5-07', 'core', ['a05-p-units', 'a05-p-fib'], 6],
  ['a5-08', 'mini', ['a05-p-open', 'a05-p-bundle'], 6],
  ['a5-09', 'core', ['a05-a-daysOn', 'a05-a-weeksOn'], 6],
  ['a5-10', 'core', ['a05-a-nthDay', 'a05-a-run'], 6],
  ['a5-11', 'mini', ['a05-a-dayTurn', 'a05-a-dayPuzzle'], 5, { skin: 'postman' }],
  ['a5-12', 'memory', ['a05-e-words', 'a05-p-monthDays', 'a04-p-comb', 'a05-p-units', 'a05-p-bundle'], 6],
  ['a5-13', 'friend', ['a05-e-set', 'a05-p-month', 'a05-a-nthDay', 'a05-p-open', 'a05-a-dayTurn', 'a05-a-run'], 8],
  // ---- A6 Bunny's Flower Market (money) ----
  ['a6-01', 'core', ['a06-e-count', 'a06-e-more'], 5],
  ['a6-02', 'mini', ['a06-e-pay'], 5],
  ['a6-03', 'core', ['a06-e-stack', 'a06-e-sets'], 6],
  ['a6-04', 'core', ['a06-p-paiseSum', 'a06-p-paiseCoins'], 6],
  ['a6-05', 'core', ['a06-p-three', 'a06-p-several'], 6],
  ['a6-06', 'core', ['a06-p-change', 'a06-p-less'], 6],
  ['a6-07', 'mini', ['a06-p-shopkeeper'], 6],
  ['a6-08', 'core', ['a06-p-short', 'a06-p-change'], 6],
  ['a6-09', 'core', ['a06-a-one', 'a06-a-price'], 6],
  ['a6-10', 'core', ['a06-a-spend', 'a06-a-both'], 6],
  ['a6-11', 'core', ['a06-a-notes', 'a06-a-spend'], 6],
  ['a6-12', 'memory', ['a06-e-count', 'a05-p-open', 'a06-p-change', 'a03-p-choose3', 'a06-p-several'], 6],
  ['a6-13', 'friend', ['a06-p-shopkeeper', 'a06-a-both', 'a06-p-three', 'a05-a-nthDay', 'a04-a-viaOne', 'a06-a-notes'], 8],
  // ---- A7 Beaver's Pattern Workshop (shapes and patterns) ----
  ['a7-01', 'core', ['a07-e-tap', 'a07-e-name'], 5],
  ['a7-02', 'core', ['a07-e-object', 'a07-e-solid'], 5],
  ['a7-03', 'mini', ['a07-e-row', 'a07-e-where'], 6],
  ['a7-04', 'core', ['a07-e-build', 'a07-e-size'], 5],
  ['a7-05', 'core', ['a07-p-next', 'a07-p-gap'], 6],
  ['a7-06', 'mini', ['a07-p-lay'], 5],
  ['a7-07', 'core', ['a07-p-corners', 'a07-p-faces'], 6],
  ['a7-08', 'core', ['a07-p-count', 'a07-p-symbol'], 6],
  ['a7-09', 'core', ['a07-a-far', 'a07-a-total'], 6],
  ['a7-10', 'mini', ['a07-a-break', 'a07-p-gap'], 6],
  ['a7-11', 'core', ['a07-a-letters', 'a07-a-strokes', 'a07-a-ray'], 6],
  ['a7-12', 'core', ['a07-a-riddle', 'a07-a-sort'], 6],
  ['a7-13', 'memory', ['a07-e-object', 'a06-p-change', 'a07-p-gap', 'a05-p-monthDays', 'a07-p-faces'], 6],
  ['a7-14', 'friend', ['a07-p-lay', 'a07-a-riddle', 'a06-a-both', 'a07-a-far', 'a05-a-nthDay', 'a07-a-break', 'a04-a-viaOne'], 8],
  // ---- A8 Elephant's Mango Farm (length, weight, capacity) ----
  ['a8-01', 'core', ['a08-e-unit', 'a08-e-sizes'], 5],
  ['a8-02', 'mini', ['a08-e-ruler'], 5, { fallbackTemplates: ['a08-e-unit', 'a08-e-sizes'] }],
  ['a8-03', 'core', ['a08-e-weigh', 'a08-e-dial'], 5, { fallbackTemplates: ['a08-e-story', 'a08-e-sizes'] }],
  ['a8-04', 'mini', ['a08-e-pour'], 5, { fallbackTemplates: ['a08-e-longer', 'a08-e-unit'] }],
  ['a8-05', 'core', ['a08-e-story', 'a08-e-longer'], 5],
  ['a8-06', 'core', ['a08-p-open', 'a08-p-tie'], 6],
  ['a8-07', 'core', ['a08-p-space', 'a08-p-rest'], 6],
  ['a8-08', 'core', ['a08-p-ruler', 'a08-p-weigh'], 6, { fallbackTemplates: ['a08-p-space', 'a08-p-open'] }],
  ['a8-09', 'core', ['a08-p-add', 'a08-p-take'], 6],
  ['a8-10', 'mini', ['a08-p-cups', 'a08-p-bags'], 6, { fallbackTemplates: ['a08-p-rest', 'a08-p-tie'] }],
  ['a8-11', 'core', ['a08-p-which', 'a08-p-order'], 6, { fallbackTemplates: ['a08-p-open', 'a08-p-tie'] }],
  ['a8-12', 'core', ['a08-a-join', 'a08-a-left', 'a08-a-three'], 6],
  ['a8-13', 'core', ['a08-a-over', 'a08-a-whole'], 6],
  ['a8-14', 'core', ['a08-a-addTrade', 'a08-a-takeTrade'], 6, { fallbackTemplates: ['a08-a-over', 'a08-a-left'] }],
  ['a8-15', 'memory', ['a08-e-sizes', 'a07-p-gap', 'a08-p-open', 'a06-p-change', 'a08-p-space'], 6],
  ['a8-16', 'friend', ['a08-p-tie', 'a08-a-over', 'a08-p-add', 'a07-a-far', 'a08-a-left', 'a06-a-both', 'a08-a-whole'], 8],
  // ---- A9 Bear's Honey Bakery (fractions) ----
  ['a9-01', 'core', ['a09-e-cut', 'a09-e-fair'], 5],
  ['a9-02', 'mini', ['a09-e-shade'], 5],
  ['a9-03', 'core', ['a09-e-read', 'a09-e-pick'], 5],
  ['a9-04', 'core', ['a09-e-words', 'a09-e-say'], 5],
  ['a9-05', 'core', ['a09-p-top', 'a09-p-build'], 6],
  ['a9-06', 'core', ['a09-p-shaded', 'a09-p-unshaded', 'a09-p-used'], 6],
  ['a9-07', 'core', ['a09-p-write', 'a09-p-name'], 6],
  ['a9-08', 'mini', ['a09-p-line', 'a09-p-lineRead'], 6, { fallbackTemplates: ['a09-p-shaded', 'a09-e-shade'] }],
  ['a9-09', 'core', ['a09-p-bigger', 'a09-p-order'], 6, { fallbackTemplates: ['a09-p-unshaded', 'a09-p-used'] }],
  ['a9-10', 'core', ['a09-a-sum', 'a09-a-add'], 6],
  ['a9-11', 'core', ['a09-a-left', 'a09-a-rest'], 6],
  ['a9-12', 'core', ['a09-a-set', 'a09-a-parts'], 6],
  ['a9-13', 'mini', ['a09-a-share', 'a09-a-several'], 6, { fallbackTemplates: ['a09-a-set', 'a09-a-left'] }],
  ['a9-14', 'core', ['a09-a-three', 'a09-a-add', 'a09-a-rest'], 6],
  ['a9-15', 'memory', ['a09-e-read', 'a08-p-open', 'a09-p-write', 'a07-p-gap', 'a09-p-unshaded'], 6],
  ['a9-16', 'friend', ['a09-e-shade', 'a09-a-add', 'a09-p-shaded', 'a08-a-over', 'a09-a-left', 'a06-a-both', 'a09-a-set'], 8],
  // ---- A10 Peacock's Garden Count (data handling) ----
  ['a10-01', 'mini', ['a10-e-mark'], 5],
  ['a10-02', 'core', ['a10-e-tally', 'a10-e-mark'], 5],
  ['a10-03', 'core', ['a10-e-count', 'a10-e-more'], 5],
  ['a10-04', 'core', ['a10-e-read', 'a10-e-who'], 5],
  ['a10-05', 'core', ['a10-p-most', 'a10-p-second', 'a10-p-same'], 6],
  ['a10-06', 'mini', ['a10-p-draw'], 5],
  ['a10-07', 'core', ['a10-p-key', 'a10-p-draw'], 6],
  ['a10-08', 'mini', ['a10-p-raise'], 5],
  ['a10-09', 'core', ['a10-p-bar', 'a10-p-raise'], 6],
  ['a10-10', 'core', ['a10-p-gap', 'a10-p-gapPic'], 6],
  ['a10-11', 'core', ['a10-p-twos', 'a10-p-half'], 6, { fallbackTemplates: ['a10-p-bar', 'a10-p-key'] }],
  ['a10-12', 'core', ['a10-a-some', 'a10-a-all', 'a10-a-keyAll'], 6],
  ['a10-13', 'core', ['a10-a-true', 'a10-a-missing', 'a10-a-keyGap'], 6, { fallbackTemplates: ['a10-a-some', 'a10-a-all'] }],
  ['a10-14', 'memory', ['a10-e-tally', 'a09-p-unshaded', 'a10-p-key', 'a08-p-open', 'a10-p-bar'], 6],
  ['a10-15', 'finale', ['a10-p-draw', 'a10-a-some', 'a10-p-gap', 'a09-a-add', 'a10-p-raise', 'a06-a-both', 'a10-a-all'], 8],
];

const toLevel = ([id, kind, templates, questions, extra]: Row): LevelDef => {
  const world = (id.startsWith('bonus') ? 'bonus' : id.slice(0, id.indexOf('-'))) as WorldId;
  return { id, world, n: Number(id.split('-')[1]), titleKey: `adv.level.${id}`, kind, templates, questions, ...extra };
};
/** The Class 1 levels. */
export const LEVELS: LevelDef[] = ROWS.map(toLevel);
export const ADVANCE_LEVELS: LevelDef[] = ADVANCE_ROWS.map(toLevel).map((l, i, all) => ({ ...l, n: all.slice(0, i + 1).filter((x) => x.world === l.world).length }));
const ALL_LEVELS = [...LEVELS, ...ADVANCE_LEVELS];
export const LEVEL_BY_ID: Record<string, LevelDef> = Object.fromEntries(ALL_LEVELS.map((l) => [l.id, l]));

/** Levels of one world, in path order. */
export function levelsOf(world: WorldId): LevelDef[] {
  return ALL_LEVELS.filter((l) => l.world === world);
}

/** The friend (or finale) level that ends a story world. */
export function friendLevelOf(world: WorldId): LevelDef | undefined {
  return levelsOf(world).find((l) => l.kind === 'friend' || l.kind === 'finale');
}

// ---------- derived from the curriculum ----------
/** A template is "extension" when its subskill's curriculum source is extension. */
export function isExtensionTemplate(templateId: string): boolean {
  return SUBSKILL_BY_ID[getTemplate(templateId).subskill]?.source === 'extension';
}

/** Uses at least one extension subskill in its main template list. */
export function usesExtensions(level: LevelDef): boolean {
  return level.templates.some(isExtensionTemplate);
}

/**
 * An "Ext" level: it has extension content and no non-extension fallback. When extensions
 * are hidden it moves to an optional dotted side branch and never blocks the path.
 */
export function isExtLevel(level: LevelDef): boolean {
  return level.kind !== 'bonus' && usesExtensions(level) && !level.fallbackTemplates;
}

/** On a dotted side branch for these settings (optional, never blocks progress). */
export function isSideBranch(level: LevelDef, settings: Pick<Settings, 'showExtensions'>): boolean {
  return !settings.showExtensions && isExtLevel(level);
}

/** The templates actually played: fallbacks replace extension content when extensions are hidden. */
export function levelTemplates(level: LevelDef, settings: Pick<Settings, 'showExtensions'>): string[] {
  if (!settings.showExtensions && level.fallbackTemplates && usesExtensions(level)) return level.fallbackTemplates;
  return level.templates;
}

export function levelSubskills(level: LevelDef, settings: Pick<Settings, 'showExtensions'> = { showExtensions: true }): string[] {
  return [...new Set(levelTemplates(level, settings).map((t) => getTemplate(t).subskill))];
}

export function levelCategories(level: LevelDef, settings: Pick<Settings, 'showExtensions'> = { showExtensions: true }): CategoryId[] {
  return [...new Set(levelTemplates(level, settings).map((t) => getTemplate(t).category))];
}

/** Main-path levels of a world for these settings (side branches excluded). */
export function mainPath(world: WorldId, settings: Pick<Settings, 'showExtensions'>): LevelDef[] {
  return levelsOf(world).filter((l) => !isSideBranch(l, settings));
}

/** Every subskill a world practises (used to scope memory-level reviews). */
export function worldSubskills(world: WorldId, settings: Pick<Settings, 'showExtensions'>): string[] {
  return [...new Set(levelsOf(world).filter((l) => !isSideBranch(l, settings)).flatMap((l) => levelSubskills(l, settings)))];
}

/** Explore-stage subskills of a world ("your bee already knows this path" checks these). */
export function worldExploreSubskills(world: WorldId, settings: Pick<Settings, 'showExtensions'>): string[] {
  return worldSubskills(world, settings).filter((s) => SUBSKILL_BY_ID[s]?.stage === 'explore');
}
