# Competitor mechanics for the Advance Level (CAT 1 & 2) extension

Research note for Number Garden. Written 27 December 2026.

This note extends `docs/research/design.md`. That note covered what award-winning, ethical apps for ages 5 to 7 do. This one covers the next workbook ("MathBee Advance Level, CAT 1 & 2", roughly ages 6 to 9) topic by topic. It then proposes original mini-game mechanics for each of the eight chapters.

## How to read this note

- **Evidence** means a published study, a review by a named outlet, or a store or vendor page. Each has a source.
- **Inference** means my own reasoning. It is labelled.
- Source marks:
  - **[R]** I fetched the page with a page-reading tool, which summarised it for me. I did not read every line myself.
  - **[S]** The claim rests on a search-result snippet only. Treat it as a lead, not a fact.
  - **[C]** A second researcher re-checked this claim against its source on 27 December 2026. The verdict is in the "Claim check" section at the end.
- I do not quote sources directly. Everything is paraphrased.
- Mechanics are described by what they achieve. Nothing here proposes copying a product's characters, levels, art or names. Section 9 lists designs to stay away from.

## 1. Summary

1. The strongest products make the maths the thing the hands do. The weakest put a quiz inside a costume. One controlled study with primary pupils found the first kind taught more, and children who were free to choose played it about seven times longer (Habgood & Ainsworth 2011, Journal of the Learning Sciences) [C]. The samples were small (58 and 16 children). A later study with university students found the opposite for learning (Nidd & Muldner 2019). Treat this as a useful design test, not a proven law.
2. A review of 23 evaluated maths apps asked which design features went with large learning gains. Only 8 of the 23 had enough data for that step. The three apps with the largest gains all combined three features: a levelled path, feedback that explains why an answer is right or wrong, and praise (Outhwaite et al. 2023, British Journal of Educational Technology) [C]. The study could not separate explaining feedback from praise.
3. For place value and regrouping, the proven pattern is trading: ten of one unit become one of the next, by hand. Kahoot! Big Numbers, Zearn and the Montessori apps all do a version of this.
4. For tables, most products drill, and several add speed. A 2024 academic critique found no formal study of Times Tables Rock Stars (Thomson & Wright 2024, DECP Debate) [R, intro only]. The evidence that timing causes anxiety is thin and disputed. The one head-to-head trial I found described favours timed practice for fluency [C]. A calm app can still work towards fluency with untimed, spaced recall and array reasoning. That is this project's value choice. It is not a finding that untimed practice works as well.
5. For fractions, the best-studied games use cutting into equal parts and placing fractions on a line. Both have some evidence, and both have limits.
6. Word problems are where apps are weakest. One free web tool that makes the child build a bar model first is the main exception. Schema-based teaching of word problems has good trial evidence. All of it comes from teaching led by an adult, not from apps [C].
7. Data handling, money in rupees, length and time are thin in every product I looked at. Most offer tap-the-answer items.
8. The common complaints are the same everywhere: paywalls and daily caps, membership adverts, time pressure, long non-maths chores, and no explanation when the child is wrong.
9. Indian competition papers for Classes 1 to 3 are multiple choice. The two olympiads I checked have 35 questions in about an hour. The workbook's model papers have 50. Practice apps for them are question banks and mock tests with paid tiers.
10. The open space for Number Garden: fully offline, no ads, no payments, Tamil and English with audio, hands-on mechanics for every chapter, competition-pattern practice with no clock, and printable papers.

## 2. Two lenses used in the teardown

### 2.1 Integrated or skin?

**Evidence.** Habgood & Ainsworth (2011) built one game in two versions, plus a control version. In one, division was the way you fought. In the other, the same division questions sat between fights as a quiz. The game was made for 7- to 11-year-olds. In the first study, 58 children played one version for two hours, with their class teacher supporting them. Those who played the integrated version learned more. In the second study, 16 children could choose freely between the versions. They spent about seven times longer on the integrated one. Both results are in the paper's abstract [C]. Source: https://nottingham-repository.worktribe.com/output/23577510 and https://www.kqed.org/mindshift/20765/whats-the-secret-sauce-to-a-great-educational-game

**Limits (added at the claim check).**
- Both samples are small. Sixteen children is too few to trust the exact figure of seven times.
- The children had a teacher supporting them. This was not a child alone with a phone.
- The quiz version was also less challenging to play, as the authors themselves noted. So the two versions differed in more than where the maths sat (as described by Nidd & Muldner 2019) [R].
- One later test found the opposite. Nidd & Muldner (2019, Proceedings of the Annual Meeting of the Cognitive Science Society) gave 58 university students one of two versions of a pencil-and-paper grid game about complex numbers. The version that kept the maths separate produced bigger test gains. Reported motivation was similar in both. https://escholarship.org/uc/item/8453p0gf [R, full text]
- So the idea has one supporting study with children and one contrary study with adults. It is a sound design heuristic. It is not settled science.

**The test I apply (inference).** Swap the maths question for a spelling question. If the game still works, it is a skin. If the game falls apart, the maths is the mechanic.

### 2.2 Feedback and levelling

**Evidence.** Outhwaite, Early, Herodotou & Van Herwegen (2023) analysed 23 maths apps that had been tested with children in the first three years of school. Fifteen were practice-based. A second step asked which design features went with large gains. Only eight apps had enough reported data for that step. Three of the eight showed very large gains. All three combined a scaffolded, levelled path with explanatory feedback and motivational feedback. None of the other five had all three features. https://doi.org/10.1111/bjet.13339 [C, full text read]

**Limits the authors state.**
- Eight apps is a small base. The other 15 could not be included.
- "Gain" here means the app group's own progress from the test before to the test after. No control group is taken off. The authors warn that such figures can be inflated in small studies.
- No app in the sample had explaining feedback without praise. So the study cannot say which of the two did the work.
- The children were aged 4 to 7, mostly in the United States and England. Number Garden's new band is 6 to 9, in India.
- The paper also describes one experiment with preschoolers. Spoken explaining feedback cut errors in a maths sorting game. Spoken praise did not raise accuracy. The benefit of explaining faded once children were used to the app (Callaghan & Reich 2021, as described in the review) [R].

**Supporting evidence.**
- Virtual manipulatives show a moderate positive effect on achievement compared with other teaching (Moyer-Packenham & Westenskow 2013, International Journal of Virtual and Personal Learning Environments). The figure usually quoted is about 0.34, from 32 reports. I could find that number only in a 2014 paper by the same group, not in the 2013 paper itself, which I could not open. A 2016 update by the same authors, with 46 studies, again reports moderate effects [C, S].
- Physical manipulatives have their own meta-analysis: 55 studies and 7,237 students, from kindergarten to college. Teaching with objects beat teaching with symbols only by a small to moderate margin. The gain was moderate to large for remembering, but small for problem solving and transfer (Carbonneau, Marley & Selig 2013, Journal of Educational Psychology). https://eric.ed.gov/?id=EJ1007941 [R]. The first draft of this note gave this link as the source for virtual manipulatives. That was a mix-up.
- Starting concrete and fading to symbols is a reviewed teaching method (Fyfe, McNeil, Son & Goldstone 2014, Educational Psychology Review 26). A later paper in the same journal argues it may not generalise as widely as first claimed (Kokkonen & Schalk, online 2020, volume 33, 2021). That paper is a conceptual analysis across maths, physics, chemistry and biology. It is not a new trial [C, S]. I did not find a pooled effect size for fading in either paper.

**What this means (inference).** A wrong answer should reopen the manipulative and show why. It should not only say "try again". Each mini-game should start with objects and end with the written form the workbook uses. The small transfer effect for physical objects is a warning: objects help children remember, but the step to the written form will not happen by itself. It needs its own stage in every mini-game.

## 3. Product snapshot

Prices and limits change often. Treat them as of the date I looked.

| Product | What it does well | Known complaints or limits | Source |
|---|---|---|---|
| Kahoot! Numbers by DragonBox | Numbers are objects the child stacks, slices and joins. Free sandbox plus goal levels. | Little help. Some goals unclear. Audio inconsistent. | Common Sense Media [R] |
| Kahoot! Big Numbers: DragonBox | Child groups collected items into ones, tens and so on, trades them, and later does long addition and subtraction with carrying and borrowing. Reviewer calls the maths well integrated. | Early game is slow with waiting. Repetitive tapping. No instructions or concept explanation. Handwriting input sometimes fails. Price called hefty. | Common Sense Media [R] |
| Kahoot! Multiplication by DragonBox | Twenty varied mini-games with humour. A grid shows which facts are passed. | Drill only, no hints or walkthroughs. Free tier is five challenges a day, then a prompt to subscribe or come back tomorrow [C]. Parent gate is easy for a reader to pass. | Common Sense Media [R] |
| Prodigy Math | Popular in schools. Adaptive questions (general knowledge). | Maths is not part of the plot. The campaign group that filed the complaint counted 16 membership adverts and 4 maths problems in one 19-minute session of its own [C]. That is the home version; the version teachers see has no membership adverts. Members progress faster. | Fairplay [R]; NEPC [S] |
| SplashLearn | Very wide catalogue: place value, regrouping, tables, division, fractions, time, money, measurement, geometry, data. Some drag, shade and build interactions. | Free web play is capped at two games a day [C]. Third-party write-ups report billing confusion [S]. Most items are choose-the-answer. | SplashLearn games page [R] |
| Todo Math | Accessibility options. Works offline. No third-party ads. Covers time and calendar. | Content stops at Grade 2. Yearly subscription about 60 to 80 US dollars. | App Store listing [S] |
| Matific | Short hands-on activities. Listed in Tamil for India. | Sold mainly through schools. Best trial result is for the heaviest users only. Offline use not stated. | Matific page [R]; Uruguay evaluation [S] |
| Khan Academy Kids | Free. Adaptive path with a warm guide character. | Stops at Grade 2. I could not confirm multiplication or fraction coverage. | Khan Academy pages [S] |
| Duolingo Math | Small tools such as a clock whose hands move together. Fraction-to-shape matching. | Streaks, leaderboards and quests. Critics call it shallow [S]. Reviewers say difficulty plateaus [S]. | Duolingo blog [R] |
| MathTango | Puzzles plus island and star-base building. Hints available. | Some levels are long. Building chores involve no maths. Subscription for full content. | Common Sense Media [R]; user reviews [S] |
| Monster Math (Makkajai, India) | Adaptive arithmetic for Grades 1 to 3. | India store shows a full unlock at ₹999 and a yearly plan at ₹5,300 [S]. | App Store listing [S] |
| Times Tables Rock Stars | Widely used in English primary schools. Coins and characters as incentives. | No formal effectiveness study, according to the critique. A search at the claim check found no independent trial either. It ranks players by answer speed; that is general knowledge of the product, not confirmed in the pages I read. | Thomson & Wright 2024 [R, intro] |
| Numberblocks World | Characters made of counted blocks (general knowledge of the series). Two times-tables games. | Subscription. Mostly video episodes. | App Store listing [S] |
| Moose Math | Free, no ads. Rewards build a town. | Kindergarten level only. | Common Sense Media [S] |
| Slice Fractions | Wordless. The child cuts shapes into equal parts to solve physical puzzles. | The game's own research team reports that third graders who played it learned as much as a teacher-led class, not more. I found this only in the team's later design paper, not the study itself. | Cyr, Riopel & Charland 2016 [R] |
| Motion Math titles | Zoomable number line with no punishment (praised). Bakery and pizza shop sims with money. | Two titles lean on speed. One has decisions under a second by the end. Product appears discontinued [S]. | EdSurge review [R] |
| Zearn | Digital place-value disks for adding numbers like 672 + 249. | Tools are fixed, so children cannot make their own models. | EdReports [S] |
| ST Math | Wordless visual puzzles. | Mixed evidence: one positive state-test study, one large trial with no significant effect after two years [S]. | WestEd; WWC [S] |
| Mathletics | Broad curriculum coverage (general knowledge). | User reviews call the live head-to-head mode stressful and the question sets dull. Anecdotes only [S]. | Trustpilot [S] |
| Sumdog | Maths questions inside a choice of games (general knowledge). | Evidence is company-run. The company's own report says many pupils see it as a game, not as maths [S]. | Sumdog reports [S] |
| Math Playground "Thinking Blocks" | Child builds a bar model of a word problem before solving. Has read-aloud. | Free site carries adverts. Ad-free version is paid. | Math Playground; Common Sense Media [S] |
| Cuemath app (India) | Daily mixed practice, puzzles. | Grades 2 to 9. English only. Games described as fast-paced. Plans from ₹95 to ₹399 a month. | App Store India [R] |
| BYJU'S | Large content library. | Press reports of aggressive selling and refund disputes. I found nothing on "Math Companion" itself. | Scroll, Context [S] |
| Mindspark (India) | Strong trial evidence: lottery winners scored 0.37 standard deviations higher in maths after about 4.5 months. | Studied with middle-school pupils in after-school centres in Delhi, with an adult helper for each group. Not a home game, and not this age band. | Muralidharan, Singh & Ganimian 2019, American Economic Review [R, abstract] |
| Indian olympiad practice apps | Chapter question banks and mock tests in exam pattern. | Paid tiers. One locks better hints behind payment. Few reviews. | Store listings [S] |

