import { describe, expect, it } from 'vitest';
import { team } from '../src/data/teams';
import { carrierOf, createPlay, runner, snap, stepPlay, tackleChance, type Input, type Move, type Play } from '../src/sim/play';

const still: Input = { x: 0, y: 0, sprint: false, move: null };
const upfield: Input = { x: 0, y: 1, sprint: true, move: null };
const newPlay = (seed = 1, los = 25) => createPlay(team('saints'), team('lsu'), los, seed);

function run(play: Play, control: (p: Play) => Input) {
  snap(play);
  for (let i = 0; i < 60 * 30 && play.phase !== 'dead'; i++) stepPlay(play, control(play));
  return play.result!;
}

/** Skip the handoff and put the runner somewhere, with everyone else out of the way. */
function openField(x: number, y: number) {
  const play = newPlay();
  snap(play);
  play.handedOff = true;
  play.carrier = runner(play).id;
  for (const p of play.players) p.y = 5;
  Object.assign(carrierOf(play), { x, y });
  return play;
}

/** A stand-in for a person: hit the hole, then steer away from the nearest free defender. */
function human(useMoves: boolean): (p: Play) => Input {
  const moves: Move[] = ['juke', 'spin', 'stiff'];
  let n = 0;
  return (play) => {
    const c = carrierOf(play);
    if (c.y < play.los) return { x: (play.holeX - c.x) * 0.25, y: 1, sprint: false, move: null };
    const threats = play.players
      .filter((d) => !d.off && d.lock === null && d.act === 'run' && d.y > c.y - 1)
      .map((d) => ({ d, gap: Math.hypot(d.x - c.x, d.y - c.y) }))
      .sort((a, b) => a.gap - b.gap);
    const near = threats[0];
    let x = near && near.gap < 8 ? Math.sign(c.x - near.d.x) * 0.7 : 0;
    if (c.x < 6) x = 0.4;
    if (c.x > 47) x = -0.4;
    const move = useMoves && near && near.gap < 2.2 && c.act === 'run' ? moves[n++ % 3] : null;
    return { x, y: 1, sprint: true, move };
  };
}

const average = (useMoves: boolean, games = 400) => {
  const yards = Array.from({ length: games }, (_, i) => run(newPlay(i + 1), human(useMoves)).yards);
  return { mean: yards.reduce((a, b) => a + b, 0) / games, yards };
};

describe('running play', () => {
  it('lines up 11 on 11 behind the line of scrimmage', () => {
    const { players, los } = newPlay();
    expect(players.filter((p) => p.off && p.y < los)).toHaveLength(11);
    expect(players.filter((p) => !p.off && p.y > los)).toHaveLength(11);
  });

  it('does nothing until the snap, then hands off to the running back', () => {
    const play = newPlay();
    stepPlay(play, upfield);
    expect(play.t).toBe(0);
    snap(play);
    for (let i = 0; i < 60; i++) stepPlay(play, upfield);
    expect(play.handedOff).toBe(true);
    expect(carrierOf(play).role).toBe('HB');
  });

  it('scores a touchdown at the goal line', () => {
    const result = run(openField(26, 90), () => upfield);
    expect(result).toEqual({ kind: 'td', yards: 75, spot: 100 });
  });

  it('ends the play at the sideline', () => {
    const result = run(openField(50, 40), () => ({ ...upfield, x: 1, y: 0 }));
    expect(result.kind).toBe('oob');
    expect(result.spot).toBeCloseTo(40, 0);
  });

  it('calls a safety when the runner goes down in his own end zone', () => {
    const play = openField(26, -3);
    const d = play.players.find((p) => p.role === 'LB')!;
    Object.assign(d, { x: 26, y: -2 });
    expect(run(play, () => still).kind).toBe('safety');
  });

  it('always ends, even if nobody touches the controls', () => {
    for (let seed = 1; seed <= 50; seed++) expect(run(newPlay(seed), () => still)?.kind).toBe('tackle');
  });

  it('plays out identically from the same seed', () => {
    expect(run(newPlay(7), human(true))).toEqual(run(newPlay(7), human(true)));
  });

  it('makes every move harder to tackle, and tired runners cannot use them', () => {
    const play = openField(26, 40);
    const c = carrierOf(play);
    const d = play.players.find((p) => p.role === 'LB')!;
    d.y = 41;
    const plain = tackleChance(d, c);
    for (const act of ['juke', 'spin', 'stiff'] as const) {
      c.act = act;
      expect(tackleChance(d, c)).toBeLessThan(plain * 0.5);
    }
    c.act = 'run';
    play.stamina = 0;
    stepPlay(play, { ...upfield, move: 'spin' });
    expect(c.act).toBe('run');
  });
});

describe('balance', () => {
  it('rewards using moves without making every run a touchdown', () => {
    const plain = average(false);
    const skilled = average(true);
    const pct = (ys: number[], n: number) => ys.filter((y) => y >= n).length / ys.length;
    console.log('plain', plain.mean.toFixed(1), 'skilled', skilled.mean.toFixed(1),
      'loss%', pct(plain.yards.map((y) => -y), 1), '10+%', pct(skilled.yards, 10), 'td%', pct(skilled.yards, 75));
    expect(plain.mean).toBeGreaterThan(2.5);
    expect(plain.mean).toBeLessThan(8);
    expect(skilled.mean).toBeGreaterThan(plain.mean * 1.3);
    expect(pct(skilled.yards, 75)).toBeLessThan(0.15);
  });
});
