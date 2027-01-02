import { showCalls, type Extra } from './calls';
import { team, type Team } from './data/teams';
import { createInput } from './input';
import { RECEIVER_COLORS, RECEIVER_LETTERS, createRenderer, type Scene } from './render';
import { boosted, callDefense, callOffense, goesForTwo, hurrying, wantsTimeout, type Difficulty } from './sim/coach';
import { afterFieldGoal, afterFlag, afterKick, afterPlay, callTimeout, canCallTimeout, newGame, other, runHuddle, runPlayClock, type Game, type Side } from './sim/game';
import { cpuKick, goalDistance, kickGoal, kickoff, powerNeeded, punt } from './sim/kick';
import { FIELD_W, MOVE_COST, STEP, createPlay, createReturn, launchKick, snap, stepPlay, userHasBall, type Flag, type Move, type Play, type PlayEvent, type Result } from './sim/play';
import { DEFENSE, FIELD_GOAL, OFFENSE, defPlay, offPlay, type DefPlay, type OffPlay } from './sim/playbook';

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
const startScreen = $('#start');
const teamBoxes = [...document.querySelectorAll<HTMLElement>('#board .team')];

const USER: Side = 0;
/** Seconds the computer waits at the line, so you can pick a defender. */
const CPU_SNAP = 2.2;
const seed = () => (Math.random() * 2 ** 32) >>> 0;

type Meter = {
  kind: 'kickoff' | 'punt' | 'goal';
  /** waiting for a tap, swinging for power, swinging for aim, or kicked. */
  step: 'ready' | 'power' | 'aim' | 'done';
  t: number;
  power: number;
  aim: number;
  /** The user is kicking; otherwise the computer kicks by itself. */
  user: boolean;
  good?: boolean;
};

let teams: [Team, Team] = [team('saints'), team('lsu')];
let level: Difficulty = 'easy';
let game: Game = newGame({ minutes: 2, opener: USER });
/** A play or kick is on the field; false while a menu is up. */
let onField = false;
let meter: Meter | null = null;
let waited = 0;
let freeze = 0;

const playSetup = (call: OffPlay, cover: DefPlay): Play =>
  createPlay({ offense: teams[game.ball], defense: teams[other(game.ball)], call, cover, los: game.los, seed: seed(), userOff: game.ball === USER });

const scene: Scene = {
  play: playSetup(OFFENSE[0], DEFENSE[0]), offense: teams[0], defense: teams[1], visitor: teams[1], marker: null, popups: [], shake: 0, time: 0,
};
const canThrow = () => onField && !meter && scene.play.phase === 'live' && scene.play.stage === 'pass' && scene.play.userOff;
const renderer = createRenderer($<HTMLCanvasElement>('#game'));
const input = createInput(pad, {
  receivers: () => (canThrow() ? scene.play.eligible : []),
  receiverAt: (x, y) => (canThrow() ? renderer.receiverAt(scene.play, x, y) : null),
});

// ---------- What happens next ----------

function advance() {
  banner.classList.remove('on');
  onField = false;
  meter = null;
  if (game.next === 'over') return showFinal();
  if (game.next === 'kickoff') return setUpKick('kickoff');
  if (game.ball === USER) return chooseOffense();
  if (game.next === 'try' && !goesForTwo(game)) return setUpGoal();
  const call = callOffense(game, teams[1].kicking, Math.random);
  if (call.type === 'play') return chooseDefense(call.play);
  // The computer lets the clock run before it kicks, unless it is in a hurry.
  if (passClock(hurrying(game, 1) ? 0 : game.runoff)) return;
  if (call.type === 'punt') setUpKick('punt');
  else setUpGoal();
}

/** Run time off between plays. True if that ended the quarter, in which case the next step has already begun. */
function passClock(seconds: number): boolean {
  const { quarter } = game;
  game = runHuddle(game, seconds);
  if (game.quarter === quarter && game.next !== 'over') return false;
  showBanner(game.next === 'over' ? 'Final' : game.quarter === 3 ? 'Halftime' : game.quarter > 4 ? 'Overtime' : `End of quarter ${quarter}`, scoreLine());
  calls.hidden = true;
  onField = true;
  scene.play.phase = 'dead';
  scene.play.t = 0;
  meter = null;
  return true;
}

