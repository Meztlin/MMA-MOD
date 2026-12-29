// Checks the event data, then plays thousands of random lives. Run: node test/sim.js [lives]
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { OL, root, scripts } = require('./load.js');

// Repeatable randomness, so a failure can be replayed.
let seed = Number(process.env.SEED || 1);
OL.rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- offline list ----------
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
for (const s of scripts) assert(sw.includes(`'${s}'`), `${s} is missing from sw.js, so it would not work offline`);
for (const [, f] of sw.matchAll(/'([\w./-]+\.\w+)'/g)) assert(fs.existsSync(path.join(root, f)), `sw.js lists a missing file: ${f}`);
for (const f of fs.readdirSync(path.join(root, 'data/events'))) assert(scripts.includes(`data/events/${f}`), `${f} is not loaded by index.html`);

// ---------- event data ----------
const OUT = ['text', ...OL.STATS, 'money', 'flags', 'into', 'meet', 'bond', 'becomes', 'later', 'moment', 'cause', ...Object.keys(OL.effects)];
const EVENT = ['make', 'castWhen', 'id', 'age', 'text', 'choices', 'when', 'cast', 'repeat', 'weight', 'followUp', 'theme', 'pool', 'where'];
const ROLES = ['parent', 'sibling', 'friend', 'rival', 'crush', 'partner', 'spouse', 'ex', 'child', 'pet', 'ally', 'nemesis', 'old friend'];
const scheduled = new Set(['kill', 'raid', 'doomsday', 'wrong', 'dream', 'match', 'match-end', 'ath-hearing', 'ath-barred', 'butterflies', 'debt-letter', 'marriage-crisis', 'pol-election', 'choose-path', ...['hero', 'villain', 'hidden'].map(p => `exposed-${p}`), ...Object.keys(OL.origins).map(o => `awaken-${o}`), ...Object.keys(OL.careers).map(c => `start-${c}`)]);
const checkText = (id, t) => {
  assert(typeof t === 'string' && t.length > 5, `${id}: missing text`);
  for (const [, k] of t.matchAll(/\{(\w+)\}/g)) assert(['name', 'last', 'country', 'age', 'who', 'role', 'Role', 'job', 'boss', 'crime', 'course', 'alias', 'power', 'element'].includes(k), `${id}: unknown {${k}}`);
};
const GAMES = Object.keys(OL.gameInfo);
const checkChoice = (id, c) => {
  assert(c.pick, `${id}: a choice has no label`);
  assert(!!c.win === !!c.lose && !!c.win === !!(c.check || c.chance), `${id}: win, lose and check/chance go together`);
  if (c.check) assert(c.check === 'power' || OL.STATS.includes(c.check), `${id}: unknown stat ${c.check}`);
  if (c.play) assert(GAMES.includes(c.play) && c.win, `${id}: unknown or pointless minigame ${c.play}`);
  for (const o of c.win ? [c.win, c.lose] : [c]) {
    for (const k in o) assert(OUT.includes(k) || (o === c && ['pick', 'cost'].includes(k)), `${id}: unknown field ${k}`);
    checkText(id, o.text);
  }
};
for (const [key, game] of Object.entries(OL.eventGames)) {
  const [id, n] = key.split('/');
  assert(GAMES.includes(game) && OL.events.has(id) && OL.events.get(id).choices[n] && OL.events.get(id).choices[n].win, `${key}: a minigame points at nothing`);
}
for (const [id, found] of Object.entries(OL.lines)) (typeof found[0] === 'function' ? found[1] : found).forEach(t => checkText(`line ${id}`, t));
for (const game of Object.values(OL.actionGames)) assert(GAMES.includes(game), `unknown minigame ${game}`);
for (const [id, s] of Object.entries(OL.sports)) {
  assert(GAMES.includes(s.game), `${id}: unknown minigame`);
  assert.deepStrictEqual(Object.keys(s.moves).sort(), Object.keys(OL.powers).sort(), `${id}: a power has no move`);
}
for (const e of OL.events.values()) {
  for (const k in e) assert(EVENT.includes(k), `${e.id}: unknown field ${k}`);
  if (e.make) { assert(e.followUp, `${e.id}: self-made events must be follow-ups`); continue; }
  assert(e.followUp || (e.age && e.age[0] <= e.age[1]), `${e.id}: bad age range`);
  assert(e.choices.length >= 2 && e.choices.length <= 4, `${e.id}: needs 2 to 4 choices`);
  assert(e.choices.some(c => !c.cost), `${e.id}: needs a free choice, or a broke player gets stuck`);
  checkText(e.id, e.text);
  for (const c of e.choices) {
    checkChoice(e.id, c);
    for (const o of c.win ? [c.win, c.lose] : [c]) {
      if (/\{who\}/.test(o.text + (o.moment || ''))) assert(e.cast || o.meet || e.followUp, `${e.id}: {who} is nobody`);
      if (o.bond || o.becomes) assert(e.cast || o.meet, `${e.id}: bond or becomes needs a cast`);
      for (const r of [o.meet, o.becomes].filter(Boolean)) assert(ROLES.includes(r), `${e.id}: unknown role ${r}`);
      if (o.meet === 'partner') assert(e.pool === 'date' || e.age[0] >= 18, `${e.id}: partners are for adults`);
      if (o.meet === 'crush') assert(e.age[0] >= 13 && e.age[1] <= 17, `${e.id}: crushes are for teens`);
      if (o.later) { const f = OL.events.get(o.later.id); assert(f && f.followUp, `${e.id}: later points at a missing follow-up`); scheduled.add(o.later.id); }
    }
  }
}
for (const e of OL.events.values()) assert(!e.followUp || ['interview', 'date', 'court'].includes(e.pool) || scheduled.has(e.id), `${e.id}: nothing leads to this follow-up`);

