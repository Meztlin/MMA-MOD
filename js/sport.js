// The pro athlete's matches: four moments each, with powers, suspicious referees, and an Open League where powers are allowed.
// life.match holds the match being played, so a refresh in the middle is safe.
(() => {
  const { clamp, chance, note } = OL.kit;
  const { int, pick, cash } = OL;
  const ROUNDS = 4;
  const sportOf = life => Object.values(OL.sports).find(s => s.name.toLowerCase() === life.career.kind) || OL.sports.football;
  OL.sportOf = sportOf;
  const athlete = life => !!life.career && life.career.id === 'athlete';

  function newMoment(m) {
    const fresh = OL.moments.map((_, i) => i).filter(i => !m.used.includes(i));
    m.used.push(pick(fresh));
  }
  OL.startMatch = life => {
    const c = life.career;
    const open = c.open;
    const supers = open ? OL.supers.filter(s => !life.people.some(p => p.name === s.name)).map(s => ({ name: s.name, edge: 12 })) : [];
    const foe = pick(open && supers.length ? supers : OL.foes);
    life.match = { foe: foe.name, edge: foe.edge + c.level * 5, us: 0, them: 0, round: 1, sus: 0, safe: 0, used: [], power: false, final: c.level >= 2 && c.standing >= 60 };
    newMoment(life.match);
    life.queue.unshift({ id: 'match' });
  };

  OL.effects.steady = life => { if (life.match) life.match.safe++; }; // playing safe gets easier to read each time
  // us and them: points this moment. sus: how odd it looked.
  OL.effects.point = (life, [us, them, sus = 0]) => {
    const m = life.match;
    if (!m) return;
    m.us += us;
    m.them += them;
    m.sus += life.career.open ? 0 : sus;
    if (m.round >= ROUNDS) life.queue.unshift({ id: 'match-end' });
    else { m.round++; newMoment(m); life.queue.unshift({ id: 'match' }); }
  };
  OL.matchAssist = life => { if (life.match) { life.match.power = true; if (!life.career.open) life.match.sus += 9; } };

  const line = (list, m) => list[(m.round + m.us) % list.length];
  function moment(life) {
    const m = life.match;
    const c = life.career;
    const s = sportOf(life);
    const base = 50 + (life.stats.fitness - 50) * 0.5 + (life.hobbies.sport || 0) * 0.12 - m.edge;
    const lost = c.open ? 'You see it coming. It does not help. {foe} is somewhere above you, glowing slightly.' : line(s.miss, m);
    const say = t => t.replaceAll('{foe}', m.foe);
    const choices = [
      { pick: m.safe ? 'Play it safe again' : 'Play it safe', chance: clamp(base + 18 - m.safe * 16, 10, 90), win: { text: line(s.safe, m), steady: true, point: [1, 0] }, lose: { text: say('Safe, sensible, and exactly what {foe} was expecting.'), steady: true, point: [0, 1] } },
      { pick: 'Go for glory', play: s.game, chance: clamp(base - 6, 8, 80), win: { text: line(s.glory, m), point: [2, 0], happiness: 3 }, lose: { text: say(lost), point: [0, 2], happiness: -2 } },
    ];
    if (life.power) {
      const id = life.power.id;
      const name = OL.powers[id].name.toLowerCase();
      choices.push({ pick: `Use your power: ${name}`, chance: clamp(OL.powerOdds(life) + 18 - (c.open ? m.edge : 0), 10, 95), power: true,
        win: { text: s.moves[id], point: [3, 0, 22], training: 7, happiness: 3 }, lose: { text: OL.fizzles[id], point: [0, 1, 14], training: 4, happiness: -3 } });
    }
    choices.push(m.round === ROUNDS || !life.power
      ? { pick: 'Read your opponent', check: 'smarts', win: { text: say('{foe} always scratches one ear before doing something clever. The ear is scratched. You are ready.'), point: [1, 0], smarts: 1 }, lose: { text: say('You are so busy working out {foe} that you forget to play.'), point: [0, 1] } }
      : { pick: 'Bend the rules', chance: 58, win: { text: say('You point behind {foe} and gasp. It is the oldest trick there is. It has never not worked.'), point: [2, 0, 10], karma: -5 }, lose: { text: 'The referee has seen everything, and now has seen this.', point: [0, 2, 12], karma: -5 } });
    return { text: say(`${m.round === 1 ? `${m.final ? 'Title match' : 'Match'} against {foe}. ` : ''}${OL.moments[m.used.at(-1)]}`), choices };
  }

  function finish(life) {
    const m = life.match;
    const c = life.career;
    const won = m.us > m.them, draw = m.us === m.them;
    const purse = Math.round(2200 * (c.level + 1) ** 2 * (c.open ? 1.6 : 1) * (m.final ? 1.5 : 1));
    const say = t => t.replaceAll('{foe}', m.foe);
    const score = `${m.us} to ${m.them}`;
    const over = won ? 'win' : draw ? 'draw' : 'loss';
    const text = won ? (m.final ? `It is over. You win the title, ${score}. Somebody hands you something heavy and silver.` : `Full time. You beat {foe}, ${score}. The stand is one large noise.`)
      : draw ? `Full time, ${score}. Nobody won. Both sets of fans leave feeling robbed.` : `Full time. {foe} wins, ${score}. You look at your shoes. They look sorry.`;
    const choices = won ? [
      { pick: 'Thank your team', text: 'You name all of them, including the bus driver. The bus driver has never been named before.', matchOver: over, standing: 12, karma: 4, happiness: 9, money: purse },
      { pick: 'Showboat', text: 'You do a lap of honour. Then another. On the third, they turn off the lights.', matchOver: over, standing: 17, karma: -5, happiness: 12, money: purse },
      { pick: say('Swap shirts with {foe}'), text: say('It does not fit. You wear it to bed for a year. {foe} sends you a card every winter.'), matchOver: over, standing: 10, karma: 6, happiness: 10, money: purse },
    ] : draw ? [
      { pick: 'Demand a rematch', text: 'You both shout about it on television. Ticket prices double.', matchOver: over, standing: 5, money: Math.round(purse * 0.6) },
      { pick: 'Shake hands', text: say('{foe} has a very warm handshake. You had not expected that.'), matchOver: over, standing: 2, karma: 4, happiness: 3, money: Math.round(purse * 0.4) },
    ] : [
      { pick: 'Watch the tape until dawn', text: 'By 4 a.m. you have found the mistake. By 5 a.m. you have forgiven it.', matchOver: over, standing: -3, smarts: 2, skill: ['sport', 4], happiness: -3 },
      { pick: say('Congratulate {foe}'), text: 'A camera catches it. People talk about that handshake for longer than they talk about the score.', matchOver: over, standing: -2, karma: 6, happiness: -2 },
      { pick: 'Blame the referee', text: 'You use the word "outrageous" nine times. The referee sends you a dictionary.', matchOver: over, standing: -7, karma: -3, happiness: 2 },
    ];
    return { text: say(text), choices };
  }
  OL.effects.matchOver = (life, result) => {
    const m = life.match;
    const c = life.career;
    life.match = null;
    if (!m || !athlete(life)) return;
    if (result === 'win') {
      c.wins++;
      if (c.open) life.flags['won-open'] = true;
      if (m.final) {
        c.titles++;
        life.flags['won-title'] = true;
        if (life.power && !m.power && !m.sus) life.flags['won-clean'] = true;
        life.moments.push({ age: life.age, t: `Won the ${c.open ? 'Open League ' : ''}${c.kind} title.` });
        OL.onNews('title', 'Champion', `You won the ${c.kind} title.`);
      }
    } else if (result === 'loss') c.losses++;
    c.sus = clamp(c.sus + m.sus);
    if (!c.open && life.power && c.sus > 25 && chance((c.sus - 20) * 0.9)) life.queue.unshift({ id: 'ath-hearing' });
  };
  OL.effects.openLeague = life => { if (athlete(life)) { life.career.open = true; life.career.sus = 0; life.career.standing = Math.max(45, life.career.standing); } };
  OL.effects.sus = (life, n) => { if (athlete(life)) life.career.sus = clamp(life.career.sus + n); };

  OL.addEvents('athlete', [
    { id: 'match', followUp: true, when: l => athlete(l) && !!l.match, make: moment },
    { id: 'match-end', followUp: true, when: l => athlete(l) && !!l.match, make: finish },
    { id: 'ath-hearing', followUp: true, when: l => athlete(l) && !!l.power && !l.career.open, text: 'You are called before the Fair Play Board. There are five of them, one long table, and a slow-motion film of you doing something nobody can do.', choices: [
      { pick: 'Tell them the truth', text: 'Nobody speaks. Then the oldest one slides a card across the table. "Ordinary sport is not for you," she says. "But there is a place." The card says OPEN LEAGUE.', expose: true, openLeague: true, karma: 8, happiness: 6, moment: 'Told the Fair Play Board the truth.' },
      { pick: 'Explain it with physics', check: 'smarts', win: { text: 'You draw a triangle. You label it "torque". They nod slowly, and the case is closed.', sus: -100, smarts: 2, happiness: 6 }, lose: { text: 'One of them turns out to be a physicist. You are fined, and watched.', standing: -22, money: -8000, sus: -40, secret: -28, happiness: -9 } },
      { pick: 'Take a year of being ordinary', text: 'You promise to be worse. You come fourth all year, on purpose. It is the hardest thing you have ever done.', standing: -15, sus: -100, secret: 10, karma: 3 },
      { pick: 'Blame your shoes', chance: 40, win: { text: 'They confiscate the shoes. The shoes are now in a museum, behind glass, being tested.', sus: -80, happiness: 9 }, lose: { text: 'They ask you to do it again, barefoot. You do it better.', standing: -18, sus: -30, secret: -32, happiness: -8 } } ] },
    { id: 'ath-barred', followUp: true, when: l => athlete(l) && !!l.power && l.power.exposed && !l.career.open, text: 'Now that everybody knows about your power, the ordinary league has sent a letter. It is a kind letter. It says no. Under it is a second envelope, humming slightly, from the Open League.', choices: [
      { pick: 'Join the Open League', text: 'The stadium floats. The hot dogs are normal. Everybody here can do something impossible, and for the first time, you do not have to pretend to be tired.', openLeague: true, happiness: 14, moment: 'Joined the Open League, where powers are allowed.' },
      { pick: 'Retire with dignity', text: 'You hang up your boots. One of them stays in the air for a second longer than it should.', endCareer: true, happiness: -5, karma: 3 } ] },
    { id: 'ath-scout', age: [17, 40], when: l => athlete(l) && !!l.power && l.power.level >= 4 && !l.career.open, text: 'A scout in a silver tracksuit is waiting by your car. "We both know you are holding back," she says. "In the Open League, you would not have to. You could keep the mask on."', choices: [
      { pick: 'Join the Open League', text: 'Your first match ends with a crater and a hug. You sleep better than you have in years.', openLeague: true, happiness: 13, moment: 'Joined the Open League, where powers are allowed.' },
      { pick: 'Stay where you are', text: '"Winning quietly," she says. "I respect that." She leaves through a wall.', standing: 4, karma: 2 },
      { pick: 'Say you have no idea what she means', text: 'She looks at your feet. They are not touching the ground.', secret: -8, happiness: 3 } ] },
    { id: 'open-crater', age: [17, 48], repeat: 8, when: l => athlete(l) && l.career.open, text: 'In the Open League, the warm-up has destroyed the car park again. The groundskeeper is sitting on a kerb with his head in his hands.', choices: [
      { pick: 'Fix it with your power', check: 'power', win: { text: 'It is flatter than it ever was. He gives you a key to the biscuit cupboard. Few people have that key.', karma: 8, standing: 8, training: 12 }, lose: { text: 'It is now a pond. He stares at it. "Ducks would be nice," he says at last.', karma: 5, happiness: 5 } },
      { pick: 'Sit down next to him', text: 'His name is Alan. He has a power too: he has never lost his temper.', karma: 7, happiness: 8 },
      { pick: 'Make it bigger for the cameras', text: 'The clip is watched nine million times. Alan resigns.', standing: 14, karma: -8, money: 9000 } ] },
    { id: 'open-kids', age: [18, 48], when: l => athlete(l) && l.career.open, text: 'A girl waits outside the stadium. She has been told to hide what she can do. She wants to know if you ever did.', choices: [
      { pick: 'Tell her the whole story', text: 'You sit on the step until the floodlights go off. When she leaves, the puddles rise a little as she passes, and she lets them.', karma: 14, happiness: 13, standing: 6, moment: 'Told a girl she did not have to hide.' },
      { pick: 'Teach her one trick', text: 'It is a small one. She does it all the way home. Years later, she beats your record and thanks you by name.', karma: 9, training: 15, standing: 8 },
      { pick: 'Sign her shirt', text: 'You write, "Do not wait as long as I did."', karma: 6, happiness: 6 } ] },
  ]);

  OL.yearSport = life => {
    if (!athlete(life)) return;
    const c = life.career;
    c.sus = clamp(c.sus - 12);
    if (life.power && life.power.exposed && !c.open) life.queue.push({ id: 'ath-barred' });
    if (c.titles && chance(20)) note(life, pick(['A child stops you in the street to tell you about the final. You were there, but you let them finish.', 'There is a mural of you behind the station. They got the ears right.']));
  };
  OL.sportFacts = life => {
    const c = life.career;
    return [['League', c.open ? 'Open League (powers allowed)' : 'Ordinary league'], ['Wins and losses', `${c.wins} and ${c.losses}`], ['Titles', c.titles],
      ...(life.power && !c.open ? [['Referees\' suspicion', c.sus]] : [])];
  };
  OL.purse = life => cash(2200 * (life.career.level + 1) ** 2 * (life.career.open ? 1.6 : 1));
  OL.repairMatch = (life, raw, { obj, whole, str }) => {
    const m = raw.match;
    const valid = athlete(life) && obj(m) && Array.isArray(m.used) && m.used.length && m.used.every(i => Number.isInteger(i) && i >= 0 && i < OL.moments.length);
    if (valid) life.match = { foe: str(m.foe, 40) || 'Gentle Keith', edge: whole(m.edge, -20, 60), us: whole(m.us, 0, 20), them: whole(m.them, 0, 20), round: whole(m.round, 1, ROUNDS), sus: whole(m.sus, 0, 200), safe: whole(m.safe, 0, ROUNDS), used: m.used.slice(-ROUNDS), power: m.power === true, final: m.final === true };
    else life.queue = life.queue.filter(q => !['match', 'match-end'].includes(q.id));
  };
})();