function openCalls(title: string, list: (OffPlay | DefPlay)[], extras: Extra[], choose: (id: string) => void) {
  calls.querySelector('h2')!.textContent = title;
  showCalls($('#cards'), list, extras, choose);
  calls.hidden = false;
}

function chooseOffense() {
  const distance = Math.round(goalDistance(game.los));
  if (game.next === 'try') {
    openCalls('After the touchdown', OFFENSE, [{ id: 'goal', name: 'Kick', hint: '1 point' }], (id) => (id === 'goal' ? setUpGoal() : lineUp(offPlay(id), callDefense(game, Math.random))));
    calls.querySelector('h2')!.textContent = 'Kick for 1, or call a play for 2';
    return;
  }
  const kicks: Extra[] = [];
  if (distance <= 68) kicks.push({ id: 'goal', name: 'Field goal', hint: `${distance} yards` });
  kicks.push({ id: 'punt', name: 'Punt', hint: 'Give them the ball' });
  // Kicks lead on fourth down, and trail the list otherwise.
  openCalls('Call your play', OFFENSE, kicks, (id) => {
    if (id === 'goal') setUpGoal();
    else if (id === 'punt') setUpKick('punt');
    else lineUp(offPlay(id), callDefense(game, Math.random));
  });
  if (game.down < 4) for (const k of [...$('#cards').querySelectorAll('.kick')]) $('#cards').append(k);
}

function chooseDefense(play: OffPlay) {
  openCalls('Call your defense', DEFENSE, [], (id) => {
    if (passClock(hurrying(game, 1) ? 0 : game.runoff)) return;
    lineUp(play, defPlay(id));
  });
}

/** Put a new play on the field. */
function present(play: Play, attack: Side) {
  scene.play = play;
  scene.offense = teams[attack];
  scene.defense = teams[other(attack)];
  scene.popups = [];
  scene.marker = null;
  renderer.reset(play);
  calls.hidden = true;
  waited = 0;
  input.clear();
  onField = true;
}

function lineUp(call: OffPlay, cover: DefPlay) {
  game = { ...game, runoff: 0 };
  present(playSetup(call, cover), game.ball);
  if (game.next === 'scrimmage' && game.los + game.toGo < 99.5) scene.marker = game.los + game.toGo;
}

const startMeter = (kind: Meter['kind']) => {
  meter = { kind, step: 'ready', t: 0, power: 0, aim: 0, user: game.ball === USER };
};

function setUpKick(kind: 'kickoff' | 'punt') {
  game = { ...game, runoff: 0 };
  const to = other(game.ball);
  const from = 100 - (kind === 'kickoff' ? game.kickFrom : game.los);
  present(createReturn({ receiving: teams[to], kicking: teams[game.ball], kind, from, seed: seed(), userOff: to === USER }), to);
  startMeter(kind);
}

function setUpGoal() {
  game = { ...game, runoff: 0 };
  // Extra points are snapped from the 15.
  if (game.next === 'try') game = { ...game, los: 85 };
  present(playSetup(FIELD_GOAL, defPlay('runstuff')), game.ball);
  startMeter('goal');
}

// ---------- Kicking ----------

const POWER_SWING = 1.5;
const AIM_SWING: Record<Difficulty, number> = { easy: 1.5, medium: 1.2, hard: 0.95 };
/** 0 up to 1 and back down. */
const swing = (t: number, period: number) => 1 - Math.abs(((t / period) % 1) * 2 - 1);

function stepMeter(m: Meter, tapped: boolean) {
  m.t += STEP;
  if (!m.user) {
    if (m.step === 'ready' && m.t > 1.6) {
      Object.assign(m, cpuKick(Math.random, teams[game.ball].kicking));
      kick(m);
    }
    return;
  }
  if (m.step === 'power') m.power = swing(m.t, POWER_SWING);
  // Start off to one side so an instant double tap is not a perfect kick.
  if (m.step === 'aim') m.aim = swing(m.t, AIM_SWING[level]) * 2 - 1;
  if (!tapped) return;
  if (m.step === 'aim') return kick(m);
  m.step = m.step === 'ready' ? 'power' : 'aim';
  m.t = 0;
}