// ---------- cutscenes ----------
// Everything below is also watched for big moments. js/cues.js must notice each kind, and hand over what the scene needs.
const cues = {};
const watch = (old, life, did) => {
  const cue = OL.cue(old, life, did);
  if (!cue) return;
  cues[cue.id] = (cues[cue.id] || 0) + 1;
  if (['kill', 'caught', 'wedding', 'baby', 'fight', 'save', 'loss'].includes(cue.id)) assert(cue.who && cue.who.name, `the ${cue.id} scene is about nobody`);
  if (['kill', 'caught'].includes(cue.id)) assert(cue.how in OL.epitaphs, `${cue.how}: no words for the gravestone`);
  if (cue.id === 'paper') assert(OL.papers[cue.what].length === 2, `${cue.what}: no front page`);
  if (cue.id === 'trip') assert(OL.trips[cue.what].card, `${cue.what}: no postcard`);
};
for (const f of ['act', 'choose', 'nextYear', 'undo', 'travel']) {
  const real = OL[f];
  OL[f] = (life, ...args) => { const old = OL.mark(life); const done = real(life, ...args); if (done) watch(old, life, f === 'act' ? args[1] : ''); return done; };
}
for (const [kind, all] of [['scheme', OL.schemes], ['mission', OL.missions]]) for (const x of all) assert(`${kind}-${x.id}` in OL.papers, `${kind}-${x.id}: no front page`);

