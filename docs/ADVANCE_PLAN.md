# Honey Academy: plan for the Advance tier

A second garden for children of about 7–9, after Class 1. It covers the eight topics of a CAT 1 & 2 competition workbook (numbers, the four operations, measurement, fractions, data) and ends in a calm practice paper. All games, stories and questions are original; the workbook is used only to learn which skills, number ranges and formats matter.

Status: **chapters 1–10 and all the games around them are built** (228 question types, 149 levels in ten worlds, Bee Flight, Table Comb, Mistake Garden, Honey Kitchen, Bee Challenge). It is switched off in production builds.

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

The kit's pictures are rendered in Blender from exact geometry (`tools/render_honey_kit.py`), so every cell can be counted. World paintings and chapter icons come from Google Flow; prompts are in `tools/art-brief.json`. The coin purse is a Blender render (`tools/render_coin_purse.py`). An image model is never used for anything a child counts.

## 3. Chapters

| # | Chapter | World and friend | Core game | Status |
|---|---|---|---|---|
| 1 | Numbers to 999 (9,999 as a challenge) | Hedgehog's Honey Store | fill and read the store, tip the scales, cards on a line | built |
| 2 | Addition with carrying | Squirrel's Two Harvests | pour, seal ten, carry; story strips; Owl's smudged sums | built |
| 3 | Subtraction with borrowing | Frog's Honey Orders | give, open a bigger unit; hop the gap | built |
| 4 | Multiplication | The Queen's Comb Workshop | fill rows, shape the comb, the wax line, turn the tray | built |
| 5 | Time and calendar | Owl's Time Tower | set the tower clock, walk the week, knuckle months, open and tie up weeks, read a month page | built |
| 6 | Money | Bunny's Flower Market | count the purse, pay at the stall, be the shopkeeper, price list, two-step stories | built |
| 7 | Shapes and repeating patterns | Beaver's Pattern Workshop | find shapes on the shelf, lay the tile path, mend it, count corners by touching them, open a solid out flat, riddles | built |
| 8 | Length, weight and capacity | Elephant's Mango Farm | slide a thing to 0 on the ruler, make the balance level, read the dial, pour to the mark, open a kilo into grams and tie it up again, sums in two units | built |
| 9 | Fractions | Bear's Honey Bakery | cut a cake into fair shares, colour parts, read and write a fraction, send the bee along its way from 0 to 1, compare honey bars, add shares, share treats onto plates | built |
| 10 | Data handling | Peacock's Garden Count | make a tally mark for every visitor, read a picture chart with and without a key, put up the pictures for a number, read a table, read a bar graph and raise a bar, how many more, how many altogether | built |
| – | Division | Penguin's Fair Feast | share onto plates; pack jars; the spare basket is the remainder | waits for the missing pages (section 8) |

A chapter gets its number when it is built, because ids are the save format.

The notes on the workbook split it into 15 topics. Fourteen are built (numbers, addition, subtraction, multiplication, time, calendar, money, shapes, repeating patterns, length, weight, capacity, fractions, data); one is left: division. One small money item is left out on purpose: picking the ₹ sign out of other symbols. The sign is used in every money question instead.

Books disagree on some points about shapes, so chapter 7 never asks them: how many edges a cylinder has, whether the tip of a cone is a corner, and whether a square is also a rectangle. Two tiles never differ by colour alone.

The model papers only ask for sums and comparisons with units. Reading a ruler, a dial, a balance or a jug goes beyond them, so those questions are marked as an extra challenge. The dial, the jug and the ruler are drawn from numbers, so every mark is where it should be. Units are joined to their number and never part from it at the end of a line, and they are read aloud in full ("g" as "grams").

Fractions start as fair shares: the knife only cuts equal parts, and one picture among four is the only one cut fairly. The workbook has naming, shaded figures, adding in stories and what is left of a whole. Comparing fractions, the bee's way from 0 to 1 and a fraction of a number go beyond it, so they are marked as an extra challenge. They are there because the research is clear: a fraction has to become a number with a size, and "the bigger bottom number is the bigger fraction" has to meet a picture that shows otherwise. The rules of the chapter:

- A fraction that is typed into two boxes is always one that cannot be written with smaller numbers, so there is only one right answer. Among choices, no two are ever the same amount.
- Adding stories always offer the answer with the bottom numbers added too, and name that slip when it is chosen.
- The top number is bigger than the bottom one only where the two numbers are named, never in a picture.
- Every picture is drawn from its numbers. A hint numbers the parts in the order a child counts them.
- In a sentence a fraction is written 3/8, as in the workbook; in pictures and on buttons one number stands above the other. It is read aloud in words. Tamil says "of five, two shares" (ஐந்தில் இரண்டு பங்கு), and அரை, கால், முக்கால் for a half, a quarter and three quarters.

Data handling starts with the counting itself: every visitor of the garden gets one tally mark, and the fifth mark goes across four. The workbook has tables, picture charts with one picture for each and with a key, and a column graph. It has no tally marks, so those are marked as coming before it. A side that counts in twos, fives or tens, half pictures, a covered number and "which sentence fits the chart" go beyond it, so they are an extra challenge. The rules of the chapter:

