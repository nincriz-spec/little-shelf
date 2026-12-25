import { useEffect, useMemo, useState } from 'react';
import { canTalk, hush, plain, scenes, talk } from '../engine.js';
import { Html, Steps, Title, useApp } from '../ui.jsx';
function Video({ x, a }) {
  const list = useMemo(() => scenes(x), [x]), [i, setI] = useState(0), [on, setOn] = useState(false), [mute, setMute] = useState(false), [end, setEnd] = useState(false), [run, setRun] = useState(0), line = plain(list[i][1]);
  useEffect(() => {
    if (!on) return; const ms = 1800 + line.split(' ').length * 380, t0 = Date.now(); let t; if (!mute) talk(line, a);
    const step = () => { if (!mute && canTalk && speechSynthesis.speaking && Date.now() - t0 < ms * 2) { t = setTimeout(step, 250); return; } if (i + 1 < list.length) setI(i + 1); else { setOn(false); setEnd(true); setI(0); } };
    t = setTimeout(step, ms); return () => { clearTimeout(t); hush(); };
  }, [on, i, mute, run, line, a, list]);
  return <div className="vid"><div className="stage"><Html key={i} className="pop" h={list[i][0]} /></div><p id="cap">{end && !on ? a ? 'The end. Now try some practice.' : 'The end. Now play the quiz!' : line}</p><div className="bar"><i style={{ width: (end && !on ? 100 : (i + (on ? 1 : 0)) / list.length * 100) + '%' }} /></div>
    <div className="row"><button className="go" onClick={() => { setOn(!on); setEnd(false); }}>{on ? 'Pause' : end ? 'Watch again' : 'Play video'}</button><button onClick={() => { setI(0); setEnd(false); setOn(true); setRun(run + 1); }}>Start again</button>{canTalk && <button onClick={() => setMute(!mute)}>{mute ? 'Sound on' : 'Sound off'}</button>}</div></div>;
}
export default function Lesson({ s, c }) {
  const { a, g, go, start } = useApp(), x = g.sub[s].ch[c];
  if (a === 0) return <div className="narrow"><Title style={{ textAlign: 'center' }}>{x.t}</Title><Video x={x} a={a} /><button className="go" style={{ width: '100%', minHeight: 80, font: '600 28px Fredoka,sans-serif' }} onClick={() => start('quiz', s, c)}>Play the quiz</button><p className="sm" style={{ marginTop: 16 }}>Grown-ups: there is no time limit. Sit nearby, but let your child choose the answers.</p><button onClick={() => go('subject', { s })}>Back</button></div>;
  return <div className="narrow"><button className="link" onClick={() => go('subject', { s })}>Back to {g.sub[s].n}</button><Title>{x.t}</Title><Steps n={0} /><Video x={x} a={a} />
    <div className="row sp"><h2 style={{ margin: 0 }}>Key ideas</h2>{canTalk && <button onClick={() => talk(plain(x.s.map(p => p.join('. ')).join(' ')), a)}>Read aloud</button>}</div>
    <div style={{ marginTop: 16 }}>{a < 4 && <Html className="fig" h={x.f} />}{x.s.map(([h, p]) => <div key={h}><h3>{h}</h3><Html as="p" h={p} /></div>)}</div>
    {(x.ex || []).map(e => <div className="exb" key={e[0]}><h2>Worked example</h2><p><Html as="strong" h={e[0]} /></p><ol>{e[1].map(t => <Html as="li" key={t} h={t} />)}</ol><p style={{ margin: 0 }}><strong>Answer: {plain(e[2])}</strong></p></div>)}
    <div className="card next"><h2>Practise first, then take the quiz</h2><p>Practice has no timer and shows you the answer each time. The quiz has {g.len} questions, {g.secs} seconds each, and you need {g.need} right.</p><div className="row"><button className="go" onClick={() => start('prac', s, c)}>Practise</button><button onClick={() => start('quiz', s, c)}>Go to the quiz</button></div></div></div>;
}
