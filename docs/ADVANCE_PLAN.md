# Honey Academy: plan for the Advance tier

A second garden for children of about 7–9, after Class 1. It covers the eight topics of a CAT 1 & 2 competition workbook (numbers, the four operations, measurement, fractions, data) and ends in a calm practice paper. All games, stories and questions are original; the workbook is used only to learn which skills, number ranges and formats matter.

Status: **chapters 1–4 and all the games around them are built** (50 levels in four worlds, Bee Flight, Table Comb, Mistake Garden, Honey Kitchen, Bee Challenge). It is switched off in production builds.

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
| Bee Flight with its own question bank | the favourite mini-game: big numbers, adding, taking away, times tables | aimed at the Table Comb cells still dark; no speed reward; bests kept per world | built |
| Table Comb | 36 times-table facts as honey cells: glowing after one right answer, lit after a second day | a cell never goes dark | built |
| Mistake Garden | a slip plants a seedling; right twins on two days make it bloom | at most five at a time; no count of mistakes; blooms are never taken back | built |
| Honey Kitchen | a recipe needs flowers from two to four worlds, so mixing topics is the way to finish one | fixed recipes, nothing spoils, no chance, one flower a day per world | built |
| Mini-games: Pollen Pairs, Break the Pattern, Frog Hops, Lily-Pad Tables, Who Is Fourth, Smudged Sums | the maths is the move | no timer, no lives | built |

Never: leaderboards, breakable streaks, lives, loot, ads, "come back" messages, sad characters.

## 5. Bee Challenge: the practice paper

The workbook's two model papers have 50 questions in 60 minutes. One mixes written answers with four-option questions; the other is all four-option. Topic weights over both papers, out of 100: numbers 27, subtraction 17, addition 12, time and calendar 11, patterns 9, money 6, multiplication 5, mixed plus and minus 4, measurement 4, shapes 4, fractions 1, division 0, data 0. The papers are easier than the chapters: their sums stay within 100.

Built for the topics of chapters 1–4 (`src/mock/challenge.ts`); the other topics join as their chapters are built.

- Sizes: 10, 25 or 50 questions, one at a time, in the same proportions as the papers. At most one of the bigger two a day. A paper can be put down and finished later.
- No hints during a 25 or 50 paper. The review of every missed question follows in the same sitting.
- The end shows "41 of 50", chapter petals and seedlings to tend. No grade, no rank, no percentage.
- Each wrong option stands for one real mistake, so the review reopens the right game.

## 6. How it is built

- `src/curriculum/tiers.ts` holds the tiers. Every list a child or parent sees comes from the profile's tier. Ids are global, so saves and backups always load.
- `VITE_TIERS=class1,advance` turns Advance on (`npm run build:advance`). The dev server has both. Production has Class 1 only.
- Ids are the save format: categories `A01`–`A08`, worlds `a1`–`a8`. Never rename them.
- `tests/unit/class1-snapshot.test.ts` freezes the 126 released Class 1 templates. `tests/unit/advance.test.ts` guards the tier. `npm run test:e2e:advance` plays it in a browser.

## 7. Phases

1. **Done.** Tier layer, honey kit, chapters 1–4 with every skill the model papers use from them, four worlds, ranks.
2. **Done.** Bee Flight, Table Comb, Mistake Garden, Honey Kitchen, mini-games, Bee Challenge.
3. Division, fractions and data handling, each with a world, a flight and a flower.
4. Measurement, money, shapes and patterns.
5. Tamil review by a teacher, tests with real children, store release.

## 8. Decisions for the owner

1. **One app or two?** Recommended: a second app, `com.gemmyapps.<appname>`, from the same code. It leaves the released app's listing, age rating and saves alone. One app with both gardens needs new store text and new target-age answers.
2. **An exam clock?** Built as recommended: off by default, a switch in the grown-up settings, only inside the Bee Challenge.
3. **Missing pages.** Photos IMG_1840–1879 (the end of Subtraction, all of Multiplication, most of Division) were not in the folder. Chapter 4's scope is inferred from the division answers and the model papers, and should be checked once the pages are found.
