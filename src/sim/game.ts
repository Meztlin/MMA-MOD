// The rulebook: downs, clock, scoring, penalties and overtime (NFL rules). Knows nothing about players or drawing.
// Every function takes a game and returns a new one, so outcomes can be compared before choosing.
import type { Flag, Result } from './play';

export type Side = 0 | 1;
export const other = (s: Side): Side => (s === 0 ? 1 : 0);

export interface Game {
  /** 1-4, then 5 and up for overtime. */
  quarter: number;
  /** Seconds left in the quarter. */
  clock: number;
  /** Seconds in a full quarter. */
  length: number;
  score: [number, number];
  /** What happens next. For a kickoff, `ball` is the kicking side. */
  next: 'kickoff' | 'scrimmage' | 'try' | 'over';
  ball: Side;
  /** Line of scrimmage, 0 to 100, measured from the goal line of the side with the ball. */
  los: number;
  down: number;
  toGo: number;
  timeouts: [number, number];
  /** Seconds the clock will still run before the next snap. 0 means it is stopped. */
  runoff: number;
  /** Yard line a kickoff is kicked from: 35, or 20 after a safety. */
  kickFrom: number;
  /** Who received the opening kickoff; they kick off the second half. */
  opener: Side;
  /** Playoff games keep playing overtime until someone wins. */
  playoff: boolean;
  /** Overtime: sides that have finished a possession. */
  done: [boolean, boolean];
}

export const KICKOFF_TOUCHBACK = 35;
export const PUNT_TOUCHBACK = 20;

export function newGame({ minutes, opener, playoff = false }: { minutes: number; opener: Side; playoff?: boolean }): Game {
  return {
    quarter: 1, clock: minutes * 60, length: minutes * 60, score: [0, 0], next: 'kickoff', ball: other(opener), los: 35, down: 1, toGo: 10,
    timeouts: [3, 3], runoff: 0, kickFrom: 35, opener, playoff, done: [false, false],
  };
}

/** Clock time between a tackle and the next snap, scaled so short quarters still have a fair number of plays. */
const huddle = (g: Game) => 2 + (g.length / 60) * 2.4;

/** Let the clock run while a play is live. The quarter ends once the play is over. */
export const runPlayClock = (g: Game, seconds: number): Game => ({ ...g, clock: Math.max(0, g.clock - seconds) });

/** Let the clock run between plays. This can end the quarter. */
export function runHuddle(g: Game, seconds: number): Game {
  const used = Math.min(seconds, g.runoff);
  if (used <= 0) return g;
  const n = { ...g, clock: Math.max(0, g.clock - used), runoff: g.runoff - used };
  return n.clock > 0 ? n : endPeriod(n);
}

export const canCallTimeout = (g: Game, side: Side) => g.timeouts[side] > 0 && g.runoff > 0;
export function callTimeout(g: Game, side: Side): Game {
  if (!canCallTimeout(g, side)) return g;
  const timeouts: [number, number] = [...g.timeouts];
  timeouts[side]--;
  return { ...g, timeouts, runoff: 0 };
}

const addPoints = (g: Game, side: Side, points: number): Game => {
  const score: [number, number] = [...g.score];
  score[side] += points;
  return { ...g, score };
};
const finishDrive = (g: Game, side: Side): Game => {
  const done: [boolean, boolean] = [...g.done];
  done[side] = true;
  return { ...g, done };
};
const firstDown = (g: Game, ball: Side, los: number): Game =>
  ({ ...g, next: 'scrimmage', ball, los, down: 1, toGo: Math.min(10, 100 - los) });
const kickoffBy = (g: Game, side: Side, kickFrom = 35): Game => ({ ...g, next: 'kickoff', ball: side, kickFrom, runoff: 0 });

/** Overtime is over once someone leads and the other side has had its turn. */
function decided(g: Game): boolean {
  if (g.quarter <= 4 || g.score[0] === g.score[1]) return false;
  return g.done[g.score[0] < g.score[1] ? 0 : 1];
}

/** Run after every play: ends the game or the quarter when it is time. */
function settle(g: Game): Game {
  if (g.next === 'over' || g.next === 'try') return g;
  if (decided(g)) return { ...g, next: 'over', runoff: 0 };
  return g.clock > 0 ? g : endPeriod(g);
}

function endPeriod(g: Game): Game {
  const tied = g.score[0] === g.score[1];
  const n = { ...g, quarter: g.quarter + 1, clock: g.length, runoff: 0 };
  if (g.quarter === 2) return kickoffBy({ ...n, timeouts: [3, 3] }, g.opener);
  if (g.quarter < 4) return n;
  if (!tied || (g.quarter > 4 && !g.playoff)) return { ...g, next: 'over', runoff: 0 };
  // Overtime is ten minutes to a normal quarter's fifteen.
  const clock = (g.length * 2) / 3;
  if (g.quarter > 4) return { ...n, clock };
  return kickoffBy({ ...n, clock, timeouts: [2, 2], done: [false, false] }, g.opener);
}

