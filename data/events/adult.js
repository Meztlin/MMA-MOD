// Ages 18 to 64.
OL.addEvents('adult', [
  { id: 'adult-flat', age: [18, 24], weight: 3, text: 'You are viewing your first flat. The kitchen is also the bathroom. The agent calls this "flow".', choices: [
    { pick: 'Take it', cost: 400, text: 'You can fry an egg from the bath. You are living a life others only dream of.', happiness: 8, health: -2 },
    { pick: 'Haggle', check: 'smarts', win: { text: 'You point at the damp and say nothing. The price drops with every second.', money: 300, smarts: 3, happiness: 5 }, lose: { text: 'The agent points at the queue behind you. It has 60 people and a dog.', happiness: -3 } },
    { pick: 'Stay with family a bit longer', text: 'You get hot dinners and questions about your plans. Mostly questions.', money: 500, happiness: -2 } ] },
  { id: 'adult-haircut', age: [18, 60], repeat: 15, text: 'The hairdresser asks, "Same as usual?" You have never been here before.', choices: [
    { pick: 'Say yes', chance: 50, win: { text: 'You leave with someone else\'s usual. It is the best hair of your life.', looks: 8, happiness: 5 }, lose: { text: 'You leave with someone else\'s usual. That someone is 84.', looks: -6, happiness: -2 } },
    { pick: 'Explain what you want', text: 'It takes two photos and a diagram, but it works.', looks: 4 },
    { pick: 'Compliment the towels and flee', text: 'You are free. Your hair remains a matter for another day.', fitness: 1 } ] },
  { id: 'adult-raffle', age: [18, 80], repeat: 20, text: 'A stranger is selling raffle tickets. First prize is "a mystery, but a big one".', choices: [
    { pick: 'Buy ten tickets', cost: 50, chance: 25, win: { text: 'You win a horse-shaped safe. The safe is not empty.', money: 4200, happiness: 9, moment: 'Won a horse-shaped safe.' }, lose: { text: 'You win tenth prize, which is a list of the other prizes.', happiness: 1 } },
    { pick: 'Buy one ticket', cost: 5, chance: 6, win: { text: 'Number 0061. That is you. The mystery is $4,200.', money: 4200, happiness: 12 }, lose: { text: 'You do not win. The hope was worth about $5.', happiness: 1 } },
    { pick: 'Walk past', text: 'Behind you, someone screams with joy. You do not turn round.', happiness: -1 } ] },
  { id: 'adult-elevator', age: [20, 64], text: 'The lift stops between floors. It is you, a man holding a cake, and silence.', choices: [
    { pick: 'Propose eating the cake', text: 'It was for his ex-wife\'s wedding. He eats most of it. He seems better.', karma: 5, happiness: 5, health: -1 },
    { pick: 'Climb out through the hatch', check: 'fitness', win: { text: 'It works exactly like in the films, except for the grease.', fitness: 4, happiness: 6, moment: 'Escaped a lift through the ceiling.' }, lose: { text: 'You get your top half out. The lift starts moving. You get your top half back in.', health: -8 } },
    { pick: 'Press the button and wait', text: 'Help arrives in 40 minutes. You now know a great deal about marzipan.', smarts: 2 } ] },
  { id: 'adult-friend', age: [22, 60], repeat: 14, when: l => OL.living(l, 'friend').length < 4, text: 'At a pottery class, the person next to you makes a mug with the handle on the inside.', choices: [
    { pick: 'Ask to buy it', text: '{who} gives it to you for free. You drink from it, badly, for years.', meet: 'friend', bond: 15, happiness: 8 },
    { pick: 'Make one to match', text: 'You and {who} now own the world\'s two worst mugs, and a standing Tuesday plan.', meet: 'friend', bond: 20, happiness: 9, smarts: 1 },
    { pick: 'Focus on your own bowl', text: 'It is a very round bowl. You eat cereal from it alone.', smarts: 2, happiness: -1 } ] },
  { id: 'adult-marathon', age: [20, 55], text: 'You signed up for a marathon months ago as a joke. It is tomorrow.', choices: [
    { pick: 'Run it', check: 'fitness', win: { text: 'You finish, weeping, just ahead of a man dressed as a lobster.', fitness: 9, happiness: 10, health: 2, moment: 'Ran a marathon and beat a lobster.' }, lose: { text: 'You stop at mile 9 and are carried to safety by the lobster.', health: -7, fitness: 4 } },
    { pick: 'Hand out water', text: 'You see 8,000 grateful faces. One of them is a lobster.', karma: 7, happiness: 5 },
    { pick: 'Take a taxi to mile 25', text: 'You win a medal, and you can never look at it.', cost: 30, karma: -8, looks: 2 } ] },
  { id: 'adult-email', age: [22, 62], text: 'An email says you have inherited a castle from a distant relative. It has only two spelling mistakes.', choices: [
    { pick: 'Reply', cost: 200, chance: 12, win: { text: 'It is real. It is also mostly moat. You sell it to a man who loves moats.', money: 25000, happiness: 12, moment: 'Briefly owned a castle that was mostly moat.' }, lose: { text: 'It is not real. "Baron Kevin" has your $200 and your mother\'s maiden name.', happiness: -6 } },
    { pick: 'Correct the spelling and send it back', text: 'The scammer thanks you. You exchange tips for a while. He goes to night school.', karma: 6, smarts: 2 },
    { pick: 'Delete it', text: 'You feel wise. You check the bin twice.', smarts: 3 } ] },
  { id: 'adult-karaoke', age: [19, 64], text: 'Someone has put your name down for karaoke. The song is nine minutes long and has a rap.', choices: [
    { pick: 'Commit completely', check: 'looks', win: { text: 'Strangers lift you up. A barman retires on the spot, satisfied.', happiness: 11, looks: 3 }, lose: { text: 'You run out of voice at minute four and mime the rest with real pain.', happiness: 2, health: -1 } },
    { pick: 'Drag everyone up with you', text: 'Thirty people do the rap. Nobody knows the rap.', happiness: 8, karma: 3 },
    { pick: 'Claim it is a different person', text: 'Another person with your name stands up. They are incredible.', smarts: 1 } ] },
  { id: 'adult-stock-tip', age: [25, 60], text: 'Your dentist, with both hands in your mouth, gives you a stock tip.', choices: [
    { pick: 'Invest $1,000', cost: 1000, chance: 45, win: { text: 'It was a company that makes dentist chairs. It triples.', money: 3000, happiness: 6 }, lose: { text: 'It was the dentist\'s cousin\'s trampoline restaurant. It bounced once.', happiness: -6 } },
    { pick: 'Say "Mmmf"', text: 'He takes this as wisdom and invests everything on your advice.', later: { id: 'dentist-rich', years: [4, 9] } },
    { pick: 'Floss instead', text: 'The most reliable investment there is.', health: 4 } ] },
  { id: 'dentist-rich', followUp: true, text: 'A long car pulls up. It is your old dentist, in a cape. "You said \'Mmmf\'," he says. "I bought everything. I am so rich now."', choices: [
    { pick: 'Accept a thank-you gift', text: 'It is $8,000 and a gold toothbrush, too heavy to use.', money: 8000, happiness: 7, moment: 'Made a dentist rich by saying "Mmmf".' },
    { pick: 'Ask for free checkups for the whole town', text: 'He does it. The town\'s smile improves by a measurable amount.', karma: 12, health: 4, happiness: 5 },
    { pick: 'Say "Mmmf" again', text: 'His eyes widen. He runs back to the car. You have created a monster.', happiness: 8 } ] },
  { id: 'adult-garden', age: [28, 70], text: 'A neighbour\'s tree drops plums into your garden. A letter arrives, asking for the plums back.', choices: [
    { pick: 'Return them, individually wrapped', text: 'All 214 of them. Your neighbour frames the last one.', karma: 4, happiness: 5 },
    { pick: 'Make jam and share it', text: 'The feud ends over toast. You have started a street tradition.', karma: 8, happiness: 6 },
    { pick: 'Invoice them for plum storage', chance: 50, win: { text: 'They pay. They are afraid of you now.', money: 150, karma: -4 }, lose: { text: 'They counter-invoice for shade. You owe them $90.', money: -90, happiness: -2 } } ] },
  { id: 'adult-checkup', age: [30, 64], repeat: 12, weight: 2, text: 'The doctor looks at your results, then at you, then at the results.', choices: [
    { pick: 'Change your habits', text: 'You eat a leaf. You eat another leaf. By winter you feel unbearable, but excellent.', health: 10, fitness: 6, happiness: -3 },
    { pick: 'Pay for the full scan', cost: 600, text: 'They catch something small, early. You buy the doctor a very large plant.', health: 15 },
    { pick: 'Look at the doctor back', text: 'It becomes a staring contest. You win. The results do not change.', health: -6, happiness: 2 } ] },
  { id: 'adult-rival-return', age: [25, 60], cast: 'rival', text: 'You are seated next to {who} at a wedding. There is one bread roll left.', choices: [
    { pick: 'Offer it to {who}', text: '{who} stares at it. "I was awful to you," says {who}. You split the roll. That is that.', becomes: 'friend', bond: 45, karma: 9, happiness: 7, moment: 'Made peace with {who} over a bread roll.' },
    { pick: 'Take it', text: 'You butter it slowly. The rivalry enters its imperial phase.', bond: -20, happiness: 5, karma: -4 },
    { pick: 'Suggest a duel (dancing)', check: 'fitness', win: { text: 'You win the floor. {who} bows. It is almost friendship.', bond: 15, happiness: 9, fitness: 2 }, lose: { text: '{who} has been taking lessons. You have been taking naps.', bond: 5, happiness: -4 } } ] },
  { id: 'adult-owl', age: [20, 64], text: 'There is an owl in your living room. It appears to have been there for some time.', choices: [
    { pick: 'Open a window and wait', text: 'It leaves at midnight and nods on the way out.', smarts: 2, karma: 3 },
    { pick: 'Call an expert', cost: 80, text: 'The expert is also an owl enthusiast, and cries. The owl is rare. You are thanked in a journal.', karma: 6, happiness: 6, moment: 'Hosted a rare owl.' },
    { pick: 'Offer it a job', text: 'You have no mice now. You have an owl. It is a fair trade.', happiness: 8, health: 1 } ] },
  { id: 'adult-midlife', age: [42, 54], weight: 2, text: 'You wake at 3 a.m. with a clear and terrible thought: you have never owned a hat that people remember you by.', choices: [
    { pick: 'Buy the hat', cost: 300, text: 'It has a feather and a rumour. People cross the street to meet it.', looks: 7, happiness: 9 },
    { pick: 'Learn the cello', text: 'It sounds like a door with regrets. By spring it sounds like a better door.', smarts: 5, happiness: 6 },
    { pick: 'Call an old friend', text: 'You talk until sunrise. Neither of you mentions hats.', happiness: 7, karma: 3 },
    { pick: 'Go back to sleep', text: 'You dream about the hat.', health: 2, happiness: -3 } ] },
  { id: 'adult-reunion', age: [28, 50], text: 'It is the school reunion. Everyone is wearing a name badge and an expression.', choices: [
    { pick: 'Tell the truth about your life', text: 'It turns out everyone is relieved. The whole room takes its shoes off.', karma: 5, happiness: 8 },
    { pick: 'Say you are an astronaut', check: 'smarts', win: { text: 'You answer 40 minutes of questions flawlessly. A real astronaut shakes your hand.', karma: -4, happiness: 9 }, lose: { text: 'Someone asks what is in space. You say "Mostly parking."', karma: -3, happiness: -3 } },
    { pick: 'Swap badges with a waiter', text: 'The waiter has a wonderful evening. You learn how to carry six plates.', fitness: 2, happiness: 6 } ] },
  { id: 'adult-flood', age: [25, 64], text: 'A pipe bursts. Your sofa is now, technically, a boat.', choices: [
    { pick: 'Pay a plumber', cost: 350, text: 'She fixes it in four minutes and tells you which tap to never touch.', happiness: 2 },
    { pick: 'Fix it yourself', check: 'smarts', win: { text: 'One spanner, one video, one hero.', smarts: 5, happiness: 6 }, lose: { text: 'You have now flooded the flat below. They send up a very wet note.', money: -500, happiness: -7 } },
    { pick: 'Accept life at sea', text: 'You last six days. Your books do not.', happiness: 1, health: -6 } ] },
  { id: 'adult-volunteer', age: [18, 75], repeat: 18, text: 'The community centre needs someone to teach a class. Any class. They sound desperate.', choices: [
    { pick: 'Teach something you know', text: 'Twelve people turn up. One cries, in a good way. You buy a better pen.', karma: 9, smarts: 4, happiness: 5 },
    { pick: 'Teach something you do not know', text: 'You are one page ahead of them all term. You both pass.', smarts: 8, karma: 3 },
    { pick: 'Take the class instead', text: 'You learn to fold a swan. Then a second swan. Then you cannot stop.', happiness: 6 } ] },
  { id: 'adult-burglar', age: [24, 64], text: 'You come downstairs at night to find a burglar making a cup of tea in your kitchen.', choices: [
    { pick: 'Ask for one too', text: 'You talk until dawn. The burglar leaves with nothing but a job lead.', karma: 9, happiness: 4, later: { id: 'burglar-card', years: [2, 6] } },
    { pick: 'Tackle the burglar', check: 'fitness', win: { text: 'You win. You are on the local news in your pyjamas.', fitness: 4, happiness: 7, moment: 'Tackled a burglar in pyjamas.' }, lose: { text: 'You slip on the milk. The burglar calls you an ambulance, which is decent.', health: -14 , cause: 'slipping on milk in front of a burglar' } },
    { pick: 'Shout "POLICE!"', text: 'The burglar flees with your kettle. You miss the kettle more than you expected.', money: -40, happiness: -3 } ] },
  { id: 'burglar-card', followUp: true, text: 'A thank-you card arrives. Your old burglar is now a locksmith, "so I still get to do the fun part". There is a voucher inside.', choices: [
    { pick: 'Get the new locks', text: 'Your home is a fortress. The locksmith makes the tea this time.', happiness: 7, karma: 3 },
    { pick: 'Frame the card', text: 'Guests ask about it. You always tell it slightly better.', happiness: 9, moment: 'Turned a burglar into a locksmith.' } ] },
  { id: 'adult-statue', age: [30, 64], text: 'The town has unveiled a statue of its founder. It looks exactly like you.', choices: [
    { pick: 'Stand beside it for photos', text: 'You make $700 in tips, and one child asks why you are not metal today.', money: 700, looks: 3, happiness: 5 },
    { pick: 'Demand an explanation', text: 'The sculptor admits she followed you round a supermarket once. "Good jaw," she says.', looks: 6 },
    { pick: 'Grow a disguise beard', text: 'Overnight, someone puts a beard on the statue. You have an enemy, or a fan.', happiness: 6 } ] },
  { id: 'adult-soup', age: [20, 64], text: 'The café owner calls you "my best customer" and names a soup after you. It is not a good soup.', choices: [
    { pick: 'Order it with pride', text: 'You eat your own name every Thursday. It tastes of turnip and loyalty.', karma: 5, happiness: 4, health: 2 },
    { pick: 'Suggest improvements', check: 'smarts', win: { text: 'You add lemon. It becomes the best seller. People ask for you by the bowl.', smarts: 3, happiness: 8, money: 250 }, lose: { text: 'You add cinnamon. The soup is taken off the menu, and so is your name.', happiness: -4 } },
    { pick: 'Find a new café', text: 'They name a salad after you there. You cannot escape this.', happiness: 1 } ] },
]);
