// Homes, cars, money, pets, health and hobbies.
OL.addEvents('living', [
  { id: 'home-ghost', age: [20, 90], when: l => l.houses.length, text: 'There is a ghost in your house. It is not frightening. It just keeps lowering the thermostat.', choices: [
    { pick: 'Negotiate', check: 'smarts', win: { text: 'You settle on 19 degrees and no moaning before eight. It signs in frost.', happiness: 9, smarts: 2, moment: 'Signed a treaty with a ghost.' }, lose: { text: 'It now does the hot water too.', happiness: -4 } },
    { pick: 'Buy a thicker jumper', cost: 60, text: 'The ghost knocks once, approvingly.', happiness: 4, health: 1 },
    { pick: 'Offer tours', text: 'You make $1,800 before it unionises with the ghost next door.', money: 1800, karma: -2 } ] },
  { id: 'home-roof', age: [20, 90], repeat: 14, when: l => l.houses.length, text: 'Your roof has developed what the builder calls "a skylight, against your wishes".', choices: [
    { pick: 'Have it fixed properly', text: 'It costs $6,000. The builder also fixes a tap, without being asked, and vanishes.', money: -6000, happiness: 3 },
    { pick: 'Climb up yourself', check: 'fitness', win: { text: 'You fix it and stay up there for the sunset.', fitness: 4, happiness: 9 }, lose: { text: 'You are now in the bedroom, by a new route.', health: -13, cause: 'inspecting a roof from both sides' } },
    { pick: 'Put a bucket under it', text: 'You buy a second bucket. By winter you have a set.', happiness: -5 } ] },
  { id: 'car-breakdown', age: [18, 90], repeat: 9, when: l => l.cars.length, text: 'Your car stops on a country road and makes the sound of a tired accordion.', choices: [
    { pick: 'Pay for repairs', text: 'It costs $700. The mechanic finds a family of mice, and a small mouse sofa.', money: -700, happiness: 1 },
    { pick: 'Fix it yourself', check: 'smarts', win: { text: 'You hit it with a shoe in exactly the right place.', smarts: 3, happiness: 8 }, lose: { text: 'You have three parts left over. One of them was the steering.', crash: true, happiness: -8 } },
    { pick: 'Leave it as a home for the mice', text: 'They wave. You walk home feeling like a landlord with values.', crash: true, karma: 6 } ] },
  { id: 'car-speed', age: [18, 85], when: l => l.cars.length, text: 'A police officer pulls you over and asks, "Do you know how fast you were going?"', choices: [
    { pick: 'Guess exactly right', check: 'smarts', win: { text: 'The officer has never seen it done. You are let off, with applause.', happiness: 8 }, lose: { text: 'You guess 20 higher. The officer writes that down instead.', money: -300, happiness: -5 } },
    { pick: 'Apologise and pay', text: 'It is $150 and a leaflet about hedgehogs.', money: -150, karma: 2 },
    { pick: 'Speed away', check: 'fitness', win: { text: 'You lose them in a car wash. The car has never looked better.', karma: -8, happiness: 6 }, lose: { text: 'You run out of petrol outside the police station.', money: -900, karma: -6, happiness: -8 } } ] },
  { id: 'money-windfall', age: [25, 90], text: 'Your bank has added a zero to your balance by mistake. Nobody has noticed.', choices: [
    { pick: 'Report it', text: 'The bank is so grateful that they send you $500 and a cactus.', money: 500, karma: 10, happiness: 5 },
    { pick: 'Spend it fast', chance: 40, win: { text: 'They never notice. You own $7,000 worth of nice cheese and a boat trailer.', money: 7000, karma: -12 }, lose: { text: 'They notice while you are still in the cheese shop.', money: -1500, karma: -10, happiness: -8 } },
    { pick: 'Leave it and see', text: 'It vanishes in a week. You were rich, on paper, on a Tuesday.', happiness: 3 } ] },
  { id: 'money-charity', age: [30, 100], repeat: 15, when: l => l.money > 20000, text: 'A donkey sanctuary writes to say it is one good roof away from being "the best donkey sanctuary in the region".', choices: [
    { pick: 'Pay for the whole roof', cost: 10000, text: 'There is a plaque. There is also a donkey called {name}, who bites.', karma: 18, happiness: 10, moment: 'Bought a roof for some donkeys.' },
    { pick: 'Send $200', cost: 200, text: 'You get a calendar. March is a very handsome donkey.', karma: 6, happiness: 4 },
    { pick: 'Recycle the letter', text: 'The donkey on the envelope looks at you until it is out of sight.', karma: -4 } ] },
  { id: 'pet-vet', age: [8, 100], repeat: 7, cast: 'pet', text: '{who} has eaten something. The thing is still ticking.', choices: [
    { pick: 'Rush to the vet', text: 'It was the kitchen timer. {who} is fine, and beeps at six o\'clock for a week.', money: -250, bond: 12, karma: 4 },
    { pick: 'Wait it out', chance: 70, win: { text: 'Everything passes, including the timer.', happiness: 5, bond: 3 }, lose: { text: 'It goes off at 4 a.m. {who} blames you.', bond: -12, happiness: -4 } },
    { pick: 'Set an alarm to match', text: 'You find it by ear. You are now on nodding terms with {who}\'s insides.', smarts: 3, bond: 5 } ] },
  { id: 'pet-show', age: [8, 100], repeat: 10, cast: 'pet', text: 'The village pet show has a category called "Best Attitude". {who} was born for this.', choices: [
    { pick: 'Enter {who}', chance: 50, win: { text: '{who} ignores the judge completely. First prize.', money: 200, bond: 8, happiness: 10, moment: '{who} won Best Attitude.' }, lose: { text: '{who} is friendly to everyone. You have never been so disappointed.', bond: 5, happiness: 2 } },
    { pick: 'Enter yourself', check: 'looks', win: { text: 'You come second, which is a complicated feeling.', happiness: 6, looks: 2 }, lose: { text: 'The judge checks your teeth and moves on.', happiness: 2 } },
    { pick: 'Stay home together', text: 'You and {who} award each other a biscuit.', bond: 10, happiness: 6 } ] },
  { id: 'pet-escape', age: [6, 100], cast: 'pet', text: '{who} is missing. There is a note, but it is just a paw print, or possibly jam.', choices: [
    { pick: 'Search all night', text: 'You find {who} at the bus stop, looking at the timetable. You go home together.', bond: 18, happiness: 9, fitness: 2, karma: 3 },
    { pick: 'Put up posters', text: 'Nine people call. {who} has nine other names and eats at all of their houses.', happiness: 6, bond: 4 },
    { pick: 'Leave the door open', text: '{who} strolls in at breakfast with a friend, who strolls out again.', happiness: 4 } ] },
  { id: 'hob-stage', age: [14, 90], when: l => (l.hobbies.music || 0) >= 15, text: 'The band at a wedding has lost its star. The bride points at you. "You. You have musical hands."', choices: [
    { pick: 'Play', check: 'happiness', win: { text: 'Three generations dance. The groom\'s grandfather proposes to the cake.', money: 400, happiness: 11, skill: ['music', 8], moment: 'Saved a wedding with a song.' }, lose: { text: 'You only know one song. It is a funeral march, but you play it fast.', happiness: 3, skill: ['music', 4] } },
    { pick: 'Hide your hands', text: 'You spend the reception with your hands in a bread basket.', happiness: -2 } ] },
  { id: 'hob-paint', age: [14, 95], when: l => (l.hobbies.painting || 0) >= 15, text: 'A gallery wants to show your paintings. It has mistaken them for someone else\'s, but it is very keen.', choices: [
    { pick: 'Say nothing', text: 'You sell three. The real artist turns up and buys one.', money: 2400, karma: -4, happiness: 7 },
    { pick: 'Own up', text: '"We know," says the owner. "Yours are better." The room tilts slightly.', karma: 6, happiness: 13, skill: ['painting', 10], moment: 'Had a real gallery show, on purpose.' },
    { pick: 'Paint over them all on opening night', text: 'The critics call it "a thrilling refusal". You just did not like the green.', looks: 3, happiness: 8 } ] },
  { id: 'health-snore', age: [30, 90], text: 'A sleep app has recorded your snoring. It identifies the sound as "a walrus, content".', choices: [
    { pick: 'See a specialist', cost: 200, text: 'You get a small machine and the best sleep of your life.', health: 9, happiness: 4 },
    { pick: 'Release it as an album', check: 'looks', win: { text: '"Walrus, Content" helps 40,000 people fall asleep.', money: 1900, happiness: 9 }, lose: { text: 'It gets one review, from a walrus sanctuary. It is positive.', happiness: 3 } },
    { pick: 'Delete the app', text: 'What you do not know cannot wake you.', health: -2, happiness: 1 } ] },
]);
