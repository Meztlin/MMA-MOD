// Kicking math. Power is 0 to 1; aim is -1 (far left) to 1 (far right), 0 is perfect.
import { FIELD_W, clamp } from './play';
import { KICKOFF_TOUCHBACK, PUNT_TOUCHBACK } from './game';

const CENTER = FIELD_W / 2;

export interface Landing {
  /** Where it comes down, from the receiving side's goal line. */
  x: number;
  y: number;
  hang: number;
  /** Set when nobody can return it: the yard line the next drive starts from. */
  dead: number | null;
}

/** Field goal length: from the kick, 7 yards back, to posts 10 yards behind the goal line. */
export const goalDistance = (los: number) => 100 - los + 17;

const reach = (power: number, rating: number) => 38 + power * 25 + (rating - 80) * 0.3;
/** Meter power needed to get there. */
export const powerNeeded = (los: number, rating: number) => clamp((goalDistance(los) - 38 - (rating - 80) * 0.3) / 25, 0, 1);

export function kickGoal(los: number, power: number, aim: number, rating: number) {
  const distance = goalDistance(los);
  /** Yards left or right of center when it reaches the posts. */
  const wide = aim * distance * 0.12;
  const long = reach(power, rating) >= distance;
  return { good: long && Math.abs(wide) < 3.08, wide, long };
}

export function kickoff(from: number, power: number, aim: number, rating: number): Landing {
  const x = CENTER + aim * 30;
  const y = 100 - from - (37 + power * 31 + (rating - 80) * 0.15);
  const out = x < 0 || x > FIELD_W;
  return { x, y, hang: 3.8 + power * 0.6, dead: out ? 40 : y <= 0 ? KICKOFF_TOUCHBACK : null };
}

export function punt(los: number, power: number, aim: number, rating: number): Landing {
  const x = CENTER + aim * 34;
  const y = 100 - los - (26 + power * 26 + (rating - 80) * 0.2);
  const out = x < 0 || x > FIELD_W;
  return { x, y, hang: 3.2 + power * 1.2, dead: y <= 0 ? PUNT_TOUCHBACK : out ? y : null };
}

/** The computer's kick: strong, with aim that depends on how good its kicker is. */
export function cpuKick(rng: () => number, rating: number) {
  const spread = (110 - rating) / 45;
  return { power: 0.78 + rng() * 0.22, aim: clamp(((rng() + rng() + rng()) / 1.5 - 1) * spread, -1, 1) };
}
