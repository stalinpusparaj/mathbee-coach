/**
 * Honey Academy places, mini-games, Bee Flight in the Advance worlds, and the questions added after
 * comparing with the competition papers. Stories are original. Tamil is a developer draft for native review.
 */
export const EN: Record<string, string> = {
  'academy.title': 'Honey Academy places', 'academy.flight': 'Fly through the answer gates: tables, sums and big numbers.',

  // ---- Table Comb ----
  'comb.title': 'Table Comb', 'comb.news': '{n} of {total} cells lit', 'comb.lead': 'Every fact you know lights a cell. Right once, it glows. Right on another day, it stays lit for ever!',
  'comb.full': 'The whole comb is shining! You know every table to 9.', 'comb.count': '{n} of {total} cells lit',
  'comb.cell': '{a} times {b}: {state}', 'comb.state.0': 'dark', 'comb.state.1': 'glowing', 'comb.state.2': 'lit',
  'comb.lightThis': 'Light this cell', 'comb.lightMore': 'Light more cells', 'comb.playAgain': 'Play the tables', 'comb.fly': 'Fly the tables',

  // ---- Mistake Garden ----
  'seed.title': 'Mistake Garden', 'seed.news': '{n} {n?seedling|seedlings} to water', 'seed.newsNone': 'All in bloom',
  'seed.lead': 'A tricky question plants a seedling. Get one like it right on two different days, and it blooms.',
  'seed.empty': 'Nothing to water today. When a question is tricky, a seedling will grow here.',
  'seed.blooms': '{n} {n?flower has|flowers have} bloomed', 'seed.young': 'needs water', 'seed.bud': 'one more sunny day', 'seed.resting': 'resting until tomorrow', 'seed.tend': 'Water my seedlings',

  // ---- honey kitchen ----
  'honeys.title': 'Honey Kitchen', 'honeys.news': '{n} of {total} honeys made', 'honeys.newsReady': 'A honey is ready to make!',
  'honeys.lead': 'Mix flowers from different worlds to make special honeys.', 'honeys.basket': 'My flower basket', 'honeys.make': 'Make it', 'honeys.done': 'on the shelf',
  'honeys.how': 'Get 3 answers right by yourself in one world, and you bring home its flower. One flower from each world, each day.',
  'honeys.flower.A01': 'clover', 'honeys.flower.A02': 'daisy', 'honeys.flower.A03': 'thyme', 'honeys.flower.A04': 'sunflower',
  'honeys.name.meadow': 'Meadow Honey', 'honeys.name.river': 'River Honey', 'honeys.name.sunny': 'Sunny Honey', 'honeys.name.evening': 'Evening Honey',
  'honeys.name.market': 'Market Honey', 'honeys.name.forest': 'Forest Honey', 'honeys.name.festival': 'Festival Honey', 'honeys.name.royal': 'Royal Honey',

  // ---- Bee Challenge ----
  'chal.title': 'Bee Challenge', 'chal.news': 'Beat your own best', 'chal.newsOpen': 'A paper is waiting', 'chal.lead': 'A real practice paper. Take your time: only you and your own best.',
  'chal.resume': 'Go on with my paper ({n} of {total})', 'chal.size.sprint': 'Short paper', 'chal.size.half': 'Half paper', 'chal.size.full': 'Full paper',
  'chal.about': '{n} questions', 'chal.minutes': 'about {n} minutes', 'chal.best': 'My best: {n} of {total}', 'chal.start': 'Start', 'chal.tomorrow': 'Tomorrow again', 'chal.later': 'Finish it later',
  'chal.finished': 'You flew the whole paper!', 'chal.score': '{n} of {total} flowers pollinated', 'chal.gain': '{n} more than ever before!', 'chal.strong': 'strong', 'chal.growing': 'growing',
  'chal.tend': 'Water my seedlings', 'chal.done': 'Done for today', 'chal.look': 'Let’s look at the tricky ones', 'chal.clockSetting': 'Show the minutes left in a Bee Challenge (off is calmer)',

  // ---- mini-games ----
  'run.left': 'left', 'run.right': 'right', 'hops.at': 'Frog is at {n}',
  'pollen.flowers': 'Flowers with numbers', 'pollen.first': 'smaller', 'pollen.second': 'bigger',
  'pollen.add': 'Tap the two flowers that make {goal}.', 'pollen.times': 'Tap the two flowers that multiply to {goal}.',
  'pollen.addPlain': 'Which two numbers add up to {goal}?   {list}', 'pollen.timesPlain': 'Which two numbers multiply to {goal}?   {list}', 'pollen.explainTimes': '{a} × {b} = {s}',
  'pollen.apart': 'Tap the two flowers that are {goal} apart.', 'pollen.apartPlain': 'Which two numbers are {goal} apart?   {list}', 'hint.pollen.apart': 'Pick a flower and add {goal}. Is that number there?',
  'hint.pollen.ones': 'The last digits must fit together to end in {o}.', 'hint.pollen.table': 'Which tables have {goal} in them?', 'hint.pollen.try': 'Try the flower with {a}. What does it need?',

  // ---- numbers ----
  'a01.ordinalLeft': 'Tap stone number {k} from the left.', 'a01.ordinalRight': 'Tap stone number {k} from the right.',
  'a01.ordinalLeftPlain': 'Which number is {k|ord} from the left?   {list}', 'a01.ordinalRightPlain': 'Which number is {k|ord} from the right?   {list}',
  'a01.behind': '{total} bees stand in a line. Buzzy is {k|ord} from the front. How many bees are behind Buzzy?',
  'a01.bothEnds': 'Buzzy is {a|ord} from the front of the line and {b|ord} from the back. How many bees are in the line?',
  'a01.even': 'Tap the even number.', 'a01.odd': 'Tap the odd number.', 'a01.evenPlain': 'Which number is even?', 'a01.oddPlain': 'Which number is odd?',
  'a01.nextEven': '{n} is even. What is the next even number?', 'a01.nextOdd': '{n} is odd. What is the next odd number?',
  'a01.intruder': 'One stone breaks the pattern. Tap it!', 'a01.intruderPlain': 'Which number does not belong?   {list}',
  'a01.greatestN': 'What is the greatest number with {d} {d?digit|digits}?', 'a01.smallestN': 'What is the smallest number with {d} {d?digit|digits}?',
  'a01.formGreatest': 'Use {a}, {b} and {c} once each. Make the greatest number.', 'a01.formSmallest': 'Use {a}, {b} and {c} once each. Make the smallest number.',
  'hint.a01.fromLeft': 'Start at the left end and count along.', 'hint.a01.fromRight': 'Start at the right end and count back.', 'hint.a01.countTo': 'Count the stones: 1, 2, 3 … up to {k}.',
  'hint.a01.behind': 'Buzzy and the bees in front make {k}. The rest are behind.', 'hint.a01.bothEnds': 'Add the two places.', 'hint.a01.takeOne': 'Buzzy was counted from both ends. Take one away.',
  'hint.a01.even': 'An even number can be shared into pairs with none left over.', 'hint.a01.lastDigit': 'Look at the last digit: 0, 2, 4, 6 and 8 are even.', 'hint.a01.skipOne': '{n} comes next, but it is the other kind. Go one more.',
  'hint.a01.stepBetween': 'How big is the step from stone to stone?', 'hint.a01.stepIs': 'Most steps are {step}. Where is one different?',
  'hint.a01.howManyDigits': 'The number needs {d} {d?digit|digits}.', 'hint.a01.oneMoreBreaks': 'One more would need another digit.', 'hint.a01.oneLessBreaks': 'One less would lose a digit.',
  'hint.a01.bigFirst': 'Put the biggest digit on the biggest shelf.', 'hint.a01.smallFirst': 'Put the smallest digit on the biggest shelf.', 'hint.a01.eachOnce': 'Use every digit once.',
  'a01.explainOrdinalLeft': '{value} is {k|ord} from the left.', 'a01.explainOrdinalRight': '{value} is {k|ord} from the right.', 'a01.explainBothEnds': '{a} + {b} − 1 = {s}. Buzzy is counted only once.',
  'a01.explainEven': '{n} ends in {o}, so it is even.', 'a01.explainOdd': '{n} ends in {o}, so it is odd.', 'a01.explainIntruder': '{bad} breaks the pattern. In steps of {step} it should be {right}.',
  'a01.explainGreatest': '{value} is the greatest number with {d} {d?digit|digits}.', 'a01.explainSmallest': '{value} is the smallest number with {d} {d?digit|digits}.',
  'a01.explainFormGreatest': '{n}: the biggest digit comes first.', 'a01.explainFormSmallest': '{n}: the smallest digit comes first.',

  // ---- addition ----
  'eq.add3': '{a} + {b} + {c} = ?', 'a02.three': 'Three bees bring {a}, {b} and {c} drops. How many drops altogether?',
  'hint.a02.findTen': 'Look for two numbers that make ten.', 'hint.a02.tensTogether': 'Put the tens together first.', 'hint.a02.thenThird': 'Then add the last number.', 'a02.explainThree': '{a} + {b} + {c} = {s}',
  'a02.small.kites': 'Arun flew {a} kites and Meena flew {b} kites. How many kites did they fly?', 'a02.small.bus': '{a} children are on a bus. {b} more children get on. How many children are on the bus now?',
  'a02.small.bangles': 'Ila has {a} red bangles and {b} green bangles. How many bangles does she have?',
  'a02.small.marbles': 'Kavin lost {a} marbles. Now he has {b} left. How many did he have at first?', 'a02.small.age': 'Ila is {a} years old. Her uncle is {b} years older. How old is her uncle?',
  'a02.small.bananas': 'Monkeys ate {a} bananas. {b} bananas are left. How many bananas were there?',

  // ---- subtraction ----
  'a03.small.birds': '{a} birds sat on a tree. {b} flew away. How many birds are still on the tree?', 'a03.small.idlis': 'Grandpa made {a} idlis. The family ate {b}. How many idlis are left?', 'a03.small.chalk': 'A box had {a} chalks. The teacher used {b}. How many chalks are left?',
  'a03.small.class': 'A class has {a} children. {b} are girls. How many are boys?', 'a03.small.shelf': 'A shelf holds {a} books. {b} books are on it now. How many more books will fit?', 'a03.small.runs': 'Selvi made {a} runs and Anbu made {b} runs. How many more runs did Selvi make?',
  'a03.two.tank': 'A pond had {a} fish. {b} more fish swam in. Then {c} swam away. How many fish are in the pond now?', 'a03.two.bus': 'A bus had {a} people. {b} got on and then {c} got off. How many people are on the bus now?',
  'a03.two.purse': 'Meena had ₹{a}. Grandma gave her ₹{b}. She spent ₹{c}. How many rupees does she have now?',
  'a03.twoAway.pencils': 'A box had {a} pencils. {b} were given to Class 1 and {c} to Class 2. How many pencils are left?', 'a03.twoAway.eggs': 'A shop had {a} eggs. It sold {b} in the morning and {c} in the evening. How many eggs are left?',
  'a03.twoAway.money': 'Kavin had ₹{a}. He bought a ball for ₹{b} and a pen for ₹{c}. How many rupees are left?',
  'hint.a03.firstStep': 'Do the first change first.', 'hint.a03.afterFirst': 'After the first change there are {mid}. Now do the second.', 'a03.explainTwo': '{a} {o1} {b} = {mid}, then {mid} {o2} {c} = {end}.',
  'a03.hops': 'Help Frog hop from {a} to {b}. How far is that altogether?', 'hint.a03.bigHops': 'Use the biggest hops first: 100, then 10, then 1.',

  // ---- multiplication ----
  'a04.rules': 'What is {n} {op} {k}?', 'a04.rulesPlain': '{n} {op} {k} = ?', 'a04.rulesSame': 'Which one is still {n}?', 'a04.explainRules': '{n} {op} {k} = {value}', 'a04.explainSame': '{n} {op} {k} is still {n}.',
  'hint.a04.groupsOf': 'Think of {k} in each row, {n} times.', 'hint.a04.whatHappens': 'What happens when {k} is added or taken away?', 'hint.a04.tryEach': 'Work out each one.', 'hint.a04.nothingChanges': 'Adding 0, taking 0 or having 1 group changes nothing.',

  // ---- skills (child wording) ----
  'subChild.A01.ordinals': 'First, second, third', 'subChild.A01.oddEven': 'Even and odd', 'subChild.A01.patterns': 'Break the pattern', 'subChild.A01.digits': 'Digit puzzles',
  'subChild.A02.words100': 'Small adding stories', 'subChild.A02.three': 'Three numbers', 'subChild.A03.words100': 'Small taking stories', 'subChild.A03.twoStep': 'Two-step stories', 'subChild.A04.rules': 'The rules of 0 and 1',

  // ---- Bee Flight ----
  'aflight.topic.a1': 'Big numbers', 'aflight.topic.a2': 'Adding', 'aflight.topic.a3': 'Taking away', 'aflight.topic.a4': 'Times tables',
  'aflight.intro.a1': 'My store is on the other side of the trail, {name}. Fly through the right numbers!', 'aflight.intro.a2': 'The harvest is flying in, {name}! Add on the way and meet me at the carts.',
  'aflight.intro.a3': 'My stall opens soon, {name}. Take away on the way and fly to the river!', 'aflight.intro.a4': 'The comb needs its tables, {name}. Fly to my workshop!',
  'aflight.finish.a1': 'You found every number, {name}!', 'aflight.finish.a2': 'Both harvests are home. Well flown, {name}!', 'aflight.finish.a3': 'Just in time for the river market, {name}!', 'aflight.finish.a4': 'The comb is humming with tables, {name}!',
  'aflight.p.worth': 'What is the {d} worth in {n}?', 'aflight.p.middle': 'Which number is between {a} and {b}?', 'aflight.p.biggest': 'Fly through the biggest number!', 'aflight.p.smallest': 'Fly through the smallest number!',
  'aflight.p.even': 'Fly through the even number!', 'aflight.p.odd': 'Fly through the odd number!', 'aflight.p.missingTake': '{a} − ? = {left}', 'aflight.p.inTable': 'Which number is in the {k} times table?',
  'aflight.h.worth': 'Is the {d} in the hundreds, the tens or the ones?', 'aflight.h.jump': 'Only one digit moves. {k} is one step in its place.', 'aflight.h.middle': 'Count one on from {a}.',
  'aflight.h.sum2': 'Start with the ones: {x} and {y}. Do they make a new ten?', 'aflight.h.strips': 'Count the tens only. The hundreds stay the same.', 'aflight.h.take2': 'Take away the tens first, then the ones.',
  'aflight.h.openFrame': 'Open one hundred into ten tens, then take away.', 'aflight.h.missingTake': 'How far is it from the smaller number up to the bigger one?', 'aflight.h.table': '{a} rows with {b} in each. Count on row by row.', 'aflight.h.inTable': 'Count in steps of {k}. Which gate do you land on?',

  // ---- new levels ----
  'adv.level.a1-01': 'Strips and Drops', 'adv.level.a1-02': 'Number Neighbours', 'adv.level.a1-03': 'Who Is Fourth?', 'adv.level.a1-04': 'A Frame Is a Hundred', 'adv.level.a1-05': 'Even Bees, Odd Bees', 'adv.level.a1-06': 'Tip the Scales', 'adv.level.a1-07': 'Break the Pattern',
  'adv.level.a1-08': 'What Is It Worth?', 'adv.level.a1-09': 'Say Its Name', 'adv.level.a1-10': 'Ten More, Hundred Less', 'adv.level.a1-11': 'Digit Puzzles', 'adv.level.a1-12': 'The Big Honey Boxes', 'adv.level.a1-13': 'Store Memory', 'adv.level.a1-14': 'Hedgehog’s Full Store',
  'adv.level.a2-01': 'Pour and Seal', 'adv.level.a2-02': 'Fill to 100', 'adv.level.a2-03': 'Pollen Pairs', 'adv.level.a2-04': 'Little Stories', 'adv.level.a2-05': 'Three Bees', 'adv.level.a2-06': 'Three Shelves', 'adv.level.a2-07': 'Seal It, Carry It', 'adv.level.a2-08': 'Harvest Stories', 'adv.level.a2-09': 'Owl’s Smudged Sums', 'adv.level.a2-10': 'Harvest Memory', 'adv.level.a2-11': 'Squirrel’s Harvest Feast',
  'adv.level.a3-01': 'First Orders', 'adv.level.a3-02': 'Open a Strip', 'adv.level.a3-03': 'Little Stories', 'adv.level.a3-04': 'Frog Hops', 'adv.level.a3-05': 'Bigger Orders', 'adv.level.a3-06': 'What Is Left?', 'adv.level.a3-07': 'The Empty Shelf', 'adv.level.a3-08': 'Some Come, Some Go', 'adv.level.a3-09': 'Pollen Pairs: How Far Apart?', 'adv.level.a3-10': 'More or Fewer?', 'adv.level.a3-11': 'River Memory', 'adv.level.a3-12': 'Frog’s River Party',
  'adv.level.a4-01': 'Row by Row', 'adv.level.a4-02': 'Shape the Comb', 'adv.level.a4-03': 'Lily-Pad Tables', 'adv.level.a4-04': 'Turn the Tray', 'adv.level.a4-05': 'Nothing and One', 'adv.level.a4-06': 'The Wax Line', 'adv.level.a4-07': 'Pollen Pairs: Tables', 'adv.level.a4-08': 'How Many Rows?', 'adv.level.a4-09': 'Jars on Shelves', 'adv.level.a4-10': 'Ten Times Bigger', 'adv.level.a4-11': 'Market Day', 'adv.level.a4-12': 'Workshop Memory', 'adv.level.a4-13': 'The Queen’s Golden Comb',

  'sticker.half-comb': 'Half a Comb', 'stickerDesc.half-comb': 'Lit 18 cells of the Table Comb', 'sticker.full-comb': 'Shining Comb', 'stickerDesc.full-comb': 'Lit the whole Table Comb',
  'sticker.seed-bloomer': 'Green Thumb', 'stickerDesc.seed-bloomer': 'Made 5 seedlings bloom', 'sticker.honey-cook': 'Honey Cook', 'stickerDesc.honey-cook': 'Made every honey',
};

