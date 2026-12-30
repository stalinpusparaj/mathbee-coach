/** Core typed models shared by generators, checking, learning logic and UI. */
import type { Figure, PictureId } from './shapes';

export type CategoryId =
  | 'C01' | 'C02' | 'C03' | 'C04' | 'C05' | 'C06' | 'C07'
  | 'C08' | 'C09' | 'C10' | 'C11' | 'C12' | 'C13' | 'C14'
  // Advance tier (src/curriculum/advance.ts); ids stay 3 characters
  | 'A01' | 'A02' | 'A03' | 'A04' | 'A05' | 'A06' | 'A07' | 'A08' | 'A09' | 'A10';

export type Stage = 'explore' | 'practise' | 'apply';
export const STAGES: Stage[] = ['explore', 'practise', 'apply'];

/** A: interactive scene, B: simple illustrated, C: plain worksheet text. */
export type Format = 'interactive' | 'illustrated' | 'plain';

/** Localisable message: key into the string table plus parameters. */
export interface Msg {
  k: string;
  p?: Record<string, string | number | Msg>;
}
export const msg = (k: string, p?: Msg['p']): Msg => (p ? { k, p } : { k });
/** "a, b and c" — the joining words come from the active language. */
export const joinMsgs = (parts: Msg[]): Msg => ({ k: 'join', p: Object.fromEntries(parts.map((m, i) => [`i${i}`, m])) });

export interface ChoiceOption {
  id: string;
  label: Msg;
  /** optional visual for the option (sprite id, shape, etc.) */
  visual?: Visual;
}

export type Visual =
  | { type: 'sprite'; id: string; scale?: number }
  | { type: 'bird'; species: BirdSpecies }
  | { type: 'shape'; shape: ShapeKind; rotation?: number; w?: number; h?: number }
  | { type: 'clock'; h: number; m: number }
  | { type: 'tile'; tile: Tile }
  /** a fraction written the school way, one number above the other */
  | { type: 'frac'; n: number; d: number }
  | { type: 'text'; text: string };

export type AnswerSpec =
  /** `byScene`: the scene keeps the total itself (coins on the counter), so the keypad stays away */
  | { kind: 'number'; value: number; min?: number; max?: number; byScene?: boolean }
  /** `byScene`: the scene shows the options itself (number stones), so the buttons stay away */
  | { kind: 'choice'; options: ChoiceOption[]; value: string; byScene?: boolean }
  | { kind: 'order'; items: ChoiceOption[]; value: string[] }
  /** `byScene`: the interactive scene is the input (the digits still show, the keypad does not) */
  /** `stack`: the boxes stand one above the other, like the two numbers of a fraction */
  | { kind: 'fields'; fields: { id: string; label: Msg; value: number; visual?: Visual }[]; byScene?: boolean; stack?: boolean }
  | { kind: 'time'; h: number; m: number };

export type Response =
  | { kind: 'number'; value: number | null }
  | { kind: 'choice'; value: string | null }
  | { kind: 'order'; value: string[] }
  | { kind: 'fields'; values: Record<string, number | null> }
  | { kind: 'time'; h: number; m: number };

export type BirdSpecies = 'owl' | 'swan' | 'parrot' | 'ostrich' | 'rooster' | 'crow' | 'penguin';
export type ShapeKind = 'circle' | 'triangle' | 'square' | 'rectangle' | 'pentagon' | 'hexagon';
/** Advance shapes: the flat ones with two more, and the solids. */
export type FlatKind = ShapeKind | 'oval' | 'star';
export type SolidKind = 'cube' | 'cuboid' | 'cylinder' | 'cone' | 'sphere';
/** Things from every day, each drawn on its solid. */
export type ObjectId = 'die' | 'block' | 'brick' | 'book' | 'parcel' | 'tin' | 'drum' | 'candle' | 'hat' | 'roadcone' | 'ball' | 'orange' | 'globe';
export type StrokeLetter = 'A' | 'E' | 'F' | 'H' | 'K' | 'L' | 'M' | 'N' | 'T' | 'Z';
/** One flat shape: `tone` is decoration only (tiles always differ by shape or size, never by colour alone). */
export interface Tile { shape: FlatKind; tone: number; turn?: number; small?: boolean; scale?: number; stretch?: number }
/** One thing on Beaver's shelf. */
export interface GalleryItem { id: string; tile?: Tile; solid?: SolidKind; object?: ObjectId; line?: 'line' | 'ray' | 'segment'; turn?: number }

