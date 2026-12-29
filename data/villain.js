// Words and numbers for the dark side: murder, police, schemes, the empire and the doomsday machine. Hero missions are here too.
// rank: the villain or hero rank it needs, 0 to 4. The rules are in js/villain.js.
(() => {
  // People you only meet to get rid of. as: how the murder is remembered. hard: lowers the odds. loot, men, rep: what you gain.
  OL.victims = {
    stranger: { label: 'Murder a stranger', as: 'a stranger', text: ['You pick a face from the bus queue: {who}. No link, no motive, nothing for the police to pull on. {who} is humming.', 'A person called {who} has just taken the last seat on the bus. They put their bag on the seat next to it.', '{who} is feeding the ducks, and saying a name for each one. You have been watching for nine days. There is no reason at all. That is the point.', '{who} holds a door open for you, and says "Mind how you go". You turn round, and follow at a distance.'], heat: 20, rep: 3, hard: 0 },
    neighbour: { label: 'Murder a neighbour', as: 'my neighbour', text: ['It is about {who}, from next door. It is about the leaf blower. It has been about the leaf blower for eleven years.', '{who} from upstairs has taken up tap dancing. At night. In ski boots, as far as you can tell.', '{who} has moved the fence again. It is only an inch. It has been an inch every year.', '{who} next door has been reading your post, and has started to answer it.'], heat: 26, rep: 3, hard: 0 },
    boss: { label: 'Murder your boss', as: 'my boss', text: ['{who} has called you "a team player" for the last time. There would, of course, be a vacancy.', '{who} has asked for "a quick chat" at five on a Friday. It will be quick. Just not in the way {who} thinks.', '{who} has put your name on a mistake, and their own name on your idea. There is a very tall filing cabinet in that office.'], heat: 28, rep: 4, hard: 0 },
    target: { label: 'Take a contract', as: 'for money', text: ['An envelope under your door. Inside: half the money, a photo of {who} and the words "Make it look boring".', 'A phone rings in a phone box as you walk past. "{who}," says the voice. "Before the weekend. And do buy yourself something nice."', 'You are handed a menu. Under "Specials", it says "{who}", and a price.', 'A crossword in Tuesday\'s paper spells out {who}\'s address. Seven across is the fee.'], heat: 14, rep: 5, hard: 5, loot: 35000 },
    'rival villain': { label: 'Murder a rival villain', as: 'a rival villain', text: ['{who} has been using YOUR volcano. In your line of work, this is settled in the traditional way.', '{who} has kidnapped the very same scientist as you. The scientist is getting tired.', '{who} was on the news last night, doing YOUR laugh.', '{who} has sent you a fruit basket, "from the winner". There is a small camera in the pineapple.'], heat: 6, rep: 14, hard: 10, men: 10, rank: 0 },
    mayor: { label: 'Murder the mayor', as: 'the mayor', text: ['Mayor {who} is opening a flower show. There is a stage, a ribbon and a very big pair of scissors. It is practically an invitation.', 'Mayor {who} has built a statue of someone who once beat you. It is opposite your window.', 'Mayor {who} is live on local radio, explaining that nobody is afraid of you any more.'], heat: 34, rep: 16, hard: 12, rank: 1 },
    tycoon: { label: 'Murder a tycoon', as: 'a tycoon', text: ['{who} owns eleven yachts, and is on the smallest. The safe is on board as well.', '{who} is buying the moon, and would like everybody to stop looking at it for free.', '{who} has a private island, a private army and one very bored private chef, who has just called you.'], heat: 30, rep: 14, hard: 16, loot: 400000, rank: 2 },
    general: { label: 'Murder a general', as: 'a general', text: ['General {who} has forty tanks and one weakness, which is crème brûlée. The army would need a new leader. You have a hat.', 'General {who} has drawn a circle on a map. You live in the middle of it.', 'General {who} is inspecting the troops. One of them is you, in a borrowed hat.'], heat: 38, rep: 22, hard: 24, men: 25, rank: 2 },
    president: { label: 'Murder a president', as: 'a president', text: ['President {who} waves from a balcony. Nine bodyguards, two decoys, one of them quite good. Nobody has ever done this and got home for dinner.', 'President {who} has declared war on you, personally, and has had badges made.', 'President {who} is giving a speech on a very big stage. You have been under it since Tuesday.'], heat: 48, rep: 34, hard: 30, rank: 3 },
  };

  OL.murder = {
    // What goes through your head, by who it is.
    intro: {
      any: ['You have thought about it for a long time, and always come back to the same answer. {who} has to go.', 'There is a list on your fridge. Milk, bread, {who}.', 'You have tried to forgive {who}. You gave it a whole weekend.'],
      parent: ['You look at {who} across the kitchen table. There are nine photos of you on the wall behind. You have made up your mind anyway.', '{who} has just asked when you are going to get a proper job. You put down your fork very slowly.', '{who} is showing you how to load a dishwasher. Again. You are looking at the knives, which are pointing the wrong way.'],
      child: ['{who} still has your nose, and your key. You have made up your mind. You did not think you were someone who could.', '{who} has your eyes. They are looking at you now, and starting to work it out.', '{who} has asked to talk about "the will". You had been thinking about the very same thing, the other way round.'],
      spouse: ['You and {who} have shared a bed, a bank account and a toothbrush, once, by accident. One of you is about to be single.', '{who} promised "until death", in front of ninety people. You were listening very carefully.', '{who} is chewing. It is not loud. It has never been loud. It has been eleven years.'],
      partner: ['{who} is asleep on your shoulder. You are thinking about ladders.', '{who} has started to finish your sentences. You are about to finish something as well.', '{who} thinks this is a surprise picnic. It is certainly a surprise.'],
      sibling: ['It started with who broke the lamp. {who} has never admitted it. Tonight, that stops mattering.', '{who} got the bigger room. {who} got the bike. {who} is going to get one more thing.', 'There is a photo of you and {who} in matching jumpers. You turn it to face the wall.'],
      friend: ['{who} trusts you completely. That is going to make this much easier, and much harder.', '{who} would do anything for you. You are about to find out about "anything".', '{who} has saved you a seat. {who} always saves you a seat. You nearly go home.'],
      nemesis: ['All those years of capes and speeches, and {who} is alone, on a roof, eating a sandwich. You could end this now.', '{who} has you tied to a chair, and is explaining the plan. The knots are terrible. You wait politely for the end.', '{who} has retired. There is a garden, and a hat. You ring the doorbell in full costume.'],
      rival: ['{who} gets the last word every time. Not this time.', '{who} has won "Person of the Year". You came second. You have read the rules, and there is a way.', '{who} parks across two spaces. You have been keeping a diary of it.'],
      ex: ['{who} still has your records, your blender and the moral high ground. You only want two of them back.', '{who} is getting married on Saturday. You were not invited, but you do have a gift.', '{who} says you two should stay friends. You think you should not both stay.'],
    },
    smart: [
      { pick: 'Something in the tea', play: 'nerve', win: ['{who} says it tastes of almonds, and has always liked almonds. The doctor writes "natural causes" and goes to lunch.', '{who} asks for a second cup, which you had not planned for. It turns out that nobody needs a second cup.'], lose: ['{who} swaps the cups when you look away. Then {who} watches you not drink yours.', '{who} is a coffee person. How did you not know that? {who} is wondering about it as well.'] },
      { pick: 'A wet floor and no sign', play: 'timing', win: ['It is ruled an accident. The sign is found later, neatly folded, in your cupboard, by you.', 'There is a squeak, a pause and a very long staircase. You say "Oh no" at exactly the right volume.'], lose: ['{who} skates the whole length of the hall, stops at the end and bows. Then {who} sees you, and the bucket.', 'You slip on it yourself, in front of {who}. {who} calls the ambulance, and then has a good think.'] },
      { pick: 'Loosen one bolt', play: 'safe', win: ['Nobody checks the bolt. You keep it in a drawer. Some nights, you check the drawer.', 'It was a very big piano, and a very small bolt. {who} never even liked music.'], lose: ['Wrong bolt. The shelf comes down on you instead. {who} finds the spanner in your hand.', '{who} is an engineer. {who} tightens it again while telling you, at length, about bolts.'] },
      { pick: 'Send a very special parcel', play: 'memory', win: ['There is a bang three streets away, and then car alarms. You are at the dentist. You made sure that you were at the dentist.', '{who} signs for it, and even says thank you. The delivery man says, afterwards, that he only heard the "thank".'], lose: ['It is returned to sender. You have just enough time to read the label.', '{who} has seen that film. {who} puts it in a bath and calls you, to ask why it has your handwriting on it.'] },
      { pick: 'Rewrite their satnav', play: 'quiz', win: ['"Turn left," it says. {who} has always trusted it. The pier is quite short.', 'It takes {who} up a lovely mountain road, and tells them to keep going when the road does not.'], lose: ['{who} knows a better way. {who} always knows a better way. It leads straight to you, holding the laptop.', 'You send {who} to your own house by mistake. {who} stays for dinner, and sees your notes.'] },
      { pick: 'Swap the parachute', play: 'memory', win: ['Inside the bag are eleven tea towels. {who} finds that out at a bad moment to find things out.', 'It says "Pull here". {who} pulls there. A small flag comes out that says "Sorry".'], lose: ['You are put on the same plane, and handed the same bag. You have to explain why you will not wear it.', '{who} always checks. {who} holds up a tea towel. It has your holiday on it.'] },
      { pick: 'Leave a window open for the bees', play: 'timing', win: ['You did your research. {who} did not carry the little pen that day, because the little pen was in your pocket.', 'Forty thousand witnesses, and not one of them will talk.'], lose: ['The bees like {who}. They do not like you. You learn a lot about running.', '{who} keeps bees. {who} knows them all, and knows that somebody has been talking to them.'] },
    ],
    bold: [
      { pick: 'A walk by the cliffs', play: 'balance', win: ['Two people go for a walk. One comes back, and asks for a table for one.', '{who} steps back to take a photo of you. "A bit further," you say. "Bit further. Perfect."'], lose: ['{who} catches hold of your scarf, and climbs back up it. It is a long, quiet drive home.', 'There is a ledge. {who} stands on it for two hours, shouting your full name at a passing ferry.'] },
      { pick: 'Wait in the dark', play: 'aim', win: ['It is over before the kettle boils. You switch the kettle off on your way out, which is polite.', '{who} says "Who is there?" You had prepared a really good line. You are too late to use it.'], lose: ['{who} turns the light on. You are holding a candlestick. "Is that MY candlestick?"', 'You wait for five hours, and fall asleep. {who} has put a blanket on you, and called the police.'] },
      { pick: 'A little boat trip', play: 'dodge', win: ['You row out together. You row back with much more room for your legs.', 'The lake is very deep, and very calm, and it is not the sort of lake that tells people things.'], lose: ['{who} turns out to swim beautifully. You turn out not to.', 'You both see the hole in the boat at the same moment. Only one of you looks surprised.'] },
      { pick: 'Challenge them to a duel', play: 'aim', win: ['Ten paces, at dawn. You turn round at eight. You never were any good at counting.', '{who} brings a second. You bring a trapdoor.'], lose: ['{who} was the county champion. There is a cup. It is on the shelf behind you, and always has been.', 'You both miss. {who} leaves, with dignity. You have shot a weathervane.'] },
      { pick: 'Push something heavy off a roof', play: 'timing', win: ['The gargoyle had been up there for 600 years, waiting for its moment. So, it feels, had you.', '{who} stops to tie a shoelace, right on the X. You had drawn the X just to be neat.'], lose: ['You flatten a hot dog stand. {who} looks up, and sees you, waving, for some reason.', 'It lands one metre to the left. {who} picks up a piece, and reads your name tag, which fell off as well.'] },
      { pick: 'Let the lions out', play: 'dodge', win: ['The zoo says it was a faulty lock. The lions say nothing, and sleep until Thursday.', '{who} had always wanted to see one up close. You try to think of it as a kindness.'], lose: ['The lion walks past {who}, and past the gate, and looks at you.', '{who} was a lion tamer for six years. {who} never mentioned it. It is a very awkward ten minutes.'] },
    ],
    hire: { pick: 'Hire a professional',
      win: [
        'A man called Keith does it in his lunch break. You never learn his last name. He sends a receipt that says "plumbing".',
        'Two sisters with a flower van take care of it. They leave a small, tasteful bunch, and a card with 10% off your next one.',
        'You never meet them. You only find a note under your pillow that says "Done. You snore."',
        'The professional is 84, and has a trolley. "Nobody ever looks at me, dear," she says, and nobody does.',
      ],
      lose: [
        'Keith takes your money, gets on very well with {who} and mentions it. They go fishing together now.',
        'The professional is a policeman with a false moustache. It falls off. You both look at it.',
        'They send the wrong photo back with a big tick on it. It is a photo of a horse. {who} now knows about the horse, and about you.',
      ] },
    power: {
      flight: [
        'You take {who} up to see the view. You come down separately.',
        'You drop {who} off. That is the phrase you use, later, and it is technically true.',
        '{who} has always wanted to see the clouds from above. You did not promise anything about the way back.',
        '{who} is found on top of a church, in a tree, on a different continent. The police stop drawing lines on the map.',
        'You put {who} on top of the highest mountain in the world, in slippers, and go home for lunch.',
        'You swoop. It is a very good swoop. All that is left is one shoe, still warm, and still tied.',
        '{who} gets a free flight. You had said "return", but it was not that sort of return.',
      ],
      strength: [
        'They never find {who}. They never find the shed, the hedge or the east side of the hill either.',
        'You pat {who} on the back. That is all it was, really. A pat.',
        'You close the car door. The car is now much, much smaller, and {who} was looking for the keys in it.',
        'You throw the shed. {who} was in the shed. The shed is in Portugal.',
        'You sneeze, in the direction of {who}. The next town finds the hat.',
        'You shake hands on it. You had forgotten to be careful, or you say that you had.',
        'You pick up the end of the street and flick it, like a rug.',
      ],
      speed: [
        'It takes a thousandth of a second. You have ordered a coffee across town before {who} has finished falling over.',
        'You move {who} two metres to the left. It is a small thing, but there was a train.',
        'Between two ticks of the clock, you do it, tidy up and write a nice card to the family.',
        'The camera shows {who}, then a blur, then a very surprised pigeon.',
        '{who} is hit by a sandwich. Nobody has ever been hit by a sandwich going that fast.',
        'You run round {who} until the air gives up. It takes less time than it takes to say so.',
        '{who} blinks. That was all the time you needed, and you had some left over for the washing-up.',
      ],
      invisibility: [
        'There are forty witnesses, and every one of them swears that {who} was alone in the room.',
        '{who} says "Is somebody there?" for eleven minutes, and then stops saying it.',
        'The film from the security camera becomes famous. In it, a candlestick crosses a room on its own.',
        '{who} plays chess against an empty chair, and loses. Everybody calls it a ghost story.',
        'The knight in the hall lifts its axe. Everybody agrees that it is a very old suit of armour, and that these things happen.',
        'A tray of canapés floats past {who}. {who} takes the wrong one.',
        '{who} feels a tap on the left shoulder, and looks. It should have been the right one.',
      ],
      mind: [
        'You find the switch, and turn {who} off gently, like a lamp in a hallway. Under "cause", the doctor writes a question mark.',
        'You think the word "nap", very hard, in the direction of {who}. It is a very good nap. It is still going on.',
        'You make {who} forget something small. It is how to breathe. It does look very peaceful.',
        'You think of nothing at all, and push. {who} thinks of nothing at all, and then does not think of anything else.',
        'You tell {who}\'s heart a joke. It stops to think about it.',
        'You put {who} into a chess match against themselves. Neither of them ever comes out.',
        'You turn the volume of {who} down, and down, and down, until there is only a chair.',
      ],
      healing: [
        'It turns out that healing works in both directions. {who} gets very old, very quickly, in the middle of a sentence.',
        'You take back every cold, cough and broken bone that you ever cured, and give {who} all of them at once.',
        'You heal {who} right back to before the beginning. There is a warm coat on the floor, and nobody in it.',
        '{who} holds out a hand for help. You take it, and you take everything else as well.',
        'You give {who} a hug, and nine hundred years. There is just enough left to fill a teapot.',
        'You take away one small thing that {who} had always thought was a mole.',
        'You cure {who} of everything. Absolutely everything.',
      ],
      rewind: [
        'You go back eighty years and move one train ticket. {who} was never born. Everyone wonders who the empty chair is for.',
        'You stop time, move the piano, and start time. {who} has just said, "What piano?"',
        'You send {who} back to the day before the big comet, with a sandwich.',
        'You do it nineteen times, until it goes perfectly. {who} only remembers the last one, and not for long.',
        'You swap today for a day in the Ice Age, for just one of you.',
        'You put {who} in a Tuesday that is only four seconds long.',
        'You go back and introduce {who}\'s grandparents to other people. Everybody is much happier.',
      ],
      elements: [
        'The {element} does exactly as it is told. The news calls it "a freak event", and for once they have the right word.',
        '{who} is found in the only square metre of the city where there was any {element} that day.',
        'You snap your fingers. {who} says, "What was that supposed to do?" Then the {element} arrives.',
        'There is nothing left but a hat. The weather man says sorry on live television.',
        'It is the first time in history that {element} has queued up, waited and then done just one person.',
        'You write {who}\'s name in {element}, and then you rub it out.',
        'The insurance people come to look. "Act of God," they write. You are a little bit flattered.',
      ],
    },
    powerLose: ['You flatten a bus shelter, a fountain and a statue of a duck. {who} walks out of the dust with a very clear photo of you.', 'It works on the building, the car and the cat flap. It does not work on {who}, who is filming.', 'You do the pose. Nothing happens. You do the pose again. {who} asks if you are all right.'],
    stop: ['You put the kettle on instead. Nobody will ever know how close that was.', 'You sit in the car for an hour. Then you drive home, and are extra nice to everyone for a week.', 'You get as far as the gate. There is a gnome by the gate. It is the look on its face that does it.'],
  };

  // Awful things to do to somebody you know. Three of them are on offer each time.
  OL.awful = {
    text: ['You are in one of your moods, and {who} is standing right in the middle of it.', '{who} is having a lovely day. You can probably do something about that.', 'You have had an idea about {who}. It is not a nice idea, which is how you know that it is one of yours.', '{who} says, "What is the worst that could happen?" You start to count on your fingers.'],
    ways: [
      { pick: 'Spread a rumour', check: 'looks', win: { text: 'By Friday everybody knows that {who} is afraid of soup. People are very kind about it, which is worse.', bond: -12, happiness: 7, karma: -5 }, lose: { text: 'The rumour comes back to you by teatime, with your name on it.', bond: -26, happiness: -5, karma: -5 } },
      { pick: 'Steal something', check: 'fitness', win: { text: 'You take the one thing {who} never lends to anybody. It is worth more than you thought.', bond: -4, money: 350, heat: 3, karma: -8, happiness: 4 }, lose: { text: '{who} has been standing behind you since "one, two, three, lift".', bond: -30, heat: 6, karma: -6 } },
      { pick: 'Blackmail {who}', check: 'smarts', win: { text: '"Nobody has to know about the choir," you say. {who} pays, in coins, without looking at you.', bond: -35, money: 1500, heat: 5, karma: -12 }, lose: { text: '{who} laughs, and tells everybody about the choir personally. It is quite a good choir.', bond: -20, karma: -6, happiness: -5 } },
      { pick: 'Sell their house while they are out', check: 'smarts', adult: true, win: { text: 'The new owners are already painting when {who} comes home with the shopping.', bond: -60, money: 45000, heat: 18, karma: -20 }, lose: { text: '{who} comes to the viewing, loves it and asks why the photos are of {who}\'s own mother.', bond: -40, heat: 10, karma: -8 } },
      { pick: 'Frame {who} for a robbery', check: 'smarts', adult: true, win: { text: 'They find the crown under {who}\'s bed. {who} gets six months, and you get everybody\'s sympathy.', bond: -50, heat: -20, karma: -18, happiness: 5 }, lose: { text: 'You plant the crown, and your library card.', bond: -45, heat: 22, karma: -8 } },
      { pick: 'Ruin their big speech', check: 'fitness', win: { text: 'You have swapped the last page for a shopping list. {who} reads all of it, with feeling. "Eggs," says {who}, and there is a small sob in the third row.', bond: -15, happiness: 10, karma: -6 }, lose: { text: '{who} does it without notes, and gets a standing ovation. You are standing too, because you were hiding behind the curtain.', bond: -18, happiness: -6, karma: -4 } },
      { pick: 'Fill their car with porridge', check: 'fitness', win: { text: 'It takes 400 litres, and it sets. The council lists it as a building.', bond: -20, happiness: 12, karma: -5, heat: 2 }, lose: { text: 'It is your car.', happiness: -8, money: -600, karma: -2 } },
      { pick: 'Sell their secret to a newspaper', check: 'looks', win: { text: '"THE TRUTH ABOUT {who}", says page one. There are diagrams.', bond: -45, money: 6000, karma: -14 }, lose: { text: 'They say that {who} is not very interesting. They then ask what sort of person sells this, and that is page one.', bond: -40, karma: -8, happiness: -8 } },
      { pick: 'Turn everyone against {who}', check: 'smarts', win: { text: 'You say almost nothing. A raised eyebrow here, a "well, you know" there. By spring, {who} eats lunch in the car.', bond: -30, happiness: 4, karma: -15 }, lose: { text: 'It works perfectly, but on you. {who} brings you a sandwich, in your car.', bond: 6, happiness: -10, karma: -4 } },
    ],
    stop: ['You kick a stone all the way to the river. By then it is a different sort of evening.', 'You write it all down in a letter, and post it in a pond.', '{who} offers you half a biscuit. It is quite hard to go on after that.'],
  };

  OL.raids = {
    any: ['The door comes in at dawn. Fourteen officers, one very keen dog. "We have been adding things up," says the inspector, "and it all adds up to you."', 'There is an ice cream van outside. It is January. It has been there since Monday, and it has nine aerials.', 'You have won a cruise, says the letter. You only have to come to this address and stand on the X.'],
    murder: ['Six in the morning. The inspector has a photo of the victim, a photo of you and a piece of red string. "Guess what we did with the string," she says.', 'Everyone at the party stops talking at the same time. The waiter takes off his moustache. "There were eleven clues," he says, "and you are standing on the last one."', 'The inspector has brought you your own shoe. She has had it since the spring. She asks you, very nicely, to try it on.', 'They have found the lake. They have found what is IN the lake. There are divers on your lawn, dripping, and they are all looking at you.'],
    villain: ['Nine helicopters, one net and a man with a megaphone reading your full name, including the middle one. The whole street is watching from behind its bins.', 'The army has parked on your lawn. A captain knocks, politely, with a tank.', 'Every phone in the city rings at once. It is for you. "Look up," says the voice. There is a very large net.', 'They have built a whole fake bank just for you. The vault door closes. "Hello," says the vault.'],
  };
  OL.police = {
    low: ['You grow a beard, or buy one. You spend the year learning about moths.', 'You move into a caravan and answer to "Terry". It is, honestly, restful.', 'You do nothing interesting for months. The policeman in the parked car asks to be moved.'],
    bribe: ['A file is accidentally shredded, then accidentally burned, then accidentally thrown in a lake.', 'The detective finds an envelope in her lunch, and a sudden interest in someone else.', 'You buy the police station a new roof. They stop looking up your name, and start naming things after you.'],
    frame: ['They arrest a mime. He does not say a word in his own defence.', 'Your fingerprints turn out to belong to a visiting cellist. You did very careful work with that cello.', 'Someone who cut in front of you in a queue in spring goes to prison in autumn. You sleep very well. That is the worst part.'],
  };

  OL.schemes = [
    { id: 'vending', rank: 0, name: 'Rob every vending machine in town', loot: 900, play: 'dodge', win: 'It takes all night. You are now extremely rich in one very specific kind of crisp.', lose: 'You get your arm stuck in the first one. You are found at dawn, asleep, holding a chocolate bar.' },
    { id: 'mascot', rank: 0, name: 'Kidnap the football mascot', loot: 2500, win: 'The city pays in full to get Kevin the Kestrel back. Kevin does not want to go.', lose: 'There is a man inside the mascot. He is a black belt.' },
    { id: 'clock', rank: 0, name: 'Steal the town clock', loot: 4000, play: 'balance', win: 'You rent it back to them by the hour.', lose: 'It strikes twelve while you are inside it.' },
    { id: 'blackout', rank: 1, name: 'Switch off the whole city', loot: 15000, play: 'memory', win: 'In the dark, you visit eleven jewellers. By candlelight, everybody else has a lovely evening.', lose: 'You turn off one lamp. It was yours.' },
    { id: 'blackmail', rank: 1, name: 'Blackmail the council', loot: 25000, play: 'nerve', win: 'You only write "I KNOW" on a postcard. All nine of them pay.', lose: 'They have nothing to hide. In forty years of villainy, nobody had ever planned for that.' },
    { id: 'train', rank: 1, name: 'Hijack the gold train', loot: 40000, play: 'dodge', win: 'You uncouple the last carriage and simply let the rest of the train leave.', lose: 'It is the cheese train. It is a hot day. You will never be clean.' },
    { id: 'banks', rank: 2, name: 'Rob every bank in one night', loot: 120000, play: 'safe', win: 'Thirty-one banks. You leave each one a review.', lose: 'At bank number two, the vault closes behind you. It is very quiet, and very shiny, until Monday.' },
    { id: 'bridge', rank: 2, name: 'Steal a bridge', loot: 90000, win: 'You take it at night, in one piece, and put it across a different river. People there are thrilled.', lose: 'You steal it successfully, while standing on it.' },
    { id: 'channel', rank: 2, name: 'Take over every TV channel', loot: 50000, play: 'rhythm', more: { rep: 12 }, win: 'Your speech goes out to forty million homes. It gets better ratings than the final it interrupted.', lose: 'Your microphone is off. You are, however, very expressive.' },
    { id: 'skyscraper', rank: 3, name: 'Topple the tallest tower in the city', loot: 200000, play: 'aim', more: { heat: 30 }, win: 'It lies down, slowly, like a tired giant, exactly along the avenue. Every window in the city turns to look at you.', lose: 'It leans. It stays leaning. It is now the most popular tourist attraction in the country.' },
    { id: 'market', rank: 3, name: 'Crash the stock market', loot: 600000, play: 'quiz', win: 'You buy everything on Tuesday for the price of a sandwich. On Wednesday, they ask you to lead a seminar.', lose: 'It goes up. Everybody gets rich, and they thank you.' },
    { id: 'navy', rank: 3, name: 'Steal the navy', loot: 400000, more: { men: 12 }, win: 'Nineteen ships. You paint a moustache on every one of them.', lose: 'You steal a pedalo that was parked very near the navy.' },
    { id: 'sun', rank: 4, name: 'Put out the sun until they pay', loot: 3000000, play: 'nerve', win: 'It takes them eleven dark minutes to agree. The birds still do not trust you.', lose: 'It turns out to be a cloud.' },
    { id: 'erase', rank: 4, name: 'Wipe a city off the map', loot: 1500000, play: 'aim', more: { rep: 25, karma: -30, heat: 50 }, win: 'In the evening there is a city. In the morning there is a very large, very flat car park, and nobody anywhere says your name out loud.', lose: 'You wipe it off the map. Only the map. The printers are furious.' },
    { id: 'sell', rank: 4, name: 'Sell a country that is not yours', loot: 4000000, play: 'quiz', win: 'You throw in the lakes for free. The buyer is delighted, right up to the border.', lose: 'The buyer is also selling it. You look at each other for a long time.' },
  ];

  OL.missions = [
    { id: 'cat', rank: 0, name: 'Clear every tree of cats', play: 'balance', win: 'Eleven cats, one owl and a man called Desmond. All safe. Desmond asks to be put back.', lose: 'The cats form a ring round you. You are rescued by the fire brigade.' },
    { id: 'lost', rank: 0, name: 'Find a missing child', play: 'memory', win: 'She was in the museum, asleep on a stuffed bear. You carry both of them home.', lose: 'She finds you first. She holds your hand until somebody comes.' },
    { id: 'gang', rank: 0, name: 'Break up a street gang', win: 'By the end they have a choir, a van and a gig on Friday.', lose: 'They have a choir already. You are in it now.' },
    { id: 'fire', rank: 1, name: 'Walk into a burning tower', play: 'dodge', win: 'You go in nine times. The tenth time is for a goldfish, and it is the one people remember.', lose: 'You get everybody out, and then have to be got out yourself.' },
    { id: 'heist', rank: 1, name: 'Stop the heist of the year', play: 'aim', loot: 20000, win: 'You are waiting inside the vault, with sandwiches. The bank insists on a reward.', lose: 'You stop the wrong van. It is a hen party. You are home by six.' },
    { id: 'train', rank: 1, name: 'Stop a runaway train', play: 'balance', win: 'It stops with its nose against your chest. The driver cannot talk, so she just salutes.', lose: 'It stops in the sea. Everyone is fine, and quite a few are swimming.' },
    { id: 'flood', rank: 2, name: 'Hold back a flood', play: 'balance', win: 'You hold it until the last boat is out, and then for one more minute, to be sure.', lose: 'You save the town but not the bakery. You help to rebuild the bakery. You are a very bad builder.' },
    { id: 'hostages', rank: 2, name: 'Free 200 hostages', play: 'nerve', loot: 60000, win: 'Not one shot is fired. The last person out is the villain, holding your coat.', lose: 'They have freed themselves by the time you get in. They let you say you helped.' },
    { id: 'lair', rank: 2, name: 'Raid a villain\'s lair', play: 'safe', loot: 150000, win: 'You find nine stolen paintings, a shark and a very detailed diary. You give back the paintings.', lose: 'You press the button marked "DO NOT". It was, for once, good advice.' },
    { id: 'volcano', rank: 3, name: 'Plug a volcano', play: 'timing', win: 'You are standing on it when it stops. The island names a soup after you.', lose: 'You plug it. Another one opens. You are there until Thursday.' },
    { id: 'war', rank: 3, name: 'Stop a war', play: 'quiz', win: 'You stand between two armies for three days and nights. On the fourth, somebody laughs, and then everybody goes home.', lose: 'They stop fighting each other long enough to chase you. It is, in its way, a start.' },
    { id: 'comet', rank: 4, name: 'Turn away a comet', play: 'aim', win: 'You lean on it. That is all you ever say about it: "I leaned on it." It misses by the width of a town.', lose: 'You break it in two. Both halves miss. You tell nobody that this was not the plan.' },
    { id: 'sea', rank: 4, name: 'Clean every ocean', play: 'catch', win: 'It takes a month, and you never see one person. On the last morning, forty whales come up at once, all round you.', lose: 'You get as far as one ocean. It is a very clean one.' },
    { id: 'sun', rank: 4, name: 'Restart the sun', play: 'timing', win: 'It had only gone out for a second. You are the only one who will ever know, apart from the roosters.', lose: 'It starts by itself while you are looking for the switch. You take a small bow anyway.' },
  ];

  // Take them over in this order. men: henchmen you need. tribute: what each one pays you every year.
  OL.lands = [
    { name: 'Your street', men: 4, rank: 0, tribute: 6000, win: 'You go from door to door with a clipboard. By number 30, they are bringing it out to you.', lose: 'Number 14 has a hose.' },
    { name: 'The town', men: 15, rank: 1, tribute: 25000, win: 'You move into the town hall and change the hold music to yourself, laughing.', lose: 'The Women\'s Institute holds the bridge until morning. You have never seen scones used like that.' },
    { name: 'The capital', men: 40, rank: 2, tribute: 120000, win: 'Your flag goes up over the parliament. It is a very good flag. You had it ready.', lose: 'You take the wrong exit from the ring road and accidentally invade a retail park.' },
    { name: 'The country', men: 80, rank: 3, tribute: 500000, win: 'They surrender by post. The stamps already have your face on them.', lose: 'The whole country simply goes out for the day. You rule nobody until about six.' },
    { name: 'The continent', men: 150, rank: 3, tribute: 2000000, win: 'Twenty-six leaders, one long table and your chair, which is on a slightly higher bit of floor.', lose: 'It rains. Nobody had thought about boots.' },
    { name: 'The whole world', men: 250, rank: 4, tribute: 10000000, win: 'It is done. Every flag, every coin and every weather map has your face on it. You stand on the balcony, and there is nobody left to defeat. It is a bit quiet.', lose: 'Belgium says no. It turns out that you need Belgium.' },
  ];
  OL.lairs = [
    { name: 'A rented garage', cost: 4000, text: 'It smells of paint and possibility. The henchmen fight over the good stool.' },
    { name: 'A cellar with echoes', cost: 25000, text: 'Your laugh comes back to you four times, better each time.' },
    { name: 'A volcano', cost: 150000, text: 'It is warm, it is loud and it has a slide. You did not ask for the slide. You are not getting rid of the slide.' },
    { name: 'A dome under the sea', cost: 900000, text: 'A whale looks in while you are eating breakfast. You salute each other.' },
    { name: 'A fortress in orbit', cost: 5000000, text: 'The whole world fits in the window. You cover it with your thumb, and smile.' },
  ];
  OL.machine = [
    { name: 'The big switch', cost: 40000, text: 'It is red, and makes a "chunk" sound. You spend a fortnight getting the "chunk" right.' },
    { name: 'The glowing part', cost: 180000, text: 'Nobody will tell you what the glow is. It is very pretty, and the plants near it can now hum.' },
    { name: 'The ring that spins', cost: 700000, text: 'It spins. Somebody\'s hat goes in. The hat has not been invented yet, on the other side.' },
    { name: 'The brain', cost: 2500000, text: 'You switch it on. "Hello," it says. "Are we the baddies?" You switch it to a different setting.' },
    { name: 'The countdown clock', cost: 6000000, text: 'You could have used a normal clock. You did not come this far to use a normal clock.' },
  ];
  OL.doomsday = [
    { pick: 'Rule the world', text: 'Every screen, clock and traffic light says your name. By lunchtime there are no borders, no presidents and no Mondays. It is all yours.', lands: 6, machine: -5, rep: 45, karma: -20, happiness: 20, moment: 'Took over the whole world with one button.' },
    { pick: 'Hold the world to ransom', text: 'You ask for a hundred million dollars. There is a pause, and then the sound of a very large hat being passed round.', money: 100000000, machine: -5, rep: 30, karma: -15, heat: 45, happiness: 14, moment: 'Held the whole world to ransom.' },
    { pick: 'End the world', text: 'You press it. There is a "chunk". It really is a very good "chunk". Then, politely, everything stops.', doom: true, karma: -100, machine: -5, moment: 'Ended the world.', cause: 'along with everybody else, and it was your idea' },
    { pick: 'Turn it into a funfair', text: 'It takes one evening and a lot of bulbs. The ring is a waltzer now. Children scream on it all summer, in the good way.', machine: -5, karma: 45, happiness: 16, rep: -20, money: 60000, moment: 'Turned a doomsday machine into a funfair.' },
  ];

  OL.hiring = ['You put up a card in the newsagent: "Do you like jumpsuits?" There is a queue by noon.', 'You hire a whole five-a-side team, and the people they were playing against.', 'The interview has one question: "Will you stand in front of me?" Most of them say yes.', 'Big Lorraine brings her cousins. All of her cousins.'];
  OL.tributes = ['Tribute arrives, in sacks, with a card that everybody has signed.', 'Your subjects pay up. One of them has tried to pay in marmalade, and you allow it.', 'The tribute is counted twice. The person who counted it wrong the first time is counted out.', 'Money comes in from everywhere you rule. So does a petition. You read the money.'];

  // Signature moves. Each power has one at levels 3, 6 and 10, usable once a year. More rules: js/time.js and js/villain.js.
  const feats = {
    flight: [
      { id: 'sunrise', at: 3, label: 'Race the sunrise', out: { text: 'You stay just ahead of it, all the way round the world. It is dawn for 24 hours, and all of it is yours.', happiness: 16, fitness: 5 } },
      { id: 'gold', at: 6, adult: true, label: 'Fly gold over the border', out: { text: 'Customs officers check every car, boat and suitcase. Nobody looks up.', money: 180000, karma: -4, heat: 6 } },
      { id: 'moon', at: 10, label: 'Fly to the moon and back', out: { text: 'You sit on the edge of a crater and eat a sandwich, looking at everyone you have ever known. You bring back one rock. People pay anything for it.', money: 1500000, happiness: 25, rep: 14, moment: 'Had lunch on the moon.' } } ],
    strength: [
      { id: 'arms', at: 3, label: 'Win every arm wrestle in town', out: { text: 'You use one finger, to be fair. By midnight, you have to be fair with the other hand.', money: 3000, looks: 6, happiness: 8 } },
      { id: 'mine', at: 6, adult: true, label: 'Dig a gold mine with your hands', out: { text: 'It takes you an afternoon. The geologists stand round the hole and take off their hats.', money: 250000, fitness: 5 } },
      { id: 'mountain', at: 10, label: 'Move a mountain', out: { text: 'You put it down four miles to the left. A whole valley sees the sun in winter for the first time, and pays you for it.', money: 1200000, rep: 18, karma: 8, happiness: 14, moment: 'Moved a mountain four miles to the left.' } } ],
    speed: [
      { id: 'read', at: 3, label: 'Read everything ever written', out: { text: 'It takes until Thursday. The ending is not very good.', smarts: 14 } },
      { id: 'twice', at: 6, label: 'Live the year twice', out: { text: 'You go so fast that the year has room for another one inside it. Everything you did, you can do again.', again: true, happiness: 6 } },
      { id: 'outrun', at: 10, label: 'Outrun old age', out: { text: 'You hear it behind you, breathing. You put in a sprint. When you look round, it is bent over with its hands on its knees.', younger: 10, health: 40, fitness: 10, moment: 'Outran old age.' } } ],
    invisibility: [
      { id: 'doors', at: 3, label: 'Listen at every door', out: { text: 'You learn who is getting promoted, what is in the test and who really ate the cake.', performance: 30, grades: 25, smarts: 4 } },
      { id: 'vault', at: 6, adult: true, label: 'Walk out with a bank vault', out: { text: 'All anybody sees is a vault, tiptoeing.', money: 320000, karma: -9, heat: 8 } },
      { id: 'erase', at: 10, label: 'Erase yourself from every record', out: { text: 'No file, no photo, no fingerprint. At the police station, somebody looks at an empty folder and feels sad, and does not know why.', forget: true, happiness: 10, moment: 'Erased myself from every record in the world.' } } ],
    mind: [
      { id: 'say', at: 3, label: 'Tell everyone what they need to hear', out: { text: 'You go through your whole address book. By the end of the week, there are eleven cakes on your doorstep.', charm: 15, happiness: 8 } },
      { id: 'tycoon', at: 6, adult: true, label: 'Suggest something to a tycoon', out: { text: 'He has the sudden and wonderful idea of giving you a house. You suggest cash.', money: 400000, karma: -8, heat: 6 } },
      { id: 'nation', at: 10, label: 'Change the mind of a nation', out: { text: 'Fifty million people wake up with the same thought: that you are all right, really, and always were.', forget: true, rep: 16, charm: 30, happiness: 14, moment: 'Changed the mind of a whole nation.' } } ],
    healing: [
      { id: 'whole', at: 3, label: 'Mend everything wrong with you', out: { text: 'Forty small pains stop at once. You had thought that was just what being alive felt like.', cured: true, health: 45 } },
      { id: 'drop', at: 6, adult: true, label: 'Sell one drop of it', out: { text: 'A very old man gives you a suitcase, and runs up the stairs.', money: 280000, karma: -3 } },
      { id: 'years', at: 10, label: 'Heal your own age', out: { text: 'You treat it like any other illness. It clears up in a week.', younger: 14, health: 60, looks: 12, moment: 'Cured myself of getting old.' } } ],
    rewind: [
      { id: 'best', at: 3, label: 'Live your best day again', out: { text: 'You know every word of it by now. You still laugh in the same places.', happiness: 22 } },
      { id: 'shares', at: 6, adult: true, label: 'Buy shares in the past', out: { text: 'You put twenty dollars into a small company a long time ago. You have to use a wheelbarrow to collect it.', money: 600000 } },
      { id: 'self', at: 10, label: 'Hold a meeting of all your ages', out: { text: 'All of you come. The five-year-old wants to know about the dog. The old one has brought notes for everybody. You leave with the notes.', smarts: 14, happiness: 20, charm: 12, moment: 'Met every age I have ever been.' } } ],
    elements: [
      { id: 'weather', at: 3, label: 'Order your own weather', out: { text: 'It rains on everybody who has ever been rude to you, and it is a lovely day everywhere else.', happiness: 14, karma: -1 } },
      { id: 'diamond', at: 6, adult: true, label: 'Squeeze a diamond out of the ground', out: { text: 'You press the hill between two fingers of {element}. It gives you something the size of an egg.', money: 300000 } },
      { id: 'island', at: 10, label: 'Raise an island from the sea', out: { text: 'It comes up steaming, with the shape you drew on a napkin. You sell the north half and keep the beach.', money: 1400000, rep: 18, happiness: 18, moment: 'Raised an island out of the sea.' } } ],
  };
  for (const id in feats) OL.powers[id].feats = feats[id];
})();
