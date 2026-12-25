// One play, simulated in yards and seconds with no drawing or browser code.
// x runs sideline to sideline (0 to 53.33). y runs downfield: the offense always attacks +y,
// its own goal line is y=0 and the goal line it is attacking is y=100.
import type { Team } from '../data/teams';

export const FIELD_W = 53.33;
export const STEP = 1 / 60;

export type Role = 'QB' | 'HB' | 'FB' | 'TE' | 'WR' | 'OL' | 'DL' | 'LB' | 'CB' | 'S';
export type Move = 'juke' | 'spin' | 'stiff';
type Act = 'run' | Move | 'dive' | 'stun' | 'tackled' | 'down';

export interface Input {
  /** Stick, each axis -1 to 1. */
  x: number;
  y: number;
  sprint: boolean;
  move: Move | null;
}

export interface Player {
  id: number;
  off: boolean;
  role: Role;
  num: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Radians; 0 faces downfield, positive turns toward +x. */
  face: number;
  spd: number;
  str: number;
  tck: number;
  act: Act;
  /** Seconds left in the current act. */
  t: number;
  /** The opponent this player is locked in a block with. */
  lock: number | null;
  lockT: number;
  /** Blockers only: the defender they are assigned to. */
  target: number | null;
  /** Seconds before this defender can try another tackle. */
  cool: number;
  /** Seconds this defender keeps running the wrong way after a fake. */
  fooled: number;
}

export interface PlayEvent {
  type: 'handoff' | 'juke' | 'whiff' | 'broken' | 'stiffed' | 'pancake' | 'tackle' | 'td' | 'oob';
  x: number;
  y: number;
  /** 0-1, how hard the contact was. */
  power: number;
}

export interface Result {
  kind: 'tackle' | 'oob' | 'td' | 'safety';
  yards: number;
  /** Where the next play starts. */
  spot: number;
}

export interface Play {
  phase: 'pre' | 'live' | 'dead';
  t: number;
  los: number;
  holeX: number;
  players: Player[];
  carrier: number;
  handedOff: boolean;
  /** 0-1. Drained by sprinting and by moves. */
  stamina: number;
  jukeDir: number;
  events: PlayEvent[];
  result: Result | null;
  rng: () => number;
}

export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// role: [speed, strength, tackling] on an average (85) team
const BASE: Record<Role, [number, number, number]> = {
  QB: [72, 60, 30], HB: [90, 76, 30], FB: [76, 84, 40], TE: [78, 82, 40], WR: [90, 66, 30], OL: [54, 88, 30],
  DL: [64, 86, 78], LB: [79, 78, 86], CB: [89, 62, 70], S: [87, 68, 78],
};

type Spot = [Role, number, number, number]; // role, x from the ball, y from the line, jersey number

const I_FORM: Spot[] = [
  ['OL', 0, -0.7, 60], ['OL', -1.7, -0.9, 66], ['OL', 1.7, -0.9, 64], ['OL', -3.4, -1.1, 72], ['OL', 3.4, -1.1, 75],
  ['TE', 5.1, -0.9, 82], ['QB', 0, -1.8, 9], ['FB', 0, -4.7, 44], ['HB', 0, -7.2, 28],
  ['WR', -17, -0.8, 13], ['WR', 17, -1.6, 80],
];

const FOUR_THREE: Spot[] = [
  ['DL', -4.3, 1, 94], ['DL', -1.1, 1, 97], ['DL', 1.9, 1, 91], ['DL', 5.8, 1, 90],
  ['LB', -4.6, 4.8, 54], ['LB', 0.4, 5, 52], ['LB', 5, 4.8, 56],
  ['CB', -17, 6, 24], ['CB', 17, 6, 21], ['S', -7, 13.5, 32], ['S', 6, 12.5, 20],
];

const topSpeed = (p: Player) => 4.5 + p.spd * 0.05;
const dist = (a: Player, b: Player) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const canMove = (p: Player) => p.act === 'run' && p.lock === null;