function kick(m: Meter) {
  m.step = 'done';
  const { play } = scene;
  const rating = teams[game.ball].kicking;
  if (m.kind !== 'goal') {
    launchKick(play, m.kind === 'kickoff' ? kickoff(game.kickFrom, m.power, m.aim, rating) : punt(game.los, m.power, m.aim, rating));
    meter = null;
    return;
  }
  const { good, wide, long } = kickGoal(game.los, m.power, m.aim, rating);
  m.good = good;
  const from: [number, number] = [FIELD_W / 2, game.los - 7];
  const to = long ? 116 : 106;
  // Aim the flight so it crosses the posts exactly where the math says.
  const land: [number, number] = [from[0] + (wide * (to - from[1])) / (110 - from[1]), to];
  play.ball = { from, land, t: 0, time: 1 + goalDistance(game.los) / 38, to: 0, bullet: false, peak: long ? 9 : 5, tried: new Set() };
}

function flyGoal(m: Meter) {
  const ball = scene.play.ball!;
  ball.t += STEP;
  if (game.next !== 'try') game = runPlayClock(game, STEP);
  if (ball.t < ball.time) return;
  const wasTry = game.next === 'try';
  game = afterFieldGoal(game, m.good!);
  endOnField(m.good ? "It's good!" : 'No good', wasTry ? 'Extra point' : 'Field goal');
}

// ---------- Results ----------

const POPUP: Partial<Record<PlayEvent['type'], string>> = {
  whiff: 'Missed him!', broken: 'Ran him over!', stiffed: 'Stiff-arm!', pancake: 'Pancake!', catch: 'Caught!', swat: 'Swatted!', pick: 'Intercepted!', fumble: 'Fumble!',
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
  if (r.kind === 'td') return ['Touchdown!', r.turnover ? `${stop} return the interception` : play.kick ? `${attack} return the ${play.kick.kind}` : `${attack}, ${r.yards} yards`];
  if (r.fumble) return ['Fumble!', `${stop} recover`];
  if (r.turnover) return ['Intercepted!', `${stop} ball`];
  if (r.kind === 'safety') return ['Safety', `Two points for ${stop}`];
  if (r.kind === 'incomplete') return ['Incomplete', ''];
  if (r.kind === 'dead') return [play.kick!.dead === 40 ? 'Out of bounds' : r.spot === 20 || r.spot === 35 ? 'Touchback' : 'No return', `${attack} ball`];
  const yards = `${Math.abs(r.yards)} ${Math.abs(r.yards) === 1 ? 'yard' : 'yards'}`;
  if (play.kick) return [`Returned ${yards}`, `${attack} ball`];
  const title = r.sack ? 'Sacked!' : r.yards > 0 ? `Gain of ${yards}` : r.yards < 0 ? `Loss of ${yards}` : 'No gain';
  return [title, r.sack ? `Loss of ${yards}` : r.kind === 'oob' ? 'Out of bounds' : play.call.name];
}

const FOUL: Record<Flag['type'], string> = { offside: 'Offside, defense', holding: 'Holding, offense', interference: 'Pass interference, defense' };

function finishPlay(play: Play) {
  const r = play.result!;
  const before = game;
  let [title, detail] = describe(r, play);
  if (play.kick) game = afterKick(game, r);
  else if (r.flag) {
    const call = afterFlag(game, r, r.flag);
    game = call.game;
    if (call.accepted) [title, detail] = ['Penalty', `${FOUL[r.flag.type]}. ${r.flag.type === 'interference' ? 'First down at the spot' : 'Replay the down'}`];
    else detail = [detail, `${FOUL[r.flag.type]}, declined`].filter(Boolean).join('. ');
  } else game = afterPlay(game, r);
  if (before.next === 'try') [title, detail] = r.kind === 'td' && !r.turnover ? ['Two points!', ''] : ['No good', 'Two-point try'];
  else if (!play.kick && before.down === 4 && game.ball !== before.ball && r.kind !== 'td' && !r.turnover && r.kind !== 'safety') detail = 'Turnover on downs';
  else if (!play.kick && game.next === 'scrimmage' && game.down === 1 && game.ball === before.ball && r.kind !== 'incomplete' && !r.flag) detail = 'First down';
  endOnField(title, detail);
}

function showBanner(title: string, detail: string) {
  const small = document.createElement('small');
  small.textContent = detail;
  banner.replaceChildren(title, small);
  banner.classList.add('on');
}

