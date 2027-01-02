import { CELL, FRAMES, cell, stadium, stands, uniform, type Frame } from './art';
import type { Team } from './data/teams';
import { FIELD_W, RETURNER, ballAt, carrierOf, clamp, heading, userHasBall, type Play, type Player } from './sim/play';

export const RECEIVER_COLORS = ['#ff6b5e', '#ffd84a', '#5fd3ff', '#ff9ff0', '#9dff7a'];
export const RECEIVER_LETTERS = 'ABCDE';

const PITCH = (22 * Math.PI) / 180;
const SIN = Math.sin(PITCH);
const COS = Math.cos(PITCH);
const CAM_H = 8.6;
const CAM_BACK = 12.5;
const NEAR = 1.2;

export interface Popup { text: string; x: number; y: number; age: number }

export interface Scene {
  play: Play;
  offense: Team;
  defense: Team;
  /** The team in white. */
  visitor: Team;
  /** First-down line, or null when there isn't one. */
  marker: number | null;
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
  /** `zoom` above 1 pulls the camera up and back to show more field. */
  const cam = { x: FIELD_W / 2, y: 0, zoom: 1 };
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
    g.imageSmoothingQuality = 'medium';
  }
  addEventListener('resize', resize);
  resize();

  /** Field yards to screen pixels; `s` is pixels per yard at that depth. */
  function project(x: number, y: number, z = 0): Pt {
    const dy = y - cam.y;
    const dz = z - CAM_H * cam.zoom;
    const depth = Math.max(NEAR, dy * COS - dz * SIN);
    const s = focal / depth;
    return { x: W / 2 + (x - cam.x) * s, y: H * 0.5 - (dy * SIN + dz * COS) * s, s };
  }
  /** The closest field line the camera can still see. */
  const nearY = () => cam.y - CAM_H * cam.zoom * (SIN / COS) + 2;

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
    g.fillStyle = '#4d86bb';
    g.fillRect(0, 0, W, H);
    // End-zone stands and sky. The wall's foot sits on the back edge of the turf, with mirrored copies filling the corners.
    const foot = project(FIELD_W / 2, 122);
    const w = foot.s * 84, h = (w * stadium.height) / stadium.width;
    for (const side of [-1, 0, 1]) {
      const x = foot.x + side * w;
      if (x + w / 2 < 0 || x - w / 2 > W) continue;
      g.save();
      g.translate(x, foot.y - h);
      if (side) g.scale(-1, 1);
      g.drawImage(stadium, -w / 2 - 0.5, 0, w + 1, h);
      g.restore();
    }
    // Sideline stands, one upright slice at a time so the crowd recedes with the field.
    const slice = 6, yards = 30;
    for (const side of [-1, 1]) {
      const low = side < 0 ? -14 : FIELD_W + 14, high = low + side * 14;
      const corner = project(low, 122).x;
      const from = side < 0 ? 0 : Math.max(0, corner), to = side < 0 ? Math.min(W, corner) : W;
      for (let x = from; x < to; x += slice) {
        const wide = Math.min(slice, to - x), dx = x + wide / 2 - W / 2;
        const along = (edge: number, z: number) => {
          const depth = ((edge - cam.x) * focal) / dx, dz = z - CAM_H * cam.zoom;
          const dy = (depth + dz * SIN) / COS;
          return { y: cam.y + dy, sy: H * 0.5 - ((dy * SIN + dz * COS) * focal) / depth, s: focal / depth };
        };
        const bottom = along(low, 0), top = along(high, 19);
        const u = ((bottom.y + 400) % yards) / yards;
        // How much of the picture this slice spans: more where the stand runs away from us.
        const span = Math.min(stands.width / 4, (Math.abs(along(low, 0).y - (cam.y + (((low - cam.x) * focal) / (dx + wide) - CAM_H * cam.zoom * SIN) / COS)) / yards) * stands.width);
        const sx = Math.min(u * stands.width, stands.width - span - 1);
        g.drawImage(stands, sx, 0, Math.max(1, span), stands.height, x, top.sy, wide + 0.6, bottom.sy - top.sy);
      }
    }
  }

  function drawField(near: Team, far: Team) {
    quad(-14, -22, FIELD_W + 14, 122, '#3b7f37');
    for (let y = -10; y < 110; y += 5) quad(0, y, FIELD_W, y + 5, (y / 5) % 2 ? '#35843a' : '#479f48');
    quad(0, -10, FIELD_W, 0, near.colors.primary);
    quad(0, 100, FIELD_W, 110, far.colors.primary);
    fieldText(near.name.toUpperCase(), FIELD_W / 2, -5, 8, near.colors.secondary);
    fieldText(far.name.toUpperCase(), FIELD_W / 2, 105, 8, far.colors.secondary);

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

  /** Afternoon light: bright downfield, darker at our feet. */
  function drawLight() {
    const light = g.createLinearGradient(0, H * 0.15, 0, H);
    light.addColorStop(0, 'rgba(255,244,200,.16)');
    light.addColorStop(0.35, 'rgba(255,244,200,.04)');
    light.addColorStop(1, 'rgba(0,24,10,.3)');
    g.fillStyle = light;
    g.fillRect(0, H * 0.15, W, H * 0.85);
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

  function arrow(points: [number, number][], color: string, width: number) {
    const path = points.map(([x, y]) => project(x, Math.max(y, nearY())));
    g.strokeStyle = g.fillStyle = color;
    g.lineWidth = width;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(path[0].x, path[0].y);
    for (const p of path.slice(1)) g.lineTo(p.x, p.y);
    g.stroke();
    const tip = path[path.length - 1];
    const prev = path[path.length - 2];
    const turn = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    g.beginPath();
    for (const [a, r] of [[0, 2.4], [2.4, 1.7], [-2.4, 1.7]]) g.lineTo(tip.x + Math.cos(turn + a) * width * r, tip.y + Math.sin(turn + a) * width * r);
    g.fill();
  }

  /** Pre-snap: where the play is designed to go, or the zones your defense is guarding. */
  function drawPlayArt(play: Play) {
    if (!play.userOff) {
      g.fillStyle = 'rgba(255,255,255,.16)';
      for (const d of play.players) {
        if (!d.zone) continue;
        const at = project(d.zone[0], d.zone[1]);
        const deep = d.zone[1] > play.los + 14;
        g.beginPath();
        g.ellipse(at.x, at.y, at.s * (deep ? 9 : 5), at.s * (deep ? 2 : 1.5), 0, 0, 7);
        g.fill();
        arrow([[d.x, d.y], d.zone], 'rgba(255,255,255,.35)', 2);
      }
      return;
    }
    if (play.call.kind === 'run') {
      const back = play.players[play.control];
      const cx = FIELD_W / 2;
      const via: [number, number][] = play.call.mesh ? [[cx + play.call.mesh[0], play.los + play.call.mesh[1]]] : [];
      arrow([[back.x, back.y + 1], ...via, [play.holeX, play.los], [play.holeX + 0.4, play.los + 5]], '#ffd84a', 6);
      return;
    }
    play.eligible.forEach((id, i) => {
      const r = play.players[id];
      const end = r.path[r.path.length - 1];
      const far = Math.min(end[1], play.los + 32);
      const from = r.path[r.path.length - 2] ?? [r.x, r.y];
      const k = end[1] === from[1] ? 1 : (far - from[1]) / (end[1] - from[1]);
      arrow([[r.x, r.y], ...r.path.slice(0, -1), [from[0] + (end[0] - from[0]) * k, far]], RECEIVER_COLORS[i], 4);
    });
  }

  function badge(x: number, y: number, i: number, size: number) {
    g.fillStyle = RECEIVER_COLORS[i];
    g.strokeStyle = '#101820';
    g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, size, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#101820';
    g.font = `800 ${size * 1.35}px "Arial Narrow", Arial, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(RECEIVER_LETTERS[i], x, y + 1);
  }
  /** Where a player's badge sits on screen, kept inside the edges so far-side receivers can still be tapped. */
  const badgeAt = (p: Player) => {
    const at = project(p.x, p.y, 2.7);
    return { x: clamp(at.x, 16, W - 16), y: clamp(at.y - 8, 50, H - 20) };
  };

  function drawBall(play: Play) {
    const b = play.ball!;
    const at = ballAt(b);
    const land = project(b.land[0], b.land[1]);
    g.strokeStyle = play.call.formation === 'Kick' && !play.kick ? 'transparent' : '#ffd84a';
    g.lineWidth = 3;
    g.beginPath(); g.ellipse(land.x, land.y, land.s * 1.1, land.s * 0.45, 0, 0, 7); g.stroke();
    const shadow = project(at.x, at.y), p = project(at.x, at.y, at.z);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.beginPath(); g.ellipse(shadow.x, shadow.y, shadow.s * 0.22, shadow.s * 0.1, 0, 0, 7); g.fill();
    g.fillStyle = '#8a4a20';
    g.strokeStyle = '#fff';
    g.lineWidth = 1.5;
    const size = Math.max(5, p.s * 0.24);
    g.beginPath(); g.ellipse(p.x, p.y, size, size * 0.62, b.t * 9, 0, 7); g.fill(); g.stroke();
  }

  function drawPlayer(p: Player, t: Team, visiting: boolean, hasBall: boolean, controlled: boolean, dt: number, time: number) {
    const at = project(p.x, p.y);
    if (at.x < -80 || at.x > W + 80 || at.y > H + 120) return;
    const s = at.s * 1.12;
    const flat = p.act === 'down' || p.act === 'dive' || p.act === 'tackled';
    const reaching = p.act === 'swat' || p.act === 'pick';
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
    const idle = speed < 0.7;
    const away = cf >= 0;
    const beat = Math.floor(step / (Math.PI / 2)) & 3;
    let frame: Frame, flip = false;
    if (lean > 0.25) {
      frame = lean > 0.7 && p.act !== 'dive' ? FRAMES.down : FRAMES.dive;
      flip = sf < 0;
    } else if (reaching) frame = FRAMES.reach;
    else if (p.act === 'throw') frame = FRAMES.throwBack;
    else if (p.lock !== null || p.act === 'lunge') frame = away ? FRAMES.blockBack : FRAMES.blockFront;
    else if (idle && p.t === 0 && p.act === 'run' && (p.role === 'OL' || p.role === 'DL')) frame = away ? FRAMES.setBack : FRAMES.setFront;
    else if (idle) frame = away ? FRAMES.standBack : FRAMES.standFront;
    else if (Math.abs(sf) > 0.72) {
      frame = FRAMES.side[beat];
      flip = sf < 0;
    } else {
      // Two drawings and their mirror images make the four steps of a full stride.
      frame = (away ? FRAMES.back : FRAMES.front)[beat & 1];
      flip = beat > 1;
    }

    const k = (s * 2.05) / CELL.tall;
    const roll = p.act === 'juke' ? Math.sign(p.vx) * 0.3 : p.act === 'stun' ? Math.sin(time * 22) * 0.12 : 0;
    const [sx, sy] = cell(frame.at);
    const turn = flip ? -1 : 1;
    g.save();
    g.translate(at.x, at.y - (idle ? 0 : Math.abs(Math.sin(step)) * s * 0.05));
    g.rotate(roll);
    g.scale(k, k);
    g.save();
    g.scale(turn, 1);
    g.drawImage(uniform(t, visiting, p.id), sx, sy, CELL.w, CELL.h, -CELL.w / 2, CELL.foot - CELL.h, CELL.w, CELL.h);
    g.restore();
    if (frame.num && s > 14) {
      const [x, up, size] = frame.num;
      g.fillStyle = visiting ? t.colors.primary : t.colors.secondary;
      g.font = `800 ${size}px "Arial Narrow", Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(p.num), x * turn, -up);
    }
    if (hasBall && lean < 0.25 && p.act !== 'throw') {
      // Tucked at the hip on the side he is heading, or in front of the chest when he faces us.
      const sideways = Math.abs(sf) > 0.72 && !idle;
      g.fillStyle = '#8a4a20';
      g.strokeStyle = '#3d1f0c';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(sideways ? 26 * turn : away ? 36 : -24, -122, 17, 11, -0.5, 0, 7);
      g.fill();
      g.stroke();
    }
    g.restore();
  }

  function aimCamera(play: Play) {
    const c = carrierOf(play);
    if (play.kick && play.stage === 'air') {
      const r = play.players[RETURNER];
      return { zoom: 1.45, x: FIELD_W / 2 + (r.x - FIELD_W / 2) * 0.9, y: r.y - CAM_BACK * 1.45 + 1 };
    }
    const passing = play.stage === 'pass' || play.stage === 'air';
    const returning = heading(play) < 0;
    const zoom = passing || !play.userOff || returning ? 1.3 : 1;
    const focus = play.ball ? ballAt(play.ball) : passing ? { x: FIELD_W / 2 + (c.x - FIELD_W / 2) * 0.5, y: Math.max(c.y, play.los - 6) } : c.role === 'QB' && play.stage === 'mesh' ? { x: c.x, y: play.los - 6 } : c;
    // On a return the runner comes toward the camera, so leave room in front of him.
    const lead = play.ball ? -3 : returning ? -9 : 1 + c.vy * 0.12;
    return { zoom, x: FIELD_W / 2 + (focus.x - FIELD_W / 2) * 0.9, y: focus.y - CAM_BACK * zoom + lead };
  }

  return {
    /** The receiver whose badge or body is under this touch. */
    receiverAt(play: Play, x: number, y: number): number | null {
      let best: number | null = null;
      let bestGap = 38;
      for (const id of play.eligible) {
        const p = play.players[id];
        const b = badgeAt(p);
        const body = project(p.x, p.y, 1);
        const gap = Math.min(Math.hypot(x - b.x, y - b.y), Math.hypot(x - body.x, y - body.y));
        if (gap < bestGap) { bestGap = gap; best = id; }
      }
      return best;
    },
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
      const view = aimCamera(play);
      cam.zoom = view.zoom;
      cam.y = view.y;
      tilt.clear();
      stride.clear();
    },
    draw(scene: Scene, dt: number) {
      const { play, offense, defense } = scene;
      const c = carrierOf(play);
      const view = aimCamera(play);
      const ease = 1 - Math.exp(-dt * (play.stage === 'run' ? 7 : 4));
      cam.zoom += (view.zoom - cam.zoom) * ease;
      cam.x += (view.x - cam.x) * ease;
      cam.y += (view.y - cam.y) * ease;

      g.save();
      if (scene.shake > 0) g.translate(Math.sin(scene.time * 90) * scene.shake * 7, Math.cos(scene.time * 71) * scene.shake * 7);
      drawStadium();
      drawField(offense, defense);
      drawLight();
      if (!play.kick) quad(0, play.los - 0.1, FIELD_W, play.los + 0.1, '#2f6bff');
      if (scene.marker !== null) quad(0, scene.marker - 0.12, FIELD_W, scene.marker + 0.12, '#ffd84a');
      if (play.phase === 'pre' && !play.kick && play.call.formation !== 'Kick') drawPlayArt(play);
      drawGoalpost();
      for (const p of [...play.players].sort((a, b) => b.y - a.y)) {
        if (p.y < nearY() + 1) continue;
        const t = p.off ? offense : defense;
        drawPlayer(p, t, t === scene.visitor, p === c && !play.ball && !(play.kick && play.stage === 'air'), p.id === play.control, dt, scene.time);
      }
      if (play.ball) drawBall(play);
      if (play.userOff && play.stage === 'pass' && play.phase !== 'dead') {
        play.eligible.forEach((id, i) => {
          const at = badgeAt(play.players[id]);
          badge(at.x, at.y, i, 12);
        });
      } else if (play.phase === 'live' && !userHasBall(play) && !play.ball && play.stage !== 'air') {
        // Point out who has the ball.
        const at = project(c.x, c.y, 2.9);
        g.fillStyle = '#ff5a4d';
        g.beginPath(); g.moveTo(at.x, at.y); g.lineTo(at.x - 9, at.y - 14); g.lineTo(at.x + 9, at.y - 14); g.fill();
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
