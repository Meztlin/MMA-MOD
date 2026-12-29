// Special careers. l.career.id says which one the player is in.
const doing = (id, extra = () => true) => l => !!l.career && l.career.id === id && extra(l);

// Chosen from the Work menu.
OL.addEvents('career-start', [
  { id: 'start-athlete', followUp: true, text: 'Trials day. There are 300 hopefuls, one coach, and a whistle that has seen things. Which sport is yours?', choices: [
    { pick: 'Football', check: 'fitness', win: { text: 'You score from the halfway line, aiming for something else. You are in.', career: ['athlete', 'football'], happiness: 12 }, lose: { text: 'You are sent home with a bib and a kind word. You can try again next year.', happiness: -6 } },
    { pick: 'Tennis', check: 'fitness', win: { text: 'You grunt so impressively that the ball gives up. You are in.', career: ['athlete', 'tennis'], happiness: 12 }, lose: { text: 'You serve directly into the coach. You can try again next year.', happiness: -6 } },
    { pick: 'Sprinting', check: 'fitness', win: { text: 'The coach checks the stopwatch, then checks it against another stopwatch. You are in.', career: ['athlete', 'sprinting'], happiness: 12 }, lose: { text: 'You go early, stop, and are overtaken by your own shoe. You can try again next year.', happiness: -6 } },
    { pick: 'Something else', text: 'You walk past the running track to a quieter building. It smells of chlorine, ice and old gloves.', later: { id: 'start-athlete-more', years: [0, 0] } } ] },
  { id: 'start-athlete-more', followUp: true, text: 'Three doors: a pool, a boxing ring and an ice rink. Behind one of them, somebody is playing an organ.', choices: [
    { pick: 'Swimming', check: 'fitness', win: { text: 'You reach the far end before the splash does. You are in.', career: ['athlete', 'swimming'], happiness: 12 }, lose: { text: 'You are overtaken by a plaster. You can try again next year.', happiness: -6 } },
    { pick: 'Boxing', check: 'fitness', win: { text: 'You hit the bag. The bag asks for a minute. You are in.', career: ['athlete', 'boxing'], happiness: 12 }, lose: { text: 'The bag swings back. You wake up to a circle of kind faces. You can try again next year.', happiness: -6 } },
    { pick: 'Figure skating', check: 'fitness', win: { text: 'You fall, but in such an interesting way that they ask to see it again. You are in.', career: ['athlete', 'figure skating'], happiness: 12 }, lose: { text: 'You leave the rink on your back, turning slowly. You can try again next year.', happiness: -6 } } ] },
  { id: 'start-musician', followUp: true, text: 'You have a guitar case, a bus ticket and a haircut you will regret. What are you going to play?', choices: [
    { pick: 'Sad songs, fast', text: 'You call it "sprint-folk". Nobody asked for it, and by the second chorus nobody can leave.', career: ['musician', 'sprint-folk'], happiness: 11 },
    { pick: 'Very loud guitar', text: 'Your first show loosens a chandelier. The venue asks you back, for the chandelier\'s sake.', career: ['musician', 'loud rock'], happiness: 11 },
    { pick: 'Pop with a tuba', text: 'You were told it could not be done. It can barely be done. It is wonderful.', career: ['musician', 'tuba pop'], happiness: 11 } ] },
  { id: 'start-actor', followUp: true, text: 'An agent looks at your headshot, then at you, then at the headshot. "One of you is very good," she says. What do you do best?', choices: [
    { pick: 'Drama', text: 'You read the fire safety notice aloud and she has to sit down. You are signed.', career: ['actor', 'drama'], happiness: 11 },
    { pick: 'Comedy', text: 'You fall off your chair by accident. "Do that again," she says. You do it eleven more times. You are signed.', career: ['actor', 'comedy'], happiness: 11 },
    { pick: 'Action', text: 'You leave by the window. It is the ground floor, but the intent is clear. You are signed.', career: ['actor', 'action'], happiness: 11 } ] },
  { id: 'start-politician', followUp: true, text: 'The town council has an empty seat. Literally: somebody took the chair. Which party will you stand for?', choices: [
    { pick: 'The Sensible Shoes Party', text: 'Your slogan is "Steady". You win by a sensible margin.', career: ['politician', 'Sensible Shoes'], happiness: 9 },
    { pick: 'The Bold Hat Movement', text: 'Your slogan is a hat. You win. Nobody is sure what they voted for, but they are excited.', career: ['politician', 'Bold Hat'], happiness: 9 },
    { pick: 'The Alliance of Quiet Streets', text: 'You campaign entirely by leaflet, slid gently under doors. You win in a hush.', career: ['politician', 'Quiet Streets'], happiness: 9 } ] },
  { id: 'start-business', followUp: true, text: 'You have an idea, a folding table and the word "synergy" written on your hand. What is the company?', choices: [
    { pick: 'A bakery that only opens at night', cost: 5000, text: 'By 2 a.m. there is a queue of nurses, bakers\' rivals and one owl.', career: ['business', 'night bakery'], value: 14000, happiness: 9 },
    { pick: 'An app that tells you to stop using apps', cost: 5000, text: 'It is downloaded 40,000 times and opened once by each person. That is the point.', career: ['business', 'anti-app company'], value: 14000, happiness: 9 },
    { pick: 'Furniture for cats, by post', cost: 5000, text: 'The cats prefer the boxes. You start charging for the boxes.', career: ['business', 'cat furniture company'], value: 14000, happiness: 9 },
    { pick: 'Selling jam from the kitchen table', text: 'It costs nothing to start except your kitchen, your table and your weekends.', career: ['business', 'jam company'], value: 4000, happiness: 7 } ] },
  { id: 'start-crime', followUp: true, text: 'A back room. A single bulb. Four people who all owe you a favour. Every empire needs a respectable front.', choices: [
    { pick: 'A dry cleaner\'s', text: 'It launders everything. The shirts come out lovely too.', career: ['crime', 'a dry cleaner\'s'], karma: -8, happiness: 7 },
    { pick: 'A failing magic shop', text: 'Things disappear from it all the time, and nobody asks questions.', career: ['crime', 'a magic shop'], karma: -8, happiness: 7 },
    { pick: 'Actually, go home', text: 'You all play dominoes instead. It is a really nice evening.', karma: 6, happiness: 5 } ] },
]);

