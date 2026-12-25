import { useEffect, useMemo, useRef, useState } from 'react';
import { AGES, draw, earn, mix, plain, talk } from '../engine.js';
import { BALLOON, PAIRS, WORDS } from '../data/games.js';
import { ding, oops, pop, yay } from '../sound.js';
import { Confetti, Icon } from '../art.jsx';
import { Back, Bar, Html, Title, useApp } from '../ui.jsx';
export const GAMES = { match: ['Match the pairs', 'Find two that go together', '#6636b8', '🧩'], pop: ['Balloon pop', 'Pop the right answer', '#d3401f', '🎈'], spell: ['Word builder', 'Put the letters in order', '#26703a', '🔤'], rush: ['Quick quiz', '60 seconds. How many can you get?', '#1f5fbf', '⚡'] };
export const gamesFor = a => ['match', ...(a < 4 ? ['pop'] : []), 'spell', ...(a > 1 ? ['rush'] : [])];
export const GameCards = () => { const { a, go } = useApp(); return <div className="gcards">{gamesFor(a).map(k => <button key={k} className="gcard" style={{ '--c': GAMES[k][2] }} onClick={() => go('game', { kind: k })}><i aria-hidden="true">{GAMES[k][3]}</i><b>{GAMES[k][0]}</b>{a > 0 && <span>{GAMES[k][1]}</span>}</button>)}</div>; };
function Match({ a, done }) {
  const flip = a < 2, n = a === 0 ? 3 : flip ? 4 : 6, [cards] = useState(() => { const p = mix(PAIRS[a]).slice(0, n); return flip ? mix(p.flatMap(([x, y], i) => [{ i, h: x }, { i, h: y }])) : [...mix(p.map((x, i) => ({ i, h: x[0] }))), ...mix(p.map((x, i) => ({ i, h: x[1] })))]; }), [open, setOpen] = useState([]), [won, setWon] = useState([]), [bad, setBad] = useState(false), tries = useRef(0);
  const tap = k => { if (bad || open.includes(k) || won.includes(cards[k].i)) return; pop(); const o = [...open, k]; setOpen(o); if (o.length < 2) return; tries.current++;
    if (cards[o[0]].i === cards[o[1]].i) { ding(); const w = [...won, cards[k].i]; setTimeout(() => { setWon(w); setOpen([]); if (w.length === n) done(n, `You matched all ${n} pairs in ${tries.current} tries.`); }, 450); } else { oops(); setBad(true); setTimeout(() => { setOpen([]); setBad(false); }, flip ? 1000 : 500); } };
  return <><Bar v={won.length} of={n} /><div className={'mgrid ' + (flip ? 'flip' : 'two3')} style={flip ? undefined : { gridTemplateRows: `repeat(${n},auto)` }}>{cards.map((c, k) => { const up = !flip || open.includes(k) || won.includes(c.i); return <button key={k} aria-label={up ? undefined : `Card ${k + 1}`} className={(won.includes(c.i) ? 'won ' : '') + (open.includes(k) ? bad ? 'bad' : 'sel' : '') + (up ? '' : ' down')} onClick={() => tap(k)}>{up ? <Html as="span" h={c.h} /> : <Icon i="star" />}</button>; })}</div></>;
}
function Balloons({ a, done }) {
  const R = 8, [n, setN] = useState(0), [it, setIt] = useState(() => BALLOON[a]()), [gone, setGone] = useState(null), [bad, setBad] = useState([]), good = useRef(0), opts = useMemo(() => mix([it.yes, ...it.no]), [it]);
  useEffect(() => { talk(it.ask.replace('×', 'times').replace('÷', 'divided by').replace('+', 'plus'), a, a ? 1 : 1.4); }, [it, a]);
  const tap = o => { if (gone) return; if (o !== it.yes) { oops(); return setBad([...bad, o]); } pop(); setTimeout(ding, 80); if (!bad.length) good.current++; setGone(o); setTimeout(() => { if (n + 1 === R) return done(good.current, `You popped ${good.current} of ${R} on the first try.`); setN(n + 1); setIt(BALLOON[a]()); setGone(null); setBad([]); }, 650); };
  return <><Bar v={n} of={R} /><p className="q ctr">{it.ask}</p><div className="sky">{opts.map((o, i) => <button key={n + o} className={'bln ' + (gone === o ? 'burst' : '') + (bad.includes(o) ? ' no2' : '')} style={{ '--b': ['#d3401f', '#1f5fbf', '#26703a', '#6636b8'][i], animationDelay: -i * .7 + 's' }} onClick={() => tap(o)}>{o}</button>)}</div></>;
}
function Spell({ a, done }) {
  const R = 5, [list] = useState(() => mix(WORDS[a]).slice(0, R)), [n, setN] = useState(0), [w, hint] = list[n], kid = a < 3, tiles = useMemo(() => { let t; do t = mix([...w].map((l, i) => ({ l, i }))); while (w.length > 2 && t.map(x => x.l).join('') === w); return t; }, [w]), [got, setGot] = useState([]), [st, setSt] = useState(''), good = useRef(0), missed = useRef(false);
  const tap = t => { if (st === 'ok' || got.includes(t.i)) return; pop(); const g = [...got, t.i]; setSt(''); setGot(g); if (a < 2) talk(t.l, a); if (g.length < w.length) return;
    if (g.map(i => w[i]).join('') === w) { ding(); talk(w, a); setSt('ok'); if (!missed.current) good.current++; missed.current = false; setTimeout(() => { if (n + 1 === R) return done(good.current, `You spelled ${good.current} of ${R} on the first try.`); setN(n + 1); setGot([]); setSt(''); }, 1300); } else { oops(); missed.current = true; setSt('no'); setTimeout(() => { setGot([]); setSt(''); }, 900); } };
  const help = () => { missed.current = true; const g = []; for (let i = 0; i < got.length && w[got[i]] === w[i]; i++) g.push(got[i]); const x = tiles.find(t => t.l === w[g.length] && !g.includes(t.i)); if (g.length < w.length - 1) setGot([...g, x.i]); };
  return <><Bar v={n} of={R} /><div className="hint">{kid ? <span className="em" style={{ fontSize: 96 }}>{hint}</span> : <p className="q ctr">{hint}</p>}<button onClick={() => talk(w, a)}><Icon i="on" />Hear the word</button></div>
    <div className={'slots ' + st} style={{ '--n': w.length }} aria-label="Your word">{[...w].map((_, i) => <span key={i}>{got[i] != null ? w[got[i]] : ''}</span>)}</div><div className="tiles">{tiles.map(t => <button key={t.i} disabled={got.includes(t.i)} onClick={() => tap(t)}>{t.l}</button>)}</div>
    <div className="row" style={{ justifyContent: 'center' }}><button disabled={!got.length} onClick={() => setGot(got.slice(0, -1))}><Icon i="back" />Undo</button><button onClick={help}>Help me</button></div></>;
}
function Rush({ a, done }) {
  const [list] = useState(() => mix(AGES[a].sub.flatMap(s => s.ch.flatMap(c => draw(c, 5)))).filter(i => !i.q.includes('psg'))), [n, setN] = useState(0), [ms, setMs] = useState(60), [show, setShow] = useState(null), good = useRef(0), fin = useRef(false), it = list[n % list.length], opts = useMemo(() => mix([it.a, ...it.o]), [it]);
  useEffect(() => { const e = Date.now() + 60000, t = setInterval(() => { const l = Math.max(0, Math.ceil((e - Date.now()) / 1000)); setMs(l); if (!l && !fin.current) { fin.current = true; clearInterval(t); done(good.current, `You got ${good.current} right in 60 seconds.`); } }, 250); return () => clearInterval(t); }, []);
  const tap = o => { if (show || fin.current) return; const ok = o === it.a; ok ? (good.current++, ding()) : oops(); setShow(o); setTimeout(() => { setShow(null); setN(k => k + 1); }, ok ? 350 : 1100); };
  return <><div className="row sp"><strong>{good.current} right</strong><span className={'tm' + (ms <= 10 ? ' low' : '')}><Icon i="clock" />{ms} seconds</span></div><Html key={n} className="q" h={it.q} /><div className="opts">{opts.map((o, i) => <button key={o} data-l={'ABCD'[i]} className={show ? o === it.a ? 'yes' : o === show ? 'bad' : '' : ''} onClick={() => tap(o)}><Html as="span" h={o} /></button>)}</div></>;
}
const PLAY = { match: Match, pop: Balloons, spell: Spell, rush: Rush };
export function Game({ kind }) {
  const { a, change, go } = useApp(), [end, setEnd] = useState(null), once = useRef(false), X = PLAY[kind];
  const done = (n, msg) => { if (once.current) return; once.current = true; yay(); change(p => earn(p, n)); setEnd({ n, msg }); };
  if (end) return <div className="narrow">{end.n > 0 && <Confetti />}<div className="card res"><p className="bigem" aria-hidden="true">🏆</p><Title>{end.n ? 'Well played!' : 'Good try!'}</Title><p>{end.msg}{end.n > 0 && ` You earned ${end.n} point${end.n === 1 ? '' : 's'}.`}</p><div className="row"><button className="go" onClick={() => go('game', { kind })}><Icon i="again" />Play again</button><button onClick={() => go('home')}>Back to lessons</button></div></div></div>;
  return <div className="narrow game"><Back to={() => go('home')}>{a ? 'Back to lessons' : 'Back'}</Back><Title>{GAMES[kind][0]}</Title><X a={a} done={done} /></div>;
}
