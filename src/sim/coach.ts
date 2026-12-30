// Computer coaches: which play to call, when to kick, and when to stop the clock.
// Kept out of ai.ts because play.ts imports that file, and kick.ts needs play.ts loaded first.
import type { Team } from '../data/teams';
import { canCallTimeout, other, type Game, type Side } from './game';
import { goalDistance } from './kick';
import { DEFENSE, OFFENSE, type DefPlay, type OffPlay } from './playbook';

export type OffenseCall = { type: 'play'; play: OffPlay } | { type: 'punt' } | { type: 'fieldgoal' };

/** Pick by weight; anything not listed is never called. */
function choose<T extends { id: string }>(list: T[], weights: Record<string, number>, rng: () => number): T {
  const options = list.filter((p) => weights[p.id]);
  let roll = rng() * options.reduce((sum, p) => sum + weights[p.id], 0);
  for (const p of options) if ((roll -= weights[p.id]) <= 0) return p;
  return options[options.length - 1];
}

const RUNS = { power: 3, dive: 3, counter: 2, toss: 2, draw: 1, keeper: 1 };
const SHORT = { power: 4, dive: 5, keeper: 2, slants: 1 };
const QUICK = { slants: 3, curls: 3, mesh: 3, smash: 2, screen: 1.5, 'pa-post': 1.5, flood: 1, verticals: 0.6 };
const DEEP = { verticals: 2.5, flood: 3, mesh: 2, curls: 2, 'pa-post': 1, screen: 1.5, draw: 1 };

const lateIn = (g: Game, seconds: number) => (g.quarter === 2 || g.quarter >= 4) && g.clock < Math.min(seconds, g.length / 2);
/** Behind and running out of time. */
export const hurrying = (g: Game, side: Side) => lateIn(g, 75) && (g.score[side] < g.score[other(side)] || (g.quarter === 2 && g.los > 40));

export function callOffense(g: Game, kicking: number, rng: () => number): OffenseCall {
  if (g.next === 'try') return { type: 'play', play: choose(OFFENSE, SHORT, rng) };
  const behind = g.score[other(g.ball)] - g.score[g.ball];
  const desperate = g.quarter >= 4 && behind > 0 && g.clock < 60;
  // About as far as this kicker can be trusted from.
  const inRange = goalDistance(g.los) <= 50 + (kicking - 80) * 0.3;

  if (lateIn(g, 8) && inRange && (g.quarter === 2 || (behind >= 0 && behind <= 3))) return { type: 'fieldgoal' };
  if (g.down === 4 && !(desperate && (behind > 3 || !inRange))) {
    const goForIt = g.toGo <= 1.5 && g.los > 45 && rng() < 0.45;
    if (!goForIt) return { type: inRange ? 'fieldgoal' : 'punt' };
  }
  const runShare = desperate || hurrying(g, g.ball) ? 0.1 : behind < 0 && lateIn(g, 90) ? 0.85 : g.toGo > 8 && g.down > 1 ? 0.2 : g.down === 1 ? 0.5 : 0.42;
  if (g.toGo <= 2) return { type: 'play', play: choose(OFFENSE, SHORT, rng) };
  if (rng() < runShare) return { type: 'play', play: choose(OFFENSE, RUNS, rng) };
  // No room for deep routes near the goal line.
  return { type: 'play', play: choose(OFFENSE, g.los < 80 && (g.toGo > 8 || desperate) && g.down > 1 ? DEEP : QUICK, rng) };
}

export function callDefense(g: Game, rng: () => number): DefPlay {
  if (g.toGo <= 2 || g.los > 95) return choose(DEFENSE, { runstuff: 4, manfree: 2, edge: 1, allout: 1.5 }, rng);
  if (g.toGo > 8 && g.down > 1) return choose(DEFENSE, { quarters: 3, cover3: 2, twoman: 3, cover2: 2, edge: 1, allout: 0.5 }, rng);
  return choose(DEFENSE, { cover2: 3, cover3: 3, manfree: 3, runstuff: 2, edge: 1.5, allout: 0.7, quarters: 1, twoman: 1 }, rng);
}

/** Go for two only when the math calls for it late in the game. */
export function goesForTwo(g: Game): boolean {
  const lead = g.score[g.ball] - g.score[other(g.ball)];
  return g.quarter >= 4 && [-10, -5, -2, 1, 5].includes(lead);
}

/** Stop the clock when behind (or when the other side is) and it is running out. */
export function wantsTimeout(g: Game, side: Side): boolean {
  if (!canCallTimeout(g, side)) return false;
  const lead = g.score[side] - g.score[other(side)];
  return g.quarter >= 4 && g.clock < 50 && lead < 0 && lead >= -16;
}

export type Difficulty = 'easy' | 'medium' | 'hard';
/** Ratings added to the computer's team. */
const BOOST: Record<Difficulty, number> = { easy: 0, medium: 8, hard: 16 };
export const boosted = (t: Team, level: Difficulty): Team =>
  ({ ...t, offense: t.offense + BOOST[level], defense: t.defense + BOOST[level], speed: t.speed + BOOST[level] });
