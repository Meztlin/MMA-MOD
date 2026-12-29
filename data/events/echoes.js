// Echoes: events that only happen because of what you did before.
// did(id, n): you have done that action or habit at least n times. is(trait): you have earned that trait.
(() => {
  const did = (id, n, also = () => true) => l => (l.deeds[id] || 0) >= n && also(l);
  const is = (trait, also = () => true) => l => l.traits.includes(trait) && also(l);
  const fond = p => OL.fond(p) >= 2;
  const sore = p => OL.sore(p) >= 1;

  OL.addEvents('echo', [
    // ---------- habits ----------
    { id: 'echo-study', age: [9, 17], when: did('study', 4), text: 'All those evenings with flashcards have been noticed. The headteacher wants you on the school quiz team. The rest of the team is one boy and his calculator.', choices: [
      { pick: 'Join, and play to win', check: 'smarts', win: { text: 'You win the region. The calculator is lifted onto shoulders. So are you.', grades: 12, smarts: 4, happiness: 12, moment: 'Won the regional quiz with a boy and his calculator.' }, lose: { text: 'You say "Paris" to everything. Twice, it is Paris.', smarts: 2, happiness: 3 } },
      { pick: 'Teach the others what you know', text: 'You start a homework club. By spring there are thirty people in it, and one of them is a teacher.', karma: 8, meet: 'friend', happiness: 8 },
      { pick: 'Say no, you have flashcards to do', text: 'They understand. They have seen the flashcards.', grades: 8, happiness: -2 } ] },
    { id: 'echo-skive', age: [12, 17], when: did('skive', 3), text: 'You have skipped so many classes that a teacher introduces you to the group as "our new student".', choices: [
      { pick: 'Go along with it', check: 'looks', win: { text: 'You invent an accent and a tragic past. You are more popular than you have ever been.', happiness: 13, karma: -4, moment: 'Became the new kid at my own school.' }, lose: { text: 'Your best friend says "Hello" and it all falls apart.', happiness: -5, grades: -4 } },
      { pick: 'Ask how far behind you are', text: '"What year is it?" the teacher asks you. You get it wrong. You start staying late together, to catch up.', grades: 16, smarts: 3 },
      { pick: 'Leave through the window', text: 'You are on the ground floor, and the door was open. It is about style.', happiness: 6, grades: -8 } ] },
    { id: 'echo-gym', age: [16, 70], when: did('body', 10), text: 'At the supermarket, a stranger asks you to reach a jar, then lift a trolley, then move a car. You realise that it is a queue.', choices: [
      { pick: 'Help all of them', text: 'By closing time you have moved a wardrobe and a small wall. Somebody has made you a sash.', karma: 10, fitness: 3, happiness: 9 },
      { pick: 'Charge by the kilo', text: 'You make $700 and a business card that only says "UP".', money: 700, happiness: 4 },
      { pick: 'Show off with the big one', check: 'fitness', win: { text: 'You lift the car with a man in it. He carries on reading his paper.', looks: 4, happiness: 11 }, lose: { text: 'You lift with your back. Your back sends its regrets.', health: -8 } } ] },
    { id: 'echo-music', age: [12, 90], when: did('hobby-music', 5), text: 'You are practising with the window open. When you stop, there is silence, and then a small voice from the street shouts, "And the next bit?"', choices: [
      { pick: 'Play the next bit', play: 'rhythm', check: 'happiness', win: { text: 'When you look out, there are forty people sitting on the pavement. Nobody claps for a while. Then they all do.', happiness: 16, skill: ['music', 8], moment: 'Gave a concert out of a window.' }, lose: { text: 'You had not learned the next bit. You make it up. The voice says, "It was better before."', happiness: 2, skill: ['music', 4] } },
      { pick: 'Invite them in', text: 'It is an eight-year-old called Moss, who wants to learn. You teach Moss every Thursday until Moss is better than you.', karma: 10, happiness: 10 },
      { pick: 'Close the window', text: 'You play the next bit quietly, for yourself. It is a good bit.', skill: ['music', 4] } ] },
    { id: 'echo-cook', age: [18, 95], when: did('hobby-cooking', 4), text: 'Your cooking has a reputation now. You find out because a food critic is hiding in your hedge.', choices: [
      { pick: 'Cook the meal of your life', play: 'timing', check: 'happiness', win: { text: 'She eats it standing in the kitchen, with her eyes closed. The review is one word: "Oh."', happiness: 14, money: 2000, moment: 'Made a critic say "Oh."' }, lose: { text: 'You drop it. She eats it off the lid of a pan and gives you four stars for honesty.', happiness: 4 } },
      { pick: 'Serve her beans on toast', text: 'She cries. Her father used to make it exactly like this.', karma: 6, happiness: 10 },
      { pick: 'Turn on the sprinklers', text: 'The hedge says several things that cannot be printed.', karma: -4, happiness: 7 } ] },
    { id: 'echo-painting', age: [14, 95], when: did('hobby-painting', 4), text: 'You pass a gallery and see one of your own paintings in the window. You gave it away years ago. The price has four zeros.', choices: [
      { pick: 'Go in and introduce yourself', check: 'looks', win: { text: 'The owner drops her glasses. They have been looking for you. They sell nine more, and pay you $14,000.', money: 14000, happiness: 13, moment: 'Found my own painting in a gallery window.' }, lose: { text: 'They ask you to leave, as you are blocking the light on the painting.', happiness: -3 } },
      { pick: 'Paint a small moustache on it', text: 'The price goes up by another zero.', happiness: 13, karma: -3 },
      { pick: 'Stand and look at it for a while', text: 'You remember the exact afternoon. You were not sure it was finished. It was.', happiness: 9, karma: 2 } ] },
    { id: 'echo-chess', age: [12, 95], when: did('hobby-chess', 4), text: 'A black car stops outside. The man inside has a chessboard on his knees. "They told me you were good," he says. "Nobody has beaten me since 1987."', choices: [
      { pick: 'Play him', play: 'quiz', check: 'smarts', win: { text: 'It takes four hours. He lays down his king, and then he laughs, and laughs, and thanks you.', smarts: 5, happiness: 13, money: 3000, moment: 'Beat a man who had not lost since 1987.' }, lose: { text: 'He beats you in nine moves, then shows you why, slowly, until it is dark.', smarts: 5, happiness: 3 } },
      { pick: 'Ask what happened in 1987', text: 'He tells you. It was a girl with a red scarf. You help him to write a letter.', karma: 9, happiness: 7 },
      { pick: 'Say that you only play draughts', text: 'His eyes light up. "Finally," he says.', happiness: 8 } ] },
    { id: 'echo-overwork', age: [22, 66], when: did('work-hard', 5, l => !!l.job), text: 'You have worked so hard, for so long, that the cleaners have knitted you a cushion. You see your own reflection in the dark window, and it waves goodbye.', choices: [
      { pick: 'Go home, and stay home for a month', text: 'You sleep for two days. Then you remember what a Tuesday looks like from the outside.', happiness: 15, health: 8, performance: -14 },
      { pick: 'Ask {boss} for what you are worth', play: 'nerve', check: 'smarts', win: { text: '{boss} looks at the cushion, then at the numbers. You get a new title and a proper chair.', promote: true, happiness: 10 }, lose: { text: '{boss} offers you a second cushion.', happiness: -6, performance: -4 } },
      { pick: 'Carry on', text: 'The reflection does not come back.', performance: 14, health: -7, happiness: -8 } ] },
    { id: 'echo-coast', age: [22, 66], when: did('coast', 4, l => !!l.job), text: 'You have done so little at work for so long that an outside expert has been hired to find out what you do.', choices: [
      { pick: 'Tell her honestly: nothing', check: 'karma', win: { text: 'It is the first honest answer she has had all year. She puts you in charge of cutting meetings. You cut them all.', performance: 25, happiness: 12 }, lose: { text: 'She writes "nothing" and underlines it.', fired: true, happiness: -8 } },
      { pick: 'Look extremely busy', play: 'memory', check: 'smarts', win: { text: 'You carry one ladder through nine rooms. Her report calls you "essential infrastructure".', performance: 14, happiness: 8 }, lose: { text: 'You get your tie caught in a machine that was not switched on.', performance: -12, happiness: -4 } },
      { pick: 'Hide until she leaves', text: 'She is hired permanently. You now live behind the photocopier.', performance: -8, happiness: 3 } ] },
    { id: 'echo-trips', age: [22, 95], when: did('trips', 3), text: 'You are stuck in an airport. A lost old man shows you a crumpled address, and you recognise the street. You have been there. You had soup there.', choices: [
      { pick: 'Take him all the way', text: 'You miss your flight. You meet his daughter, whom he has not seen for twenty years. You have the same soup.', karma: 14, happiness: 13, moment: 'Took a lost man home, and had soup.' },
      { pick: 'Draw him a very good map', text: 'You add the soup place. He sends a photo of the bowl.', karma: 7, smarts: 2 },
      { pick: 'Swap tickets with him', text: 'He gets home. You end up in Iceland with someone else\'s hat. No regrets.', happiness: 12, karma: 6 } ] },
    { id: 'echo-alone', age: [30, 90], when: l => (l.deeds.love || 0) < 4 && !OL.has(l, 'partner', 'spouse', 'child'), text: 'It is your birthday. You have been busy for years, with all sorts of things. The phone rings once. It is the dentist.', choices: [
      { pick: 'Invite the dentist', text: 'He brings his whole surgery. It is the best party on the street in years, and nobody touches the cake.', meet: 'friend', bond: 15, happiness: 13 },
      { pick: 'Call everyone you have been meaning to call', check: 'karma', win: { text: 'It takes until 2 a.m. "I thought you were cross with me," says one of them. You both thought that.', meet: 'friend', happiness: 14, karma: 5, moment: 'Rang everybody back.' }, lose: { text: 'You get eleven answering machines. You leave eleven good messages. Two of them ring back.', happiness: 4, karma: 4 } },
      { pick: 'Eat the cake', text: 'You eat all of it, slowly, with the good fork. It is a decision you can live with.', happiness: 2, health: -2 } ] },
    { id: 'echo-crook', age: [14, 80], when: did('crook', 4), text: 'You get home to find your own house has been burgled. The thief has left a note: "Nice work on yours. Learned a lot."', choices: [
      { pick: 'Track them down', play: 'dodge', check: 'smarts', win: { text: 'It is a nervous student with your toaster. You get everything back and give them a very long talk.', karma: 5, happiness: 8 }, lose: { text: 'You follow the trail to your own shed. The door closes behind you.', happiness: -7, money: -200 } },
      { pick: 'Take it as a sign', text: 'You post back a watch, a wallet and a painting of a horse. You feel lighter by exactly one horse.', karma: 15, happiness: 7, moment: 'Gave back a stolen horse painting.' },
      { pick: 'Be flattered', text: 'You frame the note. They took the frame. You frame it in your head.', happiness: 7, karma: -3 } ] },
    { id: 'echo-bank', age: [21, 90], weight: 4, when: l => l.flags['did-bank'] && !l.flags.record, text: 'Nobody has mentioned the bank for a long time. In a café, a retired guard sits down at your table. "I saw you, you know," he says. "That night. I looked away. I have always wondered if you were worth it."', choices: [
      { pick: 'Tell him what you did with the money', check: 'karma', win: { text: 'You tell him. He listens to all of it, nods, and pays for your coffee.', karma: 9, happiness: 12, moment: 'Was forgiven by the guard.' }, lose: { text: 'You tell him. He is quiet. "I missed my daughter\'s wedding over that inquiry," he says.', karma: -5, happiness: -13 } },
      { pick: 'Give him half', cost: 40000, text: 'He buys a boat and names it after a very small mistake.', karma: 16, happiness: 8 },
      { pick: 'Say he must be thinking of someone else', text: '"Must be," he says. He leaves a photograph on the table. It is a very good photograph.', happiness: -9 } ] },

    // ---------- people who remember ----------
    { id: 'mem-gratitude', age: [16, 95], weight: 2.5, cast: ['friend', 'sibling'], castWhen: fond, repeat: 20, when: () => true, text: '{who} turns up at your door with an envelope. "You probably do not remember everything you did for me," says {who}. "I kept a list."', choices: [
      { pick: 'Read the list', text: 'It is four pages long. You had forgotten nearly all of it. You keep it in the drawer with your passport.', happiness: 18, bond: 12, moment: 'Read {who}\'s list.' },
      { pick: 'Open the envelope', text: 'It is $3,000. "It is not a gift," says {who}. "It is late."', money: 3000, bond: 6, happiness: 7 },
      { pick: 'Say, "You would have done the same"', text: '"I would now," says {who}.', bond: 16, karma: 6, happiness: 9 } ] },
    { id: 'mem-grudge', age: [14, 95], weight: 2.5, cast: ['friend', 'sibling', 'parent', 'old friend'], castWhen: sore, repeat: 15, when: () => true, text: 'At a family party, somebody makes a joke, and {who} does not laugh. "Ask {name} about that," says {who}. "Go on. Ask."', choices: [
      { pick: 'Apologise in front of everyone', text: 'It takes more courage than anything you have done this year. {who} looks at the floor, then at you, then passes you the good crisps.', bond: 24, karma: 9, happiness: 5, moment: 'Said sorry to {who}, out loud.' },
      { pick: 'Talk about it outside', check: 'karma', win: { text: 'It turns out it was never about that. It was about something you had not even noticed. Now you have.', bond: 28, happiness: 9 }, lose: { text: 'You both say it better than last time, and it hurts more.', bond: -14, happiness: -8 } },
      { pick: 'Make a joke of it', text: 'Everybody laughs except one person.', bond: -18, happiness: -3, karma: -4 } ] },
    { id: 'mem-parent', age: [25, 70], weight: 2, cast: 'parent', castWhen: fond, when: () => true, text: '{who} gives you a shoebox. In it is every drawing, ticket and terrible poem you ever gave to {who}. "I was going to wait," says {who}. "Then I thought, for what?"', choices: [
      { pick: 'Go through it together', text: 'It takes a whole day. {who} knows the date of every single one.', bond: 15, happiness: 19, moment: 'Went through the shoebox with {who}.' },
      { pick: 'Add something new to it', text: 'You write one line. {who} reads it, folds it and puts it on top.', bond: 20, happiness: 13, karma: 4 },
      { pick: 'Say you will look at it later', text: 'You put it on a shelf. You look at the shelf quite often.', bond: -5, happiness: -3 } ] },
    { id: 'mem-spouse', age: [25, 95], weight: 2, cast: 'spouse', castWhen: fond, when: () => true, text: '{who} has drawn a map of your whole life together: the bad flat, the good soup, the bench. There is one place marked with a star, and you do not recognise it.', choices: [
      { pick: 'Go and find it', text: 'It is a bus stop. "This is where I decided," says {who}. You wait there together until a bus comes, and then you let it go.', bond: 20, happiness: 18, moment: 'Found the starred place on {who}\'s map.' },
      { pick: 'Guess', check: 'smarts', win: { text: '"The bus stop," you say. "In the rain." {who} has to go and stand in the kitchen for a minute.', bond: 26, happiness: 16 }, lose: { text: 'You guess the fish shop. It is not the fish shop. {who} laughs until it does not matter.', bond: 8, happiness: 8 } },
      { pick: 'Add a new star', text: 'You put it right where you are both sitting.', bond: 16, happiness: 14 } ] },
    { id: 'mem-child-cold', age: [36, 95], weight: 2.5, cast: 'child', castWhen: p => p.age >= 20 && p.bond < 45, when: () => true, text: '{who} sends you an invitation to a wedding. It is addressed to "Occupant".', choices: [
      { pick: 'Go, and sit at the back', text: 'Halfway through the speeches, {who} finds you with a look. You are moved, very quietly, to a table nearer the front.', bond: 26, happiness: 12, moment: 'Sat at the back of {who}\'s wedding, at first.' },
      { pick: 'Ring first', check: 'karma', win: { text: 'It is an hour before either of you says the thing. Then you both say it at once.', bond: 34, happiness: 14, karma: 4 }, lose: { text: '"I just thought you would be busy," says {who}. "You usually were."', bond: 4, happiness: -12 } },
      { pick: 'Send a toaster', cost: 40, text: 'It is a good toaster. {who} uses it every morning, without saying who it is from.', bond: -6, happiness: -6 } ] },
    { id: 'mem-child-bright', age: [36, 95], weight: 3, cast: 'child', castWhen: p => p.path === 'bright', when: () => true, text: '{who} has invented something that will help a great many people. At the press conference, {who} is asked where it began.', choices: [
      { pick: 'Watch from the crowd', text: '"With biscuits," says {who}. "Somebody taught me to count with biscuits." Nobody else in the room understands why you are crying.', happiness: 22, bond: 10, moment: 'Heard {who} tell the story about the biscuits.' },
      { pick: 'Shout, "That is my kid!"', text: 'You are on every front page. {who} is mortified, and buys nine copies.', happiness: 18, bond: 6 },
      { pick: 'Ask if there is any money in it', text: '{who} rolls both eyes and gives you $20,000.', money: 20000, bond: -6, happiness: 6 } ] },
    { id: 'mem-rival', age: [25, 90], weight: 2, cast: 'rival', when: () => true, text: '{who} is in the bed next to yours at the hospital. You are both only in for the night. There is one television, and one remote.', choices: [
      { pick: 'Offer {who} the remote', text: '{who} chooses your favourite programme. Neither of you mentions it. In the morning, you are not enemies any more.', becomes: 'friend', bond: 45, karma: 8, happiness: 10, moment: 'Made peace with {who} over a remote.' },
      { pick: 'Race for it', play: 'aim', check: 'fitness', win: { text: 'Two people in hospital gowns, one corridor, total victory.', happiness: 12, bond: 6 }, lose: { text: '{who} wins, and puts on six hours of darts.', happiness: -4, bond: 4 } },
      { pick: 'Hide the batteries', text: 'You both lie in the dark, furious, and oddly comforted.', bond: 10, happiness: 3 } ] },

    // ---------- who you have become ----------
    { id: 'is-bookworm', age: [14, 95], when: is('bookworm'), text: 'The town library is going to close. You have spent more of your life there than anywhere else. The librarian has put your chair aside for you to take home.', choices: [
      { pick: 'Fight to keep it open', play: 'quiz', check: 'smarts', win: { text: 'You find one line in a law from 1911. The library stays. They name the chair after you.', karma: 14, happiness: 17, moment: 'Saved a library with one line from 1911.' }, lose: { text: 'You lose. So everybody takes home one shelf each, and now the whole street is a library.', karma: 9, happiness: 7 } },
      { pick: 'Take the chair', text: 'It does not feel the same. It needs the quiet around it.', happiness: -4, smarts: 2 },
      { pick: 'Buy the building', cost: 60000, text: 'It is open all night now. Sometimes you go down in your slippers.', karma: 16, happiness: 19, moment: 'Bought a library.' } ] },
    { id: 'is-charmer', age: [18, 85], when: is('charmer'), text: 'You have talked your way into a party by accident. Now a duchess, an admiral and a famous chef are all sure that you are somebody else.', choices: [
      { pick: 'Be that person for the night', play: 'memory', check: 'looks', win: { text: 'You close a treaty, name a ship and are asked back. You never do find out who you were.', happiness: 16, looks: 2, money: 1500, moment: 'Signed a treaty as someone else.' }, lose: { text: 'The person you are supposed to be arrives. They do a better job of being them.', happiness: -4 } },
      { pick: 'Confess, charmingly', text: 'They are so relieved. None of them is sure who the others are, either.', meet: 'friend', karma: 5, happiness: 11 },
      { pick: 'Leave with the cheese', text: 'All of it. Nobody stops you, because of how you are walking.', happiness: 9, karma: -3 } ] },
    { id: 'is-daredevil', age: [16, 70], when: is('daredevil'), text: 'A travelling circus has lost its human cannonball. She is fine. She is just very far away. They have heard about you.', choices: [
      { pick: 'Get in the cannon', play: 'balance', check: 'fitness', win: { text: 'For four seconds, you can see your house, your school and your whole life. You land in the net, laughing.', happiness: 20, money: 2500, moment: 'Was fired out of a cannon.' }, lose: { text: 'You clear the net. You also clear the car park.', health: -16, happiness: 8, cause: 'after being fired, magnificently, out of a cannon' } },
      { pick: 'Fire the cannon', text: 'You are good at it. You are perhaps too good at it. Now they have lost two.', happiness: 7, karma: -2 },
      { pick: 'Go looking for the first one', text: 'She is in a tree, eating an apple. "Tell them I have retired," she says. You split the apple.', karma: 6, happiness: 9 } ] },
    { id: 'is-workhorse', age: [25, 70], when: is('workhorse'), text: 'You have not had a day off since you can remember. On the train, a child asks what you do for fun. You open your mouth. Nothing comes out.', choices: [
      { pick: 'Ask the child for ideas', text: 'You get off at the wrong stop with a list. It begins with "worms". It turns out to be a wonderful day.', happiness: 18, health: 4, moment: 'Took advice about fun from a child on a train.' },
      { pick: 'Say, "Spreadsheets"', text: 'The child nods kindly, the way you nod at a very old dog.', happiness: -3, smarts: 3 },
      { pick: 'Make a plan for having fun', text: 'It has phases. Phase two goes well.', happiness: 8 } ] },
    { id: 'is-spirit', age: [18, 95], when: is('spirit'), text: 'You wake up from a nap on a hill, and there are eleven people sitting round you in a circle. They have mistaken you for a guru. They have brought fruit.', choices: [
      { pick: 'Tell them to go home and nap', text: 'It changes their lives. A movement begins. It is a very slow movement.', karma: 8, happiness: 13, moment: 'Accidentally founded a movement about naps.' },
      { pick: 'Say something mysterious', check: 'smarts', win: { text: '"The kettle does not know it is Tuesday." They write it down. One of them weeps. You are sent $4,000 and more fruit.', money: 4000, karma: -4, happiness: 9 }, lose: { text: 'You say, "Er." They write it down.', happiness: 7 } },
      { pick: 'Eat the fruit', text: 'You all eat it, and talk about nothing much until it gets dark.', happiness: 12, health: 2 } ] },
    { id: 'is-iron', age: [30, 90], when: is('iron'), text: 'A scientist would like to know why you are never ill. She has a van, a clipboard and $5,000.', choices: [
      { pick: 'Tell her everything you do', text: 'It takes four hours. She starts running with you in the mornings. She quits the study, and is very happy.', karma: 7, meet: 'friend', health: 3 },
      { pick: 'Take the tests', check: 'fitness', win: { text: 'You break the treadmill. She frames the graph.', money: 5000, happiness: 10 }, lose: { text: 'You catch a cold in the van.', money: 5000, health: -4 } },
      { pick: 'Say it is mostly soup', text: 'The headline is "SOUP". Sales triple. You are sent a lifetime of soup.', health: 5, happiness: 9 } ] },
    { id: 'is-artist', age: [18, 95], when: is('artist'), text: 'The town wants to paint the grey wall by the station, and they want you to do it. It is 200 metres long. You have never been so frightened of a wall.', choices: [
      { pick: 'Paint what the town could be', play: 'rhythm', check: 'happiness', win: { text: 'It takes all summer. People start getting off at your station on purpose.', happiness: 18, looks: 2, karma: 8, moment: 'Painted the wall by the station.' }, lose: { text: 'It rains. The colours run into each other. Everyone agrees that it is better this way, and you pretend it was the plan.', happiness: 8 } },
      { pick: 'Let every child in town paint one brick', text: 'There are 9,000 bricks. There are, you count, 340 horses.', karma: 14, happiness: 13 },
      { pick: 'Leave one small door in the corner', text: 'It is only painted. Even so, people knock.', happiness: 11 } ] },
    { id: 'is-homemaker', age: [20, 95], when: is('nester'), text: 'There is a power cut on the coldest night of the year. One by one, without being asked, the whole street arrives at your door.', choices: [
      { pick: 'Let everyone in', text: 'Thirty-one people, four dogs, one pot of soup that does not run out. Somebody starts to sing. When the lights come back, nobody gets up.', karma: 14, happiness: 19, moment: 'Kept a whole street warm for a night.' },
      { pick: 'Put them all to work', text: 'By midnight, you have a new shelf, a mended chair and forty dumplings.', happiness: 12, karma: 6 },
      { pick: 'Pretend to be out', text: 'They can see the candles. They wait a while. Then they go.', karma: -13, happiness: -10 } ] },
    { id: 'is-heart', age: [22, 95], when: is('heart'), text: 'You lose your voice for a week. You are surprised to find that this is a public emergency. There is a sign-up sheet for visits. It has three columns.', choices: [
      { pick: 'Let them fuss', text: 'You are read to, sung to and over-pillowed. You did not know there were this many people. You did this. Slowly, one birthday card at a time.', happiness: 20, health: 6, moment: 'Lost my voice, and found out how loved I was.' },
      { pick: 'Write each of them a note', text: 'They swap them like football cards.', karma: 7, happiness: 13 },
      { pick: 'Enjoy the quiet', text: 'You put a sign on the door. Eleven people sit quietly outside it.', happiness: 9 } ] },
    { id: 'is-good', age: [16, 95], when: is('good'), text: 'A stranger stops you. "You will not remember me. You gave me your umbrella, once." They tell you what happened next, and next, and next. It ends with them being a surgeon.', choices: [
      { pick: 'Say you do remember', text: 'And then, astonishingly, you do. It was a green one.', happiness: 17, karma: 4, moment: 'Met somebody I once gave an umbrella to.' },
      { pick: 'Ask if they still have the umbrella', text: 'They do not. They gave it to somebody.', happiness: 16, karma: 6 },
      { pick: 'Mention your bad knee', text: 'It is fixed by Friday, with a bow on it.', health: 14, cured: true } ] },
    { id: 'is-ruthless', age: [20, 90], when: is('ruthless'), text: 'A young person in a sharp suit asks for a meeting. They have studied you. They want to be you. They have your haircut.', choices: [
      { pick: 'Teach them everything', text: 'They are brilliant. Nine months later, they take your parking space, two of your clients and your pen. You are so proud that you feel sick.', money: 9000, karma: -6, happiness: 4 },
      { pick: 'Tell them what it cost', text: 'You had not planned to. It comes out in one long sentence. They take notes, then stop taking notes. They ring their mother from the lift.', karma: 16, happiness: 8, moment: 'Told somebody what it had cost.' },
      { pick: 'Take their pen', text: '"Lesson one," you say. It is a very good pen.', happiness: 7, karma: -5, smarts: 1 } ] },
    { id: 'is-fingers', age: [18, 80], when: is('fingers'), text: 'Your hand has come out of a coat that is not yours, holding a letter that is not yours. It says, "If you are reading this, I got on the train. Come and stop me."', choices: [
      { pick: 'Run to the station', play: 'dodge', check: 'fitness', win: { text: 'You put the letter in the right hands with a minute to spare. They kiss. They invite you to the wedding. You steal nothing at it.', karma: 16, happiness: 17, moment: 'Stopped a train with a stolen letter.' }, lose: { text: 'You get there as it pulls out. So you steal a car, politely, and beat it to the next station.', karma: 7, happiness: 12 } },
      { pick: 'Slip it back into the coat', text: 'You never know. You think about it at every station, for the rest of your life.', happiness: -4, karma: 3 },
      { pick: 'Check the other pocket', text: 'It has $300 in it and a second letter. The second letter says, "I knew you would."', money: 300, karma: -8 } ] },

    // ---------- choices between who you are and who you were ----------
    { id: 'echo-old-self', age: [45, 90], when: l => l.traits.length >= 3, text: 'You find a letter from your younger self, hidden behind a radiator. It asks nine questions. The last one is, "Are we who we wanted to be?"', choices: [
      { pick: 'Write back', text: 'It takes you eleven drafts. In the end you just put, "Nearly. And in some ways, better." You post it behind the radiator.', happiness: 17, moment: 'Answered a letter from myself.' },
      { pick: 'Answer all nine out loud', check: 'karma', win: { text: 'You do not have to lie once.', happiness: 20, karma: 4 }, lose: { text: 'You go quiet at number six. You decide to do something about number six.', karma: 10, happiness: -3 } },
      { pick: 'Correct the spelling', text: 'There were a lot of mistakes. You leave the best ones in.', happiness: 9, smarts: 1 } ] },
    { id: 'echo-dream-lost', age: [50, 90], when: l => l.goals.some(g => !g.done), text: 'You are clearing out a cupboard and find the first thing you ever wrote down about your dream. The paper has gone soft. You had forgotten how much you wanted it.', choices: [
      { pick: 'Start again, today', text: 'You are not too old. You ring somebody, you buy some shoes, and you write "SOON" on a fresh piece of paper.', happiness: 14, fitness: 4, moment: 'Took an old dream back out of the cupboard.' },
      { pick: 'Give it to somebody young', text: 'You tell a neighbour\'s kid about it. The next day, they are out in the yard, trying.', karma: 11, happiness: 9 },
      { pick: 'Let it go', text: 'You fold it into a boat, and find a stream. It floats for longer than you expect.', happiness: 10 } ] },
  ]);
})();
