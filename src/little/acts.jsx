import { useEffect, useMemo, useRef, useState } from 'react';
import { plain, talk } from '../engine.js';
import { ding, oops, pop, yay } from '../sound.js';
import { Icon } from '../art.jsx';
import { Html } from '../ui.jsx';
import It, { Shape } from './It.jsx';
import { NUM, mix } from './content.js';
export const speak = (t, pitch = 1.4) => talk(t, 0, pitch);
const Pic = ({ o }) => o.h ? <Html as="span" className="it hh" h={o.h} /> : <It x={o.p} name={o.n} />;
// Every activity calls done(mistakes) once, when the child has finished it
function Tap({ a, done }) {
  const opts = useMemo(() => mix([a.a, ...a.o]), [a]), [bad, setBad] = useState([]), [ok, setOk] = useState(false);
  const hit = o => { if (ok || bad.includes(o)) return; if (o !== a.a) { oops(); speak('Try again!'); return setBad([...bad, o]); } setOk(true); ding(); speak(`Yes! ${plain(a.x || '')}`); setTimeout(() => done(bad.length), 2300); };
  return <>{a.show && <div className="lshow">{a.show.map((s, i) => <It key={i} x={s} />)}{!/\+|−/.test(a.show.join('')) && a.show.length > 2 && <span className="it tx">?</span>}</div>}<div className={'lopts n' + opts.length}>{opts.map((o, i) => <button key={i} aria-label={o.n || undefined} className={(ok && o === a.a ? 'yes ' : '') + (bad.includes(o) ? 'bad' : '')} style={{ animationDelay: i * .1 + 's' }} onClick={() => hit(o)}><Pic o={o} /></button>)}</div></>;
}
function Find({ a, done }) {
  const [got, setGot] = useState([]), miss = useRef(0), n = a.items.filter(i => i.y).length, [bad, setBad] = useState(-1);
  const hit = i => { if (got.includes(i) || got.length === n) return; if (!a.items[i].y) { oops(); miss.current++; setBad(i); return setTimeout(() => setBad(-1), 500); } ding(); const g = [...got, i]; setGot(g); speak(NUM[g.length] + '!'); if (g.length === n) { setTimeout(() => speak('You found them all!'), 500); setTimeout(() => done(miss.current), 2200); } };
  return <><p className="lcount">{got.length} of {n}</p><div className="lfind">{a.items.map((o, i) => <button key={i} aria-label={o.n} className={got.includes(i) ? 'yes' : bad === i ? 'bad' : ''} onClick={() => hit(i)}><Pic o={o} />{got.includes(i) && <span className="tick2"><Icon i="star" /></span>}</button>)}</div></>;
}
function Count({ a, done }) {
  const [got, setGot] = useState([]), big = a.n > 10;
  const hit = i => { if (got.includes(i)) return; pop(); const g = [...got, i]; setGot(g); speak(NUM[g.length]); if (g.length === a.n) { setTimeout(() => { ding(); speak(`${NUM[a.n]}! You counted to ${NUM[a.n]}!`); }, 700); setTimeout(() => done(0), 3000); } };
  return <><p className="lbig">{got.length || ''}</p><div className={'lcnt' + (big ? ' tiny' : a.n > 5 ? ' mid2' : '')}>{Array.from({ length: a.n }, (_, i) => <button key={i} aria-label={`Number ${i + 1} to count`} className={got.includes(i) ? 'yes' : ''} onClick={() => hit(i)}><It x={a.p} />{got.includes(i) && <b>{got.indexOf(i) + 1}</b>}</button>)}</div></>;
}
// The child paints over a letter or number. It is finished when most of the shape is covered.
function Trace({ a, done }) {
  const cv = useRef(), st = useRef({ pts: [], on: false, end: false }), [pc, setPc] = useState(0), S = 320;
  const base = c => { c.clearRect(0, 0, S, S); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${a.ch.length > 1 ? 210 : 280}px Fredoka, Nunito, sans-serif`; c.fillStyle = '#cfe6fa'; c.fillText(a.ch, S / 2, S / 2 + 12); };
  useEffect(() => { let live = true; const go = () => { if (!live) return; const c = cv.current.getContext('2d', { willReadFrequently: true }); base(c); const d = c.getImageData(0, 0, S, S).data, p = []; for (let y = 5; y < S; y += 10) for (let x = 5; x < S; x += 10) if (d[(y * S + x) * 4 + 3] > 120) p.push([x, y, 0]); st.current = { pts: p, on: false, end: false }; setPc(0); }; go(); document.fonts?.ready.then(go); return () => { live = false; }; }, [a]);
  const at = e => { const r = cv.current.getBoundingClientRect(); return [(e.clientX - r.left) * S / r.width, (e.clientY - r.top) * S / r.height]; };
  const paint = ([x, y]) => { const s = st.current; if (s.end) return; const c = cv.current.getContext('2d'), [px, py] = s.last || [x, y]; c.save(); c.globalCompositeOperation = 'source-atop'; c.strokeStyle = '#ff7a59'; c.lineWidth = 44; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(x + .1, y); c.stroke(); c.restore();
    const L = Math.hypot(x - px, y - py), k = Math.max(1, Math.ceil(L / 10)); for (let i = 0; i <= k; i++) { const qx = px + (x - px) * i / k, qy = py + (y - py) * i / k; for (const p of s.pts) if (!p[2] && Math.hypot(p[0] - qx, p[1] - qy) < 25) p[2] = 1; } s.last = [x, y]; const v = s.pts.filter(p => p[2]).length / s.pts.length; setPc(v); if (v > .86) { s.end = true; ding(); speak(`Wow! You made ${a.ch}!`); setTimeout(() => done(0), 2400); } };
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
  const drop = (i, b) => { if (at[i] != null) return; setSel(null); if (a.items[i].b !== b) { oops(); miss.current++; speak('Not there. Try the other one!'); setBad(i); return setTimeout(() => setBad(-1), 500); } ding(); const n = { ...at, [i]: b }; setAt(n); speak(`${a.items[i].n || ''}!`); if (Object.keys(n).length === a.items.length) { setTimeout(() => speak('Well done!'), 600); setTimeout(() => done(miss.current), 2200); } };
  const { bind, style } = useDrag(drop);
  return <><div className="lbins">{a.bins.map((b, j) => <button key={j} data-bin={j} aria-label={`Box: ${b.n}`} onClick={() => sel != null && drop(sel, j)}><Pic o={b} /><span>{a.items.map((o, i) => at[i] === j && <Pic key={i} o={o} />)}</span></button>)}</div><div className="ldrag">{a.items.map((o, i) => at[i] == null && <button key={i} aria-label={o.n} aria-pressed={sel === i} className={(sel === i ? 'sel ' : '') + (bad === i ? 'bad' : '')} style={style(i)} {...bind(i)} onClick={() => { pop(); setSel(sel === i ? null : i); }}><Pic o={o} /></button>)}</div></>;
}
// Fill in the missing letters
function Spell({ a, done }) {
  const w = a.word, blanks = useMemo(() => mix([...w].map((_, i) => i)).slice(0, Math.min(3, Math.max(2, w.length - 1))).sort((x, y) => x - y), [w]), tiles = useMemo(() => mix([...blanks.map(i => w[i]), ...mix([...'ABDEGLMNORST'].filter(c => !w.includes(c))).slice(0, 6 - blanks.length)]), [w, blanks]), [n, setN] = useState(0), [used, setUsed] = useState([]), [bad, setBad] = useState(-1), miss = useRef(0);
  const hit = (c, i) => { if (n >= blanks.length || used.includes(i)) return; if (c !== w[blanks[n]]) { oops(); miss.current++; setBad(i); return setTimeout(() => setBad(-1), 600); } ding(); setUsed([...used, i]); setN(n + 1); speak(c); if (n + 1 === blanks.length) { setTimeout(() => speak(`${w.toLowerCase()}! You did it!`), 600); setTimeout(() => done(miss.current), 2600); } };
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
function Draw({ a, done }) { return <><Pad guide={a.guide} small /><button className="lgo" onClick={() => { yay(); speak('Beautiful!'); setTimeout(() => done(0), 1300); }}><Icon i="check" />I am done</button></>; }
const ACT = { tap: Tap, find: Find, count: Count, trace: Trace, sort: Sort, spell: Spell, draw: Draw };
export function Act({ a, done }) { const X = ACT[a.k], once = useRef(false); return <X a={a} done={m => { if (!once.current) { once.current = true; done(m); } }} />; }
export const askOf = a => a.ask || plain(a.askH || '');
