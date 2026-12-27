# Learning science for maths games, ages 6 to 9

Research note for extending Number Garden to the "MathBee Advance Level, CAT 1 & 2" workbook: numbers to 10,000, the four operations, measurement, fractions, data handling and mixed multiple-choice papers. Written 27 December 2026.

This note extends `docs/research/design.md`. That note covers what award-winning, ethical children's apps do: the core loop, rewards, audio, game feel and accessibility. This note covers what research says about how children aged 6 to 9 learn this maths, and what a game mechanic has to make the child do for the learning to happen. I changed no code.

## How to read this note

- **Evidence** paragraphs report what studies found. **Inference** paragraphs are my own reasoning from that evidence. They are labelled.
- Each citation carries a check tag:
  - **[R]** I fetched the paper, guide or article in this session and read the relevant text.
  - **[A]** I saw the abstract or the bibliographic record through a search result, not the full text.
  - **[S]** I saw it only as reported by a later paper, a news report or a summary page.
- **Fact-check pass.** A second researcher re-checked twelve key claims on 27 December 2026 against the papers, their abstracts or their full texts. Lines that begin "Fact-check:" were added in that pass. Other wording was corrected in place. The verdicts and the list of changes are in the last section, "Claim check".
- The binding values of the product are not up for debate here: calm, story-led, nothing timed, no ads, no data leaving the device, no dark patterns, rewards that only go up. Where the evidence pulls against one of these, I say so plainly and propose a way to stay inside the rule.

## Short version

1. Digital maths games and apps help, but modestly. Pooled effects sit between about 0.1 and 0.35 standard deviations. The design inside the game explains as much as the fact that it is a game.
2. The features most often linked to learning are few: feedback that explains, content ordered so each step builds on the last, and several sessions, not one. Involving an adult is promising, but that evidence is mixed. Most of this comes from comparing different studies, not from experiments that change one feature, and one key analysis rests on eight apps.
3. A mechanic teaches best when the maths is the move the child makes. In the one direct test, a quiz bolted onto an unrelated game taught less and children chose it far less. That test was small (58 and 16 children). Plain practice games with good feedback also work.
4. Children need a chain from objects to pictures to digits, with the links shown side by side. Objects alone do not teach place value. The number line is the one picture that carries across every chapter.
5. Facts become fast through strategy first, then many spaced, mixed retrievals with immediate correction. Speeded practice does build fluency in a few trials, by a small to moderate amount. Whether timed tests cause maths anxiety is not settled. The app can keep its no-timer rule, at some cost in fluency per minute.
6. Word problems should be taught by problem type with a bar model. Keyword tricks fail more often than they work.
7. At this age, show first and then let the child try. "Fail first, explain later" helps older learners. For Grades 2 to 5 the pooled result shows no such benefit and leans slightly towards teaching first.
8. Aim for roughly 80 to 90 percent first-try success. The famous 85 percent figure comes from machine-learning models, not children, but a study with children points the same way: children given higher success rates practised more and gained more. That study did not find that easier work lowered maths anxiety.
9. Tamil number words are more regular than English ones, with two traps at 90 and 900. Number facts are tied to the language they were learned in, so facts should be practised in the child's school language and concepts explained in whichever language the child understands best.

---

## 1. Do digital maths games work?

### Evidence

| Source | What was pooled | Result | Check |
|---|---|---|---|
| Clark, Tanner-Smith & Killingsworth 2016, *Review of Educational Research* 86(1), https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544 | Digital games, kindergarten to university, studies from 2000 to 2012. 57 studies of game versus no game; 20 studies of an improved game versus the standard game | Game versus no game: g = 0.33 (95% CI 0.19 to 0.48). Improved design versus standard design: g = 0.34 (0.17 to 0.51) | R |
| Wouters, van Nimwegen, van Oostendorp & van der Spek 2013, *Journal of Educational Psychology* 105(2) | Serious games versus conventional teaching, 77 comparisons, about 5,500 learners | Learning d = 0.29, retention d = 0.36. Motivation d = 0.26, not significant | A |
| Tokac, Novak & Thompson 2019, *Journal of Computer Assisted Learning* 35(3) | Maths video games versus traditional teaching, pre-school to Grade 12, 24 studies | d = 0.13 (p = .02), with effects that varied in size and direction | A |
| Byun & Joung 2018, *School Science and Mathematics* 118(3-4) | Game-based learning in school maths. 33 studies reviewed, 17 with usable statistics | I could not confirm the pooled effect size | A |
| Kim, Gilbert, Yu & Gale 2021, *AERA Open* 7 | Educational apps, pre-school to Grade 3, 36 studies, 285 effect sizes | +0.31 SD overall, similar for maths and literacy | A |
| Pellegrini, Lake, Neitzel & Slavin 2021, *AERA Open* 7, https://journals.sagepub.com/doi/10.1177/2332858420986211 | 87 rigorous studies of 66 primary maths programmes | Tutoring by a person was strongest: +0.20 overall (small group 0.30, one-to-one 0.19). Digital and traditional curricula adopted with little teacher training showed few positive effects | A |
| Outhwaite, Early, Herodotou & Van Herwegen 2023, CEPEO Working Paper 23-02, https://repec-cepeo.ucl.ac.uk/cepeow/cepeowp23-02.pdf | Systematic review: 50 studies of 77 maths apps in the first three years of school | Most studies favoured the app group. No pooled effect was calculated | A |
| Education Endowment Foundation trial of the onebillion maths apps, https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/onebillion-year-1-pupils-learning-maths-on-apps | Cluster randomised trial, 113 English schools, Year 1 pupils who were struggling | About three months of extra progress. Pupils on free school meals did worse than controls (minus two months), but that subgroup result is not secure | A |
| Muralidharan, Singh & Ganimian 2019, *American Economic Review*, https://www.nber.org/papers/w22923.pdf | Lottery for places at after-school centres in Delhi using adaptive maths software. Pupils were of secondary-school age | Lottery winners scored about 0.37 SD higher in maths. This was a staffed centre, not an app used alone | A, S |

### What changes the size of the effect

