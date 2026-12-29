import { describe, expect, it } from 'vitest';
import { team } from '../src/data/teams';
import { cpuCarrier, cpuQuarterback } from '../src/sim/ai';
import { ballAt, carrierOf, createPlay, heading, snap, stepPlay, tackleChance, topSpeed, type Input, type Play, type Setup } from '../src/sim/play';
import { DEFENSE, OFFENSE, defPlay, offPlay } from '../src/sim/playbook';

const still: Input = { x: 0, y: 0, sprint: false };
const upfield: Input = { x: 0, y: 1, sprint: true };
const setup = (call = 'power', o: Partial<Setup> = {}): Play =>
  createPlay({ offense: team('saints'), defense: team('lsu'), call: offPlay(call), cover: defPlay('cover2'), los: 25, seed: 1, userOff: true, ...o });

function run(play: Play, control: (p: Play) => Input = () => still) {
  snap(play);
  for (let i = 0; i < 60 * 30 && play.phase !== 'dead'; i++) stepPlay(play, control(play));
  return play.result!;
}
const cpu = (p: Play): Input => (p.stage === 'pass' ? cpuQuarterback(p, carrierOf(p)) : p.stage === 'run' ? cpuCarrier(p, carrierOf(p)) : still);

/** Skip the handoff and put the runner somewhere, with everyone else out of the way. */
function openField(x: number, y: number) {
  const play = setup();
  snap(play);
  play.stage = 'run';
  play.carrier = play.control;
  for (const p of play.players) p.y = 5;
  Object.assign(carrierOf(play), { x, y });
  return play;
}

/** A pass to one receiver with every defender sent away, except any placed by the test. */
function throwTo(bullet: boolean, seed = 1, place?: (play: Play) => void) {
  const play = setup('curls', { seed });
  const far = () => play.players.forEach((p) => { if (!p.off) Object.assign(p, { x: 2, y: 5, vx: 0, vy: 0, rush: false, target: null, zone: [2, 5] }); });
  snap(play);
  for (let i = 0; i < 90; i++) { far(); stepPlay(play, still); }
  const to = play.eligible[3];
  stepPlay(play, { ...still, pass: { to, bullet } });
  place?.(play);
  return { play, to };
}

describe('playbook', () => {
  it('has at least 12 offensive and 8 defensive plays, all 11 on 11 and onside', () => {
    expect(OFFENSE.length).toBeGreaterThanOrEqual(12);
    expect(DEFENSE.length).toBeGreaterThanOrEqual(8);
    for (const call of OFFENSE) for (const cover of DEFENSE) {
      const { players, los } = setup(call.id, { cover });
      expect(players.filter((p) => p.off && p.y < los)).toHaveLength(11);
      expect(players.filter((p) => !p.off && p.y > los)).toHaveLength(11);
    }
  });

  it('covers every receiver when the defense plays man', () => {
    const play = setup('verticals', { cover: defPlay('twoman') });
    const covered = play.players.filter((p) => !p.off).map((p) => p.target);
    for (const id of play.eligible) expect(covered).toContain(id);
  });
});

describe('running', () => {
  it('does nothing until the snap, then hands off to the running back', () => {
    const play = setup();
    stepPlay(play, upfield);
    expect(play.t).toBe(0);
    snap(play);
    for (let i = 0; i < 60; i++) stepPlay(play, upfield);
    expect(carrierOf(play).role).toBe('HB');
  });

  it('scores a touchdown at the goal line', () => {
    expect(run(openField(26, 90), () => upfield)).toMatchObject({ kind: 'td', yards: 75, turnover: false });
  });

  it('ends the play at the sideline', () => {
    const result = run(openField(50, 40), () => ({ ...upfield, x: 1, y: 0 }));
    expect(result.kind).toBe('oob');
    expect(result.spot).toBeCloseTo(40, 0);
  });

  it('calls a safety when the runner goes down in his own end zone', () => {
    const play = openField(26, -3);
    Object.assign(play.players.find((p) => p.role === 'LB')!, { x: 26, y: -2 });
    expect(run(play).kind).toBe('safety');
  });

  it('makes every move harder to tackle, and tired runners cannot use them', () => {
    const play = openField(26, 40);
    const c = carrierOf(play);
    const d = play.players.find((p) => p.role === 'LB')!;
    d.y = 41;
    const plain = tackleChance(d, c);
    for (const act of ['juke', 'spin', 'stiff'] as const) {
      c.act = act;
      expect(tackleChance(d, c)).toBeLessThan(plain * 0.6);
    }
    c.act = 'run';
    c.stamina = 0;
    stepPlay(play, { ...upfield, move: 'spin' });
    expect(c.act).toBe('run');
  });
});

