// Things to own, do, catch and get arrested for.
OL.homes = {
  boat: { name: 'Leaky houseboat', price: 38000 },
  studio: { name: 'Studio above a drum shop', price: 85000 },
  terrace: { name: 'Narrow house with a wide cat flap', price: 170000 },
  cottage: { name: 'Cottage with opinions', price: 260000 },
  modern: { name: 'Glass box, no curtains', price: 520000 },
  manor: { name: 'Manor with a disputed ghost', price: 1400000 },
};
OL.carTypes = {
  rust: { name: 'Mostly rust', price: 1200, looks: 0 },
  sensible: { name: 'Sensible hatchback', price: 9000, looks: 1 },
  van: { name: 'Van with a mural of a wolf', price: 14000, looks: 3 },
  electric: { name: 'Silent electric thing', price: 34000, looks: 3 },
  sports: { name: 'Sports car, no boot space', price: 95000, looks: 7 },
  vintage: { name: 'Vintage tourer with a horn that sings', price: 210000, looks: 9 },
};
// mean and swing are yearly percentages.
OL.funds = {
  safe: { name: 'Grandmother Savings Bank', note: 'Slow and safe', mean: 2.5, swing: 1 },
  market: { name: 'The Whole Market Fund', note: 'Up most years', mean: 6.5, swing: 14 },
  wild: { name: 'Moon Potato Futures', note: 'Nobody knows what these are', mean: 8, swing: 65 },
};
// life: typical years lived.
OL.pets = {
  dog: { price: 300, life: 12 }, cat: { price: 150, life: 15 }, rabbit: { price: 60, life: 8 },
  parrot: { price: 500, life: 40 }, tortoise: { price: 250, life: 90 }, goat: { price: 200, life: 15 },
};
OL.petNames = 'Biscuit Admiral Turnip Doris Waffles Gerald Pickle Moth Baroness Crumb Sprocket Nigel Olive Trousers Fig Colonel'.split(' ');

OL.hobbies = {
  music: { name: 'Play music', lines: ['You learn a song with four chords. A neighbour learns to like it.', 'You practise scales until the dog leaves.', 'For one whole minute, it sounds like a real song.'] },
  acting: { name: 'Act', lines: ['You die on stage three times. Your best yet.', 'You practise crying at the bus stop. Someone gives you a tissue and their number for a therapist.', 'You learn to walk like a duke.'] },
  sport: { name: 'Play sport', fitness: 3, lines: ['You score. It is for the other team, but the technique is lovely.', 'You train in the rain and feel like a film.', 'Your coach says "not bad", which is the highest score.'] },
  painting: { name: 'Paint', lines: ['You paint a pear. It looks back.', 'You discover blue. Everything is blue now.', 'Someone thinks your drop cloth is the painting. They offer $20.'] },
  writing: { name: 'Write', smarts: 1, lines: ['You write 400 words and delete 390. The ten are good.', 'You name a villain after your landlord.', 'You finish a chapter at 2 a.m. and bow to nobody.'] },
  chess: { name: 'Play chess', smarts: 2, lines: ['You lose to a nine-year-old. The nine-year-old says "good game", and that hurts more.', 'You sacrifice your queen by accident. It works.', 'You see five moves ahead, then forget which one you are on.'] },
  cooking: { name: 'Cook', lines: ['The smoke alarm gives you a standing ovation.', 'You make a soup so good that you eat it standing up.', 'You flip a pancake. It is still up there.'] },
  garden: { name: 'Garden', health: 1, lines: ['You grow one tomato. It costs about $90 all in.', 'You win a long war with a slug, on points.', 'Something comes up that you did not plant. You water it anyway.'] },
};