function endOnField(title: string, detail: string) {
  meter = null;
  scene.play.phase = 'dead';
  scene.play.t = 0;
  scene.play.ball = null;
  // The computer uses its timeouts as soon as the play is over.
  if (wantsTimeout(game, 1)) {
    game = callTimeout(game, 1);
    detail = `Timeout, ${teams[1].name}`;
  }
  showBanner(title, detail);
  input.clear();
}

const scoreLine = () => `${teams[0].name} ${game.score[0]}, ${teams[1].name} ${game.score[1]}`;

function showFinal() {
  const [us, them] = game.score;
  $('#final').textContent = `${us > them ? 'You win!' : us < them ? 'You lose.' : 'Tie game.'} ${scoreLine()}`;
  $('#final').hidden = false;
  $('#resume').hidden = true;
  $('#play').textContent = 'Play again';
  startScreen.hidden = false;
}

// ---------- Screen ----------

/** Show only the buttons that do something right now. */
function updateButtons() {
  const { play } = scene;
  const show = new Set<string>();
  if (play.phase === 'dead') show.add('go');
  else if (meter) { if (meter.user && meter.step !== 'done') show.add('go'); }
  else if (play.phase === 'pre') show.add(play.userOff ? 'go' : 'switch');
  else if (canThrow()) play.eligible.forEach((_, i) => show.add(`slot${i}`));
  else if (play.kick && play.stage === 'air' && play.userOff) { if (play.kick.kind === 'punt' && play.kick.dead === null) show.add('fair'); }
  else if (userHasBall(play) && play.stage === 'run') ['juke', 'spin', 'stiff', 'sprint'].forEach((a) => show.add(a));
  else if (!userHasBall(play)) ['switch', 'sprint', ...(play.stage !== 'air' ? ['tackle', 'dive'] : play.kick ? [] : ['swat', 'pick'])].forEach((a) => show.add(a));
  const { stamina } = play.players[play.control];
  for (const b of buttons) {
    b.hidden = !show.has(b.dataset.act ?? `slot${b.dataset.slot}`);
    b.classList.toggle('tired', stamina < (MOVE_COST[b.dataset.act as Move] ?? 0));
  }
  $('[data-act=go]').textContent = play.phase === 'dead' ? 'Next' : meter ? { ready: 'Kick', power: 'Power', aim: 'Aim', done: '' }[meter.step] : 'Snap';
  $('#stamina').style.transform = `scaleY(${stamina})`;
  $('#flag').hidden = !play.flag || play.phase === 'pre';
}

function updateMeter() {
  const box = $('#meter');
  box.hidden = !meter?.user || meter.step === 'done';
  if (box.hidden || !meter) return;
  const rating = teams[game.ball].kicking;
  const hint = { goal: `${Math.round(goalDistance(game.los))}-yard kick`, kickoff: 'Kickoff', punt: 'Punt' }[meter.kind];
  box.querySelector('p')!.textContent = hint;
  // Green is where you want to stop: enough leg for a field goal, deep without a touchback otherwise.
  const [lo, hi] = meter.kind === 'goal' ? [powerNeeded(game.los, rating), 1] : meter.kind === 'kickoff' ? [0.72, 0.88] : [Math.min(0.85, Math.max(0.1, (55 - game.los) / 26)), Math.min(1, Math.max(0.3, (70 - game.los) / 26))];
  const [zone, fill] = box.querySelectorAll<HTMLElement>('.power u, .power i');
  zone.style.left = `${lo * 100}%`;
  zone.style.width = `${(hi - lo) * 100}%`;
  fill.style.width = `${meter.power * 100}%`;
  box.querySelector('em')!.style.left = `calc(${meter.power * 100}% - 3px)`;
  box.querySelector<HTMLElement>('.aim i')!.style.left = `${(meter.aim + 1) * 50}%`;
}

