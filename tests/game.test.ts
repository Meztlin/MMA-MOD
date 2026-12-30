import { describe, expect, it } from 'vitest';
import { afterFieldGoal, afterFlag, afterKick, afterPlay, callTimeout, newGame, runHuddle, runPlayClock, type Game } from '../src/sim/game';
import { goalDistance, kickGoal, kickoff, powerNeeded, punt } from '../src/sim/kick';
import type { Result } from '../src/sim/play';

const at = (o: Partial<Game> = {}): Game => ({ ...newGame({ minutes: 2, opener: 0 }), next: 'scrimmage', ball: 0, los: 30, down: 1, toGo: 10, ...o });
const result = (kind: Result['kind'], spot = 30, o: Partial<Result> = {}): Result =>
  ({ kind, spot, yards: 0, turnover: false, sack: false, fumble: false, flag: null, ...o });

describe('downs', () => {
  it('counts downs and yards to go', () => {
    const g = afterPlay(at(), result('tackle', 34));
    expect(g).toMatchObject({ down: 2, toGo: 6, los: 34, ball: 0 });
    expect(afterPlay(g, result('incomplete', 34))).toMatchObject({ down: 3, toGo: 6, los: 34 });
  });
  it('adds to the distance after a loss', () => {
    expect(afterPlay(at(), result('tackle', 25))).toMatchObject({ down: 2, toGo: 15, los: 25 });
  });
  it('gives a new set of downs at the marker, but not just short of it', () => {
    expect(afterPlay(at({ down: 3, toGo: 4 }), result('tackle', 34))).toMatchObject({ down: 1, toGo: 10, los: 34 });
    expect(afterPlay(at({ down: 3, toGo: 4 }), result('tackle', 33.9))).toMatchObject({ down: 4 });
  });
  it('shortens the distance inside the ten', () => {
    expect(afterPlay(at({ los: 85 }), result('tackle', 96))).toMatchObject({ down: 1, toGo: 4 });
  });
  it('turns the ball over on downs, at the same spot from the other side', () => {
    expect(afterPlay(at({ down: 4 }), result('tackle', 32))).toMatchObject({ ball: 1, los: 68, down: 1, toGo: 10 });
  });
  it('turns the ball over on an interception', () => {
    expect(afterPlay(at(), result('tackle', 60, { turnover: true }))).toMatchObject({ ball: 1, los: 40, down: 1 });
  });
});

describe('scoring', () => {
  it('scores a touchdown, then a kick or a two-point try, then kicks off', () => {
    const td = afterPlay(at(), result('td', 99));
    expect(td).toMatchObject({ score: [6, 0], next: 'try', ball: 0 });
    expect(afterFieldGoal(td, true)).toMatchObject({ score: [7, 0], next: 'kickoff', ball: 0, kickFrom: 35 });
    expect(afterFieldGoal(td, false)).toMatchObject({ score: [6, 0], next: 'kickoff' });
    expect(afterPlay(td, result('td', 99))).toMatchObject({ score: [8, 0], next: 'kickoff' });
    expect(afterPlay(td, result('tackle', 98))).toMatchObject({ score: [6, 0], next: 'kickoff' });
  });
  it('credits the defense for a returned interception, or two points on a try', () => {
    expect(afterPlay(at(), result('td', 1, { turnover: true }))).toMatchObject({ score: [0, 6], next: 'try', ball: 1 });
    expect(afterPlay(at({ next: 'try' }), result('td', 1, { turnover: true }))).toMatchObject({ score: [0, 2], next: 'kickoff', ball: 0 });
  });
  it('gives two points for a safety, and the side that gave it up kicks from its 20', () => {
    expect(afterPlay(at(), result('safety', 1))).toMatchObject({ score: [0, 2], next: 'kickoff', ball: 0, kickFrom: 20 });
  });
  it('scores three for a field goal, and returns a miss to the spot of the kick', () => {
    expect(afterFieldGoal(at({ los: 70 }), true)).toMatchObject({ score: [3, 0], next: 'kickoff', ball: 0 });
    expect(afterFieldGoal(at({ los: 60 }), false)).toMatchObject({ ball: 1, los: 47 });
    expect(afterFieldGoal(at({ los: 95 }), false)).toMatchObject({ ball: 1, los: 20 });
  });
  it('hands the ball to the receiving side after a kick, or scores a return', () => {
    const kick = newGame({ minutes: 2, opener: 1 });
    expect(kick).toMatchObject({ next: 'kickoff', ball: 0 });
    expect(afterKick(kick, result('dead', 35))).toMatchObject({ next: 'scrimmage', ball: 1, los: 35, down: 1 });
    expect(afterKick(kick, result('td', 99))).toMatchObject({ score: [0, 6], next: 'try', ball: 1 });
    expect(afterKick(kick, result('tackle', 25, { turnover: true, fumble: true }))).toMatchObject({ ball: 0, los: 75 });
  });
});

