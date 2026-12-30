import { describe, expect, it } from 'vitest';
import { team } from '../src/data/teams';
import { boosted, type Difficulty } from '../src/sim/coach';
import { cpuGame } from './cpuGame';

const play = (level: Difficulty, games: number) => Array.from({ length: games }, (_, i) => cpuGame([team('saints'), boosted(team('lsu'), level)], i + 1, 2));

describe('whole games, computer against computer', () => {
  const easy = play('easy', 6);
  const hard = play('hard', 12);

  it('always finish in a legal state', () => {
    for (const { game, history } of [...easy, ...hard]) {
      expect(game.next).toBe('over');
      expect(game.clock).toBeGreaterThanOrEqual(0);
      for (const g of history) {
        expect(g.los).toBeGreaterThan(0);
        expect(g.los).toBeLessThan(100);
        expect(g.down).toBeLessThanOrEqual(4);
        expect(g.toGo).toBeGreaterThan(0);
        expect(g.timeouts.every((t) => t >= 0)).toBe(true);
      }
      history.forEach((g, i) => i && expect(g.quarter).toBeGreaterThanOrEqual(history[i - 1].quarter));
    }
  });

  it('lets the Saints cruise on Easy but not on Hard', () => {
    const margin = (gs: typeof easy) => gs.reduce((sum, { game }) => sum + game.score[0] - game.score[1], 0) / gs.length;
    expect(margin(easy)).toBeGreaterThan(20);
    expect(margin(hard)).toBeLessThan(margin(easy) - 20);
    expect(hard.some(({ game }) => game.score[1] > game.score[0])).toBe(true);
  });
}, 60_000);