const ORDINAL = ['', '1st', '2nd', '3rd', '4th'];
function updateBoard() {
  teamBoxes.forEach((box, i) => {
    const t = teams[i];
    box.style.background = t.colors.primary;
    box.style.color = t.colors.secondary;
    box.querySelector('b')!.textContent = t.short;
    box.querySelector('strong')!.textContent = String(game.score[i]);
    box.querySelector('i')!.style.width = `${game.timeouts[i] * 9}px`;
    box.classList.toggle('has-ball', game.next !== 'kickoff' && game.ball === i);
  });
  const secs = Math.ceil(game.clock);
  const time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const quarter = game.quarter > 4 ? 'OT' : `Q${game.quarter}`;
  const yard = Math.round(game.los);
  const down = game.next !== 'scrimmage' ? '' : `${ORDINAL[game.down]} & ${game.los + game.toGo >= 99.5 ? 'Goal' : Math.max(1, Math.round(game.toGo))}`;
  const spot = game.next !== 'scrimmage' ? '' : yard === 50 ? '50' : yard < 50 ? `${teams[game.ball].short} ${yard}` : `${teams[other(game.ball)].short} ${100 - yard}`;
  $('#clock').textContent = `${quarter} ${time}`;
  $('#down').textContent = down;
  $('#spot').textContent = spot;
  if (calls.hidden) return;
  calls.querySelector('p')!.textContent = `${scoreLine()}  |  ${quarter} ${time}  ${down && `|  ${down}, ${spot}`}`;
  const timeout = $('#timeout');
  timeout.hidden = !canCallTimeout(game, USER);
  timeout.textContent = `Timeout (${game.timeouts[USER]})`;
}

// ---------- Loop ----------

function tick() {
  const { play } = scene;
  const controls = input.read();
  const go = input.takeGo();
  if (play.phase === 'dead') {
    stepPlay(play, controls);
    // The short wait stops a frantic tap from skipping the result.
    if (go && play.t > 0.7) advance();
    return;
  }
  if (meter) {
    if (meter.kind === 'goal' && meter.step === 'done') flyGoal(meter);
    else stepMeter(meter, go);
    return;
  }
  if (play.phase === 'pre') {
    waited += STEP;
    if (play.userOff ? go : waited > CPU_SNAP) snap(play);
  }
  const wasLive = play.phase === 'live';
  stepPlay(play, controls);
  play.events.splice(0).forEach(onEvent);
  if (!wasLive) return;
  if (game.next !== 'try') game = runPlayClock(game, STEP);
  if (play.result) finishPlay(play);
}

let last = 0;
let debt = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  scene.time += dt;
  scene.shake = Math.max(0, scene.shake - dt * 3.5);
  for (const p of scene.popups) p.age += dt;
  scene.popups = scene.popups.filter((p) => p.age < 0.9);
  if (startScreen.hidden) {
    if (onField) renderer.watchSpeed(dt);
    // Calling a play takes time off the clock when it is running.
    if (!calls.hidden && game.runoff > 0) passClock(dt);
    if (freeze > 0) freeze -= dt;
    else if (onField) {
      debt += dt;
      for (; debt >= STEP && onField; debt -= STEP) tick();
    }
  }
  updateButtons();
  updateMeter();
  updateBoard();
  renderer.draw(scene, freeze > 0 ? 0 : dt);
}

async function goFullscreen() {
  // Android only; iPhones ignore this and rely on the rotate message.
  try {
    await document.documentElement.requestFullscreen?.();
    await (screen.orientation as ScreenOrientation & { lock?(o: string): Promise<void> }).lock?.('landscape');
  } catch { /* The browser said no; the game still works. */ }
}

$('#play').addEventListener('click', () => {
  const form = new FormData($<HTMLFormElement>('#start form'));
  level = form.get('level') as Difficulty;
  teams = [team('saints'), boosted(team('lsu'), level)];
  scene.visitor = teams[1];
  game = newGame({ minutes: Number(form.get('minutes')), opener: Math.random() < 0.5 ? 0 : 1 });
  startScreen.hidden = true;
  $('#final').hidden = true;
  calls.hidden = true;
  advance();
  goFullscreen();
});
$('#resume').addEventListener('click', () => { startScreen.hidden = true; goFullscreen(); });
$('#menu').addEventListener('click', () => {
  $('#resume').hidden = false;
  $('#play').textContent = 'New game';
  startScreen.hidden = false;
});
$('#timeout').addEventListener('click', () => { game = callTimeout(game, USER); });

renderer.reset(scene.play);
requestAnimationFrame(frame);
// The page loads with this off: the art has to arrive before a game can start.
$<HTMLButtonElement>('#play').disabled = false;
