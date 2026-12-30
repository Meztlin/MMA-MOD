// Plays a whole game with the computer on both sides, using the same pieces the real game uses.
import type { Team } from '../src/data/teams';
import { cpuCarrier, cpuQuarterback } from '../src/sim/ai';
import { callDefense, callOffense, goesForTwo, hurrying, wantsTimeout } from '../src/sim/coach';
import { afterFieldGoal, afterFlag, afterKick, afterPlay, callTimeout, newGame, other, runHuddle, runPlayClock, type Game } from '../src/sim/game';
import { cpuKick, kickGoal, kickoff, punt } from '../src/sim/kick';
import { STEP, carrierOf, createPlay, createReturn, launchKick, makeRng, snap, stepPlay, type Play } from '../src/sim/play';

export interface Tally { plays: number; punts: number; goals: number; tries: number; returns: number[]; puntReturns: number[]; flags: number; fumbles: number; picks: number; sacks: number }

export function cpuGame(teams: [Team, Team], seed: number, minutes = 3, playoff = false) {
  const rng = makeRng(seed);
  const tally: Tally = { plays: 0, punts: 0, goals: 0, tries: 0, returns: [], puntReturns: [], flags: 0, fumbles: 0, picks: 0, sacks: 0 };
  let g = newGame({ minutes, opener: rng() < 0.5 ? 0 : 1, playoff });
  const history: Game[] = [];
  const next = () => Math.floor(rng() * 2 ** 32);

  const finish = (play: Play, clock: boolean) => {
    for (let i = 0; play.phase !== 'dead'; i++) {
      if (i > 60 * 60) throw new Error('Play never ended');
      const c = carrierOf(play);
      stepPlay(play, play.stage === 'pass' ? cpuQuarterback(play, c) : play.stage === 'run' ? cpuCarrier(play, c) : { x: 0, y: 0, sprint: false });
      if (clock) g = runPlayClock(g, STEP);
    }
    return play.result!;
  };
  const kickAway = (kind: 'kickoff' | 'punt') => {
    const [kicking, receiving] = [teams[g.ball], teams[other(g.ball)]];
    const { power, aim } = cpuKick(rng, kicking.kicking);
    const play = createReturn({ kicking, receiving, kind, from: 100 - (kind === 'kickoff' ? g.kickFrom : g.los), seed: next(), userOff: false });
    launchKick(play, kind === 'kickoff' ? kickoff(g.kickFrom, power, aim, kicking.kicking) : punt(g.los, power, aim, kicking.kicking));
    const r = finish(play, true);
    if (r.kind !== 'dead') (kind === 'kickoff' ? tally.returns : tally.puntReturns).push(r.yards);
    g = afterKick(g, r);
  };

  while (g.next !== 'over') {
    history.push(g);
    if (history.length > 2000) throw new Error('Game never ended');
    if (g.next === 'kickoff') { kickAway('kickoff'); continue; }
    const offense = teams[g.ball];
    const goal = () => {
      const { power, aim } = cpuKick(rng, offense.kicking);
      return kickGoal(g.next === 'try' ? 85 : g.los, power, aim, offense.kicking).good;
    };
    if (g.next === 'try' && !goesForTwo(g)) { g = afterFieldGoal(g, goal()); continue; }
    if (g.runoff > 0) {
      for (const side of [0, 1] as const) if (wantsTimeout(g, side)) g = callTimeout(g, side);
      const before = g.quarter;
      g = runHuddle(g, hurrying(g, g.ball) ? 2 : g.runoff);
      if (g.quarter !== before || g.next !== 'scrimmage') continue;
    }
    const call = callOffense(g, offense.kicking, rng);
    if (call.type === 'punt') { tally.punts++; kickAway('punt'); continue; }
    if (call.type === 'fieldgoal') {
      g = runPlayClock(g, 3);
      tally.tries++;
      const good = goal();
      if (good) tally.goals++;
      g = afterFieldGoal(g, good);
      continue;
    }
    const play = createPlay({ offense, defense: teams[other(g.ball)], call: call.play, cover: callDefense(g, rng), los: g.los, seed: next(), userOff: true });
    snap(play);
    const r = finish(play, g.next !== 'try');
    tally.plays++;
    tally.fumbles += +r.fumble;
    tally.picks += +(r.turnover && !r.fumble);
    tally.sacks += +r.sack;
    if (r.flag) { tally.flags++; g = afterFlag(g, r, r.flag).game; } else g = afterPlay(g, r);
  }
  return { game: g, tally, history };
}
