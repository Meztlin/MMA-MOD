// Events the player sets off: job interviews, dates and court. The game picks one from the matching pool.
OL.addEvents('interview', [
  { id: 'int-animal', followUp: true, pool: 'interview', text: 'Interview for {job}. The first question: "If you were an animal, which one, and could it do Mondays?"', choices: [
    { pick: '"An ant. I carry things."', check: 'smarts', win: { text: 'They write "ANT" and underline it. You start on Monday.', hire: true, happiness: 9 }, lose: { text: '"We already have an ant," they say, looking at a man in the corner.', happiness: -5 } },
    { pick: '"A lion."', check: 'looks', win: { text: 'You hold the silence and the eye contact. You are hired as {job}.', hire: true, happiness: 9 }, lose: { text: 'They had eleven lions this morning.', happiness: -5 } },
    { pick: '"I am an animal."', chance: 45, win: { text: '"Technically correct," says the panel. Welcome aboard.', hire: true, happiness: 9 }, lose: { text: 'It comes out as more of a growl than you intended.', happiness: -5 } } ] },
  { id: 'int-gap', followUp: true, pool: 'interview', text: 'Interview for {job}. They hold up your application. "There is a gap here. It is shaped like a biscuit."', choices: [
    { pick: 'Explain honestly', check: 'karma', win: { text: 'You were hungry and it was a long form. They have all been there. You are hired.', hire: true, happiness: 9, karma: 2 }, lose: { text: 'They nod, but in the way people nod at the end of things.', happiness: -5 } },
    { pick: 'Invent a year abroad', check: 'smarts', win: { text: 'You describe a village so well that one of them books a holiday. You get the job.', hire: true, happiness: 8, karma: -4 }, lose: { text: 'One of them is from the country you made up.', happiness: -6, karma: -3 } } ] },
  { id: 'int-chair', followUp: true, pool: 'interview', text: 'Interview for {job}. There are four interviewers and no chair for you.', choices: [
    { pick: 'Stand proudly', check: 'fitness', win: { text: 'You stand for an hour without a wobble. "Posture," whispers one of them. Hired.', hire: true, happiness: 9 }, lose: { text: 'You lean on a plant. The plant does not hold.', happiness: -5 } },
    { pick: 'Ask for a chair', chance: 60, win: { text: 'It was the whole test. Nobody has asked since spring. The job is yours.', hire: true, happiness: 10 }, lose: { text: 'They bring one. It is very small. You never recover your authority.', happiness: -4 } },
    { pick: 'Take one of theirs', check: 'looks', win: { text: 'Now one of them is standing. The power in the room has moved. You are hired.', hire: true, happiness: 9, karma: -2 }, lose: { text: 'You are now holding a chair, and a stranger is holding the other end.', happiness: -5 } } ] },
  { id: 'int-weakness', followUp: true, pool: 'interview', text: 'Interview for {job}. "What is your greatest weakness?"', choices: [
    { pick: '"I care too much"', chance: 40, win: { text: 'They have never heard it before. Somehow. You start next week.', hire: true, happiness: 8 }, lose: { text: 'One of them has a bingo card. He quietly crosses something off.', happiness: -5 } },
    { pick: '"Cheese"', check: 'karma', win: { text: '"Same," says the boss, softly. You are hired.', hire: true, happiness: 10 }, lose: { text: 'The company, it turns out, makes cheese alarms.', happiness: -5 } },
    { pick: 'Give a real, useful answer', check: 'smarts', win: { text: 'It is honest, short and followed by what you are doing about it. They look close to tears. Hired.', hire: true, happiness: 9 }, lose: { text: 'It takes 25 minutes and you find two more on the way.', happiness: -5 } } ] },
  { id: 'int-task', followUp: true, pool: 'interview', text: 'Interview for {job}. They hand you a jammed stapler. "Go on," they say.', choices: [
    { pick: 'Fix it', check: 'smarts', win: { text: 'It clicks. The room gasps. That stapler has been broken since the merger. Hired.', hire: true, happiness: 10 }, lose: { text: 'It is now attached to you.', health: -2, happiness: -4 } },
    { pick: 'Staple with brute force', check: 'fitness', win: { text: 'You staple through forty pages and part of the desk. "Initiative," they say. Hired.', hire: true, happiness: 9 }, lose: { text: 'It explodes, gently, over everyone.', happiness: -5 } },
    { pick: 'Give a moving speech to it', chance: 45, win: { text: 'It works. Nobody can explain it. You get the job.', hire: true, happiness: 11 }, lose: { text: 'They ask you to leave. You say goodbye to the stapler only.', happiness: -3 } } ] },
  { id: 'int-knows', followUp: true, pool: 'interview', text: 'Interview for {job}. The interviewer is someone you once splashed by driving, cycling or jumping in a puddle. They remember.', choices: [
    { pick: 'Apologise', check: 'karma', win: { text: '"It was a good splash," they admit. You get the job and a towel.', hire: true, happiness: 9, karma: 3 }, lose: { text: 'They pour a glass of water. They look at it, and then at you.', happiness: -6 } },
    { pick: 'Pretend to be your twin', check: 'smarts', win: { text: 'They hire you at once and tell you terrible things about your twin.', hire: true, happiness: 9, karma: -3 }, lose: { text: 'They ask to speak to the twin.', happiness: -5 } } ] },
]);

