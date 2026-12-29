// Love, marriage and children. Partners are always created as adults (18 or over).
OL.addEvents('family', [
  { id: 'love-meet', age: [20, 60], weight: 4, repeat: 3, when: l => l.into && l.into !== 'none' && !OL.has(l, 'partner', 'spouse'), text: 'On a delayed train, the person opposite you is doing the crossword in pen. They look up. "Seven letters. Fate."', choices: [
    { pick: 'Say "Destiny"', text: '"That fits," says {who}, and does not look back at the crossword. You miss your stop, and the next four.', meet: 'partner', happiness: 12, moment: 'Met {who} on a delayed train.' },
    { pick: 'Say "Signals"', check: 'smarts', win: { text: '{who} laughs so loudly that the carriage turns round. You swap numbers.', meet: 'partner', happiness: 11, moment: 'Made {who} laugh on a delayed train.' }, lose: { text: '"That is about trains," they say, and get off. The crossword stays on the seat, unfinished.', happiness: -2 } },
    { pick: 'Look out of the window', text: 'There is a field, then another field. You are fine. It is fine.', happiness: -1 } ] },
  { id: 'love-propose', age: [21, 80], weight: 4, repeat: 3, cast: 'partner', text: 'You and {who} are washing up when you both reach for the same plate. It is an oddly large moment.', choices: [
    { pick: 'Propose with a soapy ring', cost: 500, chance: 82, win: { text: '{who} says yes before you finish. You marry in a barn. A goat objects and is overruled.', becomes: 'spouse', bond: 20, happiness: 16, moment: 'Married {who}. A goat objected.' }, lose: { text: '{who} says, "Ask me again when we have dried the plates." It is not a no.', happiness: -3 } },
    { pick: 'Keep things as they are', text: '{who} hands you a towel. You have never needed paperwork to know.', bond: 8, happiness: 5 },
    { pick: 'Break up over the plate', text: 'It was never about the plate. {who} takes the good pans.', becomes: 'ex', bond: -40, happiness: -14 } ] },
  { id: 'love-child', age: [21, 45], weight: 4, repeat: 3, cast: ['partner', 'spouse'], when: l => OL.living(l, 'child').length < 4, text: '{who} has started a sentence with "What if there were more of us?"', choices: [
    { pick: 'Have a baby', chance: 80, win: { text: '{who} arrives at dawn, furious and perfect. Nobody in the house will sleep until further notice.', meet: 'child', happiness: 14, health: -2, moment: '{who} was born.' }, lose: { text: 'It does not happen this year. You hold hands in a lot of waiting rooms.', happiness: -6 } },
    { pick: 'Adopt', cost: 300, text: 'You meet {who}, who grabs your finger and does not let go. That settles it.', meet: 'child', happiness: 14, karma: 8, moment: '{who} joined the family.' },
    { pick: 'Say you are happy as you are', text: 'You buy a very good sofa instead, and nap on it without interruption.', happiness: 3 } ] },
  { id: 'love-solo-adopt', age: [28, 50], when: l => !OL.has(l, 'partner', 'spouse') && !OL.has(l, 'child'), text: 'You have a spare room. You have been calling it "the spare room" for a while, in a certain tone.', choices: [
    { pick: 'Adopt a child', cost: 300, text: 'You paint the room yellow. {who} informs you that it should be green. You paint it green.', meet: 'child', happiness: 14, karma: 8, moment: '{who} joined the family.' },
    { pick: 'Make it a library', text: 'It has a ladder. You ride the ladder.', smarts: 6, happiness: 6 },
    { pick: 'Fill it with boxes', text: 'The boxes contain other boxes. You feel prepared.', happiness: 1 } ] },
  { id: 'love-anniversary', age: [25, 100], repeat: 10, cast: 'spouse', text: 'You wake up to find {who} holding a present and wearing an expectant face. It is your anniversary. You forgot.', choices: [
    { pick: 'Admit it', text: '{who} forgot too. The present is a toaster you already own. You laugh until lunch.', bond: 12, happiness: 9, karma: 2 },
    { pick: 'Improvise a present', check: 'smarts', win: { text: 'You hand over a pebble "from the beach where we met". {who} keeps it for ever. There was no beach.', bond: 8, karma: -2, happiness: 5 }, lose: { text: 'You hand over a banana. You both look at the banana.', bond: -8, happiness: -4 } },
    { pick: 'Book a surprise trip', cost: 900, text: 'Three days, one small hotel, and a waiter who thinks you are both famous.', bond: 20, happiness: 13 } ] },
  { id: 'kid-question', age: [22, 60], repeat: 6, cast: 'child', when: l => OL.living(l, 'child').some(c => c.age >= 3 && c.age <= 12), text: 'From the back seat, a small voice asks, "What happens to the moon when it is finished?"', choices: [
    { pick: 'Explain it properly', check: 'smarts', win: { text: 'You use an orange and a torch. It is the best lesson anyone ever gives.', smarts: 2, happiness: 7, karma: 3 }, lose: { text: 'You get lost near Jupiter. "It is okay," says the voice, patting you.', happiness: 5 } },
    { pick: 'Say "They get a new one"', text: 'This will come up at school. There will be a meeting.', happiness: 6, karma: -1 },
    { pick: 'Ask, "What do you think?"', text: '"I think it goes to bed," says the voice. You have to pull over for a minute.', happiness: 9, karma: 3 } ] },
  { id: 'kid-grown', age: [38, 90], cast: 'child', when: l => OL.living(l, 'child').every(c => c.age >= 18), text: 'The last of your children has moved out. {who} left a note on the fridge: "I took the good spoons."', choices: [
    { pick: 'Drive over with more spoons', text: '{who} opens the door and hugs you before seeing the spoons.', bond: 15, happiness: 8, karma: 3 },
    { pick: 'Turn the bedroom into a gym', text: 'You use the bench as a place to put laundry. Strong laundry.', fitness: 5, happiness: 3 },
    { pick: 'Dance in the empty kitchen', text: 'You are sad for one song and then, surprisingly, not.', happiness: 7 } ] },
  { id: 'parent-call', age: [20, 65], repeat: 9, cast: 'parent', text: 'Your {role} {who} calls to say "It is nothing, really", which means it is something.', choices: [
    { pick: 'Go round right away', text: 'It is a jar that will not open. You open it. You stay for four hours.', bond: 15, karma: 6, happiness: 6 },
    { pick: 'Talk it through on the phone', text: 'It takes an hour to reach the point. The point is that {who} misses you.', bond: 8, happiness: 3 },
    { pick: 'Say you will call back', text: 'You mean to. The week closes over it like water.', bond: -12, karma: -5 } ] },
  { id: 'sibling-loan', age: [22, 60], cast: 'sibling', text: 'Your {role} {who} wants to borrow $400 to start a business that rents out ladders to "people who are nearly tall enough".', choices: [
    { pick: 'Lend it', cost: 400, text: '"You will not regret this," says {who}, already holding a ladder.', bond: 15, karma: 5, later: { id: 'ladder-empire', years: [5, 12] } },
    { pick: 'Give advice instead', text: '{who} writes down none of it.', bond: -5, smarts: 1 },
    { pick: 'Say no', text: '{who} says it is fine in the voice that means it is not.', bond: -12, happiness: -2 } ] },
  { id: 'ladder-empire', followUp: true, cast: 'sibling', text: '{who} turns up in a very good coat. "Nearly Tall" now has branches in nine cities. "You believed in the ladders," says {who}.', choices: [
    { pick: 'Accept a share', text: 'You get $12,000 and a ladder with your name on it.', money: 12000, bond: 10, happiness: 8, moment: 'Backed the ladder empire.' },
    { pick: 'Ask only for the $400 back', text: '{who} pays you in cash and tells the story at every party, for ever.', money: 400, karma: 8, bond: 20, happiness: 6 } ] },
]);
