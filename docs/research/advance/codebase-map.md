# Codebase map for the Advance tier

Written 27 December 2026 from the code at commit `9c42d3f` (v1.0.0, submitted to Play). I changed no source file. The only file I created is this note.

**Goal.** Add a second content tier (the "MathBee Advance Level, CAT 1 & 2" workbook: 8 chapters, ages about 6 to 9, numbers up to 10,000) without breaking the released Class 1 game.

**How to read this note.**
- "The code shows" means I read it in the file named. Paths are relative to the repository root. Line numbers are from today's tree.
- "Inference" means my own reasoning. It is marked each time.
- The sources are the repository's own files, so there are no outside citations. `docs/research/design.md` and `policy.md` are quoted only where they bind this work.

**Baseline today.** `npx vitest run` passes: 391 tests in 28 files (22.7 s). `docs/TEST_RESULTS.md` still says 282 tests in 23 files; that was recorded on 31 October, before the Bee Flight tests were added. I did not run the Playwright suite.

---

## 0. The ten things that matter most

1. **The model is data-driven and seeded.** A question is `generateQuestion(templateId, seed, format)`. Nothing is stored except ids and seeds. New content is new templates, new subskills and new rows in tables.
2. **Ids are the save format.** Template ids, subskill ids, category ids, level ids, world ids, garden item ids and sticker ids are written into every child's save. Never rename or delete one. Only add.
3. **Category ids must be exactly 3 characters**, and a subskill id must start with its category id. Four places cut the category out with `slice(0, 3)`.
4. **The largest answer today is 100.** The keypad stops at 999 unless a template sets `max` higher. The multi-field keypad stops at 999 always. Two scene validators reject anything above 100.
5. **Every list in the app is global.** `CATEGORIES`, `SUBSKILLS`, `ASSESSMENT_ORDER`, `STORY_WORLDS` and `MOCK_SUBSKILLS` are iterated without any notion of a tier. Adding Advance content to those lists would put it into a Class 1 child's check-up, daily mix, garden map, parent report and practice tests.
6. **Some rewards are computed from fixed lists.** The "Adventurer" sticker needs every world in `STORY_WORLDS`. Adding worlds to that list would take the sticker away from a child who already has it, which breaks the "rewards only go up" rule. Two more stickers test `>= 14` categories; with more categories they would stop meaning "all places".
7. **The 3D garden cannot hold 22 places.** With 17 or more landmarks the spacing test fails (computed in 1.6).
8. **Number words exist only for 0 to 10**, in both languages. Number names up to 10,000 need a new pure function, and the Tamil one needs a native review.
9. **Adventure tests pin exact numbers**: 81 levels, 79 story levels, the per-world counts, the list of extension levels. They must be updated in the same change that adds levels.
10. **The released Android id is `com.stalinpusparaj.mathbee`** and can never change. The owner's standing rule (`com.gemmyapps.<appname>`) can only apply to a new, second app.

---

## 1. Data model

### 1.1 Types (`src/engine/types.ts`)

| Type | Definition | Notes |
|---|---|---|
| `CategoryId` (line 3) | closed union `'C01'` … `'C14'` | Adding a category means editing this union. |
| `Stage` (line 7) | `'explore' \| 'practise' \| 'apply'`, `STAGES` array | Used by every category screen and by the generator test (3 stages each). |
| `Format` (line 11) | `'interactive' \| 'illustrated' \| 'plain'` | A = scene the child can work in; B = picture only; C = black-and-white worksheet text. |
| `Msg` (line 14) | `{ k: string; p?: Record<string, string \| number \| Msg> }` | A translatable message. Generators never build sentences in code. |
| `AnswerSpec` (line 36) | `number`, `choice`, `order`, `fields`, `time` | See 1.3. |
| `Response` (line 43) | mirrors `AnswerSpec` | What the child entered. |
| `Visual` (line 29) | `sprite`, `bird`, `shape`, `clock`, `text` | Picture on a choice button or a field. |
| `Scene` (line 66) | 14 variants: `count`, `ferry`, `birds`, `sizes`, `lengths`, `shapes`, `pairs`, `add`, `subtract`, `trail`, `week`, `clock`, `calendar`, `story` | Pure data. Rendering reads it. The answer never comes from rendering. |
| `QuestionInstance` (line 86) | `id, seed, category, stage, templateId, subskill, format, extension, prompt, plain?, scene, answer, hints[], explain, narration?, plainPicture?` | `id` is `` `${templateId}:${seed}:${format}` ``. |
| `ErrorTag` (line 110) | 26 tags | Tentative reason for a wrong first answer. |
| `Mode`, `Purpose` (lines 138 to 139) | 10 modes, 10 purposes | `mode.<mode>` strings are tested for English and Tamil. |
| `MiniSkin` (line 145) | 6 skins in 4 families | Presentation only. |

### 1.2 Subskills and templates

- **Subskill** (`src/curriculum/curriculum.ts:36`): `{ id, category, stage, source, prereq?, gated? }`. There are 54. The id is a free string, by convention `<CategoryId>.<name>`.
- **Template** (`src/engine/template.ts:21`): `TemplateDef { id, category, stage, subskill, source, title, worksheetRefs?, formats?, generate(rng), diagnose?(q, r) }`. There are 126 (9 per category).
- `source` is `'observed' | 'prerequisite' | 'extension'` (`template.ts:19`). It was defined against the six Class 1 worksheet photos. "Observed" drives three things: which subskill the check-up asks first (`planner.ts:30`), what a practice test samples (`mockEngine.ts:14`), and the parent's "needs more assessment" list (`parentReport.ts:114`).
- A template and its subskill each carry their own `source`. The session's "Extension" chip uses the template's. Adventure uses the subskill's (`adventure/levels.ts:179`).
- Registry: `src/engine/registry.ts:20` spreads `C01` … `C14` into `TEMPLATES`. Lookups are `getTemplate(id)` (throws on an unknown id), `templatesFor(category, stage?)`, `templatesForSubskill(subskill)`.

### 1.3 Answer types and input controls

| `AnswerSpec.kind` | Control (`src/components/AnswerPanel.tsx`) | Check (`src/engine/check.ts`) |
|---|---|---|
| `number` `{ value, min?, max? }` | `NumberAnswer`: display plus 12-key `Keypad` (also hardware digits and Backspace) | exact equality |
| `choice` `{ options, value }` | `ChoiceAnswer`: one button per option, optional picture | exact id |
| `order` `{ items, value[] }` | `OrderAnswer`: tap items in order, Undo and Clear | exact sequence |
| `fields` `{ fields[] }` | `FieldsAnswer`: several labelled boxes sharing one keypad | every field equal |
| `time` `{ h, m }` | none in the panel; the `Clock` in the scene is the input | exact `h` and `m` |

Scenes add their own manipulation, stored in `SlotState.work` as plain data: tap to mark (`CountScene`), drag-or-tap to move (`useDragOrTap` in `src/components/dnd.ts`, used by ferry, birds, pairs, subtraction), tap a side or corner (`ShapeSvg`), tap grid cells (`ShapesScene` compose mode), step buttons (hop, add one, walk, plus 5 minutes), tap a date (`Calendar`), drag clock hands. Manipulation never decides the answer. Only `AnswerSpec` does.

There is no free-text, no fraction, no decimal and no negative answer. `validateQuestion` requires a `number` answer and every `fields` value to be a non-negative integer (`validate.ts:12`, `16`, `36`).

### 1.4 From seed to checked answer

1. A planner makes a `Slot { templateId, seed, format, purpose, subskill, phase?, unannounced?, skin? }` (`src/learning/types.ts:61`). The seed is `rng.int(1, 2^31 - 1)`.
2. `generateQuestion` (`registry.ts:44`) calls `template.generate(createRng(seed))`. The RNG is mulberry32 (`src/engine/rng.ts`).
3. `validateQuestion` (`src/engine/validate.ts`) checks the answer shape and a rule set per scene type. On failure it retries with `seed + attempt * 7919`, up to 12 times, then falls back to seed 1. If seed 1 is also invalid it throws.
4. `SessionScreen` renders `SceneView` and `AnswerPanel`. Check calls `checkCurrent` (`src/learning/session.ts:63`), which regenerates the question from the slot and calls `checkAnswer`. A wrong first answer gets `template.diagnose(q, response)`, else `'other'`.
5. `finishCurrent` (`session.ts:102`) writes one `Attempt`, pays nectar once, updates reviews and may insert a follow-up.

Because the question is rebuilt from `(templateId, seed)` on every render and on resume, **changing an existing generator's random-number order changes what a stored, half-finished session shows after an update**. Inference: this is low risk (the child just sees a different question) but it argues for adding new templates and leaving the 126 old ones untouched. Shared helpers (`numberChoice`, `layoutPositions`) affect every template that calls them.

### 1.5 The largest number supported today

**What the code shows.**

