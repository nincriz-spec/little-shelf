import { useEffect, useRef, useState } from 'react';
import { boing, danceTune, drum, pop, sparkle } from '../sound.js';
import { Icon } from '../art.jsx';
import { useApp } from '../ui.jsx';
import { Animal } from './friends.jsx';
import It from './It.jsx';
import { speak } from './acts.jsx';
import { spray } from './fx.js';
import { PALS, meet } from './pals.js';
export const LETDANCE = "Let's dance! Clap your hands and jump!", PARKHI = "Welcome to your park! Put your friends and stickers anywhere you like.", OPEN = 'You have a present! Tap to open it!', NEWPAL = 'A new friend is waiting in your park!';
// A short dance between practice and quiz
export function Dance({ p, next }) {
  const kinds = [PALS[p].k, ...['bunny', 'panda', 'frog'].filter(k => k !== PALS[p].k)].slice(0, 3), [n, setN] = useState(0), end = useRef(next); end.current = next;
  useEffect(() => { speak(LETDANCE); const stop = danceTune(11), t = setTimeout(() => end.current(), 11200); return () => { stop(); clearTimeout(t); }; }, []);
  const hit = (e, i) => { drum(i + n); setN(n + 1); spray(e.clientX || 200, e.clientY || 300, 10, 80); e.currentTarget.animate([{ transform: 'none' }, { transform: 'translateY(-46px) rotate(' + (i % 2 ? 20 : -20) + 'deg)' }, { transform: 'none' }], { duration: 380 }); };
  return <div className="ldance"><h1 className="lask">Dance time!</h1><div className="dfloor"><span className="dball" aria-hidden="true" />{kinds.map((k, i) => <button key={k} aria-label="Tap to make music" style={{ '--i': i }} onClick={e => hit(e, i)}><Animal k={k} dress talk /></button>)}</div><p className="lcount">{n ? `${n} beat${n === 1 ? '' : 's'}!` : 'Tap the friends to make music'}</p><button className="lgo" onClick={next}>I'm ready!<Icon i="next" /></button></div>;
}
// The present after a lesson, with the new sticker inside
export function Present({ pic, onOpen }) {
  const [o, setO] = useState(false), open = e => { if (o) return; setO(true); pop(); sparkle(); const r = e.currentTarget.getBoundingClientRect(); spray(r.x + r.width / 2, r.y + r.height / 2, 28, 190); onOpen?.(); };
  return o ? <div className="lsticker"><It x={pic} /></div> : <button className="lgift" aria-label="Open your present" onClick={open}><svg viewBox="0 0 140 140" aria-hidden="true"><rect x="18" y="60" width="104" height="70" rx="12" fill="#f36ca4" /><rect x="60" y="60" width="20" height="70" fill="#ffd23f" /><rect x="10" y="42" width="120" height="28" rx="9" fill="#ff8fc0" /><rect x="60" y="42" width="20" height="28" fill="#ffe27a" /><path d="M70 42Q36 4 26 24t44 18zM70 42q34-38 44-18T70 42z" fill="#ffd23f" stroke="#e0a400" strokeWidth="3" /></svg><b>Tap me!</b></button>;
}
// ---- My Park: children place their friends and stickers and play with them ----
const PK = Object.keys(PALS), friendsFor = done => PK.slice(0, Math.min(PK.length, 3 + done));
export const newPal = (before, now) => { const a = friendsFor(before).length, b = friendsFor(now).length; return b > a ? PK[b - 1] : null; };
export function Park({ stickers, done }) {
  const { P, change } = useApp(), box = useRef(), [night, setNight] = useState(false), [d, setD] = useState(null), items = P.park || [], drag = useRef(null), have = [...friendsFor(done).map(p => 'pal:' + p), ...stickers];
  const save = f => change(q => { q.park = f(q.park || []).slice(-40); }), spot = e => { const r = box.current.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; }, inside = ([x, y]) => x > 0 && x < 100 && y > 0 && y < 100, clamp = ([x, y]) => [Math.round(Math.max(7, Math.min(93, x)) * 10) / 10, Math.round(Math.max(14, Math.min(92, y)) * 10) / 10];
  const Pic = ({ v }) => v.startsWith('pal:') ? <span className="it an"><Animal k={PALS[v.slice(4)].k} dress /></span> : <It x={v} />;
  const poke = (v, el) => { boing(); el.animate([{ transform: 'none' }, { transform: 'translateY(-38px) rotate(-12deg) scale(1.1)' }, { transform: 'translateY(0) rotate(10deg)' }, { transform: 'none' }], { duration: 560 }); if (v.startsWith('pal:')) speak(meet[PK.indexOf(v.slice(4))]); else sparkle(); };
  const bind = (v, i) => ({ onPointerDown: e => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { v, i, x: e.clientX, y: e.clientY, mv: false }; }, onPointerMove: e => { const c = drag.current; if (!c || c.v !== v || c.i !== i) return; if (!c.mv && i == null && Math.abs(e.clientX - c.x) > Math.abs(e.clientY - c.y) * 1.5 && Math.abs(e.clientX - c.x) > 10) { drag.current = null; return; } if (Math.hypot(e.clientX - c.x, e.clientY - c.y) > 8) c.mv = true; if (c.mv) setD({ v, i, x: e.clientX, y: e.clientY }); },
    onPointerUp: e => { const c = drag.current; drag.current = null; setD(null); if (!c) return; const s = spot(e); if (!c.mv) { if (i == null) { pop(); const at = clamp([18 + Math.random() * 64, 45 + Math.random() * 42]); save(l => [...l, [v, ...at]]); } else poke(v, e.currentTarget); return; } if (inside(s)) { pop(); spray(e.clientX, e.clientY, 8, 50); save(l => i == null ? [...l, [v, ...clamp(s)]] : l.map((z, j) => j === i ? [v, ...clamp(s)] : z)); } else if (i != null) { pop(); save(l => l.filter((_, j) => j !== i)); } }, onPointerCancel: () => { drag.current = null; setD(null); } });
  return <div className="lpark"><div ref={box} className={'pkbox' + (night ? ' nite' : '')}><svg className="pkbg" viewBox="0 0 400 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 210q110-60 220-20t180-30v260H0z" fill={night ? '#2f6b57' : '#a9df8a'} /><path d="M0 270q130-46 260-12t140-20v182H0z" fill={night ? '#285a49' : '#8bcf6d'} /><ellipse cx="290" cy="356" rx="86" ry="30" fill={night ? '#3f6fb5' : '#6cc9f2'} /><path d="M250 352q14-8 28 0t28 0" stroke="#fff" strokeWidth="4" fill="none" opacity=".7" /><rect x="58" y="170" width="16" height="70" fill="#a9703a" /><circle cx="66" cy="150" r="40" fill={night ? '#2b7a4b' : '#5cbf62'} /><circle cx="40" cy="170" r="24" fill={night ? '#2b7a4b' : '#5cbf62'} /><circle cx="94" cy="168" r="26" fill={night ? '#2b7a4b' : '#5cbf62'} />{[[52, 146], [80, 160], [66, 130]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#ff6b5e" />)}<path d="M296 214l44-32 44 32z" fill="#ff7fb0" /><rect x="304" y="214" width="72" height="52" fill="#fff4d6" /><rect x="330" y="232" width="20" height="34" rx="9" fill="#a9703a" /></svg>
    <button className="pksun" aria-label={night ? 'Make it day' : 'Make it night'} onClick={() => { sparkle(); setNight(!night); }}>{night ? '🌙' : '☀️'}</button>{night && [...Array(12)].map((_, i) => <i key={i} className="pkst" style={{ left: i * 31 % 96 + '%', top: i * 17 % 38 + 3 + '%', animationDelay: i % 4 * .4 + 's' }} />)}
    {items.map(([v, x, y], i) => <button key={i} className="pkit" aria-label="Tap to play, drag to move" style={{ left: x + '%', top: y + '%', zIndex: Math.round(y), opacity: d && d.i === i ? .25 : 1 }} {...bind(v, i)}><Pic v={v} /></button>)}{!items.length && <p className="pkhint">Tap a friend below, or drag it here</p>}</div>
    <div className="pktray" aria-label="Your friends and stickers">{have.map((v, i) => <button key={v + i} aria-label="Put in the park" {...bind(v, null)}><Pic v={v} /></button>)}</div><p className="lsub">Finish lessons to get more friends and stickers. Drag something out of the park to put it away.</p>{d && <span className="pkghost" style={{ left: d.x, top: d.y }}><Pic v={d.v} /></span>}</div>;
}
