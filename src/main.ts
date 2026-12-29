import { showCalls } from './calls';
import { team } from './data/teams';
import { createInput } from './input';
import { RECEIVER_COLORS, RECEIVER_LETTERS, createRenderer, type Scene } from './render';
import { callDefense, callOffense } from './sim/ai';
import { MOVE_COST, STEP, createPlay, snap, stepPlay, userHasBall, type Move, type Play, type PlayEvent, type Result } from './sim/play';
import { OFFENSE, defPlay, offPlay } from './sim/playbook';

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const pad = $('#pad');
for (let i = 4; i >= 0; i--) {
  const b = document.createElement('button');
  b.className = 'throw';
  b.dataset.slot = String(i);
  b.textContent = RECEIVER_LETTERS[i];
  b.setAttribute('aria-label', `Throw to receiver ${RECEIVER_LETTERS[i]}`);
  b.style.background = RECEIVER_COLORS[i];
  pad.prepend(b);
}
const buttons = [...pad.querySelectorAll<HTMLButtonElement>('button')];
const banner = $('#banner');
const calls = $('#calls');
const saints = team('saints');
const lsu = team('lsu');
const START = 25;
/** Seconds the computer waits at the line, so you can pick a defender. */
const CPU_SNAP = 2.4;

let side: 'offense' | 'defense' = 'offense';
let los = START;
let playing = false;
let waited = 0;
let freeze = 0;
let stats = { plays: 0, yards: 0, tds: 0, picks: 0 };

function setUp(userCall: string): Play {
  const userOff = side === 'offense';
  return createPlay({
    offense: userOff ? saints : lsu, defense: userOff ? lsu : saints, los, userOff,
    call: userOff ? offPlay(userCall) : callOffense(Math.random),
    cover: userOff ? callDefense(Math.random) : defPlay(userCall),
    seed: (Math.random() * 2 ** 32) >>> 0,
  });
}

const scene: Scene = { play: setUp(OFFENSE[0].id), offense: saints, defense: lsu, visitor: lsu, popups: [], shake: 0, time: 0 };
const canThrow = () => playing && scene.play.phase === 'live' && scene.play.stage === 'pass' && scene.play.userOff;
const renderer = createRenderer($<HTMLCanvasElement>('#game'));
const input = createInput(pad, {
  receivers: () => (canThrow() ? scene.play.eligible : []),
  receiverAt: (x, y) => (canThrow() ? renderer.receiverAt(scene.play, x, y) : null),
});

const POPUP: Partial<Record<PlayEvent['type'], string>> = {
  whiff: 'Missed him!', broken: 'Ran him over!', stiffed: 'Stiff-arm!', pancake: 'Pancake!', catch: 'Caught!', swat: 'Swatted!', pick: 'Intercepted!',
};

function onEvent(e: PlayEvent) {
  const text = POPUP[e.type];
  if (text) scene.popups.push({ text, x: e.x, y: e.y, age: 0 });
  if (e.type === 'tackle' || e.type === 'broken' || e.type === 'stiffed' || e.type === 'pick') {
    // A beat of stillness sells the contact.
    freeze = 0.04 + e.power * 0.07;
    scene.shake = Math.max(scene.shake, 0.3 + e.power * 0.7);
    navigator.vibrate?.(20 + e.power * 40);
  }
}

function describe(r: Result, play: Play): [string, string] {
  const attack = scene.offense.name;
  const stop = scene.defense.name;
  if (r.kind === 'td') return ['Touchdown!', r.turnover ? `${stop} run the interception back` : `${attack}, ${r.yards} yards`];
  if (r.turnover) return ['Intercepted!', `${stop} ball`];
  if (r.kind === 'safety') return ['Safety', `${attack} tackled in their own end zone`];
  if (r.kind === 'incomplete') return ['Incomplete', ''];
  const yards = `${Math.abs(r.yards)} ${Math.abs(r.yards) === 1 ? 'yard' : 'yards'}`;
  const title = r.sack ? 'Sacked!' : r.yards > 0 ? `Gain of ${yards}` : r.yards < 0 ? `Loss of ${yards}` : 'No gain';
  return [title, r.sack ? `Loss of ${yards}` : r.kind === 'oob' ? 'Out of bounds' : play.call.name];
}

function showResult(play: Play) {
  const r = play.result!;
  stats.plays++;
  stats.yards += r.yards;
  if (r.turnover) stats.picks++;
  else if (r.kind === 'td') stats.tds++;
  const [title, detail] = describe(r, play);
  const small = document.createElement('small');
  small.textContent = detail;
  banner.replaceChildren(title, small);
  banner.classList.add('on');
  los = r.kind === 'td' || r.kind === 'safety' || r.turnover ? START : r.spot;
}

