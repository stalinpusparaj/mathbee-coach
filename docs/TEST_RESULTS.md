# Test results

Recorded on 2026-10-31 for release 1.0 on macOS (Darwin 25.5), Node 26.8. Playwright ran with the bundled Chromium (`PW_CHANNEL=chromium`, Playwright 1.63), because Google Chrome is not at its standard path on this machine. The earlier 2026-09-27 run used `channel: 'chrome'`.

## 2027-01-02: update 1.1.0 prepared (not uploaded)

Signed release build, `versionCode` 1010000, same upload key as 1.0.0, no permissions, no native libraries, no Honey Academy pictures, WebView debugging off. Android unit tests passed. Upgrade tried on the BuzzyPhone emulator: 1.0.0 with a player who has progress, then 1.1.0 installed over it. Nickname, nectar, level stars, flights, garden and the music setting were all kept, and Play Meadow opened.

## 2027-01-02: Play Meadow (twelve small games, not released)

| Command | Result |
|---|---|
| `npx tsc --noEmit -p .` | passed |
| `npx vitest run` (in four parts) | **680 / 680 passed**, 50 files. Each game has its own test that works its rounds out a second way |
| `npx playwright test` (Class 1 production build, in parts) | **54 / 54 passed**; `play.spec.ts` plays all twelve games to the end |
| `npm run test:e2e:advance` | **30 / 30 passed** |
| `node tests/play-walk.mjs` | all twelve games to the end at five sizes (390 x 844, 360 x 640, 844 x 390; both tiers, both languages): no side scroll, no page errors, no control under 48 px |

Android app (debug build on the BuzzyPhone emulator, API 35, WebView 124, 360 x 802, English, Class 1): all twelve games played to the end with touches, no errors, no missing pictures, no side scroll. A half-built bridge was still there after leaving the app and coming back; the back button goes from a game to the meadow and from there to the garden; results were kept after the app was closed completely.

Three reviews tried to break the games (288,000 generated rounds; real play with double taps and wrong moves; every sentence read). No right answer was refused. Fixed, among others:

- On a small phone the flag and the Slide! button lay over the message, and the answer buttons of the last drum round were hidden.
- A double tap on Next asked for a hint in the next round; a double tap on a plank or a spot took it away again.
- Hints that were not true in some rounds (Plank Bridge, Bee Path, Mirror Wings, Garden Post), and a hint about a glowing gate when nothing glowed.
- A message about a slip stayed after the child had put it right. Hints and slips were not read aloud.
- Plank Bridge, Garden Post and Mirror Wings did not fit a phone held sideways.
- Garden Post used three Honey Academy pictures that the Class 1 release does not ship; a test now checks every picture of the games.
- Play ignored the grown-up's daily play time, and used up Bee Flight's nectar for the day.

