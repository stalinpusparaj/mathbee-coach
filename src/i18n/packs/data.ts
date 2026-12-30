/**
 * Honey Academy, sixth part: data handling (A10), Peacock's garden count. All wording is original.
 * Every question says what was counted: visitors that came, flowers in bloom, the fruit children like best, or
 * jars of honey filled on a day. A kind is written once (`data.c.*`, as it stands inside a sentence); charts and
 * buttons show it with a capital letter.
 * Tamil uses the school words நேர்க்கோட்டுக் குறிகள் (tally marks), பட விளக்கப்படம் (picture chart), பட்டை வரைபடம்
 * (bar graph) and அட்டவணை (table). Comparing sentences are built so that a kind never needs a case ending.
 * Tamil is a developer draft, flagged for review by a native-speaking teacher.
 */
export const EN: Record<string, string> = {
  // ---- places, people, rewards ----
  'topic.advData': 'Data handling', 'cat.A10': 'Garden Count', 'catGoal.A10': 'Count with tally marks, and read picture charts, tables and bar graphs.',
  'subChild.A10.tally': 'Tally marks', 'subChild.A10.picture': 'Picture charts', 'subChild.A10.table': 'Tables', 'subChild.A10.rank': 'Most and least', 'subChild.A10.key': 'Charts with a key',
  'subChild.A10.bars': 'Bar graphs', 'subChild.A10.diff': 'How many more?', 'subChild.A10.scale': 'Bigger steps', 'subChild.A10.total': 'Altogether', 'subChild.A10.reason': 'Chart detective',
  'home.try.A10': 'Count something together for a week: the birds on the balcony, or the buses that pass. Make one tally mark each time, and bundle the marks in fives.',
  'home.play.A10': 'Ask everyone at home which fruit they like best and draw a picture chart. Then let your child ask you three questions about it.',
  'adv.world.a10': 'Peacock’s Garden Count', 'advui.friend.a10': 'Peacock',
  'journey.intro.a10': 'Peacock is counting everyone who comes to the garden. Let’s help, {name}!', 'journey.end.a10': 'Peacock spreads its tail: every visitor is counted.',
  'adv.friend.a10.intro': 'Hello, {name}! So many visitors come to our garden. I want to know who comes most often. Will you count with me?',
  'adv.friend.a10.thanks': 'Now the whole garden can see it at a glance, {name}. Your charts are as neat as my feathers!',
  'adv.friend.a10.together': 'Play together: look out of a window for five minutes and keep a tally of what goes by. Then ask each other questions about it.',
  'rank.A10': 'Lookout Bee', 'sticker.world-friend-a10': 'Peacock Feather', 'stickerDesc.world-friend-a10': 'Counted the whole garden with Peacock',
  'honeys.flower.A10': 'jasmine', 'honeys.name.lookout': 'Lookout Honey',
  'fb.tag.bundle-of-five': 'A bundle is four marks with one across them: that is 5. Count the bundles in fives.', 'fb.tag.wrong-row': 'That number belongs to another row. Find the right name first, then read across.',
  'fb.tag.most-least': 'Read the question again. Does it ask for more or fewer, the most, the least or the second?', 'fb.tag.key-ignored': 'Each picture or step stands for more than one. Look at the key, or at the numbers on the side.',
  'fb.tag.half-picture': 'Look at the last picture of the row. Half a picture stands for half as many.', 'fb.tag.row-left-out': 'Altogether means every row. One row is missing from your sum.',
  'fb.tag.gap-added': 'How many more asks for the gap between the two numbers, not for both together.',

  // ---- level names ----
  'adv.level.a10-01': 'Garden Watch', 'adv.level.a10-02': 'Bundles of Five', 'adv.level.a10-03': 'The Picture Wall', 'adv.level.a10-04': 'Peacock’s Table', 'adv.level.a10-05': 'Most and Least', 'adv.level.a10-06': 'One Stands for Five', 'adv.level.a10-07': 'Read the Key', 'adv.level.a10-08': 'Raise the Bars',
  'adv.level.a10-09': 'Read the Bars', 'adv.level.a10-10': 'How Many More?', 'adv.level.a10-11': 'Bigger Steps', 'adv.level.a10-12': 'Altogether', 'adv.level.a10-13': 'Chart Detective', 'adv.level.a10-14': 'Garden Memory', 'adv.level.a10-15': 'The Great Garden Count',

  // ---- what is counted ----
  'data.title.visitors': 'Visitors in the garden today', 'data.title.flowers': 'Flowers in bloom', 'data.title.fruit': 'The fruit children like best', 'data.title.days': 'Jars of honey filled this week',
  'data.unit.visitors': 'visitors', 'data.unit.flowers': 'flowers', 'data.unit.fruit': 'children', 'data.unit.days': 'jars',
  'data.c.butterfly': 'butterflies', 'data.c.bee': 'bees', 'data.c.ladybird': 'ladybirds', 'data.c.snail': 'snails', 'data.c.ant': 'ants', 'data.c.bird': 'birds',
  'data.c.rose': 'roses', 'data.c.sunflower': 'sunflowers', 'data.c.tulip': 'tulips', 'data.c.daisy': 'daisies', 'data.c.hibiscus': 'hibiscus',
  'data.c.mango': 'mango', 'data.c.banana': 'banana', 'data.c.apple': 'apple', 'data.c.grapes': 'grapes', 'data.c.orange': 'orange', 'data.c.melon': 'watermelon',
  'data.c.mon': 'Monday', 'data.c.tue': 'Tuesday', 'data.c.wed': 'Wednesday', 'data.c.thu': 'Thursday', 'data.c.fri': 'Friday', 'data.c.sat': 'Saturday',
  'data.s.mon': 'Mon', 'data.s.tue': 'Tue', 'data.s.wed': 'Wed', 'data.s.thu': 'Thu', 'data.s.fri': 'Fri', 'data.s.sat': 'Sat',
  'data.kid.anu': 'Anu', 'data.kid.ravi': 'Ravi', 'data.kid.meena': 'Meena', 'data.kid.kavin': 'Kavin', 'data.kid.ila': 'Ila', 'data.kid.arun': 'Arun',
  'data.thing.pencil': 'pencils', 'data.thing.book': 'books', 'data.thing.marble': 'marbles', 'data.thing.sticker': 'stickers', 'data.thing.shell': 'shells', 'data.thing.ball': 'balls', 'data.thing.kite': 'kites', 'data.thing.crayon': 'crayons',

  // ---- the charts themselves ----
  'chart.key': 'Key', 'chart.keySay': 'Each picture stands for {n} {unit}', 'chart.total': 'Total', 'chart.covered': 'covered by a leaf', 'chart.col.tally': 'Tally', 'chart.col.table': 'How many',
  'tally.say': 'bundles of five: {b}, single marks: {one}', 'pics.say': '{n} pictures', 'pics.sayHalf': '{n} pictures and half a picture',
  'pics.more': 'Put up a picture', 'pics.less': 'Take one down',
  'graph.say': '{title}: bar graph. {list}.', 'graph.level': 'up to {n}', 'graph.up': 'Higher', 'graph.down': 'Lower',
  'watch.start': 'No marks yet.', 'watch.other': 'That is one of the {c}. It gets no mark.',

  // ---- tally marks ----
  'a10.mark': 'Garden watch! Tap all the {c}, one by one. Each one gets a tally mark.', 'a10.markPlain': 'How many {c} are in the picture?',
  'hint.a10.oneEach': 'One mark for each one, and no one twice.', 'hint.a10.fifthAcross': 'The fifth mark goes across the other four. That makes a bundle of 5.',
  'a10.explainMark': 'There are {n} {c}, so the tally has {n} marks. Every fifth mark goes across.',
  'hint.a10.bundleFive': 'Four marks with one across them are a bundle of 5.', 'hint.a10.fivesThenOnes': 'Count the bundles in fives: 5, 10, 15. Then count on the single marks.',
  'a10.explainTally': 'Bundles: {b} × 5 = {fives}. Single marks: {one}. {fives} + {one} = {v}.',

  // ---- one number ----
  'a10.count.visitors': 'How many {c} came to the garden?', 'a10.count.flowers': 'How many {c} are in bloom?', 'a10.count.fruit': 'How many children like {c} best?', 'a10.count.days': 'How many jars of honey were filled on {c}?',
  'hint.a10.findRow': 'Find the row for {c}.', 'hint.a10.pointEach': 'Point at each picture as you count it. A long row may go on in a second line.',
  'a10.explainCount': 'The row for {c} has {v} pictures, and each picture stands for one.',
  'hint.a10.across': 'Go straight across from the name to its number.', 'a10.explainRead': 'In the table, the number next to {c} is {v}.',
  'hint.a10.topOfBar': 'Find the bar for {c} and look at its top.', 'hint.a10.acrossToSide': 'Go straight across from the top of the bar to the numbers on the side.', 'a10.explainBar': 'The bar for {c} ends at {v}.',

  // ---- two rows ----
  'a10.more.visitors': 'Did more {a} or more {b} come to the garden?', 'a10.more.flowers': 'Are there more {a} or more {b}?', 'a10.more.fruit': 'Which do more children like best: {a} or {b}?', 'a10.more.days': 'On which day were more jars filled: {a} or {b}?',
  'a10.fewer.visitors': 'Did fewer {a} or fewer {b} come to the garden?', 'a10.fewer.flowers': 'Are there fewer {a} or fewer {b}?', 'a10.fewer.fruit': 'Which do fewer children like best: {a} or {b}?', 'a10.fewer.days': 'On which day were fewer jars filled: {a} or {b}?',
  'a10.equal': 'The same number', 'hint.a10.twoRows': 'Look only at the two rows in the question.', 'hint.a10.countBoth': 'Count each of the two rows. Then compare the two numbers.',
  'a10.explainSame': '{a} and {b} both have {x}.', 'a10.explainMore': '{a}: {x}, {b}: {y}. {x} is more than {y}.', 'a10.explainFewer': '{a}: {x}, {b}: {y}. {x} is less than {y}.',
  'a10.who.more': 'Who has more {item}?', 'a10.who.fewer': 'Who has fewer {item}?', 'a10.who.same': 'Both have the same', 'hint.a10.readWord': 'Read the question word again: more or fewer?',
  'a10.explainWho.same': 'Both have {x} {item}.', 'a10.explainWho.more': '{a} has {x} {item} and {b} has {y}. {x} is more than {y}.', 'a10.explainWho.fewer': '{a} has {x} {item} and {b} has {y}. {x} is less than {y}.',

  // ---- the whole chart ----
  'a10.most.visitors': 'Which kind of visitor came the most?', 'a10.most.flowers': 'Which flower is there the most of?', 'a10.most.fruit': 'Which fruit do the most children like best?', 'a10.most.days': 'On which day were the most jars filled?',
  'a10.least.visitors': 'Which kind of visitor came the least?', 'a10.least.flowers': 'Which flower is there the least of?', 'a10.least.fruit': 'Which fruit do the fewest children like best?', 'a10.least.days': 'On which day were the fewest jars filled?',
  'hint.a10.biggest': 'The most is the biggest number.', 'hint.a10.smallest': 'The least is the smallest number.', 'hint.a10.compareAll': 'Look at every row, not only the first two.',
  'a10.explainMost': '{c}: {v}. That is the biggest number.', 'a10.explainLeast': '{c}: {v}. That is the smallest number.',
  'a10.second.visitors': 'Which kind of visitor came the second most?', 'a10.second.flowers': 'Which flower is there the second most of?', 'a10.second.fruit': 'Which fruit is the second favourite?', 'a10.second.days': 'Which day had the second most jars?',
  'hint.a10.biggestFirst': 'Find the biggest number first.', 'hint.a10.nextDown': 'Now leave that one out. Which is the biggest of the rest?', 'a10.explainSecond': 'The biggest number is {x} ({top}). The next one down is {v}: {c}.',
  'a10.same.visitors': 'Two kinds of visitor came in the same number. Which two?', 'a10.same.flowers': 'There is the same number of two flowers. Which two?', 'a10.same.fruit': 'The same number of children like two of the fruits best. Which two?', 'a10.same.days': 'On two days the same number of jars was filled. Which two?',
  'hint.a10.twice': 'Look for a number that is there twice.', 'hint.a10.inOrder': 'Say the numbers in order, from the smallest. Two neighbours will be the same.',

  // ---- a key ----
  'hint.a10.readKey': 'Read the key first: each picture stands for {key}.', 'hint.a10.skipCount': 'Count the pictures in steps of {key}: {seq} …', 'a10.explainKey': '{p} pictures, and each stands for {key}: {p} × {key} = {v}.',
  'a10.draw.visitors': '{v} {c} came. Put up their pictures. Each picture stands for {key}.', 'a10.draw.flowers': 'There are {v} {c}. Put up their pictures. Each picture stands for {key}.',
  'a10.draw.fruit': '{v} children like {c} best. Put up the pictures. Each picture stands for {key}.', 'a10.draw.days': 'On {c}, {v} jars were filled. Put up the pictures. Each picture stands for {key}.',
  'a10.drawPlain': 'A picture chart shows {v}. Each picture stands for {key}. How many pictures does it need?',
  'hint.a10.stepsTo': 'Count in steps of {key} until you reach {v}. How many steps is that?', 'a10.explainDraw': '{p} pictures: {p} × {key} = {v}.',
  'hint.a10.halfPicture': 'A whole picture stands for {key}. Half a picture stands for half of that: {h}.', 'hint.a10.wholeThenHalf': 'Count the whole pictures first. Then add the half picture.',
  'a10.explainHalf': 'Whole pictures: {p} × {key} = {w}. The half picture: {h}. {w} + {h} = {v}.',

  // ---- bars ----
  'a10.raise': 'Raise the bar for {c} as high as its tally says.', 'a10.raisePlain': 'How high must the bar for {c} be? Count its tally.',
  'hint.a10.levelWith': 'The top of the bar must be level with that number on the side.', 'a10.explainRaise': 'The tally for {c} shows {v}, so the bar goes up to {v}.',
  'hint.a10.sideSteps': 'Look at the numbers on the side: they go up in steps of {step}.', 'hint.a10.between': 'This bar ends halfway between {lo} and {hi}.', 'a10.explainBetween': 'The bar ends halfway between {lo} and {hi}. That is {v}.',

  // ---- how many more ----
  'a10.gap.visitors': 'How many more {a} than {b} came?', 'a10.gap.flowers': 'How many more {a} than {b} are there?', 'a10.gap.fruit': 'How many more children like {a} best than {b}?', 'a10.gap.days': 'How many more jars were filled on {a} than on {b}?',
  'a10.gapFewer.visitors': 'How many fewer {b} than {a} came?', 'a10.gapFewer.flowers': 'How many fewer {b} than {a} are there?', 'a10.gapFewer.fruit': 'How many fewer children like {b} best than {a}?', 'a10.gapFewer.days': 'How many fewer jars were filled on {b} than on {a}?',
  'hint.a10.readBothBars': 'Read both bars first.', 'hint.a10.readBoth': 'Find the two numbers first.', 'hint.a10.takeAway': 'How many more? Take the smaller number away from the bigger one.',
  'a10.explainGap': '{a}: {x}, {b}: {y}. {x} − {y} = {d}.',
  'hint.a10.morePictures': 'How many more pictures does one row have than the other?', 'hint.a10.thenKey': 'Each of those pictures stands for more than one. Read the key.',

  // ---- altogether ----
  'a10.some.visitors': 'How many {a} and {b} came altogether?', 'a10.some.flowers': 'How many {a} and {b} are there altogether?', 'a10.some.fruit': 'How many children like {a} or {b} best?', 'a10.some.days': 'How many jars were filled on {a} and {b} together?',
  'a10.both': 'How many {item} do {a} and {b} have altogether?', 'hint.a10.addTwo': 'Altogether means: add the two numbers.', 'a10.explainSome': '{x} + {y} = {s}.',
  'a10.all.visitors': 'How many visitors came altogether?', 'a10.all.flowers': 'How many flowers are there altogether?', 'a10.all.fruit': 'How many children were asked altogether?', 'a10.all.days': 'How many jars were filled altogether?',
  'hint.a10.everyRow': 'Altogether means every row counts.', 'hint.a10.addInSteps': 'Add two numbers. Then add the next number to that sum, and so on.', 'a10.explainAll': '{sum} = {total}.',
  'hint.a10.allPictures': 'Count all the pictures in the chart. Then count them in steps of {key}.', 'a10.explainKeyAll': 'There are {p} pictures altogether. {p} × {key} = {total}.',

  // ---- working it out ----
  'a10.true': 'Which sentence fits the chart?', 'hint.a10.checkEach': 'Check the sentences one at a time against the chart.', 'hint.a10.oneFits': 'Two sentences are nearly right. Look at the numbers and the names in them once more.',
  'a10.explainTrue': 'Only this sentence fits the chart: “{s}”',
  'a10.say.count.visitors': '{v} {c} came.', 'a10.say.count.flowers': 'There are {v} {c}.', 'a10.say.count.fruit': '{v} children like {c} best.', 'a10.say.count.days': 'On {c}, {v} jars were filled.',
  'a10.say.more.visitors': 'More {a} than {b} came.', 'a10.say.more.flowers': 'There are more {a} than {b}.', 'a10.say.more.fruit': 'More children like {a} than {b}.', 'a10.say.more.days': 'More jars were filled on {a} than on {b}.',
  'a10.say.most.visitors': 'The biggest group of visitors is the {c}.', 'a10.say.most.flowers': 'The biggest group of flowers is the {c}.', 'a10.say.most.fruit': 'The favourite fruit is {c}.', 'a10.say.most.days': 'The most jars were filled on {c}.',
  'a10.missing': 'A leaf covers the number for {c}. The total is {total}. Which number is under the leaf?',
  'hint.a10.addKnown': 'Add the numbers that you can see.', 'hint.a10.fromTotal': 'Take that sum away from the total. What is left is under the leaf.', 'a10.explainMissing': '{known} = {ksum}. {total} − {ksum} = {v}.',

  // ---- Bee Flight ----
  'aflight.topic.a10': 'Charts', 'aflight.intro.a10': 'Peacock’s count is under way, {name}. Fly through the right gates!', 'aflight.finish.a10': 'Everything is counted, {name}! Peacock spreads its tail for you.',
  'aflight.p.tallyOf': 'A tally has {b} bundles of five and {one} single marks. How many is that?',
  'aflight.p.keyTimes': 'Each picture stands for {key}. How many do {p} pictures stand for?', 'aflight.p.picturesFor': 'Each picture stands for {key}. How many pictures show {v}?',
  'aflight.p.barGap': 'One bar ends at {x}, another at {y}. How much taller is the first bar?', 'aflight.p.rowsTotal': 'A table has three rows: {a}, {b} and {c}. How many is that altogether?',
};

