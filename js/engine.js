// Game rules only: no DOM, no storage. Runs in the browser and in Node (test/sim.js).
(() => {
  const OL = globalThis.OL = globalThis.OL || {};
  OL.STATS = ['health', 'happiness', 'smarts', 'looks', 'fitness', 'karma'];
  OL.GENDERS = { f: 'Girl', m: 'Boy', n: 'Non-binary' };
  OL.events = new Map();
  OL.flavor = [];
  OL.rand = Math.random;
  OL.effects = {}; // extra outcome fields, added by js/systems.js: name -> (life, value, whoId) => change to show

  const LABELS = {
    parent: { f: 'mother', m: 'father', n: 'parent' },
    sibling: { f: 'sister', m: 'brother', n: 'sibling' },
    child: { f: 'daughter', m: 'son', n: 'child' },
    spouse: { f: 'wife', m: 'husband', n: 'spouse' },
  };

  const clamp = (n, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));
  const int = (lo, hi) => lo + Math.floor(OL.rand() * (hi - lo + 1));
  const pick = list => list[Math.floor(OL.rand() * list.length)];
  const chance = pct => OL.rand() * 100 < pct;
  // While an action or choice runs, `play` holds how its minigame went: { score: 0 to 1, power: true if a superpower helped }.
  let play = null;
  let judged = false;
  const verdict = (score, pct) => score * 100 + (pct - 50) * 0.7 >= 60; // a perfect game always wins, a long shot needs a great one
  const won = pct => { judged = true; return play ? verdict(play.score, pct) : chance(pct); }; // success or failure
  const effort = () => { judged = true; return play ? 0.5 + play.score : 1; }; // how much you got out of it
  const roles = role => [].concat(role);
  const cap = s => s[0].toUpperCase() + s.slice(1);

  // A steady face for each person, drawn by js/art.js.
  OL.faceOf = p => p.look || [...`${p.name}${p.id}`].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 999983, 7);
  OL.int = int;
  OL.pick = pick;

  OL.addEvents = (theme, list) => {
    for (const e of list) {
      if (OL.events.has(e.id)) throw Error(`Duplicate event id: ${e.id}`);
      OL.events.set(e.id, { ...e, theme });
    }
  };

  // ---------- people ----------
  OL.roleLabel = p => p.role === 'pet' ? p.kind : p.role === 'crush' && p.age >= 18 ? 'old flame' : (LABELS[p.role] || {})[p.gender] || p.role;
  OL.living = (life, ...want) => life.people.filter(p => p.alive && (!want.length || want.includes(p.role)));
  OL.has = (life, ...want) => OL.living(life, ...want).length > 0;
  OL.person = (life, id) => life.people.find(p => p.id === id);
  OL.firstName = (country, gender) => {
    const c = OL.countries[country];
    return pick(gender === 'f' ? c.f : gender === 'm' ? c.m : c.f.concat(c.m));
  };

  const anyGender = () => chance(4) ? 'n' : chance(50) ? 'f' : 'm';

  function addPerson(life, role, over = {}) {
    const gender = over.gender || anyGender();
    const taken = [life.name, ...life.people.map(p => p.name), ...life.moments.map(m => (/^Murdered (.+?),/.exec(m.t) || [])[1])];
    let name = OL.firstName(life.country, gender);
    // A big family can use up a country's names, so later ones come from anywhere.
    for (let i = 0; i < 60 && taken.includes(name); i++) name = OL.firstName(i < 12 ? life.country : pick(Object.keys(OL.countries)), gender);
    const p = { id: life.nextId++, role, name, gender, age: life.age, alive: true, bond: int(50, 80), ...over };
    life.people.push(p);
    return p;
  }

  function meet(life, role) {
    if (role === 'ally' || role === 'nemesis') return OL.meetSuper(life, role);
    if (role === 'child') return addPerson(life, role, { age: 0, bond: 80 });
    if (role === 'crush') return addPerson(life, role, { gender: romanceGender(life) });
    if (role === 'partner') {
      return addPerson(life, role, { gender: romanceGender(life), age: Math.max(18, life.age + int(-4, 4)) });
    }
    if (role === 'sibling') return addPerson(life, role, { age: 0 });
    return addPerson(life, role, { age: life.age < 18 ? life.age : Math.max(18, life.age + int(-4, 4)) });
  }

  const romanceGender = life => ['f', 'm'].includes(life.into) ? life.into : anyGender();

  // ---------- starting a life ----------
  OL.randomSetup = () => {
    const country = pick(Object.keys(OL.countries));
    const gender = anyGender();
    return {
      look: int(0, 999999),
      name: OL.firstName(country, gender), last: pick(OL.countries[country].last), gender, country,
      family: pick(Object.keys(OL.families).filter(f => !OL.families[f].royal || chance(15))), parents: chance(80) ? 2 : 1, siblings: pick([0, 0, 1, 1, 2, 3]),
      stats: Object.fromEntries(OL.STATS.map(s => [s, s === 'karma' ? 50 : s === 'health' ? int(65, 100) : int(20, 95)])),
    };
  };

  const blank = () => ({
    v: 1, name: '', last: '', gender: 'n', country: '', family: '', stats: {}, genes: {}, money: 0,
    age: 0, alive: true, cause: '', into: '', gen: 1, nextId: 1,
    people: [], queue: [], later: [], seen: {}, flags: {}, moments: [], rings: [], log: [], ancestors: [],
    school: null, finalGrade: 0, degrees: [], job: null, pension: 0, applying: '',
    debt: 0, invest: {}, houses: [], cars: [], ills: [], hobbies: {},
    prison: null, charge: null, wanted: 0, did: {}, career: null,
    powers: 'random', fate: null, power: null, past: [], undo: [], loops: 0, younger: 0,
    heat: 0, kills: 0, empire: null,
    look: 0, deeds: {}, traits: [], goals: [], deal: [], match: null,
  });

  OL.newLife = setup => {
    const life = Object.assign(blank(), {
      name: setup.name, last: setup.last, gender: setup.gender, country: setup.country, family: setup.family,
      stats: Object.fromEntries(OL.STATS.map(s => [s, clamp(Math.round(setup.stats[s]))])),
    });
    life.genes = { ...life.stats };
    life.powers = setup.powers || 'random';
    life.look = setup.look || int(0, 999999);
    OL.setFate(life);
    const fam = OL.families[life.family];
    const mixed = chance(92);
    for (let i = 0; i < setup.parents; i++) {
      const first = life.people[0];
      const gender = !first ? undefined : mixed && first.gender !== 'n' ? (first.gender === 'f' ? 'm' : 'f') : first.gender;
      addPerson(life, 'parent', { age: int(21, 40), bond: int(60, 95), ...(gender && { gender }) });
    }
    const oldest = Math.min(...life.people.map(p => p.age)) - 19;
    for (let i = 0; i < setup.siblings; i++) addPerson(life, 'sibling', { age: int(1, Math.max(1, Math.min(14, oldest))) });
    const names = OL.living(life, 'parent').map(p => p.name).join(' and ');
    startYear(life);
    if (fam.royal) OL.effects.career(life, ['royal']);
    note(life, `You are born in ${life.country}. ${pick(OL.births)}`);
    note(life, `Taking you home: ${names}. ${fam.text}`);
    return life;
  };

  // ---------- log ----------
  function startYear(life) {
    life.log.push({ age: life.age, lines: [] });
    life.rings.push(life.stats.happiness);
  }
  const line = (life, entry) => life.log[life.log.length - 1].lines.push(entry);
  const note = (life, text) => line(life, { k: 'note', t: text });

  OL.fill = (life, text, whoId) => {
    const who = OL.person(life, whoId);
    const role = who ? OL.roleLabel(who) : 'someone';
    const words = {
      name: life.name, last: life.last, country: life.country, age: life.age,
      who: who ? who.name : 'someone', role, Role: cap(role), ...OL.words(life), ...OL.powerWords(life),
    };
    return text.replace(/\{(\w+)\}/g, (all, key) => key in words ? words[key] : all);
  };

  // Bills you can't cover become debt. Children never owe money: their family pays.
  function addMoney(life, amount) {
    const before = life.money - life.debt;
    life.money = Math.round(life.money + amount);
    if (life.money < 0) {
      if (life.age >= 18) life.debt -= life.money;
      life.money = 0;
    }
    return life.money - life.debt - before;
  }

  // ---------- outcomes: the only code that changes stats, money and people ----------
  function apply(life, out, whoId) {
    const fx = {};
    for (const s of OL.STATS) {
      if (!out[s]) continue;
      const before = life.stats[s];
      // Gains shrink above 50, so a maxed-out stat takes real work.
      const change = out[s] > 0 ? Math.ceil(out[s] * Math.min(1, (100 - before) / 50)) : out[s];
      life.stats[s] = clamp(Math.round(before + change));
      if (life.stats[s] !== before) fx[s] = life.stats[s] - before;
    }
    if (out.money) {
      const change = addMoney(life, out.money);
      if (change) fx.money = change;
    }
    for (const f of [].concat(out.flags || [])) life.flags[f] = true;
    if (out.into) life.into = out.into;
    let who = OL.person(life, whoId);
    if (out.meet) who = meet(life, out.meet);
    if (who && out.bond) who.bond = clamp(who.bond + out.bond);
    if (who && out.becomes) who.role = out.becomes;
    if (out.later && !out.later.years[1]) life.queue.unshift({ id: out.later.id, who: who && who.id });
    else if (out.later) life.later.push({ id: out.later.id, who: who && who.id, age: life.age + int(...out.later.years) });
    for (const k in OL.effects) {
      if (!(k in out)) continue;
      const change = OL.effects[k](life, out[k], who && who.id);
      if (change) fx[k] = change;
    }
    if (out.moment) life.moments.push({ age: life.age, t: OL.fill(life, out.moment, who && who.id) });
    return { fx, whoId: who && who.id };
  }

  function die(life, cause) {
    life.alive = false;
    life.cause = cause;
    life.queue = [];
    line(life, { k: 'death', t: `You die at ${life.age}, ${cause}.` });
  }

  function checkHealth(life, cause) {
    if (!life.alive || life.stats.health > 0) return;
    if (life.age < 18) { // children always pull through
      life.stats.health = 25;
      note(life, 'A long hospital stay. You come home with a scar, a plush walrus and strict instructions.');
    } else die(life, cause || pick(OL.deaths.illness));
  }

  // ---------- one year ----------
  const mortality = (age, health) =>
    age < 18 ? 0 : age >= 118 ? 1 : 0.00009 * Math.exp(0.084 * age) * (0.5 + (100 - health) / 50);

  function ageBody(life) {
    const { stats } = life;
    const age = OL.bodyAge(life);
    const drift = {
      health: age > 45 ? -OL.rand() * (age - 45) / (OL.hasTrait(life, 'iron') ? 20 : 13) : stats.health < 70 ? 2 : 0,
      fitness: age > 35 ? -OL.rand() * 2 : 0,
      looks: age > 40 ? -OL.rand() * 1.5 : 0,
      happiness: ((life.prison ? 35 : OL.hasTrait(life, 'spirit') ? 70 : OL.hasTrait(life, 'workhorse') ? 54 : 60) - stats.happiness) * 0.1,
    };
    for (const s in drift) stats[s] = clamp(Math.round(stats[s] + drift[s]));
  }

  function agePeople(life) {
    for (const p of life.people) {
      if (!p.alive) continue;
      p.age++;
      if (OL.rand() >= (p.role === 'pet' ? OL.petMortality(p) : mortality(p.age, 75))) continue;
      p.alive = false;
      const close = ['parent', 'sibling', 'spouse', 'partner', 'child', 'pet'].includes(p.role);
      if (!close && p.role !== 'friend') continue;
      const { fx } = apply(life, { happiness: p.role === 'spouse' || p.role === 'child' ? -22 : close ? -14 : -8 });
      line(life, { k: 'loss', t: `Your ${OL.roleLabel(p)} ${p.name} dies at ${p.age}. ${pick(OL.griefs)}`, fx });
    }
  }

  function castFor(life, e) {
    return e.cast ? OL.living(life, ...roles(e.cast)).filter(p => !e.castWhen || e.castWhen(p, life)) : [];
  }

  OL.canHappen = (life, e) => {
    if (e.followUp || (e.where === 'prison') !== !!life.prison || life.age < e.age[0] || life.age > e.age[1]) return false;
    if (e.id in life.seen && !(e.repeat && life.age - life.seen[e.id] >= e.repeat)) return false;
    if (e.when && !e.when(life)) return false;
    return !e.cast || castFor(life, e).length > 0;
  };

  function queueRandom(life) {
    const open = [...OL.events.values()].filter(e => OL.canHappen(life, e) && !life.queue.some(q => q.id === e.id));
    if (!open.length) return;
    let roll = OL.rand() * open.reduce((sum, e) => sum + (e.weight || 1), 0);
    const e = open.find(o => (roll -= o.weight || 1) < 0) || open[0];
    const cast = castFor(life, e);
    life.queue.push({ id: e.id, who: cast.length ? pick(cast).id : undefined });
  }

  function queueDue(life) {
    if (life.prison) return; // the outside world waits
    const due = life.later.filter(l => l.age <= life.age);
    life.later = life.later.filter(l => l.age > life.age);
    for (const d of due) {
      const who = OL.person(life, d.who);
      if (who && !who.alive) continue;
      const e = OL.events.get(d.id);
      if (!e || (e.when && !e.when(life))) continue;
      if (e.cast && !(who && roles(e.cast).includes(who.role))) continue;
      life.queue.push({ id: d.id, who: d.who });
    }
  }

  // A year can hold hundreds of actions, for example with time stopped. Keeps every event, and the last 30 actions.
  function tidy(year) {
    let spare = year.lines.filter(l => l.k === 'act').length - 30;
    if (spare > 0) year.lines = year.lines.filter(l => l.k !== 'act' || spare-- <= 0);
  }

  OL.nextYear = life => {
    if (!life.alive || life.queue.length) return false;
    tidy(life.log.at(-1));
    OL.remember(life);
    life.age++;
    life.did = {};
    life.applying = '';
    startYear(life);
    ageBody(life);
    agePeople(life);
    OL.yearly(life);
    if (life.alive && (life.age >= 118 || OL.rand() < mortality(OL.bodyAge(life), life.stats.health))) die(life, pick(life.age > 65 ? OL.deaths.old : OL.deaths.sudden));
    checkHealth(life);
    if (!life.alive) return true;
    if (life.age >= 14 && !life.into && !life.prison) life.queue.push({ id: 'butterflies' });
    queueDue(life);
    OL.yearDepth(life);
    if (life.queue.length < 2 && chance(80)) queueRandom(life);
    if (life.queue.length < 2 && chance(12)) queueRandom(life);
    if (!life.queue.length) {
      note(life, OL.fill(life, pick(OL.flavor.filter(f => (f.where === 'prison') === !!life.prison && life.age >= f.age[0] && life.age <= f.age[1])).text));
    }
    OL.progress(life);
    return true;
  };

  // A waiting event can stop making sense, for example if the one before it sends you to prison.
  function dropStale(life) {
    life.queue = life.queue.filter(q => {
      const e = OL.events.get(q.id);
      const who = OL.person(life, q.who);
      return (e.where === 'prison') === !!life.prison && (!e.when || e.when(life)) && (!e.cast || (who && who.alive && roles(e.cast).includes(who.role)));
    });
  }

  // ---------- events ----------
  // Some events write themselves from the life (`make`), such as a match in progress. Same life, same event.
  function resolve(life, id) {
    const e = OL.events.get(id);
    const full = e.make ? { ...e, ...e.make(life) } : e;
    return { ...full, choices: full.choices.map((c, i) => ({ ...c, play: c.play || (c.win && OL.eventGames[`${id}/${i}`]) || undefined })) };
  }
  const oddsOf = (life, e, c) => clamp((c.check === 'power' ? OL.powerOdds(life) : c.check ? 10 + life.stats[c.check] * 0.8 : c.chance) + OL.edge(life, e) + OL.traitEdge(life, c.check), 3, 97);
  const ODDS = [[75, 'very likely'], [57, 'likely'], [43, 'even odds'], [24, 'risky'], [0, 'a long shot']];
  const hint = (life, e, c) => `${c.check ? `${c.check === 'power' ? 'Your power' : cap(c.check)}: ` : ''}${ODDS.find(o => oddsOf(life, e, c) >= o[0])[1]}`;

  // Using a power to win a minigame trains it, and somebody may have noticed.
  function assist(life, fx) {
    if (!play || !play.power || !life.power) return;
    for (const [k, n] of [['secret', -4], ['training', 6]]) { const change = OL.effects[k](life, n); if (change) fx[k] = (fx[k] || 0) + change; }
    OL.matchAssist(life);
  }
  const flawless = life => { if (play && play.score >= 0.97) life.flags['perfect-game'] = true; };

  OL.pending = life => {
    const q = life.queue[0];
    if (!q) return null;
    const e = resolve(life, q.id);
    return {
      id: q.id, theme: e.theme, who: q.who,
      text: OL.fill(life, e.text, q.who),
      comic: ['powers', 'hero', 'villain', 'hidden'].includes(e.theme),
      choices: e.choices.map(c => ({ label: OL.fill(life, c.pick, q.who), cost: c.cost || 0, locked: (c.cost || 0) > life.money, play: c.play, power: !!c.power, hint: c.win ? cap(hint(life, e, c)) : '' })),
    };
  };

  OL.choose = (life, index, result = null) => {
    const now = OL.pending(life);
    if (!now || !now.choices[index] || now.choices[index].locked) return false;
    OL.before(life, now.choices[index].label);
    const e = resolve(life, life.queue[0].id);
    const { id, who } = life.queue.shift();
    const choice = e.choices[index];
    let out = choice;
    play = choice.play ? result : null;
    const fair = !!life.match;
    if (fair && play && play.power) OL.matchAssist(life);
    if (choice.win) {
      out = won(oddsOf(life, e, choice)) ? choice.win : choice.lose;
    }
    const { fx, whoId } = apply(life, { ...out, money: (out.money || 0) - (choice.cost || 0) }, who);
    if (!fair) assist(life, fx);
    flawless(life);
    play = null;
    OL.deedForChoice(life, choice, out);
    if (out.bond) OL.recall(life, whoId, now.choices[index].label, out.bond);
    life.seen[id] = life.age;
    dropStale(life);
    line(life, { k: 'event', t: now.text, c: now.choices[index].label, r: OL.fill(life, out.text, whoId), fx });
    checkHealth(life, out.cause);
    OL.progress(life);
    return true;
  };

  // ---------- actions: things the player starts from a menu ----------
  // OL.menu(life, tab) in js/systems.js lists them. Each one is { id, label, note, cost, locked, once, who, run }.
  OL.act = (life, tab, id, result = null) => {
    if (!life.alive || life.queue.length) return false;
    const item = OL.menu(life, tab).flatMap(g => g.items).find(i => i.id === id);
    if (!item || item.locked) return false;
    OL.before(life, item.label);
    if (item.once) life.did[id] = true;
    OL.deedFor(life, id);
    play = item.play ? result : null;
    judged = false;
    let out = item.run();
    if (!out) { // it queued an event instead, or rewound time
      play = null;
      return true;
    }
    // Without a clear win or loss, a good game simply gets you more out of it.
    if (play && !judged) out = Object.fromEntries(Object.entries(out).map(([k, v]) => [k, typeof v === 'number' && v > 0 && k !== 'heat' ? Math.max(1, Math.round(v * (0.5 + play.score))) : v]));
    if (out.money > 0 && OL.hasTrait(life, 'ruthless') && /^(crime|business|politician|power|victim)-/.test(id)) out = { ...out, money: Math.round(out.money * 1.25) };
    out = { ...out, text: freshLine(life, id, item.who, out) };
    const { fx, whoId } = apply(life, { ...out, money: (out.money || 0) - (item.cost || 0) }, item.who);
    assist(life, fx);
    flawless(life);
    play = null;
    if (out.bond && item.who) OL.recall(life, item.who, item.label, out.bond);
    line(life, { k: 'act', c: item.label, r: OL.fill(life, out.text, whoId), fx });
    checkHealth(life, out.cause);
    OL.progress(life);
    return true;
  };

  // Swaps a line you have read in the last years for one you have not. Extra lines are in data/lines.js.
  function freshLine(life, id, whoId, out) {
    const name = id.replace(/-\d+$/, '');
    const who = OL.person(life, whoId);
    const found = OL.lines[name] || (name === 'time' && who && (OL.lines[`time-${who.role}`] || OL.lines['time-any']));
    if (!found) return out.text;
    const [when, lines] = typeof found[0] === 'function' ? found : [() => true, found];
    if (!when(out)) return out.text;
    const told = new Set(life.log.slice(-25).flatMap(y => y.lines.map(l => l.r)));
    const fresh = [out.text, ...lines].filter(t => !told.has(OL.fill(life, t, whoId)));
    return fresh.length ? pick(fresh) : out.text;
  }

  // Queues one event from a named pool, preferring ones not seen before.
  OL.queuePool = (life, pool) => {
    const all = [...OL.events.values()].filter(e => e.pool === pool);
    const fresh = all.filter(e => !(e.id in life.seen));
    life.queue.push({ id: pick(fresh.length ? fresh : all).id });
  };

  // For js/systems.js.
  OL.kit = { clamp, chance, won, effort, cap, note, line, addPerson, addMoney, meet, checkHealth };

  // ---------- the end, and the next generation ----------
  OL.summary = life => {
    const avg = OL.STATS.reduce((sum, s) => sum + life.stats[s], 0) / OL.STATS.length;
    const happy = life.rings.reduce((a, b) => a + b, 0) / (life.rings.length || 1);
    const kids = life.people.filter(p => p.role === 'child').length;
    const parts = [
      ['Years lived', life.age * 5],
      ['Average happiness', Math.round(happy * 3)],
      ['Final stats', Math.round(avg * 2)],
      ['Net worth', Math.min(300, Math.round(Math.log10(Math.max(0, OL.netWorth(life)) + 1) * 40))],
      ['Children', Math.min(5, kids) * 25],
      ['Big moments', life.moments.length * 15],
    ];
    const dreams = life.goals.filter(g => g.done).length;
    if (dreams) parts.push(['Dreams come true', dreams * 100]);
    if (life.traits.length) parts.push(['Character', life.traits.length * 20]);
    if (life.career && life.career.titles) parts.push(['Titles', life.career.titles * 30]);
    if (life.power) parts.push(['Superpower', life.power.level * 10 + life.power.rep * 2]);
    if (OL.emp(life).lands) parts.push(['Empire', OL.emp(life).lands * 100]);
    if (life.kills) parts.push(['Infamy', Math.min(300, life.kills * 15)]);
    const ending = OL.ending(life);
    return { parts, score: parts.reduce((sum, p) => sum + p[1], 0), title: ending ? ending.title : OL.titles.find(t => t.when(life, happy, kids)).name, ending: ending && ending.text };
  };

  OL.heirs = life => life.alive ? [] : OL.living(life, 'child');

  OL.continueAs = (life, childId) => {
    const child = OL.heirs(life).find(p => p.id === childId);
    if (!child) return null;
    const { score, title } = OL.summary(life);
    const next = Object.assign(blank(), {
      name: child.name, last: life.last, gender: child.gender, country: life.country, family: life.family,
      age: child.age, gen: life.gen + 1, nextId: life.nextId,
      money: Math.max(0, Math.floor(OL.netWorth(life) / OL.heirs(life).length)),
      ancestors: [...life.ancestors, { name: `${life.name} ${life.last}`, age: life.age, score, title }],
    });
    for (const s of OL.STATS) next.genes[s] = clamp(Math.round((life.genes[s] + int(20, 95)) / 2));
    next.genes.karma = 50;
    next.stats = { ...next.genes, health: clamp(95 - Math.max(0, child.age - 30), 40), happiness: 45 };
    next.people.push({ id: next.nextId++, role: 'parent', name: life.name, gender: life.gender, age: life.age, alive: false, bond: child.bond });
    for (const p of life.people) {
      if (p.role === 'spouse' || p.role === 'partner') next.people.push({ ...p, role: 'parent' });
      if (p.role === 'child' && p.id !== childId) next.people.push({ ...p, role: 'sibling' });
      if (p.role === 'pet' && p.alive) next.people.push({ ...p });
    }
    if (next.age >= 6) meetFriend(next);
    startYear(next);
    OL.settle(next);
    OL.inheritCareer(life, next);
    next.powers = life.powers;
    OL.setFate(next, life);
    next.look = OL.faceOf(child);
    OL.inheritDepth(life, child, next);
    note(next, `You are ${next.name}, ${next.age}. ${life.name} is gone, and the story is yours now.`);
    if (next.money) note(next, `You inherit $${next.money.toLocaleString('en-US')} and a drawer of mystery keys.`);
    if (next.age < 18 && !OL.has(next, 'parent')) note(next, 'A great-aunt with eleven clocks takes you in. It is loud on the hour, but it is home.');
    return next;
  };
  const meetFriend = life => meet(life, 'friend');

  // ---------- loading: storage and backup files are not trusted ----------
  OL.repair = raw => {
    const obj = x => x && typeof x === 'object' && !Array.isArray(x);
    const list = x => Array.isArray(x) ? x.filter(obj) : [];
    const str = (x, max = 400) => typeof x === 'string' ? x.slice(0, max) : '';
    const num = (x, fallback = 0) => Number.isFinite(x) ? x : fallback;
    const whole = (x, lo, hi) => clamp(Math.round(num(x)), lo, hi);
    const numbers = x => Object.fromEntries(Object.entries(obj(x) ? x : {}).filter(([, v]) => Number.isFinite(v)));
    if (!obj(raw) || raw.v !== 1 || !obj(raw.stats) || !Number.isFinite(raw.age)) return null;
    if (!Object.hasOwn(OL.countries, raw.country) || !Object.hasOwn(OL.families, raw.family)) return null;
    const life = blank();
    const gender = g => Object.hasOwn(OL.GENDERS, g) ? g : 'n';
    const stats = s => Object.fromEntries(OL.STATS.map(k => [k, whole(num(obj(s) ? s[k] : 50, 50), 0, 100)]));
    life.name = str(raw.name, 24) || 'Someone';
    life.last = str(raw.last, 24);
    life.gender = gender(raw.gender);
    life.country = raw.country;
    life.family = raw.family;
    life.stats = stats(raw.stats);
    life.genes = stats(raw.genes);
    life.money = Math.max(0, Math.round(num(raw.money)));
    life.age = whole(raw.age, 0, 118);
    life.alive = raw.alive !== false;
    life.cause = str(raw.cause);
    life.into = ['f', 'm', 'any', 'none'].includes(raw.into) ? raw.into : '';
    life.gen = whole(raw.gen, 1, 9999);
    life.people = list(raw.people).map(p => ({
      id: num(p.id), role: str(p.role, 20) || 'friend', name: str(p.name, 24) || 'Someone', gender: gender(p.gender),
      age: whole(p.age, 0, 130), alive: p.alive !== false, bond: whole(p.bond, 0, 100),
      ...(p.role === 'pet' && { kind: Object.hasOwn(OL.pets, p.kind) ? p.kind : 'cat' }),
    }));
    life.nextId = Math.max(num(raw.nextId, 1), 1, ...life.people.map(p => p.id + 1));
    const known = q => OL.events.has(q.id) && (!OL.events.get(q.id).cast || OL.person(life, q.who));
    life.queue = life.alive ? list(raw.queue).filter(known).map(q => ({ id: q.id, who: q.who })) : [];
    life.later = list(raw.later).filter(q => known(q) && Number.isFinite(q.age)).map(q => ({ id: q.id, who: q.who, age: q.age }));
    life.seen = numbers(raw.seen);
    life.flags = Object.fromEntries(Object.entries(obj(raw.flags) ? raw.flags : {}).filter(([, v]) => v === true));
    life.moments = list(raw.moments).map(m => ({ age: num(m.age), t: str(m.t) }));
    life.rings = (Array.isArray(raw.rings) ? raw.rings : []).slice(0, 130).map(r => whole(r, 0, 100));
    life.log = list(raw.log).slice(-130).map(y => ({
      age: num(y.age), ...(Number.isFinite(y.net) && { net: y.net }),
      lines: list(y.lines).map(l => ({
        k: str(l.k, 10), ...(l.k !== 'act' && { t: str(l.t, 800) }),
        ...((l.k === 'event' || l.k === 'act') && { c: str(l.c), r: str(l.r, 800) }),
        ...(l.fx && { fx: numbers(l.fx) }),
      })),
    }));
    OL.repairDepth(life, raw, { obj, list, whole, numbers, str });
    OL.repairPowers(life, raw, { obj, whole, str });
    OL.repairTime(life, raw, { list, whole, str });
    OL.repairVillain(life, raw, { obj, list, whole });
    OL.repairSystems(life, raw, { obj, list, num, whole, numbers, str });
    OL.repairMatch(life, raw, { obj, whole, str });
    if (!life.log.length) startYear(life);
    life.ancestors = list(raw.ancestors).map(a => ({ name: str(a.name, 50), age: num(a.age), score: num(a.score), title: str(a.title, 60) }));
    return life;
  };
})();
