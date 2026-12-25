import type { Team } from './data/teams';
import { FIELD_W, carrierOf, runner, type Play, type Player } from './sim/play';

const PITCH = (22 * Math.PI) / 180;
const SIN = Math.sin(PITCH);
const COS = Math.cos(PITCH);
const CAM_H = 8.6;
const CAM_BACK = 12.5;
const NEAR = 1.2;

export interface Popup { text: string; x: number; y: number; age: number }

export interface Scene {
  play: Play;
  home: Team;
  away: Team;
  popups: Popup[];
  /** 0-1, fades out after a hit. */
  shake: number;
  time: number;
}

type Pt = { x: number; y: number; s: number };

export function createRenderer(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d', { alpha: false })!;
  let W = 0;
  let H = 0;
  let focal = 0;
  let maxRatio = 2;
  let frameTime = 1 / 60;
  const cam = { x: FIELD_W / 2, y: 0 };
  const crowd = g.createPattern(makeCrowd(), 'repeat')!;
  /** Each player's fall, 0 standing to 1 flat, so going down is animated. */
  const tilt = new Map<number, number>();
  const stride = new Map<number, number>();

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, maxRatio);
    W = innerWidth;
    H = innerHeight;
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    focal = Math.min(H * 1.12, W * 0.62);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  addEventListener('resize', resize);
  resize();

  /** Field yards to screen pixels; `s` is pixels per yard at that depth. */
  function project(x: number, y: number, z = 0): Pt {
    const dy = y - cam.y;
    const dz = z - CAM_H;
    const depth = Math.max(NEAR, dy * COS - dz * SIN);
    const s = focal / depth;
    return { x: W / 2 + (x - cam.x) * s, y: H * 0.5 - (dy * SIN + dz * COS) * s, s };
  }
  /** The closest field line the camera can still see. */
  const nearY = () => cam.y - CAM_H * (SIN / COS) + 2;

  function addQuad(x0: number, y0: number, x1: number, y1: number) {
    const lo = Math.max(y0, nearY());
    if (y1 <= lo) return;
    const a = project(x0, lo), b = project(x1, lo), c = project(x1, y1), d = project(x0, y1);
    g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y);
    g.closePath();
  }
  function quad(x0: number, y0: number, x1: number, y1: number, color: string) {
    g.fillStyle = color;
    g.beginPath();
    addQuad(x0, y0, x1, y1);
    g.fill();
  }

  /** Text painted flat on the grass. */
  function fieldText(text: string, x: number, y: number, size: number, color: string, turn = 0) {
    if (y - size < nearY()) return;
    const o = project(x, y);
    const rx = Math.cos(turn), ry = Math.sin(turn);
    const r = project(x + rx, y + ry);
    const u = project(x - ry, y + rx);
    g.save();
    g.transform(r.x - o.x, r.y - o.y, o.x - u.x, o.y - u.y, o.x, o.y);
    g.font = `800 ${size}px "Arial Narrow", Arial, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(text, 0, 0);
    g.restore();
  }

  function drawStadium() {
    const sky = g.createLinearGradient(0, 0, 0, H * 0.3);
    sky.addColorStop(0, '#6db4e8');
    sky.addColorStop(1, '#cfe8f7');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    // End-zone stands
    const l = project(-14, 122), r = project(FIELD_W + 14, 122);
    const top = project(0, 134, 20).y;
    g.fillStyle = crowd;
    g.fillRect(l.x, top, r.x - l.x, l.y - top);
    // Sideline stands, in rows so they recede with the field
    for (const side of [-1, 1]) {
      const base = side < 0 ? -14 : FIELD_W + 14;
      const lo = nearY();
      const a = project(base, lo), b = project(base, 122), c = project(base + side * 16, 122, 18), d = project(base + side * 16, lo, 18);
      g.beginPath();
      g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y);
      g.fill();
    }
  }

  function drawField(home: Team, away: Team) {
    quad(-14, -22, FIELD_W + 14, 122, '#3b7f37');
    for (let y = -10; y < 110; y += 5) quad(0, y, FIELD_W, y + 5, (y / 5) % 2 ? '#3f9440' : '#46a047');
    quad(0, -10, FIELD_W, 0, home.colors.primary);
    quad(0, 100, FIELD_W, 110, away.colors.primary);
    fieldText(home.name.toUpperCase(), FIELD_W / 2, -5, 8, home.colors.secondary);
    fieldText(away.name.toUpperCase(), FIELD_W / 2, 105, 8, away.colors.secondary);

    const white = '#f4f8f2';
    quad(-1.6, -11.6, 0, 111.6, white);
    quad(FIELD_W, -11.6, FIELD_W + 1.6, 111.6, white);
    quad(0, 110, FIELD_W, 111.6, white);
    quad(0, -11.6, FIELD_W, -10, white);
    // All the thin lines go in one path: filling them one by one is slow on phones.
    g.fillStyle = white;
    g.beginPath();
    for (let y = 0; y <= 100; y += 5) addQuad(0, y - 0.08, FIELD_W, y + 0.08);
    for (let y = 1; y < 100; y++) {
      if (y % 5 === 0 || y < cam.y || y > cam.y + 50) continue;
      for (const x of [0.4, 23, 29.7, FIELD_W - 1.1]) addQuad(x, y - 0.05, x + 0.7, y + 0.05);
    }
    g.fill();
    for (let y = 10; y <= 90; y += 10) {
      const n = String(y <= 50 ? y : 100 - y);
      fieldText(`${n[0]} ${n[1]}`, 11, y, 2.6, white, -Math.PI / 2);
      fieldText(`${n[0]} ${n[1]}`, FIELD_W - 11, y, 2.6, white, Math.PI / 2);
    }
  }

  function drawGoalpost() {
    const x = FIELD_W / 2;
    const base = project(x, 111);
    const post = (x0: number, z0: number, x1: number, z1: number) => {
      const a = project(x0, 111, z0), b = project(x1, 111, z1);
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    };
    g.strokeStyle = '#ffd84a';
    g.lineCap = 'round';
    g.lineWidth = Math.max(1.5, base.s * 0.16);
    post(x, 0, x, 3.33);
    post(x - 3.08, 3.33, x + 3.08, 3.33);
    post(x - 3.08, 3.33, x - 3.08, 11);
    post(x + 3.08, 3.33, x + 3.08, 11);
  }

  /** Pre-snap: where this run is designed to go. */
  function drawPlayArt(play: Play) {
    const hb = runner(play);
    const path = [project(hb.x, hb.y + 1), project(hb.x + 1.3, play.los - 3.6), project(play.holeX, play.los), project(play.holeX + 0.4, play.los + 5)];
    g.strokeStyle = g.fillStyle = '#ffd84a';
    g.lineWidth = 6;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(path[0].x, path[0].y);
    for (const p of path.slice(1)) g.lineTo(p.x, p.y);
    g.stroke();
    const tip = path[3];
    g.beginPath();
    g.moveTo(tip.x, tip.y - 14); g.lineTo(tip.x - 12, tip.y + 6); g.lineTo(tip.x + 12, tip.y + 6);
    g.fill();
  }

  function drawPlayer(p: Player, t: Team, visiting: boolean, hasBall: boolean, controlled: boolean, dt: number, time: number) {
    const at = project(p.x, p.y);
    if (at.x < -80 || at.x > W + 80 || at.y > H + 120) return;
    const s = at.s * 1.12;
    const flat = p.act === 'down' || p.act === 'dive' || p.act === 'tackled';
    const lean = (tilt.get(p.id) ?? 0) + ((flat ? 1 : 0) - (tilt.get(p.id) ?? 0)) * Math.min(1, dt * 9);
    tilt.set(p.id, lean);
    const speed = Math.hypot(p.vx, p.vy);
    const step = (stride.get(p.id) ?? p.id) + speed * dt * 1.9;
    stride.set(p.id, step);

    g.fillStyle = 'rgba(0,0,0,.28)';
    g.beginPath();
    g.ellipse(at.x, at.y, s * (0.42 + lean * 0.4), s * 0.17, 0, 0, 7);
    g.fill();
    if (controlled) {
      g.strokeStyle = '#ffd84a';
      g.lineWidth = Math.max(2, s * 0.08);
      g.beginPath();
      g.ellipse(at.x, at.y, s * 0.75, s * 0.32, 0, 0, 7);
      g.stroke();
    }

    const face = p.face + (p.act === 'spin' ? (0.44 - p.t) * 14.3 : 0);
    const sf = Math.sin(face), cf = Math.cos(face);
    const tl = lean * 1.45 + Math.min(0.22, speed * 0.022);
    const st = Math.sin(tl), ct = Math.cos(tl);
    const roll = p.act === 'juke' ? Math.sign(p.vx) * 0.35 : p.act === 'stun' ? Math.sin(time * 22) * 0.2 : 0;
    // Body-relative yards (right, forward, up) to screen, so one figure works from every angle.
    const at3 = (r: number, f: number, u: number) => {
      const f2 = f * ct + u * st;
      const u2 = u * ct - f * st * 0.3;
      const dx = r * cf + f2 * sf + u2 * roll;
      const dy = -r * sf + f2 * cf;
      return { x: at.x + dx * s, y: at.y - (u2 * 0.95 + dy * 0.38) * s, dy };
    };
    type P3 = ReturnType<typeof at3>;
    const limb = (a: P3, b: P3, c: P3, width: number, color: string) => {
      g.strokeStyle = color;
      g.lineWidth = width * s;
      g.beginPath();
      g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y);
      g.stroke();
    };
    g.lineCap = g.lineJoin = 'round';

    const jersey = visiting ? t.colors.away : t.colors.jersey;
    const trim = visiting ? t.colors.primary : t.colors.secondary;
    const skin = ['#8d5a3b', '#6b4229', '#c98f6a', '#54341f'][p.id % 4];
    const idle = speed < 0.7;
    const set = idle && p.t === 0 && p.act === 'run' && (p.role === 'OL' || p.role === 'DL') ? 0.3 : 0;
    const swing = idle ? 0 : Math.sin(step) * Math.min(0.55, 0.15 + speed * 0.05);
    const lift = (k: number) => (idle ? 0 : Math.max(0, Math.cos(step) * k) * 0.28);

    const hipU = 0.92 - set * 0.5;
    const leg = (r: number, k: number) => {
      const foot = at3(r * 1.25, swing * k, 0.05 + lift(k));
      limb(at3(r, 0, hipU), at3(r * 1.1, swing * k * 0.5 + 0.12 + set * 0.5, 0.5 + lift(k) * 0.6), foot, 0.21, t.colors.pants);
      g.fillStyle = '#17191c';
      g.beginPath(); g.ellipse(foot.x, foot.y, s * 0.12, s * 0.08, 0, 0, 7); g.fill();
    };
    if (sf > 0) { leg(-0.15, -1); leg(0.15, 1); } else { leg(0.15, 1); leg(-0.15, -1); }

    const chest = set * 1.1;
    const shU = 1.46 - set * 0.8;
    const shoulder = (r: number) => at3(r, chest, shU);
    const arm = (r: number, k: number) => {
      const sh = shoulder(r);
      let elbow: P3, hand: P3;
      if (hasBall && r > 0) { elbow = at3(0.36, chest - 0.1, 1.12); hand = at3(0.2, chest + 0.24, 1.12); }
      else if (p.act === 'stiff' && r < 0) { elbow = at3(-0.42, 0.4, 1.4); hand = at3(-0.45, 0.85, 1.45); }
      else if (p.lock !== null || p.act === 'dive') { elbow = at3(r * 1.3, 0.3, 1.2); hand = at3(r * 0.8, 0.65, 1.4); }
      else if (set) { elbow = at3(r * 1.1, chest + 0.1, 0.75); hand = at3(r * 0.7, chest + 0.2, 0.4); }
      else { elbow = at3(r * 1.25, -swing * k * 0.6, 1.13); hand = at3(r * 1.1, -swing * k + 0.22, 1.05); }
      limb(sh, elbow, hand, 0.15, skin);
      limb(sh, { ...sh, x: (sh.x + elbow.x) / 2, y: (sh.y + elbow.y) / 2 }, sh, 0.22, jersey);
      if (hasBall && r > 0) {
        g.fillStyle = '#8a4a20';
        g.beginPath(); g.ellipse(hand.x, hand.y, s * 0.19, s * 0.12, -0.5, 0, 7); g.fill();
      }
    };
    // Draw whichever arm is farther from the camera first.
    const near = sf > 0 ? 1 : -1;
    arm(-0.33 * near, -near);

    const a = shoulder(-0.27), b = shoulder(0.27), c = at3(0.17, 0, hipU + 0.05), d = at3(-0.17, 0, hipU + 0.05);
    g.fillStyle = g.strokeStyle = jersey;
    g.lineWidth = s * 0.2;
    g.beginPath();
    g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y);
    g.closePath(); g.fill(); g.stroke();
    if (Math.abs(cf) > 0.45 && lean < 0.4 && s > 16) {
      g.fillStyle = trim;
      g.font = `800 ${s * 0.42}px "Arial Narrow", Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(p.num), (a.x + b.x + c.x + d.x) / 4, (a.y + b.y + c.y + d.y) / 4, s * 0.55 * Math.abs(cf));
    }
    arm(0.33 * near, near);

    const head = at3(0, chest + 0.1, shU + 0.32);
    g.fillStyle = t.colors.helmet;
    g.beginPath(); g.arc(head.x, head.y, s * 0.235, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = Math.max(1, s * 0.03);
    g.stroke();
    if (cf < 0.5) {
      const mask = at3(0, chest + 0.3, shU + 0.24);
      g.fillStyle = skin;
      g.beginPath(); g.ellipse(mask.x, mask.y, s * (0.08 + 0.07 * Math.abs(cf)), s * 0.11, 0, 0, 7); g.fill();
      g.strokeStyle = '#e8e8e8';
      g.lineWidth = Math.max(1, s * 0.04);
      g.beginPath();
      g.moveTo(mask.x - s * 0.13, mask.y + s * 0.02); g.lineTo(mask.x + s * 0.13, mask.y + s * 0.02);
      g.moveTo(mask.x - s * 0.1, mask.y + s * 0.1); g.lineTo(mask.x + s * 0.1, mask.y + s * 0.1);
      g.stroke();
    } else {
      const crown = at3(0, chest + 0.1, shU + 0.54), back = at3(0, chest - 0.1, shU + 0.24);
      g.strokeStyle = t.colors.primary;
      g.lineWidth = s * 0.07;
      g.beginPath(); g.moveTo(crown.x, crown.y); g.lineTo(back.x, back.y); g.stroke();
    }
  }

  return {
    /** Trade sharpness for speed on phones that cannot keep up. */
    watchSpeed(seconds: number) {
      frameTime += (seconds - frameTime) * 0.03;
      if (frameTime < 1 / 45 || maxRatio <= 1.25) return;
      maxRatio -= 0.25;
      frameTime = 1 / 60;
      resize();
    },
    /** Jump the camera to a new play. */
    reset(play: Play) {
      cam.x = FIELD_W / 2;
      cam.y = runner(play).y - CAM_BACK + 1;
      tilt.clear();
      stride.clear();
    },
    draw(scene: Scene, dt: number) {
      const { play, home, away } = scene;
      const c = carrierOf(play);
      const focus = play.handedOff ? c : runner(play);
      const ease = 1 - Math.exp(-dt * 7);
      cam.x += (FIELD_W / 2 + (focus.x - FIELD_W / 2) * 0.9 - cam.x) * ease;
      cam.y += (focus.y - CAM_BACK + 1 + focus.vy * 0.12 - cam.y) * ease;

      g.save();
      if (scene.shake > 0) g.translate(Math.sin(scene.time * 90) * scene.shake * 7, Math.cos(scene.time * 71) * scene.shake * 7);
      drawStadium();
      drawField(home, away);
      quad(0, play.los - 0.1, FIELD_W, play.los + 0.1, '#2f6bff');
      if (play.phase === 'pre') drawPlayArt(play);
      drawGoalpost();
      for (const p of [...play.players].sort((a, b) => b.y - a.y)) {
        if (p.y < nearY() + 1) continue;
        const hasBall = p.id === c.id;
        drawPlayer(p, p.off ? home : away, !p.off, hasBall, p === runner(play), dt, scene.time);
      }
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (const pop of scene.popups) {
        const at = project(pop.x, pop.y, 2.8 + pop.age * 1.5);
        g.globalAlpha = Math.max(0, 1 - pop.age / 0.9);
        g.font = '800 22px "Arial Narrow", Arial, sans-serif';
        g.lineWidth = 5;
        g.strokeStyle = '#101820';
        g.strokeText(pop.text, at.x, at.y);
        g.fillStyle = '#ffd84a';
        g.fillText(pop.text, at.x, at.y);
      }
      g.restore();
    },
  };
}

function makeCrowd(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#39404a';
  g.fillRect(0, 0, 128, 128);
  const shirts = ['#d3bc8d', '#16191d', '#ffffff', '#d3bc8d', '#461d7c', '#fdd023'];
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      g.fillStyle = shirts[(Math.random() * shirts.length) | 0];
      g.fillRect(x + 1, y + 4, 6, 4);
      g.fillStyle = '#a8714d';
      g.fillRect(x + 2.5, y + 1, 3, 3);
    }
  }
  return c;
}