/** Measuring (A08). A measure is always a pair: [big unit, small unit], e.g. 3 kg 250 g = [3, 250]. */
export type BigUnit = 'm' | 'km' | 'kg' | 'L';
export type SmallUnit = 'cm' | 'm' | 'g' | 'mL';
export type Measure = [big: number, small: number];
export type Quantity = 'length' | 'weight' | 'capacity';
export type ThingId = 'ant' | 'key' | 'pencil' | 'banana' | 'bed' | 'door' | 'bus' | 'palm' | 'train' | 'city' | 'village'
  | 'leaf' | 'egg' | 'mango' | 'bag' | 'cat' | 'bicycle' | 'cow' | 'engine'
  | 'spoon' | 'teacup' | 'glass' | 'pot' | 'bucket' | 'bathtub' | 'pool';
export type BagId = 'mango' | 'potato' | 'carrot' | 'tomato' | 'banana' | 'lemon';
export type RulerItem = 'pencil' | 'ribbon' | 'leaf' | 'stick';

/** Fractions (A09). One whole, cut into equal parts: a round cake, a honey bar, a tray, or a jar with marks. */
export type WholeShape = 'circle' | 'bar' | 'grid' | 'jar';
/** One picture among several: `weights` are the sizes of its parts when they are not equal. */
export interface FigureItem { id: string; shape: Exclude<WholeShape, 'jar'>; d: number; k: number; start?: number; weights?: number[] }
export type TreatId = 'cookie' | 'berry' | 'mango' | 'nut';

/** Data handling (A10). What was counted (`theme`), and how many of each kind. */
export type DataTheme = 'visitors' | 'flowers' | 'fruit' | 'days';
export interface DataRow { id: string; value: number }

export interface SceneObject {
  id: string;
  /** sprite id or bird species or animal id */
  kind: string;
  /** position in percent of play field */
  x: number;
  y: number;
  /** optional group membership (ten-frame, boat, basket) */
  group?: string;
  scale?: number;
}

