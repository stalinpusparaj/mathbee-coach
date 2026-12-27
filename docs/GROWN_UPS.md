# Night Hive: the grown-ups' mode

A separate place for adults inside Number Garden. It looks different on purpose (dark, quiet, no mascots), so nobody mistakes it for the garden.

## Where it is
- Front page: "Night Hive, for grown-ups"; also a button in the grown-up area. Both are behind the grown-up question.
- It needs no child profile. Results are kept once per device (`AppState.grown`), never in a child's profile, and are part of the backup file.
- Off in production builds. `VITE_GROWNUPS=1` (set by `npm run build:advance`) switches it on; the dev server always has it.

## The games
| Game | What you do | Rules |
|---|---|---|
| Comb Path | step from cell to neighbouring cell (+7, ×2, ÷3 …) and land on the goal | three combs a day needing 3, 4 and 5 steps, then endless practice; every comb is checked to be solvable in exactly that many steps and no fewer; hints are free |
| Sixty Seconds | mental arithmetic against the clock | 8 kinds of question, 10 levels; two right in a row go up a level; a question is worth its level; choose one topic or everything; the clock stops while the app is hidden |
| The Long Climb | how far without three slips? | no clock; every third step is a level harder; each slip shows the right answer |
| Close Enough | everyday estimates: bills, discounts, GST, journeys | 8 questions; 3 / 2 / 1 points within 2 / 5 / 10%; a quick way to get near is shown each time |

Topics that go less well come up more often (at most three times as much). The front page names strong and weak topics after eight answers each.

## What it has that the children's parts do not
A clock, lives and best scores. Still left out: streaks that can be lost, lucky draws, rankings against others, reminders to come back. "Played on n days" only ever grows.

## Before publishing it
The released app is declared in Play Console as made for children. Adding a mode for adults may change the target-audience answers there; the owner has to decide and declare that.

## Code
`src/grown/` (flag, question bank, run rules, combs, estimates, results), `src/screens/GrownUpScreens.tsx`, `src/styles/features/grown.css`, `src/i18n/packs/grown.ts`. Tests: `tests/unit/grown.test.ts`, `tests/e2e/night.spec.ts`.
