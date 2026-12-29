// School (5 to 17) and college. l.school is set while the player studies.
OL.addEvents('school', [
  { id: 'sch-homework', age: [7, 12], when: l => l.school, text: 'You have not done your homework, and the teacher is one desk away.', choices: [
    { pick: 'Blame the dog', chance: 45, win: { text: 'You produce a chewed corner of paper. The chewing is yours. It works.', karma: -3, happiness: 4 }, lose: { text: '"You said the dog could not read," says the teacher.', grades: -6, happiness: -3 } },
    { pick: 'Tell the truth', text: 'The teacher is so surprised that you get an extra day.', karma: 4, grades: 2 },
    { pick: 'Do it in the next nine seconds', check: 'smarts', win: { text: 'It is your best work. You frame it later.', grades: 8, happiness: 5 }, lose: { text: 'You write your name wrong.', grades: -5 } } ] },
  { id: 'sch-trip', age: [6, 12], when: l => l.school, text: 'School trip to the cheese factory. You are told not to press the red button. There is a red button.', choices: [
    { pick: 'Press it', text: 'It rings a bell and gives everyone free cheese. The rule was a test of character. You are a legend.', happiness: 10, grades: -3, moment: 'Pressed the red button at the cheese factory.' },
    { pick: 'Do not press it', text: 'You think about it every day until you are thirty.', karma: 3, grades: 2 },
    { pick: 'Convince someone else to press it', check: 'smarts', win: { text: 'You get the cheese and none of the paperwork.', happiness: 7, karma: -4 }, lose: { text: 'They tell on you before pressing it.', happiness: -4, karma: -2 } } ] },
  { id: 'sch-swap', age: [9, 14], when: l => l.school, text: 'The quiet kid at the back offers you the answers to the maths test in exchange for "your loudest laugh".', choices: [
    { pick: 'Trade', text: 'You laugh. It is recorded. You ace the test, and hear your laugh in odd places for years.', grades: 10, karma: -5 },
    { pick: 'Laugh for free', text: 'You both get the giggles and are sent out. You learn long division in the corridor.', grades: 5, happiness: 7, karma: 2 },
    { pick: 'Refuse', text: 'The quiet kid nods. "Wise," they say, and vanish behind a radiator.', karma: 4 } ] },
  { id: 'sch-group', age: [13, 17], when: l => l.school, text: 'Group project. Your group is one genius, one sleeper and one kid who only wants to use glitter.', choices: [
    { pick: 'Lead them', check: 'smarts', win: { text: 'The genius thinks, the sleeper models, the glitter flies. Top marks.', grades: 12, happiness: 6 }, lose: { text: 'You lead everyone, confidently, into the wrong topic.', grades: -5, happiness: -3 } },
    { pick: 'Do it all yourself', text: 'You get a good mark and an eye twitch.', grades: 9, health: -3, happiness: -3 },
    { pick: 'Join the glitter side', text: 'It says almost nothing about the French Revolution, but you can see it from space.', grades: -4, happiness: 9 } ] },
  { id: 'sch-detention', age: [13, 17], when: l => l.school, text: 'You are in detention with the headteacher, who has fallen asleep.', choices: [
    { pick: 'Tiptoe out', check: 'fitness', win: { text: 'You make it. You leave a small blanket on them. Nobody can be angry about a blanket.', happiness: 7, karma: 1 }, lose: { text: 'You step on the one squeaky floorboard in the entire school system.', grades: -6, happiness: -5 } },
    { pick: 'Do your homework', text: 'It is quiet, warm and strangely lovely. You ask to come back.', grades: 8, happiness: 2 },
    { pick: 'Mark the headteacher\'s papers', text: 'You are fair but firm. The averages go up across the year.', grades: 5, smarts: 4 } ] },
  { id: 'sch-careers', age: [15, 17], when: l => l.school, text: 'The careers adviser feeds your answers into a computer. It prints a single word: "Lighthouse".', choices: [
    { pick: 'Ask, "Keeper?"', text: '"It does not say," says the adviser. You both look at the paper for a long time.', happiness: 5 },
    { pick: 'Make your own plan', text: 'You write one side of paper with three goals on it. It is a good side of paper.', grades: 6, smarts: 3 },
    { pick: 'Practise shining', text: 'You stand very straight and rotate slowly. You feel useful.', fitness: 2, happiness: 6 } ] },
  { id: 'col-roommate', age: [18, 30], weight: 4, when: l => l.school && l.school.at === 'college', text: 'Your college roommate has brought a full-size harp and wakes at five.', choices: [
    { pick: 'Learn to sing along', text: 'You and {who} play one terrible concert a term. People travel to be there.', meet: 'friend', bond: 15, happiness: 10, skill: ['music', 10] },
    { pick: 'Buy earplugs', cost: 10, text: 'You sleep like a stone and miss two fire drills and a fire.', health: 2, grades: 3 },
    { pick: 'Cut one string a week', text: 'The songs get simpler. {who} works it out at the last string. You have made an enemy.', meet: 'rival', bond: -50, karma: -6 } ] },
  { id: 'col-lecture', age: [18, 40], weight: 4, when: l => l.school && l.school.at === 'college', text: 'You realise, an hour in, that you are in the wrong lecture. It is fascinating.', choices: [
    { pick: 'Stay all term', text: 'You come second in a subject you are not studying.', smarts: 6, grades: -4, happiness: 5 },
    { pick: 'Crawl out', check: 'fitness', win: { text: 'You crawl past 200 people with your dignity in your teeth. Nobody says a word.', grades: 4, fitness: 2 }, lose: { text: '"Can I help you?" says the professor, over the speakers.', happiness: -5 } },
    { pick: 'Ask a question', check: 'smarts', win: { text: 'It is so good that the professor sits down. You are cited in a paper as "a stranger".', smarts: 4, happiness: 8, moment: 'Was cited in a paper as "a stranger".' }, lose: { text: 'You ask when they will get to the French part. It is chemistry.', happiness: -3 } } ] },
  { id: 'col-money', age: [18, 28], weight: 4, when: l => l.school && l.school.at === 'college', text: 'You have $4, half an onion and nine days until any money arrives.', choices: [
    { pick: 'Cook for the whole corridor', text: 'Everyone brings one thing. The onion is the star. You eat like royalty for nine days.', happiness: 9, karma: 5 },
    { pick: 'Sign up for a sleep study', text: 'You are paid $350 to nap. You are, they say, "a natural".', money: 350, health: 1 },
    { pick: 'Live on the onion', text: 'You do it. The onion has changed you.', health: -5, looks: -2 } ] },
  { id: 'col-exam', age: [18, 45], weight: 4, when: l => l.school && l.school.at === 'college' && l.school.year >= 1, text: 'Final exams. The library is full of people who have not blinked since March.', choices: [
    { pick: 'Study with others', text: 'You explain it to them and finally understand it yourself.', grades: 11, karma: 3 },
    { pick: 'Live in the library', text: 'You name your chair. You pass with colours, though you cannot recall which ones.', grades: 15, health: -4, happiness: -4 },
    { pick: 'Trust your instincts', check: 'smarts', win: { text: 'Your instincts, it turns out, did all the reading.', grades: 9, happiness: 7 }, lose: { text: 'Your instincts write "It depends" eleven times.', grades: -12, happiness: -5 } } ] },
]);
