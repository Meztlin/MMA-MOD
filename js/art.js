// Everything drawn: people who age, and the places where life happens. All of it is made from simple shapes here, no image files.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined) n.setAttribute(k, v);
    n.append(...kids.flat(Infinity).filter(Boolean));
    return n;
  };
  const INK = '#1b2430';
  const SKIN = ['#ffdfc4', '#f3c9a5', '#e6ae82', '#cf9161', '#b07343', '#8d5630', '#6c3f22', '#4d2c19'];
  const HAIR = ['#1d1a1c', '#3b2417', '#6b3f1f', '#a3632a', '#d79a3d', '#c4472c', '#2c3350', '#8b8f96'];
  const WEAR = ['#e8503a', '#2f86e0', '#4ea52b', '#f0a800', '#8b5bd1', '#16a096', '#d45cb4', '#3a4a5c'];
  const p = (d, fill, more) => el('path', { d, fill, ...more });
  const line = (d, stroke = INK, w = 2) => el('path', { d, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

  // Hair in front of and behind the head. The head is centred on 50, 46.
  const STYLES = [
    { front: 'M28 45 C26 20 74 18 72 45 C68 34 58 30 50 30 C42 30 32 34 28 45Z' }, // short
    { front: 'M27 46 C22 18 78 16 73 46 C70 36 64 33 40 31 C34 34 30 38 27 46Z' }, // side parting
    { back: 'M25 44 C20 10 80 10 75 44 L79 78 C70 84 30 84 21 78Z', front: 'M28 46 C27 22 73 22 72 46 C68 34 60 31 50 27 C42 33 32 35 28 46Z' }, // long
    { back: 'M22 42 C10 32 22 6 50 8 C78 6 90 32 78 42 C88 60 74 70 70 62 L30 62 C26 70 12 60 22 42Z', front: 'M28 42 C28 22 72 22 72 42 C64 30 36 30 28 42Z' }, // big curls
    { back: 'M40 16 C40 4 60 4 60 16 C60 24 40 24 40 16Z', front: 'M28 44 C26 18 74 18 72 44 C66 30 34 30 28 44Z' }, // bun
    { front: 'M30 36 C32 24 40 10 50 24 C54 8 64 14 68 24 C74 28 72 36 71 42 C64 32 40 30 29 43Z' }, // tufts
    { back: 'M25 44 C22 14 78 14 75 44 L77 62 C73 68 66 66 66 58 L34 58 C34 66 27 68 23 62Z', front: 'M28 44 L28 38 C32 20 68 20 72 38 L72 44 C66 40 34 40 28 44Z' }, // bob with a fringe
    { front: 'M29 41 C30 25 70 25 71 41 C66 31 34 31 29 41Z' }, // cropped
  ];

  OL.colours = ({ look, mask }) => ({ skin: SKIN[look % 8], wear: mask === 'hero' ? '#2f6fe0' : mask === 'villain' ? '#5b2a86' : WEAR[Math.floor(look / 512) % 8] });
  // look: any whole number. The same number always gives the same face.
  OL.portrait = ({ look, age, mood = 60, smart = false, mask = '', crown = false, gone = false }) => {
    const skin = SKIN[look % 8];
    const style = STYLES[Math.floor(look / 8) % 8];
    const { wear } = OL.colours({ look, mask });
    const base = HAIR[Math.floor(look / 64) % 7];
    const hair = age >= 68 ? '#e4e4e8' : age >= 52 ? '#9a9da6' : base;
    const baby = age < 4, kid = age < 13, old = age >= 62;
    const w = baby ? 25 : kid ? 23 : 21, tall = baby ? 22 : kid ? 23 : 25;
    const sad = mood < 35, glad = mood >= 65;
    const eye = baby || kid ? 3.6 : 2.9;
    const mouth = glad ? 'M41 57 C45 64 55 64 59 57' : sad ? 'M42 61 C46 56 54 56 58 61' : 'M43 59 L57 59';
    const size = baby ? 0.8 : kid ? 0.86 : age < 18 ? 0.94 : 1;
    return el('svg', { viewBox: '0 0 100 100', class: `face${gone ? ' gone' : ''}`, 'aria-hidden': 'true' }, el('g', { transform: `translate(${50 - 50 * size} ${100 - 100 * size}) scale(${size})` },
      mask && p('M18 100 C12 84 24 70 34 72 L66 72 C76 70 88 84 82 100Z', mask === 'hero' ? '#e8503a' : INK, { class: 'worn' }),
      !baby && style.back && p(style.back, hair, { class: 'behind' }),
      p(kid ? 'M22 100 C23 82 36 76 50 76 C64 76 77 82 78 100Z' : 'M13 100 C15 80 34 75 50 75 C66 75 85 80 87 100Z', wear, { stroke: INK, 'stroke-width': 2, class: 'worn' }),
      mask && p('M50 80 L58 88 L50 97 L42 88Z', '#ffe14d', { stroke: INK, 'stroke-width': 1.5, class: 'worn' }),
      p('M42 62 L58 62 L58 77 C54 81 46 81 42 77Z', skin),
      el('ellipse', { cx: 50 - w, cy: 49, rx: 4, ry: 5, fill: skin }), el('ellipse', { cx: 50 + w, cy: 49, rx: 4, ry: 5, fill: skin }),
      el('ellipse', { cx: 50, cy: 47, rx: w, ry: tall, fill: skin }),
      (baby || glad) && [el('circle', { cx: 36, cy: 54, r: 4, fill: '#ff705033' }), el('circle', { cx: 64, cy: 54, r: 4, fill: '#ff705033' })],
      mask && p('M27 40 C36 36 44 40 50 43 C56 40 64 36 73 40 C74 52 60 56 50 49 C40 56 26 52 27 40Z', mask === 'hero' ? '#e8503a' : INK),
      mask && [el('circle', { cx: 41, cy: 46, r: 4.6, fill: '#fff' }), el('circle', { cx: 59, cy: 46, r: 4.6, fill: '#fff' })],
      el('g', { class: 'eyes' }, dot(41, 47, eye, INK), dot(59, 47, eye, INK), dot(42.2, 45.8, 1, '#fff'), dot(60.2, 45.8, 1, '#fff')),
      !mask && !baby && [line(sad ? 'M36 41 L45 38' : 'M36 39 C39 37 43 37 45 39', old ? '#77777f' : INK, 1.8), line(sad ? 'M55 38 L64 41' : 'M55 39 C57 37 61 37 64 39', old ? '#77777f' : INK, 1.8)],
      line('M50 50 L48.5 54 L51 54', '#00000040', 1.6),
      line(mouth, INK, 2.2),
      old && [line('M31 52 L35 54', '#00000038', 1.4), line('M69 52 L65 54', '#00000038', 1.4), line('M40 33 L60 33', '#00000028', 1.4)],
      baby ? line('M50 25 C46 18 56 16 54 23', hair, 3) : p(style.front, hair),
      smart && !mask && !baby && [el('circle', { cx: 41, cy: 47, r: 7, fill: '#ffffff30', stroke: INK, 'stroke-width': 1.8 }), el('circle', { cx: 59, cy: 47, r: 7, fill: '#ffffff30', stroke: INK, 'stroke-width': 1.8 }), line('M48 47 L52 47', INK, 1.8)],
      crown && p('M33 25 L30 8 L41 17 L50 5 L59 17 L70 8 L67 25Z', '#ffc83d', { stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' })));
  };

  // Pets, in one simple face each. Ears and colour say what they are.
  OL.petFace = (kind, seed) => {
    const fur = ['#b9835a', '#8b8f96', '#e0b26e', '#f1ece2', '#5a4a42'][seed % 5];
    const long = kind === 'goat' || kind === 'rabbit';
    return el('svg', { viewBox: '0 0 100 100', class: 'face', 'aria-hidden': 'true' },
      long ? [el('ellipse', { cx: 34, cy: 22, rx: 7, ry: 22, fill: fur }), el('ellipse', { cx: 66, cy: 22, rx: 7, ry: 22, fill: fur })] : [p('M22 48 L24 14 L48 34Z', fur), p('M78 48 L76 14 L52 34Z', fur)],
      el('ellipse', { cx: 50, cy: 56, rx: 32, ry: 30, fill: fur }), el('ellipse', { cx: 50, cy: 69, rx: 16, ry: 12, fill: '#fff8ec' }),
      dot(38, 50, 4, INK), dot(62, 50, 4, INK), dot(39.5, 48.5, 1.3, '#fff'), dot(63.5, 48.5, 1.3, '#fff'),
      p('M44 62 L56 62 L50 68Z', INK), line('M50 68 L50 73 M50 73 C47 77 43 77 41 74 M50 73 C53 77 57 77 59 74', INK, 2));
  };
  const ICONS = {
    undo: 'M4 9 H15 A5 5 0 0 1 15 19 H8 M8 5 L4 9 L8 13',
    work: 'M3 8 H21 V20 H3Z M9 8 V5 H15 V8 M3 13 H21', people: 'M8.5 11 A3.5 3.5 0 1 0 8.5 4 A3.5 3.5 0 1 0 8.5 11 M2.5 20 C2.5 15 14.5 15 14.5 20 M16 10.5 A3 3 0 1 0 15 5 M17.5 14.5 C20 15 21.5 17 21.5 20',
    money: 'M12 21 A9 9 0 1 0 12 3 A9 9 0 1 0 12 21 M15 9 C14 7 9.5 7 9.5 9.8 C9.5 12.5 15 11.5 15 14.3 C15 17 10 17 9 15 M12 6 V18', activities: 'M12 3 L14.7 9 L21 9.7 L16.3 14 L17.6 20.4 L12 17.2 L6.4 20.4 L7.7 14 L3 9.7 L9.3 9Z',
    cup: 'M7 4 H17 V10 C17 17 7 17 7 10Z M7 6 H3 C3 10 5 11 7 11 M17 6 H21 C21 10 19 11 17 11 M12 15 V19 M8 20 H16',
  };
  OL.icon = name => el('svg', { viewBox: '0 0 24 24', class: 'icon', 'aria-hidden': 'true' }, line(ICONS[name], 'currentColor', 2));

  // ---------- places ----------
  const box = (x, y, w, h, fill, more) => el('rect', { x, y, width: w, height: h, fill, ...more });
  const dot = (cx, cy, r, fill) => el('circle', { cx, cy, r, fill });
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const cloud = (x, y, s = 1) => el('g', { fill: '#ffffffcc', class: 'cloud' }, el('ellipse', { cx: x, cy: y, rx: 20 * s, ry: 7 * s }), el('ellipse', { cx: x + 9 * s, cy: y - 5 * s, rx: 11 * s, ry: 8 * s }));
  const house = (x, w, wall, roof) => [box(x, 66, w, 36, wall), p(`M${x - 4} 67 L${x + w / 2} 45 L${x + w + 4} 67Z`, roof), box(x + 6, 74, 10, 10, '#fff4c2'), box(x + w - 16, 82, 10, 20, INK)];
  const tree = (x, y, leaf = '#3d9a56') => [box(x - 2, y, 5, 20, '#7a4b2b'), dot(x, y - 6, 13, leaf), dot(x + 8, y, 8, leaf)];
  const crowd = (top, rows) => each(rows, r => el('g', { class: 'crowd' }, each(31, i => dot(i * 12 + (r % 2) * 6, top + r * 9, 4, WEAR[(i * 5 + r * 3) % 8]))));
  const FLOOR = { stadium: ['#59b04a', '#ffffffaa'], track: ['#d9633f', '#fff'], pool: ['#38b6e0', '#ffffffb0'], ring: ['#efe6d2', '#e8503a'], rink: ['#e5f5fb', '#8fc7dd'] };
  const arena = kind => [box(0, 0, 360, 120, '#33415c'), each(4, i => p(`M${40 + i * 95} 0 L${10 + i * 95} 60 L${80 + i * 95} 60Z`, '#ffffff14')), crowd(28, 4), box(0, 62, 360, 8, INK), box(0, 70, 360, 50, FLOOR[kind][0]),
    kind === 'ring' ? [box(0, 74, 360, 3, FLOOR[kind][1]), box(0, 84, 360, 3, '#2f86e0'), box(300, 62, 7, 58, INK)] : each(kind === 'stadium' ? 1 : 3, i => box(0, 82 + i * 13, 360, 2, FLOOR[kind][1])),
    kind === 'stadium' && [el('ellipse', { cx: 210, cy: 98, rx: 60, ry: 14, fill: 'none', stroke: '#ffffffaa', 'stroke-width': 2 })]];

  const SCENES = {
    nursery: () => [box(0, 0, 360, 120, '#ffe7ad'), each(12, i => dot(14 + i * 31, 18 + (i % 3) * 20, 4, i % 2 ? '#fff6dc' : '#ffcf66')), box(0, 94, 360, 26, '#c98f56'), box(228, 58, 92, 38, '#fffaf0'), each(8, i => box(232 + i * 12, 58, 3, 38, '#e2c18f')), box(224, 54, 100, 6, '#a86d3a'), line('M276 0 L276 22 M256 22 L296 22', '#a86d3a', 2), dot(256, 30, 6, '#e8503a'), p('M270 26 L282 26 L276 38Z', '#2f86e0'), dot(296, 31, 6, '#4ea52b')],
    school: () => [box(0, 0, 360, 120, '#cfe9e4'), box(150, 14, 190, 62, '#2f5d50', { stroke: '#8a5a33', 'stroke-width': 5 }), line('M166 34 L206 34 M166 46 L190 46 M230 58 C236 30 262 30 268 58 M290 34 L322 34 M306 26 L306 42', '#ffffffc0', 2.5), box(0, 96, 360, 24, '#b98350'), each(3, i => [box(170 + i * 58, 88, 42, 5, '#e8b878'), box(174 + i * 58, 93, 3, 18, INK), box(204 + i * 58, 93, 3, 18, INK)])],
    campus: () => [box(0, 0, 360, 120, '#a9dcef'), cloud(120, 22), cloud(300, 18, 0.8), box(0, 96, 360, 24, '#69b157'), box(180, 50, 130, 48, '#d8a273'), box(228, 26, 34, 72, '#c58c5b'), p('M224 27 L245 4 L266 27Z', '#7d3f33'), dot(245, 40, 8, '#fff'), line('M245 40 L245 35 M245 40 L249 42', INK, 1.6), each(6, i => i !== 2 && i !== 3 && box(188 + i * 20, 62, 10, 16, '#fff4c2')), tree(158, 78), tree(334, 76)],
    home: () => [box(0, 0, 360, 120, '#aee0f5'), dot(322, 24, 13, '#ffd84d'), cloud(150, 24), cloud(250, 34, 0.7), box(0, 98, 360, 22, '#6fb85c'), house(134, 46, '#f4b183', '#a5402d'), house(196, 58, '#fdf1d6', '#38618c'), house(272, 48, '#c6e2b8', '#7a4b8f'), tree(262, 78), tree(344, 80)],
    office: () => [box(0, 0, 360, 120, '#dfe6ee'), box(150, 12, 200, 60, '#8ecbe8'), each(9, i => box(156 + i * 22, 40 - (i * 13) % 24, 16, 60, '#5d87a8')), box(150, 72, 200, 6, '#fff'), each(4, i => box(148 + i * 67, 12, 4, 66, '#fff')), box(0, 98, 360, 22, '#7b8794'), box(196, 84, 120, 6, '#a86d3a'), box(202, 90, 4, 22, INK), box(306, 90, 4, 22, INK), box(232, 62, 36, 22, INK), box(235, 65, 30, 16, '#7fdca4'), box(286, 74, 10, 10, '#e8503a')],
    stage: () => [box(0, 0, 360, 120, '#30174a'), p('M190 0 L130 104 L250 104Z', '#ffe14d38'), p('M270 0 L240 104 L340 104Z', '#ff705038'), box(0, 96, 360, 24, '#8a5a33'), each(6, i => p(`M${i * 14} 0 L${i * 14 + 12} 0 L${i * 14 + 8} 96 L${i * 14} 96Z`, i % 2 ? '#c22f3d' : '#a2222f')), each(4, i => p(`M${304 + i * 14} 0 L${316 + i * 14} 0 L${316 + i * 14} 96 L${308 + i * 14} 96Z`, i % 2 ? '#c22f3d' : '#a2222f')), line('M190 100 L190 58', '#d7dde4', 3), dot(190, 54, 6, '#d7dde4'), each(10, i => dot(20 + i * 36, 120, 13, '#170a26'))],
    prison: () => [box(0, 0, 360, 120, '#8b95a1'), each(7, r => each(9, c => box(c * 42 + (r % 2) * 20 - 20, r * 17, 40, 15, r % 2 ? '#97a1ad' : '#a1abb6'))), box(238, 14, 66, 40, '#bfe4f3'), each(5, i => box(244 + i * 13, 14, 4, 40, INK)), box(0, 100, 360, 20, '#66707c'), box(150, 82, 74, 8, '#e8e2d2'), box(150, 90, 4, 18, INK), box(220, 90, 4, 18, INK), line('M320 40 L320 62 M326 40 L326 62 M332 40 L332 62 M316 58 L336 44', '#e9edf1', 2)],
    palace: () => [box(0, 0, 360, 120, '#7a1f3d'), each(8, i => box(130 + i * 32, 0, 14, 120, '#8b2849')), box(0, 100, 360, 20, '#d9b25c'), box(222, 26, 48, 74, '#ffc83d'), box(228, 34, 36, 40, '#c22f3d'), box(216, 70, 60, 12, '#ffc83d'), dot(222, 24, 6, '#ffe58a'), dot(270, 24, 6, '#ffe58a'), p('M150 0 C160 40 176 50 196 52 L196 0Z', '#5b1430'), p('M342 0 C332 40 316 50 298 52 L298 0Z', '#5b1430')],
    city: () => [box(0, 0, 360, 120, '#17203c'), dot(312, 28, 17, '#fff1b8'), each(22, i => dot((i * 67) % 360, (i * 29) % 50, 1.1, '#fff')), each(11, i => { const h = 34 + (i * 23) % 44; return [box(96 + i * 25, 120 - h, 22, h, i % 2 ? '#2b3a66' : '#23305a'), each(3, k => box(100 + i * 25 + (k % 2) * 8, 126 - h + k * 9, 4, 5, (i + k) % 3 ? '#ffd84d' : '#3d4f85'))]; }), box(0, 106, 128, 14, '#0e152b'), box(20, 96, 16, 12, '#0e152b')],
    lair: () => [box(0, 0, 360, 120, '#26182f'), p('M0 0 L360 0 L360 18 L330 40 L310 16 L270 34 L250 12 L200 30 L170 10 L120 26 L90 8 L40 30 L0 12Z', '#3b2748'), box(0, 100, 360, 20, '#150c1c'), box(200, 46, 120, 50, '#48325a'), box(208, 52, 60, 28, '#7fdca4'), line('M212 72 L224 60 L236 70 L250 56 L264 66', '#26182f', 2), each(4, i => dot(280 + (i % 2) * 18, 58 + Math.floor(i / 2) * 16, 5, ['#ff4d5e', '#ffc83d', '#6ab2ff', '#8ccb5e'][i])), box(276, 86, 32, 5, '#ff4d5e')],
    volcano: () => [box(0, 0, 360, 120, '#3a1420'), p('M0 0 L110 0 L150 60 L120 120 L0 120Z', '#5a2230'), p('M360 0 L300 0 L278 54 L312 120 L360 120Z', '#5a2230'), box(0, 98, 360, 22, '#ff7a2f'), each(9, i => el('ellipse', { cx: 20 + i * 42, cy: 104 + (i % 3) * 5, rx: 18, ry: 3, fill: '#ffd23d' })), box(176, 74, 112, 10, '#1b2430'), box(186, 84, 6, 24, '#1b2430'), box(272, 84, 6, 24, '#1b2430'), box(212, 44, 40, 30, '#48325a'), box(217, 49, 30, 16, '#7fdca4'), dot(232, 70, 2.5, '#ff4d5e'), each(6, i => dot(140 + i * 30, 18 + (i * 17) % 40, 2.4, '#ffb03d'))],
    undersea: () => [box(0, 0, 360, 120, '#0d3f5c'), p('M120 0 L170 0 L120 120 L40 120Z', '#ffffff12'), p('M240 0 L270 0 L300 120 L230 120Z', '#ffffff12'), el('ellipse', { cx: 236, cy: 104, rx: 104, ry: 78, fill: '#8ecbe833', stroke: '#bfe4f3', 'stroke-width': 3 }), box(180, 66, 34, 40, '#48325a'), box(222, 52, 28, 54, '#5d4470'), box(258, 72, 40, 34, '#48325a'), each(6, i => box(186 + (i % 3) * 38, 74 + Math.floor(i / 3) * 14, 8, 7, '#ffe14d')), box(0, 104, 360, 16, '#0a2c40'), p('M118 26 C130 12 160 14 170 26 C160 38 130 38 118 26Z M112 16 L124 26 L112 36Z', '#ff9d5c'), dot(158, 23, 2, INK), each(5, i => el('circle', { cx: 330 - i * 5, cy: 80 - i * 16, r: 3 + i % 2, fill: 'none', stroke: '#bfe4f3', 'stroke-width': 1.5 }))],
    orbit: () => [box(0, 0, 360, 120, '#0b1026'), each(26, i => dot((i * 71) % 360, (i * 37) % 96, i % 4 ? 1 : 1.8, '#fff')), dot(250, 150, 92, '#2f86e0'), p('M190 86 C206 68 232 66 246 78 C240 94 214 100 196 112Z M268 72 C290 74 312 88 320 104 L286 104Z', '#4ea52b'), box(150, 26, 96, 14, '#7b8794'), box(184, 14, 28, 38, '#48325a'), dot(198, 33, 8, '#7fdca4'), box(120, 20, 26, 26, '#3a5fae'), box(250, 20, 26, 26, '#3a5fae'), line('M133 20 L133 46 M263 20 L263 46 M120 33 L146 33 M250 33 L276 33', '#9db7ea', 1.4), line('M198 14 L198 4', '#ff4d5e', 2), dot(198, 4, 2.6, '#ff4d5e')],
    throne: () => [box(0, 0, 360, 120, '#2a0f33'), each(5, i => [box(126 + i * 52, 0, 26, 74, '#a2222f'), p(`M${126 + i * 52} 74 L${139 + i * 52} 88 L${152 + i * 52} 74Z`, '#a2222f'), dot(139 + i * 52, 34, 7, '#ffc83d')]), box(0, 102, 360, 18, '#150c1c'), p('M206 104 L212 22 L226 40 L236 10 L246 40 L260 22 L266 104Z', '#48325a'), box(216, 66, 40, 24, '#c22f3d'), box(204, 88, 64, 8, '#ffc83d'), dot(310, 78, 18, '#2f86e0'), p('M300 70 C308 62 320 64 322 72 C316 80 304 82 300 70Z', '#4ea52b'), box(307, 96, 6, 8, '#ffc83d'), each(3, i => p(`M${20 + i * 34} 120 C${20 + i * 34} 96 ${42 + i * 34} 96 ${42 + i * 34} 120Z`, '#0d0613'))],
    park: () => [box(0, 0, 360, 120, '#ffd9b0'), dot(296, 52, 24, '#ff9d5c'), p('M0 90 C80 62 160 84 230 74 C290 66 330 80 360 72 L360 120 L0 120Z', '#8ab86a'), box(0, 104, 360, 16, '#6f9f55'), tree(150, 78, '#d98032'), tree(338, 76, '#c65b2e'), box(206, 88, 62, 5, '#8a5a33'), box(206, 78, 62, 4, '#8a5a33'), box(212, 92, 4, 16, INK), box(258, 92, 4, 16, INK), dot(186, 108, 3, INK), dot(180, 105, 2, INK)],
    shop: () => [box(0, 0, 360, 120, '#bfe6d6'), box(140, 30, 190, 72, '#fdf1d6'), each(10, i => box(136 + i * 20, 24, 20, 16, i % 2 ? '#e8503a' : '#fff')), box(154, 50, 70, 40, '#9ad7ea'), box(244, 50, 34, 52, '#a86d3a'), dot(272, 78, 2.5, '#ffc83d'), each(4, i => box(160 + i * 16, 76, 11, 14, WEAR[i])), box(290, 54, 28, 20, '#ffe14d'), box(0, 102, 360, 18, '#7b8794')],
  };
  OL.draw = { el, p, line, box, dot, each, cloud, house, tree, crowd, INK, WEAR };
  // Where this life is right now.
  OL.place = life => {
    if (life.prison) return 'prison';
    if (life.age < 5) return 'nursery';
    const c = life.career;
    if (c && c.id === 'athlete') return OL.sportOf(life).arena;
    if (life.power && life.power.path === 'hero') return 'city';
    if (life.power && life.power.path === 'villain') return OL.emp(life).lands >= 5 ? 'throne' : OL.emp(life).lair >= 5 ? 'orbit' : OL.emp(life).lair === 4 ? 'undersea' : OL.emp(life).lair === 3 ? 'volcano' : 'lair';
    if (c) return { musician: 'stage', actor: 'stage', politician: 'palace', business: 'shop', crime: 'lair', royal: 'palace' }[c.id];
    if (life.school) return life.school.at === 'college' ? 'campus' : 'school';
    return life.job ? 'office' : life.age >= 60 ? 'park' : 'home';
  };
  OL.scene = name => el('svg', { viewBox: '0 0 360 120', preserveAspectRatio: 'xMaxYMax slice', class: 'scene', 'aria-hidden': 'true' }, FLOOR[name] ? arena(name) : SCENES[name]());
  OL.lookNow = life => ({ look: life.look || OL.faceOf({ name: life.name, id: 0 }), age: OL.bodyAge(life), mood: life.stats.happiness, smart: life.stats.smarts >= 80,
    mask: life.power && ['hero', 'villain'].includes(life.power.path) ? life.power.path : '', crown: !!life.career && life.career.id === 'royal' });
})();