// ---------- lives ----------
const seen = new Set();
const ages = [];
const scores = [];
const endings = new Set();
let generations = 0, eventYears = 0, years = 0;
function check(life, where) {
  for (const s of OL.STATS) assert(Number.isInteger(life.stats[s]) && life.stats[s] >= 0 && life.stats[s] <= 100, `${where}: ${s} is ${life.stats[s]}`);
  for (const k of ['money', 'debt', 'pension']) assert(Number.isInteger(life[k]) && life[k] >= 0, `${where}: ${k} is ${life[k]}`);
  assert(Number.isInteger(OL.netWorth(life)), `${where}: net worth is ${OL.netWorth(life)}`);
  if (life.age < 18) assert(!life.prison && !life.debt, `${where}: a child is in prison or debt`);
  if (life.career) assert(!life.job && !life.prison && life.career.level < OL.careers[life.career.id].titles.length, `${where}: career state is wrong`);
  if (life.power) {
    const p = life.power;
    assert(p.level >= 1 && p.level <= 10 && [p.xp, p.secret, p.rep].every(n => Number.isInteger(n) && n >= 0 && n <= 100), `${where}: power state is wrong`);
    assert(!['hero', 'villain'].includes(p.path) || p.alias, `${where}: no alias`);
    assert(p.exposed || p.secret > 0 || life.queue.some(q => q.id.startsWith('exposed-')), `${where}: the secret ran out and nothing happened`);
  }
  if (life.powers === 'never' && life.gen === 1) assert(!life.power && !life.fate, `${where}: a power although the setting is Never`);
  if (life.prison) assert(!life.job && !life.school && life.prison.served < life.prison.years, `${where}: prison state is wrong`);
  for (const p of life.people) {
    if (['ally', 'nemesis'].includes(p.role) && life.age < 18) assert(p.age < 18 || life.gen > 1, `${where}: a grown-up nemesis for a child`);
    if (p.alive && ['partner', 'spouse'].includes(p.role)) assert(p.age >= 18 && life.age >= 18, `${where}: a partner is under 18`);
    if (p.alive && p.role === 'crush') assert.equal(p.age, life.age, `${where}: a crush is a different age`);
  }
  assert(life.traits.length <= OL.MAX_TRAITS && !life.traits.some(t => life.traits.includes(OL.traits[t].hates)), `${where}: traits clash`);
  // Every state must survive a save and load unchanged.
  const plain = l => JSON.parse(JSON.stringify(l));
  assert(life.age >= 18 || !life.kills && !life.heat, `${where}: a child is wanted for murder`);
  assert(Number.isInteger(life.heat) && life.heat >= 0 && life.heat <= 100 && Number.isInteger(life.kills) && life.kills >= 0, `${where}: heat ${life.heat}, kills ${life.kills}`);
  assert(life.people.every(p => !p.killed || p.age >= 18), `${where}: a child was murdered`);
  if (life.empire) assert(life.power && life.power.path === 'villain' && Object.values(life.empire).every(n => Number.isInteger(n) && n >= 0), `${where}: empire state is wrong`);
  assert(OL.bodyAge(life) >= Math.min(20, life.age) && OL.bodyAge(life) <= life.age, `${where}: a body of ${OL.bodyAge(life)}`);
  assert(JSON.stringify(life).length < 900000, `${where}: the save is ${JSON.stringify(life).length} long`);
  assert.deepStrictEqual(plain(OL.repair(JSON.parse(JSON.stringify(life)))), plain(life), `${where}: changed by save and load`);
}
// Uses the menus the way a restless player would. Some lives never open them at all.
const acted = new Set();
// Half the time the player plays the minigame, well or badly, sometimes with a power. Otherwise fate decides.
const played = new Set();
const outcome = (life, game) => { if (!game || OL.rand() < 0.5) return null; played.add(game); return { score: OL.rand() < 0.1 ? 1 : OL.rand(), power: !!life.power && OL.rand() < 0.3 }; };
const traitsSeen = new Set(), dreams = new Set(), moves = new Set(), dreamed = new Set();
const kind = i => i.id.replace(/-\d+$/, '');
const offered = new Set();
function act(life) {
  for (let n = life.id % 4 * 2; n > 0 && life.alive && !life.queue.length; n--) {
    const all = OL.tabs(life).flatMap(([tab]) => OL.menu(life, tab).flatMap(g => g.items.map(i => ({ ...i, tab }))));
    assert.equal(new Set(all.map(i => i.id)).size, all.length, 'two menu items share an id');
    all.forEach(i => offered.add(kind(i)));
    // A few trips through time are enough, or a life would never end.
    const open = all.filter(i => !i.locked && !(life.loops > 6 && /^power-back/.test(i.id)));
    if (!open.length) return;
    // Prefer something no life has tried yet, so rare choices get tested too.
    const fresh = open.filter(i => !acted.has(kind(i)));
    // Half the time, stick with a special career, or it would fade before anything happens in it.
    const focus = [life.career && `${life.career.id}-`, life.power && 'power-'].filter(Boolean);
    const own = focus.length && OL.rand() < 0.5 ? open.filter(i => i.id.startsWith(OL.pick(focus)) && !i.sure) : [];
    const it = OL.pick(own.length ? own : fresh.length ? fresh : open);
    const before = life.log.at(-1).lines.length;
    assert(OL.act(life, it.tab, it.id, outcome(life, it.play)), `${it.id}: refused`);
    if (it.once && !/freeze|twice/.test(it.id)) assert.equal(OL.menu(life, it.tab).flatMap(g => g.items).some(i => i.id === it.id && !i.locked), false, `${it.id} can be repeated`);
    acted.add(kind(it));
    assert(life.queue.length || /^power-back/.test(it.id) || life.log.at(-1).lines.length > before, `${it.id} showed nothing`);
    const last = life.log.at(-1).lines.at(-1);
    assert(!/[{}]|undefined|NaN/.test(`${last.t} ${last.c} ${last.r}`.replace(/^undefined /, '').replace(/ undefined/g, '')), `${it.id}: broken text`);
    if (years % 7 === 0) check(life, it.id);
  }
}
let lifeCount = 0;
let rewinds = 0, undone = 0;
const styles = [0, 1, 2, 3].map(() => ({ net: [], age: [] }));
function live(life) {
  if (!Object.hasOwn(life, 'id')) Object.defineProperty(life, 'id', { value: lifeCount++, enumerable: false });
  for (let turns = 0; life.alive; turns++) {
    assert(turns < 900, 'a life never ended');
    assert(OL.nextYear(life), 'Next Year did nothing');
    years++;
    if (life.queue.length) eventYears++;
    if (years % 7 === 0) check(life, `age ${life.age}`);
    act(life);
    while (life.queue.length) {
      const id = life.queue[0].id;
      assert.equal(OL.nextYear(life), false, 'a year passed with an event unanswered');
      const open = OL.pending(life).choices.map((c, i) => c.locked ? -1 : i).filter(i => i >= 0);
      assert(open.length, `${id}: every choice is locked`);
      const now = OL.pending(life);
      const n = OL.pick(open);
      if (OL.events.get(id).make) OL.events.get(id).make(life).choices.forEach(c => checkChoice(id, c));
      if (id === 'match' && now.choices[n].power) moves.add(`${life.career.kind} ${life.power.id}`);
      const was = life.undo.length !== undefined && years % 5 === 0 && life.power && life.power.id === 'rewind' && JSON.stringify({ ...life, undo: 0, loops: 0 });
      assert(OL.choose(life, n, outcome(life, now.choices[n].play)), `${id}: choice refused`);
      if (was) { // take it back, and choose again
        assert(OL.undo(life), `${id}: could not be undone`);
        assert.deepStrictEqual(JSON.parse(JSON.stringify({ ...life, undo: 0, loops: 0 })), JSON.parse(was), `${id}: undo changed something`);
        undone++;
        OL.choose(life, n, null);
      }
      const last = life.log.at(-1).lines.filter(l => l.k === 'event').at(-1);
      assert(!/[{}]|undefined|someone's own|NaN/.test(last.t + last.r + last.c), `${id}: broken text: ${last.r}`);
      seen.add(id);
      if (years % 7 === 0) check(life, id);
    }
  }
  // Some players rewind their own death, straight away and without waiting. You keep what you learned, nothing else.
  if (life.loops < 12 && OL.rand() < 0.7 && OL.destinations(life).length) {
    const age = OL.pick(OL.destinations(life));
    const shot = life.past.find(p => p.age === age);
    const same = JSON.parse(shot.s);
    const { smarts } = life.stats;
    const { loops, power: { level } } = life;
    assert(OL.travel(life, age) && life.alive && life.age === age && life.loops === loops + 1 && life.power.level === level, 'rewind after death failed');
    assert(life.stats.smarts >= smarts && life.log.at(-1).age <= age && life.moments.length <= shot.moments + 1 && !life.queue.length, 'rewind left the wrong life');
    assert.deepStrictEqual(JSON.parse(JSON.stringify([life.people, life.heat, life.kills])), [same.people, same.heat, same.kills], 'rewind changed the past');
    check(life, 'after rewind');
    rewinds++;
    return live(life);
  }
  check(life, 'at death');
  life.traits.forEach(t => traitsSeen.add(t));
  life.goals.forEach(g => { dreamed.add(g.id); if (g.done) dreams.add(g.id); });
  assert.equal(OL.nextYear(life), false);
  assert(Number.isFinite(OL.summary(life).score));
  assert(life.age >= 18, 'a child died');
}
// Very old lives are rare by chance, so start some at 99 to be sure those years work.
for (let i = 0; i < 40; i++) {
  const life = OL.newLife(OL.randomSetup());
  Object.assign(life, { age: 99, into: 'any' });
  OL.effects.goal(life, 'old');
  life.stats.health = 100;
  live(life);
}
// Top earners are rare too, and some things only they can buy.
for (let i = 0; i < 24; i++) {
  const life = OL.newLife(OL.randomSetup());
  Object.assign(life, { age: 40, into: 'any', finalGrade: 95, degrees: ['medicine'], career: null, money: 4000000,
    job: { id: 'doctor', level: 3, perf: 90, years: 1, raise: 80, boss: 'Sam' } });
  life.flags.license = true;
  live(life);
}
const LIVES = Number(process.argv[2] || 400);
for (let i = 0; i < LIVES; i++) {
  const setup = OL.randomSetup();
  if (i % 10 === 0) for (const s of OL.STATS) setup.stats[s] = 0;
  if (i % 10 === 1) for (const s of OL.STATS) setup.stats[s] = 100;
  let life = OL.newLife(setup);
  live(life);
  styles[life.id % 4].net.push(OL.netWorth(life));
  styles[life.id % 4].age.push(life.age);
  ages.push(life.age);
  scores.push(OL.summary(life).score);
  for (let g = 0; g < 4 && OL.heirs(life).length; g++) {
    const old = OL.mark(life);
    life = OL.continueAs(life, OL.pick(OL.heirs(life)).id);
    watch(old, life);
    check(life, 'new generation');
    generations++;
    live(life);
  }
}
// Lives that begin partway up each career, so later rungs get plenty of random play.
for (const id in OL.careers) for (let i = 0; i < 16; i++) {
  const life = OL.newLife(OL.randomSetup());
  Object.assign(life, { age: 22, into: 'any', finalGrade: 70, school: null });
  OL.effects.career(life, [id, 'test']);
  Object.assign(life.career, { level: Math.min(2, OL.careers[id].titles.length - 1), standing: 70, value: id === 'business' ? 500000 : 0 });
  live(life);
}

// Every power on every path, played for a whole life.
for (const id in OL.powers) for (const path of ['hero', 'villain', 'hidden']) for (let i = 0; i < 4; i++) {
  const life = OL.newLife({ ...OL.randomSetup(), powers: 'always' });
  Object.assign(life.fate, { id, age: 1 + i * 6 });
  life.id = undefined;
  delete life.id;
  while (!life.power && life.alive) { OL.nextYear(life); while (life.queue.length) { seen.add(life.queue[0].id); OL.choose(life, 0); } }
  if (!life.alive) continue;
  OL.effects.path(life, path);
  if (i > 1) Object.assign(life.power, { level: 8, rep: 50, secret: 20 });
  if (i === 1) OL.effects.expose(life);
  OL.effects.goal(life, 'master');
  live(life);
  endings.add(OL.summary(life).title);
}
// Athletes with every power in every sport, hidden, exposed and in the Open League.
for (const id in OL.powers) for (const sport of Object.values(OL.sports)) for (let i = 0; i < 3; i++) {
  const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers', powers: 'always' });
  Object.assign(life.fate, { id });
  Object.assign(life, { age: 20, school: null });
  OL.effects.awaken(life);
  OL.effects.career(life, ['athlete', sport.name.toLowerCase()]);
  life.career.standing = 90;
  if (i === 0) life.power.level = 5;
  if (i === 1) OL.effects.expose(life);
  if (i === 2) OL.effects.openLeague(life);
  // One whole match, using the power at every chance. A refresh in the middle must change nothing.
  assert(OL.act(life, 'work', 'athlete-compete'), 'could not start a match');
  let rounds = 0;
  while (life.queue[0] && life.queue[0].id === 'match') {
    const now = OL.pending(life);
    const n = now.choices.findIndex(c => c.power);
    assert(n >= 0, 'no power move offered');
    check(life, 'mid-match');
    assert.deepStrictEqual(OL.pending(OL.repair(JSON.parse(JSON.stringify(life)))), now, 'a refresh changed the match');
    OL.choose(life, n);
    moves.add(`${life.career.kind} ${id}`);
    rounds++;
  }
  assert(rounds === 4 && life.queue[0].id === 'match-end', `a match lasted ${rounds} moments`);
  while (life.queue.length) { seen.add(life.queue[0].id); OL.choose(life, 0); }
  live(life);
}
// A villain who means it can rule the world, build the machine and press every button on it.
const reigns = [];
for (let i = 0; i < 16; i++) {
  const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers', powers: 'always' });
  Object.assign(life.fate, { id: Object.keys(OL.powers)[i % 8] });
  OL.effects.awaken(life);
  Object.assign(life, { age: 20, school: null });
  OL.effects.path(life, 'villain');
  OL.effects.goal(life, 'world');
  let pressed = 0, won = 0;
  while (life.alive && life.loops < 40) {
    OL.nextYear(life);
    for (let n = 0; n < 60 && life.alive; n++) {
      if (life.queue.length) {
        const { id } = life.queue[0];
        seen.add(id);
        const open = OL.pending(life).choices.map((c, k) => c.locked ? -1 : k).filter(k => k >= 0);
        const button = (i >> 1) % 4;
        if (id === 'doomsday') pressed++;
        OL.choose(life, id === 'doomsday' ? button : id === 'vil-doubt' ? 1 : open[0], null);
        continue;
      }
      const all = OL.tabs(life).flatMap(([tab]) => OL.menu(life, tab).flatMap(g => g.items.map(x => ({ ...x, tab })))).filter(x => !x.locked);
      const next = [life.stats.health < 70 ? 'checkup' : '', life.stats.health < 60 ? 'walk' : '', 'heat-low', 'heat-bribe', 'power-conquer', 'power-doomsday', 'power-machine', 'power-lair', 'power-hire', 'power-train', 'power-push', 'power-menace', 'power-breakout', 'power-rescue'].map(id => all.find(x => x.id === id)).find(Boolean) || all.find(x => /^power-scheme/.test(x.id));
      if (!next) break;
      OL.act(life, next.tab, next.id, null);
      acted.add(kind(next));
    }
    if (!won && life.flags['ruled-everything']) won = life.age;
    if (life.age % 10 === 0) check(life, 'empire');
  }
  check(life, 'empire at the end');
  life.goals.forEach(g => { if (g.done) dreams.add(g.id); });
  endings.add(OL.summary(life).title);
  if (won) reigns.push(won);
  if (life.flags['ended-world']) assert(!OL.heirs(life).length && !life.alive, 'somebody survived the end of the world');
}
assert(reigns.length >= 8, `only ${reigns.length} of 16 determined villains ruled the world`);
reigns.sort((a, b) => a - b);
// Every power's own moves open at levels 3, 6 and 10, and work. So does a rescue by henchmen.
for (const id in OL.powers) {
  const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers', powers: 'always' });
  life.fate.id = id;
  OL.effects.awaken(life);
  life.queue = [];
  Object.assign(life, { age: 30 });
  life.power.level = 2;
  const feats = () => OL.menu(life, 'powers').flatMap(g => g.items).filter(x => /^power-feat-/.test(x.id));
  assert(feats().length === 3 && feats().every(x => x.locked), `${id} has a move too early`);
  life.power.level = 10;
  for (const x of feats()) {
    assert(OL.act(life, 'powers', x.id), `${x.id} does not work`);
    acted.add(x.id);
    life.queue = [];
    check(life, x.id);
  }
  OL.effects.path(life, 'villain');
  Object.assign(life, { queue: [], prison: { years: 9, served: 0 } });
  OL.emp(life).men = 40;
  assert(OL.act(life, 'powers', 'power-rescue'), 'nobody came');
  assert(life.prison ? OL.emp(life).men === 26 : OL.emp(life).men === 37, 'the rescue made no sense');
  check(life, 'rescue');
}
// Murder: the person is gone, the police care, and time can put it right.
{
  const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers', parents: 2, powers: 'always' });
  Object.assign(life.fate, { id: 'rewind' });
  OL.effects.awaken(life);
  life.power.level = 10;
  Object.assign(life, { age: 17, money: 50000 });
  const mum = life.people[0];
  assert(!OL.act(life, 'people', `kill-${mum.id}`), 'a child can murder');
  life.age = 25;
  mum.age = 55;
  life.people.push({ id: life.nextId++, role: 'child', name: 'Bo', gender: 'n', age: 9, alive: true, bond: 80 });
  assert(!OL.menu(life, 'people').flatMap(g => g.items).some(x => x.id === `kill-${life.nextId - 1}`), 'a child can be murdered');
  assert(OL.act(life, 'people', `kill-${mum.id}`));
  for (let tries = 0; mum.alive && OL.person(life, mum.id).alive; tries++) {
    assert(tries < 200);
    OL.choose(life, 0, { score: 1 });
    if (OL.person(life, mum.id).alive) OL.undo(life);
  }
  assert(life.kills === 1 && life.heat > 0 && life.money > 50000 && life.flags.blood && OL.person(life, mum.id).killed, 'a murder left no trace');
  check(life, 'murder');
  assert(OL.undo(life) && OL.person(life, mum.id).alive && !life.kills && !life.heat, 'undo did not bring the victim back');
  OL.effects.kill(life, true, mum.id);
  life.queue = [];
  assert(OL.act(life, 'powers', `power-save-${mum.id}`) && OL.person(life, mum.id).alive && !life.kills, 'nobody was saved');
  check(life, 'saved');
}
// A dozen murders in a row never start or end with the same words.
{
  const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers', powers: 'never' });
  const told = new Set();
  for (let i = 0; i < 20; i++) {
    Object.assign(life, { age: 25 + (i >> 2), did: {}, heat: 0, queue: [] });
    life.stats.health = 90;
    assert(OL.act(life, 'activities', ['victim-stranger', 'victim-neighbour', 'victim-target'][i % 3]));
    const { who } = life.queue[0];
    OL.choose(life, 0, { score: 1 });
    const { t, r } = life.log.at(-1).lines.findLast(l => l.k === 'event');
    const blank = x => x.replaceAll(OL.person(life, who).name, '*');
    assert(!told.has(blank(r)) || i >= 14, `murder ${i + 1} ends like an earlier one: ${r}`);
    if (i < 12) assert(!told.has(blank(t)), `murder ${i + 1} starts like an earlier one: ${t}`);
    told.add(blank(r)).add(blank(t));
  }
  assert.equal(new Set(life.moments.filter(m => /^Murdered/.test(m.t)).map(m => m.t)).size, 20, 'the same person was murdered twice');
}
// A master of time can go back to any age, every year, as often as they like.
{
  const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers', powers: 'always' });
  Object.assign(life.fate, { id: 'rewind', age: 3 });
  OL.effects.goal(life, 'again');
  const year = () => { do OL.nextYear(life); while (!life.alive && OL.travel(life, OL.destinations(life)[0])); while (life.queue.length) OL.choose(life, 0); if (!life.alive) OL.undo(life); };
  while (life.age < 60) { year(); if (life.power) life.power.level = 10; life.stats.health = 100; }
  life.queue = [];
  life.money = 5e6;
  life.stats.smarts = 99;
  const ages = OL.destinations(life);
  assert(ages.length >= 18 && ages.includes(0) && ages.includes(5) && ages.includes(59), `can only reach ${ages}`);
  for (const age of [59, 30, 5, 0]) {
    assert(OL.act(life, 'powers', `power-back-${age}`), `could not go back to ${age}`);
    assert(life.age === age && life.money >= 5e6 && life.stats.smarts === 99 && life.power.level === 10, `arrived at ${age} with nothing`);
    check(life, `back at ${age}`);
  }
  live(life);
}

// The setting: Never means never, Always means everyone, Random means a few.
const share = powers => { let n = 0; for (let i = 0; i < 2000; i++) n += !!OL.newLife({ ...OL.randomSetup(), powers }).fate; return n / 2000; };
assert.equal(share('never'), 0);
assert.equal(share('always'), 1);
const some = share('random');
assert(some > 0.04 && some < 0.13, `random gives ${some}`);

// ---------- ambition: each special career must be reachable from birth, and its top rung too ----------
const PLANS = { athlete: ['gym', 'hobby-sport'], musician: ['hobby-music'], actor: ['hobby-acting'], politician: ['study'], business: ['study'], crime: ['crime-sweets', 'crime-wallet'], royal: [] };
const ambition = [];
for (const id in PLANS) {
  let started = 0, topped = 0;
  const N = 60;
  for (let i = 0; i < N; i++) {
    const setup = OL.randomSetup();
    if (id === 'royal') setup.family = 'Royals of a very small country';
    else if (OL.families[setup.family].royal) setup.family = 'Goat farmers';
    const life = OL.newLife(setup);
    let was = false;
    const dream = { athlete: 'champion', musician: 'star', politician: 'lead', crime: 'crown', business: 'boss' }[id];
    if (dream) OL.effects.goal(life, dream);
    while (life.alive) {
      OL.nextYear(life);
      const want = [...PLANS[id], `career-${id}`, ...['train', 'compete', 'gig', 'song', 'tour', 'class', 'audition', 'doors', 'law', 'run', 'launch', 'team', 'turf', 'racket', 'low', 'ribbon', 'charity'].map(a => `${id}-${a}`)];
      for (let safety = 0; safety < 40 && life.alive; safety++) {
        if (life.queue.length) {
          const open = OL.pending(life).choices.map((c, n) => c.locked ? -1 : n).filter(n => n >= 0);
          seen.add(life.queue[0].id);
          OL.choose(life, life.queue[0].id.startsWith('start-') && !life.queue[0].id.startsWith('start-athlete') ? open[0] : OL.pick(open));
          continue;
        }
        const next = ['work', 'activities'].flatMap(tab => OL.menu(life, tab).flatMap(g => g.items.map(x => ({ ...x, tab })))).find(x => want.includes(x.id) && !x.locked);
        if (!next) break;
        OL.act(life, next.tab, next.id, outcome(life, next.play));
        acted.add(kind(next));
      }
      if (life.career && life.career.id === id) was = true;
    }
    started += was;
    topped += !!life.flags[`top-${id}`];
    life.goals.forEach(g => { dreamed.add(g.id); if (g.done) dreams.add(g.id); });
  }
  assert(started && topped, `${id}: started ${started}, reached the top ${topped} of ${N}`);
  ambition.push(`${id} ${Math.round(started / N * 100)}%/${Math.round(topped / N * 100)}%`);
}
// People of habit: each spends every year on one kind of thing, and becomes known for it.
const earned = {};
for (const [id, t] of Object.entries(OL.traits)) {
  const at = [];
  for (let i = 0; i < 12; i++) {
    const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers' });
    let when = 0;
    const dream = { bookworm: 'degree', iron: 'strong', daredevil: 'trips', good: 'saint' }[id];
    if (dream) OL.effects.goal(life, dream);
    while (life.alive) {
      OL.nextYear(life);
      for (let safety = 0; safety < 40 && life.alive; safety++) {
        if (life.queue.length) {
          const open = OL.pending(life).choices.map((c, n) => c.locked ? -1 : n).filter(n => n >= 0);
          seen.add(life.queue[0].id);
          OL.choose(life, OL.pick(open), null);
          continue;
        }
        const next = OL.tabs(life).flatMap(([tab]) => OL.menu(life, tab).flatMap(g => g.items.map(x => ({ ...x, tab })))).find(x => !x.locked && (!life.job && !life.career && life.age >= 18 && x.id.startsWith(id === 'bookworm' && !life.degrees.length ? 'enrol' : 'apply-') || !x.sure && x.once && (OL.habits.find(([re]) => re.test(x.id)) || [])[1] === t.habit));
        if (!next) break;
        OL.act(life, next.tab, next.id, null);
        acted.add(kind(next));
      }
      if (!when && life.traits.includes(id)) when = life.age;
    }
    check(life, `habit ${t.habit}`);
    life.traits.forEach(x => traitsSeen.add(x));
    life.goals.forEach(g => { dreamed.add(g.id); if (g.done) dreams.add(g.id); });
    if (when) at.push(when);
  }
  assert(at.length >= 9, `${id}: only ${at.length} of 12 focused lives earned it`);
  earned[id] = at.sort((a, b) => a - b)[at.length >> 1];
}
assert.deepStrictEqual(Object.keys(OL.traits).filter(t => !traitsSeen.has(t)), [], 'traits nobody earned');
assert.deepStrictEqual(Object.keys(OL.goals).filter(g => !dreamed.has(g)), [], 'dreams never offered');
assert.deepStrictEqual(Object.keys(OL.goals).filter(g => !dreams.has(g)), [], 'dreams that never come true');
assert.deepStrictEqual(GAMES.filter(g => !played.has(g)), [], 'minigames nothing uses');
for (const m of moves) if (m.startsWith('test ')) moves.delete(m); // a made-up sport from the tests above
assert.equal(moves.size, Object.keys(OL.sports).length * Object.keys(OL.powers).length, 'a power move was never used');

// A good player beats fate, a careless one does worse.
{
  const rate = result => { let n = 0; for (let i = 0; i < 400; i++) {
    const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers', powers: 'never' });
    Object.assign(life, { age: 30, money: 100, queue: [{ id: 'teen-exam' }], stats: { ...life.stats, smarts: 50 }, school: { at: 'college', course: 'arts', grade: 50, year: 0 } });
    const before = life.log.at(-1).lines.length;
    OL.choose(life, 0, result);
    n += life.log.at(-1).lines[before].r === OL.events.get('teen-exam').choices[0].win.text;
  } return n / 400; };
  const [good, fate, bad] = [rate({ score: 1 }), rate(null), rate({ score: 0.1 })];
  assert(good === 1 && bad === 0 && fate > 0.4 && fate < 0.6, `minigame odds: ${good} ${fate} ${bad}`);
  // Everything on offer can be done in the same year.
  const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers' });
  life.age = 30;
  for (const h in OL.hobbies) assert(OL.act(life, 'activities', `hobby-${h}`), `no room for ${h}`);
}

const untried = [...offered].filter(id => !acted.has(id));
assert.deepStrictEqual(untried, [], 'actions that never worked');
const unseen = [...OL.events.keys()].filter(id => !seen.has(id));
assert.deepStrictEqual(unseen, [], 'events that never happened');

// An event waiting behind a prison sentence must not play as if the player were free.
{
  const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers' });
  Object.assign(life, { age: 30, charge: { id: 'bank' }, queue: [{ id: 'court-judge' }, { id: 'royal-letter' }] });
  OL.choose(life, 0);
  assert(life.prison && !life.queue.length, 'a stale event survived');
}

// Prison sells a company, bankruptcy takes it.
for (const [effect, value, left] of [['sentence', 1, 500000], ['bankrupt', true, 0]]) {
  const life = OL.newLife({ ...OL.randomSetup(), family: 'Goat farmers' });
  Object.assign(life, { age: 30, charge: { id: 'scam' } });
  OL.effects.career(life, ['business', 'test']);
  life.career.value = 500000;
  OL.effects[effect](life, value);
  assert(!life.career && life.money === left, `${effect}: company handled wrongly`);
}

// ---------- damaged and hostile saves ----------
for (const bad of [null, 5, 'x', [], {}, { v: 1 }, { v: 2, stats: {}, age: 3 }, { v: 1, stats: {}, age: 3, country: '__proto__', family: 'x' }]) assert.equal(OL.repair(bad), null);
const base = JSON.parse(JSON.stringify(OL.newLife(OL.randomSetup())));
// A save from Step 1 has none of the newer fields.
const step1 = { ...base, age: 30, name: 'Old' };
for (const k of ['school', 'finalGrade', 'degrees', 'job', 'pension', 'applying', 'debt', 'invest', 'houses', 'cars', 'ills', 'hobbies', 'prison', 'charge', 'wanted', 'did', 'career', 'powers', 'fate', 'power', 'past', 'look', 'deeds', 'traits', 'goals', 'deal', 'match']) delete step1[k];
const moved = OL.repair(step1);
check(moved, 'Step 1 save');
assert(moved.finalGrade >= 30 && moved.name === 'Old');
live(moved);
const hurt = OL.repair({ ...base, stats: { health: 9999, karma: -5, smarts: 'x' }, money: 'lots', age: 40, queue: [{ id: 'nope' }, null, { id: 'teen-dance', who: 999 }], people: 'x', log: 7, rings: null });
check(hurt, 'repaired');
live(hurt);

ages.sort((a, b) => a - b);
scores.sort((a, b) => a - b);
const at = (list, q) => list[Math.floor(list.length * q)];
const known = [...fs.readFileSync(path.join(root, 'js/cues.js'), 'utf8').matchAll(/scene\('(\w+)'/g)].map(m => m[1]);
assert.deepEqual(known.filter(id => !cues[id]), [], 'cutscenes that never play');
console.log(`Cutscenes: ${Object.entries(cues).sort((a, b) => b[1] - a[1]).map(([id, n]) => `${id} ${n}`).join(', ')}.`);
console.log(`${OL.events.size} events, all reached. ${LIVES} lives + ${generations} heirs, ${years} years, no stuck lives.`);
console.log(`Age at death: 10% ${at(ages, .1)}, median ${at(ages, .5)}, 90% ${at(ages, .9)}, oldest ${ages.at(-1)}. Score: median ${at(scores, .5)}, best ${scores.at(-1)}.`);
console.log(`${acted.size} kinds of action, all used.`);
styles.forEach((s, i) => { s.net.sort((a, b) => a - b); s.age.sort((a, b) => a - b); console.log(`  ${i} actions a year: median age ${at(s.age, .5)}, net worth 10% ${OL.cash(at(s.net, .1))}, median ${OL.cash(at(s.net, .5))}, 90% ${OL.cash(at(s.net, .9))}`); });
console.log(`Trying for a career from birth (started/reached the top): ${ambition.join(', ')}.`);
console.log(`Superpowers: ${[...OL.events.values()].filter(e => ['powers', 'hero', 'villain', 'hidden'].includes(e.theme)).length} events, ${endings.size} endings seen, ${rewinds} deaths and ${undone} choices undone. Random setting gave powers to ${Math.round(some * 100)}%.`);
console.log(`A focused life earns each trait at age: ${Object.entries(earned).map(([t, a]) => `${t} ${a}`).join(', ')}.`);
console.log(`Depth: ${traitsSeen.size} traits earned, ${dreams.size} of ${Object.keys(OL.goals).length} dreams came true, ${moves.size} power moves in sport, ${played.size} minigames.`);
console.log(`Determined villains: ${reigns.length} of 16 ruled the world, half of them by ${reigns[reigns.length >> 1]}.`);
console.log(`Years with an event: ${Math.round(eventYears / years * 100)}%.`);