OL.addEvents('athlete', [
  { id: 'ath-injury', age: [16, 40], repeat: 6, when: doing('athlete'), text: 'Your knee makes a noise that the stadium microphone picks up.', choices: [
    { pick: 'Play on', check: 'fitness', win: { text: 'You hop to victory. There will be a statue, and it will be of the good leg.', standing: 16, health: -6, happiness: 7, moment: 'Won on one leg.' }, lose: { text: 'You are carried off by the mascot. The mascot is crying inside the head.', standing: -14, health: -14, fitness: -8 } },
    { pick: 'Rest for the season', text: 'You heal properly and get very into jigsaws.', standing: -6, health: 5 },
    { pick: 'Try an experimental treatment', cost: 1500, text: 'It involves a cold bath and a man called Sven saying "Good knee". It works.', health: 4, standing: 2 } ] },
  { id: 'ath-doping', age: [17, 40], when: doing('athlete', l => l.career.level >= 1), text: 'A man in a very quiet tracksuit offers you a very quiet vitamin.', choices: [
    { pick: 'Take it', chance: 40, win: { text: 'You break a record. You also growl at a lamp post for a week.', standing: 20, karma: -14, health: -6 }, lose: { text: 'You test positive for "all of it".', standing: -35, karma: -14, happiness: -14 } },
    { pick: 'Report him', text: 'He turns out to have supplied half the league. You move up eleven places without running.', standing: 10, karma: 10 },
    { pick: 'Eat a banana, holding eye contact', text: 'He has never been so thoroughly refused.', health: 2, happiness: 6 } ] },
  { id: 'ath-rival', age: [16, 40], when: doing('athlete'), text: 'Your greatest opponent tells the press that you "move like a wardrobe with a dream".', choices: [
    { pick: 'Answer on the field', check: 'fitness', win: { text: 'You win, then hold the door open for them, as a wardrobe would.', standing: 14, happiness: 10 }, lose: { text: 'They win. Somebody has already printed the wardrobe T-shirts.', standing: -8, happiness: -6 } },
    { pick: 'Sell wardrobe T-shirts', text: 'You make $8,000, and they ask for one, signed.', money: 8000, happiness: 7 },
    { pick: 'Invite them to train with you', text: '{who} is good company, and an even better pace-setter.', meet: 'friend', karma: 6, standing: 5 } ] },
  { id: 'ath-final', age: [18, 40], weight: 2, when: doing('athlete', l => l.career.level >= 2), text: 'The world final. The last second. 80,000 people inhale at once, and your ears pop.', choices: [
    { pick: 'Take the glory yourself', check: 'fitness', win: { text: 'Time stops, and then it doesn\'t, and there is only noise. You are a world-beater.', standing: 25, money: 60000, happiness: 16, moment: 'Won a world final in the last second.' }, lose: { text: 'It goes wide. The silence has an echo.', standing: -8, happiness: -12 } },
    { pick: 'Do what you practised', chance: 60, win: { text: 'It is not pretty, but it is gold.', standing: 20, money: 50000, happiness: 13, moment: 'Won a world final the boring way.' }, lose: { text: 'You take silver. It suits you, everyone says. You smile.', standing: 5, happiness: -3 } },
    { pick: 'Stop to help a fallen opponent', text: 'You lose. It is the only thing about the match that anyone remembers, for ever.', standing: 12, karma: 20, happiness: 9, moment: 'Lost a world final and won everyone over.' } ] },
]);