OL.addEvents('date', [
  { id: 'date-soup', followUp: true, pool: 'date', text: 'Your date orders for both of you, in fluent Italian. The restaurant is Greek.', choices: [
    { pick: 'Order again, in worse Italian', text: '{who} laughs until the waiter joins in. The food, when it comes, is perfect. You see each other the next day, and the next.', meet: 'partner', happiness: 12, moment: 'Fell for {who} in a Greek restaurant.' },
    { pick: 'Quietly fix the order', chance: 60, win: { text: '{who} notices, and mouths "thank you". There is a second date, then a tenth.', meet: 'partner', happiness: 10, karma: 2 }, lose: { text: 'Your date feels corrected and leaves before the olives.', happiness: -4 } },
    { pick: 'Go home early', text: 'You eat toast in your nice shoes.', happiness: -1 } ] },
  { id: 'date-museum', followUp: true, pool: 'date', text: 'You meet at a museum. Your date sets off an alarm within a minute, and looks delighted.', choices: [
    { pick: 'Run, holding hands', check: 'fitness', win: { text: 'You and {who} hide behind a mammoth for an hour. By closing time, something has started.', meet: 'partner', happiness: 13, moment: 'Hid behind a mammoth with {who}.' }, lose: { text: 'You run in opposite directions. It feels like a sign.', happiness: -3 } },
    { pick: 'Take the blame', text: 'You are banned for life. {who} visits you outside, by the bins, with cake. You are a couple by Sunday.', meet: 'partner', happiness: 9, karma: 5 },
    { pick: 'Blend in with the statues', text: 'You hold still for forty minutes. Your date marries a security guard two years later.', happiness: 1 } ] },
  { id: 'date-quiz', followUp: true, pool: 'date', text: 'It is a pub quiz date. You are two points behind a table of retired geography teachers.', choices: [
    { pick: 'Play to win', check: 'smarts', win: { text: '"Lake Titicaca!" you shout together. You win a ham. You and {who} name it. You are inseparable.', meet: 'partner', happiness: 13, moment: 'Won a ham with {who}.' }, lose: { text: 'You say "Belgium" with total confidence. Your date moves to the other table.', happiness: -4 } },
    { pick: 'Make up funny answers', text: 'You come last, and {who} keeps the answer sheet in a wallet for the next thirty years.', meet: 'partner', happiness: 11 },
    { pick: 'Flirt with the ham', text: 'You go home alone, but you did make the quizmaster laugh.', happiness: 3 } ] },
  { id: 'date-dog', followUp: true, pool: 'date', text: 'Your date has brought a dog the size of a sofa. The dog sits between you and orders the steak.', choices: [
    { pick: 'Win over the dog', check: 'karma', win: { text: 'The dog leans on you and sighs. "It never does that," says {who}. That is that, really.', meet: 'partner', happiness: 12 }, lose: { text: 'The dog looks you over, then puts its coat on.', happiness: -3 } },
    { pick: 'Talk over the top of the dog', text: 'You can only see {who}\'s eyebrows. They are wonderful eyebrows. You ask to see the rest again on Friday.', meet: 'partner', happiness: 10 },
    { pick: 'Admit you prefer cats', text: 'The restaurant goes quiet. You walk home, with your principles.', happiness: -2 } ] },
  { id: 'date-rain', followUp: true, pool: 'date', text: 'The picnic is ruined by rain. Your date opens an umbrella with exactly two holes, both above you.', choices: [
    { pick: 'Eat the wet sandwiches', text: 'You and {who} agree they are better this way. They are not. You agree on a lot of things after that.', meet: 'partner', happiness: 11 },
    { pick: 'Dance in it', check: 'looks', win: { text: 'A bus full of people applauds. {who} bows. You are both ill for a week, together.', meet: 'partner', health: -2, happiness: 14, moment: 'Danced in the rain with {who}.' }, lose: { text: 'You slip and take the trifle with you.', happiness: -2, health: -2 } },
    { pick: 'Call it off', text: 'The sun comes out the moment you get home.', happiness: -3 } ] },
]);

