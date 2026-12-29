// Plays every canvas minigame without a screen, many times. Run: node test/games.js
const assert = require('assert');
const { OL } = require('./load.js');
global.OL = OL;
require('../js/games.js');

// Reaction time in seconds: you see these coming, or you have to react to them.
const DELAY = { timing: [0, 0.09], safe: [0, 0.1], rhythm: [0, 0.12], memory: [0.1, 0.3], dodge: [0.18, 0.4], catch: [0.2, 0.42], aim: [0, 0.35], nerve: [0.16, 0.38], balance: [0.08, 0.25] };
// hands: false never touches the screen.
function play(game, ease, power, hands) {
  let score = null, time = 0;
  const g = { ease, power, say() {}, tone() {}, end(s) { assert(score === null, `${game} ended twice`); score = s; } };
  const live = OL.miniGames[game](g);
  let plan = null;
  while (score === null) {
    time += 1 / 60;
    assert(time < 45, `${game} never ended`);
    if (hands && !plan) {
      const move = live.auto();
      if (move) plan = { move, at: time + DELAY[game][0] + Math.random() * (DELAY[game][1] - DELAY[game][0]) };
    }
    if (plan && time >= plan.at) { plan.move(); plan = null; }
    live.update(1 / 60);
  }
  assert(score >= 0 && score <= 1, `${game} scored ${score}`);
  return { score, time };
}
const average = (n, f) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const r = f(); a += r.score; b += r.time; } return [a / n, b / n]; };
const pct = n => `${Math.round(n * 100)}`.padStart(4);
console.log('game      idle  weak stat  strong stat  with a power   seconds');
for (const game of Object.keys(OL.miniGames)) {
  const [idle, wait] = average(40, () => play(game, 0.5, false, false));
  const [weak] = average(150, () => play(game, 0.1, false, true));
  const [strong, secs] = average(150, () => play(game, 0.9, false, true));
  const [power] = average(150, () => play(game, 1.2, true, true));
  console.log(game.padEnd(9), pct(idle), pct(weak).padStart(10), pct(strong).padStart(12), pct(power).padStart(13), secs.toFixed(0).padStart(9));
  assert(idle < 0.5, `${game}: doing nothing scores ${idle}`);
  assert(strong > 0.5, `${game}: a good player only scores ${strong}`);
  assert(strong >= weak - 0.04 && power >= strong - 0.05, `${game}: stats and powers do not help`);
  assert(secs < 25 && wait < 35, `${game}: too long`);
}
console.log('Every minigame can be won, can be lost, and ends by itself.');