export function createPlay(offense: Team, defense: Team, los: number, seed: number): Play {
  const ballX = FIELD_W / 2;
  const rng = makeRng(seed);
  // Linebackers and safeties never line up in quite the same place twice.
  const shade = (role: Role) => (role === 'S' ? 5 : role === 'LB' ? 1.6 : 0) * (rng() - 0.5);
  const place = (spots: Spot[], off: boolean, t: Team, firstId: number): Player[] =>
    spots.map(([role, dx, dy, num], i) => {
      const [spd, str, tck] = BASE[role];
      const edge = ((off ? t.offense : t.defense) - 85) * 0.6;
      return {
        id: firstId + i, off, role, num,
        x: ballX + dx + shade(role), y: los + dy + shade(role), vx: 0, vy: 0, face: off ? 0 : Math.PI,
        spd: spd + (t.speed - 85) * 0.3, str: str + edge, tck: tck + edge,
        act: 'run', t: 0, lock: null, lockT: 0, target: null, cool: 0, fooled: 0,
      };
    });
  const players = [...place(I_FORM, true, offense, 0), ...place(FOUR_THREE, false, defense, 11)];
  assignBlocks(players);
  return {
    phase: 'pre', t: 0, los, holeX: ballX + 4.3, players,
    carrier: players.find((p) => p.role === 'QB')!.id,
    handedOff: false, stamina: 1, jukeDir: 1, events: [], result: null, rng,
  };
}

/** Closest pairs first, so the line takes the line and the fullback is left a linebacker. */
function assignBlocks(players: Player[]) {
  const pairs = players
    .filter((b) => b.off && b.role !== 'QB' && b.role !== 'HB')
    .flatMap((b) => players.filter((d) => !d.off && d.role !== 'S').map((d) => ({ b, d, cost: dist(b, d) })))
    .sort((a, b) => a.cost - b.cost);
  const taken = new Set<number>();
  for (const { b, d } of pairs) {
    if (b.target !== null || taken.has(d.id)) continue;
    b.target = d.id;
    taken.add(d.id);
  }
}

export const carrierOf = (play: Play): Player => play.players[play.carrier];
export const runner = (play: Play): Player => play.players.find((p) => p.role === 'HB')!;

export function snap(play: Play) {
  if (play.phase === 'pre') play.phase = 'live';
}

function emit(play: Play, type: PlayEvent['type'], at: Player, power = 0) {
  play.events.push({ type, x: at.x, y: at.y, power });
}

/** Turn a player's velocity toward a direction. Lower grip means wider turns. */
function steer(p: Player, dx: number, dy: number, speed: number, grip: number, dt: number) {
  const len = Math.hypot(dx, dy);
  const k = len > 0.001 ? speed / len : 0;
  const ax = dx * k - p.vx;
  const ay = dy * k - p.vy;
  const need = Math.hypot(ax, ay);
  const f = need > 0 ? Math.min(1, (grip * dt) / need) : 0;
  p.vx += ax * f;
  p.vy += ay * f;
}

function setAct(p: Player, act: Act, t: number) {
  p.act = act;
  p.t = t;
}

function unlock(play: Play, p: Player) {
  if (p.lock === null) return;
  play.players[p.lock].lock = null;
  p.lock = null;
}

export function stepPlay(play: Play, input: Input, dt = STEP) {
  if (play.phase === 'pre') return;
  const live = play.phase === 'live';
  play.t += dt;
  const c = carrierOf(play);

  for (const p of play.players) {
    p.cool = Math.max(0, p.cool - dt);
    p.fooled = Math.max(0, p.fooled - dt);
    if (p.act !== 'run' && p.act !== 'down') {
      p.t -= dt;
      if (p.t <= 0) {
        if (p.act === 'dive') setAct(p, 'stun', 1);
        else if (p.act !== 'tackled') setAct(p, 'run', 0);
      }
    }
  }

  if (live && c.act !== 'tackled') {
    if (play.handedOff) controlCarrier(play, c, input, dt);
    else runMesh(play, dt);
  }
  for (const p of play.players) {
    if (p.id === play.carrier || (!play.handedOff && p.role === 'HB')) continue;
    if (!live || p.act === 'stun' || p.act === 'down') steer(p, 0, 0, 0, 14, dt);
    else if (p.lock !== null) { if (p.off) driveBlock(play, p, dt); }
    else if (p.act === 'dive') continue;
    else if (p.off) moveBlocker(play, p, dt);
    else moveDefender(play, p, dt);
  }
  if (c.act === 'tackled' || !live) steer(c, 0, 0, 0, 16, dt);

  for (const p of play.players) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.act === 'run' && p.lock === null && Math.hypot(p.vx, p.vy) > 0.6) turnTo(p, Math.atan2(p.vx, p.vy), dt);
  }
  separate(play);

  if (!live) return;
  if (c.act !== 'tackled') {
    for (const d of play.players) if (!d.off && c.act !== ('tackled' as Act)) tryTackle(play, d, c);
  }
  checkDead(play, c);
}