## 4. Topic-by-topic teardown

Each topic has four parts: what products do, integrated or skin, complaints, and what a small offline bilingual app can do better. The last part is always my inference.

### 4.1 Numbers and place value to 10,000

**What products do.**
- **Trading.** In Kahoot! Big Numbers the child collects items, groups them into ones, tens and so on, and writes the total. Later levels use carrying and borrowing (Common Sense Media) [R].
- **Bead building.** Montessori Math City has the child drag the right number of units into each place. The reviewer says this reinforces place value by sight and touch (Common Sense Media) [S].
- **Disks.** Zearn's digital lessons use place-value disks to model numbers up to 1,000 (EdReports) [S].
- **Zoomable number line.** Motion Math Zoom asks the child to find a number by zooming and scrolling a number line. The reviewer praised that it neither punishes nor rewards, and keeps difficulty right (EdSurge) [R].
- **Quiz items.** SplashLearn lists 78 place-value games. Most entries do not name an interaction beyond choosing an answer [R].

**Integrated or skin.** Trading, bead building and the zoom line are integrated: the place-value idea is the action. A multiple-choice item that asks for the place value of a digit is a skin.

**Complaints.** Big Numbers starts slowly, makes children wait, and never explains the idea [R]. The Montessori apps use play rewards that are not part of the learning [S].

**What we can do better.**
- One base-ten kit that fits the world: a drop, a strip of ten cells, a frame of a hundred, a box of a thousand. Use the same kit in Chapters 1 to 5.
- Let the child both pack (ten drops seal into a strip) and unpack (uncap a strip into ten drops). The reviews I read describe grouping far more than ungrouping.
- Teach zero as an empty shelf, for example 3,047. The workbook tests this with expanded form and number names.
- Speak every number name in English and Tamil. Tamil number names have fused and irregular forms (for example ninety and nine hundred). The app must generate them by rule, and a native speaker must check them. This is my knowledge of Tamil, not a cited source.

### 4.2 Comparing and ordering

**What products do.** SplashLearn lists 47 comparing games and 15 ordering games [R]. DragonBox Numbers uses a number line built as a ladder (see `design.md`). Motion Math Zoom uses position on a line [R].

**Evidence.** Playing linear number board games improved young children's sense of number size, while circular boards did not (Siegler & Ramani 2009; Laski & Siegler) [S]. The 2009 study was with preschoolers from low-income families and the numbers 1 to 10, as its title says. It does not test numbers to 10,000. How accurately a child places numbers on a line in Grade 1 predicts later maths growth [S].

**Integrated or skin.** Placing a number on a line, or building two numbers and comparing them place by place, is integrated. Picking <, > or = from three buttons is a skin.

**Complaints.** I found no review that discusses how the symbols are taught. That is itself a gap.

**What we can do better.**
- Compare by looking at the biggest unit first. Show both numbers as boxes, frames, strips and drops. Light up the first shelf where they differ.
- Order by planting numbers along a trail. Ascending goes up the hill. Descending comes down.
- Before, after and between become one hop back, one hop forward, and the stone in the middle.
- Ordinals become a queue of garden friends at the market stall.

### 4.3 Multi-digit addition and subtraction with regrouping

**What products do.**
- Big Numbers moves from trading resources to written multi-digit sums with carrying and borrowing [R].
- Zearn has the child add numbers such as 672 + 249 with virtual place-value disks [S].
- Montessori Math: Add & Subtract Large Numbers uses colour-coding and groups of ten, step by step, for ages 6 to 9 [S].
- SplashLearn lists 16 two-digit and 13 three-digit regrouping games [R].
- Motion Math Hungry Fish has the child join number bubbles to reach a target sum. The reviewer called it relaxing with a near-perfect difficulty curve [R]. This is mental addition, not the written method.
- Prodigy asks the sum as a question that is not part of the plot (Fairplay) [R]. Sumdog works in a similar way (general knowledge).

**Integrated or skin.** Trading and disks are integrated. Question-then-reward is a skin.

**Complaints.** Slow starts and no explanation (Big Numbers) [R]. Points as rewards that sit outside the learning (Montessori app) [S]. Fixed tools that stop children making their own models (Zearn, per EdReports) [S].

**What we can do better.**
- Make carrying and borrowing a hand action. Then show the written column sum beside it, changing as the hands move. Then fade the objects.
- Include borrowing across a zero (for example 502 − 347). This is the classic hard case and a likely competition item.
- Add estimate-first and spot-the-mistake items. These are common in competition papers and rare in apps. This is my reading of the paper style, not a count.

### 4.4 Multiplication tables and multi-digit multiplication

**What products do.**
- **Drill with variety.** Kahoot! Multiplication wraps single facts in silly scenes and offers 20 mini-games. The reviewer says the focus is strictly drill, with no hints [R].
- **Drill with speed.** Cuemath's listing describes its multiplication games as fast-paced [R]. Times Tables Rock Stars ranks players by answer speed (general knowledge of the product, not confirmed in the pages I read). Motion Math Wings asks which of two block groupings has the greater product. The reviewer found the time pressure severe, with under a second per choice by the end [R].
- **Structure.** Numberblocks shows numbers as counted blocks that can be rearranged (general knowledge of the series; my search did not confirm how its apps use this). Montessori Math: Multiplication uses a multiplication board, a stamp game and a bead frame [S].
- **Puzzle.** Wuzzit Trouble is a puzzle about reaching target numbers by combining fixed-size steps. A small independent study found a number-sense gain in third graders (Pope & Mangram 2015, International Journal of Serious Games) [S].

**Evidence.**
- Arrays can support understanding of multiplication, but some children cannot see the meaning in an array without help (Harries & Barmby 2007; Barmby, Harries, Higgins & Suggate 2009, Educational Studies in Mathematics) [S].
- In one eye-tracking study, equal groups and arrays did better than a number line at prompting multiplicative thinking (Bolden, Barmby, Raine & Gardner 2015, Educational Research) [S].
- On timing, the evidence is thin and disputed [C].
  - A 2021 US government practice guide on helping primary pupils who struggle with maths recommends regular timed activities as one way to build fluency. Its panel rated the evidence strong, from 27 studies. The guide is about extra-help sessions for struggling pupils, and about timed activities, not timed tests (reported by the Hechinger Report) [R].
  - Head-to-head trials of timed against untimed practice are few. In the one the article describes, struggling first graders were tutored three times a week for 16 weeks. The group that did one-minute speed practice ended well ahead of the group that played untimed games (Fuchs and colleagues 2013). The article says this needs repeating before anyone treats it as settled [R].
  - People who favour timed practice say it should start only once a child is accurate, and should never count towards marks [R].
  - One study of 113 fourth and fifth graders found no significant difference in self-reported anxiety between children who were told about a time limit and children who were not told. Both sets of tasks were in fact timed. So this study does not compare timed with untimed work. Harder problems raised anxiety either way (Maki, Zaslofsky, Codding & Woods 2024, Journal of School Psychology, reported by Education Week) [R].
  - Other researchers argue timed tests cause anxiety, and the US maths teachers' council advises against timed tests. The same article found no well-designed experiment showing that timed tests cause anxiety [R].
  - What this leaves (inference): no good evidence that timing harms, some evidence that timed practice helps struggling pupils become fluent, and nothing that tests untimed spaced recall against timed drill in a home app for ages 6 to 9.
- Recall practice helps. A review of 50 classroom experiments (49 effect sizes, about 5,400 students) found medium or large benefits in 57% of them (Agarwal, Nunes & Blunt 2021, Educational Psychology Review 33) [C]. Limits: the studies run from primary school to medical school, and a press summary puts most of them in secondary schools and universities [S]. Only 3 of the 50 were outside the United States and Western Europe. The lead author runs a site that promotes the method. I could not get a count of primary-school or maths studies.

**Integrated or skin.** Building and splitting arrays is integrated. A fact question that fires a cannon is a skin.

