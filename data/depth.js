// What your actions add up to: habits, traits, dreams and trophies.
(() => {
  // Which habit an action builds. The first pattern that matches its id counts.
  OL.habits = [
    [/^(kill|victim)-/, 'blood'],
    [/^(study|books|evening|teacher|hobby-(chess|writing)|politician-law|school-exam)/, 'mind'],
    [/^(mingle|date|flatter|babble|royal-(ribbon|ball)|politician-doors|actor-audition)/, 'charm'],
    [/^(trip|skive|escape|driving|power-(push|use|breakout|rescue)|athlete-compete)/, 'bold'],
    [/^(work-hard|ask-promotion|business-(launch|team)|athlete-train|musician-tour)/, 'grind'],
    [/^(coast|walk|therapy|crime-low|power-lay-low)/, 'ease'],
    [/^(gym|yard|wobble|hobby-sport|checkup|power-train)/, 'body'],
    [/^(hobby-(music|acting|painting)|musician-(gig|song)|actor-class)/, 'art'],
    [/^(hobby-(cooking|garden)|pet)/, 'home'],
    [/^(time|gift|teach|help|hug|letter|reconnect|propose)/, 'love'],
    [/^(neighbour|volunteer|donate|behave|truce|royal-charity|power-(patrol|mission|save))/, 'kind'],
    [/^(argue|prank|scream|wrong|power-(scheme|menace|conquer|machine)|crime-turf)/, 'cruel'],
    [/^(crime-|heat-|politician-lobby)/, 'crook'],
  ];

  // at: how much of a habit earns the trait. check: the stat checks it helps, by 12. hates: the trait it rules out.
  OL.traits = {
    bookworm: { name: 'Bookworm', habit: 'mind', at: 28, check: ['smarts'], text: 'Better odds on anything that needs Smarts.', gain: 'You finish a book, look up and it is Thursday. You are a bookworm now.' },
    charmer: { name: 'Charmer', habit: 'charm', at: 30, check: ['looks', 'happiness'], text: 'Better odds on anything that needs Looks or good spirits.', gain: 'A stranger gives you their seat, their sandwich and their life story. You are a charmer now.' },
    daredevil: { name: 'Daredevil', habit: 'bold', at: 24, check: ['fitness', 'power'], text: 'Better odds with Fitness and powers, but you bruise more.', gain: 'You notice that you have stopped asking "Is this safe?". You are a daredevil now.' },
    workhorse: { name: 'Workhorse', habit: 'grind', at: 24, hates: 'spirit', text: 'Working hard counts half as much again, but happiness settles lower.', gain: 'You finish early, look around and pick up someone else\'s work. You are a workhorse now.' },
    spirit: { name: 'Free Spirit', habit: 'ease', at: 30, hates: 'workhorse', text: 'Your happiness settles higher.', gain: 'You realise you have not worn a watch for a year. You are a free spirit now.' },
    iron: { name: 'Iron Body', habit: 'body', at: 40, text: 'Age and illness wear you down more slowly.', gain: 'You bump into a lamp post. The lamp post is sent for repairs. You have an iron body now.' },
    artist: { name: 'Artist', habit: 'art', at: 36, text: 'You learn hobbies half as fast again.', gain: 'You see a cracked wall and stand in front of it for an hour. You are an artist now.' },
    nester: { name: 'Homemaker', habit: 'home', at: 26, text: 'Living costs are 15% lower.', gain: 'Everybody ends up in your kitchen. You are a homemaker now.' },
    heart: { name: 'Big Heart', habit: 'love', at: 44, text: 'The people you love never drift away by themselves.', gain: 'You own forty birthday cards, ready to go. You have a big heart now.' },
    good: { name: 'Good Egg', habit: 'kind', at: 32, check: ['karma'], hates: 'ruthless', text: 'People believe you: better odds on Karma.', gain: 'A lost child, a lost dog and a lost tourist all come to you in one day. You are a good egg now.' },
    ruthless: { name: 'Ruthless', habit: 'cruel', at: 18, hates: 'good', text: 'A quarter more money from your schemes and deals, but bonds fade faster.', gain: 'You win an argument with a door. The door apologises. You are ruthless now.' },
    cold: { name: 'Cold Blood', habit: 'blood', at: 6, text: 'Better odds on every murder, and no guilt afterwards.', gain: 'You wash your hands, look in the mirror and feel nothing at all. You check again. You are cold-blooded now.' },
    fingers: { name: 'Light Fingers', habit: 'crook', at: 13, text: 'Better odds on every crime.', gain: 'You get home and find a watch in your pocket. You do not remember it. You have light fingers now.' },
  };
  OL.MAX_TRAITS = 5;

  const top = id => l => !!l.flags[`top-${id}`];
  const skill = (id, n) => l => (l.hobbies[id] || 0) >= n;
  const family = (l, role) => l.people.filter(p => p.role === role).length;
  // from, to: ages when it can be dreamed up. show: how far along you are.
  OL.goals = {
    dog: { name: 'Have a pet of my own', from: 5, to: 60, done: l => l.people.some(p => p.role === 'pet'), start: 'You draw a dog. You write "SOON" underneath it.' },
    grades: { name: 'Finish school with an A', from: 5, to: 16, done: l => l.finalGrade >= 85, start: 'You sharpen eleven pencils and line them up by height.' },
    best: { name: 'Have three good friends at once', from: 5, to: 99, done: l => OL.living(l, 'friend').filter(p => p.bond >= 60).length >= 3, show: l => `${Math.min(3, OL.living(l, 'friend').filter(p => p.bond >= 60).length)} of 3 with a bond of 60`, start: 'You design a clubhouse. It has three chairs and a strict soup policy.' },
    music: { name: 'Play music really well', from: 5, to: 60, done: skill('music', 70), show: l => `Skill ${l.hobbies.music || 0} of 70`, start: 'You practise bowing, to save time later.' },
    strong: { name: 'Get into the shape of my life', from: 13, to: 65, done: l => l.stats.fitness >= 85, show: l => `Fitness ${l.stats.fitness} of 85`, start: 'You buy one dumbbell. You will buy the other when you have earned it.' },
    degree: { name: 'Get a degree', from: 13, to: 60, done: l => l.degrees.length > 0, start: 'You practise signing your name with letters after it.' },
    champion: { name: 'Be a sports champion', from: 5, to: 28, done: l => !!(l.career && l.career.titles) || l.flags['won-title'], start: 'You win an imaginary final in the garden. The hedge takes it badly.' },
    star: { name: 'Become famous on stage or screen', from: 5, to: 50, done: l => (l.career && ['musician', 'actor'].includes(l.career.id) && l.career.level >= 3) || top('musician')(l) || top('actor')(l), start: 'You thank everyone you have ever met, in the bathroom mirror.' },
    rich: { name: 'Be worth a million dollars', from: 13, to: 80, done: l => OL.netWorth(l) >= 1e6, show: l => `${OL.cash(Math.max(0, OL.netWorth(l)))} of $1,000,000`, start: 'You open a savings account and name it "Baby Million".' },
    house: { name: 'Own a home', from: 13, to: 80, done: l => l.houses.length > 0, start: 'You save a photo of a front door. Then forty more.' },
    love: { name: 'Marry someone wonderful', from: 18, to: 80, done: l => family(l, 'spouse') > 0, start: 'You decide to be brave about it.' },
    clan: { name: 'Raise three children', from: 18, to: 45, done: l => family(l, 'child') >= 3, show: l => `${Math.min(3, family(l, 'child'))} of 3`, start: 'You start noticing how many people fit round a table.' },
    boss: { name: 'Run something that has my name on it', from: 13, to: 60, done: l => (l.career && l.career.id === 'business' && l.career.level >= 2) || top('business')(l) || (l.job && l.job.level >= 3), start: 'You design the sign first. It is a very good sign.' },
    lead: { name: 'Get elected', from: 13, to: 70, done: l => (l.career && l.career.id === 'politician' && l.career.level >= 1) || top('politician')(l), start: 'You practise kissing babies on a melon.' },
    saint: { name: 'Leave people better than I found them', from: 13, to: 99, done: l => l.stats.karma >= 90, show: l => `Karma ${l.stats.karma} of 90`, start: 'You start with the neighbours, then the neighbours\' neighbours.' },
    trips: { name: 'See the world: five big trips', from: 18, to: 80, done: l => (l.deeds.trips || 0) >= 5, show: l => `${l.deeds.trips || 0} of 5`, start: 'You buy a map and a lot of pins.' },
    crown: { name: 'Pull off the crime of the century', from: 18, to: 65, done: l => l.flags['did-bank'] || top('crime')(l), start: 'You buy a turtleneck. Nobody asks why.' },
    master: { name: 'Master my power', from: 5, to: 80, when: l => !!l.power, done: l => !!l.power && l.power.level >= 10, show: l => `Level ${l.power ? l.power.level : 0} of 10`, start: 'You stand on a hill at dawn. You feel ridiculous, and enormous.' },
    world: { name: 'Rule the entire world', from: 13, to: 80, when: l => !!l.power && l.power.path === 'villain', done: l => l.flags['ruled-everything'], show: l => `${OL.emp(l).lands} of 6 places taken`, start: 'You buy a globe, and a small flag, and then five hundred more small flags.' },
    again: { name: 'Go back and get it right', from: 5, to: 99, when: l => !!l.power && l.power.id === 'rewind', done: l => l.loops >= 3, show: l => `Rewound ${Math.min(3, l.loops)} of 3 times`, start: 'You make a list of everything you would do differently. You buy a second notebook.' },
    old: { name: 'Live to see 90', from: 40, to: 80, done: l => l.age >= 90, show: l => `Age ${l.age} of 90`, start: 'You switch to the good butter anyway.' },
    peace: { name: 'Be properly happy', from: 18, to: 99, done: l => l.stats.happiness >= 92, show: l => `Happiness ${l.stats.happiness} of 92`, start: 'You write it on the calendar, on no particular day.' },
  };

  // Kept across every life on this device.
  OL.trophies = [
    { id: 'first', name: 'Out of Nappies', text: 'Reach age 5', when: l => l.age >= 5 },
    { id: 'adult', name: 'Legally Responsible', text: 'Reach age 18', when: l => l.age >= 18 },
    { id: 'ninety', name: 'Ninety and Counting', text: 'Live to 90', when: l => l.age >= 90 },
    { id: 'hundred', name: 'Letter From the Palace', text: 'Live to 100', when: l => l.age >= 100 },
    { id: 'dream', name: 'Dream Catcher', text: 'Make a dream come true', when: l => l.goals.some(g => g.done) },
    { id: 'dreams', name: 'Wide Awake', text: 'Make three dreams come true in one life', when: l => l.goals.filter(g => g.done).length >= 3 },
    { id: 'traits', name: 'Quite a Character', text: 'Earn five traits in one life', when: l => l.traits.length >= 5 },
    { id: 'perfect', name: 'Nerves of Steel', text: 'Get a perfect score in a minigame', when: l => l.flags['perfect-game'] },
    { id: 'million', name: 'Seven Figures', text: 'Be worth a million dollars', when: l => l.age > 5 && OL.netWorth(l) >= 1e6 },
    { id: 'broke', name: 'One Chair', text: 'Go bankrupt', when: l => l.flags.bankrupt },
    { id: 'jail', name: 'A Room With a Wall', text: 'Go to prison', when: l => !!l.prison },
    { id: 'break', name: 'Fresh Laundry', text: 'Escape from prison', when: l => l.wanted > 0 },
    { id: 'married', name: 'I Do', text: 'Get married', when: l => OL.has(l, 'spouse') },
    { id: 'brood', name: 'Standing Room Only', text: 'Have five children', when: l => family(l, 'child') >= 5 },
    { id: 'dynasty', name: 'Dynasty', text: 'Reach the fourth generation', when: l => l.gen >= 4 },
    { id: 'title', name: 'Silverware', text: 'Win a sports title', when: l => l.flags['won-title'] },
    { id: 'treble', name: 'The Cabinet Is Full', text: 'Win five titles in one career', when: l => l.career && l.career.titles >= 5 },
    { id: 'open', name: 'No More Pretending', text: 'Win in the Open League', when: l => l.flags['won-open'] },
    { id: 'clean', name: 'The Hard Way', text: 'Win a title without powers, while having one', when: l => l.flags['won-clean'] },
    { id: 'song', name: 'Living Legend', text: 'Reach the top as a musician', when: top('musician') },
    { id: 'icon', name: 'Screen Icon', text: 'Reach the top as an actor', when: top('actor') },
    { id: 'leader', name: 'Head of Government', text: 'Reach the top in politics', when: top('politician') },
    { id: 'titan', name: 'Titan of Industry', text: 'Reach the top in business', when: top('business') },
    { id: 'shadow', name: 'Shadow Emperor', text: 'Reach the top in crime', when: top('crime') },
    { id: 'crown', name: 'Nine Square Miles', text: 'Rule Lower Vessen', when: top('royal') },
    { id: 'power', name: 'Something Is Different', text: 'Discover a superpower', when: l => !!l.power },
    { id: 'master', name: 'Mastery', text: 'Reach level 10 with a power', when: l => !!l.power && l.power.level >= 10 },
    { id: 'legend', name: 'World Legend', text: 'Reach the top hero rank', when: l => !!l.power && l.power.path === 'hero' && l.power.rep >= 80 },
    { id: 'nightmare', name: 'Nightmare of Nations', text: 'Reach the top villain rank', when: l => !!l.power && l.power.path === 'villain' && l.power.rep >= 80 },
    { id: 'rewind', name: 'Not Today', text: 'Use time rewind', when: l => l.loops > 0 },
    { id: 'loops', name: 'Haven\'t We Met?', text: 'Rewind time 50 times in one life', when: l => l.loops >= 50 },
    { id: 'young', name: 'Good Genes, Honest', text: 'Be 90 in a body under 40', when: l => l.age >= 90 && OL.bodyAge(l) < 40 },
    { id: 'saved', name: 'Not on My Watch', text: 'Bring somebody back', when: l => l.flags['saved-someone'] },
    { id: 'murder', name: 'Nobody Saw Anything', text: 'Get away with a murder', when: l => l.kills > 0 },
    { id: 'cold', name: 'Cold Case', text: 'Murder ten people without a criminal record', when: l => l.kills >= 10 && !l.flags.record },
    { id: 'president', name: 'Hail to the Chief', text: 'Murder a president', when: l => l.flags['killed-president'] },
    { id: 'world', name: 'Mine, All of It', text: 'Rule the whole world', when: l => l.flags['ruled-everything'] },
    { id: 'doom', name: 'The Big Red One', text: 'End the world', when: l => l.flags['ended-world'] },
  ];

  // The minigames. how: shown before playing. stat: what makes it easier when an action names none.
  OL.gameInfo = {
    timing: { name: 'Sweet Spot', stat: 'fitness', how: 'Tap when the marker is in the bright zone. The middle is worth most.' },
    safe: { name: 'Pins and Needles', stat: 'smarts', how: 'Tap as the needle crosses each gap. Three slips and you are out.' },
    rhythm: { name: 'On the Beat', stat: 'happiness', how: 'Tap a pad when its note reaches the line.' },
    memory: { name: 'By Heart', stat: 'smarts', how: 'Watch the pads light up, then repeat them in the same order.' },
    dodge: { name: 'Mind Out', stat: 'fitness', how: 'Tap left or right to change lanes. Miss the blocks, catch the stars.' },
    catch: { name: 'Return to Sender', stat: 'fitness', how: 'Tap left or right to change lanes. Be there when the ball lands.' },
    aim: { name: 'Quick Hands', stat: 'fitness', how: 'Hit the targets before they close. Leave the smiling ones alone.' },
    quiz: { name: 'Think Fast', stat: 'smarts', how: 'Five quick questions. The clock is running.' },
    nerve: { name: 'Hold Your Nerve', stat: 'karma', how: 'Hold to push for more, and let go to take it. When it shakes, it is about to burst.' },
    balance: { name: 'Steady Now', stat: 'fitness', how: 'Hold to rise, let go to sink. Stay inside the moving band.' },
  };
  // What each power does for you in a minigame.
  OL.assists = {
    flight: 'Float over the hard parts', strength: 'Force it to go your way', speed: 'Slow the world down', invisibility: 'Slip through unseen',
    mind: 'Know what comes next', healing: 'Shrug off mistakes', rewind: 'Take another go if it fails', elements: 'Bend the air to help you',
  };
})();

