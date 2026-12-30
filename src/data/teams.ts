export interface Team {
  id: string;
  name: string;
  /** Shown on the scoreboard. */
  short: string;
  /** 0-99. Most college teams sit between 70 and 88; the Saints are pros and play like it. */
  offense: number;
  defense: number;
  speed: number;
  kicking: number;
  colors: {
    primary: string;
    secondary: string;
    /** Home uniform; the visiting team wears `away` jerseys. */
    jersey: string;
    away: string;
    pants: string;
    helmet: string;
  };
}

export const TEAMS: Team[] = [
  {
    id: 'saints', name: 'Saints', short: 'NO', offense: 99, defense: 95, speed: 99, kicking: 92,
    colors: { primary: '#101820', secondary: '#d3bc8d', jersey: '#16191d', away: '#ffffff', pants: '#d3bc8d', helmet: '#d3bc8d' },
  },
  {
    id: 'lsu', name: 'LSU', short: 'LSU', offense: 84, defense: 82, speed: 78, kicking: 80,
    colors: { primary: '#461d7c', secondary: '#fdd023', jersey: '#461d7c', away: '#ffffff', pants: '#fdd023', helmet: '#fdd023' },
  },
];

export const team = (id: string): Team => {
  const t = TEAMS.find((t) => t.id === id);
  if (!t) throw new Error(`Unknown team: ${id}`);
  return t;
};
