// Decides when a cutscene plays. OL.mark remembers what matters about a life, OL.cue compares it with the life afterwards.
// How the scenes look is in js/cutscenes.js. The words are in data/scenes.js.
(() => {
  const alive = (life, role) => life.people.filter(p => p.role === role && p.alive).map(p => p.id);
  OL.mark = life => ({
    gen: life.gen, loops: life.loops, age: life.age, alive: life.alive, prison: !!life.prison, school: life.school && life.school.at, degrees: life.degrees.length,
    spouse: alive(life, 'spouse'), kids: alive(life, 'child'), living: life.people.filter(p => p.alive).map(p => p.id), killed: life.people.filter(p => p.killed).map(p => p.id),
    power: !!life.power, path: life.power && life.power.path, exposed: !!life.power && life.power.exposed,
    lands: OL.emp(life).lands, lair: OL.emp(life).lair, goals: life.goals.filter(g => g.done).length,
    career: life.career && life.career.id, rank: life.career ? life.career.level : 0, titles: life.career ? life.career.titles : 0, match: !!life.match, next: life.queue[0] || {},
  });

  // The most important thing that has just happened, or null. did: the id of the action, if it was one.
  // Things you can do every year only get a scene the first time.
  OL.cue = (old, life, did = '') => {
    const scene = (id, more = {}) => ({ id, life, ...more });
    const last = life.log.at(-1).lines.at(-1) || {};
    const fx = last.fx || {};
    const person = id => life.people.find(p => p.id === id);
    const added = (role, before) => life.people.find(p => p.role === role && p.alive && !before.includes(p.id));
    const first = life.deeds[did.replace(/-\d+$/, '')] === 1;

    if (life.gen !== old.gen) return scene('heir');
    if (life.loops > old.loops) return old.alive && old.age === life.age ? null : scene('rewind', { from: old.age, to: life.age, died: !old.alive });
    if (life.flags['ended-world'] && old.alive && !life.alive) return scene('doom');
    if (old.alive && !life.alive) return scene('death');
    if (life.prison && !old.prison) return scene('jail');
    if (old.prison && !life.prison) return scene(life.wanted ? 'escape' : 'free');

    // The police can add a line of their own after the deed.
    const deed = life.log.at(-1).lines.findLast(l => l.c in OL.epitaphs) || {};
    const victim = life.people.find(p => p.killed && !old.killed.includes(p.id));
    if (victim) return scene('kill', { who: victim, how: deed.c, again: life.log.flatMap(y => y.lines).filter(l => l.c === deed.c && l.fx && l.fx.kill).length > 1 });
    if (old.next.id === 'kill' && last.c in OL.epitaphs && person(old.next.who)) return scene('caught', { who: person(old.next.who), how: last.c });

    if (life.power && !old.power) return scene('awaken');
    if (life.power && life.power.path !== old.path && ['hero', 'villain'].includes(life.power.path)) return scene('costume');
    if (life.power && life.power.exposed && !old.exposed) return scene('exposed');
    const { lands, lair } = OL.emp(life);
    if (lands > old.lands) return scene('conquer', { n: lands });
    if (lair > old.lair) return scene('lair', { n: lair });
    if (life.queue[0] && life.queue[0].id === 'raid' && old.next.id !== 'raid' && !('raid' in life.seen)) return scene('raid');

    const spouse = added('spouse', old.spouse);
    if (spouse) return scene('wedding', { who: spouse });
    const child = added('child', old.kids);
    if (child) return scene('baby', { who: child });
    if (life.career && life.career.titles > old.titles) return scene('champion');
    if (life.career && life.career.id === old.career && life.career.level > old.rank) return scene('rise');
    if (first && did === 'power-fight') return scene('fight', { who: OL.living(life, 'nemesis')[0], won: fx.rep > 0 });
    if (did.startsWith('power-save-')) return scene('save', { who: person(Number(did.split('-').pop())) });
    if (first && fx.rep > 0 && /^power-(scheme|mission)-/.test(did)) return scene('paper', { what: did.slice(6) });
    if (first && did.startsWith('power-feat-')) return scene('feat', { what: did.slice(11) });
    if (first && did.startsWith('trip-') && !life.prison) return scene('trip', { what: did.slice(5) });
    if (life.match && !old.match && (life.match.final || life.career.wins + life.career.losses === 0)) return scene('versus');
    if (life.degrees.length > old.degrees) return scene('graduate', { degree: life.degrees.at(-1) });
    if (old.school === 'school' && life.school === null && life.age >= 17 && life.finalGrade) return scene('graduate');
    if (life.goals.filter(g => g.done).length > old.goals) return scene('dream', { goal: life.goals.filter(g => g.done).sort((a, b) => b.done - a.done)[0].id });
    if (life.school && !old.school && life.school.at === 'school' && life.age <= 6) return scene('school');
    const lost = life.people.find(p => !p.alive && old.living.includes(p.id) && ['parent', 'spouse', 'partner', 'child', 'sibling'].includes(p.role) && p.bond >= 40);
    return lost ? scene('loss', { who: lost }) : null;
  };
})();
