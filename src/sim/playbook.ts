// Every play in the game. Positions are yards from the ball: x to the right, y downfield.

export type Role = 'QB' | 'HB' | 'FB' | 'TE' | 'WR' | 'OL' | 'DL' | 'LB' | 'CB' | 'S';
export type Spot = [role: Role, x: number, y: number, num: number];

/** Route points are relative to where the receiver lines up; positive x is toward his sideline. */
export interface Route { pts: [number, number][]; stop?: boolean }

export const ROUTES = {
  go: { pts: [[0, 60]] },
  seam: { pts: [[-1, 12], [-2, 60]] },
  slant: { pts: [[0, 2.5], [-16, 13]] },
  post: { pts: [[0, 12], [-14, 38]] },
  corner: { pts: [[0, 11], [11, 25]] },
  curl: { pts: [[0, 11], [-1.5, 9]], stop: true },
  out: { pts: [[0, 9], [10, 9.5]] },
  dig: { pts: [[0, 11], [-26, 12]] },
  drag: { pts: [[0, 1.5], [-22, 5]] },
  flat: { pts: [[5, 2], [14, 4]] },
  screen: { pts: [[2, -0.5], [8, 0]], stop: true },
} satisfies Record<string, Route>;

/** `block` keeps the player in to protect the quarterback. */
export type Job = keyof typeof ROUTES | 'block';

const LINE: Spot[] = [['OL', 0, -0.7, 60], ['OL', -1.7, -0.9, 66], ['OL', 1.7, -0.9, 64], ['OL', -3.4, -1.1, 72], ['OL', 3.4, -1.1, 75]];

/** The quarterback, then the five players who can run routes. */
export const FORMATIONS = {
  'I-Form': [['QB', 0, -1.8, 9], ['TE', 5.1, -0.9, 82], ['FB', 0, -4.7, 44], ['HB', 0, -7.2, 28], ['WR', -17, -0.8, 13], ['WR', 17, -1.6, 80]],
  Ace: [['QB', 0, -1.8, 9], ['TE', 5.1, -0.9, 82], ['HB', 0, -6.8, 28], ['WR', -19, -0.8, 13], ['WR', 19, -1.6, 80], ['WR', -9, -1.6, 11]],
  Shotgun: [['QB', 0, -5.5, 9], ['WR', -10, -1.6, 11], ['HB', 2.2, -5.7, 28], ['WR', -20, -0.8, 13], ['WR', 20, -0.8, 80], ['WR', 10, -1.6, 17]],
  Trips: [['QB', 0, -5.5, 9], ['WR', 8, -1.6, 17], ['WR', 13.5, -1.6, 11], ['WR', 20, -0.8, 80], ['WR', -19, -0.8, 13], ['HB', -2.2, -5.7, 28]],
  Kick: [['QB', 0, -7, 9], ['TE', 5.1, -0.9, 82], ['TE', -5.1, -0.9, 85], ['HB', -2.2, -9.2, 3], ['TE', 6.6, -1.8, 88], ['TE', -6.6, -1.8, 87]],
} satisfies Record<string, Spot[]>;

export interface OffPlay {
  id: string;
  name: string;
  kind: 'run' | 'pass';
  formation: keyof typeof FORMATIONS;
  /** Runs: the gap to hit, and where the back takes the ball. `keep` means the quarterback runs it. */
  hole?: number;
  mesh?: [number, number];
  keep?: boolean;
  /** Passes: one job per formation player, in the order listed above. */
  jobs?: Job[];
  /** Fake the handoff first. */
  fake?: boolean;
  screen?: boolean;
}

export const OFFENSE: OffPlay[] = [
  { id: 'power', name: 'HB Power', kind: 'run', formation: 'I-Form', hole: 4.3, mesh: [1.3, -3.6] },
  { id: 'dive', name: 'HB Dive', kind: 'run', formation: 'I-Form', hole: 0.9, mesh: [0.6, -3.2] },
  { id: 'counter', name: 'HB Counter', kind: 'run', formation: 'I-Form', hole: -4.5, mesh: [-1.2, -3.8] },
  { id: 'toss', name: 'HB Toss', kind: 'run', formation: 'Ace', hole: 9.5, mesh: [5.5, -6] },
  { id: 'draw', name: 'HB Draw', kind: 'run', formation: 'Shotgun', hole: -0.9, mesh: [1.2, -4.8] },
  { id: 'keeper', name: 'QB Keeper', kind: 'run', formation: 'Shotgun', hole: 3.6, keep: true },
  { id: 'slants', name: 'Slants', kind: 'pass', formation: 'Shotgun', jobs: ['slant', 'flat', 'slant', 'slant', 'slant'] },
  { id: 'verticals', name: 'Four Verticals', kind: 'pass', formation: 'Shotgun', jobs: ['seam', 'block', 'go', 'go', 'seam'] },
  { id: 'curls', name: 'Curls', kind: 'pass', formation: 'Shotgun', jobs: ['out', 'flat', 'curl', 'curl', 'curl'] },
  { id: 'mesh', name: 'Mesh', kind: 'pass', formation: 'Shotgun', jobs: ['drag', 'flat', 'corner', 'post', 'drag'] },
  { id: 'smash', name: 'Smash', kind: 'pass', formation: 'Ace', jobs: ['corner', 'flat', 'curl', 'curl', 'corner'] },
  { id: 'flood', name: 'Flood', kind: 'pass', formation: 'Trips', jobs: ['flat', 'out', 'go', 'dig', 'block'] },
  { id: 'pa-post', name: 'Play-Action Post', kind: 'pass', formation: 'I-Form', jobs: ['drag', 'block', 'flat', 'post', 'go'], fake: true },
  { id: 'screen', name: 'HB Screen', kind: 'pass', formation: 'Shotgun', jobs: ['go', 'screen', 'go', 'go', 'go'], screen: true },
];

