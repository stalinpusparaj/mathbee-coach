# Number Garden Advance: gamification that helps learning, and calm competition practice (ages 6–9)

Written 27 December 2026. This is a research note. No code was changed.

**How to read this note**

- It extends `docs/research/design.md` (ages 5–7) and `docs/research/policy.md`. It does not repeat them.
- **Evidence** means what a study or an official document says. **Inference** means my own reasoning from that evidence. The two are labelled wherever the difference matters.
- Sources are cited inline as (Author Year, venue). Links are in section 10.
- A dagger (†) marks a source whose text I read in this session. Every other source rests on an abstract or a search-result snippet. Section 9 lists what I could not verify.
- A second reviewer re-checked 12 key claims on the same day and corrected the text in place. The verdicts and the changes are in the Claim check section at the end. A double dagger (‡) marks a source the second reviewer read in full.

---

## 0. Summary

1. Gamification gives small, real gains in learning. The gains come from a few elements, not from "adding game stuff".
2. The elements that help are the ones that tell the child something true about their own skill (mastery levels, progress charts, explained feedback) and the ones that put the maths inside the story.
3. Rewards promised in return for doing an activity the child already enjoys lower later interest in it, and they do so more in children than in adults. Praise words alone do not raise children's interest, but they do no harm. Surprise thank-yous do no harm.
4. Leaderboards, streaks that break, daily login gifts and chance-based prizes are built to raise short-term use. None has evidence of helping a 6–9-year-old learn maths. In adults, a streak shown as broken lowers later effort. The evidence on leaderboards is mixed: one small study found harm, others found more work done. The case against them here rests on the child's age and the app's values, not on proven harm.
5. Children of 7 and 8 start to compare themselves with classmates. So the older band needs more care about ranking, not less.
6. Each of the workbook's two model papers has 50 questions for 50 marks in 60 minutes. Model Paper 2 is all four-option multiple choice. Model Paper 1 is mixed: 19 multiple-choice questions and 31 written answers. Either way that is 72 seconds a question and a long sitting for a 7-year-old.
7. Good practice is: get it right without a clock first, then build speed on what is already right, in short bursts, against the child's own earlier score.
8. Multiple-choice tests can teach wrong answers to young children, mainly on hard questions, unless the right answer is shown. The one study with children showed it straight after each question. Short practice sets should do the same, and every mock must end with a review.
9. Parents help most when they get one small action, not a dashboard. A maths-anxious parent who "helps a lot" can make things worse, so the app should script the help.
10. One binding value needs an owner decision: the clock. This note recommends keeping all normal play untimed and allowing a clock only inside a parent-enabled exam rehearsal.

---

## 1. Which gamification elements help learning

### 1.1 The overall picture

| Source | What was pooled | Result | Limits |
|---|---|---|---|
| Sailer & Homner 2020, Educational Psychology Review | Experiments on gamified learning | Small gains: thinking and knowledge g = .49 (19 samples), motivation g = .36 (16 samples), behaviour g = .25 (9 samples). Story (the authors call it game fiction) and social interaction changed the size of the behaviour effect only. For behaviour, competition worked best when mixed with collaboration. | Only the knowledge effect held up in the most rigorous studies. The behaviour result rests on nine samples. I could not check how many of the studies involved primary-age children. |
| Bai, Hew & Huang 2020, Educational Research Review | 30 interventions, 3,202 learners | g = 0.50 on learning. Learners liked the enthusiasm and the feedback on how they were doing. Learners disliked it when it added nothing useful, or when it caused anxiety or jealousy. | Mixed ages and subjects. |
| Zainuddin et al. 2020, Educational Research Review | 46 studies, 2016–2019 | Reports gains in engagement, achievement and social connection, and also points to contradictory results. | A review, not a pooled effect size. |
| Clark, Tanner-Smith & Killingsworth 2016, Review of Educational Research | Digital games, K–16 | Games beat non-game teaching by g = 0.33. Better-designed versions of a game beat the plain version by g = 0.34. Simple visuals did as well as rich ones. | Games, not gamification. |
| Rodrigues et al. 2022, Int. J. of Educational Technology in Higher Education | 14 weeks, university | The effect dropped after about four weeks, then partly recovered. | Adults. |

**Inference.** Expect a modest lift, and expect part of it to fade after the first month. The design has to earn its keep through learning features, not novelty.

### 1.2 Element by element

| Element | What the evidence shows | Learning, or only engagement? | Use in Number Garden Advance |
|---|---|---|---|
| **Points** | Points, levels and leaderboards raised how much work adults did. They did not raise interest or felt competence (Mekler et al. 2017, Computers in Human Behavior). | Engagement only, unless the points carry information. | Keep nectar as a currency that never goes down. Never pay more for speed. |
| **Badges** | In a middle-school maths tutor, badges for *skill* went with rising confidence in strong pupils. Badges for *taking part* went with rising fear of looking bad in weak pupils (Abramovich, Schunn & Higashi 2013, ETR&D †; 51 pupils, correlational). In a study with adults, badges raised felt competence (Sailer et al. 2017, Computers in Human Behavior). | Helps when the badge states a real skill. | Badges only for mastery and for repair of a mistake. None for hours, days or volume. |
| **Leaderboards** | Mixed. In one university course, the class section with badges and a leaderboard ended with lower motivation, satisfaction and empowerment than the plain section, and the drop in motivation carried through to exam scores (Hanus & Fox 2015, Computers & Education; 71 students, two sections, not randomised, so the leaderboard cannot be separated from the badges or from the class). In a randomised study, students given a leaderboard spent more time on a project and did better on it (Landers & Landers 2014, Simulation & Gaming). In second and third grade, gamified maths lessons that included competition raised the amount of work done in the lesson, with more wrong attempts; learning afterwards was not measured (Jagušt, Botički & So 2018, Computers & Education; snippet only). Anxiety and jealousy are stated reasons learners dislike gamification (Bai et al. 2020). | Mixed for engagement. Untested for maths learning at this age. | None. The reasons are the child's age (2.1), the two-groups problem in 3.1 and the app's values, not proven harm. |
| **Levels** | Among eight maths apps tested with children aged 4–7, the ones with the largest gains all combined a levelled path, feedback that explains, and praise (Outhwaite et al. 2023, British Journal of Educational Technology ‡; 23 apps reviewed, 8 with usable results). This is a pattern across apps, not an experiment. | Linked to learning, when the level follows skill. | Levels follow mastery, not time played. |
| **Narrative** | Story changed the size of the behaviour effect (Sailer & Homner 2020). In a game built for ages 7–11, children learned more division when the maths *was* the game action (58 children). In a second study, 16 children free to choose played that version seven times longer (Habgood & Ainsworth 2011, Journal of the Learning Sciences; small samples, and later work has not always repeated this). Putting arithmetic in a fantasy context raised learning in primary pupils (Cordova & Lepper 1996, Journal of Educational Psychology). | Learning, when the maths is the story action. | Every maths act is a garden act. No story pasted on top. |
| **Avatars and customisation** | Avatars, stories and teammates raised the sense of belonging in adults (Sailer et al. 2017). Personal details and small choices raised learning in primary pupils (Cordova & Lepper 1996). | Motivation, with indirect learning gain. | Hive and bee customisation, cosmetic only. |
| **Collections** | No study found on collections and maths learning. In apps for 3–5-year-olds, virtual items and achievements used to keep the child playing were coded as manipulative lures (Radesky et al. 2022, JAMA Network Open †). | Unknown. Risk if used to prolong play. | Allowed when each item marks a skill and nothing is rare by chance. |
| **Quests** | Goal setting is a reason learners like gamification (Bai et al. 2020). Rewards promised for finishing a task lower later interest (Deci, Koestner & Ryan 1999, Psychological Bulletin †). | Mixed. | Quests become "today's plan": what to practise, not how much. |
| **Streaks** | A log that shows an unbroken streak raises later effort compared with a log that shows a broken one. The effect comes from how the log displays the past, not from what the person actually did. It is stronger when people blame themselves for the break and weaker when they can repair it (Silverman & Barasch 2023, Journal of Consumer Research; seven studies, adults). Children's-rights bodies list streaks among features that hold attention (5Rights, Disrupted Childhood, 2018 and 2023). | Engagement only. Harm when broken. | No streak that can break. See section 4. |
| **Daily rewards** | Daily rewards were coded as a lure to prolong play in apps for young children (Radesky et al. 2022 †). Games scholars name appointment play, where the game sets the time the player must return, as a dark pattern (Zagal, Björk & Lewis 2013). | Engagement only. | No reward for opening the app. Rewards follow learning acts. |
| **Random rewards** | In a settlement proposed in January 2025, the US regulator required a game publisher to stop selling loot boxes to under-16s without a parent's consent (FTC 2025). The EU's 2025 guidance for minors names loot boxes and engagement-driven virtual rewards as features to avoid. No evidence that chance prizes help learning. | Engagement only. | None. Surprises are fixed story beats, the same for every child. |
| **Social features** | Cooperative game play gave fifth-graders the best attitudes to maths (Ke & Grabowski 2007, BJET). Competing or collaborating both raised interest over solo play in middle-schoolers (Plass et al. 2013, Journal of Educational Psychology; 58 pupils). | Motivation. Learning when cooperative. | Local only: parent co-play and two-player cooperative play on one device. |

