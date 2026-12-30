// One play, simulated in yards and seconds with no drawing or browser code.
// x runs sideline to sideline (0 to 53.33). y runs downfield: the offense always attacks +y,
// its own goal line is y=0 and the goal line it is attacking is y=100.
import type { Team } from '../data/teams';
import { cpuCarrier, cpuQuarterback } from './ai';
import { DEFENSE, RETURN, ROUTES, defenseSpots, offenseSpots, type DefPlay, type OffPlay, type Role, type Route, type Spot } from './playbook';

export const FIELD_W = 53.33;
export const STEP = 1 / 60;
const CENTER = FIELD_W / 2;

export type Move = 'juke' | 'spin' | 'stiff';
export type DefAct = 'tackle' | 'dive' | 'swat' | 'pick' | 'switch' | 'fair';
type Act = 'run' | Move | 'lunge' | 'dive' | 'swat' | 'pick' | 'throw' | 'stun' | 'tackled' | 'down';

export interface Input {
  /** Stick, each axis -1 to 1. */
  x: number;
  y: number;
  sprint: boolean;
  move?: Move | null;
  act?: DefAct | null;
  pass?: { to: number; bullet: boolean } | null;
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
  /** Throwing for quarterbacks, catching for everyone else. */
  skl: number;
  act: Act;
  /** Seconds left in the current act. */
  t: number;
  /** 0-1. Drained by sprinting and by moves. */
  stamina: number;
  /** The opponent this player is locked in a block with. */
  lock: number | null;
  lockT: number;
  /** Blockers: who to block. Man coverage: who to cover. */
  target: number | null;
  /** Seconds before another tackle try, or before a computer quarterback looks again. */
  cool: number;
  /** Seconds this defender keeps running the wrong way after a fake. */
  fooled: number;
  /** Receivers: points left to run to, and whether to stop at the last one. */
  path: [number, number][];
  stop: boolean;
  /** Defenders: rushing the passer, or the zone to guard. */
  rush: boolean;
  zone: [number, number] | null;
  /** Where a cover man thinks his receiver is heading. Lags behind real cuts. */
  seen: [number, number];
}

export interface PlayEvent {
  type: 'handoff' | 'juke' | 'whiff' | 'broken' | 'stiffed' | 'pancake' | 'tackle' | 'td' | 'oob' | 'throw' | 'catch' | 'pick' | 'swat' | 'drop' | 'flag' | 'fumble';
  x: number;
  y: number;
  /** 0-1, how hard the contact was. */
  power: number;
}

export interface Flag {
  type: 'offside' | 'holding' | 'interference';
  /** Where the foul happened. */
  spot: number;
}

export interface Result {
  /** `dead` is a kick nobody returned: touchback, fair catch or out of bounds. */
  kind: 'tackle' | 'oob' | 'td' | 'safety' | 'incomplete' | 'dead';
  yards: number;
  /** Where the next play starts, still measured the way this play's offense was going. */
  spot: number;
  /** The defense ended up with the ball. */
  turnover: boolean;
  sack: boolean;
  fumble: boolean;
  flag: Flag | null;
}

export interface Ball {
  from: [number, number];
  land: [number, number];
  t: number;
  /** Total time in the air. */
  time: number;
  to: number;
  bullet: boolean;
  /** Height added at the top of the arc. */
  peak: number;
  /** Defenders who already had their chance to reach it on the way by. */
  tried: Set<number>;
}

