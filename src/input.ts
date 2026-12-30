import type { DefAct, Input, Move } from './sim/play';

const MOVES = ['juke', 'spin', 'stiff'];
const ACTS = ['tackle', 'dive', 'swat', 'pick', 'switch', 'fair'];
/** Holding a receiver this long throws a bullet; letting go sooner throws a lob. */
const BULLET_MS = 190;

const STICK_RADIUS = 46;
const KEYS: Record<string, string[]> = {
  KeyJ: ['juke', 'tackle'], KeyK: ['spin', 'dive'], KeyL: ['stiff', 'switch'], KeyU: ['swat'], KeyI: ['pick', 'fair'], Space: ['go'], Enter: ['go'],
};

interface Options {
  /** Receivers in button order, or none when throwing is not allowed right now. */
  receivers(): number[];
  /** The receiver drawn near this point on screen, if any. */
  receiverAt(x: number, y: number): number | null;
}

/** Floating stick on the left, buttons on the right, keyboard for desktop testing. */
export function createInput(pad: HTMLElement, { receivers, receiverAt }: Options) {
  const stick = pad.querySelector<HTMLElement>('#stick')!;
  const knob = stick.querySelector<HTMLElement>('i')!;
  const hint = pad.querySelector<HTMLElement>('#stick-hint')!;
  const buttons = [...pad.querySelectorAll<HTMLButtonElement>('button')];
  const held = new Map<number, HTMLButtonElement | null>();
  const keys = new Set<string>();
  let stickId: number | null = null;
  let origin = { x: 0, y: 0 };
  let vec = { x: 0, y: 0 };
  let queued: Move | null = null;
  let act: DefAct | null = null;
  let go = false;
  /** A receiver being pressed, and by which finger (or -1 for the keyboard). */
  let aim: { to: number; since: number; by: number } | null = null;
  let thrown: { to: number; bullet: boolean } | null = null;
  /** Fingers that already threw; they do nothing more until lifted. */
  const spent = new Set<number>();

  const press = (a: string) => {
    if (a === 'go') go = true;
    else if (MOVES.includes(a)) queued = a as Move;
    else if (ACTS.includes(a)) act = a as DefAct;
  };
  const aimAt = (to: number | undefined, by: number) => {
    if (to !== undefined) aim = { to, since: performance.now(), by };
  };
  const finishThrow = (by: number) => {
    if (aim?.by !== by) return;
    thrown = { to: aim.to, bullet: performance.now() - aim.since >= BULLET_MS };
    aim = null;
  };

  // Buttons are bigger to the thumb than to the eye.
  const hit = (x: number, y: number) => {
    let best: HTMLButtonElement | null = null;
    let bestScore = 1.3;
    for (const b of buttons) {
      if (b.hidden) continue;
      const r = b.getBoundingClientRect();
      const score = Math.hypot(x - r.x - r.width / 2, y - r.y - r.height / 2) / (r.width / 2);
      if (score < bestScore) { bestScore = score; best = b; }
    }
    return best;
  };

  const hold = (id: number, b: HTMLButtonElement | null) => {
    const was = held.get(id);
    if (was === b) return;
    was?.classList.remove('held');
    held.set(id, b);
    if (aim?.by === id) aim = null;
    if (!b) return;
    b.classList.add('held');
    if (b.dataset.slot) aimAt(receivers()[Number(b.dataset.slot)], id);
    else press(b.dataset.act!);
  };

  const release = (id: number) => {
    spent.delete(id);
    if (id === stickId) {
      stickId = null;
      vec = { x: 0, y: 0 };
      stick.hidden = true;
    }
    held.get(id)?.classList.remove('held');
    held.delete(id);
  };

  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const overButton = hit(e.clientX, e.clientY);
    const receiver = overButton ? null : receiverAt(e.clientX, e.clientY);
    if (receiver !== null) {
      held.set(e.pointerId, null);
      aimAt(receiver, e.pointerId);
    } else if (e.clientX < innerWidth * 0.48) {
      if (stickId !== null) return;
      stickId = e.pointerId;
      origin = { x: e.clientX, y: e.clientY };
      stick.style.left = `${origin.x}px`;
      stick.style.top = `${origin.y}px`;
      knob.style.transform = '';
      stick.hidden = false;
      hint.hidden = true;
    } else hold(e.pointerId, overButton);
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerId === stickId) {
      const dx = e.clientX - origin.x;
      const dy = e.clientY - origin.y;
      const len = Math.hypot(dx, dy);
      const k = len > STICK_RADIUS ? STICK_RADIUS / len : 1;
      knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      vec = len < 7 ? { x: 0, y: 0 } : { x: (dx * k) / STICK_RADIUS, y: (-dy * k) / STICK_RADIUS };
    } else if (held.has(e.pointerId) && !spent.has(e.pointerId)) {
      // The thumb can roll from Sprint onto a move without lifting.
      hold(e.pointerId, hit(e.clientX, e.clientY));
    }
  });
  addEventListener('pointerup', (e) => { finishThrow(e.pointerId); release(e.pointerId); });
  addEventListener('pointercancel', (e) => { if (aim?.by === e.pointerId) aim = null; release(e.pointerId); });
  addEventListener('blur', () => {
    for (const id of [...held.keys()]) release(id);
    if (stickId !== null) release(stickId);
    keys.clear();
    spent.clear();
    aim = null;
  });
  // iOS Safari still zooms and scrolls on some touches unless these are cancelled.
  pad.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  addEventListener('gesturestart', (e) => e.preventDefault());
  addEventListener('contextmenu', (e) => e.preventDefault());

  addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys.add(e.code);
    KEYS[e.code]?.forEach(press);
    if (/^Digit[1-5]$/.test(e.code)) aimAt(receivers()[Number(e.code[5]) - 1], -1);
  });
  addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code.startsWith('Digit')) finishThrow(-1);
  });

  const key = (...codes: string[]) => (codes.some((c) => keys.has(c)) ? 1 : 0);

  return {
    /** Current controls. Presses are cleared once read, so one press is one move. */
    read(): Input {
      const x = vec.x + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft');
      const y = vec.y + key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown');
      const len = Math.max(1, Math.hypot(x, y));
      // A held receiver fires as soon as it counts as a bullet, without waiting for the thumb to lift.
      if (aim && performance.now() - aim.since >= BULLET_MS) {
        if (aim.by >= 0) spent.add(aim.by);
        finishThrow(aim.by);
      }
      const pressed = { move: queued, act, pass: thrown };
      queued = act = thrown = null;
      const sprint = [...held.values()].some((b) => b?.dataset.act === 'sprint') || key('ShiftLeft', 'ShiftRight') === 1;
      return { x: x / len, y: y / len, sprint, ...pressed };
    },
    takeGo(): boolean {
      const was = go;
      go = false;
      return was;
    },
    /** Forget presses made while they could not do anything. */
    clear() {
      queued = act = thrown = aim = null;
      go = false;
    },
  };
}
