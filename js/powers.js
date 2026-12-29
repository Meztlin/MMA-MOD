// Superpowers. life.fate is a power that has not shown itself yet, life.power is one that has.
(() => {
  const { clamp, chance, won, note, item, addPerson, line } = OL.kit;
  const { int, pick } = OL;
  const POWER_CHANCE = 8; // per cent, when the setting is Random

  const def = life => OL.powers[life.power.id];
  const weak = life => def(life).weak.when(life);
  const inCostume = life => ['hero', 'villain'].includes(life.power.path);
  OL.powerName = life => def(life).name + (life.power.kind ? ` (${life.power.kind})` : '');
  OL.powerOdds = life => life.power ? clamp(30 + life.power.level * 6.5 - (weak(life) ? (life.power.level >= 10 ? 8 : 25) : 0), 5, 97) : 5;
  OL.rank = life => inCostume(life) ? OL.ranks[life.power.path][Math.min(4, Math.floor(life.power.rep / 20))] : '';
  OL.powerWords = life => ({
    alias: (life.power && life.power.alias) || 'nobody in particular',
    power: OL.powers[(life.power || life.fate || { id: 'flight' }).id].name.toLowerCase(),
    element: (life.power && life.power.kind) || 'air',
  });

  // ---------- who gets powers ----------
  OL.setFate = (life, parent) => {
    const inherits = parent && parent.power && chance(60);
    if (life.powers === 'never' || !(life.powers === 'always' || inherits || chance(POWER_CHANCE))) return;
    const origin = inherits ? 'blood' : pick(Object.keys(OL.origins));
    const { from, to } = OL.origins[origin];
    const id = inherits && chance(60) ? parent.power.id : pick(Object.keys(OL.powers));
    life.fate = { id, origin, age: Math.max(int(from, to), life.age + 1) };
  };

  // A hero's allies are heroes and enemies are villains. For villains it is the other way round.
  OL.meetSuper = (life, role) => {
    const heroic = (role === 'ally') === !(life.power && life.power.path === 'villain');
    const side = OL.supers.filter(s => s.side === (heroic ? 'hero' : 'villain'));
    const fresh = side.filter(s => !life.people.some(p => p.name === s.name));
    const s = pick(fresh.length ? fresh : side);
    return addPerson(life, role, { name: s.name, gender: s.gender, age: life.age < 18 ? life.age : Math.max(21, life.age + int(-6, 6)), bond: role === 'ally' ? 60 : 20 });
  };

  // ---------- outcome fields ----------
  const meter = key => (life, n) => {
    const p = life.power;
    if (!p) return 0;
    const before = p[key];
    p[key] = clamp(Math.round(before + (key === 'rep' && n > 0 ? Math.ceil(n * Math.min(1, (100 - before) / 50)) : n)));
    return p[key] - before;
  };
  Object.assign(OL.effects, {
    awaken(life) {
      if (!life.fate) return;
      const { id, origin } = life.fate;
      life.fate = null;
      life.power = { id, origin, kind: OL.powers[id].kinds ? pick(OL.powers[id].kinds) : '', level: 1, xp: 0, path: '', alias: '', secret: 100, exposed: false, rep: 0, fame: 0 };
      life.moments.push({ age: life.age, t: `Discovered a power: ${OL.powers[id].name.toLowerCase()}.` });
    },
    path(life, path) {
      const p = life.power;
      if (!p || p.path === path) return;
      p.rep = p.path ? Math.floor(p.rep / 3) : 0;
      if (p.path === 'villain' && OL.emp(life).lands) note(life, 'Your henchmen retrain as nurses. Everything you took goes back to whoever had it before.');
      p.path = path;
      life.empire = path === 'villain' ? { men: 0, lair: 0, lands: 0, machine: 0 } : null;
      if (path === 'hidden') return;
      p.alias = pick(def(life).masks.filter(m => m !== p.alias));
      p.rep = Math.max(p.rep, 8);
      p.fame = p.rep;
      life.moments.push({ age: life.age, t: `Became the ${path} called ${p.alias}.` });
    },
    training(life, n) {
      const p = life.power;
      if (!p || p.level >= 10) return 0;
      p.xp += n;
      if (p.xp < 100) return 0;
      p.xp = Math.min(99, p.xp - 100);
      p.level++;
      if (p.level === 10) { p.xp = 0; life.moments.push({ age: life.age, t: `Mastered ${def(life).name.toLowerCase()}.` }); }
      return 1;
    },
    rep: meter('rep'),
    secret(life, n) {
      if (!life.power || life.power.exposed) return 0;
      const change = meter('secret')(life, n);
      // Below half, every slip can be the one that gives you away.
      const { secret } = life.power;
      if (n < 0 && (secret === 0 || chance((50 - secret) * 0.6)) && !life.queue.some(q => q.id.startsWith('exposed-'))) life.queue.unshift({ id: `exposed-${life.power.path || 'hidden'}` });
      return change;
    },
    expose(life) {
      if (!life.power) return;
      life.power.secret = 0;
      life.power.exposed = true;
      life.moments.push({ age: life.age, t: 'The world found out about my power.' });
    },
    losePower(life) { life.power = null; life.empire = null; },
  });

  // ---------- every year ----------
  OL.yearPower = life => {
    if (life.prison) return OL.yearEmpire(life);
    if (life.fate && life.age >= life.fate.age) life.queue.push({ id: `awaken-${life.fate.origin}` });
    const p = life.power;
    if (!p) return;
    if (!p.exposed) p.secret = clamp(p.secret + 1);
    if (p.id === 'healing') life.stats.health = clamp(life.stats.health + Math.ceil(p.level / 3));
    if (!p.path && life.age >= 13) life.queue.push({ id: 'choose-path' });
    if (inCostume(life)) {
      p.rep = clamp(p.rep - int(0, 1));
      p.fame = Math.min(p.rep, p.fame + 20);
    }
    if (p.path === 'villain' && p.exposed) OL.effects.heat(life, 8);
    OL.yearEmpire(life);
  };

  // ---------- menu ----------
  const TRAIN = ['You practise in an abandoned quarry. The quarry is now a slightly bigger quarry.', 'You train until sunrise. A fox watches, then slowly backs away.', 'You set fire to nothing, break one thing and understand something new.'];
  OL.powerMenu = life => {
    const p = life.power;
    if (!p) return [];
    const d = def(life);
    const it = (id, label, run, more) => item(life, `power-${id}`, label, run, more);
    const gain = () => int(44, 64) - p.level * 2;
    const maxed = p.level >= 10;
    const facts = [
      ['Level', p.level < 10 ? `${p.level} of 10 (${p.xp}% to next)` : '10, mastered'],
      ['Secret identity', p.exposed ? 'Exposed' : p.secret],
      ...(inCostume(life) ? [['Known as', p.alias], ['Reputation', `${OL.rank(life)} (${p.rep})`]] : [['Path', p.path ? 'Hidden' : 'Undecided']]),
      ['Origin', OL.origins[p.origin].name],
      ['Weakness', weak(life) ? 'Active now' : 'Under control'],
    ];
    const groups = [{ id: 'power', title: OL.powerName(life), facts, intro: `Weakness: ${d.weak.text[0].toLowerCase()}${d.weak.text.slice(1)}`, items: [
      ...(maxed ? [] : [it('train', 'Train in secret', () => ({ text: pick(TRAIN), training: gain(), fitness: 2, happiness: -1 }))]),
      ...(life.prison ? [it('breakout', 'Break out of prison', () => won(OL.powerOdds(life) - 15)
        ? { text: `${d.sound} There is a hole in the wall, and it is shaped like you.`, escape: true, secret: -30, happiness: 12, moment: 'Broke out of prison with a superpower.' }
        : { text: 'The walls are lined with something that hums. You get a lump on your head and more time.', parole: 2, health: -5, happiness: -6 }), ...(p.path === 'villain' ? [OL.rescueItem(life, it)] : [])] : []),
    ] }];
    const own = groups[0]; // the power's own page
    if (p.id === 'rewind') groups.unshift(...OL.timeGroups(life, it));
    if (life.prison) return groups;
    if (!maxed) own.items.push(it('push', 'Push your limits in the open', () => won(OL.powerOdds(life) + 15)
      ? { text: 'You go further than ever before. Somebody\'s dog sees everything.', training: gain() + 18, secret: -7, happiness: 4 }
      : { text: 'It gets away from you. You wake up in a hedge, in a different postcode.', training: 10, secret: -9, health: -8 }));
    own.items.push(it('lay-low', 'Protect your secret', () => ({ text: pick(['You buy thick glasses and trip over in public. It is very convincing.', 'You are seen losing an arm wrestle to a child.', 'You start a rumour that you are allergic to capes.']), secret: 18, happiness: -2 }), { locked: p.exposed ? 'Everyone knows' : '' }));

    if (inCostume(life)) {
      const hero = p.path === 'hero';
      const foe = OL.living(life, 'nemesis')[0];
      const work = [hero
        ? it('patrol', 'Go on patrol', () => won(OL.powerOdds(life) + 10)
          ? { text: pick(['You stop a runaway tram with one hand and sign a cast with the other.', 'You foil a jewel thief, return a lost child and rescue the same cat twice.', 'A bank robber sees you, sighs and puts it all back.']), rep: 10, karma: 5, secret: -5, training: 10, happiness: 5 }
          : { text: 'You save the day, but not the day\'s windows. The mayor sends an invoice.', rep: -3, health: -5, secret: -6 })
        : it('menace', 'Menace the public', () => ({ text: pick(['You stand on a roof in the rain, laughing, until the news arrives.', 'You steal every left shoe in the city. Nobody can prove anything. Nobody can go anywhere either.', 'You walk slowly down the high street in your cape. Shops close behind you, one by one.']), rep: 7, karma: -4, secret: -3, heat: 5, happiness: 3, training: 6 }))];
      if (foe) {
        work.push(it('fight', `Face ${foe.name}`, () => won(OL.powerOdds(life))
          ? { text: `${d.sound} It lasts nine minutes and ruins a fountain. {who} limps away, impressed.`, rep: 15, bond: 8, health: -4, training: 16, secret: -6, happiness: 8 }
          : { text: '{who} knows your weakness, and has it printed on a card. You are thrown through a billboard of yourself.', rep: -4, bond: 4, health: -9, training: 8, secret: -8, cause: `in a final battle with ${foe.name}` }, { who: foe.id }));
      }
      work.push(it('mask', 'Change your name and costume', () => {
        p.alias = pick(d.masks.filter(m => m !== p.alias));
        return { text: 'You are now {alias}. The old costume becomes a tablecloth.', secret: 8, rep: -4 };
      }));
      groups.push({ id: 'costume', title: hero ? 'Hero work' : 'Villainy', items: work });
      if (hero) groups.push({ id: 'missions', title: 'Missions', fold: true, note: `${OL.missions.filter(m => m.rank <= OL.tier(life)).length} of ${OL.missions.length} open to you`, intro: 'A bigger reputation brings bigger emergencies.', items: OL.missions.map(m => OL.schemeItem(life, it, m, 'mission')) });
      else groups.push(...OL.villainGroups(life, it));
    }

    groups.push({ id: 'feats', title: 'Signature moves', fold: true, note: `${d.feats.filter(f => p.level >= f.at).length} of ${d.feats.length} unlocked`, intro: 'One at level 3, one at 6 and one at 10. They always work.',
      items: d.feats.map(f => it(`feat-${f.id}`, f.label, () => ({ ...f.out, secret: f.out.forget ? undefined : -5, training: 10 }), { note: [f.out.money && `Worth ${OL.cash(f.out.money)}`, f.out.again && 'Do everything again this year', f.out.younger && `${f.out.younger} years younger`, f.out.forget && 'Clears your name completely'].filter(Boolean).join(''), locked: p.level < f.at ? `Unlocks at level ${f.at}` : f.adult && life.age < 18 ? 'You can do this at 18' : '' })) });
    if (p.id === 'rewind' || p.id === 'healing') groups.push(...OL.saveGroup(life, it, p.id === 'rewind' ? 4 : 7));

    groups.push({ id: 'everyday', title: 'Use it in everyday life', fold: true, note: 'Helpful, but risky for your secret',
      items: d.uses.filter(u => !u.when || u.when(life)).map(u => it(`use-${u.id}`, u.label, () => chance(OL.powerOdds(life) + 35)
        ? { ...u.out, ...(u.out.money && { money: Math.round(u.out.money * (1 + p.level) / 2) }), secret: -u.secret, training: 6 }
        : { text: 'It goes wrong halfway, in front of a bus queue. Nine people saw. One was filming.', secret: -u.secret * 2, happiness: -5, health: -2 }, { note: `Secret −${u.secret}` })) });
    if (life.age >= 13) groups.push({ id: 'path', title: 'Your path', items: [it('path', 'Rethink your path', () => { life.queue.push({ id: 'choose-path' }); }, { note: 'Hero, villain or hidden. Changing costs most of your reputation, and any empire' })] });
    return groups;
  };

  OL.ending = life => {
    if (!life.power) return null;
    const e = OL.endings.find(x => (!x.path || x.path === (life.power.path || 'hidden')) && x.when(life.power, life));
    return { title: e.title, text: OL.fill(life, e.text) };
  };

  // ---------- loading ----------
  OL.repairPowers = (life, raw, { obj, whole, str }) => {
    const known = x => obj(x) && typeof x.id === 'string' && Object.hasOwn(OL.powers, x.id) && typeof x.origin === 'string' && Object.hasOwn(OL.origins, x.origin);
    life.powers = ['never', 'random', 'always'].includes(raw.powers) ? raw.powers : 'random';
    if (known(raw.fate)) life.fate = { id: raw.fate.id, origin: raw.fate.origin, age: whole(raw.fate.age, 0, 118) };
    if (!known(raw.power)) return;
    const p = raw.power;
    const kinds = OL.powers[p.id].kinds;
    life.power = {
      id: p.id, origin: p.origin, kind: kinds ? (kinds.includes(p.kind) ? p.kind : kinds[0]) : '',
      level: whole(p.level, 1, 10), xp: whole(p.xp, 0, 99), path: ['hero', 'villain', 'hidden'].includes(p.path) ? p.path : '', alias: str(p.alias, 40),
      secret: whole(p.secret, 0, 100), exposed: p.exposed === true, rep: whole(p.rep, 0, 100), fame: whole(p.fame === undefined ? p.rep : p.fame, 0, 100),
    };
  };
})();