export const TA: Record<string, string> = {
  'academy.title': 'தேன் கல்விக்கூட இடங்கள்', 'academy.flight': 'விடை வாசல்கள் வழியே பற: வாய்ப்பாடு, கூட்டல், பெரிய எண்கள்.',
  'comb.title': 'வாய்ப்பாட்டுத் தேனடை', 'comb.news': '{total} இல் {n} அறைகள் ஒளிர்கின்றன', 'comb.lead': 'உனக்குத் தெரிந்த ஒவ்வொரு கணக்கும் ஓர் அறையை ஒளிரச் செய்யும். ஒரு முறை சரி என்றால் மின்னும்; இன்னொரு நாளும் சரி என்றால் எப்போதும் ஒளிரும்!',
  'comb.full': 'தேனடை முழுவதும் ஒளிர்கிறது! 9 வரை எல்லா வாய்ப்பாடும் உனக்குத் தெரியும்.', 'comb.count': '{total} இல் {n} அறைகள் ஒளிர்கின்றன',
  'comb.cell': '{a} பெருக்கல் {b}: {state}', 'comb.state.0': 'இருட்டு', 'comb.state.1': 'மின்னுகிறது', 'comb.state.2': 'ஒளிர்கிறது',
  'comb.lightThis': 'இந்த அறையை ஒளிரச் செய்', 'comb.lightMore': 'இன்னும் அறைகளை ஒளிரச் செய்', 'comb.playAgain': 'வாய்ப்பாடு விளையாடு', 'comb.fly': 'வாய்ப்பாட்டுடன் பற',
  'seed.title': 'தவறுத் தோட்டம்', 'seed.news': 'தண்ணீர் ஊற்ற {n} நாற்றுகள்', 'seed.newsNone': 'எல்லாம் மலர்ந்தன', 'seed.lead': 'கடினமான கேள்வி ஒரு நாற்றை நடுகிறது. அதே போன்ற கேள்வியை இரண்டு வெவ்வேறு நாட்களில் சரியாகச் செய்தால் அது மலரும்.',
  'seed.empty': 'இன்று தண்ணீர் ஊற்ற ஒன்றும் இல்லை. ஒரு கேள்வி கடினமாக இருந்தால் இங்கே ஒரு நாற்று வளரும்.', 'seed.blooms': '{n} பூக்கள் மலர்ந்தன', 'seed.young': 'தண்ணீர் வேண்டும்', 'seed.bud': 'இன்னும் ஒரு வெயில் நாள்', 'seed.resting': 'நாளை வரை ஓய்வு', 'seed.tend': 'நாற்றுகளுக்குத் தண்ணீர் ஊற்று',
  'honeys.title': 'தேன் சமையலறை', 'honeys.news': '{total} இல் {n} தேன்கள் தயார்', 'honeys.newsReady': 'ஒரு தேன் செய்யலாம்!', 'honeys.lead': 'வெவ்வேறு உலகங்களின் பூக்களைக் கலந்து சிறப்புத் தேன் செய்.', 'honeys.basket': 'என் பூக்கூடை', 'honeys.make': 'செய்', 'honeys.done': 'அலமாரியில்',
  'honeys.how': 'ஓர் உலகத்தில் நீயே 3 விடைகளைச் சரியாகச் சொன்னால் அதன் பூ கிடைக்கும். ஒவ்வோர் உலகிலிருந்தும் ஒரு நாளுக்கு ஒரு பூ.',
  'honeys.flower.A01': 'தீவனப்புல் பூ', 'honeys.flower.A02': 'டெய்சி', 'honeys.flower.A03': 'மூலிகை', 'honeys.flower.A04': 'சூரியகாந்தி',
  'honeys.name.meadow': 'புல்வெளித் தேன்', 'honeys.name.river': 'ஆற்றுத் தேன்', 'honeys.name.sunny': 'வெயில் தேன்', 'honeys.name.evening': 'மாலைத் தேன்', 'honeys.name.market': 'சந்தைத் தேன்', 'honeys.name.forest': 'காட்டுத் தேன்', 'honeys.name.festival': 'திருவிழாத் தேன்', 'honeys.name.royal': 'ராணித் தேன்',
  'chal.title': 'தேனீ சவால்', 'chal.news': 'உன் சிறந்ததை நீயே வெல்', 'chal.newsOpen': 'ஒரு தாள் காத்திருக்கிறது', 'chal.lead': 'உண்மையான பயிற்சித் தாள். அவசரம் வேண்டாம்: நீயும் உன் சிறந்த முயற்சியும் மட்டுமே.', 'chal.resume': 'என் தாளைத் தொடர் ({total} இல் {n})',
  'chal.size.sprint': 'சிறிய தாள்', 'chal.size.half': 'அரைத் தாள்', 'chal.size.full': 'முழுத் தாள்', 'chal.about': '{n} கேள்விகள்', 'chal.minutes': 'சுமார் {n} நிமிடங்கள்', 'chal.best': 'என் சிறந்தது: {total} இல் {n}', 'chal.start': 'தொடங்கு', 'chal.tomorrow': 'நாளை மீண்டும்', 'chal.later': 'பிறகு முடிக்கிறேன்',
  'chal.finished': 'முழுத் தாளையும் முடித்துவிட்டாய்!', 'chal.score': '{total} இல் {n} பூக்கள்', 'chal.gain': 'முன்பை விட {n} அதிகம்!', 'chal.strong': 'உறுதி', 'chal.growing': 'வளர்கிறது', 'chal.tend': 'நாற்றுகளுக்குத் தண்ணீர் ஊற்று', 'chal.done': 'இன்றைக்குப் போதும்', 'chal.look': 'கடினமானவற்றைப் பார்ப்போம்', 'chal.clockSetting': 'தேனீ சவாலில் மீதி நிமிடங்களைக் காட்டு (இல்லாமல் இருந்தால் அமைதியாக இருக்கும்)',
  'run.left': 'இடது', 'run.right': 'வலது', 'hops.at': 'தவளை {n} இல் உள்ளது', 'pollen.flowers': 'எண்கள் உள்ள பூக்கள்', 'pollen.first': 'சிறியது', 'pollen.second': 'பெரியது',
  'pollen.add': 'சேர்ந்து {goal} ஆகும் இரண்டு பூக்களைத் தொடு.', 'pollen.times': 'பெருக்கினால் {goal} வரும் இரண்டு பூக்களைத் தொடு.', 'pollen.addPlain': 'எந்த இரண்டு எண்களைக் கூட்டினால் {goal}?   {list}', 'pollen.timesPlain': 'எந்த இரண்டு எண்களைப் பெருக்கினால் {goal}?   {list}', 'pollen.explainTimes': '{a} × {b} = {s}',
  'pollen.apart': '{goal} வித்தியாசம் உள்ள இரண்டு பூக்களைத் தொடு.', 'pollen.apartPlain': 'எந்த இரண்டு எண்களுக்கு {goal} வித்தியாசம்?   {list}', 'hint.pollen.apart': 'ஒரு பூவின் எண்ணுடன் {goal} கூட்டு. அந்த எண் இருக்கிறதா?',
  'hint.pollen.ones': 'கடைசி இலக்கங்கள் சேர்ந்து {o} இல் முடிய வேண்டும்.', 'hint.pollen.table': 'எந்த வாய்ப்பாடுகளில் {goal} வரும்?', 'hint.pollen.try': '{a} உள்ள பூவைப் பார். அதற்கு எது வேண்டும்?',
  'a01.ordinalLeft': 'இடமிருந்து {k} ஆவது கல்லைத் தொடு.', 'a01.ordinalRight': 'வலமிருந்து {k} ஆவது கல்லைத் தொடு.', 'a01.ordinalLeftPlain': 'இடமிருந்து {k} ஆவது எண் எது?   {list}', 'a01.ordinalRightPlain': 'வலமிருந்து {k} ஆவது எண் எது?   {list}',
  'a01.behind': 'வரிசையில் {total} தேனீக்கள். Buzzy முன்னாலிருந்து {k} ஆவது. Buzzy க்குப் பின்னால் எத்தனை தேனீக்கள்?', 'a01.bothEnds': 'Buzzy முன்னாலிருந்து {a} ஆவது, பின்னாலிருந்து {b} ஆவது. வரிசையில் எத்தனை தேனீக்கள்?',
  'a01.even': 'இரட்டை எண்ணைத் தொடு.', 'a01.odd': 'ஒற்றை எண்ணைத் தொடு.', 'a01.evenPlain': 'எது இரட்டை எண்?', 'a01.oddPlain': 'எது ஒற்றை எண்?', 'a01.nextEven': '{n} இரட்டை எண். அடுத்த இரட்டை எண் எது?', 'a01.nextOdd': '{n} ஒற்றை எண். அடுத்த ஒற்றை எண் எது?',
  'a01.intruder': 'ஒரு கல் வரிசையைக் கெடுக்கிறது. அதைத் தொடு!', 'a01.intruderPlain': 'எந்த எண் பொருந்தவில்லை?   {list}', 'a01.greatestN': '{d} இலக்க எண்களில் மிகப் பெரியது எது?', 'a01.smallestN': '{d} இலக்க எண்களில் மிகச் சிறியது எது?',
  'a01.formGreatest': '{a}, {b}, {c} ஒவ்வொன்றையும் ஒரு முறை பயன்படுத்தி மிகப் பெரிய எண்ணை உருவாக்கு.', 'a01.formSmallest': '{a}, {b}, {c} ஒவ்வொன்றையும் ஒரு முறை பயன்படுத்தி மிகச் சிறிய எண்ணை உருவாக்கு.',
  'hint.a01.fromLeft': 'இடது முனையில் தொடங்கி எண்ணு.', 'hint.a01.fromRight': 'வலது முனையில் தொடங்கி எண்ணு.', 'hint.a01.countTo': 'கற்களை எண்ணு: 1, 2, 3 … {k} வரை.', 'hint.a01.behind': 'Buzzy யும் முன்னால் உள்ளவையும் சேர்ந்து {k}. மற்றவை பின்னால்.', 'hint.a01.bothEnds': 'இரண்டு இடங்களையும் கூட்டு.', 'hint.a01.takeOne': 'Buzzy இரண்டு முறை எண்ணப்பட்டது. ஒன்றைக் கழி.',
  'hint.a01.even': 'இரட்டை எண்ணை மீதி இல்லாமல் ஜோடிகளாகப் பிரிக்கலாம்.', 'hint.a01.lastDigit': 'கடைசி இலக்கத்தைப் பார்: 0, 2, 4, 6, 8 என்றால் இரட்டை.', 'hint.a01.skipOne': 'அடுத்து {n}, ஆனால் அது வேறு வகை. இன்னும் ஒன்று போ.', 'hint.a01.stepBetween': 'கல்லுக்குக் கல் எவ்வளவு கூடுகிறது?', 'hint.a01.stepIs': 'பெரும்பாலும் {step} கூடுகிறது. எங்கே மாறுகிறது?',
  'hint.a01.howManyDigits': 'எண்ணுக்கு {d} இலக்கம் வேண்டும்.', 'hint.a01.oneMoreBreaks': 'இன்னும் ஒன்று சேர்த்தால் இன்னோர் இலக்கம் வேண்டும்.', 'hint.a01.oneLessBreaks': 'ஒன்று குறைத்தால் ஓர் இலக்கம் குறையும்.', 'hint.a01.bigFirst': 'பெரிய இலக்கத்தைப் பெரிய தட்டில் வை.', 'hint.a01.smallFirst': 'சிறிய இலக்கத்தைப் பெரிய தட்டில் வை.', 'hint.a01.eachOnce': 'ஒவ்வோர் இலக்கத்தையும் ஒரு முறை பயன்படுத்து.',
  'a01.explainOrdinalLeft': '{value} இடமிருந்து {k} ஆவது.', 'a01.explainOrdinalRight': '{value} வலமிருந்து {k} ஆவது.', 'a01.explainBothEnds': '{a} + {b} − 1 = {s}. Buzzy ஒரு முறை மட்டும்.', 'a01.explainEven': '{n} இன் கடைசி இலக்கம் {o}; அது இரட்டை எண்.', 'a01.explainOdd': '{n} இன் கடைசி இலக்கம் {o}; அது ஒற்றை எண்.', 'a01.explainIntruder': '{bad} பொருந்தவில்லை. {step} {step} ஆகக் கூடினால் {right} வர வேண்டும்.',
  'a01.explainGreatest': '{d} இலக்க எண்களில் மிகப் பெரியது {value}.', 'a01.explainSmallest': '{d} இலக்க எண்களில் மிகச் சிறியது {value}.', 'a01.explainFormGreatest': '{n}: பெரிய இலக்கம் முதலில்.', 'a01.explainFormSmallest': '{n}: சிறிய இலக்கம் முதலில்.',
  'eq.add3': '{a} + {b} + {c} = ?', 'a02.three': 'மூன்று தேனீக்கள் {a}, {b}, {c} துளிகள் கொண்டு வந்தன. மொத்தம் எத்தனை துளிகள்?', 'hint.a02.findTen': 'பத்து ஆகும் இரண்டு எண்களைத் தேடு.', 'hint.a02.tensTogether': 'முதலில் பத்துகளைக் கூட்டு.', 'hint.a02.thenThird': 'பிறகு கடைசி எண்ணைக் கூட்டு.', 'a02.explainThree': '{a} + {b} + {c} = {s}',
  'a02.small.kites': 'அருண் {a} பட்டங்களும் மீனா {b} பட்டங்களும் விட்டனர். மொத்தம் எத்தனை பட்டங்கள்?', 'a02.small.bus': 'பேருந்தில் {a} குழந்தைகள். இன்னும் {b} பேர் ஏறினர். இப்போது எத்தனை குழந்தைகள்?', 'a02.small.bangles': 'இலாவிடம் {a} சிவப்பு வளையல்களும் {b} பச்சை வளையல்களும் உள்ளன. மொத்தம் எத்தனை வளையல்கள்?',
  'a02.small.marbles': 'கவின் {a} கோலிகளை இழந்தான். இப்போது {b} உள்ளன. முதலில் எத்தனை இருந்தன?', 'a02.small.age': 'இலாவுக்கு {a} வயது. அவள் மாமா {b} வயது மூத்தவர். மாமாவுக்கு எத்தனை வயது?', 'a02.small.bananas': 'குரங்குகள் {a} வாழைப்பழங்களைத் தின்றன. {b} மீதி உள்ளன. முதலில் எத்தனை இருந்தன?',
  'a03.small.birds': 'மரத்தில் {a} பறவைகள். {b} பறந்துவிட்டன. மரத்தில் இன்னும் எத்தனை பறவைகள்?', 'a03.small.idlis': 'தாத்தா {a} இட்லிகள் செய்தார். வீட்டில் {b} சாப்பிட்டார்கள். எத்தனை இட்லிகள் மீதி?', 'a03.small.chalk': 'பெட்டியில் {a} சுண்ணக்கட்டிகள். ஆசிரியர் {b} பயன்படுத்தினார். எத்தனை மீதி?',
  'a03.small.class': 'வகுப்பில் {a} குழந்தைகள். {b} பேர் பெண்கள். ஆண்கள் எத்தனை பேர்?', 'a03.small.shelf': 'அலமாரியில் {a} புத்தகங்கள் வைக்கலாம். இப்போது {b} உள்ளன. இன்னும் எத்தனை வைக்கலாம்?', 'a03.small.runs': 'செல்வி {a} ஓட்டங்களும் அன்பு {b} ஓட்டங்களும் எடுத்தனர். செல்வி எத்தனை ஓட்டங்கள் அதிகம்?',
  'a03.two.tank': 'குளத்தில் {a} மீன்கள். இன்னும் {b} வந்தன. பிறகு {c} போய்விட்டன. இப்போது குளத்தில் எத்தனை மீன்கள்?', 'a03.two.bus': 'பேருந்தில் {a} பேர். {b} பேர் ஏறினர், பிறகு {c} பேர் இறங்கினர். இப்போது எத்தனை பேர்?', 'a03.two.purse': 'மீனாவிடம் ₹{a} இருந்தது. பாட்டி ₹{b} கொடுத்தார். அவள் ₹{c} செலவழித்தாள். இப்போது எத்தனை ரூபாய்?',
  'a03.twoAway.pencils': 'பெட்டியில் {a} பென்சில்கள். வகுப்பு 1 க்கு {b}, வகுப்பு 2 க்கு {c} கொடுத்தார்கள். எத்தனை மீதி?', 'a03.twoAway.eggs': 'கடையில் {a} முட்டைகள். காலையில் {b}, மாலையில் {c} விற்றன. எத்தனை மீதி?', 'a03.twoAway.money': 'கவினிடம் ₹{a} இருந்தது. ₹{b} க்குப் பந்தும் ₹{c} க்குப் பேனாவும் வாங்கினான். எத்தனை ரூபாய் மீதி?',
  'hint.a03.firstStep': 'முதல் மாற்றத்தை முதலில் செய்.', 'hint.a03.afterFirst': 'முதல் மாற்றத்துக்குப் பிறகு {mid}. இப்போது இரண்டாவதைச் செய்.', 'a03.explainTwo': '{a} {o1} {b} = {mid}, பிறகு {mid} {o2} {c} = {end}.', 'a03.hops': 'தவளை {a} இலிருந்து {b} க்குத் தாவ உதவு. மொத்தம் எவ்வளவு தூரம்?', 'hint.a03.bigHops': 'பெரிய தாவல்கள் முதலில்: 100, பிறகு 10, பிறகு 1.',
  'a04.rules': '{n} {op} {k} எவ்வளவு?', 'a04.rulesPlain': '{n} {op} {k} = ?', 'a04.rulesSame': 'எது இன்னும் {n} ஆகவே இருக்கிறது?', 'a04.explainRules': '{n} {op} {k} = {value}', 'a04.explainSame': '{n} {op} {k} இன்னும் {n} தான்.', 'hint.a04.groupsOf': 'ஒவ்வொரு வரிசையிலும் {k}, {n} முறை என்று நினை.', 'hint.a04.whatHappens': '{k} ஐக் கூட்டினால் அல்லது கழித்தால் என்ன ஆகும்?', 'hint.a04.tryEach': 'ஒவ்வொன்றையும் கணக்கிடு.', 'hint.a04.nothingChanges': '0 கூட்டினாலும், 0 கழித்தாலும், 1 குழு என்றாலும் எதுவும் மாறாது.',
  'subChild.A01.ordinals': 'முதல், இரண்டாம், மூன்றாம்', 'subChild.A01.oddEven': 'ஒற்றை, இரட்டை', 'subChild.A01.patterns': 'பொருந்தாத எண்', 'subChild.A01.digits': 'இலக்கப் புதிர்கள்', 'subChild.A02.words100': 'சிறு கூட்டல் கதைகள்', 'subChild.A02.three': 'மூன்று எண்கள்', 'subChild.A03.words100': 'சிறு கழித்தல் கதைகள்', 'subChild.A03.twoStep': 'இரண்டு படிக் கதைகள்', 'subChild.A04.rules': '0, 1 இன் விதிகள்',
  'aflight.topic.a1': 'பெரிய எண்கள்', 'aflight.topic.a2': 'கூட்டல்', 'aflight.topic.a3': 'கழித்தல்', 'aflight.topic.a4': 'வாய்ப்பாடு',
  'aflight.intro.a1': 'என் கிடங்கு பாதையின் மறுபக்கம் உள்ளது, {name}. சரியான எண்கள் வழியே பற!', 'aflight.intro.a2': 'அறுவடை வருகிறது, {name}! வழியில் கூட்டிக்கொண்டே வண்டிகளுக்கு வா.', 'aflight.intro.a3': 'என் கடை திறக்கப் போகிறது, {name}. வழியில் கழித்துக்கொண்டே ஆற்றுக்குப் பற!', 'aflight.intro.a4': 'தேனடைக்கு வாய்ப்பாடு வேண்டும், {name}. என் பட்டறைக்குப் பற!',
  'aflight.finish.a1': 'எல்லா எண்களையும் கண்டுபிடித்தாய், {name}!', 'aflight.finish.a2': 'இரண்டு அறுவடைகளும் வந்து சேர்ந்தன. அருமை, {name}!', 'aflight.finish.a3': 'ஆற்றுச் சந்தைக்குச் சரியான நேரத்தில் வந்தாய், {name}!', 'aflight.finish.a4': 'தேனடை வாய்ப்பாட்டால் ஒலிக்கிறது, {name}!',
  'aflight.p.worth': '{n} இல் {d} இன் மதிப்பு என்ன?', 'aflight.p.middle': '{a} க்கும் {b} க்கும் நடுவில் எந்த எண்?', 'aflight.p.biggest': 'மிகப் பெரிய எண் வழியே பற!', 'aflight.p.smallest': 'மிகச் சிறிய எண் வழியே பற!', 'aflight.p.even': 'இரட்டை எண் வழியே பற!', 'aflight.p.odd': 'ஒற்றை எண் வழியே பற!', 'aflight.p.missingTake': '{a} − ? = {left}', 'aflight.p.inTable': '{k} ஆம் வாய்ப்பாட்டில் வரும் எண் எது?',
  'aflight.h.worth': '{d} நூறுகளிலா, பத்துகளிலா, ஒன்றுகளிலா?', 'aflight.h.jump': 'ஓர் இலக்கம் மட்டும் மாறும். {k} என்பது அதன் இடத்தில் ஒரு படி.', 'aflight.h.middle': '{a} க்கு அடுத்ததை எண்ணு.', 'aflight.h.sum2': 'ஒன்றுகளில் தொடங்கு: {x}, {y}. புதிய பத்து வருமா?', 'aflight.h.strips': 'பத்துகளை மட்டும் எண்ணு. நூறுகள் மாறாது.', 'aflight.h.take2': 'முதலில் பத்துகளைக் கழி, பிறகு ஒன்றுகளை.',
  'aflight.h.openFrame': 'ஒரு நூறைப் பத்துப் பத்துகளாகத் திறந்து கழி.', 'aflight.h.missingTake': 'சிறிய எண்ணிலிருந்து பெரிய எண் வரை எவ்வளவு தூரம்?', 'aflight.h.table': '{a} வரிசை, ஒவ்வொன்றிலும் {b}. வரிசை வரிசையாக எண்ணு.', 'aflight.h.inTable': '{k} {k} ஆக எண்ணு. எந்த வாசலில் வந்து நிற்கிறாய்?',
  'adv.level.a1-01': 'பட்டைகளும் துளிகளும்', 'adv.level.a1-02': 'அடுத்தடுத்த எண்கள்', 'adv.level.a1-03': 'நான்காவது யார்?', 'adv.level.a1-04': 'ஒரு சட்டம் நூறு', 'adv.level.a1-05': 'இரட்டைத் தேனீ, ஒற்றைத் தேனீ', 'adv.level.a1-06': 'தராசு', 'adv.level.a1-07': 'பொருந்தாத கல்', 'adv.level.a1-08': 'இதன் மதிப்பு என்ன?', 'adv.level.a1-09': 'பெயரைச் சொல்', 'adv.level.a1-10': 'பத்து அதிகம், நூறு குறைவு', 'adv.level.a1-11': 'இலக்கப் புதிர்கள்', 'adv.level.a1-12': 'பெரிய தேன் பெட்டிகள்', 'adv.level.a1-13': 'கிடங்கு நினைவு', 'adv.level.a1-14': 'நிறைந்த கிடங்கு',
  'adv.level.a2-01': 'ஊற்றி மூடு', 'adv.level.a2-02': '100 வரை நிரப்பு', 'adv.level.a2-03': 'மகரந்த ஜோடிகள்', 'adv.level.a2-04': 'சிறு கதைகள்', 'adv.level.a2-05': 'மூன்று தேனீக்கள்', 'adv.level.a2-06': 'மூன்று தட்டுகள்', 'adv.level.a2-07': 'மூடி மேலே வை', 'adv.level.a2-08': 'அறுவடைக் கதைகள்', 'adv.level.a2-09': 'ஆந்தையின் கறைக் கணக்கு', 'adv.level.a2-10': 'அறுவடை நினைவு', 'adv.level.a2-11': 'அணிலின் அறுவடை விருந்து',
  'adv.level.a3-01': 'முதல் தேவைகள்', 'adv.level.a3-02': 'பட்டையைத் திற', 'adv.level.a3-03': 'சிறு கதைகள்', 'adv.level.a3-04': 'தவளைத் தாவல்', 'adv.level.a3-05': 'பெரிய தேவைகள்', 'adv.level.a3-06': 'மீதி எவ்வளவு?', 'adv.level.a3-07': 'காலித் தட்டு', 'adv.level.a3-08': 'சிலர் வர, சிலர் போக', 'adv.level.a3-09': 'மகரந்த ஜோடிகள்: எவ்வளவு தூரம்?', 'adv.level.a3-10': 'அதிகமா, குறைவா?', 'adv.level.a3-11': 'ஆற்று நினைவு', 'adv.level.a3-12': 'தவளையின் ஆற்று விருந்து',
  'adv.level.a4-01': 'வரிசை வரிசையாக', 'adv.level.a4-02': 'தேனடையை அமை', 'adv.level.a4-03': 'தாமரை இலை வாய்ப்பாடு', 'adv.level.a4-04': 'தட்டைத் திருப்பு', 'adv.level.a4-05': 'பூஜ்யமும் ஒன்றும்', 'adv.level.a4-06': 'மெழுகுக் கோடு', 'adv.level.a4-07': 'மகரந்த ஜோடிகள்: வாய்ப்பாடு', 'adv.level.a4-08': 'எத்தனை வரிசைகள்?', 'adv.level.a4-09': 'தட்டுகளில் ஜாடிகள்', 'adv.level.a4-10': 'பத்து மடங்கு', 'adv.level.a4-11': 'சந்தை நாள்', 'adv.level.a4-12': 'பட்டறை நினைவு', 'adv.level.a4-13': 'ராணியின் தங்கத் தேனடை',
  'sticker.half-comb': 'பாதித் தேனடை', 'stickerDesc.half-comb': 'தேனடையில் 18 அறைகளை ஒளிரச் செய்தது', 'sticker.full-comb': 'ஒளிரும் தேனடை', 'stickerDesc.full-comb': 'தேனடை முழுவதையும் ஒளிரச் செய்தது', 'sticker.seed-bloomer': 'பச்சை விரல்', 'stickerDesc.seed-bloomer': '5 நாற்றுகளை மலரச் செய்தது', 'sticker.honey-cook': 'தேன் சமையல்காரர்', 'stickerDesc.honey-cook': 'எல்லாத் தேனையும் செய்தது',
};
