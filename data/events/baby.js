// Ages 0 to 4. See README.md for the event format.
OL.addEvents('baby', [
  { id: 'baby-stairs', age: [1, 2], text: 'The baby gate is open. The stairs are right there, tall and full of promise.', choices: [
    { pick: 'Climb', chance: 60, win: { text: 'You reach the top and find a laundry basket. You live there now.', fitness: 4, happiness: 5 }, lose: { text: 'You reach step three and return to step zero quickly.', health: -6, fitness: 2 } },
    { pick: 'Shout at the stairs', text: 'The stairs do not respond. You have made your position clear.', happiness: 3 },
    { pick: 'Close the gate yourself', text: 'Nobody sees you do it. Nobody will ever believe you.', smarts: 5, karma: 2 } ] },
  { id: 'baby-first-word', age: [1, 2], text: 'Everyone is leaning in. Your first word is coming.', choices: [
    { pick: 'Say someone\'s name', text: 'There are tears. There is video. You have peaked early.', happiness: 5, karma: 3, moment: 'Said a first word. It was a crowd-pleaser.' },
    { pick: 'Say "invoice"', text: 'A long silence. A relative starts a savings account for you.', smarts: 6, money: 50, moment: 'Said a first word. It was "invoice".' },
    { pick: 'Save it for later', text: 'You close your mouth slowly. You enjoy the power.', smarts: 2, karma: -2 } ] },
  { id: 'baby-pea', age: [2, 4], text: 'You are holding one pea. You have one nose.', choices: [
    { pick: 'Unite them', text: 'The pea is in there now. A nurse gets it out with a tool named after a bird.', health: -3, happiness: 3, later: { id: 'pea-returns', years: [18, 26] } },
    { pick: 'Eat the pea', text: 'It tastes like a small green argument. You survive.', health: 3 },
    { pick: 'Give it to someone else\'s nose', chance: 50, win: { text: 'Uncle Bert sneezes at 40 miles an hour. Legendary.', happiness: 6, karma: -4 }, lose: { text: 'Uncle Bert was awake.', happiness: -3, karma: -2 } } ] },
  { id: 'pea-returns', followUp: true, text: 'A doctor studies your X-ray for a long time. "Did you ever," she asks, "put a pea up your nose? A second pea?"', choices: [
    { pick: 'Confess everything', text: 'It has been in there for decades. She asks if she can keep it.', health: 5, karma: 3, moment: 'Was reunited with a childhood pea.' },
    { pick: 'Act shocked', text: 'You gasp. The gasp dislodges the pea. It hits the light switch and the room goes dark.', health: 5, happiness: 5, moment: 'Turned off a light with a nose pea.' } ] },
  { id: 'baby-mirror', age: [1, 3], text: 'There is a baby in the mirror. It is copying you.', choices: [
    { pick: 'Kiss the baby', text: 'A brief, cold romance with your own reflection. Good for the confidence.', looks: 4, happiness: 3 },
    { pick: 'Outsmart the baby', text: 'You fake left. It fakes left. You respect this baby.', smarts: 4 },
    { pick: 'Offer it a biscuit', text: 'It offers you one back. The biscuits touch. Nobody wins.', karma: 4 } ] },
  { id: 'baby-sibling', age: [2, 7], when: l => OL.living(l, 'sibling').length < 3 && OL.living(l, 'parent').some(p => p.age < 46), text: 'There is a new baby in the house. Nobody ran this by you.', choices: [
    { pick: 'Welcome it with your best toy', text: '{who} drools on the toy with great feeling. You are a team now.', meet: 'sibling', bond: 20, karma: 5, happiness: 3 },
    { pick: 'Ask when it goes back', text: '{who} is staying. You ask for this in writing.', meet: 'sibling', bond: -20, happiness: -5, smarts: 2 },
    { pick: 'Train it as your assistant', text: '{who} cannot hold up {who}\'s own head yet, but shows promise.', meet: 'sibling', bond: 5, smarts: 3 } ] },
  { id: 'baby-haircut', age: [2, 4], text: 'You have found scissors and a quiet corner.', choices: [
    { pick: 'Give yourself a fringe', text: 'It is not a fringe. It is an event.', looks: -7, happiness: 6 },
    { pick: 'Give the sofa a fringe', text: 'The sofa looks fantastic. You are banned from the living room.', happiness: 4, karma: -3 },
    { pick: 'Hand them to an adult', text: 'The adult goes white, then buys you ice cream.', karma: 5, happiness: 4 } ] },
  { id: 'baby-nursery-play', age: [3, 4], text: 'The nursery is putting on a play. You have been cast as "Shrub".', choices: [
    { pick: 'Be the best shrub', text: 'A critic (someone\'s gran) says she forgot you were a child.', happiness: 5, looks: 2, flags: 'stage' },
    { pick: 'Improvise', text: 'The shrub has a monologue now. The shrub has a backstory. The shrub gets a standing ovation.', happiness: 7, smarts: 2, flags: 'stage', moment: 'Stole a play as a shrub.' },
    { pick: 'Walk off stage', text: 'The forest scene is thinner without you. You eat raisins behind a curtain.', happiness: 1 } ] },
  { id: 'baby-imaginary', age: [3, 4], text: 'You have a new imaginary friend called Mister Gravel. He says you should dig.', choices: [
    { pick: 'Dig', text: 'You bury a biscuit tin with a drawing inside. Mister Gravel nods.', fitness: 3, happiness: 4, later: { id: 'gravel-returns', years: [28, 40] } },
    { pick: 'Ask to see his credentials', text: 'Mister Gravel becomes evasive and moves out by Thursday.', smarts: 5 },
    { pick: 'Tell him to be nicer to the plants', text: 'He apologises to a fern. He really has grown.', karma: 4 } ] },
  { id: 'gravel-returns', followUp: true, text: 'A letter arrives. Builders at your childhood home have found a biscuit tin. On the lid, in crayon: "FOR LATER ME. FROM ME AND MR GRAVEL."', choices: [
    { pick: 'Open it alone', text: 'It is a drawing of you, grown up and smiling. The hair is wrong. The smile is close.', happiness: 12, moment: 'Got a letter from a four-year-old who used to be me.' },
    { pick: 'Open it live on the local news', text: 'The presenter cries. A biscuit company sends you a cheque.', happiness: 6, money: 1500, moment: 'Made a newsreader cry with a biscuit tin.' },
    { pick: 'Bury it again, deeper', text: 'You add a note: "Doing all right." You hope someone finds it.', karma: 6, happiness: 6 } ] },
]);