/** Scene descriptions. Rendering reads these; answers never come from rendering. */
export type Scene =
  | { type: 'count'; objects: SceneObject[]; layout: 'row' | 'grid' | 'scatter' | 'dice' | 'columns';
      groups?: { id: string; size: number; filled: number }[]; container?: string; worksheetIcon?: string }
  | { type: 'ferry'; animals: SceneObject[]; types: string[]; grouped?: { type: string; boats: number; loose: number }[];
      subtotals?: { type: string; count: number }[] }
  | { type: 'birds'; birds: SceneObject[]; target?: BirdSpecies[]; habitats: BirdSpecies[] }
  | { type: 'sizes'; items: { id: string; size: number }[]; sprite: string; constraint?: { kind: 'min-width' | 'max-height'; value: number };
      measured?: boolean }
  | { type: 'lengths'; planks: { id: string; units: number }[]; gap?: number; placed?: number; unitBlocks?: boolean; arrows?: boolean }
  | { type: 'shapes'; shapes: { id: string; shape: ShapeKind; rotation: number; w: number; h: number }[]; mode: 'sides' | 'corners' | 'pick' | 'name' | 'compose' | 'outline';
      composeTarget?: ShapeKind }
  | { type: 'pairs'; flowers: SceneObject[]; orderPairs?: number }
  | { type: 'add'; a: number; b: number; item: string; representation: 'objects' | 'tenframe' | 'baseten' | 'numberline' }
  | { type: 'subtract'; start: number; remove: number; representation: 'objects' | 'baseten' | 'numberline' }
  | { type: 'trail'; stones: (number | null)[]; rule: { step: number; dir: 'forward' | 'backward' }; gapIds: string[] }
  | { type: 'week'; start?: number; offset?: number; direction?: 'after' | 'before'; highlight?: number[]; cards?: boolean }
  | { type: 'clock'; h: number; m: number; mode: 'read' | 'set' | 'digital'; startH?: number; startM?: number; elapsed?: number; /** shown in place of the digital time */ words?: Msg }
  | { type: 'calendar'; year: number; month: number; marks?: number[]; range?: [number, number]; showNextMonth?: boolean; /** tapping a date answers */ tap?: boolean; /** what the second hint lights up */ clue?: { column?: number; days?: [number, number] } }
  // ---- Advance tier ----
  /** a honey store: boxes, frames, strips and drops on four shelves (build it, or read it) */
  | { type: 'honey'; mode: 'build' | 'read'; n: number; digits: 2 | 3 | 4; mark?: 'th' | 'h' | 't' | 'o' }
  /** two harvests merged, or an order taken away, beside the written columns */
  | { type: 'columns'; op: '+' | '-'; a: number; b: number; digits: 2 | 3 | 4; smudge?: { row: 'b' | 'sum'; place: 'h' | 't' | 'o' } }
  /** equal rows of honeycomb, a square seed tray that can turn, or a split area for bigger numbers */
  | { type: 'comb'; grid: 'hex' | 'tray' | 'area'; rows: number; cells: number; mode: 'fill' | 'build' | 'find-rows'; split?: number; /** area only: three parts instead of two */ parts?: number[] }
  /** two honey stores on a balance */
  | { type: 'scales'; a: number; b: number }
  /** a row of number stones to choose from: the one that breaks the run, an even one, the 4th … */
  | { type: 'run'; values: number[]; ask: 'intruder' | 'even' | 'odd' | 'ordinal' | 'extreme' | 'rank' }
  /** flowers with numbers: tap the two that make the goal */
  | { type: 'pollen'; flowers: number[]; goal: number; op: '+' | '×' | '−' }
  /** hop along a line from one number to another with hops of 1, 10 and 100 */
  | { type: 'hops'; from: number; to: number }
  /** a chain of changes: start, then + or − or × one after the other */
  | { type: 'steps'; start: number; steps: { op: StepOp; n: number }[]; /** from a story: the changes stay hidden until a hint */ story?: boolean }
  /** a 3 × 3 square that works across and down, with one number hidden */
  | { type: 'cross'; op: '+' | '−'; cells: number[][]; hide: [number, number] }
  /** clues and number stones: exactly one stone fits every clue */
  | { type: 'clues'; clues: Clue[]; values: number[] }
  /** a small table of counts; the row or the column asked about lights up with a hint */
  | { type: 'table'; cols: Msg[]; rows: { label: Msg; values: number[] }[]; pick: { row?: number; col?: number } }
  /** three numbers under each other in columns */
  | { type: 'addends'; values: number[] }
  /** a ☐ b ☐ c = total: the chosen signs land in the boxes */
  | { type: 'signs'; numbers: [number, number, number]; total: number }
  /** paper notes with a statement on each: tap the one that is asked for; `work` comes with a hint */
  | { type: 'notes'; notes: { id: string; label: Msg; work?: Msg }[] }
  /** the twelve months; `tap` when a month is the answer */
  | { type: 'year'; ask: 'order' | 'nth' | 'length' | 'between'; marks: number[]; target?: number; tap?: boolean }
  /** Owl's board of facts (60 minutes, 24 hours …): the line that is asked for is covered */
  | { type: 'board'; facts: FactId[]; ask: FactId; n: number }
  /** days in rows of seven: open the weeks into days, or bundle days into weeks */
  | { type: 'weeks'; days: number; mode: 'open' | 'bundle' }
  /** coins and notes: one purse to count, or two to compare */
  | { type: 'purse'; pieces: number[]; other?: number[] }
  /** the market counter: put down the rest of a price, or give change, with coins and notes from the tray */
  | { type: 'till'; mode: 'pay' | 'change'; price: number; paid: number; tray: number[] }
  /** equal coins or notes put down one by one until they make the amount */
  | { type: 'stack'; unit: number; goal: number; paise?: boolean }
  /** a stall with prices, and what is bought */
  | { type: 'shop'; items: { id: string; price: number }[]; basket: { id: string; n: number }[] }
  /** shapes on a shelf, each with a letter; `fade` go pale at the second hint; `rule` = a box with a sign on it */
  | { type: 'gallery'; items: GalleryItem[]; clues?: Msg[]; rule?: Msg; fade?: string[]; show?: 'order' }
  /** a picture made of two kinds of shape */
  | { type: 'picture'; picture: PictureId; tone: number }
  /** one solid: name it, count its flat faces, or touch its corners and edges */
  | { type: 'solid'; solid: SolidKind; dims: [number, number, number]; ask: 'name' | 'faces' | 'corners' | 'edges'; tone: number }
  /** a row or a path of tiles; `gaps` are empty places, `unit` = tiles in one repeat */
  | { type: 'tiles'; ask: 'place' | 'where' | 'gap' | 'lay' | 'far' | 'total' | 'break'; tiles: Tile[]; gaps?: number[]; unit?: number; from?: 'left' | 'right'; nth?: number; upTo?: number; star?: Tile }
  /** a figure cut into small pieces */
  | { type: 'pieces'; figure: Figure; ask: 'triangle' | 'square'; tone: number }
  /** one sign hiding among look-alikes */
  | { type: 'symbols'; chars: string[]; target: string }
  /** the straight strokes of a capital letter */
  | { type: 'strokes'; letter: StrokeLetter; ask: 'lying' | 'standing' | 'slanting' }
  /** a shape with a letter on every corner */
  | { type: 'lettered'; shape: ShapeKind; names: string[]; ask: 'side' | 'corner'; target: number }
  /** one thing over a ruler in cm. `slide`: the child moves it to 0; otherwise the ruler has lost its beginning */
  | { type: 'ruler'; item: RulerItem; length: number; start: number; max: number; slide?: boolean }
  /** a kitchen scale with a needle: marks every 50 g, a number every `named` g; `goal` = the weight that is wanted */
  | { type: 'dial'; item: BagId; grams: number; named: 100 | 200; goal?: number }
  /** a balance: put weights on until it is level */
  | { type: 'balance'; item: BagId; grams: number; tray: number[] }
  /** a measuring jug. pour: fill it from `level` to `goal`; space: how much more fits; cups: fill it with equal cups */
  | { type: 'jug'; mode: 'pour' | 'space' | 'cups'; size: number; level: number; goal: number; cups: number[] }
  /** things everybody knows: one to find a fair measure for, or four to put in order */
  | { type: 'things'; ask: Quantity; items: ThingId[] }
  /** big units that open into small ones, or small ones that are tied into big ones */
  | { type: 'units'; mode: 'open' | 'tie'; unit: BigUnit; big: number; small: number }
  /** measures on cards, some written in two units and some in one */
  | { type: 'measures'; unit: BigUnit; items: { id: string; m: Measure; as: 'split' | 'small' }[] }
  /** equal packs */
  | { type: 'packs'; unit: BigUnit; each: number; n: number }
  /** a sum in two units, small unit first; `trade`: the small unit fills up a big one, or a big one is opened */
  | { type: 'twoUnits'; unit: BigUnit; op: '+' | '−'; a: Measure; b: Measure; story?: boolean; trade?: boolean }
  /**
   * one whole in `d` equal parts; `groups` are the coloured runs, one after the other from `start`.
   * cut: the child cuts it for `d` friends. shade: the child colours parts, and their number is the answer.
   * show: the groups are coloured. tool: nothing is coloured until a hint; the child may colour to think.
   * `used`: the coloured parts are eaten or gone, and are marked with a cross.
   */
  | { type: 'parts'; shape: WholeShape; d: number; groups: number[]; mode: 'cut' | 'shade' | 'show' | 'tool'; start?: number; used?: boolean }
  /** pictures with letters: one is cut into equal parts, or one shows the fraction; `fade` go pale at the second hint */
  | { type: 'figures'; ask: 'fair' | 'shows'; items: FigureItem[]; n?: number; d?: number; fade: string[] }
  /** a fraction written big: one of its numbers is asked for, or its name; or the child writes it from its name (write) or from its two numbers (build) */
  | { type: 'frac'; n: number; d: number; ask: 'top' | 'bottom' | 'say' | 'write' | 'build' }
  /** honey bars of the same length, one for each fraction; `kind` says what the pair or the row has in common */
  | { type: 'bars'; kind: 'unit' | 'sameBottom' | 'sameTop' | 'equal'; items: { id: string; n: number; d: number }[] }
  /** the bee's path from the hive (0) to the flower (1) in equal steps. fly: the child sends the bee to n/d; read: the bee is there already */
  | { type: 'path'; steps: number; n: number; d: number; mode: 'fly' | 'read' }
  /** small tiles in rows of `cols`: n/d of them are to be coloured (shade), or counted without colouring (count) */
  | { type: 'set'; total: number; cols: number; n: number; d: number; mode: 'shade' | 'count' }
  /** treats shared fairly onto plates; `take` plates are asked about */
  | { type: 'plates'; total: number; plates: number; take: number; item: TreatId }
  /** garden visitors in rows: the child makes one tally mark for each one of the kind that is asked for */
  | { type: 'watch'; theme: DataTheme; items: string[]; target: string }
  /**
   * counts shown as tally marks, as pictures (one picture stands for `key`; a half picture for half of it), as a table
   * of numbers, or as bars over an axis that counts in steps of `step`. `pick` are the rows a hint lights up.
   * `fill`: the child finishes this row: pictures to put up, or a bar to raise (then every row has its tally under it).
   * `hide`: a leaf covers this row's number, and the table shows its total.
   * `say`: sentences about the chart, each with a letter; one of them is true.
   */
  | { type: 'chart'; show: 'tally' | 'pictures' | 'table' | 'bars'; theme: DataTheme; rows: DataRow[]; key?: number; step?: number; pick: string[]; fill?: string; hide?: string; say?: { id: string; text: Msg }[] }
  /** number cards that land on a line at their true place */
  | { type: 'line'; min: number; max: number; values: number[] }
  /** a word problem as leaf strips: the child picks the picture that fits, then works it out */
  /** unknown 'smaller': the bigger amount and the difference are given */
  | { type: 'strips'; fit: StripKind; a: number; b: number; unknown: 'whole' | 'part' | 'difference' | 'smaller'; options: StripKind[] }
  | { type: 'story'; item: string; start: number; change: number; op: '+' | '-'; steps?: { change: number; op: '+' | '-' }[]; unknown: 'result' | 'start' | 'change' };

