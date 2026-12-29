// The cutscene player and every scene. A scene is a list of shots: { time, title, say, draw }. draw() returns shapes,
// and calls move, fade, sound and so on to say what happens when. The stage is 360 wide and 400 high.
// When a scene plays is decided in js/cues.js. One tap goes to the next shot, and Skip ends the scene.
(() => {
  const { el, p, line, box, dot, each, cloud, house, tree, crowd, INK, WEAR } = OL.draw;
  const W = 360, H = 400, FLOOR = 352, GOLD = '#ffd23d', RED = '#e8503a';
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches; // then scenes become still pictures

  // ---------- making things move ----------
  let shot = null; // what the shot being drawn has asked for
  // Frames are transforms (text) or opacities (numbers). Times are in milliseconds from the start of the shot.
  function move(node, frames, at = 0, time = 500, { ease = 'ease-in-out', times = 1, alt = false, keep = true } = {}) {
    const kind = typeof frames[0] === 'number' ? 'opacity' : 'transform';
    const target = kind === 'transform' ? node.in || node : node;
    const begun = target[`moved-${kind}`];
    target[`moved-${kind}`] = true;
    shot.moves.push([target, frames.map(v => ({ [kind]: v })), { delay: at, duration: time, easing: ease, iterations: times, direction: alt ? 'alternate' : 'normal', fill: !keep ? 'none' : begun ? 'forwards' : 'both' }]);
    return node;
  }
  const forever = (node, frames, time, more) => move(node, frames, 0, time, { times: Infinity, alt: true, ...more });
  const show = (node, at) => move(node, [0, 1], at, 1);
  const hide = (node, at) => move(node, [1, 0], at, 1);
  const sound = (name, at = 0) => shot.sounds.push([name, at]);
  const slide = (x, y = 0) => `translate(${x}px, ${y}px)`;
  const pop = (node, at, time = 380) => move(node, ['scale(0)', 'scale(1.25)', 'scale(1)'], at, time);
  const shake = (at, time = 400) => { shot.shakes.push([at, time]); };
  // Puts shapes at a place. The point 0, 0 of the shapes is what they turn and grow around.
  function put(x, y, size, ...kids) {
    const inner = el('g', {}, ...kids);
    const outer = el('g', { transform: `translate(${x} ${y}) scale(${size} ${Math.abs(size)})` }, inner);
    outer.in = inner;
    return outer;
  }
  const cover = (fill, opacity = 1) => box(-40, -40, W + 80, H + 80, fill, { opacity });
  const flash = (at, fill = '#fff', time = 260) => move(cover(fill), [0, 1, 0], at, time);
  // The stage goes black for a moment. Whatever happened, nobody saw it.
  const blackout = (at, time = 420) => { const b = cover('#05070b'); move(b, [0, 1, 1, 1, 0], at, time, { ease: 'linear' }); return b; };
  const words = (text, x, y, size, fill = INK, more = {}) => { const t = el('text', { x, y, 'font-size': size, fill, 'text-anchor': 'middle', 'font-family': 'Bangers, Gabarito, sans-serif', ...more }); t.textContent = text; return t; };
  function burst(text, x, y, at, size = 1, fill = GOLD, stay = 950) {
    const w = 26 + text.length * 11, n = 18, half = w * 1.12 * size;
    x = Math.min(W - half, Math.max(half, x));
    const points = each(n * 2, i => { const a = i * Math.PI / n, r = i % 2 ? 0.8 : 1 + (i * 7 % 5) / 22; return `${(Math.cos(a) * w * r).toFixed(1)} ${(Math.sin(a) * 40 * r).toFixed(1)}`; });
    const b = put(x, y, size, p(`M${points.join('L')}Z`, fill, { stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' }), words(text, 0, 11, 32));
    show(b, at);
    move(b, [1, 0], at + stay, 200);
    return move(b, ['scale(0) rotate(-25deg)', 'scale(1.3) rotate(4deg)', 'scale(1) rotate(-5deg)'], at, 260);
  }
  const confetti = (at = 0, colours = WEAR) => each(34, i => { const c = put((i * 47) % W, -20 - (i * 31) % 90, 1, box(-4, -6, 8, 12, colours[i % colours.length])); return move(c, [`${slide(0)} rotate(0deg)`, `${slide((i % 5 - 2) * 22, 560)} rotate(${400 + i * 60}deg)`], at + (i * 53) % 700, 1900 + (i * 97) % 900, { ease: 'linear' }); });
  const smoke = (x, y, at, fill = '#d9dee4') => each(6, i => { const c = put(x + (i - 2.5) * 13, y, 1, dot(0, 0, 16 + (i * 5) % 9, fill)); move(c, [0, 1, 0], at, 1100); return move(c, ['scale(.3)', `${slide((i - 2.5) * 12, -60 - (i % 3) * 22)} scale(1.5)`], at, 1100, { ease: 'ease-out' }); });
  const twinkle = (x, y, at) => { const s = put(x, y, 1, p('M0 -20 L4 -4 L20 0 L4 4 L0 20 L-4 4 L-20 0 L-4 -4Z', '#fff')); sound('ding', at); return move(s, ['scale(0)', 'scale(1.3) rotate(60deg)', 'scale(0) rotate(120deg)'], at, 600); };
  const rays = (x, y, fill, r = 340) => forever(put(x, y, 1, each(12, i => p(`M0 0 L${Math.cos(i * 0.5236) * r} ${Math.sin(i * 0.5236) * r} L${Math.cos(i * 0.5236 + 0.24) * r} ${Math.sin(i * 0.5236 + 0.24) * r}Z`, fill))), ['rotate(0deg)', 'rotate(360deg)'], 16000, { alt: false, ease: 'linear' });

  // ---------- people ----------
  // A whole person, feet at x, y. look: as for OL.portrait. a.left and a.right are the arms.
  function person(look, x, { y = FLOOR, size = 1, flip = false, cap = '', still = false } = {}) {
    const { skin, wear } = OL.colours(look);
    const baby = look.age < 4, kid = look.age < 13;
    const k = baby ? 0.5 : kid ? 0.66 : look.age < 18 ? 0.88 : 1, wide = kid ? 0.7 : 1;
    const trousers = look.mask ? wear : '#33415c';
    const limb = (lx, ly, long, w, fill, end) => put(lx, ly, 1, line(`M0 0 L0 ${long}`, INK, w + 4), line(`M0 0 L0 ${long}`, fill, w), end);
    const legs = [-1, 1].map(s => limb(s * 14 * wide, -44, 34, 15, trousers, el('ellipse', { cx: 3, cy: 39, rx: 12, ry: 6, fill: INK })));
    const arms = [-1, 1].map(s => limb(s * 33 * wide, -84, 34, 13, wear, dot(0, 41, 8, skin)));
    const s = 34 * wide, bottom = 27 * wide;
    const cape = look.mask && forever(put(0, -98, 1, p('M-32 0 L32 0 L46 82 L20 74 L0 84 L-20 74 L-46 82Z', look.mask === 'hero' ? RED : INK, { stroke: INK, 'stroke-width': 2 })), ['rotate(-4deg)', 'rotate(5deg)'], 700);
    // The head comes from the portrait, a little bigger. Its shoulders are left out, because there is a whole body here.
    const head = OL.portrait(look).firstChild, behind = head.cloneNode(false);
    behind.append(...head.querySelectorAll('.behind'));
    head.querySelectorAll('.worn').forEach(n => n.remove());
    const bigger = g => el('g', { transform: 'translate(-67.5 -216) scale(1.35)' }, g);
    const hat = cap && el('g', { transform: 'translate(0 38) scale(1.35)' }, p('M-27 -160 C-27 -190 27 -190 27 -160 L34 -154 L-27 -156Z', cap, { stroke: INK, 'stroke-width': 2 }), dot(0, -170, 5, GOLD));
    const chest = [p(`M${-s} -88 C${-s} -112 ${-s / 2} -114 0 -114 C${s / 2} -114 ${s} -112 ${s} -88 L${bottom} -38 L${-bottom} -38Z`, wear, { stroke: INK, 'stroke-width': 2 }), look.mask && p('M0 -98 L10 -86 L0 -72 L-10 -86Z', '#ffe14d', { stroke: INK, 'stroke-width': 2 })];
    const breath = put(0, 0, 1, cape, legs, bigger(behind), chest, arms, bigger(head), hat);
    const a = put(x, y, (flip ? -1 : 1) * k * size, el('ellipse', { cx: 0, cy: 2, rx: 36 * wide, ry: 6, fill: '#00000030' }), breath);
    Object.assign(a, { left: arms[0], right: arms[1], legs, breath, k: k * size });
    if (!still) forever(breath, ['scale(1, 1)', 'scale(1.015, .98)'], 650);
    return a;
  }
  const lift = (arm, to, at = 0, time = 300, from = 0) => move(arm, [`rotate(${from}deg)`, `rotate(${to}deg)`], at, time);
  const wave = (arm, at = 0) => { lift(arm, -140, at, 200); return move(arm, ['rotate(-140deg)', 'rotate(-165deg)'], at + 200, 170, { times: 12, alt: true }); };
  function walk(a, from, to, at = 0, time = 1000) {
    move(a, [slide(from / a.k), slide(to / a.k)], at, time, { ease: 'linear' });
    a.legs.forEach((leg, i) => move(leg, [`rotate(${i ? -30 : 30}deg)`, `rotate(${i ? 30 : -30}deg)`], at, 170, { times: Math.ceil(time / 170), alt: true, keep: false }));
    return a;
  }
  // All that is left, in the cartoon way: a pair of shoes, still warm.
  const shoes = (x, at, y = FLOOR) => [show(put(x, y, 1, [-12, 14].map(dx => p(`M${dx - 9} 4 L${dx - 9} -12 L${dx + 2} -12 C${dx + 4} -6 ${dx + 14} -6 ${dx + 14} 4Z`, INK)), [-10, 14].map(dx => line(`M${dx - 2} -20 C${dx - 8} -28 ${dx + 4} -34 ${dx - 2} -44`, '#aab3bd', 3))), at)];

  // ---------- places ----------
  const ground = (fill, y = 326) => box(-40, y, W + 80, 120, fill);
  const sky = (top, low) => [box(-40, -40, W + 80, 240, top), box(-40, 160, W + 80, 280, low)];
  const stars = n => each(n, i => { const s = dot((i * 0.7549) % 1 * W, (i * 0.5698) % 1 * 300, i % 5 ? 1.4 : 2.4, '#fff'); return i % 4 ? s : forever(s, [1, 0.2], 700 + (i * 90) % 800); });
  const drift = (x, y, s) => forever(put(x, y, s, cloud(0, 0, 2)), [slide(0), slide(50)], 6000);
  const day = () => [sky('#8fd3f2', '#b9e6f7'), dot(300, 70, 30, '#ffe27a'), drift(60, 90, 1), drift(210, 140, 0.8), ground('#6fb85c')];
  const night = () => [sky('#121a36', '#1f2a54'), stars(36), dot(292, 76, 28, '#fff1b8'), dot(280, 68, 26, '#121a36'), ground('#22304a')];
  const indoors = (wall = '#f4dfb8', floor = '#b98350') => [box(-40, -40, W + 80, 480, wall), each(9, i => box(i * 44 - 10, -40, 20, 380, '#ffffff22')), ground(floor), box(-40, 322, W + 80, 8, '#00000022')];
  const windowPane = (x, y, glass = '#8fd3f2') => [box(x, y, 90, 100, glass, { stroke: '#fff', 'stroke-width': 8 }), line(`M${x + 45} ${y} L${x + 45} ${y + 100} M${x} ${y + 50} L${x + 90} ${y + 50}`, '#fff', 5)];
  const town = () => [each(9, i => { const h = 120 + (i * 53) % 130; return [box(i * 44 - 20, 330 - h, 40, h, i % 2 ? '#2b3a66' : '#23305a'), each(8, w => box(i * 44 - 13 + (w % 2) * 14, 342 - h + (w >> 1) * 24, 8, 11, (i * 3 + w) % 4 ? GOLD : '#3b4a78'))]; })];
  const roof = () => [sky('#121a36', '#3a3566'), stars(30), dot(70, 80, 34, '#fff1b8'), each(8, i => box(i * 50 - 10, 230 + (i * 37) % 60, 44, 200, '#23305a')), ground('#4a3f6b', 330), box(-40, 322, W + 80, 14, '#5d5183')];
  const street = () => [day(), [0, 1, 2].map(i => el('g', { transform: `translate(${i * 128 - 20} -30) scale(1.9 3)` }, house(4, 54, ['#f4b183', '#fdf1d6', '#c6e2b8'][i], ['#a5402d', '#38618c', '#7a4b8f'][i])))];
  const graves = () => [sky('#2b3550', '#46557a'), ground('#3c5a48', 300), each(4, i => p(`M${20 + i * 100} 306 L${20 + i * 100} 270 C${20 + i * 100} 254 ${48 + i * 100} 254 ${48 + i * 100} 270 L${48 + i * 100} 306Z`, '#6d7a92'))];
  const space = () => [cover('#0b1026'), stars(60)];
  const globe = (x, y, r) => put(x, y, r / 100, dot(0, 0, 100, '#2f86e0'), p('M-70 -50 C-40 -88 6 -82 20 -58 C10 -34 -24 -24 -40 2 C-58 0 -84 -20 -70 -50Z M20 10 C48 -4 80 14 78 40 C64 66 40 84 22 78 C14 54 8 30 20 10Z M-50 36 C-34 30 -20 46 -28 66 C-44 70 -58 54 -50 36Z', '#4ea52b'), line('M-60 -60 A86 86 0 0 1 10 -86', '#ffffff66', 6));
  const grave = (name, age) => [p('M-70 0 L-70 -120 C-70 -190 70 -190 70 -120 L70 0Z', '#a9b4c4', { stroke: INK, 'stroke-width': 4 }), words(name.length > 14 ? `${name.slice(0, 13)}.` : name, 0, -96, Math.min(32, 262 / name.length)), words(`Lived to ${age}`, 0, -62, 20)];
  const umbrella = fill => [line('M0 0 L0 -96', INK, 5), p('M-66 -92 C-60 -150 60 -150 66 -92 C50 -104 36 -104 22 -92 C10 -104 -10 -104 -22 -92 C-36 -104 -50 -104 -66 -92Z', fill, { stroke: INK, 'stroke-width': 3 })];
  const rain = () => each(26, i => move(line(`M${(i * 53) % 400} -30 L${(i * 53) % 400 - 8} 0`, '#c8d8f0aa', 2), [slide(0), slide(-90, 460)], (i * 71) % 600, 700, { times: 9, ease: 'linear' }));
  const cup = (fill = '#fff') => [p('M-11 -12 L11 -12 L8 10 L-8 10Z', fill, { stroke: INK, 'stroke-width': 2 }), line('M11 -8 C20 -8 20 4 10 4', INK, 3)];
  const trophy = () => [p('M-26 -70 L26 -70 C26 -30 12 -26 6 -22 L6 -8 L20 0 L-20 0 L-6 -8 L-6 -22 C-12 -26 -26 -30 -26 -70Z', GOLD, { stroke: INK, 'stroke-width': 3 }), line('M-26 -62 C-46 -62 -42 -36 -20 -38 M26 -62 C46 -62 42 -36 20 -38', '#c99a1a', 5)];
  const flag = (look, fill = '#5b2a86') => [box(-4, -170, 8, 170, '#c9ced6'), p('M4 -168 L112 -160 L104 -124 L112 -88 L4 -96Z', fill, { stroke: INK, 'stroke-width': 3 }), el('g', { transform: 'translate(28 -160) scale(.6)' }, OL.portrait(look).firstChild)];

  // ---------- who is who ----------
  const me = (life, more = {}) => ({ ...OL.lookNow(life), ...more });
  const plain = life => me(life, { mask: '', crown: false });
  const them = who => ({ look: OL.faceOf(who), age: who.age, mood: who.bond, mask: who.role === 'ally' ? 'hero' : ['nemesis', 'rival villain'].includes(who.role) ? 'villain' : '' });
  const EXTRA = (n, age = 35, mood = 50) => ({ look: 4211 * (n + 3) + 97 * n, age, mood });
  const list = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] || 'Nobody';

  // ---------- murder ----------
  // One little film for each way. a: you, b: them. The end of it always happens in the dark or out of the picture.
  const pair = (c, xa = 90, xb = 260) => ({ a: person(me(c.life, { mood: 70 }), xa), b: person({ ...them(c.who), mood: 80 }, xb, { flip: true }) });
  const METHODS = {
    'Something in the tea'(c) {
      const { a, b } = pair(c, 80, 276);
      const drink = put(214, 246, 1.3, cup());
      move(drink, [slide(0), slide(10, -42), slide(10, -42), slide(0)], 700, 1000); lift(b.right, 60, 700, 300); sound('ding', 300); sound('thud', 2050);
      return [indoors('#f4dfb8'), windowPane(135, 60), a, b, box(120, 258, 130, 10, '#8a5a33'), box(134, 266, 8, 90, '#6d4526'), box(228, 266, 8, 90, '#6d4526'), put(146, 246, 1.3, cup()), drink, hide(b, 2000), shoes(276, 2000), blackout(1850), burst('Clink', 200, 130, 2250)];
    },
    'A wet floor and no sign'(c) {
      const b = person({ ...them(c.who), mood: 80 }, 60), a = person(me(c.life, { mood: 50 }), 316, { size: 0.9 });
      walk(b, -110, 60, 0, 900);
      move(b, [`${slide(60)} rotate(0deg)`, `${slide(120, -10)} rotate(-70deg)`, `${slide(520, -30)} rotate(-420deg)`], 900, 620, { ease: 'ease-in' });
      sound('squeak', 900); sound('boom', 1750); shake(1750);
      return [indoors('#cfe0ea', '#8fa3b5'), a, el('ellipse', { cx: 130, cy: 358, rx: 74, ry: 10, fill: '#7cc4e8' }), b, burst('Squeak', 140, 150, 950), burst('Crash', 270, 110, 1780, 1, RED)];
    },
    'Loosen one bolt'(c) {
      const { a, b } = pair(c, 70, 240);
      const piano = put(240, 352, 1, box(-66, -112, 132, 112, '#6b3f22', { stroke: INK, 'stroke-width': 4 }), box(-74, -122, 148, 14, '#8a5a33', { stroke: INK, 'stroke-width': 4 }), box(-50, -98, 100, 30, '#5a321a'), box(-74, -60, 148, 18, '#fff', { stroke: INK, 'stroke-width': 4 }), each(13, i => [box(-64 + i * 10, -58, 1.5, 14, INK), i % 7 !== 2 && i % 7 !== 6 && box(-61.5 + i * 10, -58, 6, 8, INK)]), box(-60, -30, 120, 30, '#5a321a'), box(-10, -8, 6, 8, GOLD), box(4, -8, 6, 8, GOLD));
      move(piano, [`${slide(0, -262)} rotate(0deg)`, `${slide(4, -258)} rotate(3deg)`, `${slide(-4, -258)} rotate(-3deg)`, `${slide(0, -262)} rotate(0deg)`], 0, 1100); move(piano, [`${slide(0, -262)} rotate(0deg)`, `${slide(0)} rotate(0deg)`], 1100, 330, { ease: 'ease-in' }); lift(a.right, -120, 700, 200);
      const rope = hide(line('M240 -40 L240 -20 M176 -20 L240 -40 L304 -20', '#c9a36a', 5), 1100);
      sound('click', 900); sound('boom', 1430); shake(1430, 600); [0, 1, 2, 3].forEach(i => sound(`note${i}`, 1460 + i * 40));
      return [street(), rope, a, hide(b, 1430), piano, smoke(240, 350, 1430), burst('Plonk', 130, 110, 1480)];
    },
    'Send a very special parcel'(c) {
      const b = person({ ...them(c.who), mood: 90 }, 180);
      lift(b.left, -50, 0, 1); lift(b.right, 50, 0, 1);
      const parcel = forever(put(180, 288, 1, box(-34, -30, 68, 54, '#c98f56', { stroke: INK, 'stroke-width': 3 }), line('M0 -30 L0 24 M-34 -4 L34 -4', RED, 6)), ['rotate(-4deg)', 'rotate(4deg)'], 110);
      [200, 500, 800, 1000, 1150, 1260].forEach(t => sound('click', t)); sound('boom', 1400); shake(1400, 700);
      return [street(), hide(b, 1450), hide(parcel, 1450), shoes(180, 1450), smoke(180, 340, 1450, '#59616d'), flash(1380, '#fff', 500), burst('Tick', 90, 130, 300, 0.7), burst('Tick', 270, 100, 800, 0.8), burst('Bang', 180, 150, 1500, 1.5, RED)];
    },
    'Rewrite their satnav'(c) {
      const car = put(0, 262, 1, p('M-62 0 L-62 -26 L-34 -30 L-20 -58 L30 -58 L46 -30 L62 -24 L62 0Z', RED, { stroke: INK, 'stroke-width': 3 }), el('g', { transform: 'translate(-22 -82) scale(.5)' }, OL.portrait({ ...them(c.who), mood: 80 }).firstChild), dot(-36, 2, 13, INK), dot(36, 2, 13, INK));
      move(car, [slide(-80), slide(200)], 0, 1200, { ease: 'ease-in' }); move(car, [`${slide(200)} rotate(0deg)`, `${slide(280, 10)} rotate(20deg)`, `${slide(300, 190)} rotate(70deg)`], 1200, 600, { ease: 'ease-in' });
      sound('splash', 1700);
      return [sky('#ffd9b0', '#ffc38a'), dot(280, 130, 34, '#ff9d5c'), box(-40, 300, 440, 140, '#2f7fae'), box(-40, 264, 260, 12, '#8a5a33'), each(6, i => box(i * 42 - 10, 276, 8, 80, '#6d4526')), car, box(-40, 340, 440, 100, '#38b6e0'), each(5, i => move(put(300 + i * 9 - 20, 344, 1, dot(0, 0, 5 + i % 3, '#d8f3ff')), ['scale(0)', `${slide((i - 2) * 26, -80)} scale(1)`, `${slide((i - 2) * 38, 0)} scale(0)`], 1700, 700)), burst('Turn left', 130, 110, 700, 0.9), burst('Splosh', 250, 190, 1750, 1, '#8fdcff')];
    },
    'Swap the parachute'(c) {
      const b = person({ ...them(c.who), mood: 85 }, 180, { y: 300 });
      lift(b.left, 130, 0, 1); lift(b.right, -130, 0, 1);
      move(b, ['rotate(-6deg)', 'rotate(6deg)'], 0, 300, { times: 5, alt: true }); move(b, [slide(0), slide(0, 500)], 1600, 500, { ease: 'ease-in' });
      sound('whoosh', 0); sound('click', 900); sound('squeak', 1500); sound('thud', 2250); shake(2250, 250);
      return [sky('#7cc7ee', '#c4ecfb'), each(7, i => move(put((i * 67) % 360, 460, 1, cloud(0, 0, 1.6)), [slide(0), slide(0, -620)], i * 230, 800, { times: 3, ease: 'linear' })), each(8, i => { const t = put(180, 200, 1, box(-16, -12, 32, 24, ['#fff', '#ff9d8f', '#8fdcff', GOLD][i % 4], { stroke: INK, 'stroke-width': 2 })); show(t, 900); return move(t, [slide(0), `${slide((i - 3.5) * 50, -260 - (i % 3) * 40)} rotate(${i * 80}deg)`], 900, 1100, { ease: 'ease-out' }); }), b, burst('Pull here', 90, 110, 500, 0.8), burst('Poof', 180, 350, 2270, 0.8, '#fff')];
    },
    'Leave a window open for the bees'(c) {
      const b = person({ ...them(c.who), mood: 40 }, 150);
      const bees = each(22, i => { const bee = put(400 + (i * 29) % 120, 150 + (i * 37) % 140, 1, el('ellipse', { cx: 0, cy: 0, rx: 7, ry: 5, fill: GOLD, stroke: INK, 'stroke-width': 1.5 }), line('M-1 -5 L-1 5 M3 -4 L3 4', INK, 2), el('ellipse', { cx: -2, cy: -7, rx: 5, ry: 3, fill: '#ffffffcc' })); return move(bee, [slide(0), slide(-220 + (i % 5) * 9, (i % 7) * 8 - 20), slide(-640, (i % 5) * 14 - 30)], (i * 31) % 300, 2000, { ease: 'ease-in' }); });
      lift(b.left, 150, 700, 200); lift(b.right, -150, 700, 200); walk(b, 0, -300, 1000, 1000); sound('buzz', 100); sound('buzz', 900); sound('boom', 2100);
      return [indoors('#dff0d8'), windowPane(240, 70), b, bees, burst('Bzzzz', 250, 230, 500)];
    },
    'A walk by the cliffs'(c) {
      const a = person(me(c.life, { mood: 80 }), 90, { size: 0.9, y: 262 }), b = person({ ...them(c.who), mood: 90 }, 190, { size: 0.9, y: 262, flip: true });
      const camera = put(152, 158, 1, box(-12, -9, 24, 18, INK), dot(0, 0, 6, '#8ecbe8'));
      walk(b, 0, -56, 500, 1100); move(b, [slide(-62), slide(-66, 8), slide(-70, 420)], 1700, 620, { ease: 'ease-in' }); move(camera, [slide(0), slide(56), slide(56)], 500, 1100, { ease: 'linear' }); hide(camera, 1700); lift(a.right, -95, 300, 300);
      sound('click', 1500); sound('squeak', 1800); sound('splash', 2350);
      return [sky('#ffd9b0', '#ffe9cf'), dot(300, 90, 26, '#ff9d5c'), box(-40, 350, 440, 90, '#2f7fae'), p('M-40 260 L238 260 L222 300 L232 440 L-40 440Z', '#8a6b4a'), box(-40, 256, 276, 12, '#6fb85c'), a, b, camera, flash(1480, '#fff', 200), burst('Bit further', 100, 60, 700, 0.8), burst('Perfect', 110, 60, 2350, 0.9)];
    },
    'Wait in the dark'(c) {
      const b = person({ ...them(c.who), mood: 60 }, 262, { flip: true });
      walk(b, -90, 0, 200, 700);
      const eyes = put(80, 190, 1, dot(-11, 0, 9, '#fff'), dot(11, 0, 9, '#fff'), dot(-8, 0, 4, INK), dot(14, 0, 4, INK));
      move(eyes, ['scale(1, 1)', 'scale(1, .05)', 'scale(1, 1)'], 500, 200); sound('tick', 0); sound('thud', 1550); sound('ding', 2300);
      const kettle = put(180, 252, 1, p('M-22 0 L-18 -30 L18 -30 L22 0Z', '#c9ced6', { stroke: INK, 'stroke-width': 3 }), line('M-14 -30 C-14 -48 14 -48 14 -30', INK, 4));
      return [indoors('#1d2438', '#141a2a'), p('M220 60 L320 60 L360 352 L170 352Z', '#ffe58a30'), b, box(130, 252, 100, 10, '#3b2c22'), kettle, eyes, hide(b, 1450), shoes(262, 1450), blackout(1350), burst('Bonk', 230, 140, 1750), smoke(180, 210, 2100, '#ffffff88')];
    },
    'A little boat trip'(c) {
      const a = person(me(c.life), 130, { size: 0.8, y: 330 }), b = person({ ...them(c.who), mood: 85 }, 236, { size: 0.8, y: 330, flip: true });
      const boat = forever(put(182, 316, 1, p('M-104 -26 L104 -26 L80 22 L-80 22Z', '#a86d3a', { stroke: INK, 'stroke-width': 4 })), [slide(0), slide(0, 6)], 700);
      lift(a.right, -50, 200, 300); sound('splash', 1750);
      return [sky('#2b3a66', '#6b6f9e'), stars(14), dot(270, 80, 26, '#fff1b8'), box(-40, 300, 440, 140, '#24507a'), a, hide(b, 1550), boat, box(-40, 334, 440, 100, '#2f6593'), each(3, i => { const ring = el('ellipse', { cx: 0, cy: 0, rx: 30, ry: 7, fill: 'none', stroke: '#bfe4f3', 'stroke-width': 3 }); const r = put(300, 350, 1, ring); move(r, [0, 1, 0], 1900 + i * 260, 900); return move(r, ['scale(.2)', 'scale(2)'], 1900 + i * 260, 900); }), blackout(1350, 500), burst('Plop', 290, 230, 1850, 0.9, '#8fdcff')];
    },
    'Challenge them to a duel'(c) {
      const a = person(me(c.life), 160, { flip: true }), b = person({ ...them(c.who), mood: 60 }, 200);
      walk(a, 0, 90, 300, 1000); walk(b, 0, 90, 300, 1300); move(a, [`${slide(90)} scale(1, 1)`, `${slide(90)} scale(-1, 1)`], 1300, 80); lift(a.right, -95, 1350, 120);
      [300, 550, 800, 1050, 1300].forEach(t => sound('tick', t)); sound('boom', 1650);
      return [sky('#f7b98f', '#ffe0b8'), dot(180, 200, 60, '#ffef9f'), ground('#8a7a4a'), a, hide(b, 1700), shoes(290, 1700), burst('Eight', 180, 90, 1150, 0.8), blackout(1600, 400), burst('Bang', 180, 130, 1850, 1.2, RED)];
    },
    'Push something heavy off a roof'(c) {
      const b = person({ ...them(c.who), mood: 60 }, 200), a = person(me(c.life), 60, { size: 0.55, y: 96 });
      const beast = put(200, 352, 1, p('M-52 0 L-56 -50 L-84 -92 L-44 -78 L-34 -112 L-14 -92 L14 -92 L34 -112 L44 -78 L84 -92 L56 -50 L52 0Z', '#8b95a1', { stroke: INK, 'stroke-width': 4 }), dot(-16, -62, 7, '#fff'), dot(16, -62, 7, '#fff'), dot(-16, -60, 3, INK), dot(16, -60, 3, INK), line('M-20 -36 L-8 -30 L0 -36 L8 -30 L20 -36', INK, 4));
      walk(b, 180, 0, 0, 900); move(beast, [slide(-90, -258), slide(-60, -262)], 300, 700); move(beast, [slide(-60, -262), slide(-20, -270), slide(0)], 1050, 420, { ease: 'ease-in' }); lift(a.right, -90, 200, 300);
      sound('whoosh', 1000); sound('boom', 1470); shake(1470, 600);
      return [day(), box(-40, 96, 150, 260, '#c58c5b'), box(-40, 90, 160, 12, '#7d3f33'), line('M180 346 L220 362 M220 346 L180 362', RED, 7), a, hide(b, 1470), beast, smoke(200, 350, 1470), burst('Klonk', 270, 150, 1500)];
    },
    'Let the lions out'(c) {
      const b = person({ ...them(c.who), mood: 90 }, 110);
      const lion = put(270, 352, 1, p('M20 -10 L90 -10 L90 -60 L20 -60Z', '#e0a43c'), dot(0, -80, 58, '#a85f22'), dot(0, -78, 40, '#f0b84a'), dot(-14, -88, 5, INK), dot(14, -88, 5, INK), p('M-9 -74 L9 -74 L0 -64Z', INK), line('M0 -64 L0 -56 M0 -56 C-6 -48 -16 -50 -18 -56 M0 -56 C6 -48 16 -50 18 -56', INK, 3), box(20, -20, 14, 20, '#e0a43c'), box(72, -20, 14, 20, '#e0a43c'));
      move(lion, [slide(170), slide(0)], 200, 800); move(lion, [slide(0), slide(-60)], 1200, 250); wave(b.right, 300);
      sound('roar', 1250); sound('thud', 2250);
      return [day(), box(300, 130, 100, 230, '#59616d'), each(6, i => box(300 + i * 14, 130, 5, 226, INK)), hide(b, 1550), shoes(110, 1550), lion, blackout(1430, 500), burst('Roar', 130, 130, 1050, 1, RED), burst('Burp', 220, 170, 2250, 0.8)];
    },
    'Hire a professional'(c) {
      const b = person({ ...them(c.who), mood: 60 }, 250, { flip: true }), nan = person({ look: 20563, age: 84, mood: 80 }, 0);
      const trolley = put(44, 352, 1, box(-20, -66, 40, 54, '#d45cb4', { stroke: INK, 'stroke-width': 3 }), dot(-12, -6, 7, INK), dot(12, -6, 7, INK), line('M-16 -66 L-36 -84', INK, 4));
      walk(nan, -40, 180, 0, 1300); move(trolley, [slide(-40), slide(180)], 0, 1300, { ease: 'linear' }); walk(nan, 180, 420, 1900, 1100); move(trolley, [slide(180), slide(420)], 1900, 1100, { ease: 'linear' });
      sound('thud', 1550); sound('ding', 2100);
      return [street(), hide(b, 1550), shoes(250, 1550), nan, trolley, blackout(1400), burst('Done, dear', 170, 110, 1950, 0.95)];
    },
  };
  // The same with a power. Used by the power in life.power.
  const POWER_KILLS = {
    flight(c) {
      const { a, b } = pair(c, 130, 215);
      lift(a.right, -80, 0, 200); [a, b].forEach(x => move(x, [slide(0), slide(0, 10), slide(0, -480)], 300, 800, { ease: 'ease-in' })); move(a, [slide(0, -480), slide(0)], 1900, 600, { ease: 'ease-out' });
      sound('whoosh', 500); sound('whoosh', 1900); sound('thud', 1650);
      return [day(), b, a, twinkle(230, 60, 1250), burst('Separately', 190, 130, 1700, 0.8)];
    },
    strength(c) {
      const { a, b } = pair(c, 110, 215);
      lift(a.right, -100, 500, 250); move(b, [`${slide(0)} rotate(0deg)`, `${slide(-160, -640)} rotate(500deg)`], 800, 500, { ease: 'ease-out' }); sound('boom', 800); shake(800); sound('ding', 1400);
      return [street(), a, b, burst('Pat', 200, 200, 780, 1.2), twinkle(330, 50, 1350)];
    },
    speed(c) {
      const b = person({ ...them(c.who), mood: 60 }, 200), a = person(me(c.life), 80);
      hide(a, 600); show(a, 1700); move(b, ['rotate(0deg)', 'rotate(1440deg)'], 700, 500); hide(b, 1200); sound('whoosh', 600); sound('whoosh', 900); sound('ding', 1700);
      const streaks = each(7, i => move(box(-420, 130 + i * 32, 400, 8, i % 2 ? GOLD : '#fff'), [slide(0), slide(1200)], 600 + i * 50, 320, { ease: 'linear' }));
      return [street(), b, shoes(200, 1200), a, streaks, show(put(118, 262, 1.2, cup()), 1700), burst('Zippp', 230, 120, 1000)];
    },
    invisibility(c) {
      const b = person({ ...them(c.who), mood: 40 }, 240, { flip: true }), a = person(me(c.life), 90);
      move(a, [1, 0.08], 200, 500);
      const stick = put(120, 260, 1, box(-5, -46, 10, 46, GOLD, { stroke: INK, 'stroke-width': 2 }), p('M-16 0 L16 0 L10 -10 L-10 -10Z', GOLD, { stroke: INK, 'stroke-width': 2 }));
      move(stick, [slide(0), slide(20, -40), slide(70, -90)], 500, 900); sound('whoosh', 200); sound('thud', 1650);
      return [indoors('#d8cfe8', '#7a5f8f'), windowPane(20, 70), hide(b, 1550), shoes(240, 1550), a, stick, blackout(1430), burst('Who is there?', 230, 120, 700, 0.8), burst('Bonk', 220, 140, 1850)];
    },
    mind(c) {
      const { a, b } = pair(c, 80, 270);
      lift(a.right, -150, 200, 250);
      const rings = each(4, i => { const r = put(112, 200, 1, el('ellipse', { cx: 0, cy: 0, rx: 14, ry: 30, fill: 'none', stroke: '#d45cb4', 'stroke-width': 5 })); move(r, [0, 1, 0], 400 + i * 220, 900); return move(r, [slide(0), `${slide(140)} scale(1.8)`], 400 + i * 220, 900); });
      move(b, [1, 1, 0], 1200, 700); sound('power', 400); sound('click', 1850);
      return [indoors('#2a2148', '#1a1430'), p('M230 30 L310 30 L350 352 L190 352Z', '#ffe58a40'), a, b, rings, move(cover('#0b0818'), [0, 0.55], 1850, 60), shoes(270, 1850), burst('Click', 260, 140, 1870)];
    },
    healing(c) {
      const ages = [Math.max(18, c.who.age), 52, 68, 90];
      const a = person(me(c.life), 90); lift(a.right, -95, 200, 250);
      const row = ages.map((age, i) => { const x = person({ ...them(c.who), age, mood: 60 - i * 15 }, 230, { flip: true, still: true }); if (i) show(x, 500 + i * 330); return hide(x, 830 + i * 330 + (i === 3 ? 300 : 0)); });
      sound('power', 300); sound('thud', 2150);
      return [indoors('#dff0d8', '#7fa86a'), rays(230, 220, '#ffffff55'), row, a, show(put(230, 352, 1, p('M-34 4 C-20 -26 20 -26 34 4Z', '#c9ced6')), 2130), smoke(230, 344, 2130), burst('Older', 230, 90, 800, 0.8)];
    },
    rewind(c) {
      const ages = [c.who.age, 26, 9, 1];
      const a = person(me(c.life), 90); lift(a.right, -95, 100, 250);
      const row = ages.map((age, i) => { const x = person({ ...them(c.who), mask: '', age, mood: 60 - i * 12 }, 240, { flip: true, still: true }); if (i) show(x, 400 + i * 350); return hide(x, 750 + i * 350); });
      sound('rewind', 300); sound('ding', 1850);
      return [space(), clock(240, 210, 120), ground('#1f2a54', 340), row, a, burst('Never was', 220, 110, 1850, 0.9)];
    },
    elements(c) {
      const { a, b } = pair(c, 80, 260);
      lift(a.right, -110, 200, 250); sound('power', 200); sound('boom', 1300); shake(1200, 600);
      return [night(), a, hide(b, 1650), shoes(260, 1650), element(c.life.power.kind, 260, 500), blackout(1550, 450), burst('Krakooom', 200, 110, 1250, 0.95)];
    },
  };

  // A clock whose hands run backwards.
  function clock(x, y, r) {
    const hand = (long, w, time) => forever(put(0, 0, 1, line(`M0 0 L0 ${-long}`, INK, w)), ['rotate(0deg)', 'rotate(-360deg)'], time, { alt: false, ease: 'linear' });
    return put(x, y, r / 100, dot(0, 0, 100, '#fff8e2'), el('circle', { cx: 0, cy: 0, r: 100, fill: 'none', stroke: GOLD, 'stroke-width': 10 }), each(12, i => el('g', { transform: `rotate(${i * 30})` }, box(-3, -86, 6, 14, INK))), hand(48, 9, 2400), hand(72, 6, 500), dot(0, 0, 8, RED));
  }
  // The four elements, rising round a point.
  function element(kind, x, at = 0) {
    const rise = (n, draw, dx, up, time) => each(n, i => { const f = put(x + (i - (n - 1) / 2) * dx, 356, 1, draw(i)); move(f, [0, 1, 1, 0], at + (i * 97) % 500, time); return move(f, [`${slide(0, 30)} scale(.4)`, `${slide(((i * 7) % 5 - 2) * 9, -up - (i * 31) % 70)} scale(1.3)`], at + (i * 97) % 500, time, { ease: 'ease-out' }); });
    if (kind === 'fire') return rise(12, i => p('M0 0 C-22 -10 -18 -38 0 -62 C16 -38 24 -12 0 0Z', ['#ff7a2f', GOLD, RED][i % 3]), 16, 90, 1200);
    if (kind === 'water') return rise(9, i => p('M-30 0 C-24 -50 4 -70 22 -46 C10 -48 6 -36 14 -28 C24 -18 26 -6 26 0Z', ['#38b6e0', '#2f7fae', '#8fdcff'][i % 3]), 24, 60, 1300);
    if (kind === 'wind') return rise(9, i => line('M-50 0 C-10 -14 40 14 40 -8 C40 -24 18 -22 22 -8', ['#fff', '#cfe9f5'][i % 2], 6), 10, 190, 1300);
    return rise(9, i => p('M-22 0 L-16 -34 L6 -44 L24 -18 L20 0Z', ['#8a6b4a', '#6d4526', '#a98a66'][i % 3], { stroke: INK, 'stroke-width': 2 }), 24, 110, 1200);
  }

  // ---------- powers on show ----------
  // You, doing the thing. Used when a power wakes up and for signature moves.
  const SHOW = {
    flight(a) { lift(a.right, -170, 200, 250); move(a, [slide(0), slide(0, 14), slide(0, -120), slide(0, -110)], 200, 1100); sound('whoosh', 500); return [sky('#7cc7ee', '#ffe0b8'), dot(300, 250, 40, '#ffe27a'), each(6, i => move(put((i * 71) % 360, -30, 1, cloud(0, 0, 1.6)), [slide(0), slide(0, 520)], i * 220, 1000, { times: 3, ease: 'linear' })), ground('#6fb85c', 356), a]; },
    strength(a) { const rock = put(180, 160, 1, p('M-92 0 L-104 -40 L-60 -84 L10 -96 L78 -70 L104 -24 L80 0Z', '#8b95a1', { stroke: INK, 'stroke-width': 5 }), line('M-50 -50 L-20 -30 M30 -66 L46 -40', INK, 4)); move(rock, [slide(0, 190), slide(0, 186), slide(0, 0), slide(0, 8)], 200, 1200); lift(a.left, 165, 300, 900); lift(a.right, -165, 300, 900); sound('thud', 1100); shake(1200, 500); return [day(), rock, a]; },
    speed(a) { move(a, [slide(-400), slide(400)], 100, 260, { ease: 'linear' }); move(a, [slide(400), slide(-400)], 500, 240, { ease: 'linear' }); move(a, [slide(-400), slide(0)], 900, 240, { ease: 'ease-out' }); [100, 500, 900].forEach(t => sound('whoosh', t)); return [street(), each(9, i => move(box(-460, 120 + i * 26, 420, 6, i % 2 ? GOLD : '#fff'), [slide(0), slide(1300)], 80 + (i % 3) * 400 + i * 12, 330, { ease: 'linear' })), a]; },
    invisibility(a) { move(a, [1, 0.1, 0.1, 1, 0.12], 300, 1700); sound('whoosh', 300); const hat = put(180, 156, 1.1, p('M-30 0 L30 0 L20 -6 L18 -34 L-18 -34 L-20 -6Z', INK)); forever(hat, [slide(0), slide(0, -10)], 500); return [indoors('#d8cfe8', '#7a5f8f'), windowPane(30, 80), a, hat]; },
    mind(a) { lift(a.right, -150, 100, 250); lift(a.left, 150, 100, 250); sound('power', 300); return [cover('#2a2148'), rays(180, 200, '#d45cb433'), each(5, i => { const r = put(180, 200, 1, el('circle', { cx: 0, cy: 0, r: 40, fill: 'none', stroke: ['#ff9df0', GOLD, '#8fdcff'][i % 3], 'stroke-width': 5 })); move(r, [1, 0], i * 320, 1300); return move(r, ['scale(.5)', 'scale(5)'], i * 320, 1300); }), ground('#1a1430'), ['?', '!', 'soup', 'hmm'].map((t, i) => pop(put([60, 300, 70, 290][i], [100, 120, 230, 240][i], 1, words(t, 0, 0, 34, '#fff')), 400 + i * 260)), a]; },
    healing(a) { lift(a.left, 120, 200, 400); lift(a.right, -120, 200, 400); sound('power', 200); sound('ding', 1100); return [day(), rays(180, 230, '#ffffff66'), a, each(7, i => pop(put(24 + i * 52, 362, 1, line('M0 0 L0 -40', '#2f7a3f', 5), each(5, k => dot(Math.cos(k * 1.257) * 10, -46 + Math.sin(k * 1.257) * 10, 8, ['#ff9d8f', '#fff', '#d45cb4'][i % 3])), dot(0, -46, 6, GOLD)), 500 + i * 120))]; },
    rewind(a) { lift(a.right, -150, 200, 300); sound('rewind', 200); return [space(), rays(180, 190, '#ffd23d22'), clock(180, 170, 130), ground('#1f2a54', 340), a]; },
    elements(a, life) { lift(a.left, 140, 200, 300); lift(a.right, -140, 200, 300); sound('boom', 600); shake(600, 500); return [night(), element(life.power.kind, 90, 300), element(life.power.kind, 270, 500), a]; },
  };
  const FEATS = {
    moon: a => { move(a, [slide(-260, 200), slide(0)], 0, 1100, { ease: 'ease-out' }); sound('whoosh', 100); wave(a.right, 1200); return [space(), globe(70, 90, 46), dot(180, 560, 250, '#d9dde6'), [[90, 372, 16], [250, 366, 22], [170, 386, 12]].map(c => el('ellipse', { cx: c[0], cy: c[1], rx: c[2], ry: 6, fill: '#b9c0cd' })), a]; },
    mountain: a => { const m = put(180, 170, 1, p('M-150 0 L-60 -120 L-30 -90 L20 -160 L150 0Z', '#6d7a92', { stroke: INK, 'stroke-width': 5 }), p('M-14 -128 L20 -160 L54 -118 L30 -124 L16 -108Z', '#fff')); move(m, [slide(0, 180), slide(0)], 200, 1200); lift(a.left, 165, 300, 900); lift(a.right, -165, 300, 900); shake(300, 1200); sound('boom', 300); return [day(), m, a]; },
    island: a => { const isle = put(180, 360, 1, p('M-130 10 C-100 -60 100 -60 130 10Z', '#f0d9a0'), p('M-90 -20 C-60 -70 60 -70 90 -20Z', '#6fb85c'), line('M60 -40 C64 -80 60 -100 72 -120', '#8a5a33', 9), each(5, i => p('M72 -120 C90 -140 118 -130 122 -108 C104 -118 88 -118 72 -120Z', '#3d9a56', { transform: `rotate(${i * 72} 72 -120)` }))); move(isle, [slide(0, 150), slide(0)], 200, 1300); move(a, [slide(0, 150), slide(0)], 200, 1300); lift(a.right, -140, 700, 300); shake(200, 1300); sound('boom', 200); sound('splash', 900); return [sky('#8fd3f2', '#c4ecfb'), dot(60, 80, 28, '#ffe27a'), box(-40, 330, 440, 110, '#2f7fae'), isle, a, box(-40, 366, 440, 80, '#38b6e0')]; },
    sunrise: a => { move(a, [slide(-60, -90), slide(60, -110)], 0, 2400); lift(a.right, -95, 0, 1); sound('whoosh', 0); const sun = put(60, 330, 1, dot(0, 0, 60, '#ffe27a')); move(sun, [slide(0, 60), slide(20, -40)], 0, 2400); return [sky('#ff9d8f', '#ffd9b0'), rays(80, 300, '#ffffff33'), sun, each(6, i => move(put(400 + i * 60, 90 + (i * 47) % 200, 1, cloud(0, 0, 1.4)), [slide(0), slide(-900)], 0, 2400, { ease: 'linear' })), ground('#4b6b7d', 344), a]; },
    self: (a, life) => { sound('bells', 200); return [space(), rays(180, 200, '#ffd23d22'), ground('#1f2a54', 340), [4, 11, 17, 34, 58, 80].map((age, i) => move(person(me(life, { age, mood: 80, mask: '', crown: false }), 40 + i * 56, { size: 0.72 }), [slide(0, 400), slide(0, -14), slide(0)], i * 160, 500))]; },
  };

  // ---------- small pictures for the front page, about 200 by 110 ----------
  const PICTURES = {
    vending: () => [box(60, 8, 74, 98, RED, { stroke: INK, 'stroke-width': 3 }), box(68, 16, 44, 60, '#dfe6ee'), each(9, i => box(72 + (i % 3) * 13, 20 + Math.floor(i / 3) * 19, 9, 13, WEAR[i % 8])), box(68, 84, 44, 12, INK)],
    mascot: () => [el('ellipse', { cx: 100, cy: 74, rx: 40, ry: 42, fill: '#a86d3a' }), dot(84, 52, 13, '#fff'), dot(116, 52, 13, '#fff'), dot(86, 53, 6, INK), dot(114, 53, 6, INK), p('M90 66 L110 66 L100 84Z', GOLD)],
    clock: () => [dot(100, 56, 46, '#fff8e2'), el('circle', { cx: 100, cy: 56, r: 46, fill: 'none', stroke: INK, 'stroke-width': 6 }), line('M100 56 L100 26 M100 56 L122 66', INK, 6)],
    blackout: () => [box(0, 0, 200, 110, '#0b1026'), each(6, i => box(10 + i * 32, 40 + (i * 17) % 30, 26, 80, '#1b2448')), dot(160, 24, 12, '#fff1b8')],
    blackmail: () => [box(50, 24, 100, 66, '#fff8e2', { stroke: INK, 'stroke-width': 3 }), words('I KNOW', 100, 68, 28, RED)],
    train: () => [box(40, 40, 110, 40, '#2f6b52'), box(110, 18, 40, 62, '#2f6b52'), box(118, 26, 24, 20, '#ffe58a'), box(52, 20, 16, 22, INK), dot(62, 86, 13, INK), dot(96, 86, 13, INK), dot(132, 86, 13, INK), box(0, 98, 200, 5, '#8a5a33')],
    banks: () => [p('M30 38 L100 6 L170 38Z', '#e8e2d2', { stroke: INK, 'stroke-width': 3 }), each(5, i => box(40 + i * 28, 42, 12, 48, '#e8e2d2', { stroke: INK, 'stroke-width': 2 })), box(26, 92, 148, 10, '#c9c2ae'), words('$', 100, 34, 24)],
    bridge: () => [box(0, 78, 200, 40, '#38b6e0'), each(2, i => box(i * 130, 60, 70, 24, '#8a6b4a')), line('M74 64 L126 64', '#8b95a1', 3), words('?', 100, 58, 48, RED)],
    channel: () => [box(46, 14, 108, 76, INK), box(54, 22, 92, 60, '#7fdca4'), dot(100, 48, 15, '#5b2a86'), box(82, 64, 36, 18, '#5b2a86'), line('M80 14 L62 0 M120 14 L138 0', INK, 4)],
    skyscraper: () => [el('g', { transform: 'rotate(66 100 100)' }, box(80, 0, 40, 104, '#5d87a8', { stroke: INK, 'stroke-width': 3 }), each(12, i => box(86 + (i % 2) * 16, 8 + (i >> 1) * 15, 10, 9, '#ffe58a'))), box(0, 100, 200, 10, '#59616d')],
    market: () => [box(20, 6, 160, 98, '#fff'), line('M30 20 L64 34 L88 24 L118 62 L138 54 L170 96', RED, 7), p('M170 100 L150 92 L168 80Z', RED)],
    navy: () => [box(0, 80, 200, 40, '#2f7fae'), each(2, i => [p(`M${20 + i * 90} 62 L${100 + i * 90} 62 L${86 + i * 90} 86 L${34 + i * 90} 86Z`, '#8b95a1', { stroke: INK, 'stroke-width': 2 }), box(46 + i * 90, 42, 26, 20, '#c9ced6'), line(`M${50 + i * 90} 74 C${54 + i * 90} 68 ${60 + i * 90} 70 ${60 + i * 90} 74 C${60 + i * 90} 70 ${68 + i * 90} 68 ${72 + i * 90} 74`, INK, 4)])],
    sun: () => [box(0, 0, 200, 110, '#17203c'), each(10, i => el('g', { transform: `rotate(${i * 36} 100 55)` }, box(97, 2, 6, 14, GOLD))), dot(100, 55, 30, GOLD), dot(90, 50, 4, INK), dot(110, 50, 4, INK), line('M88 66 L112 66', INK, 3)],
    erase: () => [box(0, 70, 200, 40, '#8b95a1'), each(6, i => box(16 + i * 32, 74, 3, 30, '#fff')), line('M150 72 L150 34 C150 26 164 26 164 34', INK, 4), dot(164, 38, 6, GOLD)],
    sell: () => [box(94, 20, 8, 86, '#8a5a33'), box(40, 18, 116, 50, '#fff', { stroke: INK, 'stroke-width': 3 }), words('SOLD', 98, 54, 34, RED)],
    cat: () => [box(92, 40, 16, 70, '#7a4b2b'), dot(100, 34, 34, '#3d9a56'), dot(74, 48, 20, '#3d9a56'), dot(126, 48, 20, '#3d9a56'), each(3, i => [p(`M${70 + i * 26} 40 L${72 + i * 26} 26 L${80 + i * 26} 32 L${88 + i * 26} 26 L${90 + i * 26} 40Z`, WEAR[i + 3]), dot(76 + i * 26, 38, 2, INK), dot(84 + i * 26, 38, 2, INK)])],
    lost: () => [el('ellipse', { cx: 100, cy: 80, rx: 60, ry: 28, fill: '#8a5a33' }), dot(50, 60, 22, '#8a5a33'), dot(38, 42, 8, '#8a5a33'), dot(62, 42, 8, '#8a5a33'), dot(44, 58, 3, INK), dot(56, 58, 3, INK), dot(112, 48, 15, '#f3c9a5'), box(100, 58, 44, 18, '#ff9d8f'), words('z z', 146, 30, 20)],
    gang: () => [each(4, i => [dot(40 + i * 40, 50, 14, ['#f3c9a5', '#8d5630', '#e6ae82', '#6c3f22'][i]), box(26 + i * 40, 64, 28, 46, INK), dot(40 + i * 40, 56, 5, INK)]), words('la la la', 100, 24, 26, RED)],
    fire: () => [box(70, 10, 60, 100, '#8b95a1'), each(8, i => box(78 + (i % 2) * 26, 18 + (i >> 1) * 22, 16, 13, '#ff7a2f')), each(3, i => p(`M${66 + i * 34} 14 C${54 + i * 34} -4 ${66 + i * 34} -14 ${70 + i * 34} -26 C${84 + i * 34} -10 ${84 + i * 34} 4 ${66 + i * 34} 14Z`, GOLD))],
    heist: () => [dot(100, 56, 48, '#8b95a1'), el('circle', { cx: 100, cy: 56, r: 36, fill: 'none', stroke: INK, 'stroke-width': 4 }), line('M100 30 L100 82 M74 56 L126 56', INK, 6), dot(100, 56, 10, GOLD)],
    flood: () => [p('M0 110 L0 40 C40 0 90 10 100 50 C80 40 70 60 90 80 L90 110Z', '#38b6e0'), house(124, 50, '#fdf1d6', RED)],
    hostages: () => [each(14, i => [dot(14 + (i % 7) * 28, 36 + (i > 6 ? 40 : 0), 9, WEAR[i % 8]), box(6 + (i % 7) * 28, 46 + (i > 6 ? 40 : 0), 16, 22, WEAR[(i + 3) % 8])])],
    lair: () => [box(0, 80, 200, 40, '#2f7fae'), p('M40 84 C70 40 110 36 120 0 C140 30 146 60 160 84Z', '#8b95a1'), dot(112, 48, 4, INK), line('M104 70 L112 64 L120 70 L128 64 L136 70', '#fff', 4)],
    volcano: () => [p('M20 110 L78 30 L122 30 L180 110Z', '#6d4526'), p('M84 30 L116 30 L112 4 L88 4Z', '#c98f56', { stroke: INK, 'stroke-width': 3 }), line('M70 60 L60 84 M126 56 L140 90', '#ff7a2f', 6)],
    war: () => [each(2, i => el('g', { transform: i ? 'translate(200 0) scale(-1 1)' : '' }, box(10, 60, 60, 26, '#5f7a4a', { stroke: INK, 'stroke-width': 3 }), box(26, 44, 28, 18, '#5f7a4a'), dot(24, 90, 9, INK), dot(56, 90, 9, INK), line('M54 52 L84 46', INK, 6))), p('M100 20 C88 6 74 18 82 30 L100 46 L118 30 C126 18 112 6 100 20Z', RED)],
    comet: () => [box(0, 0, 200, 110, '#0b1026'), dot(36, 100, 44, '#2f86e0'), p('M196 0 L118 34 L132 52Z', '#ffb03d'), dot(122, 46, 16, '#c9ced6')],
    sea: () => [box(0, 60, 200, 60, '#38b6e0'), p('M40 70 C44 26 120 20 140 58 L164 40 L160 70Z', '#33415c'), dot(66, 54, 3, '#fff'), line('M80 24 C74 6 66 6 60 14 M80 24 C86 6 94 6 100 14', '#8fdcff', 4)],
  };
  const newspaper = (life, headline, small, picture) => {
    // A long headline goes over two lines, split near the middle.
    const text = headline.toUpperCase(), cut = text.length > 15 ? text.lastIndexOf(' ', Math.ceil(text.length / 2) + 2) : -1;
    const big = cut > 0 ? [text.slice(0, cut), text.slice(cut + 1)] : [text];
    const paper = put(180, 210, 1, box(-140, -170, 280, 340, '#f7f1e1', { stroke: INK, 'stroke-width': 4 }), words('THE DAILY KETTLE', 0, -140, 22), line('M-126 -130 L126 -130', INK, 3), big.map((text, i) => words(text, 0, big.length > 1 ? -106 + i * 23 : -94, Math.min(big.length > 1 ? 24 : 36, 480 / text.length))), words(small, 0, -64, Math.min(16, 520 / small.length), '#59616d', { 'font-family': 'Gabarito, sans-serif', 'font-weight': 600 }),
      box(-126, -52, 252, 138, '#dfe6ee'), el('svg', { x: -126, y: -52, width: 252, height: 138, viewBox: '-126 -52 252 138' }, picture), box(-126, -52, 252, 138, 'none', { stroke: INK, 'stroke-width': 3 }), each(10, i => box(i < 5 ? -126 : 8, 98 + (i % 5) * 13, i % 5 === 4 ? 70 : 118, 5, '#b9b2a0')));
    move(paper, ['rotate(-900deg) scale(.05)', 'rotate(8deg) scale(1.08)', 'rotate(-3deg) scale(1)'], 0, 850, { ease: 'ease-out' }); sound('whoosh', 0); sound('thud', 780); shake(800, 250);
    return [cover('#33415c'), rays(180, 210, '#ffffff14'), paper];
  };
  const framed = (kids, x = -100, y = -38) => el('g', { transform: `translate(${x} ${y})` }, kids);
  const photo = look => el('g', { transform: 'translate(-58 -36) scale(1.16)' }, OL.portrait(look).firstChild);

  const TRIPS = {
    caravan: () => [sky('#8ea3b5', '#b9c8d4'), ground('#6fb85c', 300), rain(), box(60, 210, 170, 90, '#fff8e2', { stroke: INK, 'stroke-width': 4 }), box(60, 250, 170, 14, '#3ec1b8'), box(84, 226, 40, 24, '#8ecbe8'), box(180, 226, 34, 72, '#ff9d8f'), dot(110, 304, 18, INK)],
    coast: () => [sky('#8fd3f2', '#d8f3ff'), box(-40, 240, 440, 200, '#2f7fae'), each(4, i => [box(20 + i * 60, 170 + (i % 2) * 16, 50, 80, ['#fff', '#ffe27a', '#ff9d8f', '#fff'][i]), p(`M${14 + i * 60} ${172 + (i % 2) * 16} L${45 + i * 60} ${146 + (i % 2) * 16} L${76 + i * 60} ${172 + (i % 2) * 16}Z`, '#a5402d')]), ground('#f0d9a0', 320)],
    mountains: () => [sky('#8fd3f2', '#d8f3ff'), p('M-20 340 L80 110 L150 230 L230 70 L390 340Z', '#7b8794'), p('M54 170 L80 110 L108 158 L88 150Z M196 138 L230 70 L268 132 L240 118Z', '#fff'), ground('#69a157', 316)],
    desert: () => [sky('#0b1026', '#2b2f66'), stars(60), p('M-40 330 C60 260 140 300 220 270 C290 246 340 280 400 262 L400 440 L-40 440Z', '#c9853f')],
    trains: () => [sky('#121a36', '#2b2f66'), stars(30), box(-20, 200, 400, 90, '#2f4a7a', { stroke: INK, 'stroke-width': 4 }), each(5, i => box(4 + i * 76, 220, 50, 34, GOLD)), each(8, i => dot(10 + i * 50, 296, 12, INK)), ground('#22304a', 310)],
    islands: () => [sky('#8fd3f2', '#c4ecfb'), dot(290, 80, 30, '#ffe27a'), box(-40, 260, 440, 180, '#38b6e0'), p('M-40 340 C60 290 300 290 400 340 L400 440 L-40 440Z', '#f0d9a0'), line('M80 330 C90 260 76 210 100 170', '#8a5a33', 12), each(6, i => p('M100 170 C120 146 160 152 166 184 C142 168 120 168 100 170Z', '#3d9a56', { transform: `rotate(${i * 60} 100 170)` }))],
    ice: () => [sky('#0f2a3f', '#1f5560'), stars(30), each(3, i => forever(p(`M${-40 + i * 60} ${110 + i * 26} C80 ${40 + i * 30} 220 ${170 + i * 20} 400 ${60 + i * 30} L400 ${96 + i * 30} C220 ${206 + i * 20} 80 ${76 + i * 30} ${-40 + i * 60} ${150 + i * 26}Z`, ['#7fdca455', '#8fdcff44', '#d45cb444'][i]), [0.4, 1], 900 + i * 300)), p('M60 330 C60 200 240 200 240 330Z', '#d8f3ff', { stroke: '#8ecbe8', 'stroke-width': 5 }), p('M124 330 C124 270 176 270 176 330Z', '#2f6593'), ground('#e8f6fb', 326)],
    cruise: () => [sky('#8fd3f2', '#ffe0b8'), box(-40, 260, 440, 180, '#2f7fae'), p('M10 230 L350 230 L310 300 L50 300Z', '#fff', { stroke: INK, 'stroke-width': 4 }), box(70, 176, 220, 54, '#fff', { stroke: INK, 'stroke-width': 4 }), box(130, 130, 34, 48, RED), box(190, 130, 34, 48, RED), each(8, i => dot(80 + i * 28, 254, 7, '#8ecbe8')), ground('#c98f56', 326)],
  };

  // ---------- the scenes ----------
  const GUARD = (x, flip) => { const g = person(EXTRA(flip ? 5 : 2, 40, 40), x, { flip, cap: '#2f4a7a' }); lift(g.right, -90, 100, 200); return g; };
  const sirens = () => [move(cover('#ff2a2a', 1), [0.34, 0, 0.34], 0, 560, { times: 8 }), move(cover('#2a5aff', 1), [0, 0.34, 0], 0, 560, { times: 8 })];
  const SCENES = {
    birth: ({ life }) => [
      { time: 2100, say: `${life.country}. Some time after midnight.`, draw() {
        sound('cry', 1050); shake(1100, 300);
        return [night(), box(70, 110, 220, 250, '#3a4870'), box(158, 126, 44, 14, RED), box(173, 111, 14, 44, RED), each(16, i => box(90 + (i % 4) * 48, 170 + (i >> 2) * 42, 30, 26, '#26325a')), show(box(186, 212, 30, 26, '#ffe58a'), 650), burst('Waaah', 250, 180, 1050, 0.9)];
      } },
      { time: 2900, title: `${life.name} ${life.last}`, say: `${list(OL.living(life, 'parent').map(x => x.name))} ${OL.living(life, 'parent').length === 1 ? 'looks' : 'look'} at you. You look at the lamp.`, draw() {
        const parents = OL.living(life, 'parent').slice(0, 2).map((x, i) => person({ ...them(x), mood: 100 }, i ? 300 : 60, { size: 1.05, flip: !!i }));
        parents.forEach((x, i) => { lift(x.right, i ? -50 : -50, 400, 400); move(x, ['rotate(0deg)', 'rotate(5deg)'], 300, 500); });
        const baby = move(put(180, 300, 1.25, el('g', { transform: 'translate(-50 -96)' }, OL.portrait(me(life, { mood: 80 })).firstChild)), [slide(0, 40), slide(0, -6), slide(0)], 500, 500); show(baby, 500);
        return [indoors('#ffe7ad', '#c98f56'), each(14, i => dot(14 + i * 28, 40 + (i % 3) * 50, 6, i % 2 ? '#fff6dc' : '#ffcf66')), forever(put(180, 0, 1, line('M0 -10 L0 60', INK, 3), p('M-30 60 L30 60 L18 34 L-18 34Z', GOLD, { stroke: INK, 'stroke-width': 3 })), ['rotate(-5deg)', 'rotate(5deg)'], 900), parents, baby, box(108, 290, 144, 60, '#fffaf0', { stroke: INK, 'stroke-width': 3 }), each(8, i => box(118 + i * 17, 290, 5, 60, '#e2c18f')), box(102, 282, 156, 12, '#a86d3a')];
      } },
    ],
    heir: ({ life }) => { const old = life.ancestors.at(-1); return [
      { time: 3300, title: `Generation ${life.gen}`, say: `${old.name} was here for ${old.age} years. ${life.name} takes it from there.`, draw() {
        const a = person(me(life, { mood: 60 }), 190); walk(a, 0, 230, 1300, 1900); sound('sad', 0); sound('year', 1500);
        const sun = move(put(300, 300, 1, dot(0, 0, 46, '#ffe27a')), [slide(0, 60), slide(0, -50)], 0, 3000);
        return [sky('#ff9d8f', '#ffd9b0'), rays(300, 270, '#ffffff33'), sun, ground('#5f9a5a', 300), put(90, 330, 0.85, grave(old.name.split(' ')[0], old.age)), each(3, i => put(64 + i * 24, 340, 1, line('M0 0 L0 -18', '#2f7a3f', 3), dot(0, -20, 6, ['#fff', RED, GOLD][i]))), a];
      } }]; },
    rewind: ({ life, from, to, died }) => [
      { time: died ? 2100 : 1700, title: `Age ${to}`, say: died ? 'Not today.' : 'You have been here before.', draw() {
        sound('rewind', 0); sound('ding', 1250);
        const mid = Math.round((from + to) / 2);
        const faces = [from, mid, to].map((age, i) => { const f = put(180, 200, 1.15, el('g', { transform: 'translate(-50 -54)' }, OL.portrait(me(life, { age: Math.max(0, age - life.younger), mood: [20, 50, 90][i], mask: '', crown: false })).firstChild)); if (i) show(f, i * 420); if (i < 2) hide(f, (i + 1) * 420); return f; });
        return [space(), each(9, i => { const r = put(180, 200, 1, el('circle', { cx: 0, cy: 0, r: 60, fill: 'none', stroke: i % 2 ? GOLD : '#5fb4ff', 'stroke-width': 7, 'stroke-dasharray': '26 16' })); move(r, [0, 1, 0], i * 130, 1100, { times: 2 }); return move(r, ['scale(5) rotate(0deg)', 'scale(.2) rotate(-200deg)'], i * 130, 1100, { times: 2, ease: 'ease-in' }); }), clock(180, 200, 128), dot(180, 200, 62, '#17203c'), faces, flash(1230, '#fff', 300)];
      } }],
    doom: () => [
      { time: 2100, say: 'It really is a very good button.', draw() {
        const arm = put(330, 130, 1, line('M0 0 L-104 60', '#5b2a86', 34), dot(-112, 66, 20, '#f3c9a5')); move(arm, [slide(60, -80), slide(0), slide(-30, 60), slide(-20, 40)], 200, 1200); sound('drum', 100); sound('thud', 1150); shake(1150, 500);
        return [cover('#2a0f33'), rays(180, 260, '#ff4d5e22'), p('M100 400 L120 300 L240 300 L260 400Z', '#59616d', { stroke: INK, 'stroke-width': 4 }), move(put(180, 300, 1, p('M-46 0 C-46 -44 46 -44 46 0Z', '#ff2a2a', { stroke: INK, 'stroke-width': 4 })), ['scale(1, 1)', 'scale(1, .45)'], 1050, 90), arm, burst('Chunk', 110, 150, 1160, 1.2)];
      } },
      { time: 3600, title: 'The end', say: 'Every bird, for once, is quiet.', draw() {
        const earth = globe(180, 200, 96); move(earth, [1, 1, 0.05], 0, 2300); sound('boom', 500); sound('sad', 1500);
        const wave = put(180, 200, 1, el('circle', { cx: 0, cy: 0, r: 96, fill: 'none', stroke: '#fff', 'stroke-width': 10 })); move(wave, [0, 1, 0], 500, 1100); move(wave, ['scale(1)', 'scale(3.4)'], 500, 1100, { ease: 'ease-out' });
        return [space(), earth, wave, flash(450, '#fff', 500)];
      } }],
    death: ({ life }) => { const old = OL.bodyAge(life); return [
      { time: 3000, say: `Age ${life.age}, ${life.cause}.`, draw() {
        const ghost = person(plain(life), 180, { still: true }); move(ghost, [0, 0.75, 0.6, 0], 400, 2500); move(ghost, [slide(0), slide(-10, -90), slide(12, -190), slide(0, -330)], 400, 2500); wave(ghost.right, 900); sound('sad', 200);
        const bench = [box(110, 306, 140, 10, '#8a5a33'), box(110, 276, 140, 8, '#8a5a33'), box(120, 314, 8, 40, INK), box(232, 314, 8, 40, INK)];
        return [sky('#4b4f86', '#ff9d8f'), dot(300, 250, 30, '#ffe27a'), stars(12), ground('#3f5a4c', 330), el('g', { transform: 'translate(40 160) scale(2.2)' }, tree(8, 60, '#2f6b4a')), bench, put(180, 302, 1, p('M-28 0 L28 0 L18 -6 L16 -30 L-16 -30 L-18 -6Z', INK), box(-18, -14, 36, 6, RED)), ghost];
      } },
      { time: 3400, title: `${life.name} ${life.last}`, say: `0 to ${life.age}. ${life.moments.length} big ${life.moments.length === 1 ? 'moment' : 'moments'}.`, draw() {
        const ages = [...new Set([2, 9, 16, 28, 45, 62, old].filter(a => a <= old))].slice(-6);
        const at = ages.map((_, i) => [40 + i * (280 / Math.max(1, ages.length - 1)), 250 - Math.sin((i + 0.6) / ages.length * 2.6) * 130 + (i % 2) * 34]);
        const path = line(`M${at.map(a => a.join(' ')).join(' L')}`, '#ffffff66', 2);
        ages.forEach((_, i) => sound(`note${i % 4}`, 250 + i * 260));
        return [space(), move(path, [0, 1], 1300, 900), ages.map((age, i) => pop(put(at[i][0], at[i][1], 0.62, dot(0, 0, 50, i === ages.length - 1 ? GOLD : '#5fb4ff'), dot(0, 0, 44, '#17203c'), el('g', { transform: 'translate(-40 -44) scale(.8)' }, OL.portrait(me(life, { age, mood: life.rings[age] === undefined ? 60 : life.rings[age], mask: '', crown: false })).firstChild)), 200 + i * 260)), twinkle(180, 60, 2200)];
      } }]; },
    jail: ({ life }) => [
      { time: 1700, draw() {
        const a = person(plain(life), 180); lift(a.left, 160, 200, 200); lift(a.right, -160, 200, 200); sound('siren', 0);
        return [sky('#121a36', '#1f2a54'), town(), ground('#33415c'), GUARD(40, false), GUARD(320, true), a, sirens(), burst('Freeze', 180, 90, 250)];
      } },
      { time: 2300, title: `${life.prison ? life.prison.years : 1} ${life.prison && life.prison.years === 1 ? 'year' : 'years'}`, say: 'The bed is a shelf. The shelf is also a shelf.', draw() {
        sound('slam', 520); shake(520, 350);
        return [cover('#8b95a1'), each(12, r => each(6, i => box(i * 78 + (r % 2) * 38 - 50, r * 36 - 20, 74, 32, r % 2 ? '#97a1ad' : '#a1abb6'))), windowPane(228, 50, '#bfe4f3'), ground('#66707c'), person({ ...plain(life), mood: 10 }, 170), move(put(0, 0, 1, each(9, i => box(6 + i * 43, -20, 12, 440, '#33415c', { stroke: INK, 'stroke-width': 2 })), box(-20, 90, 400, 12, '#33415c'), box(-20, 300, 400, 12, '#33415c')), [slide(-400), slide(0)], 150, 380, { ease: 'ease-in' }), burst('Clang', 270, 160, 540)];
      } }],
    free: ({ life }) => [{ time: 2800, title: 'Free', say: 'Nobody had told you that outside has a smell.', draw() {
      const a = person(plain(life), 60); walk(a, 60, 200, 500, 1800); sound('slam', 100); sound('good', 900);
      return [day(), box(-40, 90, 160, 270, '#8b95a1'), box(20, 170, 70, 190, INK), box(-40, 80, 170, 14, '#66707c'), a, drift(160, 60, 0.8)];
    } }],
    escape: ({ life }) => [{ time: 2500, title: 'Run', draw() {
      const a = person(plain(life), 110); show(a, 500); walk(a, 0, 330, 700, 1500); sound('boom', 450); sound('siren', 900); shake(450, 600);
      const beam = move(put(330, -20, 1, p('M0 0 L-120 420 L40 420Z', '#ffffaa55')), ['rotate(-10deg)', 'rotate(30deg)', 'rotate(-14deg)'], 0, 2400);
      return [night(), box(-40, 90, 260, 270, '#66707c'), each(6, r => each(4, i => box(i * 62 - 30 + (r % 2) * 28, 98 + r * 42, 56, 36, '#7b8794'))), show(p('M70 356 L66 250 L84 240 C70 200 140 200 128 240 L150 250 L148 356Z', INK), 480), smoke(110, 330, 450), a, beam, flash(430, '#fff', 260), burst('Krump', 120, 90, 480)];
    } }],
    kill: c => [ // the same way again goes straight to the last shot
      !c.again && { time: 3000, draw: () => (c.how === 'Use your power' && c.life.power ? POWER_KILLS[c.life.power.id] : METHODS[c.how] || METHODS['Wait in the dark'])(c) },
      { time: 2100, say: OL.epitaphs[c.how] || '', draw() {
        const a = person(me(c.life, { mood: 80 }), 300, { size: 0.55, y: 312 }); walk(a, 0, 90, 700, 1400); sound('thud', 330); shake(330, 250); [900, 1150, 1400].forEach((t, i) => sound(`note${i}`, t));
        return [graves(), a, each(3, i => { const n = put(300 + i * 18, 200, 1, words('♪', 0, 0, 26, '#fff')); move(n, [0, 1, 0], 900 + i * 250, 700); return move(n, [slide(0), slide(14, -40)], 900 + i * 250, 700); }), move(put(150, 346, 1.15, grave(c.who.name, c.who.age)), [slide(0, -420), slide(0)], 0, 340, { ease: 'ease-in' }), smoke(150, 346, 330, '#8a9b8a')];
      } }],
    caught: c => [{ time: 2300, say: OL.awkward[(c.who.id + c.life.age) % OL.awkward.length], draw() {
      const { a, b } = pair(c, 90, 270); move(a, [slide(0), slide(-4), slide(4), slide(0)], 700, 160, { times: 6 }); lift(b.right, -100, 350, 150); sound('miss', 350); shake(350, 200);
      const sweat = each(3, i => { const s = put(56 + i * 34, 150, 1, p('M0 -12 C8 0 8 8 0 10 C-8 8 -8 0 0 -12Z', '#8fdcff')); move(s, [0, 1, 0], 700 + i * 180, 700, { times: 2 }); return move(s, [slide(0), slide((i - 1) * 14, 40)], 700 + i * 180, 700, { times: 2 }); });
      return [indoors('#ffd0c4', '#a5614f'), rays(270, 180, '#ffffff44'), a, b, sweat, burst('Ahem', 250, 90, 350, 1.1, RED)];
    } }],
    awaken: ({ life }) => [
      { time: 1800, say: 'Something is different today.', draw() {
        const a = person(me(life, { mood: 30 }), 180); move(a, [slide(-3), slide(3)], 0, 70, { times: 24, alt: true }); sound('power', 300); sound('boom', 1450); shake(700, 1000);
        const glow = move(put(180, 230, 1, dot(0, 0, 90, '#ffe14d'), dot(0, 0, 66, '#fff')), ['scale(.2)', 'scale(.8)', 'scale(.5)', 'scale(3.6)'], 0, 1750); move(glow, [0.2, 0.9], 0, 1500);
        return [night(), glow, a, each(4, i => { const z = line(`M${40 + i * 90} -10 L${60 + i * 90} 90 L${36 + i * 90} 110 L${64 + i * 90} 230`, '#fff', 7); return move(z, [0, 1, 0], 300 + i * 260, 200); }), flash(1600, '#fff', 400)];
      } },
      { time: 2700, title: OL.powerName(life), draw: () => [SHOW[life.power.id](person(me(life, { mood: 100 }), 180), life), burst(OL.powers[life.power.id].sound.replace(/[!.]+$/, ''), 180, 66, 900, 0.9)] }],
    costume: ({ life }) => { const hero = life.power.path === 'hero'; return [
      { time: 1500, say: hero ? 'There is not a lot of room in here.' : 'The sewing machine has not stopped for nine days.', draw() {
        const bits = each(7, i => { const c = put(180, 200, 1, i % 2 ? p('M-16 -14 L16 -14 L20 14 L-20 14Z', WEAR[i]) : line('M-10 -10 L10 10', WEAR[i], 12)); return move(c, [slide(0), `${slide((i - 3) * 60, -170)} rotate(${i * 90}deg)`, `${slide((i - 3) * 80, 200)} rotate(${i * 200}deg)`], 150 + i * 130, 800, { ease: 'ease-out' }); });
        const booth = move(put(180, 356, 1, box(-60, -230, 120, 230, RED, { stroke: INK, 'stroke-width': 5 }), box(-46, -206, 92, 150, '#33415c'), el('g', { transform: 'translate(-46 -156)', opacity: 0.45 }, el('g', { transform: 'scale(.92)' }, OL.portrait(plain(life)).firstChild)), box(-46, -206, 92, 150, 'none', { stroke: INK, 'stroke-width': 3 }), box(-60, -246, 120, 20, '#a2222f', { stroke: INK, 'stroke-width': 4 })), ['rotate(-3deg)', 'rotate(3deg)'], 0, 90, { times: 15, alt: true }); sound('whoosh', 100); sound('whoosh', 600); sound('drum', 800);
        return [night(), bits, booth];
      } },
      { time: 2900, title: life.power.alias, say: hero ? 'The city sleeps a little better.' : 'Somewhere, a dog starts to howl.', draw() {
        const a = person(me(life, { mood: hero ? 90 : 70 }), 180, { size: 1.2 }); move(a, [slide(0, -420), slide(0, 8), slide(0)], 100, 420, { ease: 'ease-in' }); sound('thud', 480); shake(480, 400); sound('win', 700);
        lift(a.right, hero ? -165 : -130, 700, 200); lift(a.left, hero ? 40 : 130, 700, 200);
        return [roof(), rays(180, 200, hero ? '#ffe14d33' : '#ff4d5e33'), a, smoke(180, 350, 480), each(2, i => move(line(`M${60 + i * 240} -10 L${40 + i * 250} 70 L${66 + i * 240} 80 L${50 + i * 250} 170`, '#fff', 6), [0, hero ? 0 : 1, 0], 1100 + i * 300, 200))];
      } }]; },
    exposed: ({ life }) => [{ time: 3100, title: 'It was you', say: 'Every screen in the country has the same face on it.', draw() {
      const bust = (look, big) => put(180, 262, big, el('g', { transform: 'translate(-50 -100)' }, OL.portrait(look).firstChild));
      const masked = bust(me(life, { mood: 40, mask: life.power.path === 'hidden' || !life.power.path ? 'hero' : life.power.path }), 1.7), bare = bust({ ...plain(life), mood: 10 }, 1.7);
      hide(masked, 1100); show(bare, 1100); [500, 1080, 1500, 1900].forEach(t => sound('click', t)); sound('drum', 0); sound('bad', 1150);
      return [cover('#17203c'), box(26, 60, 308, 236, '#2f86e0', { stroke: INK, 'stroke-width': 12 }), masked, bare, box(32, 244, 296, 46, RED), words('BREAKING NEWS', 180, 277, 30, '#fff'), box(150, 300, 60, 26, INK), box(110, 324, 140, 12, INK), el('g', { opacity: 0.6 }, [500, 1060, 1500, 1900].map(t => flash(t, '#fff', 180))), burst('Gasp', 280, 60, 1200, 0.9)];
    } }],
    raid: () => [{ time: 2000, draw() {
      sound('siren', 0); [300, 480, 660].forEach(t => sound('thud', t + 500)); shake(800, 500);
      const door = put(180, 356, 1, box(-62, -240, 124, 240, '#8a5a33', { stroke: INK, 'stroke-width': 5 }), box(-46, -222, 92, 80, '#6d4526'), box(-46, -124, 92, 100, '#6d4526'), dot(46, -124, 7, GOLD)); move(door, ['rotate(0deg)', 'rotate(-1.5deg)', 'rotate(1.5deg)', 'rotate(0deg)'], 780, 180, { times: 4 });
      return [indoors('#26182f', '#150c1c'), windowPane(20, 90, '#3a4870'), windowPane(252, 90, '#3a4870'), door, sirens(), burst('Knock', 100, 80, 800, 0.9), burst('Knock', 262, 130, 1150, 1.1)];
    } }],
    conquer({ life, n }) {
      const land = OL.lands[n - 1], all = n >= OL.lands.length, look = me(life, { mood: 90 });
      const crew = () => each(5, i => { const m = person({ look: 777 + i * 1931, age: 30, mood: 60 }, i * 48 - 10, { size: 0.62 }); walk(m, -260, 40, 200 + i * 60, 1300); lift(m.right, -165, 1650, 150); return m; });
      if (n < 5) return [{ time: 3000, title: land.name, say: ['It is not much. It is a start.', 'You have changed the hold music.', 'It is a very good flag. You had it ready.', 'The stamps already have your face on them.'][n - 1], draw() {
        const f = put(268, 340, 1.2, flag(look)); move(f, [slide(0, 330), slide(0)], 700, 900); sound('drum', 200); sound('win', 1650);
        return [[street(), [day(), town()], [day(), el('g', { transform: 'translate(10 70) scale(1.7 2.5)' }, PICTURES.banks())], [day(), p('M-40 330 L40 200 L120 300 L210 180 L400 330Z', '#5f8a5a')]][n - 1], f, ground('#4a5a3c', 338), crew()];
      } }];
      const planet = { time: all ? 2300 : 3000, title: all ? '' : land.name, say: all ? 'One by one, they all go up.' : 'Twenty-six leaders, one long table.', draw() {
        const g = globe(180, 215, 130); move(g, ['scale(.4) rotate(-40deg)', 'scale(1) rotate(0deg)'], 0, 700); sound('drum', 300);
        return [space(), g, each(all ? 9 : 4, i => { sound('hit', 700 + i * 140); return pop(put(100 + (i * 61) % 170, 150 + (i * 43) % 140, 0.26, flag(look)), 700 + i * 140); })];
      } };
      return all ? [planet, { time: 3400, title: 'The whole world', say: 'There is nobody left to defeat. It is a bit quiet.', draw() {
        const a = person({ ...look, crown: true }, 180, { y: 316, size: 1.05 }); lift(a.right, -150, 900, 300); sound('win', 200); sound('bells', 1100);
        return [cover('#2a0f33'), each(5, i => box(i * 80 - 10, -40, 40, 330, '#a2222f')), rays(180, 200, '#ffd23d22'), p('M96 356 L110 96 L140 150 L180 70 L220 150 L250 96 L264 356Z', '#48325a', { stroke: INK, 'stroke-width': 4 }), box(90, 316, 180, 20, GOLD, { stroke: INK, 'stroke-width': 3 }), ground('#150c1c', 336), a, forever(globe(318, 300, 30), [slide(0), slide(0, -10)], 900), confetti(400, [GOLD, '#fff', '#a55bd1'])];
      } }] : [planet];
    },
    lair: ({ life, n }) => [{ time: 3100, title: OL.lairs[n - 1].name, say: ['The henchmen fight over the good stool.', 'Your laugh comes back four times.', 'It is warm, it is loud and it has a slide.', 'A whale looks in, and nods.', 'The whole world fits in the window.'][n - 1], draw() {
      const banner = OL.scene(['lair', 'lair', 'volcano', 'undersea', 'orbit'][n - 1]);
      for (const [k, v] of Object.entries({ x: 0, y: 40, width: 900, height: 300 })) banner.setAttribute(k, v);
      banner.removeAttribute('class');
      const a = person(me(life, { mood: 90 }), 70); lift(a.left, 140, 1700, 250); lift(a.right, -140, 1700, 250); sound('drum', 0); sound('win', 1600);
      return [cover('#0b0d14'), move(put(0, 0, 1, banner), [slide(-270), slide(-440)], 0, 3000), a, ground('#0b0d14', 356), burst('Mwahaha', 190, 90, 1750, 0.9)];
    } }],
    wedding: ({ life, who }) => [{ time: 3300, title: `${life.name} and ${who.name}`, say: 'Nobody drops the ring. It is a small miracle.', draw() {
      const a = person(me(life, { mood: 100, mask: '' }), 116), b = person({ ...them(who), mood: 100, mask: '' }, 244, { flip: true });
      walk(a, -150, 0, 0, 1000); walk(b, -150, 0, 0, 1000); [a, b].forEach(x => { lift(x.right, -70, 1100, 250); move(x, ['rotate(0deg)', 'rotate(7deg)'], 1500, 300); }); sound('bells', 200); sound('win', 1800);
      const heart = pop(put(180, 130, 1, p('M0 34 C-60 -6 -40 -50 0 -20 C40 -50 60 -6 0 34Z', '#ff4d7a', { stroke: INK, 'stroke-width': 4 })), 1750); forever(heart, [1, 0.85], 300);
      return [day(), line('M50 356 L50 170 C50 40 310 40 310 170 L310 356', '#fff', 14), each(17, i => { const t = Math.PI * i / 16; return dot(180 - Math.cos(t) * 130, 176 - Math.sin(t) * 104, 13, ['#ff9d8f', '#fff', '#d45cb4', GOLD][i % 4]); }), a, b, heart, confetti(1700, ['#ffc4d6', '#fff', '#ff9d8f'])];
    } }],
    baby: ({ life, who }) => [{ time: 2800, title: who.name, say: who.age ? '"You will do."' : 'Very small, very loud and all yours.', draw() {
      const partner = OL.living(life, 'spouse')[0] || OL.living(life, 'partner')[0];
      const a = person({ ...plain(life), mood: 100 }, 64), b = partner && person({ ...them(partner), mood: 100, mask: '' }, 298, { flip: true });
      const small = who.age > 3 ? person({ ...them(who), mood: 80 }, 180) : put(180, 300, 1.15, el('g', { transform: 'translate(-50 -96)' }, OL.portrait({ ...them(who), mood: 90 }).firstChild));
      move(small, [slide(0, 60), slide(0, -10), slide(0)], 500, 450); show(small, 500); wave(a.right, 1200); sound('cry', 700); sound('good', 1700);
      return [indoors('#d9ecf7', '#b98350'), windowPane(135, 50), a, b, small, who.age <= 3 && [box(108, 292, 144, 60, '#fffaf0', { stroke: INK, 'stroke-width': 3 }), each(8, i => box(118 + i * 17, 292, 5, 60, '#e2c18f')), box(102, 284, 156, 12, '#a86d3a')], who.age <= 3 && burst('Waaah', 250, 180, 700, 0.8)];
    } }],
    champion: ({ life }) => [{ time: 3200, title: 'Champion', say: `${OL.sportOf(life).name}. Title number ${life.career.titles}.`, draw() {
      const a = person(me(life, { mood: 100 }), 180, { y: 300 }), cupUp = put(180, 118, 1, trophy()); lift(a.left, 160, 500, 250); lift(a.right, -160, 500, 250); move(cupUp, [slide(0, 130), slide(0, -8), slide(0)], 500, 350); sound('win', 500); sound('win', 1500);
      return [cover('#33415c'), rays(180, 160, '#ffffff1f'), el('g', { transform: 'translate(-20 90) scale(1.2 1.6)' }, crowd(10, 7)), box(120, 298, 120, 70, GOLD, { stroke: INK, 'stroke-width': 4 }), words('1', 180, 346, 40), box(36, 324, 84, 50, '#c9ced6', { stroke: INK, 'stroke-width': 4 }), box(240, 332, 84, 40, '#c98f56', { stroke: INK, 'stroke-width': 4 }), a, cupUp, confetti(500), el('g', { opacity: 0.4 }, [700, 1200, 1600, 2100].map(t => flash(t, '#fff', 120)))];
    } }],
    rise: ({ life }) => { const job = OL.careers[life.career.id].titles[life.career.level]; return [{ time: 2500, draw: () => newspaper(life, job, `${life.name} ${life.last} moves up`, photo(me(life, { mood: 90 }))) }]; },
    paper: ({ life, what }) => [{ time: 3000, draw: () => newspaper(life, ...OL.papers[what], framed(PICTURES[what.split('-')[1]](), -100, -38)) }],
    feat: ({ life, what }) => { const feat = OL.powers[life.power.id].feats.find(f => f.id === what); return [{ time: 2900, title: feat.label, draw: () => (FEATS[what] || SHOW[life.power.id])(person(me(life, { mood: 100 }), 180), life) }]; },
    fight: ({ life, who, won }) => {
      const foe = who ? { ...them(who), mood: 30, mask: life.power.path === 'hero' ? 'villain' : 'hero' } : { ...EXTRA(4), mask: 'villain' };
      return [
        { time: 1900, draw() {
          const a = person(me(life, { mood: 40 }), 60), b = person(foe, 300, { flip: true });
          [a, b].forEach(x => { move(x, [slide(0), slide(66), slide(30), slide(72), slide(24), slide(70)], 200, 1300, { ease: 'ease-in' }); lift(x.right, -95, 300, 150); }); [430, 950, 1450].forEach(t => { sound('thud', t); shake(t, 220); }); sound('whoosh', 150);
          return [roof(), rays(180, 220, '#ffffff1f'), a, b, burst('Pow', 170, 150, 430), burst('Krak', 220, 90, 950, 1.1, RED), burst('Biff', 120, 80, 1450, 1.1, '#8fdcff')];
        } },
        { time: 2000, title: won ? 'You win' : 'Ouch', say: won ? 'They will be back. They always are.' : 'It is in the paper. There is a photo.', draw() {
          const a = person(me(life, { mood: won ? 100 : 10 }), 130), b = person({ ...foe, mood: won ? 10 : 100 }, 250, { flip: true });
          const loser = won ? b : a, winner = won ? a : b; move(loser, [`${slide(0)} rotate(0deg)`, `${slide(-150, -640)} rotate(${won ? 620 : -620}deg)`], 150, 700, { ease: 'ease-out' }); lift(winner.right, -165, 700, 200); sound('boom', 150); shake(150, 500);
          return [roof(), a, b, twinkle(won ? 330 : 40, 60, 850)];
        } }];
    },
    save: ({ life, who }) => [{ time: 3000, title: `Welcome back, ${who.name}`, draw() {
      const b = person({ ...them(who), age: who.age, mood: 100, mask: '' }, 210), a = person(me(life, { mood: 100 }), 70); show(b, 1100); move(b, [slide(0, 60), slide(0, -30), slide(0)], 1100, 500); lift(a.right, -95, 300, 300); wave(b.right, 1700); sound(life.power && life.power.id === 'rewind' ? 'rewind' : 'power', 200); sound('win', 1300);
      const stone = put(210, 340, 0.9, grave(who.name, who.age)); hide(stone, 1100);
      return [graves(), move(p('M150 -40 L270 -40 L310 360 L110 360Z', '#fff6c855'), [0, 1], 300, 600), stone, a, b, flash(1050, '#fff', 350), burst('Surprise', 220, 90, 1500, 0.85)];
    } }],
    trip: ({ life, what }) => [
      { time: 1700, draw() {
        const plane = put(0, 0, 1, p('M-26 0 C-26 -10 20 -10 34 0 C20 10 -26 10 -26 0Z M-4 -4 L-18 -28 L-6 -28 L12 -4Z M-4 4 L-18 28 L-6 28 L12 4Z', '#fff', { stroke: INK, 'stroke-width': 3 }));
        move(plane, [`${slide(50, 300)} rotate(-40deg)`, `${slide(150, 190)} rotate(-20deg)`, `${slide(310, 120)} rotate(10deg)`], 100, 1400); sound('whoosh', 100); sound('ding', 1400);
        return [cover('#8ecbe8'), p('M-20 260 C40 200 120 240 150 300 C160 360 60 400 -20 380Z M200 60 C260 20 380 40 380 120 C360 200 260 200 230 150 C210 130 180 90 200 60Z M250 280 C300 260 340 290 330 340 C290 360 240 330 250 280Z', '#9cc97a', { stroke: '#fff', 'stroke-width': 4 }), el('path', { d: 'M50 300 C110 200 200 150 310 120', fill: 'none', stroke: RED, 'stroke-width': 5, 'stroke-dasharray': '12 10' }), line('M302 112 L318 128 M318 112 L302 128', RED, 7), plane];
      } },
      { time: 2600, title: `Greetings from ${OL.trips[what].card}`, draw() { const a = person(me(life, { mood: 100, mask: '', age: OL.bodyAge(life) }), 270); wave(a.right, 300); sound('good', 100); return [TRIPS[what](), a]; } }],
    versus: ({ life }) => [{ time: 2000, title: life.match.final ? 'Title match' : 'First match', draw() {
      const big = (look, x, y) => put(x, y, 1.75, el('g', { transform: 'translate(-50 -100)' }, OL.portrait(look).firstChild));
      const a = big(me(life, { mood: 40 }), 90, 400), b = big({ look: OL.faceOf({ name: life.match.foe, id: 0 }), age: 30, mood: 20, mask: life.career.open ? 'villain' : '' }, 280, 186); move(a, [slide(-160), slide(6), slide(0)], 0, 450); move(b, [slide(160), slide(-6), slide(0)], 150, 450); sound('drum', 0); sound('boom', 650); shake(650, 350);
      return [cover('#2f86e0'), p('M-40 220 L400 120 L400 -40 L-40 -40Z', RED), b, p('M-40 232 L400 132 L400 440 L-40 440Z', '#2f86e0'), line('M-40 226 L400 126', '#fff', 10), a, words(life.name.toUpperCase().slice(0, 12), 262, 330, 32, '#fff'), words(life.match.foe.toUpperCase().slice(0, 16), 110, 60, 28, '#fff'), burst('VS', 180, 200, 600, 1.5, GOLD, 5000)];
    } }],
    graduate: ({ life, degree }) => [{ time: 2900, title: degree ? OL.courses[degree].name : 'Finished school', say: degree ? 'You have letters after your name now.' : `Final grade: ${OL.letter(life.finalGrade)}. It is over. It is really over.`, draw() {
      const caps = each(9, i => { const c = put(20 + i * 40, 250, 1, p('M-24 0 L0 -11 L24 0 L0 11Z', INK), box(-12, 3, 24, 9, INK), line('M20 0 L20 16', GOLD, 3)); return move(c, [slide(0), `${slide((i % 3 - 1) * 20, -190 - (i * 37) % 50)} rotate(${i % 2 ? 260 : -260}deg)`, `${slide((i % 3 - 1) * 34, 200)} rotate(${i % 2 ? 520 : -520}deg)`], 600 + (i * 60) % 200, 1700, { ease: 'ease-out' }); });
      const a = person(plain(life), 180); lift(a.right, -165, 550, 200); lift(a.left, 165, 550, 200); move(a, [slide(0), slide(0, -26), slide(0)], 600, 400); sound('win', 600);
      return [day(), box(40, 150, 280, 190, '#d8a273'), p('M30 152 L180 80 L330 152Z', '#7d3f33'), each(5, i => box(62 + i * 54, 180, 22, 150, '#f0d9a0')), [50, 110, 250, 312].map((x, i) => { const f = person(EXTRA(i, life.age, 90), x, { size: 0.86 }); lift(f.right, -160, 600, 200); return f; }), a, caps];
    } }],
    dream: ({ life, goal }) => [{ time: 3100, title: OL.goals[goal].name, say: 'It came true.', draw() {
      const a = person(plain(life), 110, { size: 0.8, y: 330 }); lift(a.right, -140, 1100, 400); sound('ding', 200); sound('win', 1300);
      const star = put(262, 130, 1, p('M0 -60 L16 -18 L60 -18 L26 10 L38 54 L0 28 L-38 54 L-26 10 L-60 -18 L-16 -18Z', GOLD, { stroke: INK, 'stroke-width': 4 })); move(star, ['scale(.05) rotate(0deg)', 'scale(.12) rotate(40deg)', 'scale(1.2) rotate(330deg)', 'scale(1) rotate(360deg)'], 100, 1400);
      return [sky('#121a36', '#3a3f7a'), stars(50), rays(262, 130, '#ffd23d2b'), p('M-40 360 C60 300 180 320 400 370 L400 440 L-40 440Z', '#1d2b45'), star, a, each(8, i => move(put(262, 130, 1, dot(0, 0, 5, i % 2 ? '#fff' : GOLD)), ['scale(0)', `${slide(Math.cos(i * 0.785) * 120, Math.sin(i * 0.785) * 120)} scale(1)`, `${slide(Math.cos(i * 0.785) * 150, Math.sin(i * 0.785) * 150)} scale(0)`], 1250, 800, { ease: 'ease-out' }))];
    } }],
    school: ({ life }) => [{ time: 2900, title: 'First day of school', say: 'The bag is bigger than you are.', draw() {
      const a = person(plain(life), 60, { size: 1.15 }), parent = OL.living(life, 'parent')[0];
      const bag = p('M-52 -118 C-84 -118 -88 -30 -60 -24 L-22 -24 L-22 -118Z', RED, { stroke: INK, 'stroke-width': 4 }); a.breath.in.prepend(bag); walk(a, 0, 150, 500, 1900); sound('bells', 200);
      const mum = parent && person({ ...them(parent), mood: 90 }, 26, { size: 0.95 }); if (mum) wave(mum.right, 300);
      return [day(), box(170, 130, 210, 210, '#e8a06a', { stroke: INK, 'stroke-width': 4 }), p('M160 134 L275 60 L390 134Z', '#a5402d', { stroke: INK, 'stroke-width': 4 }), words('SCHOOL', 270, 170, 30, '#fff'), box(236, 240, 60, 100, INK), box(188, 190, 36, 40, '#8ecbe8'), box(308, 190, 36, 40, '#8ecbe8'), ground('#6fb85c', 336), mum, a];
    } }],
    loss: ({ life, who }) => [{ time: 3400, title: `Goodbye, ${who.name}`, say: `Your ${OL.roleLabel(who)}. ${who.age} years.`, draw() {
      const a = person({ ...plain(life), mood: 10 }, 90); lift(a.right, -30, 0, 1); sound('sad', 200);
      return [graves(), rain(), put(240, 344, 1, grave(who.name, who.age)), a, put(116, 262, 1.15, umbrella('#33415c')), each(3, i => pop(put(210 + i * 28, 352, 1, line('M0 0 L0 -20', '#2f7a3f', 3), dot(0, -23, 7, ['#fff', '#ff9d8f', GOLD][i])), 900 + i * 260))];
    } }],
  };
  OL.scenes = Object.keys(SCENES);

  // ---------- the player ----------
  const html = (tag, cls, text = '') => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n; };
  // Plays a scene, then calls done(). If a scene cannot be drawn, the game simply goes on.
  OL.cutscene = (cue, done) => {
    const stage = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'cut-stage', 'aria-hidden': 'true' });
    const title = html('p', 'cut-title'), say = html('p', 'cut-say'), skip = html('button', 'cut-skip', 'Skip');
    const d = html('dialog', 'cut');
    const text = html('div', 'cut-text');
    skip.type = 'button';
    d.setAttribute('aria-label', 'Cutscene');
    text.setAttribute('role', 'status');
    text.append(title, say);
    d.append(skip, stage, text);
    let shots = [], at = -1, began = 0, timers = [], running = [], over = false;
    const clear = () => { timers.forEach(clearTimeout); running.forEach(a => a.cancel()); timers = []; running = []; };
    const end = () => { if (over) return; over = true; clear(); d.close(); d.remove(); done(); };
    const play = (node, frames, options) => running.push(node.animate(frames, calm() ? { ...options, duration: 1, iterations: 1 } : options));
    function next() {
      clear();
      if (++at >= shots.length) return end();
      const now = shots[at];
      shot = { moves: [], sounds: [], shakes: [] };
      try {
        const camera = el('g', {}, now.draw());
        stage.replaceChildren(camera);
        for (const m of shot.moves) play(...m);
        // Long words need longer on screen.
        const time = Math.max(now.time, 700 + ((now.say || '').length + (now.title || '').length) * 48);
        if (!calm()) {
          for (const [delay, duration] of shot.shakes) running.push(camera.animate([0, 7, -6, 5, -3, 0].map((x, i) => ({ transform: slide(x, i % 2 ? -4 : 3) })), { delay, duration }));
          const wide = 'circle(80% at 50% 55%)', shut = 'circle(0% at 50% 55%)'; // opens and closes like an old cartoon
          if (at === 0) running.push(stage.animate([{ clipPath: shut }, { clipPath: wide }], { duration: 320, easing: 'ease-out' }));
          if (at === shots.length - 1) running.push(stage.animate([{ clipPath: wide }, { clipPath: shut }], { delay: time - 260, duration: 260, easing: 'ease-in', fill: 'forwards' }));
        }
        for (const [name, delay] of shot.sounds) timers.push(setTimeout(() => OL.sound(name), delay));
        timers.push(setTimeout(next, time));
      } catch (error) {
        console.error(error);
        return end();
      }
      title.textContent = now.title || '';
      say.textContent = now.say || '';
      text.classList.remove('in'); void text.offsetWidth; text.classList.add('in'); // starts the words again
      began = performance.now();
    }
    skip.addEventListener('click', e => { e.stopPropagation(); end(); });
    d.addEventListener('click', () => { if (performance.now() - began > 250) next(); });
    d.addEventListener('cancel', e => { e.preventDefault(); end(); });
    document.body.append(d);
    d.showModal();
    try { shots = SCENES[cue.id](cue).filter(Boolean); } catch (error) { console.error(error); return end(); }
    next();
  };
})();