- The largest answer any template produces is 100 (C10 sequences) and 99 (C08 and C09 sums). Every keypad template sets `max` to 100 or less.
- Keypad (`AnswerPanel.tsx:77`): `next > Math.max(max, 999) ? keep : next`. With the default `max` (100) the child can type up to **999**. A template that sets `max: 10000` can accept **10000**. I simulated this: `max: 100` turns "12345" into 123; `max: 10000` accepts "10000" and turns "12345" into 1234.
- Fields keypad (`AnswerPanel.tsx:172`): the cap is hard-coded as `append(cur, d, 100)`, so **a field can never hold more than 999**, whatever the template says.
- `validate.ts:17` rejects a `number` answer above its own `max`.
- `validate.ts:95`: an `add` scene with `a + b > 100` is invalid ("addition out of range").
- `validate.ts:108`: a `trail` scene with any value above 100 is invalid ("trail out of 0–100"). `c10.ts:13` throws for the same reason.
- Numbers are printed raw through the `num` key (`'{n}'`). There is no thousands separator.

**Layout (inference from the CSS, not rendered).**

- `.answer-display` (`src/styles/app.css:189`) has `min-width: 120px` at 2 rem and grows, so 5 digits fit.
- `.stone` (line 350) is 70 px wide at 1.4 rem. Four digits should fit. "10000" is tight.
- `.field-value` (line 208) has a minimum width only, so it grows.
- Bee Flight gate numbers (`src/three/gateArt.ts`, `numberArt`) use three fixed font sizes, the smallest for "3 digits or more", with no shrink-to-fit loop. Four-digit numbers will probably overflow the gate disc. `exprArt` and the word signs do shrink to fit.

**Models that draw one mark per unit** will not scale:

| Component | What it draws | Practical limit |
|---|---|---|
| `TenFrame` (`src/components/math-models.tsx`) | 10 cells | 20 (two frames) |
| `BaseTen` | one rod per ten, one cube per one | 99. It has no hundreds or thousands. |
| `NumberLine`, `LilyLine` | one tick per integer | about 100 |
| `AddScene` objects, `StoryScene` tray | one sprite per object | `StoryScene` clamps manual counting to 40, but the worked solution draws `start ± change` sprites with no clamp |
| `layoutPositions` (`src/engine/layout.ts`) | grid cells for counting | sized for up to about 50 |
| `LengthsScene` | `MAX_UNITS = 11` | 11 units |

### 1.6 Places that assume 14 categories, small numbers or Grade 1

| Where | Assumption |
|---|---|
| `src/engine/types.ts:3` | `CategoryId` is a closed union of 14. |
| `src/engine/registry.ts:5` to `20` | imports `C01` … `C14` by name. |
| `src/activities/journey.ts:54` | `BY_CATEGORY: Record<CategoryId, JourneyTheme>`; a new category is a compile error until mapped. |
| `src/report/parentReport.ts:151`, `src/mock/mockEngine.ts:34`, `src/screens/TestScreens.tsx:256`, `src/screens/ParentScreens.tsx:92` | `subskill.slice(0, 3)` is the category id. |
| `src/learning/diagnosis.ts:56` | `subskill.startsWith('C14')` marks word problems for the "reading" hint. |
| `src/learning/gamification.ts:67`, `68` | stickers `all-places` (`>= 14` categories played) and `checkup` (`screened.length >= 14`). The sticker text says "all 14 garden places". |
| `src/report/parentReport.ts:143` | `STARTER_TOPICS = ['C01', 'C07', 'C11']`. |
| `src/screens/TestScreens.tsx` | default worksheet topics `['C01', 'C08', 'C09', 'C10']`. |
| `src/curriculum/curriculum.ts:16` to `29` | each category has a hand-placed `map: { x, y }` on the painted 2D garden, whose path is one hard-coded SVG string (`GardenScreens.tsx:185`). |
| `src/three/layout3d.ts:17` | all `CATEGORIES` sit on one oval. I computed the closest pair with the same formula: 14 places 5.35, 16 places 5.10, 17 places 4.56, 22 places 3.42. `tests/unit/layout3d.test.ts` requires more than 5. |
| `src/persistence/schema.ts:22` | `grade: 1` on every new profile. The field is stored and never read. |
| `src/flight/questions.ts:36` | `ANSWER_RANGE` is "Grade 1" ranges and the tests enforce them. |
| `src/i18n/en-content.ts`, `ta-content.ts` | `word.0` … `word.10` only. |
| `src/mock/mockEngine.ts:10` | `paperFriendly` lists three template ids by name. |
| `src/activities/scenes/TimeScenes.tsx:156` | a calendar question becomes "tap the date" when its **template id** contains `first`, `last` or `find`. Naming a new calendar template carelessly changes its behaviour. |
| `tools/make_artifact.mjs`, `tools/gen-coverage.test.ts`, the store listing, `public/privacy.html` | the words "Grade 1", "Class 1", "14 categories", "126". |

---

## 2. Adventure worlds and levels

### 2.1 Definition (`src/adventure/levels.ts`)

- `WorldId` (`src/learning/types.ts:128`) is the closed union `'w1'` … `'w7' | 'bonus'`.
- `WORLDS` (line 45): `{ id, n, theme, friend, nameKey }`. Each world uses one `JourneyTheme` (meadow, river, orchard, ice, trail, town, garden). `STORY_WORLDS` is `w1` … `w7`.
- `ROWS` (line 61): one tuple per level, `[id, kind, templates[], questions, extra?]`. A level lists **template ids only**. Its subskills, categories and extension status are derived at run time, so the table cannot disagree with the curriculum.
- `LevelKind`: `core`, `mini` (has a `skin`), `memory`, `friend`, `finale`, `bonus`.
- Counts: 12, 11, 11, 10, 11, 12, 12 story levels (79) plus 2 bonus levels = 81. Each level has 5 to 8 questions.
- Level ids are `w{n}-{nn}`. The world is parsed from the first two characters of the id (line 162), so a world id longer than two characters needs that line changed.

### 2.2 Unlocking (`src/adventure/progress.ts`)

- A level opens when the main-path level before it has at least 1 star (`isLevelUnlocked`, line 152).
- A world opens when the previous world's friend level is finished, or any of its levels was played, or the parent set `adventureOpenAll`, or every explore subskill in it is already secure ("your bee already knows this path", `worldStatus`, line 126).
- Bonus levels show only when their `gatedSubskill` is unlocked (`isLevelVisible`, line 142).
- `nextLevelId` (line 169) walks `STORY_WORLDS` in order. The garden map's main button uses it.
- Stars never block the path. Closed buds show no padlock.

### 2.3 Stars and flowers

- Petals per planned question (`petalsForAttempt`, line 36): 2 if solved with at most one retry and the solution was not shown; 1 if solved after more retries; 0 if skipped, unsolved or the solution was shown. Hints never cost petals. Time is never read.
- Inserted follow-up questions are not scored (`scoredAttempts`, line 42).
- Stars (`starsFor`, line 52): 1 for finishing, 2 at 60% of petals, 3 at 85%. Shown as 1 to 3 blooms.
- `recordLevelResult` (line 62) keeps the best result, so stars never fall. It is idempotent per session.
- `awardStarBonus` (line 97): 2 nectar per newly reached star, once ever, keyed `adv:<levelId>:star<k>`.
- Every 15 stars adds a cosmetic map decoration (line 227).
- On the garden map, a category shows 0 to 3 flowers: the number of stages with at least one secure subskill (`categoryBloom`, `src/learning/mastery.ts:145`).

### 2.4 How the planners pick templates

- **Adventure** (`src/adventure/planner.ts`): round-robin through the level's templates from a random start. Core levels end with one `illustrated` question (except all-explore levels). Mini levels carry the skin. Friend and finale levels are `mixed`, unannounced, last question `plain`. Memory levels take up to half their questions from this world's due reviews.
- **Practice by category and stage** (`planCategoryPractice`, `src/learning/planner.ts:86`): cycles the unlocked subskills of that stage; last question `plain`.
- **Lesson** (`planLesson`): worked, guided, faded, independent, transfer (plain).
- **Daily** (`chooseDailyMix`, line 105): 50% needs, 30% reviews, 20% mixed or new, drawn from **all** unlocked `SUBSKILLS`. When more than 7 categories are unscreened it gives part of the session to check-up questions from `ASSESSMENT_ORDER`.
- **Check-up** (`planAssessment`): 4 categories per session from `ASSESSMENT_ORDER`, starting at the first non-gated explore subskill.
- **Adaptive inserts** (`session.ts:155`): one follow-up on a first error; a prerequisite question after two errors in a row on one subskill; at most 2 inserts in an adventure level.

Inference: `firstSubskill` (`planner.ts:30`) returns `undefined` if a category has no non-gated subskill at that stage, and callers read `.id` from it. Every category that enters `ASSESSMENT_ORDER` therefore needs at least one non-gated subskill at each stage, and every subskill needs at least one template (`rng.pick` throws on an empty list). No unit test checks either rule today.

### 2.5 How extension content is gated

| Mechanism | Where | Default |
|---|---|---|
| Subskill `source: 'extension'` is hidden from planners when `settings.showExtensions` is false | `isUnlocked`, `planner.ts:14` | **shown** (`showExtensions: true`) |
| Subskill `gated: true` needs every prerequisite secure, or the parent's `unlockRegrouping` | same function; only `C08.regroup` and `C09.regroup` | hidden until earned |
| Level with extension templates and no fallback becomes an optional dotted side branch when extensions are hidden | `isExtLevel`, `isSideBranch`, `levels.ts:192` | on the main path |
| Level with `fallbackTemplates` swaps to non-extension templates when extensions are hidden | `levelTemplates`, `levels.ts:202` | main templates |
| Bonus level `gatedSubskill` | `isLevelVisible` | hidden |
| Parent's "open all levels" | `adventureOpenAll` | off; never opens bonus levels |

