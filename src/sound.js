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
