// The dark side: murder, the police, and a villain's empire. All the words are in data/villain.js.
(() => {
  const { clamp, chance, won, note, line, item, addPerson, addMoney } = OL.kit;
  const { int, pick, cash } = OL;
  const adult = life => life.age >= 18;
  const isVillain = life => !!life.power && life.power.path === 'villain';
  const emp = life => life.empire || { men: 0, lair: 0, lands: 0, machine: 0 };
  const own = life => life.empire = emp(life);
  const TOP = () => OL.lands.length;
  // What your name can open. Word gets around once a year, one rank at a time (power.fame, in js/powers.js).
  const tier = life => Math.min(4, Math.floor(Math.min(life.power.rep, life.power.fame) / 20));
  const needRank = (life, rank) => tier(life) >= rank ? '' : life.power.rep >= rank * 20 ? 'Your name is still spreading. Next year' : `Needs the rank ${OL.ranks[life.power.path][rank]}`;
  OL.tier = tier;
  OL.emp = emp;
  OL.untouchable = life => isVillain(life) && emp(life).lands >= 4; // the police work for you
  const room = life => (emp(life).lair + 1) * 50; // henchmen need somewhere to sleep
  OL.tribute = life => OL.lands.slice(0, emp(life).lands).reduce((sum, l) => sum + l.tribute, 0);

  // ---------- outcome fields ----------
  const count = (key, max) => (life, n) => {
    if (!isVillain(life)) return 0;
    const e = own(life);
    const before = e[key];
    e[key] = clamp(before + Math.round(n), 0, max(life));
    return e[key] - before;
  };
  Object.assign(OL.effects, {
    // How interested the police are. Children only get told off.
    heat(life, n) {
      if (!adult(life)) return 0;
      const before = life.heat;
      life.heat = clamp(Math.round(before + n));
      return life.heat - before;
    },
    kill(life, _, id) {
      const p = OL.person(life, id);
      if (!p || !p.alive) return 0;
      p.alive = false;
      p.killed = true;
      life.kills++;
      life.flags.blood = true;
      if (p.role === 'boss' && life.job) life.job.boss = OL.firstName(life.country, pick(['f', 'm']));
      return 1;
    },
    // Someone you only met to get rid of walks away.
    spare(life, _, id) { const p = OL.person(life, id); if (p && OL.victims[p.role]) p.alive = false; },
    arrest(life, id) {
      if (!adult(life)) return;
      life.charge = { id };
      OL.queuePool(life, 'court');
    },
    // Nobody remembers who you are, what you did or that there was a file about it.
    forget(life) {
      life.heat = 0;
      life.wanted = 0;
      delete life.flags.record;
      delete life.flags.blood;
      if (life.power) Object.assign(life.power, { exposed: false, secret: 100 });
    },
    // Everybody you know likes you more.
    charm(life, n) { for (const p of OL.living(life)) p.bond = clamp(p.bond + n); },
    kills(life, n) { life.kills += n; return n; },
    men: count('men', room),
    lair: count('lair', () => 5),
    machine: count('machine', () => 5),
    lands(life, n) {
      const change = count('lands', TOP)(life, n);
      if (emp(life).lands === TOP() && change) life.flags['ruled-everything'] = true;
      return change;
    },
    doom(life) {
      for (const p of life.people) p.alive = false;
      life.flags['ended-world'] = true;
      life.stats.health = 0;
    },
  });

  // ---------- murder ----------
  // Only grown-ups can do it, and only to grown-ups.
  OL.canKill = (life, p) => adult(life) && !life.prison && p.alive && p.role !== 'pet' && p.age >= 18;
  const plan = (life, role) => () => {
    const p = addPerson(life, role, { age: Math.max(21, life.age + int(-12, 25)), bond: 10, ...(role === 'boss' && { name: life.job.boss }) });
    if (p.age > 80) p.age = 66;
    life.queue.push({ id: 'kill', who: p.id });
  };
  OL.killItem = (life, p) => item(life, `kill-${p.id}`, `Murder ${p.name}`, () => { life.queue.push({ id: 'kill', who: p.id }); }, { who: p.id, note: 'You choose how' });
  const victim = (life, role, more = {}) => {
    const v = OL.victims[role];
    return item(life, `victim-${role.replace(/ /g, '-')}`, v.label, plan(life, role), { note: v.loot ? `Worth ${cash(v.loot)}` : '', ...more });
  };
  OL.murderGroup = life => ({ id: 'murder', title: 'Murder', fold: true, note: life.kills ? `${life.kills} so far` : 'There is no nice way to put it',
    intro: 'To murder somebody you know, find them under People. You can still change your mind when you get there. The police look harder every time.',
    items: ['stranger', 'neighbour', ...(life.job ? ['boss'] : []), 'target'].map(r => victim(life, r)) });

  const GUILT = ['parent', 'sibling', 'child', 'spouse', 'partner', 'friend', 'ally', 'old friend', 'ex', 'crush'];
  // Goes through a list in order, so a line only comes back when the whole list has been used. Every life starts at a different place.
  const start = life => [...life.name].reduce((n, c) => n + c.charCodeAt(0), 0);
  const tries = life => Object.entries(life.deeds).reduce((n, [id, k]) => n + (id === 'kill' || id.startsWith('victim-') ? k : 0), 0);
  const makeKill = life => {
    const p = OL.person(life, life.queue[0] && life.queue[0].who) || { id: 0, role: 'stranger', name: 'someone', bond: 0 };
    const v = OL.victims[p.role];
    const n = p.id + life.age;
    const turn = start(life) + tries(life);
    const visit = v ? start(life) + (life.deeds[`victim-${p.role.replace(/ /g, '-')}`] || 0) : turn;
    const family = ['parent', 'spouse', 'partner', 'child', 'sibling'].includes(p.role);
    const foe = ['nemesis', 'rival'].includes(p.role);
    const base = v ? v.heat : family ? 34 : foe ? 14 : 24; // they always ask the family first
    const cold = OL.hasTrait(life, 'cold') || isVillain(life);
    const estate = p.role === 'parent' ? 15000 + n * 977 % 60000 : p.role === 'spouse' ? 60000 + n * 1379 % 90000 : 0;
    const hero = life.power && life.power.path === 'hero';
    const spoils = {
      kill: true, karma: -20, rep: hero ? -30 : v ? v.rep : p.role === 'nemesis' ? 22 : 5,
      happiness: foe ? 10 : v ? (cold ? 3 : -5) : cold ? -3 : GUILT.includes(p.role) && p.bond >= 50 ? -20 : -8,
      moment: `Murdered {who}, ${v ? v.as : `my ${OL.roleLabel(p)}`}.`,
      ...(estate && { money: estate }), ...(v && v.loot && { money: v.loot }), ...(v && v.men && { men: v.men }), ...(p.role === 'boss' && { promote: true }), ...(p.role === 'president' && { flags: 'killed-president' }),
    };
    const heirloom = estate ? ` The will leaves you ${cash(estate)}.` : '';
    const grudge = OL.living(life, 'rival').length < 3 || !v ? { becomes: p.role === 'nemesis' || p.role === 'ally' ? 'nemesis' : 'rival', bond: -70 } : { spare: true };
    const round = m => (m.of ? Math.floor(turn / m.of) : turn) % m.win.length;
    const way = (m, heat, more = {}) => ({ pick: m.pick, play: m.play, ...more,
      win: { ...spoils, text: m.win[round(m)] + heirloom, heat: Math.round(base * heat * (1 + Math.min(life.kills, 10) / 20)), ...more.win },
      lose: { text: pick1(m.lose, n), ...grudge, heat: 22, health: -8, happiness: -4, karma: -6, cause: 'in a murder that went the other way', ...more.lose } });
    const method = list => ({ ...pick1(list, turn), of: list.length });
    const pow = life.power && OL.murder.power[life.power.id];
    return {
      text: pick1(v ? v.text : OL.murder.intro[p.role] || OL.murder.intro.any, visit),
      choices: [
        ...(pow ? [way({ pick: 'Use your power', play: 'aim', win: pow, lose: OL.murder.powerLose }, 0.7, { check: 'power', power: true, win: { secret: -7, training: 14 }, lose: { secret: -16 } })] : []),
        way(method(OL.murder.smart), 0.6, { check: 'smarts' }),
        ...(pow ? [] : [way(method(OL.murder.bold), 0.9, { check: 'fitness' })]),
        way(OL.murder.hire, 0.35, { chance: 78, cost: v && v.hard > 10 ? 90000 : 20000, lose: { health: 0 } }),
        { pick: 'Change your mind', text: pick1(OL.murder.stop, n), karma: 2, spare: true },
      ],
    };
  };
  const pick1 = (list, n) => list[n % list.length];

  // Doing something awful to somebody you know: three of the ways, and a way out.
  const makeWrong = life => {
    const turn = start(life) + (life.deeds.wrong || 0);
    const ways = OL.awful.ways.filter(w => !w.adult || adult(life));
    return { text: pick1(OL.awful.text, turn), choices: [...[0, 1, 2].map(i => { const { adult: _, ...w } = pick1(ways, turn * 3 + i); return w; }),
      { pick: 'Go for a walk instead', text: pick1(OL.awful.stop, turn), karma: 3, health: 1 }] };
  };

  // ---------- the police ----------
  const suspect = life => life.flags.blood ? 'murder' : life.career && life.career.id === 'crime' ? 'empire' : isVillain(life) ? 'villainy' : 'spree';
  const makeRaid = life => {
    const arrest = suspect(life);
    const e = emp(life);
    const say = (...lines) => pick1(lines, start(life) + life.age);
    return {
      text: pick1(isVillain(life) ? OL.raids.villain : life.flags.blood ? OL.raids.murder : OL.raids.any, start(life) + life.age),
      choices: [
        ...(life.power ? [{ pick: 'Use your power', check: 'power', play: 'dodge', power: true, win: { text: say('You leave through the roof, which used to be on the house. They write "fled" on the form, and then cross it out and write "soared".', 'You are gone before the end of the sentence. The handcuffs are still in the air. They are on the inspector when they come down.', 'They get as far as "Hands u". You put the last police car on the roof of the police station, and point it at the exit.'), heat: -45, rep: 12, secret: -15, training: 14, happiness: 6 }, lose: { text: 'They have brought the one thing you are weak to, and it is laminated.', arrest, secret: -30, health: -6 } }]
          : [{ pick: 'Out of the back window', check: 'fitness', play: 'dodge', win: { text: say('You clear three fences, a pond and a barbecue. They find one of your shoes.', 'You hide in a line of people who are waiting for a bus, and then, because it would look odd not to, you get on the bus.', 'You leave dressed as a policeman. You are asked to help with the search, and you are very thorough.'), heat: -30, fitness: 2 }, lose: { text: 'You get stuck half way. They have time to make tea.', arrest, happiness: -8 } }]),
        ...(e.men >= 10 ? [{ pick: `Send out your ${e.men} henchmen`, chance: Math.min(90, 40 + e.men / 2 + e.lair * 4), win: { text: say('It takes eleven minutes. The police go home and start looking at other careers.', 'Your henchmen form a pyramid. Nobody knows why, but the police did not train for a pyramid.', 'Big Lorraine goes out alone and has a word with them. Nobody ever finds out which word.'), men: -Math.ceil(e.men / 6), heat: -40, rep: 9 }, lose: { text: 'They surrender in alphabetical order. Big Lorraine shows them where you are.', men: -Math.ceil(e.men / 2), arrest } }]
          : [{ pick: 'Talk your way out of it', check: 'smarts', play: 'nerve', win: { text: say('By the end they are apologising, and one of them has asked for your lasagne recipe.', 'You explain it so clearly that the inspector starts to suspect herself.', 'You ask to see the paperwork. There is a mistake on page nine. They have to go all the way back and start again.'), heat: -40, smarts: 2 }, lose: { text: 'You give them an alibi. It is somebody else\'s alibi. She is standing right there.', arrest, happiness: -8 } }]),
        { pick: 'Go quietly', text: 'You hold out your wrists. "Finally," says the oldest one, not unkindly.', arrest, karma: 3 },
      ],
    };
  };
  OL.yearLaw = life => {
    life.people = life.people.filter(p => p.alive || !OL.victims[p.role]); // strangers are not kept on the family page
    life.heat = Math.max(0, Math.floor(life.heat * (life.prison ? 0.5 : 0.85)) - 4);
    if (life.prison || !adult(life) || OL.untouchable(life) || life.wanted) return;
    if (life.heat > 25 && chance((life.heat - 20) * 0.6)) life.queue.push({ id: 'raid' });
  };
  OL.policeGroup = life => life.heat < 1 || !adult(life) ? [] : [{ id: 'police', title: 'The police', fold: true, note: `Attention ${life.heat} of 100`,
    intro: OL.untouchable(life) ? 'The police work for you now. They keep a file about you, and send it to you for spelling.' : 'Above 25, they may come for you at the turn of the year.',
    items: [
      item(life, 'heat-low', 'Lie low', () => ({ text: pick(OL.police.low), heat: -22, happiness: -3 })),
      item(life, 'heat-bribe', 'Pay off a detective', () => ({ text: pick(OL.police.bribe), heat: -45, karma: -4 }), { cost: 1500 + life.heat * 250 }),
      item(life, 'heat-frame', 'Frame somebody else', () => won(25 + life.stats.smarts * 0.6)
        ? { text: pick(OL.police.frame), heat: -60, karma: -10, flags: 'framed' }
        : { text: 'You plant the evidence in the wrong house. It is your house.', heat: 18, happiness: -4 }),
    ] }];

  // ---------- the empire ----------
  OL.schemeItem = (life, it, s, id) => {
    const p = life.power;
    const hero = p.path === 'hero';
    return it(`${id}-${s.id}`, s.name, () => won(OL.powerOdds(life) + [15, 8, 2, -4, -8][s.rank] + (hero ? 0 : Math.min(10, emp(life).men / 15)))
      ? { text: s.win, rep: (life.deeds[`power-${id}-${s.id}`] > 1 ? 2 : 6) + s.rank, money: s.loot ? (adult(life) ? s.loot : Math.min(s.loot, 400)) : 0, karma: hero ? 4 + s.rank : -4 - s.rank * 2, heat: hero ? 0 : 5 + s.rank * 5, secret: -3 - s.rank, training: 3 + s.rank, happiness: 4, ...(s.more || {}) }
      : { text: s.lose, rep: -3, health: !hero && emp(life).men >= 10 ? 0 : -2 - (s.rank >> 1), heat: hero ? 0 : 7 + s.rank * 4, secret: -4 - s.rank, training: 2 },
    { play: s.play, note: s.loot && adult(life) ? `Worth ${cash(s.loot)}` : '', locked: needRank(life, s.rank) });
  };
  // Friends on the outside.
  OL.rescueItem = (life, it) => it('rescue', 'Have your henchmen break you out', () => chance(45 + emp(life).men / 3 + emp(life).lair * 5)
    ? { text: 'A cake arrives. The cake is very large. The cake is wearing boots.', escape: true, men: -3, happiness: 12, rep: 8, moment: 'Left prison inside a cake.' }
    : { text: 'They dig for nine nights, and come up in the cell next door. They are all still in there.', men: -Math.ceil(emp(life).men / 3), happiness: -5 },
  { locked: emp(life).men < 10 ? 'Needs 10 henchmen' : '' });
  OL.villainGroups = (life, it) => {
    const e = emp(life);
    const p = life.power;
    const next = OL.lands[e.lands];
    const lair = OL.lairs[e.lair];
    const part = OL.machine[e.machine];
    const hire = 4 + tier(life) * 4 + e.lands * 5;
    const groups = [{ id: 'schemes', title: 'Evil schemes', fold: true, note: `${OL.schemes.filter(s => s.rank <= tier(life)).length} of ${OL.schemes.length} open to you`, intro: 'A bigger reputation opens bigger schemes. More henchmen, better odds.', items: OL.schemes.map(s => OL.schemeItem(life, it, s, 'scheme')) }];
    groups.push({ id: 'empire', title: 'Take over the world', fold: true, note: e.lands ? `You rule ${OL.lands[e.lands - 1].name.toLowerCase()}` : 'Start with your street',
      trackDone: 'Yours', track: OL.lands.map((l, i) => ({ name: l.name, done: i < e.lands })),
      facts: [['Henchmen', `${e.men} of ${room(life)}`], ['Lair', e.lair ? OL.lairs[e.lair - 1].name : 'Your bedroom'], ['Tribute', `${cash(OL.tribute(life))} a year`]],
      items: [
        ...(next ? [it('conquer', `Take over ${next.name.toLowerCase()}`, () => won(OL.powerOdds(life) - e.lands * 5 + Math.min(20, (e.men / next.men - 1) * 25))
          ? { text: next.win, lands: 1, rep: 10, karma: -8, heat: 14, happiness: 12, training: 20, moment: `Took over ${next.name.toLowerCase()}.` }
          : { text: next.lose, men: -Math.ceil(e.men / 4), rep: -4, health: -3, heat: 8 },
        { play: 'aim', note: `Pays ${cash(next.tribute)} a year`, locked: e.men < next.men ? `Needs ${next.men} henchmen` : needRank(life, next.rank) })] : []),
        it('hire', 'Hire henchmen', () => ({ text: pick(OL.hiring), men: hire + int(0, 4) }), { cost: adult(life) ? 1500 * (1 + tier(life) * 2) : 20, locked: e.men >= room(life) ? 'Your lair is full. Get a bigger one' : '' }),
        ...(lair ? [it('lair', `Build a better lair: ${lair.name.toLowerCase()}`, () => ({ text: lair.text, lair: 1, rep: 5, happiness: 8, moment: `Moved my lair to ${lair.name.toLowerCase()}.` }), { cost: lair.cost, note: `${cash(lair.cost)}. Room for ${room(life) + 50} henchmen` })] : []),
      ] });
    if (adult(life)) {
      groups.push({ id: 'targets', title: 'Get rid of someone important', fold: true, note: life.kills ? `${life.kills} murdered so far` : 'Mayors, tycoons, presidents',
        items: ['rival villain', 'mayor', 'tycoon', 'general', 'president'].map(r => victim(life, r, { locked: needRank(life, OL.victims[r].rank) })) });
      groups.push({ id: 'machine', title: 'The doomsday machine', fold: true, note: e.machine < 5 ? `${e.machine} of 5 parts built` : 'Ready',
        trackDone: 'Built', track: OL.machine.map((m, i) => ({ name: m.name, done: i < e.machine })),
        items: part ? [it('machine', `Build ${part.name.toLowerCase()}`, () => ({ text: part.text, machine: 1, rep: 6, heat: 10, smarts: 2, karma: -4 }), { cost: part.cost, locked: e.lair < Math.min(5, e.machine + 1) ? `Needs a better lair: ${OL.lairs[e.machine].name.toLowerCase()}` : '' })]
          : [it('doomsday', 'Switch it on', () => { life.queue.push({ id: 'doomsday' }); }, { note: 'Four buttons. One of them ends the world' })] });
    }
    return groups;
  };
  OL.yearEmpire = life => {
    if (!isVillain(life) || !life.empire) return;
    const e = life.empire;
    if (life.prison) { if (e.lands && chance(35)) { e.lands--; note(life, `With you in prison, ${OL.lands[e.lands].name.toLowerCase()} remembers that it does not like you, and takes itself back.`); } return; }
    if (!e.lands) return;
    e.men = clamp(e.men + e.lands * 2, 0, room(life));
    const fx = { money: OL.tribute(life) };
    addMoney(life, fx.money);
    line(life, { k: 'note', t: pick(OL.tributes), fx });
  };

  const makeDoom = () => ({ text: 'The machine hums. There are four buttons, and your henchmen are standing very far back. Outside, for once, every bird is quiet.', choices: OL.doomsday });
  OL.addEvents('dark', [{ id: 'kill', followUp: true, make: makeKill }, { id: 'raid', followUp: true, make: makeRaid }, { id: 'wrong', followUp: true, make: makeWrong }]);
  OL.addEvents('villain', [{ id: 'doomsday', followUp: true, make: makeDoom }]);

  // ---------- loading ----------
  OL.repairVillain = (life, raw, { obj, list, whole }) => {
    life.heat = whole(raw.heat === undefined && obj(raw.career) ? raw.career.heat : raw.heat, 0, 100); // it used to belong to the crime career
    life.kills = whole(raw.kills, 0, 1e6);
    list(raw.people).forEach((p, i) => { if (p.killed === true && life.people[i]) life.people[i].killed = true; });
    if (obj(raw.empire) && isVillain(life)) {
      const e = raw.empire;
      life.empire = { men: whole(e.men, 0, 999), lair: whole(e.lair, 0, 5), lands: whole(e.lands, 0, TOP()), machine: whole(e.machine, 0, 5) };
    }
  };
})();
