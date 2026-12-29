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
const OUT = ['text', ...OL.STATS, 'money', 'flags', 'into', 'meet', 'bond', 'becomes', 'later', 'moment', 'cause'];
const EVENT = ['id', 'age', 'text', 'choices', 'when', 'cast', 'repeat', 'weight', 'followUp', 'theme'];
const ROLES = ['parent', 'sibling', 'friend', 'rival', 'crush', 'partner', 'spouse', 'ex', 'child'];
const scheduled = new Set(['butterflies']);
const checkText = (id, t) => {
  assert(typeof t === 'string' && t.length > 5, `${id}: missing text`);
  for (const [, k] of t.matchAll(/\{(\w+)\}/g)) assert(['name', 'last', 'country', 'age', 'who', 'role', 'Role'].includes(k), `${id}: unknown {${k}}`);
};
for (const e of OL.events.values()) {
  for (const k in e) assert(EVENT.includes(k), `${e.id}: unknown field ${k}`);
  assert(e.followUp || (e.age && e.age[0] <= e.age[1]), `${e.id}: bad age range`);
  assert(e.choices.length >= 2 && e.choices.length <= 4, `${e.id}: needs 2 to 4 choices`);
  assert(e.choices.some(c => !c.cost), `${e.id}: needs a free choice, or a broke player gets stuck`);
  checkText(e.id, e.text);
  for (const c of e.choices) {
    assert(c.pick, `${e.id}: a choice has no label`);
    assert(!!c.win === !!c.lose && !!c.win === !!(c.check || c.chance), `${e.id}: win, lose and check/chance go together`);
    if (c.check) assert(OL.STATS.includes(c.check), `${e.id}: unknown stat ${c.check}`);
    for (const o of c.win ? [c.win, c.lose] : [c]) {
      for (const k in o) assert(OUT.includes(k) || (o === c && ['pick', 'cost'].includes(k)), `${e.id}: unknown field ${k}`);
      checkText(e.id, o.text);
      if (/\{who\}/.test(o.text + (o.moment || ''))) assert(e.cast || o.meet || e.followUp, `${e.id}: {who} is nobody`);
      if (o.bond || o.becomes) assert(e.cast || o.meet, `${e.id}: bond or becomes needs a cast`);
      for (const r of [o.meet, o.becomes].filter(Boolean)) assert(ROLES.includes(r), `${e.id}: unknown role ${r}`);
      if (o.meet === 'partner') assert(e.age[0] >= 18, `${e.id}: partners are for adults`);
      if (o.meet === 'crush') assert(e.age[0] >= 13 && e.age[1] <= 17, `${e.id}: crushes are for teens`);
      if (o.later) { const f = OL.events.get(o.later.id); assert(f && f.followUp, `${e.id}: later points at a missing follow-up`); scheduled.add(o.later.id); }
    }
  }
}
for (const e of OL.events.values()) assert(!e.followUp || scheduled.has(e.id), `${e.id}: nothing leads to this follow-up`);

// ---------- lives ----------
const seen = new Set();
const ages = [];
const scores = [];
let generations = 0, eventYears = 0, years = 0;
function check(life, where) {
  for (const s of OL.STATS) assert(Number.isInteger(life.stats[s]) && life.stats[s] >= 0 && life.stats[s] <= 100, `${where}: ${s} is ${life.stats[s]}`);
  assert(Number.isInteger(life.money) && life.money >= 0, `${where}: money is ${life.money}`);
  for (const p of life.people) {
    if (p.alive && ['partner', 'spouse'].includes(p.role)) assert(p.age >= 18 && life.age >= 18, `${where}: a partner is under 18`);
    if (p.alive && p.role === 'crush') assert.equal(p.age, life.age, `${where}: a crush is a different age`);
  }
  // Every state must survive a save and load unchanged.
  assert.deepStrictEqual(JSON.parse(JSON.stringify(OL.repair(JSON.parse(JSON.stringify(life))))), JSON.parse(JSON.stringify(life)), `${where}: changed by save and load`);
}
function live(life) {
  for (let turns = 0; life.alive; turns++) {
    assert(turns < 130, 'a life never ended');
    assert(OL.nextYear(life), 'Next Year did nothing');
    years++;
    if (life.queue.length) eventYears++;
    if (years % 7 === 0) check(life, `age ${life.age}`);
    while (life.queue.length) {
      const id = life.queue[0].id;
      assert.equal(OL.nextYear(life), false, 'a year passed with an event unanswered');
      const open = OL.pending(life).choices.map((c, i) => c.locked ? -1 : i).filter(i => i >= 0);
      assert(open.length, `${id}: every choice is locked`);
      assert(OL.choose(life, OL.pick(open)), `${id}: choice refused`);
      const last = life.log.at(-1).lines.filter(l => l.k === 'event').at(-1);
      assert(!/[{}]|undefined|someone's own|NaN/.test(last.t + last.r + last.c), `${id}: broken text: ${last.r}`);
      seen.add(id);
      if (years % 7 === 0) check(life, id);
    }
  }
  check(life, 'at death');
  assert.equal(OL.nextYear(life), false);
  assert(Number.isFinite(OL.summary(life).score));
  assert(life.age >= 18, 'a child died');
}
// Very old lives are rare by chance, so start some at 99 to be sure those years work.
for (let i = 0; i < 40; i++) {
  const life = OL.newLife(OL.randomSetup());
  Object.assign(life, { age: 99, into: 'any' });
  life.stats.health = 100;
  live(life);
}
const LIVES = Number(process.argv[2] || 1000);
for (let i = 0; i < LIVES; i++) {
  const setup = OL.randomSetup();
  if (i % 10 === 0) for (const s of OL.STATS) setup.stats[s] = 0;
  if (i % 10 === 1) for (const s of OL.STATS) setup.stats[s] = 100;
  let life = OL.newLife(setup);
  live(life);
  ages.push(life.age);
  scores.push(OL.summary(life).score);
  for (let g = 0; g < 4 && OL.heirs(life).length; g++) {
    life = OL.continueAs(life, OL.pick(OL.heirs(life)).id);
    check(life, 'new generation');
    generations++;
    live(life);
  }
}
const unseen = [...OL.events.keys()].filter(id => !seen.has(id));
assert.deepStrictEqual(unseen, [], 'events that never happened');

// ---------- damaged and hostile saves ----------
for (const bad of [null, 5, 'x', [], {}, { v: 1 }, { v: 2, stats: {}, age: 3 }, { v: 1, stats: {}, age: 3, country: '__proto__', family: 'x' }]) assert.equal(OL.repair(bad), null);
const base = JSON.parse(JSON.stringify(OL.newLife(OL.randomSetup())));
const hurt = OL.repair({ ...base, stats: { health: 9999, karma: -5, smarts: 'x' }, money: 'lots', age: 40, queue: [{ id: 'nope' }, null, { id: 'teen-dance', who: 999 }], people: 'x', log: 7, rings: null });
check(hurt, 'repaired');
live(hurt);

ages.sort((a, b) => a - b);
scores.sort((a, b) => a - b);
const at = (list, q) => list[Math.floor(list.length * q)];
console.log(`${OL.events.size} events, all reached. ${LIVES} lives + ${generations} heirs, ${years} years, no stuck lives.`);
console.log(`Age at death: 10% ${at(ages, .1)}, median ${at(ages, .5)}, 90% ${at(ages, .9)}, oldest ${ages.at(-1)}. Score: median ${at(scores, .5)}, best ${scores.at(-1)}.`);
console.log(`Years with an event: ${Math.round(eventYears / years * 100)}%.`);