**Complaints.** Drill without concept (Kahoot! Multiplication) [R]. Speed (Wings, Rock Stars). Daily caps and upsell (Kahoot! Multiplication) [R]. I found no reviewed game where multi-digit by one-digit multiplication is hands-on, apart from the Montessori materials.

**What we can do better.**
- The project's rule is that nothing is timed. So fluency has to come from untimed recall that is spaced over days, plus strategies that derive a fact from one already known. This follows the retrieval evidence. It is a value choice, not the best-evidenced route to speed. The one head-to-head trial described above favours timed practice, and a US practice guide recommends timed activities for pupils who struggle. Say so plainly to parents. The printable papers (Section 8) are where a family can add its own clock if the competition calls for one.
- Honeycomb rows give a natural array. Splitting a comb with a wax line shows why 6 × 7 is 6 × 5 plus 6 × 2.
- Multi-digit multiplication can reuse the base-ten kit: four copies of 236, then regroup.

### 4.5 Division

**What products do.**
- The research game in Habgood & Ainsworth made division the way to defeat enemies [S].
- SplashLearn lists 119 division games, including dragging on a number line and matching expressions to quotients [R].
- Slice Fractions starts from splitting groups into equal shares [S].
- MathTango reaches division late, as part of a star-base stage [R].

**Integrated or skin.** Sharing objects out and packing objects into equal groups are integrated. Most app division is fact recall, which is a skin.

**Complaints.** Division gets the least design attention in the products I looked at. Remainders are rarely given meaning. That is my impression from the listings, not a measured finding.

**What we can do better.**
- Treat sharing ("12 among 3 friends") and grouping ("12 into jars of 3") as two different hand actions. Children meet both in word problems.
- Give remainders a story meaning: the spare basket, or the extra jar that is needed.
- Show long division as sharing boxes first, then uncapping what is left into frames, and so on. It is the same kit as subtraction.

### 4.6 Length

**What products do.** SplashLearn lists 125 measurement games across length, weight, capacity, perimeter and area [R]. Duolingo Math covers measurement and metric conversion [R]. I did not find a reviewed game in which the child measures with a ruler they can move.

**Evidence.** Children often misread rulers. They count the marks instead of the gaps, or read off the number at the object's far end. Problems where the object does not start at zero expose this. In three experiments with 120 second graders, children improved only when the training made them measure objects that did not start at zero. Laying unit chips on the ruler under an object that started at zero did not help by itself. Chips together with off-zero objects may work fastest and last longest, but that comes from an exploratory analysis (Kwon, Congdon, Ping & Levine 2024, Journal of Intelligence) [C, R]. The children came from one well-off private school. The same paper cites US national test results in which 78% of fourth graders and 37% of eighth graders got off-zero ruler items wrong. Those figures come from papers published in 1988 and 1989, so the data are from the 1980s [R]. The first draft of this note said that lining up unit pieces against the ruler helps. The study found that this alone does not.

**Integrated or skin.** Sliding a ruler and reading it is integrated. Choosing which picture is longer is a skin. The current game's Bridge Builder already covers longer and shorter, and measuring with equal blocks. It has no ruler and no centimetres or metres yet.

**What we can do better.**
- Objects that do not start at zero, from the first ruler level. This is the part the evidence supports. Do not leave it to a late level.
- A ruler the child drags, with leaf-sized unit tiles that snap along it. Use the tiles together with off-zero objects. Tiles under a zero-aligned object did not help in the study above.
- Metres and centimetres tied to the base-ten kit: 100 centimetres make a metre, as 100 drops make a frame.

### 4.7 Time and calendar

**What products do.** Duolingo Math has a clock tool where moving one hand makes the other respond [R]. Todo Math covers days, months and telling time [S]. Single-purpose clock apps mostly drill: one reviewer called a free version a drill with limited appeal, and another app was marked down for giving no teaching on how to read a clock (Common Sense Media) [S].

**Evidence.** Children aged 6 to 9 read analogue time much less well than digital time (Durham doctoral thesis) [S]. Whole hours come first, then half hours. Times to the minute stay hard for some of the oldest primary children [S]. In a sample of 725 Belgian children, errors came from both miscounting and misreading (Burny, Valcke & Desoete 2012) [S]. Mixing up the two hands is common [S].

**Integrated or skin.** Setting a geared clock is integrated. Picking one of three digital times under a clock picture is a skin. The current game's Clock Tower already has both: read tasks and set-the-hands tasks, up to five-minute times, plus one elapsed-time extension (`docs/CURRICULUM_COVERAGE.md`).

**What we can do better.**
- Keep the existing set-the-hands clock. Its hour hand already moves with the minutes (`hourAngle(h, m)` in `src/components/Clock.tsx`), which matters because hand confusion is the common error.
- Add times to the minute, and a.m. and p.m.
- Elapsed time as hops on a time line, the same action as subtraction by counting up.
- Calendar tasks from the existing Festival Planner, extended to months of the year and dates across months.
- Tamil words for morning, afternoon, days and months, with audio.

### 4.8 Money

**What products do.**
- SplashLearn lists 60 money games, built on US coins [R].
- Motion Math Pizza and Cupcake are shop simulations. The child compares supplier prices, totals bills and sets prices. The reviewer's favourite was Pizza, for mixing careful sums with creativity. Bill totalling there is fast and frantic [R].
- For rupees I found only small titles: one four-game app covering rupees and paise, last updated in 2021, and a free browser shopping game that includes rupees [S].

**Integrated or skin.** A shop where the sums decide what happens is integrated. Naming a coin is a skin.

**Complaints.** Wrong currency for India. Time pressure in the best sim. Separately, Prodigy was criticised for turning children into shoppers [R]. A money topic must not become a store.

**What we can do better.**
- Rupees, with the coins and notes children see.
- Making one amount in several ways. Giving change by counting up.
- Bills with two or three items, as the workbook's word problems do.
- A stall where the child serves garden friends. Nothing is bought for the child's own avatar.

### 4.9 Shapes and patterns

**What products do.** SplashLearn lists 129 geometry games, including sorting real-world shapes [R]. Moose Math includes geometry at kindergarten level [S]. DragonBox Numbers has puzzle levels where pieces fill a picture [R]. I found little review text on pattern games.

**Integrated or skin.** Building a shape from smaller shapes, or setting a rule and watching a pattern grow, is integrated. Naming a shape from four choices is a skin.

**What we can do better.**
- Tile paths and mosaics where shapes combine into other shapes. A hexagon is two trapezoids, three diamonds or six triangles.
- Mirror tasks on butterfly wings for symmetry.
- Pattern tasks where the child states the rule, not only the next item.

### 4.10 Fractions

**What products do.**
- **Cutting.** Slice Fractions is wordless. Its sequence runs from splitting groups into equal shares, to slicing shapes, to equivalent fractions, ordering, and subtracting from one whole [S].
- **Number line.** Motion Math Fractions asks the child to land a fraction on its place on a line by tilting the device. The reviewer said the speed adds a dexterity problem that fights the learning goal, and three misses reset progress [R].
- **Matching.** Duolingo Math matches written fractions to shaded shapes [R]. SplashLearn lists 186 fraction games, some with shading [R].

**Evidence.**
- A controlled study of the Motion Math game (122 fifth graders, 20 minutes a day for five days) reported about a 15% gain on a fractions test. The company commissioned it (Riconscente 2013, Games and Culture) [S].
- The research team behind Slice Fractions reports that third graders (aged 8 to 9) who played it learned as much as a teacher-led class, on fraction items from an international test. I found this only in the team's 2016 design paper, which cites their own 2015 study (Cyr, Riopel & Charland 2016, EDULEARN16 proceedings) [R].
- A number-line game lasting under 15 minutes improved fourth and fifth graders' sense of fraction size (Fazio, Kennedy & Siegler 2016, PLOS ONE) [C, R]. The session began with about three minutes of teaching on unit fractions. After each try, the game showed the right place and cut the line into labelled parts. A control group that practised without feedback did not improve. The samples were small (26 and 51 children). Testing was straight after play. Fraction arithmetic was not tested.
- A 2022 randomised trial of a similar game, played without teaching, found no transfer to wider fraction understanding or to fraction arithmetic in Grades 5 and 6. It found no effect at all in Grades 7 and 8. The authors conclude that such games can add to teaching but cannot replace it (Nuraydin, Stricker & Schneider 2022, Journal of Experimental Child Psychology 217) [C, S: title and search summaries only; the paper would not load]. The 2016 study above improved the sense of size. It did not show a gain in arithmetic either.

**Integrated or skin.** Cutting into equal parts and placing on a line are integrated. Choosing the fraction that names a shaded picture is a skin.

**Complaints.** Dexterity and speed demands. Paid content.

**What we can do better.**
- Check "equal" physically, by weighing the pieces.
- Use the hexagon for halves, thirds and sixths. Use jars and bars for quarters, fifths, eighths and tenths.
- Show a fraction as a level on a jar, which is a number line stood upright.
- Teach a fraction of a group (a third of 12 berries) by grouping. This links to division.
- Pair each game with a short spoken explanation, and show the right answer on the model after each try. The 2016 game did both. The 2022 trial suggests play alone does not transfer.

### 4.11 Data handling

**What products do.** SplashLearn lists 46 data games on picture graphs, bar graphs and line plots, including one where the child creates a bar graph [R, S]. A preschool app from a US public broadcaster lets children collect data and see it as a pictograph, bar graph or tally chart [S]. I found no primary-level product that links collecting, tallying, charting and reading in one flow.

**Integrated or skin.** Building the chart is integrated. Reading a finished chart through multiple choice is the skill the workbook tests, but on its own it is a quiz.

**What we can do better.**
- One flow: watch the garden, tally, build a pictograph, then a bar graph, then answer.
- Pictograph keys where one picture stands for 2, 5 or 10. This reuses the times tables.
- Spot the bar that does not match the table.

### 4.12 Word problems

**What products do.** Math Playground's Thinking Blocks has the child build a bar model for a word problem before solving it. It now reads problems aloud. One teacher reported quick gains with Grades 3 and 4 [S, single anecdote]. SplashLearn lists 97 word-problem games [R]. As far as the listings show, most other products present a sentence and answer choices.

**Evidence.** Teaching children to recognise problem types and represent them improves word-problem solving in trials from Grade 1 to Grade 4 (work by Fuchs, Jitendra and colleagues) [C]. In a Grade 1 trial with 391 children at risk of falling behind, both versions of this teaching beat the comparison groups. The version that also taught the language of the problems did best (Fuchs and colleagues 2021, Journal of Educational Psychology) [S]. One small trial meets US What Works Clearinghouse standards without reservations: 34 pupils in Grades 2 to 5, about half with learning disabilities, taught in small groups by graduate students over 17 to 20 lessons (Jitendra and colleagues 1998, Journal of Educational Research) [R].