There is no gate by age, grade or tier anywhere.

---

## 3. Mastery, spaced review, diagnosis and the parent report

Everything is computed from `profile.attempts`, an append-only list of `Attempt` records (`src/learning/types.ts:7`). The keys are plain strings: `subskill`, `templateId`, `category`, `sessionId`, `date`, `format`, `mode`, `purpose`.

### 3.1 Mastery (`src/learning/mastery.ts`)

- `evaluateSkill(subskill, attempts, cfg)` filters attempts by `a.subskill`.
- Independent evidence (`isIndependentEvidence`, line 30): no hint or solution before the first check, not skipped, not a worked or guided lesson step, not over the adventure cap.
- Thresholds are in `Settings.mastery`: window 10, correct 8, at least 2 sessions, at least 2 templates. All adventure play on one day counts as one session.
- States: `not-assessed`, `more-evidence`, `learning-supported`, `practising-independently`, `retained`, `applying`.
- `isSecure` means `practising-independently` or better. It drives prerequisites, gated subskills, world "knows the path", map flowers and review scheduling.
- Adventure cap: 8 evidence attempts per subskill per day (`ADVENTURE_EVIDENCE_CAP`).
- `evaluateAll` loops over every entry of `SUBSKILLS` and filters the whole attempt list for each. It runs on every finished question (`session.ts:162`) and in several screens. Inference: doubling the subskill list doubles that cost; fine for a few thousand attempts, worth measuring on a low-end phone.

**A fact that matters for new content:** `retained` and `applying` need correct work on at least 2 different templates. Thirteen of the 54 subskills have only one template (for example `C08.makeTen`, `C10.skip`, `C14.twoStep`), so with default settings they can never go past `practising-independently`. Give every Advance subskill at least two templates.

### 3.2 Spaced review (`src/learning/review.ts`)

- `profile.reviews` is `Record<subskillId, { stage, due, history }>`.
- A subskill enters the schedule once it is secure. Intervals are 1, 3, 7, 14 days (configurable).
- An independent attempt on or after the due date is the check. A pass moves one interval up; a miss returns to the first. A missed day costs nothing; the review just stays due.
- `dueReviews` output is filtered through `SUBSKILL_BY_ID` wherever it is used, so an unknown id is ignored.

### 3.3 Diagnosis (`src/learning/diagnosis.ts`)

- Groups first-try errors by `` `${subskill}|${errorTag}` ``.
- Kinds: `concept-gap`, `counting-slip`, `reading-vocabulary`, `interface`, `rushing`, `uncertain`. One error alone is always `uncertain`.
- "Rushing" uses `activeMs < 2500`. Inference: a 4-digit column sum is never answered in 2.5 seconds, so this rule will simply never fire for the new chapters. It does no harm.
- The "reading" rule is tied to `C14` by prefix. Word problems in new categories will not get it unless that line is generalised.
- Tags come from each template's `diagnose`. The child sees `fb.tag.<tag>`; the parent sees `tag.<tag>`. **No test checks that every `ErrorTag` has those strings.** A new tag without them would show the raw key to the child.

### 3.4 Parent report (`src/report/parentReport.ts`, `src/screens/ParentScreens.tsx`)

`buildReport(profile, today)` returns:

- `coverage`: one row per `WORKSHEET_ITEMS` entry (the six Class 1 photos), with a status from its subskills.
- `categories`: one row per `CATEGORIES` entry: independent accuracy, assisted completions, plain-format accuracy, state counts.
- `statements`: "can", "needs support", "needs more assessment".
- `observations` from diagnosis, `retention` checks, `speed` (the child's own earlier median against their recent median, per subskill, never against anyone else).
- `nextActions` (at most 3) and `home` ideas keyed `home.try.<cat>` and `home.play.<cat>`.
- Totals over **all** `SUBSKILLS`, shown as "evidence for N of M skills".

`src/report/flightReport.ts` adds a Bee Flight section from `profile.flight` only (counts and first-try shares; no time).

Inference: if Advance subskills join the same `SUBSKILLS` list, a Class 1 parent would see dozens of "not assessed" skills and eight more "needs more assessment" lines. The report needs a tier filter.

---

## 4. Gamification today

All of it is pure and recomputed from saved progress (`src/learning/gamification.ts`, `src/learning/fun.ts`).

| Feature | How it works | Keyed on |
|---|---|---|
| **Nectar** | 1 per solved question, 1 per finished session (`session.ts:11`). Adventure pays each question position of a level once per day (`awardKey`). Star bonus 2. Bee Flight 1 per gate, at most 16 a day. | `profile.nectar`, `profile.awarded[]` (string keys) |
| **Garden items** | 19 items, costs 3 to 14, bought with nectar (`GARDEN_ITEMS`, `curriculum.ts:136`). Cosmetic. Items whose sprite is missing are hidden. | `profile.garden[]` (item ids) |
| **Garden levels** | 10 levels at 0, 5, 15, 30, 50, 80, 120, 170, 230, 300 lifetime nectar. Lifetime = current nectar + cost of owned items, so spending never lowers it. | derived |
| **Stickers** | 30: 21 general, 1 first star, 7 world friends, 1 "Adventurer". Announced once. | derived; `profile.stickersSeen[]` |
| **Hats** | 9 hats, one per garden level above the first. | `profile.beeHat` stores the hat's character |
| **Buzz combo** | first-try answers in a row inside one session; cheers at 3, 5, 8, 12. A miss quietly restarts the count. | session only |
| **Daily quests** | always "finish a journey" plus 2 from a pool of 7 (8 once adventure has been played), chosen by a hash of profile id and date. All three done = a golden sunflower. | derived from the day's attempts and sessions |
| **Daily gift** | one of 24 treasures, fixed by a hash of profile id and date, after the first finished journey of the day. | `profile.treasures[]` |
| **Friends** | 7 friends, one per theme. Met by finishing a practice journey in that theme, or that world's friend level. | derived from `profile.sessions` |
| **Rest** | suggested after 3 finished runs a day, or at the parent's limit (15, 20 or 30 minutes), only between runs. | derived |
| **3D garden** | `src/three/Garden3D.tsx`: the 14 places as landmarks on an oval, owned items, friends walking, the bee with its hat. Falls back to the 2D map. | `CATEGORIES`, `profile.garden` |

Inference on headroom: an Advance tier of similar size would roughly double lifetime nectar. The last garden level is at 300 and the 19 items cost 150 in total (two of them are hidden until their art exists), so an older child would run out of things to earn early. New levels, hats and items can be appended safely (appending never lowers anyone's level). Reordering or repricing existing ones is not safe: `lifetimeNectar` adds back item costs, so a price change moves a child's level.

### 4.1 Bee Flight

**What it is.** A calm three-lane flying game (`src/screens/FlightScreen.tsx`, `src/three/Flight3D.tsx`, with a 2D version). Eight gates per run. A different gate opens "Let's look with Buzzy" with help and the three choices as buttons. No timer, no lives, no speed-up.

**Question bank** (`src/flight/questions.ts`, 1,074 lines; types in `src/flight/types.ts`).

- It is **separate from the template engine**. It has its own generators, its own strings (`src/i18n/packs/flight.ts`, `flight-bank.ts`) and its own tests.
- `flightQuestion(world, seed, index)` is pure and seeded. The question id is `` `${world}:${seed}:${index}` ``.
- `FlightSkill` is a closed union of 39 skills. `SKILLS_BY_WORLD` gives each of the 7 worlds a list; `garden` flies all of them. Each run visits every skill of its world before repeating one.
- Every question has **exactly 3 choices**, exactly one correct, all visually distinct.
- `GateVisual` kinds: `number`, `emoji`, `shape` (7 flat shapes and 4 solids), `clock` (o'clock or half past only), `day`, `group`, `word` (any `Msg` on a wide sign), `expr` (`a + b` only), `parts` (a pizza cut in n equal parts, prompt pictures only), `blank`.
- It already has small versions of some Advance topics: `skip` (by 2, 5, 10 up to 100), `tens` (1 ten and n ones), `ordinal` (who is 3rd), `fraction` (halves and fourths), `pattern`, `grow`, `odd`, `countShape`, `faces`, `later`, `duration`, `month`, `timeFact`.

**Rewards** (`src/flight/rewards.ts`). Flights never write `Attempt` records, so they never count toward mastery. Stats live in `profile.flight` (`FlightStats`): totals, per-world runs, best run per world, last world. Stars per world: 3 for 8 of 8 first try, 2 for 6 or more, 1 for finishing.

**Can it host new skills?** Yes, with care.

- Adding a skill means: extend `FlightSkill`, add a `gen…` function and a `draft()` case, list it in `SKILLS_BY_WORLD` and `ALL_SKILLS`, add `flight.p.*` and `flight.h.*` strings in both languages, and add an `ANSWER_RANGE` entry if the answer is a number.
- `tests/unit/flight-questions.test.ts` runs 1,200 seeds times 8 gates times 7 worlds and pins many Grade 1 facts ("numbers to 20, sums to 11", "only trail and garden fly odd one out", "every new answer stays in its Grade 1 range", "every prototype question type turns up"). Putting Advance skills into the existing worlds' lists changes what `garden` flies and will trip several of those tests.
- Inference: the safe way is a second bank selected by tier, for example `flightQuestion(world, seed, index, bank)` with `SKILLS_BY_WORLD` per bank, leaving the Grade 1 bank byte-for-byte the same. Put the bank into the question id so award keys cannot collide.
- Limits to respect: three choices only (the workbook's papers have four); numbers up to 3 digits on a gate unless `numberArt` learns to shrink; `expr` needs an operator field for `×` and `÷`; the clock gate is hour and half-hour only.
- The list of the seven flight worlds is repeated as a literal in five files: `flight/questions.ts` (`FLIGHT_WORLDS`), `flight/rewards.ts` (`WORLDS`), `report/flightReport.ts` (`FLIGHT_WORLD_ORDER`), `screens/FlightScreen.tsx` (`FLIGHT_THEMES`), `learning/fun.ts` (`FRIEND_ORDER`).

---

## 5. Rendering

### 5.1 How a question becomes a scene

1. `SessionScreen` (`src/screens/SessionScreen.tsx:81`) builds the `QuestionInstance` from the current slot.
2. It shows the prompt (`q.plain` in plain format, else `q.prompt`), reads it aloud once, and renders `SceneView` unless the format is plain and the question needs no picture (`needsPictureInPlain`, `src/activities/SceneView.tsx:37`).
3. `SceneView` is a `switch` on `q.scene.type` with one React component per scene type (`src/activities/scenes/*.tsx`). It has no default case. Inference: because the function has no declared return type, a missing case will probably compile and render nothing, so a new scene type needs its case added by hand.
4. Each scene receives `SceneProps` (`src/activities/sceneTypes.ts`): `q`, `work`, `setWork`, `response`, `setResponse`, `interactive`, `reveal` (0 = none, 1..n = hint level, 99 = worked solution), `bw`, `onFieldFocus`, and `skin`.
5. `AnswerPanel` renders the control for `q.answer.kind`. The scene and the panel can both write the response (for example tapping a plank or a date).

All question scenes are 2D React: HTML, CSS and inline SVG. **No question is ever drawn in 3D.** The README states this as a rule ("question boards stay flat, so the maths is always clear").

The same scene components are reused, non-interactive, by the mock test, the printable sheet (`PrintScreen`, `bw`), and the QA gallery (`/?gallery=C01`, `src/screens/Gallery.tsx`).

### 5.2 3D (`src/three/`)

- `Lazy3D.tsx` wraps four views in `React.lazy`: `Garden3D`, `Journey3D`, `Flight3D`, `Home3D`. three.js is downloaded only when one is shown (the `kit-*.js` chunk, 565 KB).
- `use3D()` (`support.ts:41`) decides: the parent's `graphics` setting, WebGL present, not a low-memory phone, not reduced motion.
- `With3D` shows the flat version while loading and for good after any 3D error.
- `Garden3D` reads `CATEGORIES` and `GARDEN_ITEMS`. `Journey3D` and `Flight3D` read a `JourneyTheme`. None of them knows about questions except Flight's gates, which are canvas textures drawn from `GateVisual` data by `src/three/gateArt.ts`.

### 5.3 Skins (`src/activities/scenes/skins.ts`)

A skin changes only the look of an existing scene. `activeSkin(skin, q)` returns the skin only when it fits the scene; otherwise the question plays unskinned.

| Skin | Fits |
|---|---|
| `bubbles` | `count` without groups |
| `lily-hop`, `lily-hop-ice`, `lily-hop-stone` | `trail`, and `add` or `subtract` on a number line |
| `ferry-loader` | `ferry` without groups or subtotals |
| `postman` | `week` walking questions |

`tests/unit/skins.test.ts` proves a skin never changes controls, test ids, the question or checking, and that every skin is used by a level.

### 5.4 Themes

`JourneyTheme` (`src/activities/journey.ts:8`) has 7 values. A theme owns: sky and ground colours (`THEMES`), accent and ink (`WORLD_PALETTE`), a CSS rule `[data-world='<theme>']` in `src/styles/features/adventure.css` (a test keeps it equal to the code), a music key and tempo (`WORLD_MUSIC` in `src/audio/music.ts`), a friend sprite, a painted backdrop `world_<theme>`, and strings `journey.intro.<theme>`, `journey.end.<theme>`, `friend.<theme>`, `flight.intro.<theme>`, `flight.finish.<theme>`, `gx.p.tip.<theme>`. `themeFor(categories)` maps a practice session to a theme through `BY_CATEGORY`.

Inference: a brand-new theme touches about a dozen files and needs new art. Reusing the seven themes for Advance worlds costs nothing in code.

### 5.5 Reusable visual components

| Component | File | Reusable for Advance? |
|---|---|---|
| `TenFrame` | `src/components/math-models.tsx` | Only to 20. |
| `BaseTen` (rods and unit cubes, crossed-out and highlighted states) | same | The idea, yes. It needs hundreds flats and thousands blocks added. |
| `NumberLine`, `LilyLine` (hops forward or back) | same; `src/activities/scenes/LilyPads.tsx` | Up to about 100. Good for skip counting and tables. |
| `Clock` (analogue, drawn from the time; drag hands, arrow keys, buttons) | `src/components/Clock.tsx` | Yes. Reading works for any minute. Setting moves in 5-minute steps only. 12-hour, no a.m. or p.m. |
| `Calendar` (Monday-first grid from real dates; marks, ranges, tap a date) | `src/components/Calendar.tsx` | Yes, as is. |
| Week strip and day cards | `WeekScene` in `src/activities/scenes/TimeScenes.tsx` | Yes, as is. |
| `ShapeSvg` (circle, triangle, square, rectangle, pentagon, hexagon; rotation; tappable sides and corners) | `src/components/art.tsx` | Yes. No solids, no octagon. |
| Unit-square grid, tap to fill | `ShapesScene` compose mode | The interaction suits arrays, area and shading fraction parts. Cells are a fixed 56 px, so more than about 6 columns overflow a phone. |
| Planks with unit blocks, a gap to bridge | `LengthsScene` | Non-standard units up to 11. No ruler, no cm or m. |
| Measured pots on a baseline | `SizesScene` | Ordering by size. |
| Grouped counting frames with a running total | `CountScene` groups | Counting in fives and tens. |
| Sort and count by kind | `BirdScene`, `FerryScene` subtotals | The same act as tallying data. |
| Make pairs with a leftover | `PairsScene` | Grouping by 2 with a remainder: the seed of division. |
| Story tray | `StoryScene` | Small numbers only. |
| Drag-or-tap | `useDragOrTap`, `src/components/dnd.ts` | Yes. Every drag has a tap alternative. |
| Sprites with a drawn fallback | `Sprite`, `src/components/art.tsx` | Yes. |
| Pizza cut into equal parts, solids, octagon | `src/three/gateArt.ts` (canvas, Bee Flight only) | The drawing ideas, yes. The code is canvas, not SVG. |

**There is nothing for money.** No coin or note art and no rupee symbol anywhere in `src/` or the 102 sprites. There is also no ruler, no place-value chart, no column-arithmetic layout, no array, no fraction bar, no tally, pictograph or bar chart.

---

## 6. Languages

### 6.1 Organisation

- Base tables: `src/i18n/en-content.ts` and `ta-content.ts` (question content), `en-ui.ts` and `ta-ui.ts` (screens, names, feedback).
- Feature packs: `src/i18n/packs/*.ts`. Each file exports `EN` and `TA`. `i18n.ts:10` loads every pack with `import.meta.glob`, so **a new pack file registers itself**. Base tables win on a key clash; a duplicate key in a pack only warns in dev.
- `t(msg, lang)` (`src/i18n/i18n.ts:42`) resolves nested messages first, then `{name}` placeholders, plural choice `{n?one|other}`, English ordinals `{d|ord}`, and the special key `join` ("a, b and c" with each language's joiner).
- A missing Tamil key falls back to English. A missing English key returns the raw key (and warns in dev).
- The parent report and the test screens are English-first by design; Tamil falls back there.
- `TRANSLATION_STATUS.ta` is "draft, not yet reviewed by a native Tamil-speaking teacher". It is shown to grown-ups only.

### 6.2 Keys built from ids

A new category, subskill, tag or world needs these keys or the screen shows a raw key.

| Key pattern | Needed in | Enforced by a test? |
|---|---|---|
| `cat.<Cat>`, `catGoal.<Cat>`, the category's `topicKey` | EN; `cat.` also TA | yes (`tests/unit/i18n.test.ts`) |
| `sub.<subskill>` (parent wording) | EN | yes |
| `subChild.<subskill>` (child wording) | EN and TA | yes |
| `home.try.<Cat>`, `home.play.<Cat>` | EN and TA (`packs/parent.ts`) | only for C01 to C14 (`parentGate.test.ts:216`) |
| `fb.tag.<tag>` (child), `tag.<tag>` (parent) | EN and TA; EN | **no** |
| `item1.<noun>`, `items.<noun>` | EN and TA | yes, through generated questions |
| `adv.world.<w>`, `adv.level.<id>`, `adv.friend.<w>.intro / thanks / together` | EN and TA | yes (`adventure-levels.test.ts`) |
| `advui.friend.<w>` | EN and TA (pack) | pack parity only |
| `journey.intro.<theme>`, `journey.end.<theme>`, `friend.<theme>` | EN and TA | yes (`journey.test.ts`) |
| `sticker.<id>` | EN and TA | yes (`gamification.test.ts:62`) |
| `stickerDesc.<id>`, `level.<key>`, `garden.<item>` | EN and TA | `garden.` in English only (`i18n.test.ts`); the others not enforced |

`tools/gen-coverage.test.ts` reads category names straight from `EN_UI` (`en-ui.ts`), not through `t()`. If `cat.<id>` for new categories lives in a pack, the generated matrix prints "undefined".

### 6.3 Numbers, number words and sentences

- Digits 0 to 9 are used in both languages (`docs/LOCALISATION.md`).
- **Number words exist only for 0 to 10** (`word.0` … `word.10`, both languages). They are used by one template (`c08-e-words`).
- Ordinals: `ordinal()` in `i18n.ts:31` makes English "1st, 2nd, 3rd, 4th". In Tamil `{d|ord}` prints the bare number. Bee Flight has its own `flight.ord.1` … keys for "who is 3rd".
- Sentences are whole templates with placeholders. Nouns are separate keys with singular and plural forms (`items(n, item)` in `template.ts:38`). Tamil may drop a placeholder but may not invent one (pack test).
- Inference: number names to 10,000 need one pure function per language (`numberName(n, lang)`) with unit tests on every boundary, placed beside `src/engine/math.ts`. English is regular. Tamil number names use joining forms that are not simple concatenation, so the Tamil function must be table-driven and reviewed by a native speaker before release. This is my own knowledge, not something the repository documents.
- Up to 10,000 the Indian and international digit grouping are identical ("10,000"), so one formatter serves both listings.

### 6.4 Tests that enforce completeness

- `tests/unit/i18n.test.ts`: every message of every template over 40 seeds resolves in English with no leftover `{placeholder}`; every content key exists in Tamil (15 seeds); every `ui.`, `p.`, `s.`, `fb.`, `next.` literal in the source exists in English; the dynamic keys listed above.
- `tests/unit/i18n-packs.test.ts`: every pack key exists in both languages; placeholders match; every literal `t('…')` key in the app exists in English, and in Tamil for child screens.
- `tests/unit/flight-questions.test.ts`: every flight prompt, help and label in both languages, and the word "wrong" never appears.

Both generator-driven checks loop over `TEMPLATES`, so **new templates are covered automatically** once they are in the registry.

### 6.5 Speech

- `speak(text, lang)` in `src/audio/speech.ts`. In the Android app it goes through the shell bridge to the phone's offline text-to-speech (`Speech.kt`), at most 600 characters per message. In a browser it uses the Web Speech API.
- `narrationAvailable(lang)` is false when the device has no voice for the language (common for Tamil). The button is then disabled and the text stays on screen.
- `src/audio/voice.ts` can play recorded clips at `public/voice/<lang>/<key>.ogg` for fixed lines. The clip list is empty in 1.0.
- Narration time is excluded from active time. Replaying narration is never a hint.
- Inference: how a phone's voice reads "3,407" or "3407" (as a number or digit by digit, and how in Tamil) is device-dependent and untested. For the number-names chapter the spoken prompt should use the number-name function, not the digits.

---

## 7. Persistence

### 7.1 Shape

- `AppState` (`src/learning/types.ts:266`): `{ schemaVersion, profiles[], activeProfileId, music }`.
- `Profile` (line 232): `id, avatar, nickname, grade, language, createdAt, familiarised, settings, competition, attempts[], reviews{}, sessions[], nectar, awarded[], garden[], stickersSeen[], levelSeen, treasures?, beeHat?, screened[], adventure?, flight?, activeSession, activeMock, mockHistory[]`.
- The whole state is one JSON document (`src/persistence/storage.ts`): IndexedDB database `mathbee-coach`, store `kv`, key `app`. Fallback `localStorage['mathbee-coach:app']`, then memory. A `sessionStorage` journal protects a write interrupted by a reload.
- On Android the document lives in the WebView's IndexedDB for origin `https://appassets.androidplatform.net`, path `/web/`. `docs/ANDROID.md` says never to change either.

### 7.2 Versioning

- `SCHEMA_VERSION = 1` (`src/persistence/schema.ts:10`). There has never been a migration step.
- `migrate` (line 47) throws if the stored version is higher than the code's. It then runs `fillDefaults` on every profile: new-profile defaults first, then the saved profile, then cleaned `settings`, `competition`, `treasures`, `beeHat`, `adventure`, `flight`.
- Adventure Mode and Bee Flight were both added as **optional profile fields with a cleaner**, without raising the version. That is the house pattern for additive data.
- `migrate` does not validate attempts on load. Only import does.

### 7.3 Backup file

- Export: `{ kind: 'mathbee-coach-export', exportedAt, state }` (`exportPayload`, line 177).
- `validateImport` (line 127) rejects the file if the version is above the code's, if any attempt names an **unknown template or subskill**, if a review key is an unknown subskill, or on malformed fields. At most 20 profiles and 100,000 attempts.
- `cleanAdventure` silently drops unknown level ids and clamps stars to 0 to 3. `cleanFlightStats` drops unknown worlds.

### 7.4 What must stay compatible for v1.0.0 players

| Keep | Why |
|---|---|
| Every existing template id, subskill id and category id | They are in `attempts`, `reviews`, `screened`, `activeSession.plan`, `mockHistory`. `getTemplate` throws on an unknown id, and a saved half-finished session calls it on resume. |
| Every existing level id and world id | `adventure.levels`, `friendsCelebrated`, `lastLevelId`, `sessions[].levelId`, and award keys `adv:<levelId>:…` in `awarded`. A dropped level id silently loses its stars. |
| Garden item ids and costs, sticker ids, hat characters, treasure characters | `garden`, `stickersSeen`, `beeHat`, `treasures`. Costs feed lifetime nectar and so the garden level. |
| The `JourneyTheme` names | `flight.byWorld`, `flight.best`, `flight.lastWorld`, `sessions[].theme`. |
| The conditions of stickers already earnable | Stickers are recomputed every time. Tightening a condition takes the sticker away. |
| Award key formats | `<sessionId>#<slot>`, `adv:<levelId>:<date>#<slot>`, `adv:<levelId>:star<k>`, `flight:<date>#<n>=<gateId>`. |
| Database name, store, key, origin and `/web/` path | Otherwise the child's garden appears empty. |
| `EXPORT_KIND` | Old backup files must still import. |
| `applicationId com.stalinpusparaj.mathbee` and the upload key | Play ties the app and its data to them. |
| Existing generators' output for a given seed (as far as practical) | See 1.4. |

Two forward-compatibility facts:

- A backup made by a newer version that contains Advance attempts will be **rejected by an old v1.0.0 install** ("unknown template"). That is safe but confusing. It only matters if a family moves a backup to a phone that has not updated.
- If `SCHEMA_VERSION` is raised, an old build that meets the new data throws in `migrate`; `Persistence.load` then falls back to `localStorage` and shows an empty app (`storage.ts:97`). Play does not downgrade apps, so this needs an unusual path (a device restore onto an older build). Inference: do not raise the version for additive optional fields.

---

## 8. Tests and tooling

### 8.1 Tests that enumerate content and will need updating

| File | What it pins |
|---|---|
| `tests/unit/generators.test.ts` | `CATS` = `C01` … `C14` built by a loop (line 10); each category and stage has at least 3 templates; 60 seeds each valid and answerable; at least 126 templates; a variety check with a special case for `c11-e-order`; Class 1 stage bounds by template id. New categories are **not** covered until added to `CATS`. |
| `tests/unit/adventure-levels.test.ts` | 81 levels, 79 story levels, per-world counts `[12, 11, 11, 10, 11, 12, 12]`, 5 to 8 questions, each story world ends with a friend level (finale in `w7`), exactly one mini level in `w1` to `w6`, the exact list of 14 extension levels, `mainPath('w7', hidden)`, the two bonus gates, strings for every world, level and friend line. |
| `tests/unit/adventure-progress.test.ts`, `adventure-planner.test.ts` | unlock order, petals, stars, idempotency, planner formats by level kind. |
| `tests/unit/layout3d.test.ts` | one landmark per category, more than 5 apart. |
| `tests/unit/journey.test.ts` | every category has a theme; every theme has story text in both languages and a matching CSS rule. |
| `tests/unit/skins.test.ts` | each of the 6 skins is used by a level; skins never change behaviour. |
| `tests/unit/gamification.test.ts`, `fun.test.ts` | sticker and level rules, quests, gifts, friends. |
| `tests/unit/parentGate.test.ts` | home ideas `C01` … `C14` in both languages (line 216). |
| `tests/unit/learning.test.ts` | mastery rules, rewards, import validation, old saves loading with defaults. |
| `tests/unit/flight-questions.test.ts` | Grade 1 ranges and per-world skill lists (see 4.1). |
| `tests/unit/i18n.test.ts`, `i18n-packs.test.ts` | section 6.4. |
| `tests/e2e/flows.spec.ts` | `CATS` = `C01` … `C14` (line 6); opens every category from the garden map by `loc-<Cat>` and answers one question at each stage (42 combinations). |
| `tests/e2e/adventure.spec.ts` | level `w1-01` by title, its neighbours' states. |
| `tests/e2e/helpers.ts` | `answerCurrent` knows the five answer kinds. A new answer kind needs a branch here. |
| `tests/e2e/phone-layout.spec.ts` | four phone and tablet sizes; tap targets. |

Gaps (no test today): every subskill has a template; every template's subskill exists and agrees on category and stage; every `ErrorTag` has its two strings; every scene type has a renderer.

### 8.2 The coverage document

`npm run docs:coverage` runs `tools/gen-coverage.test.ts` through `vitest.docs.config.ts`. It writes `docs/CURRICULUM_COVERAGE.md` (worksheet items, the template matrix over `CATEGORIES × STAGES`, the subskill table) and `docs/ASSET_MANIFEST.md`. Hard-coded text in it: "six photographs (pages 10–14, Q1–Q50)", the Q24 note, "14 categories × 3 stages", "minimum required 126". The matrix itself loops over the live lists, so new categories appear by themselves.

### 8.3 Build modes

| Command | Mode | Output | Notes |
|---|---|---|---|
| `npm run build` | web | `dist/` | base `/`, service worker with a precache list of every file |
| `npm run build:artifact` | `artifact` | `dist-artifact/` | relative paths, no service worker, then `tools/make_artifact.mjs` |
| `npm run build:android` | `android` | `dist-android/` | base `/web/`, no service worker, no manifest or icon links; test hooks compiled out unless `VITE_E2E=1` |
| `npm run android:debug` | | APK | the Android build, then `./gradlew :app:assembleDebug` |

`vite.config.ts` switches on `mode` only. `src/app/platform.ts` exposes `IS_ARTIFACT`, `IS_ANDROID_BUILD` and `E2E_HOOKS` from `import.meta.env`. There is no tier or flavour variable yet.

### 8.4 Android (only what content touches)

- `android/app/build.gradle.kts`: `versionName` is `version` in `package.json`; `versionCode` = major × 1,000,000 + minor × 10,000 + patch × 100 + build. A content release only needs the `package.json` version raised.
- The task `copyWebGame` copies `../dist-android` into the APK for every variant. There are no product flavours.
- `namespace` and `applicationId` are both `com.stalinpusparaj.mathbee`. The debug build adds `.debug`.
- App name strings: `android/app/src/main/res/values/strings.xml` ("Number Garden") and `values-ta/`.

### 8.5 Size

Measured today in `dist-android/`:

| Part | Size |
|---|---|
| Whole folder | 5.7 MB |
| Sprites and generated art | 3.7 MB |
| Main JS `index-*.js` | 901 KB raw, 247 KB gzipped |
| three.js chunk `kit-*.js` (lazy) | 565 KB |
| CSS | 104 KB |
| Release bundle `release/number-garden-1.0.0.aab` | 5.1 MB |

Source sizes for scale: the 14 generator files are 111 KB, the question strings in both languages 75 KB, the scene components 61 KB, Bee Flight's bank and strings 111 KB.

Inference:

- Art, not code, sets the app size. An Advance tier drawn in code (SVG) adds little. New painted worlds and friends add the most.
- A tier of similar size adds roughly 150 to 300 KB of source to the **main chunk**, because generators, the curriculum and all strings are imported eagerly. `docs/KNOWN_LIMITATIONS.md` already notes the main bundle is one chunk above Vite's 500 KB advisory.
- Loading a tier lazily is not a small change: `TEMPLATES`, `getTemplate`, `validateImport` and `migrate` are all synchronous and assume every template is present before `store.init()`.
- The web build's service worker precaches every file on first visit, so new art also grows the first-visit download.

---

## 9. Recipe: add a category with subskills, templates, a new scene type, both languages, adventure levels and tests

The example adds a category `A01` ("Numbers to 10,000") with a new scene type `placevalue`. Swap the names for the real ones. Steps are in dependency order. Run `npm run typecheck` and `npm test` after each numbered step.

**Step 0. Fix the ids first (they become the save format).**

- Category id: exactly 3 characters. `A01` … `A08` works with every `slice(0, 3)` and keeps `C01` … `C14` loops untouched.
- Subskill ids: `A01.<name>`.
- Template ids: `a01-e-<name>`, `a01-p-<name>`, `a01-a-<name>`. Do not put `first`, `last` or `find` in the id of a calendar template unless it is a tap-the-date question.
- Level and world ids: see step 11.

**Step 1. Pure maths.** `src/engine/math.ts`: add the functions the answers come from (place value split, expanded form, comparison, number name per language). Add exact cases to `tests/unit/math.test.ts`. Answers must never come from rendering or art.

**Step 2. Types.** `src/engine/types.ts`:

- add `'A01'` to `CategoryId`;
- add the scene variant to `Scene`, for example `{ type: 'placevalue'; n: number; show: 'blocks' | 'chart' | 'abacus' }`;
- add any new `ErrorTag` values;
- add a `Visual` variant only if a choice button needs a new picture;
- add a `MiniSkin` only if a mini level needs a new skin.

Avoid a new `AnswerSpec` kind if `number`, `choice`, `order` or `fields` will do. A new kind also needs: `checkAnswer`, `isComplete`, `emptyResponse` (`src/engine/check.ts`; the compiler will insist), `AnswerPanel`, `responseNumber` and `expectedNumber` (`src/engine/template.ts`), `answerText` and the print layout (`src/screens/TestScreens.tsx`), `scoreMock`, `answerCurrent` (`tests/e2e/helpers.ts`), `correctResponse` (`tests/unit/generators.test.ts`), `correct` (`tests/unit/skins.test.ts`), `msgsOf` (`tests/unit/i18n.test.ts`).

**Step 3. Generators.** New file `src/engine/generators/a01.ts` exporting `A01: TemplateDef[]`.

- Each template: `id, category, stage, subskill, source, title, generate(rng), diagnose`.
- Give every subskill at least 2 templates (section 3.1).
- Keypad answers: set `max` to the real ceiling, for example `{ kind: 'number', value, min: 0, max: 10000 }`.
- Four-option questions: `numberChoice(rng, correct, candidates)` already returns 4 distinct non-negative options. Choose distractors that match real mistakes, as `c08.ts` does.
- Always return at least one hint, an `explain`, and a `plain` wording when the worksheet text differs. Set `plainPicture: true` if the plain version still needs the picture.
- Use only the passed `rng`. Bound every search loop and end with a fixed fallback, as `c08-a-tensones` does.
- The generator test needs more than 2 distinct questions per template over 60 seeds.

**Step 4. Registry.** `src/engine/registry.ts`: import `A01` and spread it into `TEMPLATES`.

**Step 5. Validation.** `src/engine/validate.ts`: add `case 'placevalue'` with the rules that make a question well-formed (range, the answer agrees with the scene). Unknown scene types fall to `default` and get no checks. If you reuse `add` or `trail` for larger numbers, the caps on lines 95 and 108 must be lifted; that is a change to a shared rule, so run the whole generator suite.

**Step 6. Keypad.** If any `fields` value can exceed 999, change the hard-coded cap at `src/components/AnswerPanel.tsx:172` (for example pass a per-field maximum). Check `.stone`, `.field-value` and `.answer-display` at 360 px wide with 4 and 5 digits.

**Step 7. Curriculum.** `src/curriculum/curriculum.ts` (or the tier file proposed in section 10):

- `CATEGORIES`: `{ id, icon, map, topicKey, observed }`. `icon` is a sprite id or `bird:<species>`.
- `SUBSKILLS`: `{ id, category, stage, source, prereq?, gated? }`. Each stage needs at least one non-gated subskill if the category will be in a check-up.
- `ASSESSMENT_ORDER` and `WORKSHEET_ITEMS` only if the category should appear in the Class 1 check-up and coverage table. For Advance it should not (section 10).

**Step 8. Theme.** `src/activities/journey.ts`: add `A01` to `BY_CATEGORY` (the compiler will insist).

**Step 9. Scene.**

- New file `src/activities/scenes/PlaceValueScene.tsx` taking `SkinnedSceneProps`. Honour `interactive`, `reveal` (hint levels and `SOLUTION`), `bw`, and keep all manipulation in `work` as plain data.
- Add `case 'placevalue'` to `src/activities/SceneView.tsx`, and decide `needsPictureInPlain`.
- Styles in a new file `src/styles/features/advance.css`. `src/main.tsx:12` loads every file in that folder.
- Give every tappable thing a `data-testid`, a label, a size of at least `var(--child-tap)`, and a tap alternative to any drag (`useDragOrTap`).
- No timers. Add a reduced-motion path for any animation.
- If a mini level will skin it, extend `activeSkin` in `src/activities/scenes/skins.ts`.

**Step 10. Strings, English and Tamil.**

- Question content: a new pack `src/i18n/packs/advance-content.ts` exporting `EN` and `TA` (it registers itself), or the base content tables.
- Names: `cat.A01`, `catGoal.A01`, the `topicKey`, `sub.A01.*` (English), `subChild.A01.*` (both). Put `cat.A01` in `src/i18n/en-ui.ts`, or change `tools/gen-coverage.test.ts` to use `t()`.
- `home.try.A01`, `home.play.A01` (both, `src/i18n/packs/parent.ts`).
- `fb.tag.<tag>` (both) and `tag.<tag>` (English) for every new error tag.
- New nouns as `item1.<x>` and `items.<x>`.
- Mark the Tamil as draft in `docs/LOCALISATION.md` until a native-speaking teacher has reviewed it.

**Step 11. Adventure levels.**

- `src/learning/types.ts`: add world ids to `WorldId`.
- `src/adventure/levels.ts`: add `WORLDS` entries and `ROWS`. Keep 5 to 8 questions. End each world with a `friend` level. Give a `fallbackTemplates` list to any main-path level that uses extension subskills. Fix the world parse on line 162 if the id is not two characters.
- Strings: `adv.world.<w>`, `adv.level.<id>`, `adv.friend.<w>.intro`, `.thanks`, `.together`, `advui.friend.<w>`.
- `src/learning/gamification.ts`: a friend icon and sticker for the new world, as **new** stickers. Do not widen `adventurer`.
- Check `src/app/backNav.ts`, `src/screens/AdventureScreens.tsx` and `src/screens/FlightScreen.tsx` (`worldIdForTheme`) for assumptions about `STORY_WORLDS`.

**Step 12. Tests and papers.**

- `src/mock/mockEngine.ts`: add any template that cannot work on paper to `paperFriendly`.
- Only `source: 'observed'` subskills are sampled by practice tests.

**Step 13. Tests.**

- Generators: add `A01` to the category loop in `tests/unit/generators.test.ts` (or a new `advance-generators.test.ts` with the same checks), plus range tests for the new stage bounds.
- Add the missing integrity tests once, for all tiers: every subskill has at least one template; every template's subskill exists with the same category and stage; every `ErrorTag` has `fb.tag.` in both languages; every `Scene['type']` renders something.
- `tests/unit/adventure-levels.test.ts`: update the counts, or add a second block for the new worlds and leave the Class 1 block exact.
- `tests/unit/parentGate.test.ts`: home ideas for the new categories.
- `tests/e2e/flows.spec.ts`: a reachability test for the new categories. `tests/e2e/helpers.ts` if there is a new answer kind.
- The i18n tests need no edit; they pick up new templates and packs by themselves.

**Step 14. Look at it.** `npm run dev`, then `/?gallery=A01`, `&format=plain`, `&solution=1`, `&lang=ta`, at 360 × 640 and 915 × 412.

**Step 15. Documents.** `npm run docs:coverage`; update the fixed sentences in `tools/gen-coverage.test.ts`; README counts; `docs/KNOWN_LIMITATIONS.md`; `docs/LOCALISATION.md`; `docs/TEST_RESULTS.md`.

**Step 16. Release.** Raise `version` in `package.json`. Run `npm run build`, `npm run build:android`, `npm run build:artifact`, `npm run test:e2e`, then the checklist in `docs/ANDROID.md`.

---

## 10. How to introduce a second tier

Everything in this section is my recommendation (inference), built on the facts in sections 1 to 8.

### 10.1 Options

**Option A. Extend the existing lists.** Add eight categories to `CATEGORIES`, their subskills to `SUBSKILLS`, and worlds `w8` onward to `STORY_WORLDS`.

- For: least new code. One long path from Class 1 into Advance.
- Against:
  - Advance topics enter the Class 1 check-up, daily mix, garden map, parent report and practice tests (every list is global).
  - The 3D garden spacing test fails at 17 places or more, and the 2D map has hand-placed positions and a hand-drawn path for 14.
  - `adventurer`, `all-places` and `checkup` stickers change meaning. A child could lose "Adventurer".
  - An 8-year-old who starts with Advance must first finish seven Class 1 worlds, or the parent must open everything.
  - Every one of these needs a filter added later anyway.

**Option B. Tiers as data in one codebase.** A tier is a named set of categories, an assessment order, a chain of worlds, a flight bank and a worksheet table. All ids stay in the global by-id registries. Every *listing* goes through a selector that takes the active tier.

- For:
  - The Class 1 tier's lists stay exactly as they are, so its tests stay exact and its behaviour does not move.
  - Saves and backups always resolve, because every template, subskill and level is registered whichever tier is active.
  - One app with a tier switch and a second app with one tier are the same code with a different setting.
  - Rollback is a setting.
- Against: about twenty call sites must change from "the list" to "the list for this tier" (10.3). That is a wide, mechanical edit to shared files and needs the full test suite each time.

**Option C. A separate copy of the project.** Rejected. Fixes would have to be made twice, and the save formats would drift apart.

### 10.2 My choice

**Option B**, built in this order:

1. Add the tier layer with only the Class 1 tier in it. No behaviour changes. All 391 tests must pass unchanged. Ship nothing yet.
2. Add the Advance tier behind a build-time list of enabled tiers that defaults to Class 1 only. The released game can keep getting fixes from the same branch while Advance grows.
3. Turn Advance on in the web build for testing, then decide how to publish (10.5).

### 10.3 Shape of the change

New file `src/curriculum/tiers.ts` (names are suggestions):

```ts
export type TierId = 'class1' | 'advance';
export interface TierDef {
  id: TierId;
  nameKey: string;
  categories: CategoryId[];
  assessmentOrder: CategoryId[];
  storyWorlds: WorldId[];
  bonusWorld?: WorldId;
  flightBank: 'grade1' | 'advance';
}
export const TIERS: Record<TierId, TierDef>;
export const ENABLED_TIERS: TierId[];           // from import.meta.env.VITE_TIERS, default ['class1']
export const tierOfCategory: (c: CategoryId) => TierId;
```

- `Profile` gains `tier?: TierId`, cleaned in `fillDefaults` (`src/persistence/schema.ts:59`) with default `'class1'` and a fallback to the first enabled tier. No `SCHEMA_VERSION` change. This matches how `adventure` and `flight` were added.
- `Profile.grade` already exists and is always 1. It is tempting to reuse it, but CAT 1 and 2 span Grades 1 to 3, so a grade number is the wrong key. Leave it alone.
- Attempts, reviews, nectar, the garden, hats and stickers stay per profile, shared across tiers. A child keeps one bee and one garden. Nothing is reset by switching.
- The tier switch belongs in profile creation and in the parent area (behind the gate).

Call sites that iterate a global list today and must take a tier:

| Area | Files |
|---|---|
| Garden map (2D, list, 3D) | `src/screens/GardenScreens.tsx`, `src/three/Garden3D.tsx`, `src/three/layout3d.ts` |
| Check-up, daily mix, worksheet | `src/learning/planner.ts` (`planAssessment`, `chooseDailyMix`, `planDaily`, `planWorksheet`) |
| Parent report and dashboard | `src/report/parentReport.ts`, `src/screens/ParentScreens.tsx` |
| Tests and printing | `src/mock/mockEngine.ts` (`MOCK_SUBSKILLS`), `src/screens/TestScreens.tsx` |
| Adventure order and summaries | `src/adventure/progress.ts` (`worldStatus`, `nextLevelId`, `worldSummaries`), `src/screens/AdventureScreens.tsx` |
| Stickers | `src/learning/gamification.ts`: pin `all-places`, `checkup`, `adventurer` and the seven friend stickers to the Class 1 lists; add new Advance stickers |
| Bee Flight | `src/flight/questions.ts` (a bank per tier), `src/screens/FlightScreen.tsx` |
| Garden-map mission | `ASSESSMENT_ORDER` use in `GardenScreens.tsx` |
| Reward headroom | append garden levels, hats and items; never reprice or reorder |

`evaluateAll` can stay global. It is keyed by subskill id and cheap enough.

### 10.4 Risks of Option B and how to hold them

| Risk | Guard |
|---|---|
| A missed call site leaks Advance content into a Class 1 profile | A unit test that plans a check-up, a daily session and a worksheet for a Class 1 profile and asserts every slot's category is in the Class 1 tier. The same for the report rows. |
| Class 1 behaviour drifts while refactoring | Keep `adventure-levels.test.ts`, `generators.test.ts` and `flight-questions.test.ts` exact for Class 1. Add Advance tests beside them. |
| A v1.0.0 save fails to load | `learning.test.ts` already has "old saves load with … defaults". Add a fixture exported from the real 1.0.0 build and load it in a test. |
| A sticker disappears | A test that a profile with all seven Class 1 friend levels bloomed still earns `adventurer` when Advance is enabled. |
| Shared rule changes (validator caps, keypad cap, `numberChoice`) alter old questions | A snapshot test: for every Class 1 template and a fixed list of seeds, the generated question equals the 1.0.0 output. |
| Bundle and start-up grow | Measure `index-*.js` before and after; draw new scenes in SVG; reuse the seven themes at first. |

### 10.5 Publishing: one app or two

The code in 10.3 supports both. The difference is a setting.

**One app, both tiers.**

- `VITE_TIERS=class1,advance`. Nothing changes in `android/` except the version.
- `applicationId` stays `com.stalinpusparaj.mathbee`. It is permanent (`android/app/build.gradle.kts`, `docs/ANDROID.md`), so the `com.gemmyapps.<appname>` rule cannot be applied to this app.
- Existing players get the new tier in an update and keep one garden.
- The listing title ("Number Garden: Class 1 Maths"), the store text ("ages 5 to 7") and the Play target-audience answers would all have to change. `docs/research/policy.md` section 1 warns that the "5 and under" band is meant to be selected alone. An app that spans it and "9–12" is a policy question to settle before choosing this route.

**A second app from the same codebase.**

- Web: one more build variant, for example `VITE_TIERS=advance vite build --mode android` into `dist-android-advance/`. `vite.config.ts` would choose the output folder from the tier as well as the mode.
- Android: add a flavour dimension in `android/app/build.gradle.kts`:
  - flavour `class1`: `applicationId = "com.stalinpusparaj.mathbee"` (unchanged);
  - flavour `advance`: `applicationId = "com.gemmyapps.<appname>"`, the owner's standing rule. The name is the owner's choice.
  - Keep `namespace = "com.stalinpusparaj.mathbee"` for both, so no Kotlin file moves.
  - Give each flavour its own `res/values/strings.xml` (`app_name`) and launcher icon under `android/app/src/<flavour>/res/`.
  - Make `copyWebGame` read the web build that belongs to the variant.
- The frozen origin and `/web/` path stay the same in both apps. Each app has its own private WebView storage, so they do not collide.
- The two apps do not share progress. A family can carry nectar, garden, hats and stickers across with the existing backup file, provided both builds register every template (10.3 does).
- Cost: a second listing, second store assets, and whatever testing Play requires for a new app on this developer account (`docs/research/policy.md` section 10 describes a 12-tester, 14-day closed test for new personal accounts).
- The 31 October listing decision avoids the name "MathBee" in anything users see (`docs/store/LISTING.md`). The same care applies to the tier's name.

**Which I would publish first:** the second app. It leaves the released app's saves, listing, age declaration and review status untouched, it follows the owner's `applicationId` rule, and it can be withdrawn without touching Class 1 players. Merging the tiers into one app later is a setting plus listing work. This is a judgement about risk, not something the code decides.

---

## 11. What can be reused for each chapter

"Reuse" means the existing component works with new templates and at most a small, local change. "New" means a new `Scene` variant and renderer. All of this is inference from reading the components. I mapped by chapter title from the brief; I did not read the workbook's questions.

| Chapter | Reuse as is | Reuse with a small change | New scene type needed |
|---|---|---|---|
| **1. Numbers to 10,000** | `choice` (number names, `<` `>` `=`), `order` (ascending and descending by tapping), `number` keypad with `max: 10000` | `trail` scene and its lily-hop skins for before, after, between and skip patterns, once the 100 cap in `validate.ts` is lifted and stone width is checked; `fields` for expanded form once the 999 field cap is lifted | **Place value** (blocks with hundreds and thousands, or a chart or abacus). A light **number cards** scene for comparing and ordering. An **ordinal line** (the idea exists only in Bee Flight). A number-name function in both languages. |
| **2. Addition, 3 to 4 digits, carrying** | answer controls; `diagnose` tags `regroup-missed`, `ones-tens-mixed`, `wrong-operation` | `BaseTen` extended upward for a concrete model | **Column arithmetic** (place-value columns with carry marks). The `add` scene cannot be stretched: its four models draw one mark per unit or per ten. A **bar model** for word problems, because `StoryScene` draws one sprite per object. |
| **3. Subtraction, borrowing** | as chapter 2 | as chapter 2 | The same column scene with borrowing; the same bar model. |
| **4. Multiplication** | `count` scene with groups (counting in equal groups); `NumberLine` and `LilyLine` hops for tables up to about 100; `trail` for skip counting | the tap-to-fill grid in `ShapesScene` for small arrays (cells need to scale) | **Array** scene for tables. The column scene for multi-digit by one digit. Bee Flight suits untimed table practice in a separate bank; gates need an operator on `expr` and numbers of 3 digits or fewer. |
| **5. Division** | `PairsScene` is grouping by 2 with a leftover; `FerryScene` loads animals into boats of ten; `useDragOrTap` | generalise the pairs idea to groups of k | **Sharing and grouping** scene (deal into k baskets, remainder visible). A **division layout** for 1 to 2 digit divisors. The bar model for word problems. |
| **6a. Lengths** | `LengthsScene` (compare, order, measure in unit blocks, bridge a gap), `SizesScene` | raise `MAX_UNITS` | **Ruler** for centimetres and metres. |
| **6b. Time** | `Clock` (read any time; set in 5-minute steps), `ClockScene` modes read, set, digital and elapsed; `Calendar` and `CalendarScene`; `WeekScene` and the postman skin; `time` answer | 1-minute setting if needed; a.m. and p.m. as a choice | none for clock and calendar topics |
| **6c. Money (rupees)** | `number`, `choice`, `fields` answers; drag-or-tap | none | **Money** scene: coins and notes drawn in code as simple labelled tokens, a purse or counter to drop them on. Nothing exists today. |
| **6d. Shapes and patterns** | `ShapesScene` and `ShapeSvg` (name, find, outline, sides, corners, rotated, compose) | add octagon and other flat shapes to `ShapeKind` | **Solids** (only Bee Flight draws them, on canvas). **Pattern** scene (repeating and growing patterns exist only in Bee Flight's bank). |
| **7. Fractions** | `fields` answer for numerator and denominator (exact form only); `choice` | the tap-to-fill interaction from `ShapesScene` compose | **Fraction** scene (a circle or bar cut into equal parts, tap to shade). Bee Flight's pizza picture is canvas art for halves and fourths only. A `Visual` variant if choice buttons must show a fraction picture. |
| **8. Data handling** | `BirdScene` (sort by kind, count each: a tally in all but name), `FerryScene` subtotals, C03's compare, how-many-more and together templates as question patterns | none | **Chart** scene: tally, pictograph with a key, bar chart, drawn in SVG from data. |
| **Model papers (50 questions, 4 options)** | `src/mock/mockEngine.ts` and `MockScreen`: up to 50 questions, plain format, free navigation, no hints or feedback, refresh-safe, parent-gated; `numberChoice` gives 4 options; `PrintScreen` prints a sheet and an answer page | sample by tier; a multiple-choice variant per template, since today's templates mix keypad, fields, order and clock answers | none. A time limit exists only for a parent-confirmed "official" test (`durationMin`); the generic test has none, in line with "nothing timed". |

**Mini-games and loops that carry over unchanged:** the Adventure path with blooms and friend parties; petals and stars; memory levels fed by spaced review; lessons (worked, guided, faded, independent, transfer); daily quests, the daily gift, buzz combos, hats, garden items, the 3D garden and the journey strip; the parent report; worksheets and printing; the four skin families where their scene is reused (lily-hop on `trail` is the most useful for skip counting and tables).

**Smallest set of new scene types that covers all eight chapters** (my count): place value, column arithmetic, bar model, array, sharing, ruler, money, fraction, chart, pattern, plus solids if the workbook asks for them. Column arithmetic and the bar model each serve four chapters, so they are the best first investments after place value.

---

## What I could not verify

- **Browser tests.** I ran the unit tests only. The Playwright suite was not run today.
- **Layout with big numbers.** The statements about 4 and 5 digit numbers in stones, fields, the answer box and flight gates come from reading CSS and canvas code. Nothing was rendered.
- **Compiler behaviour.** I did not edit code, so "a missing `SceneView` case compiles silently" and "a new answer kind is a compile error in `check.ts`" are expectations from the type signatures.
- **Performance.** The cost of `evaluateAll` with twice as many subskills on a low-end phone was not measured. Bundle growth figures are estimates from source sizes.
- **Tamil number names.** That they need joining forms is my own knowledge. The repository has no rules for them, and all Tamil in the app is still an unreviewed draft.
- **Text-to-speech.** How phone voices read large numbers in English and Tamil was not tested.
- **Play policy.** The points about age bands and closed testing are taken from `docs/research/policy.md` (31 October 2026). I did not re-check them, and I did no web research for this note. I do not know whether the developer account is personal or an organisation, or whether the 1.0.0 production review has finished.
- **The workbook.** I did not read `MathBee-Advance-CAT-1-2.pdf`. Section 11 maps chapter titles from the brief, not actual questions, so some chapters may need more or fewer scene types than listed.
- **Files read in part.** `src/screens/FlightScreen.tsx` (first 140 of 798 lines), the 3D views' internals, `src/screens/ParentScreens.tsx` (searched, not read through), generators `c01` to `c04`, `c07`, `c09`, `c11` to `c13` (searched for ranges only), `docs/BUILD_PLAN.md` and `docs/research/audit.md`, `levels.md`, `shell.md` (headings only).
- **String coverage.** Whether every `stickerDesc.*` and `level.*` key has Tamil was not checked key by key; no test enforces it.