export type StepOp = '+' | '−' | '×' | '÷';
export type FactId = 'hour' | 'day' | 'week' | 'year';
export type Clue = { kind: 'between'; lo: number; hi: number } | { kind: 'even' } | { kind: 'odd' } | { kind: 'digitSum'; n: number } | { kind: 'digitGap'; n: number };

/** Parts make a whole, one part is taken away, two amounts are compared, or equal groups. */
export type StripKind = 'join' | 'take' | 'compare' | 'groups';

export interface QuestionInstance {
  /** stable id: template + seed + format */
  id: string;
  seed: number;
  category: CategoryId;
  stage: Stage;
  templateId: string;
  subskill: string;
  format: Format;
  extension: boolean;
  prompt: Msg;
  /** plain worksheet wording; defaults to prompt */
  plain?: Msg;
  scene: Scene;
  answer: AnswerSpec;
  hints: Msg[];
  /** explanation of the worked solution for this exact question */
  explain: Msg;
  /** narration text for the story; replay is not a hint */
  narration?: Msg;
  /** plain worksheet format still shows a black-and-white picture (e.g. counting) */
  plainPicture?: boolean;
}

export type ErrorTag =
  | 'off-by-one'
  | 'double-count'
  | 'skipped-object'
  | 'flowers-not-pairs'
  | 'pairs-leftover-missed'
  | 'wrong-operation'
  | 'counted-all-not-target'
  | 'bird-vocabulary'
  | 'reversed-order'
  | 'size-length-confusion'
  | 'circle-sides'
  | 'sides-corners-confusion'
  | 'ones-tens-mixed'
  | 'regroup-missed'
  | 'sequence-direction'
  | 'week-wrap'
  | 'week-offset-inclusive'
  | 'hour-minute-swap'
  | 'hour-hand-position'
  | 'minute-as-number'
  | 'elapsed-vs-inclusive'
  | 'weekday-column'
  | 'month-length'
  | 'intermediate-step'
  // Advance tier
  | 'digit-not-value'
  | 'zero-place'
  | 'smaller-from-larger'
  | 'one-group-off'
  | 'added-not-multiplied'
  | 'compared-last-digit'
  | 'past-to-mixed'
  | 'count-not-value'
  | 'look-alike'
  | 'flat-not-solid'
  | 'other-end'
  | 'lost-the-repeat'
  | 'not-from-zero'
  | 'misread-mark'
  | 'unit-size'
  | 'number-not-unit'
  | 'unit-trade'
  | 'unequal-parts'
  | 'part-not-whole'
  | 'top-bottom'
  | 'other-part'
  | 'bottoms-added'
  | 'bigger-bottom'
  | 'top-as-count'
  | 'bundle-of-five'
  | 'wrong-row'
  | 'most-least'
  | 'key-ignored'
  | 'half-picture'
  | 'row-left-out'
  | 'gap-added'
  | 'no-answer'
  | 'other';

export type Purpose = 'assess' | 'follow-up' | 'need' | 'review' | 'mixed' | 'new' | 'lesson' | 'fluency' | 'worksheet' | 'mock';
export type Mode = 'assessment' | 'lesson' | 'practice' | 'daily' | 'review' | 'worksheet' | 'test' | 'mock' | 'fluency' | 'adventure';

/**
 * Adventure mini-game skins: presentation only. A skin never changes the answer spec, the
 * work keys or checking. Lily-hop comes as pads on water, ice floes (W4) or stones (W5).
 */
export type MiniSkin = 'bubbles' | 'lily-hop' | 'lily-hop-ice' | 'lily-hop-stone' | 'ferry-loader' | 'postman';
export type MiniSkinFamily = 'bubbles' | 'lily-hop' | 'ferry-loader' | 'postman';
/** The skin without its variant ('lily-hop-ice' → 'lily-hop'). */
export const skinFamily = (s: MiniSkin): MiniSkinFamily => (s.startsWith('lily-hop') ? 'lily-hop' : (s as MiniSkinFamily));
