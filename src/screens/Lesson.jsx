import { useEffect, useMemo, useState } from 'react';
import { canTalk, hush, plain, scenes, talk, toonOf } from '../engine.js';
import { music, pop, yay } from '../sound.js';
import Cartoon from './Cartoon.jsx';
import { Icon } from '../art.jsx';
import { Back, Html, Steps, Title, useApp } from '../ui.jsx';
const PITCH = { pip: 1.5, toto: .75, mimi: 1.75, kiko: 1.95 };
function Video({ x, a }) {
  const toon = a === 0, list = useMemo(() => toon ? toonOf(x) : scenes(x).map(([pic, line]) => ({ pic, line: plain(line) })), [x, toon]), [i, setI] = useState(0), [on, setOn] = useState(false), [mute, setMute] = useState(false), [end, setEnd] = useState(false), [run, setRun] = useState(0), { line, by } = list[i];
  useEffect(() => { if (toon) { music(on && !mute); return () => music(false); } }, [toon, on, mute]);
  useEffect(() => {
    if (!on) return; const ms = 1900 + line.split(' ').length * (toon ? 430 : 380), t0 = Date.now(); let t; if (!mute) { if (toon) pop(); talk(line, a, PITCH[by] || (toon ? 1.2 : 1)); }
    const step = () => { if (!mute && canTalk && speechSynthesis.speaking && Date.now() - t0 < ms * 2) { t = setTimeout(step, 250); return; } if (i + 1 < list.length) setI(i + 1); else { setOn(false); setEnd(true); setI(0); if (toon && !mute) yay(); } };
    t = setTimeout(step, ms); return () => { clearTimeout(t); hush(); };
  }, [on, i, mute, run, line, by, a, list, toon]);
  const toggle = () => { setOn(!on); setEnd(false); };
  return <div className={'vid' + (toon ? ' tv' : '')}><div className={toon ? 'stage tstage' : 'stage'}>{toon ? <Cartoon key={i} s={list[i]} talking={on} /> : <Html key={i} className="pop" h={list[i].pic} />}{!on && <button className="bigplay" aria-label={end ? 'Watch again' : 'Play video'} onClick={toggle}><Icon i={end ? 'again' : 'play'} /></button>}</div><p id="cap">{end && !on ? a ? 'The end. Now try some practice.' : 'The end. Now play the quiz!' : line}</p><div className="bar"><i style={{ width: (end && !on ? 100 : (i + (on ? 1 : 0)) / list.length * 100) + '%' }} /></div>
    <div className="row"><button className="go" onClick={toggle}><Icon i={on ? 'pause' : 'play'} />{on ? 'Pause' : end ? 'Watch again' : toon ? 'Play cartoon' : 'Play video'}</button><button onClick={() => { setI(0); setEnd(false); setOn(true); setRun(run + 1); }}><Icon i="again" />Start again</button><button onClick={() => setMute(!mute)}><Icon i={mute ? 'off' : 'on'} />{mute ? 'Sound on' : 'Sound off'}</button></div></div>;
}
export default function Lesson({ s, c }) {
  const { a, g, go, start } = useApp(), x = g.sub[s].ch[c];
  if (a === 0) return <div className="narrow"><Back to={() => go('subject', { s })}>Back</Back><Title style={{ textAlign: 'center' }}>{x.t}</Title><Video x={x} a={a} /><button className="go play" onClick={() => start('quiz', s, c)}><Icon i="star" />Play the quiz</button><p className="sm" style={{ marginTop: 16 }}>Grown-ups: there is no time limit. Sit nearby, but let your child choose the answers.</p></div>;
  return <div className="narrow"><Back to={() => go('subject', { s })}>{g.sub[s].n}</Back><Title>{x.t}</Title><Steps n={0} /><Video x={x} a={a} />
    <div className="row sp"><h2 style={{ margin: 0 }}>Key ideas</h2>{canTalk && <button onClick={() => talk(plain(x.s.map(p => p.join('. ')).join(' ')), a)}><Icon i="on" />Read aloud</button>}</div>
    <div style={{ marginTop: 16 }}>{a < 4 && <Html className="fig" h={x.f} />}{x.s.map(([h, p]) => <div className="idea" key={h}><h3>{h}</h3><Html as="p" h={p} /></div>)}</div>
    {(x.ex || []).map(e => <div className="exb" key={e[0]}><h2>Worked example</h2><p><Html as="strong" h={e[0]} /></p><ol>{e[1].map(t => <Html as="li" key={t} h={t} />)}</ol><p className="ansr"><Icon i="check" /><strong>Answer: {plain(e[2])}</strong></p></div>)}
    <div className="card next"><h2>Practise first, then take the quiz</h2><p>Practice has no timer and shows you the answer each time. The quiz has {g.len} questions, {g.secs} seconds each, and you need {g.need} right.</p><div className="row"><button className="go lg" onClick={() => start('prac', s, c)}>Practise</button><button className="lg" onClick={() => start('quiz', s, c)}>Go to the quiz</button></div></div></div>;
}