**Limit.** In each of these, an adult taught the problem types, mostly to children who were struggling. None tests an app in which a child builds the model alone. The evidence supports the teaching idea. It does not yet support this way of delivering it.

**Integrated or skin.** Building the model is integrated. Sentence plus four options is a skin.

**Complaints.** English only. Contexts and names from other countries. Heavy reading load for a seven-year-old.

**What we can do better.**
- Every story in Tamil and English, read aloud, with a replay button.
- Local names, rupees and garden contexts.
- The child builds a strip model first. The number pad opens after.
- Teach problem types by action: join, take away, compare, equal groups, share.
- Have Buzzy name the problem type aloud and say why the strips fit the story. The trials used spoken teaching by an adult. Silent drag-and-drop is not what was tested. This is my inference.

### 4.13 Mock tests and competition practice

**What products do.** Indian olympiad apps offer chapter question banks and mock tests in exam pattern. Several have paid tiers. One gives basic hints free and sells the deeper hints [S]. Reviews are sparse.

**Evidence.** Retrieval practice works in classrooms, mostly shown with older students (Agarwal, Nunes & Blunt 2021; see 4.4) [C]. One review warns that it has little or even negative effect when learners cannot retrieve the answer and get no feedback [S]. A classroom retrieval programme reduced test anxiety in middle and high school students (Agarwal et al. 2014); I found no primary-age study [S].

**Integrated or skin.** A practice paper is a quiz by design. That is correct here: the real event is a paper. The design question is what happens around it.

**Complaints.** Paid tiers and paid hints [S]. I assume most mock tests run on a clock, as the real papers do, but the listings I saw did not say. That these apps do not teach after a wrong answer is my reading of the listings, not a tested fact.

**What we can do better.**
- Papers in the workbook's pattern: 50 questions, four options.
- No clock. Split a paper into short sittings that can be paused.
- After the paper, walk back through each miss with the matching hands-on game, then try a twin question.
- Write each wrong option to match a known mistake. The option chosen tells the app which mini-game to reopen.
- Printable papers with answer keys for families who want pencil-and-paper rehearsal.

## 5. Competition formats for young children in India

| Competition | Classes | Format | Source |
|---|---|---|---|
| SOF International Mathematics Olympiad, Level 1 | 1 to 4 | 35 multiple-choice questions, 40 marks. Four sections: Logical Reasoning 10, Mathematical Reasoning 10, Everyday Mathematics 10, Achievers 5 at 2 marks each. The questions, sections and marks are on the official page [C]. That page does not give the time or say the questions are multiple choice for these classes. Coaching sites say objective questions and one hour. | https://sofworld.org/node/1838 [R]; Vedantu, Physics Wallah [S] |
| CREST Mathematics Olympiad | 1 to 4 | 35 multiple-choice questions, 45 marks: Practical Mathematics 25 at 1 mark, Achievers 10 at 2 marks. 60 minutes. Online. English medium. Four options (a to d) in the official Class 1 sample paper. A parent or teacher may guide children up to Class 1. | https://www.crestolympiads.com/cmo ; official Class 1 sample paper [C, R] |
| North South Foundation Math Bee (US-based, Indian-American community; listed for comparison only) | Level 1 for Grades 1 to 2 or 1 to 3, depending on the document | No calculators. An older third-party summary describes two timed phases. | https://northsouth.org [S] |
| The workbook's own model papers | CAT 1 & 2 | 50 multiple-choice questions, four options, with answer keys (from the project brief). The organiser named on the workbook pages has no public format page that I could find. | Project brief |

**What the formats share (inference).**
- The two Indian olympiads and the workbook's papers are multiple choice. None asks for working. The workbook uses four options. The CREST sample paper does too [C]. I did not confirm the count for SOF.
- The time allowance is roughly one and a half to two minutes per question where it is stated.
- Sections on everyday mathematics and logical reasoning reward word problems, patterns and odd-one-out items, not only sums. The item types are my expectation; I did not read sample papers.
- A harder final section carries more marks. A calm app can mirror this as optional "challenge flowers" at the end of a paper, with no penalty for skipping.

## 6. Mechanic catalogue

Everything in this section is my proposal (inference), built on the evidence above. All mechanics are original to this bee-and-garden world. Each uses standard maths representations (base-ten grouping, number lines, arrays, bar models, clocks, rulers). Those are classroom tools, not anyone's product.

Rules that apply to every mechanic:
- Nothing is timed. No lives. Rewards only go up.
- Every drag has a tap-to-place alternative (already a recommendation in `design.md`).
- Every prompt is spoken in Tamil or English, with a replay button.
- A wrong move gets a gentle wobble and a spoken reason, then the child tries again.
- Each mechanic ends in the written form the workbook uses, so the skill carries to paper.

### The shared honey kit

One set of objects carries Chapters 1 to 5.

| Unit | Object | How it is made |
|---|---|---|
| 1 | a drop of honey in one cell | |
| 10 | a strip of ten cells | ten drops, sealed with wax |
| 100 | a frame | ten strips |
| 1,000 | a hive box | ten frames |
| 10,000 | a hive tower | ten boxes |

Two actions: **seal** (ten of one unit become one of the next) and **uncap** (one unit opens into ten of the unit below). Real hive boxes commonly hold ten frames, so the thousand is not a made-up container. That fact is general knowledge and I did not check it.

### Chapter 1. Numbers up to 10,000

#### 1A. Honey Store
- **Pitch.** Buzzy stocks the hive by packing drops into strips, frames and boxes until the store shows the number the Queen asked for.
- **Hands.** Drag drops into a strip. The tenth drop seals it. Drag units onto four shelves (boxes, frames, strips, drops). Tap a unit to uncap it.
- **Why the maths is the mechanic.** The number is what the child has built. Place value is the shelf. Expanded form is the four shelf labels read left to right. A zero is an empty shelf.
- **Easy to hard.** Two-digit numbers, then three, then four. Then numbers with zeros (3,047). Then the reverse: read a built store and choose or say its name. Then hear a number name and build it. Then "ten more", "a hundred less".
- **2D and 3D.** 2D: four shelves with flat icons. 3D option: a hive box that opens so frames slide in.

#### 1B. Hedgehog Hops
- **Pitch.** Hedgehog walks a long garden trail and reaches a hidden flower using big, medium, small and tiny hops.
- **Hands.** Tap one of four hop buttons (1,000, 100, 10, 1), forward or back. Or drag Hedgehog and release near a marker.
- **Why the maths is the mechanic.** Reaching 3,427 takes three big hops, four medium, two small and seven tiny. The hops are the digits. Before, after and between are single hops.
- **Easy to hard.** Trail to 100 with hops of 10 and 1. Then to 1,000. Then to 10,000. Then start from a number that is not zero. Then place three or four numbered flowers in ascending or descending order. Then ordinal tasks ("water the 7th flower").
- **2D and 3D.** 2D: a side-scrolling trail that zooms between scales. 3D option: the existing stepping-stone trail world with a camera that pulls back for big hops.

#### 1C. Squirrel's Scales
- **Pitch.** Squirrel weighs two honey stores, and the child sets a wooden sign to say which is greater before the scale tips.
- **Hands.** Turn a sign to <, > or =. Then tap "weigh". For ordering, drag three to five stores onto a shelf from least to greatest.
- **Why the maths is the mechanic.** The scale answers the comparison physically. The hint lights the biggest shelf where the two stores differ, which is the comparison rule.
- **Easy to hard.** Different number of digits. Then same thousands, different hundreds. Then differences only in the ones. Then numerals only, with the stores hidden until the child asks. Then ordering five numbers.
- **2D and 3D.** 2D: balance beam between two stacks. 3D option: a rope-and-pulley scale in the orchard.

### Chapter 2. Addition

#### 2A. Two Harvests
- **Pitch.** Two harvests arrive, and the child merges them on the shelves, sealing every full ten on the way.
- **Hands.** Drag both stores onto the shelves. When a shelf holds ten or more, drag ten of them together to seal, then carry the new unit up one shelf.
- **Why the maths is the mechanic.** Carrying is the act of sealing and moving up. The written column sum sits beside the shelves and fills in as the hands move.
- **Easy to hard.** No carrying. One carry. Two carries. Carry into a new thousand. Then the objects fade to outlines. Then only the written sum, with a "show me the honey" button.
- **2D and 3D.** 2D: shelves on the left, written sum on the right. 3D option: frames lifted between hive boxes.

#### 2B. Top-up Jars
- **Pitch.** Frog fills nectar jars to the brim and learns how much more makes a hundred or a thousand.
- **Hands.** Tap ladles of 1, 5, 10, 50 or 100 to pour into a marked jar. Pour one part-full jar into another and see what is left over.
- **Why the maths is the mechanic.** Filling to the brim is finding the complement. Pouring 68 and 47 together fills one jar and leaves 15, which is bridging through a hundred.
- **Easy to hard.** Complements to 10 (make-ten is already in the current game). Then to 20. Then to 100. Then to 1,000. Then adding two part-full jars. Then near-round numbers (add 298 by pouring 300 and taking 2 back).
- **2D and 3D.** 2D: jars with a side scale. 3D option: glass jars with liquid that rises.

#### 2C. Owl's Smudged Ledger
- **Pitch.** Honey has smudged some digits in Owl's sums, and the child restores them.
- **Hands.** Tap a smudge and pick a digit. Open the shelves to test an idea. Mark a wrong sum by tapping the column where it goes wrong.
- **Why the maths is the mechanic.** Finding a missing digit means reasoning about carries. Finding the faulty column means checking each place.
- **Easy to hard.** One missing digit in the answer. Then a missing digit in an addend. Then two smudges. Then spot the mistake in a finished sum. Then estimate first: which of three totals is sensible?
- **2D and 3D.** 2D: a ledger page. 3D option: none needed. This is a paper-like scene on purpose.

### Chapter 3. Subtraction

#### 3A. Honey Orders
- **Pitch.** Garden friends order honey, and the child hands over the exact amount, opening a bigger unit when a shelf runs short.
- **Hands.** Drag units from the shelves to the friend's basket. Tap a strip, frame or box to uncap it into ten.
- **Why the maths is the mechanic.** Borrowing is uncapping. Borrowing across a zero (502 − 347) needs two uncaps in a row, and the child sees why.
- **Easy to hard.** No borrowing. One borrow. Two borrows. Borrow across one zero. From a round thousand (1,000 − 386). Then fading to the written method, as in 2A.
- **2D and 3D.** 2D: shelves and a basket. 3D option: the market stall counter.