OL.addEvents('musician', [
  { id: 'mus-label', age: [16, 90], when: doing('musician'), text: 'A record label offers you a contract. It is 90 pages long, and page 60 is just the word "ha".', choices: [
    { pick: 'Sign it', text: 'You get $20,000 now, and they get your songs, your name and your second-best coat.', money: 20000, standing: 8, happiness: -4 },
    { pick: 'Negotiate page 60', check: 'smarts', win: { text: 'It now says "ha ha", and you keep your songs. They seem afraid of you.', money: 15000, standing: 12, happiness: 8 }, lose: { text: 'It now says "ha ha ha".', standing: -5, happiness: -4 } },
    { pick: 'Stay independent', text: 'You sell records from the back of a van. You know every buyer by name.', standing: 5, karma: 3, happiness: 6 } ] },
  { id: 'mus-stolen', age: [16, 90], when: doing('musician', l => l.career.level >= 1), text: 'A superstar has a massive hit with your melody. Your mother, or somebody like her, notices first.', choices: [
    { pick: 'Go to court', cost: 2000, check: 'smarts', win: { text: 'You hum it to the jury. The jury hums it back. You win $45,000.', money: 45000, standing: 10, happiness: 9, moment: 'Hummed my way to a court victory.' }, lose: { text: 'It turns out you both stole it from an ice cream van.', happiness: -8, standing: -4 } },
    { pick: 'Release a reply song', text: 'It is called "I Noticed". It is the hit of the summer.', standing: 16, happiness: 10 },
    { pick: 'Ask to sing it together', text: 'You share a stage and, by the final note, a manager.', standing: 13, karma: 5, happiness: 8 } ] },
  { id: 'mus-fall', age: [16, 90], when: doing('musician'), text: 'Mid-solo, you step off the front of the stage.', choices: [
    { pick: 'Keep playing', check: 'fitness', win: { text: 'You never miss a note. The crowd passes you round the arena like a rumour.', standing: 15, happiness: 11, moment: 'Played a solo while being passed over a crowd.' }, lose: { text: 'You land on the bassist. The bassist lands on the drums. It is, technically, percussion.', health: -9, standing: 4 } },
    { pick: 'Lie there and sing the slow one', text: 'Nobody has ever been so moved by someone so horizontal.', standing: 9, health: -3, happiness: 5 },
    { pick: 'Blame the lights', text: 'The lights operator resigns, starts a band, and outsells you.', standing: -5, karma: -4 } ] },
  { id: 'mus-festival', age: [18, 95], weight: 2, when: doing('musician', l => l.career.level >= 2), text: 'You are headlining the biggest festival in the world. It is raining sideways, and the power has just gone.', choices: [
    { pick: 'Sing without a microphone', check: 'happiness', win: { text: 'A hundred thousand people go quiet, then sing it with you. You will think of this when you are very old.', standing: 25, happiness: 18, moment: 'Sang to 100,000 people in the dark.' }, lose: { text: 'The front row says it was lovely. The other 99,900 people clap politely at a distant shape.', standing: 3, happiness: 2 } },
    { pick: 'Start a mudslide', text: 'You go first. The critics give the mudslide five stars.', standing: 12, happiness: 12, looks: -2 },
    { pick: 'Wait in your trailer', text: 'The support act goes on with a lantern and a ukulele, and becomes the most famous person on Earth.', standing: -12, happiness: -7 } ] },
]);

