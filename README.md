# MathBee Coach — My Number Garden

An offline, browser-based maths practice game for a Grade 1 child preparing for a MathBee-style competition. It is built from the six supplied worksheet photographs (`silabus/`, pages 10–14, Q1–Q50) and the supplied storybook asset sheets.

MathBee Coach is an independent practice app. It is not affiliated with any competition or publisher, it does not promise results, and it does not diagnose learning difficulties.

## Release 1.0 (Google Play: "MathBee: Number Garden")

Version 1.0 turns the practice app into a calm, story-led adventure and wraps it in an offline Android app. Everything still works in a browser.

- **Adventure Mode** (`src/adventure/`, `src/screens/AdventureScreens.tsx`): 7 worlds and 2 bonus levels, 81 levels in all, each 5–8 questions. Levels open one after another along a winding path of flower buds. A finished level blooms 1–3 flowers. Hints never cost flowers; only seeing the solution or skipping does. The best result is kept. Each world ends at a friend's house with a short party scene and a "Play together" idea for the grown-up. Extension levels become optional side paths when extensions are hidden. There is no trophy for perfect scores, nothing is timed, and closed buds never show padlocks.
- **The garden map leads the way**: its main button is "Next adventure: …", with the adventure worlds and today's practice mission beside it. Worksheets and tests moved into the grown-up area.
- **Mini-game skins**: Bubble Pop, Lily-Pad Hop (lily pads, ice floes, stepping stones), Ferry Loader and Bee Postman. They change only the look, never the question or its answer.
- **Feel**: squash on taps, pollen bursts, nectar arcs, a gentle wobble (never a shake or red cross) on a wrong answer, about 20 synthesised sounds pitched to each world's key, a world-specific variation of the music, and haptics in the Android app. Every effect has a reduced-motion path.
- **Story intro and onboarding**: a new player hears a 5-page narrated story (skippable after 2 s), then the button practice.
- **Calm endings**: an optional daily play limit (15/20/30 minutes, off by default) is checked only between levels. The session-end scene has just "Show my garden" and "Done".
- **Parent gate**: grown-up screens ask an adult multiplication (for example 37 × 6), typed on a keypad, shown in English and Tamil. After 3 wrong answers it rests for 30 seconds.
- **Parent area**: Tests and printing, "At home" ideas from the report, daily limit, "open all levels", haptics, back up or share progress to a file, install a Tamil voice (Android), and the bundled privacy policy.
- **Bundled fonts** (Nunito, Baloo 2, Noto Sans Tamil) so the app looks the same offline on every device.

## Night Hive (for grown-ups)

Four maths games for adults (a daily number puzzle, a one-minute sprint, a climb with three lives, everyday estimates) behind the grown-up question, with their own results. See [docs/GROWN_UPS.md](docs/GROWN_UPS.md). Off in production builds; `npm run build:advance` includes it.

## Play Meadow (small games)

Twelve small games, opened from the garden page in Class 1 and in Honey Academy, in English and Tamil. In each one the child's move is the maths: Plank Bridge (make a number from parts), Twin Petals (two ways to show a number), Three Baskets (fill each exactly), Seed Sling (numbers on a line), Pollen Train (counting in steps), Bee Path (plan a route), Garden Post (places on a map), Mirror Wings (symmetry), Frog Drums (every 2nd, 3rd, 5th beat), Honey Machine (find the rule), Ice Slide (plan a chain of sums), Where Is Snail? (narrow a number down). All are our own, with no timers, lives or losing. Results are stars only; play is never counted as a mistake or as progress in a topic. It does count toward the daily play time.

A game is one file, `src/play/games/<id>.tsx` (contract: `src/play/types.ts`), with `play-<id>.css`, `packs/play-<id>.ts` and `play-<id>.test.ts`. `node tests/play-walk.mjs <ids>` plays games at five screen sizes against the dev server.

## Honey Academy (Advance tier, in progress)

A second garden for ages 7–9: numbers to 999 and beyond, carrying, borrowing and multiplication, taught with one honey kit (drops, strips, frames, boxes), then time, the calendar, money, shapes and patterns, length, weight and capacity, fractions, and data handling (tally marks, picture charts, tables and bar graphs). The plan is in [docs/ADVANCE_PLAN.md](docs/ADVANCE_PLAN.md). The dev server offers both gardens; production builds offer Class 1 only.

