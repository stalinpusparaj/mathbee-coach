/**
 * Honey Academy, fifth part: fractions (A09), Bear's honey bakery. All wording is original.
 * A fraction is written 3/8 in a sentence and one number above the other in pictures and on buttons.
 * Tamil names a fraction as "of five, two shares" (ஐந்தில் இரண்டு பங்கு), with அரை, கால் and முக்கால்
 * for a half, a quarter and three quarters. Tamil is a developer draft, flagged for review by a
 * native-speaking teacher.
 */
export const EN: Record<string, string> = {
  // ---- places, people, rewards ----
  'topic.advFractions': 'Fractions', 'cat.A09': 'Honey Bakery', 'catGoal.A09': 'Cut wholes into equal parts, name the shares, and add them.',
  'subChild.A09.fair': 'Fair shares', 'subChild.A09.share': 'Halves and quarters', 'subChild.A09.words': 'Fraction words', 'subChild.A09.parts': 'Top and bottom', 'subChild.A09.shaded': 'Coloured parts', 'subChild.A09.names': 'Name any fraction',
  'subChild.A09.compare': 'Which is more?', 'subChild.A09.line': 'On the bee’s way', 'subChild.A09.add': 'Adding shares', 'subChild.A09.left': 'What is left?', 'subChild.A09.ofSet': 'A part of many', 'subChild.A09.ofNumber': 'Share onto plates',
  'home.try.A09': 'Cut a roti or a fruit together: first into halves, then into quarters. Ask which share your child would rather have, one half or one quarter, and why.',
  'home.play.A09': 'Fold a sheet of paper in half, and in half again. Open it and count the parts. Colour three of them: that is three quarters.',
  'adv.world.a9': 'Bear’s Honey Bakery', 'advui.friend.a9': 'Bear',
  'journey.intro.a9': 'Bear is waiting at the bakery with a warm honey cake. Let’s go, {name}!', 'journey.end.a9': 'Bear cuts the honey cake and gives you a fair share.',
  'adv.friend.a9.intro': 'Hello, {name}! My honey cakes are ready, and everyone must get a fair share. Will you help me cut them?',
  'adv.friend.a9.thanks': 'Every slice was the same size, {name}. Nobody got too little. This is the best bakery in the garden!',
  'adv.friend.a9.together': 'Play together: one of you cuts a snack in two, and the other chooses first. See how carefully the cutting is done!',
  'rank.A09': 'Fair-Share Bee', 'sticker.world-friend-a9': 'Golden Slice', 'stickerDesc.world-friend-a9': 'Shared every cake fairly at Bear’s bakery',
  'honeys.flower.A09': 'marigold', 'honeys.name.bakery': 'Bakery Honey',
  'fb.tag.unequal-parts': 'Look at the parts again. Are they all the same size?', 'fb.tag.part-not-whole': 'The bottom number counts all the equal parts of the whole. Count them again.',
  'fb.tag.top-bottom': 'Which number counts all the parts, and which counts the parts that are asked for?', 'fb.tag.other-part': 'Read the question again. Which part does it ask about?',
  'fb.tag.bottoms-added': 'The parts stay the same size, so the bottom number stays the same.', 'fb.tag.bigger-bottom': 'More parts means smaller parts. Look at the size of one part.',
  'fb.tag.top-as-count': 'The top number counts groups, not single things. How many are in one group?',

  // ---- level names ----
  'adv.level.a9-01': 'Fair Shares', 'adv.level.a9-02': 'Colour the Cake', 'adv.level.a9-03': 'Which Slice?', 'adv.level.a9-04': 'Half and Quarter', 'adv.level.a9-05': 'Top and Bottom', 'adv.level.a9-06': 'Count the Parts', 'adv.level.a9-07': 'Say It, Write It', 'adv.level.a9-08': 'The Bee’s Way',
  'adv.level.a9-09': 'The Bigger Piece', 'adv.level.a9-10': 'Share Plus Share', 'adv.level.a9-11': 'What Is Left?', 'adv.level.a9-12': 'A Part of the Tray', 'adv.level.a9-13': 'Onto the Plates', 'adv.level.a9-14': 'Three Bakers', 'adv.level.a9-15': 'Bakery Memory', 'adv.level.a9-16': 'The Honey Cake Party',

  // ---- writing a fraction ----
  'frac': '{n}/{d}', 'frac.top': 'top number', 'frac.bottom': 'bottom number', 'frac.countWords': '{a} {b}', 'frac.numerator': 'numerator', 'frac.denominator': 'denominator', 'frac.yours': 'your fraction',

  // ---- fair shares ----
  'a09.cut.circle': '{d} friends share the honey cake fairly. Cut it for them. What is one share called?', 'a09.cut.bar': '{d} friends share the honey bar fairly. Cut it for them. What is one share called?',
  'a09.cutPlain': 'A cake is cut into {d} equal parts. What is one part called?', 'a09.explainCut': '{d} equal parts: each one is {name}. We write {f}.',
  'hint.a09.sameSize': 'A fair share means every part is the same size.', 'hint.a09.nameFrom': 'The name of a share comes from the number of equal parts: here {d}.',
  'a09.fair': 'Bear only cuts fair shares. Which one is cut into equal parts?', 'a09.fairPlain': 'Which figure is cut into equal parts?', 'hint.a09.layOver': 'Think of laying one part on top of another. Would it cover it exactly?',
  'a09.explainFair': 'Only picture {l} has {d} parts of the same size. Fair shares are equal parts.',
  'cut.friends': '{d} friends', 'cut.start': 'Nothing is cut yet.', 'cut.fair': 'Every friend gets one piece, and all are the same size.', 'cut.few': 'Not every friend has a piece yet.', 'cut.many': 'Too many pieces: one for each friend is enough.', 'cut.more': 'Cut again', 'cut.less': 'One fewer',

  // ---- pictures ----
  'a09.shade.circle': 'Colour {name} of the cake.', 'a09.shade.bar': 'Colour {name} of the honey bar.', 'a09.shade.grid': 'Colour {name} of the tray.', 'a09.shadePlain': 'The figure has {d} equal parts. How many parts are coloured to show {f}?',
  'hint.a09.onePart': 'One part of this whole is {name}.', 'hint.a09.countOn': 'Count as you colour: {name}, and one more, and one more …', 'a09.explainShade': '{n} of {d} equal parts {n?is|are} coloured. That is {name}: {f}.',
  'a09.read.circle': 'What fraction of the cake is coloured?', 'a09.read.bar': 'What fraction of the honey bar is coloured?', 'a09.read.grid': 'What fraction of the tray is coloured?', 'a09.readPlain': 'What fraction of the figure is coloured?',
  'hint.a09.countAll': 'First count all the equal parts, coloured or not. That is the bottom number.', 'hint.a09.thenColoured': 'Then count the coloured parts. That is the top number.', 'a09.explainRead': '{n} of {d} equal parts {n?is|are} coloured: {f}.',
  'a09.pick': 'Which picture shows {name}?', 'hint.a09.partsFirst': 'First find the pictures that are cut into {d} equal parts.', 'hint.a09.thenCount': 'Then count the coloured parts in each of them.',
  'a09.explainPick': 'Picture {l} has {d} equal parts, and {n} {n?is|are} coloured. That is {name}.',
  'a09.not.circle': 'What fraction of the cake is not coloured?', 'a09.not.bar': 'What fraction of the honey bar is not coloured?', 'a09.not.grid': 'What fraction of the tray is not coloured?', 'a09.notPlain': 'What fraction of the figure is not coloured?',
  'hint.a09.countPlain': 'Then count the parts that are not coloured.', 'a09.explainNot': '{k} of {d} equal parts {k?is|are} not coloured: {f}.',
  'a09.used.ribbon': 'A ribbon is cut into {d} equal pieces. {n} pieces are used to tie a gift. What fraction of the ribbon is used?', 'a09.used.dosa': 'A dosa is cut into {d} equal pieces. Kavin eats {n} of them. What fraction of the dosa does Kavin eat?',
  'a09.used.bed': 'A garden bed has {d} equal rows. Beans grow in {n} of the rows. What fraction of the bed has beans?', 'a09.used.wall': 'A wall is marked in {d} equal parts. {n} parts are painted. What fraction of the wall is painted?',
  'hint.a09.wholeHas': 'The whole has {d} equal pieces. That is the bottom number.', 'hint.a09.askedPart': 'Which pieces does the question ask about? Count only those.', 'a09.explainUsed': '{n} of {d} equal pieces: {f}.',
  'parts.whole': 'A whole cut into {d} equal parts.', 'parts.cut': 'cut into {d} parts', 'parts.coloured': '{k} {k?part is|parts are} coloured.', 'parts.gone': '{k} {k?part has|parts have} a cross.', 'parts.try': 'You can colour the parts to help you think.',

  // ---- words and numbers ----
  'a09.write': 'Write {name} as a fraction.', 'hint.a09.partWord': 'The last word names the parts. It tells you the bottom number.', 'hint.a09.countWord': 'The first word says how many parts. It goes on top.',
  'a09.explainWrite': '{name} is written {f}: {n} on top and {d} underneath.',
  'a09.say': 'How do we say this fraction?', 'a09.sayPlain': 'How do we say {f}?', 'hint.a09.bottomName': 'The bottom number gives the parts their name.', 'hint.a09.topHowMany': 'The top number says how many of those parts.', 'a09.explainSay': '{f} is {name}.',
  'a09.which.top': 'Which number is the numerator?', 'a09.which.bottom': 'Which number is the denominator?', 'a09.whichPlain.top': 'Which number is the numerator of {f}?', 'a09.whichPlain.bottom': 'Which number is the denominator of {f}?',
  'a09.build.nd': 'The numerator is {n}. The denominator is {d}. Write the fraction.', 'a09.build.dn': 'The denominator is {d}. The numerator is {n}. Write the fraction.',
  'hint.a09.denominatorCounts': 'The denominator says into how many equal parts the whole is cut.', 'hint.a09.denominatorDown': 'D for denominator, d for down: it is the number underneath.', 'a09.explainWhich': 'In {f}, the numerator is {n} and the denominator is {d}.',

  // ---- comparing ----
  'a09.bigger': 'The two honey bars are the same size. Which piece is more?', 'a09.biggerPlain': 'Which is more: {a} or {b}?', 'a09.same': 'They are the same',
  'a09.order.up': 'The honey bars are all the same size. Put the pieces in order: the smallest first.', 'a09.order.down': 'The honey bars are all the same size. Put the pieces in order: the biggest first.',
  'hint.a09.lookBars': 'Colour each piece on its bar. Which one reaches further?', 'hint.a09.lineUp': 'Do the two coloured pieces end at the same place?',
  'hint.a09.sameCuts': 'The bars are cut into parts of the same size. So count the parts.', 'hint.a09.moreCuts': 'The more parts a bar is cut into, the smaller each part is.',
  'a09.explainEqual': '{a} and {b} are the same amount. Only the cuts are different.', 'a09.explainMore.unit': '{a} is more than {b}. Fewer parts are bigger parts.',
  'a09.explainMore.sameTop': '{a} is more than {b}. It is the same number of parts, but they are bigger.', 'a09.explainMore.sameBottom': '{a} is more than {b}. The parts are the same size, and there are more of them.',
  'a09.explainOrder': 'The order is {list}.', 'bars.try': 'You can colour the bars to compare.',

  // ---- the way from 0 to 1 ----
  'a09.fly': 'The way from the hive to the flower has {steps} equal steps. Send the bee {f} of the way.', 'a09.flyPlain': 'A way has {steps} equal steps. How many steps is {f} of the way?',
  'hint.a09.stepIs': 'Each step is {f} of the way.', 'hint.a09.smallSteps': 'Here {k} small steps make {f} of the way.', 'hint.a09.countFromHive': 'Count the steps from the hive.', 'a09.explainFly': '{f} of the way is {at} of the {steps} steps.',
  'a09.where': 'The way from the hive to the flower has equal steps. How much of the way has the bee flown?', 'hint.a09.stepsNotMarks': 'Count the steps from the hive to the flower, not the marks. That is the bottom number.',
  'hint.a09.beeSteps': 'Then count the steps the bee has flown.', 'a09.explainWhere': 'The bee has flown {m} of {d} equal steps: {f} of the way.',
  'path.label': 'A way from 0 to 1 in {steps} equal steps', 'path.mark': 'Mark {i}', 'path.start': 'Tap the mark where the bee should land.', 'path.there': 'The bee is {at} {at?step|steps} from the hive.',

  // ---- adding, and what is left ----
  'a09.sum': 'Add: {a} + {b}', 'hint.a09.sameBottoms': 'The bottom numbers are the same, so all the parts are the same size.', 'hint.a09.addTops': 'Count the parts together: first {a}, then {b} more. The bottom number stays.',
  'a09.explainSum': '{a} + {b} = {c}. Only the top numbers are added: the parts stay the same size.',
  'a09.add.fence': 'Bear paints {a} of the fence in the morning and {b} of it in the afternoon. What fraction of the fence is painted?', 'a09.add.cake': 'Yesterday {a} of the honey cake was eaten. Today {b} of it was eaten. What fraction of the cake has been eaten?',
  'a09.add.way': 'Leela walks {a} of the way to school, rests, and walks {b} of the way more. What fraction of the way has she walked?', 'a09.add.bed': 'Beans grow in {a} of the garden bed and tomatoes in {b} of it. What fraction of the bed is planted?',
  'a09.add.pizza': 'A pizza is cut into {d} equal slices. Meena eats {a} of the pizza and Arun eats {b} of it. What fraction of the pizza is eaten?',
  'a09.three.wall': 'Three friends paint a wall. Anbu paints {a} of it. Bala paints twice as much as Anbu. Chitra paints {c} of it. What fraction of the wall is painted?',
  'a09.three.book': 'Diya reads {a} of her book on Monday. On Tuesday she reads twice as much as on Monday. On Wednesday she reads {c} of the book. What fraction of the book has she read?',
  'a09.three.field': 'A farmer ploughs {a} of the field on the first day, twice as much on the second day, and {c} of it on the third day. What fraction of the field is ploughed?',
  'hint.a09.twice': 'Twice as much as {f}: take {f} two times.', 'hint.a09.addTops3': 'Now add the three top numbers. The bottom number stays.', 'a09.explainThree': '{a} + {b} + {c} = {t}',
  'a09.left.circle': 'The slices with a cross have been eaten. What fraction of the cake is left?', 'a09.left.bar': 'The pieces with a cross have been eaten. What fraction of the honey bar is left?',
  'a09.left.grid': 'The pieces with a cross have been sold. What fraction of the tray is left?', 'a09.leftPlain': 'The parts with a cross are gone. What fraction of the figure is left?',
  'hint.a09.countAllGone': 'First count all the equal parts, also the ones with a cross. That is the bottom number.', 'hint.a09.countLeft': 'Then count the parts that are still there.', 'a09.explainLeft': '{k} of {d} equal parts {k?is|are} left: {f}.',
  'a09.rest.jar': 'The honey jar is {f} full. What fraction of the jar is empty?', 'a09.rest.way': 'Bear has walked {f} of the way to the market. What fraction of the way is still to go?',
  'a09.rest.book': 'Nila has read {f} of her book. What fraction of the book is still to read?', 'a09.rest.wall': '{f} of the wall is painted. What fraction of the wall is not painted yet?',
  'hint.a09.wholeIs': 'One whole is {w}.', 'hint.a09.takeTops': 'The whole has {d} parts. Take {n} of them away. The bottom number stays.', 'a09.explainRest': '{w} − {f} = {r}. One whole is {w}.',

  // ---- a fraction of many ----
  'a09.set': 'Colour {name} of the {total} tiles.', 'a09.setPlain': 'How many of the {total} tiles are coloured to show {f}?', 'a09.howMany': 'This figure has {total} small parts. How many must be coloured to show {f}?',
  'hint.a09.shareSet': 'First share the {total} into {d} equal groups.', 'hint.a09.takeGroups': 'Then take {n} of the {d} groups.', 'a09.explainSet': '{total} in {d} equal groups: {per} in each group. {n} {n?group makes|groups make} {v}.',
  'set.label': '{total} tiles', 'set.tile': 'Tile {i}', 'set.count': '{n} coloured',
  'a09.share.cookie': 'Share {total} cookies fairly onto {d} plates. How many cookies is {f} of them?', 'a09.share.berry': 'Share {total} strawberries fairly onto {d} plates. How many strawberries is {f} of them?',
  'a09.share.mango': 'Share {total} mangoes fairly onto {d} plates. How many mangoes is {f} of them?', 'a09.share.nut': 'Share {total} nuts fairly onto {d} plates. How many nuts is {f} of them?',
  'a09.several.cookie': '{total} cookies are shared fairly onto {d} plates. Bear takes {n} plates. How many cookies is that? It is {f} of {total}.', 'a09.several.berry': '{total} strawberries are shared fairly onto {d} plates. Bear takes {n} plates. How many strawberries is that? It is {f} of {total}.',
  'a09.several.mango': '{total} mangoes are shared fairly onto {d} plates. Bear takes {n} plates. How many mangoes is that? It is {f} of {total}.', 'a09.several.nut': '{total} nuts are shared fairly onto {d} plates. Bear takes {n} plates. How many nuts is that? It is {f} of {total}.',
  'a09.ofPlain': 'What is {f} of {total}?', 'hint.a09.dealRound': 'Give one to each of the {d} plates, again and again, until none are left.', 'hint.a09.onePlate': 'Then count what is on one plate.',
  'hint.a09.onePlateFirst': 'First find {f} of {total}.', 'hint.a09.thenPlates': 'Then take that {n} times.',
  'a09.explainShare': '{total} shared onto {d} plates: {per} on each. So {f} of {total} is {per}.', 'a09.explainSeveral': 'One plate has {per}. {n} plates have {v}. So {f} of {total} is {v}.',
  'plates.pile': '{n} left to share', 'plates.empty': 'All shared out', 'plates.label': '{d} plates', 'plates.deal': 'One for each plate', 'plates.done': 'Every plate has the same.', 'plates.more': 'Keep going until none are left.', 'plates.start': 'Share them out: one for each plate.',

  // ---- Bee Flight ----
  'aflight.topic.a9': 'Fractions', 'aflight.intro.a9': 'The honey cakes are cut, {name}. Fly through the right gates!', 'aflight.finish.a9': 'Every share was fair, {name}! Bear’s cakes are on their way.',
  'aflight.p.wholeParts': 'How many times does {name} fit into one whole?', 'aflight.h.wholeParts': 'The name of the piece says into how many equal pieces the whole is cut.',
  'aflight.p.numerator': 'Which number is the numerator of {name}?', 'aflight.p.denominator': 'Which number is the denominator of {name}?',
  'aflight.p.restParts': 'A cake is cut into equal slices. {f} of it is eaten. How many slices are left?', 'aflight.h.restParts': 'The bottom number says how many slices there were. Take the eaten ones away.',
  'aflight.p.fracOf': 'What is {f} of {total}?',
};

