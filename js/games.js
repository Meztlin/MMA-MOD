// The minigames. OL.arcade(options, done) opens one full screen and calls done({ score: 0 to 1, power }) at the end,
// or done(null) when the player lets fate decide. Every game ends by itself, so nobody can get stuck in one.
(() => {
  const W = 320, H = 380;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pickOne = list => list[Math.floor(Math.random() * list.length)];
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const INK = '#1b2430', GOLD = '#ffd23d', RED = '#ff5a4f', GREEN = '#5fd38a', BLUE = '#5fb4ff', PALE = '#f4f7fa';
  const PADS = ['#ff5a4f', '#ffd23d', '#5fd38a', '#5fb4ff'];
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

  // ---------- drawing ----------
  const round = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); };
  const disc = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
  const text = (c, s, x, y, size, fill = PALE, align = 'center') => { c.fillStyle = fill; c.font = `800 ${size}px Gabarito, sans-serif`; c.textAlign = align; c.fillText(s, x, y); };
  const star = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };

  // A canvas game gets { ease, power, say, tone, end } and returns { update(dt), draw(ctx), down(x, y), up(), key(name), auto() }.
  // auto() returns the next good move, if there is one: it drives the demo behind the instructions, and the tests.
  // ease runs from 0 (hard) to about 1.3 (your best stat, plus a superpower).
  const GAMES = {
    timing(g) {
      const total = 4;
      let n = 0, t = rand(0, 3), left = 4.5, pause = 0, sum = 0, last = null;
      let zone = rand(0.25, 0.75);
      const half = () => 0.055 + 0.06 * g.ease - n * 0.006;
      const at = () => (Math.sin(t * (2.3 + n * 0.5 - g.ease * 0.5)) + 1) / 2;
      const settle = points => { sum += points; pause = 0.75; last = { p: at(), points }; g.say(points > 0.9 ? 'Perfect!' : points ? 'Good' : 'Missed', points > 0); };
      const hit = () => { if (pause || n >= total) return; const d = Math.abs(at() - zone); settle(d < half() * 0.4 ? 1 : d < half() ? 0.7 : 0); };
      return {
        update(dt) {
          if (pause) { pause -= dt; if (pause <= 0) { pause = 0; n++; left = 4.5; zone = rand(0.2, 0.8); last = null; if (n >= total) g.end(sum / total); } return; }
          t += dt; left -= dt;
          if (left <= 0) settle(0);
        },
        draw(c) {
          const x = v => 24 + v * (W - 48);
          text(c, `Shot ${Math.min(n + 1, total)} of ${total}`, W / 2, 60, 20);
          round(c, 24, 170, W - 48, 44, 10, '#ffffff24');
          round(c, x(zone - half()), 170, half() * 2 * (W - 48), 44, 6, GREEN);
          round(c, x(zone - half() * 0.4), 170, half() * 0.8 * (W - 48), 44, 4, GOLD);
          const p = last ? last.p : at();
          round(c, x(p) - 4, 156, 8, 72, 4, last ? last.points ? GOLD : RED : PALE);
          round(c, 24, 250, (W - 48) * clamp(left / 4.5), 6, 3, '#ffffff66');
          for (let i = 0; i < total; i++) disc(c, W / 2 - 45 + i * 30, 300, 8, i < n ? PALE : '#ffffff33');
        },
        down: hit, key: k => k === ' ' && hit(),
        auto: () => !pause && Math.abs(at() - zone) < half() * 0.7 && hit,
      };
    },

    safe(g) {
      const total = 7;
      let pins = 0, a = 0, dir = 1, lives = 3 + (g.power ? 1 : 0), idle = 0, gap = 2;
      const half = () => 0.15 + 0.13 * g.ease;
      const near = () => Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap)));
      const slip = msg => { lives--; g.say(msg, false); if (lives <= 0) g.end(pins / total); };
      const hit = () => {
        idle = 0;
        if (near() >= half()) return slip('Slipped');
        pins++; dir *= -1; g.say('Click', true);
        if (pins >= total) return g.end(1);
        gap = a + dir * rand(1.4, 4.2);
      };
      return {
        update(dt) { a += dir * dt * (2.3 + pins * 0.2 - g.ease * 0.45); idle += dt; if (idle > 6) { idle = 0; slip('Too slow'); } },
        draw(c) {
          text(c, `${total - pins} to go`, W / 2, 50, 20);
          disc(c, W / 2, 200, 112, '#ffffff1f'); disc(c, W / 2, 200, 84, INK);
          c.lineWidth = 26; c.strokeStyle = GREEN; c.beginPath(); c.arc(W / 2, 200, 98, gap - half(), gap + half()); c.stroke();
          c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = PALE; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * 30, 200 + Math.sin(a) * 30); c.lineTo(W / 2 + Math.cos(a) * 108, 200 + Math.sin(a) * 108); c.stroke();
          disc(c, W / 2, 200, 24, GOLD);
          for (let i = 0; i < lives; i++) disc(c, W / 2 - (lives - 1) * 13 + i * 26, 345, 8, RED);
        },
        down: hit, key: k => k === ' ' && hit(),
        auto: () => near() < half() * 0.8 && hit,
      };
    },

    rhythm(g) {
      const notes = [];
      const beat = 0.62 + (g.power ? 0.1 : 0);
      for (let i = 0, t = 1.6; i < 20; i++, t += beat * (i % 5 === 3 ? 0.5 : 1)) notes.push({ t, lane: Math.floor(Math.random() * 3), done: false });
      const window = 0.09 + 0.08 * g.ease, fall = 1.5, lineY = 300;
      let t = 0, got = 0, flash = [0, 0, 0];
      const tap = lane => {
        flash[lane] = 0.15;
        const n = notes.find(x => !x.done && x.lane === lane && Math.abs(x.t - t) < window * 1.5);
        if (!n) return g.say('', false);
        n.done = true;
        const clean = Math.abs(n.t - t) < window;
        got += clean ? 1 : 0.6;
        g.tone(`note${lane}`);
        g.say(clean ? 'Yes!' : 'Close', true, true);
      };
      return {
        update(dt) { t += dt; flash = flash.map(f => Math.max(0, f - dt)); if (t > notes.at(-1).t + 0.8) g.end(got / notes.length); },
        draw(c) {
          for (let l = 0; l < 3; l++) { round(c, 20 + l * 96, 20, 88, 340, 12, flash[l] ? '#ffffff3a' : '#ffffff14'); round(c, 20 + l * 96, lineY - 5, 88, 10, 5, PADS[l]); }
          for (const n of notes) { if (n.done) continue; const y = lineY - (n.t - t) / fall * 280; if (y > -20 && y < H) round(c, 30 + n.lane * 96, y - 13, 68, 26, 13, PADS[n.lane]); }
          text(c, `${Math.round(got)}`, W / 2, 345, 22);
        },
        auto() { const n = notes.find(x => !x.done && Math.abs(x.t - t) < 0.05); return n && (() => tap(n.lane)); },
        down: x => tap(clamp(Math.floor((x - 16) / 96), 0, 2)), key: k => ({ ArrowLeft: 0, ArrowDown: 1, ArrowUp: 1, ArrowRight: 2, 1: 0, 2: 1, 3: 2 })[k] !== undefined && tap({ ArrowLeft: 0, ArrowDown: 1, ArrowUp: 1, ArrowRight: 2, 1: 0, 2: 1, 3: 2 }[k]),
      };
    },

    memory(g) {
      const rounds = [3, 5, 6];
      let round_ = 0, seq = [], show = 0, clock = 0.5, turn = false, at = 0, lit = -1, litFor = 0, idle = 0, tries = g.power ? 1 : 0;
      const step = 0.62 + g.ease * 0.18;
      const deal = () => { seq = Array.from({ length: rounds[round_] }, () => Math.floor(Math.random() * 4)); show = 0; clock = 0.7; turn = false; at = 0; };
      deal();
      const wrong = msg => { if (tries) { tries--; g.say('Once more', false); show = 0; clock = 0.8; turn = false; at = 0; idle = 0; return; } g.say(msg, false); g.end((round_ + at / rounds[round_]) / rounds.length); };
      const tap = pad => {
        if (!turn) return;
        lit = pad; litFor = 0.2; idle = 0;
        g.tone(`note${pad}`);
        if (seq[at] !== pad) return wrong('Not that one');
        if (++at < seq.length) return;
        round_++;
        g.say('Got it', true);
        if (round_ >= rounds.length) return g.end(1);
        deal();
      };
      return {
        update(dt) {
          litFor = Math.max(0, litFor - dt); if (!litFor) lit = -1;
          if (turn) { idle += dt; if (idle > 7) wrong('Too slow'); return; }
          clock -= dt;
          if (clock > 0) return;
          if (show < seq.length) { lit = seq[show]; litFor = step * 0.6; g.tone(`note${lit}`); show++; clock = step; } else { turn = true; idle = 0; }
        },
        draw(c) {
          text(c, turn ? 'Your turn' : 'Watch', W / 2, 34, 22);
          for (let i = 0; i < 4; i++) { const x = 24 + (i % 2) * 140, y = 56 + Math.floor(i / 2) * 140; c.globalAlpha = lit === i ? 1 : 0.42; round(c, x, y, 132, 132, 22, PADS[i]); c.globalAlpha = 1; text(c, `${i + 1}`, x + 66, y + 76, 26, INK); }
          for (let i = 0; i < seq.length; i++) disc(c, W / 2 - (seq.length - 1) * 11 + i * 22, 356, 6, i < at ? GOLD : '#ffffff44');
        },
        auto: () => turn && idle > 0.45 && (() => tap(seq[at])),
        down(x, y) { if (y > 50 && y < 340) tap((x > W / 2 ? 1 : 0) + (y > 192 ? 2 : 0)); }, key: k => '1234'.includes(k) && k.length === 1 && tap(Number(k) - 1),
      };
    },

    dodge(g) {
      let lane = 1, x = 1, t = 0, next = 0.6, hits = 0, stars = 0, offered = 0, hurt = 0;
      const things = [], length = 13;
      const speed = () => 235 + t * 13 - g.ease * 55;
      const move = d => { lane = clamp(lane + d, 0, 2); g.tone('tap'); };
      const px = l => 64 + l * 96;
      return {
        update(dt) {
          t += dt; next -= dt; hurt = Math.max(0, hurt - dt); x += (lane - x) * Math.min(1, dt * 16);
          if (next <= 0 && t < length - 2) {
            const free = Math.floor(Math.random() * 3);
            const two = Math.random() < 0.35 + t * 0.02 - g.ease * 0.15;
            for (let l = 0; l < 3; l++) { if (l === free) { if (Math.random() < 0.6) { things.push({ l, y: -30, good: true }); offered++; } } else if (two || l === (free + 1) % 3) things.push({ l, y: -30, good: false }); }
            next = 0.9 - t * 0.018 + g.ease * 0.14;
          }
          for (const o of things) {
            o.y += speed() * dt;
            if (o.gone || Math.abs(o.y - 310) > 24 || Math.abs(x - o.l) > 0.55) continue;
            o.gone = true;
            if (o.good) { stars++; g.say('+1', true, true); g.tone('hit'); } else { hits++; hurt = 0.35; g.say('Ouch', false); }
          }
          const most = 3 + (g.power ? 1 : 0);
          if (hits >= most || t > length) g.end(clamp(0.62 + 0.38 * (offered ? stars / offered : 1) - Math.max(0, hits - (g.power ? 1 : 0)) * 0.27) * (hits >= most ? 0.4 : 1));
        },
        draw(c) {
          for (let l = 0; l < 3; l++) round(c, 20 + l * 96, 0, 88, H, 0, l % 2 ? '#ffffff1c' : '#ffffff10');
          for (let i = 0; i < 6; i++) { const y = (i * 80 + t * speed()) % 480 - 60; round(c, 110, y, 4, 34, 2, '#ffffff33'); round(c, 206, y, 4, 34, 2, '#ffffff33'); }
          for (const o of things) { if (o.gone || o.y > H + 30) continue; if (o.good) star(c, px(o.l), o.y, 17, GOLD); else { round(c, px(o.l) - 32, o.y - 17, 64, 34, 7, RED); round(c, px(o.l) - 26, o.y - 4, 52, 7, 3, '#ffffff66'); } }
          const cx = px(x);
          disc(c, cx, 292, 13, hurt ? RED : PALE); round(c, cx - 15, 304, 30, 34, 10, hurt ? RED : BLUE);
          round(c, 20, 368, (W - 40) * clamp(t / length), 5, 2, GOLD);
        },
        auto() {
          const row = things.filter(o => !o.gone && o.y < 330 && o.y > 0).sort((a, b) => b.y - a.y);
          const near = row.filter(o => o.y > row[0].y - 30);
          const bad = near.filter(o => !o.good).map(o => o.l), good = near.find(o => o.good);
          const to = good ? good.l : [1, 0, 2].find(l => !bad.includes(l));
          return row.length && to !== lane && (() => move(Math.sign(to - lane)));
        },
        down: px_ => move(px_ < W / 2 ? -1 : 1), key: k => (k === 'ArrowLeft' && move(-1)) || (k === 'ArrowRight' && move(1)),
      };
    },

    catch(g) {
      const total = 12;
      let lane = 1, x = 1, t = 0, thrown = 0, next = 0.5, caught = 0, missed = 0, ball = [];
      const move = d => { lane = clamp(lane + d, 0, 2); g.tone('tap'); };
      const px = l => 64 + l * 96;
      return {
        update(dt) {
          t += dt; next -= dt; x += (lane - x) * Math.min(1, dt * 15);
          if (next <= 0 && thrown < total) { const from = Math.floor(Math.random() * 3); let to = Math.floor(Math.random() * 3); if (ball.length && to === ball.at(-1).to) to = (to + 1) % 3; ball.push({ from, to, p: 0 }); thrown++; next = 0.82 - thrown * 0.018 + g.ease * 0.16; }
          for (const b of ball) {
            b.p += dt / (1.15 - thrown * 0.02 + g.ease * 0.28);
            if (b.done || b.p < 0.93) continue;
            if (Math.abs(x - b.to) < 0.5 + (g.power ? 0.25 : 0)) { b.done = true; caught++; g.say('Back it goes', true, true); g.tone('hit'); }
            else if (b.p > 1.05) { b.done = true; missed++; g.say('Missed', false); }
          }
          if (caught + missed >= total) g.end(caught / total);
        },
        draw(c) {
          round(c, 16, 14, W - 32, H - 40, 10, '#3c8f6a'); c.strokeStyle = '#ffffffb0'; c.lineWidth = 3; c.strokeRect(30, 28, W - 60, H - 68);
          round(c, 16, 168, W - 32, 7, 0, PALE);
          for (const b of ball) { if (b.done) continue; const bx = px(b.from) + (px(b.to) - px(b.from)) * b.p, by = 40 + b.p * 290, lift = Math.sin(Math.min(1, b.p) * Math.PI) * 30; disc(c, bx, by + 6, 9, '#00000040'); disc(c, bx, by - lift, 10 + lift / 8, GOLD); disc(c, px(b.to), 330, 15, '#ffffff2e'); }
          const cx = px(x); round(c, cx - 27, 318, 54, 13, 6, PALE); round(c, cx - 5, 328, 10, 28, 4, RED);
          text(c, `${caught} of ${total}`, W - 32, 52, 18, PALE, 'right');
        },
        auto() { const b = ball.find(o => !o.done); return b && b.to !== lane && (() => move(Math.sign(b.to - lane))); },
        down: px_ => move(px_ < W / 2 ? -1 : 1), key: k => (k === 'ArrowLeft' && move(-1)) || (k === 'ArrowRight' && move(1)),
      };
    },

    aim(g) {
      const total = 16;
      let shown = 0, next = 0.4, hits = 0, wrong = 0, bad = 0;
      const list = [], life = 0.95 + g.ease * 0.45;
      return {
        update(dt) {
          next -= dt;
          if (next <= 0 && shown < total) {
            let x, y, tries = 0;
            do { x = rand(44, W - 44); y = rand(60, H - 50); } while (tries++ < 20 && list.some(o => !o.done && Math.hypot(o.x - x, o.y - y) < 74));
            const friend = shown % 4 === 3;
            list.push({ x, y, left: life, friend }); shown++; next = 0.6 - shown * 0.012 + g.ease * 0.1; if (friend) bad++;
          }
          for (const o of list) if (!o.done) { o.left -= dt; if (o.left <= 0) { o.done = true; if (!o.friend) g.say('Too slow', false, true); } }
          if (shown >= total && list.every(o => o.done)) g.end(clamp(hits / (total - bad) - Math.max(0, wrong - (g.power ? 1 : 0)) * 0.15));
        },
        draw(c) {
          text(c, `${hits} hit`, W / 2, 34, 20);
          for (const o of list) {
            if (o.done) continue;
            const r = 27;
            c.lineWidth = 4; c.strokeStyle = '#ffffff88'; c.beginPath(); c.arc(o.x, o.y, r + 20 * (o.left / life), 0, 7); c.stroke();
            if (o.friend) { disc(c, o.x, o.y, r, GREEN); disc(c, o.x - 9, o.y - 6, 3.5, INK); disc(c, o.x + 9, o.y - 6, 3.5, INK); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(o.x, o.y + 1, 12, 0.3, 2.84); c.stroke(); }
            else { disc(c, o.x, o.y, r, RED); disc(c, o.x, o.y, r * 0.62, PALE); disc(c, o.x, o.y, r * 0.3, RED); }
          }
        },
        auto() { const o = list.find(q => !q.done && !q.friend && life - q.left > 0.45); return o && (() => this.down(o.x, o.y)); },
        down(x, y) {
          const o = list.filter(q => !q.done && Math.hypot(q.x - x, q.y - y) < 38).sort((a, b) => a.left - b.left)[0];
          if (!o) return;
          o.done = true;
          if (o.friend) { wrong++; g.say('That was a friend!', false); } else { hits++; g.say('', true, true); g.tone('hit'); }
        },
        key(k) { if (k !== ' ') return; const o = list.find(q => !q.done && !q.friend); if (o) this.down(o.x, o.y); },
      };
    },

    nerve(g) {
      const total = 3;
      let n = 0, v = 0, limit = rand(0.45, 0.95), held = false, sum = 0, pause = 0, burst = false, wait = 0, t = 0;
      const warn = 0.06 + g.ease * 0.07;
      const settle = (points, msg) => { sum += points; pause = 0.95; held = false; g.say(msg, points > 0.5); };
      return {
        update(dt) {
          t += dt;
          if (pause) { pause -= dt; if (pause <= 0) { pause = 0; n++; if (n >= total) return g.end(sum / total); v = 0; wait = 0; burst = false; limit = rand(0.4, 0.97); } return; }
          if (held) { v += dt * (0.27 + n * 0.05 - (g.power ? 0.06 : 0)); if (v >= limit) { burst = true; settle(0, 'Too far!'); } } else if ((wait += dt) > 6) settle(0, 'Too shy');
        },
        draw(c) {
          text(c, `Round ${Math.min(n + 1, total)} of ${total}`, W / 2, 40, 20);
          const shaky = !burst && v > limit - warn && held;
          const dx = shaky ? Math.sin(t * 60) * 5 : 0;
          const r = 34 + v * 92;
          if (burst) { for (let i = 0; i < 9; i++) star(c, W / 2 + Math.cos(i * 0.7) * 90, 190 + Math.sin(i * 0.7) * 90, 14, RED); } else {
            disc(c, W / 2 + dx, 190, r, shaky ? '#ff8b6b' : GOLD);
            disc(c, W / 2 - r * 0.3 + dx, 180, 5, INK); disc(c, W / 2 + r * 0.3 + dx, 180, 5, INK);
            c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); if (shaky) c.arc(W / 2 + dx, 190 + r * 0.42, r * 0.2, 3.5, 5.9); else c.arc(W / 2 + dx, 190 + r * 0.1, r * 0.3, 0.4, 2.74); c.stroke();
          }
          round(c, 24, 340, W - 48, 16, 8, '#ffffff24'); round(c, 24, 340, (W - 48) * v, 16, 8, shaky ? RED : GREEN);
        },
        auto() { return held ? v > limit - warn && (() => this.up()) : !pause && (() => this.down()); },
        down() { if (!pause) held = true; }, up() { if (held && !pause) settle(clamp(v / limit * 1.07), v / limit > 0.86 ? 'What nerve!' : 'Taken'); held = false; },
        key(k, up) { if (k === ' ') { if (up) this.up(); else this.down(); } },
      };
    },

    balance(g) {
      const length = 13;
      let y = 0.5, v = 0, t = 0, inside = 0, held = false, seed = rand(0, 9);
      const half = 0.085 + 0.075 * g.ease;
      const zone = () => 0.5 + 0.3 * Math.sin(t * 0.8 + seed) * Math.cos(t * 0.37 + seed * 2);
      return {
        update(dt) {
          t += dt; v += (held ? -1.9 : 1.75) * dt; v *= 1 - 1.6 * dt; y += v * dt;
          if (y < 0.03 || y > 0.97) { y = clamp(y, 0.03, 0.97); v = 0; }
          if (Math.abs(y - zone()) < half) inside += dt;
          if (t >= length) g.end(clamp(inside / length * 1.12));
        },
        draw(c) {
          const yy = p => 26 + p * 310, z = zone(), ok = Math.abs(y - z) < half;
          round(c, 110, 26, 100, 310, 16, '#ffffff1c');
          round(c, 110, yy(z - half), 100, half * 2 * 310, 12, ok ? GREEN : '#5fd38a77');
          disc(c, W / 2, yy(y), 17, ok ? GOLD : RED);
          text(c, `${Math.round(clamp(inside / Math.max(t, 0.1)) * 100)}%`, 262, 190, 22);
          round(c, 20, 358, (W - 40) * clamp(t / length), 6, 3, GOLD);
        },
        auto() { const up = y + v * 0.25 > zone(); return up !== held && (() => { held = up; }); },
        down() { held = true; }, up() { held = false; }, key(k, up) { if (k === ' ') held = !up; },
      };
    },
  };

  OL.miniGames = GAMES;

  // ---------- quick questions ----------
  const ODD = [['Cat', 'Dog', 'Goat', 'Kettle'], ['Red', 'Blue', 'Green', 'Tuesday'], ['Piano', 'Violin', 'Trumpet', 'Ladder'], ['Mars', 'Venus', 'Saturn', 'Paris'], ['Oak', 'Birch', 'Willow', 'Trout'], ['Soup', 'Bread', 'Cheese', 'Hammer'],
    ['River', 'Lake', 'Sea', 'Desert'], ['Triangle', 'Square', 'Circle', 'Biscuit'], ['Doctor', 'Baker', 'Pilot', 'Umbrella'], ['Winter', 'Spring', 'Autumn', 'Monday'], ['Shark', 'Salmon', 'Trout', 'Sparrow'], ['Chair', 'Table', 'Sofa', 'Thunder']];
  const FACTS = [['How many legs does a spider have?', '8', ['6', '10', '12']], ['What do bees make?', 'Honey', ['Milk', 'Silk', 'Paper']], ['Which planet is closest to the Sun?', 'Mercury', ['Venus', 'Mars', 'Earth']], ['What is frozen water called?', 'Ice', ['Steam', 'Fog', 'Glass']],
    ['How many minutes are in two hours?', '120', ['100', '90', '200']], ['What is the capital of Italy?', 'Rome', ['Milan', 'Venice', 'Naples']], ['How many sides does a hexagon have?', '6', ['5', '7', '8']], ['Which is the largest ocean?', 'Pacific', ['Atlantic', 'Indian', 'Arctic']],
    ['What do caterpillars turn into?', 'Butterflies', ['Beetles', 'Spiders', 'Worms']], ['How many strings does a violin have?', '4', ['5', '6', '3']], ['What is the capital of Japan?', 'Tokyo', ['Osaka', 'Kyoto', 'Seoul']], ['Which gas do we breathe in to live?', 'Oxygen', ['Helium', 'Neon', 'Argon']]];
  const WORDS = [['necessary', 'neccessary', 'necesary'], ['beautiful', 'beautifull', 'beutiful'], ['separate', 'seperate', 'separete'], ['tomorrow', 'tommorow', 'tomorow'], ['rhythm', 'rythm', 'rhythem'], ['weird', 'wierd', 'weard'], ['friend', 'freind', 'frend'], ['surprise', 'suprise', 'surprice'], ['island', 'iland', 'islend']];
  const whole = (a, b) => Math.floor(rand(a, b + 1));
  function question(hard, used) {
    const fresh = list => { const left = list.filter(x => !used.has(x)); const q = pickOne(left.length ? left : list); used.add(q); return q; };
    const kind = Math.floor(Math.random() * 5);
    if (kind === 0) { const q = fresh(ODD); return { q: 'Which is the odd one out?', a: q[3], all: q }; }
    if (kind === 1) { const q = fresh(FACTS); return { q: q[0], a: q[1], all: [q[1], ...q[2]] }; }
    if (kind === 2) { const q = fresh(WORDS); return { q: 'Which is spelled correctly?', a: q[0], all: q }; }
    if (kind === 3) { const step = whole(2, hard ? 9 : 4), from = whole(1, 12); const a = from + step * 4; return { q: `What comes next? ${from}, ${from + step}, ${from + step * 2}, ${from + step * 3}, …`, a: `${a}`, all: [a, a + step, a - 1, a + 2].map(String) }; }
    const x = whole(2, hard ? 12 : 9), y = whole(2, hard ? 12 : 9), times = hard && Math.random() < 0.6;
    const a = times ? x * y : x + y;
    return { q: `What is ${x} ${times ? '×' : '+'} ${y}?`, a: `${a}`, all: [...new Set([a, a + (times ? x : 1), a - (times ? y : 2), a + 3])].map(String) };
  }
  function quiz(stage, g) {
    const total = 5, each = 7 + g.ease * 4, used = new Set();
    let n = 0, right = 0, left = each, current, locked = false;
    const bar = el('div', 'quiz-time'), ask = el('p', 'quiz-ask'), list = el('div', 'quiz-answers');
    stage.append(bar, ask, list);
    function next() {
      if (n >= total) return g.end(right / total);
      current = question(g.hard, used); left = each; locked = false;
      ask.textContent = current.q;
      let all = shuffle([...new Set(current.all)]);
      if (g.power) { const wrong = all.find(x => x !== current.a); all = all.filter(x => x !== wrong); } // a hint: one wrong answer is gone
      list.replaceChildren(...all.map((x, i) => { const b = el('button', '', x); b.type = 'button'; b.dataset.key = i + 1; b.onclick = () => answer(x, b); return b; }));
    }
    function answer(x, b) {
      if (locked) return;
      locked = true;
      const ok = x === current.a;
      right += ok;
      if (b) b.classList.add(ok ? 'right' : 'wrong');
      for (const o of list.children) if (o.textContent === current.a) o.classList.add('right');
      g.say(ok ? 'Correct' : x ? 'Not quite' : 'Out of time', ok);
      n++;
      setTimeout(next, 800);
    }
    next();
    return { update(dt) { if (locked) return; left -= dt; bar.style.setProperty('--v', `${clamp(left / each) * 100}%`); if (left <= 0) answer(null); }, key: k => { const b = list.children[Number(k) - 1]; if (b) b.click(); } };
  }

  // ---------- the screen around them ----------
  const GRADES = [[0.97, 3, 'Perfect!'], [0.75, 3, 'Brilliant'], [0.5, 2, 'Good'], [0.25, 1, 'Not bad'], [0, 0, 'Oh dear']];
  OL.arcade = ({ game, title, stat, value, power, assist, risky, age, place, look }, done) => {
    const info = OL.gameInfo[game];
    const box = el('dialog', 'arcade');
    box.setAttribute('aria-label', info.name);
    const top = el('div', 'arcade-top'), stage = el('div', 'arcade-stage'), say = el('p', 'arcade-say');
    say.setAttribute('role', 'status');
    const heading = el('h2', '', info.name);
    heading.tabIndex = -1;
    const plate = el('div', 'arcade-title');
    plate.append(el('small', '', title), heading);
    if (place) top.append(OL.scene(place), OL.portrait(look));
    top.append(plate);
    box.append(top, stage, say);
    document.body.append(box);
    let used = false, over = false, frame = 0;
    const close = result => { over = true; cancelAnimationFrame(frame); removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); box.close(); box.remove(); done(result); };
    const button = (label, cls, act, note) => { const b = el('button', cls, label); b.type = 'button'; if (note) b.append(el('small', '', note)); b.onclick = act; return b; };
    let live = null;
    function onKey(e) {
      if (!live || over || (e.type === 'keydown' && e.repeat) || (e.key === ' ' && e.target.closest('button'))) return;
      if (e.type === 'keyup') { if (live.up) live.key(e.key, true); return; }
      if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
      if (live.key) live.key(e.key, false);
    }

    function intro() {
      const face = el('div', 'arcade-intro');
      face.append(el('p', 'arcade-how', info.how), el('p', 'arcade-stat', `${stat} ${value}: ${value >= 70 ? 'this should be easier for you' : value >= 40 ? 'a fair fight' : 'this will be tough'}`));
      if (power) {
        const label = el('label', 'arcade-power'), tick = el('input');
        tick.type = 'checkbox';
        tick.onchange = () => { used = tick.checked; OL.sound(used ? 'power' : 'tap'); };
        const words = el('span', '', assist);
        words.append(el('small', '', risky));
        label.append(tick, words);
        face.append(label);
      }
      face.append(button('Play', 'main huge', () => play()), button('Let fate decide', '', () => close(null), 'Skips the game and rolls the odds'));
      stage.replaceChildren(...[demo(), face].filter(Boolean));
    }

    // The game plays itself, quietly, so the rules explain themselves.
    function demo() {
      if (!GAMES[game]) return null;
      const { canvas, c } = board();
      canvas.className = 'demo';
      canvas.removeAttribute('role');
      canvas.setAttribute('aria-hidden', 'true');
      let show, last = 0;
      const start = () => { show = GAMES[game]({ ease: 0.8, power: '', say() {}, tone() {}, end: start }); };
      start();
      const loop = now => {
        if (!canvas.isConnected && last) return;
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.001;
        last = now;
        const move = show.auto();
        if (move) move();
        show.update(dt);
        c.clearRect(0, 0, W, H);
        show.draw(c);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      return canvas;
    }
    function board() {
      const canvas = el('canvas');
      const dpr = Math.min(3, devicePixelRatio || 1);
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', info.how);
      const c = canvas.getContext('2d');
      c.scale(dpr, dpr);
      return { canvas, c };
    }

    function play(retry = false) {
      OL.sound('tap');
      stage.replaceChildren();
      say.textContent = '';
      let finished = false, last = 0;
      const again = used && power === 'rewind' && retry !== true;
      const g = {
        ease: clamp(value / 100 + (used ? 0.3 : 0), 0, 1.3), power: used, hard: age >= 12, tone: name => OL.sound(name),
        say(msg, good, quiet) { say.textContent = msg; say.className = `arcade-say ${good ? 'up' : 'down'}`; if (!quiet) OL.sound(good ? 'hit' : 'miss'); if (!good) OL.buzz(40); },
        end(score) { if (finished) return; finished = true; cancelAnimationFrame(frame); live = null; setTimeout(() => over || (again && score < 0.75 ? rewind() : result(clamp(score))), 500); },
      };
      if (game === 'quiz') live = quiz(stage, g);
      else {
        const { canvas, c } = board();
        stage.append(canvas);
        const mine = GAMES[game](g);
        live = mine;
        const where = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
        canvas.onpointerdown = e => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); if (live) live.down(...where(e)); };
        canvas.onpointerup = canvas.onpointercancel = () => { if (live && live.up) live.up(); };
        mine.paint = () => { c.clearRect(0, 0, W, H); mine.draw(c); }; // the last frame is drawn after the game has ended
      }
      const loop = now => {
        if (finished || over) return;
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
        last = now;
        const running = live;
        running.update(dt);
        if (running.paint) running.paint();
        if (!finished) frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    }

    function rewind() {
      const face = el('div', 'arcade-intro');
      face.append(el('p', 'arcade-how', 'KCOT-KCIT! None of that has happened yet.'), button('Go again', 'main huge', () => play(true)));
      OL.sound('power');
      stage.replaceChildren(face);
    }

    function result(score) {
      const [, stars, word] = GRADES.find(x => score >= x[0]);
      const face = el('div', 'arcade-intro');
      const row = el('p', 'arcade-stars');
      row.setAttribute('aria-label', `${stars} of 3 stars`);
      for (let i = 0; i < 3; i++) row.append(el('i', i < stars ? 'on' : ''));
      say.textContent = '';
      face.append(row, el('p', 'arcade-word', word), el('p', 'arcade-how', `${Math.round(score * 100)} out of 100`), button('Continue', 'main huge', () => close({ score, power: used })));
      stage.replaceChildren(face);
      OL.sound(stars >= 2 ? 'win' : stars ? 'good' : 'bad');
      face.querySelector('button').focus();
    }

    // Leaving with Escape or the back button counts as letting fate decide, so nobody can peek and run.
    box.addEventListener('cancel', e => { e.preventDefault(); if (!over) close(null); });
    addEventListener('keydown', onKey);
    addEventListener('keyup', onKey);
    intro();
    box.showModal();
    heading.focus();
  };
})();
