// Superpower events for every path. check: 'power' uses the player's power level and weakness.
(() => {
  const has = (id, extra = () => true) => l => !!l.power && l.power.id === id && extra(l);
  const any = (extra = () => true) => l => !!l.power && extra(l);
  const room = role => OL.supers && (l => OL.living(l, role).length < 3);
  const canLove = (p, l) => p.age >= 18 && l.age >= 18 && (l.into === 'any' || l.into === p.gender);

  OL.addEvents('powers', [
    // ---------- how it begins ----------
    { id: 'awaken-born', followUp: true, when: l => !!l.fate, text: 'You sneeze. The lights go out in four villages. Your family looks at you, then at each other. You have a power: {power}.', choices: [
      { pick: 'Giggle', text: 'Everyone agrees never to mention it, and to buy a stronger cot.', awaken: true, happiness: 10 },
      { pick: 'Do it again', text: 'They buy a much stronger cot. A neighbour moves away.', awaken: true, training: 40, secret: -12, happiness: 8 },
      { pick: 'Fall asleep', text: 'You hum in your sleep, very faintly, like a fridge with a secret.', awaken: true, health: 4 } ] },
    { id: 'awaken-lab', followUp: true, when: l => !!l.fate, text: 'You are on a tour of a laboratory. A sign says "DO NOT LEAN". You find out about the sign by leaning on it. When you wake up, you have a power: {power}.', choices: [
      { pick: 'Tell nobody', text: 'You walk out whistling. Your whistle is on fire, or possibly just very good.', awaken: true, smarts: 2 },
      { pick: 'Ask the scientists for help', text: 'They run tests, gasp in unison and give you a lanyard.', awaken: true, training: 50, secret: -15 },
      { pick: 'Take the sign as a souvenir', text: 'It hangs over your bed. It is still the best advice you never took.', awaken: true, happiness: 8 } ] },
    { id: 'awaken-object', followUp: true, when: l => !!l.fate, text: 'At a jumble sale, you pick up a small brass pear. It is warm, and it says your name. By bedtime you have a power: {power}.', choices: [
      { pick: 'Talk to the pear', text: 'It is lonely, and full of advice. Some of the advice is about pears.', awaken: true, training: 45, happiness: 6 },
      { pick: 'Hide the pear in a sock', text: 'The sock now hovers. You buy a heavier drawer.', awaken: true, secret: 0, smarts: 3 },
      { pick: 'Eat the pear', text: 'It is brass. You chip a tooth, and swallow destiny.', awaken: true, health: -4, training: 60 } ] },
    { id: 'awaken-blood', followUp: true, when: l => !!l.fate, text: 'On an ordinary Tuesday, the family sits you down with a cake that says "SORRY". It runs in the blood, they explain. You have a power: {power}.', choices: [
      { pick: 'Ask who else has it', text: 'Everybody looks at your great-aunt, who is asleep, eight inches above her chair.', awaken: true, happiness: 6, training: 20 },
      { pick: 'Be furious', text: 'You storm out. You storm out so well that the door is never found.', awaken: true, happiness: -5, training: 35, secret: -8 },
      { pick: 'Eat the cake', text: 'It is lemon. You feel, all things considered, fine.', awaken: true, happiness: 9 } ] },
    { id: 'choose-path', followUp: true, when: any(l => l.age >= 13), text: 'You stand on a roof at midnight, as people with powers tend to. The whole city is laid out below you. What are you going to be?', choices: [
      { pick: 'A hero', text: 'You sew a costume. One leg is longer than the other. From tonight, you are {alias}.', path: 'hero', karma: 6, happiness: 8 },
      { pick: 'A villain', text: 'You practise your laugh until a window opens and someone asks you to stop. From tonight, you are {alias}.', path: 'villain', karma: -10, happiness: 8 },
      { pick: 'Ordinary, with a secret', text: 'You climb down by the stairs, like everyone else. You have school or work tomorrow, and that is a kind of victory.', path: 'hidden', happiness: 4 } ] },

    // ---------- being found out ----------
    { id: 'exposed-hero', followUp: true, when: any(l => !l.power.exposed), text: 'It is on every screen in the country: your face, without the mask, looking surprised. There are 200 reporters on your lawn.', choices: [
      { pick: 'Step outside and own it', text: '"Yes," you say. "It is me." The street goes silent, and then a child starts to clap.', expose: true, rep: 20, happiness: 6 },
      { pick: 'Say it is a lookalike', check: 'smarts', win: { text: 'You produce a cousin with the same chin. The story collapses by teatime.', secret: 55, smarts: 2 }, lose: { text: 'The lookalike turns out to be a coat stand. Nobody is fooled.', expose: true, rep: 5, happiness: -8 } },
      { pick: 'Ask a fellow hero to be you for a day', chance: 60, win: { text: '{who} appears in your costume, next to you, and waves. You could cry with relief.', meet: 'ally', secret: 50, happiness: 7 }, lose: { text: 'Your stand-in is a foot taller, and Welsh. It is over.', expose: true, happiness: -7 } } ] },
    { id: 'exposed-villain', followUp: true, when: any(l => !l.power.exposed), text: 'The police have worked out who you are. It was the loyalty card. You used your loyalty card at the bank you were robbing.', choices: [
      { pick: 'Reveal yourself with a speech', text: 'It is a superb speech. Eleven nations put you on a list, and you frame the list.', expose: true, rep: 22, karma: -5, happiness: 7 },
      { pick: 'Frame your nemesis', check: 'smarts', win: { text: 'It works so well that they are banned from every bank for life.', secret: 55, karma: -10 }, lose: { text: 'You hide the evidence in their house, along with your wallet.', expose: true, happiness: -8 } },
      { pick: 'Fake your own death', chance: 60, win: { text: 'You attend your own funeral in a big hat. The turnout is insulting, but you are safe.', secret: 70, happiness: -3, moment: 'Went to my own fake funeral.' }, lose: { text: 'You sneeze in the coffin.', expose: true, happiness: -7 } } ] },
    { id: 'exposed-hidden', followUp: true, when: any(l => !l.power.exposed), text: 'You were so careful. But a doorbell camera saw what you did last Thursday, and now everybody has.', choices: [
      { pick: 'Tell the truth to the neighbours', text: 'There is a long pause. "We know, love," says number 12. "Since the thing with the shed."', expose: true, happiness: 9, karma: 4 },
      { pick: 'Say it was special effects', check: 'smarts', win: { text: 'You are offered three film jobs, and your secret is safe.', secret: 60, money: 400 }, lose: { text: 'They ask you to do it again. You do it better. That was a mistake.', expose: true, happiness: -7 } },
      { pick: 'Move house in the night', chance: 70, win: { text: 'New town, new hat, same you.', secret: 65, happiness: -4, money: -600 }, lose: { text: 'The removal men are all wearing T-shirts with your face on.', expose: true, happiness: -7 } } ] },

    // ---------- two for each power ----------
    { id: 'fly-geese', age: [3, 90], weight: 2, when: has('flight'), text: 'At 3,000 feet, you are surrounded by geese. The one in front nods at you, and drops back. It is your turn to lead.', choices: [
      { pick: 'Lead', check: 'power', win: { text: 'You take them all the way to the coast. They honk your name, or something close to it.', training: 25, happiness: 12, moment: 'Led a flock of geese to the sea.' }, lose: { text: 'You lead them to a supermarket car park. They are very disappointed.', training: 12, happiness: 3 } },
      { pick: 'Fly at the back', text: 'It is warm, easy and peaceful there. So that is why they do it.', happiness: 9, health: 2 },
      { pick: 'Argue about directions', text: 'You have never lost an argument so completely, or so high up.', training: 10, health: -3 } ] },
    { id: 'fly-sleep', age: [6, 80], weight: 2, when: has('flight'), text: 'You wake up and find that you have been sleep-flying. You are on top of the cathedral, in pyjamas, holding a weathercock.', choices: [
      { pick: 'Fly home before sunrise', check: 'power', win: { text: 'Only a milkman sees you. He raises his hat.', secret: -3, training: 18, happiness: 7 }, lose: { text: 'You clip a bell. It rings thirteen. The whole city gets up early and annoyed.', secret: -16, health: -4 } },
      { pick: 'Wait to be rescued', text: 'The fire brigade gets you down. You say you climbed. They look at your slippers.', secret: -10, happiness: 2 },
      { pick: 'Tie yourself to the bed from now on', text: 'You wake up on top of the cathedral, in bed.', secret: -8, happiness: 8, moment: 'Slept on a cathedral roof, in my own bed.' } ] },
    { id: 'str-handshake', age: [8, 85], weight: 2, when: has('strength'), text: 'An important person holds out their hand for you to shake. They have a famously firm grip, and they are smiling about it.', choices: [
      { pick: 'Shake it very gently', check: 'power', win: { text: 'You match them exactly. They tell everyone you are "solid".', training: 15, happiness: 6 }, lose: { text: 'There is a sound like someone sitting on crisps.', secret: -14, karma: -4 } },
      { pick: 'Offer a high five', text: 'They land in a flower bed. "Wonderful energy," they croak.', secret: -9, happiness: 9 },
      { pick: 'Wave', text: 'Your wave closes a door across the street. Nobody connects the two.', secret: -2, smarts: 2 } ] },
    { id: 'str-bus', age: [7, 80], weight: 2, when: has('strength'), text: 'A bus is hanging over the edge of a bridge, creaking. There are 30 people aboard, and nobody else is near enough.', choices: [
      { pick: 'Pull it back', check: 'power', win: { text: 'It comes, inch by inch. Thirty people see your face, and all thirty promise.', training: 28, karma: 14, secret: -8, rep: 12, happiness: 11, moment: 'Pulled a bus back from the edge.' }, lose: { text: 'You hold it just long enough for everyone to climb out, then you and the bus go for a swim.', karma: 14, health: -15, training: 25, rep: 8, cause: 'holding up a bus until everyone was off it' } },
      { pick: 'Hold it from below, out of sight', text: 'They call it the miracle of the bridge. There is a plaque, and it thanks the engineers.', karma: 12, training: 20, secret: -2 },
      { pick: 'Run for help', text: 'Help comes in time, just. You do not sleep much that week.', happiness: -6, karma: 2 } ] },
    { id: 'spd-toast', age: [5, 85], weight: 2, when: has('speed'), text: 'You run home so fast that you arrive before you left. There is another you in the kitchen, making toast.', choices: [
      { pick: 'Share the toast', text: 'You like the same jam. It is the easiest conversation of your life.', happiness: 12, training: 15, moment: 'Had toast with myself.' },
      { pick: 'Race yourself', check: 'power', win: { text: 'You win. You also lose. You are both very gracious.', training: 30, fitness: 4 }, lose: { text: 'You collide at the corner, and there is one of you again. You have two sets of bruises.', health: -7, training: 15 } },
      { pick: 'Ask the other you for advice', text: '"Buy a better umbrella," says the other you, darkly.', smarts: 4 } ] },
    { id: 'spd-photo', age: [8, 80], weight: 2, when: has('speed'), text: 'A speed camera has photographed you doing 140. You were on foot. The fine is addressed to "Whoever This Is".', choices: [
      { pick: 'Pay it in cash, anonymously', text: 'The clerk sees a gust of wind leave $90 and exact change.', money: -90, karma: 3, secret: 2 },
      { pick: 'Go back and wave this time', check: 'power', win: { text: 'It is a lovely photo. It ends up on a calendar.', secret: -7, happiness: 10, training: 12 }, lose: { text: 'You run into the camera. It gets your good side.', health: -6, secret: -12 } },
      { pick: 'Steal the camera', text: 'It is in your garden now, photographing hedgehogs. None are speeding.', karma: -4, happiness: 6 } ] },
    { id: 'inv-forgot', age: [6, 85], weight: 2, when: has('invisibility'), text: 'You have been invisible for three days and have forgotten how to stop. Nobody has noticed. That is the part that stings.', choices: [
      { pick: 'Paint yourself blue', text: 'Now everyone notices. Then they notice the blue. It takes a month to come off.', secret: -12, looks: -3, happiness: 7 },
      { pick: 'Concentrate', check: 'power', win: { text: 'You come back a bit at a time, like a photograph. You feel more solid than you have in years.', training: 28, happiness: 8 }, lose: { text: 'Your left arm returns. It is a start.', training: 14, happiness: -3 } },
      { pick: 'Write notes to someone you love', text: 'They write back, "I set a place for you every night." You reappear on the spot.', happiness: 13, karma: 3 } ] },
    { id: 'inv-overhear', age: [9, 85], weight: 2, when: has('invisibility'), text: 'While you are invisible, you hear two people talking about you.', choices: [
      { pick: 'Stay and listen', check: 'karma', win: { text: 'They are planning a party for you. You practise your surprised face for a week.', happiness: 13 }, lose: { text: 'They do an impression of you. It is extremely accurate.', happiness: -8, smarts: 2 } },
      { pick: 'Walk away', text: 'You will never know. It takes real strength, and you do not even have that power.', karma: 7 },
      { pick: 'Move the furniture very slowly', text: 'They leave the country. You feel you made your point.', karma: -4, happiness: 8, secret: -4 } ] },
    { id: 'mind-song', age: [6, 85], weight: 2, when: has('mind'), text: 'Someone on your street has a song stuck in their head. So now it is stuck in yours. It has been nine days.', choices: [
      { pick: 'Find them and sing the ending', text: 'It is a retired sailor. He weeps with relief. You both have a very quiet lunch.', karma: 6, happiness: 8, training: 12 },
      { pick: 'Learn to shut it out', check: 'power', win: { text: 'You build a door in your mind, and close it. The silence is like cold water.', training: 32, happiness: 6 }, lose: { text: 'You build a door. The song has a key.', training: 12, happiness: -5 } },
      { pick: 'Think a worse song back', text: 'By evening the whole street has it. There are complaints to the council.', karma: -5, secret: -5, happiness: 5 } ] },
    { id: 'mind-dog', age: [5, 85], weight: 2, when: has('mind'), text: 'You read a dog\'s mind for the first time. It is mostly the word "YOU" and a kind of golden light.', choices: [
      { pick: 'Stay in there for a while', text: 'You come out an hour later, muddy, and at peace with everyone who has ever wronged you.', happiness: 15, karma: 5, moment: 'Read a dog\'s mind. It was all good news.' },
      { pick: 'Try a cat next', check: 'power', win: { text: 'The cat has been expecting you. "Tell no one what you see here," it thinks.', training: 25, smarts: 5 }, lose: { text: 'The cat reads yours instead. It looks sorry for you.', happiness: -3, training: 12 } },
      { pick: 'Ask what it saw in the garden', text: 'You solve a four-year-old burglary. The dog gets a medal, and eats it.', karma: 6, money: 500 } ] },
    { id: 'heal-line', age: [8, 85], weight: 2, when: has('healing'), text: 'Word has got out, just a little. There are nine people outside your door, coughing politely.', choices: [
      { pick: 'Heal every one of them', check: 'power', win: { text: 'The last one is only there for the company. You heal that too.', karma: 16, training: 28, secret: -8, health: -4, happiness: 8 }, lose: { text: 'You manage six, then fall asleep on the seventh. The seventh fetches you a blanket.', karma: 12, health: -12, secret: -10, training: 18 } },
      { pick: 'Say you sell herbal tea', text: 'You put a little of it in the tea. They leave singing.', karma: 9, money: 120, secret: 4, training: 10 },
      { pick: 'Pretend to be out', text: 'You sit in the dark, listening to them cough. It is a long evening.', karma: -8, happiness: -5, secret: 3 } ] },
    { id: 'heal-plant', age: [4, 85], weight: 2, when: has('healing'), text: 'You touch a dead houseplant and it comes back. It keeps coming. It is now in the hall and asking for more hall.', choices: [
      { pick: 'Let it grow', text: 'You live in a jungle now. A small, rare frog moves in, and pays rent in ambience.', happiness: 12, secret: -7, moment: 'Accidentally grew a jungle indoors.' },
      { pick: 'Talk it down', check: 'power', win: { text: 'You ask it nicely, with your hands. It shrinks to a sensible fern.', training: 26, smarts: 2 }, lose: { text: 'It mistakes this for encouragement. You lose the bathroom.', training: 12, money: -300 } },
      { pick: 'Give away cuttings', text: 'Every windowsill in town is green, and nobody has had a cold since.', karma: 11, secret: -5 } ] },
    { id: 'rew-spill', age: [5, 85], weight: 2, when: has('rewind'), text: 'You rewind ten seconds to catch a falling cup. You catch it. The cup looks at you as if it remembers.', choices: [
      { pick: 'Do it again, for practice', check: 'power', win: { text: 'You catch it 60 times. You could do it blindfolded. You do it blindfolded.', training: 30, fitness: 2 }, lose: { text: 'You lose count. Is this the 41st time, or have you not started yet?', training: 15, health: -3 } },
      { pick: 'Let it fall', text: 'It breaks. You sweep it up. There is something restful about a thing being over.', happiness: 7, karma: 3 },
      { pick: 'Apologise to the cup', text: 'You keep it on a high shelf, on a cushion. You never drink from it again.', happiness: 5 } ] },
    { id: 'rew-goodbye', age: [16, 90], weight: 2, when: has('rewind'), text: 'You find yourself replaying the same afternoon. It is sunny. Everyone you love is there. You have done it 11 times now.', choices: [
      { pick: 'One more time', text: 'You notice something new: somebody was humming. You carry the tune for the rest of your life.', happiness: 13, health: -4, training: 15 },
      { pick: 'Let the evening come', text: 'The light goes gold, then blue. It turns out that the evening was the best part.', happiness: 15, karma: 6, moment: 'Let a perfect afternoon end.' },
      { pick: 'Tell someone what you are doing', text: '"I know," they say. "You keep smiling before the jokes." They squeeze your hand.', happiness: 12, secret: -5 } ] },
    { id: 'ele-bath', age: [4, 85], weight: 2, when: has('elements'), text: 'You have a bad dream, and your bedroom has weather. There is a small cloud over the wardrobe, and it looks sorry.', choices: [
      { pick: 'Keep the cloud', text: 'You call it Neville. It rains when you are sad, so you never have to say so.', happiness: 13, secret: -5, moment: 'Adopted a cloud called Neville.' },
      { pick: 'Calm it down', check: 'power', win: { text: 'You breathe out. It breathes out. The ceiling clears, and there are stars on it.', training: 30, happiness: 7 }, lose: { text: 'It hails. In the wardrobe. For an hour.', training: 14, money: -150 } },
      { pick: 'Open a window', text: 'It drifts out and joins some bigger clouds. You feel strangely proud.', karma: 4, happiness: 6 } ] },
    { id: 'ele-argue', age: [10, 85], weight: 2, when: has('elements'), text: 'You are losing an argument, and the ground has started to tremble, just slightly, in time with your foot.', choices: [
      { pick: 'Take a deep breath', check: 'power', win: { text: 'It stops. You lose the argument, and keep the building.', training: 28, karma: 4 }, lose: { text: 'You breathe in. So does the room. All the curtains now point at you.', secret: -13, training: 14 } },
      { pick: 'Let it rumble', text: 'They agree with you. Everyone agrees with you. It does not feel as good as you hoped.', karma: -7, secret: -10, happiness: 2 },
      { pick: 'Blame a passing lorry', text: 'It is a pedestrian zone. They give you a long look, and the last biscuit.', secret: -4, happiness: 5 } ] },

    // ---------- powers and ordinary life ----------
    { id: 'pow-show-tell', age: [5, 9], weight: 3, when: any(l => !!l.school), text: 'It is show and tell. The kid before you brought a hamster. You could end that hamster\'s career.', choices: [
      { pick: 'Show your power', text: 'There is a silence, then a riot of joy. The teacher files it under "Imagination".', secret: -18, happiness: 14, moment: 'Won show and tell for ever.' },
      { pick: 'Show a nice stone', text: 'You give a good, solid talk about the stone. You feel the power hum in your pocket like a second stone.', secret: 4, smarts: 3 },
      { pick: 'Use it to help the hamster escape', check: 'power', win: { text: 'The hamster gets away clean. It salutes from the vent.', training: 22, karma: 4, happiness: 8 }, lose: { text: 'The hamster is found in the headteacher\'s hat, with the headteacher.', secret: -9, happiness: 4 } } ] },
    { id: 'pow-tooth', age: [5, 11], weight: 2, when: any(), text: 'You use your power to catch the tooth fairy. It is a man called Derek. He begs you not to tell.', choices: [
      { pick: 'Keep his secret', text: 'He keeps yours. You shake on it. There is $5 under your pillow every week from then on.', money: 60, karma: 5, happiness: 8, secret: 5 },
      { pick: 'Ask to help', text: 'You do a night shift together. You never forget how many children sleep with one sock on.', training: 20, happiness: 12, moment: 'Did a night shift with the tooth fairy.' },
      { pick: 'Demand a rate rise', text: 'Teeth are now worth $8 across the region. You are a quiet legend of industry.', money: 40, smarts: 3 } ] },
    { id: 'pow-coach', age: [13, 17], weight: 2, when: any(l => !!l.school), text: 'The school coach has worked out that something is different about you. "One match," he whispers. "The other team has a horse."', choices: [
      { pick: 'Play, using your power', check: 'power', win: { text: 'You win 94 to nil. The horse asks to transfer.', training: 20, secret: -12, happiness: 12, karma: -4 }, lose: { text: 'You win, but the goalposts are now in another county.', secret: -18, happiness: 5 } },
      { pick: 'Play without it', check: 'fitness', win: { text: 'You score once, properly, with your ordinary foot. It feels better than flying ever could.', fitness: 5, happiness: 13, karma: 5, moment: 'Scored a goal the ordinary way.' }, lose: { text: 'You are beaten by the horse, fairly. It is a great horse.', fitness: 4, happiness: 3 } },
      { pick: 'Say no', text: 'The coach nods, and wipes your name off a whiteboard marked "HOPE".', secret: 5, happiness: -2 } ] },
    { id: 'pow-friend-knows', age: [10, 80], weight: 2, cast: 'friend', when: any(l => !l.power.exposed), text: '{who} looks at you for a long time. "I am going to say one thing," says {who}, "and then we never have to speak of it. The barn."', choices: [
      { pick: 'Tell {who} everything', text: '{who} listens to all of it, then asks if you want chips. You have never felt so light, or so known.', bond: 30, happiness: 13, secret: -4, moment: 'Told {who} my secret.' },
      { pick: 'Say, "What barn?"', text: '{who} nods. "Exactly," says {who}, and covers for you for the rest of your life.', bond: 12, secret: 10 },
      { pick: 'Laugh too loudly', text: 'It goes on for a full minute. {who} buys you a coffee and says nothing.', bond: -4, secret: -5 } ] },
    { id: 'pow-partner-knows', age: [18, 90], weight: 2, cast: ['partner', 'spouse'], when: any(l => !l.power.exposed), text: '{who} has found your secret drawer. It has two passports, a singed glove and a map of the sewers.', choices: [
      { pick: 'Show {who} what you can do', check: 'power', win: { text: 'You do the most beautiful thing you know how to do. {who} cries, then asks if you can also do the gutters.', bond: 30, happiness: 14, secret: -3 }, lose: { text: 'You knock down a wall. "We needed the light," says {who}, after a while.', bond: 14, money: -900, secret: -6 } },
      { pick: 'Say you are planning a surprise', text: 'You now have to plan a surprise. It has to involve a sewer. {who} loves it.', bond: 6, karma: -4, happiness: 7 },
      { pick: 'Claim it is an affair', text: 'This is, by some distance, the worst possible answer.', bond: -35, happiness: -9, secret: 6 } ] },
    { id: 'pow-doctor', age: [12, 90], weight: 2, when: any(), text: 'At a check-up, the doctor puts a stethoscope to your chest and hears an orchestra.', choices: [
      { pick: 'Ask which piece', text: '"It is the bit just before the drums," she says, and writes nothing down.', happiness: 9, health: 3 },
      { pick: 'Let her study you', text: 'You learn a great deal about your power, and about how cold a stethoscope can be.', training: 35, secret: -10 },
      { pick: 'Swap the results', check: 'power', win: { text: 'According to your file, you are a very healthy donkey.', secret: 10, training: 12 }, lose: { text: 'You swap them with the doctor\'s. She takes the week off, worried.', karma: -5, secret: -5 } } ] },
    { id: 'pow-kid-shows', age: [22, 75], weight: 2, cast: 'child', castWhen: p => p.age >= 2 && p.age <= 14, when: any(), text: 'You walk into the kitchen. {who} is asleep on the ceiling.', choices: [
      { pick: 'Tell {who} about the family secret', text: 'You talk until late. "Is it scary?" asks {who}. "Yes," you say. "Shall I hold your hand?"', bond: 25, happiness: 14, karma: 4, moment: 'Told {who} about the family secret.' },
      { pick: 'Start training together', text: 'You buy two helmets. You only needed one. The other is for the cat.', bond: 18, training: 25, fitness: 2 },
      { pick: 'Say it was a dream', text: '{who} looks at the footprints on the ceiling, and then at you.', bond: -12, karma: -4 } ] },
    { id: 'pow-scientist', age: [16, 85], weight: 2, when: any(), text: 'A woman in a white coat offers you $15,000 for a week in her laboratory. Her badge says "Definitely Normal Research".', choices: [
      { pick: 'Take the money', check: 'power', win: { text: 'You break every machine she owns, by being measured. She is overjoyed.', money: 15000, training: 30, secret: -14 }, lose: { text: 'You leave with the money, a headache and a barcode.', money: 15000, health: -12, secret: -22 } },
      { pick: 'Decline', text: 'She gives you her card. It dissolves. That tells you everything you need to know.', smarts: 3, secret: 4 },
      { pick: 'Ask if she can take it away', text: 'She looks at you kindly. "Are you sure?" You think about it for a week. When you go back, the building is a car wash.', happiness: 3, karma: 3 } ] },
    { id: 'pow-cure', age: [20, 90], weight: 0.6, when: any(l => l.power.path === 'hidden' || l.power.exposed), text: 'You find the machine that could make you ordinary. It has one button, and someone has stuck a smiley face on it.', choices: [
      { pick: 'Press it', text: 'It is very quiet inside you now. You walk home in the rain and get wet, like anyone. It is lovely, and you cry a bit.', losePower: true, happiness: 12, karma: 4, moment: 'Gave up my power and walked home in the rain.' },
      { pick: 'Break it', check: 'power', win: { text: 'You are who you are. The smiley face lands at your feet, still smiling.', training: 30, happiness: 10 }, lose: { text: 'It breaks you first, but only slightly.', health: -9, training: 15 } },
      { pick: 'Take the sticker', text: 'It goes on your fridge. Somehow that settles the question.', happiness: 8 } ] },
    { id: 'pow-museum', age: [40, 100], weight: 2, when: any(), text: 'There is a museum of superpowers now. In the corner is an exhibit called "Unexplained", and all of it is you.', choices: [
      { pick: 'Correct the labels at night', text: 'Visitors now learn that the crater was "an accident, and I am sorry about the bandstand".', secret: -7, karma: 6, happiness: 10 },
      { pick: 'Take a guided tour', text: 'The guide says that whoever it was must have been lonely. You buy her a coffee.', happiness: 8, karma: 3, training: 10 },
      { pick: 'Donate your old glove', text: 'You post it, with no note. It gets its own case and a small, warm light.', rep: 10, happiness: 9, secret: -4 } ] },

    // ---------- allies, enemies and family ----------
    { id: 'sup-meet-ally', age: [13, 80], weight: 3, repeat: 12, when: any(l => l.power.path && room('ally')(l)), text: 'Someone else is already on your favourite rooftop. They have a costume, a flask and a spare cup.', choices: [
      { pick: 'Accept the tea', text: 'It is {who}. You talk about capes, knees and loneliness until the birds start. You will be friends for a long time.', meet: 'ally', bond: 15, happiness: 11, moment: 'Met {who} on a rooftop.' },
      { pick: 'Challenge them to a race home', check: 'power', win: { text: 'You win by a chimney. {who} demands a rematch every week for ever.', meet: 'ally', training: 20, happiness: 10 }, lose: { text: 'You end up in a skip. {who} jumps in too, so that you do not feel bad.', meet: 'ally', bond: 10, training: 12, happiness: 7 } },
      { pick: 'Find another roof', text: 'It has pigeons, and no tea.', happiness: -3 } ] },
    { id: 'sup-meet-nemesis', age: [13, 80], weight: 3, repeat: 9, when: any(l => ['hero', 'villain'].includes(l.power.path) && room('nemesis')(l)), text: 'A calling card is pinned to your front door with a dart. It says, "FINALLY. SOMEONE WORTH THE TROUBLE."', choices: [
      { pick: 'Answer the challenge', check: 'power', win: { text: 'You fight across eleven rooftops and a wedding. {who} escapes, bowing. You have a nemesis.', meet: 'nemesis', rep: 14, training: 20, happiness: 7, moment: 'Fought {who} for the first time.' }, lose: { text: '{who} ties you to a weathervane and leaves you a sandwich. You have a nemesis.', meet: 'nemesis', rep: -4, health: -9, training: 12 } },
      { pick: 'Send a card back', text: 'It says, "WHO IS THIS?" It drives {who} completely mad. You have a nemesis.', meet: 'nemesis', rep: 6, happiness: 9 },
      { pick: 'Throw it away', text: 'The next one is bigger. The one after that is a billboard.', secret: -8 } ] },
    { id: 'sup-ally-love', age: [18, 70], weight: 3, cast: 'ally', castWhen: canLove, when: any(l => l.into !== 'none' && !OL.has(l, 'partner', 'spouse')), text: 'After a long night, {who} takes the mask off for the first time. "I thought you should know," says {who}, "who has been saving you a seat."', choices: [
      { pick: 'Take yours off too', text: 'Neither of you says anything for a while. The city hums below. You hold hands, very carefully, in case of powers.', becomes: 'partner', bond: 25, happiness: 16, secret: -3, moment: 'Took my mask off for {who}.' },
      { pick: 'Say you would rather stay friends', text: '{who} laughs, and hands you the flask. It is all right. It really is.', bond: 5, karma: 3 },
      { pick: 'Be called away by an alarm', text: 'It is a car alarm. You both know it is a car alarm.', bond: -8, happiness: -4 } ] },
    { id: 'sup-family', age: [16, 80], weight: 1.5, cast: 'nemesis', when: any(), text: 'You finally pull off {who}\'s mask. You know that nose. You see it every morning in the mirror.', choices: [
      { pick: '"We are family?"', text: 'It is a long story, with a swapped cradle and a circus in it. {who} comes to dinner, and brings a pudding. You have a new sibling.', becomes: 'sibling', bond: 45, happiness: 13, karma: 6, moment: 'Found out that {who} was my long-lost sibling.' },
      { pick: 'Put the mask back on', text: '"We never speak of this," you say together, in the same voice.', bond: 15, happiness: -3 },
      { pick: 'Ask for a blood test', text: 'It is positive. {who} is now the most annoying kind of enemy: one you buy birthday cards for.', bond: 20, smarts: 2 } ] },
    { id: 'sup-betrayal', age: [15, 80], cast: 'ally', when: any(), text: '{who} has not answered your signal for weeks. Then you see a photo: {who}, shaking hands with your worst enemies.', choices: [
      { pick: 'Trust {who}', check: 'karma', win: { text: '{who} was undercover the whole time, and comes home with a list of names and a tan. "You knew," says {who}. You did.', bond: 30, rep: 12, happiness: 10 }, lose: { text: '{who} had sold your secrets for a hovercraft. It is, annoyingly, a lovely hovercraft.', becomes: 'nemesis', bond: -50, secret: -20, happiness: -11 } },
      { pick: 'Confront {who}', check: 'power', win: { text: 'You win the fight, and then the argument. {who} comes back, ashamed, with biscuits.', bond: 10, training: 20 }, lose: { text: 'It is a terrible fight. You both say things about each other\'s capes.', becomes: 'nemesis', bond: -40, health: -9 } },
      { pick: 'Change all your codes', text: 'You spend a whole weekend renaming your secret base. It is now called "Shed 2".', secret: 12, bond: -10 } ] },
    { id: 'sup-gala', age: [21, 90], cast: ['ally', 'nemesis'], when: any(), text: 'You are at a charity dinner in ordinary clothes. So is {who}. You recognise each other by the way you both check the exits.', choices: [
      { pick: 'Dance', text: 'You move round the floor like two storms being careful. {who} leads. Neither of you mentions Tuesday.', bond: 18, happiness: 11 },
      { pick: 'Swap place cards to annoy {who}', text: '{who} spends the evening between a dentist and a man who breeds slugs.', bond: -5, happiness: 9, karma: -2 },
      { pick: 'Quietly stop a robbery together', check: 'power', win: { text: 'Between the soup and the fish, you and {who} foil nine thieves. Nobody looks up.', bond: 22, rep: 9, karma: 6, training: 15 }, lose: { text: 'You stop it, but the soufflé does not make it.', bond: 12, secret: -12 } } ] },
  ]);
})();