/** Show only the buttons that do something right now. */
function updateButtons() {
  const { play } = scene;
  const show = new Set<string>();
  if (play.phase === 'dead') show.add('go');
  else if (play.phase === 'pre') show.add(play.userOff ? 'go' : 'switch');
  else if (canThrow()) play.eligible.forEach((_, i) => show.add(`slot${i}`));
  else if (userHasBall(play) && play.stage === 'run') ['juke', 'spin', 'stiff', 'sprint'].forEach((a) => show.add(a));
  else if (!userHasBall(play)) ['switch', 'sprint', ...(play.stage === 'air' ? ['swat', 'pick'] : ['tackle', 'dive'])].forEach((a) => show.add(a));
  const { stamina } = play.players[play.control];
  for (const b of buttons) {
    b.hidden = !show.has(b.dataset.act ?? `slot${b.dataset.slot}`);
    b.classList.toggle('tired', stamina < (MOVE_COST[b.dataset.act as Move] ?? 0));
  }
  $('[data-act=go]').textContent = play.phase === 'pre' ? 'Snap' : 'Next play';
  $('#stamina').style.transform = `scaleY(${stamina})`;
}

function updateBoard() {
  const yard = Math.round(los);
  const { offense, defense } = scene;
  $('#spot').textContent = yard === 50 ? 'Ball on the 50' : yard < 50 ? `Ball on ${offense.short} ${yard}` : `Ball on ${defense.short} ${100 - yard}`;
  $('#stats').textContent = `Plays ${stats.plays}  |  Avg ${(stats.yards / (stats.plays || 1)).toFixed(1)}  |  TD ${stats.tds}  |  INT ${stats.picks}`;
}

function callPlay() {
  playing = false;
  banner.classList.remove('on');
  updateBoard();
  calls.querySelector('h2')!.textContent = side === 'offense' ? 'Call your play' : 'Call your defense';
  showCalls($('#cards'), side, (id) => {
    scene.play = setUp(id);
    scene.popups = [];
    renderer.reset(scene.play);
    calls.hidden = true;
    waited = 0;
    input.clear();
    playing = true;
  });
  calls.hidden = false;
}

function tick() {
  const { play } = scene;
  const controls = input.read();
  const go = input.takeGo();
  if (play.phase === 'pre') {
    waited += STEP;
    if (play.userOff ? go : waited > CPU_SNAP) snap(play);
  } else if (play.phase === 'dead' && go && play.t > 0.7) {
    // The short wait stops a frantic tap from skipping the result.
    callPlay();
    return;
  }
  const wasLive = play.phase === 'live';
  stepPlay(play, controls);
  play.events.splice(0).forEach(onEvent);
  if (wasLive && play.phase === 'dead') {
    showResult(play);
    input.clear();
    updateBoard();
  }
}

let last = 0;
let debt = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (playing) renderer.watchSpeed(dt);
  scene.time += dt;
  scene.shake = Math.max(0, scene.shake - dt * 3.5);
  for (const p of scene.popups) p.age += dt;
  scene.popups = scene.popups.filter((p) => p.age < 0.9);
  if (freeze > 0) freeze -= dt;
  else if (playing) {
    debt += dt;
    for (; debt >= STEP && playing; debt -= STEP) tick();
  }
  updateButtons();
  renderer.draw(scene, freeze > 0 ? 0 : dt);
}

async function start(choice: typeof side) {
  side = choice;
  los = START;
  stats = { plays: 0, yards: 0, tds: 0, picks: 0 };
  [scene.offense, scene.defense] = side === 'offense' ? [saints, lsu] : [lsu, saints];
  $('#start').hidden = true;
  callPlay();
  // Android only; iPhones ignore this and rely on the rotate message.
  try {
    await document.documentElement.requestFullscreen?.();
    await (screen.orientation as ScreenOrientation & { lock?(o: string): Promise<void> }).lock?.('landscape');
  } catch { /* The browser said no; the game still works. */ }
}
$('#play-offense').addEventListener('click', () => start('offense'));
$('#play-defense').addEventListener('click', () => start('defense'));
$('#menu').addEventListener('click', () => { calls.hidden = true; $('#start').hidden = false; });

renderer.reset(scene.play);
updateBoard();
requestAnimationFrame(frame);
