// The eight powers. weak: the weakness, and when it bites (power odds drop by 25).
// uses: things to do with the power in everyday life. secret: how much each one risks the secret identity.
(() => {
  const at = where => l => !!l.school && (!where || l.school.at === where);
  const works = l => !!l.job;
  const grown = l => l.age >= 18;
  const famous = id => l => !!l.career && l.career.id === id;

  OL.powers = {
    flight: { name: 'Flight', sound: 'FWOOOSH!', masks: ['The Weathercock', 'Kestrel Nine', 'Skylark Major', 'The Upward Menace'],
      weak: { text: 'Low spirits. You sink when Happiness is under 40.', when: l => l.stats.happiness < 40 },
      uses: [
        { id: 'commute', label: 'Fly to avoid the traffic', secret: 6, out: { text: 'You wave at a pilot. The pilot decides to retire.', happiness: 9 } },
        { id: 'holiday', label: 'Fly yourself on holiday', secret: 5, out: { text: 'You land on a beach with bugs in your teeth and sand in your cape. Perfect.', happiness: 12, health: 1 } },
        { id: 'courier', label: 'Deliver parcels by air', secret: 9, when: grown, out: { text: 'You become the fastest courier in the world. Your only bad review is from a goose.', money: 6000 } },
      ] },
    strength: { name: 'Super strength', sound: 'KRUMP!', masks: ['Anvil Rose', 'The Quiet Bulldozer', 'Granite Sunday', 'The Lift'],
      weak: { text: 'Poor health. You are only as strong as you feel when Health is under 45.', when: l => l.stats.health < 45 },
      uses: [
        { id: 'jars', label: 'Open every jar in the street', secret: 4, out: { text: 'A queue forms. You are paid in pickles and gratitude.', karma: 6, happiness: 6 } },
        { id: 'pianos', label: 'Move pianos for cash', secret: 8, when: grown, out: { text: 'You carry one under each arm. "They are hollow," you explain.', money: 5000 } },
        { id: 'match', label: 'Carry your team, literally', secret: 11, when: famous('athlete'), out: { text: 'You win by an amount the scoreboard has no digits for.', standing: 18, karma: -4 } },
      ] },
    speed: { name: 'Super speed', sound: 'ZIPPP!', masks: ['Second Hand', 'The Blurred Baker', 'Half Past Lightning', 'Early Bird'],
      weak: { text: 'Tired legs. You stumble when Fitness is under 40.', when: l => l.stats.fitness < 40 },
      uses: [
        { id: 'sportsday', label: 'Win every race on sports day', secret: 10, when: at('school'), out: { text: 'You finish the 100 metres before the starting gun has finished being loud.', happiness: 9, looks: 2, karma: -3 } },
        { id: 'record', label: 'Dominate the season', secret: 11, when: famous('athlete'), out: { text: 'You have to run the last lap backwards to keep it interesting.', standing: 20, karma: -4 } },
        { id: 'desk', label: 'Do a month\'s work by lunch', secret: 5, when: works, out: { text: 'Your keyboard is smoking slightly. {boss} brings it a biscuit.', performance: 24 } },
        { id: 'library', label: 'Read an entire library', secret: 4, out: { text: 'It takes nine minutes. You are asked to leave because of the draught.', smarts: 7 } },
      ] },
    invisibility: { name: 'Invisibility', sound: 'FFFT.', masks: ['Nobody\'s Aunt', 'The Empty Coat', 'Window Pane', 'Mister Absent'],
      weak: { text: 'Vanity. You are too good-looking to vanish properly when Looks are over 80.', when: l => l.stats.looks > 80 },
      uses: [
        { id: 'staffroom', label: 'Sneak a look at the exam papers', secret: 7, when: at(), out: { text: 'You find the answers, and learn that teachers dance at lunch.', grades: 20, karma: -6 } },
        { id: 'shows', label: 'See every show in town for free', secret: 4, out: { text: 'Someone sits on you during the second act. It was worth it.', happiness: 11, karma: -2 } },
        { id: 'boss', label: 'Follow your boss for a day', secret: 5, when: works, out: { text: 'You learn that {boss} is lonely, loves trains and is about to approve raises. You mention trains.', performance: 18, karma: -3 } },
        { id: 'haunt', label: 'Haunt someone who deserves it', secret: 6, out: { text: 'A cruel landlord gives back nine deposits and starts going to church.', karma: 7, happiness: 8 } },
      ] },
    mind: { name: 'Mind reading', sound: 'HMMMM...', masks: ['The Eavesdropper', 'Penny Forethought', 'Loud Thoughts', 'The Listener'],
      weak: { text: 'A guilty conscience. Your own thoughts drown out the rest when Karma is under 35.', when: l => l.stats.karma < 35 },
      uses: [
        { id: 'test', label: 'Read your teacher\'s mind in a test', secret: 6, when: at(), out: { text: 'The answers are all there, along with a shopping list and some real worry about a cat called Keith.', grades: 24, karma: -6 } },
        { id: 'poker', label: 'Play cards for money', secret: 9, when: grown, out: { text: 'You fold a brilliant hand now and then, to be polite.', money: 9000, karma: -7 } },
        { id: 'meeting', label: 'Say exactly what the boss wants to hear', secret: 5, when: works, out: { text: '{boss} wants to hear "Let us end this meeting". You are a hero to all.', performance: 20 } },
        { id: 'listen', label: 'Help someone who cannot say it', secret: 3, out: { text: 'You sit down next to a stranger and say the one thing they needed. They never find out how you knew.', karma: 9, happiness: 6 } },
      ] },
    healing: { name: 'Healing', sound: 'SHIMMM!', masks: ['Doctor Dandelion', 'The Second Opinion', 'Mend', 'Sister Sunday'],
      weak: { text: 'It costs you. You have nothing to give when Health is under 40.', when: l => l.stats.health < 40 },
      uses: [
        { id: 'self', label: 'Heal yourself', secret: 2, out: { text: 'Everything clicks back into place, including a toe you had written off.', health: 25, cured: true } },
        { id: 'ward', label: 'Walk through a hospital at night', secret: 9, out: { text: 'By morning, 40 people are asking for breakfast and their shoes. You sleep for two days.', karma: 14, health: -6, happiness: 9 } },
        { id: 'glow', label: 'Fix your own face', secret: 5, out: { text: 'You glow. People ask what cream you use. You say "Mostly guilt."', looks: 9 } },
      ] },
    rewind: { name: 'Time rewind', sound: 'KCOT-KCIT!', masks: ['Yesterday\'s Problem', 'The Second Chance', 'Professor Again', 'Leap Year'],
      weak: { text: 'A muddled mind. You lose your place when Smarts are under 45.', when: l => l.stats.smarts < 45 },
      uses: [
        { id: 'quiz', label: 'Replay a test until it is perfect', secret: 3, when: at(), out: { text: 'You sit the same exam eleven times. You are very hungry.', grades: 22, karma: -4 } },
        { id: 'race', label: 'Bet on a race you have already seen', secret: 8, when: grown, out: { text: 'You back a horse called Obviously.', money: 8000, karma: -6 } },
        { id: 'sorry', label: 'Take back something you said', secret: 2, out: { text: 'You go back ten seconds and just say "I missed you" instead. It is a much better evening.', happiness: 9, karma: 5 } },
      ] },
    elements: { name: 'Elemental control', sound: 'KRAKOOOM!', masks: ['Kettle Storm', 'The Fourth Season', 'Ember Alderman', 'Low Pressure'], kinds: ['fire', 'water', 'wind', 'earth'],
      weak: { text: 'Strong feelings. It gets away from you when Happiness is under 30 or over 90.', when: l => l.stats.happiness < 30 || l.stats.happiness > 90 },
      uses: [
        { id: 'show', label: 'Put on a private show', secret: 5, out: { text: 'You make the {element} dance. It bows. You bow back.', happiness: 11 } },
        { id: 'garden', label: 'Fix the weather for the village fair', secret: 6, out: { text: 'It is perfect for nine hours. A marrow the size of a canoe wins.', karma: 8, happiness: 5 } },
        { id: 'power', label: 'Sell very cheap electricity', secret: 9, when: grown, out: { text: 'You run the town off your own temper. The inspector finds a hamster wheel, and is satisfied.', money: 7000 } },
      ] },
  };

  // from, to: ages when a power with this origin first shows itself.
  OL.origins = {
    born: { name: 'Born with it', from: 1, to: 4 },
    object: { name: 'Strange object', from: 6, to: 17 },
    blood: { name: 'Family bloodline', from: 8, to: 15 },
    lab: { name: 'Lab accident', from: 14, to: 27 },
  };

  OL.ranks = {
    hero: ['Local Rumour', 'Neighbourhood Hero', 'City Champion', 'National Treasure', 'World Legend'],
    villain: ['Local Nuisance', 'Known Menace', 'Public Enemy', 'Supervillain', 'Nightmare of Nations'],
  };

  // Other powered people. They can become allies, enemies or family.
  OL.supers = [
    { name: 'The Night Librarian', side: 'hero', gender: 'f', about: 'Can silence anything. Fines are severe.' },
    { name: 'Captain Casserole', side: 'hero', gender: 'm', about: 'Oven-hot fists and enough for everyone.' },
    { name: 'Polite Thunder', side: 'hero', gender: 'n', about: 'Always knocks. The knock flattens the door.' },
    { name: 'Lady Lamplight', side: 'hero', gender: 'f', about: 'Throws light like knives. Afraid of the dark.' },
    { name: 'The Brass Heron', side: 'hero', gender: 'm', about: 'Can stand on one leg for a week. Strikes once.' },
    { name: 'Tomorrow Girl', side: 'hero', gender: 'f', about: 'Sees one day ahead. Has never enjoyed a surprise.' },
    { name: 'Professor Damp', side: 'villain', gender: 'm', about: 'Controls mould. Nobody visits.' },
    { name: 'The Understudy', side: 'villain', gender: 'n', about: 'Can become anyone, but never gets the applause.' },
    { name: 'Baroness Static', side: 'villain', gender: 'f', about: 'Commands every balloon and jumper in the city.' },
    { name: 'Cardinal Soup', side: 'villain', gender: 'm', about: 'Nobody has ever seen the bottom of the bowl.' },
    { name: 'Madame Origami', side: 'villain', gender: 'f', about: 'Folds anything flat. Cars. Banks. Tuesday.' },
    { name: 'The Fortnight', side: 'villain', gender: 'n', about: 'Unstoppable for exactly two weeks a year.' },
  ];

  // How a powered life is remembered. First match wins within each path.
  OL.endings = [
    { when: (p, l) => l.flags['ended-world'], title: 'The Last Sound Anyone Heard', text: 'There is no funeral, and nobody to be late for it. Somewhere, a very good "chunk" is still echoing.' },
    { path: 'villain', when: (p, l) => OL.emp(l).lands >= 6, title: 'The Owner of Everything', text: 'Seven billion people are given the day off. Most of them stay at home, just in case it is a test.' },
    { path: 'villain', when: (p, l) => l.kills >= 12, title: 'The Reason People Lock Their Doors', text: 'They bury you very deep, and then they check. {alias} is still what parents say when the light goes off.' },
    { when: (p, l) => p.id === 'rewind' && l.loops >= 25, title: 'The One Who Kept Coming Back', text: 'You lived more years than there are on the stone. In the end, you simply decided that this one was good enough to keep.' },
    { path: 'hero', when: p => p.rep >= 75 && p.exposed, title: 'The Hero With a Known Address', text: 'The whole city lines the street, and the sky is full of people who learned to fly because of you, mostly in planes.' },
    { path: 'hero', when: p => p.rep >= 75, title: 'The Mask Nobody Lifted', text: 'They build a statue of {alias}. At the back of the crowd, your family looks up at it and says nothing at all.' },
    { path: 'hero', when: p => p.rep >= 35, title: 'The Hero of Several Streets', text: 'You never saved the world. You saved about four hundred people in it, and every one of them came.' },
    { path: 'hero', when: () => true, title: 'The Hero Who Tried', text: 'The cape is found at the back of a wardrobe, carefully ironed.' },
    { path: 'villain', when: p => p.rep >= 75 && p.exposed, title: 'The Name They Whisper', text: 'Your funeral has nine hundred guards and one mourner, who is there to make sure.' },
    { path: 'villain', when: p => p.rep >= 75, title: 'The Villain Next Door', text: 'The neighbours tell reporters that you were quiet and always returned the ladder. Below the shed, they find the submarine.' },
    { path: 'villain', when: p => p.rep >= 35, title: 'The Almost Mastermind', text: 'The last plan is still on your desk. It would have worked, apart from the ostrich.' },
    { path: 'villain', when: () => true, title: 'The Villain With a Day Job', text: 'You leave behind one unfinished death ray, now used by your niece to dry her hair.' },
    { path: 'hidden', when: p => p.exposed, title: 'The Secret Everyone Knew', text: 'You only ever wanted to be ordinary. The whole street pretended for years, out of love.' },
    { path: 'hidden', when: p => p.level >= 7, title: 'The Greatest Hero Who Never Was', text: 'You could have moved mountains. You moved a few plant pots, when nobody was looking, and you were happy.' },
    { path: 'hidden', when: () => true, title: 'The Perfectly Ordinary Person', text: 'Nobody ever knew. In your diary, on the last page, is one line: "It was {power}. It was wonderful."' },
  ];
})();