OL.addEvents('actor', [
  { id: 'act-line', age: [16, 95], when: doing('actor'), text: 'It is opening night. You step into the light, open your mouth, and every line you ever learned leaves through the back door.', choices: [
    { pick: 'Make it up', check: 'smarts', win: { text: 'You invent a dead brother, a map and a curse. The writer weeps and adds them to the script.', standing: 14, happiness: 10, moment: 'Improvised an entire second act.' }, lose: { text: 'You describe your own kitchen for four minutes.', standing: -9, happiness: -7 } },
    { pick: 'Stay silent, powerfully', check: 'looks', win: { text: 'The silence lasts two minutes. A critic calls it "the finest acting of the decade".', standing: 15, happiness: 9 }, lose: { text: 'Somebody in row C says the line for you. They get the applause.', standing: -7, happiness: -6 } },
    { pick: 'Ask the audience', text: 'They vote for a happy ending. It was a tragedy. It runs for a year.', standing: 8, happiness: 7 } ] },
  { id: 'act-stunt', age: [18, 75], when: doing('actor'), text: 'The director wants you to do your own stunt. It is "only a small volcano".', choices: [
    { pick: 'Do it', check: 'fitness', win: { text: 'You leap, it erupts, and your hair does something incredible. One take.', standing: 16, happiness: 11, moment: 'Jumped a small volcano for a film.' }, lose: { text: 'You are now slightly shorter.', health: -18, standing: 6, cause: 'doing a stunt over a small volcano' } },
    { pick: 'Use a stunt double', text: 'Your double is so good that they are given the sequel.', standing: -2, karma: 2 },
    { pick: 'Suggest a smaller volcano', text: 'You end up acting next to a birthday candle. The effects team does the rest.', standing: 3, smarts: 2 } ] },
  { id: 'act-gossip', age: [18, 90], when: doing('actor', l => l.career.level >= 1), text: 'A magazine claims that you are secretly three people in a coat.', choices: [
    { pick: 'Deny it', text: 'You deny it in three slightly different voices, because you have a cold. It gets worse.', standing: 7, happiness: 3 },
    { pick: 'Turn up in a very big coat', text: 'The photo is on every phone in the world by teatime.', standing: 13, looks: 3, happiness: 8 },
    { pick: 'Sue them', cost: 1500, chance: 55, win: { text: 'You win $20,000. The judge asks to check the coat first.', money: 20000, happiness: 5 }, lose: { text: 'Their lawyer is three people in a coat. Nobody notices but you.', happiness: -7 } } ] },
  { id: 'act-award', age: [18, 95], weight: 2, when: doing('actor', l => l.career.level >= 2), text: 'You are up for the Golden Curtain, the biggest prize in acting. They open the envelope. It is very quiet.', choices: [
    { pick: 'Practise your losing face', chance: 50, win: { text: 'You win, while wearing your losing face. The photo is iconic.', standing: 24, happiness: 15, moment: 'Won the Golden Curtain with the wrong face on.' }, lose: { text: 'You lose. Your losing face is so good that people think you deserved to win.', standing: 8, happiness: -3 } },
    { pick: 'Stand up before they read it', chance: 40, win: { text: 'It is you! You look psychic.', standing: 26, happiness: 16, moment: 'Won the Golden Curtain, and stood up early.' }, lose: { text: 'You turn it into a stretch. You stretch all the way to the car park.', standing: -10, happiness: -12 } },
    { pick: 'Thank a rival, whatever happens', text: 'You lose, but your seat-side kindness goes round the world. Scripts pour in.', standing: 13, karma: 9 } ] },
]);

