// Ages 13 to 17. Romance here stays light, innocent and between people of the same age.
OL.addEvents('teen', [
  { id: 'butterflies', followUp: true, text: 'Someone smiled at you today and your stomach did a small cartwheel. If you ever fall for somebody, who might it be?', choices: [
    { pick: 'A girl', text: 'Noted, in very small writing, on the last page of your diary.', into: 'f' },
    { pick: 'A boy', text: 'Noted, in very small writing, on the last page of your diary.', into: 'm' },
    { pick: 'Could be anyone', text: 'It is a big world with a lot of good smiles in it.', into: 'any' },
    { pick: 'Nobody, thanks', text: 'You have a full life and several ongoing projects.', into: 'none' } ] },
  { id: 'teen-crush', age: [14, 16], weight: 3, when: l => l.into && l.into !== 'none' && !OL.has(l, 'crush'), text: 'Somebody in your year laughs at your joke. It was not even one of your good ones.', choices: [
    { pick: 'Tell a better joke', check: 'smarts', win: { text: '{who} snorts juice onto a textbook. You are floating.', meet: 'crush', happiness: 9, later: { id: 'crush-reunion', years: [8, 14] } }, lose: { text: 'You forget the ending. {who} finishes it for you. It is better that way.', meet: 'crush', happiness: 6, later: { id: 'crush-reunion', years: [8, 14] } } },
    { pick: 'Offer to share your chips', text: '{who} takes the big one. You let it happen. This is what songs are about.', meet: 'crush', happiness: 7, karma: 2, later: { id: 'crush-reunion', years: [8, 14] } },
    { pick: 'Panic and leave', text: 'You walk into a cupboard and stay there until the bell.', happiness: -2 } ] },
  { id: 'teen-dance', age: [14, 17], cast: 'crush', text: 'The school dance is on Friday. {who} is standing near you, looking at the poster very hard.', choices: [
    { pick: 'Ask {who} to go', check: 'looks', win: { text: 'You dance badly, together, for three hours. You hold hands for one whole song.', happiness: 12, bond: 15, moment: 'Danced badly with {who}.' }, lose: { text: '{who} already has plans, but saves you a dance. It is a good dance.', happiness: 3, bond: 5 } },
    { pick: 'Go with a big group', text: 'Nine of you form a circle and refuse to leave it. {who} is in the circle. It counts.', happiness: 7, bond: 6 },
    { pick: 'Volunteer to run the snack table', text: '{who} visits the snack table eleven times.', happiness: 5, karma: 3, bond: 8 } ] },
  { id: 'crush-reunion', followUp: true, cast: 'crush', when: l => l.age >= 21 && !OL.has(l, 'partner', 'spouse'), text: 'You are both adults now, in the same queue, holding the same brand of soup. It is {who}, from school.', choices: [
    { pick: 'Ask {who} to dinner', chance: 70, win: { text: 'You talk until the restaurant puts the chairs up. Then you talk on the pavement. You are a couple by spring.', becomes: 'partner', bond: 25, happiness: 12, moment: 'Found {who} again in a soup queue.' }, lose: { text: '{who} is moving abroad on Monday. You split the soup and wish each other well.', happiness: -2, becomes: 'friend' } },
    { pick: 'Catch up as friends', text: 'You trade numbers and, against all odds, actually call.', becomes: 'friend', bond: 10, happiness: 5 },
    { pick: 'Hide behind the soup', text: 'It is a small tin. {who} sees you. You both agree never to speak of it.', happiness: -3 } ] },
  { id: 'teen-band', age: [13, 17], text: 'Your friends are starting a band called "Wet Cardigan". They need one more member.', choices: [
    { pick: 'Play drums', text: 'You are loud and mostly on time. The neighbours learn your name.', happiness: 7, fitness: 3, flags: 'band', later: { id: 'band-cult', years: [12, 22] } },
    { pick: 'Be the manager', text: 'You book two weddings and a dog show. You take 15 percent.', money: 140, smarts: 4, later: { id: 'band-cult', years: [12, 22] } },
    { pick: 'Say no', text: 'They replace you with a drum machine, and it gets a girlfriend.', happiness: -3 } ] },
  { id: 'band-cult', followUp: true, text: 'Your teenage band\'s only recording has become huge in one Norwegian fishing village. They would like you to come and play.', choices: [
    { pick: 'Go', text: 'Four hundred people in raincoats know every word. You do not know every word.', happiness: 14, moment: 'Played a sold-out harbour in Norway.' },
    { pick: 'Sell the rights', text: 'The song is now the jingle for a brand of herring. It pays well and follows you everywhere.', money: 6000, happiness: -2 },
    { pick: 'Deny everything', text: 'They respect your mystery. The legend doubles.', looks: 3, happiness: 3 } ] },
  { id: 'teen-exam', age: [15, 17], text: 'The big exam is tomorrow. You have revised one page. It was the contents page.', choices: [
    { pick: 'Study all night', check: 'smarts', win: { text: 'It all clicks at 4 a.m. You write until your hand cramps, and you ace it.', smarts: 8, health: -2, happiness: 5 }, lose: { text: 'You fall asleep in the exam and drool on a correct answer, erasing it.', health: -3, smarts: 2, happiness: -5 } },
    { pick: 'Sleep and trust yourself', text: 'You get a very respectable mark and the only clear skin in the room.', health: 3, looks: 2, smarts: 1 },
    { pick: 'Write answers on your arm', chance: 45, win: { text: 'You pass. You also learn that sweat is a solvent, but just in time.', karma: -7, smarts: 1 }, lose: { text: 'It is a warm day. You hand in a blue arm and a blank page.', karma: -7, happiness: -8 } } ] },
  { id: 'teen-driving', age: [17, 17], weight: 3, text: 'It is your driving test. The examiner has a clipboard and a haunted look.', choices: [
    { pick: 'Drive calmly', check: 'smarts', win: { text: 'You pass. The examiner exhales for the first time since Tuesday.', happiness: 9, flags: 'license', moment: 'Passed a driving test.' }, lose: { text: 'You fail. The cone is pressing charges.', happiness: -5 } },
    { pick: 'Compliment the clipboard', text: 'It was his father\'s clipboard. He passes you through tears. You never even left the car park.', happiness: 7, flags: 'license', karma: 1 },
    { pick: 'Request a bus', text: 'You are not ready to drive. You are ready to be honest.', karma: 4 } ] },
  { id: 'teen-party', age: [15, 17], text: 'There is a party at a house with no parents and one very expensive vase.', choices: [
    { pick: 'Guard the vase all night', text: 'You miss everything. The vase lives. Its owner sends you a fruit basket.', karma: 7, happiness: -1, health: 1 },
    { pick: 'Dance near the vase', check: 'fitness', win: { text: 'You catch it on the way down, mid-spin. People chant your name.', fitness: 3, happiness: 10, looks: 3, moment: 'Caught a falling vase mid-spin.' }, lose: { text: 'It is now many small, expensive vases.', money: -120, happiness: -6, karma: -2 } },
    { pick: 'Stay home', text: 'You make toast at midnight and feel oddly powerful.', happiness: 3, health: 2 } ] },
  { id: 'teen-graffiti', age: [14, 17], text: 'Somebody left a spray can by the big blank wall behind the station.', choices: [
    { pick: 'Paint a mural', check: 'smarts', win: { text: 'It is a whale wearing a hat. The town votes to keep it.', happiness: 9, karma: 2, moment: 'Painted the station whale.', later: { id: 'whale-tour', years: [15, 30] } }, lose: { text: 'It is meant to be a whale. The paper calls it "Threatening Aubergine".', happiness: 1, karma: -3 } },
    { pick: 'Write something rude', text: 'You spell it wrong. This haunts you more than the guilt does.', karma: -7, happiness: 2 },
    { pick: 'Put the can in a bin', text: 'The wall stays blank. It looks a little disappointed.', karma: 3 } ] },
  { id: 'whale-tour', followUp: true, text: 'The whale you painted as a teenager is now in guidebooks. A tour guide is explaining, wrongly, what it means.', choices: [
    { pick: 'Correct the guide', text: 'Nobody believes you. Then you draw the hat from memory, and the group goes silent.', happiness: 8, looks: 2 },
    { pick: 'Listen quietly', text: '"The artist was clearly in mourning," says the guide. You were 15 and had found a can.', happiness: 7, smarts: 2 },
    { pick: 'Sell whale mugs', text: 'You make $2,200. The whale\'s expression seems to change.', money: 2200, karma: -3 } ] },
  { id: 'teen-gym', age: [14, 17], text: 'You decide to get fit. The school gym has one working machine, and nobody knows what it is for.', choices: [
    { pick: 'Use it daily', text: 'You develop one enormous muscle. Doctors are not sure which.', fitness: 9, health: 3 },
    { pick: 'Run with the cross-country team', text: 'You are always lost, but you are lost quickly.', fitness: 7, happiness: 3 },
    { pick: 'Watch videos about it', text: 'You now know a great deal about knees.', smarts: 3 } ] },
  { id: 'teen-rival', age: [13, 17], cast: 'rival', text: '{who} is running for class president with the slogan "At Least I\'m Not {name}".', choices: [
    { pick: 'Run against {who}', check: 'looks', win: { text: 'You win in a landslide. Your one policy is longer benches.', bond: -15, happiness: 9, flags: 'president', moment: 'Beat {who} in a school election.' }, lose: { text: 'You lose by two votes. One of them was yours. You ticked the wrong box.', bond: -5, happiness: -6 } },
    { pick: 'Write {who} a better slogan', text: '{who} wins with your words and hates how good they are. Something thaws.', bond: 25, karma: 6, smarts: 3 },
    { pick: 'Vote for the class snail', text: 'The snail comes second. {who} never recovers.', bond: -10, happiness: 6 } ] },
  { id: 'teen-job', age: [15, 17], text: 'The local mini golf course needs someone to live inside the windmill on weekends.', choices: [
    { pick: 'Take the job', text: 'You turn the blades by hand and learn every family\'s secrets. $600, cash.', money: 600, fitness: 4, smarts: 2 },
    { pick: 'Unionise the windmill', text: 'There is only you, but you win a stool and a kettle.', money: 450, karma: 5, smarts: 4 },
    { pick: 'Say no', text: 'You keep your weekends. The windmill stands still.', happiness: 3 } ] },
  { id: 'teen-secret', age: [13, 17], cast: 'friend', text: '{who} tells you a secret and then says, "You are the only person who knows."', choices: [
    { pick: 'Take it to the grave', text: 'You say nothing to anyone, ever. {who} can tell.', bond: 20, karma: 6, later: { id: 'secret-kept', years: [15, 28] } },
    { pick: 'Tell just one person', text: 'By lunch, a teacher you have never met says, "Is it true?"', bond: -35, karma: -9, happiness: -5 },
    { pick: 'Offer a secret back', text: 'You trade. You both walk home lighter.', bond: 15, happiness: 5 } ] },
  { id: 'secret-kept', followUp: true, cast: 'friend', text: '{who} raises a glass at a dinner. "I told {name} something when we were kids. {name} never told a soul." People are looking at you.', choices: [
    { pick: 'Smile and say nothing', text: 'The table erupts. You still do not say it. You will never say it.', bond: 20, happiness: 9, karma: 4, moment: 'Kept a secret for {who}.' },
    { pick: 'Ask, "What secret?"', text: '{who} laughs so hard that dessert has to wait. You genuinely forgot.', bond: 10, happiness: 7 } ] },
]);