- **Several sessions, not one.** In Clark et al., single-session games gave g = 0.08 and multi-session games gave g = 0.44 [R]. Wouters et al. found the same direction [A]. Total minutes played did not predict the size of the effect in Clark et al., so it is the number of sittings that matters, not the total time [R].
- **Scaffolding and feedback.** In Clark et al., when a game was compared with an improved version of itself, only "enhanced scaffolding" (personalised help, adaptive support, richer feedback) had an effect clearly above zero: g = 0.41 [R].
- **Feedback that explains, plus ordered levels.** Outhwaite et al. 2023 (*British Journal of Educational Technology* 54(5), doi:10.1111/bjet.13339) analysed 23 evaluated maths apps. Eight of them had enough data to compare. The three apps with the largest gains all combined explanatory feedback, praise and a path of levels that the app or an adult sets for the child. No app in the sample had explanation without praise, so the two could not be separated. Whether the path was set once (from a placement check or by an adult) or adapted live made no difference, but that comparison is one app against two [R]. Fact-check: this finding is weaker than it first reads. "Gain" here means the app group's own improvement from before to after, not its lead over a control group. The three top apps were each tested on 24 to 28 children, two of them with tests written by the researchers. The two largest studies in the set did not reach the "highly effective" bar. The children were aged 4 to 7, mostly in the United States and England, and children who do not have English as a first language were under-represented. Treat it as a pointer that agrees with the feedback experiments in section 6, not as proof.
- **An adult.** The evidence is mixed. Games worked better when combined with other teaching in Wouters et al. [A], but Clark et al. found no difference (g = 0.36 with extra teaching, 0.32 without) [R]. In Clark et al. the largest effect among kinds of support was for games where a teacher gave the help (g = 0.58, only four studies) [R]. In Berkowitz et al. 2015 (*Science*, https://pubmed.ncbi.nlm.nih.gov/26450209/), 587 first graders were given either a maths story app or a reading app to use with a parent. The authors report that the more a family used the maths app, the more the child gained compared with the reading group, even at once a week, and most of all when the parents were anxious about maths [A]. Fact-check: a published re-analysis found no significant overall difference between the maths-app group and the reading-app group (Frank 2016, *Science* 351, 1161). The authors replied that their claim rests on how much the app was used and on parent anxiety, and they stand by it [A]. So this study supports "families who use it gain", not "handing out the app raises scores".
- **No competition.** In Clark et al., single-player games without competition gave g = 0.45. Single-player games with competition gave g = -0.06, from four studies. The gap stayed significant after allowing for other game features [R]. Fact-check: the picture is less one-sided than this. The three studies in Clark et al. that added competition to an otherwise identical game found a positive but very uncertain effect (g = 0.33, 95% CI -1.13 to 1.78), and team competition gave g = 0.22 [R]. Wouters et al. found group play better than solo play [A]. Sailer & Homner 2020 found competition combined with collaboration helpful for behaviour in gamified courses [A]. The research says competition between single players is the weakest set-up. It does not show that all competition harms.
- **Plain visuals and a thin story.** In Clark et al., schematic graphics gave g = 0.48, cartoon 0.32 and realistic -0.01. Games with no story or a thin story (about 0.45) did better than games with a medium-depth story (-0.03). The authors suggest rich story and visuals may pull attention from the content, and warn that most tests were immediate and simple, so the benefits of context may be under-measured [R]. Fact-check: two more details from the same tables. The gap between schematic and realistic graphics shrank to borderline significance once other game features were allowed for. And games whose story had nothing to do with the learning did no worse than games with a relevant story (g = 0.63 against 0.17, not significant after controls) [R]. So the safe reading is "a deep, evolving story during the task does not help", not "story hurts".
- **What is measured.** In Kim et al., effects were larger for pre-schoolers than for Kindergarten to Grade 3, larger on tests written by the researchers than on standardised tests, and larger for narrow skills [A]. Time spent in the app did not reliably predict the gain, according to summaries of the paper [S].

Fact-check: the Clark et al. numbers above were re-read against Tables 3 and 4 of the full text (Europe PMC copy of PMC4748544) and they match. They compare different studies with each other. They are not experiments that changed one feature, so they show what goes with larger effects, not what causes them.

### Inference

- Expect a modest gain, largest on the exact skills practised. Do not promise more to parents.
- The older band (ages 6 to 9, with standardised-style competition papers as the target) is the harder case in Kim et al.: older children, broader skills, standard tests. The design has to work harder than it did for Grade 1.
- The existing game already has the two features Outhwaite et al. point to: a levelled path and room for explanatory feedback. The work is to make the explanations real for every new topic.
- The story should sit between tasks. During a task, the screen should show the maths model and the question.

---

## 2. Intrinsic integration: the mechanic is the maths

### Evidence

Habgood & Ainsworth 2011 (*Journal of the Learning Sciences* 20(2), 169-206, doi:10.1080/10508406.2010.508029) built versions of one action game about division for pupils aged 7 to 11. In the intrinsic version, the numbers were on the enemies and the player defeated each one by choosing an attack that divided its number. In the extrinsic version, the same game had no numbers in play and the division questions came as a separate quiz. In Study 1, 58 children played the intrinsic version, the extrinsic version or a control version for two hours, with their class teacher present. Children who played the intrinsic version learned more. In Study 2, 16 children were free to choose, and they spent about seven times longer on the intrinsic version [A, S]. Keep these as two findings: one about learning, one about choice. Fact-check: the claims match the paper's abstract. Both samples are small, and I found no independent repeat of the study.

Three cautions. Clark et al. 2016 say their meta-analysis is largely silent on this question because only one study tested a fully extrinsic game [R]. Fact-check: their own coding also gives no support for "richer is better". Games whose single mechanic is answering questions averaged g = 0.49. Games with the learning built into a more complex mechanic averaged g = 0.19, with a confidence interval that reaches zero. The difference between the groups was not significant [R]. And Outhwaite et al. 2023 found that 15 of 23 evaluated apps were plain practice apps [R], so a practice app with good feedback and levelling is the baseline that has actually been tested.

So "the maths is the move" is a sound design principle with one small study behind it. It is not a proven effect. Where an intrinsic mechanic cannot be found for a topic, a clean practice loop with explanations is a tested fallback, not a failure.

### Inference: a test for every mini-game

Ask: "Could the maths be swapped for spelling without changing how the game is played?" If yes, the maths is decoration. In an intrinsic mechanic, the child's action is the mathematical operation, and the game world shows the result of that operation.

What that means per chapter. The right-hand column gives original ideas in the bee-and-garden world. They are sketches for the design step, not finished designs.

| Chapter | The version to avoid | An intrinsic version |
|---|---|---|
| Numbers to 10,000 | Fly the bee, then answer "what is the place value of 4 in 3,405?" in a pop-up | A honey store. Ten drops pour into one jar, ten jars pack into one crate, ten crates load one cart. The child builds 3,405 from carts, crates, jars and drops, and the label on the store shows the digits change as they do it |
| Addition | Collect coins for each correct sum | Two deliveries arrive at the store. A shelf cannot hold ten of anything, so the child must pack ten jars into a crate and move it up. That packing is the carry |
| Subtraction | A race where sums open gates | Bees ask for honey. When a shelf has too few jars, the child opens a crate into ten jars. That opening is the borrow |
| Multiplication | Shoot the balloon showing the right product | Plant a bed in rows and columns. Turning the bed shows 3 x 7 and 7 x 3 are the same bed. Laying a path through a big bed splits it into two beds whose facts the child already knows |
| Division | Timed quiz with a cartoon prize | Share nectar fairly among bee friends (sharing), then fill baskets that each hold a set number (grouping), with the same numbers. Flowers left on the table are the remainder |
| Length | Tap the longer object | Measure a stem by laying bee-steps end to end with no gaps, then with a twig ruler, including a ruler whose end has snapped off |
| Time | Read a clock picture, pick A to D | Set the garden clock so the flowers open on time. The hour hand creeps as the minute hand is turned. Plan the bee's day on a time strip and count on to find how long things take |
| Money | Earn coins as a reward for sums | A market stall. Pay an exact price in rupees in more than one way. Give change by counting up from the price |
| Shapes and patterns | Name the shape to unlock a level | Build a fence with given properties. Sort tiles into "triangle" and "not a triangle", including tilted and thin ones. Find the part of a planting row that repeats and plant what comes next |
| Fractions | Colour in a pre-cut circle | Cut a honey cake or a garden bed so that every bee gets a fair share. Unfair cuts are refused. Then fly to the right spot on a path from the hive (0) to the flower (1) |
| Data handling | Read a finished chart | Count the bees' visits with tallies, build the picture graph where one bee stands for 2, 5 or 10 visits, then answer questions from the graph the child built |
| Mixed papers | A timed exam screen | An untimed "Garden Fair" set that mixes all chapters. Each answer is explained on the model the child already knows from that chapter |

---

## 3. Concrete, pictorial, abstract and virtual manipulatives

### 3.1 The general picture

**Evidence**

- Manipulatives help, on average, by a small to moderate amount. Carbonneau, Marley & Selig 2013 (*Journal of Educational Psychology* 105(2), https://eric.ed.gov/?id=EJ1007941) pooled 55 studies with 7,237 learners. The size of the benefit varied with how the teaching was done [A]. A secondary summary names the amount of guidance given with the objects as one such factor [S].
- Virtual manipulatives help too. Moyer-Packenham & Westenskow 2013 report a moderate average effect (about 0.34) for on-screen manipulatives against other teaching [S].
- The US practice guide for struggling pupils gives **strong** evidence ratings to two linked recommendations: use a well-chosen set of concrete and semi-concrete representations and connect them explicitly to the written notation (28 studies), and use the number line across topics (14 studies). IES, *Assisting Students Struggling with Mathematics: Intervention in the Elementary Grades*, 2021, https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/WWC2021006-Math-PG.pdf [R]. The guide is about intervention for struggling pupils in Kindergarten to Grade 6. Fact-check: the ratings and study counts are correct. Note what a rating means in this guide. Every study tested a whole teaching programme with several parts, and the guide says it is not possible to tell which part produced the effect. "Strong" means programmes that included this practice worked. It does not mean the practice was tested alone. None of the qualifying studies measured geometry or data-handling outcomes [R].
- "Concreteness fading" means starting with an object, moving to a picture, then to symbols, and removing the earlier forms step by step (Fyfe, McNeil, Son & Goldstone 2014, *Educational Psychology Review* 26, doi:10.1007/s10648-014-9249-3) [A]. A 2020 analysis in the same journal argues that it may not generalise as widely as claimed [A].
- Objects are not magic. Mix, Smith, Stockton, Cheng & Barterian 2017 (*Journal of Cognition and Development* 18(1)) trained 149 seven-year-olds on place value with symbols alone or with symbols plus base-ten blocks. Both groups improved, and results were mixed as to which did better [A]. Later work from the same group suggests full block sets can overload beginners [A].

**Inference**

- The link is what teaches. Every model should sit next to its digits, and each move on the model should change the digits at the same moment.
- A screen can do one thing real blocks cannot: enforce the rule. Ten drops can merge into a jar by themselves, and a shelf can refuse an eleventh jar. Use that.
- Fade on evidence of success, not on level number: objects with digits, then a simple drawing with digits, then digits only, with a "show me" button that brings the model back.

### 3.2 Numbers to 10,000 and regrouping

**Evidence**

- When children write numbers from dictation, most errors are structural: the right digits in the wrong structure, such as "one hundred twenty-three" written as 10023. These errors are tied to place-value understanding, and numbers containing zeros are a known source of error (https://www.frontiersin.org/articles/10.3389/feduc.2021.642153/full; https://pubmed.ncbi.nlm.nih.gov/35905521/) [A].
- Children's sense of where numbers sit on a line is stretched at the low end and squashed at the high end until they learn the range. In Siegler & Opfer's study, 91 percent of second graders placed numbers on a 0 to 1,000 line in that compressed way (reported at https://www.apa.org/monitor/nov05/linear) [S]. A child who is accurate on 0 to 1,000 can fall back to the compressed pattern on a larger range [S].
- A simple board game with numbers in a straight line improved number sense in young children after four 15-minute sessions (Siegler & Ramani 2008, *Developmental Science*, https://pubmed.ncbi.nlm.nih.gov/18801120/). A circular board did not (Siegler & Ramani 2009). The US What Works Clearinghouse rates parts of this evidence as mixed (https://ies.ed.gov/ncee/WWC/Study/73725) [A]. These studies were with pre-schoolers and numbers to 10.
- Errors in written subtraction are systematic. The classic catalogue found many stable "bugs", such as always taking the smaller digit from the larger in each column (Brown & Burton 1978, *Cognitive Science* 2; Brown & VanLehn 1980, *Cognitive Science* 4) [A]. From my memory of that catalogue, several of the bugs concern borrowing across a zero.
- Most children aged 7 to 11 read "=" as "write the answer here", not "is the same as". About 80 percent solve problems such as 3 + 4 = __ + 5 wrongly. Seeing sums with operations on both sides helps (McNeil and colleagues, for example McNeil & Alibali 2005, https://alibali.psych.wisc.edu/wp-content/uploads/sites/371/2018/02/McNeilAlibali2005a.pdf) [A].

**Inference**

- Number names, digits and expanded form should be three views of one built number, with zeros given special attention: 4,050 and 4,005 and 4,500 side by side.
- Scale the number line in steps: 0 to 100, 0 to 1,000, 0 to 10,000, each with signposts at the round numbers. The straight flight path plays the part of the linear board game.
- For comparing with <, > and =, have the child line the two numbers up in a place-value chart and scan from the largest place. Use "=" in comparisons as well as sums, so it means "same amount". I found no study on teaching the < and > symbols themselves.
- I found no research specific to ordinal numbers or "before, after, between" at this range. Treat them as number-line tasks.
- Subtraction needs deliberate across-zero cases (4,002 - 1,357), and feedback that names the smaller-from-larger habit when the child's answer matches it.

### 3.3 Multiplication: equal groups, arrays, area

**Evidence**

- Young children start from counting and repeated addition and only later reason multiplicatively (Mulligan & Mitchelmore 1997, *Journal for Research in Mathematics Education*) [A].
- Arrays let pupils see that the order of the factors does not matter and that a product can be split into parts. In a study of Year 4 and Year 6 pupils using on-screen arrays, the array supported this reasoning, but some pupils could not read the meaning in the picture without help (Barmby, Harries, Higgins & Suggate 2009, *Educational Studies in Mathematics* 70(3), doi:10.1007/s10649-008-9145-1) [A]. An eye-tracking study from the same group found number lines less successful than equal groups and arrays for multiplicative thinking [S].

**Inference**

- Sequence: equal groups, then arrays, then an area model for a two-digit or three-digit number times one digit (partial products). Teach the child to read the array (rows, columns) before using it to reason.
- The array is also the bridge to division: a bed with 24 plants in 6 rows has a missing side.

### 3.4 Division: sharing and grouping

**Evidence**

- Children hold two early models of division: sharing (partitive: 12 shared among 3) and grouping (quotitive: how many 3s in 12). The sharing model comes first and dominates. The grouping model develops with teaching (Fischbein, Deri, Nello & Marino 1985, *Journal for Research in Mathematics Education*, doi:10.2307/748969) [A, S]. Teachers also tend to know the sharing model better [S].

**Inference**

- Both meanings must be played with the same numbers, or the child will meet "how many groups?" problems in the papers with only a sharing picture in mind.
- Remainders need a home in the scene (flowers left on the table) so that a remainder is a thing, not an error.
- For two-digit divisors and larger numbers, use the honey store again: share the carts first, open what is left into crates, and so on. That is the written method made visible.

### 3.5 Fractions

**Evidence**

- The US fractions practice guide (Siegler et al. 2010, https://ies.ed.gov/ncee/WWC/PracticeGuide/15) makes two recommendations for the early grades. Build first ideas from fair sharing (evidence rated **minimal**). Teach that fractions are numbers with a size, using number lines (evidence rated **moderate**) [R].
- "Whole number bias" is the habit of using whole-number rules on fractions: 1/8 looks bigger than 1/6 because 8 is bigger than 6 (Ni & Zhou 2005, as cited in later reviews) [S]. It appears in children aged 6 to 9 and persists into adulthood [S].
- Number line versus area pictures. Hamdan & Gunderson 2017 (*Developmental Psychology*) trained second and third graders with a number line or an area model. Only number-line training carried over to an untrained task comparing fraction sizes [A]. The picture is not settled: Tian, Bartek, Rahman & Gunderson 2021 did not repeat the carry-over, though they worked with fourth and fifth graders on fractions larger than one [A], and a 2019 study suggests the key feature is a single dimension (length), not the number line as such [A].
- A series of randomised trials with at-risk fourth graders found that teaching fractions mainly as sizes on a number line beat the usual part-of-a-whole teaching (Fuchs and colleagues, summarised by the What Works Clearinghouse) [S]. Those pupils were older than this band.

**Inference**

- Start with fair sharing because it is intuitive and fits the garden, even though its evidence rating is low. Move to length models (a honey bar, a path) quickly.
- Make "equal parts" a rule of the world, not a reminder: the knife only cuts fair shares, or the bees refuse unfair ones.
- Fractions of a set (a quarter of 12 flowers) are sharing division in disguise. Use the same sharing scene and say so.
- Comparison tasks should be chosen to defeat whole-number thinking: 1/3 against 1/5, 2/4 against 1/2.
- The workbook's fraction chapter covers halves, quarters and three-quarters, numerator and denominator, fractions in words and symbols, shaded figures, adding fractions with the same denominator, and "what fraction is left". The last two are jumps along a bar or line cut into equal parts: 1/6 and 3/6 make 4/6, and 4/6 eaten leaves 2/6. A child who adds the denominators as well (4/12) is showing whole-number thinking, so that answer belongs among the wrong options.

---

## 4. Fact fluency

### 4.1 What builds fast, accurate facts

**Evidence**

- **Strategy first.** The IES 2021 guide says timed work should only cover content already taught, and that children must have an efficient strategy (doubles, doubles plus one, making ten, counting on) before fluency practice starts. It suggests an order for facts: easy sets first (for multiplication, zeros and ones, then tens and fives), then harder sets with the easy ones mixed in [R]. Fact-check: the guide's appendix reports two trials that compared fluency practice with a taught strategy against fluency practice without one. Both favoured teaching the strategy (g = 1.48, significant, and g = 0.37, not significant) [R].
- **Spacing.** The best evidence is a 2025 meta-analysis of 27 maths studies (53 effect sizes). It puts the average benefit of spaced over massed practice at g = 0.28. The benefit was g = 0.24 when the spacing was built into a real course and g = 0.43, but less stable, when material was taught in isolation (Murray, Horner & Göbel 2025, *Educational Psychology Review* 37, article 75, doi:10.1007/s10648-025-10035-1, https://eprints.whiterose.ac.uk/id/eprint/229807) [A]. An older study is often quoted for multiplication facts: Rea & Modigliani 1985 (*Human Learning* 4, 11-18, https://gwern.net/doc/psychology/spaced-repetition/1985-rea.pdf). Fact-check: it shows less than the earlier wording of this note said. Each of 44 third graders was seen alone for one short session and learned five facts. The gaps between repeats were seconds long, growing from none to a few other items. The test came one minute after the last fact. Recall was about twice as high after the growing gaps as after back-to-back repeats (41 against 20 percent spoken, 53 against 28 percent written) [R]. That supports mixing a new fact in among other items inside a session. It says nothing about reviews spread over days.
- **Mixing problem types.** In a three-month classroom experiment with 126 seventh graders, practice sets that mixed problem types beat sets of one type: d = 0.42 one day later and d = 0.79 thirty days later (Rohrer, Dedrick & Stershic 2015, *Journal of Educational Psychology* 107) [A]. The pupils were older than this band.
- **Retrieval.** Recalling an answer strengthens memory more than re-reading it, and this holds for primary-age children in lab studies (Karpicke, Blunt & Smith 2016, https://www.frontiersin.org/articles/10.3389/fpsyg.2016.00350/full) [A]. For maths specifically, the Murray et al. meta-analysis calls the retrieval-practice evidence inconclusive: g = 0.18 from seven studies, with a confidence interval that crosses zero [A].
- **Correct at once.** The IES guide advises immediate feedback and that the child fixes the error with the taught strategy before moving on. It favours programs that require the child to correct their own error over ones that just refresh the question [R].

### 4.2 Timed tests and maths anxiety: the dispute, fairly

| Question | What the sources say | Check |
|---|---|---|
| Do timed tests cause maths anxiety? | Jo Boaler (2012, *Education Week*; 2014, *Teaching Children Mathematics*) argues the evidence strongly suggests they do, from an early age and across attainment levels. A group of researchers writing as "the Science of Math" (2022) found only two experiments that tested the claim, and neither showed it. Rachel Lambert (UC Santa Barbara) replied that some of that group's citations do not support their claims. Boaler says she could counter with many more studies | A for Boaler's own articles. R for the rest (Hechinger Report, https://hechingerreport.org/proof-points-do-math-drills-help-children-learn/) |
| Newer experiment | Maki, Zaslofsky, Codding & Woods 2024 (*Journal of School Psychology*): 113 pupils in Grades 4 and 5 did openly timed and secretly timed tasks. Self-reported anxiety did not differ. Harder problems raised anxiety either way. Limits: small sample, self-report, and children may have assumed they were timed | R (Education Week, https://www.edweek.org/teaching-learning/do-timed-tasks-really-worsen-math-anxiety/2024/08) |
| Does speeded practice build fluency? | Yes, by a small to moderate amount, in the few trials that isolate it. IES 2021 rates "regularly include timed activities" as **strong** evidence (27 studies), for struggling pupils, as 1 to 5 minute activities inside a longer lesson, never to introduce an idea. In Fuchs et al. 2013 (*Journal of Educational Psychology* 105(1), https://pmc.ncbi.nlm.nih.gov/articles/PMC3779611), at-risk first graders had tutoring three times a week for 16 weeks. Five minutes of speeded practice beat five minutes of unspeeded practice on arithmetic (effect size 0.51) and two-digit calculation (0.21), with no real difference on number knowledge (0.11) or word problems (0.04). Fact-check: two cautions. First, the IES rating covers whole programmes that included timed activities, and the guide says the effect of one part cannot be separated. In 26 of the 27 studies the child also got immediate feedback, and in 19 a strategy was taught. Second, only three studies in the guide compared a timed activity with the same activity untimed. All three favoured timing, but by the guide's own calculation the effects were 0.09 to 0.42 and not all were significant. Lynn Fuchs chaired the IES panel, so the guide and the 2013 trial are not independent sources | R, A |
| Does anxiety exist this young? | Yes. In 154 first and second graders, maths anxiety was linked to lower achievement, but only for children with high working memory (Ramirez, Gunderson, Levine & Beilock 2013) [A]. A later study did not firmly repeat the working-memory part | A |
| Who advises against? | The US National Council of Teachers of Mathematics says timed tests should be avoided. Art Baroody, who supports weekly timed practice once children understand, also says: "I have seen the damage timed tests can do to some children." | R (Hechinger Report) |
| What both sides accept | Timing a skill the child does not yet have is useless and demoralising. Practice should be low-stakes, never graded, and compared only with the child's own past. No long-term randomised study exists. The effect on already-anxious children is unknown | R |
| Named programmes | *Times Tables Rock Stars*: a 2024 academic critique found no formal studies of its effectiveness (Thomson & Wright, https://blog.soton.ac.uk/edpsych/?p=1410) [A]. *Incremental rehearsal* (few new facts mixed among many known ones): a 2026 meta-analysis reports a large average effect with a confidence interval that includes zero, and rates the evidence as mixed [A]. *Cover-copy-compare*: a 2012 meta-analytic review found it effective for building accuracy and fluency [A] | A |

### 4.3 Inference: fluency without a clock

The product rule is "nothing timed". The evidence does not show that timing is harmless for every child, and it does not show that it is harmful. Three trials compared timed with untimed practice directly. All favoured timing, with effects from about 0.1 to 0.5 standard deviations, and an expert panel recommends short timed activities for struggling pupils as one part of a larger programme. So keeping the rule has a likely cost: somewhat slower growth in fact speed per minute played. The cost is probably small to moderate, because most of what those programmes did (a taught strategy, many answers produced, immediate correction, progress tracking) needs no clock. The steps below copy the ingredients those sources point to, without a visible clock:

1. Teach and name a strategy before any fact enters fluency practice.
2. Make fact practice a run of many short items where the child produces the answer. Typing or building an answer is retrieval. Picking from four options is partly recognition.
3. Correct every error at once with the strategy, and have the child enter the right answer before moving on.
4. Space and mix. Few new facts at a time, old facts always in the set. The engine already schedules reviews at 1, 3, 7 and 14 days (`src/learning/review.ts`).
5. Show progress as facts known, not speed: for example a honeycomb where each cell is a fact that has been right on three different days.
6. The engine already records active time per question on the device (`activeMs`) and uses it only to guess at "rushing". The same number could quietly tell the planner that a fact answered correctly but slowly still needs practice. It must never be shown to the child or tied to a reward. This is my suggestion, and the owner should confirm it sits inside the no-timer rule.
7. If a family wants exam pacing for the real competition, keep it outside the child's game: a printable paper with a note for the adult. The engine already plans worksheets (`planWorksheet`).

---

## 5. Word problems

**Evidence**

- The IES 2021 guide rates deliberate teaching of word problems as **strong** evidence. Its method: teach one problem type at a time (its examples include change problems and equal-groups problems), show the structure with a simple diagram, link the diagram to the number sentence, then mix earlier types back in so children must tell them apart. It also advises adding problems with unfamiliar wording and with information that is not needed [R].
- The same guide says not to teach key words that map to an operation, and gives a table of failures. "Altogether" appears in a multiplication problem. "More" appears in a problem solved by subtracting. "Share" and "left" appear in problems where the keyword operation gives a wrong answer [R].
- Powell, Namkung & Lin 2022 (*Elementary School Journal* 122(3), doi:10.1086/717888) checked 214 routine word problems among released test items for Grades 3 to 8 from two large US test programmes. Keywords pointed to the right operation in fewer than half of one-step problems and fewer than one in ten multi-step problems [A].
- Teaching by problem structure ("schema instruction") has large effects in pooled studies of primary pupils: g = 1.57 on problems like those taught and 1.09 on transfer problems, from 21 studies with 3,408 pupils (Peltier & Vannest 2017, *Review of Educational Research* 87(5)) [A]. Fact-check: the numbers match the abstract. The abstract also gives a confidence interval of 1.52 to 1.61, which is far too narrow for 21 varied studies to be taken at face value. Read "large", not "1.57". For pupils with maths difficulties, word-problem programmes average g = 0.56, with schema-based approaches strongest (Lein, Jitendra & Harwell 2020) [A]. My caution: effects this large usually come from tests close to what was taught.
- The bar model (a strip diagram showing known and unknown amounts) comes from Singapore's curriculum and is reported to help across problem types (Ng & Lee 2009, *Journal for Research in Mathematics Education*) [S]. The IES guide lists strip diagrams among recommended semi-concrete pictures [R]. Trial evidence for the bar model alone is thinner than for schema instruction as a whole.

**Inference**

- A word problem in the game should have three moves: read or hear the story, build the bar model (which amounts, which is unknown), then calculate. The bar model step is the intrinsic mechanic.
- Write some problems where keyword spotting gives the wrong answer: "more" in a subtraction story, "each" in a division story, a number that is not needed.
- Hints must never say "altogether means add". A hint should point back to the story and the bars.
- Two-step problems come only after each one-step type is secure, and should reuse the same bars.

---

## 6. Feedback and error handling

**Evidence**

- **Explain, do not just mark.** In a meta-analysis of 40 studies (70 effect sizes) of feedback in computer-based learning, feedback that explained had an average effect of 0.49. Giving only the correct answer had 0.32. Saying only right or wrong had 0.05. Effects were larger in maths than in other subjects, smaller in primary and secondary school than in university, and smaller when feedback was delayed. The advantage of explaining was clearest for understanding, not simple recall (Van der Kleij, Feskens & Eggen 2015, *Review of Educational Research* 85(4)) [A].
- **Explanation matters most while the skill is new.** Work cited by Outhwaite et al. 2023 found that pre-school children made fewer errors with spoken explanatory feedback than with cheering sounds, that "Great job!" alone did not improve accuracy, and that the advantage of explanation faded once children could do the task [R].
- **Show first at this age.** "Productive failure" means solving before being taught. Across 53 studies (166 comparisons) it beats teaching first on understanding and transfer (g = 0.36). It makes no difference to procedural skill (g = -0.03). For Grades 2 to 5 the benefit disappears: the pooled effect is g = -0.09, a slight lean towards teaching first, from 25 comparisons. The authors call that effect low, and suggest young children lack the prior knowledge and self-checking habits that make failing first useful (Sinha & Kapur 2021, *Review of Educational Research* 91(5), doi:10.3102/00346543211019105) [R]. Fact-check: the earlier wording said the effect "runs the other way". The direction is right but the size is close to zero, and the confidence interval printed in the paper for this subgroup does not contain its own estimate, so the exact figure should not be leaned on. The safe statement is "no evidence that failing first helps at this age".
- **Worked examples help.** A meta-analysis of worked examples in maths (55 studies) found g = 0.48. Correct examples alone did better than incorrect examples or a mix of the two, and adding "explain this step" prompts did not help (Barbieri, Miller-Cotto, Clerjuste & Chawla 2023, *Educational Psychology Review* 35) [A]. Fading the worked steps one at a time is supported mainly by studies with older pupils [A]. The Education Endowment Foundation advises the sequence worked example, partly worked example, independent practice [S].
- **Hints can be abused.** In tutoring software, pupils who "game the system" (guess fast, or click through hints until the answer appears) learned much less than others, and this was more harmful than other off-task behaviour (Baker, Corbett, Koedinger & Wagner 2004, https://www.cs.cmu.edu/~rsbaker/gaming.html) [A]. Those pupils were older than this band.
- **Multiple choice can teach wrong answers.** Reading plausible wrong options can leave false knowledge behind (Roediger & Marsh 2005, *Journal of Experimental Psychology: LMC* 31(5)) [A]. Feedback after the question removes most of that harm and increases the benefit (Butler & Roediger 2008, *Memory & Cognition* 36(3), https://pubmed.ncbi.nlm.nih.gov/18491500/) [A]. These studies were with university students.
- **Wrong options can diagnose.** Items whose wrong options each match a known misconception tell you which misconception a child holds. The evidence I found is from science assessment (Wind & Gale 2015; Herrmann-Abell & DeBoer 2011) [A]. In arithmetic, the bug catalogues in section 3.2 show that errors are systematic enough to design options around.

**Inference**

- New idea: Buzzy shows one worked example on the model, then a half-worked one, then the child works alone. The planner already has this shape (`planLesson`: worked example, objects, less help, independent, different format).
- A wrong answer should produce one short spoken sentence and a visible move on the model that shows why, then the child fixes it. As the child succeeds, shorten the explanation.
- Praise should say what the child did ("You opened a crate to get more jars"), not only "Great job".
- Give hints as steps on the model. Give the final answer only after a real attempt. If the engine sees rapid wrong taps or hint-chaining, respond with a worked example and an easier item, not a penalty.
- In paper mode, every wrong option should be a real error a child makes (carried nothing, subtracted smaller from larger, added denominators, read one picture as one item). Tag each option, explain the specific error when it is chosen, and feed the tag to the parent report. The engine already has error tags and tentative observations (`src/learning/diagnosis.ts`).
- Outside paper mode, prefer answers the child builds or types.

---

## 7. Difficulty and motivation

### 7.1 How hard should it be?

**Evidence**

- **The 85 percent finding.** Wilson, Shenhav, Straccia & Cohen 2019 (*Nature Communications*, https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579) showed mathematically that a learner trained by gradient descent on two-choice tasks learns fastest at about 15.87 percent errors, so about 85 percent correct. They confirmed it in simulations with small neural networks and with a computer model of monkeys' perceptual learning. They did not test children, adults or school content. The best rate shifts with the assumptions, to about 82 or 75 percent under other noise models, and the authors say not every kind of learner has such a sweet spot [R].
- **With children.** Jansen and colleagues 2013 (*Learning and Individual Differences* 24, 190-197, https://dare.uva.nl/id/789fc422-4935-49ca-bcba-803239522951) split 207 pupils in Grades 3 to 6 into a control group and three groups that used an adaptive practice program for six weeks, each set to a different success rate. The higher the success rate, the more problems children chose to do and the more their maths improved. The authors' reading is that success leads to more practice, and more practice leads to the gain [A]. Fact-check: the anxiety result needs care. Maths anxiety fell equally in all groups, and that includes the control group. So neither the program nor a higher success rate lowered anxiety more than doing nothing did. Perceived competence rose only a little. In a follow-up with 192 children, letting children pick their own success rate was liked but brought no gain in practice, skill or self-belief (Jansen et al. 2016, *Learning and Individual Differences* 51, https://dare.uva.nl/id/04551dd7-7f4e-481f-a544-dac96a5a4bd3) [A]. The same program normally targets about 75 percent correct [S].
- **Mastery learning** (move on only after showing the skill) has positive effects on test results across 108 controlled evaluations, in the upper primary grades, secondary school and college (Kulik, Kulik & Bangert-Drowns 1990, *Review of Educational Research*) [A]. None of that evidence is from children as young as six.
- **Fixed path or adaptive?** Outhwaite et al. 2023 found no difference between a path set once (from a placement check or by an adult) and a path adapted live, from one app against two. An experiment they cite found no overall difference either: lower-attaining children did best on the fixed, structured path and higher-attaining children gained from being able to skip ahead [R]. Apps that only suggested an order and let the child pick were not among the most effective in their sample [R].

**Inference**

- Target 80 to 90 percent first-try success in practice. Treat 85 as a sensible centre, not a law. Err high, because children who succeed do more problems. Do not expect a high success rate to reduce maths anxiety. The one study that measured it found no such effect.
- A well-ordered fixed path with a way to skip ahead after a short check, and a step down after two errors in a row (the engine has `prerequisiteSlot`), is supported. Fine-grained live adaptivity is not required.
- The current mastery thresholds are described in the code as a product heuristic. Keep the parts that match the evidence: independent success on more than one day, and success in a different format.

### 7.2 How long should a session be?

**Evidence**

- I found no study that sets a best session length for ages 6 to 9. In Kim et al. 2021, minutes per session and number of sessions did not predict gains [S]. Trials that worked used a range: 5 minutes of fact practice inside a 30-minute lesson (Fuchs et al. 2013), 30 minutes a day for 8 weeks (Pitchford 2015), and as little as once a week with a parent (Berkowitz et al. 2015) [A].
- Many sessions beat one, while total minutes played made no difference (Clark et al. 2016), and spaced practice beats massed practice (section 4.1).

**Inference**

- Keep the default of about 10 minutes, with 15 as an option for this older band. Many short days matter more than long ones. The natural ending described in `design.md` still applies.

### 7.3 Motivation

**Evidence**

- Self-determination theory says people stay with an activity when it meets three needs: feeling capable, having real choices, and feeling connected. Game enjoyment tracks those needs (Ryan, Rigby & Przybylski 2006, *Motivation and Emotion*, doi:10.1007/s11031-006-9051-8) [A].
- Expected, tangible rewards reduce later free-choice interest in an activity. Across 128 experiments this held, and the harm was larger for children than for students. It held for rewards given for taking part (d = -0.40), for finishing (d = -0.36) and for doing well (d = -0.28). Positive feedback raised interest (Deci, Koestner & Ryan 1999, *Psychological Bulletin*, https://pubmed.ncbi.nlm.nih.gov/10589297/) [A]. This reading is disputed by Cameron and Pierce.
- In a maths computer game for primary pupils, adding a meaningful context, small personal touches and choices that did not affect the maths raised both motivation and learning (Cordova & Lepper 1996, *Journal of Educational Psychology* 88(4)) [S].
- Gamification elements have small positive average effects on learning (g = 0.49, 19 studies), motivation (g = 0.36, 16 studies) and behaviour (g = 0.25, 9 studies), and the motivation and behaviour results are less stable in the stronger studies. Adding a game story, and combining competition with collaboration, went with better behaviour results (Sailer & Homner 2020, *Educational Psychology Review*, https://link.springer.com/article/10.1007/s10648-019-09498-w) [A]. In one 16-week study with university students, a course with badges and a leaderboard ended with lower motivation and exam scores than the same course without them (Hanus & Fox 2015) [A]. In Clark et al. 2016, games that only added points and badges did no worse on simple tests than richer designs [R].

**Inference**

- The current reward rules (only up, predictable, never for speed, no rankings) agree with most of this evidence. Keep them. The "no competition" part is supported for contests between single players and is otherwise a product value: the research on team competition is mixed.
- Feeling capable comes from the success rate and from feedback that names what the child did. Choice comes from letting the child pick which bed to restore, which friend to help, or which of two planned tasks to do first, without changing the maths. Keep the difficulty and the overall order of the maths set by the app. Letting children choose their own difficulty brought no gain (Jansen et al. 2016), and apps that left the order open were not among the most effective in Outhwaite et al.'s small sample. Connection comes from Buzzy, the friends and the grown-up.
- Nectar and stickers are expected rewards. In Deci et al., rewards for finishing and for doing well both reduced later interest, so tying them to finishing does not make them safe. Keep them small, never the stated reason to play, and worded as information about what the child can now do. Let the visible change in the garden carry the meaning.

---

## 8. Measurement, time, money, shapes, patterns and data

The research base here is thinner than for number. Much of what follows rests on search-level sources. The workbook also uses kilograms and litres as units inside word problems. I did not research weight and capacity separately. The length ideas (one repeated unit, trades between units) are the nearest guide.

| Topic | Evidence | What works (inference unless marked) |
|---|---|---|
| Length | Common errors on rulers: lining up the end of the ruler and not the zero, counting the marks and not the spaces, starting the count at 1. Tasks that always start at zero hide these errors. The idea of repeating one unit end to end develops slowly, and many children do not have it until about Grade 3 [S: https://www.nap.edu/read/12519/chapter/17, https://files.eric.ed.gov/fulltext/EJ1093323.pdf] | Lay units end to end with no gaps or overlaps before using a ruler. Include objects that do not start at zero and a "broken ruler". Treat 100 centimetres to 1 metre as a hundred-for-one trade, the same trade as paise to rupees, and show it on a number line |
| Time | Reading an analogue clock is much harder than reading a digital one (Durham thesis, https://etheses.durham.ac.uk/id/eprint/6561) [A]. In Grades 2 and 4, placing the hour hand was harder than placing the minute hand (Earnest, Gonzales & Plant 2018, *Journal of Numerical Cognition*) [A]. Each numeral means two things, depending on which hand points at it [S]. Working out time intervals needs addition and subtraction (Burny, Valcke & Desoete 2009, *Educational Studies* 35(5)) [S]. The IES 2021 guide notes number lines are useful for elapsed time [R] | Have the child set the hands, not only read them. Link the hands so the hour hand creeps as the minute hand turns. Teach in the usual order: hours, half hours, quarter hours, five minutes, minutes. Do elapsed time as jumps on a time strip. The clock is content here, never a countdown |
| Money | Teaching sources list two misconceptions: a bigger coin is worth more, and more coins means more money (Oak National Academy lesson notes, https://www.thenational.academy/teachers/lessons/which-coins-have-i-got) [S]. Children's real shopping differs from school exercises: they tend to hand over more than the price and take change (Brenner, reported in *Education Week* 1989) [S]. I found no study on Indian rupees and paise | Use real Indian coins and notes. Make one amount in several ways. Pay with a larger note and count up for change. Treat 100 paise to 1 rupee as the same hundred-for-one trade as centimetres to metres |
| Shapes | Young children judge shapes by a typical picture. In one kindergarten study over 90 percent recognised typical triangles and fewer than half recognised unusual-looking triangles as triangles (Tsamir, Tirosh & Levenson 2008, *Educational Studies in Mathematics*, doi:10.1007/s10649-008-9133-5) [A]. Children fall back on features that do not matter, such as which way the shape faces (Clements, Swaminathan, Hannibal & Sarama 1999, *JRME*) [A]. These studies were with younger children | Sort examples and non-examples, including turned, stretched and almost-right shapes, and have the child say which property decides. Build shapes from sides and corners |
| Patterns | Skill with repeating patterns predicts maths knowledge seven months later, even after allowing for earlier maths knowledge (Rittle-Johnson, Zippert & Boice 2019, *Early Childhood Research Quarterly* 46) [A]. This was with pre-schoolers. I did not find a trial on growing or number patterns for ages 6 to 9 | Find the part that repeats, extend it, and rebuild the same pattern with different things (flowers, then sounds). For number patterns, have the child state the rule and test it |
| Data handling | Graph reading has three levels: reading a value, comparing or combining values, and predicting beyond the graph (Curcio 1987, *JRME*; Friel, Curcio & Bright 2001, *JRME* 32(2), doi:10.2307/749671) [A, S]. Older studies found basic reading is easy and that errors come from scale, calculation and wording [S]. On picture graphs where one picture stands for several items I found only teaching guidance: children used to one-to-one counting ignore the key, and half-pictures are miscounted [S] | Have the child collect and sort, then build the tally chart, picture graph and bar graph. Use keys of 2, 5 and 10 with skip counting. Ask questions at all three levels, with most at "how many more" |

---

## 9. Bilingual maths learning: English and Tamil

**Evidence**

- **Number words.** In English, the teens and the tens words hide the base-ten structure ("eleven", "thirteen", "twenty"). In languages where 11 is said as "ten-one", children have been found to grasp place value earlier (Miura and colleagues, as cited in later reviews) [S], but the advantage is narrow. Dowker, Bala & Lloyd 2008 (*Philosophical Psychology* 21) studied Tamil and English bilingual children in England. They describe the Tamil counting system as more regular than English and less regular than Welsh or Chinese. The Tamil-speaking children did better than English-only children on one of the standard arithmetic tests and no differently on comparing two-digit numbers [A]. Later work warns that regular number words cannot alone explain national differences in maths (Mark & Dowker 2015, https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00740/full) [A]. Irregular number words do raise errors in writing numbers from speech (Moeller et al. 2015, German and Japanese children, https://pmc.ncbi.nlm.nih.gov/articles/PMC4341514) [A].
- **Tamil number words to 10,000.** Tens come before units, and tens, hundreds and thousands are built as digit plus unit word: 11 is பதினொன்று (pathinonru, ten-one), 20 is இருபது (irupathu, two-ten), 1,000 is ஆயிரம் (aayiram), 10,000 is பத்தாயிரம் (pathaayiram, ten-thousand). Two words break the pattern: 90 is தொண்ணூறு (thonnooru), which sounds like the word for hundred (nooru), and 900 is தொள்ளாயிரம் (thollaayiram), which sounds like the word for thousand (https://en.wikipedia.org/wiki/Tamil_numerals for 90, 1,000 and 10,000 [R]; the rest from my own knowledge of Tamil and search results).
- **Facts live in a language.** Bilingual adults trained on new exact arithmetic facts in one language were slower to retrieve them in the other. Approximate number tasks were not tied to language (Spelke & Tsivkin 2001, *Cognition* 78) [A].
- **Mathematical vocabulary.** The IES 2021 guide rates teaching clear, concise mathematical language as **strong** evidence (16 studies) [R].
- **Apps in a local language.** The onebillion maths apps, delivered in Chichewa to pupils in Malawi, beat normal practice in a randomised trial (Pitchford 2015, https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00485/full) [A]. This shows a local-language app can work. It did not compare one language against two.
- **India.** National policy (NEP 2020) favours the home language in the early years. Classroom studies describe teachers and pupils switching languages during maths lessons as a way to make sense of problems (Bose & Choudhury) [A]. A 2023 to 2026 project in Delhi and Assam on planned use of several languages reports reading gains and no harm to English, and reports no maths outcomes (https://www.britishcouncil.in/sites/default/files/multied_executive_summary_2026.pdf) [A].
- **Gap.** I found no trial of a bilingual toggle or mixed-language support inside a maths app. Outhwaite et al. 2023 note that children without English as a first language are under-represented in app studies [R].

**Inference**

- Let the child, not the device locale, choose the language, and let them hear any instruction again in the other language with one tap. That is planned language mixing in app form.
- Keep digits and the maths models identical in both languages. They are the bridge.
- Practise number names and fact recall in the language the child uses for maths at school. The workbook and its model papers are in English, so a Tamil-first child needs the English number names and terms as well. Explain ideas in the language the child understands best.
- Teach each maths term as a pair with one picture: "ascending order" with its Tamil term and a staircase of numbers; "remainder" with the leftover flowers.
- Give 90 and 900 their own practice in Tamil: hear the word, build the number in the honey store, write the digits. A child may hear "hundred" or "thousand" in those words. I have no study for this trap. It follows from the word forms.
- English "eleven" to "nineteen" need the same care for children who think in Tamil.

---

## 10. Chapter table: what the core mechanic must make the child do

| Chapter | The core mechanic must make the child... | Evidence |
|---|---|---|
| Numbers to 10,000 | Build and break numbers from units that trade ten for one, while the digits, the number name and the expanded form change in step. Handle zeros inside numbers. Place numbers on a straight line for each range. Compare by lining up places and scanning from the largest | IES 2021 representations and number lines, both strong [R]. Structural errors in writing numbers [A]. Compressed number-line estimates on new ranges [S]. Mix et al. 2017: objects need the link to symbols [A] |
| Addition | Perform the ten-for-one trade as the carry, with the written column sum beside it, then do it with digits alone. Decide before starting whether a trade will be needed | IES 2021 representations [R] and its fluency table (judging whether regrouping is needed) [R]. Concreteness fading [A] |
| Subtraction | Open a larger unit to get ten smaller ones, including across zeros. Meet both "take away" and "find the difference". Check by adding back | Subtraction bug catalogues [A]. IES 2021 representations and number lines [R] |
| Multiplication | Make equal groups, then arrays. Turn an array to see the order does not matter. Split an array to get an unknown fact from known ones. Recall facts in spaced, mixed sets after a strategy is taught | Barmby et al. 2009 [A]. Mulligan & Mitchelmore 1997 [A]. Murray et al. 2025 on spacing over time [A]. Rea & Modigliani 1985 on gaps inside one session [R]. IES 2021 strategy before fluency [R] |
| Division | Do sharing and grouping with the same numbers. Name what is left over. Find the missing side of an array. Share large numbers place by place | Fischbein et al. 1985 [A, S]. IES 2021 keyword table ("share", "left") [R] |
| Length | Repeat one unit end to end without gaps. Read a ruler from a point that is not zero. Trade between units | Ruler and unit-iteration errors [S] |
| Time | Set the clock hands, with the hour hand moving between numbers. Find elapsed time by counting on along a strip | Earnest et al. 2018 [A]. Durham thesis [A]. IES 2021 number lines for elapsed time [R] |
| Money | Make one amount in more than one way. Give change by counting up. Judge value by the coin or note, not its size or how many there are | Misconception lists and Brenner's observations [S]. Otherwise inference from place value and number-line evidence |
| Shapes and patterns | Sort examples from near-misses and state the deciding property. Find the repeating unit or the rule, extend it, and rebuild it in another form | Tsamir et al. 2008 [A]. Clements et al. 1999 [A]. Rittle-Johnson et al. 2019 [A] |
| Fractions | Cut wholes and sets into equal shares. Name the share. Place it on a line from 0 to 1. Compare fractions in cases where whole-number thinking gives the wrong answer | IES fractions guide: sharing (minimal), fractions as numbers on a line (moderate) [R]. Hamdan & Gunderson 2017, with a failed repeat in 2021 [A]. Whole number bias [S] |
| Data handling | Collect and sort, build the chart, set and use a key where one picture stands for several, and answer read, compare and predict questions | Curcio 1987; Friel et al. 2001 [A, S]. Scaled picture graphs: teaching guidance only [S] |
| Mixed competition papers | Recall across all chapters in mixed order. First decide what kind of problem it is. Get an explanation after every item. Meet missed ideas again later in a new form | Rohrer et al. 2015 on mixing [A]. Butler & Roediger 2008 and Roediger & Marsh 2005 on multiple choice with feedback [A]. Van der Kleij et al. 2015 [A]. IES 2021 word problems: mix earlier types back in [R] |

---

## 11. Design rules

1. **The maths is the move.** In every mini-game the child's main action is the mathematical operation and the world shows its result. If the maths could be swapped for spelling, redesign it. Where no such mechanic can be found, a clean practice loop with explanations is the tested fallback. (Habgood & Ainsworth 2011, one small study. Pooled evidence does not show that richer mechanics beat plain practice games: Clark et al. 2016.)
2. **Model, picture, digits, side by side, then fade on success.** Every topic has one chain from objects to a simple drawing to digits. Each move on the model changes the digits at once. Remove the objects, then the drawing, when the child succeeds without help, and keep a "show me" button. Do not fade by level number. (IES 2021; Mix et al. 2017; Fyfe et al. 2014)
3. **One number line through the whole game.** Use the same straight path for whole numbers, addition and subtraction jumps, time, length, money and fractions. (IES 2021; Siegler & Ramani 2008)
4. **Show first, then try.** Introduce each new idea with a worked example, a half-worked example, then independent work. Do not rely on failing first at this age: the pooled studies show no benefit from it in Grades 2 to 5. Prefer correct worked examples to "spot the mistake" examples. (Sinha & Kapur 2021; Barbieri et al. 2023)
5. **Explain every error on the model, briefly.** One spoken sentence and one visible move that shows why. The child then fixes the answer. Shorten explanations as the child succeeds. Never show only right or wrong. (Van der Kleij et al. 2015 is the main support. Outhwaite et al. 2023 and IES 2021 agree but do not isolate feedback.)
6. **Praise names the action.** "You opened a crate to get more jars", alongside warm general praise. (Outhwaite et al. 2023; Deci et al. 1999)
7. **Hints are steps, not answers.** The full answer appears only after an attempt. Fast guessing or hint-chaining triggers a worked example and an easier item, never a penalty. (Baker et al. 2004)
8. **Aim for 80 to 90 percent first-try success.** Step down after two errors in a row, and let confident children skip ahead after a short check. A fixed, well-ordered path is enough, and the app, not the child, sets the difficulty. The reason to aim high is that children who succeed practise more. It is not a cure for maths anxiety. (Jansen et al. 2013 and 2016; Wilson et al. 2019; Outhwaite et al. 2023)
9. **Strategy before fluency.** No fact enters recall practice until its strategy has been taught and named. (IES 2021)
10. **Fluency with no clock.** Many short recall items where the child produces the answer, immediate correction, progress shown as facts known. No countdown, no speed score, no speed reward. Response time may be used silently on the device to schedule practice, if the owner agrees. Expect somewhat slower growth in fact speed than a timed design would give: the three direct tests of timing found gains of roughly 0.1 to 0.5 standard deviations. (Fuchs et al. 2013; IES 2021; product rule)
11. **Space and mix everything.** Every session mixes new work, reviews that are due and older topics. New facts arrive a few at a time among known ones. (Murray et al. 2025 for spacing over days, a small to medium effect. Rohrer et al. 2015 for mixing, with older pupils. Rea & Modigliani 1985 for growing gaps inside one session.)
12. **Word problems by structure, never by keyword.** The child builds the bar model before calculating. Include misleading words and unneeded numbers on purpose. (IES 2021; Powell et al. 2022; Peltier & Vannest 2017)
13. **Teach both meanings.** Division as sharing and as grouping. Subtraction as taking away and as difference. Multiplication as groups and as arrays. (Fischbein et al. 1985)
14. **Fractions are fair shares and then numbers.** Equal parts are enforced by the scene. Fractions go on a number line early. Comparison tasks target whole-number thinking. (IES fractions guide; Hamdan & Gunderson 2017)
15. **Every wrong option is a real mistake.** In multiple-choice papers, each wrong option encodes a named misconception, choosing it triggers that explanation, and the tag reaches the parent report. Outside papers, prefer answers the child builds. (Butler & Roediger 2008; Brown & Burton 1978)
16. **Rewards only go up and never rank.** No leaderboards, no competition between children, nothing for speed. Rewards mark finishing and mastery, stay small, and are never the stated reason to play. Give choices that do not change the maths. (Clark et al. 2016 for no contests between single players; Deci et al. 1999; Cordova & Lepper 1996. The wider ban on competition is a product value. The research on team competition is mixed.)
17. **Keep the story between tasks.** During a task, show the model and the question in clean, simple art. Story scenes come before and after. (Clark et al. 2016, from comparing different studies. A deep story during the task did not help. A light setting did no harm.)
18. **Short sessions on many days.** About 10 minutes by default, 15 as an option, with a natural end. (Clark et al. 2016; spacing evidence. No study sets an exact length.)
19. **Bring the grown-up in.** One card per chapter with a thing to do together away from the screen, and a report by subskill and misconception. (Berkowitz et al. 2015; Wouters et al. 2013. Promising, not proven: the Berkowitz result depends on how much families used the app, and Clark et al. 2016 found no gain from added teaching.)
20. **Two languages, one set of models.** The child chooses the language and can replay any line in the other. Maths terms are taught as English and Tamil pairs on one picture. Tamil 90 and 900 and English teens get extra practice. (Dowker et al. 2008; Spelke & Tsivkin 2001; IES 2021 on mathematical language)

What the engine already does that fits these rules: spaced review at 1, 3, 7 and 14 days (`src/learning/review.ts`); mastery evidence that includes checks on a later day and in another format (`src/learning/mastery.ts`); a lesson plan that runs worked example, objects, less help, independent, different format, and a daily mix of needs, reviews and mixed work (`src/learning/planner.ts`); tentative error observations for parents (`src/learning/diagnosis.ts`); rewards that only go up (`src/learning/gamification.ts`).

---

## 12. What I could not verify

- **Byun & Joung 2018.** I confirmed the paper and that 17 of 33 studies had usable statistics. I could not confirm the pooled effect size.
- **Habgood & Ainsworth 2011.** The two headline findings and the sample sizes (58 and 16 children) are confirmed from the abstract and summaries. The full paper could not be reached, so the exact ages, the test statistics and the delayed-test result are not given. No independent repeat of the study was found.
- **Clark et al. 2016 subgroup numbers.** Now checked against the full-text tables in the fact-check pass. They match.
- **Pellegrini et al. 2021.** I did not see a separate effect size for technology programmes, only the abstract's statement that digital curricula showed few positive effects.
- **Kulik et al. 1990.** The often-quoted 0.52 effect for mastery learning could not be tied to this paper.
- **Jansen et al. 2013.** I confirmed the design and results from the abstract. Neither pass could confirm the exact success rates set for each group, or reach the full text.
- **Moyer-Packenham & Westenskow 2013.** The 0.34 figure comes from a later paper by the same authors. Sources disagree on how many studies were pooled.
- **Mix et al. 2017.** I could not read which group did better on which measure.
- **Siegler & Opfer 2003 and the 0 to 10,000 range.** The second-grade figure is from a magazine report. I found no direct source for number-line estimation on 0 to 10,000.
- **Peltier & Vannest 2017 and Lein, Jitendra & Harwell 2020.** The Peltier & Vannest authors, sample and effect sizes are now confirmed from the ERIC abstract. The Lein, Jitendra & Harwell figure (g = 0.56) and author names were not re-checked and remain from a database record and memory.
- **Powell, Namkung & Lin 2022.** Now confirmed from the paper's abstract. The abstract gives "less than 50%" and "less than 10%", not exact figures.
- **Baroody and colleagues on derived-fact strategies.** I confirmed the papers exist (2013, 2016). I could not read their results, so I relied on the IES guide for "strategy first".
- **Codding, Burns & Lukito 2011, Burns 2005 and cover-copy-compare.** I confirmed the papers and, for cover-copy-compare, a positive overall verdict. I could not confirm effect sizes.
- **Timed tests and anxiety.** I read two news reports that summarise both sides. I did not read Boaler's 2014 article, the 2022 "Science of Math" paper or the Maki et al. 2024 paper themselves. The fact-check pass re-read the Hechinger report and a record of the Maki et al. abstract, and they match what is written here.
- **Fuchs et al. 2013.** The effect sizes were confirmed from a search result that quotes the paper's Table 5. The full text could not be fetched in the fact-check pass, so the description of what the unspeeded practice involved rests on the abstract.
- **Berkowitz et al. 2015 and its critique.** The original finding, the published comment and the authors' reply were read as abstracts only.
- **Fuchs and colleagues on fractions.** Seen only through What Works Clearinghouse summaries. No effect size is given here for that reason.
- **Ni & Zhou 2005, Fischbein et al. 1985, Curcio 1987, Clements et al. 1999, Cordova & Lepper 1996, Ng & Lee 2009.** Described from abstracts or from later papers that cite them.
- **Length, money and scaled picture graphs.** The claims rest on search-level and teaching sources. I did not trace each figure to its original study. I found no research on teaching Indian rupees and paise.
- **Ordinals, "before, after, between" and the < and > symbols.** I found no research specific to teaching these at this age.
- **Session length.** I found no study that sets a best length for ages 6 to 9.
- **Spelke & Tsivkin 2001.** I confirmed the study and its design. The result as stated (facts retrieved more slowly in the untrained language, approximate tasks unaffected) is from my memory of the paper and from a later review's summary.
- **Subtraction bugs.** I confirmed the catalogue and the smaller-from-larger bug. The borrow-across-zero bugs are from memory.
- **Murray, Horner & Göbel 2025.** The figures are confirmed from the abstract and repository record. The full text was not read.
- **Kim et al. 2021 on time spent.** The statement that session length and number of sessions did not predict gains comes from summaries, not the paper.
- **Miura and colleagues.** The place-value advantage for regular number words is reported through later reviews.
- **Tamil number words.** The claim that Tamil is more regular than English comes from one paper's abstract. The word forms and the 90 and 900 trap are from my own knowledge plus Wikipedia and search results. A Tamil-speaking teacher should confirm the spellings and whether children really stumble there.
- **Bilingual maths apps.** I found no trial of two-language support inside a maths app, and no Indian study that measures maths gains from home-language or mixed-language teaching.
- **Age fit.** Several key studies used other ages: pre-schoolers (board games, patterns, shapes), Grade 4 and above (fractions trials, interleaving, hint abuse), adults (multiple choice, facts and language, badges). Where I applied them to ages 6 to 9, that step is inference.

---

## Claim check

A second researcher picked the twelve factual claims that carry the most weight in the design rules and tried to refute each one. The check was done on 27 December 2026. Sources were opened where possible: the full text for Clark et al. (Europe PMC copy), Wilson et al., Outhwaite et al., Sinha & Kapur, Rea & Modigliani, and both IES practice guides; the ERIC or publisher abstract for the rest. VERIFIED means the claim matches the source. PARTLY means the facts are right but the note said more than the source supports. UNVERIFIED would mean no source could be found. None of the twelve ended there.

| # | Claim in this note | Verdict | What the source says, and what was changed |
|---|---|---|---|
| 1 | Clark et al. 2016: games beat no game by g = 0.33 (57 studies), and improved designs beat standard ones by g = 0.34 (20 studies). Single sessions 0.08 against several sessions 0.44. Solo play without competition 0.45 against solo competitive play -0.06 (four studies). Schematic 0.48, cartoon 0.32, realistic -0.01. No story or thin story about 0.45, medium story -0.03. Enhanced scaffolding 0.41 | VERIFIED | Every number matches Tables 3 and 4 of the full text. Removed the "re-check before quoting" warning. Added what the note had left out: these are comparisons between studies, not experiments. Total play time did not predict the effect. The graphics gap weakened once other features were allowed for. A story unrelated to the learning did no worse than a relevant one. Direct tests of adding competition were inconclusive (0.33, CI -1.13 to 1.78). Added teaching made no difference in Clark et al. (0.36 against 0.32) |
| 2 | Habgood & Ainsworth 2011: children learned more from the version where the maths was the game mechanic, and chose it for about seven times longer | VERIFIED (abstract level) | Matches the paper's abstract and a news report. Added the sample sizes (58 children for learning, 16 for free choice), the two hours of play and the teacher's presence. Added that no independent repeat was found, and that Clark et al.'s own coding shows games with a rich built-in mechanic (g = 0.19) doing no better than single-mechanic practice games (g = 0.49). Design rule 1 now names a plain practice loop as the tested fallback |
| 3 | Outhwaite et al. 2023: higher gains appeared only when an app combined explanatory feedback, praise and a levelled path. Fixed or adaptive levelling made no difference. 15 of 23 apps were practice apps | PARTLY | The counts are right. What differs: "gain" was the app group's own before-to-after change, not a lead over controls. The bar was a within-group effect above 1. Only three of eight apps cleared it, each tested on 24 to 28 children aged 4 to 7, two with researcher-made tests. The two largest studies did not clear it. Fixed against adaptive is one app against two. "Fixed" means set from a placement check or by an adult. Rewrote the bullet in section 1 and the lines in sections 6 and 7.1, and softened "found necessary" to "point to" |
| 4 | Van der Kleij et al. 2015: explanatory feedback 0.49, correct answer only 0.32, right or wrong only 0.05, from 40 studies. Larger in maths, smaller below university | VERIFIED | Matches the ERIC abstract. Added that there were 70 effect sizes, that delayed feedback did worse, and that the advantage was clearest for understanding. This is now named as the main support for design rule 5 |
| 5 | Sinha & Kapur 2021: failing first beats teaching first (g = 0.36, 53 studies), but for Grades 2 to 5 the effect runs the other way | PARTLY | The overall figure is right and applies to understanding and transfer. Procedural skill showed no difference (g = -0.03). For Grades 2 to 5 the pooled effect is g = -0.09 from 25 comparisons, which the authors call low, and the confidence interval printed for it is inconsistent with the estimate. Reworded to "no evidence that failing first helps at this age" in the short version, section 6 and rule 4 |
| 6 | Wilson et al. 2019: the 85 percent rule (15.87 percent errors) was derived for gradient-descent learners on two-choice tasks and shown only in simulations, not in children. Other noise assumptions give about 82 or 75 percent | VERIFIED | Matches the full text: a perceptron, a two-layer network on handwritten digits, and a model of monkeys' motion learning. Laplacian noise gives 18.4 percent errors and Cauchy noise 25 percent. The authors say a learner with perfect memory has no sweet spot. No change |
| 7 | Jansen et al. 2013: 207 pupils, Grades 3 to 6, six weeks. Higher success rates led to more problems attempted and larger gains. Anxiety fell equally in all groups | PARTLY | The facts are right. What differs is the use made of them. Anxiety fell equally in the control group too, so a higher success rate did not lower anxiety. The gain came through more practice. A 2016 follow-up found that letting children choose their own success rate brought no benefit. The exact success rates could not be confirmed. Removed "for anxious children, err high" and rewrote the inference and rule 8 |
| 8 | Speeded practice builds fluency: Fuchs et al. 2013 found 0.51 on arithmetic and 0.21 on two-digit calculation for speeded against unspeeded practice, and IES 2021 rates timed activities as strong evidence (27 studies) | PARTLY | Both facts are right. What differs: the IES rating is for whole programmes that included timed activities, and the guide states that one part's effect cannot be separated. Only three studies in the guide compared timed with untimed versions of the same activity. All favoured timing, with effects of 0.09 to 0.42 by the guide's calculation, not all significant. The panel chair is the lead author of the 2013 trial. Rewrote the table row in 4.2, the paragraph in 4.3 and rule 10 |
| 9 | IES 2021 gives strong ratings to concrete and semi-concrete representations linked to notation (28 studies), number lines (14), word-problem teaching, and mathematical language (16). It advises strategy before fluency and against keywords | VERIFIED | Matches Table 1 and Appendix C. All six recommendations are rated strong. The word-problem rating rests on 18 studies. The keyword table and the fluency steps are as described. Added the same caution as in claim 8, and that no qualifying study measured geometry or statistics outcomes, which matters for chapters 6 and 8. Added the guide's two trials of strategy teaching against none (g = 1.48 and 0.37) under "strategy first" |
| 10 | Word problems: keywords pointed to the right operation in under half of one-step and under one in ten multi-step problems, from 214 problems (Powell et al. 2022). Schema instruction g = 1.57 and 1.09 on transfer, 21 studies, 3,408 pupils (Peltier & Vannest 2017) | VERIFIED | Both match their ERIC abstracts. Tags raised from "seen in a summary" to "abstract seen". Clarified that the 214 were routine word problems among released items for Grades 3 to 8. Added that the very narrow confidence interval in Peltier & Vannest (1.52 to 1.61) is a reason to read "large", not the exact figure |
| 11 | Spacing: in a classroom study with 44 third graders, practice at widening gaps nearly doubled retention of multiplication facts (Rea & Modigliani 1985). Spaced beats massed by g = 0.28 across 27 maths studies (Murray et al. 2025) | PARTLY | The Murray figures are right. Completed the citation (Murray, Horner & Göbel, *Educational Psychology Review* 37, article 75) and added the split between course-embedded (0.24) and isolated (0.43) studies, and the retrieval-practice figure (g = 0.18, seven studies, not significant). The Rea & Modigliani description was wrong in kind. Each child was seen alone for one short session, learned five facts with gaps of seconds between repeats, and was tested one minute later. It shows that growing gaps inside a session beat back-to-back repeats. It says nothing about review over days. Rewrote the bullet and reordered the sources under rule 11 |
| 12 | Berkowitz et al. 2015: 587 first graders whose families used a maths story app gained more than a reading-app control group, most of all with maths-anxious parents | PARTLY | The sample and the authors' conclusion are right. What differs: a published re-analysis (Frank 2016, *Science* 351, 1161) found no significant overall difference between the two groups. The authors replied that the effect lies in how much the app was used and in parent anxiety, and they stand by it. Reworded the bullet and marked rule 19 as promising, not proven |

Totals: 6 VERIFIED, 6 PARTLY, 0 UNVERIFIED.

### Other checks made on the way

These were looked up while checking the twelve. They are not part of the count.

- Confirmed as written: Wouters et al. 2013 (k = 77, N = 5,547; d = 0.29, 0.36, 0.26); Tokac et al. 2019 (d = 0.13, 24 studies); Kim et al. 2021 (36 studies, 285 effect sizes, +0.31 SD, and dosage not reliably linked to effect); Pellegrini et al. 2021 (87 studies, 66 programmes, tutoring +0.20); the EEF onebillion trial (113 schools, three months, minus two months for pupils on free school meals); Carbonneau et al. 2013; Barbieri et al. 2023; Rohrer et al. 2015; Hamdan & Gunderson 2017; Dowker, Bala & Lloyd 2008; Maki et al. 2024 (113 pupils); the IES fractions guide ratings (sharing minimal, number line moderate); the Hechinger Report account of the timed-test dispute, including the Baroody quotation; the NCTM position that timed tests "should be avoided"; and the 2024 critique saying no formal study of Times Tables Rock Stars exists.
- Added from those sources: the Deci et al. effect sizes for rewards tied to taking part, finishing and doing well; the Sailer & Homner findings on behaviour and on competition with collaboration; the Barbieri et al. finding that correct examples beat incorrect ones; the age range in Kulik et al. 1990.
- Tian et al. 2021, cited in section 3.5 as a failed repeat of the fraction number-line result, used Grades 4 and 5 and improper fractions. It is a weaker counter-example than it looks, but the section's caution still stands.

### What the fact-check could not do

- Read the full text of Habgood & Ainsworth 2011, Jansen et al. 2013, Fuchs et al. 2013, Van der Kleij et al. 2015, Powell et al. 2022, Peltier & Vannest 2017 or Berkowitz et al. 2015. Those verdicts rest on abstracts, database records or quoted tables.
- Confirm the success rates used in each Jansen et al. group.
- Find any independent repeat of the Habgood & Ainsworth study.
- Check the claims in sections 3.2 to 3.4, 8 and 9 beyond the items listed above. They were outside the twelve.