OL.addEvents('politician', [
  { id: 'pol-election', followUp: true, when: l => !!l.career && l.career.id === 'politician', text: 'Election night. Your opponent is a local baker, and the baker is handing out free buns.', choices: [
    { pick: 'Run on your record', chance: 58, win: { text: 'The people have spoken, with their mouths full. You keep your seat.', standing: 5, happiness: 8 }, lose: { text: 'The buns were excellent. You are voted out, and drop down a rung.', demote: true, happiness: -12 } },
    { pick: 'Give the speech of your life', check: 'looks', win: { text: 'Even the baker claps. You win in a landslide.', standing: 13, happiness: 12 }, lose: { text: 'You call the town by the wrong name, twice. You drop down a rung.', demote: true, happiness: -12 } },
    { pick: 'Spread a rumour about the buns', chance: 70, win: { text: 'You hint at raisins. The baker is finished.', karma: -12, standing: 3 }, lose: { text: 'The baker eats one live on television, slowly. You drop down a rung.', demote: true, karma: -12, happiness: -10 } } ] },
  { id: 'pol-debate', age: [21, 95], repeat: 9, when: doing('politician'), text: 'In a live debate, your opponent asks for the price of a pint of milk.', choices: [
    { pick: 'Answer', check: 'smarts', win: { text: 'You give the price, the farm and the name of the cow. The cow endorses you.', standing: 14, happiness: 8 }, lose: { text: 'You say "forty dollars". The whole country turns to look at you.', standing: -14, happiness: -8 } },
    { pick: 'Produce a pint of milk and drink it', text: 'It takes a while. Nobody changes the channel.', standing: 9, health: 1 },
    { pick: 'Ask the opponent the price of a goat', text: 'He knows it exactly. He knows it far too exactly. The focus shifts.', standing: 7, happiness: 6 } ] },
  { id: 'pol-scandal', age: [21, 95], when: doing('politician'), text: 'A photo has surfaced of you at nineteen, asleep in a fountain, dressed as a badger.', choices: [
    { pick: 'Own it', text: '"It was a great night," you tell the nation. Your approval has never been higher, particularly among badgers.', standing: 14, happiness: 7, karma: 3 },
    { pick: 'Claim it is a different badger', check: 'smarts', win: { text: 'A lookalike comes forward, thrilled. The story dies.', standing: 3, karma: -5 }, lose: { text: 'An expert compares the ears.', standing: -16, karma: -5, happiness: -8 } },
    { pick: 'Blame the fountain', text: 'An inquiry is held. The fountain is drained. You feel terrible about the fountain.', standing: -4, karma: -4 } ] },
  { id: 'pol-crisis', age: [25, 95], weight: 2, when: doing('politician', l => l.career.level >= 2), text: 'The country has one day of cheese left. Crowds are forming, and they are holding crackers.', choices: [
    { pick: 'Tell the truth', check: 'karma', win: { text: 'You ask people to share. They do. Years later they will tell their grandchildren about the Cheese Winter.', standing: 22, karma: 10, happiness: 9, moment: 'Led the nation through the Cheese Winter.' }, lose: { text: 'You say "Do not panic", and it is the word "panic" that sticks.', standing: -12, happiness: -7 } },
    { pick: 'Make a secret deal with Switzerland', check: 'smarts', win: { text: 'Helicopters arrive at dawn, smelling extraordinary.', standing: 18, smarts: 3 }, lose: { text: 'You are sent nine thousand cuckoo clocks.', standing: -9 } },
    { pick: 'Resign dramatically', text: 'You walk out into the rain. The next day, somebody finds a warehouse full of cheddar.', endCareer: true, happiness: 6, moment: 'Resigned over cheese.' } ] },
]);

