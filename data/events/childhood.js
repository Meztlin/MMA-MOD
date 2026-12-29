// Ages 5 to 12.
OL.addEvents('childhood', [
  { id: 'kid-first-friend', age: [5, 7], weight: 5, when: l => !OL.has(l, 'friend'), text: 'A kid at school sits down next to you and says, "I can burp the alphabet up to G."', choices: [
    { pick: 'Ask for a demonstration', text: 'You hear all the way to H. {who} has never gone that far before. Friends for life.', meet: 'friend', bond: 20, happiness: 8, moment: 'Met {who}, who could burp the alphabet.' },
    { pick: 'Say you can do numbers', text: 'You cannot do numbers. {who} respects the attempt.', meet: 'friend', bond: 5, happiness: 5, karma: -1 },
    { pick: 'Move seats', text: 'You sit next to the class snail. The snail is a good listener.', happiness: -2, smarts: 2 } ] },
  { id: 'kid-snail-race', age: [6, 10], text: 'It is the playground snail grand prix. Your snail is called Thunder. Thunder is asleep.', choices: [
    { pick: 'Whisper encouragement', check: 'karma', win: { text: 'Thunder wakes, believes, and wins by an antenna.', happiness: 9, karma: 2, moment: 'Won a snail race with kind words.' }, lose: { text: 'Thunder opens one eye, considers it, and declines.', happiness: 1 } },
    { pick: 'Place lettuce at the finish line', check: 'smarts', win: { text: 'Every snail speeds up, but Thunder is hungriest. Victory.', smarts: 3, happiness: 6 }, lose: { text: 'The rival snails eat Thunder\'s lettuce and take the podium.', happiness: -3 } },
    { pick: 'Take bets', text: 'You make a tidy profit in marbles and coins. A teacher makes a note.', money: 15, karma: -5, flags: 'hustler' } ] },
  { id: 'kid-spelling', age: [7, 11], text: 'You are in the final of the spelling bee. Your word is "rhythm".', choices: [
    { pick: 'Spell it carefully', check: 'smarts', win: { text: 'R-H-Y-T-H-M. You win a dictionary, which feels like a taunt.', smarts: 5, happiness: 6, moment: 'Won a spelling bee.' }, lose: { text: 'You add a vowel out of pity. The buzzer sounds.', happiness: -4, smarts: 2 } },
    { pick: 'Ask to hear it in a sentence, 9 times', text: 'The other finalist needs the toilet and forfeits. A win is a win.', karma: -4, happiness: 4 },
    { pick: 'Spell it as a dance', text: 'You lose the bee, but the audience will talk of nothing else.', fitness: 3, looks: 3, happiness: 5 } ] },
  { id: 'kid-lemonade', age: [7, 12], text: 'It is hot. You have lemons, a table and ambition.', choices: [
    { pick: 'Sell honest lemonade', text: 'You make $18 and one loyal customer who only wanted to talk about his boat.', money: 18, karma: 3, happiness: 4, later: { id: 'boat-man', years: [15, 25] } },
    { pick: 'Sell "adventure water"', chance: 55, win: { text: 'It is tap water with a flag in it. You make $60.', money: 60, karma: -6, flags: 'hustler' }, lose: { text: 'A six-year-old demands a refund and a manager. You are both.', money: -5, karma: -2 } },
    { pick: 'Give it away', text: 'The whole street comes out. Someone brings a radio. It becomes a party.', karma: 8, happiness: 7 } ] },
  { id: 'boat-man', followUp: true, text: 'A solicitor calls. The man who bought your lemonade every day that summer has died. He left you something. It is a boat.', choices: [
    { pick: 'Keep it and learn to sail', text: 'You name it "Second Glass". You are terrible at it, and you have never been happier.', fitness: 6, happiness: 10, moment: 'Inherited a boat for being kind with lemonade.' },
    { pick: 'Sell it', text: 'It sells for $9,000. In the cabin you find a paper cup, washed and kept.', money: 9000, happiness: 2 },
    { pick: 'Give it to a youth sailing club', text: 'Forty kids learn to sail in it. One of them waves every time.', karma: 12, happiness: 6 } ] },
  { id: 'kid-window', age: [6, 12], text: 'The ball leaves your foot perfectly. It also leaves the garden, and enters Mrs. Pellworth\'s window.', choices: [
    { pick: 'Own up', text: 'Mrs. Pellworth makes you sweep up, then teaches you chess. She is ruthless.', karma: 7, smarts: 4 },
    { pick: 'Run', check: 'fitness', win: { text: 'You are two streets away before the glass stops tinkling.', fitness: 3, karma: -6 }, lose: { text: 'You run directly into Mrs. Pellworth, coming home with the shopping.', karma: -4, happiness: -5 } },
    { pick: 'Blame a goose', text: 'There are no geese here. The investigation continues for months.', karma: -5, happiness: 3, later: { id: 'goose-truth', years: [8, 14] } } ] },
  { id: 'goose-truth', followUp: true, text: 'Mrs. Pellworth, now very old, stops you in the street. "I looked into it," she says. "The goose had an alibi."', choices: [
    { pick: 'Apologise at last', text: 'She laughs until she has to hold a lamp post. She has been waiting years for this.', karma: 8, happiness: 6 },
    { pick: 'Stand by your story', text: 'She nods slowly. "Then the goose lied." You have never felt more seen.', karma: -3, happiness: 4 } ] },
  { id: 'kid-school-play', age: [8, 12], when: l => l.flags.stage, text: 'Word of your work as a shrub has spread. You are offered the lead in the school musical, "Gravy!"', choices: [
    { pick: 'Take the lead', check: 'looks', win: { text: 'You hold the last note until the lights man cries. Gravy! runs for two nights.', happiness: 9, looks: 4, moment: 'Starred in a musical about gravy.' }, lose: { text: 'You forget the words and sing the recipe. It is, at least, accurate.', happiness: -3, smarts: 3 } },
    { pick: 'Work the spotlight instead', text: 'You discover that nobody looks at the person who controls the light. Interesting.', smarts: 5 },
    { pick: 'Retire at your peak', text: 'You tell the press (your diary) that the shrub was enough.', happiness: 2 } ] },
  { id: 'kid-cat-tree', age: [7, 12], text: 'There is a cat stuck in a tree. It looks more annoyed than frightened.', choices: [
    { pick: 'Climb up', check: 'fitness', win: { text: 'You bring the cat down. It scratches you once, for the paperwork.', karma: 7, fitness: 4, health: -1 }, lose: { text: 'Now there are two of you in the tree. The cat looks smug.', health: -4, fitness: 2, happiness: -2 } },
    { pick: 'Open a tin of tuna', text: 'The cat is down in four seconds. It was never stuck. It was negotiating.', smarts: 5, karma: 3 },
    { pick: 'Leave it to its choices', text: 'It is still there at bedtime, silhouetted, thinking.', karma: -3 } ] },
  { id: 'kid-bully', age: [7, 12], when: l => !OL.has(l, 'rival'), text: 'A kid in your class has started a petition to have you called "Damp". It has 14 signatures.', choices: [
    { pick: 'Sign it yourself', text: 'The joke collapses on the spot. {who} is furious. You have a rival now.', meet: 'rival', bond: -40, smarts: 4, happiness: 3 },
    { pick: 'Start a counter-petition', text: '{who} is now officially "Moist" in the school records. This is war.', meet: 'rival', bond: -50, karma: -3, happiness: 5 },
    { pick: 'Ask what is really going on', text: 'It turns out {who} has had a rotten year. You share your crisps. The petition goes in the bin.', meet: 'friend', bond: 10, karma: 9 },
    { pick: 'Tell a teacher', text: 'The petition is seized. {who} glares at you across the canteen for a year.', meet: 'rival', bond: -30, happiness: -2, karma: 1 } ] },
  { id: 'kid-science-fair', age: [8, 12], text: 'It is the science fair. Your volcano is one spoon of baking soda away from greatness.', choices: [
    { pick: 'Add one spoon', text: 'It erupts politely. You get second place, behind a potato that tells the time.', smarts: 5, happiness: 3 },
    { pick: 'Add the whole box', chance: 50, win: { text: 'The judges are foam to the knees. One of them whispers, "Yes." First prize.', smarts: 6, happiness: 9, moment: 'Flooded a gymnasium for science.' }, lose: { text: 'It takes the fire service an hour to find the headteacher\'s shoes.', smarts: 2, happiness: -2, karma: -3 } },
    { pick: 'Present on why volcanoes are sad', text: 'You are sent to the school counsellor and also win a poetry prize.', smarts: 3, looks: 2 } ] },
  { id: 'kid-running', age: [8, 12], text: 'Sports day. You are in the egg-and-spoon race, and you have been given a suspiciously light egg.', choices: [
    { pick: 'Run like the wind', check: 'fitness', win: { text: 'You win. The egg was hollow, but the glory is not.', fitness: 6, happiness: 6 }, lose: { text: 'You trip and the egg floats gently to the ground beside you.', fitness: 3, happiness: -2 } },
    { pick: 'Report the egg', text: 'An inquiry finds that all the eggs were fake. The caretaker resigns.', karma: 5, smarts: 2 },
    { pick: 'Glue it to the spoon', text: 'You win easily. You carry the spoon around for the rest of the day because you have to.', karma: -5, happiness: 2 } ] },
  { id: 'kid-lunch', age: [6, 12], repeat: 5, cast: 'friend', text: '{who} has forgotten lunch and is looking at your sandwich like it is a sunset.', choices: [
    { pick: 'Share it', text: 'Half a sandwich each. {who} will remember it longer than you do.', bond: 12, karma: 5 },
    { pick: 'Trade it for a favour', text: '{who} owes you one unspecified favour. You keep a list.', bond: -2, smarts: 2, karma: -1 },
    { pick: 'Eat faster', text: 'You finish in nine seconds, maintaining eye contact.', bond: -12, karma: -5, health: -1 } ] },
  { id: 'kid-library', age: [6, 11], text: 'The librarian slides a book across the desk without a word. It has no title.', choices: [
    { pick: 'Read it overnight', text: 'It is about a kid who reads a book with no title. You sleep with the light on, thrilled.', smarts: 7, happiness: 4 },
    { pick: 'Give it a title', text: 'You write "Kevin" on the cover. It is checked out every week from then on.', happiness: 6, smarts: 2 },
    { pick: 'Slide it back', text: 'She nods, as if you have passed a different test.', karma: 2 } ] },
  { id: 'kid-storm', age: [5, 10], cast: 'sibling', text: 'There is a huge thunderstorm. Your {role} {who} appears at your door holding a pillow, claiming to be "checking on you".', choices: [
    { pick: 'Build a blanket fort', text: 'It has two rooms and a customs desk. Neither of you hears the thunder.', bond: 15, happiness: 7, karma: 3 },
    { pick: 'Tell ghost stories', text: 'You scare both of you so badly that the storm feels like a relief.', bond: 6, happiness: 4 },
    { pick: 'Charge rent', text: '{who} pays in stickers. You lie awake, rich and a bit ashamed.', bond: -6, karma: -3 } ] },
  { id: 'kid-money-found', age: [6, 12], text: 'There is a wallet on the pavement. Inside: $80 and a photo of a very solemn dog.', choices: [
    { pick: 'Return it', text: 'The owner lets you meet the dog. It shakes your hand like a banker.', karma: 9, happiness: 5, money: 10 },
    { pick: 'Keep the money', text: 'You buy sweets. Every dog you pass seems to know.', money: 80, karma: -10 },
    { pick: 'Keep only the photo', text: 'You hand in the wallet. The dog lives on your wall and judges your homework.', karma: 3, happiness: 4 } ] },
]);