// Each trip picks one line.
OL.trips = {
  caravan: { name: 'A caravan in a field', cost: 200, lines: ['It rains for six days. You play cards by torchlight and have the time of your life.', 'A cow puts its whole head through the window, twice.'] },
  coast: { name: 'Fishing village in Portugal', cost: 900, lines: ['You are adopted by a grandmother who only communicates through sardines.', 'You help pull in a net and are paid in applause.'] },
  mountains: { name: 'Hiking in the Andes', cost: 2200, lines: ['A llama leads you to a view you would never have found. It wants a tip.', 'You reach the top above the clouds and forget every email you ever sent.'] },
  desert: { name: 'Stargazing in Namibia', cost: 2600, lines: ['There are so many stars that you apologise for the ones you ignored at home.', 'The guide points at a planet. The planet, you feel, points back.'] },
  trains: { name: 'Night trains across Europe', cost: 1800, lines: ['You share a cabin with a retired clown who does not snore, but does honk.', 'You wake up in a different country from your shoes.'] },
  islands: { name: 'Island hopping in Indonesia', cost: 2400, lines: ['A monkey steals your hat. It looks better on the monkey.', 'You swim beside a turtle for ten minutes. Neither of you is in a hurry.'] },
  ice: { name: 'An ice hotel in Finland', cost: 3200, lines: ['The bed is ice, the glass is ice, and the bill is somehow also chilling.', 'The sky turns green and moves. Nobody in the group says a word.'] },
  cruise: { name: 'A very large cruise', cost: 5000, lines: ['You win the limbo contest and are recognised at breakfast for a week.', 'You get lost on deck nine and are found, tanned, on deck two.'] },
};

// sentence: years if convicted. Under 18s get community service instead.
OL.crimes = {
  sweets: { name: 'Pinch sweets from a shop', age: 10, stat: 'smarts', ease: 25, loot: [3, 20], sentence: 1, win: 'You walk out with rustling pockets and a pounding heart.' },
  wallet: { name: 'Pick a pocket', age: 14, stat: 'smarts', ease: 10, loot: [20, 300], sentence: 1, win: 'You bump, you apologise, you leave richer.' },
  scam: { name: 'Sell fake antiques', age: 18, stat: 'smarts', ease: 5, loot: [500, 6000], sentence: 2, win: 'You sell a "Roman" toaster. The buyer cries with joy.' },
  car: { name: 'Steal a car', age: 18, stat: 'fitness', ease: -5, loot: [2000, 15000], sentence: 3, win: 'It is gone in sixty seconds, after nine minutes with the wrong key.' },
  house: { name: 'Burgle a mansion', age: 18, stat: 'fitness', ease: -12, loot: [3000, 40000], sentence: 5, win: 'You leave with a sack. You really did bring a sack.' },
  bank: { name: 'Rob the bank through a tunnel', age: 21, stat: 'smarts', ease: -30, loot: [80000, 600000], sentence: 12, win: 'You come up in the vault, not the bakery like last time.' },
  murder: { name: 'Murder', age: 999, sentence: 22 },
  spree: { name: 'A long list of crimes', age: 999, sentence: 4 }, // when small crimes add up
  empire: { name: 'Run a criminal empire', age: 999, sentence: 10 }, // only charged to crime bosses
  villainy: { name: 'Supervillainy', age: 999, sentence: 8 }, // only charged to exposed villains
};

// drain: health lost each year. mild ones often pass without treatment, others rarely do.
OL.illnesses = {
  flu: { name: 'Dramatic flu', drain: 4, from: 3, cost: 60, cure: 90, mild: true },
  back: { name: 'Treacherous back', drain: 3, from: 30, cost: 400, cure: 60, mild: true },
  tooth: { name: 'Vengeful tooth', drain: 3, from: 8, cost: 250, cure: 95, mild: false },
  allergy: { name: 'Allergy to something in the house', drain: 2, from: 4, cost: 120, cure: 70, mild: true },
  pressure: { name: 'High blood pressure', drain: 3, from: 40, cost: 500, cure: 65, mild: false },
  sugar: { name: 'Diabetes', drain: 3, from: 35, cost: 700, cure: 45, mild: false },
  lungs: { name: 'Pneumonia', drain: 6, from: 50, cost: 1500, cure: 75, mild: false },
  heart: { name: 'Heart disease', drain: 6, from: 50, cost: 6000, cure: 50, mild: false },
  cancer: { name: 'Cancer', drain: 9, from: 35, cost: 9000, cure: 48, mild: false },
};
['You learn to tell the time by which door is banging.', 'You trade a pudding for a paperback with no ending, and write your own.', 'You name the spider. The spider has a longer sentence than you.', 'You do so many press-ups that the floor starts to give.']
  .forEach(text => OL.flavor.push({ age: [18, 130], where: 'prison', text }));