export interface Play {
  phase: 'pre' | 'live' | 'dead';
  /** mesh: before a handoff. pass: quarterback looking. air: ball thrown. run: someone is carrying it. */
  stage: 'mesh' | 'pass' | 'air' | 'run';
  t: number;
  los: number;
  call: OffPlay;
  defense: DefPlay;
  holeX: number;
  players: Player[];
  carrier: number;
  ball: Ball | null;
  /** Receivers who can be thrown to, left to right. */
  eligible: number[];
  /** Which side the person is playing. The other side is the computer. */
  userOff: boolean;
  /** The player the person is steering. */
  control: number;
  jukeDir: number;
  /** Set on kickoff and punt returns. `dead` is where the ball is spotted if it cannot be returned. */
  kick: { kind: 'kickoff' | 'punt'; dead: number | null } | null;
  flag: Flag | null;
  /** The ball came loose on the tackle and the other side recovered. */
  lost: boolean;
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

// role: [speed, strength, tackling, throwing or catching] on a team rated 85
const BASE: Record<Role, [number, number, number, number]> = {
  QB: [74, 62, 30, 88], HB: [90, 76, 30, 78], FB: [76, 84, 40, 70], TE: [80, 82, 40, 84], WR: [90, 66, 30, 90], OL: [54, 88, 30, 20],
  DL: [64, 86, 78, 25], LB: [79, 78, 86, 52], CB: [89, 62, 70, 72], S: [87, 68, 78, 68],
};

export const topSpeed = (p: Player) => 4.5 + p.spd * 0.05;
export const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const canMove = (p: Player) => p.act === 'run' && p.lock === null;

export interface Setup { offense: Team; defense: Team; call: OffPlay; cover: DefPlay; los: number; seed: number; userOff: boolean }

function makePlayer(id: number, [role, x, y, num]: Spot, off: boolean, t: Team): Player {
  const [spd, str, tck, skl] = BASE[role];
  const edge = (off ? t.offense : t.defense) - 85;
  return {
    id, off, role, num, x, y, vx: 0, vy: 0, face: off ? 0 : Math.PI,
    spd: spd + (t.speed - 85), str: str + edge, tck: tck + edge, skl: skl + edge * 0.5,
    act: 'run', t: 0, stamina: 1, lock: null, lockT: 0, target: null, cool: 0, fooled: 0,
    path: [], stop: false, rush: false, zone: null, seen: [0, 0],
  };
}

export function createPlay({ offense, defense, call, cover, los, seed, userOff }: Setup): Play {
  const rng = makeRng(seed);
  // Linebackers and safeties never line up in quite the same place twice.
  const shade = (role: Role) => (role === 'S' ? 5 : role === 'LB' ? 1.6 : 0) * (rng() - 0.5);
  const place = (spots: Spot[], off: boolean, t: Team, firstId: number): Player[] =>
    spots.map(([role, dx, dy, num], i) => {
      // Defenders never line up in the back of the end zone.
      const depth = Math.min(Math.max(1, dy + shade(role)), Math.max(1, 109 - los));
      return makePlayer(firstId + i, [role, CENTER + dx + shade(role), los + (off ? dy : depth), num], off, t);
    });
  const offs = place(offenseSpots(call), true, offense, 0);
  const defs = place(defenseSpots(cover), false, defense, 11);
  const players = [...offs, ...defs];

  call.jobs?.forEach((job, i) => {
    if (job === 'block') return;
    const p = offs[6 + i];
    const out = Math.sign(p.x - CENTER) || 1;
    const route: Route = ROUTES[job];
    p.stop = route.stop ?? false;
    p.path = route.pts.map(([x, y]) => [clamp(p.x + x * out, 1.5, FIELD_W - 1.5), Math.min(p.y + y, 108)]);
  });

  const line = defs.filter((d) => d.role === 'DL').length;
  cover.duties.forEach((duty, i) => {
    const d = defs[line + i];
    if (duty === 'rush') d.rush = true;
    else if (duty !== 'man') d.zone = [CENTER + duty[0], Math.min(los + duty[1], 107)];
  });
  for (const d of defs) if (d.role === 'DL') d.rush = true;
  matchCoverage(offs, defs, los);
  if (call.kind === 'run') assignBlocks(players);

  const qb = offs[5];
  const back = offs.find((p) => p.role === 'HB')!;
  const eligible = offs.filter((p) => p.path.length).sort((a, b) => a.x - b.x).map((p) => p.id);
  const middle = defs.filter((d) => d.role === 'LB').sort((a, b) => Math.abs(a.x - CENTER) - Math.abs(b.x - CENTER))[0];
  return {
    phase: 'pre', stage: call.kind === 'pass' ? 'pass' : call.keep ? 'run' : 'mesh', t: 0, los, call, defense: cover,
    holeX: CENTER + (call.hole ?? 0), players, carrier: qb.id, ball: null, eligible,
    userOff, control: !userOff ? middle.id : call.kind === 'pass' || call.keep ? qb.id : back.id,
    jukeDir: 1, kick: null, flag: null, lost: false, events: [], result: null, rng,
  };
}

/** The player who fields kicks. */
export const RETURNER = 0;

interface ReturnSetup { receiving: Team; kicking: Team; kind: 'kickoff' | 'punt'; from: number; seed: number; userOff: boolean }

/** A kick return. The receiving side is the offense, and `from` is where the kicking side lines up, in its yards. */
export function createReturn({ receiving, kicking, kind, from, seed, userOff }: ReturnSetup): Play {
  const deep = kind === 'kickoff' ? 3 : Math.max(5, from - 44);
  const front = kind === 'kickoff' ? from - 12 : from - 1.5;
  const offs: Player[] = [makePlayer(RETURNER, ['HB', CENTER, deep, 22], true, receiving)];
  const defs: Player[] = [];
  for (let i = 0; i < 10; i++) {
    const x = 5 + (i * (FIELD_W - 10)) / 9;
    const role: Role = i % 2 ? 'FB' : 'TE';
    offs.push(makePlayer(i + 1, [role, x, front - (i % 2 ? (kind === 'kickoff' ? 14 : 3) : 0), 40 + i], true, receiving));
    defs.push(makePlayer(i + 11, [i === 0 || i === 9 ? 'CB' : 'LB', kind === 'kickoff' ? x : CENTER + (i - 4.5) * (i === 0 || i === 9 ? 4 : 1.7), from, 30 + i], false, kicking));
  }
  // The kicker hangs back as the last line of defense.
  defs.push(makePlayer(21, ['QB', CENTER, from + (kind === 'kickoff' ? 6 : 13), 3], false, kicking));
  return {
    phase: 'pre', stage: 'air', t: 0, los: deep, call: RETURN, defense: DEFENSE[0], holeX: CENTER, players: [...offs, ...defs],
    carrier: RETURNER, ball: null, eligible: [], userOff, control: userOff ? RETURNER : 15, jukeDir: 1,
    kick: { kind, dead: null }, flag: null, lost: false, events: [], result: null, rng: makeRng(seed),
  };
}

/** Send a kick on its way. `dead` marks one that cannot be returned. */
export function launchKick(play: Play, { x, y, hang, dead }: { x: number; y: number; hang: number; dead: number | null }) {
  const kicker = play.players[21];
  play.ball = { from: [kicker.x, kicker.y], land: [x, y], t: 0, time: hang, to: RETURNER, bullet: false, peak: 14, tried: new Set() };
  play.kick!.dead = dead;
  play.phase = 'live';
}

/** Give each man-to-man defender a receiver, and line everyone up across from someone. */
function matchCoverage(offs: Player[], defs: Player[], los: number) {
  const receivers = offs.slice(6);
  const men = defs.filter((d) => !d.rush && !d.zone);
  const pairs = men
    .flatMap((d) => receivers.map((r) => ({ d, r, cost: Math.abs(d.x - r.x) + (d.role === 'CB' && r.role !== 'WR' ? 30 : 0) + (d.role === 'LB' && r.role === 'WR' ? 6 : 0) })))
    .sort((a, b) => a.cost - b.cost);
  const taken = new Set<number>();
  for (const { d, r } of pairs) {
    if (d.target !== null || taken.has(r.id)) continue;
    d.target = r.id;
    taken.add(r.id);
    if (d.role === 'CB') d.x = r.x;
    else if (Math.abs(r.x - CENTER) > 6) { d.x += (r.x - d.x) * 0.75; d.y = Math.min(d.y, los + 7); }
  }
  // Extra cover men sit in the middle.
  for (const d of men) if (d.target === null) d.zone = [d.x * 0.5 + CENTER * 0.5, Math.min(los + 8, 107)];
  // Zone corners start over the widest receiver on their side.
  for (const d of defs) {
    if (d.role !== 'CB' || !d.zone) continue;
    const side = d.x < CENTER ? -1 : 1;
    if (Math.abs(d.x - CENTER) > 12) d.x = CENTER + side * Math.max(...receivers.map((r) => (r.x - CENTER) * side), 9);
  }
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
/** +1 when the ball carrier is heading downfield, -1 on an interception return. */
export const heading = (play: Play) => (carrierOf(play).off ? 1 : -1);
export const userHasBall = (play: Play) => carrierOf(play).off === play.userOff;
/** Yards from the nearest defender who is free to make a play. */
export const pressure = (play: Play, p: Player) =>
  Math.min(99, ...play.players.filter((d) => d.off !== p.off && canMove(d)).map((d) => dist(d, p)));

export function snap(play: Play) {
  if (play.phase !== 'pre') return;
  play.phase = 'live';
  if (play.rng() < 0.02) throwFlag(play, 'offside', play.los);
}

function throwFlag(play: Play, type: Flag['type'], spot: number) {
  if (play.flag) return;
  play.flag = { type, spot };
  emit(play, 'flag', carrierOf(play));
}

function emit(play: Play, type: PlayEvent['type'], at: { x: number; y: number }, power = 0) {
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

/** Run to a point and settle there instead of circling it. */
function goTo(p: Player, x: number, y: number, speed: number, grip: number, dt: number) {
  const gap = Math.hypot(x - p.x, y - p.y);
  steer(p, x - p.x, y - p.y, Math.min(speed, gap * 4), grip, dt);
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
  if (input.act === 'switch' && play.phase !== 'dead' && !userHasBall(play)) switchPlayer(play);
  if (play.phase === 'pre') return;
  const live = play.phase === 'live';
  play.t += dt;
  tickTimers(play, dt);

  const c = carrierOf(play);
  if (live && c.act !== 'tackled') moveBallHandler(play, c, input, dt);
  for (const p of play.players) {
    if (p.id === play.carrier || (play.stage === 'mesh' && p.role === 'HB')) continue;
    if (!live || p.act === 'stun' || p.act === 'down') steer(p, 0, 0, 0, 14, dt);
    else if (p.lock !== null) { if (p.off === c.off) driveBlock(play, p, dt); }
    else if (p.act === 'dive' || p.act === 'lunge') continue;
    else if (p.id === play.control && p.off !== c.off && steered(play, p, input, dt)) continue;
    else if (p.off !== c.off) p.off ? pursue(play, p, dt) : moveDefender(play, p, dt);
    else moveTeammate(play, p, dt);
  }
  if (c.act === 'tackled' || !live) steer(c, 0, 0, 0, 16, dt);

  for (const p of play.players) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.act === 'run' && p.lock === null && Math.hypot(p.vx, p.vy) > 0.6) {
      // A quarterback in the pocket keeps his eyes downfield.
      turnTo(p, p.id === play.carrier && play.stage === 'pass' ? clamp(p.vx * 0.08, -0.6, 0.6) : Math.atan2(p.vx, p.vy), dt);
    }
  }
  separate(play);
  if (!live) return;

  if (play.ball) { flyBall(play, dt); return; }
  if (c.act !== 'tackled') {
    if (play.stage === 'pass' && c.y > play.los + 0.3) play.stage = 'run';
    for (const d of play.players) if (d.off !== c.off && c.act !== ('tackled' as Act)) tryTackle(play, d, c);
  }
  checkDead(play, c);
}

function tickTimers(play: Play, dt: number) {
  for (const p of play.players) {
    p.cool = Math.max(0, p.cool - dt);
    p.fooled = Math.max(0, p.fooled - dt);
    if (p.act === 'run' || p.act === 'down') continue;
    p.t -= dt;
    if (p.t > 0) continue;
    if (p.act === 'dive') setAct(p, 'stun', 1);
    else if (p.act === 'lunge') setAct(p, 'stun', 0.35);
    else if (p.act !== 'tackled') setAct(p, 'run', 0);
  }
}

function turnTo(p: Player, angle: number, dt: number) {
  const diff = Math.atan2(Math.sin(angle - p.face), Math.cos(angle - p.face));
  p.face += diff * Math.min(1, dt * 14);
}

// ---------- The team with the ball ----------

function moveBallHandler(play: Play, c: Player, input: Input, dt: number) {
  const user = userHasBall(play);
  if (play.stage === 'mesh') return runMesh(play, dt);
  if (play.stage === 'air') {
    if (!play.kick) return steer(c, 0, 0, 0, 14, dt);
    if (user && input.act === 'fair' && play.kick.kind === 'punt' && play.kick.dead === null) play.kick.dead = play.ball!.land[1];
    return goTo(c, play.ball!.land[0], play.ball!.land[1], topSpeed(c), 34, dt);
  }
  if (play.stage === 'pass') {
    const ctl = user ? input : cpuQuarterback(play, c);
    if (ctl.pass) return throwBall(play, ctl.pass.to, ctl.pass.bullet);
    return runPocket(play, c, ctl, dt);
  }
  controlCarrier(play, c, user ? input : cpuCarrier(play, c), dt);
}

/** The scripted part of a run: quarterback turns, running back takes the ball. */
function runMesh(play: Play, dt: number) {
  const qb = carrierOf(play);
  const hb = play.players.find((p) => p.role === 'HB')!;
  const [mx, my] = play.call.mesh!;
  const pitch = play.call.id === 'toss';
  goTo(qb, CENTER + (pitch ? 0.6 : mx * 0.4), play.los + (pitch ? -2.6 : Math.min(my, qb.y - play.los)), 3.6, 30, dt);
  steer(hb, CENTER + mx - hb.x, play.los + my - hb.y, 6.5, 22, dt);
  if (dist(qb, hb) < 1.35 || play.t > (pitch ? 0.5 : 0.9)) {
    giveBall(play, hb);
    emit(play, 'handoff', hb);
  }
}

function giveBall(play: Play, p: Player) {
  const changed = carrierOf(play).off !== p.off;
  play.carrier = p.id;
  play.stage = 'run';
  play.ball = null;
  if (changed) {
    for (const q of play.players) { unlock(play, q); q.target = null; }
  }
  if (p.off === play.userOff) play.control = p.id;
  else if (changed) switchPlayer(play);
}

const DROP = 7.2;
function runPocket(play: Play, qb: Player, input: Input, dt: number) {
  if (Math.hypot(input.x, input.y) > 0.15) { steer(qb, input.x, input.y, topSpeed(qb) * 0.86, 34, dt); return; }
  if (play.call.fake && play.t < 0.8) { goTo(qb, CENTER + 0.8, play.los - 3.8, 4, 30, dt); return; }
  // Hands off the stick: finish the drop, then set the feet.
  steer(qb, 0, -1, play.t < 2 && qb.y > play.los - DROP ? 4.6 : 0, 30, dt);
}

export const MOVE_COST: Record<Move, number> = { juke: 0.3, spin: 0.34, stiff: 0.28 };
const MOVE_TIME: Record<Move, number> = { juke: 0.27, spin: 0.44, stiff: 0.55 };

function controlCarrier(play: Play, c: Player, input: Input, dt: number) {
  const stick = Math.min(1, Math.hypot(input.x, input.y));

  if (input.move && c.act === 'run' && c.stamina >= MOVE_COST[input.move]) {
    c.stamina -= MOVE_COST[input.move];
    setAct(c, input.move, MOVE_TIME[input.move]);
    if (input.move === 'juke') startJuke(play, c, input);
  }
  if (c.act === 'juke') {
    const dir = heading(play);
    steer(c, play.jukeDir * 9, dir * Math.max(2.5, c.vy * dir), 9.4, 130, dt);
    return;
  }
  const sprinting = drainSprint(c, input, stick, dt);
  let speed = topSpeed(c) * (sprinting ? 1.06 : 0.88) * stick;
  if (c.act === 'spin') speed *= 0.88;
  if (c.act === 'stiff') speed *= 0.93;
  steer(c, input.x, input.y, speed, sprinting ? 26 : 40, dt);
}

function drainSprint(p: Player, input: Input, stick: number, dt: number) {
  const sprinting = input.sprint && stick > 0.3 && p.stamina > 0.02;
  p.stamina = clamp(p.stamina + (sprinting ? -0.14 : 0.12) * dt, 0, 1);
  return sprinting;
}

function startJuke(play: Play, c: Player, input: Input) {
  const near = play.players
    .filter((d) => d.off !== c.off && canMove(d) && dist(c, d) < 5)
    .sort((a, b) => dist(c, a) - dist(c, b));
  play.jukeDir = Math.abs(input.x) > 0.25 ? Math.sign(input.x) : near[0] && near[0].x > c.x ? -1 : 1;
  emit(play, 'juke', c);
  for (const d of near) {
    // Late jukes sell better: the defender has already committed.
    if (play.rng() < (dist(c, d) < 2.8 ? 0.75 : 0.25)) d.fooled = 0.38;
  }
}

function moveTeammate(play: Play, p: Player, dt: number) {
  if (play.stage === 'air' && play.kick) {
    // Drop back and form a wall in front of the returner.
    const [x, y] = play.ball!.land;
    const row = p.id % 2;
    goTo(p, x + (p.id - 5.5) * 2.6, Math.min(p.y, Math.max(y, 0) + 11 + row * 7), topSpeed(p) * 0.85, 22, dt);
    return;
  }
  if (play.stage === 'air' && play.ball!.to === p.id) {
    goTo(p, play.ball!.land[0], play.ball!.land[1], topSpeed(p) * 1.05, 34, dt);
    return;
  }
  if (play.stage === 'pass' || play.stage === 'air') {
    if (p.path.length || play.eligible.includes(p.id)) runRoute(p, play, dt);
    else if (play.call.screen && play.t > 1 && (p.id === 2 || p.id === 4)) moveBlocker(play, p, dt);
    else protect(play, p, dt);
    return;
  }
  moveBlocker(play, p, dt);
}

function runRoute(p: Player, play: Pick<Play, 'call' | 't'>, dt: number) {
  // Screens and play fakes: the back waits before leaking out.
  if (p.role === 'HB' && play.t < (play.call.screen ? 0.9 : play.call.fake ? 0.7 : 0)) {
    steer(p, play.call.fake ? 0.3 : 0, play.call.fake ? 1 : 0, play.call.fake ? 4 : 0, 20, dt);
    return;
  }
  const next = p.path[0];
  if (!next) {
    if (p.stop || p.y > 107 || p.x < 2 || p.x > FIELD_W - 2) steer(p, 0, 0, 0, 34, dt);
    else steer(p, p.vx, p.vy, topSpeed(p), 30, dt);
    return;
  }
  steer(p, next[0] - p.x, next[1] - p.y, topSpeed(p), 34, dt);
  if (Math.hypot(next[0] - p.x, next[1] - p.y) < 0.7) p.path.shift();
}

/** Pass blocking: stay between the quarterback and the nearest free rusher. */
function protect(play: Play, b: Player, dt: number) {
  const qb = carrierOf(play);
  let rusher: Player | null = null;
  let best = 9;
  for (const d of play.players) {
    if (d.off || !d.rush || !canMove(d)) continue;
    const helped = play.players.some((o) => o !== b && o.target === d.id && !o.path.length && canMove(o) && dist(o, d) < dist(b, d));
    const cost = dist(b, d) + (helped ? 4 : 0);
    if (cost < best) { best = cost; rusher = d; }
  }
  b.target = rusher?.id ?? null;
  if (!rusher) { goTo(b, b.x, play.los - 2, 3, 20, dt); return; }
  const gap = dist(rusher, qb) || 1;
  const reach = Math.min(1, gap * 0.4);
  goTo(b, rusher.x + ((qb.x - rusher.x) / gap) * reach, rusher.y + ((qb.y - rusher.y) / gap) * reach, topSpeed(b), 24, dt);
  if (dist(b, rusher) < 1.2) startBlock(play, b, rusher, 1, 2.4);
}

function moveBlocker(play: Play, b: Player, dt: number) {
  const c = carrierOf(play);
  const dir = heading(play);
  if (b.role === 'QB') { steer(b, 0, -1, 2, 20, dt); return; }
  let d = b.target === null ? null : play.players[b.target];
  // Pick up someone new once the assigned man is handled or behind the play.
  if (!d || !canMove(d) || (play.stage === 'run' && (d.y - c.y) * dir < -1)) {
    d = null;
    let best = 11;
    for (const e of play.players) {
      if (e.off === b.off || !canMove(e) || (e.y - c.y) * dir < -0.5) continue;
      const cost = dist(b, e) + dist(c, e) * 0.35;
      if (cost < best) { best = cost; d = e; }
    }
    b.target = d?.id ?? null;
  }
  if (!d) { steer(b, c.x - b.x, 6 * dir, topSpeed(b) * 0.8, 16, dt); return; }

  // Aim for the spot between the defender and the ball, not at the defender.
  const lead = clamp(dist(b, d) / 9, 0, 0.6);
  const gx = d.x + d.vx * lead;
  const gy = d.y + d.vy * lead;
  const toBall = Math.hypot(c.x - gx, c.y - gy) || 1;
  steer(b, gx + ((c.x - gx) / toBall) * 0.7 - b.x, gy + ((c.y - gy) / toBall) * 0.7 - b.y, topSpeed(b), 22, dt);
  const openField = b.role === 'OL' || b.role === 'TE' ? 1 : 0.75;
  if (dist(b, d) < 1.15) startBlock(play, b, d, 0.7 * openField, 1.9 * openField);
}

function startBlock(play: Play, b: Player, d: Player, base: number, spread: number) {
  b.lock = d.id;
  d.lock = b.id;
  const edge = (b.str - d.str) * 0.025;
  // Now and then the defender simply wins the rep.
  const beaten = play.rng() < 0.14 - edge * 0.3;
  b.lockT = beaten ? 0.2 : Math.max(0.35, base + edge + play.rng() * spread);
}

function driveBlock(play: Play, b: Player, dt: number) {
  const d = play.players[b.lock!];
  const c = carrierOf(play);
  const dir = heading(play);
  const passing = play.stage === 'pass' || play.stage === 'air';
  // Defenders fight off a block faster once the ball is past them.
  b.lockT -= dt * (!passing && (c.y - d.y) * dir > 1.5 ? 2.2 : 1);
  if (b.lockT <= 0) {
    unlock(play, b);
    // A beaten blocker sometimes grabs.
    if (c.off && !play.kick && play.rng() < 0.006) throwFlag(play, 'holding', play.los);
    if (play.rng() < 0.2 + (b.str - d.str) * 0.008) {
      setAct(d, 'stun', 1.4);
      emit(play, 'pancake', d, 0.5);
    } else {
      setAct(b, 'stun', 0.7);
      d.cool = 0.15;
    }
    return;
  }
  // Run blocks push away from the hole and downfield; pass blocks give ground slowly.
  const side = Math.sign(d.x - (play.call.kind === 'run' && c.off ? play.holeX : c.x)) || 1;
  const drive = clamp(1.1 + (b.str - d.str) * 0.05, 0.2, 2.6);
  const vx = side * drive * (passing ? 0.25 : 0.75);
  const vy = passing ? -clamp(1.1 - (b.str - d.str) * 0.03, 0.2, 1.8) : dir * drive * 0.8;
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

// ---------- Passing ----------

const RELEASE_Z = 2;
const CATCH_Z = 1.5;

/** Height of a thrown ball. Lobs hang; bullets stay low enough to be reached on the way. */
export function ballAt(b: Ball): { x: number; y: number; z: number } {
  const k = Math.min(1, b.t / b.time);
  return {
    x: b.from[0] + (b.land[0] - b.from[0]) * k,
    y: b.from[1] + (b.land[1] - b.from[1]) * k,
    z: RELEASE_Z + (CATCH_Z - RELEASE_Z) * k + 4 * b.peak * k * (1 - k),
  };
}

/** Where the receiver will be when the ball gets there, by running his route ahead of time. */
export function leadTarget(play: Play, from: Player, r: Player, bullet: boolean) {
  const speed = bullet ? 25 : 17;
  let x = r.x, y = r.y, time = 0;
  for (let i = 0; i < 3; i++) {
    time = Math.max(0.3, Math.hypot(x - from.x, y - from.y) / speed + (bullet ? 0 : 0.25));
    const ghost: Player = { ...r, path: r.path.map((p) => [...p] as [number, number]) };
    const clock = { call: play.call, t: play.t };
    for (let t = 0; t < time; t += 1 / 30) {
      if (canMove(ghost)) runRoute(ghost, clock, 1 / 30);
      ghost.x += ghost.vx / 30;
      ghost.y += ghost.vy / 30;
      clock.t += 1 / 30;
    }
    x = ghost.x;
    y = ghost.y;
  }
  return { x: clamp(x, 1, FIELD_W - 1), y: Math.min(y, 109), time };
}

function throwBall(play: Play, to: number, bullet: boolean) {
  const qb = carrierOf(play);
  const r = play.players[to];
  const aim = leadTarget(play, qb, r, bullet);
  // Distance, a rusher in his face and throwing on the run all cost accuracy.
  const wobble = (0.15 + dist(qb, aim) * 0.045 + (pressure(play, qb) < 2 ? 0.7 : 0) + Math.hypot(qb.vx, qb.vy) * 0.06) * clamp(1 - (qb.skl - 88) * 0.05, 0.4, 1.6);
  const miss = wobble * (play.rng() + play.rng()) * 0.9;
  const angle = play.rng() * Math.PI * 2;
  play.ball = {
    from: [qb.x, qb.y], land: [aim.x + Math.cos(angle) * miss, aim.y + Math.sin(angle) * miss],
    t: 0, time: aim.time, to, bullet, peak: bullet ? 0.6 + aim.time * 0.5 : 2 + aim.time * 2.2, tried: new Set(),
  };
  play.stage = 'air';
  qb.face = Math.atan2(aim.x - qb.x, aim.y - qb.y);
  setAct(qb, 'throw', 0.35);
  if (play.userOff) play.control = to;
  emit(play, 'throw', qb);
}

function flyBall(play: Play, dt: number) {
  const b = play.ball!;
  b.t += dt;
  if (play.kick) { if (b.t >= b.time) fieldKick(play, b); return; }
  const at = ballAt(b);
  // A low ball can be tipped or stolen by anyone it passes close to.
  if (b.t > 0.12 && b.time - b.t > 0.15 && at.z < 2.6) {
    for (const d of play.players) {
      if (d.off || b.tried.has(d.id) || !free(d) || dist(d, at) > (d.act === 'swat' || d.act === 'pick' ? 1.5 : 0.8)) continue;
      b.tried.add(d.id);
      const roll = play.rng();
      const steal = d.act === 'pick' ? 0.45 : 0.02 + d.skl * 0.0008;
      if (roll < steal) return intercept(play, d);
      if (roll < steal + (d.act === 'swat' ? 0.8 : 0.1)) { emit(play, 'swat', d); return endPlay(play, 'incomplete'); }
    }
  }
  if (b.t >= b.time) resolveCatch(play, b);
}

function fieldKick(play: Play, b: Ball) {
  const c = play.players[RETURNER];
  const kick = play.kick!;
  // The computer calls for a fair catch when the coverage is already on top of it.
  if (kick.kind === 'punt' && kick.dead === null && !userHasBall(play) && pressure(play, c) < 6) kick.dead = b.land[1];
  if (kick.dead !== null) return endPlay(play, 'dead');
  play.los = c.y;
  giveBall(play, c);
  emit(play, 'catch', c);
}

/** Able to go for the ball: on his feet, and either loose or timing a swat or pick. */
const free = (d: Player) => d.lock === null && (d.act === 'run' || d.act === 'swat' || d.act === 'pick');

function resolveCatch(play: Play, b: Ball) {
  const spot = { x: b.land[0], y: b.land[1] };
  const r = play.players[b.to];
  const reach = dist(r, spot);
  const near = play.players.filter((d) => !d.off && free(d) && dist(d, spot) < 1.8).sort((x, y) => dist(x, spot) - dist(y, spot));
  const inBounds = spot.x > 0.3 && spot.x < FIELD_W - 0.3 && spot.y < 110;

  for (const d of near) {
    if (d.act === 'swat' && play.rng() < 0.85) { emit(play, 'swat', d); return endPlay(play, 'incomplete'); }
    if (!inBounds) continue;
    let p = clamp(0.05 + (d.skl - 65) * 0.004 + (reach - dist(d, spot)) * 0.14, 0.01, 0.4);
    if (d.act === 'pick') p = p * 1.8 + 0.25;
    else if (d.id === play.control) p *= 0.5;
    if (play.rng() < p) return intercept(play, d);
  }
  const crowd = near.filter((d) => dist(d, spot) < 1.2).length;
  const chance = reach > 2 ? 0 : 0.97 + (r.skl - 90) * 0.004 - Math.max(0, reach - 0.6) * 0.3 - crowd * 0.3 - (b.bullet ? 0.03 : 0);
  if (inBounds && r.act === 'run' && play.rng() < chance) {
    giveBall(play, r);
    r.path = [];
    emit(play, 'catch', r);
    checkDead(play, r);
    return;
  }
  // Hitting the receiver without getting to the ball, worst of all after a badly timed jump.
  const jumped = near.some((d) => d.act !== 'run');
  if (crowd && inBounds && play.rng() < (jumped ? 0.2 : 0.07)) throwFlag(play, 'interference', spot.y);
  emit(play, 'drop', spot);
  endPlay(play, 'incomplete');
}

function intercept(play: Play, d: Player) {
  d.act = 'run';
  giveBall(play, d);
  emit(play, 'pick', d, 1);
}

// ---------- The team without the ball ----------

/** Give the person the nearest teammate to the ball who is not the one they have. */
function switchPlayer(play: Play) {
  const at = play.ball ? { x: play.ball.land[0], y: play.ball.land[1] } : carrierOf(play);
  const next = play.players
    .filter((p) => p.off === play.userOff && p.id !== play.control && (p.role !== 'DL' || dist(p, at) < 3) && p.act !== 'down')
    .sort((a, b) => dist(a, at) - dist(b, at) || a.id - b.id)[0];
  if (next) play.control = next.id;
}

/** The person's defender. Returns false when the stick is idle, so he plays his assignment. */
function steered(play: Play, d: Player, input: Input, dt: number): boolean {
  const at = play.ball ? { x: play.ball.land[0], y: play.ball.land[1] } : carrierOf(play);
  const act = input.act;
  if (act === 'swat' || act === 'pick') { if (d.act === 'run') setAct(d, act, 0.5); }
  else if ((act === 'tackle' || act === 'dive') && d.act === 'run') {
    const gap = dist(d, at) || 1;
    // Help the aim when the runner is close, otherwise go where he is facing.
    const aimed = gap < 5;
    const ux = aimed ? (at.x - d.x) / gap : Math.sin(d.face);
    const uy = aimed ? (at.y - d.y) / gap : Math.cos(d.face);
    const burst = act === 'dive' ? 11 : 9;
    setAct(d, act === 'dive' ? 'dive' : 'lunge', act === 'dive' ? 0.36 : 0.25);
    d.vx = ux * burst;
    d.vy = uy * burst;
    d.face = Math.atan2(d.vx, d.vy);
    d.cool = 0;
    return true;
  }
  const stick = Math.min(1, Math.hypot(input.x, input.y));
  const sprinting = drainSprint(d, input, stick, dt);
  if (stick < 0.15) return false;
  steer(d, input.x, input.y, topSpeed(d) * (sprinting ? 1.08 : 0.94) * stick, 30, dt);
  return true;
}

const READ_TIME: Partial<Record<Role, number>> = { DL: 0, LB: 0.35, CB: 0.7, S: 0.5 };

function moveDefender(play: Play, d: Player, dt: number) {
  if (play.stage === 'air' && play.kick) {
    // Stay in a lane on the way down, and give the returner room to catch it.
    const [x, y] = play.ball!.land;
    const lane = x + (d.x - x) * 0.75;
    goTo(d, lane, y + (d.id === 21 ? 35 : 9), topSpeed(d) * 0.92, 20, dt);
    return;
  }
  if (play.stage === 'air') return playBall(play, d, dt);
  const runLook = play.stage !== 'pass' || (play.call.fake && play.t < (d.role === 'LB' ? 0.9 : d.role === 'S' ? 0.5 : 0));
  if (runLook) {
    if (play.call.kind === 'run' && play.t < READ_TIME[d.role]!) steer(d, 0, 0, 0, 20, dt);
    else pursue(play, d, dt);
    return;
  }
  if (d.rush) return pursue(play, d, dt);
  // A quarterback who has left the pocket is fair game for underneath zones.
  if (d.zone && d.zone[1] < play.los + 10 && carrierOf(play).y > play.los - 2 && dist(d, carrierOf(play)) < 9) return pursue(play, d, dt);
  if (d.target !== null) return coverMan(play, d, play.players[d.target], dt);
  coverZone(play, d, dt);
}

/** Seconds until this defender can meet the runner if both keep going. */
function interceptTime(d: Player, c: Player): number {
  const rx = c.x - d.x, ry = c.y - d.y;
  const a = c.vx ** 2 + c.vy ** 2 - topSpeed(d) ** 2;
  const b = rx * c.vx + ry * c.vy;
  const root = b * b - a * (rx * rx + ry * ry);
  if (root < 0 || Math.abs(a) < 0.01) return 1.4;
  const times = [(-b - Math.sqrt(root)) / a, (-b + Math.sqrt(root)) / a].filter((t) => t > 0);
  return times.length ? Math.min(1.4, ...times) : 1.4;
}

function pursue(play: Play, d: Player, dt: number) {
  if (d.fooled > 0) return;
  const c = carrierOf(play);
  const dir = heading(play);
  const gap = dist(d, c);
  const lead = interceptTime(d, c);
  let gx = c.x + c.vx * lead;
  let gy = c.y + c.vy * lead;
  // Safeties stay on top of the play until the runner is close.
  if (d.role === 'S' && gap > 9) gy = Math.max(gy, c.y + 7);
  if (d.role === 'CB' && gap > 6) gx += Math.sign(d.x - c.x) * 1.5;
  steer(d, gx - d.x, gy - d.y, topSpeed(d), 19, dt);

  // Beaten and out of reach: last-ditch dive.
  const closing = ((d.vx - c.vx) * (c.x - d.x) + (d.vy - c.vy) * (c.y - d.y)) / (gap || 1);
  const beaten = play.stage === 'run' && (d.y - c.y) * dir < 1;
  if (beaten && gap > 1.2 && gap < 2.3 && closing < 0.8 && play.t > 1 && d.id !== play.control && play.rng() < 1.6 * dt) {
    setAct(d, 'dive', 0.32);
    d.vx = c.vx * 0.6 + ((c.x - d.x) / gap) * 6;
    d.vy = c.vy * 0.6 + ((c.y - d.y) / gap) * 6;
    d.face = Math.atan2(d.vx, d.vy);
  }
}

function coverMan(play: Play, d: Player, r: Player, dt: number) {
  const lag = Math.min(1, dt / 0.28);
  d.seen[0] += (r.vx - d.seen[0]) * lag;
  d.seen[1] += (r.vy - d.seen[1]) * lag;
  // Give ground until the receiver closes the cushion, then run with him on the inside.
  const cushion = d.y - r.y > 2.2 ? 2.4 : 0.4;
  const inside = Math.sign(CENTER - r.x) * 0.6;
  const speed = play.t < 0.4 ? 3 : topSpeed(d);
  goTo(d, r.x + d.seen[0] * 0.3 + inside, Math.min(r.y + d.seen[1] * 0.3 + cushion, 109), speed, 22, dt);
}

function coverZone(play: Play, d: Player, dt: number) {
  const [zx, zy] = d.zone!;
  const deep = zy - play.los > 14;
  let gx = zx, gy = zy;
  let best = deep ? 14 : 8;
  for (const id of play.eligible) {
    const r = play.players[id];
    const gap = Math.hypot(r.x - zx, (r.y - zy) * (deep ? 0.4 : 1));
    if (gap >= best) continue;
    best = gap;
    gx = zx + (r.x - zx) * (deep ? 0.85 : 0.6);
    gy = deep ? Math.max(zy, r.y + 3) : zy + (r.y - zy) * 0.5;
  }
  goTo(d, gx, Math.min(gy, 108), topSpeed(d) * 0.92, 20, dt);
}

/** Ball in the air: whoever can get there breaks on it. */
function playBall(play: Play, d: Player, dt: number) {
  const b = play.ball!;
  const left = b.time - b.t;
  const gap = Math.hypot(b.land[0] - d.x, b.land[1] - d.y);
  if (b.t < 0.22 || d.rush) { steer(d, d.vx, d.vy, topSpeed(d) * 0.6, 14, dt); return; }
  // Men in coverage go for the ball; everyone else sets up to tackle just beyond it.
  const reach = gap < topSpeed(d) * left + 2;
  goTo(d, b.land[0], b.land[1] + (reach ? 0.3 : 3), topSpeed(d), 24, dt);
}

export function tackleChance(d: Player, c: Player, dir = 1): number {
  if (d.lock !== null) return clamp(0.12 + (d.tck - c.str) * 0.004, 0.02, 0.25);
  let p = 0.85 + (d.tck - c.str) * 0.019;
  if (d.act === 'lunge') p += 0.15;
  if (d.act === 'dive') p -= 0.1;
  if ((c.y - d.y) * dir > 0.4) p -= 0.08; // reaching from behind
  if (d.fooled > 0) p *= 0.5;
  if (c.act === 'juke') p *= 0.25;
  if (c.act === 'spin') p *= 0.42;
  if (c.act === 'stiff') p *= 0.38;
  return clamp(p, 0.03, 0.95);
}

function tryTackle(play: Play, d: Player, c: Player) {
  if (d.cool > 0 || !['run', 'dive', 'lunge'].includes(d.act) || dist(d, c) > (d.act === 'lunge' ? 1.35 : 1.1)) return;
  d.cool = 0.6;
  const power = clamp(Math.hypot(d.vx - c.vx, d.vy - c.vy) / 14, 0, 1);

  if (play.rng() < tackleChance(d, c, heading(play))) {
    unlock(play, d);
    unlock(play, c);
    setAct(c, 'tackled', 0.4);
    // A hard hit stops the runner; a soft one lets him fall forward.
    c.vx = c.vx * 0.45 + d.vx * 0.3;
    c.vy = c.vy * 0.45 + d.vy * 0.3;
    setAct(d, 'tackled', 0.4);
    d.vx = c.vx;
    d.vy = c.vy;
    emit(play, 'tackle', c, power);
    if (c.off && play.rng() < 0.006 + power * 0.016) {
      play.lost = play.rng() < 0.55;
      emit(play, 'fumble', c, power);
    }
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
    // Stronger runners barely slow down.
    const keep = clamp(0.72 + (c.str - d.tck) * 0.015, 0.55, 0.95);
    d.vx = c.vx * 0.7;
    d.vy = c.vy * 0.7;
    c.vx *= keep;
    c.vy *= keep;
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
      if (play.stage === 'mesh' && a.off && b.off) continue;
      if (a.act === 'stun' || b.act === 'stun') continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const gap = Math.hypot(dx, dy);
      const min = onBall ? 0.65 : 0.8;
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
  if (c.off ? c.y >= 100 : c.y <= 0) { emit(play, 'td', c); return endPlay(play, 'td'); }
  const out = c.x <= 0.3 || c.x >= FIELD_W - 0.3 || c.y <= -10 || c.y >= 110;
  if (!out && !(c.act === 'tackled' && c.t <= 0)) return;
  if (out) emit(play, 'oob', c);
  endPlay(play, c.off && c.y <= 0 ? 'safety' : out ? 'oob' : 'tackle');
}

function endPlay(play: Play, kind: Result['kind']) {
  const c = carrierOf(play);
  const y = kind === 'incomplete' ? play.los : kind === 'dead' ? play.kick!.dead! : c.y;
  // A loose ball in the end zone still counts as a safety, not a turnover.
  const fumble = play.lost && kind === 'tackle';
  const turnover = !c.off || fumble;
  play.phase = 'dead';
  play.t = 0;
  play.result = {
    kind, turnover,
    yards: turnover ? 0 : Math.round(Math.min(y, 100) - play.los),
    // An interception in his own end zone comes out to the 20.
    spot: turnover && y >= 100 ? 80 : clamp(y, 1, 99),
    sack: kind === 'tackle' && play.stage === 'pass',
    fumble,
    flag: play.flag,
  };
  for (const p of play.players) {
    unlock(play, p);
    if (p.act === 'tackled') setAct(p, 'down', 0);
  }
}