export const TA: Record<string, string> = {
  'topic.advFractions': 'பின்னங்கள்', 'cat.A09': 'தேன் பேக்கரி', 'catGoal.A09': 'முழுப் பொருளைச் சம பங்குகளாக வெட்டு; பங்குகளுக்குப் பெயர் சொல்; அவற்றைக் கூட்டு.',
  'subChild.A09.fair': 'சம பங்குகள்', 'subChild.A09.share': 'அரை, கால்', 'subChild.A09.words': 'பின்னச் சொற்கள்', 'subChild.A09.parts': 'மேல் எண், கீழ் எண்', 'subChild.A09.shaded': 'வண்ணப் பங்குகள்', 'subChild.A09.names': 'பின்னத்தின் பெயர்',
  'subChild.A09.compare': 'எது அதிகம்?', 'subChild.A09.line': 'தேனீயின் பாதை', 'subChild.A09.add': 'பங்குகளைக் கூட்டு', 'subChild.A09.left': 'மீதி எவ்வளவு?', 'subChild.A09.ofSet': 'பலவற்றில் ஒரு பங்கு', 'subChild.A09.ofNumber': 'தட்டுகளில் பகிர்',
  'home.try.A09': 'ஒரு ரொட்டியையோ பழத்தையோ சேர்ந்து வெட்டுங்கள்: முதலில் இரண்டு சம பங்குகளாக, பிறகு நான்காக. அரை வேண்டுமா, கால் வேண்டுமா, ஏன் என்று குழந்தையிடம் கேளுங்கள்.',
  'home.play.A09': 'ஒரு தாளை இரண்டாக மடியுங்கள்; மீண்டும் இரண்டாக மடியுங்கள். விரித்து, பங்குகளை எண்ணுங்கள். மூன்று பங்குகளுக்கு வண்ணம் தீட்டுங்கள்: அதுதான் முக்கால்.',
  'adv.world.a9': 'கரடியின் தேன் பேக்கரி', 'advui.friend.a9': 'கரடி',
  'journey.intro.a9': 'சூடான தேன் கேக்குடன் கரடி பேக்கரியில் காத்திருக்கிறது. போகலாம், {name}!', 'journey.end.a9': 'கரடி தேன் கேக்கை வெட்டி உனக்கு ஒரு சம பங்கு தருகிறது.',
  'adv.friend.a9.intro': 'வணக்கம், {name}! என் தேன் கேக்குகள் தயார். எல்லோருக்கும் சம பங்கு கிடைக்க வேண்டும். வெட்ட எனக்கு உதவுவாயா?',
  'adv.friend.a9.thanks': 'எல்லாத் துண்டுகளும் ஒரே அளவு, {name}. யாருக்கும் குறையவில்லை. தோட்டத்திலேயே சிறந்த பேக்கரி இதுதான்!',
  'adv.friend.a9.together': 'சேர்ந்து விளையாடுங்கள்: ஒருவர் தின்பண்டத்தை இரண்டாக வெட்டட்டும்; மற்றவர் முதலில் தேர்ந்தெடுக்கட்டும். எவ்வளவு கவனமாக வெட்டுகிறார் என்று பாருங்கள்!',
  'rank.A09': 'சம பங்குத் தேனீ', 'sticker.world-friend-a9': 'பொன் துண்டு', 'stickerDesc.world-friend-a9': 'கரடியின் பேக்கரியில் எல்லாக் கேக்குகளையும் சமமாகப் பகிர்ந்தது',
  'honeys.flower.A09': 'சாமந்திப் பூ', 'honeys.name.bakery': 'பேக்கரித் தேன்',
  'fb.tag.unequal-parts': 'பங்குகளை மீண்டும் பார். எல்லாம் ஒரே அளவா?', 'fb.tag.part-not-whole': 'கீழ் எண், முழுமையில் உள்ள எல்லாச் சம பங்குகளையும் எண்ணுகிறது. மீண்டும் எண்ணு.',
  'fb.tag.top-bottom': 'எந்த எண் எல்லாப் பங்குகளையும் எண்ணுகிறது? எந்த எண் கேட்கப்பட்ட பங்குகளை எண்ணுகிறது?', 'fb.tag.other-part': 'கேள்வியை மீண்டும் படி. எந்தப் பங்கைக் கேட்கிறது?',
  'fb.tag.bottoms-added': 'பங்குகளின் அளவு மாறவில்லை; அதனால் கீழ் எண்ணும் மாறாது.', 'fb.tag.bigger-bottom': 'பங்குகள் அதிகமானால் ஒவ்வொரு பங்கும் சிறியதாகும். ஒரு பங்கின் அளவைப் பார்.',
  'fb.tag.top-as-count': 'மேல் எண் குழுக்களை எண்ணுகிறது; தனிப் பொருள்களை அல்ல. ஒரு குழுவில் எத்தனை?',

  'adv.level.a9-01': 'சம பங்குகள்', 'adv.level.a9-02': 'கேக்கிற்கு வண்ணம்', 'adv.level.a9-03': 'எந்தத் துண்டு?', 'adv.level.a9-04': 'அரையும் காலும்', 'adv.level.a9-05': 'மேலும் கீழும்', 'adv.level.a9-06': 'பங்குகளை எண்ணு', 'adv.level.a9-07': 'சொல், எழுது', 'adv.level.a9-08': 'தேனீயின் பாதை',
  'adv.level.a9-09': 'பெரிய துண்டு எது?', 'adv.level.a9-10': 'பங்கும் பங்கும்', 'adv.level.a9-11': 'மீதி எவ்வளவு?', 'adv.level.a9-12': 'தட்டின் ஒரு பங்கு', 'adv.level.a9-13': 'தட்டுகளில் பகிர்', 'adv.level.a9-14': 'மூன்று பேர்', 'adv.level.a9-15': 'பேக்கரி நினைவு', 'adv.level.a9-16': 'தேன் கேக் விருந்து',

  'frac': '{n}/{d}', 'frac.top': 'மேல் எண்', 'frac.bottom': 'கீழ் எண்', 'frac.countWords': '{a} {b}', 'frac.numerator': 'தொகுதி', 'frac.denominator': 'பகுதி', 'frac.yours': 'உன் பின்னம்',

  'a09.cut.circle': '{d} நண்பர்கள் தேன் கேக்கைச் சமமாகப் பகிர்கிறார்கள். அவர்களுக்காக வெட்டு. ஒரு பங்கின் பெயர் என்ன?', 'a09.cut.bar': '{d} நண்பர்கள் தேன் பட்டையைச் சமமாகப் பகிர்கிறார்கள். அவர்களுக்காக வெட்டு. ஒரு பங்கின் பெயர் என்ன?',
  'a09.cutPlain': 'ஒரு கேக் {d} சம பங்குகளாக வெட்டப்பட்டது. ஒரு பங்கின் பெயர் என்ன?', 'a09.explainCut': '{d} சம பங்குகள்: ஒவ்வொன்றும் {name}. இதை {f} என்று எழுதுவோம்.',
  'hint.a09.sameSize': 'சம பங்கு என்றால் எல்லாப் பங்குகளும் ஒரே அளவு.', 'hint.a09.nameFrom': 'பங்கின் பெயர், சம பங்குகளின் எண்ணிக்கையிலிருந்து வருகிறது: இங்கே {d}.',
  'a09.fair': 'கரடி சம பங்குகளாக மட்டுமே வெட்டும். எது சம பங்குகளாக வெட்டப்பட்டுள்ளது?', 'a09.fairPlain': 'எந்தப் படம் சம பங்குகளாக வெட்டப்பட்டுள்ளது?', 'hint.a09.layOver': 'ஒரு பங்கை மற்றொன்றின் மேல் வைப்பதாக நினை. அது சரியாக மூடுமா?',
  'a09.explainFair': '{l} படத்தில் மட்டுமே {d} பங்குகளும் ஒரே அளவு. சம பங்குகளே நியாயமான பங்குகள்.',
  'cut.friends': '{d} நண்பர்கள்', 'cut.start': 'இன்னும் எதுவும் வெட்டப்படவில்லை.', 'cut.fair': 'ஒவ்வொரு நண்பருக்கும் ஒரு துண்டு; எல்லாம் ஒரே அளவு.', 'cut.few': 'எல்லா நண்பர்களுக்கும் இன்னும் துண்டு கிடைக்கவில்லை.', 'cut.many': 'துண்டுகள் அதிகம்: ஒவ்வொரு நண்பருக்கும் ஒன்று போதும்.', 'cut.more': 'மீண்டும் வெட்டு', 'cut.less': 'ஒன்று குறை',

  'a09.shade.circle': 'கேக்கில் {name} அளவுக்கு வண்ணம் தீட்டு.', 'a09.shade.bar': 'தேன் பட்டையில் {name} அளவுக்கு வண்ணம் தீட்டு.', 'a09.shade.grid': 'தட்டில் {name} அளவுக்கு வண்ணம் தீட்டு.', 'a09.shadePlain': 'படத்தில் {d} சம பங்குகள் உள்ளன. {f} என்று காட்ட எத்தனை பங்குகளுக்கு வண்ணம் தீட்ட வேண்டும்?',
  'hint.a09.onePart': 'இந்த முழுமையில் ஒரு பங்கு என்பது {name}.', 'hint.a09.countOn': 'வண்ணம் தீட்டும்போது எண்ணு: {name}, இன்னொன்று, இன்னொன்று …', 'a09.explainShade': '{d} சம பங்குகளில் {n} பங்குக்கு வண்ணம்: அது {name}, அதாவது {f}.',
  'a09.read.circle': 'கேக்கின் எந்தப் பின்ன அளவுக்கு வண்ணம் தீட்டப்பட்டுள்ளது?', 'a09.read.bar': 'தேன் பட்டையின் எந்தப் பின்ன அளவுக்கு வண்ணம் தீட்டப்பட்டுள்ளது?', 'a09.read.grid': 'தட்டின் எந்தப் பின்ன அளவுக்கு வண்ணம் தீட்டப்பட்டுள்ளது?', 'a09.readPlain': 'படத்தின் எந்தப் பின்ன அளவுக்கு வண்ணம் தீட்டப்பட்டுள்ளது?',
  'hint.a09.countAll': 'முதலில் எல்லாச் சம பங்குகளையும் எண்ணு; வண்ணம் இருந்தாலும் இல்லாவிட்டாலும். அதுவே கீழ் எண்.', 'hint.a09.thenColoured': 'பிறகு வண்ணம் தீட்டிய பங்குகளை எண்ணு. அதுவே மேல் எண்.', 'a09.explainRead': '{d} சம பங்குகளில் {n} பங்குக்கு வண்ணம் தீட்டப்பட்டுள்ளது: {f}.',
  'a09.pick': 'எந்தப் படம் {name} என்பதைக் காட்டுகிறது?', 'hint.a09.partsFirst': 'முதலில் {d} சம பங்குகளாக வெட்டப்பட்ட படங்களைக் கண்டுபிடி.', 'hint.a09.thenCount': 'பிறகு ஒவ்வொன்றிலும் வண்ணம் தீட்டிய பங்குகளை எண்ணு.',
  'a09.explainPick': '{l} படத்தில் {d} சம பங்குகள்; அவற்றில் {n} பங்குக்கு வண்ணம். அது {name}.',
  'a09.not.circle': 'கேக்கின் எந்தப் பின்ன அளவுக்கு வண்ணம் தீட்டப்படவில்லை?', 'a09.not.bar': 'தேன் பட்டையின் எந்தப் பின்ன அளவுக்கு வண்ணம் தீட்டப்படவில்லை?', 'a09.not.grid': 'தட்டின் எந்தப் பின்ன அளவுக்கு வண்ணம் தீட்டப்படவில்லை?', 'a09.notPlain': 'படத்தின் எந்தப் பின்ன அளவுக்கு வண்ணம் தீட்டப்படவில்லை?',
  'hint.a09.countPlain': 'பிறகு வண்ணம் இல்லாத பங்குகளை எண்ணு.', 'a09.explainNot': '{d} சம பங்குகளில் {k} பங்குக்கு வண்ணம் இல்லை: {f}.',
  'a09.used.ribbon': 'ஒரு நாடா {d} சம துண்டுகளாக வெட்டப்பட்டது. பரிசைக் கட்ட {n} துண்டுகள் பயன்பட்டன. நாடாவின் எந்தப் பின்ன அளவு பயன்பட்டது?', 'a09.used.dosa': 'ஒரு தோசை {d} சம துண்டுகளாக வெட்டப்பட்டது. கவின் {n} துண்டுகளைச் சாப்பிட்டான். தோசையின் எந்தப் பின்ன அளவைக் கவின் சாப்பிட்டான்?',
  'a09.used.bed': 'ஒரு பாத்தியில் {d} சம வரிசைகள் உள்ளன. {n} வரிசைகளில் அவரை வளர்கிறது. பாத்தியின் எந்தப் பின்ன அளவில் அவரை உள்ளது?', 'a09.used.wall': 'ஒரு சுவர் {d} சம பங்குகளாகக் குறிக்கப்பட்டது. {n} பங்குகளுக்கு வண்ணம் பூசப்பட்டது. சுவரின் எந்தப் பின்ன அளவுக்கு வண்ணம் பூசப்பட்டது?',
  'hint.a09.wholeHas': 'முழுமையில் {d} சம துண்டுகள் உள்ளன. அதுவே கீழ் எண்.', 'hint.a09.askedPart': 'கேள்வி எந்தத் துண்டுகளைப் பற்றிக் கேட்கிறது? அவற்றை மட்டும் எண்ணு.', 'a09.explainUsed': '{d} சம துண்டுகளில் {n}: {f}.',
  'parts.whole': '{d} சம பங்குகளாக வெட்டப்பட்ட ஒரு முழு.', 'parts.cut': '{d} பங்குகளாக வெட்டப்பட்டது', 'parts.coloured': '{k} பங்குக்கு வண்ணம் உள்ளது.', 'parts.gone': '{k} பங்கில் குறுக்குக் கோடு உள்ளது.', 'parts.try': 'யோசிக்க உதவ, பங்குகளுக்கு வண்ணம் தீட்டலாம்.',

  'a09.write': '{name}: இதைப் பின்னமாக எழுது.', 'hint.a09.partWord': 'முழுமையில் எத்தனை சம பங்குகள் என்று சொல்லும் சொல்லைத் தேடு (“…இல்”). அதுவே கீழ் எண்.', 'hint.a09.countWord': 'எத்தனை பங்குகள் என்று சொல்லும் சொல் மேல் எண்.',
  'a09.explainWrite': '{name} என்பதை {f} என்று எழுதுவோம்: மேலே {n}, கீழே {d}.',
  'a09.say': 'இந்தப் பின்னத்தை எப்படிச் சொல்வோம்?', 'a09.sayPlain': '{f}: இதை எப்படிச் சொல்வோம்?', 'hint.a09.bottomName': 'கீழ் எண், முழுமையில் எத்தனை சம பங்குகள் என்று சொல்கிறது: “…இல்”.', 'hint.a09.topHowMany': 'மேல் எண், அவற்றில் எத்தனை பங்குகள் என்று சொல்கிறது.', 'a09.explainSay': '{f} என்பது {name}.',
  'a09.which.top': 'தொகுதி எந்த எண்?', 'a09.which.bottom': 'பகுதி எந்த எண்?', 'a09.whichPlain.top': '{f}: இதன் தொகுதி எந்த எண்?', 'a09.whichPlain.bottom': '{f}: இதன் பகுதி எந்த எண்?',
  'a09.build.nd': 'தொகுதி {n}. பகுதி {d}. பின்னத்தை எழுது.', 'a09.build.dn': 'பகுதி {d}. தொகுதி {n}. பின்னத்தை எழுது.',
  'hint.a09.denominatorCounts': 'பகுதி என்பது, முழுமை எத்தனை சம பங்குகளாக வெட்டப்பட்டது என்று சொல்லும் எண்.', 'hint.a09.denominatorDown': 'பகுதி கீழே, தொகுதி மேலே.', 'a09.explainWhich': '{f}: இதில் தொகுதி {n}, பகுதி {d}.',

  'a09.bigger': 'இரண்டு தேன் பட்டைகளும் ஒரே அளவு. எந்தத் துண்டு அதிகம்?', 'a09.biggerPlain': 'எது அதிகம்: {a}, {b}?', 'a09.same': 'இரண்டும் சமம்',
  'a09.order.up': 'எல்லாத் தேன் பட்டைகளும் ஒரே அளவு. துண்டுகளை வரிசைப்படுத்து: மிகச் சிறியது முதலில்.', 'a09.order.down': 'எல்லாத் தேன் பட்டைகளும் ஒரே அளவு. துண்டுகளை வரிசைப்படுத்து: மிகப் பெரியது முதலில்.',
  'hint.a09.lookBars': 'ஒவ்வொரு துண்டுக்கும் அதன் பட்டையில் வண்ணம் தீட்டு. எது அதிக தூரம் செல்கிறது?', 'hint.a09.lineUp': 'வண்ணம் தீட்டிய இரண்டு துண்டுகளும் ஒரே இடத்தில் முடிகின்றனவா?',
  'hint.a09.sameCuts': 'பட்டைகள் ஒரே அளவுப் பங்குகளாக வெட்டப்பட்டுள்ளன. ஆகவே பங்குகளை எண்ணு.', 'hint.a09.moreCuts': 'ஒரு பட்டையை எவ்வளவு அதிகப் பங்குகளாக வெட்டுகிறோமோ, ஒவ்வொரு பங்கும் அவ்வளவு சிறியது.',
  'a09.explainEqual': '{a}, {b} இரண்டும் ஒரே அளவு. வெட்டிய விதம் மட்டுமே வேறு.', 'a09.explainMore.unit': '{b}-ஐ விட {a} அதிகம். பங்குகள் குறைவானால் ஒவ்வொன்றும் பெரியது.',
  'a09.explainMore.sameTop': '{b}-ஐ விட {a} அதிகம். பங்குகளின் எண்ணிக்கை ஒன்றே; ஆனால் அவை பெரியவை.', 'a09.explainMore.sameBottom': '{b}-ஐ விட {a} அதிகம். பங்குகள் ஒரே அளவு; எண்ணிக்கை அதிகம்.',
  'a09.explainOrder': 'சரியான வரிசை: {list}.', 'bars.try': 'ஒப்பிட, பட்டைகளுக்கு வண்ணம் தீட்டலாம்.',

  'a09.fly': 'கூட்டிலிருந்து பூ வரை உள்ள பாதையில் {steps} சம படிகள் உள்ளன. தேனீயைப் பாதையின் {f} தூரத்துக்கு அனுப்பு.', 'a09.flyPlain': 'ஒரு பாதையில் {steps} சம படிகள் உள்ளன. பாதையின் {f} தூரம் எத்தனை படிகள்?',
  'hint.a09.stepIs': 'ஒவ்வொரு படியும் பாதையின் {f}.', 'hint.a09.smallSteps': 'இங்கே {k} சிறிய படிகள் சேர்ந்தால் பாதையின் {f}.', 'hint.a09.countFromHive': 'கூட்டிலிருந்து படிகளை எண்ணு.', 'a09.explainFly': 'பாதையின் {f} தூரம் என்பது {steps} படிகளில் {at} படிகள்.',
  'a09.where': 'கூட்டிலிருந்து பூ வரை உள்ள பாதையில் சம படிகள் உள்ளன. தேனீ பாதையின் எந்தப் பின்ன அளவு பறந்துள்ளது?', 'hint.a09.stepsNotMarks': 'கூட்டிலிருந்து பூ வரை உள்ள படிகளை எண்ணு; கோடுகளை அல்ல. அதுவே கீழ் எண்.',
  'hint.a09.beeSteps': 'பிறகு தேனீ பறந்த படிகளை எண்ணு.', 'a09.explainWhere': 'தேனீ {d} சம படிகளில் {m} படிகள் பறந்துள்ளது: பாதையின் {f}.',
  'path.label': '0-இலிருந்து 1 வரை {steps} சம படிகள் கொண்ட பாதை', 'path.mark': 'கோடு {i}', 'path.start': 'தேனீ இறங்க வேண்டிய கோட்டைத் தொடு.', 'path.there': 'தேனீ கூட்டிலிருந்து {at} படிகள் தூரத்தில் உள்ளது.',

  'a09.sum': 'கூட்டு: {a} + {b}', 'hint.a09.sameBottoms': 'கீழ் எண்கள் ஒன்றே; ஆகவே எல்லாப் பங்குகளும் ஒரே அளவு.', 'hint.a09.addTops': 'பங்குகளைச் சேர்த்து எண்ணு: முதலில் {a}, பிறகு இன்னும் {b}. கீழ் எண் மாறாது.',
  'a09.explainSum': '{a} + {b} = {c}. மேல் எண்களை மட்டுமே கூட்டுகிறோம்; பங்குகளின் அளவு மாறாது.',
  'a09.add.fence': 'கரடி காலையில் வேலியின் {a} பங்குக்கும், மதியம் {b} பங்குக்கும் வண்ணம் பூசியது. வேலியின் எந்தப் பின்ன அளவுக்கு வண்ணம் பூசப்பட்டது?', 'a09.add.cake': 'நேற்று தேன் கேக்கின் {a} பங்கு சாப்பிடப்பட்டது. இன்று {b} பங்கு சாப்பிடப்பட்டது. கேக்கின் எந்தப் பின்ன அளவு சாப்பிடப்பட்டுள்ளது?',
  'a09.add.way': 'லீலா பள்ளிக்குச் செல்லும் வழியின் {a} பங்கை நடந்தாள்; ஓய்வெடுத்த பின் இன்னும் {b} பங்கை நடந்தாள். வழியின் எந்தப் பின்ன அளவை அவள் நடந்துள்ளாள்?', 'a09.add.bed': 'பாத்தியின் {a} பங்கில் அவரையும், {b} பங்கில் தக்காளியும் வளர்கின்றன. பாத்தியின் எந்தப் பின்ன அளவில் செடிகள் உள்ளன?',
  'a09.add.pizza': 'ஒரு பீட்சா {d} சம துண்டுகளாக வெட்டப்பட்டது. மீனா பீட்சாவின் {a} பங்கையும், அருண் {b} பங்கையும் சாப்பிட்டார்கள். பீட்சாவின் எந்தப் பின்ன அளவு சாப்பிடப்பட்டது?',
  'a09.three.wall': 'மூன்று நண்பர்கள் ஒரு சுவருக்கு வண்ணம் பூசுகிறார்கள். அன்பு சுவரின் {a} பங்குக்குப் பூசினான். பாலா அன்புவைப் போல இரண்டு மடங்கு பூசினான். சித்ரா {c} பங்குக்குப் பூசினாள். சுவரின் எந்தப் பின்ன அளவுக்கு வண்ணம் பூசப்பட்டது?',
  'a09.three.book': 'தியா திங்கள் அன்று தன் புத்தகத்தின் {a} பங்கைப் படித்தாள். செவ்வாய் அன்று திங்களைப் போல இரண்டு மடங்கு படித்தாள். புதன் அன்று {c} பங்கைப் படித்தாள். புத்தகத்தின் எந்தப் பின்ன அளவை அவள் படித்துள்ளாள்?',
  'a09.three.field': 'ஒரு விவசாயி முதல் நாள் வயலின் {a} பங்கை உழுதார்; இரண்டாம் நாள் அதைப் போல இரண்டு மடங்கு; மூன்றாம் நாள் {c} பங்கு. வயலின் எந்தப் பின்ன அளவு உழப்பட்டது?',
  'hint.a09.twice': '{f}-ஐப் போல இரண்டு மடங்கு: {f}-ஐ இரண்டு முறை எடு.', 'hint.a09.addTops3': 'இப்போது மூன்று மேல் எண்களையும் கூட்டு. கீழ் எண் மாறாது.', 'a09.explainThree': '{a} + {b} + {c} = {t}',
  'a09.left.circle': 'குறுக்குக் கோடு போட்ட துண்டுகள் சாப்பிடப்பட்டுவிட்டன. கேக்கின் எந்தப் பின்ன அளவு மீதி உள்ளது?', 'a09.left.bar': 'குறுக்குக் கோடு போட்ட துண்டுகள் சாப்பிடப்பட்டுவிட்டன. தேன் பட்டையின் எந்தப் பின்ன அளவு மீதி உள்ளது?',
  'a09.left.grid': 'குறுக்குக் கோடு போட்ட துண்டுகள் விற்கப்பட்டுவிட்டன. தட்டின் எந்தப் பின்ன அளவு மீதி உள்ளது?', 'a09.leftPlain': 'குறுக்குக் கோடு போட்ட பங்குகள் இல்லை. படத்தின் எந்தப் பின்ன அளவு மீதி உள்ளது?',
  'hint.a09.countAllGone': 'முதலில் எல்லாச் சம பங்குகளையும் எண்ணு; குறுக்குக் கோடு போட்டவற்றையும் சேர்த்து. அதுவே கீழ் எண்.', 'hint.a09.countLeft': 'பிறகு மீதி உள்ள பங்குகளை எண்ணு.', 'a09.explainLeft': '{d} சம பங்குகளில் {k} மீதி உள்ளது: {f}.',
  'a09.rest.jar': 'தேன் ஜாடியில் {f} பங்கு நிறைந்துள்ளது. ஜாடியின் எந்தப் பின்ன அளவு காலியாக உள்ளது?', 'a09.rest.way': 'கரடி சந்தைக்குச் செல்லும் வழியின் {f} பங்கை நடந்துவிட்டது. வழியின் எந்தப் பின்ன அளவு இன்னும் மீதி உள்ளது?',
  'a09.rest.book': 'நிலா தன் புத்தகத்தின் {f} பங்கைப் படித்துவிட்டாள். புத்தகத்தின் எந்தப் பின்ன அளவு இன்னும் படிக்க வேண்டும்?', 'a09.rest.wall': 'சுவரின் {f} பங்குக்கு வண்ணம் பூசப்பட்டுள்ளது. சுவரின் எந்தப் பின்ன அளவுக்கு இன்னும் பூசப்படவில்லை?',
  'hint.a09.wholeIs': 'ஒரு முழு என்பது {w}.', 'hint.a09.takeTops': 'முழுமையில் {d} பங்குகள் உள்ளன. அவற்றில் {n}-ஐக் கழி. கீழ் எண் மாறாது.', 'a09.explainRest': '{w} − {f} = {r}. ஒரு முழு என்பது {w}.',

  'a09.set': '{total} ஓடுகளில் {name} அளவுக்கு வண்ணம் தீட்டு.', 'a09.setPlain': '{total} ஓடுகளில் {f} என்று காட்ட எத்தனை ஓடுகளுக்கு வண்ணம் தீட்ட வேண்டும்?', 'a09.howMany': 'இந்தப் படத்தில் {total} சிறிய பங்குகள் உள்ளன. {f} என்று காட்ட எத்தனை பங்குகளுக்கு வண்ணம் தீட்ட வேண்டும்?',
  'hint.a09.shareSet': 'முதலில் {total}-ஐ {d} சம குழுக்களாகப் பிரி.', 'hint.a09.takeGroups': 'பிறகு {d} குழுக்களில் {n} குழுக்களை எடு.', 'a09.explainSet': '{total}-ஐ {d} சம குழுக்களாகப் பிரித்தால் ஒவ்வொன்றிலும் {per}. {n} குழுக்களில் {v}.',
  'set.label': '{total} ஓடுகள்', 'set.tile': 'ஓடு {i}', 'set.count': '{n} ஓடுகளுக்கு வண்ணம்',
  'a09.share.cookie': '{total} பிஸ்கட்டுகளை {d} தட்டுகளில் சமமாகப் பகிர். அவற்றில் {f} பங்கு எத்தனை பிஸ்கட்டுகள்?', 'a09.share.berry': '{total} ஸ்ட்ராபெர்ரிகளை {d} தட்டுகளில் சமமாகப் பகிர். அவற்றில் {f} பங்கு எத்தனை ஸ்ட்ராபெர்ரிகள்?',
  'a09.share.mango': '{total} மாம்பழங்களை {d} தட்டுகளில் சமமாகப் பகிர். அவற்றில் {f} பங்கு எத்தனை மாம்பழங்கள்?', 'a09.share.nut': '{total} கொட்டைகளை {d} தட்டுகளில் சமமாகப் பகிர். அவற்றில் {f} பங்கு எத்தனை கொட்டைகள்?',
  'a09.several.cookie': '{total} பிஸ்கட்டுகள் {d} தட்டுகளில் சமமாகப் பகிரப்பட்டன. கரடி {n} தட்டுகளை எடுக்கிறது. அது எத்தனை பிஸ்கட்டுகள்? அதுவே {total}-இல் {f}.', 'a09.several.berry': '{total} ஸ்ட்ராபெர்ரிகள் {d} தட்டுகளில் சமமாகப் பகிரப்பட்டன. கரடி {n} தட்டுகளை எடுக்கிறது. அது எத்தனை ஸ்ட்ராபெர்ரிகள்? அதுவே {total}-இல் {f}.',
  'a09.several.mango': '{total} மாம்பழங்கள் {d} தட்டுகளில் சமமாகப் பகிரப்பட்டன. கரடி {n} தட்டுகளை எடுக்கிறது. அது எத்தனை மாம்பழங்கள்? அதுவே {total}-இல் {f}.', 'a09.several.nut': '{total} கொட்டைகள் {d} தட்டுகளில் சமமாகப் பகிரப்பட்டன. கரடி {n} தட்டுகளை எடுக்கிறது. அது எத்தனை கொட்டைகள்? அதுவே {total}-இல் {f}.',
  'a09.ofPlain': '{total}-இல் {f} எவ்வளவு?', 'hint.a09.dealRound': '{d} தட்டுகளுக்கும் ஒவ்வொன்றாகக் கொடு; எதுவும் மீதி இல்லாத வரை திரும்பத் திரும்பக் கொடு.', 'hint.a09.onePlate': 'பிறகு ஒரு தட்டில் உள்ளதை எண்ணு.',
  'hint.a09.onePlateFirst': 'முதலில் {total}-இல் {f} எவ்வளவு என்று கண்டுபிடி.', 'hint.a09.thenPlates': 'பிறகு அதை {n} முறை எடு.',
  'a09.explainShare': '{total}-ஐ {d} தட்டுகளில் பகிர்ந்தால் ஒவ்வொன்றிலும் {per}. ஆகவே {total}-இல் {f} என்பது {per}.', 'a09.explainSeveral': 'ஒரு தட்டில் {per}. {n} தட்டுகளில் {v}. ஆகவே {total}-இல் {f} என்பது {v}.',
  'plates.pile': 'பகிர வேண்டியவை: {n}', 'plates.empty': 'எல்லாம் பகிரப்பட்டுவிட்டன', 'plates.label': '{d} தட்டுகள்', 'plates.deal': 'ஒவ்வொரு தட்டுக்கும் ஒன்று', 'plates.done': 'எல்லாத் தட்டுகளிலும் சம அளவு.', 'plates.more': 'எதுவும் மீதி இல்லாத வரை தொடர்.', 'plates.start': 'ஒவ்வொரு தட்டுக்கும் ஒன்றாகப் பகிர்.',

  'aflight.topic.a9': 'பின்னங்கள்', 'aflight.intro.a9': 'தேன் கேக்குகள் வெட்டப்பட்டுவிட்டன, {name}. சரியான வாயில்கள் வழியே பற!', 'aflight.finish.a9': 'எல்லாப் பங்குகளும் சமம், {name}! கரடியின் கேக்குகள் புறப்பட்டுவிட்டன.',
  'aflight.p.wholeParts': '{name}: இப்படி எத்தனை துண்டுகள் சேர்ந்தால் ஒரு முழு?', 'aflight.h.wholeParts': 'முழுமை எத்தனை சம துண்டுகளாக வெட்டப்பட்டது என்பதைத் துண்டின் பெயரே சொல்கிறது.',
  'aflight.p.numerator': '{name}: இந்தப் பின்னத்தின் தொகுதி எந்த எண்?', 'aflight.p.denominator': '{name}: இந்தப் பின்னத்தின் பகுதி எந்த எண்?',
  'aflight.p.restParts': 'ஒரு கேக் சம துண்டுகளாக வெட்டப்பட்டது. அதில் {f} பங்கு சாப்பிடப்பட்டது. மீதி எத்தனை துண்டுகள்?', 'aflight.h.restParts': 'மொத்தம் எத்தனை துண்டுகள் என்று கீழ் எண் சொல்கிறது. சாப்பிட்டவற்றைக் கழி.',
  'aflight.p.fracOf': '{total}-இல் {f} எவ்வளவு?',
};
