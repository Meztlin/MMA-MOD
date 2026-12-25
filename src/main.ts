import { team } from './data/teams';
import { createInput } from './input';
import { createRenderer, type Scene } from './render';
import { MOVE_COST, STEP, createPlay, snap, stepPlay, type Move, type PlayEvent, type Result } from './sim/play';

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const input = createInput($('#pad'));
const renderer = createRenderer($<HTMLCanvasElement>('#game'));
const goButton = $('[data-act=go]');
const moveButtons = ['juke', 'spin', 'stiff', 'sprint'].map((a) => $(`[data-act=${a}]`));
const banner = $('#banner');

const home = team('saints');
const away = team('lsu');
const START = 25;
const newPlay = (los: number) => createPlay(home, away, los, (Math.random() * 2 ** 32) >>> 0);

const scene: Scene = { play: newPlay(START), home, away, popups: [], shake: 0, time: 0 };
const stats = { runs: 0, yards: 0, long: 0, tds: 0 };
let freeze = 0;
let started = false;

const POPUP: Partial<Record<PlayEvent['type'], string>> = {
  whiff: 'Missed him!', broken: 'Broken tackle!', stiffed: 'Stiff-arm!', pancake: 'Pancake!',
};

function onEvent(e: PlayEvent) {
  const text = POPUP[e.type];
  if (text) scene.popups.push({ text, x: e.x, y: e.y, age: 0 });
  if (e.type === 'tackle' || e.type === 'broken' || e.type === 'stiffed') {
    // A beat of stillness sells the contact.
    freeze = 0.04 + e.power * 0.07;
    scene.shake = Math.max(scene.shake, 0.3 + e.power * 0.7);
    navigator.vibrate?.(20 + e.power * 40);
  }
}

function describe(r: Result): [string, string] {
  if (r.kind === 'td') return ['Touchdown!', `${r.yards}-yard run`];
  if (r.kind === 'safety') return ['Safety', 'Tackled in your own end zone'];
  const yards = `${Math.abs(r.yards)} ${Math.abs(r.yards) === 1 ? 'yard' : 'yards'}`;
  const title = r.yards > 0 ? `Gain of ${yards}` : r.yards < 0 ? `Loss of ${yards}` : 'No gain';
  return [title, r.kind === 'oob' ? 'Out of bounds' : ''];
}

function showResult(r: Result) {
  stats.runs++;
  stats.yards += r.yards;
  stats.long = Math.max(stats.long, r.yards);
  if (r.kind === 'td') stats.tds++;
  const [title, detail] = describe(r);
  const small = document.createElement('small');
  small.textContent = detail;
  banner.replaceChildren(title, small);
  banner.classList.add('on');
}

function updateHud() {
  const { play } = scene;
  const yard = Math.round(play.los);
  $('#spot').textContent = yard === 50 ? 'Ball on the 50' : yard < 50 ? `Ball on ${home.short} ${yard}` : `Ball on ${away.short} ${100 - yard}`;
  const avg = stats.runs ? (stats.yards / stats.runs).toFixed(1) : '0.0';
  $('#stats').textContent = `Runs ${stats.runs}  |  Avg ${avg}  |  Long ${stats.long}  |  TD ${stats.tds}`;
  goButton.hidden = play.phase === 'live';
  goButton.textContent = play.phase === 'pre' ? 'Snap' : 'Next run';
  for (const b of moveButtons) b.hidden = play.phase !== 'live';
}

function nextPlay() {
  const r = scene.play.result!;
  scene.play = newPlay(r.kind === 'td' || r.kind === 'safety' ? START : Math.min(99, Math.max(1, r.spot)));
  scene.popups = [];
  banner.classList.remove('on');
  renderer.reset(scene.play);
  updateHud();
}

function tick() {
  const { play } = scene;
  const controls = input.read();
  if (input.takeGo()) {
    if (play.phase === 'pre') { snap(play); updateHud(); }
    // A short wait stops a frantic move tap from skipping the result.
    else if (play.phase === 'dead' && play.t > 0.7) { nextPlay(); return; }
  }
  const wasLive = play.phase === 'live';
  stepPlay(play, controls);
  play.events.splice(0).forEach(onEvent);
  if (wasLive && play.phase === 'dead') {
    showResult(play.result!);
    input.clear();
    updateHud();
  }
}

let last = 0;
let debt = 0;
const stamina = $('#stamina');
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (started) renderer.watchSpeed(dt);
  scene.time += dt;
  scene.shake = Math.max(0, scene.shake - dt * 3.5);
  for (const p of scene.popups) p.age += dt;
  scene.popups = scene.popups.filter((p) => p.age < 0.9);
  if (freeze > 0) freeze -= dt;
  else if (started && !document.hidden) {
    debt += dt;
    for (; debt >= STEP; debt -= STEP) tick();
  }
  for (const b of moveButtons) {
    const cost = MOVE_COST[b.dataset.act as Move];
    if (cost) b.classList.toggle('tired', scene.play.stamina < cost);
  }
  stamina.style.transform = `scaleY(${scene.play.stamina})`;
  renderer.draw(scene, freeze > 0 ? 0 : dt);
}

$('#play').addEventListener('click', async () => {
  $('#start').hidden = true;
  started = true;
  input.clear();
  // Android only; iPhones ignore this and rely on the rotate message.
  try {
    await document.documentElement.requestFullscreen?.();
    await (screen.orientation as ScreenOrientation & { lock?(o: string): Promise<void> }).lock?.('landscape');
  } catch { /* The browser said no; the game still works. */ }
});

renderer.reset(scene.play);
updateHud();
requestAnimationFrame(frame);