OL.addEvents('court', [
  { id: 'court-judge', followUp: true, pool: 'court', text: 'You are caught, and now you are in court for this: {crime}. The judge sharpens a pencil without looking away from you.', choices: [
    { pick: 'Plead guilty', text: 'The judge respects it. You get half the usual sentence and a firm nod.', sentence: 0.5, karma: 3, happiness: -12 },
    { pick: 'Hire a brilliant lawyer', cost: 5000, chance: 65, win: { text: 'She proves you were technically a cloud at the time. Not guilty.', sentence: 0, happiness: 10 }, lose: { text: 'She is brilliant, but at maritime law. Guilty.', sentence: 1, happiness: -14 } },
    { pick: 'Defend yourself', check: 'smarts', win: { text: 'You object to everything, including lunch. Confused, the jury lets you go.', sentence: 0, happiness: 12, moment: 'Defended myself in court and won.' }, lose: { text: 'You cross-examine yourself and break down in tears.', sentence: 1.5, happiness: -14 } } ] },
  { id: 'court-witness', followUp: true, pool: 'court', text: 'You stand accused of this: {crime}. The only witness is a parrot, and it has started talking.', choices: [
    { pick: 'Question the parrot', check: 'smarts', win: { text: 'Under pressure, the parrot confesses to everything. You are free.', sentence: 0, happiness: 12, moment: 'Out-argued a parrot in court.' }, lose: { text: 'The parrot does a perfect impression of you doing it.', sentence: 1, happiness: -13 } },
    { pick: 'Confess before the parrot does', text: 'The judge halves your sentence. The parrot looks cheated.', sentence: 0.5, karma: 3, happiness: -10 },
    { pick: 'Offer the parrot a cracker', chance: 40, win: { text: 'The parrot says nothing at all, then winks. Case dismissed.', sentence: 0, karma: -4, happiness: 9 }, lose: { text: '"BRIBERY," says the parrot.', sentence: 1.5, happiness: -14 } } ] },
]);

// Sent by the game when debt or a marriage gets into serious trouble.
OL.addEvents('trouble', [
  { id: 'debt-letter', followUp: true, text: 'A letter arrives from the bank. It is written entirely in red, and the stamp is also angry.', choices: [
    { pick: 'Declare bankruptcy', text: 'They take the lot. You sit on the floor, owing nothing. The floor is surprisingly comfortable.', bankrupt: true, happiness: -14, moment: 'Lost everything and started again from the floor.' },
    { pick: 'Negotiate', check: 'smarts', win: { text: 'You talk for three hours. They knock $15,000 off to make you stop.', money: 15000, smarts: 2, happiness: 5 }, lose: { text: 'You are charged a fee for the meeting, and for the biscuits.', money: -800, happiness: -5 } },
    { pick: 'File it under "Later"', text: 'The drawer no longer closes.', happiness: -6 } ] },
  { id: 'marriage-crisis', followUp: true, cast: 'spouse', text: '{who} has started sleeping in the garden shed "for the acoustics". You need to talk.', choices: [
    { pick: 'See a counsellor together', cost: 800, text: 'You each get a turn to hold the listening pillow. It helps more than either of you will admit.', bond: 35, happiness: 5 },
    { pick: 'Move into the shed too', chance: 65, win: { text: 'It is cramped, cold and full of spiders. You remember how to laugh.', bond: 30, happiness: 9, moment: 'Saved a marriage in a shed.' }, lose: { text: '{who} moves back into the house.', bond: -8, happiness: -7 } },
    { pick: 'Agree to part', text: 'You sign the papers on the lid of a paint tin. You wish each other well and nearly mean it.', becomes: 'ex', bond: -10, split: true, happiness: -14 } ] },
]);