#### 3B. Frog's Gap
- **Pitch.** Frog hops between two lily pads, and the hops add up to the distance between two numbers.
- **Hands.** Tap hop sizes to travel from the smaller number to the larger. The hops stay drawn as arcs. Then total the arcs.
- **Why the maths is the mechanic.** Subtraction as difference is the length of the gap. Counting up is the method shopkeepers use for change, and it is reused for money and elapsed time.
- **Easy to hard.** Gaps within a hundred. Then across a hundred. Then to the next thousand. Then "how many more" stories. Then choose: is it easier to count up or to take away?
- **2D and 3D.** 2D: a river number line. 3D option: the existing river world with lily pads.

#### 3C. Story Strips
- **Pitch.** The child lays leaf strips to show what a story says, and only then works out the answer.
- **Hands.** Drag strips, stretch them, and drop number tags and a question tag onto them. Pick the sum that matches the picture. Then solve.
- **Why the maths is the mechanic.** Choosing the operation is the hard part of a word problem. The strip model makes that choice visible: two parts and a whole, a change, or a comparison.
- **Easy to hard.** Join and take-away stories. Then compare stories ("how many more"). Then equal-groups and sharing stories for Chapters 4 and 5. Then two-step stories. Then stories with a number that is not needed.
- **2D and 3D.** 2D: strips on a table with the story above. 3D option: none needed.

### Chapter 4. Multiplication

#### 4A. Comb Builder
- **Pitch.** The Queen asks for a comb of so many rows with so many cells in each, and the child pulls it into shape and fills it.
- **Hands.** Drag a corner handle to set rows and cells per row. Tap each row to fill it and hear the running total. Drag a wax line down the comb to split it in two.
- **Why the maths is the mechanic.** The comb is the product. Filling row by row is skip counting. The wax line shows that 6 rows of 7 is 6 rows of 5 plus 6 rows of 2.
- **Easy to hard.** Tables of 2, 5 and 10. Then 3 and 4. Then 6 to 9, built from known facts with the wax line. Then say the product before filling. Each fact met on three separate days lights a cell on a table chart that never loses a cell.
- **2D and 3D.** 2D: flat hex rows. 3D option: a tilted frame with bees walking the rows.

#### 4B. Many Combs
- **Pitch.** Rabbit has a fixed number of seeds and wants every tray shape that uses all of them.
- **Hands.** Drag a square seed tray wider or taller until the seed count matches. Tap "turn" to rotate a tray. Collect each new shape.
- **Why the maths is the mechanic.** Each tray is a factor pair. Turning a 3 by 8 tray gives 8 by 3 with the same seeds, which is why the order of factors does not matter.
- **Easy to hard.** 12 seeds, then 24, 36. Then numbers with one tray only. Then "which numbers of seeds can make a square tray?". Then missing-side puzzles that lead into division.
- **2D and 3D.** 2D: square grid trays (not hexagons; see Section 7). 3D option: raised flower beds.

#### 4C. Market Crates
- **Pitch.** Several crates each hold the same honey store, and the child finds the total by regrouping all of them at once.
- **Hands.** Stamp a store (say 236) into four crates. Tip the crates onto the shelves. Seal the tens as in 2A.
- **Why the maths is the mechanic.** Four of each unit, then regroup, is the written method for multiplying by one digit. The partial products appear beside the shelves as each shelf is dealt with.
- **Easy to hard.** Two-digit by one-digit with no regrouping. Then with regrouping. Then three-digit. Then four-digit by 2 or 3. Then the written method alone.
- **2D and 3D.** 2D: crates above the shelves. 3D option: crates on the market stall.

### Chapter 5. Division

#### 5A. Fair Feast
- **Pitch.** The friends sit down to eat, and the child shares the food so every plate has the same.
- **Hands.** Drag handfuls of 1, 2, 5 or 10 to each plate. Plates glow when they are equal. Leftovers go in a spare basket.
- **Why the maths is the mechanic.** Sharing equally is division. The basket is the remainder. With larger numbers the child shares boxes first, then uncaps what is left, which is long division.
- **Easy to hard.** Share up to 20 among 2 to 5 friends with nothing left. Then with leftovers. Then share strips and drops (84 among 4). Then frames (348 among 3). Then the written layout beside it.
- **2D and 3D.** 2D: plates around a table. 3D option: a picnic in the meadow.

#### 5B. Pack the Jars
- **Pitch.** Every jar holds the same number of drops, and the child finds how many jars the honey needs.
- **Hands.** Drag a group of drops into a jar until it is full. Or lay jar-sized steps back along a number line to zero.
- **Why the maths is the mechanic.** Making equal groups is the other meaning of division. A part-full last jar is the remainder, and the story decides what to do with it.
- **Easy to hard.** Small numbers, exact. Then with a remainder. Then stories where the remainder changes the answer ("how many jars are needed?" against "how many jars are full?"). Then two-digit jar sizes, removing ten jars at a time.
- **2D and 3D.** 2D: a row of jars. 3D option: shelves in the hive store.

#### 5C. Unbuild the Comb
- **Pitch.** A finished comb has a known number of cells and a known number of rows, and the child finds how long each row is.
- **Hands.** Drag the comb's width until the cell count matches the target. Flip a card to see the matching times fact.
- **Why the maths is the mechanic.** Division is finding the missing side of an array. Each solved comb shows its family of four facts.
- **Easy to hard.** Facts from the 2, 5 and 10 tables. Then all tables. Then one side is a two-digit number. Then check a division by rebuilding the comb.
- **2D and 3D.** 2D: the same comb view as 4A. 3D option: the same frame as 4A.

### Chapter 6. Measurements, shapes and patterns

This chapter is five topics. Three full mechanics follow, then two shorter ones for shapes and patterns.

#### 6A. Fence for the Flower Bed (length)
- **Pitch.** Rabbit needs a fence of an exact length, and the child measures and joins pieces to make it.
- **Hands.** Drag a ruler to an object. Snap leaf-length unit tiles along it. Drag fence pieces end to end.
- **Why the maths is the mechanic.** The fence fits only if the measuring is right. Objects that do not start at zero make the child count gaps, not marks.
- **Easy to hard.** Unit tiles only. Then tiles beside a ruler, with the object starting at 2 or 3 as often as at zero. Then the ruler alone, again with off-zero objects mixed in. Then metres and centimetres (100 centimetres seal into a metre). Then add and compare lengths. (Order changed at the claim check. In the ruler study, off-zero objects did the teaching. Tiles under zero-aligned objects alone did not.)
- **2D and 3D.** 2D: top-down bed with a ruler. 3D option: a garden bed viewed from above at a slant.

#### 6B. Owl's Timetable (time)
- **Pitch.** Owl plans the garden's day, and the child fits each event onto a day line so nothing clashes.
- **Hands.** Set the clock hands for a start time. Drag an event bar onto the day line. Stretch it to its length. Hop from start to end to find how long it lasts.
- **Why the maths is the mechanic.** The plan works only if times are read correctly and durations add up. Elapsed time is a gap on a line, as in 3B.
- **Easy to hard.** Hours and half hours. Then five-minute times. Then times to the minute. Then morning and afternoon. Then durations across the hour. Then calendar plans across days, weeks and months.
- **2D and 3D.** 2D: a clock above a day strip. 3D option: the existing clock town with a sun that moves.

#### 6C. Market Stall (money)
- **Pitch.** The child runs the honey stall, takes the right money and gives the right change.
- **Hands.** Drag play coins and notes onto a tray to make a price. Count up from the price to the amount given to make change. Drag items onto a bill and total it.
- **Why the maths is the mechanic.** The sale completes only when the amounts are right. Making one price in several ways is place value and addition with real stakes in the story.
- **Easy to hard.** Make amounts to ₹20 with coins. Then to ₹100 with notes. Then to ₹1,000. Then change. Then bills of two or three items. Then rupees and paise conversion if the workbook asks for it.
- **2D and 3D.** 2D: a counter with a money tray. 3D option: the stall in the town world.
- **Guard.** The stall is a maths scene. It never sells anything for the child's own garden or avatar.

#### 6D. Garden Tiles (shapes, short entry)
- **Pitch and hands.** The child paves paths by dragging and turning tiles to fill an outline, then counts sides and corners of what was made.
- **Why and how it grows.** Shapes are learnt by composing them. Starts with squares and triangles. Then hexagons from triangles and diamonds. Then mirror a half-pattern on a butterfly's wings for symmetry. Then match solid shapes to garden objects (a jar is a cylinder).
- **2D and 3D.** 2D for flat shapes. 3D is the natural view for solids.

#### 6E. Rule Vine (patterns, short entry)
- **Pitch and hands.** A vine grows flowers by a rule. The child sets a rule dial (for example "add 3" or "red, red, blue") and watches the vine grow to see if it matches.
- **Why and how it grows.** Stating the rule is the skill. Picking the next item is only a check of it. Starts with repeating colour patterns. Then growing number patterns. Then missing terms in the middle. Then two-step rules.
- **2D and 3D.** 2D: a vine along a fence. 3D option: none needed.

### Chapter 7. Fractions

#### 7A. Honey Cake Shares
- **Pitch.** The child cuts a honey cake so that every friend gets an equal piece, and the scales check it.
- **Hands.** Drag cut lines across a cake. Drop two pieces on a balance to test them. Tap pieces to give "2 of the 3 parts".
- **Why the maths is the mechanic.** A fraction needs equal parts. The balance refuses unequal cuts, so unequal pieces are never counted as fractions. A hexagon cake shows halves, thirds and sixths, and that three sixths cover the same as one half.
- **Easy to hard.** Halves and quarters of round and square cakes. Then thirds and sixths on the hexagon. Then name a shaded part. Then shade a named part. Then find two names for the same amount.
- **2D and 3D.** 2D: top-down cakes. 3D option: cakes on the picnic table.

#### 7B. Nectar Jar Levels
- **Pitch.** Penguin fills identical jars to marked levels and finds which holds more.
- **Hands.** Turn a dial to choose how many equal marks a jar has. Drag the nectar level to a mark. Place two jars side by side.
- **Why the maths is the mechanic.** The level is the fraction's size. Comparing levels is comparing fractions. The jar's side is a number line from 0 to 1.
- **Easy to hard.** Same denominator. Then unit fractions (more marks means smaller steps). Then same numerator. Then halves against quarters and eighths. Then more than one jar (one and a half).
- **2D and 3D.** 2D: jars with side scales. 3D option: glass jars, as in 2B.

