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

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, acceptDownloads: true });
  const page = await context.newPage();
  await page.clock.install(); // lets the test skip the double-tap pause instead of waiting for it
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const shot = name => shots && page.screenshot({ path: path.join(shots, `${name}.png`) });
  const saved = n => page.evaluate(k => localStorage.getItem(k), `origin-life-slot-${n}`);
  const fits = async where => {
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${where} scrolls sideways`);
    assert.doesNotMatch(await page.locator('body').innerText(), /undefined|\bfalse\b|\bnull\b|NaN|\[object/, `${where} shows stray code`);
  };
  const reload = async () => { await page.reload(); await page.waitForSelector('#app > *'); };
  const click = async sel => { await page.clock.fastForward(360); await page.locator(sel).first().click(); };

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
  await page.getByRole('button', { name: 'Be born' }).click();
  assert.equal(await page.locator('.who b').count(), 0);
  const born = JSON.parse(await saved(1));
  assert.deepEqual([born.name, born.country, born.stats.smarts, born.people.filter(p => p.role === 'parent').length], ['<b>Zed</b>', 'Japan', 77, 1]);

  // A double tap on Next Year must not answer the event that appears under the finger.
  for (let i = 0; i < 25 && !await page.locator('.choice').count(); i++) {
    await page.clock.fastForward(360);
    await page.locator('#next').dblclick();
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
      await page.getByRole('button', { name: 'People' }).click({ timeout: 500 }).then(async () => { await shot('5-people'); await page.getByRole('button', { name: 'Close' }).click(); }).catch(() => { dark = false; });
      if (dark) {
        await page.getByRole('button', { name: 'My life' }).click();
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
  const heir = JSON.parse(await saved(2));
  assert.deepEqual([heir.name, heir.age, heir.gen, heir.money, heir.ancestors[0].name.startsWith('Ada')], ['Bo', 9, 2, 1000, true]);
  await reload();
  assert.equal(await page.locator('.who h1').innerText().then(t => t.includes('Bo')), true);

  while (!await page.locator('#next').count()) await click('.choice:not([disabled])');
  for (const name of ['People', 'My life']) { // this heir has a late parent and an ancestor, so every section shows
    await page.getByRole('button', { name, exact: true }).click();
    await fits(name);
    await shot(`9-${name}`);
    await page.getByRole('button', { name: 'Close' }).click();
  }

  // Backup, delete, restore. The damaged slot is reported and left alone.
  await page.getByRole('button', { name: 'Saves' }).click();
  await fits('saves');
  await shot('8-saves');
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

  console.log(`Browser test passed. The clicked life took ${turns} taps.`);
})().catch(e => { console.error(e); process.exit(1); });