// Which minigame each action or event choice uses. Playing is optional: "let fate decide" rolls the odds instead.
OL.actionGames = {
  study: 'quiz', skive: 'dodge', 'work-hard': 'memory', 'ask-promotion': 'nerve', gym: 'balance', yard: 'balance', driving: 'dodge', escape: 'dodge', evening: 'quiz',
  'hobby-music': 'rhythm', 'hobby-acting': 'memory', 'hobby-sport': 'catch', 'hobby-chess': 'quiz', 'hobby-cooking': 'timing',
  'crime-sweets': 'dodge', 'crime-wallet': 'timing', 'crime-scam': 'nerve', 'crime-car': 'safe', 'crime-house': 'safe', 'crime-bank': 'safe',
  'power-train': 'aim', 'power-push': 'balance', 'power-patrol': 'dodge', 'heat-frame': 'quiz', 'power-fight': 'aim', 'power-breakout': 'dodge',
  'athlete-train': 'balance', 'musician-gig': 'rhythm', 'musician-song': 'rhythm', 'actor-class': 'memory', 'actor-audition': 'memory',
  'politician-law': 'quiz', 'politician-run': 'nerve', 'business-launch': 'timing', 'crime-racket': 'dodge', 'crime-turf': 'aim', 'royal-ball': 'rhythm',
};
// "event id/number of the choice, from 0"
OL.eventGames = Object.fromEntries(Object.entries({
  quiz: 'kid-spelling/0 teen-exam/0 col-exam/2 date-quiz/0 int-weakness/2 pol-debate/0 royal-impostor/0 work-credit/0 kid-question/0 echo-study/0 debt-letter/1 sch-homework/2',
  dodge: 'adult-marathon/0 kid-running/0 kid-window/1 teen-driving/0 car-speed/2 date-museum/0 work-robot/1 hero-first/0 fly-geese/0 spd-toast/1 start-athlete/2 sup-meet-ally/1 hid-tempted/0 pow-coach/1',
  balance: 'adult-elevator/1 kid-cat-tree/0 home-roof/1 old-fall/0 sch-detention/0 teen-party/1 col-lecture/1 int-chair/0 str-bus/0 fly-sleep/0 str-handshake/0 ele-argue/0 ele-bath/1 act-stunt/0 start-athlete-more/0 hero-first/1',
  rhythm: 'adult-karaoke/0 old-dance/0 date-rain/1 mus-fall/0 adult-rival-return/2 start-athlete-more/2 pow-partner-knows/0',
  memory: 'act-line/0 int-gap/1 int-knows/1 adult-reunion/1 mind-song/1 exposed-villain/1 pol-scandal/1 mem-spouse/1 pow-doctor/2',
  timing: 'start-athlete/0 ath-final/0 ath-rival/0 ath-injury/0 int-task/1 hid-supermarket/0 rew-spill/0 echo-gym/2 car-breakdown/1',
  catch: 'start-athlete/1 hid-supermarket/1 biz-viral/0 heal-line/0',
  aim: 'start-athlete-more/1 hero-last/0 adult-burglar/1 jail-first/1 sup-meet-nemesis/0 sup-betrayal/1 sup-gala/2 hero-choice/2 pow-coach/0 is-iron/1',
  safe: 'hero-trap/1 int-task/0 home-ghost/0 adult-flood/1 vil-kitten/1 vil-last/0 boss-museum/0 pow-cure/1',
  nerve: 'court-judge/2 court-witness/0 boss-detective/1 vil-moon/0 mus-label/1 adult-flat/1 vil-hero-trap/1 exposed-hidden/1 pol-crisis/1 hero-trap/0',
}).flatMap(([game, list]) => list.split(' ').map(key => [key, game])));