describe('clock', () => {
  it('keeps running after a tackle, and stops for an incomplete pass or out of bounds', () => {
    expect(afterPlay(at(), result('tackle')).runoff).toBeGreaterThan(0);
    expect(afterPlay(at(), result('incomplete')).runoff).toBe(0);
    expect(afterPlay(at(), result('oob')).runoff).toBe(0);
  });
  it('only runs off what is left before the snap, and a timeout stops it', () => {
    const g = at({ clock: 60, runoff: 5 });
    expect(runHuddle(g, 99)).toMatchObject({ clock: 55, runoff: 0 });
    const stopped = callTimeout(g, 0);
    expect(stopped).toMatchObject({ timeouts: [2, 3], runoff: 0 });
    expect(runHuddle(stopped, 99).clock).toBe(60);
    expect(callTimeout(stopped, 0).timeouts).toEqual([2, 3]);
  });
  it('keeps down and ball between the first and second quarters', () => {
    const g = runHuddle(at({ clock: 2, runoff: 5, down: 3 }), 5);
    expect(g).toMatchObject({ quarter: 2, clock: 120, down: 3, ball: 0, next: 'scrimmage' });
  });
  it('lets a play finish after time runs out', () => {
    const g = runPlayClock(at({ clock: 1, quarter: 4 }), 5);
    expect(g).toMatchObject({ clock: 0, quarter: 4, next: 'scrimmage' });
    expect(afterPlay(g, result('tackle', 40)).next).not.toBe('scrimmage');
  });
  it('starts the second half with fresh timeouts and the opening receiver kicking', () => {
    const g = afterPlay(at({ quarter: 2, clock: 0, timeouts: [0, 1] }), result('tackle'));
    expect(g).toMatchObject({ quarter: 3, next: 'kickoff', ball: 0, timeouts: [3, 3], clock: 120 });
  });
  it('ends the game when the fourth quarter runs out with a leader', () => {
    expect(afterPlay(at({ quarter: 4, clock: 0, score: [7, 3] }), result('tackle')).next).toBe('over');
  });
  it('still allows an extra point that matters after a last-second touchdown', () => {
    const last = (score: [number, number]) => afterPlay(at({ quarter: 4, clock: 0, score }), result('td', 99));
    expect(last([0, 6]).next).toBe('try');
    expect(last([0, 7]).next).toBe('try');
    expect(last([0, 3]).next).toBe('over');
    expect(last([0, 14]).next).toBe('over');
    expect(afterFieldGoal(last([0, 6]), true)).toMatchObject({ next: 'over', score: [7, 6] });
  });
});

