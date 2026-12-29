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
  // A puff of noise: wind, waves, bangs and slamming doors, by how it is filtered.
  function noise(at, length, from, to, volume = 0.2, type = 'lowpass') {
    const t = ctx.currentTime + at;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = type;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(t);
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
    // for the cutscenes
    boom: () => { noise(0, 0.9, 900, 60, 0.4); tone(90, 0, 0.7, 'sine', 0.25, -60); },
    thud: () => { noise(0, 0.18, 400, 80, 0.35); tone(80, 0, 0.2, 'sine', 0.25, -40); },
    slam: () => { noise(0, 0.3, 3000, 200, 0.25); [220, 331, 467].forEach(f => tone(f, 0, 0.7, 'square', 0.03)); },
    whoosh: () => noise(0, 0.45, 400, 3200, 0.18, 'bandpass'),
    splash: () => { noise(0, 0.6, 5000, 500, 0.2); [500, 700, 420].forEach((f, i) => tone(f, 0.25 + i * 0.12, 0.08, 'sine', 0.06, 300)); },
    squeak: () => tone(900, 0, 0.3, 'sine', 0.09, 900),
    ding: () => { tone(1320, 0, 0.7, 'sine', 0.1); tone(1980, 0, 0.5, 'sine', 0.04); },
    tick: () => tone(1100, 0, 0.03, 'square', 0.04),
    click: () => noise(0, 0.05, 4000, 1500, 0.2, 'highpass'),
    siren: () => [0, 1, 2, 3].forEach(i => tone(i % 2 ? 520 : 700, i * 0.28, 0.27, 'triangle', 0.07)),
    cry: () => [0, 1].forEach(i => tone(620, i * 0.42, 0.36, 'sawtooth', 0.045, -220)),
    rewind: () => { for (let i = 0; i < 9; i++) tone(300 + i * 90, i * 0.07, 0.06, 'square', 0.03, 200); noise(0, 0.9, 600, 5000, 0.08, 'bandpass'); },
    bells: () => [784, 659, 523, 784, 659, 523].forEach((f, i) => tone(f, i * 0.2, 0.9, 'sine', 0.08)),
    drum: () => [0, 0.16, 0.32, 0.64].forEach(t => { tone(130, t, 0.18, 'sine', 0.2, -60); noise(t, 0.08, 800, 200, 0.12); }),
    buzz: () => { for (let i = 0; i < 6; i++) tone(170 + (i % 2) * 25, i * 0.12, 0.13, 'sawtooth', 0.04); },
    roar: () => { noise(0, 0.9, 700, 120, 0.3); tone(110, 0, 0.9, 'sawtooth', 0.1, -50); },
    sad: () => [440, 392, 330].forEach((f, i) => tone(f, i * 0.45, 0.9, 'sine', 0.07)),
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