OL.addEvents('business', [
  { id: 'biz-viral', age: [18, 95], when: doing('business'), text: 'A film star is photographed using your product completely wrong. Everyone wants one.', choices: [
    { pick: 'Make as many as you can', check: 'smarts', win: { text: 'Every one sells. You have to look up how to write the number.', value: 0.8, standing: 10, happiness: 11 }, lose: { text: 'The craze ends on the day the lorries arrive.', value: -0.3, happiness: -7 } },
    { pick: 'Change the instructions to match', text: 'The wrong way is now the right way. The original customers are furious, and there are nine of them.', value: 0.3, standing: 6 },
    { pick: 'Send the star a thank-you card', text: 'They post the card. It does better than the product.', standing: 12, karma: 3 } ] },
  { id: 'biz-offer', age: [20, 95], when: doing('business', l => l.career.level >= 1), text: 'A giant company called Ombra offers to buy you out. The offer is on a scented card, and the scent is "victory".', choices: [
    { pick: 'Laugh and refuse', text: 'You frame the card. Your staff see you do it, and work like lions.', standing: 14, happiness: 7 },
    { pick: 'Ask for investment instead', check: 'looks', win: { text: 'They pour in money and ask only for a small chair at your table.', value: 0.7, happiness: 8 }, lose: { text: 'They ask for the table.', standing: -6 } },
    { pick: 'Leak the offer', text: 'Three other giants suddenly call. None of them buy, but everyone now thinks you are worth it.', value: 0.35, karma: -5 } ] },
  { id: 'biz-staff', age: [18, 95], repeat: 12, when: doing('business'), text: 'Your staff have gone on strike. Their demands are fair pay, a window, and "an end to the Friday song".', choices: [
    { pick: 'Agree to everything', text: 'They hum the Friday song anyway, out of love.', value: -0.08, standing: 16, karma: 9, happiness: 6 },
    { pick: 'Keep the song', text: 'You get fair pay, a window and a compromise verse.', standing: 6, value: -0.04, happiness: 3 },
    { pick: 'Do all the work yourself', check: 'fitness', win: { text: 'You last nine days. They come back out of concern.', value: 0.05, health: -6 }, lose: { text: 'You post 400 empty boxes. Some customers prefer them.', value: -0.25, health: -7, standing: -8 } } ] },
  { id: 'biz-shares', age: [22, 95], weight: 2, when: doing('business', l => l.career.level >= 2), text: 'Your company joins the stock market tomorrow. A man asks you to ring a bell, and hands you a very small bell.', choices: [
    { pick: 'Ring it like you mean it', check: 'happiness', win: { text: 'The sound carries. The price climbs all day, and somebody faints with joy.', value: 1.2, standing: 12, happiness: 14, moment: 'Took a company public with a very small bell.' }, lose: { text: 'Nobody hears it. Trading starts without you.', value: 0.1, happiness: -3 } },
    { pick: 'Give every worker a share', text: 'The cleaner buys a yacht and names it after you.', value: 0.4, karma: 16, standing: 14, happiness: 12, moment: 'Shared the company with everyone who built it.' },
    { pick: 'Call it off', text: 'You go back to your desk. It is still your desk. You pat it.', happiness: 6, standing: 3 } ] },
]);