#### 7C. Share the Bunch
- **Pitch.** Squirrel gives a fraction of a bunch of berries to a friend.
- **Hands.** Drag reed dividers into a row of berries to make equal groups. Tap the groups to give away.
- **Why the maths is the mechanic.** A third of 12 means three equal groups, take one. The child performs the division that the fraction names.
- **Easy to hard.** Half and quarter of small sets. Then thirds and fifths. Then two thirds, three quarters. Then stories with rupees and lengths.
- **2D and 3D.** 2D: berries in a row. 3D option: a branch in the orchard.

### Chapter 8. Data handling

#### 8A. Garden Watch
- **Pitch.** Visitors come to the flowers, and the child keeps count with tally marks.
- **Hands.** Tap a visitor to send it to its column. Each tap draws a stroke. The child swipes across four strokes to make the fifth.
- **Why the maths is the mechanic.** The child makes the data. Bundles of five are built by hand, and totals are read by counting in fives.
- **Easy to hard.** Two kinds of visitor, small counts. Then four kinds. Then read a finished tally. Then turn a tally into numbers and back. The scene moves at the child's pace: the next visitor comes only after a tap.
- **2D and 3D.** 2D: a flower bed above a tally board. 3D option: the meadow, with a fixed camera.

#### 8B. Picture Wall
- **Pitch.** The child turns the tally into a picture chart, and chooses what one picture stands for so it fits the wall.
- **Hands.** Stamp pictures into rows. Turn a key dial (one picture means 1, 2, 5 or 10). Drag a bracket between two rows to see the difference.
- **Why the maths is the mechanic.** Choosing and using the key is the idea behind a pictograph. Reading a row is a times-table fact. Half a picture is half the key.
- **Easy to hard.** Key of 1. Then 2. Then 5 and 10. Then half pictures. Then questions: most, least, how many more, how many altogether.
- **2D and 3D.** 2D: a wall chart. 3D option: none needed.

#### 8C. Sunflower Bars
- **Pitch.** Sunflowers grow to show the numbers in a table, and the child sets each height against a scale.
- **Hands.** Drag each flower's top up to its value. Tap a flower that does not match the table. Change the scale step.
- **Why the maths is the mechanic.** Building bars to scale is reading the axis. Finding the wrong bar is checking a chart against its data.
- **Easy to hard.** Scale in ones. Then twos, fives, tens. Then values between grid lines. Then read-only charts with questions in competition style.
- **2D and 3D.** 2D: a planter with a ruled back wall. 3D option: a real row of sunflowers.

### Across chapters

#### X1. Owl's Practice Paper
- **Pitch.** Owl sets a paper in the competition's pattern, and afterwards walks the child back through every miss with the matching hands-on game.
- **Hands.** Tap one of four options. Flag a question to come back to. Stop after any ten questions and resume another day.
- **Why the maths is the mechanic.** The paper itself is plain practice. The learning is in the walk-back. Each wrong option is written to match one known mistake, so the choice tells the app which game to reopen. Then a twin question checks the fix.
- **Easy to hard.** Ten-question chapter papers. Then 25 mixed. Then a full 50. Then optional challenge items at the end.
- **Rewards.** A pressed flower for finishing. Another for each miss put right. Nothing for speed. Nothing is lost.
- **2D and 3D.** 2D only. It should look like paper, because the real event is paper.

## 7. Where honeycomb helps and where it does not

All of this is my own analysis.

**Helps.**
- **Rows of ten.** A strip of ten cells, ten strips to a frame. Place value reads off the rows.
- **Equal rows.** "6 rows of 7" works on a comb. Splitting every row at the same point shows the split of a product.
- **Halves, thirds and sixths.** A hexagon divides cleanly into 2, 3 or 6 equal parts.
- **Shapes and patterns.** Hexagons tile. Rings around a cell grow by six each time, which is a ready growing pattern.
- **Pictures in a chart.** A cell is a natural picture unit.

**Does not help.**
- **Turning an array.** Neighbouring hex rows are offset by half a cell. Columns zigzag. A 3 by 8 comb turned on its side is not an 8 by 3 comb. Use square seed trays when the lesson is that order does not matter (4B).
- **Counting columns.** Never ask a child to count "columns" in a comb.
- **Written sums.** Column methods need a square grid.
- **Quarters, fifths, eighths, tenths.** A hexagon gives awkward-looking quarters and no simple fifths, eighths or tenths. Use jars and bars.
- **Number lines.** These are straight. Use the trail and the river.

**Rule.** Use the comb where its rows carry the meaning. Switch to square trays, jars or lines when they fit the idea better. Do not bend the idea to fit the hexagon.

## 8. Gaps this app can own

Evidence first, then the inference.

1. **Free, offline, uncapped.** Competing products cap free play (five challenges a day in one, two games a day in another) or need a subscription [C]. India-store prices I saw run from ₹95 a month to ₹5,300 a year [R, S]. Number Garden is already offline with no payments.
2. **No adverts and no selling to children.** One large competitor was the subject of a complaint over membership adverts in play [R]. Free web game sites carry adverts [S].
3. **Tamil and English with audio.** Tamil is not wholly unserved: one school platform lists Tamil for India [R], and one practice app claims 17 languages including Tamil [S]. The India listing of a leading home app is English only [R]. I found no hands-on, offline, home maths game in Tamil. Searches in Tamil returned Tamil-language learning apps, not maths games [S].
4. **Calm competition practice.** Olympiad apps are question banks and mock tests with paid tiers [S]. None that I found describes teaching after a miss. Untimed papers with a walk-back are open ground.
5. **Hands-on cover of the neglected chapters.** Division, length with a ruler, money in rupees and data handling are mostly tap-the-answer elsewhere (Section 4).
6. **Explaining feedback.** The app review found the largest gains in apps that combined explaining feedback, praise and a levelled path (Outhwaite et al. 2023, eight apps). It could not isolate explaining feedback. Reviewers fault well-known apps for giving none [R].
7. **Printable papers and worksheets.** Generated on the device from the same question templates, in both languages, with answer keys, from the parent area. Families who want timed rehearsal can do it on paper with their own clock. The app stays untimed.
8. **One world, one kit.** Large catalogues offer hundreds of unrelated mini-games. A single honey kit that carries from place value to long division is easier to learn and cheaper to build.
9. **No data collected.** Already true. Keep it.

## 9. Designs to stay away from

These belong to other products. Do not echo them in look, role or name.

- Number creatures that swallow or merge into each other.
- Block-people whose bodies are made of counted cubes.
- Slicing ice or other blocks to clear a path for a walking animal.
- A ball or star bounced onto a number line by tilting the device.
- A penguin that walks across the screen when a wordless puzzle is solved. Number Garden has a penguin friend. Keep that penguin a story character in its own ice world, never the "puzzle solved" walker.
- Wizard battles where answering a question casts a spell.
- Rock-band avatars and speed leaderboards.
- The product names used in this note.

Standard classroom tools are free to use: base-ten grouping, number lines, arrays, bar models, fraction circles and bars, clocks, rulers, tally marks, pictographs, bar graphs.

## 10. Design rules that follow from this note

1. **Swap test.** If the maths in a mini-game could be replaced by a spelling question and the game would still work, redesign it. This is a design heuristic backed by one small study with children and contradicted by one with adults. Use it. Do not present it as proven.
2. **One kit.** Use the honey kit (drop, strip, frame, box) for place value, all four operations, and unit conversions.
3. **Hands, then symbols.** Regrouping is a hand action first. The written method appears beside it. Then the objects fade. Every mini-game ends with items in the written form alone, because objects help memory more than they help transfer.
4. **Both directions.** Every trade can be done and undone (seal and uncap).
5. **No clocks on the child.** No countdowns, speed scores or races, including in practice papers. The app works towards fluency through untimed recall spaced over days. This is a value choice. The evidence does not show that untimed practice builds speed as well as timed practice does. Tell parents so, and point families who want a clock to the printable papers.
6. **Explain every miss.** A wrong answer reopens the matching hands-on model with a spoken reason. Never only "try again". Keep the praise and the levelled path as well. The evidence is for the three together, not for explanation alone.
7. **Meaningful wrong options.** In multiple-choice items, each wrong option matches one known mistake and maps to one mini-game.
8. **Model before answer.** In word problems the child builds the strip model before the number pad opens, at least in the learning stage. Buzzy names the problem type and says why the strips fit, because the trials behind this rule used spoken teaching by an adult.
9. **Build before read.** In data handling the child builds the chart before answering questions about one.
10. **Equal parts are checked.** Fraction cuts are tested by weighing. Use levels on a jar as well as shaded shapes.
11. **Right shape for the idea.** Hex rows for tens and equal rows. Square trays for turning arrays. Jars and bars for most fractions.
12. **No dexterity tax.** No tilting, catching or fast tapping. Tap-to-place is always available.
13. **Short early wins.** No waiting screens and no long non-maths chores between maths moments.
14. **Bilingual by rule.** Tamil number names are generated by rule and checked by a native speaker. Stories use local names, rupees and garden settings.
15. **The stall is not a shop.** Money scenes are maths. Nothing is sold to the child.
16. **Paper is welcome.** Offer printable papers and worksheets from the parent area. Any timed rehearsal happens on paper, by the family's choice.
17. **Everything stays free and offline.** No caps, no accounts, no network.
18. **Originality.** Follow the stay-away list in Section 9.
19. **Off-zero rulers from the start.** Ruler tasks include objects that do not start at zero from the first ruler level. Unit tiles go with those tasks, not before them. (Added at the claim check.)

## 11. What I could not verify