/** Special teams: never on the play-call list, just how the engine lines people up. */
export const FIELD_GOAL: OffPlay = { id: 'fieldgoal', name: 'Field Goal', kind: 'run', formation: 'Kick', mesh: [0, -7] };
export const RETURN: OffPlay = { id: 'return', name: 'Return', kind: 'run', formation: 'Kick' };

const FRONTS = {
  '4-3': [
    ['DL', -4.3, 1, 94], ['DL', -1.1, 1, 97], ['DL', 1.9, 1, 91], ['DL', 5.8, 1, 90],
    ['LB', -4.6, 4.8, 54], ['LB', 0.4, 5, 52], ['LB', 5, 4.8, 56], ['CB', -17, 6, 24], ['CB', 17, 6, 21], ['S', -7, 13.5, 32], ['S', 6, 12.5, 20],
  ],
  '3-4': [
    ['DL', -3.2, 1, 94], ['DL', 0, 1, 97], ['DL', 3.2, 1, 91],
    ['LB', -6.6, 1.2, 55], ['LB', -2, 4.8, 54], ['LB', 2.2, 4.8, 52], ['LB', 6.9, 1.2, 56], ['CB', -17, 6, 24], ['CB', 17, 6, 21], ['S', -7, 13, 32], ['S', 6, 12, 20],
  ],
  Nickel: [
    ['DL', -4.3, 1, 94], ['DL', -1.1, 1, 97], ['DL', 1.9, 1, 91], ['DL', 5.4, 1, 90],
    ['LB', -2.5, 4.8, 54], ['LB', 2.8, 4.8, 52], ['CB', -17, 6, 24], ['CB', 17, 6, 21], ['CB', -9, 5.5, 29], ['S', -7, 14, 32], ['S', 7, 14, 20],
  ],
} satisfies Record<string, Spot[]>;

/** Man coverage, a rush, or the middle of the zone he guards. */
export type Duty = 'man' | 'rush' | [number, number];

export interface DefPlay {
  id: string;
  name: string;
  hint: string;
  front: keyof typeof FRONTS;
  /** One per linebacker and defensive back. Linemen always rush. */
  duties: Duty[];
}

export const DEFENSE: DefPlay[] = [
  { id: 'cover2', name: 'Cover 2', hint: 'Zone, two deep', front: '4-3', duties: [[-9, 7], [0, 9], [9, 7], [-21, 6], [21, 6], [-13, 19], [13, 19]] },
  { id: 'cover3', name: 'Cover 3', hint: 'Zone, three deep', front: '4-3', duties: [[-11, 7], [-3, 8], [5, 7], [-19, 19], [19, 19], [0, 21], [13, 7]] },
  { id: 'manfree', name: 'Man Free', hint: 'Man, one safety deep', front: '4-3', duties: ['man', 'man', 'man', 'man', 'man', [0, 19], 'man'] },
  { id: 'runstuff', name: 'Run Stuff', hint: 'Crowds the line', front: '4-3', duties: ['rush', [0, 4], 'man', 'man', 'man', 'man', 'man'] },
  { id: 'edge', name: 'Edge Blitz', hint: 'Both outside backers rush', front: '3-4', duties: ['rush', [-7, 7], [7, 7], 'rush', [-19, 18], [19, 18], [0, 20], [0, 9]] },
  { id: 'allout', name: 'All-Out Blitz', hint: 'Three extra rushers, no help deep', front: '3-4', duties: ['rush', 'rush', 'man', 'rush', 'man', 'man', 'man', 'man'] },
  { id: 'quarters', name: 'Quarters', hint: 'Stops the deep ball', front: 'Nickel', duties: [[-5, 8], [5, 8], [-19, 18], [19, 18], [-12, 7], [-6, 19], [6, 19]] },
  { id: 'twoman', name: '2-Man Under', hint: 'Man, two safeties deep', front: 'Nickel', duties: ['man', 'man', 'man', 'man', 'man', [-13, 20], [13, 20]] },
];

export const offenseSpots = (p: OffPlay): Spot[] => [...LINE, ...FORMATIONS[p.formation]];
export const defenseSpots = (p: DefPlay): Spot[] => FRONTS[p.front];

export const defPlay = (id: string) => DEFENSE.find((p) => p.id === id)!;
export const offPlay = (id: string) => OFFENSE.find((p) => p.id === id)!;
