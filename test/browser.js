// Plays the real app at phone size. Needs Playwright. Run: node test/browser.js [screenshot folder]
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const shots = process.argv[2];
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const name = path.normalize(decodeURIComponent(req.url.split('?')[0])).replace(/\/$/, '/index.html');
  fs.readFile(path.join(root, name), (err, data) => {
    res.writeHead(err ? 404 : 200, { 'content-type': types[name.split('.').pop()] || 'text/plain' });
    res.end(err ? '' : data);
  });
});

async function minigames({ page, shot, fits }, url) {
  await page.goto(url);
  // Every minigame opens, runs with nobody touching it, ends, and hands back a score. Escape means fate decides.
  for (const game of await page.evaluate(() => Object.keys(OL.gameInfo))) {
    await page.evaluate(g => { window.got = undefined; OL.arcade({ game: g, title: 'Test', stat: 'Smarts', value: 50, age: 30, place: 'school', look: { look: 5, age: 30 }, power: 'rewind', assist: 'Help', risky: 'Risk' }, r => { window.got = r; }); }, game);
    await page.clock.runFor(1500);
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await page.clock.runFor(2500);
    await fits(game);
    await shot(`g-${game}`);
    await page.clock.runFor(50000);
    await page.getByRole('button', { name: 'Continue' }).click();
    const got = await page.evaluate(() => window.got);
    assert(got && got.score >= 0 && got.score < 0.6 && got.power === false, `${game} gave ${JSON.stringify(got)}`);
  }
  // Real fingers and real keys reach the game: hold, let go, score.
  for (const [down, up] of [[() => page.mouse.down(), () => page.mouse.up()], [() => page.keyboard.down(' '), () => page.keyboard.up(' ')]]) {
    await page.evaluate(() => { window.got = undefined; OL.arcade({ game: 'nerve', title: 'Test', stat: 'Karma', value: 90, age: 30 }, r => { window.got = r; }); });
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await page.clock.runFor(300);
    await page.mouse.move(180, 380);
    for (let i = 0; i < 3; i++) { await down(); await page.clock.runFor(700); await up(); await page.clock.runFor(1500); }
    await page.getByRole('button', { name: 'Continue' }).click();
    assert(await page.evaluate(() => window.got.score) > 0.1, 'touches or keys do not reach the minigame');
  }
  await page.evaluate(() => { window.got = undefined; OL.arcade({ game: 'quiz', title: 'Test', stat: 'Smarts', value: 50, age: 30 }, r => { window.got = r; }); });
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => window.got), null);
  assert.equal(await page.locator('.arcade').count(), 0);
}

