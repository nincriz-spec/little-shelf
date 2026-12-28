import { useEffect, useRef, useState } from 'react';
import { hush } from '../engine.js';
import { after, clock, getReady, say, talking } from '../voice.js';
import { boing, ding, pop, sparkle, whoosh } from '../sound.js';
import { Icon } from '../art.jsx';
import { useApp } from '../ui.jsx';
import Cartoon from '../screens/Cartoon.jsx';
import { Animal } from './friends.jsx';
import It from './It.jsx';
import { Act, askOf } from './acts.jsx';
import { PALS } from './pals.js';
import { ASKQ, MYTURN, bookOf, booksFor, pageLine, wordLine, wordsOf } from './books.js';
import { TIMES } from './readtimes.js';
const Stars = ({ n }) => <span className="lst" role="img" aria-label={`${n} of 3 stars`}>{[1, 2, 3].map(i => <i key={i} className={i <= n ? 'y' : ''}><Icon i="star" /></i>)}</span>;
export const useBookOpen = () => { const { active, trial, P } = useApp(); return b => booksFor(b.y)[0] === b || !!trial || !!active(0) || !!(P.books || {})[b.id]; };
export const Cover = ({ b, small }) => <span className={'rbk' + (small ? ' sm' : '')} style={{ '--c': b.c }}><b>{b.t}</b><It x={b.p} /></span>;
export function BookList({ kid }) {
  const { P, go } = useApp(), can = useBookOpen(), L = booksFor(kid), got = P.books || {}, nx = L.find(b => !got[b.id]);
  return <div className="rbshelf">{L.map(b => <button key={b.id} className={b === nx ? 'now' : ''} onClick={() => { boing(); can(b) ? go('lread', { book: b.id }) : go('lask'); }}><Cover b={b} />{b === nx && <em>Read me!</em>}<Stars n={got[b.id] || 0} />{!can(b) && <span className="llk"><Icon i="lock" /><span className="vh">For subscribers</span></span>}</button>)}</div>;
}
// Which word the voice is saying now. The times were measured from the recordings
function useWord(text, on) { const [w, setW] = useState(-1); useEffect(() => { setW(-1); if (!on) return; const T = TIMES[text] || [], t = setInterval(() => { const [c, d] = clock(); if (!d) return setW(-1); const f = (c - .03) / Math.max(.1, d - .16); setW(f > 1 ? -1 : T.findIndex(x => f < x)); }, 40); return () => clearInterval(t); }, [text, on]); return w; }
// One book. First listen, or read alone with help on every word, then three easy questions
export default function Reader({ id, onEnd, setTitle }) {
  const b = bookOf(id), [mode, setMode] = useState(null), [i, setI] = useState(0), [tapped, setTapped] = useState([]), [hot, setHot] = useState(-1), [reading, setReading] = useState(false), miss = useRef(0), right = useRef(0), pg = mode === 'quiz' || mode === 'turn' || !mode ? null : b.pages[i], ws = pg ? wordsOf(pg.text) : [], now = useWord(pg?.text, reading), who = PALS[b.by], x0 = useRef(null);
  useEffect(() => { getReady(pageLine(b.t + (/[!?]$/.test(b.t) ? '' : '.')), b.pages.map(p => [pageLine(p.text), wordsOf(p.text).map(wordLine)]), MYTURN, ASKQ, b.ask.map(a => [askOf(a), a.x])); }, [b]);
  useEffect(() => { if (!mode) { const t = setTimeout(() => say(pageLine(b.t + (/[!?]$/.test(b.t) ? '' : '.'))), 350); return () => clearTimeout(t); } if (mode === 'turn') say(MYTURN); if (mode === 'quiz') i ? say(askOf(b.ask[i])) : say(ASKQ, askOf(b.ask[0])); }, [mode, mode === 'quiz' ? i : 0]);
  // Read to me: speaks the page, then turns it by itself
  useEffect(() => { setTapped([]); setHot(-1); setReading(false); if (mode !== 'hear') return; let t, live = true; const t0 = setTimeout(() => { setReading(true); say(pageLine(pg.text)); const w = () => { if (!live) return; if (talking()) return void (t = setTimeout(w, 80)); setReading(false); t = setTimeout(() => live && turn(1), 1500); }; t = setTimeout(w, 500); }, 650); return () => { live = false; clearTimeout(t0); clearTimeout(t); }; }, [mode, i]);
  const start = m => { hush(); miss.current = 0; right.current = 0; setI(0); setMode(m); }, turn = d => { hush(); if (i + d < 0) return setMode(null); whoosh(); if (i + d < b.pages.length) return setI(i + d); if (mode === 'hear') start('turn'); else { sparkle(); start('quiz'); } };
  const hear = () => { setReading(true); say(pageLine(pg.text)); const w = () => talking() ? setTimeout(w, 80) : setReading(false); setTimeout(w, 400); }, word = (w, j) => { pop(); setReading(false); setHot(j); setTapped(t => t.includes(j) ? t : [...t, j]); say(wordLine(w)); };
  if (!mode) return <div className="rcover"><button className="rbig" aria-label={`${b.t}. Hear the title`} onClick={() => { boing(); say(pageLine(b.t + (/[!?]$/.test(b.t) ? '' : '.'))); }}><Cover b={b} /></button><div className="rgo"><p>Read with {who.n}</p><button className="lgo" onClick={() => start('hear')}><Icon i="on" />Read to me</button><button className="lgo rself" onClick={() => start('self')}><Icon i="book" />I can read</button></div></div>;
  if (mode === 'turn') return <div className="lhop"><div className="lsay"><strong>{who.n}</strong><p>{MYTURN}</p></div><button className="lbigpal hopping" aria-label="Hear it again" onClick={() => { boing(); say(MYTURN); }}><Animal dress k={who.k} talk /></button><div className="lwinb"><button className="lgo rself" onClick={() => start('self')}><Icon i="book" />I can read</button><button className="lgo alt" onClick={() => start('hear')}><Icon i="again" />Read it to me again</button><button className="lgo alt" onClick={() => start('quiz')}>Go to the questions</button></div></div>;
  if (mode === 'quiz') { const a = b.ask[i]; return <div className="lact rquiz"><div className="lcloud"><h1>{askOf(a)}</h1><button className="lface sm" aria-label="Hear it again" onClick={() => say(askOf(a))}><Animal dress k={who.k} /><span><Icon i="on" /></span></button></div><Act key={i} a={a} done={m => { miss.current += m; if (!m) right.current++; i + 1 < b.ask.length ? setI(i + 1) : onEnd(right.current); }} /></div>; }
  const s = { ...pg, cast: [] };
  return <div className="rpage" onPointerDown={e => { x0.current = e.target.closest('button') ? null : e.clientX; }} onPointerUp={e => { if (x0.current == null) return; const d = e.clientX - x0.current; x0.current = null; if (Math.abs(d) > 60) turn(d < 0 ? 1 : -1); }}>
    <div className="rbook" key={i}><div className="stage tstage"><Cartoon s={s} /></div><p className="rtext" aria-label={pg.text}>{ws.map((w, j) => <button key={j} aria-label={w} className={(now === j || hot === j ? 'on ' : '') + (tapped.includes(j) ? 'got' : '')} onClick={() => word(w, j)}>{w}</button>)}</p></div>
    <p className="rhint">{mode === 'self' ? 'Read it out loud. Tap a word to hear it.' : 'Listen and follow the words.'}</p>
    <div className="rctl"><button aria-label="Page before" onClick={() => turn(-1)}><Icon i="back" /></button><button className="rhear" aria-label="Hear this page" onClick={hear}><Icon i="on" /></button><span>{i + 1} of {b.pages.length}</span><button className="rnext" onClick={() => { if (mode === 'self') ding(); turn(1); }}>{mode === 'self' ? 'I read it!' : 'Next'}<Icon i="next" /></button></div></div>;
}
