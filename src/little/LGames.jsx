import { useEffect, useMemo, useRef, useState } from 'react';
import { earn } from '../engine.js';
import { after, again, praise } from '../voice.js';
import { ding, oops, pop } from '../sound.js';
import { Act, askOf, speak, useDrag } from './acts.jsx';
import Cards from './Cards.jsx';
import { A, ABC, COLS, DECKS, FARM, HUES, I, SHPS, T, WILD, its, mix, one, some, tap, things, words } from './content.js';
import Dots from './Dots.jsx';
import It from './It.jsx';
const N = kid => kid === 3 ? 1 : 2, ALL = [...FARM, ...WILD, 'dog', 'cat', 'frog', 'mouse', 'owl', 'bunny', 'fish', 'crab'];
// Games made of quick rounds
export const ALLK = ALL, ROUND = {
  shapes: kid => { const s = some(['circle', 'square', 'triangle'], kid === 3 ? 2 : 3); return { k: 'sort', ask: 'Match each thing to its shape', bins: s.map((x, i) => I(`#${HUES[i]}.${x}`, x)), items: mix(s.flatMap((x, b) => some(its(x), kid === 3 ? 1 : 2).map(z => ({ ...z, b })))).slice(0, 5) }; },
  count: kid => { const n = 1 + Math.floor(Math.random() * (kid === 3 ? 4 : kid === 4 ? 7 : 10)), k = one(ALL); return { ...tap('How many animals?', T(n), some([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 2, [n]).map(T), `There ${n === 1 ? 'is' : 'are'} ${n}!`), show: [`${n}x@${k}`] }; },
  abc: kid => { const l = one(ABC.filter(x => x !== 'X')), w = one(words(l)); return { ...tap(`Which letter does ${w.n} start with?`, T(l), some(ABC.filter(x => !'CKXQ'.includes(x) || !'CKQ'.includes(l)), N(kid), [l]).map(T), `${l} is for ${w.n}.`), show: [w.p] }; },
  color: kid => { const c = one(COLS); return { k: 'find', ask: `Color detective! Find everything ${c}`, items: mix([...some(things(c), kid === 3 ? 2 : 3).map(z => ({ ...z, y: 1 })), ...some(COLS, kid === 3 ? 2 : 5, [c]).map(x => one(things(x)))]) }; },
  listen: kid => { const w = one(ABC.filter(l => l !== 'X').flatMap(words).filter(z => !['up', 'zzz', 'yellow', 'zero'].includes(z.n))); return { ...tap(`Find the ${w.n}`, w, some(ABC.flatMap(words), kid + 0 === 3 ? 2 : 3, [w]).filter(z => z.n !== w.n), `This is the ${w.n}.`), ear: 1 }; },
  letters: () => ({ k: 'trace', ch: one(ABC), ask: 'Trace the letter with your finger' }),
};
function Rounds({ kind, kid, done }) {
  const R = kind === 'shapes' ? 2 : 5, [n, setN] = useState(0), [first] = useState(() => Math.floor(Math.random() * 5)), a = useMemo(() => { const q = ROUND[kind](kid); return q.k === 'tap' ? { ...q, skin: ['balloon', 'feed', 'rocket', 'peek', 'bubble'][(n + first) % 5], pal: ['frog', 'monkey', 'lion', 'panda'][n % 4] } : q; }, [n, kind, kid]), good = useRef(0);
  useEffect(() => { speak(askOf(a)); }, [a]);
  return <><h1 className="lask">{a.ear ? 'Listen! Which one is it?' : askOf(a)}</h1><button className="lhear" onClick={() => speak(askOf(a))}>Tap to hear me</button><Act key={n} a={a} done={m => { if (!m) good.current++; n + 1 === R ? done(Math.max(1, good.current)) : setN(n + 1); }} /></>;
}
function Puzzle({ kid, done }) {
  const [c, r] = kid === 3 ? [2, 2] : kid === 4 ? [3, 2] : [3, 3], n = c * r, k = useMemo(() => one(ALL.filter(x => !['fish', 'crab'].includes(x))), []), order = useMemo(() => mix([...Array(n)].map((_, i) => i)), [n]), [at, setAt] = useState([]), [sel, setSel] = useState(null), bg = useMemo(() => one(['#ffd9e6', '#cfeeff', '#dff5c9', '#ffe9b0']), []);
  const pic = <><svg viewBox={`0 0 ${c * 40} ${r * 40}`} preserveAspectRatio="none" aria-hidden="true"><path d={`M0 0h${c * 40}v${r * 40}H0z`} fill={bg} /><path d={`M0 ${r * 40 - 22}q${c * 10}-12 ${c * 20} 0t${c * 20} 0v22H0z`} fill="#8fd07e" /><circle cx={c * 40 - 11} cy="12" r="9" fill="#ffd23f" /><path d="M4 17a6 6 0 016-6 8 8 0 0114-1 6 6 0 015 7z" fill="#fff" />{[[9, 10, '#ff6b5e'], [c * 40 - 10, 9, '#9a6bea']].map(([x, y, f]) => <g key={f} transform={`translate(${x} ${r * 40 - y})`}>{[0, 72, 144, 216, 288].map(q => <circle key={q} cy="-4" r="3" fill={f} transform={`rotate(${q})`} />)}<circle r="2.6" fill="#fff3a6" /></g>)}</svg><It x={'@' + k} /></>;
  const piece = i => <span className="pz"><span className="pzs" style={{ width: c * 100 + '%', height: r * 100 + '%', left: -(i % c) * 100 + '%', top: -Math.floor(i / c) * 100 + '%' }}>{pic}</span></span>;
  const drop = (i, b) => { setSel(null); if (i !== b || at.includes(i)) { if (!at.includes(i)) { oops(); speak(again()); } return; } ding(); const g = [...at, i]; setAt(g); if (g.length === n) { speak(`It is ${'aeiou'.includes(k[0]) ? 'an' : 'a'} ${k}!`, praise()); after(2000, () => done(n)); } };
  const { bind, style } = useDrag(drop); useEffect(() => { speak('Put the picture together!'); }, []);
  return <><h1 className="lask">Put the picture together</h1><div className="pzb" style={{ gridTemplateColumns: `repeat(${c},1fr)`, aspectRatio: `${c}/${r}` }}><div className="pzg pzs">{pic}</div>{[...Array(n)].map((_, i) => <button key={i} data-bin={i} aria-label={`Space ${i + 1}`} onClick={() => sel != null && drop(sel, i)}>{at.includes(i) && piece(i)}</button>)}</div><div className="pzt">{order.map(i => !at.includes(i) && <button key={i} aria-label={`Puzzle piece ${i + 1}`} className={sel === i ? 'sel' : ''} style={style(i)} {...bind(i)} onClick={() => { pop(); setSel(i); }}>{piece(i)}</button>)}</div></>;
}
function Memory({ kid, done }) {
  const n = kid === 3 ? 3 : kid === 4 ? 4 : 6, cards = useMemo(() => mix(some(ALL, n).flatMap(k => [k, k])), [n]), [open, setOpen] = useState([]), [won, setWon] = useState([]), wait = useRef(false);
  useEffect(() => { speak('Find two that are the same!'); }, []);
  const hit = i => { if (wait.current || open.includes(i) || won.includes(cards[i])) return; pop(); const o = [...open, i]; setOpen(o); speak(cards[i] + '!'); if (o.length < 2) return; wait.current = true; const same = cards[o[0]] === cards[o[1]]; setTimeout(() => { wait.current = false; setOpen([]); if (same) { ding(); const w = [...won, cards[i]]; setWon(w); if (w.length === n) { speak('You found them all! Good job!'); after(1600, () => done(n)); } } else oops(); }, 900); };
  return <><h1 className="lask">Find two that are the same</h1><div className={'mem m' + n}>{cards.map((k, i) => { const up = open.includes(i) || won.includes(k); return <button key={i} aria-label={up ? k : `Card ${i + 1}`} className={(up ? 'up ' : '') + (won.includes(k) ? 'yes' : '')} onClick={() => hit(i)}>{up ? <It x={'@' + k} /> : <span className="q">?</span>}</button>; })}</div></>;
}
function Spot({ kid, done }) {
  const D = kid === 3 ? 2 : 3, g = useMemo(() => { const pool = mix(['🌳', '🌸', '🍎', '⚽', '🎈', '🦋', '🍄', '🚗', '🎁', '⭐', '🌻', '🍌']), a = [...pool.slice(0, 5), '@' + one(FARM)], swap = mix([0, 1, 2, 3, 4]).slice(0, D), b = a.map((x, i) => swap.includes(i) ? pool[6 + i] : x); return { a, b, swap }; }, [D]), [got, setGot] = useState([]), [bad, setBad] = useState(-1), P = [[4, 6], [38, 2], [72, 8], [4, 56], [74, 58], [34, 40]];
  useEffect(() => { speak(`Find ${D} things that are different!`); }, [D]);
  const hit = i => { if (got.includes(i)) return; if (!g.swap.includes(i)) { oops(); speak(again()); setBad(i); return setTimeout(() => setBad(-1), 400); } ding(); const w = [...got, i]; setGot(w); if (w.length === D) { speak('Great eyes! You found them all!'); after(1800, () => done(D)); } };
  const scene = (l, tapme) => <div className="spot">{l.map((x, i) => tapme ? <button key={i} aria-label={`Picture ${i + 1}`} className={got.includes(i) ? 'yes' : bad === i ? 'bad' : ''} style={{ left: P[i][0] + '%', top: P[i][1] + '%' }} onClick={() => hit(i)}><It x={x} /></button> : <span key={i} style={{ left: P[i][0] + '%', top: P[i][1] + '%' }}><It x={x} /></span>)}</div>;
  return <><h1 className="lask">Tap what is different in picture 2</h1><p className="lcount">{got.length} of {D}</p><div className="spots">{scene(g.a)}{scene(g.b, true)}</div></>;
}
function Decks({ done }) { const [d, setD] = useState(null); useEffect(() => { speak('Which cards shall we open?'); }, []); return d ? <Cards list={d} done={() => done(d.length)} /> : <><h1 className="lask">Which cards shall we open?</h1><div className="lpath" style={{ '--c': '#f0569b' }}>{DECKS.map(([n, p, f]) => <button key={n} onClick={() => { pop(); setD(f()); }}><span className="lpp"><It x={p} /></span><b>{n}</b></button>)}</div></>; }
const X = { dots: Dots, cards: Decks, puzzle: Puzzle, memory: Memory, spot: Spot };
export const LGAMES = [['dots', 'Connect the Dots', '#5b6ee1', '#yellow.star'], ['cards', 'Flashcards', '#f0569b', '=Aa'], ['shapes', 'Match the Shapes', '#3f9bf5', '#blue.circle'], ['count', 'Count the Animals', '#4cb963', '@elephant'], ['abc', 'ABC Matching', '#ff7a59', '=Bb'], ['color', 'Color Detective', '#ffab2e', '🔍'], ['puzzle', 'Little Puzzles', '#9a6bea', '🧩'], ['memory', 'Memory Cards', '#f36ca4', '@panda'], ['spot', 'Find the Difference', '#16b5b0', '👀'], ['listen', 'Listen and Tap', '#e85d75', '🎧'], ['letters', 'Trace a Letter', '#7f7bf0', '✏️']];
export const PlayGame = ({ kind, kid, done }) => X[kind] ? (Y => <Y kid={kid} done={done} />)(X[kind]) : <Rounds kind={kind} kid={kid} done={done} />;
export { earn };
