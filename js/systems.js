// School, work, money, health, relationships, pets, crime and prison.
// Two halves: what happens by itself each year (OL.yearly) and what the player can choose (OL.menu).
(() => {
  const OL = globalThis.OL;
  const { clamp, chance, won, effort, cap, note, line, addPerson, addMoney, meet, checkHealth } = OL.kit;
  const { int, pick } = OL;
  const adult = life => life.age >= 18;
  const commas = new Intl.NumberFormat('en-US');
  const cash = n => '$' + commas.format(Math.round(n));
  OL.cash = cash;

  // ---------- facts about a life ----------
  const GRADES = [[85, 'A'], [70, 'B'], [55, 'C'], [40, 'D'], [0, 'F']];
  OL.letter = grade => GRADES.find(g => grade >= g[0])[1];
  const jobOf = life => life.job && OL.jobs[life.job.id];
  OL.jobTitle = life => life.job ? jobOf(life).titles[life.job.level] : '';
  OL.pay = life => life.job ? Math.round(jobOf(life).pay * OL.rungs[life.job.level] * (1 + life.job.raise / 100)) : 0;
  const diploma = life => life.finalGrade >= 40;
  const freeToWork = life => !life.school || life.school.at !== 'college';

  OL.netWorth = life => life.money - life.debt
    + Object.values(life.invest).reduce((a, b) => a + b, 0)
    + life.houses.reduce((sum, h) => sum + h.value - h.owed, 0)
    + life.cars.reduce((sum, c) => sum + c.value, 0)
    + (life.career ? life.career.value : 0);

  OL.words = life => ({
    job: (life.applying ? OL.jobs[life.applying].titles[0] : OL.jobTitle(life) || 'worker').toLowerCase(),
    boss: life.job ? life.job.boss : 'the boss',
    crime: life.charge ? OL.crimes[life.charge.id].name.toLowerCase() : 'something',
    course: life.school && life.school.course ? OL.courses[life.school.course].name : 'school',
  });

  // Added to the odds of any choice with win and lose.
  OL.edge = (life, e) => {
    if (e.id === 'kill') { // some people are much harder to surprise
      const p = OL.person(life, life.queue[0] && life.queue[0].who);
      return (OL.hasTrait(life, 'cold') ? 12 : 0) - ((p && OL.victims[p.role] || {}).hard || 0);
    }
    if (e.pool !== 'interview' || !life.applying) return 0;
    return 15 - (OL.jobs[life.applying].hard || 0) - (life.flags.record ? 25 : 0) + (life.degrees.length ? 5 : 0);
  };

  OL.petMortality = p => p.age < OL.pets[p.kind].life * 0.6 ? 0.01 : Math.min(0.6, 0.12 * p.age / OL.pets[p.kind].life);

  OL.income = life => {
    if (!adult(life)) return OL.pay(life) + OL.careerPay(life);
    if (life.prison) return life.pension;
    if (life.job || life.career) return OL.pay(life) + OL.careerPay(life) + life.pension;
    const odd = life.age >= 67 ? 14000 : life.school ? 6000 : 9000; // state pension, student jobs, odd jobs
    return Math.max(odd, life.pension);
  };
  OL.costs = life => {
    if (!adult(life)) return 0;
    const kids = OL.living(life, 'child').filter(c => c.age < 18).length;
    const home = life.houses.reduce((sum, h) => sum + h.value * 0.01 + housePayment(h), 0);
    const pets = OL.living(life, 'pet').length * 300;
    if (life.prison) return Math.round(home + pets);
    const rent = life.houses.length ? 0 : life.age < 25 && OL.has(life, 'parent') ? 1000 : 4500;
    const fees = life.school && life.school.at === 'college' ? OL.courses[life.school.course].fee : 0;
    return Math.round((OL.hasTrait(life, 'nester') ? 0.85 : 1) * (3000 + rent + fees + Math.max(0, OL.income(life) - 9000) * 0.35 + kids * 1500 + home + pets + life.cars.length * 900));
  };
  const housePayment = h => Math.min(h.owed, h.price * 0.06);

  // ---------- extra outcome fields for events ----------
  function leaveJob(life) { life.job = null; }
  function startSentence(life, years) {
    life.prison = { years, served: 0 };
    life.flags.record = true;
    leaveJob(life);
    if (life.career) addMoney(life, life.career.value); // a company is sold, not lost
    life.career = null;
    life.school = null;
    life.applying = '';
    life.moments.push({ age: life.age, t: `Went to prison for ${years} ${years === 1 ? 'year' : 'years'}.` });
  }
  Object.assign(OL.effects, {
    grades(life, n) {
      if (!life.school) return 0;
      const before = life.school.grade;
      life.school.grade = clamp(Math.round(before + n));
      return life.school.grade - before;
    },
    performance(life, n) {
      if (!life.job) return 0;
      const before = life.job.perf;
      life.job.perf = clamp(Math.round(before + n));
      return life.job.perf - before;
    },
    hire(life) {
      if (!life.applying) return;
      const kept = life.job && life.job.id === life.applying ? life.job : null;
      life.job = kept || { id: life.applying, level: 0, perf: 55, years: 0, raise: 0, boss: OL.firstName(life.country, pick(['f', 'm'])) };
      life.applying = '';
      if (!life.flags.worked && adult(life)) {
        life.flags.worked = true;
        life.moments.push({ age: life.age, t: `Started work as a ${OL.jobTitle(life).toLowerCase()}.` });
      }
    },
    fired: leaveJob,
    promote(life) { if (life.job) promote(life); },
    // A multiplier on the usual sentence. 0 means not guilty.
    sentence(life, times) {
      const charge = life.charge;
      life.charge = null;
      delete life.flags.blood; // tried once, never again
      life.heat = times ? 0 : Math.floor(life.heat / 2);
      if (charge && times) startSentence(life, Math.max(1, Math.round(OL.crimes[charge.id].sentence * times)));
    },
    parole(life, years) { if (life.prison) life.prison.years = Math.max(life.prison.served + 1, life.prison.years + years); },
    escape(life) { life.prison = null; life.wanted = 6; },
    split(life) { // divorce: half of everything
      const change = -Math.floor(life.money / 2);
      life.money += change;
      for (const f in life.invest) life.invest[f] = Math.floor(life.invest[f] / 2);
      if (life.houses.length > 1) life.houses.pop();
      return 0;
    },
    bankrupt(life) {
      life.flags.bankrupt = true;
      if (life.career && life.career.id === 'business') life.career = null;
      Object.assign(life, { debt: 0, invest: {}, houses: [], cars: [], money: Math.min(life.money, 500) });
    },
    pet(life, kind) { getPet(life, kind); },
    cured(life) { life.ills = []; },
    ill(life, id) { if (!life.ills.includes(id)) life.ills.push(id); },
    skill(life, [id, n]) { practise(life, id, n); },
    crash(life) { life.cars.pop(); },
  });

  function promote(life) {
    const top = jobOf(life).titles.length - 1;
    life.job.years = 0;
    if (life.job.level < top) {
      life.job.level++;
      life.moments.push({ age: life.age, t: `Became ${OL.jobTitle(life)}.` });
    } else life.job.raise = Math.min(100, life.job.raise + 8);
  }

  function getPet(life, kind) {
    const names = OL.petNames.filter(n => !life.people.some(p => p.name === n));
    return addPerson(life, 'pet', { kind, name: pick(names.length ? names : OL.petNames), gender: 'n', age: int(0, 2), bond: 60 });
  }

  function practise(life, id, n) {
    const before = life.hobbies[id] || 0;
    life.hobbies[id] = clamp(Math.round(before + n * (OL.hasTrait(life, 'artist') ? 1.5 : 1)));
    const name = OL.hobbies[id].name.toLowerCase();
    if (before < 50 && life.hobbies[id] >= 50) life.moments.push({ age: life.age, t: `Learned to ${name} properly.` });
    if (before < 100 && life.hobbies[id] === 100) life.moments.push({ age: life.age, t: `Mastered it. Nobody nearby can ${name} better.` });
  }

  // ---------- every year ----------
  // Puts a life in a sensible place for its age. Used for heirs who take over partway through.
  OL.settle = life => {
    if (life.age >= 5 && life.age < 18) life.school = { at: 'school', course: '', grade: life.stats.smarts, year: life.age - 5 };
    if (life.age >= 18) {
      life.finalGrade = clamp(life.stats.smarts + int(-10, 15), 30);
      const open = Object.keys(OL.jobs).filter(id => !OL.jobs[id].part && !lockedJob(life, id));
      if (life.age >= 21 && life.age < 65 && open.length) {
        const id = pick(open);
        life.job = { id, level: Math.min(2, Math.floor((life.age - 20) / 10)), perf: 55, years: 0, raise: 0, boss: OL.firstName(life.country, pick(['f', 'm'])) };
      }
      if (life.age >= 65) life.pension = 15000;
    }
  };

  function yearSchool(life) {
    if (life.age === 5) {
      life.school = { at: 'school', course: '', grade: clamp(life.stats.smarts), year: 0 };
      note(life, 'You start school. The scissors are round and the rules are not.');
      return;
    }
    const s = life.school;
    if (!s) return;
    s.year++;
    s.grade = clamp(Math.round(s.grade + (life.stats.smarts - s.grade) * 0.2 + int(-6, 6)));
    if (s.at === 'school' && life.age >= 18) {
      life.finalGrade = s.grade;
      life.school = null;
      note(life, `You are an adult, and school is over. Final grade: ${OL.letter(s.grade)}. ${diploma(life) ? 'You throw your hat and it never comes down.' : 'No diploma, but evening classes never close.'} Look in Work for jobs and college.`);
    } else if (s.at === 'college' && s.year >= OL.courses[s.course].years) {
      if (s.grade < 35 && s.year < OL.courses[s.course].years + 2) {
        note(life, `Your ${OL.courses[s.course].name} tutor describes your final paper as "brave". You must repeat the year.`);
      } else if (s.grade < 35) {
        life.school = null;
        note(life, 'College suggests, kindly and in writing, that you stop coming.');
      } else {
        if (!life.degrees.includes(s.course)) life.degrees.push(s.course);
        life.school = null;
        life.moments.push({ age: life.age, t: `Graduated in ${OL.courses[s.course].name}.` });
        note(life, `You graduate in ${OL.courses[s.course].name}. The certificate is in Latin. You nod at it.`);
      }
    }
  }

  function yearJob(life) {
    const job = life.job;
    if (!job) return;
    job.years++;
    const fit = (life.stats.smarts + life.stats.happiness + life.stats.health) / 3;
    job.perf = clamp(Math.round(job.perf + (fit - job.perf) * 0.15 + int(-7, 7)));
    if (jobOf(life).part && life.age >= 21) {
      leaveJob(life);
      note(life, 'You have outgrown your part-time job. They give you a card signed by everyone, including a dog.');
    } else if (job.perf < 25 && chance(50)) {
      note(life, `${job.boss} fires you. The meeting lasts nine seconds and includes the word "journey".`);
      leaveJob(life);
      life.stats.happiness = clamp(life.stats.happiness - 10);
    } else if (chance(1.5)) {
      note(life, 'Your employer is bought by a company that makes ringtones. Your job no longer exists.');
      leaveJob(life);
      life.stats.happiness = clamp(life.stats.happiness - 6);
    } else if (job.perf >= 72 && job.years >= 3 && chance(35)) {
      const before = OL.jobTitle(life);
      promote(life);
      note(life, OL.jobTitle(life) === before ? `You get a raise. You now earn ${cash(OL.pay(life))} a year.` : `You are promoted to ${OL.jobTitle(life)}. Your chair now goes up and down.`);
      life.stats.happiness = clamp(life.stats.happiness + 5);
    }
  }

  function yearMoney(life) {
    const before = OL.netWorth(life);
    for (const f in life.invest) {
      const { mean, swing } = OL.funds[f];
      const change = mean + (OL.rand() + OL.rand() + OL.rand() - 1.5) * swing * 1.15;
      life.invest[f] = Math.max(0, Math.round(life.invest[f] * (1 + Math.max(-95, change) / 100)));
    }
    if (!adult(life)) {
      life.money += OL.income(life);
      return;
    }
    const costs = OL.costs(life);
    for (const h of life.houses) {
      h.owed = Math.max(0, Math.round((h.owed - housePayment(h)) * 1.035));
      if (h.owed < 100) h.owed = 0;
      h.value = Math.round(h.value * (1 + int(-3, 8) / 100));
    }
    for (const c of life.cars) c.value = c.id === 'vintage' ? Math.round(c.value * 1.02) : Math.round(c.value * 0.86);
    life.debt = Math.round(life.debt * 1.05);
    addMoney(life, OL.income(life) - costs);
    life.log[life.log.length - 1].net = OL.netWorth(life) - before;
    if (life.debt > 25000 + OL.income(life) * 2 && !life.prison && chance(40)) life.queue.push({ id: 'debt-letter' });
  }

  function yearHealth(life) {
    for (const id of [...life.ills]) {
      const ill = OL.illnesses[id];
      life.stats.health = clamp(life.stats.health - Math.ceil(ill.drain * (OL.hasTrait(life, 'iron') ? 0.6 : 1)));
      checkHealth(life, `after a long argument with ${ill.name.toLowerCase()}`);
      if (!life.alive) return;
      if (chance(ill.mild ? 45 : 12)) {
        life.ills = life.ills.filter(i => i !== id);
        note(life, `${ill.name}: gone. It leaves without a note.`);
      }
    }
    const risk = 3 + Math.max(0, OL.bodyAge(life) - 50) * 0.12 + (50 - life.stats.fitness) * 0.04;
    if (life.age >= 3 && chance(risk)) {
      const open = Object.keys(OL.illnesses).filter(id => life.age >= OL.illnesses[id].from && !life.ills.includes(id));
      if (open.length) {
        const id = pick(open);
        life.ills.push(id);
        note(life, `The doctor has news: ${OL.illnesses[id].name.toLowerCase()}. You can get treatment under Activities, Health.`);
      }
    }
  }

  function yearPeople(life) {
    for (const p of OL.living(life)) {
      if (['pet', 'rival', 'nemesis'].includes(p.role)) continue;
      p.bond = clamp(p.bond - (OL.hasTrait(life, 'heart') ? 0 : int(0, OL.hasTrait(life, 'ruthless') ? 5 : 3)), p.role === 'parent' || p.role === 'child' ? 15 : 0);
      if (p.role === 'friend' && p.bond < 10) {
        p.role = 'old friend';
        note(life, `You and ${p.name} drift apart. Neither of you decides to. It just gets later and later to call.`);
      }
      if (p.role === 'partner' && p.bond < 15) {
        p.role = 'ex';
        life.stats.happiness = clamp(life.stats.happiness - 10);
        note(life, `${p.name} leaves you, taking the good umbrella.`);
      }
      if (p.role === 'spouse' && p.bond < 25 && !life.prison && chance(40)) life.queue.push({ id: 'marriage-crisis', who: p.id });
    }
  }

  function yearCrime(life) {
    if (life.prison) {
      life.prison.served++;
      if (life.prison.served >= life.prison.years) {
        life.prison = null;
        note(life, 'You are released. They return your belongings: one watch, one shoe, one unexplained harmonica.');
      }
    } else if (life.wanted) {
      life.wanted--;
      if (chance(15)) {
        life.wanted = 0;
        startSentence(life, 3);
        note(life, 'The police find you at a fancy-dress party, dressed as a prisoner. Back you go.');
      } else if (!life.wanted) note(life, 'Your wanted poster is replaced by one for a lost parrot. You are free.');
    }
  }

  OL.yearly = life => {
    yearSchool(life);
    yearJob(life);
    OL.yearCareer(life);
    yearMoney(life);
    yearPeople(life);
    yearCrime(life);
    OL.yearLaw(life);
    yearHealth(life);
    if (life.alive) OL.yearPower(life);
  };

  // For js/careers.js.
  Object.assign(OL.kit, { item: (...a) => item(...a), needs });

  // ---------- menus ----------
  // An item is locked when `locked` holds a reason. `once` items can be done once a year. `sure` items ask twice.
  const item = (life, id, label, run, more = {}) => {
    const it = { id, label, run, once: true, cost: 0, play: OL.actionGames[id], note: more.cost ? cash(more.cost) : '', ...more };
    it.locked = it.locked || (it.once && life.did[id] ? 'Done for this year' : it.cost > life.money ? `Costs ${cash(it.cost)}, you can't afford it` : '');
    return it;
  };

  function needs(life, n = {}) {
    if (n.diploma && !diploma(life)) return 'Needs a school diploma';
    if (n.degree && !n.degree.some(d => life.degrees.includes(d))) return `Needs a degree in ${n.degree.map(d => OL.courses[d].name).join(' or ')}`;
    if (n.license && !life.flags.license) return 'Needs a driving licence';
    if (n.clean && life.flags.record) return 'Needs a clean criminal record';
    for (const s of OL.STATS) if (n[s] > life.stats[s]) return `Needs ${cap(s)} ${n[s]}`;
    return '';
  }
  function lockedJob(life, id) {
    const j = OL.jobs[id];
    if (j.part) return life.career ? 'Leave your current career first' : life.age < 15 ? 'You can start at 15' : life.age >= 21 ? 'For under 21s' : '';
    if (!adult(life)) return 'You can start at 18';
    if (!freeToWork(life)) return 'Finish college first';
    if (life.career) return 'Leave your current career first';
    return needs(life, j.needs);
  }

  function workMenu(life) {
    if (life.prison) return prisonMenu(life);
    const groups = [];
    const s = life.school;
    if (s) {
      groups.push({
        id: 'school', title: s.at === 'college' ? `College: ${OL.courses[s.course].name}` : 'School',
        facts: [['Grade', `${OL.letter(s.grade)} (${s.grade})`], ['Year', s.at === 'college' ? `${s.year + 1} of ${OL.courses[s.course].years}` : s.year + 1]],
        items: [
          item(life, 'study', 'Study hard', () => ({ text: pick(['You make flashcards. Then you make flashcards about the flashcards.', 'You read until the words start reading you.', 'You explain algebra to the cat. The cat gets it first.']), grades: 12, smarts: 3, happiness: -3 })),
          item(life, 'skive', 'Skip class', () => won(65)
            ? { text: 'You spend the day on a roof eating crisps. It is a perfect day.', grades: -9, happiness: 7, karma: -1 }
            : { text: 'You hide in the library. A teacher is hiding there too. It is awkward.', grades: -6, happiness: -3 }),
          item(life, 'teacher', s.at === 'college' ? 'Visit your professor' : 'Charm a teacher', () => chance(20 + life.stats.karma * 0.6)
            ? { text: 'You ask one good question. It buys you a whole term of goodwill.', grades: 7, smarts: 1 }
            : { text: 'You bring an apple. The teacher is allergic to apples.', grades: -3 }),
          ...(s.at === 'college' ? [item(life, 'dropout', 'Drop out', () => { life.school = null; return { text: 'You pack in eleven minutes. The kettle is technically stolen.', happiness: 4 }; }, { sure: true })] : []),
        ],
      });
    }
    groups.push(...OL.careerGroups(life));
    if (life.job) {
      const top = life.job.level === jobOf(life).titles.length - 1;
      groups.push({
        id: 'job', title: OL.jobTitle(life),
        facts: [['Take-home pay', `${cash(OL.pay(life))} a year`], ['Performance', life.job.perf], ['Boss', life.job.boss]],
        items: [
          item(life, 'work-hard', 'Work hard', () => ({ text: pick(['You stay late. The lights go off. You keep typing, lit by ambition.', 'You answer an email so well that it is printed out.', 'You fix a problem nobody knew about, then make sure everyone knows about it.']), performance: OL.hasTrait(life, 'workhorse') ? 21 : 14, happiness: -4, health: -1 })),
          item(life, 'coast', 'Take it easy', () => ({ text: pick(['You walk around holding a clipboard. It works all year.', 'You become an expert on the view from your window.']), performance: -12, happiness: 7, health: 2 })),
          item(life, 'flatter', `Flatter ${life.job.boss}`, () => chance(20 + life.stats.looks * 0.6)
            ? { text: '{boss} laughs, and tells you about their boat for an hour. You are in.', performance: 9, karma: -2 }
            : { text: 'You compliment {boss} on their baby photo. It is a photo of {boss}.', performance: -6 }),
          item(life, 'ask-promotion', top ? 'Ask for a raise' : 'Ask for a promotion', () => {
            if (life.job.years >= 2 && won(life.job.perf - 25)) {
              promote(life);
              return { text: top ? `{boss} slides a number across the desk. It is a good number: ${cash(OL.pay(life))} a year.` : `You are now ${OL.jobTitle(life)}. {boss} shakes your hand for slightly too long.`, happiness: 8 };
            }
            return { text: life.job.years < 2 ? '{boss} reminds you that you have only just found the toilets.' : '{boss} says "Great question", and then there is no answer.', happiness: -4, performance: -2 };
          }),
          item(life, 'quit', 'Quit', () => { leaveJob(life); return { text: 'You resign with a speech. The microwave beeps halfway through, but you carry on.', happiness: 5 }; }, { sure: true }),
          ...(life.age >= 60 && !jobOf(life).part ? [item(life, 'retire', 'Retire', () => {
            const pension = Math.max(14000, Math.round(OL.pay(life) * 0.45));
            life.pension = Math.max(life.pension, pension);
            leaveJob(life);
            return { text: `You get a clock, which is ironic, and a pension of ${cash(life.pension)} a year.`, happiness: 12, moment: 'Retired and was given a clock.' };
          })] : []),
        ],
      });
    }
    if (life.age >= 15) {
      groups.push({
        id: 'find', title: life.job ? 'Find a new job' : 'Find a job', fold: true,
        intro: life.flags.record ? 'Your criminal record makes interviews harder.' : 'Every application leads to an interview.',
        items: Object.keys(OL.jobs).filter(id => !(life.job && life.job.id === id) && !(OL.jobs[id].part && life.age >= 21))
          .sort((a, b) => !!lockedJob(life, a) - !!lockedJob(life, b) || OL.jobs[a].pay - OL.jobs[b].pay)
          .map(id => item(life, `apply-${id}`, OL.jobs[id].titles[0], () => { life.applying = id; OL.queuePool(life, 'interview'); },
            { note: `${cash(OL.jobs[id].pay)} a year`, locked: lockedJob(life, id) })),
      });
    }
    if (adult(life) && !life.school) {
      groups.push({
        id: 'college', title: 'Study', fold: true,
        intro: `Final school grade: ${OL.letter(life.finalGrade)}. College fees you can't pay become debt.${life.job ? ' Starting college means leaving your job.' : ''}`,
        items: [
          item(life, 'evening', 'Evening classes', () => won(35 + life.stats.smarts * 0.6)
            ? (life.finalGrade = clamp(life.finalGrade + 12), { text: `You sit in a tiny chair and learn a great deal. Your final grade rises to ${OL.letter(life.finalGrade)}.`, smarts: 2, happiness: 3 })
            : { text: 'The class is full of people who already know it. You learn where the biscuits are.', smarts: 1 }, { cost: 300, note: '$300. Raises your final school grade' }),
          ...Object.keys(OL.courses).filter(id => !life.degrees.includes(id)).map(id => {
            const c = OL.courses[id];
            return item(life, `enrol-${id}`, c.name, () => {
              life.school = { at: 'college', course: id, grade: clamp(Math.round((life.finalGrade + life.stats.smarts) / 2)), year: 0 };
              if (life.job && !jobOf(life).part) leaveJob(life);
              return { text: `You enrol in ${c.name}. You buy a scarf that suggests you have thoughts.`, happiness: 6 };
            }, { note: `${c.years} years, ${cash(c.fee)} a year`, locked: life.career ? 'Leave your current career first' : life.finalGrade < c.grade ? `Needs a final grade of ${c.grade} (yours is ${life.finalGrade})` : '' });
          }),
        ],
      });
    }
    return groups;
  }

  function prisonMenu(life) {
    const left = life.prison.years - life.prison.served;
    return [{
      id: 'prison', title: 'Prison', facts: [['Years left', left], ['Sentence', life.prison.years]],
      items: [
        item(life, 'behave', 'Be a model prisoner', () => chance(35 + life.stats.karma * 0.4) && left > 1
          ? { text: 'You alphabetise the library and break up a fight using a puppet. Your sentence gets shorter.', parole: -1, karma: 3 }
          : { text: 'You are so well behaved that nobody notices.', karma: 2 }),
        item(life, 'yard', 'Lift weights in the yard', () => ({ text: 'You lift a barbell, then a bench, then a man called Little Tony, who asked nicely.', fitness: 8, health: 2 })),
        item(life, 'books', 'Read in the library', () => ({ text: 'You read a law book. You find your mistake on page nine.', smarts: 6 })),
        item(life, 'inmate', 'Make a friend', () => ({ text: '{who} teaches you to make soup in a sock. You decline the soup and keep the friend.', meet: 'friend', happiness: 6 }), { locked: OL.living(life, 'friend').length >= 8 ? 'You have plenty of friends' : '' }),
        item(life, 'escape', 'Try to escape', () => won(6 + (life.stats.smarts + life.stats.fitness) / 9)
          ? { text: 'You leave in a laundry cart, under forty pillowcases, smelling fantastic. You are on the run.', escape: true, happiness: 14, moment: 'Escaped from prison in a laundry cart.' }
          : { text: 'Your tunnel comes up in the governor\'s office. He is in a meeting about tunnels.', parole: 2, health: -4, happiness: -8 }, { note: 'Failing adds 2 years' }),
      ],
    }];
  }

  // ---------- people ----------
  const TIME = {
    parent: ['{who} shows you how to fix a tap. Now there are two broken taps, and a good afternoon.', 'You look through old photos with {who}. You both had terrible hair.', '{who} tells you a story you have heard before. You let it run.'],
    sibling: ['You and {who} argue about who was the favourite. It was the dog.', '{who} beats you at a board game and does a lap of the house.'],
    child: ['You and {who} build a den and hold important talks in it.', '{who} asks you 200 questions. You know the answer to nine.'],
    pet: ['{who} brings you a sock. It is not your sock.', '{who} falls asleep on you. You cancel everything.', '{who} stares at an empty corner for an hour. You both feel uneasy, but close.'],
    any: ['You and {who} get chips and sit on a wall. It is the best meal of the year.', 'You and {who} talk rubbish until midnight.', '{who} laughs at your worst joke. You save it for later.', 'You get lost with {who} and find a very good bakery.'],
  };

  function personItems(life, p) {
    const id = act => `${act}-${p.id}`;
    const it = (act, label, run, more) => item(life, id(act), label, run, { who: p.id, ...more });
    const list = [];
    const love = ['partner', 'spouse'].includes(p.role);
    if (life.prison) {
      if (p.role === 'pet') return list;
      return [it('letter', 'Write a letter', () => ({ text: '{who} writes back, and has drawn a small cake with a file in it. Just a drawing.', bond: 8, happiness: 5 }))];
    }
    if (life.age < 5) return p.role === 'pet' ? list : [it('hug', 'Offer a sticky hug', () => ({ text: '{who} accepts, and will be finding jam for days.', bond: 6, happiness: 3 }))];
    if (p.role === 'old friend' || p.role === 'ex') {
      list.push(it('reconnect', p.role === 'ex' ? 'Make peace' : 'Get back in touch', () => chance(60)
        ? { text: '{who} picks up on the first ring. "I was just thinking about you." It might even be true.', becomes: 'friend', bond: 30, happiness: 7, karma: 2 }
        : { text: 'You leave a message. It is four minutes long and includes a dog barking.', bond: 2 }));
      return list;
    }
    if (p.role === 'nemesis') {
      list.push(it('truce', 'Meet without masks', () => chance(20 + life.stats.karma * 0.3 + p.bond * 0.2)
        ? { text: 'You share a bench and a bag of chips. {who} turns out to hate the capes too. You are on the same side now.', becomes: 'ally', bond: 40, karma: 4, happiness: 8, moment: 'Turned {who} from enemy to ally.' }
        : { text: '{who} arrives in a mask, over another mask. It is a start.', bond: 8 }));
      return list;
    }
    if (p.role === 'rival') {
      list.push(it('truce', 'Offer a truce', () => chance(15 + life.stats.karma * 0.5)
        ? { text: '{who} looks at your hand, then shakes it. "This is less fun," says {who}, smiling.', becomes: 'friend', bond: 40, karma: 5, happiness: 6 }
        : { text: '{who} asks for the truce in writing, then corrects the spelling.', bond: 3 }));
      list.push(it('prank', 'Play a prank', () => chance(55)
        ? { text: 'You swap every photo in {who}\'s house for a photo of a slightly smaller photo. It takes {who} a month.', bond: -10, happiness: 9, karma: -3 }
        : { text: 'You hide in {who}\'s hedge with a trumpet. {who} is away for the week.', bond: -3, happiness: -2 }));
      return list;
    }
    list.push(it('time', p.role === 'pet' ? 'Play together' : 'Spend time together', () => ({ text: pick(TIME[p.role] || TIME.any), bond: 10, happiness: 5 })));
    if (p.role === 'pet') return list;
    list.push(it('gift', 'Give a present', () => chance(80)
      ? { text: '{who} loves it, and wears it, even though it is a lamp.', bond: 12, karma: 2, happiness: 2 }
      : { text: '{who} already has one. You gave it to {who} last time.', bond: 3 }, { cost: life.age < 18 ? 10 : 60 }));
    list.push(it('argue', 'Start an argument', () => ({ text: pick(['It starts with a spoon and ends with 2009.', 'You win on points. You lose on everything else.', 'Forty minutes in, neither of you remembers which side you are on.']), bond: -14, happiness: -3, karma: -2 })));
    if (p.role === 'parent') {
      list.push(it('ask-money', 'Ask for money', () => chance(p.bond - 25)
        ? { text: '{who} sighs, reaches for a biscuit tin, and counts it out twice.', money: adult(life) ? int(100, 900) : int(5, 40), bond: -4 }
        : { text: '{who} says "Money?" as if it were the name of a distant planet.', bond: -3 }));
    }
    if (p.role === 'child') {
      if (p.age < 18) list.push(it('teach', 'Teach something useful', () => { p.taught = (p.taught || 0) + 1; return { text: pick(['You teach {who} to whistle. This is a mistake that lasts for years.', 'You and {who} do sums with biscuits. The answers keep disappearing.', 'You show {who} how to lose a game nicely, by losing a lot of games.', 'You teach {who} the names of the stars. You make up two of them, and never say which.']), bond: 8, smarts: 1, happiness: 4 }; }, { note: p.taught ? `Taught ${p.taught} ${p.taught === 1 ? 'thing' : 'things'} so far` : 'It adds up by the time they are 18' }));
      else list.push(it('help', 'Give $1,000', () => ({ text: '{who} says "You did not have to", while already holding it.', bond: 14, karma: 4 }), { cost: 1000 }));
    }
    if (p.role === 'partner') {
      list.push(it('propose', 'Propose', () => chance(p.bond)
        ? { text: 'You get down on one knee. {who} thinks you have dropped something, then does not. You are married by summer.', becomes: 'spouse', bond: 15, happiness: 16, moment: 'Married {who}.' }
        : { text: '{who} takes a long breath. "Not yet," says {who}, and holds your hand so that it lands softly.', bond: -5, happiness: -8 }, { cost: 500 }));
    }
    if (love) {
      const kids = OL.living(life, 'child').length;
      const full = kids >= 6 ? 'The house is full' : '';
      list.push(it('baby', 'Try for a baby', () => chance(65)
        ? { text: '{who} is born during a thunderstorm and is louder than it.', meet: 'child', happiness: 14, moment: '{who} was born.' }
        : { text: 'Not this year. You plant a tree instead, and visit it a lot.', happiness: -4 },
      { locked: full || (life.age > 45 || p.age > 50 ? 'That time has passed, but you can adopt' : '') }));
      list.push(p.role === 'spouse'
        ? it('divorce', 'Get a divorce', () => ({ text: '{who} keeps the blender. You keep the lid. The lawyers keep the rest.', becomes: 'ex', bond: -40, happiness: -14, split: true }), { note: 'Costs half your cash and investments', sure: true })
        : it('breakup', 'Break up', () => ({ text: 'You say "It is not you". {who} says "I know". Fair enough.', becomes: 'ex', bond: -30, happiness: -8 }), { sure: true }));
    }
    return list;
  }

  // Small cruelties, for anyone who does not want to go all the way.
  const wrong = (life, p) => item(life, `wrong-${p.id}`, 'Do something awful', () => { life.queue.push({ id: 'wrong', who: p.id }); }, { who: p.id, note: 'Rumours, theft, blackmail' });

  function peopleMenu(life) {
    const groups = [];
    if (life.age >= 5 && !life.prison) {
      const items = [item(life, 'mingle', 'Go out and meet people', () => chance(65)
        ? { text: pick(['You join a queue without knowing what it is for. So has {who}.', '{who} compliments your coat. It is the same as {who}\'s coat.', 'You and {who} both reach for the last samosa. You split it.']), meet: 'friend', happiness: 7 }
        : { text: 'You stand near several conversations. You learn a lot about boilers.', happiness: -1 },
      { locked: OL.living(life, 'friend').length >= 8 ? 'You have plenty of friends' : '' })];
      if (adult(life) && life.into && life.into !== 'none') {
        items.push(item(life, 'date', 'Go on a date', () => { OL.queuePool(life, 'date'); }, { locked: OL.has(life, 'partner', 'spouse') ? 'You are already with someone' : '' }));
      }
      if (life.age >= 23) {
        items.push(item(life, 'adopt', 'Adopt a child', () => ({ text: 'You meet {who}, who looks you up and down and says, "You will do."', meet: 'child', happiness: 14, karma: 8, moment: '{who} joined the family.' }),
          { cost: 2000, locked: OL.living(life, 'child').length >= 6 ? 'The house is full' : life.age > 65 ? 'The agency says you have earned a rest' : '' }));
      }
      groups.push({ id: 'meet', title: 'Meet someone new', items });
    }
    const order = ['spouse', 'partner', 'child', 'parent', 'sibling', 'crush', 'ally', 'friend', 'nemesis', 'rival', 'pet', 'old friend', 'ex'];
    for (const p of OL.living(life).sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role))) {
      groups.push({ id: `person-${p.id}`, title: p.name, note: `${cap(OL.roleLabel(p))}, ${p.age}`, bond: p.bond, fold: true, person: p,
        intro: (OL.supers.find(s => s.name === p.name) || {}).about, mem: p.mem, items: [...personItems(life, p), ...(life.age >= 10 && !life.prison && !['pet', 'nemesis'].includes(p.role) && (p.age >= 12 || life.age < 18) ? [wrong(life, p)] : []), ...(OL.canKill(life, p) ? [OL.killItem(life, p)] : [])] });
    }
    return groups;
  }

  // ---------- money ----------
  function moneyMenu(life) {
    if (life.age < 5) return [{ id: 'piggy', title: 'Money', intro: 'You try to eat a coin. It is taken away from you. This is your first lesson in tax.', items: [] }];
    const groups = [{
      id: 'overview', title: 'Money',
      facts: [['Cash', cash(life.money)], ...(adult(life) ? [['Debt', cash(life.debt)], ['Income', `${cash(OL.income(life))} a year`], ['Living costs', `${cash(OL.costs(life))} a year`], ['Net worth', cash(OL.netWorth(life)).replace('$-', '-$')]] : [])],
      items: [],
    }];
    if (!adult(life)) {
      groups[0].intro = 'Your family pays the bills until you are 18.';
      return groups;
    }
    if (life.prison) return groups;
    const many = { once: false };
    if (life.debt) {
      const pay = Math.min(life.money, life.debt);
      groups[0].items.push(item(life, 'repay', `Pay off ${cash(pay)}`, () => { life.debt -= pay; life.money -= pay; return { text: life.debt ? 'You make a dent in it. The bank sends a slightly warmer letter.' : 'You are debt free. You frame the final letter.', happiness: life.debt ? 1 : 9 }; }, { ...many, locked: pay ? '' : 'You have no cash' }));
    }
    const limit = Math.round(5000 + OL.income(life) * 0.5);
    groups[0].items.push(item(life, 'borrow', 'Borrow $5,000', () => { life.debt += 5000; life.money += 5000; return { text: 'The bank gives you a pen on a chain, then the money.' }; }, { note: '5% interest a year', locked: life.debt + 5000 > limit ? 'The bank says no' : '' }));
    if (life.debt > 10000) {
      groups[0].items.push(item(life, 'bankrupt', 'Declare bankruptcy', () => ({ text: 'A man with a small van takes everything. He leaves you a chair, out of respect.', bankrupt: true, happiness: -18, moment: 'Went bankrupt and kept one chair.' }), { note: 'Clears your debt and takes everything you own', sure: true }));
    }

    groups.push({
      id: 'invest', title: 'Investing', fold: true, note: cash(Object.values(life.invest).reduce((a, b) => a + b, 0)),
      intro: 'Investments can go down as well as up. Some go sideways.',
      facts: Object.keys(OL.funds).filter(f => life.invest[f]).map(f => [OL.funds[f].name, cash(life.invest[f])]),
      items: Object.keys(OL.funds).flatMap(f => {
        const fund = OL.funds[f];
        const put = share => { const n = Math.floor(life.money * share); life.money -= n; life.invest[f] = (life.invest[f] || 0) + n; return { text: `You put ${cash(n)} into ${fund.name}. You check it hourly for a week.` }; };
        const poor = { ...many, note: fund.note, locked: life.money < 4 ? 'You have no cash to invest' : '' };
        return [
          item(life, `quarter-${f}`, `${fund.name}: put in ${cash(Math.floor(life.money / 4))}`, () => put(0.25), poor),
          item(life, `all-${f}`, `${fund.name}: put in all ${cash(life.money)}`, () => put(1), poor),
          ...(life.invest[f] ? [item(life, `sell-${f}`, `Cash out ${cash(life.invest[f])} from ${fund.name}`, () => { const n = life.invest[f]; delete life.invest[f]; life.money += n; return { text: `You cash out ${cash(n)}. It arrives, and you say hello to it.` }; }, many)] : []),
        ];
      }),
    });

    groups.push({
      id: 'homes', title: 'Homes', fold: true, note: life.houses.length ? `You own ${life.houses.length}` : 'You are renting',
      intro: 'Pay in full, or put down 20% and pay the rest over time at 3.5% interest.',
      items: [
        ...life.houses.map((h, i) => item(life, `sellhouse-${i}`, `Sell: ${OL.homes[h.id].name}`, () => { life.houses.splice(i, 1); addMoney(life, h.value - h.owed); return { text: `Sold for ${cash(h.value)}. The new owners ask what the noise is. You say "Which noise?"` }; }, { ...many, note: `Worth ${cash(h.value)}, ${h.owed ? `${cash(h.owed)} left to pay` : 'fully paid'}` })),
        ...Object.entries(OL.homes).flatMap(([id, home]) => {
          const full = life.houses.length >= 4 ? 'Four homes is enough' : '';
          const buy = owed => { life.houses.push({ id, price: home.price, value: home.price, owed }); return { text: `You get the keys to your new home: ${home.name.toLowerCase()}. You stand in the kitchen and echo.`, happiness: 12, moment: `Bought a home: ${home.name.toLowerCase()}.` }; };
          const tooBig = home.price * 0.07 > OL.income(life) * 0.5 ? 'The bank says your income is too low' : '';
          return [
            item(life, `mortgage-${id}`, `${home.name}: 20% down`, () => buy(Math.round(home.price * 0.8)), { note: `Price ${cash(home.price)}, deposit ${cash(home.price * 0.2)}`, cost: home.price * 0.2, locked: full || tooBig }),
            item(life, `buyhouse-${id}`, `${home.name}: pay in full`, () => buy(0), { note: cash(home.price), cost: home.price, locked: full }),
          ];
        }),
      ],
    });

    groups.push({
      id: 'cars', title: 'Cars', fold: true, note: life.cars.length ? `You own ${life.cars.length}` : 'None yet',
      items: [
        ...life.cars.map((c, i) => item(life, `sellcar-${i}`, `Sell: ${OL.carTypes[c.id].name}`, () => { life.cars.splice(i, 1); life.money += c.value; return { text: `Someone pays ${cash(c.value)} and drives off with your umbrella.` }; }, { ...many, note: `Worth ${cash(c.value)}` })),
        ...Object.entries(OL.carTypes).map(([id, c]) => item(life, `buycar-${id}`, c.name, () => { life.cars.push({ id, value: Math.round(c.price * 0.9) }); return { text: 'You drive it home the long way, twice.', happiness: 7, looks: c.looks }; },
          { cost: c.price, note: cash(c.price), locked: !life.flags.license ? 'Needs a driving licence' : life.cars.length >= 5 ? 'The street is full of your cars' : '' })),
      ],
    });
    return groups;
  }

  // ---------- activities ----------
  function activityMenu(life) {
    if (life.prison) return [{ id: 'cell', title: 'Activities', intro: 'Your options are walls. Look in Prison for what you can do.', items: [] }];
    if (life.age < 5) {
      return [{ id: 'baby', title: 'Baby business', items: [
        item(life, 'babble', 'Give a speech', () => ({ text: 'It is mostly vowels, but the message is powerful.', happiness: 3, smarts: 1 })),
        item(life, 'wobble', 'Practise walking', () => ({ text: 'You go four steps, then greet the carpet.', fitness: 3 })),
        item(life, 'scream', 'Scream at 3 a.m.', () => ({ text: 'Everyone comes running. The system works.', happiness: 4, karma: -2 })),
      ] }];
    }
    const kid = !adult(life);
    const groups = [{
      id: 'health', title: 'Health', fold: true, note: life.ills.length ? life.ills.map(i => OL.illnesses[i].name).join(', ') : 'Nothing to report',
      items: [
        ...life.ills.map(id => {
          const ill = OL.illnesses[id];
          return item(life, `treat-${id}`, `Treat: ${ill.name}`, () => {
            if (!chance(ill.cure)) return { text: 'The treatment does not take. "We go again," says the doctor, and you believe it.', happiness: -4 };
            life.ills = life.ills.filter(i => i !== id);
            return { text: `${ill.name}: beaten. You ring a small bell, and the whole ward claps.`, health: ill.drain + 4, happiness: 8 };
          }, { cost: kid ? 0 : ill.cost, note: kid ? 'Your family pays' : cash(ill.cost) });
        }),
        item(life, 'gym', 'Exercise', () => ({ text: pick(['You go for a run and are overtaken by a pram.', 'You do one push-up. You then do the other one.', 'You discover a muscle. It discovers you back.']), fitness: 6, health: 2, happiness: 1 })),
        item(life, 'walk', 'Take a long walk', () => ({ text: 'You walk until the thoughts run out. It takes eleven kilometres.', happiness: 5, health: 1 })),
        ...(kid ? [] : [
          item(life, 'checkup', 'See the doctor', () => ({ text: 'The doctor presses your stomach and says "Hmm" in a good way.', health: 6 }), { cost: 150 }),
          item(life, 'therapy', 'See a therapist', () => ({ text: 'You talk about the weather for 40 minutes. Then you talk about it.', happiness: 10, karma: 1 }), { cost: 400 }),
          item(life, 'makeover', 'Get a makeover', () => chance(75) ? { text: 'You catch your reflection and hold the door open for it.', looks: 6, happiness: 3 } : { text: 'You are now a slightly different colour from your neck.', looks: -3 }, { cost: 250 }),
        ]),
        ...(life.age >= 17 && !life.flags.license ? [item(life, 'driving', 'Take a driving test', () => won(35 + life.stats.smarts * 0.5)
          ? { text: 'You pass. The examiner kisses the ground, but in a professional way.', flags: 'license', happiness: 8, moment: 'Passed a driving test.' }
          : { text: 'You park perfectly, in a bakery.', happiness: -4 }, { cost: 50 })] : []),
      ],
    }, {
      id: 'hobbies', title: 'Hobbies', fold: true, note: `${Object.keys(life.hobbies).length} started`,
      items: Object.entries(OL.hobbies).map(([id, h]) => item(life, `hobby-${id}`, h.name, () => {
        practise(life, id, (int(5, 9) + life.stats.smarts / 40) * effort());
        return { text: `${pick(h.lines)} Skill: ${life.hobbies[id]}.`, happiness: 4, smarts: h.smarts, fitness: h.fitness, health: h.health };
      }, { note: `Skill ${life.hobbies[id] || 0}` })),
    }];
    groups.push({ id: 'giving', title: 'Helping out', fold: true, note: 'Good for your karma',
      items: [
        item(life, 'neighbour', 'Help a neighbour', () => ({ text: pick(['You carry shopping up four floors. The lift, it turns out, was working.', 'You find a lost cat. It was not lost. It was visiting.', 'You mow three lawns, one of them by mistake.', 'You read somebody their post, and leave out the worst bit.']), karma: 5, happiness: 4, ...(chance(15) && { meet: 'friend' }) })),
        item(life, 'volunteer', 'Volunteer', () => ({ text: pick(['You serve soup to 200 people and learn 200 names.', 'You paint a playground. You also paint a bench, a bin and yourself.', 'You sort donated shoes. There is an odd number of them. There is always an odd number.']), karma: 7, happiness: 3, smarts: 1 }), { locked: life.age < 10 ? 'You can start at 10' : '' }),
        ...(kid ? [] : [item(life, 'donate', 'Give $500 to someone who needs it', () => ({ text: 'You do it without leaving your name. You think about it on the bus, and miss your stop.', karma: 9, happiness: 5 }), { cost: 500 })]),
      ] });
    if (!kid) {
      groups.push({ id: 'travel', title: 'Travel', fold: true, note: life.wanted ? 'Risky while you are wanted' : 'One big trip a year',
        items: Object.entries(OL.trips).map(([id, t]) => item(life, `trip-${id}`, t.name, () => {
          life.did.trip = true;
          return { text: pick(t.lines), happiness: 8 + Math.min(8, Math.round(t.cost / 500)), smarts: 2 };
        }, { cost: t.cost, note: cash(t.cost), locked: life.did.trip ? 'You have had your trip this year' : '' })) });
    }
    groups.push({ id: 'pets', title: 'Pets', fold: true, note: `${OL.living(life, 'pet').length} at home`,
      intro: kid ? 'Your parents have to agree, but they will pay.' : 'Play with your pets under People.',
      items: Object.entries(OL.pets).map(([kind, p]) => item(life, `pet-${kind}`, `Get a ${kind}`, () => {
        if (kid && !chance(45)) return { text: 'Your family says no, then says "We will see", which is also no.', happiness: -3 };
        const pet = getPet(life, kind);
        return { text: `You bring home ${pet.name} the ${kind}. ${pet.name} inspects every room and picks yours.`, happiness: 11, karma: 2, moment: `Brought home ${pet.name} the ${kind}.` };
      }, { cost: kid ? 0 : p.price, note: kid ? '' : cash(p.price), locked: OL.living(life, 'pet').length >= 5 ? 'The animals have voted against it' : '' })) });
    if (life.age >= 10) {
      groups.push({ id: 'crime', title: 'Crime', fold: true, note: 'Bad for your karma', intro: kid ? 'Under 18, getting caught means community service.' : 'Getting caught means court, and maybe prison.',
        items: Object.entries(OL.crimes).filter(([, c]) => life.age >= c.age).map(([id, c]) => item(life, `crime-${id}`, c.name, () => {
          if (won(clamp(c.ease + 20 + life.stats[c.stat] * 0.6 + (OL.hasTrait(life, 'fingers') ? 12 : 0), 5, 90))) return { text: c.win, flags: `did-${id}`, money: int(...c.loot), karma: -Math.min(20, 4 + c.sentence * 2), heat: c.sentence * 2, happiness: 3 };
          if (kid) return { text: 'You are caught at once. You spend forty Saturdays scraping gum off a bridge.', karma: -4, happiness: -9 };
          life.charge = { id };
          OL.queuePool(life, 'court');
        })) });
    }
    if (!kid) groups.push(OL.murderGroup(life));
    groups.push(...OL.policeGroup(life));
    return groups;
  }

  const MENUS = { work: workMenu, people: peopleMenu, money: moneyMenu, activities: activityMenu, powers: life => OL.powerMenu(life) };
  OL.tabs = life => [['work', life.prison ? 'Prison' : life.school ? (life.school.at === 'college' ? 'College' : 'School') : 'Work'], ['people', 'People'], ['money', 'Money'], ['activities', 'Activities'], ...(life.power ? [['powers', 'Powers']] : [])];
  OL.menu = (life, tab) => tab === 'work' && life.age < 5
    ? [{ id: 'none', title: 'Work', intro: 'You are not in work or education. You are a baby.', items: [] }]
    : MENUS[tab](life);

  // ---------- loading ----------
  OL.repairSystems = (life, raw, { obj, list, num, whole, numbers }) => {
    const has = (table, id) => typeof id === 'string' && Object.hasOwn(table, id);
    const old = !('degrees' in raw); // saved by Step 1, before school and work existed
    const s = raw.school;
    if (old) {
      if (life.alive) OL.settle(life);
      life.money = whole(raw.money, 0, 1e12);
      return;
    }
    if (obj(s) && (s.at === 'school' ? life.age < 18 : s.at === 'college' && has(OL.courses, s.course))) {
      life.school = { at: s.at, course: s.at === 'college' ? s.course : '', grade: whole(s.grade, 0, 100), year: whole(s.year, 0, 30) };
    }
    life.finalGrade = whole(raw.finalGrade, 0, 100);
    life.degrees = (Array.isArray(raw.degrees) ? raw.degrees : []).filter(d => has(OL.courses, d));
    if (obj(raw.job) && has(OL.jobs, raw.job.id)) {
      const j = raw.job;
      life.job = { id: j.id, level: whole(j.level, 0, OL.jobs[j.id].titles.length - 1), perf: whole(j.perf, 0, 100), years: whole(j.years, 0, 100), raise: whole(j.raise, 0, 100), boss: typeof j.boss === 'string' ? j.boss.slice(0, 24) : 'Sam' };
    }
    life.career = OL.repairCareer(raw.career, { obj, whole });
    if (life.career) life.job = null;
    life.pension = whole(raw.pension, 0, 1e7);
    life.applying = has(OL.jobs, raw.applying) ? raw.applying : '';
    life.debt = whole(raw.debt, 0, 1e12);
    for (const [f, n] of Object.entries(numbers(raw.invest))) if (has(OL.funds, f)) life.invest[f] = whole(n, 0, 1e15);
    life.houses = list(raw.houses).filter(h => has(OL.homes, h.id)).map(h => ({ id: h.id, price: OL.homes[h.id].price, value: whole(h.value, 0, 1e12), owed: whole(h.owed, 0, 1e9) }));
    life.cars = list(raw.cars).filter(c => has(OL.carTypes, c.id)).map(c => ({ id: c.id, value: whole(c.value, 0, 1e9) }));
    life.ills = [...new Set(Array.isArray(raw.ills) ? raw.ills : [])].filter(i => has(OL.illnesses, i));
    for (const [h, n] of Object.entries(numbers(raw.hobbies))) if (has(OL.hobbies, h)) life.hobbies[h] = whole(n, 0, 100);
    if (obj(raw.prison)) life.prison = { years: whole(raw.prison.years, 1, 99), served: whole(raw.prison.served, 0, 99) };
    life.charge = obj(raw.charge) && has(OL.crimes, raw.charge.id) ? { id: raw.charge.id } : null;
    life.wanted = whole(raw.wanted, 0, 6);
    life.did = Object.fromEntries(Object.entries(obj(raw.did) ? raw.did : {}).filter(([, v]) => v === true));
  };
})();
