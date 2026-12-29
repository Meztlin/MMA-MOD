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
  const save = () => { saveFailed = !store.save(slot, life); };

  // ---------- light and dark ----------
  const isDark = () => (store.settings().mode || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
  function applyMode(dark = isDark()) {
    document.documentElement.dataset.mode = dark ? 'dark' : 'light';
    for (const b of document.querySelectorAll('.mode')) b.textContent = dark ? 'Light mode' : 'Dark mode';
  }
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
      h('header', { class: 'cover' },
        rings([90, 70, 30, 50, 75, 95, 60, 40, 85]),
        h('h1', {}, 'Origin Life'),
        h('p', {}, 'One tap, one year. Try to make it a good one.')),
      message && h('p', { class: 'notice', role: 'status' }, message),
      h('ul', { class: 'slots' }, store.slots.map(slotRow)),
      h('footer', { class: 'row' }, modeBtn()));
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
      btn([rings(saved.rings), h('span', {}, `${saved.name} ${saved.last}`,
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
    screen('create',
      h('header', { class: 'bar' }, btn('Back', () => showHome(), 'quiet'), h('h1', {}, 'New life'),
        btn('Shuffle', () => showCreate(n), 'quiet')),
      h('form', { id: 'new-life', onsubmit: e => { e.preventDefault(); begin(n, setup); } },
        h('p', {}, 'Dealt at random. Change anything you like.'),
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
    render();
  }

  // ---------- playing ----------
  function play(n, loaded) {
    slot = n;
    life = loaded;
    store.setSettings({ slot: n });
    render();
  }

  // The dock swaps its buttons in place, so a fast double tap must not pick an answer unseen.
  let dockReady = 0;
  const guarded = action => () => {
    if (performance.now() < dockReady) return;
    if (action() === false) return;
    save();
    render();
    dockReady = performance.now() + 350;
  };

  function fxChips(fx) {
    return h('p', { class: 'fx' }, Object.entries(fx || {}).map(([s, n]) =>
      h('span', { class: (['parole', 'heat'].includes(s) ? n < 0 : n > 0) ? 'up' : 'down' }, ['money', 'value'].includes(s) ? `${s === 'value' ? 'Company ' : ''}${n > 0 ? '+' : '−'}${cash(Math.abs(n))}` : `${{ heat: 'Police attention', parole: 'Sentence', secret: 'Secret identity', rep: 'Reputation', training: 'Power level' }[s] || cap(s)} ${n > 0 ? '+' : '−'}${Math.abs(n)}`)));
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
    comic(life.power);
    document.documentElement.dataset.stage = s;
    const log = h('main', { class: 'log', 'aria-label': 'Life log' }, life.log.map(y =>
      h('section', { 'data-stage': stage(y.age) }, h('h2', {}, y.age === 0 ? 'Born' : `Age ${y.age}`,
        y.net ? h('small', { class: y.net > 0 ? 'up' : 'down' }, `${y.net > 0 ? '+' : '−'}${cash(Math.abs(y.net))}`) : null), y.lines.map(logLine))));
    const card = now && h('div', { class: 'card', 'aria-live': 'polite' }, now.comic && life.power && h('b', { class: 'burst', 'aria-hidden': 'true' }, OL.powers[life.power.id].sound), h('p', {}, now.text));
    if (card) log.lastElementChild.append(card);

    screen('game',
      h('header', { class: 'top' },
        h('div', { class: 'who' },
          h('button', { type: 'button', class: 'me', onclick: showLife, 'aria-label': `${life.name} ${life.last}, age ${life.age}. My life and saves` }, rings(life.rings),
            h('span', {}, h('strong', {}, `${life.name} ${life.last}`), h('small', {}, `Age ${life.age}. My life ›`))),
          h('strong', { class: 'money' }, cash(life.money), life.debt > 0 && h('small', {}, `Owes ${cash(life.debt)}`))),
        h('dl', { class: 'stats' }, OL.STATS.map(k => h('div', { class: `stat ${k}` },
          h('dt', {}, cap(k)), h('dd', {}, life.stats[k]),
          h('i', { style: `--v:${life.stats[k]}%`, 'aria-hidden': 'true' })))),
        life.power && h('div', { class: 'powerbar' },
          h('strong', {}, life.power.alias || OL.powers[life.power.id].name), h('span', {}, `Level ${life.power.level}`),
          h('span', {}, life.power.exposed ? 'Identity exposed' : `Secret identity ${life.power.secret}`),
          h('i', { style: `--v:${life.power.exposed ? 0 : life.power.secret}%`, 'aria-hidden': 'true' }))),
      saveFailed && h('p', { class: 'notice', role: 'alert' }, 'This year could not be saved. Your device may be full or blocking storage.'),
      log,
      h('footer', { class: 'dock' }, now
        ? now.choices.map((c, i) => btn([c.label, c.cost > 0 && h('small', {}, c.locked ? `Costs ${cash(c.cost)}, you can't afford it` : `Costs ${cash(c.cost)}`)],
          guarded(() => OL.choose(life, i)), 'choice', { disabled: c.locked }))
        : [h('div', { class: 'row' }, btn('Next Year', guarded(() => OL.nextYear(life)), 'main huge', { id: 'next' }),
            life.power && btn('Powers', () => openMenu('powers', 'Powers'), 'power')),
          h('nav', { class: 'row' }, OL.tabs(life).filter(([tab]) => tab !== 'powers').map(([tab, name]) => btn(name, () => openMenu(tab, name), 'tab')))]));
    // Show the newest lines. A long question starts at its first line instead.
    log.scrollTop = card ? card.offsetTop - 8 : log.scrollHeight;
  }

  // A sheet of groups. Folded groups are one button that opens its own page.
  function openMenu(tab, name) {
    const d = sheet(name, h('div', { class: 'menu' }));
    const body = d.querySelector('.menu');
    const heading = d.querySelector('h2');
    const go = item => {
      if (!OL.act(life, tab, item.id)) return;
      save();
      d.close();
      render();
      dockReady = performance.now() + 350;
    };
    const items = g => g.items.map(i => i.sure && !i.locked ? sureBtn(i.label, `Tap again to ${i.label.toLowerCase()}`, () => go(i), 'item', i.note) : btn([i.label, (i.locked || i.note) && h('small', {}, i.locked || i.note)], () => go(i), 'item', { disabled: !!i.locked }));
    const facts = g => g.facts && g.facts.length > 0 && h('dl', { class: 'facts' }, g.facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));
    const bond = g => g.bond !== undefined && h('span', { class: 'bond' }, h('i', { style: `--v:${g.bond}%` }), h('small', {}, `Bond ${g.bond}`));
    const show = open => {
      const groups = OL.menu(life, tab);
      heading.textContent = open ? open.title : name;
      body.replaceChildren(...real(open
        ? [btn('‹ Back', () => show(), 'quiet back'), open.note && h('p', { class: 'hint' }, open.note), open.intro && h('p', {}, open.intro), facts(open), items(open)]
        : [groups.map(g => g.fold
          ? btn([h('span', {}, g.title, g.note && h('small', {}, g.note)), bond(g) || '›'], () => show(g), 'fold')
          : h('section', {}, g.title !== name && h('h3', {}, g.title), g.intro && h('p', {}, g.intro), facts(g), items(g))),
        tab === 'people' && remembered()]));
      heading.focus();
      d.scrollTop = 0;
    };
    show();
  }

  function remembered() {
    const gone = life.people.filter(p => !p.alive);
    return gone.length > 0 && h('section', {}, h('h3', {}, 'Remembered'), h('ul', { class: 'people' },
      gone.map(p => h('li', {}, p.name, h('small', {}, `${cap(OL.roleLabel(p))}, died at ${p.age}`)))));
  }

  const momentList = l => h('ul', { class: 'moments' }, l.moments.map(m => h('li', {}, h('b', {}, m.age), m.t)));

  function showLife() {
    sheet('My life', [
      rings(life.rings, `${life.rings.length} rings, one for each year of life so far`),
      h('p', { class: 'hint' }, 'One ring a year. Warmer rings are happier years.'),
      h('p', {}, `Born in ${life.country} to a family of ${life.family.toLowerCase()}. Generation ${life.gen}.`),
      life.degrees.length > 0 && h('p', {}, `Degrees: ${life.degrees.map(d => OL.courses[d].name).join(', ')}.`),
      h('h3', {}, 'Big moments'),
      life.moments.length ? momentList(life) : h('p', {}, 'None yet. Give it time.'),
      life.ancestors.length > 0 && [h('h3', {}, 'Before you'), h('ul', { class: 'moments' },
        life.ancestors.map(a => h('li', {}, h('b', {}, a.score), `${a.name}, lived to ${a.age}. ${a.title}.`)))],
      h('div', { class: 'row' }, modeBtn(), btn('Saves', () => { document.querySelector('dialog').close(); showHome(); }, 'quiet')),
    ]);
  }

  function showEnd() {
    const { parts, score, title, ending } = OL.summary(life);
    comic(life.power);
    const heirs = OL.heirs(life);
    document.documentElement.dataset.stage = stage(life.age);
    screen('end',
      h('header', { class: 'cover' },
        rings(life.rings, `${life.rings.length} rings, one for each year lived`),
        h('p', {}, `${life.name} ${life.last}, 0 to ${life.age}`),
        h('h1', {}, title),
        h('p', {}, `Died at ${life.age}, ${life.cause}.`),
        ending && h('p', { class: 'ending' }, ending),
        h('p', { class: 'score' }, `Score ${score}`)),
      saveFailed && h('p', { class: 'notice', role: 'alert' }, 'This could not be saved. Your device may be full or blocking storage.'),
      h('footer', { class: 'dock' },
        !OL.rewindWait(life) && btn(['Rewind one year', h('small', {}, 'Not today')], guarded(() => OL.rewind(life)), 'main'),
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
      life.moments.length > 0 && h('section', {}, h('h2', {}, 'Big moments'), momentList(life)),
      h('details', {}, h('summary', {}, 'Read the whole life'),
        life.log.map(y => h('section', {}, h('h3', {}, `Age ${y.age}`), y.lines.map(logLine)))));
    scrollTo(0, 0);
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
