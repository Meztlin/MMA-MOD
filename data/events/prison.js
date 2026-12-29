// These only happen in prison, and nothing else does while the player is there.
OL.addEvents('prison', [
  { id: 'jail-first', where: 'prison', age: [18, 120], weight: 5, text: 'Your new cellmate is enormous, silent and knitting.', choices: [
    { pick: 'Ask what it is', text: 'It is a hat. It is for you. {who} had you measured by eye.', meet: 'friend', bond: 25, happiness: 9 },
    { pick: 'Act tough', check: 'fitness', win: { text: 'You are given respect, and the top bunk.', happiness: 5 }, lose: { text: 'You growl. The knitting stops. It is the longest minute of your life.', health: -5, happiness: -5 } },
    { pick: 'Ask to learn', text: 'By spring you can do sleeves.', smarts: 4, happiness: 6 } ] },
  { id: 'jail-kitchen', where: 'prison', age: [18, 120], repeat: 6, text: 'You are put on kitchen duty. The recipe says "Enough".', choices: [
    { pick: 'Cook with love', text: 'Grown men write to their mothers about it.', karma: 6, happiness: 6, skill: ['cooking', 8] },
    { pick: 'Smuggle out extra puddings', chance: 60, win: { text: 'You are now the pudding bank. Interest is one spoon in five.', karma: -4, happiness: 7 }, lose: { text: 'A guard shakes you, and you rattle with custard creams.', parole: 1, happiness: -6 } },
    { pick: 'Follow the recipe', text: 'It is enough.', happiness: 1 } ] },
  { id: 'jail-riot', where: 'prison', age: [18, 120], repeat: 8, text: 'A riot breaks out over the last custard slice. Chairs are in the air.', choices: [
    { pick: 'Cut the slice into forty', check: 'smarts', win: { text: 'You use dental floss and a protractor. There is peace. The governor shortens your sentence.', parole: -2, karma: 8, happiness: 7, moment: 'Ended a riot with a protractor.' }, lose: { text: 'You make 39 pieces. It gets worse.', health: -10, happiness: -5, cause: 'one custard slice short of peace' } },
    { pick: 'Hide under a table', text: 'There is a guard under there too. You share a quiet mint.', happiness: 1 },
    { pick: 'Eat the slice', text: 'It ends the riot instantly. You are not popular, but it was a very good slice.', happiness: 6, karma: -6 } ] },
  { id: 'jail-letter', where: 'prison', age: [18, 120], repeat: 5, text: 'You get a letter from a class of seven-year-olds. They want to know if you have a dungeon.', choices: [
    { pick: 'Write back kindly', text: 'You tell them to always give things back. Their teacher reads it out twice.', karma: 9, happiness: 8 },
    { pick: 'Say yes, with a dragon', text: 'Their drawings cover your whole wall. The dragon is called Susan.', happiness: 11 },
    { pick: 'Do not reply', text: 'You keep the letter, though. It is on your mind.', happiness: -2 } ] },
  { id: 'jail-parole', where: 'prison', age: [18, 120], repeat: 4, when: l => l.prison.years - l.prison.served >= 2, text: 'The parole board asks if you have changed. One of them is eating a pear.', choices: [
    { pick: 'Speak from the heart', check: 'karma', win: { text: 'The pear is put down. Your sentence is cut by two years.', parole: -2, happiness: 10 }, lose: { text: 'Your heart, it seems, needed a rehearsal.', happiness: -6 } },
    { pick: 'Bring a slideshow', check: 'smarts', win: { text: 'Slide nine is a graph of your remorse. It is a strong graph. Two years off.', parole: -2, smarts: 2, happiness: 9 }, lose: { text: 'The projector shows your escape plan first.', parole: 1, happiness: -9 } },
    { pick: 'Compliment the pear', chance: 25, win: { text: '"It is a good pear," they say, moved. Two years off.', parole: -2, happiness: 10 }, lose: { text: 'It is not even that good a pear, they say.', happiness: -3 } } ] },
  { id: 'jail-talent', where: 'prison', age: [18, 120], text: 'It is prison talent night. The act before you juggles guards\' hats, while the guards are wearing them.', choices: [
    { pick: 'Sing', check: 'looks', win: { text: 'The whole wing joins in. Somebody bangs a tray in perfect time. It is oddly beautiful.', happiness: 12, skill: ['music', 6], moment: 'Won prison talent night.' }, lose: { text: 'You are booed off by a man who once stole a bus, with people on it.', happiness: -3 } },
    { pick: 'Do an impression of the governor', chance: 55, win: { text: 'The governor laughs hardest. You get extra yard time.', happiness: 9, fitness: 3 }, lose: { text: 'The governor does an impression of you, in your cell, for another year.', parole: 1, happiness: -7 } },
    { pick: 'Run the curtain', text: 'It is a bedsheet. You give it everything.', happiness: 4, karma: 2 } ] },
]);
