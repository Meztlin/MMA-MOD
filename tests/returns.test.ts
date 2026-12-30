// The play engine is imported first on purpose: that is the order the real game loads in.
import { createReturn, launchKick, stepPlay, type Input, type Play } from '../src/sim/play';
import { kickoff, punt } from '../src/sim/kick';
import { team } from '../src/data/teams';
import { describe, expect, it } from 'vitest';

const still: Input = { x: 0, y: 0, sprint: false };
const setup = (kind: 'kickoff' | 'punt', los: number, power: number, userOff = true): Play => {
  const play = createReturn({ receiving: team('lsu'), kicking: team('saints'), kind, from: 100 - los, seed: 3, userOff });
  launchKick(play, (kind === 'kickoff' ? kickoff : punt)(los, power, 0.1, 85));
  return play;
};
const finish = (play: Play, input: (p: Play) => Input = () => still) => {
  for (let i = 0; i < 3600 && play.phase !== 'dead'; i++) stepPlay(play, input(play));
  return play.result!;
};

describe('kick returns', () => {
  it('end on a real yard line for every kind of kick', () => {
    for (const kind of ['kickoff', 'punt'] as const) for (const los of [2, 20, 35, 60]) for (const power of [0, 0.4, 0.8, 1]) for (const userOff of [true, false]) {
      const r = finish(setup(kind, los, power, userOff));
      expect(r.spot).toBeGreaterThan(0);
      expect(r.spot).toBeLessThan(100);
    }
  });
  it('let the person run it back after the catch', () => {
    const play = setup('kickoff', 35, 0.8);
    const r = finish(play, () => ({ x: 0, y: 1, sprint: true }));
    expect(r.yards).toBeGreaterThan(5);
  });
  it('stop at a fair catch or a touchback', () => {
    const fair = finish(setup('punt', 30, 0.6), () => ({ ...still, act: 'fair' }));
    expect(fair).toMatchObject({ kind: 'dead', yards: expect.any(Number) });
    expect(finish(setup('kickoff', 35, 1))).toMatchObject({ kind: 'dead', spot: 35 });
  });
});
