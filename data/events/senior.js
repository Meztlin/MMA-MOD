// Ages 65 and over.
OL.addEvents('senior', [
  { id: 'old-memoir', age: [65, 95], text: 'A publisher wants your memoirs. They suggest "more explosions".', choices: [
    { pick: 'Tell the truth', text: 'It sells modestly. One stranger writes to say it changed her year.', karma: 6, happiness: 9, money: 900, moment: 'Published an honest memoir.' },
    { pick: 'Add explosions', text: 'It is a bestseller. Your childhood now contains a submarine.', money: 9000, karma: -5, happiness: 5 },
    { pick: 'Write only about lunch', text: 'It is 600 pages long. Critics call it "nourishing".', happiness: 8, smarts: 3 } ] },
  { id: 'old-bowls', age: [65, 88], text: 'The lawn bowls club is feared in three counties. They have asked to see your wrist.', choices: [
    { pick: 'Join', text: 'You are issued a blazer and an enemy (the next club over).', fitness: 6, happiness: 8 },
    { pick: 'Join as a spy for the other club', text: 'You are a double agent for six months. Then you make too many friends to continue.', smarts: 4, karma: -3, happiness: 9, moment: 'Was a double agent in lawn bowls.' },
    { pick: 'Keep your wrist to yourself', text: 'They nod. "Wise," says the captain. "It would have changed you."', health: 1 } ] },
  { id: 'old-tech', age: [65, 100], text: 'Your new phone is talking to you. It wants to know if you would like to be reminded to stand up.', choices: [
    { pick: 'Argue with it', text: 'You win. It now asks you before it does anything.', happiness: 6, smarts: 2 },
    { pick: 'Do what it says', text: 'You stand up 14 times a day and have never felt better, or more managed.', health: 6, fitness: 5 },
    { pick: 'Give it to a grandchild-aged neighbour', text: 'It comes back with 40 games and a photo of the neighbour\'s foot.', karma: 4 } ] },
  { id: 'old-bench', age: [68, 100], text: 'Someone is sitting on your bench. It is not legally your bench.', choices: [
    { pick: 'Sit down too', text: 'By autumn you have a whole bench of people. You bring a flask.', meet: 'friend', happiness: 9, karma: 4 },
    { pick: 'Stand and look meaningful', text: 'They last eleven minutes. You have still got it.', happiness: 4, karma: -2 },
    { pick: 'Apply for it to be your bench', cost: 200, text: 'There is a small plaque now. It reads "Occupied".', happiness: 8, moment: 'Became the legal owner of a bench.' } ] },
  { id: 'old-fall', age: [68, 105], weight: 2, repeat: 9, text: 'The path is icy. The shop is open. You are out of biscuits.', choices: [
    { pick: 'Go anyway', check: 'fitness', win: { text: 'You cross like a cautious heron. The biscuits taste of victory.', happiness: 5, fitness: 2 }, lose: { text: 'You go down slowly enough to have a thought on the way. The thought is "biscuits".', health: -16, cause: 'on a noble quest for biscuits' } },
    { pick: 'Ask a neighbour', text: 'The neighbour brings three kinds and stays to help you test them.', karma: 2, happiness: 5 },
    { pick: 'Bake your own', text: 'They are structurally closer to tiles, but they are yours.', happiness: 3, smarts: 1 } ] },
  { id: 'old-dance', age: [65, 95], text: 'The tea dance needs one more person. The band has a xylophone and no fear.', choices: [
    { pick: 'Dance every dance', check: 'fitness', win: { text: 'You are still going when they stack the chairs. You dance with a chair.', fitness: 5, happiness: 11 }, lose: { text: 'Your hip files a complaint, but it was worth it.', health: -5, happiness: 7 } },
    { pick: 'Play the xylophone', text: 'You have never played a xylophone. Nobody could have guessed, or not guessed.', happiness: 8, smarts: 2 },
    { pick: 'Judge from the cake table', text: 'You give everyone a seven and the cake a nine.', happiness: 5, health: -1 } ] },
  { id: 'old-advice', age: [65, 105], repeat: 12, text: 'A young person on the bus asks you, out of nowhere, what the point of it all is.', choices: [
    { pick: 'Answer seriously', text: 'You talk for six stops. They get off lighter. So do you.', karma: 8, happiness: 7 },
    { pick: 'Say "Good shoes"', text: 'They write it down. Years from now it will be on a mug.', happiness: 6, smarts: 2 },
    { pick: 'Ask them the same', text: 'They think, and say, "This, maybe?" You both look out at the rain.', happiness: 8 } ] },
  { id: 'old-treasure', age: [66, 95], text: 'You are clearing the attic and find a painting. It is either priceless or by your cousin.', choices: [
    { pick: 'Have it valued', cost: 60, chance: 35, win: { text: 'It is not by your cousin. It is worth $18,000.', money: 18000, happiness: 9, moment: 'Found a masterpiece in the attic.' }, lose: { text: 'It is by your cousin. The valuer asks you to stop laughing.', happiness: 5 } },
    { pick: 'Hang it up', text: 'You like it more every year. That is the only valuation it gets.', happiness: 7 },
    { pick: 'Post it to your cousin', text: 'Your cousin calls in tears. It was the only one they ever finished.', karma: 7, happiness: 5 } ] },
  { id: 'old-school-visit', age: [70, 105], text: 'A primary school invites you in as "living history". A child asks if you knew any dinosaurs.', choices: [
    { pick: 'Say yes', text: 'You describe one named Alan. Thirty children draw Alan. The teacher gives up.', happiness: 11, karma: 2, moment: 'Told a school about Alan the dinosaur.' },
    { pick: 'Tell them about real life back then', text: 'They cannot believe there was ever only one telephone. In a way, nor can you.', karma: 5, smarts: 2, happiness: 5 },
    { pick: 'Challenge them to a race', text: 'You come 29th out of 31. You will be talking about those two for years.', fitness: 4, happiness: 8, health: -2 } ] },
  { id: 'old-birthday', age: [80, 80], weight: 20, text: 'You are 80. There is a cake with so many candles that the smoke alarm sings along.', choices: [
    { pick: 'Make a wish', text: 'You already have most of it, so you wish for more cake. It arrives.', happiness: 10, moment: 'Turned 80 and set off the alarm.' },
    { pick: 'Make a speech', text: 'It is long, rude and wonderful. Someone records it. Good.', happiness: 9, looks: 2 },
    { pick: 'Slip out of the back', text: 'You eat your slice on the step under the stars. It is exactly what you wanted.', happiness: 9, health: 1 } ] },
  { id: 'old-hundred', age: [100, 100], weight: 50, text: 'You are 100. A reporter asks for the secret.', choices: [
    { pick: 'Say "Spite"', text: 'It is the headline in eleven countries.', happiness: 12, moment: 'Turned 100. Credited spite.' },
    { pick: 'Say "Soup"', text: 'Soup sells out nationwide. A soup company sends a van.', happiness: 10, money: 2000, moment: 'Turned 100. Credited soup.' },
    { pick: 'Say "I forgot to stop"', text: 'The reporter laughs, then writes it down carefully.', happiness: 12, karma: 3, moment: 'Turned 100. Forgot to stop.' } ] },
]);
