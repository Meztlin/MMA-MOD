import { FORMATIONS, ROUTES, defenseSpots, type DefPlay, type OffPlay, type Route } from './sim/playbook';
import { RECEIVER_COLORS } from './render';

// Diagrams use yards from the ball, flipped so downfield is up.
const line = (pts: number[][], color: string) =>
  `<polyline points="${pts.map(([x, y]) => `${x},${-y}`).join(' ')}" fill="none" stroke="${color}" stroke-width=".9" stroke-linejoin="round" marker-end="url(#tip)"/>`;
const dot = (x: number, y: number, color: string) => `<circle cx="${x}" cy="${-y}" r="1" fill="${color}"/>`;
const svg = (body: string) =>
  `<svg viewBox="-24 -23 48 32" aria-hidden="true"><path d="M-24 0H24" stroke="#fff8" stroke-width=".4"/>${body}</svg>`;

function offenseArt(p: OffPlay): string {
  const spots = FORMATIONS[p.formation];
  const linemen = [-3.4, -1.7, 0, 1.7, 3.4].map((x) => dot(x, -1, '#fff')).join('');
  const eligible = spots.slice(1).map((s, i) => ({ s, i })).filter(({ i }) => p.jobs && p.jobs[i] !== 'block').sort((a, b) => a.s[1] - b.s[1]);
  const men = spots.map(([, x, y]) => dot(x, y, '#fff')).join('');
  if (p.kind === 'run') {
    const back = spots.find((s) => s[0] === (p.keep ? 'QB' : 'HB'))!;
    return svg(linemen + men + line([[back[1], back[2]], ...(p.mesh ? [p.mesh] : []), [p.hole!, 0], [p.hole!, 9]], '#ffd84a'));
  }
  return svg(linemen + men + eligible.map(({ s, i }, n) => {
    const route: Route = ROUTES[p.jobs![i] as keyof typeof ROUTES];
    const out = Math.sign(s[1]) || 1;
    return line([[s[1], s[2]], ...route.pts.map(([x, y]) => [Math.max(-23, Math.min(23, s[1] + x * out)), Math.min(s[2] + y, 21)])], RECEIVER_COLORS[n]);
  }).join(''));
}

function defenseArt(p: DefPlay): string {
  const spots = defenseSpots(p);
  const first = spots.length - p.duties.length;
  return svg(spots.map(([, x, y], i) => {
    const duty = i < first ? 'rush' : p.duties[i - first];
    if (duty === 'man') return dot(x, y, '#ffd84a');
    if (duty === 'rush') return line([[x, y], [x * 0.6, -4]], i < first ? '#fff' : '#ff6b5e') + dot(x, y, '#fff');
    const [zx, zy] = duty;
    return `<ellipse cx="${zx}" cy="${-zy}" rx="${zy > 14 ? 7 : 4}" ry="2.2" fill="#5fd3ff66"/>${dot(x, y, '#5fd3ff')}`;
  }).join(''));
}

export interface Extra { id: string; name: string; hint: string }

/** Fill the play-call screen and report the choice. `extras` are kicks and other special choices, shown first. */
export function showCalls(cards: HTMLElement, list: (OffPlay | DefPlay)[], extras: Extra[], choose: (id: string) => void) {
  cards.innerHTML = `<svg width="0" height="0" style="position:absolute"><marker id="tip" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L4 2L0 4z" fill="context-stroke"/></marker></svg>`;
  const add = (id: string, kind: string, html: string) => {
    const b = document.createElement('button');
    b.dataset.play = id;
    b.className = kind;
    b.innerHTML = html;
    b.addEventListener('click', () => choose(id));
    cards.append(b);
  };
  for (const e of extras) add(e.id, 'kick', `${e.name}<small>${e.hint}</small>`);
  for (const p of list) {
    if ('kind' in p) add(p.id, p.kind, `${offenseArt(p)}<span>${p.name}</span>`);
    else add(p.id, 'def', `${defenseArt(p)}<span>${p.name}</span><small>${p.hint}</small>`);
  }
  cards.scrollLeft = 0;
}
