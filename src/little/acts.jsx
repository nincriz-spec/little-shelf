import { useEffect, useMemo, useRef, useState } from 'react';
import { plain } from '../engine.js';
import { after, again, praise, say } from '../voice.js';
import { chomp, ding, oops, pop, sparkle, whoosh, yay } from '../sound.js';
import { Animal } from './friends.jsx';
import { burst, streakUp, streakOff } from './fx.js';
import { Icon } from '../art.jsx';
import { Html } from '../ui.jsx';
import It, { Shape } from './It.jsx';
import { NUM, mix } from './content.js';
export const speak = say;
const Pic = ({ o }) => o.h ? <Html as="span" className="it hh" h={o.h} /> : <It x={o.p} name={o.n} />;
// Every activity calls done(mistakes) once, when the child has finished it
const Rocket = () => <svg viewBox="0 0 70 110" aria-hidden="true"><path className="flame" d="M23 84q12 34 24 0z" fill="#ff9f1c" /><path d="M35 2q24 26 20 66l-6 18H21l-6-18Q11 28 35 2z" fill="#fff" /><path d="M35 2q15 16 19 36H16Q20 18 35 2z" fill="#ff6b5e" /><circle cx="35" cy="52" r="11" fill="#5ec3f7" stroke="#2a4b8d" strokeWidth="4" /><path d="M15 62L3 86l17-4zM55 62l12 24-17-4z" fill="#ff6b5e" /></svg>;
const Sky = () => <span className="skst" aria-hidden="true">{[...Array(14)].map((_, i) => <i key={i} style={{ left: i * 37 % 97 + '%', top: i * 53 % 92 + '%', animationDelay: i % 5 * .4 + 's' }} />)}</span>;
const Sea = () => <span className="skst sea" aria-hidden="true"><span className="fsh"><It x="@fish" /></span>{[...Array(8)].map((_, i) => <i key={i} style={{ left: 6 + i * 12 + '%', animationDelay: i * .5 + 's' }} />)}</span>;
// Moves one thing to another, such as an apple into a hungry mouth
function fly(from, to, stay) { const t = typeof to === 'string' ? document.querySelector(to) : to; if (!from || !t) return; const a = from.getBoundingClientRect(), b = t.getBoundingClientRect(); from.animate([{ transform: 'none' }, { transform: `translate(${b.x + b.width / 2 - a.x - a.width / 2}px,${b.y + b.height * .35 - a.y - a.height / 2}px) scale(${stay ? .8 : .15})`, opacity: stay ? 1 : .2 }], { duration: 420, easing: 'ease-in', fill: 'forwards' }); }
function Tap({ a, done }) {
  const opts = useMemo(() => mix([a.a, ...a.o]), [a]), [bad, setBad] = useState([]), [ok, setOk] = useState(false);
  const sk = opts.some(o => o.h) ? 'cards' : a.skin || 'cards', who = a.pal || 'frog';
  const hit = (o, e) => { if (ok || bad.includes(o)) return; const b = e.currentTarget; if (o !== a.a) { oops(); streakOff(); speak(again()); return setBad([...bad, o]); } setOk(true); burst(b); const line = !bad.length && streakUp(); if (sk === 'feed') { fly(b, '.skpal'); setTimeout(chomp, 380); } else if (sk === 'rocket') { whoosh(); fly(document.querySelector('.skrocket'), b, 1); setTimeout(sparkle, 450); } else if (sk === 'balloon' || sk === 'bubble') { pop(); setTimeout(ding, 90); } else ding(); speak(line || (sk === 'feed' ? 'Yum, yum! Thank you!' : praise()), plain(a.x || '')); after(700, () => done(bad.length)); };
  if (sk === 'quiz') return <>{a.show && <div className="lshow">{a.show.map((s, i) => <It key={i} x={s} />)}{/comes next/.test(a.ask || '') && a.show.length > 2 && <span className="it tx">?</span>}</div>}<div className={`qopts n${opts.length}${ok ? ' won' : ''}`}>{opts.map((o, i) => { const nm = o.p && o.p[0] !== '=' && !/^(this one|the same)?$/.test(o.n || ''); return <button key={i} aria-label={o.n || undefined} className={(ok && o === a.a ? 'yes ' : '') + (bad.includes(o) ? 'bad' : '')} style={{ animationDelay: i * .07 + 's' }} onClick={e => hit(o, e)}><span className="skin"><Pic o={o} /></span>{nm && <b aria-hidden="true">{o.n[0].toUpperCase() + o.n.slice(1)}</b>}</button>; })}</div><button className="qnext" disabled={!ok} onClick={() => done(bad.length)}>Next</button></>;
  return <>{a.show && <div className="lshow">{a.show.map((s, i) => <It key={i} x={s} />)}{/comes next/.test(a.ask || '') && a.show.length > 2 && <span className="it tx">?</span>}</div>}<div className={`sk sk-${sk}${ok ? ' won' : ''}`}>{sk === 'rocket' && <Sky />}{sk === 'bubble' && <Sea />}<div className={'lopts n' + opts.length}>{opts.map((o, i) => <button key={i} aria-label={o.n || undefined} className={(ok && o === a.a ? 'yes ' : '') + (bad.includes(o) ? 'bad' : '')} style={{ '--i': i, animationDelay: i * .07 + 's' }} onClick={e => hit(o, e)}>{sk === 'peek' && <span className="pkw"><Animal k={['rabbit', 'duck', 'mouse'][i % 3]} talk={ok && o === a.a} /></span>}<span className="skin"><Pic o={o} /></span></button>)}</div>{sk === 'feed' && <div className={'skpal' + (ok ? ' yum' : '')}><Animal k={who} dress talk /><b>{ok ? 'Yum!' : "I'm hungry!"}</b></div>}{sk === 'rocket' && <div className="skrocket"><Rocket /></div>}</div></>;
}
function Find({ a, done }) {
  const [got, setGot] = useState([]), miss = useRef(0), n = a.items.filter(i => i.y).length, [bad, setBad] = useState(-1);
  const hit = (i, e) => { if (got.includes(i) || got.length === n) return; if (!a.items[i].y) { oops(); miss.current++; speak(again()); setBad(i); return setTimeout(() => setBad(-1), 500); } ding(); burst(e.currentTarget); const g = [...got, i]; setGot(g); speak(NUM[g.length] + '!', g.length === n && 'You found them all! Good job!'); if (g.length === n) after(600, () => done(miss.current)); };
  return <><p className="lcount">{got.length} of {n}</p><div className="lfind">{a.items.map((o, i) => <button key={i} aria-label={o.n} className={got.includes(i) ? 'yes' : bad === i ? 'bad' : ''} onClick={e => hit(i, e)}><Pic o={o} />{got.includes(i) && <span className="tick2"><Icon i="star" /></span>}</button>)}</div></>;
}
function Count({ a, done }) {
  const [got, setGot] = useState([]), big = a.n > 10;
  const hit = i => { if (got.includes(i)) return; pop(); const g = [...got, i]; setGot(g); speak(NUM[g.length] + '!', g.length === a.n && `You counted to ${NUM[a.n]}! I'm so proud of you!`); if (g.length === a.n) { setTimeout(ding, 300); after(600, () => done(0)); } };
  return <><p className="lbig">{got.length || ''}</p><div className={'lcnt' + (big ? ' tiny' : a.n > 5 ? ' mid2' : '')}>{Array.from({ length: a.n }, (_, i) => <button key={i} aria-label={`Number ${i + 1} to count`} className={got.includes(i) ? 'yes' : ''} onClick={() => hit(i)}><It x={a.p} />{got.includes(i) && <b>{got.indexOf(i) + 1}</b>}</button>)}</div></>;
}
// The child paints over a letter or number. It is finished when most of the shape is covered.
function Trace({ a, done }) {
  const cv = useRef(), st = useRef({ pts: [], on: false, end: false }), [pc, setPc] = useState(0), S = 320;
  const base = c => { c.clearRect(0, 0, S, S); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${a.ch.length > 1 ? 210 : 280}px Fredoka, Nunito, sans-serif`; c.fillStyle = '#cfe6fa'; c.fillText(a.ch, S / 2, S / 2 + 12); };
  useEffect(() => { let live = true; const go = () => { if (!live) return; const c = cv.current.getContext('2d', { willReadFrequently: true }); base(c); const d = c.getImageData(0, 0, S, S).data, p = []; for (let y = 5; y < S; y += 10) for (let x = 5; x < S; x += 10) if (d[(y * S + x) * 4 + 3] > 120) p.push([x, y, 0]); st.current = { pts: p, on: false, end: false }; setPc(0); }; go(); document.fonts?.ready.then(go); return () => { live = false; }; }, [a]);
  const at = e => { const r = cv.current.getBoundingClientRect(); return [(e.clientX - r.left) * S / r.width, (e.clientY - r.top) * S / r.height]; };
  const paint = ([x, y]) => { const s = st.current; if (s.end) return; const c = cv.current.getContext('2d'), [px, py] = s.last || [x, y]; c.save(); c.globalCompositeOperation = 'source-atop'; c.strokeStyle = '#ff7a59'; c.lineWidth = 44; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(x + .1, y); c.stroke(); c.restore();
    const L = Math.hypot(x - px, y - py), k = Math.max(1, Math.ceil(L / 10)); for (let i = 0; i <= k; i++) { const qx = px + (x - px) * i / k, qy = py + (y - py) * i / k; for (const p of s.pts) if (!p[2] && Math.hypot(p[0] - qx, p[1] - qy) < 25) p[2] = 1; } s.last = [x, y]; const v = s.pts.filter(p => p[2]).length / s.pts.length; setPc(v); if (v > .86) { s.end = true; ding(); speak(`Wow! You made ${a.ch.toUpperCase()}! Beautiful!`); after(700, () => done(0)); } };
  return <><div className="ltrace"><canvas ref={cv} width={S} height={S} role="img" aria-label={a.ask} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); st.current.on = true; st.current.last = null; paint(at(e)); }} onPointerMove={e => st.current.on && paint(at(e))} onPointerUp={() => { st.current.on = false; }} onPointerCancel={() => { st.current.on = false; }} /></div><div className="lmeter"><i style={{ width: Math.min(100, pc / .86 * 100) + '%' }} /></div></>;
}
// Drag with a finger, or tap a picture and then tap its box
export function useDrag(drop) {
  const [d, setD] = useState(null), s = useRef(null);
  const bind = i => ({ onPointerDown: e => { e.currentTarget.setPointerCapture(e.pointerId); s.current = { i, x: e.clientX, y: e.clientY, mv: false }; setD({ i, dx: 0, dy: 0 }); }, onPointerMove: e => { const c = s.current; if (!c || c.i !== i) return; const dx = e.clientX - c.x, dy = e.clientY - c.y; if (Math.hypot(dx, dy) > 8) c.mv = true; setD({ i, dx, dy }); },
    onPointerUp: e => { const c = s.current; s.current = null; setD(null); if (!c || !c.mv) return; const el = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.closest?.('[data-bin]')); if (el) drop(i, +el.closest('[data-bin]').dataset.bin); }, onPointerCancel: () => { s.current = null; setD(null); } });
  return { bind, style: i => d?.i === i ? { transform: `translate(${d.dx}px,${d.dy}px) scale(1.08)`, zIndex: 5, transition: 'none', pointerEvents: 'none' } : undefined };
}
function Sort({ a, done }) {
  const [at, setAt] = useState({}), [sel, setSel] = useState(null), [bad, setBad] = useState(-1), miss = useRef(0);
  const drop = (i, b) => { if (at[i] != null) return; setSel(null); if (a.items[i].b !== b) { oops(); miss.current++; speak(again()); setBad(i); return setTimeout(() => setBad(-1), 500); } ding(); const n = { ...at, [i]: b }; setAt(n); const all = Object.keys(n).length === a.items.length; speak(`${a.items[i].n}!`, all && praise()); if (all) after(600, () => done(miss.current)); };
  const { bind, style } = useDrag(drop);
  return <><div className="lbins">{a.bins.map((b, j) => <button key={j} data-bin={j} aria-label={`Box: ${b.n}`} onClick={() => sel != null && drop(sel, j)}><Pic o={b} /><span>{a.items.map((o, i) => at[i] === j && <Pic key={i} o={o} />)}</span></button>)}</div><div className="ldrag">{a.items.map((o, i) => at[i] == null && <button key={i} aria-label={o.n} aria-pressed={sel === i} className={(sel === i ? 'sel ' : '') + (bad === i ? 'bad' : '')} style={style(i)} {...bind(i)} onClick={() => { pop(); setSel(sel === i ? null : i); }}><Pic o={o} /></button>)}</div></>;
}
// Fill in the missing letters
function Spell({ a, done }) {
  const w = a.word, blanks = useMemo(() => mix([...w].map((_, i) => i)).slice(0, Math.min(3, Math.max(2, w.length - 1))).sort((x, y) => x - y), [w]), tiles = useMemo(() => mix([...blanks.map(i => w[i]), ...mix([...'ABDEGLMNORST'].filter(c => !w.includes(c))).slice(0, 6 - blanks.length)]), [w, blanks]), [n, setN] = useState(0), [used, setUsed] = useState([]), [bad, setBad] = useState(-1), miss = useRef(0);
  const hit = (c, i) => { if (n >= blanks.length || used.includes(i)) return; if (c !== w[blanks[n]]) { oops(); miss.current++; speak(again()); setBad(i); return setTimeout(() => setBad(-1), 600); } ding(); setUsed([...used, i]); setN(n + 1); const all = n + 1 === blanks.length; speak(c, all && `${w.toLowerCase()}!`, all && praise()); if (all) after(600, () => done(miss.current)); };
  return <><div className="lpic"><It x={a.pic} /></div><div className="lword" aria-label="The word">{[...w].map((c, i) => { const b = blanks.indexOf(i); return <span key={i} className={b < 0 || b < n ? '' : b === n ? 'now' : 'emp'}>{b < 0 || b < n ? c : ''}</span>; })}</div><div className="ltiles">{tiles.map((c, i) => <button key={i} className={used.includes(i) ? 'yes' : bad === i ? 'bad' : ''} onClick={() => hit(c, i)}>{c}</button>)}</div></>;
}
export const PENS = ['#e23b32', '#f78a1e', '#ffcf26', '#39a852', '#2b7de0', '#8e4fd1', '#f57fb0', '#8a5a35', '#2b2b35'];
export function Pad({ guide, small }) {
  const cv = useRef(), d = useRef({}), [pen, setPen] = useState(PENS[4]), [wide, setWide] = useState(16), undo = useRef([]), W = 640, H = small ? 480 : 560, c = () => cv.current.getContext('2d', { willReadFrequently: true });
  const at = e => { const r = cv.current.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const line = p => { const x = c(), l = d.current.last || p; x.strokeStyle = pen; x.globalCompositeOperation = pen === 'rub' ? 'destination-out' : 'source-over'; x.lineWidth = pen === 'rub' ? 44 : wide; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(...l); x.lineTo(p[0] + .1, p[1]); x.stroke(); d.current.last = p; };
  return <div className="lpad"><div className="lpaper" style={{ aspectRatio: `${W}/${H}` }}>{guide && <span className="lguide"><Shape s={guide} line /></span>}<canvas ref={cv} width={W} height={H} aria-label="Drawing paper" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); undo.current = [...undo.current, c().getImageData(0, 0, W, H)].slice(-8); d.current = { on: true, last: null }; line(at(e)); }} onPointerMove={e => d.current.on && line(at(e))} onPointerUp={() => { d.current.on = false; }} onPointerCancel={() => { d.current.on = false; }} /></div>
    <div className="lpens">{PENS.map(p => <button key={p} style={{ '--p': p }} aria-label={'Color ' + p} aria-pressed={pen === p} onClick={() => { pop(); setPen(p); }} />)}</div><div className="ltools"><button aria-pressed={pen === 'rub'} onClick={() => setPen('rub')}>Eraser</button><button onClick={() => setWide(wide === 16 ? 34 : wide === 34 ? 8 : 16)}><i style={{ width: wide * .7, height: wide * .7 }} />Size</button><button onClick={() => { const u = undo.current.pop(); if (u) c().putImageData(u, 0, 0); }}><Icon i="again" />Undo</button></div></div>;
}
function Draw({ a, done }) { return <><Pad guide={a.guide} small /><button className="lgo" onClick={() => { yay(); speak('What a beautiful drawing! I love it!'); after(1300, () => done(0)); }}><Icon i="check" />I am done</button></>; }
const ACT = { tap: Tap, find: Find, count: Count, trace: Trace, sort: Sort, spell: Spell, draw: Draw };
export function Act({ a, done }) { const X = ACT[a.k], once = useRef(false); return <X a={a} done={m => { if (!once.current) { once.current = true; done(m); } }} />; }
export const askOf = a => a.ask || plain(a.askH || '');