export const TA: Record<string, string> = {
  'topic.advData': 'தகவல் செயலாக்கம்', 'cat.A10': 'தோட்டக் கணக்கெடுப்பு', 'catGoal.A10': 'நேர்க்கோட்டுக் குறிகளால் எண்ணு; பட விளக்கப்படம், அட்டவணை, பட்டை வரைபடம் ஆகியவற்றைப் படி.',
  'subChild.A10.tally': 'நேர்க்கோட்டுக் குறிகள்', 'subChild.A10.picture': 'பட விளக்கப்படம்', 'subChild.A10.table': 'அட்டவணைகள்', 'subChild.A10.rank': 'அதிகம், குறைவு', 'subChild.A10.key': 'குறிப்புடன் படங்கள்',
  'subChild.A10.bars': 'பட்டை வரைபடம்', 'subChild.A10.diff': 'எத்தனை அதிகம்?', 'subChild.A10.scale': 'பெரிய படிகள்', 'subChild.A10.total': 'மொத்தம்', 'subChild.A10.reason': 'வரைபடத் துப்பறிவாளர்',
  'home.try.A10': 'ஒரு வாரம் ஏதாவது ஒன்றைச் சேர்ந்து எண்ணுங்கள்: பால்கனிக்கு வரும் பறவைகள், அல்லது கடந்து செல்லும் பேருந்துகள். ஒவ்வொரு முறையும் ஒரு கோடு போட்டு, கோடுகளை ஐந்து ஐந்தாகக் கட்டுங்கள்.',
  'home.play.A10': 'வீட்டில் உள்ள ஒவ்வொருவரிடமும் மிகவும் பிடித்த பழம் எது என்று கேட்டு, ஒரு பட விளக்கப்படம் வரையுங்கள். பிறகு அதைப் பற்றி உங்கள் குழந்தை உங்களிடம் மூன்று கேள்விகள் கேட்கட்டும்.',
  'adv.world.a10': 'மயிலின் தோட்டக் கணக்கெடுப்பு', 'advui.friend.a10': 'மயில்',
  'journey.intro.a10': 'தோட்டத்திற்கு வருபவர்களை மயில் எண்ணிக்கொண்டிருக்கிறது. உதவலாம், {name}!', 'journey.end.a10': 'மயில் தோகை விரிக்கிறது: எல்லா விருந்தினர்களும் எண்ணப்பட்டுவிட்டனர்.',
  'adv.friend.a10.intro': 'வணக்கம், {name}! நம் தோட்டத்திற்கு எத்தனையோ விருந்தினர்கள் வருகிறார்கள். யார் அதிகமாக வருகிறார்கள் என்று எனக்குத் தெரிய வேண்டும். என்னுடன் சேர்ந்து எண்ணுவாயா?',
  'adv.friend.a10.thanks': 'இப்போது தோட்டம் முழுவதும் ஒரே பார்வையில் தெரிந்துகொள்ளும், {name}. உன் வரைபடங்கள் என் இறகுகளைப் போல அழகாக இருக்கின்றன!',
  'adv.friend.a10.together': 'சேர்ந்து விளையாடுங்கள்: ஐந்து நிமிடம் ஜன்னல் வழியே பார்த்து, கடந்து செல்பவற்றை நேர்க்கோட்டுக் குறிகளால் எண்ணுங்கள். பிறகு அதைப் பற்றி ஒருவரை ஒருவர் கேள்வி கேளுங்கள்.',
  'rank.A10': 'கணக்கெடுப்புத் தேனீ', 'sticker.world-friend-a10': 'மயில் இறகு', 'stickerDesc.world-friend-a10': 'மயிலுடன் சேர்ந்து தோட்டம் முழுவதையும் எண்ணியது',
  'honeys.flower.A10': 'மல்லிகைப் பூ', 'honeys.name.lookout': 'கணக்கெடுப்புத் தேன்',
  'fb.tag.bundle-of-five': 'நான்கு கோடுகளும் குறுக்கே ஒரு கோடும் சேர்ந்தது ஒரு கட்டு: அது 5. கட்டுகளை ஐந்து ஐந்தாக எண்ணு.', 'fb.tag.wrong-row': 'அந்த எண் வேறொரு வரிசையுடையது. முதலில் சரியான பெயரைக் கண்டுபிடி; பிறகு நேராகப் படி.',
  'fb.tag.most-least': 'கேள்வியை மீண்டும் படி. அதிகமா, குறைவா? மிக அதிகமா, மிகக் குறைவா, இரண்டாவதா?', 'fb.tag.key-ignored': 'ஒவ்வொரு படமும் அல்லது படியும் ஒன்றுக்கு மேல் குறிக்கும். குறிப்பையோ பக்கத்தில் உள்ள எண்களையோ பார்.',
  'fb.tag.half-picture': 'வரிசையின் கடைசிப் படத்தைப் பார். அரைப் படம் பாதியைக் குறிக்கும்.', 'fb.tag.row-left-out': 'மொத்தம் என்றால் எல்லா வரிசைகளும். உன் கூட்டலில் ஒரு வரிசை விடுபட்டுள்ளது.',
  'fb.tag.gap-added': '“எத்தனை அதிகம்” என்பது இரண்டு எண்களுக்கும் இடையே உள்ள வித்தியாசம்; இரண்டையும் சேர்த்த மொத்தம் அல்ல.',

  'adv.level.a10-01': 'தோட்டக் காவல்', 'adv.level.a10-02': 'ஐந்து ஐந்தாக', 'adv.level.a10-03': 'படச் சுவர்', 'adv.level.a10-04': 'மயிலின் அட்டவணை', 'adv.level.a10-05': 'அதிகமும் குறைவும்', 'adv.level.a10-06': 'ஒரு படம், ஐந்து', 'adv.level.a10-07': 'குறிப்பைப் படி', 'adv.level.a10-08': 'பட்டைகளை உயர்த்து',
  'adv.level.a10-09': 'பட்டைகளைப் படி', 'adv.level.a10-10': 'எத்தனை அதிகம்?', 'adv.level.a10-11': 'பெரிய படிகள்', 'adv.level.a10-12': 'மொத்தம் எத்தனை?', 'adv.level.a10-13': 'வரைபடத் துப்பறிவாளர்', 'adv.level.a10-14': 'தோட்ட நினைவு', 'adv.level.a10-15': 'பெரிய தோட்டக் கணக்கெடுப்பு',

  'data.title.visitors': 'இன்றைய தோட்ட விருந்தினர்கள்', 'data.title.flowers': 'பூத்திருக்கும் பூக்கள்', 'data.title.fruit': 'மிகவும் பிடித்த பழம்', 'data.title.days': 'நிரப்பிய தேன் ஜாடிகள்',
  'data.unit.visitors': 'விருந்தினர்கள்', 'data.unit.flowers': 'பூக்கள்', 'data.unit.fruit': 'குழந்தைகள்', 'data.unit.days': 'ஜாடிகள்',
  'data.c.butterfly': 'பட்டாம்பூச்சிகள்', 'data.c.bee': 'தேனீக்கள்', 'data.c.ladybird': 'பொறிவண்டுகள்', 'data.c.snail': 'நத்தைகள்', 'data.c.ant': 'எறும்புகள்', 'data.c.bird': 'பறவைகள்',
  'data.c.rose': 'ரோஜாக்கள்', 'data.c.sunflower': 'சூரியகாந்திகள்', 'data.c.tulip': 'துலிப்புகள்', 'data.c.daisy': 'டெய்சிகள்', 'data.c.hibiscus': 'செம்பருத்திகள்',
  'data.c.mango': 'மாம்பழம்', 'data.c.banana': 'வாழைப்பழம்', 'data.c.apple': 'ஆப்பிள்', 'data.c.grapes': 'திராட்சை', 'data.c.orange': 'ஆரஞ்சு', 'data.c.melon': 'தர்பூசணி',
  'data.c.mon': 'திங்கள்', 'data.c.tue': 'செவ்வாய்', 'data.c.wed': 'புதன்', 'data.c.thu': 'வியாழன்', 'data.c.fri': 'வெள்ளி', 'data.c.sat': 'சனி',
  'data.s.mon': 'திங்', 'data.s.tue': 'செவ்', 'data.s.wed': 'புத', 'data.s.thu': 'வியா', 'data.s.fri': 'வெள்', 'data.s.sat': 'சனி',
  'data.kid.anu': 'அனு', 'data.kid.ravi': 'ரவி', 'data.kid.meena': 'மீனா', 'data.kid.kavin': 'கவின்', 'data.kid.ila': 'இலா', 'data.kid.arun': 'அருண்',
  'data.thing.pencil': 'பென்சில்கள்', 'data.thing.book': 'புத்தகங்கள்', 'data.thing.marble': 'கோலிகள்', 'data.thing.sticker': 'ஸ்டிக்கர்கள்', 'data.thing.shell': 'சிப்பிகள்', 'data.thing.ball': 'பந்துகள்', 'data.thing.kite': 'பட்டங்கள்', 'data.thing.crayon': 'கிரேயான்கள்',

  'chart.key': 'குறிப்பு', 'chart.keySay': 'ஒவ்வொரு படமும் {n} {unit} என்பதைக் குறிக்கும்', 'chart.total': 'மொத்தம்', 'chart.covered': 'இலையால் மறைக்கப்பட்டுள்ளது', 'chart.col.tally': 'கோடுகள்', 'chart.col.table': 'எத்தனை',
  'tally.say': 'ஐந்து கொண்ட கட்டுகள்: {b}, தனிக் கோடுகள்: {one}', 'pics.say': '{n} படங்கள்', 'pics.sayHalf': '{n} படங்களும் ஓர் அரைப் படமும்',
  'pics.more': 'ஒரு படம் ஒட்டு', 'pics.less': 'ஒன்றை எடு',
  'graph.say': '{title}: பட்டை வரைபடம். {list}.', 'graph.level': '{n} வரை', 'graph.up': 'மேலே', 'graph.down': 'கீழே',
  'watch.start': 'இன்னும் கோடுகள் இல்லை.', 'watch.other': 'அது {c} வகையைச் சேர்ந்தது. அதற்குக் கோடு இல்லை.',

  'a10.mark': 'தோட்டக் காவல்! {c} ஒவ்வொன்றின் மீதும் தட்டு. ஒவ்வொன்றுக்கும் ஒரு கோடு கிடைக்கும்.', 'a10.markPlain': 'படத்தில் எத்தனை {c} உள்ளன?',
  'hint.a10.oneEach': 'ஒவ்வொன்றுக்கும் ஒரு கோடு; எதையும் இரண்டு முறை எண்ணாதே.', 'hint.a10.fifthAcross': 'ஐந்தாவது கோடு மற்ற நான்கின் குறுக்கே போகும். அது 5 கொண்ட ஒரு கட்டு.',
  'a10.explainMark': '{n} {c} உள்ளன; அதனால் {n} கோடுகள். ஒவ்வோர் ஐந்தாவது கோடும் குறுக்கே போகும்.',
  'hint.a10.bundleFive': 'நான்கு கோடுகளும் அவற்றின் குறுக்கே ஒரு கோடும் சேர்ந்தால் 5 கொண்ட ஒரு கட்டு.', 'hint.a10.fivesThenOnes': 'கட்டுகளை ஐந்து ஐந்தாக எண்ணு: 5, 10, 15. பிறகு தனிக் கோடுகளைத் தொடர்ந்து எண்ணு.',
  'a10.explainTally': 'கட்டுகள்: {b} × 5 = {fives}. தனிக் கோடுகள்: {one}. {fives} + {one} = {v}.',

  'a10.count.visitors': 'தோட்டத்திற்கு எத்தனை {c} வந்தன?', 'a10.count.flowers': 'எத்தனை {c} பூத்திருக்கின்றன?', 'a10.count.fruit': '{c} மிகவும் பிடித்த குழந்தைகள் எத்தனை பேர்?', 'a10.count.days': '{c} அன்று எத்தனை தேன் ஜாடிகள் நிரப்பப்பட்டன?',
  'hint.a10.findRow': '{c} என்ற வரிசையைக் கண்டுபிடி.', 'hint.a10.pointEach': 'எண்ணும்போது ஒவ்வொரு படத்தையும் சுட்டிக்காட்டு. நீண்ட வரிசை இரண்டாவது வரியிலும் தொடரலாம்.',
  'a10.explainCount': '{c} என்ற வரிசையில் {v} படங்கள் உள்ளன; ஒவ்வொரு படமும் ஒன்றைக் குறிக்கும்.',
  'hint.a10.across': 'பெயரிலிருந்து நேராக அதன் எண்ணுக்குப் போ.', 'a10.explainRead': 'அட்டவணையில் {c} என்பதற்கு அருகில் உள்ள எண் {v}.',
  'hint.a10.topOfBar': '{c} என்ற பட்டையைக் கண்டுபிடித்து அதன் உச்சியைப் பார்.', 'hint.a10.acrossToSide': 'பட்டையின் உச்சியிலிருந்து நேராகப் பக்கத்தில் உள்ள எண்களுக்குப் போ.', 'a10.explainBar': '{c} என்ற பட்டை {v} இல் முடிகிறது.',

  'a10.more.visitors': 'தோட்டத்திற்கு அதிகமாக வந்தவை எவை: {a} அல்லது {b}?', 'a10.more.flowers': 'எவை அதிகம்: {a} அல்லது {b}?', 'a10.more.fruit': 'அதிகக் குழந்தைகளுக்கு மிகவும் பிடித்தது எது: {a} அல்லது {b}?', 'a10.more.days': 'எந்த நாளில் அதிக ஜாடிகள் நிரப்பப்பட்டன: {a} அல்லது {b}?',
  'a10.fewer.visitors': 'தோட்டத்திற்குக் குறைவாக வந்தவை எவை: {a} அல்லது {b}?', 'a10.fewer.flowers': 'எவை குறைவு: {a} அல்லது {b}?', 'a10.fewer.fruit': 'குறைவான குழந்தைகளுக்கு மிகவும் பிடித்தது எது: {a} அல்லது {b}?', 'a10.fewer.days': 'எந்த நாளில் குறைவான ஜாடிகள் நிரப்பப்பட்டன: {a} அல்லது {b}?',
  'a10.equal': 'இரண்டும் சமம்', 'hint.a10.twoRows': 'கேள்வியில் உள்ள இரண்டு வரிசைகளை மட்டும் பார்.', 'hint.a10.countBoth': 'இரண்டு வரிசைகளையும் தனித்தனியாக எண்ணு. பிறகு இரண்டு எண்களையும் ஒப்பிடு.',
  'a10.explainSame': '{a}, {b}: இரண்டுக்கும் {x}.', 'a10.explainMore': '{a}: {x}, {b}: {y}. {x}, {y} ஐ விட அதிகம்.', 'a10.explainFewer': '{a}: {x}, {b}: {y}. {x}, {y} ஐ விடக் குறைவு.',
  'a10.who.more': '{item} யாரிடம் அதிகமாக உள்ளன?', 'a10.who.fewer': '{item} யாரிடம் குறைவாக உள்ளன?', 'a10.who.same': 'இருவரிடமும் சமம்', 'hint.a10.readWord': 'கேள்விச் சொல்லை மீண்டும் படி: அதிகமா, குறைவா?',
  'a10.explainWho.same': 'இருவரிடமும் {x} {item} உள்ளன.', 'a10.explainWho.more': '{a}: {x} {item}. {b}: {y}. {x}, {y} ஐ விட அதிகம்.', 'a10.explainWho.fewer': '{a}: {x} {item}. {b}: {y}. {x}, {y} ஐ விடக் குறைவு.',

  'a10.most.visitors': 'மிக அதிகமாக வந்தவை எவை?', 'a10.most.flowers': 'எந்தப் பூக்கள் மிக அதிகம்?', 'a10.most.fruit': 'மிக அதிகக் குழந்தைகளுக்குப் பிடித்த பழம் எது?', 'a10.most.days': 'எந்த நாளில் மிக அதிக ஜாடிகள் நிரப்பப்பட்டன?',
  'a10.least.visitors': 'மிகக் குறைவாக வந்தவை எவை?', 'a10.least.flowers': 'எந்தப் பூக்கள் மிகக் குறைவு?', 'a10.least.fruit': 'மிகக் குறைவான குழந்தைகளுக்குப் பிடித்த பழம் எது?', 'a10.least.days': 'எந்த நாளில் மிகக் குறைவான ஜாடிகள் நிரப்பப்பட்டன?',
  'hint.a10.biggest': 'மிக அதிகம் என்றால் மிகப் பெரிய எண்.', 'hint.a10.smallest': 'மிகக் குறைவு என்றால் மிகச் சிறிய எண்.', 'hint.a10.compareAll': 'முதல் இரண்டை மட்டுமல்ல; எல்லா வரிசைகளையும் பார்.',
  'a10.explainMost': '{c}: {v}. அதுதான் மிகப் பெரிய எண்.', 'a10.explainLeast': '{c}: {v}. அதுதான் மிகச் சிறிய எண்.',
  'a10.second.visitors': 'இரண்டாவது அதிகமாக வந்தவை எவை?', 'a10.second.flowers': 'இரண்டாவது அதிகமாக உள்ள பூக்கள் எவை?', 'a10.second.fruit': 'இரண்டாவது அதிகக் குழந்தைகளுக்குப் பிடித்த பழம் எது?', 'a10.second.days': 'இரண்டாவது அதிக ஜாடிகள் நிரப்பப்பட்ட நாள் எது?',
  'hint.a10.biggestFirst': 'முதலில் மிகப் பெரிய எண்ணைக் கண்டுபிடி.', 'hint.a10.nextDown': 'இப்போது அதை விட்டுவிடு. மீதமுள்ளவற்றில் மிகப் பெரியது எது?', 'a10.explainSecond': 'மிகப் பெரிய எண் {x} ({top}). அடுத்த பெரிய எண் {v}: {c}.',
  'a10.same.visitors': 'இரண்டு வகைகள் ஒரே எண்ணிக்கையில் வந்தன. அவை எவை?', 'a10.same.flowers': 'இரண்டு வகைப் பூக்கள் ஒரே எண்ணிக்கையில் உள்ளன. அவை எவை?', 'a10.same.fruit': 'இரண்டு பழங்கள் ஒரே எண்ணிக்கையிலான குழந்தைகளுக்குப் பிடிக்கும். அவை எவை?', 'a10.same.days': 'இரண்டு நாட்களில் ஒரே எண்ணிக்கையில் ஜாடிகள் நிரப்பப்பட்டன. அவை எந்த நாட்கள்?',
  'hint.a10.twice': 'இரண்டு முறை வரும் எண்ணைத் தேடு.', 'hint.a10.inOrder': 'எண்களைச் சிறியதிலிருந்து வரிசையாகச் சொல். அடுத்தடுத்த இரண்டு எண்கள் ஒன்றாக இருக்கும்.',

  'hint.a10.readKey': 'முதலில் குறிப்பைப் படி: ஒவ்வொரு படமும் {key} ஐக் குறிக்கும்.', 'hint.a10.skipCount': 'படங்களை {key}, {key} ஆக எண்ணு: {seq} …', 'a10.explainKey': '{p} படங்கள்; ஒவ்வொன்றும் {key} ஐக் குறிக்கும்: {p} × {key} = {v}.',
  'a10.draw.visitors': '{v} {c} வந்தன. அவற்றின் படங்களை ஒட்டு. ஒவ்வொரு படமும் {key} ஐக் குறிக்கும்.', 'a10.draw.flowers': '{v} {c} உள்ளன. அவற்றின் படங்களை ஒட்டு. ஒவ்வொரு படமும் {key} ஐக் குறிக்கும்.',
  'a10.draw.fruit': '{c} மிகவும் பிடித்த குழந்தைகள் {v} பேர். படங்களை ஒட்டு. ஒவ்வொரு படமும் {key} ஐக் குறிக்கும்.', 'a10.draw.days': '{c} அன்று {v} ஜாடிகள் நிரப்பப்பட்டன. படங்களை ஒட்டு. ஒவ்வொரு படமும் {key} ஐக் குறிக்கும்.',
  'a10.drawPlain': 'ஒரு பட விளக்கப்படம் {v} ஐக் காட்டுகிறது. ஒவ்வொரு படமும் {key} ஐக் குறிக்கும். எத்தனை படங்கள் வேண்டும்?',
  'hint.a10.stepsTo': '{v} வரும் வரை {key}, {key} ஆக எண்ணு. எத்தனை படிகள்?', 'a10.explainDraw': '{p} படங்கள்: {p} × {key} = {v}.',
  'hint.a10.halfPicture': 'ஒரு முழுப் படம் {key} ஐக் குறிக்கும். அரைப் படம் அதில் பாதியைக் குறிக்கும்: {h}.', 'hint.a10.wholeThenHalf': 'முதலில் முழுப் படங்களை எண்ணு. பிறகு அரைப் படத்தைச் சேர்.',
  'a10.explainHalf': 'முழுப் படங்கள்: {p} × {key} = {w}. அரைப் படம்: {h}. {w} + {h} = {v}.',

  'a10.raise': '{c} என்ற பட்டையை அதன் கோடுகள் சொல்லும் உயரத்திற்கு உயர்த்து.', 'a10.raisePlain': '{c} என்ற பட்டை எவ்வளவு உயரமாக இருக்க வேண்டும்? அதன் கோடுகளை எண்ணு.',
  'hint.a10.levelWith': 'பட்டையின் உச்சி, பக்கத்தில் உள்ள அந்த எண்ணுக்கு நேராக இருக்க வேண்டும்.', 'a10.explainRaise': '{c} என்பதற்கான கோடுகள் {v} ஐக் காட்டுகின்றன; அதனால் பட்டை {v} வரை உயரும்.',
  'hint.a10.sideSteps': 'பக்கத்தில் உள்ள எண்களைப் பார்: அவை {step}, {step} ஆக ஏறுகின்றன.', 'hint.a10.between': 'இந்தப் பட்டை {lo} க்கும் {hi} க்கும் நடுவில் முடிகிறது.', 'a10.explainBetween': 'பட்டை {lo} க்கும் {hi} க்கும் நடுவில் முடிகிறது. அது {v}.',

  'a10.gap.visitors': '{a}, {b} வந்ததை விட எத்தனை அதிகமாக வந்தன?', 'a10.gap.flowers': '{a}, {b} இருப்பதை விட எத்தனை அதிகமாக உள்ளன?', 'a10.gap.fruit': '{a} பிடித்தவர்கள், {b} பிடித்தவர்களை விட எத்தனை பேர் அதிகம்?', 'a10.gap.days': '{a} அன்று, {b} அன்று நிரப்பியதை விட எத்தனை ஜாடிகள் அதிகமாக நிரப்பப்பட்டன?',
  'a10.gapFewer.visitors': '{b}, {a} வந்ததை விட எத்தனை குறைவாக வந்தன?', 'a10.gapFewer.flowers': '{b}, {a} இருப்பதை விட எத்தனை குறைவாக உள்ளன?', 'a10.gapFewer.fruit': '{b} பிடித்தவர்கள், {a} பிடித்தவர்களை விட எத்தனை பேர் குறைவு?', 'a10.gapFewer.days': '{b} அன்று, {a} அன்று நிரப்பியதை விட எத்தனை ஜாடிகள் குறைவாக நிரப்பப்பட்டன?',
  'hint.a10.readBothBars': 'முதலில் இரண்டு பட்டைகளையும் படி.', 'hint.a10.readBoth': 'முதலில் இரண்டு எண்களையும் கண்டுபிடி.', 'hint.a10.takeAway': 'எத்தனை அதிகம்? பெரிய எண்ணிலிருந்து சிறிய எண்ணைக் கழி.',
  'a10.explainGap': '{a}: {x}, {b}: {y}. {x} − {y} = {d}.',
  'hint.a10.morePictures': 'ஒரு வரிசையில் மற்றதை விட எத்தனை படங்கள் அதிகம்?', 'hint.a10.thenKey': 'அந்த ஒவ்வொரு படமும் ஒன்றுக்கு மேல் குறிக்கும். குறிப்பைப் படி.',

  'a10.some.visitors': '{a}, {b} இரண்டும் சேர்த்து மொத்தம் எத்தனை வந்தன?', 'a10.some.flowers': '{a}, {b} இரண்டும் சேர்த்து மொத்தம் எத்தனை?', 'a10.some.fruit': '{a} அல்லது {b} மிகவும் பிடித்த குழந்தைகள் மொத்தம் எத்தனை பேர்?', 'a10.some.days': '{a}, {b} ஆகிய இரு நாட்களிலும் சேர்த்து எத்தனை ஜாடிகள் நிரப்பப்பட்டன?',
  'a10.both': '{a}, {b} இருவரிடமும் சேர்த்து மொத்தம் எத்தனை {item}?', 'hint.a10.addTwo': 'மொத்தம் என்றால்: இரண்டு எண்களையும் கூட்டு.', 'a10.explainSome': '{x} + {y} = {s}.',
  'a10.all.visitors': 'மொத்தம் எத்தனை விருந்தினர்கள் வந்தனர்?', 'a10.all.flowers': 'மொத்தம் எத்தனை பூக்கள் உள்ளன?', 'a10.all.fruit': 'மொத்தம் எத்தனை குழந்தைகளிடம் கேட்கப்பட்டது?', 'a10.all.days': 'மொத்தம் எத்தனை ஜாடிகள் நிரப்பப்பட்டன?',
  'hint.a10.everyRow': 'மொத்தம் என்றால் எல்லா வரிசைகளும் சேரும்.', 'hint.a10.addInSteps': 'இரண்டு எண்களைக் கூட்டு. பிறகு அந்தக் கூட்டுத்தொகையுடன் அடுத்த எண்ணைக் கூட்டு; இப்படியே தொடர்.', 'a10.explainAll': '{sum} = {total}.',
  'hint.a10.allPictures': 'விளக்கப்படத்தில் உள்ள எல்லாப் படங்களையும் எண்ணு. பிறகு அவற்றை {key}, {key} ஆக எண்ணு.', 'a10.explainKeyAll': 'மொத்தம் {p} படங்கள். {p} × {key} = {total}.',

  'a10.true': 'எந்த வாக்கியம் விளக்கப்படத்துடன் பொருந்துகிறது?', 'hint.a10.checkEach': 'ஒவ்வொரு வாக்கியத்தையும் தனித்தனியாக விளக்கப்படத்துடன் சரிபார்.', 'hint.a10.oneFits': 'இரண்டு வாக்கியங்கள் கிட்டத்தட்ட சரி. அவற்றில் உள்ள எண்களையும் பெயர்களையும் மீண்டும் பார்.',
  'a10.explainTrue': 'இந்த வாக்கியம் மட்டுமே விளக்கப்படத்துடன் பொருந்தும்: “{s}”',
  'a10.say.count.visitors': '{v} {c} வந்தன.', 'a10.say.count.flowers': '{v} {c} உள்ளன.', 'a10.say.count.fruit': '{c} மிகவும் பிடித்த குழந்தைகள் {v} பேர்.', 'a10.say.count.days': '{c} அன்று {v} ஜாடிகள் நிரப்பப்பட்டன.',
  'a10.say.more.visitors': '{a}, {b} வந்ததை விட அதிகமாக வந்தன.', 'a10.say.more.flowers': '{a}, {b} இருப்பதை விட அதிகமாக உள்ளன.', 'a10.say.more.fruit': '{a} பிடித்தவர்கள், {b} பிடித்தவர்களை விட அதிகம்.', 'a10.say.more.days': '{a} அன்று, {b} அன்று நிரப்பியதை விட அதிக ஜாடிகள் நிரப்பப்பட்டன.',
  'a10.say.most.visitors': 'மிக அதிகமாக வந்தவை {c}.', 'a10.say.most.flowers': 'மிக அதிகமாக உள்ளவை {c}.', 'a10.say.most.fruit': 'மிக அதிகம் பேருக்குப் பிடித்த பழம் {c}.', 'a10.say.most.days': 'மிக அதிக ஜாடிகள் நிரப்பப்பட்ட நாள் {c}.',
  'a10.missing': '{c} என்பதற்கான எண்ணை ஓர் இலை மறைக்கிறது. மொத்தம் {total}. இலைக்கு அடியில் உள்ள எண் எது?',
  'hint.a10.addKnown': 'தெரியும் எண்களைக் கூட்டு.', 'hint.a10.fromTotal': 'அந்தக் கூட்டுத்தொகையை மொத்தத்திலிருந்து கழி. மீதி இலைக்கு அடியில் உள்ளது.', 'a10.explainMissing': '{known} = {ksum}. {total} − {ksum} = {v}.',

  'aflight.topic.a10': 'வரைபடங்கள்', 'aflight.intro.a10': 'மயிலின் கணக்கெடுப்பு நடக்கிறது, {name}. சரியான வாசல்கள் வழியே பற!', 'aflight.finish.a10': 'எல்லாம் எண்ணப்பட்டுவிட்டது, {name}! மயில் உனக்காகத் தோகை விரிக்கிறது.',
  'aflight.p.tallyOf': 'ஓர் எண்ணிக்கையில் ஐந்து கொண்ட {b} கட்டுகளும் {one} தனிக் கோடுகளும் உள்ளன. மொத்தம் எத்தனை?',
  'aflight.p.keyTimes': 'ஒவ்வொரு படமும் {key} ஐக் குறிக்கும். {p} படங்கள் எத்தனையைக் குறிக்கும்?', 'aflight.p.picturesFor': 'ஒவ்வொரு படமும் {key} ஐக் குறிக்கும். {v} ஐக் காட்ட எத்தனை படங்கள் வேண்டும்?',
  'aflight.p.barGap': 'ஒரு பட்டை {x} இல் முடிகிறது; இன்னொன்று {y} இல் முடிகிறது. முதல் பட்டை எவ்வளவு உயரம் அதிகம்?', 'aflight.p.rowsTotal': 'ஓர் அட்டவணையில் மூன்று வரிசைகள்: {a}, {b}, {c}. மொத்தம் எத்தனை?',
};