### 1.3 Rewards and interest: the part that matters most for children

**Evidence.**

- Preschoolers who were promised a prize for drawing later chose to draw less. Children who got the same prize as a surprise did not (Lepper, Greene & Nisbett 1973, Journal of Personality and Social Psychology).
- Across 128 experiments, rewards promised for taking part (d = −0.40), for finishing (d = −0.36) and for doing well (d = −0.28) all lowered later free-choice interest. That means how long people chose to carry on with the task once the reward had stopped. The figures are for tasks people found interesting to begin with; with a dull task there is little interest to lose. Unexpected rewards had no effect (d = 0.01). Rewards that did not depend on the task had no reliable effect (Deci, Koestner & Ryan 1999 †).
- The same review found age effects. Rewards for taking part or for finishing hurt children more (d = −0.46) than students (d = −0.25). Praise raised interest in students (d = 0.43) but not reliably in children (d = 0.11) (Deci et al. 1999 †).
- The finding is disputed. An earlier review judged the harm small and easy to avoid (Cameron & Pierce 1994, as described in Deci et al. 1999 †). In one feedback-rich learning game, external rewards did not harm fifth-graders' motivation (Filsecker & Hickey 2014, Computers & Education).

**Inference.**

- The risky pattern is a contract: "do five sums and you get a hat". The app's current quests `solve5` and `solve10` in `src/learning/fun.ts` are of this kind. They are mild, but they are the wrong shape for an older child.
- The safe patterns are three. First, information: a band or chart that shows a real skill. Second, a natural result inside the story: the flower opens because it was pollinated. Third, an occasional thank-you that was not promised.
- A thank-you must not come from a dice roll. A fixed story beat gives the surprise without the gambling-like schedule.
- Generic cheers ("Great job!") did not raise children's free-choice interest in the reward studies (Deci et al. 1999 †). They did no harm either, and every one of the most effective maths apps in Outhwaite et al. (2023 ‡) used them. That study could not separate praise from explanation. So keep the cheers. Feedback that names what the child did ("You checked it with subtraction") is information, so it should add more. That last step is my inference.

### 1.4 What "good" looks like in a maths app

**Evidence.** The maths apps with the largest gains in early primary combined three things: a levelled path, feedback that explains why an answer is right or wrong, and praise (Outhwaite et al. 2023 ‡). The finding comes from comparing eight apps tested with children aged 4–7. So it is a pattern, not proof, and the children were younger than this app's new band. Design quality mattered more than the medium (Clark et al. 2016).

**Inference.** For Number Garden Advance the core loop stays: act on the maths, see the garden respond, hear why. The meta-game sits around that loop and must never replace it.

---

## 2. Self-determination theory for a 6–9-year-old

Self-determination theory says people stay with an activity when it meets three needs: autonomy, competence and relatedness (Ryan & Deci 2000, American Psychologist; the standard reference, not re-read in this session). UNICEF's design framework for children's digital play uses the same three, and adds emotions, creativity, identity, inclusion and safety (RITEC-8, UNICEF and LEGO Group 2024; built with 787 children, mostly aged 8–12).

### 2.1 How this age differs from 5–7

