import type { Input, Move } from './sim/play';

type Action = Move | 'sprint' | 'go';

const STICK_RADIUS = 46;
const KEYS: Record<string, Action> = { ShiftLeft: 'sprint', ShiftRight: 'sprint', KeyJ: 'juke', KeyK: 'spin', KeyL: 'stiff', Space: 'go', Enter: 'go' };

/** Floating stick on the left, buttons on the right, keyboard for desktop testing. */
export function createInput(pad: HTMLElement) {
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
  let go = false;

  const press = (a: Action) => {
    if (a === 'go') go = true;
    else if (a !== 'sprint') queued = a;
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
    if (!b) return;
    b.classList.add('held');
    press(b.dataset.act as Action);
  };

  const release = (id: number) => {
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
    if (e.clientX < innerWidth * 0.48) {
      if (stickId !== null) return;
      stickId = e.pointerId;
      origin = { x: e.clientX, y: e.clientY };
      stick.style.left = `${origin.x}px`;
      stick.style.top = `${origin.y}px`;
      knob.style.transform = '';
      stick.hidden = false;
      hint.hidden = true;
    } else hold(e.pointerId, hit(e.clientX, e.clientY));
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerId === stickId) {
      const dx = e.clientX - origin.x;
      const dy = e.clientY - origin.y;
      const len = Math.hypot(dx, dy);
      const k = len > STICK_RADIUS ? STICK_RADIUS / len : 1;
      knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      vec = len < 7 ? { x: 0, y: 0 } : { x: (dx * k) / STICK_RADIUS, y: (-dy * k) / STICK_RADIUS };
    } else if (held.has(e.pointerId)) {
      // The thumb can roll from Sprint onto a move without lifting.
      hold(e.pointerId, hit(e.clientX, e.clientY));
    }
  });
  addEventListener('pointerup', (e) => release(e.pointerId));
  addEventListener('pointercancel', (e) => release(e.pointerId));
  addEventListener('blur', () => {
    for (const id of [...held.keys()]) release(id);
    if (stickId !== null) release(stickId);
    keys.clear();
  });
  // iOS Safari still zooms and scrolls on some touches unless these are cancelled.
  pad.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  addEventListener('gesturestart', (e) => e.preventDefault());
  addEventListener('contextmenu', (e) => e.preventDefault());

  addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys.add(e.code);
    if (KEYS[e.code]) press(KEYS[e.code]);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));

  const key = (...codes: string[]) => (codes.some((c) => keys.has(c)) ? 1 : 0);

  return {
    /** Current controls. `move` is cleared once read, so one press is one move. */
    read(): Input {
      const x = vec.x + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft');
      const y = vec.y + key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown');
      const len = Math.max(1, Math.hypot(x, y));
      const move = queued;
      queued = null;
      const sprint = [...held.values()].some((b) => b?.dataset.act === 'sprint') || key('ShiftLeft', 'ShiftRight') === 1;
      return { x: x / len, y: y / len, sprint, move };
    },
    takeGo(): boolean {
      const was = go;
      go = false;
      return was;
    },
    /** Forget presses made while they could not do anything. */
    clear() {
      queued = null;
      go = false;
    },
  };
}
