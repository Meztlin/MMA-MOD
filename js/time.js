// Time rewind: undo what you just did, go back to an earlier age, or do the whole year again. No waiting.
// A snapshot is the life as text, without its log and moments: those only ever grow, so remembering their length is enough.
(() => {
  const { clamp, note } = OL.kit;
  const isTime = life => (life.power || life.fate || {}).id === 'rewind';
  const REACH = [1, 2, 3, 5, 8, 12, 18, 25, 40, 999]; // years back, by level
  const UNDOS = 5;

  const snap = (life, what = '') => {
    const { log, moments, past, undo, ...rest } = life;
    return { age: life.age, lines: log.at(-1).lines.length, moments: moments.length, what, s: JSON.stringify(rest) };
  };
  function restore(life, shot) {
    const log = life.log.filter(y => y.age <= shot.age);
    if (!log.length) return false;
    log[log.length - 1] = { ...log.at(-1), lines: log.at(-1).lines.slice(0, shot.lines) };
    let back = null;
    try { back = OL.repair({ ...JSON.parse(shot.s), log, moments: life.moments.slice(0, shot.moments) }); } catch { /* damaged: stay in the present */ }
    if (!back) return false;
    const { loops, past, undo } = life;
    Object.assign(life, back, { loops: loops + 1, past, undo });
    return true;
  }

  // Called just before Next Year. Keeps the last ten years, and every fifth year before that.
  OL.remember = life => {
    life.undo = [];
    life.past = isTime(life) ? [...life.past.filter(p => p.age < life.age && (life.age - p.age <= 10 || p.age % 5 === 0)), snap(life)] : [];
  };
  // Called just before a choice or an action.
  OL.before = (life, what) => { if (life.power && isTime(life)) life.undo = [...life.undo, snap(life, what)].slice(-UNDOS); };

  // Takes back the last thing you did, as if it never happened. Works after death too.
  OL.undo = life => {
    const shot = life.undo.at(-1);
    if (!shot) return false;
    const left = life.undo.slice(0, -1);
    const done = restore(life, shot);
    life.undo = left;
    return done;
  };

  OL.reach = life => life.power && life.power.id === 'rewind' ? REACH[life.power.level - 1] : 0;
  OL.destinations = life => life.past.filter(p => p.age < life.age && life.age - p.age <= OL.reach(life)).map(p => p.age).reverse();
  // Goes back to the end of an earlier year. You keep what is in your head: Smarts, hobbies and your power. From level 7, your cash as well.
  OL.travel = (life, age) => {
    const shot = life.past.find(p => p.age === age);
    if (!shot || !OL.destinations(life).includes(age)) return false;
    const { power, hobbies, money, age: from, stats: { smarts } } = life;
    if (!restore(life, shot)) {
      life.past = life.past.filter(p => p !== shot);
      return false;
    }
    life.past = life.past.filter(p => p.age < age);
    life.undo = [];
    life.did = {};
    life.stats.smarts = Math.max(life.stats.smarts, smarts);
    for (const h in hobbies) life.hobbies[h] = Math.max(life.hobbies[h] || 0, hobbies[h]);
    if (!life.power) life.power = { ...power, path: '', alias: '', secret: 100, exposed: false, rep: 0, fame: 0 };
    life.fate = null;
    Object.assign(life.power, { level: power.level, xp: power.xp });
    if (power.level >= 7) life.money = Math.max(life.money, money);
    if (from - age >= 5) life.moments.push({ age, t: `Came back here from age ${from}.` });
    note(life, `KCOT-KCIT! ${from} folds up like a map. You are ${age} again, with the whole year ahead of you, and only you remember.`);
    return true;
  };

  // ---------- outcome fields ----------
  Object.assign(OL.effects, {
    // The whole year again: everything you have done this year can be done once more.
    again(life) { life.did = Object.fromEntries(Object.entries(life.did).filter(([k]) => /^(habit-|power-freeze|power-feat-twice)/.test(k))); },
    // Years taken off the body. Birthdays carry on as usual.
    younger(life, n) {
      const before = life.younger;
      life.younger = clamp(before + n, 0, Math.max(0, life.age - 20));
      return life.younger - before;
    },
    save(life, id) {
      const p = OL.person(life, id);
      if (!p || p.alive) return;
      if (p.killed) life.kills = Math.max(0, life.kills - 1);
      delete p.killed;
      p.alive = true;
      if (['partner', 'spouse'].includes(p.role) && OL.has(life, 'partner', 'spouse') && OL.living(life, 'partner', 'spouse').length > 1) p.role = 'friend';
      p.bond = 100;
      life.flags['saved-someone'] = true;
    },
  });
  OL.bodyAge = life => Math.max(0, life.age - life.younger);

  // ---------- menu ----------
  const lost = life => life.people.filter(p => !p.alive && !OL.victims[p.role] && p.role !== 'crush').slice(-8).reverse();
  OL.saveGroup = (life, it, from) => {
    const dead = lost(life);
    if (!dead.length) return [];
    const wait = life.power.level < from ? `Unlocks at level ${from}` : '';
    return [{ id: 'save', title: 'Bring someone back', fold: true, note: wait || `${dead.length} to choose from`, items: dead.map(p => it(`save-${p.id}`, `Save ${p.name}`, () => ({
      text: life.power.id === 'rewind' ? OL.pick([`You step out of a cupboard, seven seconds before it happens, and say, "Not today." ${p.name} never finds out why you are crying.`, `You move a chair, close a window and hide one banana. ${p.name} walks straight through the worst day there ever was, humming.`, `You call ${p.name} at exactly 3.14 and talk about nothing at all until 3.16. "Was that it?" says ${p.name}. That was it.`, `It takes you forty tries. On the last one, ${p.name} looks at you and says, "Have you done something to your hair?"`]) : OL.pick([`You put your hand on the cold stone and push. There is a knock from the inside. ${p.name} would like to know who chose those flowers.`, `The hospital says that this does not happen. ${p.name} is sitting up, asking them for toast.`, `It takes everything you have, and for a week your hair is white. ${p.name} says it suits you.`]),
      save: p.id, happiness: 20, karma: 8, secret: -4, moment: `Brought ${p.name} back.` }), { note: `Your ${OL.roleLabel(p)}, died at ${p.age}`, locked: wait })) }];
  };
  OL.timeGroups = (life, it) => {
    const { level } = life.power;
    const ages = OL.destinations(life);
    const go = (age, label, note) => it(`back-${age}`, label, () => { OL.travel(life, age); return null; }, { once: false, sure: true, note });
    const kept = level >= 7 ? 'You keep your Smarts, hobbies, power level and cash' : 'You keep your Smarts, hobbies and power level';
    return [
      { id: 'time', title: 'Time travel', facts: [['You can go back', level >= 10 ? 'To any age' : `${OL.reach(life)} ${OL.reach(life) === 1 ? 'year' : 'years'}`], ['Times rewound', life.loops], ...(life.younger ? [['Age of your body', OL.bodyAge(life)]] : [])],
        intro: 'No waiting. You can also take back any choice with the Undo button, even your own death.',
        items: [
          ages.length ? go(ages[0], 'Undo the last year', `Back to age ${ages[0]}. ${kept}`) : it('back-0', 'Undo the last year', () => null, { locked: 'Live another year first' }),
          it('freeze', 'Stop the clock', () => ({ text: 'Every clock in the world holds its breath. You walk about between the seconds. When it starts again, it is January, and nobody else has noticed.', again: true, happiness: 4, training: 8 }),
            { once: level < 10, note: `Do everything again this year${level < 10 ? '. Once a year until you master it' : ', as often as you like'}` }),
          it('news', 'Read tomorrow\'s newspaper', () => ({ text: life.age < 18 ? 'You know every result before kick-off. You are the richest person in your class, and nobody will play marbles with you.' : 'You bet on a horse, a storm and a very surprising election. The bookmaker asks if you are a witch.', money: life.age < 18 ? level * 150 : 15000 * level * level, karma: -2, training: 6 }), { note: life.age < 18 ? '' : `Worth ${OL.cash(15000 * level * level)}` }),
          it('young', 'Wind back your own body', () => ({ text: 'Your knees stop making that noise. You find a jumper that has not fitted for years, and it fits.', younger: 2 + level, health: level * 6, looks: level, fitness: level }), { locked: life.age < 25 ? 'You are young enough' : '', note: `${2 + level} years younger` }),
        ] },
      ...(ages.length > 1 ? [{ id: 'ages', title: 'Go back further', fold: true, note: `As far as age ${ages.at(-1)}`, intro: `${kept}. Everything after that age will not have happened.`, items: ages.slice(1).map(age => go(age, `Be ${age} again`, `${life.age - age} years back`)) }] : []),
    ];
  };

  // ---------- loading ----------
  OL.repairTime = (life, raw, { list, whole, str }) => {
    const shots = x => list(x).filter(p => typeof p.s === 'string').slice(-60).map(p => ({ age: whole(p.age, 0, 118), lines: whole(p.lines, 0, 9999), moments: whole(p.moments, 0, 9999), what: str(p.what, 80), s: p.s }));
    life.past = shots(raw.past);
    life.undo = shots(raw.undo).slice(-UNDOS);
    // Older saves kept one year, as a whole life in text.
    if (typeof raw.past === 'string') {
      try {
        const old = JSON.parse(raw.past);
        life.past = [{ age: whole(old.age, 0, 118), lines: 9999, moments: old.moments.length, what: '', s: raw.past }];
      } catch { /* damaged: lose that year, keep the life */ }
    }
    life.loops = whole(raw.loops, 0, 1e6);
    life.younger = whole(raw.younger, 0, Math.max(0, life.age - 20));
  };
})();