describe('passing', () => {
  it('completes most open throws, and the receiver can run after the catch', () => {
    let caught = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const { play, to } = throwTo(true, seed);
      for (let i = 0; i < 200 && play.stage === 'air' && play.phase === 'live'; i++) stepPlay(play, still);
      if (play.phase === 'live' && play.carrier === to && play.control === to) caught++;
    }
    expect(caught).toBeGreaterThan(32);
  });

  it('throws bullets faster and lower than lobs', () => {
    const bullet = throwTo(true).play.ball!;
    const lob = throwTo(false).play.ball!;
    expect(bullet.time).toBeLessThan(lob.time);
    const mid = (b: typeof lob) => ballAt({ ...b, t: b.time / 2 }).z;
    expect(mid(bullet)).toBeLessThan(mid(lob));
  });

  it('brings an incomplete pass back to the line of scrimmage', () => {
    const { play, to } = throwTo(false, 1, (p) => { p.ball!.land = [2, 90]; });
    play.players[to].path = [];
    expect(run(play)).toMatchObject({ kind: 'incomplete', yards: 0, spot: 25, turnover: false });
  });

  it('lets a defender intercept and run it back the other way', () => {
    const picks = Array.from({ length: 30 }, (_, seed) => {
      const { play } = throwTo(false, seed, (p) => {
        const d = p.players.find((q) => q.role === 'CB')!;
        p.control = d.id;
        p.userOff = false;
        Object.assign(d, { x: p.ball!.land[0], y: p.ball!.land[1], cool: 0 });
      });
      for (let i = 0; i < 200 && play.stage === 'air' && play.phase === 'live'; i++) {
        stepPlay(play, { ...still, act: play.ball!.time - play.ball!.t < 0.3 ? 'pick' : null });
      }
      return play;
    }).filter((p) => p.phase === 'live' && !carrierOf(p).off);
    expect(picks.length).toBeGreaterThan(8);
    expect(heading(picks[0])).toBe(-1);
    const result = run(picks[0], () => ({ ...upfield, y: -1 }));
    expect(result.turnover).toBe(true);
    expect(result.spot).toBeLessThan(50);
  });

  it('sacks a quarterback who never throws', () => {
    expect(run(setup('curls', { cover: defPlay('allout') }))).toMatchObject({ kind: 'tackle', sack: true });
  });
});

describe('defense controls', () => {
  it('switches to the defender nearest the ball, before or after the snap', () => {
    const play = setup('power', { userOff: false });
    const first = play.control;
    stepPlay(play, { ...still, act: 'switch' });
    expect(play.control).not.toBe(first);
    expect(play.players[play.control].off).toBe(false);
  });

  it('lets the person steer the chosen defender, and plays for them when they let go', () => {
    const play = setup('curls', { userOff: false });
    snap(play);
    const d = play.players[play.control];
    const x = d.x;
    for (let i = 0; i < 30; i++) stepPlay(play, { x: 1, y: 0, sprint: true });
    expect(d.x).toBeGreaterThan(x + 2);
    d.zone = [d.x - 10, d.y];
    for (let i = 0; i < 40; i++) stepPlay(play, still);
    expect(d.vx).toBeLessThan(0);
  });

  it('makes the tackle button better than just running into someone', () => {
    const play = openField(26, 40);
    const d = play.players.find((p) => p.role === 'LB')!;
    d.y = 41;
    const plain = tackleChance(d, carrierOf(play));
    d.act = 'lunge';
    expect(tackleChance(d, carrierOf(play))).toBeGreaterThan(plain);
  });
});

describe('every play against every defense', () => {
  const results = OFFENSE.flatMap((call) => DEFENSE.flatMap((cover) =>
    [true, false].map((saintsBall) => {
      const [offense, defense] = saintsBall ? [team('saints'), team('lsu')] : [team('lsu'), team('saints')];
      const make = () => setup(call.id, { cover, offense, defense, seed: 5 });
      return { saintsBall, call, a: run(make(), cpu), b: saintsBall ? run(make(), cpu) : null };
    })));
  const mean = (saintsBall: boolean) => {
    const ys = results.filter((r) => r.saintsBall === saintsBall).map((r) => r.a.yards);
    return ys.reduce((x, y) => x + y, 0) / ys.length;
  };

  it('always finishes, and plays out identically from the same seed', () => {
    for (const { a, b } of results) {
      expect(a).toBeTruthy();
      if (b) expect(a).toEqual(b);
    }
  });

  it('lets the Saints dominate LSU both ways', () => {
    expect(mean(true)).toBeGreaterThan(18);
    expect(mean(false)).toBeLessThan(10);
  });

  it('makes Saints runners at least 12% faster than anyone on the LSU defense', () => {
    const { players } = setup();
    const back = players.find((p) => p.role === 'HB')!;
    for (const d of players.filter((p) => !p.off)) expect(topSpeed(back)).toBeGreaterThan(topSpeed(d) * 1.12);
  });
});
