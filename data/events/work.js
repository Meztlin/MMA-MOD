// Things that happen at work. l.job is set while the player has a job.
OL.addEvents('work', [
  { id: 'work-fridge', age: [18, 70], when: l => l.job, text: 'Someone at work keeps eating your lunch. Today they left a review.', choices: [
    { pick: 'Set a trap', check: 'smarts', win: { text: 'It is {boss}, blue to the elbows with food dye. You are given a long weekend to forget it.', happiness: 9, performance: 8 }, lose: { text: 'You forget about the trap and eat it yourself.', health: -4, happiness: -2 } },
    { pick: 'Reply to the review', text: 'You exchange notes for a year. They suggest more mustard. They are right.', happiness: 6 },
    { pick: 'Eat at your desk, watchful', text: 'Your lunch is safe. Your keyboard is mostly rice.', performance: -3 } ] },
  { id: 'work-reply-all', age: [18, 70], when: l => l.job, text: 'You have just replied to the entire company with the words "I cannot stand {boss}".', choices: [
    { pick: 'Send a second email: "...\'s enemies"', check: 'smarts', win: { text: '"I cannot stand {boss}\'s enemies." {boss} is moved. You get a better chair.', performance: 12, happiness: 8, moment: 'Saved my job with two words.' }, lose: { text: 'You send "\'s enemas". It is worse.', performance: -15, happiness: -9 } },
    { pick: 'Apologise in person', text: '{boss} shuts the door and says, "I cannot stand me either." You talk for an hour.', performance: 3, karma: 5 },
    { pick: 'Unplug the building', text: 'Everyone goes home early. Nobody ever reads it. You are an anonymous hero.', karma: -3, happiness: 9, performance: -4 } ] },
  { id: 'work-credit', age: [18, 70], when: l => l.job, text: 'A colleague presents your idea in a meeting and calls it "a little something of mine".', choices: [
    { pick: 'Ask a very detailed question', check: 'smarts', win: { text: 'They cannot answer it. You can. {boss} slowly turns to look at you.', performance: 15, happiness: 7 }, lose: { text: 'They answer it better than you would have.', performance: -5, happiness: -5 } },
    { pick: 'Let it go', text: 'It fails spectacularly in the spring. It was, everyone agrees, their idea.', karma: 4, happiness: 4 },
    { pick: 'Steal their next idea', text: 'Their next idea is a themed sock day. You are now in charge of sock day.', karma: -5, performance: 4 } ] },
  { id: 'work-party', age: [18, 70], when: l => l.job, text: 'It is the office party. There is a chocolate fountain and no supervision.', choices: [
    { pick: 'Give a toast', check: 'looks', win: { text: 'You are funny, brief and slightly moving. {boss} cries into a prawn.', performance: 9, happiness: 7 }, lose: { text: 'You thank everyone by name. You get two names right.', performance: -7, happiness: -5 } },
    { pick: 'Guard the chocolate fountain', text: 'You make friends with everyone who approaches in peace.', happiness: 7, health: -2 },
    { pick: 'Leave after nine minutes', text: 'You are home, in bed, with a stolen quiche. Perfect.', happiness: 6 } ] },
  { id: 'work-whistle', age: [21, 66], when: l => l.job && !OL.jobs[l.job.id].part, text: 'You find a folder marked "DO NOT FIND". Your company has been pouring something green into the river.', choices: [
    { pick: 'Go to the newspapers', text: 'You lose your job by lunch and get your picture in the paper by dinner. The river is clean by summer.', fired: true, karma: 18, happiness: 4, later: { id: 'river-award', years: [3, 8] }, moment: 'Lost a job to save a river.' },
    { pick: 'Confront {boss}', check: 'karma', win: { text: '{boss} did not know, and stops it that day. You are put in charge of folders.', performance: 14, karma: 9 }, lose: { text: '{boss} thanks you warmly, and your desk is moved to the river.', performance: -20, karma: 3 } },
    { pick: 'Put the folder back', text: 'You stop swimming. You do not tell people why.', karma: -14, happiness: -5, performance: 4 } ] },
  { id: 'river-award', followUp: true, text: 'The town is naming something after you for saving the river. They offer a choice.', choices: [
    { pick: 'A bridge', text: 'It is small and it creaks. People propose on it.', happiness: 12, moment: 'Had a bridge named after me.' },
    { pick: 'A duck', text: 'The duck is called {name}. The duck is a menace. You are very proud.', happiness: 13, moment: 'Had a duck named after me.' },
    { pick: 'The prize money instead', text: 'It is $5,000 in an envelope that smells of river. The good end.', money: 5000, happiness: 5 } ] },
  { id: 'work-robot', age: [24, 66], when: l => l.job, text: 'Your company brings in a robot to help you. It has your job title and a nicer lanyard.', choices: [
    { pick: 'Befriend it', text: 'It learns your sense of humour. It is now the only one at work who gets it.', happiness: 7, performance: 5 },
    { pick: 'Compete with it', check: 'fitness', win: { text: 'You win by a single unit. It blows a fuse. A folk song is written about you.', performance: 18, health: -4, happiness: 9, moment: 'Beat a robot at my own job.' }, lose: { text: 'It finishes your work, then gently pats your shoulder.', performance: -9, happiness: -6 } },
    { pick: 'Teach it to take breaks', text: 'It unionises by Friday. Everyone gets an extra week off.', karma: 7, happiness: 9 } ] },
  { id: 'work-headhunt', age: [25, 60], when: l => l.job && !OL.jobs[l.job.id].part, text: 'A rival company takes you out for lunch. The napkins have an offer written on them.', choices: [
    { pick: 'Show the napkin to {boss}', check: 'looks', win: { text: '{boss} beats the napkin. You are moved up at once.', promote: true, happiness: 10 }, lose: { text: '{boss} wipes their mouth with it.', performance: -8, happiness: -4 } },
    { pick: 'Take the welcome bonus and stay', text: 'It is legal, somehow. Nobody at that company can look at a napkin again.', money: 3000, karma: -7 },
    { pick: 'Enjoy the lunch', text: 'You have the fish, say nothing, and leave a mystery behind.', happiness: 5 } ] },
  { id: 'work-trainee', age: [28, 66], when: l => l.job && !OL.jobs[l.job.id].part, text: 'You are given a trainee. On day one, the trainee asks where the internet is kept.', choices: [
    { pick: 'Teach patiently', text: 'It takes a year. {who} becomes excellent, and never forgets who made that happen.', meet: 'friend', karma: 7, performance: 5 },
    { pick: 'Point at a cupboard', text: 'The trainee guards the cupboard with real dedication. {boss} is oddly impressed.', happiness: 7, karma: -3 },
    { pick: 'Pass them to someone else', text: 'In four years that trainee is your boss\'s boss.', performance: -6, happiness: -2 } ] },
  { id: 'work-none', age: [20, 60], repeat: 6, when: l => !l.job && !l.school && !l.career, text: 'Being out of work, you now know every daytime TV presenter by their footsteps.', choices: [
    { pick: 'Ask around for work', text: 'You paint a fence, walk a ferret and earn $900.', money: 900, happiness: 3 },
    { pick: 'Volunteer', text: 'You sort tins at the food bank. You are thanked by name for the first time in weeks.', karma: 8, happiness: 7 },
    { pick: 'Watch one more episode', text: 'It was a two-parter.', happiness: 2, fitness: -3 } ] },
]);
