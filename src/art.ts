// Pictures made with Higgsfield, and the recoloring that puts any team's uniform on the one player figure.
import type { Team } from './data/teams';
import playersUrl from './art/players.webp';
import stadiumUrl from './art/stadium.webp';
import standsUrl from './art/stands.webp';

const load = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};
const [sheet, stadiumArt, standsArt] = await Promise.all([playersUrl, stadiumUrl, standsUrl].map(load));
export const stadium = stadiumArt;
export const stands = standsArt;

/** One cell of the sheet, in sheet pixels. Feet rest 4px above the bottom; a standing player is 200 tall. */
export const CELL = { w: 176, h: 216, foot: 4, tall: 200 };
const COLUMNS = 6;
const ROWS = 3;

/** Cell number, and for upright figures seen from front or back, where the chest number goes: [right, up, size]. */
export interface Frame { at: number; num?: [number, number, number] }
export const FRAMES = {
  back: [{ at: 0, num: [-1, 149, 30] }, { at: 1, num: [-3, 144, 30] }],
  front: [{ at: 2, num: [2, 131, 26] }, { at: 3, num: [1, 123, 26] }],
  side: [{ at: 4 }, { at: 5 }, { at: 6 }, { at: 7 }],
  standBack: { at: 8, num: [1, 151, 34] },
  setBack: { at: 9 },
  blockBack: { at: 10 },
  throwBack: { at: 11 },
  reach: { at: 12, num: [1, 131, 30] },
  standFront: { at: 13, num: [0, 134, 30] },
  setFront: { at: 14 },
  blockFront: { at: 15 },
  dive: { at: 16 },
  down: { at: 17 },
} satisfies Record<string, Frame | Frame[]>;

export const cell = (at: number) => [(at % COLUMNS) * CELL.w, Math.floor(at / COLUMNS) * CELL.h] as const;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const SKIN = [1, 0.72, 1.45];
const made = new Map<string, HTMLCanvasElement>();

/** The player sheet in a team's colors. The bottom half of the source marks helmet, jersey and pants in red, green and blue. */
export function uniform(t: Team, visiting: boolean, skin: number): HTMLCanvasElement {
  const tone = skin % SKIN.length;
  const key = `${t.id} ${visiting} ${tone}`;
  const ready = made.get(key);
  if (ready) return ready;
  const w = COLUMNS * CELL.w, h = ROWS * CELL.h;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(sheet, 0, -h);
  const mask = g.getImageData(0, 0, w, h).data;
  g.clearRect(0, 0, w, h);
  g.drawImage(sheet, 0, 0);
  const image = g.getImageData(0, 0, w, h);
  const px = image.data;
  const kit = [t.colors.helmet, visiting ? t.colors.away : t.colors.jersey, t.colors.pants].map(rgb);
  for (let i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) continue;
    const total = mask[i] + mask[i + 1] + mask[i + 2];
    if (total < 24) {
      if (px[i] > px[i + 2] * 1.35) for (let k = 0; k < 3; k++) px[i + k] *= SKIN[tone];
      continue;
    }
    const cover = Math.min(1, total / 255);
    const light = px[i] / 128;
    for (let k = 0; k < 3; k++) {
      const dye = (mask[i] * kit[0][k] + mask[i + 1] * kit[1][k] + mask[i + 2] * kit[2][k]) / total;
      // The added light keeps folds visible on black uniforms; the softened shade keeps white ones white.
      px[i + k] = dye * (0.35 + 0.65 * light) * cover + Math.max(0, light - 0.55) * 42 * cover + px[i + k] * (1 - cover);
    }
  }
  g.putImageData(image, 0, 0);
  made.set(key, c);
  return c;
}