function turnTo(p: Player, angle: number, dt: number) {
  const diff = Math.atan2(Math.sin(angle - p.face), Math.cos(angle - p.face));
  p.face += diff * Math.min(1, dt * 14);
}

/** The scripted part of the play: quarterback turns, running back takes the ball. */
function runMesh(play: Play, dt: number) {
  const qb = carrierOf(play);
  const hb = runner(play);
  const cx = FIELD_W / 2;
  steer(qb, cx + 0.5 - qb.x, play.los - 3.6 - qb.y, 3.6, 30, dt);
  steer(hb, cx + 1.3 - hb.x, play.los - 3.6 - hb.y, 6.5, 22, dt);
  if (dist(qb, hb) < 1.35 || play.t > 1) {
    play.carrier = hb.id;
    play.handedOff = true;
    emit(play, 'handoff', hb);
  }
}

export const MOVE_COST: Record<Move, number> = { juke: 0.3, spin: 0.34, stiff: 0.28 };
const MOVE_TIME: Record<Move, number> = { juke: 0.27, spin: 0.44, stiff: 0.55 };

function controlCarrier(play: Play, c: Player, input: Input, dt: number) {
  const stick = Math.min(1, Math.hypot(input.x, input.y));

  if (input.move && c.act === 'run' && play.stamina >= MOVE_COST[input.move]) {
    play.stamina = Math.max(0, play.stamina - MOVE_COST[input.move]);
    setAct(c, input.move, MOVE_TIME[input.move]);
    if (input.move === 'juke') startJuke(play, c, input);
  }

  if (c.act === 'juke') {
    steer(c, play.jukeDir * 9, Math.max(2.5, c.vy), 9.4, 130, dt);
    return;
  }
  const sprinting = input.sprint && stick > 0.3 && play.stamina > 0.02;
  play.stamina = clamp(play.stamina + (sprinting ? -0.16 : 0.12) * dt, 0, 1);
  let speed = topSpeed(c) * (sprinting ? 1.04 : 0.85) * stick;
  if (c.act === 'spin') speed *= 0.88;
  if (c.act === 'stiff') speed *= 0.93;
  steer(c, input.x, input.y, speed, sprinting ? 24 : 38, dt);
}

function startJuke(play: Play, c: Player, input: Input) {
  const near = play.players
    .filter((d) => !d.off && canMove(d) && dist(c, d) < 5)
    .sort((a, b) => dist(c, a) - dist(c, b));
  play.jukeDir = Math.abs(input.x) > 0.25 ? Math.sign(input.x) : near[0] && near[0].x > c.x ? -1 : 1;
  emit(play, 'juke', c);
  for (const d of near) {
    // Late jukes sell better: the defender has already committed.
    if (play.rng() < (dist(c, d) < 2.8 ? 0.75 : 0.25)) d.fooled = 0.38;
  }
}

