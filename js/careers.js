// The seven special careers. A life holds at most one in life.career, and never a normal job at the same time.
(() => {
  const { clamp, chance, won, note, item, needs, addMoney } = OL.kit;
  const { int, pick, cash } = OL;
  const of = life => OL.careers[life.career.id];
  const invent = kind => OL.made[kind].map(pick).join(' ');
  const top = life => of(life).titles.length - 1;

  OL.careerTitle = life => {
    const { id, level } = life.career;
    if (id === 'royal' && level === 2) return { f: 'Queen', m: 'King', n: 'Monarch' }[life.gender];
    return OL.careers[id].titles[level];
  };
  OL.careerPay = life => {
    const c = life.career;
    if (!c || life.age < 16) return 0;
    return Math.round(of(life).pay[c.level] * (0.6 + c.standing / 125) * (c.open ? 1.4 : 1) + (c.id === 'business' ? c.value * 0.12 : 0));
  };

  function start(life, id, kind = '') {
    life.job = null;
    life.career = { id, kind, level: 0, standing: id === 'royal' ? 50 : 30, years: 0, heat: 0, value: 0, wins: 0, losses: 0, titles: 0, sus: 0, open: false };
    life.moments.push({ age: life.age, t: id === 'royal' ? 'Joined the royal family of Lower Vessen.' : `Became a ${OL.careers[id].name.toLowerCase()}.` });
  }
  function rise(life) {
    if (life.career.level >= top(life)) return false;
    life.career.level++;
    life.career.years = 0;
    if (life.career.level === top(life)) life.flags[`top-${life.career.id}`] = true;
    life.moments.push({ age: life.age, t: `Rose to ${OL.careerTitle(life)}.` });
    return true;
  }
  function end(life) {
    if (life.career && life.age >= 60) life.pension = Math.max(life.pension, Math.min(60000, Math.round(OL.careerPay(life) * 0.4)));
    life.career = null;
  }
  const meter = key => (life, n) => {
    if (!life.career) return 0;
    const before = life.career[key];
    // Gains in standing shrink above 50, like stats do.
    const change = key === 'standing' && n > 0 ? Math.ceil(n * Math.min(1, (100 - before) / 50)) : n;
    life.career[key] = clamp(Math.round(before + change));
    return life.career[key] - before;
  };
  Object.assign(OL.effects, {
    career(life, [id, kind]) { start(life, id, kind); },
    standing: meter('standing'),
    heat: meter('heat'),
    // The company's value. A number below 1 in size is a share of it.
    value(life, n) {
      if (!life.career || life.career.id !== 'business') return 0;
      const before = life.career.value;
      life.career.value = clamp(Math.round(before + (Math.abs(n) < 1 ? before * n : n)), 0, 1e11);
      return life.career.value - before;
    },
    rise(life) { if (life.career) rise(life); },
    demote(life) { if (life.career && life.career.level) life.career.level--; else end(life); },
    endCareer: end,
  });

  // The next generation keeps the crown, but has to earn anything else.
  OL.inheritCareer = (life, next) => {
    if (!life.career || life.career.id !== 'royal') return;
    start(next, 'royal');
    next.career.level = life.career.level === 2 && next.age >= 18 ? 2 : 1;
  };

  // ---------- every year ----------
  OL.yearCareer = life => {
    const c = life.career;
    if (!c) return;
    c.years++;
    const royal = c.id === 'royal';
    if (royal && life.age < 18) return;
    c.standing = clamp(Math.round(c.standing + int(royal ? -4 : -6, 2) - (royal ? 0 : c.level * 1.7) + (life.stats[of(life).stat] - 50) / 14));
    OL.yearSport(life);
    if (c.id === 'business') return yearBusiness(life);
    if (c.standing <= 3) {
      note(life, of(life).faded);
      return end(life);
    }
    if (c.id === 'athlete' && life.age >= (life.power && life.power.id === 'healing' ? 48 : 40)) {
      note(life, `Your knees hand in their notice. You retire from ${c.kind} to a standing ovation and a bag of ice.`);
      return end(life);
    }
    if (c.id === 'politician') {
      if (c.years % 4 === 0) life.queue.push({ id: 'pol-election' });
      return;
    }
    if (royal) {
      if (c.level < 2 && chance(life.age / 9)) {
        rise(life);
        note(life, c.level === 2 ? `The bells ring all night. You are ${OL.careerTitle(life)} of Lower Vessen, all nine square miles of it.` : 'A cousin runs off to join a ferry. You are now heir to the throne.');
      }
      return;
    }
    if (c.id === 'crime') {
      c.heat = clamp(c.heat - 4);
      if (c.heat > 30 && chance((c.heat - 25) * 0.6)) {
        life.charge = { id: 'empire' };
        note(life, 'The door comes in at dawn. Fourteen officers, one very keen dog.');
        return OL.queuePool(life, 'court');
      }
    }
    if (c.years >= 3 && c.standing >= OL.climb[c.level] && chance(40) && rise(life)) {
      note(life, `You have moved up in the world. People now call you ${/^[AEIOU]/.test(OL.careerTitle(life)) ? 'an' : 'a'} ${OL.careerTitle(life)}.`);
    }
  };
  function yearBusiness(life) {
    const c = life.career;
    c.value = clamp(Math.round(c.value * (1 + (c.standing - 35) / 260 + int(-10, 14) / 100)), 0, 1e11);
    if (c.value < 1500) {
      note(life, `Your ${c.kind} closes. You sell the last chair to the man who came to take the chairs.`);
      return end(life);
    }
    while (c.level < 4 && c.value >= of(life).worth[c.level + 1]) {
      rise(life);
      note(life, `Your ${c.kind} is worth ${cash(c.value)}. A magazine calls you ${OL.careerTitle(life)} and spells your name nearly right.`);
    }
  }

  // ---------- what each career can do ----------
  const good = (text, standing, more) => ({ text, standing, ...more });
  const ACTS = {
    athlete: (life, c, it) => [
      it('train', 'Train hard', () => won(88)
        ? good('You run up a hill until the hill apologises.', 9, { fitness: 5, happiness: -2 })
        : good('Something in your leg makes the sound of a dropped lasagne.', -8, { health: -9, fitness: -6 })),
      it('compete', c.level >= 2 && c.standing >= 60 ? 'Play for the title' : 'Play a match', () => { OL.startMatch(life); }, { note: `Four moments. Win ${OL.purse(life)} or more` }),
      it('sponsor', 'Sign a sponsor', () => good('You are now the face of a brand of gravy. It is on every bus.', chance(60) ? 2 : -4, { money: 3000 * (c.level + 1) ** 2, karma: -1 }), { locked: c.level < 1 ? 'Nobody knows your face yet' : '' }),
    ],
    musician: (life, c, it) => [
      it('gig', 'Play small gigs', () => good(pick(['You play to 40 people and a dog. The dog stays for the encore.', 'The stage is a pallet. The crowd is perfect.']), 7, { happiness: 6, money: 300, skill: ['music', 3] })),
      it('song', 'Release a song', () => {
        const name = invent('song');
        return won(18 + (life.hobbies.music || 0) * 0.5 + c.standing * 0.15)
          ? good(`"${name}" is everywhere. A taxi driver sings it to you, badly, without knowing who you are.`, 14, { money: 2500 * (c.level + 1) ** 2, happiness: 9, moment: c.level > 1 ? `Had a hit with "${name}".` : undefined })
          : good(`"${name}" sells nine copies. Your family owns ten.`, -4, { happiness: -4 });
      }),
      it('tour', 'Go on tour', () => good('Thirty cities, one clean shirt. Every night, somebody holds up a sign that makes it worth it.', 8, { money: 6000 * c.level ** 2, health: -5, happiness: 5 }), { locked: c.level < 1 ? 'You need a following first' : '' }),
    ],
    actor: (life, c, it) => [
      it('class', 'Take an acting class', () => good('You spend a week being a chair. By Friday, people sit down more gently.', 6, { skill: ['acting', 6], happiness: 2 })),
      it('audition', 'Audition for a big role', () => {
        const name = invent('film');
        return won(12 + (life.hobbies.acting || 0) * 0.4 + life.stats.looks * 0.25 + c.standing * 0.1)
          ? good(`You get the part in "${name}". You cry on cue, then can't stop, and they use all of it.`, 14, { money: 3000 * (c.level + 1) ** 2, happiness: 9, moment: c.level > 1 ? `Starred in "${name}".` : undefined })
          : good(`"${name}" goes to somebody taller. They are always taller.`, -4, { happiness: -4 });
      }),
      it('advert', 'Do a commercial', () => good('You spend nine hours looking delighted by a mop. It pays very well.', -3, { money: 2500 * (c.level + 1) ** 2 })),
    ],
    politician: (life, c, it) => [
      it('doors', 'Knock on doors', () => good('You meet 900 voters and are bitten by only two of their dogs.', 9, { fitness: 1, karma: 1 })),
      it('law', 'Champion a new law', () => {
        const law = pick(OL.made.law);
        return won(35 + life.stats.smarts * 0.4)
          ? good(`Your bill passes: ${law}. Strangers shake your hand with both of theirs.`, 11, { karma: 4, happiness: 5 })
          : good(`Your bill fails: ${law}. The debate lasts nine hours. Two people fall asleep and vote anyway.`, -5, { happiness: -3 });
      }),
      it('lobby', 'Accept a "gift" from a lobbyist', () => chance(70)
        ? { text: 'It is a watch. There is another watch inside the watch.', money: 6000 * (c.level + 1), karma: -9 }
        : good('It is on the front page by breakfast, with a photo of you wearing the watch.', -20, { karma: -9, happiness: -8 })),
      it('run', c.level < 4 ? `Run for ${OL.careers.politician.titles[c.level + 1]}` : 'Run', () => {
        if (!won(c.standing - 10 - c.level * 9)) return good('You lose by a whisker. The winner has a lot of whisker.', -7, { happiness: -7 });
        rise(life);
        return good(`You win. You are now ${OL.careerTitle(life)}. The confetti gets everywhere and is still there years later.`, 4, { happiness: 12 });
      }, { locked: c.level >= 4 ? 'There is nothing higher' : c.years < 2 ? 'Serve a couple of years first' : '', note: 'Your odds follow your standing' }),
    ],
    business: (life, c, it) => [
      it('launch', 'Launch a new product', () => {
        const name = pick(OL.made.product);
        return won(25 + life.stats.smarts * 0.45)
          ? good(`You launch ${name}. There are queues. There are queues for the queues.`, 9, { value: 0.35, happiness: 7 })
          : good(`You launch ${name}. The returns arrive before the reviews.`, -7, { value: -0.18, happiness: -5 });
      }),
      it('team', 'Look after your staff', () => good('You learn everyone\'s name, and one birthday. Productivity doubles on that person\'s birthday.', 10, { karma: 3, value: -0.02 })),
      it('put', `Put in ${cash(life.money / 2)}`, () => { const n = Math.floor(life.money / 2); return { text: 'You move the money across and call it "a strategic injection", in a voice.', money: -n, value: n }; }, { once: false, note: 'Half your cash', locked: life.money < 10 ? 'You have no cash to put in' : '' }),
      it('sell', `Sell the company for ${cash(c.value)}`, () => { addMoney(life, c.value); end(life); return { text: 'You sign nine papers and hand over the keys. You drive past every day for a month.', happiness: 8, moment: `Sold the company for ${cash(c.value)}.` }; }, { sure: true }),
    ],
    crime: (life, c, it) => [
      it('racket', 'Run a racket', () => good(pick(['You corner the market in counterfeit garden gnomes.', 'You smuggle nine hundred wheels of cheese across a border, one at a time, as hats.']), 8, { money: 5000 * (c.level + 1) ** 2, heat: 14, karma: -5 })),
      it('turf', 'Take over rival turf', () => won(25 + life.stats.smarts * 0.3 + c.standing * 0.25)
        ? good('You win it in a card game. Your rival demands a rematch, and you win his hat.', 14, { heat: 10, karma: -4, happiness: 6 })
        : good('You walk into a trap. It is a surprise party for someone else, but it is still humiliating.', -9, { heat: 6, health: -5 })),
      it('bribe', 'Pay off the police', () => ({ text: 'You buy a very large number of tickets to the police ball.', heat: -28, karma: -4 }), { cost: 4000 * (c.level + 1) ** 2 }),
      it('low', 'Lie low', () => good('You take up baking under the name "Susan". Susan is very well liked.', -3, { heat: -16, happiness: 3 })),
    ],
    royal: (life, c, it) => [
      it('ribbon', 'Open something', () => good(pick(['You cut the ribbon on a new roundabout. You drive round it four times, waving.', 'You open a leisure centre. You also, by accident, close a library.']), 7, { karma: 1 })),
      it('ball', 'Throw a ball', () => won(70)
        ? good('Nine dukes, a chocolate swan and no arrests. The papers call it "restrained".', 8, { happiness: 9 })
        : good('The chocolate swan melts onto an ambassador. There is nearly a war.', -10, { happiness: -4 }), { cost: 3000 }),
      it('charity', 'Visit a hospital', () => good('You are supposed to stay for ten minutes. You stay until the night shift, playing cards.', 9, { karma: 6, happiness: 3 })),
      it('decree', 'Issue a royal decree', () => {
        const law = pick(OL.made.law);
        return chance(60) ? good(`By your command: ${law}. The nation throws its hats in the air.`, 12, { happiness: 6 })
          : good(`By your command: ${law}. The nation throws its hats at you.`, -10, { happiness: -4 });
      }, { locked: c.level < 2 ? 'Only the monarch can do this' : '' }),
    ],
  };

  function blocked(life, id) {
    const c = OL.careers[id];
    if (life.age < c.from) return `You can start at ${c.from}`;
    if (life.age > c.to) return `You have to start by ${c.to}`;
    if (life.school && life.school.at === 'college') return 'Finish college first';
    if (c.needs.crooked && !life.flags.record && life.stats.karma > 35) return 'Needs a criminal record, or Karma of 35 or less';
    for (const h in c.needs.skill) {
      if ((life.hobbies[h] || 0) < c.needs.skill[h]) return `Needs skill ${c.needs.skill[h]} in the hobby "${OL.hobbies[h].name}"`;
    }
    return needs(life, c.needs);
  }

  OL.careerGroups = life => {
    if (life.age < 14 && !life.career) return [];
    const c = life.career;
    if (!c) {
      return [{ id: 'careers', title: 'Special careers', fold: true, note: 'Fame, power, or a very good getaway car',
        intro: 'All of these can be reached in any life. Starting one means leaving your job. Royalty is different: you are born into it, marry into it, or get a very surprising letter.',
        items: Object.keys(ACTS).filter(id => id !== 'royal').map(id =>
          item(life, `career-${id}`, OL.careers[id].name, () => { life.queue.push({ id: `start-${id}` }); }, { locked: blocked(life, id) })) }];
    }
    const it = (id, label, run, more) => item(life, `${c.id}-${id}`, label, run, more);
    const facts = [['Standing', c.standing]];
    if (c.kind) facts.unshift([{ athlete: 'Sport', politician: 'Party', business: 'Company', crime: 'Front' }[c.id] || 'Style', c.kind]);
    if (life.age >= 16) facts.push(['Income', `${cash(OL.careerPay(life))} a year`]);
    if (c.id === 'athlete') facts.push(...OL.sportFacts(life));
    if (c.id === 'business') facts.push(['Company value', cash(c.value)]);
    if (c.id === 'crime') facts.push(['Police attention', c.heat]);
    if (c.id === 'politician') facts.push(['Next election', `in ${4 - c.years % 4} ${c.years % 4 === 3 ? 'year' : 'years'}`]);
    return [{ id: 'career', title: OL.careerTitle(life), facts,
      intro: c.id === 'royal' && life.age < 5 ? 'Your royal duties are mostly waving.' : undefined,
      items: life.age < 5 ? [] : [...ACTS[c.id](life, c, it),
        ...(life.age >= 16 && of(life).quit ? [it('quit', of(life).quit, () => { end(life); return { text: 'You close the door behind you. Then you go back for your coat, which spoils it slightly.', happiness: 3 }; }, { sure: true })] : [])] }];
  };

  OL.repairCareer = (raw, { obj, whole }) => {
    if (!obj(raw) || typeof raw.id !== 'string' || !Object.hasOwn(OL.careers, raw.id)) return null;
    return { id: raw.id, kind: typeof raw.kind === 'string' ? raw.kind.slice(0, 60) : '', level: whole(raw.level, 0, OL.careers[raw.id].titles.length - 1),
      standing: whole(raw.standing, 0, 100), years: whole(raw.years, 0, 120), heat: whole(raw.heat, 0, 100), value: whole(raw.value, 0, 1e11),
      wins: whole(raw.wins, 0, 999), losses: whole(raw.losses, 0, 999), titles: whole(raw.titles, 0, 99), sus: whole(raw.sus, 0, 100), open: raw.open === true };
  };
})();