OL.addEvents('crime-boss', [
  { id: 'boss-rat', age: [21, 95], when: doing('crime'), text: 'Someone in your crew is talking to the police. The clues are a new watch, a nervous cough and a badge.', choices: [
    { pick: 'Feed them false information', check: 'smarts', win: { text: 'The police raid a yoga class. You send flowers, to both.', heat: -25, standing: 9, happiness: 8 }, lose: { text: 'It turns out you believed your own story and went to the yoga class.', heat: 18, fitness: 1 } },
    { pick: 'Give them a stern talking-to', text: 'They cry, you cry, and they swap sides again. You now have someone inside the police.', heat: -15, karma: 5 },
    { pick: 'Fire them, with a good reference', text: 'They become a very successful event planner.', heat: 6, standing: -3, karma: 6 } ] },
  { id: 'boss-museum', age: [21, 95], when: doing('crime'), text: 'Your crew wants to steal the world\'s largest diamond. The plan has a trapeze in it for no clear reason.', choices: [
    { pick: 'Approve it, trapeze and all', check: 'fitness', win: { text: 'It turns out you really did need the trapeze. You clear $90,000.', money: 90000, standing: 20, heat: 25, karma: -10, happiness: 12, moment: 'Stole a diamond by trapeze.' }, lose: { text: 'You spend the night swinging gently above a guard who is reading a novel.', heat: 25, standing: -8, health: -6 } },
    { pick: 'Swap in a fake and sell tickets to see it', text: 'You make $15,000, and nobody can work out what the crime is.', money: 15000, heat: 6, smarts: 2 },
    { pick: 'Say no', text: 'They sell the trapeze. Somebody was quite attached to it.', standing: -5, karma: 4 } ] },
  { id: 'boss-dinner', age: [21, 95], when: doing('crime'), text: 'All the city\'s bosses sit down for a peace dinner. Someone has made place cards. Yours says "{name}, probably".', choices: [
    { pick: 'Propose a truce', check: 'karma', win: { text: 'The city is quiet for a year. A florist weeps with relief.', heat: -20, standing: 12, karma: 8 }, lose: { text: 'It is sealed with a toast, and broken during the toast.', standing: -7, heat: 8 } },
    { pick: 'Take the seat at the head', check: 'looks', win: { text: 'Nobody stops you. That is how it is done.', standing: 20, happiness: 9, moment: 'Sat at the head of the table, and nobody argued.' }, lose: { text: 'It is a booster seat. Somebody brought a grandchild.', standing: -8, happiness: -5 } },
    { pick: 'Steal the cutlery', text: 'By dessert everyone is eating with their hands, and suspicious.', money: 1200, happiness: 7, heat: 4 } ] },
  { id: 'boss-detective', age: [21, 95], weight: 2, when: doing('crime', l => l.career.level >= 1), text: 'Detective Ada Quill has chased you for years. Tonight she sits down opposite you and orders the same soup.', choices: [
    { pick: 'Talk honestly', text: 'You talk until closing. She says, "Next time I am on duty." You almost look forward to it.', heat: -10, karma: 6, happiness: 6 },
    { pick: 'Swap briefcases', check: 'smarts', win: { text: 'Hers contains nine years of evidence, and a sandwich. You burn the evidence.', heat: -45, happiness: 9, moment: 'Swapped briefcases with Detective Quill.' }, lose: { text: 'She swapped them first.', heat: 30, happiness: -8 } },
    { pick: 'Turn yourself in', text: 'She is so moved that she carries your bag. You plead guilty, and sleep well for the first time in years.', endCareer: true, sentence: 0.4, karma: 22, moment: 'Turned myself in to Detective Quill.' } ] },
]);