// Every cutscene, in every version, tapped through one shot at a time.
async function cutscenes({ page, fits }, url) {
  await page.goto(url);
  const total = await page.evaluate(() => {
    const life = OL.newLife({ ...OL.randomSetup(), powers: 'always', parents: 2 });
    const power = id => ({ id, kind: id === 'elements' ? 'fire' : '', level: 10, xp: 0, path: 'villain', alias: 'Kettle Storm', secret: 60, exposed: false, rep: 50, fame: 9 });
    Object.assign(life, { age: 31, finalGrade: 71, degrees: Object.keys(OL.courses).slice(0, 1), prison: { years: 12, served: 0 }, cause: 'mid-sentence', ancestors: [{ name: 'Bartholomew Vale', age: 81, score: 400, title: 'x' }], rings: Array(32).fill(60), power: power('flight') });
    const who = { id: 900, role: 'nemesis', name: 'Bartholomew', age: 52, gender: 'n', alive: true, bond: 60 };
    const { smart, bold, hire } = OL.murder;
    const as = (power, more) => ({ life: { ...life, power }, ...more });
    const versions = {
      kill: [...[...smart, ...bold, hire].map(m => ({ how: m.pick })), ...Object.keys(OL.powers).map(id => as(power(id), { how: 'Use your power' })), { how: hire.pick, again: true }],
      awaken: [...Object.keys(OL.powers).map(id => as(power(id))), ...['water', 'wind', 'earth'].map(kind => as({ ...power('elements'), kind }))],
      feat: Object.entries(OL.powers).flatMap(([id, p]) => p.feats.map(f => as(power(id), { what: f.id }))),
      paper: Object.keys(OL.papers).map(what => ({ what })), trip: Object.keys(OL.trips).map(what => ({ what })), dream: Object.keys(OL.goals).map(goal => ({ goal })),
      conquer: OL.lands.map((_, i) => ({ n: i + 1 })), lair: OL.lairs.map((_, i) => ({ n: i + 1 })), fight: [{ won: true }, { won: false }], graduate: [{}, { degree: life.degrees[0] }],
      costume: ['hero', 'villain'].map(path => as({ ...power('mind'), path })), rewind: [{ from: 31, to: 2, died: true }, { from: 31, to: 30 }], baby: [{ who: { ...who, role: 'child', age: 0 } }, { who: { ...who, role: 'child', age: 9 } }],
      rise: Object.entries(OL.careers).flatMap(([id, c]) => c.titles.map((_, level) => ({ life: { ...life, career: { id, level, titles: 0 } } }))),
    };
    const career = { id: 'athlete', kind: Object.keys(OL.sports)[0], level: 3, titles: 2, wins: 0, losses: 0 };
    window.cues = OL.scenes.flatMap(id => (versions[id] || [{}]).map(v => ({ id, life: { ...life, career, match: { foe: 'Rocky Marmalade', final: true } }, who, how: 'Wait in the dark', ...v })));
    return cues.length;
  });
  const start = i => page.evaluate(i => { window.ended = 0; OL.cutscene(cues[i], () => { window.ended++; }); return cues[i].id; }, i);
  for (let i = 0; i < total; i++) {
    const id = await start(i);
    for (let taps = 0; !await page.evaluate(() => window.ended); taps++) {
      assert(taps < 4, `${id} never ends`);
      const wrong = await page.evaluate(() => {
        const d = document.querySelector('.cut');
        for (const a of d.getAnimations({ subtree: true })) if (Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish();
        return [/undefined|null|NaN|\[object/.exec(d.innerHTML), d.scrollHeight > d.clientHeight + 1 && 'too tall', !d.querySelector('.cut-stage *') && 'empty'].filter(Boolean).join();
      });
      assert.equal(wrong, '', `${id} (${i}), shot ${taps + 1}`);
      await page.clock.fastForward(300);
      await page.locator('.cut').click({ position: { x: 180, y: 300 } });
    }
  }
  await fits('after the cutscenes');
  // Left alone, a scene ends by itself. Skip and Escape end it at once. It never finishes twice.
  const last = id => page.evaluate(id => cues.findIndex(c => c.id === id), id);
  const over = async why => { assert.equal(await page.evaluate(() => window.ended), 1, why); assert.equal(await page.locator('.cut').count(), 0, why); };
  await start(await last('kill'));
  await page.clock.runFor(9000);
  await over('did not end by itself');
  await start(await last('kill'));
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.clock.runFor(9000);
  await over('Skip');
  await start(await last('birth'));
  await page.keyboard.press('Escape');
  await over('Escape');
  // Less motion: still pictures, but the same story.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(await last('jail'));
  assert(await page.evaluate(() => document.querySelector('.cut').getAnimations({ subtree: true }).every(a => a.effect.getComputedTiming().iterations === 1 && a.effect.getComputedTiming().duration <= 1)), 'things move although less motion was asked for');
  await page.clock.runFor(9000);
  await over('less motion');
  // Switched off, nothing plays.
  await page.getByRole('button', { name: 'Cutscenes on' }).click();
  await page.getByRole('button', { name: 'Start a new life' }).first().click();
  await page.getByRole('button', { name: 'Be born' }).click();
  assert.equal(await page.locator('.cut').count(), 0, 'a cutscene plays although they are off');
  assert.equal(await page.locator('#next').count(), 1);
  return total;
}

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, acceptDownloads: true });
  const errors = [];
  const open = async context => {
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    await page.clock.install(); // lets the test skip the double-tap pause instead of waiting for it
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    const shot = name => shots && page.screenshot({ animations: 'disabled', path: path.join(shots, `${name}.png`) });
    const fits = async where => {
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${where} scrolls sideways`);
      assert.doesNotMatch(await page.locator('body').innerText(), /undefined|\bfalse\b|\bnull\b|NaN|\[object/, `${where} shows stray code`);
    };
    return { page, shot, fits };
  };
  // The minigames need nothing from the life below, so they run next to it.
  const arcade = minigames(await open(await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true })), url);
  const films = cutscenes(await open(await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true })), url);
  for (const part of [arcade, films]) part.catch(() => {}); // reported below, when it is awaited
  const { page, shot, fits } = await open(context);
  const saved = n => page.evaluate(k => localStorage.getItem(k), `origin-life-slot-${n}`);
  const reload = async () => { await page.reload(); await page.waitForSelector('#app > *'); };
  // Anything with a minigame opens it first. Here, fate decides.
  const fate = async () => { if (await page.locator('.arcade').count()) await page.getByRole('button', { name: 'Let fate decide' }).click(); await skip(); };
  const skip = async () => { if (await page.locator('.cut').count()) await page.locator('.cut-skip').click(); };
  const click = async sel => { await skip(); await page.clock.fastForward(360); await page.locator(sel).first().click(); await fate(); };

  await page.goto(url);
  await fits('home');
  await shot('1-home');

  // Create a custom life. A name with markup must stay plain text.
  await page.getByRole('button', { name: 'Start a new life' }).first().click();
  await fits('create');
  await shot('2-create');
  await page.selectOption('#country', 'Japan');
  await page.fill('#name', '<b>Zed</b>');
  await page.selectOption('#parents', '1');
  await page.locator('#smarts').fill('77');
  await page.selectOption('#powers', 'never');
  await page.getByRole('button', { name: 'Be born' }).click();
  // The birth scene plays, and closing the game in the middle of it loses nothing.
  await fits('cutscene');
  await shot('2b-cutscene');
  assert.equal(await page.locator('.cut').count(), 1, 'no birth scene');
  await reload();
  assert.equal(await page.locator('.who b').count(), 0);
  assert.equal(JSON.parse(await saved(1)).powers, 'never');
  const born = JSON.parse(await saved(1));
  assert.deepEqual([born.name, born.country, born.stats.smarts, born.people.filter(p => p.role === 'parent').length], ['<b>Zed</b>', 'Japan', 77, 1]);

  // A double tap on Next Year must not answer the event that appears under the finger.
  for (let i = 0; i < 25 && !await page.locator('.choice').count(); i++) {
    await page.clock.fastForward(360);
    await page.locator('#next').dblclick();
    await skip();
  }
  const waiting = JSON.parse(await saved(1));
  assert.equal(waiting.queue.length > 0, true, 'a double tap answered an event');
  await fits('event');
  assert(await page.evaluate(() => document.querySelector('.card').getBoundingClientRect().bottom <= document.querySelector('.dock').getBoundingClientRect().top), 'the question is cut off');
  await shot('3-event');

  // Refresh mid-event: same event, same life, nothing skipped.
  const question = await page.locator('.card').innerText();
  await reload();
  assert.equal(await page.locator('.card').innerText(), question);
  assert.deepEqual(JSON.parse(await saved(1)), waiting);
  await click('.choice:not([disabled])');
  const answered = await saved(1);
  await reload();
  assert.equal(await saved(1), answered);
  assert.equal(await page.locator('.line.event').last().innerText().then(t => t.length > 10), true);

  // Live to the end, refreshing along the way.
  let turns = 0, dark = false;
  while (!await page.locator('.end').count()) {
    assert(++turns < 600, 'the life never ended');
    await click('.choice:not([disabled]), #next');
    if (turns % 25 === 0) {
      const before = await saved(1);
      await reload();
      assert.equal(await saved(1), before);
      await fits('game');
    }
    const age = JSON.parse(await saved(1)).age;
    if (!dark && age >= 30) {
      dark = true;
      await shot('4-adult');
      await page.getByRole('button', { name: 'People', exact: true }).click({ timeout: 500 }).then(async () => { await shot('5-people'); await page.getByRole('button', { name: 'Close' }).click(); }).catch(() => { dark = false; });
      if (dark) {
        await page.locator('.me').click();
        await page.locator('dialog .mode').click();
        assert.equal(await page.evaluate(() => document.documentElement.dataset.mode), 'dark');
        await page.getByRole('button', { name: 'Close' }).click();
        await shot('6-dark');
        await reload();
        assert.equal(await page.evaluate(() => document.documentElement.dataset.mode), 'dark', 'dark mode was forgotten');
      }
    }
  }
  await fits('end');
  await shot('7-end');
  await reload();
  assert.equal(await page.locator('.end').count(), 1, 'the ending was lost on refresh');

  // Continue as a child, using a prepared save so there is always an heir.
  await page.evaluate(() => {
    const life = OL.newLife(OL.randomSetup());
    Object.assign(life, { name: 'Ada', age: 70, alive: false, cause: 'of testing', money: 1000 });
    life.people.push({ id: life.nextId++, role: 'child', name: 'Bo', gender: 'n', age: 9, alive: true, bond: 80 });
    localStorage.setItem('origin-life-slot-2', JSON.stringify(life));
    localStorage.setItem('origin-life-slot-3', '{broken');
    localStorage.setItem('origin-life-settings', JSON.stringify({ slot: 2 }));
  });
  await reload();
  await page.getByRole('button', { name: 'Continue as Bo' }).click();
  await skip();
  const heir = JSON.parse(await saved(2));
  assert.deepEqual([heir.name, heir.age, heir.gen, heir.money, heir.ancestors[0].name.startsWith('Ada')], ['Bo', 9, 2, 1000, true]);
  await reload();
  assert.equal(await page.locator('.who .me').innerText().then(t => t.includes('Bo')), true);

  while (!await page.locator('#next').count()) await click('.choice:not([disabled])');
  await page.locator('.me').click(); // this heir has an ancestor, so every section shows
  await fits('My life');
  await shot('9-life');
  await page.getByRole('button', { name: 'Close' }).click();

  // Open every menu and every folded page, as a child and as an adult with a bit of everything.
  const tour = async who => {
    for (let t = 0; t < 4; t++) {
      await page.locator('.tab').nth(t).click();
      await fits(`${who} menu ${t}`);
      await shot(`m-${who}-${t}`);
      for (let f = 0; f < await page.locator('.fold').count(); f++) {
        await page.locator('.fold').nth(f).click();
        await fits(`${who} menu ${t} page ${f}`);
        if (f < 2) await shot(`m-${who}-${t}-${f}`);
        await page.locator('.back').click();
      }
      await page.getByRole('button', { name: 'Close' }).click();
    }
  };
  await tour('kid');

  // An action is used once, shows its result, and is saved straight away.
  await page.locator('.tab').first().click();
  await page.getByRole('button', { name: 'Study hard' }).click();
  await fate();
  assert(await page.locator('.line.act').last().innerText().then(t => t.includes('Study hard') && t.includes('Grades')));
  await reload();
  await page.locator('.tab').first().click();
  assert.equal(await page.getByRole('button', { name: 'Study hard' }).isDisabled(), true, 'a refresh allowed the same action twice');
  await page.getByRole('button', { name: 'Close' }).click();

  const kid = await saved(2);
  await page.evaluate(() => {
    const life = JSON.parse(localStorage.getItem('origin-life-slot-2'));
    Object.assign(life, { age: 34, into: 'any', career: null, finalGrade: 80, degrees: ['science'], money: 60000, debt: 12000, queue: [], did: {}, school: null,
      job: { id: 'lab', level: 1, perf: 60, years: 3, raise: 0, boss: 'Priya' }, invest: { wild: 900 }, ills: ['tooth'],
      houses: [{ id: 'boat', price: 38000, value: 41000, owed: 9000 }], cars: [{ id: 'van', value: 8000 }], hobbies: { music: 55 } });
    life.flags.license = true;
    life.people.push({ id: life.nextId++, role: 'spouse', name: 'Kit', gender: 'n', age: 33, alive: true, bond: 70 },
      { id: life.nextId++, role: 'pet', kind: 'goat', name: 'Gerald', gender: 'n', age: 3, alive: true, bond: 90 });
    localStorage.setItem('origin-life-slot-2', JSON.stringify(life));
  });
  await reload();
  await fits('adult');
  await shot('10-adult');
  await tour('adult');
  // Big decisions need a second tap.
  await page.locator('.tab').first().click();
  await page.getByRole('button', { name: 'Quit', exact: true }).click();
  assert.equal(JSON.parse(await saved(2)).job.id, 'lab', 'one tap quit the job');
  assert.equal(await page.getByRole('button', { name: 'Tap again to quit' }).count(), 1);
  await page.getByRole('button', { name: 'Close' }).click();
  // Apply for a job: the interview takes over the dock and survives a refresh.
  await page.locator('.tab').first().click();
  await page.getByRole('button', { name: 'Find a new job' }).click();
  await page.getByRole('button', { name: 'Teacher' }).click();
  await reload();
  assert(await page.locator('.card').innerText().then(t => t.includes('Interview for teacher')));
  await fits('interview');
  await click('.choice:not([disabled])');
  await fits('after interview');
  // Start a special career from the menu, then open its page.
  const edit = change => page.evaluate(c => {
    const life = JSON.parse(localStorage.getItem('origin-life-slot-2'));
    localStorage.setItem('origin-life-slot-2', JSON.stringify(Object.assign(life, c)));
  }, change);
  await edit({ queue: [], job: null, hobbies: { music: 60 }, did: {} });
  await reload();
  await page.locator('.tab').first().click();
  await page.getByRole('button', { name: 'Special careers' }).click();
  await shot('c-list');
  await page.getByRole('button', { name: 'Musician' }).click();
  await shot('c-start');
  await click('.choice:not([disabled])');
  assert.equal(JSON.parse(await saved(2)).career.id, 'musician');
  for (const [id, kind] of [['musician', 'tuba pop'], ['business', 'jam company'], ['crime', 'a magic shop'], ['royal', '']]) {
    await edit({ career: { id, kind, level: 2, standing: 60, years: 2, heat: 45, value: id === 'business' ? 900000 : 0 }, did: {} });
    await reload();
    await page.locator('.tab').first().click();
    await fits(`${id} menu`);
    await shot(`c-${id}`);
    await page.locator('.item:not([disabled])').first().click();
    await fate();
    await fits(`${id} result`);
    if (id === 'crime') await shot('c-result');
  }
  // A whole match with a power, refreshed half way: the scoreboard, a power move, a minigame and the referees.
  await edit({ career: { id: 'athlete', kind: 'football', level: 2, standing: 70, years: 2 }, did: {}, queue: [],
    power: { id: 'strength', origin: 'lab', kind: '', level: 8, xp: 0, path: 'hidden', alias: '', secret: 100, exposed: false, rep: 0, } });
  await reload();
  await page.locator('.tab').first().click();
  await page.getByRole('button', { name: /^Play (a match|for the title)/ }).click();
  assert.equal(await page.locator('.cut').count(), 1, 'no scene before a first match');
  await skip();
  await shot('s-match');
  await click('.choice.super');
  assert(JSON.parse(await saved(2)).match.sus > 0, 'the referees noticed nothing');
  const half = await page.locator('.card').innerText();
  await reload();
  assert.equal(await page.locator('.card').innerText(), half, 'a refresh changed the match');
  await page.clock.fastForward(360);
  await page.getByRole('button', { name: /^Go for glory/ }).click();
  await page.locator('.arcade-power').click();
  await fits('minigame');
  await shot('s-game');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.clock.runFor(30000);
  await page.getByRole('button', { name: 'Continue' }).click();
  for (let i = 0; i < 2; i++) await click('.choice.super');
  assert.equal(JSON.parse(await saved(2)).queue[0].id, 'match-end');
  await fits('match end');
  await click('.choice');
  assert.equal(JSON.parse(await saved(2)).match, null);

  // With minigames switched off, nothing opens.
  await page.evaluate(() => localStorage.setItem('origin-life-settings', JSON.stringify({ slot: 2, games: false })));
  await edit({ queue: [{ id: 'teen-exam' }], career: null, power: null, match: null });
  await reload();
  await page.locator('.choice').first().click();
  assert.equal(await page.locator('.arcade').count(), 0, 'minigames are off, but one opened');
  await page.evaluate(() => localStorage.setItem('origin-life-settings', JSON.stringify({ slot: 2 })));

  // Superpowers: the comic look, every power's page, an event, and time rewind before and after death.
  const power = more => ({ id: 'flight', origin: 'lab', kind: '', level: 6, xp: 40, path: 'hero', alias: 'Kestrel Nine', secret: 70, exposed: false, rep: 62, fame: 62, ...more });
  const nemesis = { id: 900, role: 'nemesis', name: 'Professor Damp', gender: 'm', age: 45, alive: true, bond: 20 };
  const people = [...JSON.parse(await saved(2)).people, nemesis];
  await edit({ career: null, fate: null, power: null, queue: [], did: {} });
  await reload();
  assert.equal(await page.locator('html[data-comic]').count(), 0, 'comic look without a power');
  for (const p of [{}, { id: 'elements', kind: 'fire', path: 'villain', alias: 'Kettle Storm' }, { id: 'mind', path: 'hidden', alias: '' }, { id: 'rewind', exposed: true, secret: 0 }]) {
    await edit({ power: power(p), people, queue: [], did: {} });
    await reload();
    assert.equal(await page.locator('html[data-comic]').count(), 1);
    await fits('power life');
    await click('.power');
    await fits('power menu');
    await shot(`p-${p.id || 'flight'}`);
    await page.getByRole('button', { name: 'Use it in everyday life' }).click();
    await fits('power uses');
    await page.locator('.item:not([disabled])').first().click();
    await fate();
    await fits('power result');
  }
  for (const [id, mode] of [['choose-path', 'light'], ['hero-trap', 'dark']]) {
    await edit({ power: power(), people, queue: [{ id, who: id === 'hero-trap' ? 900 : undefined }] });
    await page.evaluate(m => localStorage.setItem('origin-life-settings', JSON.stringify({ slot: 2, mode: m })), mode);
    await reload();
    assert.equal(await page.locator('.burst').innerText(), 'FWOOOSH!');
    await fits(id);
    await shot(`p-event-${mode}`);
  }
  await page.evaluate(() => localStorage.setItem('origin-life-settings', JSON.stringify({ slot: 2, mode: 'light' })));
  await edit({ power: power({ id: 'rewind', path: 'hidden' }), queue: [], did: {}, later: [], past: [], undo: [] });
  await reload();
  const before = JSON.parse(await saved(2));
  await click('#next');
  await edit({ queue: [] });
  await reload();
  // Back a year, twice in a row: there is no waiting.
  for (let i = 0; i < 2; i++) {
    await click('.power');
    await fits('time menu');
    if (!i) await shot('p-time');
    await page.getByRole('button', { name: 'Undo the last year' }).click();
    await page.locator('[data-armed]').click();
    await skip();
    const after = JSON.parse(await saved(2));
    assert.deepEqual([after.age, after.money, after.stats, after.did, after.loops], [before.age, before.money, before.stats, {}, i + 1]);
    await click('#next');
    await edit({ queue: [] });
    await reload();
  }
  // Undo takes back an action, and a refresh does not lose the chance to.
  const calm = JSON.parse(await saved(2));
  await page.getByRole('button', { name: 'Activities', exact: true }).click();
  await page.getByRole('button', { name: 'Health' }).click();
  await page.getByRole('button', { name: 'Take a long walk' }).click();
  await reload();
  await click('.undo');
  const undone = JSON.parse(await saved(2));
  assert.deepEqual([undone.stats, undone.did, undone.log.at(-1).lines.length], [calm.stats, calm.did, calm.log.at(-1).lines.length], 'undo left something behind');
  await edit({ alive: false, cause: 'mid-sneeze' });
  await reload();
  await fits('hero ending');
  await shot('p-end');
  await click('.main:has-text("Rewind one year")');
  assert.equal(JSON.parse(await saved(2)).alive, true, 'rewind did not undo death');

  // A full device costs a time traveller old years, never the save itself.
  const kept = await page.evaluate(() => {
    const life = OL.store.load(2).life;
    const year = { age: 1, lines: 0, moments: 0, what: '', s: 'x'.repeat(30000) };
    const big = { ...life, past: Array(20).fill(year), undo: [] };
    localStorage.setItem('filler', 'x'.repeat(4900000));
    const ok = OL.store.save(5, big);
    const back = JSON.parse(localStorage.getItem('origin-life-slot-5'));
    localStorage.removeItem('filler');
    localStorage.removeItem('origin-life-slot-5');
    return [ok, back && back.name === life.name, back && back.past.length];
  });
  assert.deepEqual(kept, [true, true, 3], 'a full device lost the save');

  // The dark side: every villain page, a murder from start to finish, and a visit from the police.
  await edit({ power: power({ id: 'flight', path: 'villain', alias: 'The Upward Menace', level: 10, rep: 95, fame: 95 }), people, age: 40, money: 9000000, queue: [], did: {}, prison: null, heat: 55, past: [], undo: [], empire: { men: 60, lair: 3, lands: 2, machine: 1 } });
  await reload();
  await fits('villain');
  await click('.power');
  for (const name of ['Evil schemes', 'Take over the world', 'Get rid of someone important', 'The doomsday machine', 'Signature moves']) {
    await page.getByRole('button', { name }).click();
    await fits(name);
    await shot(`v-${name.split(' ')[0]}`);
    await page.locator('.back').click();
  }
  await page.getByRole('button', { name: 'Get rid of someone important' }).click();
  await page.getByRole('button', { name: 'Murder the mayor' }).click();
  await fits('murder');
  assert(await page.evaluate(() => document.querySelector('.card').getBoundingClientRect().bottom <= document.querySelector('.dock').getBoundingClientRect().top), 'the murder question is cut off');
  await shot('v-murder');
  await click('.choice:not([disabled])');
  assert.equal(JSON.parse(await saved(2)).queue.length, 0);
  await edit({ queue: [{ id: 'raid' }] });
  await reload();
  await fits('raid');
  await shot('v-raid');
  await click('.choice:not([disabled])');
  await edit({ queue: [], empire: null });

  await page.evaluate(() => {
    const life = JSON.parse(localStorage.getItem('origin-life-slot-2'));
    Object.assign(life, { power: null, past: [], undo: [], heat: 0, charge: null, job: null, career: null, prison: { years: 5, served: 1 }, did: {} });
    localStorage.setItem('origin-life-slot-2', JSON.stringify(life));
  });
  await reload();
  await tour('prison');
  await page.evaluate(text => localStorage.setItem('origin-life-slot-2', text), kid);
  await reload();

  // Backup, delete, restore. The damaged slot is reported and left alone.
  await page.locator('.me').click();
  await page.getByRole('button', { name: 'Saves', exact: true }).click();
  await fits('saves');
  await shot('8-saves');
  await page.locator('.cups').click();
  assert(await page.locator('.trophies .won').count() > 3, 'no trophies were kept');
  await fits('trophies');
  await shot('t-trophies');
  await page.getByRole('button', { name: 'Close' }).click();
  assert.equal(await page.getByText("Slot 3 can't be read").count(), 1);
  assert.equal(await saved(3), '{broken');
  const slot2 = page.locator('.slot').nth(1);
  const original = JSON.parse(await saved(2));
  await slot2.getByRole('button', { name: 'Backup' }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download file' }).click()]);
  const text = await page.locator('#backup-text').inputValue();
  assert.equal(fs.readFileSync(await download.path(), 'utf8'), text);
  await page.getByRole('button', { name: 'Close' }).click();
  await slot2.getByRole('button', { name: 'Delete' }).click();
  assert(await saved(2), 'one tap deleted a life');
  await slot2.getByRole('button', { name: 'Tap again to delete' }).click();
  assert.equal(await saved(2), null);
  await slot2.getByRole('button', { name: 'Load a backup' }).click();
  await page.fill('#backup-text', 'nonsense');
  await page.getByRole('button', { name: 'Load pasted text' }).click();
  assert.equal(await page.locator('dialog .notice').isVisible(), true);
  await page.fill('#backup-text', text);
  await page.getByRole('button', { name: 'Load pasted text' }).click();
  assert.deepEqual(JSON.parse(await saved(2)), original);

  await arcade;
  const scenes = await films;
  // Offline: stop the server completely, then open the app again.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await reload();
  server.closeAllConnections();
  await new Promise(r => server.close(r));
  await reload();
  assert.equal(await page.locator('.slot').count(), 5, 'did not open offline');
  assert.equal(await page.evaluate(() => document.fonts.load('16px Gabarito').then(f => f.length)), 1);
  await slot2.locator('.open').click();
  await click('#next');

  // Blocked storage: still playable, and it says so.
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw Error('full'); }; });
  await click('.choice:not([disabled]), #next');
  assert.equal(await page.getByText('could not be saved').count(), 1);

  assert.deepEqual(errors.filter(e => !/ERR_CONNECTION_REFUSED|Failed to load resource/.test(e)), []);
  await browser.close();

  console.log(`Browser test passed. The clicked life took ${turns} taps, and ${scenes} cutscenes played.`);
})().catch(e => { console.error(e); process.exit(1); });