- I did not install or play any of these products. Every description comes from reviews, store listings, vendor pages or papers.
- The page-reading tool summarises pages. I may have missed detail on pages marked [R].
- Habgood & Ainsworth: the seven-times figure is now confirmed from the abstract. Nobody on this project has read the full results. The exact ages of the children tested are not confirmed; a later paper describes them as 7 to 9.
- Thomson & Wright 2024: I read only the blog introduction. I do not know their conclusions on timing or leaderboards.
- Moyer-Packenham & Westenskow 2013: the effect size is as quoted by a later paper. Sources disagree on how many studies were pooled. The 2013 paper itself could not be opened at the claim check either.
- Mindspark: confirmed at the claim check from the published abstract. It gives 0.37 standard deviations in maths over about 4.5 months, for middle-school pupils. The full paper was not read.
- Slice Fractions and Motion Math studies: read from abstracts and summaries only. The Motion Math study was commissioned by the company. Press summaries do not say whether its 15% is a relative gain or percentage points. The Slice Fractions result comes from the game's own research team, and the original 2015 study was not found.
- Nuraydin, Stricker & Schneider 2022: the paper would not load. What is said here rests on its title and on search summaries.
- Agarwal, Nunes & Blunt 2021: how many of the 50 experiments were in primary schools or in maths.
- Fyfe et al. 2014 and Kokkonen & Schalk: checked from abstracts and search summaries, not full text.
- Whether untimed, spaced recall alone brings a child to competition speed. I found no study that tests this.
- Whether a child building a strip model alone in an app gains what children gained from adult-led schema teaching.
- Whether Motion Math titles are still on sale. A shutdown page appeared in search results; I did not read it.
- SOF: the official page I read gave no duration for Classes 1 to 4. Sixty minutes comes from coaching sites. Patterns can change by year.
- The competition behind the workbook: I found no public page for its rounds, timing or marking. The 50-question, four-option pattern comes from the project brief.
- Matific: whether its Tamil version covers all content, and whether it works offline.
- The practice app said to support Tamil among 17 languages: its store page did not load for me.
- Any maths game for pupils from the Tamil Nadu government. My searches found none, which is not proof.
- Khan Academy Kids: coverage of multiplication and fractions.
- BYJU'S Math Companion: I found nothing specific.
- Zearn and Mathletics: no independent reports of what children dislike. Mathletics points are user anecdotes.
- Times Tables Rock Stars, Numberblocks and Wuzzit Trouble: my descriptions of how they play are general knowledge, not taken from the pages I read.
- Whether Indian olympiad practice apps time their mock tests.
- All prices and free-tier limits. They vary by country and date.
- That real hive boxes commonly hold ten frames. This is general knowledge.
- The Tamil number-name irregularities and any Tamil maths vocabulary. These need a native speaker and the state textbook.
- Whether pictures of rupee coins and notes may be drawn in a game. Use clearly stylised play money and get this checked.
- Whether the Android shell can print or save a PDF offline. Check against `docs/research/shell.md`.
- My statements that division, length, money and data are "thin" in other products are impressions from listings, not counts.

## 12. Sources

