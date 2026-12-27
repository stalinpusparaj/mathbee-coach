# Honey Academy: plan for the Advance tier

A second garden for children of about 7–9, after Class 1. It covers the eight topics of a CAT 1 & 2 competition workbook (numbers, the four operations, measurement, fractions, data) and ends in a calm practice paper. All games, stories and questions are original; the workbook is used only to learn which skills, number ranges and formats matter.

Status: **Phase 1 is built** (tier layer, chapters 1–4, four adventure worlds, ranks). It is switched off in production builds.

## 1. What the research says, and what we do about it

| Finding | What we do |
|---|---|
| Maths games help a little to moderately. Design matters more than the screen. | The child's hands do the maths. Swap test: if a game would work just as well with spelling words, redesign it. |
| Explained feedback, praise and a levelled path work together. | Every slip has a name and its own sentence. Hints are steps, never the answer. |
| Objects help only when they are tied to the written method. | The written columns sit beside the honey shelves. Pictures fade by format: hands-on, picture, worksheet. |
| Keyword tricks fail in word problems. Teaching the structure works. | The child picks the strip picture that fits the story before calculating. "Left" and "more" appear in both adding and subtracting stories on purpose. |
| Timed practice builds speed a little faster. Its effect on anxiety is disputed. | Nothing is timed in normal play. A clock is an owner decision, and only inside the practice paper (section 5). |
| Streaks, chance rewards and rankings can hurt motivation. | None of these. Ranks are for skill only, and are never lost. |

Notes and sources: `docs/research/advance/`.

## 2. The idea that ties it together: the honey kit

| Unit | Object | Action |
|---|---|---|
| 1 | drop | |
| 10 | strip | **seal** ten drops; **open** a strip into ten |
| 100 | frame | seal ten strips; open a frame |
| 1,000 | hive box | seal ten frames; open a box |

Carrying is sealing. Borrowing is opening. Multiplying by ten moves every unit up one shelf. A zero is an empty shelf. The same kit comes back for division, money and measures.

The kit's pictures are rendered in Blender from exact geometry (`tools/render_honey_kit.py`), so every cell can be counted. World paintings and chapter icons come from Google Flow; prompts are in `tools/art-brief.json`. An image model is never used for anything a child counts.

## 3. Chapters

| # | Chapter | World and friend | Core game | Status |
|---|---|---|---|---|
| 1 | Numbers to 999 (9,999 as a challenge) | Hedgehog's Honey Store | fill and read the store, tip the scales, cards on a line | built |
| 2 | Addition with carrying | Squirrel's Two Harvests | pour, seal ten, carry; story strips; Owl's smudged sums | built |
| 3 | Subtraction with borrowing | Frog's Honey Orders | give, open a bigger unit; hop the gap | built |
| 4 | Multiplication | The Queen's Comb Workshop | fill rows, shape the comb, the wax line, turn the tray | built |
| 5 | Division | Penguin's Fair Feast | share onto plates; pack jars; the spare basket is the remainder | next |
| 6 | Measurement, time, money, shapes, patterns | Owl's Market Town | fence with a ruler, day planner, market stall, tile paths, rule vine | planned |
| 7 | Fractions | Bunny's Honey Cakes | cut fair shares and weigh them, nectar jar levels, share the bunch | planned |
| 8 | Data handling | Beaver's Garden Watch | tally visitors, picture wall with a key, sunflower bars | planned |

Each world goes: hands-on → picture → written → memory level → the friend's party.

## 4. Gamification

| System | Why | Guardrail | Status |
|---|---|---|---|
| Worlds with blooms and friend parties | a clear path and a reason to finish | replays only improve; hints cost nothing | built |
| Bee Academy ranks (Store Keeper, Harvester, Messenger, Builder) | shows real skill | every main skill secure on two different days, plus the party level; never for time or speed; never lost | built |
| New stickers for the four friends and the Academy | keepsakes | for finishing, not for perfect scores | built |
| Mistake Garden | turns each slip into a seedling that blooms after two correct tries on two days | at most five at a time; no count of mistakes | phase 3 |
| Honey recipes | mixes chapters: a recipe needs ingredients from three of them | fixed recipes, nothing spoils, no chance | phase 3 |
| Table comb | a honeycomb of times-table facts that light up as they stick | a cell never goes dark | phase 3 |
| Bee Flight for tables | the favourite mini-game, with its own question bank | no speed reward | phase 4 |

Never: leaderboards, breakable streaks, lives, loot, ads, "come back" messages, sad characters.

## 5. Bee Challenge: the practice paper

The workbook's two model papers have 50 questions in 60 minutes. One mixes written answers with four-option questions; the other is all four-option. Topic weights over both papers, out of 100: numbers 27, subtraction 17, addition 12, time and calendar 11, patterns 9, money 6, multiplication 5, mixed plus and minus 4, measurement 4, shapes 4, fractions 1, division 0, data 0. The papers are easier than the chapters: their sums stay within 100.

- Sizes: 10, 25 or 50 questions, one at a time, in the same proportions as the papers.
- No hints during a 25 or 50 paper. The review of every missed question follows in the same sitting.
- The end shows "41 of 50", chapter petals and seedlings to tend. No grade, no rank, no percentage.
- Each wrong option stands for one real mistake, so the review reopens the right game.

## 6. How it is built

- `src/curriculum/tiers.ts` holds the tiers. Every list a child or parent sees comes from the profile's tier. Ids are global, so saves and backups always load.
- `VITE_TIERS=class1,advance` turns Advance on (`npm run build:advance`). The dev server has both. Production has Class 1 only.
- Ids are the save format: categories `A01`–`A08`, worlds `a1`–`a8`. Never rename them.
- `tests/unit/class1-snapshot.test.ts` freezes the 126 released Class 1 templates. `tests/unit/advance.test.ts` guards the tier. `npm run test:e2e:advance` plays it in a browser.

### Still to add in chapters 1–4

Found by comparing the build with the workbook's skill map. The number is how many of the 100 model-paper questions use it.

- Find the number that breaks a run (5), odd and even (2), ordinals (3), greatest and smallest numbers (1).
- Adding three numbers (4), stories with small numbers within 100 (12 across adding and subtracting), two-step stories (3).
- Rules of zero and one in all three operations (6).

## 7. Phases

1. **Done.** Tier layer, honey kit, chapters 1–4, four worlds, ranks.
2. Fill the gaps in chapters 1–4 (list above), then division, fractions and data handling.
3. Measurement, money, shapes and patterns. Mistake Garden, honey recipes, table comb.
4. Bee Challenge papers, printable papers, Bee Flight tables.
5. Tamil review by a teacher, tests with real children, store release.

## 8. Decisions for the owner

1. **One app or two?** Recommended: a second app, `com.gemmyapps.<appname>`, from the same code. It leaves the released app's listing, age rating and saves alone. One app with both gardens needs new store text and new target-age answers.
2. **An exam clock?** Recommended: off by default, parent-only, inside the full practice paper. This is the one exception to "nothing timed".
3. **Missing pages.** Photos IMG_1840–1879 (the end of Subtraction, all of Multiplication, most of Division) were not in the folder. Chapter 4's scope is inferred from the division answers and the model papers, and should be checked once the pages are found.
