// Computer decisions: where to run, when to throw, which play to call.
import { FIELD_W, canMove, clamp, dist, heading, leadTarget, pressure, type Input, type Move, type Play, type Player } from './play';
import { DEFENSE, OFFENSE, type DefPlay, type OffPlay } from './playbook';

const ANGLES = [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.35, -1.35];
const MOVES: Move[] = ['juke', 'spin', 'stiff'];

/** Run toward the most open lane, and use a move when someone gets close. */
export function cpuCarrier(play: Play, c: Player): Input {
  const dir = heading(play);
  const foes = play.players.filter((d) => d.off !== c.off && d.act !== 'down' && d.act !== 'stun' && dist(d, c) < 12);
  // Designed runs hit the hole first.
  const planned = c.off && play.call.kind === 'run' && c.y < play.los;
  let best = 0;
  let bestScore = -Infinity;
  for (const a of ANGLES) {
    const ux = Math.sin(a);
    const uy = Math.cos(a) * dir;
    let score = Math.cos(a) * 2.2;
    for (const ahead of [2.5, 5.5]) {
      const x = c.x + ux * ahead;
      const y = c.y + uy * ahead;
      if (x < 1.5 || x > FIELD_W - 1.5) score -= 3;
      for (const d of foes) {
        const t = ahead / 8.5;
        const gap = Math.hypot(d.x + d.vx * t * 0.6 - x, d.y + d.vy * t * 0.6 - y);
        score -= Math.max(0, (d.lock === null ? 3.2 : 1.6) - gap) * 0.7;
      }
    }
    if (planned) score -= Math.abs(c.x + (ux / Math.max(0.3, Math.cos(a))) * (play.los - c.y) - play.holeX) * 0.5;
    if (score > bestScore) { bestScore = score; best = a; }
  }
  const threat = foes.some((d) => canMove(d) && dist(d, c) < 2.2 && (d.y - c.y) * dir > -0.5);
  const move = threat && c.act === 'run' && play.rng() < 0.05 ? MOVES[Math.floor(play.rng() * 3)] : null;
  return { x: Math.sin(best), y: Math.cos(best) * dir, sprint: !planned, move };
}

/** Look for an open receiver, lowering the bar as time and space run out. */
export function cpuQuarterback(play: Play, qb: Player): Input {
  const input: Input = { x: 0, y: 0, sprint: false };
  if (play.t < (play.call.screen ? 1.4 : 1.3) || qb.cool > 0) return input;
  qb.cool = 0.18;
  const heat = pressure(play, qb);
  const defenders = play.players.filter((d) => !d.off && !d.rush);
  let pick = { score: -Infinity, id: -1, bullet: true, open: 0 };
  for (const id of play.eligible) {
    const r = play.players[id];
    if (play.call.screen && r.role !== 'HB' && heat > 2) continue;
    const bullet = dist(qb, r) < 17;
    const aim = leadTarget(play, qb, r, bullet);
    // How far the closest defender would be from the ball when it comes down.
    const open = Math.min(9, ...defenders.map((d) => dist(d, aim) - Math.max(0, aim.time - 0.3) * 4));
    const score = open + clamp(aim.y - play.los, -3, 25) * 0.07 + play.rng() * 0.8;
    if (score > pick.score) pick = { score, id, bullet, open };
  }
  const bar = 5 - (play.t - 1.3) * 0.8 - (heat < 2.5 ? 1.2 : 0);
  if (pick.id >= 0 && pick.open > Math.max(0.3, bar)) return { ...input, pass: { to: pick.id, bullet: pick.bullet } };
  // Nobody open and the rush is home: step up and run for it.
  if (heat < 3.2 || play.t > 4) {
    const near = play.players.filter((d) => !d.off && canMove(d)).sort((a, b) => dist(a, qb) - dist(b, qb))[0];
    qb.cool = 0;
    return { ...input, x: near && near.x > qb.x ? -0.8 : 0.8, y: play.t > 2.6 ? 1 : 0.1 };
  }
  return input;
}

// shortcut: plays are picked at random by type; stage c adds down, distance, score and clock.
export function callOffense(rng: () => number): OffPlay {
  const kind = rng() < 0.45 ? 'run' : 'pass';
  const options = OFFENSE.filter((p) => p.kind === kind);
  return options[Math.floor(rng() * options.length)];
}
export function callDefense(rng: () => number): DefPlay {
  return DEFENSE[Math.floor(rng() * DEFENSE.length)];
}