- Every chart says what was counted (visitors that came, flowers in bloom, the fruit children like best, jars of honey filled on a day), and every question is asked in those words. A number is always a number of something.
- All the numbers of a chart differ, so there is one most, one least and one second most. Where two rows are the same, they are the only such pair, and never the biggest or the smallest number.
- A wrong choice is always a number a child can really arrive at: the pictures counted without their key, a bundle counted as four marks, the row next to the right one, the two numbers added for "how many more", a total with one row left out. No choice is ever 0.
- Tally marks, pictures, tables and bars are drawn from the same numbers, so every mark is where it should be. In a chart with a key every row uses the same round picture, so that half of it is plainly half a picture.
- A hint lights up the row a question names, never a row that is the answer, and nothing is counted for the child before the solution.
- A child does not draw a whole chart. They put up the pictures of one row, or raise one bar as high as its tally says, in a chart that is otherwise finished.
- The workbook's own data chapter has several faults (a total that does not match its table, a graph that cannot give the printed answers). None of its tables, numbers or sentences is used.

Each world goes: hands-on → picture → written → memory level → the friend's party.

## 4. Gamification

| System | Why | Guardrail | Status |
|---|---|---|---|
| Worlds with blooms and friend parties | a clear path and a reason to finish | replays only improve; hints cost nothing | built |
| Bee Academy ranks (one for each chapter) | shows real skill | every main skill secure on two different days, plus the party level; never for time or speed; never lost | built |
| New stickers for the ten friends and the Academy | keepsakes | for finishing, not for perfect scores | built |
| Bee Flight with its own question bank | the favourite mini-game: big numbers, adding, taking away, times tables | aimed at the Table Comb cells still dark; no speed reward; bests kept per world | built |
| Table Comb | 36 times-table facts as honey cells: glowing after one right answer, lit after a second day | a cell never goes dark | built |
| Mistake Garden | a slip plants a seedling; right twins on two days make it bloom | at most five at a time; no count of mistakes; blooms are never taken back | built |
| Honey Kitchen | a recipe needs flowers from two or more worlds, so mixing topics is the way to finish one | fixed recipes, nothing spoils, no chance, one flower a day per world | built |
| Mini-games: Pollen Pairs, Break the Pattern, Frog Hops, Lily-Pad Tables, Who Is Fourth, Smudged Sums | the maths is the move | no timer, no lives | built |

Never: leaderboards, breakable streaks, lives, loot, ads, "come back" messages, sad characters.

## 5. Bee Challenge: the practice paper

The workbook's two model papers have 50 questions in 60 minutes. One mixes written answers with four-option questions; the other is all four-option. Topic weights over both papers, out of 100: numbers 27, subtraction 17, addition 12, time and calendar 11, patterns 9, money 6, multiplication 5, mixed plus and minus 4, measurement 4, shapes 4, fractions 1, division 0, data 0. The papers are easier than the chapters: their sums stay within 100.

Built for the topics of chapters 1–9 (`src/mock/challenge.ts`), which carry all 100 marks: division and data have none, so the paper has no question from chapter 10. Fractions have 1 mark in 100, which is half a question in a paper of 50, so about every second full paper has one, as in the two model papers. (An earlier version of this page said 82 and counted patterns as missing. The 9 marks for patterns were already covered by the number patterns of chapter 1, so it should have said 91.)

- Sizes: 10, 25 or 50 questions, one at a time, in the same proportions as the papers. At most one of the bigger two a day. A paper can be put down and finished later.
- No hints during a 25 or 50 paper. The review of every missed question follows in the same sitting.
- The end shows "41 of 50", chapter petals and seedlings to tend. No grade, no rank, no percentage.
- Each wrong option stands for one real mistake, so the review reopens the right game.

## 6. How it is built

- `src/curriculum/tiers.ts` holds the tiers. Every list a child or parent sees comes from the profile's tier. Ids are global, so saves and backups always load.
- `VITE_TIERS=class1,advance` turns Advance on (`npm run build:advance`). The dev server has both. Production has Class 1 only.
- Ids are the save format: categories `A01`–`A10`, worlds `a1`–`a10`, and the next ones in the order they are built. Never rename them. A level takes its world from the part of its id before the dash, so `a10-03` is in world `a10` and not in `a1`.
- `tests/unit/class1-snapshot.test.ts` freezes the 126 released Class 1 templates. `tests/unit/advance.test.ts` guards the tier. `npm run test:e2e:advance` plays it in a browser.

## 7. Phases

1. **Done.** Tier layer, honey kit, chapters 1–4 with every skill the model papers use from them, four worlds, ranks.
2. **Done.** Bee Flight, Table Comb, Mistake Garden, Honey Kitchen, mini-games, Bee Challenge.
3. **Done.** The small gaps in chapters 1–4, then time and calendar, then money, each with a world, a flight and a flower.
4. **Done.** Shapes and repeating patterns.
5. **Done.** Length, weight and capacity.
6. **Done.** Fractions.
7. **Done.** Data handling.
8. Division (once the pages are found).
9. Tamil review by a teacher, tests with real children, store release.

## 8. Decisions for the owner

1. **One app or two?** Recommended: a second app, `com.gemmyapps.<appname>`, from the same code. It leaves the released app's listing, age rating and saves alone. One app with both gardens needs new store text and new target-age answers.
2. **An exam clock?** Built as recommended: off by default, a switch in the grown-up settings, only inside the Bee Challenge.
3. **Missing pages.** Photos IMG_1840–1879 (the end of Subtraction, all of Multiplication, most of Division) were not in the folder. Chapter 4's scope is inferred from the division answers and the model papers, and should be checked once the pages are found.