describe('overtime', () => {
  const ot = (o: Partial<Game> = {}) => at({ quarter: 5, clock: 60, ...o });
  it('starts when the fourth quarter ends tied', () => {
    expect(afterPlay(at({ quarter: 4, clock: 0, score: [7, 7] }), result('tackle'))).toMatchObject({ quarter: 5, next: 'kickoff', clock: 80, timeouts: [2, 2] });
  });
  it('gives the other side a turn after an opening touchdown or field goal', () => {
    const g = afterFieldGoal(ot(), true);
    expect(g).toMatchObject({ next: 'kickoff', score: [3, 0] });
    const reply = { ...g, next: 'scrimmage' as const, ball: 1 as const, los: 70, down: 4 };
    expect(afterPlay(reply, result('incomplete', 70)).next).toBe('over');
    expect(afterFieldGoal(reply, true)).toMatchObject({ next: 'kickoff', score: [3, 3] });
    expect(afterPlay(reply, result('td', 99))).toMatchObject({ next: 'over', score: [3, 6] });
    expect(afterPlay(ot(), result('td', 99)).next).toBe('try');
  });
  it('is sudden death once both sides have had the ball', () => {
    expect(afterFieldGoal(ot({ done: [true, true] }), true).next).toBe('over');
  });
  it('ends at once on a safety or a returned interception', () => {
    expect(afterPlay(ot(), result('safety', 1)).next).toBe('over');
    expect(afterPlay(ot(), result('td', 1, { turnover: true })).next).toBe('over');
  });
  it('can end in a tie, except in the playoffs', () => {
    expect(afterPlay(ot({ clock: 0 }), result('tackle')).next).toBe('over');
    expect(afterPlay(ot({ clock: 0, playoff: true }), result('tackle'))).toMatchObject({ next: 'scrimmage', quarter: 6 });
  });
});

describe('penalties', () => {
  it('moves the ball and replays the down', () => {
    expect(afterFlag(at({ down: 2 }), result('tackle', 31), { type: 'offside', spot: 30 })).toMatchObject({ accepted: true, game: { los: 35, toGo: 5, down: 2 } });
    expect(afterFlag(at({ down: 2 }), result('tackle', 45), { type: 'holding', spot: 30 })).toMatchObject({ accepted: true, game: { los: 20, toGo: 20, down: 2 } });
    expect(afterFlag(at({ down: 3 }), result('incomplete'), { type: 'interference', spot: 55 })).toMatchObject({ accepted: true, game: { los: 55, down: 1, toGo: 10 } });
  });
  it('is declined when the play was better for the side that was fouled', () => {
    expect(afterFlag(at(), result('td', 99), { type: 'offside', spot: 30 })).toMatchObject({ accepted: false, game: { score: [6, 0] } });
    expect(afterFlag(at(), result('tackle', 50, { turnover: true }), { type: 'holding', spot: 30 })).toMatchObject({ accepted: false, game: { ball: 1 } });
  });
  it('wipes out a touchdown on offensive holding', () => {
    expect(afterFlag(at(), result('td', 99), { type: 'holding', spot: 30 }).game.score).toEqual([0, 0]);
  });
  it('never goes more than half the distance to the goal', () => {
    expect(afterFlag(at({ los: 96, toGo: 4, down: 3 }), result('incomplete'), { type: 'offside', spot: 96 }).game.los).toBe(98);
    expect(afterFlag(at({ los: 8 }), result('tackle', 20), { type: 'holding', spot: 8 }).game.los).toBe(4);
  });
  it('cannot end the game on a defensive foul', () => {
    const g = at({ quarter: 4, clock: 0, score: [0, 3], los: 60 });
    expect(afterFlag(g, result('incomplete', 60), { type: 'interference', spot: 80 }).game).toMatchObject({ next: 'scrimmage', quarter: 4, los: 80 });
  });
});

describe('kicking', () => {
  it('needs both the leg and the aim', () => {
    expect(goalDistance(85)).toBe(32);
    expect(kickGoal(85, powerNeeded(85, 80) + 0.01, 0, 80).good).toBe(true);
    expect(kickGoal(60, powerNeeded(60, 80) - 0.05, 0, 80).good).toBe(false);
    expect(kickGoal(60, 1, 0.9, 80).good).toBe(false);
  });
  it('makes long kicks harder to aim', () => {
    expect(kickGoal(85, 1, 0.6, 90).good).toBe(true);
    expect(kickGoal(62, 1, 0.6, 90).good).toBe(false);
  });
  it('knows a touchback and an out-of-bounds kick', () => {
    expect(kickoff(35, 1, 0, 90).dead).toBe(35);
    expect(kickoff(35, 0.8, 0, 80).dead).toBeNull();
    expect(kickoff(35, 0.8, 1, 80).dead).toBe(40);
    expect(punt(60, 1, 0, 80).dead).toBe(20);
    expect(punt(30, 0.5, 0, 80).dead).toBeNull();
  });
});
