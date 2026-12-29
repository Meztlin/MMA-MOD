(() => {
  const app = document.getElementById('app');
  const store = OL.store;
  let life = null;
  let slot = 0;
  let saveFailed = false;

  // ---------- small helpers ----------
  // All text goes in as text nodes, so names and imported saves can never become markup.
  const real = kids => kids.flat(Infinity).filter(k => k !== null && k !== undefined && k !== false);
  function h(tag, props = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...real(kids));
    return el;
  }
  const btn = (label, onclick, cls = '', props = {}) => h('button', { type: 'button', class: cls, onclick, ...props }, label);
  const cash = OL.cash;
  const cap = s => s[0].toUpperCase() + s.slice(1);

  // Destructive buttons ask once more in place: confirm() is blocked in some embedded browsers.
  function sureBtn(label, sure, action, cls = 'quiet', note = '') {
    const face = () => [label, note && h('small', {}, note)].filter(Boolean);
    const b = btn(face(), () => {
      if (b.dataset.armed) return action();
      b.dataset.armed = '1';
      b.textContent = sure;
      setTimeout(() => { delete b.dataset.armed; b.replaceChildren(...face()); }, 4000);
    }, cls);
    return b;
  }

  const STAGES = [[4, 'baby'], [12, 'kid'], [17, 'teen'], [39, 'adult'], [64, 'middle'], [999, 'senior']];
  const stage = age => STAGES.find(s => age <= s[0])[1];

  // One ring per year lived, coloured by how happy that year was.
  function rings(values, label) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'rings');
    if (label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); } else svg.setAttribute('aria-hidden', 'true');
    const gap = Math.min(7, 44 / Math.max(1, values.length));
    values.forEach((v, i) => {
      const c = document.createElementNS(NS, 'ellipse');
      const r = gap * (i + 0.6);
      c.setAttribute('cx', 50 - (44 - r) * 0.12);
      c.setAttribute('cy', 50 + (44 - r) * 0.08);
      c.setAttribute('rx', r);
      c.setAttribute('ry', r * 0.96);
      c.setAttribute('stroke-width', gap * 0.72);
      c.setAttribute('class', `ring r${Math.min(4, Math.floor(v / 20))}`);
      svg.append(c);
    });
    return svg;
  }

  function screen(name, ...kids) {
    app.className = name;
    app.replaceChildren(...real(kids));
  }

  // The comic-book look is on whenever the life on screen has a power.
  const comic = on => document.documentElement.toggleAttribute('data-comic', !!on);
  const save = () => { saveFailed = !store.save(slot, life); trophies(); };

  // ---------- banners and trophies ----------
  const news = [];
  OL.onNews = (kind, title, text) => news.push({ kind, title, text });
  function trophies() {
    const have = store.trophies();
    const won = OL.trophies.filter(t => !(t.id in have) && t.when(life));
    if (!won.length) return;
    store.award(won.map(t => t.id), `${life.name} ${life.last}`);
    for (const t of won.slice(0, 2)) OL.onNews('trophy', t.name, t.text);
    if (won.length > 2) OL.onNews('trophy', `${won.length - 2} more ${won.length - 2 === 1 ? 'trophy' : 'trophies'}`, 'See them all from the start screen');
  }
  const banners = h('div', { class: 'banners', role: 'status' });
  document.body.append(banners);
  function announce() {
    if (news.length) OL.sound('win');
    for (const n of news.splice(0)) {
      const b = h('button', { type: 'button', class: `banner ${n.kind}`, onclick: () => b.remove() }, h('small', {}, { trait: 'New trait', dream: 'Life dream', trophy: 'Trophy', title: 'Title' }[n.kind]), h('strong', {}, n.title), h('span', {}, n.text));
      banners.append(b);
      setTimeout(() => b.remove(), 5200);
    }
  }
  function showTrophies() {
    const have = store.trophies();
    sheet('Trophies', [h('p', { class: 'hint' }, `${OL.trophies.filter(t => t.id in have).length} of ${OL.trophies.length}. They stay here from one life to the next.`),
      h('ul', { class: 'trophies' }, OL.trophies.map(t => h('li', { class: t.id in have ? 'won' : '' }, OL.icon('cup'), h('span', {}, h('b', {}, t.name), t.text, t.id in have && h('small', {}, `Won by ${have[t.id]}`)))))]);
  }

  // ---------- faces ----------
  const face = (p, more = {}) => p.role === 'pet' ? OL.petFace(p.kind, p.id) : OL.portrait({ look: OL.faceOf(p), age: p.age, mood: p.bond, gone: !p.alive, mask: p.role === 'ally' ? 'hero' : p.role === 'nemesis' ? 'villain' : '', ...more });

  // ---------- minigames ----------
  const gamesOn = () => store.settings().games !== false;
  // Plays the minigame if there is one, then calls then(result). null means fate decides.
  function playFor(game, title, then) {
    if (!game || !gamesOn()) return then(null);
    const { stat } = OL.gameInfo[game];
    const pow = life.power;
    const inMatch = !!life.match;
    OL.arcade({
      game, title, stat: cap(stat), value: life.stats[stat], age: life.age, place: OL.place(life), look: OL.lookNow(life), power: pow && pow.id, assist: pow && OL.assists[pow.id],
      risky: pow && (inMatch && life.career.open ? 'Allowed here' : inMatch ? 'The referees may notice' : pow.exposed ? 'Everybody knows already' : 'Somebody may notice'),
    }, then);
  }

  // ---------- light and dark ----------
  const isDark = () => (store.settings().mode || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
  function applyMode(dark = isDark()) {
    document.documentElement.dataset.mode = dark ? 'dark' : 'light';
    for (const b of document.querySelectorAll('.mode')) b.textContent = dark ? 'Light mode' : 'Dark mode';
  }
  const soundBtn = () => {
    const label = () => store.settings().sound === false ? 'Sound off' : 'Sound on';
    return btn(label(), e => { store.setSettings({ sound: store.settings().sound === false }); e.target.textContent = label(); OL.sound('good'); }, 'quiet');
  };
  const gamesBtn = () => {
    const label = () => gamesOn() ? 'Minigames on' : 'Minigames off';
    return btn(label(), e => { store.setSettings({ games: !gamesOn() }); e.target.textContent = label(); }, 'quiet');
  };
  const scenesOn = () => store.settings().scenes !== false;
  const scenesBtn = () => {
    const label = () => scenesOn() ? 'Cutscenes on' : 'Cutscenes off';
    return btn(label(), e => { store.setSettings({ scenes: !scenesOn() }); e.target.textContent = label(); }, 'quiet');
  };
  function modeBtn() {
    const dark = document.documentElement.dataset.mode === 'dark';
    return btn(dark ? 'Light mode' : 'Dark mode', () => {
      const next = document.documentElement.dataset.mode !== 'dark';
      store.setSettings({ mode: next ? 'dark' : 'light' });
      applyMode(next);
    }, 'mode quiet');
  }

  // ---------- saves ----------
  function showHome(message) {
    life = null;
    comic(false);
    store.setSettings({ slot: 0 });
    document.documentElement.dataset.stage = 'baby';
    screen('home',
      h('header', { class: 'cover title' }, OL.scene('home'),
        h('h1', {}, 'Origin Life'),
        h('p', {}, 'One tap, one year. Try to make it a good one.'),
        h('div', { class: 'faces' }, [1, 9, 17, 34, 55, 80].map(age => OL.portrait({ look: 162373, age, mood: age === 17 ? 20 : 80, mask: age === 34 ? 'hero' : '' })))),
      message && h('p', { class: 'notice', role: 'status' }, message),
      h('ul', { class: 'slots' }, store.slots.map(slotRow)),
      h('footer', {}, btn([OL.icon('cup'), `Trophies: ${OL.trophies.filter(t => t.id in store.trophies()).length} of ${OL.trophies.length}`], showTrophies, 'cups'), h('div', { class: 'row settings' }, modeBtn(), soundBtn(), gamesBtn(), scenesBtn())));
  }

  function slotRow(n) {
    const { life: saved, damaged } = store.load(n);
    if (damaged) {
      return h('li', { class: 'slot' },
        h('p', {}, `Slot ${n} can't be read. Nothing has been deleted.`),
        h('div', { class: 'row' },
          btn('Copy raw data', e => copy(damaged, e.target), 'quiet'),
          sureBtn('Delete', 'Tap again to delete', () => { store.remove(n); showHome(); })));
    }
    if (!saved) {
      return h('li', { class: 'slot empty' },
        btn(['Start a new life', h('small', {}, `Slot ${n}`)], () => showCreate(n), 'open'),
        btn('Load a backup', () => backupSheet(n), 'quiet'));
    }
    return h('li', { class: 'slot', 'data-stage': stage(saved.age) },
      btn([OL.portrait(OL.lookNow(saved)), h('span', {}, `${saved.name} ${saved.last}`,
        h('small', {}, saved.alive ? `Age ${saved.age}, ${saved.country}` : `Died at ${saved.age}. See how it went.`))], () => play(n, saved), 'open'),
      h('div', { class: 'row' },
        btn('Backup', () => backupSheet(n, saved), 'quiet'),
        sureBtn('Delete', 'Tap again to delete', () => { store.remove(n); showHome(); })));
  }

  async function copy(text, button) {
    try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; }
    catch { button.textContent = 'Copy failed'; }
  }

  function backupSheet(n, saved) {
    const box = h('textarea', { id: 'backup-text', rows: 5, spellcheck: 'false', readonly: !!saved, value: saved ? store.encode(saved) : '' });
    if (saved) {
      const file = new Blob([box.value], { type: 'application/json' });
      const url = URL.createObjectURL(file);
      return sheet('Back up this life', [
        h('p', {}, 'Phones sometimes clear stored data. Keep this file or text somewhere safe.'),
        h('a', { class: 'button main', href: url, download: `origin-life-${saved.name}.json` }, 'Download file'),
        btn('Copy as text', e => copy(box.value, e.target)),
        h('label', { for: 'backup-text' }, 'Backup text'), box,
      ], () => URL.revokeObjectURL(url));
    }
    const error = h('p', { class: 'notice', role: 'alert', hidden: true });
    const load = text => {
      const found = store.decode(text);
      if (found && store.save(n, found)) { s.close(); return showHome(`${found.name}'s life is back in slot ${n}.`); }
      error.hidden = false;
      error.textContent = found ? 'There is no room to save this on your device.' : 'That is not an Origin Life backup. Check that you copied all of it.';
    };
    const s = sheet('Load a backup', [
      h('label', { for: 'backup-file' }, 'Choose a backup file'),
      h('input', { type: 'file', id: 'backup-file', accept: '.json,application/json', onchange: async e => e.target.files[0] && load(await e.target.files[0].text()) }),
      h('label', { for: 'backup-text' }, 'Or paste the backup text'), box, error,
      btn('Load pasted text', () => load(box.value), 'main'),
    ]);
    return s;
  }

  function sheet(title, body, onclose) {
    const d = h('dialog', { 'aria-label': title, onclose: () => { d.remove(); if (onclose) onclose(); }, onclick: e => e.target === d && d.close() },
      h('div', { class: 'sheet' }, h('h2', { tabindex: -1, autofocus: true }, title), body, btn('Close', () => d.close(), 'quiet')));
    document.body.append(d);
    d.showModal();
    return d;
  }

  // ---------- creating a life ----------
  function showCreate(n, setup = OL.randomSetup()) {
    comic(false);
    setup.powers = store.settings().powers || 'random';
    document.documentElement.dataset.stage = 'baby';
    const options = (map) => Object.entries(map);
    const select = (id, label, choices, then) => h('div', { class: 'field' }, h('label', { for: id }, label),
      h('select', { id, value: undefined, onchange: e => { setup[id] = typeof setup[id] === 'number' ? Number(e.target.value) : e.target.value; if (then) then(); } },
        choices.map(([value, text]) => h('option', { value, selected: String(setup[id]) === String(value) }, text))));
    const text = (id, label) => h('div', { class: 'field' }, h('label', { for: id }, label),
      h('input', { id, value: setup[id], maxlength: 24, autocomplete: 'off', oninput: e => { setup[id] = e.target.value; } }));
    const newName = () => {
      setup.name = OL.firstName(setup.country, setup.gender);
      setup.last = OL.pick(OL.countries[setup.country].last);
      document.getElementById('name').value = setup.name;
      document.getElementById('last').value = setup.last;
    };
    const names = Object.keys(OL.countries).map(c => [c, c]);
    const faces = h('div', { class: 'faces' });
    const drawFaces = () => faces.replaceChildren(...[1, 12, 30, 72].map(age => OL.portrait({ look: setup.look, age, mood: 80 })));
    drawFaces();
    screen('create',
      h('header', { class: 'bar' }, btn('Back', () => showHome(), 'quiet'), h('h1', {}, 'New life'),
        btn('Shuffle', () => showCreate(n), 'quiet')),
      h('form', { id: 'new-life', onsubmit: e => { e.preventDefault(); begin(n, setup); } },
        h('div', { class: 'preview' }, faces, h('div', {}, h('p', {}, 'Dealt at random. Change anything you like.'), btn('New face', () => { setup.look = OL.int(0, 999999); drawFaces(); }, '', { id: 'reface' }))),
        h('div', { class: 'grid' },
          text('name', 'First name'), text('last', 'Last name'),
          select('country', 'Country', names, newName), select('gender', 'Gender', options(OL.GENDERS), newName),
          select('parents', 'Parents', [[2, 'Two'], [1, 'One']]), select('siblings', 'Older siblings', [[0, 'None'], [1, 'One'], [2, 'Two'], [3, 'Three']])),
        select('powers', 'Superpowers', [['never', 'Never'], ['random', 'Random (a small chance)'], ['always', 'Always']], () => store.setSettings({ powers: setup.powers })),
        select('family', 'Family', Object.keys(OL.families).map(f => [f, f])),
        h('h2', {}, 'Starting stats'),
        OL.STATS.map(s => {
          const out = h('output', { for: s }, setup.stats[s]);
          return h('div', { class: 'slider' }, h('label', { for: s }, cap(s)), out,
            h('input', { type: 'range', id: s, min: s === 'health' ? 20 : 0, max: 100, value: setup.stats[s], class: s, oninput: e => { setup.stats[s] = Number(e.target.value); out.textContent = e.target.value; } }));
        })),
      h('footer', { class: 'dock' }, h('button', { class: 'main huge', form: 'new-life' }, 'Be born')));
    // range inputs clamp to 0-100 before max is known, so set the value once they are complete
    for (const s of OL.STATS) document.getElementById(s).value = setup.stats[s];
    scrollTo(0, 0);
  }

  function begin(n, setup) {
    const { country, gender } = setup;
    play(n, OL.newLife({ ...setup, name: setup.name.trim() || OL.firstName(country, gender), last: setup.last.trim() || OL.pick(OL.countries[country].last) }));
    save();
    reveal(scenesOn() && { id: 'birth', life }, () => OL.sound('year'));
  }

  // ---------- playing ----------
  function play(n, loaded) {
    slot = n;
    life = loaded;
    mark = OL.mark(life);
    shown = null;
    store.setSettings({ slot: n });
    render();
  }

  // The dock swaps its buttons in place, so a fast double tap must not pick an answer unseen.
  let dockReady = 0;
  // action gives back the sound to play, or false if nothing happened.
  const guarded = action => () => {
    if (performance.now() < dockReady) return;
    const sound = action();
    if (sound !== false) settle(sound);
  };
  let mark = null; // what mattered in this life before the last action, so big moments can be noticed
  // did: the id of the menu action, if it was one.
  function settle(sound, did) {
    save();
    const cue = OL.cue(mark, life, did);
    mark = OL.mark(life);
    reveal(scenesOn() && cue, sound);
  }
  // Plays the cutscene if there is one, then shows what is new. Without one there is only the sound.
  function reveal(cue, sound) {
    const show = () => { render(); dockReady = performance.now() + 350; };
    if (cue) return OL.cutscene(cue, show);
    show();
    if (sound) sound();
  }
  const zap = () => OL.sound('power');
  const newYear = () => OL.sound(life.alive ? 'year' : 'end');
  // The sound of the newest thing in the log.
  function hear() {
    if (!life.alive) return OL.sound('end');
    const l = life.log.at(-1).lines.at(-1);
    const sum = Object.entries((l && l.fx) || {}).reduce((n, [k, v]) => n + (k === 'money' || k === 'value' ? Math.sign(v) * 4 : ['heat', 'parole', 'kill', 'kills'].includes(k) ? -v : v), 0);
    OL.sound(sum > 3 ? 'good' : sum < -3 ? 'bad' : 'tap');
  }
  let shown = null; // the stats on screen before this render, so bars can move and changes can show
  // Shows which habits the last thing you did has fed.
  let habit = '';
  function watchHabits(action) {
    const before = Object.fromEntries(OL.becoming(life).map(b => [b.name, b.part]));
    const done = action();
    habit = OL.becoming(life).filter(b => b.part > (before[b.name] || 0)).slice(0, 2).map(b => `${b.name} ${b.part}%`).join(', ');
    return done;
  }
  function choose(i, c) {
    playFor(c.play, c.label, result => {
      if (!watchHabits(() => OL.choose(life, i, result))) return;
      settle(c.power || (result && result.power) ? zap : hear);
    });
    return false;
  }

  function fxChips(fx) {
    return h('p', { class: 'fx' }, Object.entries(fx || {}).map(([s, n]) =>
      h('span', { class: (['parole', 'heat', 'kill', 'kills'].includes(s) ? n < 0 : n > 0) ? 'up' : 'down' }, ['money', 'value'].includes(s) ? `${s === 'value' ? 'Company ' : ''}${n > 0 ? '+' : '−'}${cash(Math.abs(n))}` : `${{ heat: 'Police attention', parole: 'Sentence', secret: 'Secret identity', rep: 'Reputation', training: 'Power level', kill: 'Lives taken', kills: 'Lives taken', men: 'Henchmen', lands: 'Places ruled', machine: 'Machine parts', younger: 'Years off your body' }[s] || cap(s)} ${n > 0 ? '+' : '−'}${Math.abs(n)}`)));
  }

  function logLine(l) {
    const chips = l.fx && Object.keys(l.fx).length ? fxChips(l.fx) : null;
    if (l.k !== 'event' && l.k !== 'act') return h('div', { class: `line ${l.k}` }, h('p', {}, l.t), chips);
    return h('div', { class: `line ${l.k}` }, l.t && h('p', {}, l.t), h('p', { class: 'picked' }, l.c), h('p', {}, l.r), chips);
  }

  function render() {
    if (!life.alive) return showEnd();
    const now = OL.pending(life);
    const s = stage(life.age);
    const old = shown || life.stats;
    shown = { ...life.stats, age: life.age, money: life.money };
    const swing = life.stats.happiness + life.stats.health - old.happiness - old.health;
    comic(life.power);
    document.documentElement.dataset.stage = s;
    const who = now && OL.person(life, now.who);
    const log = h('main', { class: `log${old.age === life.age ? '' : ' new-year'}`, 'aria-label': 'Life log' }, life.log.map(y =>
      h('section', { 'data-stage': stage(y.age) }, h('h2', {}, y.age === 0 ? 'Born' : `Age ${y.age}`,
        y.net ? h('small', { class: y.net > 0 ? 'up' : 'down' }, `${y.net > 0 ? '+' : '−'}${cash(Math.abs(y.net))}`) : null), y.lines.map(logLine))));
    const card = now && h('div', { class: `card${who ? ' with' : ''}`, 'aria-live': 'polite' }, life.match && scoreboard(), who && h('div', { class: 'speaker' }, face(who), h('small', {}, who.name)), now.comic && life.power && h('b', { class: 'burst', 'aria-hidden': 'true' }, OL.powers[life.power.id].sound), h('p', {}, now.text));
    if (habit && log.lastElementChild) log.lastElementChild.append(h('p', { class: 'habit' }, `Becoming: ${habit}`));
    habit = '';
    if (card) log.lastElementChild.append(card);

    screen(`game${now ? ' asking' : ''}${life.match ? ' in-match' : ''}`,
      h('header', { class: 'top' }, OL.scene(OL.place(life)),
        h('div', { class: 'who' },
          h('button', { type: 'button', class: `me${swing > 7 ? ' joy' : swing < -7 ? ' ouch' : ''}`, onclick: showLife, 'aria-label': `${life.name} ${life.last}, age ${life.age}. My life and saves` }, OL.portrait(OL.lookNow(life)),
            h('span', {}, h('strong', {}, `${life.name} ${life.last}`), h('small', {}, `Age ${life.age}. My life ›`))),
          h('strong', { class: `money${old.money === undefined || old.money === life.money ? '' : life.money > old.money ? ' more' : ' less'}` }, cash(life.money), life.debt > 0 && h('small', {}, `Owes ${cash(life.debt)}`))),
        h('dl', { class: 'stats' }, OL.STATS.map(k => h('div', { class: `stat ${k}` },
          h('dt', {}, cap(k)), h('dd', {}, life.stats[k] !== old[k] && h('span', { class: `change ${life.stats[k] > old[k] ? 'up' : 'down'}`, 'aria-hidden': 'true' }, `${life.stats[k] > old[k] ? '+' : '−'}${Math.abs(life.stats[k] - old[k])}`), life.stats[k]),
          h('i', { style: `--v:${life.stats[k]}%;--from:${old[k]}%`, 'aria-hidden': 'true' })))),
        life.power && h('div', { class: 'powerbar' },
          h('strong', {}, life.power.alias || OL.powers[life.power.id].name), h('span', {}, `Level ${life.power.level}`),
          h('span', {}, life.power.exposed ? 'Identity exposed' : `Secret identity ${life.power.secret}`),
          h('i', { style: `--v:${life.power.exposed ? 0 : life.power.secret}%`, 'aria-hidden': 'true' })),
        life.heat >= 10 && !life.prison && !OL.untouchable(life) && h('div', { class: 'heatbar' }, h('span', {}, life.heat > 60 ? 'Police closing in' : life.heat > 25 ? 'Police looking for you' : 'Police curious'), h('i', { style: `--v:${life.heat}%`, 'aria-hidden': 'true' }), h('b', {}, life.heat))),
      saveFailed && h('p', { class: 'notice', role: 'alert' }, 'This year could not be saved. Your device may be full or blocking storage.'),
      log,
      h('footer', { class: `dock${now && now.choices.length > 4 ? ' many' : ''}` }, now
        ? [...now.choices.map((c, i) => btn([c.label, choiceNote(c)], guarded(() => choose(i, c)), `choice${c.power ? ' super' : ''}`, { disabled: c.locked })), takeBack()]
        : [h('div', { class: 'row' }, takeBack(), btn('Next Year', guarded(() => { OL.nextYear(life); return newYear; }), 'main huge', { id: 'next' }),
            life.power && btn('Powers', () => openMenu('powers', 'Powers'), 'power')),
          h('nav', { class: 'row' }, OL.tabs(life).filter(([tab]) => tab !== 'powers').map(([tab, name]) => btn([OL.icon(tab), h('span', {}, name)], () => openMenu(tab, name), 'tab')))]));
    // Show the newest lines. A long question starts at its first line instead.
    log.scrollTop = card ? card.offsetTop - 8 : log.scrollHeight;
    announce();
  }

  // For masters of time: takes back the last thing you did. If nothing has happened yet this year, that is the year itself.
  function takeBack() {
    const last = life.undo.at(-1);
    const [year] = OL.destinations(life);
    if (!last && year === undefined) return null;
    const what = last ? `Undo: ${last.what}` : `Undo the whole year, back to ${year}`;
    return btn([OL.icon('undo'), h('span', {}, last ? 'Undo' : 'Undo year')], guarded(() => { return (last ? OL.undo(life) : OL.travel(life, year)) && zap; }), 'undo', { 'aria-label': what, title: what });
  }

  function choiceNote(c) {
    const cost = c.cost > 0 && (c.locked ? `Costs ${cash(c.cost)}, you can't afford it` : `Costs ${cash(c.cost)}`);
    const bits = [cost, c.hint, c.play && gamesOn() && 'Minigame'].filter(Boolean);
    return bits.length > 0 && h('small', {}, bits.join(' · '));
  }

  function scoreboard() {
    const m = life.match;
    const open = life.career.open;
    return h('div', { class: 'score-row' },
      h('div', {}, OL.portrait(OL.lookNow(life)), h('b', {}, m.us), h('small', {}, life.name)),
      h('span', {}, m.final ? 'Title match' : open ? 'Open League' : OL.sportOf(life).name, h('small', {}, `Moment ${m.round} of 4`)),
      h('div', {}, OL.portrait({ look: OL.faceOf({ name: m.foe, id: 0 }), age: 30, mood: m.them > m.us ? 90 : 20, mask: open ? 'villain' : '' }), h('b', {}, m.them), h('small', {}, m.foe)),
      life.power && !open && h('p', { class: 'refs' }, h('small', {}, `Referees' suspicion ${Math.min(100, life.career.sus + m.sus)}`), h('i', { style: `--v:${Math.min(100, life.career.sus + m.sus)}%` })));
  }

  // A sheet of groups. Folded groups are one button that opens its own page.
  function openMenu(tab, name) {
    const d = sheet(name, h('div', { class: 'menu' }));
    const body = d.querySelector('.menu');
    const heading = d.querySelector('h2');
    const go = item => {
      d.close();
      playFor(item.play, item.label, result => {
        if (!watchHabits(() => OL.act(life, tab, item.id, result))) return render();
        settle(result && result.power ? zap : hear, item.id);
      });
    };
    const items = g => g.items.map(i => i.sure && !i.locked ? sureBtn(i.label, `Tap again to ${i.label.toLowerCase()}`, () => go(i), 'item', i.note) : btn([i.label, itemNote(i)], () => go(i), 'item', { disabled: !!i.locked }));
    const itemNote = i => { const bits = i.locked ? [i.locked] : [i.note, i.play && gamesOn() && 'Minigame'].filter(Boolean); return bits.length > 0 && h('small', {}, bits.join(' · ')); };
    const mood = p => p.role === 'pet' ? '' : p.bond >= 80 ? 'Adores you' : p.bond >= 60 ? 'Is close to you' : p.bond >= 40 ? 'Gets on with you' : p.bond >= 20 ? 'Has gone a little cold' : 'Can hardly look at you';
    const about = g => g.person && [h('div', { class: 'about' }, face(g.person), h('div', {}, h('b', {}, g.note), mood(g.person) && h('p', {}, `${mood(g.person)}.`), g.person.taught > 0 && h('small', {}, `You have taught ${g.person.name} ${g.person.taught} ${g.person.taught === 1 ? 'thing' : 'things'}`))),
      (g.person.mem || []).length > 0 && h('div', { class: 'memories' }, h('h3', {}, `What ${g.person.name} remembers`), h('ul', {}, g.person.mem.slice().reverse().map(m => h('li', { class: m.v > 0 ? 'fond' : 'sore' }, h('b', {}, `Age ${m.age}`), m.t))))];
    const track = g => g.track && h('ol', { class: 'track', 'aria-label': 'Progress' }, g.track.map((t, i) => h('li', { class: t.done ? 'done' : '' }, h('b', {}, i + 1), h('span', {}, t.name, t.done && h('small', {}, g.trackDone)))));
    const facts = g => g.facts && g.facts.length > 0 && h('dl', { class: 'facts' }, g.facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));
    const bond = g => g.bond !== undefined && h('span', { class: 'bond' }, h('i', { style: `--v:${g.bond}%` }), h('small', {}, `Bond ${g.bond}`));
    const show = open => {
      const groups = OL.menu(life, tab);
      heading.textContent = open ? open.title : name;
      body.replaceChildren(...real(open
        ? [btn('‹ Back', () => show(), 'quiet back'), about(open) || (open.note && h('p', { class: 'hint' }, open.note)), open.intro && h('p', {}, open.intro), track(open), facts(open), items(open)]
        : [groups.map(g => g.fold
          ? btn([g.person && face(g.person), h('span', {}, g.title, g.note && h('small', {}, g.note)), bond(g) || '›'], () => show(g), 'fold')
          : h('section', {}, g.title !== name && h('h3', {}, g.title), g.intro && h('p', {}, g.intro), facts(g), items(g))),
        tab === 'people' && remembered()]));
      heading.focus();
      d.scrollTop = 0;
    };
    show();
  }

  function remembered() {
    const gone = life.people.filter(p => !p.alive && (p.killed || !OL.victims[p.role]));
    return gone.length > 0 && h('section', {}, h('h3', {}, 'Remembered'), h('ul', { class: 'people' },
      gone.map(p => h('li', {}, face(p), h('span', {}, p.name, h('small', {}, `${cap(OL.roleLabel(p))}, ${p.killed ? 'murdered by you' : 'died'} at ${p.age}`))))));
  }

  const momentList = l => h('ul', { class: 'moments' }, l.moments.map(m => h('li', {}, h('b', {}, m.age), m.t)));

  function showLife() {
    const dream = g => { const d = OL.goals[g.id]; return h('li', { class: g.done ? 'done' : '' }, h('b', {}, d.name), h('small', {}, g.done ? `Came true at ${g.done}` : d.show ? d.show(life) : 'Not yet')); };
    sheet('My life', [
      h('div', { class: 'about big' }, OL.portrait(OL.lookNow(life)), rings(life.rings, `${life.rings.length} rings, one for each year of life so far`)),
      h('p', { class: 'hint' }, 'One ring a year. Warmer rings are happier years.'),
      h('h3', {}, 'Life dreams'),
      life.goals.length ? h('ul', { class: 'dreams' }, life.goals.map(dream)) : h('p', {}, 'You choose your first one at 7.'),
      h('h3', {}, `Who you are becoming (${life.traits.length} of ${OL.MAX_TRAITS})`),
      life.traits.length > 0 && h('ul', { class: 'traits' }, life.traits.map(t => h('li', {}, h('b', {}, OL.traits[t].name), OL.traits[t].text))),
      becoming(),
      h('p', {}, `Born in ${life.country} to a family of ${life.family.toLowerCase()}. Generation ${life.gen}.`),
      life.younger > 0 && h('p', {}, `Your body is ${OL.bodyAge(life)}. The rest of you is ${life.age}.`),
      life.kills > 0 && h('p', {}, `Lives taken: ${life.kills}.`),
      life.degrees.length > 0 && h('p', {}, `Degrees: ${life.degrees.map(d => OL.courses[d].name).join(', ')}.`),
      h('h3', {}, 'Big moments'),
      life.moments.length ? momentList(life) : h('p', {}, 'None yet. Give it time.'),
      life.ancestors.length > 0 && [h('h3', {}, 'Before you'), h('ul', { class: 'moments' },
        life.ancestors.map(a => h('li', {}, h('b', {}, a.score), `${a.name}, lived to ${a.age}. ${a.title}.`)))],
      h('div', { class: 'row settings' }, modeBtn(), soundBtn(), gamesBtn(), scenesBtn()),
      btn('Saves', () => { document.querySelector('dialog').close(); showHome(); }),
    ]);
  }

  // The habits closest to turning into a trait.
  function becoming() {
    const next = OL.becoming(life).slice(0, 3);
    return next.length ? h('ul', { class: 'becoming' }, next.map(n => h('li', {}, h('span', {}, n.name), h('i', { style: `--v:${n.part}%`, 'aria-hidden': 'true' }), h('small', {}, `${n.part}%`)))) : !life.traits.length && h('p', {}, 'What you do again and again will decide this.');
  }

  function showEnd() {
    const { parts, score, title, ending } = OL.summary(life);
    comic(life.power);
    const heirs = OL.heirs(life);
    document.documentElement.dataset.stage = stage(life.age);
    screen('end',
      h('header', { class: 'cover' },
        h('div', { class: 'faces' }, [...new Set([2, 10, 17, 30, 50].filter(a => a < life.age - 3))].slice(-4).map(age => OL.portrait({ ...OL.lookNow(life), age, mood: life.rings[age] === undefined ? 60 : life.rings[age], mask: '', crown: false })), OL.portrait(OL.lookNow(life))),
        h('p', {}, `${life.name} ${life.last}, 0 to ${life.age}`),
        h('h1', {}, title),
        h('p', {}, `Died at ${life.age}, ${life.cause}.`),
        ending && h('p', { class: 'ending' }, ending),
        h('p', { class: 'score' }, `Score ${score}`)),
      saveFailed && h('p', { class: 'notice', role: 'alert' }, 'This could not be saved. Your device may be full or blocking storage.'),
      h('footer', { class: 'dock' },
        life.undo.length > 0 && btn(['Take it back', h('small', {}, `Undo: ${life.undo.at(-1).what}`)], guarded(() => OL.undo(life) && zap), 'main'),
        OL.destinations(life).length > 0 && btn(['Rewind one year', h('small', {}, 'Not today')], guarded(() => OL.travel(life, OL.destinations(life)[0]) && zap), 'main'),
        OL.destinations(life).length > 1 && btn('Go back further', () => {
          const d = sheet('Go back to', h('div', { class: 'ages' }, OL.destinations(life).map(age => btn(`Age ${age}`, () => { d.close(); OL.travel(life, age); settle(zap); }))));
        }),
        heirs.map(c => btn([`Continue as ${c.name}`, h('small', {}, `Your ${OL.roleLabel(c)}, age ${c.age}`)], guarded(() => {
          life = OL.continueAs(life, c.id);
        }), 'main')),
        // Starting over uses another slot when one is free, so this life is kept.
        btn('Start a new life', () => {
          const free = store.slots.find(n => { const s = store.load(n); return !s.life && !s.damaged; });
          if (free) showCreate(free); else showHome('All slots are full. Delete one to start a new life.');
        }, heirs.length ? '' : 'main'),
        btn('Saves', () => showHome(), 'quiet')),
      h('section', {}, h('h2', {}, 'How the score adds up'),
        h('table', {}, h('tbody', {}, parts.map(([name, n]) => h('tr', {}, h('th', { scope: 'row' }, name), h('td', {}, n)))))),
      life.goals.length > 0 && h('section', {}, h('h2', {}, 'Life dreams'), h('ul', { class: 'dreams' }, life.goals.map(g => h('li', { class: g.done ? 'done' : '' }, h('b', {}, OL.goals[g.id].name), h('small', {}, g.done ? `Came true at ${g.done}` : 'Never quite happened'))))),
      h('section', {}, h('h2', {}, 'Year by year'), rings(life.rings, `${life.rings.length} rings, one for each year lived`), h('p', { class: 'hint' }, 'Warmer rings were happier years.')),
      life.moments.length > 0 && h('section', {}, h('h2', {}, 'Big moments'), momentList(life)),
      h('details', {}, h('summary', {}, 'Read the whole life'),
        life.log.map(y => h('section', {}, h('h3', {}, `Age ${y.age}`), y.lines.map(logLine)))));
    scrollTo(0, 0);
    announce();
  }

  // ---------- start ----------
  applyMode();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyMode());
  const resume = store.settings().slot;
  const saved = store.slots.includes(resume) && store.load(resume).life;
  if (saved) play(resume, saved); else showHome();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline install is optional, the game still runs */ });
  }
})();
