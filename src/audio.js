'use strict';
/* صداها با WebAudio ساخته می‌شوند؛ هیچ فایل صوتی لازم نیست */
const Sound = (() => {
  let ac = null, master = null, noiseBuf = null, muted = !Save.sound;
  const last = {};
  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0.35; master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function env(vol, dur) {
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    g.connect(master); return g;
  }
  function noise(dur, vol, f0, f1) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.setValueAtTime(f0, ac.currentTime);
    f.frequency.exponentialRampToValueAtTime(f1, ac.currentTime + dur);
    s.connect(f); f.connect(env(vol, dur));
    s.start(0, Math.random() * 0.4); s.stop(ac.currentTime + dur);
  }
  function tone(type, f0, f1, dur, vol, delay = 0) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
  }
  const fx = {
    shoot: () => { noise(0.09, 0.5, 4000, 300); tone('square', 220, 60, 0.07, 0.25); },
    shotgun: () => noise(0.22, 0.9, 3000, 120),
    flame: () => noise(0.12, 0.25, 1200, 500),
    rocket: () => noise(0.35, 0.5, 600, 2500),
    enemyShot: () => noise(0.08, 0.25, 2500, 300),
    boom: () => { noise(0.7, 1.2, 1500, 40); tone('sine', 110, 28, 0.5, 0.8); },
    dig: () => noise(0.07, 0.3, 900, 200),
    hit: () => noise(0.06, 0.35, 1800, 400),
    jump: () => tone('square', 180, 380, 0.09, 0.12),
    knife: () => noise(0.08, 0.3, 6000, 2000),
    alert: () => tone('square', 700, 900, 0.1, 0.15),
    rescue: () => [523, 659, 784, 1046].forEach((f, i) => tone('square', f, f, 0.12, 0.2, i * 0.08)),
    flag: () => [392, 523, 659].forEach((f, i) => tone('triangle', f, f, 0.18, 0.35, i * 0.1)),
    die: () => tone('sawtooth', 400, 50, 0.45, 0.3),
    win: () => [523, 523, 523, 659, 784, 659, 784, 1046].forEach((f, i) => tone('square', f, f, 0.2, 0.2, i * 0.16)),
    hiss: () => noise(0.5, 0.3, 7000, 3000),
  };
  return {
    unlock,
    play(name) {
      if (!ac || muted || ac.state !== 'running') return;
      const t = ac.currentTime;
      if (last[name] && t - last[name] < 0.04) return;
      last[name] = t; fx[name] && fx[name]();
    },
    toggle() {
      muted = !muted; Save.setSound(!muted);
      if (!muted) unlock();
      return muted;
    },
    get muted() { return muted; },
  };
})();