function moveBlocker(play: Play, b: Player, dt: number) {
  const c = carrierOf(play);
  if (b.role === 'QB') { steer(b, 0, -1, 2, 20, dt); return; }
  let d = b.target === null ? null : play.players[b.target];
  // Pick up someone new once the assigned man is handled or behind the play.
  if (!d || !canMove(d) || (play.handedOff && d.y < c.y - 1)) {
    d = null;
    let best = 11;
    for (const e of play.players) {
      if (e.off || !canMove(e) || e.y < c.y - 0.5) continue;
      const cost = dist(b, e) + dist(c, e) * 0.35;
      if (cost < best) { best = cost; d = e; }
    }
    b.target = d?.id ?? null;
  }
  if (!d) { steer(b, c.x - b.x, 6, topSpeed(b) * 0.8, 16, dt); return; }

  // Aim for the spot between the defender and the ball, not at the defender.
  const lead = clamp(dist(b, d) / 9, 0, 0.6);
  const gx = d.x + d.vx * lead;
  const gy = d.y + d.vy * lead;
  const toBall = Math.hypot(c.x - gx, c.y - gy) || 1;
  steer(b, gx + ((c.x - gx) / toBall) * 0.7 - b.x, gy + ((c.y - gy) / toBall) * 0.7 - b.y, topSpeed(b), 22, dt);

  if (dist(b, d) < 1.15) {
    b.lock = d.id;
    d.lock = b.id;
    const edge = (b.str - d.str) * 0.02;
    const openField = b.role === 'WR' || b.role === 'FB' ? 0.75 : 1;
    // Now and then the defender simply wins the rep.
    const beaten = play.rng() < 0.14 - edge * 0.3;
    b.lockT = beaten ? 0.15 : Math.max(0.35, (0.7 + edge + play.rng() * 1.9) * openField);
  }
}

function driveBlock(play: Play, b: Player, dt: number) {
  const d = play.players[b.lock!];
  const c = carrierOf(play);
  // Defenders fight off a block faster once the ball is past them.
  b.lockT -= dt * (c.y > d.y + 1.5 ? 2.2 : 1);
  if (b.lockT <= 0) {
    unlock(play, b);
    if (play.rng() < 0.2 + (b.str - d.str) * 0.006) {
      setAct(d, 'stun', 1.4);
      emit(play, 'pancake', d, 0.5);
    } else {
      setAct(b, 'stun', 0.7);
      d.cool = 0.15;
    }
    return;
  }
  // Push away from the hole and downfield, holding each other at arm's length.
  const side = Math.sign(d.x - play.holeX) || 1;
  const drive = clamp(1.1 + (b.str - d.str) * 0.05, 0.2, 2.2);
  const vx = side * drive * 0.75;
  const vy = drive * 0.8;
  const gap = dist(b, d) || 1;
  const pull = (gap - 0.95) * 3;
  b.vx = vx + ((d.x - b.x) / gap) * pull;
  b.vy = vy + ((d.y - b.y) / gap) * pull;
  d.vx = vx - ((d.x - b.x) / gap) * pull;
  d.vy = vy - ((d.y - b.y) / gap) * pull;
  const angle = Math.atan2(d.x - b.x, d.y - b.y);
  turnTo(b, angle, dt);
  turnTo(d, angle + Math.PI, dt);
}

const READ_TIME: Partial<Record<Role, number>> = { DL: 0, LB: 0.35, CB: 0.7, S: 0.5 };

function moveDefender(play: Play, d: Player, dt: number) {
  const c = carrierOf(play);
  if (play.t < READ_TIME[d.role]!) { steer(d, 0, 0, 0, 20, dt); return; }
  if (d.fooled > 0) return;

  const gap = dist(d, c);
  const lead = clamp(gap / topSpeed(d), 0, 1.3) * 0.85;
  let gx = c.x + c.vx * lead;
  let gy = c.y + c.vy * lead;
  // Safeties stay on top of the play until the runner is close.
  if (d.role === 'S' && gap > 9) gy = Math.max(gy, c.y + 7);
  if (d.role === 'CB' && gap > 6) gx += Math.sign(d.x - c.x) * 1.5;
  steer(d, gx - d.x, gy - d.y, topSpeed(d), 19, dt);

  // Beaten and out of reach: last-ditch dive.
  const closing = ((d.vx - c.vx) * (c.x - d.x) + (d.vy - c.vy) * (c.y - d.y)) / (gap || 1);
  if (gap > 1.2 && gap < 2.3 && closing < 0.8 && play.t > 1 && play.rng() < 1.6 * dt) {
    setAct(d, 'dive', 0.32);
    d.vx = c.vx * 0.6 + ((c.x - d.x) / gap) * 6;
    d.vy = c.vy * 0.6 + ((c.y - d.y) / gap) * 6;
    d.face = Math.atan2(d.vx, d.vy);
  }
}

