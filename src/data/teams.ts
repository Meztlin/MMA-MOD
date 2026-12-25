export interface Team {
  id: string;
  name: string;
  /** Shown on the scoreboard. */
  short: string;
  /** 0-99. 85 is an average team in this game. */
  offense: number;
  defense: number;
  speed: number;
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
    id: 'saints', name: 'Saints', short: 'NO', offense: 92, defense: 91, speed: 90,
    colors: { primary: '#101820', secondary: '#d3bc8d', jersey: '#16191d', away: '#ffffff', pants: '#d3bc8d', helmet: '#d3bc8d' },
  },
  {
    id: 'lsu', name: 'LSU', short: 'LSU', offense: 88, defense: 88, speed: 91,
    colors: { primary: '#461d7c', secondary: '#fdd023', jersey: '#461d7c', away: '#ffffff', pants: '#fdd023', helmet: '#fdd023' },
  },
];

export const team = (id: string): Team => {
  const t = TEAMS.find((t) => t.id === id);
  if (!t) throw new Error(`Unknown team: ${id}`);
  return t;
};