function touchdown(g: Game, side: Side): Game {
  // The side that lost the ball on a return touchdown has had its drive too.
  let n = finishDrive(finishDrive(addPoints(g, side, 6), side), g.ball);
  n = { ...n, ball: side, runoff: 0 };
  const lead = n.score[side] - n.score[other(side)];
  // With no time left, the extra point is only played if it can change the result.
  const pointless = n.quarter === 4 && n.clock <= 0 && (lead > 0 || lead < -2);
  if (pointless || decided(n)) return { ...n, next: 'over' };
  return { ...n, next: 'try', los: 98, down: 1, toGo: 2 };
}

function safety(g: Game): Game {
  return kickoffBy(finishDrive(addPoints(g, other(g.ball), 2), g.ball), g.ball, 20);
}

/** A run or pass from scrimmage, including two-point tries. */
export function afterPlay(g: Game, r: Result): Game {
  if (g.next === 'try') {
    const n = r.kind === 'td' ? addPoints(g, r.turnover ? other(g.ball) : g.ball, 2) : g;
    return settle(kickoffBy(n, g.ball));
  }
  if (r.kind === 'td') return touchdown(g, r.turnover ? other(g.ball) : g.ball);
  if (r.kind === 'safety') return settle(safety(g));
  if (r.turnover) return settle({ ...firstDown(finishDrive(g, g.ball), other(g.ball), 100 - r.spot), runoff: 0 });

  // Going out of bounds or missing a pass stops the clock.
  const n = { ...g, runoff: r.kind === 'tackle' ? huddle(g) : 0 };
  const left = g.toGo - (r.spot - g.los);
  if (left <= 0.001) return settle(firstDown(n, g.ball, r.spot));
  if (g.down === 4) return settle({ ...firstDown(finishDrive(n, g.ball), other(g.ball), 100 - r.spot), runoff: 0 });
  return settle({ ...n, los: r.spot, down: g.down + 1, toGo: left });
}

/** A kickoff or punt, once the return is over. The result is measured from the receiving side's goal line. */
export function afterKick(g: Game, r: Result): Game {
  const to = other(g.ball);
  const n: Game = { ...(g.next === 'scrimmage' ? finishDrive(g, g.ball) : g), runoff: 0 };
  if (r.kind === 'td') return touchdown({ ...n, ball: to }, to);
  if (r.kind === 'safety') return settle(safety({ ...n, ball: to }));
  if (r.turnover) return settle(firstDown(finishDrive(n, to), g.ball, 100 - r.spot));
  return settle(firstDown(n, to, r.spot));
}

/** A field goal, or the extra point after a touchdown. */
export function afterFieldGoal(g: Game, good: boolean): Game {
  if (g.next === 'try') return settle(kickoffBy(good ? addPoints(g, g.ball, 1) : g, g.ball));
  const n = { ...finishDrive(g, g.ball), runoff: 0 };
  if (good) return settle(kickoffBy(addPoints(n, g.ball, 3), g.ball));
  // A miss comes back to the spot of the kick, or the 20.
  return settle(firstDown(n, other(g.ball), Math.max(20, 100 - (g.los - 7))));
}

/** Enforce a penalty and replay the down. */
function enforce(g: Game, flag: Flag): Game {
  let n: Game;
  if (flag.type === 'interference') n = firstDown(g, g.ball, Math.min(99, Math.max(g.los, flag.spot)));
  else {
    // Never more than half the distance to the goal.
    const yards = flag.type === 'offside' ? Math.min(5, (100 - g.los) / 2) : -Math.min(10, g.los / 2);
    n = g.toGo - yards <= 0.001 ? firstDown(g, g.ball, g.los + yards) : { ...g, los: g.los + yards, toGo: g.toGo - yards };
  }
  n = { ...n, runoff: 0 };
  // A quarter cannot end on a defensive foul: the offense gets one more untimed down.
  return flag.type === 'holding' ? settle(n) : n;
}

/** How good a position is for one side, in points. Only used to choose between two outcomes. */
function worth(g: Game, side: Side): number {
  const lead = g.score[side] - g.score[other(side)];
  if (g.next === 'over') return lead === 0 ? 0 : Math.sign(lead) * 100;
  const mine = g.ball === side ? 1 : -1;
  if (g.next === 'try') return lead + mine;
  if (g.next === 'kickoff') return lead - mine;
  return lead + mine * (g.los * 0.065 - (g.down - 1) * 0.7 - g.toGo * 0.08);
}

/** Apply a play that drew a flag. The side that was fouled takes whichever outcome is better for it. */
export function afterFlag(g: Game, r: Result, flag: Flag): { game: Game; accepted: boolean } {
  const declined = afterPlay(g, r);
  // shortcut: fouls on two-point tries are waved off, add when tries need replaying.
  if (g.next === 'try') return { game: declined, accepted: false };
  const penalized = enforce(g, flag);
  const fouled = flag.type === 'holding' ? other(g.ball) : g.ball;
  const accepted = worth(penalized, fouled) > worth(declined, fouled);
  return { game: accepted ? penalized : declined, accepted };
}
