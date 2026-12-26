import { AGES } from './data/lessons.js';
import './data/reviewer.js';
import './data/school.js';
import './data/why.js';
import { toonOf } from './data/toons.js';
import { niceVoice, quiet } from './voice.js';
export { toonOf };
export { AGES };
export const DAY = 864e5;
export const LOOK = ['tots', 'kids', 'kids', 'big', 'teen', 'teen', 'pro', 'pro'];
export const COLORS = ['#d3401f', '#1f5fbf', '#26703a', '#6636b8', '#a3470f', '#0b6670'];
// Same pace as the 2026 exam: Professional 150 items in 190 minutes, Subprofessional 145 in 160
export const MOCK_MIN = { 6: 44, 7: 51 };
export const peso = n => '₱' + n.toLocaleString('en-PH');
export const short = g => g.n.replace('Civil Service: ', '');
export const date = t => new Date(t).toLocaleDateString('en-PH', { day: 'numeric', month: 'long', year: 'numeric' });
export const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const key = (a, s, c) => `${a}-${s}-${c}`;
export const passed = (P, k) => (P.best[k] || 0) >= AGES[+k[0]].need;
export const count = (P, a, s) => AGES[a].sub[s].ch.filter((_, c) => passed(P, key(a, s, c))).length;
export const full = (P, a) => AGES[a].sub.every((s, i) => count(P, a, i) === s.ch.length);
export const total = P => Object.keys(P.best).filter(k => passed(P, k)).length;
export function nextUp(P, a) {
  let b = null;
  AGES[a].sub.forEach((s, i) => { const c = s.ch.findIndex((_, j) => !passed(P, key(a, i, j))), d = count(P, a, i); if (c >= 0 && (!b || d < b.d)) b = { s: i, c, d }; });
  return b;
}
// Questions come as arrays, text lines or makers of fresh number questions
const norm = q => Array.isArray(q) ? { q: q[0], a: q[1], o: q.slice(2), x: q.x } : typeof q === 'string' ? (p => ({ q: p[0], a: p[1], o: p.slice(2, 5), x: p[5] }))(q.split('|')) : q;
export function draw(ch, n) {
  if (!ch.g) return mix(ch.q).slice(0, n).map(norm);
  const out = [], seen = new Set(), g = mix(ch.g);
  for (let i = 0; out.length < n && i < 400; i++) { const it = g[i % g.length](); if (!seen.has(it.q)) { seen.add(it.q); out.push(it); } }
  return out;
}
export function makeMock(a) {
  const items = [];
  AGES[a].sub.forEach((s, si) => {
    const pool = s.ch.flatMap(ch => draw(ch, ch.g ? 5 : 4)), seen = new Set(), got = [];
    for (const it of mix(pool)) if (got.length < 10 && !seen.has(it.q)) { seen.add(it.q); got.push({ ...it, s: si, op: mix([it.a, ...it.o]), p: null }); }
    items.push(...got);
  });
  return { a, items: mix(items), i: 0, end: Date.now() + MOCK_MIN[a] * 6e4, left: 0 };
}
export const blank = () => ({ at: null, best: {}, tries: {}, left: 0, wrong: [], mocks: [], xp: 0, days: {} });
export function addMiss(P, a, it) { if (a < 2 || P.wrong.some(w => w.a === a && w.it.q === it.q)) return; P.wrong.push({ a, it }); if (P.wrong.length > 50) P.wrong.shift(); }
export function dropMiss(P, a, it) { P.wrong = P.wrong.filter(w => !(w.a === a && w.it.q === it.q)); }
// ---- Voice ----
export const canTalk = 'speechSynthesis' in window;
export const hush = () => { quiet(); if (canTalk) speechSynthesis.cancel(); };
export function talk(t, a = 7, pitch = 1) { if (!canTalk) return; hush(); const u = new SpeechSynthesisUtterance(t); const v = niceVoice(); if (v) u.voice = v; u.lang = 'en-US'; u.pitch = Math.max(.9, Math.min(1.25, pitch)); u.rate = a < 2 ? .8 : .95; speechSynthesis.speak(u); }
export function plain(h) { const d = new DOMParser().parseFromString(h, 'text/html'); d.querySelectorAll('.em,[hidden]').forEach(x => x.remove()); return d.body.textContent.replace(/\s+/g, ' ').trim(); }
// ---- Lesson video: pictures and lines, one scene at a time ----
const slide = t => `<div class="slide">${t}</div>`;
export const scenes = x => x.v || [...x.s.map((p, i) => [i ? slide(p[0]) : x.f, p[1]]), ...(x.ex || []).flatMap(e => [[slide('Example'), e[0]], ...e[1].map((t, i) => [slide('Step ' + (i + 1)), t]), [slide(e[2]), `The answer is ${e[2]}.`]])];

// ---- Points and daily streak. One point for each right answer, and a goal of 20 a day ----
export const GOAL = 20;
export const dayKey = (t = Date.now()) => new Date(t).toLocaleDateString('en-CA');
export function earn(P, n) { if (!n) return; P.xp = (P.xp || 0) + n; const k = dayKey(); P.days = { ...(P.days || {}), [k]: ((P.days || {})[k] || 0) + n }; const all = Object.keys(P.days).sort(); if (all.length > 400) delete P.days[all[0]]; }
export const today = P => (P.days || {})[dayKey()] || 0;
export function streak(P) { const D = P.days || {}; let n = 0, d = new Date(); if (!D[dayKey(d)]) d.setDate(d.getDate() - 1); while (D[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