export function tackleChance(d: Player, c: Player): number {
  if (d.lock !== null) return 0.16;
  let p = 0.84 + (d.tck - c.str) * 0.006;
  if (d.act === 'dive') p -= 0.15;
  if (d.y < c.y - 0.4) p -= 0.08; // reaching from behind
  if (d.fooled > 0) p *= 0.5;
  if (c.act === 'juke') p *= 0.25;
  if (c.act === 'spin') p *= 0.42;
  if (c.act === 'stiff') p *= 0.38;
  return clamp(p, 0.03, 0.95);
}

function tryTackle(play: Play, d: Player, c: Player) {
  if (d.cool > 0 || (d.act !== 'run' && d.act !== 'dive') || dist(d, c) > 1.1) return;
  d.cool = 0.6;
  const power = clamp(Math.hypot(d.vx - c.vx, d.vy - c.vy) / 14, 0, 1);

  if (play.rng() < tackleChance(d, c)) {
    unlock(play, d);
    setAct(c, 'tackled', 0.4);
    // A hard hit stops the runner; a soft one lets him fall forward.
    c.vx = c.vx * 0.45 + d.vx * 0.3;
    c.vy = c.vy * 0.45 + d.vy * 0.3;
    setAct(d, 'tackled', 0.4);
    d.vx = c.vx;
    d.vy = c.vy;
    emit(play, 'tackle', c, power);
    return;
  }
  if (d.lock !== null) return; // an arm tackle from inside a block that slid off
  if (c.act === 'stiff') {
    const gap = dist(d, c) || 1;
    d.vx = ((d.x - c.x) / gap) * 7;
    d.vy = ((d.y - c.y) / gap) * 7;
    emit(play, 'stiffed', d, 0.6);
  } else if (c.act === 'juke' || c.act === 'spin' || d.fooled > 0) {
    emit(play, 'whiff', d, 0.3);
  } else {
    c.vx *= 0.6;
    c.vy *= 0.6;
    emit(play, 'broken', c, power);
  }
  setAct(d, 'stun', 0.8);
}

/** Keep bodies from overlapping. Tacklers are left alone so they can reach the runner. */
function separate(play: Play) {
  const ps = play.players;
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i];
      const b = ps[j];
      const onBall = a.id === play.carrier || b.id === play.carrier;
      if (a.off !== b.off && onBall) continue;
      if (!play.handedOff && a.off && b.off) continue;
      if (a.act === 'stun' || b.act === 'stun') continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const gap = Math.hypot(dx, dy);
      const min = onBall ? 0.65 : 0.85;
      if (gap >= min || gap === 0) continue;
      const push = ((min - gap) / gap) * 0.5;
      a.x -= dx * push;
      a.y -= dy * push;
      b.x += dx * push;
      b.y += dy * push;
    }
  }
}

function checkDead(play: Play, c: Player) {
  let kind: Result['kind'] | null = null;
  if (c.y >= 100) kind = 'td';
  else if (c.x <= 0.3 || c.x >= FIELD_W - 0.3) kind = 'oob';
  else if (c.act === 'tackled' && c.t <= 0) kind = 'tackle';
  if (!kind) return;
  if (kind !== 'td' && c.y <= 0) kind = 'safety';

  play.phase = 'dead';
  play.t = 0;
  play.result = { kind, yards: Math.round(Math.min(c.y, 100) - play.los), spot: clamp(c.y, 1, 100) };
  if (kind === 'td' || kind === 'oob') emit(play, kind, c);
  for (const p of play.players) {
    unlock(play, p);
    if (p.act === 'tackled') setAct(p, 'down', 0);
  }
}
