// Small sounds and a soft tune, made in the browser
let ctx, tune = 0;
const ac = () => { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch { return null; } };
function note(f, at, len, vol, type = 'sine') { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .05); }
export const ding = () => { note(660, 0, .18, .12); note(990, .1, .3, .12); };
export const oops = () => { note(260, 0, .2, .09, 'triangle'); note(210, .13, .25, .09, 'triangle'); };
export const pop = () => note(520, 0, .09, .1, 'triangle');
export const yay = () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .11, .35, .11));
export const alertSound = () => { note(880, 0, .25, .16); note(1175, .2, .4, .16); };
const SONG = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 880, 784, 659, 587];
export function music(on) { clearInterval(tune); tune = 0; if (!on || !ac()) return; let i = 0; const f = () => { note(SONG[i % 16], 0, .5, .018); if (i % 4 === 0) note(SONG[i % 16] / 2, 0, 1.2, .022, 'triangle'); i++; }; f(); tune = setInterval(f, 420); }

// Party sounds
function noise(at, len, vol, hz) { const c = ac(); if (!c) return; const b = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate), d = b.getChannelData(0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = .8; g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + at); }
export const clap = (sec = 2) => { for (let i = 0; i < sec * 26; i++) noise(Math.random() * sec, .06, .1 + Math.random() * .08, 1000 + Math.random() * 1400); };
export const fanfare = () => { [[523, 0, .16], [523, .16, .16], [523, .32, .16], [659, .48, .3], [784, .8, .3], [1047, 1.1, .8]].forEach(([f, t, l]) => { note(f, t, l + .12, .09, 'triangle'); note(f * 1.5, t, l + .1, .035); }); };
export const sparkle = () => [1319, 1568, 2093, 2637].forEach((f, i) => note(f, i * .06, .25, .05));
export const boing = () => { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(620, t + .16); o.frequency.exponentialRampToValueAtTime(330, t + .34); g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.0001, t + .4); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .42); };
export const party = () => { fanfare(); clap(2.4); [.1, .45, .9].forEach(t => noise(t, .14, .22, 700)); setTimeout(sparkle, 1300); };

// A happy tune to dance to. Returns a function that stops it
export function danceTune(sec = 10) { const c = ac(); if (!c) return () => {}; const out = c.createGain(), t0 = c.currentTime + .05, b = .25; out.gain.value = .9; out.connect(c.destination);
  const n = (f, at, len, vol, type) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(vol, t0 + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + len); o.connect(g).connect(out); o.start(t0 + at); o.stop(t0 + at + len + .02); };
  const mel = [523, 659, 784, 659, 880, 784, 659, 0, 587, 698, 880, 698, 784, 659, 523, 0], bass = [131, 131, 175, 196];
  for (let i = 0; i * b < sec; i++) { if (mel[i % 16]) n(mel[i % 16], i * b, .22, .07, 'triangle'); if (i % 2 === 0) n(bass[(i >> 2) % 4], i * b, .2, .1, 'square'); if (i % 2) n(1800, i * b, .04, .025, 'square'); if (i % 4 === 0) n(70, i * b, .16, .22, 'sine'); }
  return () => { out.gain.setTargetAtTime(0, c.currentTime, .05); }; }
export const drum = i => { const c = ac(); if (!c) return; note([392, 523, 659, 784, 880][i % 5], 0, .18, .09, 'square'); noise(0, .08, .2, 300); };
export const chomp = () => [0, .16, .32].forEach(t => noise(t, .07, .28, 500));
export const whoosh = () => noise(0, .5, .2, 900);