An older browser test (Elephant's farm) failed now and then because its random question sometimes left a button rightly switched off. The test no longer depends on the question; it passed 12 times in a row.

## 2026-12-29: data handling (Honey Academy, not released)

| Command | Result |
|---|---|
| `npx tsc --noEmit -p .` | passed |
| `npx vitest run` (in four parts) | **602 / 602 passed**, 37 files. Includes `data.test.ts`: every answer worked out a second way, from the English words and from what is drawn (strokes and pictures are counted, bars are measured against the side of the graph) |
| `npx playwright test` (Class 1 production build, in three parts) | **51 / 51 passed** |
| `npm run test:e2e:advance` | **30 / 30 passed**: every stage of all ten chapters is played to the end, and Peacock's garden count has its own test |
| Class 1 output | question output unchanged (`class1-snapshot.test.ts`); the production build offers neither Honey Academy nor Night Hive and holds none of their pictures |

All 23 new question types were looked at in screenshots: in English as a question, with hints and solved, and in the printed form. All 15 levels were played to the end in the running app at phone size (390 × 844) in English and in Tamil, and in English at 360 × 740, with every question answered right, no side scrolling and no page errors. Every question type was also measured in 40 random versions in each language at phone width.

Found and fixed:

- A tenth world could not be found: a level took its world from the first two characters of its id, so `a10-01` would have landed in world `a1`. The world is now the part before the dash, and a practice session of chapter 10 gets Peacock, not Hedgehog.
- Two text keys had the same name as keys of the fractions chapter, so one sentence of the bar graph showed the fraction bars' words. A unit test now holds that the chapter's keys are in no other pack.
- Tally marks were stretched to the width of their table cell.
- Four screens were too tall for a phone: raising a bar, putting up pictures, the covered number with a keypad, and three long sentences to choose from. The arrows now stand beside the graph, the graph with a bar to raise is a little lower, the covered number is a choice, and the three sentences stand under the chart with the letters A, B and C.
- A row name with a picture in front of it broke onto two lines.
- A wrong choice could be 0 ("How many more?": 0).
- On a printed sheet, pale pictures (a banana, a star, a face) were too faint in grey.
- The QA gallery (`?gallery=A10`) only showed questions unsolved or solved, and words inside pictures were always English. It now takes `reveal=1` or `reveal=2` for hints, and `lang=ta` for the pictures too.

Not checked: the Android app, a real phone, a real child, a native Tamil reader. In Tamil a few screens need a little scrolling at 390 × 844 (most on the first question of a level, where the story line is three lines long), and more at 360 × 740, as in earlier chapters.

## 2026-12-28: fractions (Honey Academy, not released)

| Command | Result |
|---|---|
| `npx tsc --noEmit -p .` | passed |
| `npx vitest run` (in four parts) | **574 / 574 passed**, 36 files. Includes `fractions.test.ts`: every answer worked out a second way, from the English words or by counting the parts that are drawn |
| `npx playwright test` (Class 1 production build, in three parts) | **51 / 51 passed** |
| `npm run test:e2e:advance` | **28 / 28 passed**: every stage of all nine chapters is played to the end, and Bear's bakery has its own test |
| Class 1 output | question output unchanged (`class1-snapshot.test.ts`); the production build offers neither Honey Academy nor Night Hive and holds none of their pictures |

All 27 new question types were looked at in screenshots: in English as a question, with hints and solved; in Tamil; and in the printed form of both languages. All 16 levels were played to the end in the running app at phone size (390 × 844) in English, with every question answered right, no side scrolling and no page errors. Tamil was walked at 390 × 844 and at 360 × 740, English also sideways.

Found and fixed:

- After a right answer, the parts a child had coloured went blank again, the bee went back to the hive and the plates were empty. The browser test found it; a unit test now holds it.
- The question with four pictures sometimes showed only three. One sharing story could print its own answer.
- A hint numbered the parts 2, 3, 1 instead of in the order a child counts. In pictures with crossed-out parts a hint gave the count away.
- Two hints said "1 parts".
- The cutting game and four bars to put in order did not fit above the answer buttons on a phone. The knife now stands beside the cake, and three bars are put in order.
- The cake icon had a pink rim from its background colour. `tools/process_generated.py` has a new `trim` option for that.
- The practice paper never had a fraction question: half a question lost every tie. Ties are now decided by chance, so about every second paper of 50 has one.

Not checked: the Android app, a real phone, a real child, a native Tamil reader. On a small phone (360 × 740) some Tamil screens need scrolling, as in earlier chapters.

## 2026-12-28: length, weight and capacity (Honey Academy, not released)

| Command | Result |
|---|---|
| `npx tsc --noEmit -p .` | passed |
| `npx vitest run` (in four parts) | **542 / 542 passed**, 35 files. Includes `measures.test.ts`: every new answer, also in the flight, worked out a second way from the English words |
| `npx playwright test` (Class 1 production build, in three parts) | **51 / 51 passed**. In an earlier run, with six browsers at once on a busy computer, one test ran into its 90-second limit; no check in it failed |
| `npm run test:e2e:advance` | **26 / 26 passed**: every stage of all eight chapters is played to the end, and Elephant's farm has its own test |
| Class 1 output | question output unchanged (`class1-snapshot.test.ts`); the production build offers neither Honey Academy nor Night Hive and holds none of their pictures |

All 27 new question types were looked at in screenshots in English and Tamil, with solutions, and in the printed version of both languages. The labels that stand in boxes and on buttons were also measured against them at phone width. The chapter was also walked in the running app on a phone, upright in both languages and sideways in English.

Found and fixed:

- **Beaver's world, older than this work (not released):** the line above the questions, the friend at the end of the path and the face on the flight button were Frog's. Elephant had Squirrel's in the same way. Playing in either world also counted as meeting Frog or Squirrel in the garden.
- Elephant's flight showed a key name instead of its sentence. A test now checks every sentence that is chosen by a world or a chapter, in both languages.
- The lower part of the weighing dial was hidden behind the keypad on a phone.
- Two new stories ("it is 17 m longer than the short rope") had a picture that showed the difference as the length of the short rope. The answer was right, the picture was not. A test now holds the picture to the words.
- Four Tamil names of things were wider than their boxes. In Tamil the things now stand two by two.

Not checked: the Android app, a real phone, a real child, a native Tamil reader.

## 2026-12-27: shapes and repeating patterns (Honey Academy, not released)

| Command | Result |
|---|---|
| `npx tsc --noEmit -p .` | passed |
| `npx vitest run` | **520 / 520 passed**, 34 files. Includes `shapes.test.ts` (21): every new answer worked out a second way, and the wording and choices of printed sheets |
| `npx playwright test` (Class 1 production build) | **51 / 51 passed** |
| `npm run test:e2e:advance` | **24 / 24 passed**: every stage of all seven chapters is played to the end, and Beaver's workshop has its own test |
| Class 1 output | question output unchanged (`class1-snapshot.test.ts`); the production build offers neither Honey Academy nor Night Hive |

All 23 new question types were looked at in screenshots at phone width in English and Tamil, with hints, solutions and the black-and-white version. The chapter was also walked in the running app on a phone (upright and sideways) and a desktop size, and one printed sheet was read through.

Found and fixed:

- **Friend's house at the end of every path, older than this work and in the released Class 1 app too:** the roof was squashed and the level number was printed on the friend's face.
- **Printed sheets, older than this work:** choices after the fourth were lettered "undefined)". This touched three Honey Academy question types about numbers; no Class 1 question has more than four choices. The choices also ran together without a gap, in Class 1 sheets too.
- A flight in a borrowed scenery showed that scenery's friend instead of the world's own.

Not checked: the Android app, a real phone, a real child, a native Tamil reader.

## 2026-12-27: time and calendar, money, and the small gaps (Honey Academy, not released)

| Command | Result |
|---|---|
| `npx tsc --noEmit -p .` | passed |
| `npx vitest run` | **496 / 496 passed**, 33 files. Includes `timemoney.test.ts` (17): every new answer worked out a second way, and no missing text in English or Tamil over 120 seeds per question type |
| `npx playwright test` (Class 1 production build) | **51 / 51 passed**, run in three parts |
| `npm run test:e2e:advance` | **22 / 22 passed**: every stage of all six chapters is played to the end |
| Class 1 output | unchanged (`class1-snapshot.test.ts`); the production build offers neither Honey Academy nor Night Hive |

Every new scene was looked at in screenshots at phone width in English and Tamil, with hints and solutions; the map and the first world's path also in landscape.

Found and fixed:

- **Offline web version, older than this work:** fonts, the welcome bee and one background could miss the cache when the server sends `Vary: Origin`. The bee was then replaced by a plain circle. The service worker now ignores `Vary`, and the offline test fails if any file of the build is not served from the cache. The Android app has no service worker and was not affected.
- Long month names broke in the middle on phones; the month board now has three columns there.
- Tamil: the flower table ran over its frame, and two shop names broke badly.
- The hint for "the third Saturday" now lights up the column, and the hint for "from the 9th to the 29th" lights up the days.
- On the number line, a short hop ran through the number above it.
- The unit-test limit is 20 s (was 5 s): it counts clock time, and a busy machine made a test with 0.7 s of work fail.

Not checked: the Android app, a real phone, a real child, a native Tamil reader.

## Commands and outcomes (release 1.0)

| Command | Result |
|---|---|
| `npx tsc --noEmit -p .` | passed (no errors) |
| `npx vitest run` | **282 / 282 passed**, 23 files |
| `PW_CHANNEL=chromium npx playwright test --timeout=120000` | **38 / 38 passed** (5.5 min): flows 19, gate 7, android-shell 6, phone-layout 4, adventure 2 |
| `npm run build` | passed; `dist/` 4.2 MB, main JS 774 kB (217 kB gzip; Vite prints its >500 kB advisory), CSS 87 kB, `sw.js` emitted |
| `npm run build:android` | passed; `dist-android/` 4.2 MB, base `/web/`, no service worker, no manifest/icon links, parent-gate e2e answer compiled out (`function …(){return!1}`), no `__mathbeeAnswer`/`__mathbeeMusic` hooks |
| `npm run build:artifact` | passed; `dist-artifact/mathbee.html` + 110 supporting files |
| `cd android && ./gradlew --offline :app:assembleDebug :app:testDebugUnitTest` | passed (debug APK 6.3 MB; BridgeRulesTest green) |

### Checked on the Android emulator (emulator-5554, API 35, WebView 124)
- The rebuilt debug APK installs over the previous one and starts on the welcome screen.
- Back at the welcome root now shows the **Bye-bye sheet** (`docs/screenshots/android/12-bye-sheet.png`) instead of closing at once; "Bye-bye" sends `exitApp` and the launcher comes back.
- The other native checks (lifecycle, speech, save, share, print, renderer-crash recovery) are WP1's emulator smoke test; see docs/ANDROID.md and `docs/screenshots/android/01–11`.

## Release 1.0 tests

### Unit (new or extended for 1.0)
- **adventure-levels / adventure-progress / adventure-planner** (WP3): 81 levels (12/11/11/10/11/12/12 + 2 bonus), every template and fallback resolves, extension status from the curriculum, every main-path level non-extension when extensions are hidden; petals ignore hints and the evidence cap, `starsFor` has no time argument, best result kept, recording idempotent, star bonus once, replay nectar once per level per day, unlocking (chain, friend opens next world, "already knows this path", open-all, side branches, bonus gate); planner determinism, formats per kind, memory reviews first, fallbacks.
- **learning / fun** (WP3 additions): same-day adventure attempts are one evidence session, over-cap attempts are not evidence but keep petals, follow-ups capped at 2, theme and level id on adventure records only, old saves and import cleaning; `friendsMet` union, `stars2` quest, daily limit and the single rest rule.
- **skins / worldpath / journey** (WP4): skins never change controls, questions or checking; no timers in scenes; world-map layout fits 320–520 px with 64 px+ buds; world palettes match the CSS.
- **juice / sfx / music / session-end** (WP5): every effect is a no-op under reduced motion, wrong answers only wobble (no haptic), particle caps, haptics through the shell, sound-off creates no audio, world keys and tempos, combo lift for 8 bars, session end has exactly two buttons.
- **parentGate** (WP6): adult multiplication, random passes ≤ 1/100 (measured), 3 tries then a 30 s rest that survives reopening, every gate/parent string in Tamil, home ideas.
- **shell / backNav / platform / speech** (WP2): JSON v:1 bridge, hello/shell handshake with timeout, request ids, chunked files, haptic throttle, keep-awake, lifecycle flush, overlay LIFO back, route reports, native speech events. `backNav` now also checks that back from a level's results goes to that level's world.
- **i18n-packs** (WP7, new): every key in every `src/i18n/packs/*.ts` exists in English and Tamil with no Tamil-only keys and no invented placeholders; every literal `t()`/`translate()` key in the app exists in English, and in Tamil wherever a pack or a child screen uses it (the grown-up report and test screens are English-first by design).

### Browser (Playwright)
- **adventure.spec.ts**: the garden map's main button reads "Next adventure: First Flowers" and starts w1-01; all answers right → level results with 1–3 blooms, a new-bloom note, nectar, and no "perfect"/trophy wording; on the world map w1-01 is done, w1-02 open, w1-03 a closed bud; after a reload the map suggests "The Empty Basket"; replaying w1-01 the same day through its intro card adds **no nectar**. A closed bud never opens the intro card and shows no padlock; Escape closes the intro card; list view works.
- **android-shell.spec.ts** (stub `MathBeeAndroid` with `postMessage(string)` + `onmessage`): `hello` is the first message and precedes `ready`; every message has `v:1`; `html.in-android` and `--shell-inset-top: 24px` are applied; the first `keepAwake` is `{on:false}`, then `true` in a level and `false` again after it; `route` reports `map canGoBack:true` (Bye-bye handler) and `session canGoBack:true`; narration goes out as `speak` (≤ 600 chars, `lang`); native `back` in a level opens the pause sheet (`stop` inside) and closes it again; `lifecycle:pause` answers `flushed`; back on the map shows the Bye-bye sheet, back again closes it, "Keep playing" stays, "Bye-bye" sends exactly one `exitApp`; back from the sticker book returns to the map; printing sends `print` and keeps `html.printing` until `lifecycle:resume`; backup sends `saveFile` begin/chunk…/end with a safe filename, the right chunk count and size, valid JSON. Without a shell nothing is sent and Escape at the root does nothing.
- **phone-layout.spec.ts**: at 360×640, 412×915, 915×412 and 768×1024 (touch) the garden map, adventure worlds, world map, level intro card, a level and its pause sheet have no horizontal scroll, every visible control is at least 48×48 px (layout size), and the Check button is inside the viewport (sticky answer footer on phones; two columns in landscape).
- **gate.spec.ts** (WP6): gate protects the grown-up area in both languages, wrong answers and the rest, keypad and keyboard, a crawl of every map button never reaches a grown-up screen without the gate, settings persist, privacy sheet, privacy.html makes no external requests, the 5-page intro ends at the controls screen. Its crawl helper now walks back from a stopped adventure level's world map.
- **flows.spec.ts** (updated): new players go intro → controls; the grown-up area opens with a tap plus the gate (`data-answer` under `?e2e`); Worksheets & tests are reached through the grown-up dashboard (`to-tests`) and are no longer on the child's map; resuming a mock test after a reload asks the gate again.

### Bugs found and fixed during 1.0 integration
- The current bud on the world map pulsed by scaling the button itself, so the tap target never stood still (Playwright reported "element is not stable"); the dashed ring now breathes and the button stays still.
- `hello` was not the first bridge message (back navigation reported keep-awake first); the shell now connects before back navigation is wired.
- On 360×640 phones the sticky answer footer with a 3-column keypad covered the whole picture; short portrait phones now get a 2-row keypad, a slimmer journey and no story bubble.
- On portrait tablets the larger map labels overlapped; the picture map is taller there, and the activity row no longer leaves an empty slot.
- The journey story button was 24 px tall; it is now at least 48 px.

## Earlier unit tests (`tests/unit`, 2026-09-27)

- **generators.test.ts** — for each of the 42 category-stage combinations: ≥3 templates; every template × 60 seeds passes validation and the pure answer check; parameter variety; determinism; stage bounds (counts, sums, no negative early subtraction, regrouping only in its own template); pairs arithmetic; no "rectangle" distractor for a square.
- **math.test.ts** — exact cases: empty count = 0; 11 flowers = 5 pairs + 1; 10 roses = 5 pairs; 12 + 8 = 20; 11 + 19 = 30; 19 − 11 = 8; 48 − 20 = 28; 27 − 17 = 10; 20 − 6 = 14; 59, 58, __, 56 → 57; day before Monday = Sunday; Friday + 3 = Monday; 10:10 → minute hand 60°, hour hand 305°; 9:45 + 30 min = 10:15; July 2025 layout (1st Tue, 15th Tue, 11th Fri, last Friday 25th); July 7→27 = 20 elapsed, 21 inclusive; leap years, Feb/Mar and Dec/Jan transitions; day-number round trip.
- **learning.test.ts** — untested skills are "not assessed", never weak; supported completion cannot create mastery; correct retry ≠ independent; mastery needs accuracy + sessions + templates + later-day retention, and transfer needs a new format; worked examples are not attempts; duplicate checks/finishes/refresh cannot duplicate nectar; skipping is penalty-free; assessment follow-ups; prerequisite offer after two errors; daily mix prioritises assessment; review intervals and overdue handling; review schedule survives save/reload; one error is only a single observation; parent report matches recorded attempts; official mock requires confirmed rules; mock scoring records unassisted attempts; import rejects malformed/unknown/future data; active time excludes narration and hidden tabs; seeing the solution first makes an attempt non-independent.
- **i18n.test.ts** — every generated message resolves in English with no leftover placeholders; Tamil covers all question-content keys; every UI key used in source exists; plural and ordinal formatting.

## Original browser tests (`tests/e2e/flows.spec.ts`, 2026-09-27; still run)

1. Profile → assessment → wrong answer (specific feedback, work kept) → hint → success → reward → **refresh → resume the same question** → no duplicate reward → results.
2. Lesson (worked example, guided, independent) → results → practice → stop early without penalty.
3. **All 42 category-stage combinations** opened from the map and answered correctly.
4. Keyboard-only answer (digits + Enter); Escape pauses.
5. Generic test: no hints/feedback, answer survives refresh, submit confirmation, "not the official format" label.
6. Official mock hidden until the parent enters and confirms rules (now behind the parent gate).
7. Parent report counts real attempts, has no readiness score; malformed import rejected; reset cancellation keeps data.
8. Storage blocked (IndexedDB and localStorage throw): warning shown, play continues.
9. Offline: after the first visit, reload with the network off; app and art load, a session plays, no broken images.
10–13. Layout at 390×844 (phone, touch), 768×1024, 1024×768, 1440×900: no horizontal scrolling on map and four scene types; screenshots in `test-results/`.
14. Update handling: a changed service worker installs and waits; banner shown; nothing reloads until "Update now"; then the new version controls the page.

## Bugs found and fixed during verification

- First service-worker install reloaded the page (clients.claim → controllerchange) and lost the child's screen — now reloads only after "Update now".
- After a drag whose element was removed on drop, the next tap was swallowed — fixed in the drag-or-tap hook.
- An answer given immediately before a reload could be lost (async IndexedDB write) — added a synchronous session journal.
- Answer leaks: the "empty basket" note, block-count labels on measuring rows, and the target clock in the clock-matching question — removed or moved behind hints.
- Worked solution paired different flower kinds in the "match pairs" template — solution now pairs by kind.
- Several English agreement errors ("1 pairs", "1 apples") — plural-aware strings.
- Shelf line misaligned with measured pots; plank wood grain looked like unit marks; object fields overlapped on phones — redrawn.
- Single errors were labelled "possibly rushing" — a single observation is now always "uncertain".

## Not covered by automated tests

Real touch hardware and real phones (the Android shell was smoke-tested on one emulator only), screen readers and TalkBack (only ARIA structure was added), actual printing on paper, narration voices on the target device (especially offline Tamil), audio focus during a real phone call, Tamil wording quality, a Playwright run against `dist-android` itself, and learning outcomes.