Research and reviews of evidence
- Habgood & Ainsworth 2011, Journal of the Learning Sciences 20(2), 169-206: https://nottingham-repository.worktribe.com/output/23577510 ; news account: https://www.kqed.org/mindshift/20765/whats-the-secret-sauce-to-a-great-educational-game
- Nidd & Muldner 2019, Proceedings of the Annual Meeting of the Cognitive Science Society 41 (contrary result with adults): https://escholarship.org/uc/item/8453p0gf
- Outhwaite, Early, Herodotou & Van Herwegen 2023, British Journal of Educational Technology 54(5): https://doi.org/10.1111/bjet.13339 ; open copy: https://discovery.ucl.ac.uk/10170561/1/Outhwaite%20et%20al.%202023.pdf
- Moyer-Packenham & Westenskow 2013, International Journal of Virtual and Personal Learning Environments 4(3), 35-50 (no open copy found); 2016 follow-up: https://digitalcommons.usu.edu/teal_facpub/2399 ; 2014 paper by the same group that quotes 0.34: https://hipatiapress.com/hpjournals/index.php/redimat/article/view/850
- Carbonneau, Marley & Selig 2013, Journal of Educational Psychology 105(2), 380-400 (physical manipulatives): https://eric.ed.gov/?id=EJ1007941
- Fyfe, McNeil, Son & Goldstone 2014, Educational Psychology Review: https://www.doi.org/10.1007/S10648-014-9249-3 ; later critique (Kokkonen & Schalk, Educational Psychology Review 33, 797-821): https://link.springer.com/article/10.1007/s10648-020-09581-7
- Barmby, Harries, Higgins & Suggate 2009, Educational Studies in Mathematics: https://dro.dur.ac.uk/5458 ; Harries & Barmby 2007: https://durham-repository.worktribe.com/OutputFile/1557194 ; Bolden et al. 2015: https://dro.dur.ac.uk/14226
- Pope & Mangram 2015, International Journal of Serious Games: https://journal.seriousgamessociety.org/index.php/IJSG/article/view/88
- Riconscente 2013, Games and Culture: https://docs.edtechhub.org/lib/XCA5SYZ5 ; background: https://joanganzcooneycenter.org/2011/12/21/but-are-they-really-learning/
- Cyr, Riopel & Charland 2016, EDULEARN16 proceedings (design paper for Slice Fractions; reports the team's 2015 study second-hand): https://library.iated.org/view/CYR2016GAM
- Fazio, Kennedy & Siegler 2016, PLOS ONE: https://pmc.ncbi.nlm.nih.gov/articles/PMC5074569
- Nuraydin, Stricker & Schneider 2022, Journal of Experimental Child Psychology 217, 105353: https://www.uni-trier.de/fileadmin/fb1/prof/PSY/PAE/Team/Schneider/NuraydinEtAl2022_FractionGame.pdf ; record: https://www.rlp-forschung.de/public/publications/151377
- Siegler & Ramani 2009: https://www.cmu.edu/dietrich/psychology/cs/research-teaching/docs/SieglerBoardGamesCDPerp2009.pdf
- Kwon, Congdon, Ping & Levine 2024, Journal of Intelligence: https://www.mdpi.com/2079-3200/12/7/62
- Clock reading: https://etheses.durham.ac.uk/id/eprint/6561 ; https://openaccess.city.ac.uk/id/eprint/24045/8/786-Article%20Text-4802-1-10-20191106.pdf
- Word-problem schema teaching: https://pmc.ncbi.nlm.nih.gov/articles/PMC3105905/ (not re-read) ; Fuchs and colleagues 2021, Journal of Educational Psychology: https://pmc.ncbi.nlm.nih.gov/articles/PMC7989819 ; Jitendra and colleagues 1998, Journal of Educational Research, as reviewed by the What Works Clearinghouse: https://ies.ed.gov/ncee/WWC/Study/74213
- Agarwal, Nunes & Blunt 2021, Educational Psychology Review 33, 1409-1453: https://link.springer.com/10.1007/s10648-021-09595-9 ; authors' summary: https://www.retrievalpractice.org/review
- Timed practice and anxiety: Maki, Zaslofsky, Codding & Woods 2024, Journal of School Psychology 106, 101316, as reported at https://www.edweek.org/teaching-learning/do-timed-tasks-really-worsen-math-anxiety/2024/08 ; https://hechingerreport.org/proof-points-do-math-drills-help-children-learn/ ; US practice guide (2021): https://ies.ed.gov/ncee/wwc/PracticeGuide/26 ; https://www.cambridgemaths.org/Images/espresso_1_learning_and_assessing_times_tables.pdf
- Thomson & Wright 2024, DECP Debate 189: https://blog.soton.ac.uk/edpsych/?p=1410
- Muralidharan, Singh & Ganimian 2019, American Economic Review 109(4): https://www.aeaweb.org/doi/10.1257/aer.20171112
- Matific in Uruguay: https://oecd-opsi.org/wp-content/uploads/2024/06/uruguay-htht-mathematics-impact-evaluation-report-1208.docx.pdf
- ST Math: https://www.wested.org/resources/stmathevaluation2014 ; https://ies.ed.gov/ncee/WWC/Study/80703

Product reviews and listings
- Kahoot! Big Numbers: https://www.commonsensemedia.org/app-reviews/kahoot-big-numbers-dragonbox
- Kahoot! Numbers: https://www.commonsensemedia.org/app-reviews/kahoot-numbers-by-dragonbox
- Kahoot! Multiplication: https://www.commonsensemedia.org/app-reviews/kahoot-multiplication-games
- Prodigy: https://fairplayforkids.org/?p=26304 ; https://www.nepc.colorado.edu/sites/default/files/publications/Newsletter%20prodigy.pdf
- SplashLearn: https://www.splashlearn.com/math-games
- MathTango: https://www.commonsensemedia.org/app-reviews/mathtango
- Duolingo Math: https://blog.duolingo.com/duolingo-launches-math-app/
- Motion Math: https://www.edsurge.com/news/2015-10-23-motion-math-the-definitive-review
- Todo Math: https://apps.apple.com/app/todo-math/id666465255
- Monster Math: https://apps.apple.com/app/id931943412
- Cuemath (India listing): https://apps.apple.com/in/app/id1469210554
- Matific languages: https://www.matific.com/gb/en-gb/home/why-matific/multilingual
- Zearn: https://edreports.org/reports/detail/zearn-2018/second-grade/gateway-two
- Montessori apps: https://www.commonsensemedia.org/app-reviews/montessori-math-add-subtract-large-numbers ; https://www.commonsense.org/education/reviews/montessori-math-city
- Moose Math: https://www.commonsensemedia.org/app-reviews/moose-math-by-duck-duck-moose
- Numberblocks World: https://apps.apple.com/app/id1520827387
- Thinking Blocks: https://www.mathplayground.com/thinkingblocks.html ; https://www.commonsensemedia.org/website-reviews/thinking-blocks
- Sumdog: https://learn.sumdog.com/en-gb/about-us/evidence-and-impact/scotland-efficacy-study/interim-report
- Mathletics user reviews: https://fi.trustpilot.com/review/mathletics.com
- BYJU'S reporting: https://scroll.in/article/1039797/worst-decision-of-my-life-byjus-accused-of-driving-parents-into-debt-with-predatory-practices ; https://www.context.news/money-power-people/loss-after-loss-indian-parents-say-byjus-pushed-them-into-debt
- Olympiad practice apps: https://play.google.com/store/apps/details?id=com.sof.revise ; https://apps.apple.com/ca/app/mathchamp-competition-prep/id6759938418
- Tamil-capable practice app: https://play.google.com/store/apps/details?id=com.mathkins.app
- Rupee money games: https://apkcombo.com/money-game/com.Vikalp.MoneyGame/ ; https://www.mathmammoth.com/practice/shopping-game
- Clock apps: https://www.commonsensemedia.org/app-reviews/interactive-telling-time ; https://www.commonsensemedia.org/app-reviews/teach-me-time
- Data apps: https://www.splashlearn.com/math/data-handling-games-for-3rd-graders ; https://apps.apple.com/app/id1609460161

Competitions
- SOF IMO pattern: https://sofworld.org/node/1838 ; https://vedantu.com/olympiad/imo-exam-pattern
- CREST Mathematics Olympiad: https://www.crestolympiads.com/cmo ; Class 1 sample paper: https://www.crestolympiads.com/assets/samplepapers/CMO-Sample-Paper-for-Class-1.pdf
- North South Foundation Math Bee: https://northsouth.org/public/USContests/OnlineMath

## Claim check

Added 27 December 2026 by a second researcher working as a sceptical fact-checker.

**What I did.** I picked the 12 factual claims in this note that most affect design decisions. I tried to refute each one. I looked for the original source, for studies that disagree, for wrong authors or years, and for conclusions stated more strongly than the source allows. Then I corrected the note in place. Changed passages carry the mark [C].

**How I checked.** Web searches and a page-reading tool. I read two papers in full text (Outhwaite et al. 2023; Nidd & Muldner 2019) and one official sample paper (CREST Class 1). Several publisher pages refused to load: Habgood & Ainsworth, Nuraydin et al., Kokkonen & Schalk, and Agarwal et al. For those I relied on the abstract as shown in search results, and I say so below.

**Result.** 6 VERIFIED, 6 PARTLY, 0 UNVERIFIED. No recommendation collapsed. Four were reworded: timing, explaining feedback, rulers and word problems. One design rule was added (rule 19).

### The 12 claims

1. **Games with the maths built into the action teach more, and children choose them for far longer (Habgood & Ainsworth 2011). Section 2.1.**
   - Verdict: **VERIFIED**, from the abstract. The full paper would not load.
   - Found: 58 children played one version for two hours with teacher support, and the integrated version taught more. In a second study 16 children with a free choice spent about seven times longer on it. The first draft doubted the seven-times figure. It is in the abstract.
   - Against: the samples are small. A 2019 study with 58 university students found the reverse for learning (Nidd & Muldner 2019, full text read). That study also points out that the original quiz version was less challenging to play, so the comparison was not clean.
   - Changed: added the sample sizes, the teacher support, and a "Limits" list with the contrary study. Summary point 1 and design rule 1 now call the swap test a heuristic, not a proven law.

2. **Learning gains go with a levelled path, explaining feedback and praise together (Outhwaite et al. 2023). Section 2.2.**
   - Verdict: **PARTLY**.
   - Confirmed: 23 apps, 15 of them practice-based, first three years of school, and the three-feature finding.
   - Differs: the feature finding rests on 8 of the 23 apps. Three of those had very large gains, and those three had all three features. "Gain" is before-to-after progress with no control group taken off. No app had explaining feedback without praise, so the two cannot be told apart. The children were 4 to 7, mostly in the United States and England.
   - Changed: rewrote summary point 2, the evidence paragraph, gap 6 and design rule 6. The rule still says to explain every miss, and now also says to keep praise and levelling, since the evidence is for the three together.

3. **Virtual manipulatives have a moderate effect of about 0.34 (Moyer-Packenham & Westenskow 2013). Section 2.2.**
   - Verdict: **PARTLY**.
   - Confirmed: the paper exists, and a moderate effect is reported again in the authors' 2016 update (46 studies).
   - Differs: I could find 0.34 only in a 2014 paper by the same group (search summary). I could not open the 2013 paper. The link the note gave for it (ERIC EJ1007941) is a different paper: Carbonneau, Marley & Selig 2013, on physical manipulatives.
   - Changed: fixed the source link. Added the Carbonneau result under its right name: 55 studies, small to moderate gains, and only small gains for transfer and problem solving. Design rule 3 now requires written-form items at the end of every mini-game for that reason.

4. **Concrete-then-symbols is a reviewed method, and a later paper questions how far it generalises (Fyfe et al. 2014). Section 2.2.**
   - Verdict: **VERIFIED**, from abstracts and search summaries.
   - Found: Fyfe, McNeil, Son & Goldstone 2014, Educational Psychology Review 26, 9-25. The critique is Kokkonen & Schalk, published online in 2020 and in volume 33 in 2021. It is a conceptual analysis across maths and three sciences, not a trial.
   - Changed: named the critique and its type. Noted that I found no pooled effect size for fading.

5. **A Prodigy session showed 16 membership adverts and 4 maths problems in 19 minutes (Fairplay). Section 3.**
   - Verdict: **VERIFIED**.
   - Found: the figures are on the campaign group's page and in press reports of its 2021 complaint. It was one session played by the group itself, on the home version. The version teachers see has no membership adverts.
   - Changed: the table row now says who counted and which version.

6. **Free tiers are capped: five challenges a day in Kahoot! Multiplication, two games a day on SplashLearn's web games. Sections 3 and 8.**
   - Verdict: **VERIFIED**.
   - Found: both figures are on the pages cited (the Common Sense Media review and SplashLearn's own games page). Limits like these change often.
   - Changed: marked [C]. Added that the Kahoot! prompt is to subscribe or come back tomorrow.

7. **The evidence on timing is split: a US review rates timed practice as strongly supported, and one study found no anxiety difference between timed and untimed tasks. Section 4.4.**
   - Verdict: **PARTLY**. Both halves were overstated.
   - Differs, first half: the review is a 2021 practice guide for pupils who struggle with maths, in extra-help sessions. It recommends timed activities, not timed tests. The rating of strong rests on 27 studies.
   - Differs, second half: in Maki et al. 2024 both conditions were timed. The study compared telling children about the time limit with not telling them. It does not compare timed with untimed work.
   - Also found: the one head-to-head trial the Hechinger article describes favoured speed practice over untimed games (Fuchs and colleagues 2013, struggling first graders, 16 weeks). I found no experiment showing that timing causes anxiety, and none showing that untimed practice builds fluency as well.
   - Changed: rewrote the timing bullet, summary point 4, the first "do better" bullet in 4.4 and design rule 5. The no-clock rule stays, because it is a binding project value. It is now described as a value choice with a possible cost in speed, not as the evidence-backed route.

8. **A review of 50 classroom experiments found mostly medium or large benefits from retrieval practice (Agarwal, Nunes & Blunt 2021). Sections 4.4 and 4.13.**
   - Verdict: **VERIFIED**.
   - Found: 50 experiments, 49 effect sizes, about 5,400 students, 57% medium or large.
   - Limits: the studies run from primary school to medical school, and a press summary puts most in secondary schools and universities. Only 3 of 50 were outside the United States and Western Europe. I could not get a count of primary or maths studies.
   - Changed: replaced "mostly" with the 57% figure and added the limits.

9. **Lining up unit pieces against a ruler helps children measure (Kwon, Congdon, Ping & Levine 2024). Section 4.6.**
   - Verdict: **PARTLY**. One point was the wrong way round.
   - Confirmed: children count marks or read off the end number, and off-zero objects expose this.
   - Differs: in the study, 120 second graders improved only when training used objects that did not start at zero. Unit chips under a zero-aligned object did not help alone. Chips plus off-zero objects may be best, on an exploratory analysis. The national test figure (37% of eighth graders wrong) is real but comes from 1980s data.
   - Changed: rewrote the evidence, reordered the "do better" list, changed the level order of mechanic 6A so off-zero objects come in at the first ruler level, and added design rule 19.

10. **A short number-line game improves the sense of fraction size, but play alone does not transfer to fraction arithmetic (Fazio et al. 2016; Nuraydin et al. 2022). Section 4.10.**
    - Verdict: **PARTLY**.
    - Confirmed: Fazio, Kennedy & Siegler 2016 found gains in fourth and fifth graders after a session of under 15 minutes.
    - Differs: that session included about three minutes of teaching and feedback that showed the right place. The samples were 26 and 51 children, tested straight after play. Arithmetic was not tested, so the note's line that the earlier work "did show benefits" needed narrowing to the sense of size. The 2022 trial is by Nuraydin, Stricker & Schneider. Its title reports no transfer to fraction understanding or arithmetic. I could not load the paper, so its details rest on search summaries.
    - Changed: rewrote both bullets and the last "do better" bullet. The recommendation to pair each fraction game with a spoken explanation stands, and now also asks for feedback that shows the right answer on the model.

11. **Teaching problem types and models improves word-problem solving from Grade 1 to Grade 4. Section 4.12.**
    - Verdict: **PARTLY**.
    - Confirmed: a Grade 1 trial with 391 at-risk children found both versions of the teaching beat the comparison groups, and the version with language teaching did best (search summary of the abstract). One trial meets What Works Clearinghouse standards without reservations (Jitendra and colleagues 1998).
    - Differs: that clearinghouse trial had 34 pupils. In every trial an adult taught the problem types, mostly to struggling children. None tests a child building a model alone in an app.
    - Changed: added the trial details and a "Limit" line. Added a "do better" bullet and extended design rule 8 so Buzzy names the problem type and explains the fit aloud.

12. **The two Indian olympiads for Classes 1 to 4 have 35 questions in about an hour. Section 5.**
    - Verdict: **VERIFIED**, with two details still from secondary sources.
    - Found: SOF's official page gives 35 questions and 40 marks in four sections. CREST's official sample paper gives 35 questions and 45 marks, 60 minutes, and four options per question. CREST lets a parent or teacher guide children up to Class 1.
    - Still secondary: SOF's one-hour time and its number of options for these classes. Coaching sites give them; the official page I read does not.
    - Changed: upgraded the CREST row from snippet to read, added the option count and the adult-guidance rule, and tightened the SOF row.

### Other fixes made while checking

These were not among the 12, but I met them on the way.

- **Mindspark.** The published abstract gives 0.37 standard deviations in maths over about 4.5 months, for middle-school pupils. The table row and Section 11 now say so.
- **Slice Fractions.** The link cited is a 2016 design paper by the game's own research team. It reports their 2015 study second-hand: players learned as much as a teacher-led class. I could not find the 2015 study. Reworded in the table and in 4.10.
- **Times Tables Rock Stars.** The critique does say there are no formal studies of the product. One search for an independent trial found none. Left as it was, with that note added.
- **Linear board games.** The 2009 study was with preschoolers and the numbers 1 to 10. Added that limit in 4.2.
- **Motion Math study.** Sample and dose match press summaries. Those summaries do not say whether 15% is a relative gain or percentage points. Noted in Section 11.

### What I could not verify in this check

- The full text of Habgood & Ainsworth 2011, including the exact ages of the children tested and how large the learning difference was.
- The 0.34 figure in the 2013 virtual-manipulatives paper itself.
- The detailed results of Nuraydin, Stricker & Schneider 2022.
- How many of the 50 retrieval-practice experiments were in primary schools or in maths.
- The time allowed and the number of options in SOF papers for Classes 1 to 4, from an official source.
- Any study that tests untimed spaced recall against timed drill for times tables in a home app.
- Claims in this note outside the 12. I did not re-check the product descriptions marked [S], the prices, or the Tamil-language points.