```bash
npm run build:advance          # production build with both gardens
```

```bash
npm run test:e2e:advance       # browser flows of the Advance tier
```

## Android app

The Android app is a small Kotlin shell (`android/`) around the same web game, served offline from inside the APK. It has no permissions at all (no internet, no advertising id) and collects no data. Speech uses the phone's own offline voices. Back, pause and resume, saving and sharing files, printing, haptics and keep-awake during a level go through a small message bridge. See [docs/ANDROID.md](docs/ANDROID.md) for the full protocol, signing and the release checklist.

```bash
npm run build:android          # typecheck + vite build --mode android → dist-android/ (base /web/, no service worker)
```

```bash
npm run android:debug          # the build above, then ./gradlew :app:assembleDebug in android/
```

Gradle needs `JAVA_HOME` set to a JDK 17 (for example Android Studio's JBR) and `android/local.properties` with `sdk.dir`. Release bundles (`./gradlew :app:bundleRelease`) are signed only when `android/keystore.properties` exists, and they **fail on purpose** until the `[DEVELOPER NAME]`, `[CONTACT EMAIL]` and `[LAST UPDATED]` placeholders in `public/privacy.html` are filled in.

On Android, back inside a level opens the pause sheet; back on the garden map or welcome screen shows a "Bye-bye for now?" sheet before the app closes.

## Quick start

Requires Node.js 20+ (developed on Node 26) and npm.

```bash
npm install
```

```bash
npm run dev
```

Then open the printed local URL. To build and serve the production version (with offline support):

```bash
npm run build
```

```bash
npm run preview
```

## Tests

```bash
npm test
```

Unit tests (Vitest, 23 files): all 42 category–stage combinations, exact worksheet maths, learning-state rules, review scheduling, rewards, import validation, i18n completeness (including every string pack in English and Tamil), the 81 adventure levels, petals and blooms, unlocking, the planner, skins, the world map layout, the juice and sound kits, the parent gate, and the Android message bridge.

```bash
npm run test:e2e
```

Browser flows (Playwright) against the production build: the original flows, the parent gate and intro (`gate.spec.ts`), Adventure Mode (`adventure.spec.ts`), the Android bridge with a stub `MathBeeAndroid` (`android-shell.spec.ts`), and phone/tablet layouts at 360×640, 412×915, 915×412 and 768×1024 (`phone-layout.spec.ts`). They use the locally installed Google Chrome (`channel: 'chrome'`); set `PW_CHANNEL=chromium` after `npx playwright install chromium` if Chrome is not installed. Under `?e2e` the parent gate exposes its answer in `data-answer` (never in the Android build).

Regenerate the coverage matrix and asset manifest from the code:

```bash
npm run docs:coverage
```

Re-cut sprites from the asset sheets (needs Python 3 with pillow, numpy, scipy; outputs are already committed):

```bash
npm run assets
```

## Self-hosted on Coolify

Code: https://github.com/stalinpusparaj/mathbee-coach (public). Coolify builds it with the `Dockerfile` (Node build → nginx) and serves it at https://mathbee.169.58.3.64.sslip.io. This full version supports offline play and "Add to Home Screen" (these need HTTPS).

To update the site, commit and push to `main`, then press **Redeploy** in Coolify (or enable auto-deploy with a GitHub webhook in the app's settings). The worksheet photos, raw art sheets and `.mcp.json` (Coolify token) are excluded by `.gitignore` and must never be committed.

## Live version on claude.ai

The game is published as a private claude.ai Artifact: https://claude.ai/artifact/G2bg7d6hfS6Zy7YgfX5MBA (share it from the page's Share menu).

```bash
npm run build:artifact
```

That builds `dist-artifact/` with relative paths and no service worker (the Artifact viewer doesn't support them), and writes the page fragment `dist-artifact/mathbee.html`. Then republish it to the same URL from Claude. In that version, Print buttons are hidden (the viewer blocks printing), Export saves through the viewer's download prompt, and progress is kept in each player's own browser.

## Generating extra art with Gemini (optional)

The app ships with sprites cut from the supplied sheets and works without any generated art. To add more (calm topic banners, map and welcome backgrounds, clearly recognisable birds, a turtle, bee poses and extra garden items), use Google's Gemini image model at development time. The app itself never calls an API.

1. Create a Gemini API key at Google AI Studio (image generation may be billed on your Google account), then set it in your own terminal (don't paste it into any file):

```bash
export GEMINI_API_KEY="your-key"
```

2. Preview what will be sent (no API calls):

```bash
npm run art:generate -- --dry-run
```

3. Generate everything in `tools/art-brief.json` (or a subset with `--only bird_owl,bee_think`; add `--force` to redo, `--model gemini-3.1-flash-lite-image` for a cheaper model):

```bash
npm run art:generate
```

4. Remove backgrounds, resize to WebP and register the art (needs Python with pillow, numpy, scipy):

```bash
npm run art:process
```

5. Review everything (for example `/?gallery=C03` for the birds) before letting a child use it. Delete a file from `art-generated/raw/` and re-run step 4 to drop an image you don't like. Then run `npm run docs:coverage` to refresh the asset manifest.

How it works: sprites are requested on a flat magenta background, which `tools/process_generated.py` removes (only regions connected to the image edge, so pink details inside a subject survive). Bee poses are sent with the existing bee as a reference image to keep one consistent character. Generated images are only decorative or identify an object's kind (e.g. "owl"). Quantities, clocks, calendars and shapes are still drawn in code, and each generated asset falls back to the current art if it's missing.

## What is in the app

| Screen | Notes |
|---|---|
| Welcome | Play, Continue, sound toggle, a "Grown-ups" button that opens the parent gate. |
| Story intro | 5 narrated pages for a new player (skip after 2 s), then the button practice. |
| Local profile | Avatar, optional nickname (≤20 chars), English/Tamil, Grade 1 default. No birth date or other personal data. |
| Button practice | Unscored control familiarisation (tap, keypad, what Hint/Check/Hear/Pause do). |
| Garden map | "Next adventure" as the main action, the adventure worlds, today's practice mission, 14 locations with bloom levels, restored garden items, and a **List view** alternative. |
| Adventure | 7 world cards (+ bonus), each world's winding map of flower buds with a level intro card, level results with 1–3 blooms, and a friend's party at the end of each world. |
| Bee Flight | A gentle 3-lane flying mini-game in every adventure world (and from the garden map): 8 answer gates per run, "Let's look with Buzzy" help after a different gate, results with first-try blooms. |
| Category screen | Explore / Practise / Apply per category with **Learn** (lesson) and **Practise** buttons; extensions marked. |
| Garden check-up | Gentle starting assessment: 4 topics per session, adaptive follow-ups, max 3 questions per topic. |
| Lesson | Worked example → guided try → fading help → new independent question → different (plain) format. |
| Practice / daily mix / review / fluency | Targeted, 50/30/20 mixed, spaced review due screen, and fluency checks (only after reliable accuracy). |
| Worksheets & tests (grown-up area) | Plain worksheet practice on screen, printable sheet + separate answer/explanation page, generic practice test, and a mock using parent-confirmed rules. |
| Results & restoration | On-your-own vs with-help counts, nectar earned, one suggestion; spend nectar on cosmetic garden items. |
| Parent dashboard | Coverage, unassessed areas, independent vs assisted accuracy, tentative recurring errors with evidence, retention, plain-format performance, own-history response times, history, three next actions. No readiness percentage. |
| Settings | Sound, narration, reduced motion, session length, mastery heuristic, review intervals, regrouping unlock, export / import (validated) / reset (confirmed). |

## 3D world

The garden map and the bee journey are drawn in 3D with three.js (question boards stay flat, so the
maths is always clear):

- **3D garden** (`src/three/Garden3D.tsx`): low-poly hills, trees, flowers, a pond with a wooden bridge,
  a stepping-stone path and a flying bee. The 14 places are stages with the game's own art standing on
  them. Drag to look around, pinch/scroll to zoom, tap a place (or its name label) to open it. Restored
  garden items (daisies, toadstool, tulip and the rest) stand around it; tap one and it hops with a chime.
  Name labels are real buttons, so keyboard and screen readers work as before.
- **3D journey** (`src/three/Journey3D.tsx`): floating islands lead to the friend at the end; the bee
  hops one island per finished question and the camera follows. Frames are drawn only while something
  moves, so nothing moves while the child is thinking.
- **Fallbacks**: grown-ups choose *Settings → 3D world*: Automatic (default), Always 3D or Flat 2D.
  Automatic uses the flat 2D pictures when the device asks for reduced motion or has no WebGL, and any
  3D error quietly falls back to 2D. three.js is loaded only when a 3D view is shown and is cached by the
  service worker, so it still works offline.
- Pure layout maths lives in `src/three/layout3d.ts` (unit-tested); reusable props in `src/three/kit.ts`.

## Bee Flight (mini-game)

A port of the "Fly & Train" prototype into the storybook theme. Open it with **🐝 Bee Flight** under a
world map's header (testid `flight-<worldId>`) or from the **Bee Flight card** on the garden map (`flight-card`):
it shows the current flight world (painted art, friend, name), its 0–3 stars and best streak 🔥, **Fly**
(`flight-btn`), **Change world** (a picker of the 7 worlds) and **My garden** (Restore garden). The current
world is the one chosen or flown last (`profile.flight.lastWorld`), otherwise the child's adventure world.

- **Play:** Buzzy flies down a 3-lane path; the question is in the HUD (narrated, 🔊 to hear again) with a
  picture when needed. Steer with the big ◀ ▶ buttons, tap a lane, swipe, or ← → / Enter. Flying through a
  different gate opens "Let's look with Buzzy" (the help and the three choices as big buttons) — never
  "wrong", no buzzer. 8 gates per run, then the world's friend and the results.
- **No speed pressure:** a constant gentle pace that slows further near a gate row; streaks add only a
  sparkle trail and the combo chip. No timers, no lives. Back (gesture/Escape) during a run opens the pause sheet.
- **Questions** (`src/flight/questions.ts`): seeded per world — meadow counting and next/before, river
  comparing, orchard addition/make 10/doubles, ice subtraction, trail skip counting, patterns and **odd one
  out** ("Which one is different?": shapes with/without corners, animal vs fruit, colour, or how many), town
  shapes (true 3D solids), analogue clocks and days, garden a mix of all. Exactly one correct gate; the
  answer never appears in the prompt.
- **Honey trail (3D):** four honey drops in one lane before each row; flying through them adds to a 💛 tally
  (no nectar, no speed change). The lane never hints at the answer, and Buzzy still waits at the row for a choice.
- **Pause sheet:** Keep flying, Restart run (fresh gates; nothing paid twice), Change world, My garden, sound
  and music toggles, Stop.
- **Stars and best streak:** each world keeps its best finished flight (`profile.flight.best[world]`);
  stars are 3 for 8/8 first try, 2 for 6 or more, 1 for finishing (`flightWorldSummary`). The grown-ups'
  dashboard has a Bee Flight section (flights, gates, first-try share, best flight per world and one home
  tip for the weakest world), with no time or speed figures.
- **Home scene:** the Welcome card sits over a live 3D scene (`src/three/Home3D.tsx`): Buzzy hovering over
  the current flight world's path. ≤30 fps, paused when hidden; reduced motion, *Flat 2D* or no WebGL show
  the painted picture.
- **Not ported on purpose:** the prototype's speed-up ("Ninja Bee Rush 2x") and the parents' average answer
  time (see docs/KNOWN_LIMITATIONS.md).
- **Rewards** (`src/flight/rewards.ts`): +1 nectar per gate (first try or with help), at most 16 flight
  nectar a day, idempotent per gate. Runs are stored in `profile.flight`; flights never write mastery attempts.
- **Rendering:** `src/three/Flight3D.tsx` (painted world backdrop, gate badges drawn by `src/three/gateArt.ts`);
  a calm 2D version with three big gate buttons for reduced motion, no WebGL or *Flat 2D* graphics.
- Tests: `tests/unit/flight-*.test.ts`, `tests/unit/garden-extra.test.ts`, `tests/unit/home3d.test.ts`,
  `tests/e2e/flight.spec.ts` (uses the `?e2e` hook `window.__mathbeeFlight`) and `tests/e2e/home3d.spec.ts`.

## Motivation, gamification and effects

Designed to reward effort, correcting mistakes and progress — with no lives, rankings, purchases, or streaks that can be lost.

- **Named celebrations.** Every correct answer brings the bee in (pop, swoop or spin), with confetti, floating stars and a cheer using the child's nickname — "Great job, Mickey!", "Mickey, you did it!" and 10 more, never the same one twice in a row. Fixing a mistake gets its own cheer ("You fixed it, Mickey!"). The cheer is read aloud when narration is on. Set the name when creating the player, or later in *Grown-ups → Settings & data → Nickname*.
- **Garden levels** (Seed → Sprout → Bud → Flower → Blossom → Busy Bee → Honey Keeper → Garden Star → Rainbow Gardener → Honey Master) come from lifetime nectar, so spending nectar never lowers them.
- **Sticker book** with 30 stickers (first star, fixer, hint hero, learner, explorer, clock reader, sunny days…), including an Adventure page: the first bloom, one for each world's friend, and "Adventurer" for meeting all seven. New stickers and level-ups are revealed once, on the results screen. Practice days count up and never reset.
- **Effects:** nectar drops fly to the top bar, results numbers count up with a sparkle rain, stickers flip in with a shine, level-ups get fireworks, screens fade in, buttons lift, and butterflies and a bee drift across the map. Learning scenes stay calm, and effects are removed when reduced motion is on.
- **Buzz combo.** Answers right on the first try in a row show a 🔥 "3 in a row!" chip; at 3, 5, 8 and 12 the bee gives an extra-big cheer ("3 in a row, Mickey! You are on fire!"). A miss just quietly starts a new count, with no "you lost it" message.
- **Daily quests.** Three small goals a day (always "finish a journey", plus two others such as "play in 2 places", "get 3 right on the first try", "use a hint and then solve it"). Finishing all three earns a golden sunflower 🌻. Quests are new each day, and missed days cost nothing.
- **Daily surprise gift.** After the first finished journey of the day, a wrapped gift 🎁 waits to be tapped open, revealing one of 24 treasures for the treasure chest. There is one gift per day, and it cannot be bought or repeated.
- **Friends move into the garden.** Finishing a journey in a world means the friend there (Bunny, Frog, Squirrel, Penguin, Hedgehog, Owl, the Queen Bee) is met. Friends appear in the sticker book and stroll around the pond in the 3D garden.
- **Bee wardrobe.** Each new garden level unlocks a hat (🎀 🌸 🧢 🎩 👒 🕶️ 🎓 ⛑️ 👑). The chosen hat shows on the bee on the map, in the journeys and in the 3D garden.
- **Healthy limits.** After 3 finished journeys in a day, the results screen suggests a rest and a snack. When a grown-up sets a daily play limit, that limit replaces this rule and the calm session-end scene shows between levels (never in the middle of one). Nothing rewards speed, and nothing is lost for missing a day.
- All of this is computed from recorded progress (`src/learning/gamification.ts`, `src/learning/fun.ts`, unit-tested), so refreshing cannot inflate it.

## The 14 categories

C01 Nectar Collector (counting) · C02 Animal Ferry (mixed totals) · C03 Bird Sanctuary (sort & count) · C04 Flower Fit (size) · C05 Bridge Builder (length) · C06 Shape Workshop (shapes, sides) · C07 Bouquet Shop (pairs) · C08 Orchard Basket (addition) · C09 Penguin Harbour (subtraction) · C10 Number Trail (sequences) · C11 Weekly Planner (days) · C12 Clock Tower (time) · C13 Festival Planner (calendar) · C14 Garden Help Desk (word problems).

Each has three stages with at least three parameterised templates per stage (**126 templates**), an interactive scene, an illustrated (static) version, a plain worksheet version, hints that explain the same question, and a worked solution. See [docs/CURRICULUM_COVERAGE.md](docs/CURRICULUM_COVERAGE.md).

## Architecture

```text
src/
  engine/        types, seeded RNG, pure maths (math.ts), layouts, validation, answer checking,
                 generators/c01–c14 (question templates), registry (bounded retries + fallback)
  curriculum/    categories, subskills + prerequisites, worksheet coverage, garden items
  learning/      mastery evidence, error observations, review scheduling, session planner,
                 session engine (check / hint / finish / atomic rewards), active-time timer
  mock/          generic and parent-configured mock tests, scoring
  report/        parent report built only from recorded attempts
  persistence/   versioned schema, migration, import validation, IndexedDB → localStorage → memory
  i18n/          English and Tamil tables, resolver with plurals/ordinals and English fallback
  activities/    scene renderers for all 14 categories
  components/    keypad/choices/order/fields, clock, calendar, ten-frame, base-ten, number line,
                 drag-or-tap, sprites and code-drawn birds/shapes
  screens/       child screens, tests/print/mock, parent area, QA gallery
  sw/            service worker template (precache list generated at build time)
tools/           asset extraction, coverage/manifest doc generator
tests/unit, tests/e2e
```

Key rules implemented in code:

- **Answers come only from pure functions.** Questions are generated deterministically from `(template, seed)`, validated (ranges, non-negative subtraction, distinct options, exactly one correct option, non-overlapping objects, valid dates, rule-specified sequences), retried a bounded number of times, then fall back to a known-good seed. Art never determines an answer.
- **Independent vs supported.** An attempt is independent only if no mathematical hint or worked solution was used before the first check and it is not a worked/guided lesson step. A correct retry is "completed with help". Replaying narration is not a hint.
- **Mastery heuristic (configurable, not a validated standard).** 8 of the latest 10 independent first tries correct, correct work in ≥2 sessions and ≥2 templates, a later-day retention check, and a different-format check. States: not assessed → more evidence needed → learning with support → practising independently → retained → applying.
- **Spaced review** at 1, 3, 7, 14 days (configurable). Missed days leave a review due without penalty. Retries within a question are never separate evidence.
- **Adaptation.** Single first-try errors trigger one follow-up question (different template) to separate slips from gaps; two consecutive errors offer a prerequisite / simpler check. Progress is never erased.
- **Rewards.** 1 nectar per solved question and 1 per finished session, recorded in the same state write as the completion, keyed so refreshes and repeated checks cannot duplicate them.
- **Active time** excludes narration, feedback display, pauses and hidden tabs.
- **Persistence.** The whole state is one document (atomic). A synchronous session journal protects a write that is interrupted by an immediate reload.
- **Offline & updates.** A generated service worker precaches the app and all art. A new version installs in the background and waits; the child sees "Update now" and nothing reloads by itself.

## Implemented and verified vs. not verified

Verified by automated tests (see [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md)): generation/validation of all 126 templates, exact worksheet cases, learning-state rules, reward de-duplication, review persistence, import rejection, full child flow with refresh/resume, lesson flow, all 42 category-stage combinations reachable and answerable in a browser, keyboard answering, mock rules, storage-blocked mode, offline reload, update handling, and no horizontal scrolling at 390×844, 768×1024, 1024×768 and 1440×900.

Visually inspected (screenshots): every category's scenes in interactive, plain and worked-solution modes; phone map and sessions; parent dashboard; a Tamil session.

Not verified — see [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md): real touch devices, screen readers, printing on paper, Tamil translation quality, narration voices on the target device, and any educational effect.

## Documentation

- [docs/CURRICULUM_COVERAGE.md](docs/CURRICULUM_COVERAGE.md) — worksheet items → templates → subskills (generated)
- [docs/ASSET_MANIFEST.md](docs/ASSET_MANIFEST.md) — every sprite with source sheet and crop (generated)
- [docs/LOCALISATION.md](docs/LOCALISATION.md) — English/Tamil status and narration
- [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md) — what ran and what passed
- [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md)

QA helpers: `/?gallery=C01` (…`C14`, optional `&format=plain`, `&solution=1`, `&seed=7`) renders every template of a category; `?e2e` exposes the current expected answer to the browser tests.
