// Small synthesised sounds. No audio files. Browsers only allow sound after a tap, so nothing plays before that.
(() => {
  let ctx = null;
  const muted = () => OL.store.settings().sound === false;
  function tone(freq, at, length, type = 'triangle', volume = 0.12, slide = 0) {
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + length);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }
  const SOUNDS = {
    tap: () => tone(420, 0, 0.06, 'triangle', 0.06),
    year: () => [262, 330, 392].forEach((f, i) => tone(f, i * 0.05, 0.16)),
    good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.2)),
    bad: () => [330, 262, 196].forEach((f, i) => tone(f, i * 0.09, 0.24)),
    hit: () => tone(660, 0, 0.09, 'square', 0.05),
    miss: () => tone(150, 0, 0.16, 'sawtooth', 0.05, -60),
    power: () => { tone(110, 0, 0.45, 'sawtooth', 0.06, 700); tone(880, 0.18, 0.35, 'triangle', 0.09); },
    win: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.3)),
    end: () => [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.22, 0.5, 'sine')),
    note0: () => tone(330, 0, 0.22), note1: () => tone(440, 0, 0.22), note2: () => tone(554, 0, 0.22), note3: () => tone(659, 0, 0.22),
  };
  OL.sound = name => {
    if (muted()) return;
    try {
      ctx = ctx || new AudioContext();
      if (ctx.state === 'suspended') ctx.resume();
      SOUNDS[name]();
    } catch { /* no audio on this device: the game is fine without it */ }
  };
  OL.buzz = ms => { if (!muted() && navigator.vibrate) navigator.vibrate(ms); };
})();