| Change | Evidence | Design consequence |
|---|---|---|
| Starts to judge self against peers | In one study only second-graders, not first-graders, used classmates' results to judge their own (Ruble et al. 1980, Developmental Psychology; match to this paper is likely, not confirmed). The UK regulator notes that fitting in with peers grows in importance at 6–9 (ICO Children's Code, Annex B †). | No ranking of real children. Compare the child only with their own past. |
| Family is still the strongest influence, and clear rules are still followed | ICO Annex B †. | Parent-set rules work. Explain them simply. |
| Prefers games and creative activities | ICO Annex B †. | Building and decorating fit this age. |
| Prefers personal challenge to social competition at 7–11; fantasy peaks at 5–7 and a taste for realism grows from about 8; wants to express identity | de Droog 2020, Game Developer † (a researcher's synthesis, not a study). | Offer real tests of skill. Add real bee and garden facts. Let the child shape their hive. |
| Promised rewards cut interest more than in adults; praise alone does not raise it | Deci et al. 1999 †. | Use information and story results, not bribes. Keep cheers, but do not rely on them. |
| Grades lower interest; task comments raise it | With pupils of about 10–12, marks alone or marks with comments lowered interest and performance compared with comments alone (Butler 1988, British Journal of Educational Psychology). | Show what to work on. Do not show a grade or percentage as the headline. |
| Reading varies widely | ICO Annex B †. | Keep audio for every instruction. Add text, do not switch to text. |
| Likes collecting, jokes and riddles | Common observation. I found no study in this session. | Treat as inference. Test with children. |

### 2.2 Autonomy

**Evidence.** Choice raises interest (Patall, Cooper & Robinson 2008, Psychological Bulletin ‡; 41 studies). The effect was larger for children (d = 0.55) than for adults (d = 0.25), though that gap was not reliable under the stricter of the paper's two models. Two findings in the paper are easy to confuse.

- **How many choices in a row.** Making two to four choices worked best (d = 0.61). One choice gave less (0.21). Five or more gave less (0.32).
- **How many options in each choice.** Three to five options did a little better (d = 0.38) than two (0.20) or more than five (0.26). That difference was not statistically reliable.

Choices that do not change the lesson, such as a colour or a name, had the largest effect of any type (d = 0.59). In adults, surface game features did not move the sense of freedom (Sailer et al. 2017).

**Design moves.**

- Offer three expeditions at the start of a session, or two when the planner has only two good ones. All are approved by the planner, so every choice is a good one.
- Let the child pick the order of chapters where the prerequisite graph allows.
- Let the child pick which mistakes to fix first, and which timing mode to use in the Bee Challenge. The child may always pick a calmer mode than the parent set, never a harsher one.
- "Not today" is always a valid answer. No character argues with it.
- Never offer more than five options on one screen. Three is the usual number.
- Aim for two to four small choices in a session: which expedition, which seedling first, which colour for the hive. One choice is too few. A long chain of choices is too many.

### 2.3 Competence

**Evidence.** Levelled paths with explained feedback go with larger gains in early maths apps (Outhwaite et al. 2023 ‡; eight apps, ages 4–7). Badges and progress graphs raise felt competence in adults (Sailer et al. 2017). Skill badges help strong pupils; participation badges can hurt weak ones (Abramovich et al. 2013 †). Having pupils chart their own scores, with a goal to "meet or beat" their last one, is one step in a recommendation rated strong (IES Practice Guide 2021, Recommendation 6 †). Section 5.2 explains what that rating does and does not cover.

**Design moves.**

- A mastery map for the eight chapters. Each sub-skill shows one of three states: learning, secure, quick-and-secure.
- Bee Academy ranks earned by mastery only (section 7.4).
- A capstone test per chapter that checks real skill: mixed questions, no hints, no lives, free retries.
- A progress chart the child owns. It plots accuracy first. Pace is a second line that appears only after accuracy is high.
- Aim practice at roughly four right in five on the first try. That target is my inference from the app's existing mastery settings, not a figure from a study with children.

### 2.4 Relatedness

**Evidence.** Stories and teammates raise belonging (Sailer et al. 2017). A maths-story app used by parent and child together raised first-graders' maths over a school year, most for children of maths-anxious parents (Berkowitz et al. 2015, Science; 587 children). Cooperative play gives the best attitudes (Ke & Grabowski 2007). Working to a group score lowers pressure on any one child (IES 2021 †). The risk on this need is a character who pressures the child to stay, found in a quarter of young children's apps (Radesky et al. 2022 †).

**Design moves.**

- Story friends who each need one kind of maths. The friend thanks the child and is never sad when the child leaves.
- Co-play cards for a parent: one question to ask, one thing to praise.
- "Two-bee flight": two players on one device take turns and add to one shared honey total. No winner is named.
- A teach-back turn: the child explains a step to a younger bee by picking the right explanation. The idea that teaching helps the teacher is well known, but I did not check a source for it in this session.

---

## 3. Dark patterns and policy

### 3.1 What researchers and regulators object to

- **Radesky et al. 2022 †.** In 133 apps used by 160 children aged 3–5, 64.7% had a feature built to prolong play. Lures such as daily rewards and achievements were in 45.1%. Character pressure was in 24.8%. Made-up time pressure was in 17.3%. Blocked or hidden exits were in 45.9%. Only 19.6% of apps had none. The study covers younger children; the categories carry over.
- **ICO Children's Code †.** Standard 5 names reward loops, endless scrolling, notifications and autoplay as ways to extend use. It asks services to offer the choice to continue neutrally, with no hint that the child loses out by stopping, and to let children pause without losing progress. Standard 13 asks for nudges toward breaks and for pause and save tools at ages 6–9. The Code is law for online services that process children's data. Number Garden is offline, so it is not bound by it. It is still the best design standard available.
- **The Prodigy complaint.** In 2021 a coalition of 22 groups, led by the group now called Fairplay, asked the US regulator to investigate a popular maths game. The complaint said children saw up to four times more adverts than maths questions, that non-members were shown rewards they could not have, and that members' visible gear split classmates into two groups (Fairplay press release, 19 February 2021 †). These are a complaint's allegations, not a regulator's findings. The lesson for this app: never let a reward mark some children as lesser.
- **5Rights.** The Disrupted Childhood report (2018, updated 2023) lists streaks, autoplay and notifications among features that hold children's attention.
- **EU guidance 2025.** The European Commission's guidelines on protecting minors (July 2025) say features that feed excessive use should be off by default. The Commission's own summary names communication "streaks", read receipts, autoplay and push notifications. Law-firm summaries add a warning against virtual rewards used mainly to drive engagement. The guidelines are voluntary. They are the Commission's benchmark for online platforms under the Digital Services Act, so they do not bind an offline app. I read the Commission's summary page and law-firm summaries, not the full text.
- **Dark patterns in games.** Zagal, Björk and Lewis (2013) name grinding and playing by appointment as time-based dark patterns. A later paper disputes the framing (Deterding et al. 2020).

### 3.2 Google Play

`docs/research/policy.md` covers the Families policy and the Teacher Approved criteria in full. Three points matter for the older band.

- **Target audience.** The repository does not agree with itself on what is declared today. `docs/research/policy.md` and `docs/ANDROID.md` say ages 6–8. `docs/store/LISTING.md` says the listing is for ages 5 to 7 and tells the owner to select both "Age 5 and under" and "Ages 6-8". Check Play Console for what was actually submitted. Google's help page confirms the bands: 5 and under, 6-8, 9-12, 13-15, 16-17, 18 and over ‡. The 9-12 band counts as children, so the Families policy still applies. If the Advance content is aimed at 9-year-olds, add 9-12. If "Age 5 and under" is selected today, decide whether one app can honestly span preschool to age 9, or whether it should declare 6-8 and 9-12 only. That last point is inference. The app stays child-only either way.
- **Teacher Approved.** Reviewers rate appeal and healthy development together. A clock, a rank table or a guilt message would cost more than it gains.
- **No new data.** Two-player play and parent reports stay on the device. No names leave it. No notifications go to the child.

---

## 4. Streaks and daily habits, done ethically

**Evidence.**

- A streak shown as broken lowers later effort, most when the person feels at fault (Silverman & Barasch 2023; adults). The effect depends on what the log displays, so an app that never displays a breakable run avoids it.
- Spaced practice beats massed practice in maths by a small to medium margin (Murray, Horner & Göbel 2025, Educational Psychology Review; g = 0.28 over 27 studies, and g = 0.24 when the material was part of a real course). So a regular habit has real value. The streak mechanic is not needed to get it.
- Preschoolers were more likely to keep watching when a video app carried on by itself, and parents found this frustrating (Hiniker et al. 2018, CHI; I read the university's summary †). The researchers advise letting the child decide at a natural stopping point.
- The Indian Academy of Pediatrics advises under two hours of screen time a day at ages 5–10, and that screens must not displace sleep, play, family time or study (IAP 2021 guidelines, Indian Pediatrics 2022).

**Design rules.**

- Count "garden visits" as a total that only grows. The app already does this in `gardenVisits()`. Never show a run of days that can reset.
- Let the parent set a weekly rhythm, for example four days. Rest days are part of the plan and are shown as rest, not as gaps.
- A week is "tended" when the planned days are met. A week that is not met is simply not marked. Nothing is taken away.
- No reward for opening the app. No reward that is better on day 7 than on day 1.
- No message to the child when they are away. A reminder, if ever added, goes to the parent, is off by default and sits behind the parent gate.
- Keep the session cap and the daily limit. Checks happen between activities, never mid-question.
- At the cap, the session ends with a closing scene and two buttons: see the garden, or done. No offer of more.
- Missing a day never changes what the child can do next. The planner just picks up the due reviews.

---

## 5. Preparing for a timed competition paper (multiple choice and written answers)

### 5.1 What the exam looks like

The workbook has two model papers. Each has 50 questions. Each cover page shows maximum marks 50 and time 60 minutes, with boxes for percentage, grade, a qualified-or-participant remark and a position. The second reviewer checked this against the photos of printed pages 169 to 173 and the converted text of pages 177 to 183.

The two papers are not the same kind of paper.

- **Model Paper 2** is 50 multiple-choice questions with four options each.
- **Model Paper 1** is mixed. Questions 1–26 and 43–47 need a written answer: count and write; put nine numbers in ascending and in descending order; write <, > or =; write the number that does not belong; find the missing number; continue the pattern; read a calendar. Questions 27–42 and 48–50 are four-option multiple choice. That is 31 written answers and 19 multiple-choice questions.

The workbook says the model papers only show the pattern, and that the real paper need not be of the same type. Both papers use numbers below about 100, which is easier than several of the workbook's own chapters. That last point is the reviewer's observation; check it against the curriculum notes.

**What follows.** The pace is 72 seconds a question on average. Some written questions hold more than one answer, so the real pace is uneven. The sitting is an hour. The form has a place for a position, so children are probably ranked. The app cannot change that, so its job is to make both formats familiar and the child's skills secure. A rehearsal that offers only four-option questions would prepare the child for half of what the workbook shows.

### 5.2 Accuracy first, then speed

**Evidence.**

- The US Institute of Education Sciences recommends regular timed activities to build fluency, and rates the evidence strong (27 studies). Its steps: use only content the child has already learned; make sure the child has an efficient method first; keep the activity to 1–5 minutes; start with easier items; have the child chart their own scores; correct errors at once using the taught method. It adds that a shared group goal lowers pressure (IES Practice Guide 2021 †). The guide is written for small-group help for pupils in grades K–6 who struggle with maths, so applying it to all children is a step of inference.
- The "strong" rating needs care. The 27 studies tested whole tutoring programmes in which a short timed activity was one part. The full guide says it cannot tell which part of a programme produced the gain (IES 2021, full guide ‡, Appendix C). It also says timed activities must not be used to teach new ideas, and that timed worksheets by themselves do not build fluency. For pupils who feel anxious, the panel advises not facing them with a large number of problems at once, and telling them they are not expected to finish every one. That advice is panel opinion.
- The one study here that isolates speed is Fuchs et al. (2013, Journal of Educational Psychology). At-risk first-graders had 25 minutes of number teaching plus five minutes of practice, three times a week for 16 weeks. The 195 children whose practice was speeded gained more than the 190 whose practice was unspeeded: effect size .51 on simple arithmetic and .21 on two-digit calculation. The two groups gained about the same in number knowledge (.11) and word problems (.04).
- Drill with a worked model gave the largest gains in basic-fact fluency across 17 single-case studies (Codding, Burns & Lukito 2011, Learning Disabilities Research & Practice).

**Inference.** Speed work belongs on facts and steps the child already gets right: number bonds, tables, place-value reading, carrying and borrowing steps. It does not belong on word problems or new ideas. Short bursts fit the evidence. A daily hour does not.

### 5.3 Does a clock cause anxiety?

**Evidence.**

- Maths anxiety is already present in first and second grade. It hurt the children with the strongest working memory most, because worry uses up the memory their better methods need (Ramirez et al. 2013, Journal of Cognition and Development; 154 children).
- Maths anxiety is more strongly tied to poor results on timed tests than on untimed ones. Securing basic skills is the first defence (Beilock & Willingham 2014, American Educator †).
- The claim that timed tests *cause* maths anxiety rests mostly on opinion pieces (Boaler 2012, Education Week). A US maths teachers' body advises against timed tests (NCTM position statement; snippet only).
- The one direct test I found saw no difference in reported anxiety, or in scores, between open timing and hidden timing in 113 fourth- and fifth-graders. Harder problems raised anxiety in both conditions. Note what was compared. Every task was stopped after two minutes; the only difference was whether the pupils were told. So the study shows that knowing about the clock added no worry. It does not show that time limits are harmless, and pupils may have guessed they were timed. The sample was small and the children were older than this app's band (Maki et al. 2024, Journal of School Psychology, as reported by Education Week †).
- Eight weeks of one-to-one tutoring lowered maths anxiety in anxious third-graders (Supekar et al. 2015, Journal of Neuroscience; 46 children, no control group).

**Inference.** The clock is not harmless and not poison. Difficulty and stakes drive the worry. So: time only easy, secure material at first; keep stakes at zero; never compare children; make the clock optional; and treat skill-building as the main anxiety treatment.

### 5.4 Self-referenced goals

**Evidence.** Goals to match or beat one's own earlier score are recommended practice (IES 2021 †). Personal-best goals predict later gains in numeracy and engagement in long-term school studies (Martin 2006, British Journal of Educational Psychology; Martin & Elliot 2016, Learning and Individual Differences). The same Education Week report says that comparing pupils' times can embarrass and demotivate, while many pupils find purpose in beating their own time (Education Week 2024 †; a reporter's summary, not a study).

**Design rule.** The only comparison shown to the child is with their own past. An improvement is announced. A drop is not shown to the child; it appears as a trend in the parent report.

### 5.5 Multiple choice has its own trap

**Evidence.**

- Second-graders (aged 6–8) who took a multiple-choice test later gave some of its wrong options as answers. With no feedback, the test still helped on easy questions; on hard questions the harm outweighed the gain. Showing the correct answer straight after each choice removed the harm (Marsh, Fazio & Goswick 2012, Memory).
- In adults, feedback given at once and feedback given after a delay both raised later correct answers and cut repeats of the wrong options (Butler & Roediger 2008, Memory & Cognition). I found no test with children of this age of feedback held to the end of a paper.

**Design rule.** No mock paper may end without the child seeing the right answer to every question they got wrong or skipped. If the child stops before the review, the review is the first thing offered next time. Where exam realism is not the point (Sprints and everyday practice), show the right answer straight after each question, because that is the form of feedback tested with children. The trap applies to multiple-choice questions only. Written-answer questions show no wrong options.

### 5.6 Test-wise skills worth teaching

**Evidence.** Test preparation raises scores modestly overall (g = 0.26; Hao, Baird, El Masri & Double, Oxford; year not confirmed). A meta-analysis of test-taking training in primary grades exists (Scruggs, White & Bennion 1986, Elementary School Journal), but I could not read its results. England's national curriculum for Year 3 (ages 7–8) expects pupils to estimate an answer and check it with the inverse operation, so these are ordinary maths skills for this age.

**Inference.** Teach only strategies that are themselves maths. They transfer to the classroom. Do not teach tricks about how tests are written.

| Bee tip | What the child does |
|---|---|
| Read the question's last line first | Find what is being asked before computing. |
| Guess the size first | Round and estimate. Cross out options that are far off. |
| Check the ones digit | For sums, differences and products, the last digit rules out options fast. |
| Fly it backwards | Check a subtraction by adding, a division by multiplying. |
| Try it in | With two options left, put each back into the question. |
| Skip and come back | Flag a hard one and move on. Return with spare time. |
| Leave no flower unvisited | Answer every question, but only if the parent has confirmed there is no penalty for wrong answers. |

### 5.7 Learning from mistakes

**Evidence.** Pupils who studied worked examples containing errors did no better on the day but did better a week later (d = .33; McLaren, Adams & Mayer 2015, Int. J. of Artificial Intelligence in Education; 390 middle-schoolers, decimals). The IES guide asks for errors to be corrected at once with the taught method, and for the child to say why the new answer is right (IES 2021 †).

**Design.** A "Mistake Garden". Each wrong or skipped question becomes a seedling. Tending it means: try again untimed with hints; if still wrong, see the worked steps and the name of the trap; then answer a fresh twin question. A seedling blooms after two correct twins on two different days.

### 5.8 Spacing and mixing

**Evidence.** Spaced practice helps in maths (g = 0.28; Murray, Horner & Göbel 2025). Mixed practice sets beat blocked sets a month later in seventh grade (Rohrer, Dedrick & Stershic 2015, Journal of Educational Psychology). I found no mixing study with 6–9-year-olds. The same 2025 review found the evidence for self-testing in maths inconclusive (g = 0.18 over seven studies, with a confidence interval that crosses zero).

**Inference.** Use the app's existing review intervals in `src/learning/review.ts` for mock papers too. Mix chapters once each is secure. Treat the benefit of mixing at this age as likely, not proven.

### 5.9 Mindset and what to say

**Evidence.**

- Growth-mindset programmes have weak effects on attainment (Sisk et al. 2018, Psychological Science). The better the study, the smaller the effect: d = 0.05 overall and 0.02 in the best studies (Macnamara & Burgoyne 2023, Psychological Bulletin). Another review finds benefits for some groups (Burnette et al. 2023, Psychological Bulletin). A trial in 101 English primary schools found no gain in maths or reading for 10–11-year-olds (Foliano et al. 2019, Education Endowment Foundation).
- Consoling a child with the message that not everyone is good at maths lowers motivation. Saying the work is hard, that the child can do it, and giving a concrete next step works better (Beilock & Willingham 2014 †).
- Writing about worries before a test helped older students. The same authors say it may not suit young children, and that what helps the youngest is still unknown (Beilock & Willingham 2014 †).

**Inference.** Do not build mindset lessons. Build the things mindset talk points at: visible growth on a chart, mistakes that turn into fixed skills, and specific strategy feedback. Before a challenge, a short calm routine and a neutral line about nerves is reasonable. It is untested at this age, so keep it optional and brief.

---

## 6. The parent's role

**Evidence.**

- Parent and child doing short maths stories together raised first-graders' maths, most where the parent was anxious about maths (Berkowitz et al. 2015, Science). A published critique questioned the analysis; the authors stood by it.
- Children of maths-anxious parents learned less maths in a year and grew more anxious, but only when those parents helped with homework often (Maloney et al. 2015, Psychological Science; 438 children, correlational).
- One-sentence weekly messages to parents cut course failure from 15.8% to 9.3% in a secondary summer school. Messages about what to improve worked better than messages about what went well (Kraft & Rogers 2015, Economics of Education Review).
- Texts giving parents of preschoolers one specific tip a week raised home learning activity and children's skills (York, Loeb & Doss 2019, Journal of Human Resources; 1,031 parents).

**Inference.** Unscripted help from a worried parent can backfire. Short, specific, scripted help works. The parent report should lead with one action.

**Design rules.**

- **One action a week.** The report opens with one line: the sub-skill, a five-minute activity, and the words to say. Charts come second.
- **Scripts, not scores.** Each co-play card gives a question to ask and a thing to notice. It never asks the parent to explain a method.
- **Printable practice.** A 10-question sheet built from this week's seedlings, and a full model-format paper for a pencil rehearsal. The app already prints practice sheets through the Android shell (`src/app/platform.ts`, `PrintScreen`).
- **After the real exam.** A short parent card: ask what felt easy and what felt hard; name one thing the child did well; do not console with "maths is not for everyone".
- **Limits.** The parent sets the weekly rhythm, the session length, the daily limit and whether the exam clock is allowed. All sit behind the parent gate.
- **Two bees.** A parent can join a cooperative round on the same device.

---

## 7. Meta-progression that fits a bee and garden world

These are original proposals. Each lists what it is, why, and the guardrail.

### 7.1 The hive (build and decorate)

- **What.** The child grows a hive cell by cell. Each chapter adds a room: the Counting Comb, the Carry Kitchen, the Sharing Hall, the Measure Workshop, and so on. Nectar buys furniture and colours.
- **Why.** Creative activity suits this age (ICO Annex B †). Customisation supports identity and belonging (Sailer et al. 2017; RITEC-8).
- **Guardrail.** Cosmetic only. Rooms open by mastery. Nothing decays. Nothing is rare. Decorating does not earn nectar, so it cannot become a grind.

### 7.2 Flowers and cross-pollination (collect and combine)

- **What.** Each sub-skill has a flower. Securing the skill plants it. Two secure flowers from different chapters can be crossed to grow a named hybrid, shown in a field guide. The child grows the hybrid by answering a short mixed set from both skills.
- **Why.** It rewards mixing chapters, which is likely to help retention (5.8).
- **Guardrail.** Every recipe is fixed and visible in advance. The same parents always give the same hybrid. No chance, no duplicates, no timer.

### 7.3 Seasons

- **What.** The garden moves through spring, summer, monsoon and harvest. New scenery and story appear each season.
- **Why.** Fresh content counters the fade after the first month (Rodrigues et al. 2022).
- **Guardrail.** The season turns when the child completes a set of learning acts. It never turns with the real calendar. Nothing from a past season is closed off.

### 7.4 Bee Academy ranks

- **What.** One rank per chapter, shown as a coloured band on Buzzy's wing: Nurse, Builder, Forager, Scout, Navigator. A rank is earned by being secure in the chapter's sub-skills on at least two different days, then passing the chapter capstone.
- **Why.** A rank that states a real skill supports competence (Abramovich et al. 2013 †; Outhwaite et al. 2023).
- **Guardrail.** Earned by mastery only. Never by time, days or speed. Never lost. Not shown beside any other child's rank.

### 7.5 Expeditions

- **What.** A three-stop trip chosen from three on offer, or two when the planner has only two. Each stop is a short activity from the plan. One stop is always a review.
- **Why.** Real choice supports autonomy (Patall et al. 2008).
- **Guardrail.** Every option is planner-approved. An expedition fits inside one session. An unfinished one waits; it does not expire.

### 7.6 Honey recipes

- **What.** Each chapter yields an ingredient: clover from numbers, lavender from addition, thyme from subtraction, sunflower from multiplication, and so on. A recipe needs ingredients from three or four chapters. Finished jars sit on a shelf in the hive, and a story friend receives one.
- **Why.** It makes mixed practice the natural way to finish something. The recipe is a visible plan for the week.
- **Guardrail.** One ingredient per secure answer set, with a small daily ceiling. Ingredients never spoil. Recipes are fixed and shown. No recipe needs more than a week of normal play.

### 7.7 A friendly rival

- **What.** Zip the dragonfly trains for the same Great Garden Fair. In a challenge, Zip flies at the child's own best pace from last time. The game says so plainly.
- **Why.** Children of 7–11 prefer personal challenge to social competition (de Droog 2020 †). A rival gives the feel of a race without ranking real children (see 1.2 on leaderboards and 2.1 on age).
- **Guardrail.** Zip is kind, never gloats and never loses anything to the child. Finishing after Zip changes nothing. Zip's pace is always the child's own past, so the comparison stays self-referenced.

### 7.8 What to change in today's systems for this band

| Today | Issue | Change |
|---|---|---|
| Quests `solve5` and `solve10` | A promised reward for volume (1.3) | Replace with plan quests: "tend two seedlings", "visit two chapters", "try one bee tip". |
| Daily gift picked by a hash of the date | Reads as a surprise for returning | Let the child choose today's ingredient after a session. Show what tomorrow offers only as a plan, not as a hook. |
| Generic cheers | Praise alone did not raise children's interest (Deci et al. 1999 †), but every one of the most effective apps in Outhwaite et al. (2023 ‡) used it | Keep the cheers. Add specific strategy feedback lines. |
| Garden levels from lifetime nectar | Measures volume | Keep, and add mastery ranks beside them. |
| `dailyLimitMin` tops out at 30 | A full paper is 60 minutes | A full paper needs the parent gate each time and counts as that day's play. |

---

## 8. Recommendations

### 8.1 Ranked gamification systems

Ranked by expected learning value, then by safety.

1. **Mastery map and Bee Academy ranks**
   - Purpose: show real skill; set the next goal.
   - Evidence: levelled paths with explained feedback go with the largest gains in early maths apps (Outhwaite et al. 2023 ‡; eight apps, ages 4–7); skill badges help, participation badges can harm (Abramovich et al. 2013 †).
   - Guardrail: mastery on two separate days; never time, days or speed; never lost; never compared.
2. **Explained feedback and the Mistake Garden**
   - Purpose: turn errors into secure skills.
   - Evidence: explained feedback (Outhwaite et al. 2023 ‡); error examples help a week later (McLaren et al. 2015); the right answer shown straight after each question removes the multiple-choice trap (Marsh et al. 2012).
   - Guardrail: no count of mistakes shown; no red crosses; at most five seedlings in one sitting.
3. **Maths as the story action**
   - Purpose: keep attention on the maths.
   - Evidence: intrinsic integration (Habgood & Ainsworth 2011; small samples); game fiction changed behaviour outcomes (Sailer & Homner 2020).
   - Guardrail: no cliff-hanger at session end; no character guilt; help is never withheld for story reasons.
4. **Bee Challenge** (section 8.3)
   - Purpose: make the exam format familiar; build pace on secure skills.
   - Evidence: timed activities on learned content, as one part of a tutoring programme (IES 2021 †); five minutes of speeded practice (Fuchs et al. 2013). I found no study of a 60-minute timed paper at this age.
   - Guardrail: parent-enabled clock; review always follows; no rank.
5. **Honey recipes**
   - Purpose: spaced, mixed practice across chapters.
   - Evidence: spacing g = 0.28 (Murray et al. 2025); mixing in older pupils (Rohrer et al. 2015).
   - Guardrail: fixed recipes; no chance; no spoilage; daily ceiling.
6. **Personal-best chart**
   - Purpose: self-referenced goals.
   - Evidence: IES 2021 †; Martin 2006.
   - Guardrail: accuracy first; only gains are announced to the child; never shared.
7. **Chapter capstones ("Queen's Trials")**
   - Purpose: a real test of skill; optimal challenge.
   - Evidence: personal challenge suits 7–11 (de Droog 2020 †); felt competence (Sailer et al. 2017).
   - Guardrail: no lives; free retries; failing blocks nothing except the rank.
8. **Expeditions with a choice of path**
   - Purpose: autonomy.
   - Evidence: Patall et al. 2008; Cordova & Lepper 1996.
   - Guardrail: three options as a rule, never more than five; all planner-approved.
9. **Parent co-play and Two-bee flight**
   - Purpose: relatedness; talk about maths at home.
   - Evidence: Berkowitz et al. 2015; Ke & Grabowski 2007; group goals (IES 2021 †).
   - Guardrail: cooperative score only; scripted prompts; nothing leaves the device.
10. **Parent report with one action, plus printables**
    - Purpose: turn data into help.
    - Evidence: Kraft & Rogers 2015; York et al. 2019; Maloney et al. 2015.
    - Guardrail: behind the parent gate; no ranking; no alarm language.
11. **Hive building and decoration**
    - Purpose: identity, creativity, a reason to return that is not a hook.
    - Evidence: ICO Annex B †; Sailer et al. 2017.
    - Guardrail: cosmetic; no scarcity; decorating earns nothing.
12. **Flower field guide with cross-pollination**
    - Purpose: make secure skills visible; reward mixing.
    - Evidence: indirect only. Collections can be lures when used to prolong play (Radesky et al. 2022 †).
    - Guardrail: one fixed way to earn each flower; no chance; no "last chance".
13. **Weekly rhythm and garden visits**
    - Purpose: a steady, spaced habit.
    - Evidence: spacing; broken streaks demotivate (Silverman & Barasch 2023).
    - Guardrail: nothing resets; rest days planned; no message to the child.
14. **Friendly rival at the child's own pace**
    - Purpose: the feel of a race without ranking children.
    - Evidence: de Droog 2020 †. The evidence on leaderboards is mixed (Hanus & Fox 2015; Landers & Landers 2014), so this rests on the age argument in 2.1.
    - Guardrail: the pace is the child's own past and the game says so; no loss.
15. **Plan quests**
    - Purpose: tell the child what to practise today.
    - Evidence: goal setting is valued (Bai et al. 2020); contract rewards harm (Deci et al. 1999 †).
    - Guardrail: at most three; about variety and repair, not volume; no penalty.

### 8.2 Never do

- No leaderboard, league or rank of real children. No sharing of scores.
- No streak that can break. No "you lost your streak". No way to buy or earn a streak back.
- No reward for opening the app. No calendar where later days pay more.
- No chance-based reward: no mystery box, wheel, card pack or rare drop.
- No lives, hearts or energy. No losing nectar, flowers, ranks or hive parts.
- No clock in normal play. No clock that is on by default. No ticking sound, flashing or red.
- No reward, badge or nectar for raw speed.
- No percentage, letter grade or pass/fail shown to the child.
- No "one more?" at the end of a session. No autoplay into the next activity.
- No character who is sad, lonely or disappointed when the child stops.
- No limited-time content, expiring item or real-calendar event.
- No reward that marks one child as better off than another.
- No promise of a prize for doing a set amount of maths.
- No notification to the child. No ads, purchases, links out or data collection.
- No mock paper without a review of every wrong and skipped question.
- No test trick that is not maths.
- No consoling line that maths is not for everyone, in the app or in parent scripts.

### 8.3 Proposal: the Bee Challenge

**Purpose.** A calm rehearsal of the competition format. It measures; the practice plan teaches.

**Owner decision needed.** The app's rule is "nothing timed". This proposal keeps that rule everywhere except one place: an exam clock inside the Bee Challenge, off by default and switched on by a parent.

#### Sizes

| Size | Questions | Content | At exam pace |
|---|---|---|---|
| Sprint | 10 | One chapter, secure sub-skills only | 12 minutes |
| Half paper | 25 | Mixed chapters | 30 minutes |
| Full paper | 50 | Mixed chapters, in the proportions of the model papers | 60 minutes |

- One mark each. Question types follow the two model papers (5.1): four-option multiple choice, and written answers. The written types are: type a number, put a set of numbers in order, choose <, > or =, pick the one that does not belong, fill a gap in a pattern, read a calendar.
- A paper can be all multiple choice, like Model Paper 2, or mixed, like Model Paper 1. Mixed is the default, because the workbook says the real paper may follow either pattern. A parent who knows the real format can set it.
- A chapter enters the mix once at least half its sub-skills are secure. A parent can open all chapters.
- The full paper uses the rules the parent has confirmed in the competition settings. Until then it uses 50 questions and no clock.
- Questions appear in the exam language chosen by the parent.

#### Timing options

| Mode | What the child sees | When it is offered |
|---|---|---|
| **Open sky** | No clock. Time is recorded silently. | Always. It is the default. |
| **Sun path** | A sun crosses the sky toward a par time. No numbers, no sound, no colour change. At sunset nothing happens; the child finishes. | After two papers of that size at 80% or better, on two different days. |
| **Exam clock** | Minutes left, as on a wall clock. One soft chime at half time and one at five minutes. At zero the paper closes. | Only if a parent has switched it on, and after two Sun path papers of that size at 80% or better, finished inside par. |

- Par has two steps: gentle (108 seconds a question) and exam (72 seconds a question).
- The child may always choose a calmer mode. The app never moves a child to a harder mode by itself; it offers.
- If accuracy under a clock falls 15 points below the child's Open sky accuracy, the parent report suggests going back to Open sky for that chapter.

#### During the paper

- A 20-second start: Buzzy stretches, one slow breath, one bee tip. It can be skipped.
- Free movement between questions. A petal marker flags a question for later. A small map shows answered, flagged and not yet seen.
- Questions appear one at a time, and the map groups them in tens. The IES panel advises against facing an anxious pupil with a large number of problems at once (panel opinion, written about worksheets).
- On a multiple-choice question the child can cross out an option, as with a pencil.
- No hints. Buzzy stays quiet and still.
- **Sprint:** the right answer is shown, plainly, after each question. This matches the fluency advice (IES 2021 †) and the one child study of the multiple-choice trap (Marsh et al. 2012).
- **Half and full papers:** no right or wrong is shown until the end. This matches the exam, and the review comes straight after. Feedback held to the end is supported in adults only (Butler & Roediger 2008). So the review must start in the same sitting, and these papers should stay rare.
- A pause button stops the clock and hides the question. It is always there, in every mode.
- Zip flies alongside at the child's own earlier pace, in Sun path mode only.

#### At the end

Shown in this order.

1. **Finishing.** "You flew the whole trial." A challenge flower blooms in the garden. It is the same flower whatever the score.
2. **Accuracy as a count.** "41 of 50 flowers pollinated." No percentage, grade, pass mark or position.
3. **Own best.** Shown only when it is a gain: "3 more than last time." If there is no gain, this line is left out.
4. **Time.** Open sky: "You took about 40 minutes." Sun path: "Finished before sunset" or "Finished after sunset". Exam clock: minutes used, and "4 not reached" in neutral colour. Not-reached questions are never called wrong.
5. **Chapter petals.** Eight petals, each "strong" or "growing". Two "growing" petals are named as next steps.
6. **Seedlings.** The wrong and skipped questions, as a count of seedlings to tend.
7. **Two buttons.** "Tend my seedlings" and "Done for today". No button to start another paper.

#### The review

- Up to five seedlings in one sitting. The rest wait in the Mistake Garden.
- For each: the question again, untimed, with hints. If right, the fix is celebrated. If not, worked steps and the name of the trap, then a fresh twin question.
- If the child leaves, the review is the first offer next session.
- Every wrong or skipped question shows its right answer at least once before the paper is filed.

#### How results feed the practice plan

- Each missed question tags its sub-skill with one of four causes:
  - **Idea slip:** also wrong in untimed practice. Goes back to teaching.
  - **Pace slip:** right when untimed, wrong or not reached under a clock. Goes to short sprints on that sub-skill.
  - **Trap slip:** the chosen option matches a known error, such as a missed carry or swapped place values. Goes to error-spotting practice.
  - **Reading slip:** right on a second look with no help. Goes to the "last line first" tip.
- The sub-skill re-enters spaced review at the first interval.
- For the next three sessions the planner draws about half its questions from seedling skills, about a third from due reviews and the rest from new work.
- A sub-skill that was right but took more than twice par is queued for sprints. Sprints never include a sub-skill that is not yet secure.
- A seedling blooms after two correct twins on two different days.
- The parent report gets one action for the week, and a printable sheet built from the seedlings.

#### Limits and spacing

- At most one half or full paper in a day. A full paper needs the parent gate each time and counts as that day's play.
- Suggested rhythm, to be tuned with real families: one half paper every two weeks when the exam is far off; one paper a week in the last six weeks, alternating half and full; no more than three full Exam clock sittings before the exam; nothing new on the day before.
- These intervals are my judgement. The evidence supports spacing, not these exact numbers.

#### Rewards

- A fixed ribbon for the first Sprint, the first half paper and the first full paper finished.
- A seedling that blooms plants its flower in the garden.
- Nothing is paid for score or for speed. Pace appears on the child's chart as information only.

---

## 9. What I could not verify

- **Read as abstract or snippet only.** Sailer & Homner 2020 (the behaviour figure, g = .25 over nine samples, is now confirmed from the abstract); Bai et al. 2020; Zainuddin et al. 2020; Clark et al. 2016; Rodrigues et al. 2022; Hanus & Fox 2015 (a 2018 correction exists, and neither reviewer could find what it changes; the sample of 71 comes from an indexed abstract); Mekler et al. 2017; Sailer et al. 2017; Habgood & Ainsworth 2011; Cordova & Lepper 1996; Filsecker & Hickey 2014; Ramirez et al. 2013; Fuchs et al. 2013; Codding et al. 2011; Martin 2006 and Martin & Elliot 2016; Marsh et al. 2012; Butler & Roediger 2008; McLaren et al. 2015; Rohrer et al. 2015; Supekar et al. 2015; the mindset reviews and the EEF trial; Berkowitz et al. 2015; Maloney et al. 2015; Kraft & Rogers 2015; York et al. 2019; Silverman & Barasch 2023; Plass et al. 2013; Ke & Grabowski 2007; Butler 1988; the IAP guidelines; RITEC-8. Patall et al. 2008 and Outhwaite et al. 2023 left this list after the second reviewer read them in full.
- **Lepper, Greene & Nisbett 1973.** I did not open the paper. The size of the drop in drawing time is not confirmed.
- **Ruble et al. 1980.** The search found a matching abstract but not the paper's own record. The journal reference in section 10 is from memory.
- **NCTM position on timed tests, Cameron & Pierce 1994, Deterding et al. 2020, Ryan & Deci 2000.** Cited from secondary mentions or from memory. Not opened.
- **Scruggs, White & Bennion 1986.** I could not read its effect sizes or how they vary by grade.
- **Hao et al.** The publication year of the test-preparation meta-analysis is not confirmed.
- **The 2025 spacing meta-analysis.** Now confirmed as Murray, Horner & Göbel 2025 from the ERIC record. Abstract only.
- **EU guidelines 2025, 5Rights reports, Zagal et al. 2013.** Read through summaries, not the original text.
- **The Prodigy complaint.** I read the press release, not the complaint itself.
- **ICO Children's Code.** The ICO site refused automated access. I read version 2.1 from a copy hosted elsewhere. Check quotes against ico.org.uk.
- **Maki et al. 2024.** Read through Education Week's report and a search summary of the abstract.
- **Fuchs et al. 2013.** The design and sample sizes come from the abstract. The effect sizes .51, .21, .11 and .04 come from a search summary of the paper's Table 5; the paper's own page refused automated access.
- **Landers & Landers 2014 and Jagušt et al. 2018.** Added by the second reviewer from abstracts and search summaries. Not opened.
- **The exam format.** Fifty marks, 60 minutes and the question types are now checked against the photos of the printed model papers. Whether the real competition is all multiple choice or mixed, whether it uses negative marking, and its exact rules are unknown. The parent must confirm them in the app.
- **Google Play's age bands.** The band above 6-8 is confirmed as 9-12 from Google's help page. What the app is declared as in Play Console today is not confirmed; the repository's documents disagree (3.2).
- **Evidence gaps for this exact age.** I found no study of collections, streaks, daily rewards, friendly rivals or mixed practice with 6–9-year-olds learning maths. I found no study of calming routines before a test at this age. I found no study on humour or collecting tastes. Recommendations in those areas are inference.
- **No child testing.** Nothing here has been tried with children. The pace steps, the 80% gates, the five-seedling cap and the mock schedule are starting values.

---

## 10. Sources

Gamification and motivation
- Sailer & Homner 2020: https://link.springer.com/article/10.1007/s10648-019-09498-w
- Bai, Hew & Huang 2020 (summary): https://www.gbl.uzh.ch/quartz/references/Bai-et-al.-(2020)
- Zainuddin et al. 2020: https://hub.hku.hk/handle/10722/289296
- Clark, Tanner-Smith & Killingsworth 2016: https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544
- Rodrigues et al. 2022: https://link.springer.com/article/10.1186/s41239-021-00314-6
- Hanus & Fox 2015: Computers & Education 80, 152–161. Record of the 2018 correction: https://dblp.org/rec/journals/ce/HanusF18
- Landers & Landers 2014: Simulation & Gaming 45(6), 769–785, doi:10.1177/1046878114563662
- Jagušt, Botički & So 2018: Computers & Education 125, 444–457, doi:10.1016/j.compedu.2018.06.022
- Mekler et al. 2017: https://dblp.uni-trier.de/rec/journals/chb/MeklerBTO17.html
- Sailer et al. 2017: https://opus.bibliothek.uni-augsburg.de/opus4/frontdoor/index/index/docId/109059
- Abramovich, Schunn & Higashi 2013 †: https://www.cmu.edu/roboticsacademy/PDFs/Research/Abramovich-Schunn-Higashi_Badges.pdf
- Filsecker & Hickey 2014: https://scinapse.io/papers/1974750193
- Deci, Koestner & Ryan 1999 †: https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf
- Lepper, Greene & Nisbett 1973: Journal of Personality and Social Psychology 28(1), 129–137
- Habgood & Ainsworth 2011: https://nottingham-repository.worktribe.com/output/23577510 (abstract as reproduced at https://groups.google.com/g/mathgamedesign/c/uync5tVLdK0)
- Cordova & Lepper 1996: https://www.kellogg.northwestern.edu/academics-research/research/detail/1996/intrinsic-motivation-and-the-process-of-learning-beneficial-effects
- Patall, Cooper & Robinson 2008 ‡: https://pubmed.ncbi.nlm.nih.gov/18298272/; full text at https://selfdeterminationtheory.org/wp-content/uploads/2019/10/2008_PatallCooperRobinson_PsychBulletin.pdf
- Outhwaite et al. 2023 ‡: https://discovery.ucl.ac.uk/10170561/1/Outhwaite%20et%20al.%202023.pdf
- Silverman & Barasch 2023: Journal of Consumer Research 49(6), 1095–1117, doi:10.1093/jcr/ucac029; summary at https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions
- Plass et al. 2013: doi:10.1037/a0032688; summary at https://www.eurekalert.org/news-releases/519130
- Ke & Grabowski 2007: doi:10.1111/j.1467-8535.2006.00593.x
- Butler 1988: British Journal of Educational Psychology 58, 1–14
- Ruble et al. 1980: Developmental Psychology 16(2), 105–115 (reference from memory; see section 9)
- Ryan & Deci 2000: American Psychologist 55(1), 68–78
- de Droog 2020 †: https://www.gamedeveloper.com/business/children-and-their-desired-game-experiences-a-developmental-look-at-game-aesthetics
- RITEC-8: https://www.unicef.org/childrightsandbusiness/workstreams/responsible-technology/online-gaming/ritec-design-toolbox

Ethics and policy
- Radesky et al. 2022 †: https://pmc.ncbi.nlm.nih.gov/articles/PMC9206186/
- ICO Children's Code: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/
- Fairplay on Prodigy †: https://fairplayforkids.org/feb-19-2021-advocates-to-ftc-prodigy-math-game-preys-on-kids-and-families/
- 5Rights, Disrupted Childhood: https://5rightsfoundation.com/uploads/Disrupted-Childhood-2023-v2.pdf
- European Commission guidelines 2025: https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors
- FTC settlement, January 2025: https://ftc.gov/business-guidance/blog/2025/01/level-tips-businesses-ftcs-settlement-genshin-impact-developer-hoyoverse
- Zagal, Björk & Lewis 2013: https://research.chalmers.se/en/publication/177148
- Hiniker et al. 2018 (summary †): https://washington.edu/news/2018/05/01/apps-for-children-should-emphasize-parent-and-child-choice-researchers-say
- IAP screen time guidelines: https://www.indianpediatrics.net/mar2022/235.pdf
- Google Play Families policy: https://support.google.com/googleplay/android-developer/answer/9893335
- Google Play target audience age groups ‡: https://support.google.com/googleplay/android-developer/answer/9867159

Competition preparation and anxiety
- IES Practice Guide 2021 †: https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/WWC-PraxGuide-Elementary-Math-Summary-508c.pdf; full guide ‡: https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/WWC2021006-Math-PG.pdf
- Fuchs et al. 2013: https://pmc.ncbi.nlm.nih.gov/articles/PMC3779611
- Codding, Burns & Lukito 2011: doi:10.1111/j.1540-5826.2010.00323.x
- Ramirez et al. 2013: https://news.uchicago.edu/story/math-anxiety-causes-trouble-students-early-first-grade
- Beilock & Willingham 2014 †: https://www.aft.org/sites/default/files/beilock.pdf
- Maki, Zaslofsky, Codding & Woods 2024, "Math anxiety in elementary students: Examining the role of timing and task complexity", Journal of School Psychology; via Education Week †: https://www.edweek.org/teaching-learning/do-timed-tasks-really-worsen-math-anxiety/2024/08
- Boaler 2012: https://www.edweek.org/teaching-learning/opinion-timed-tests-and-the-development-of-math-anxiety/2012/07
- Supekar et al. 2015: https://pmc.ncbi.nlm.nih.gov/articles/PMC4563039
- Martin & Elliot 2016: doi:10.1016/j.lindif.2015.12.014
- Marsh, Fazio & Goswick 2012: https://pmc.ncbi.nlm.nih.gov/articles/PMC3700528
- Butler & Roediger 2008: https://pubmed.ncbi.nlm.nih.gov/18491500/
- McLaren, Adams & Mayer 2015: https://www.cs.cmu.edu/~bmclaren/projects/AdaptErrEx/publications.html
- Rohrer, Dedrick & Stershic 2015: https://ies.ed.gov/ncee/wwc/Study/89950
- Murray, Horner & Göbel 2025 (spacing and retrieval practice in maths): Educational Psychology Review 37(3), Article 75, doi:10.1007/s10648-025-10035-1; record at https://eric.ed.gov/?id=EJ1478558
- Hao et al., test preparation: https://ora.ox.ac.uk/objects/uuid:de68c5d5-26a9-4450-be0d-949e563788a4
- Scruggs, White & Bennion 1986: https://www.journals.uchicago.edu/doi/10.1086/461480
- Sisk et al. 2018: Psychological Science 29(4), 549–571
- Macnamara & Burgoyne 2023: https://pubmed.ncbi.nlm.nih.gov/36326645/
- Burnette et al. 2023: Psychological Bulletin 149(3–4), 174–205 (page numbers from memory)
- England national curriculum, Year 3 objective (secondary listing): https://mathsframe.co.uk/en/resources/category/505/estimate-the-answer-to-a-calculation-and-use-inverse-operations-to-check-answers
- EEF Changing Mindsets trial: https://educationendowmentfoundation.org.uk/news/eef-publishes-findings-from-growth-mindsets-approach

Parents
- Berkowitz et al. 2015: https://pubmed.ncbi.nlm.nih.gov/26450209/
- Maloney et al. 2015: https://pubmed.ncbi.nlm.nih.gov/26253552/
- Kraft & Rogers 2015: https://www.hks.harvard.edu/publications/underutilized-potential-teacher-parent-communication-evidence-field-experiment
- York, Loeb & Doss 2019: https://jhr.uwpress.org/content/54/3/537

In this repository
- `docs/research/design.md`, `docs/research/policy.md`
- `src/learning/gamification.ts`, `src/learning/fun.ts`, `src/learning/review.ts`, `src/learning/types.ts`, `src/mock/mockEngine.ts`
- Workbook text: the private workbook text (not in this repo) (model paper pages 125–138). Photos of the printed model paper pages 169–173 are `IMG_1943.HEIC` to `IMG_1947.HEIC` in the same folder.

---

## Claim check

Done on 27 December 2026 by a second reviewer. The aim was to refute, not to confirm. For each claim I looked for the original source, for studies that disagree, and for wrong names, years or numbers. The 12 claims below are the ones that carry the most weight in the design.

**Verdicts.** VERIFIED means the source says what the note said. PARTLY means the core is right but something differs. UNVERIFIED means I could not find support.

**Result.** 6 verified, 6 partly, 0 unverified. No recommendation collapsed. Four were reworded: the Bee Challenge question types, the number of options in a choice, the place of praise, and the reason for having no leaderboard.

| # | Claim in the note (section) | Verdict | What I found | What I changed |
|---|---|---|---|---|
| 1 | The two model papers each have 50 four-option multiple-choice questions, 50 marks, 60 minutes (0, 5.1, 8.3) | **PARTLY** | I read the photos of printed pages 169–173 and the converted text of pages 177–183. Marks, time and the result boxes are right. Model Paper 2 is 50 multiple-choice questions. Model Paper 1 is not: 31 questions need a written answer and 19 are multiple choice. | Rewrote summary point 6 and section 5.1. The Bee Challenge now has written-answer question types and a mixed default (8.3). |
| 2 | Promised rewards lower later interest: d = −0.40, −0.36, −0.28; surprise rewards d = 0.01; children −0.46 against students −0.25; praise 0.43 in students, 0.11 in children; 128 experiments (1.3, 2.1) | **VERIFIED** | Read the full text of Deci, Koestner & Ryan 1999. Every figure matches. The −0.46 and −0.25 are for rewards for taking part or finishing. The figures are for tasks that were interesting to begin with. | Added what "free-choice interest" means and the interesting-task limit. Named the reward type for the age figures. |
| 3 | Gamification gives small gains: g = .49 knowledge, .36 motivation, .25 behaviour; only the knowledge effect survives in rigorous studies; story and social interaction moderate (1.1) | **VERIFIED** | The abstract of Sailer & Homner 2020 gives all three figures; behaviour is g = .25, 95% CI 0.04 to 0.46, nine samples. The moderators apply to behaviour outcomes only. | Added sample counts and "behaviour only" to the table row. |
| 4 | A course with badges, coins and a leaderboard ended with lower motivation and exam scores; leaderboards have evidence of harm (0, 1.2, 7.7, 8.1) | **PARTLY** | Hanus & Fox 2015 found this, but in 71 students in two class sections, not randomised, with badges and leaderboard bundled. The abstract does not mention coins. A randomised study found a leaderboard raised time on task and results (Landers & Landers 2014). A study in grades 2–3 found competitive gamified lessons raised work done (Jagušt et al. 2018). I could not find what the 2018 correction to Hanus & Fox changes. | Rewrote the leaderboard row and summary point 4 as "mixed evidence". The rule "no leaderboard" stays, now resting on age (2.1), the Prodigy complaint and the app's values. |
| 5 | In 133 apps used by 160 children aged 3–5: 64.7% prolong play, 45.1% lures, 24.8% character pressure, 17.3% time pressure, 45.9% navigation limits, 19.6% none (3.1) | **VERIFIED** | Read Radesky et al. 2022 on PubMed Central. All figures match the paper's Table 2. This also settles the sample-size doubt recorded in `docs/research/design.md`: 160 children, 133 apps. | None. |
| 6 | An unbroken streak raises later effort; a broken one lowers it, most when people blame themselves (1.2, 4) | **VERIFIED** | The abstract of Silverman & Barasch 2023 (seven studies, adults) says this. It adds that the effect depends only on how the log shows the past, and weakens when a streak can be repaired. | Added the "depends on the display" point, which supports never showing a breakable run. |
| 7 | The IES guide recommends regular timed activities, 1–5 minutes, on learned content, with own-score charts, and rates the evidence strong on 27 studies (2.3, 5.2, 8.1) | **PARTLY** | Read the summary and the full guide. The steps, the rating and the 27 studies are right. But the 27 studies tested whole tutoring programmes, and the guide says it cannot tell which part produced the gain. It also says timed activities must not teach new ideas. | Added a caveat bullet in 5.2 and softened the wording in 2.3 and 8.1. Added the panel's advice on anxious pupils to the Bee Challenge (questions shown one at a time, map in tens). |
| 8 | 113 fourth- and fifth-graders showed no difference in anxiety between open and hidden timing; harder problems raised anxiety (5.3) | **VERIFIED** | Education Week's report and the abstract of Maki et al. 2024 agree. Both conditions were timed; only the telling differed. The note's phrase "whether timed or not" suggested an untimed condition that did not exist. | Reworded the bullet to say what was compared and what the study cannot show. |
| 9 | Second-graders reproduce wrong multiple-choice options later; showing the right answer removes this; so every mock must end with a review (0, 5.5, 8.1) | **PARTLY** | Marsh, Fazio & Goswick 2012 found this in children aged 6–8. Without feedback the test still helped on easy questions and hurt on hard ones. The feedback tested was the right answer straight after each question. Feedback held to the end of a paper is supported in adults only. | Reworded summary point 8 and section 5.5. Added a rule to show answers at once in Sprints and practice, and a caveat on end-of-paper feedback in 8.3. |
| 10 | Maths apps raised learning when they combined a levelled path with explained feedback; 23 apps (1.2, 1.4, 2.3, 8.1) | **PARTLY** | Read Outhwaite et al. 2023 in full. 23 apps were reviewed, but the finding comes from 8 apps with usable results, tested with children aged 4–7. It is a comparison across apps. Praise was part of the winning mix and could not be separated from explanation. | Corrected the numbers, the age and the strength of the claim in four places. Changed "cheers do little" to "keep the cheers and add explanation" (1.3, 2.1, 7.8). |
| 11 | Two to four choices work best; more than about five gives less; never more than four options on a screen (2.2, 7.5, 8.1) | **PARTLY** | Read Patall et al. 2008 in full. "Two to four" is the number of choices made in a row (d = 0.61). For options per choice, three to five did best (d = 0.38 against 0.20 for two), and that difference was not reliable. The children-against-adults gap (0.55 against 0.25) holds in one of the paper's two models. | Rewrote the evidence in 2.2. Expeditions now offer three as a rule. The cap is five options. Added "two to four small choices a session". |
| 12 | At-risk first-graders with five minutes of speeded practice gained more in arithmetic, effect size .51, with equal gains in number knowledge and word problems (5.2, 8.1) | **VERIFIED** | The abstract of Fuchs et al. 2013 confirms the design: 195 speeded, 190 unspeeded, 206 control, 16 weeks. A search summary of the paper's Table 5 gives .51 for simple arithmetic, .21 for two-digit calculation, .11 and .04 for the other two. The paper's own page refused automated access. | Added the sample sizes and the other three effect sizes. Noted that this is the one study that isolates speed. |

### Also checked along the way

- **Habgood & Ainsworth 2011.** VERIFIED from the abstract: 58 children in the learning study, 16 in the free-choice study, seven times longer. Added the sample sizes, because the "seven times" figure rests on 16 children.
- **The Prodigy complaint.** VERIFIED from the Fairplay press release: 22 groups, "up to four times more" adverts than maths, two classes of pupils. Added that these are allegations.
- **FTC settlement, January 2025.** VERIFIED from the FTC's own page. It was a proposed settlement.
- **EU guidelines 2025.** VERIFIED from the Commission's summary page. The streaks named are communication streaks, and the guidelines are voluntary. Reworded.
- **Google Play age bands.** PARTLY. The next band is 9-12, as the note guessed. But the note said the app is declared for ages 6–8, and `docs/store/LISTING.md` says 5 to 7 with two bands selected. Rewrote the bullet in 3.2.
- **The 2025 spacing meta-analysis.** VERIFIED, and the authors are now named: Murray, Horner & Göbel.
- **McLaren, Adams & Mayer 2015.** VERIFIED from the abstract: 390 pupils, d = .33 a week later.

### What I could not verify in this check

- What the 2018 correction to Hanus & Fox 2015 changes. I searched for the corrigendum text and found only its record.
- The full text of Sailer & Homner 2020, Silverman & Barasch 2023, Marsh et al. 2012, Fuchs et al. 2013 and Maki et al. 2024. The publishers' pages and PubMed Central refused automated access, so these rest on abstracts and summaries.
- Landers & Landers 2014 and Jagušt et al. 2018, which I added as counter-evidence, rest on abstracts and search summaries.
- The claims I did not pick. About 30 other sources in section 9 are still abstract-only or from memory, among them Abramovich et al. 2013, Butler 1988, Ruble et al. 1980, Kraft & Rogers 2015 and Berkowitz et al. 2015.
- What the real competition paper looks like. The workbook itself says it may differ from both model papers.