OL.addEvents('royal', [
  { id: 'royal-letter', age: [18, 60], weight: 0.04, when: l => !l.career && !l.prison, text: 'A letter arrives with a wax seal the size of a biscuit. You are, it says, the long-lost relative of the royal family of Lower Vessen.', choices: [
    { pick: 'Accept your destiny', text: 'Destiny is nine square miles, with one castle and a goat with diplomatic immunity. You are given a sash.', career: ['royal', ''], happiness: 15, flags: 'royal' },
    { pick: 'Ask them to check again', text: 'They do. It is definitely you. They leave the sash with a neighbour, and you never collect it.', smarts: 2 },
    { pick: 'Eat the seal', text: 'It is wax. It was always going to be wax.', happiness: 4, health: -1 } ] },
  { id: 'royal-secret', age: [21, 60], weight: 0.15, cast: 'partner', when: l => !l.career, text: '{who} puts down the shopping and takes a breath. "I should have told you. I am third in line to the throne of Lower Vessen."', choices: [
    { pick: 'Marry {who} anyway', text: 'You are married in a cathedral the size of a garage, by a bishop on tiptoe. You are given a title, and a sash that nearly fits.', becomes: 'spouse', bond: 15, career: ['royal', ''], happiness: 16, flags: 'royal', moment: 'Married {who}, and into a throne.' },
    { pick: 'Ask {who} to give it up', check: 'karma', win: { text: '{who} posts the crown back in a padded envelope. "It gave me headaches."', bond: 20, happiness: 9 }, lose: { text: '{who} goes home to do their duty. You get a postcard with their face on the stamp.', becomes: 'ex', happiness: -12 } },
    { pick: 'Curtsy and never stop', text: 'It is funny for about four days.', bond: -4, happiness: 6 } ] },
  { id: 'royal-toddler', age: [2, 12], when: doing('royal'), text: 'It is the National Day of Lower Vessen. You are on a balcony, and you have found the microphone.', choices: [
    { pick: 'Say "bum"', text: 'It is the most quoted royal address in history.', standing: 12, happiness: 10, moment: 'Addressed the nation. Said "bum".' },
    { pick: 'Wave nicely', text: 'An old man in the crowd has something in his eye.', standing: 7, karma: 3 },
    { pick: 'Declare war', text: 'You choose the sea. The navy, which is Colin, spends the afternoon hitting it with a stick.', standing: 6, happiness: 8 } ] },
  { id: 'royal-portrait', age: [18, 100], when: doing('royal'), text: 'Your official portrait is unveiled. It is a magnificent painting of a horse.', choices: [
    { pick: 'Praise it', text: 'The painter breathes out for the first time in a month. The horse portrait goes on the coins.', standing: 10, karma: 6 },
    { pick: 'Ask where you are', text: '"You are the feeling," says the painter. You find that you agree.', standing: 5, happiness: 6 },
    { pick: 'Appoint the horse', text: 'The horse is now Minister for Transport. The trains improve.', standing: 12, happiness: 9 } ] },
  { id: 'royal-impostor', age: [18, 100], when: doing('royal'), text: 'A stranger arrives claiming to be the true heir. They have a birthmark in the shape of the country, and also a map of it, for comparison.', choices: [
    { pick: 'Challenge them to a quiz', check: 'smarts', win: { text: 'They cannot name the national soup. Nobody can forget the national soup. They leave by the moat.', standing: 14, happiness: 8 }, lose: { text: 'They win, and are given your bedroom. It takes a year to get it back.', standing: -13, happiness: -8 } },
    { pick: 'Welcome them as family', text: '{who} turns out to be wonderful, and not remotely related to anyone.', meet: 'friend', karma: 9, standing: 6, happiness: 6 },
    { pick: 'Offer them the job', text: 'They do one week of ribbon cutting, and flee in the night.', standing: 4, happiness: 9 } ] },
  { id: 'royal-revolt', age: [20, 100], repeat: 15, weight: 2, when: doing('royal', l => l.career.level >= 1), text: 'There are protesters at the castle gate. All 60 of them. They want to know what a monarchy is for.', choices: [
    { pick: 'Invite them in for soup', check: 'karma', win: { text: 'They stay until midnight and do the washing-up. "Fine," says their leader. "But you are on probation."', standing: 18, karma: 6, happiness: 8 }, lose: { text: 'It is the national soup. The protest doubles in size.', standing: -14 } },
    { pick: 'Give a speech from the balcony', check: 'looks', win: { text: 'You admit that you have been wondering too. There is a long pause, then a cheer.', standing: 16, happiness: 7 }, lose: { text: 'The microphone is off. You mime a very sincere apology.', standing: -9 } },
    { pick: 'Agree with them and abdicate', text: 'You climb over the gate and join the crowd. Somebody lends you a placard.', endCareer: true, karma: 14, happiness: 9, moment: 'Joined a protest against myself.' } ] },
]);
