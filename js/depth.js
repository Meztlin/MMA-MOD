// What makes actions matter: limited time, habits that turn into traits, people who remember, dreams, and children shaped by you.
(() => {
  const { clamp, chance, note } = OL.kit;
  const { pick } = OL;
  const has = (life, id) => life.traits.includes(id);
  OL.hasTrait = has;
  OL.onNews = () => {}; // the screen shows these as banners: (kind, title, text)

  // ---------- time ----------
  // Paperwork, shopping and big decisions are free. Everything else takes a share of the year.
  const FREE = /^(apply|enrol|borrow|repay|bankrupt|quarter|all|sell|sellhouse|sellcar|buyhouse|mortgage|buycar|career|pet|propose|treat|ask-promotion|quit|retire|divorce|breakup|dropout|power-(path|rewind|mask)|business-(put|sell))(-|$)/;
  OL.timeCost = id => FREE.test(id) ? 0 : 1;
  OL.freeTime = life => {
    if (life.prison) return 3;
    if (life.age < 5) return 2;
    if (life.age < 18) return 4;
    const busy = life.job || life.career || life.school;
    const babies = OL.living(life, 'child').some(c => c.age < 4);
    return 5 + !busy + has(life, 'workhorse') - babies;
  };
  OL.timeLeft = life => Math.max(0, OL.freeTime(life) - life.spent);

  // ---------- habits and traits ----------
  const deed = (life, habit, n = 1) => { life.deeds[habit] = (life.deeds[habit] || 0) + n; };
  OL.deedFor = (life, id) => {
    const habit = OL.habits.find(([re]) => re.test(id));
    if (habit) deed(life, habit[1]);
    if (/^trip-/.test(id)) deed(life, 'trips');
    life.deeds[id.replace(/-\d+$/, '')] = (life.deeds[id.replace(/-\d+$/, '')] || 0) + 1;
  };
  // Choices in events build habits too.
  OL.deedForChoice = (life, choice, out) => {
    if (out.karma >= 5) deed(life, 'kind');
    if (out.karma <= -5) deed(life, 'cruel');
    if (['fitness', 'power'].includes(choice.check)) deed(life, 'bold');
    if (choice.check === 'smarts') deed(life, 'mind');
    if (choice.check === 'looks') deed(life, 'charm');
    if (out.bond >= 10) deed(life, 'love');
  };
  // How far each habit is on its way to becoming a trait.
  OL.becoming = life => life.traits.length >= OL.MAX_TRAITS ? [] : Object.entries(OL.traits).filter(([id, t]) => !has(life, id) && !has(life, t.hates) && life.deeds[t.habit])
    .map(([, t]) => ({ name: t.name, part: Math.min(99, Math.round(life.deeds[t.habit] / t.at * 100)) })).sort((a, b) => b.part - a.part);
  OL.traitEdge = (life, check) => {
    let edge = 0;
    for (const t of life.traits) if ((OL.traits[t].check || []).includes(check)) edge += 12;
    if (check === 'karma' && has(life, 'ruthless')) edge -= 12;
    return edge;
  };

  // ---------- memories ----------
  OL.recall = (life, whoId, label, bond) => {
    const p = OL.person(life, whoId);
    if (!p || p.role === 'pet' || Math.abs(bond) < 6) return;
    p.mem = [...(p.mem || []), { age: life.age, t: label, v: Math.sign(bond) }].slice(-6);
  };
  OL.fond = p => (p.mem || []).filter(m => m.v > 0).length;
  OL.sore = p => (p.mem || []).filter(m => m.v < 0).length;

  // ---------- after every step ----------
  const soft = s => s[0].toLowerCase() + s.slice(1);
  OL.progress = life => {
    if (!life.alive) return;
    for (const [id, t] of Object.entries(OL.traits)) {
      if (life.traits.length >= OL.MAX_TRAITS) break;
      if (has(life, id) || (t.hates && has(life, t.hates)) || (life.deeds[t.habit] || 0) < t.at || life.age < 6) continue;
      life.traits.push(id);
      note(life, t.gain);
      life.moments.push({ age: life.age, t: `Earned a name for it: ${t.name}.` });
      OL.onNews('trait', t.name, t.text);
    }
    for (const g of life.goals) {
      if (g.done || !OL.goals[g.id].done(life)) continue;
      g.done = Math.max(1, life.age);
      life.stats.happiness = clamp(life.stats.happiness + 12);
      note(life, `A dream comes true: ${soft(OL.goals[g.id].name)}. You sit very still for a minute, so as not to scare it off.`);
      life.moments.push({ age: life.age, t: `Dream come true: ${soft(OL.goals[g.id].name)}.` });
      OL.onNews('dream', 'Dream come true', OL.goals[g.id].name);
    }
  };

  // ---------- dreams ----------
  const open = life => Object.keys(OL.goals).filter(id => {
    const g = OL.goals[id];
    return life.age >= g.from && life.age <= g.to && !life.goals.some(x => x.id === id) && (!g.when || g.when(life)) && !g.done(life);
  });
  function dealDream(life) {
    const left = open(life);
    life.deal = [];
    while (left.length && life.deal.length < 3) life.deal.push(...left.splice(OL.int(0, left.length - 1), 1));
    if (life.deal.length > 1) life.queue.push({ id: 'dream' });
  }
  OL.effects.goal = (life, id) => { life.goals.push({ id, done: 0 }); life.deal = []; };
  const DREAM_TEXT = {
    7: 'You lie on the grass and decide what your life is going to be about. It is a big decision, but you have until teatime.',
    18: 'You are grown up now, officially. The road is wide open and there are far too many signs. What do you want?',
    40: 'You wake up at 4 a.m. and do the maths. There is still time. Time for what?',
    62: 'There is a list on the fridge. Milk, bread, and then a blank line, waiting.',
  };
  OL.addEvents('dream', [{ id: 'dream', followUp: true, make: life => ({
    text: DREAM_TEXT[[62, 40, 18, 7].find(a => life.age >= a) || 7],
    choices: life.deal.map(id => ({ pick: OL.goals[id].name, text: OL.goals[id].start, goal: id, happiness: 4 })) }) }]);

  // ---------- every year ----------
  OL.yearDepth = life => {
    if (life.prison) return;
    if ([7, 18, 40, 62].includes(life.age)) dealDream(life);
    if (has(life, 'daredevil') && chance(12)) {
      life.stats.health = clamp(life.stats.health - 4);
      note(life, 'You try something off a garage roof. It is mostly fine. You are mostly fine.');
    }
    // How you raised them shows when they leave home.
    for (const c of OL.living(life, 'child')) {
      if (c.age !== 18) continue;
      const taught = c.taught || 0;
      if (c.bond < 30) {
        c.bond = clamp(c.bond - 10);
        life.stats.happiness = clamp(life.stats.happiness - 9);
        note(life, `${c.name} turns 18 and moves out before breakfast. There is a note. It is about the washing machine, and nothing else.`);
      } else if (taught >= 4) {
        c.path = 'bright';
        life.stats.happiness = clamp(life.stats.happiness + 10);
        life.moments.push({ age: life.age, t: `${c.name} won a scholarship.` });
        note(life, `${c.name} turns 18 and wins a scholarship. In the speech, there is a line about you, and all those evenings. You pretend to have something in your eye. It is the whole evening.`);
      } else if (c.bond >= 70) {
        c.path = 'close';
        life.stats.happiness = clamp(life.stats.happiness + 6);
        note(life, `${c.name} turns 18 and moves out, four doors down. The washing still arrives on Sundays, and so does ${c.name}.`);
      } else note(life, `${c.name} turns 18 and leaves with two suitcases and your good frying pan.`);
    }
  };
  // Bright and close children pass more on when they take over.
  OL.inheritDepth = (life, child, next) => {
    const taught = Math.min(10, child.taught || 0);
    for (const s of ['smarts', 'fitness', 'happiness']) next.stats[s] = clamp(next.stats[s] + taught * 2);
    next.stats.karma = clamp(40 + Math.round(child.bond / 5));
    for (const t of life.traits) deed(next, OL.traits[t].habit, Math.floor(OL.traits[t].at / 2));
    if (life.traits.length) note(next, `People say you have a lot of ${life.name} in you: ${life.traits.map(t => OL.traits[t].name.toLowerCase()).join(', ')}. You are halfway there already.`);
    const last = (child.mem || []).at(-1);
    if (last) note(next, `What you remember most is when you were ${Math.max(0, child.age - (life.age - last.age))}. "${last.t}." You think about it more than you would have guessed.`);
  };

  // ---------- loading ----------
  OL.repairDepth = (life, raw, { obj, list, whole, numbers, str }) => {
    life.spent = whole(raw.spent, 0, 20);
    life.deeds = numbers(raw.deeds);
    const known = (table, id) => typeof id === 'string' && Object.hasOwn(table, id);
    life.traits = [...new Set(Array.isArray(raw.traits) ? raw.traits : [])].filter(t => known(OL.traits, t)).slice(0, OL.MAX_TRAITS);
    life.goals = list(raw.goals).filter(g => known(OL.goals, g.id)).map(g => ({ id: g.id, done: whole(g.done, 0, 118) }));
    life.deal = (Array.isArray(raw.deal) ? raw.deal : []).filter(id => known(OL.goals, id)).slice(0, 3);
    life.look = whole(raw.look, 0, 1e9);
    list(raw.people).forEach((p, i) => {
      const q = life.people[i];
      if (!q) return;
      if (Array.isArray(p.mem)) q.mem = list(p.mem).slice(-6).map(m => ({ age: whole(m.age, 0, 130), t: str(m.t, 80), v: m.v < 0 ? -1 : 1 }));
      if (p.taught) q.taught = whole(p.taught, 0, 100);
      if (['bright', 'close'].includes(p.path)) q.path = p.path;
    });
    if (life.deal.length < 2) life.queue = life.queue.filter(q => q.id !== 'dream');
  };
})();
