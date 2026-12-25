import { AGES, MOCK_MIN, count, full, key, nextUp, passed, short, total } from '../engine.js';
import { Art, Icon, Pip, Ring, Scene, tint } from '../art.jsx';
import { Back, Bar, Html, Title, useApp } from '../ui.jsx';
const SPINE = [['#d3401f', 250], ['#b5266f', 215], ['#26703a', 270], ['#1f5fbf', 230], ['#6636b8', 262], ['#0b6670', 238]];
export function Levels() {
  const { change, go } = useApp(), pick = i => { change(p => { p.at = i; }); go('home'); };
  return <><section className="wall"><div className="wrap"><div className="wtop"><div><Title>What would you like to learn?</Title><p>Tap a book to start. You can try it without an account.</p></div><Pip n={5} /></div>
    <div className="shelf">{AGES.slice(0, 6).map((g, i) => <div className="slot" key={i}><button className="bk" style={{ '--c': SPINE[i][0], '--h': SPINE[i][1] + 'px' }} onClick={() => pick(i)}><span>Ages</span><b>{g.a}</b><em>{g.t}</em></button></div>)}</div></div></section>
    <section className="cse"><div className="wrap"><div className="ctop"><Art n="General" /><div><h2>Civil Service Exam</h2><p>Lessons, practice and timed mock exams. Choose your level.</p></div></div>
      <div className="two">{[7, 6].map(i => <button key={i} className="pick" onClick={() => pick(i)}><span><strong>{short(AGES[i])}</strong>{AGES[i].t}</span><Icon i="next" /></button>)}</div></div></section></>;
}
export function Home() {
  const { P, a, g, change, go, open, start, note } = useApp();
  if (P.at == null) return <Levels />;
  const n = nextUp(P, a), nc = n && g.sub[n.s].ch[n.c], d = g.sub.reduce((t, s, i) => t + count(P, a, i), 0), m = g.sub.reduce((t, s) => t + s.ch.length, 0);
  const up = full(P, a) && a < 5 && <button className="go lg" onClick={() => { change(p => { p.at = a + 1; }); go('home'); }}>Move up to {AGES[a + 1].n.toLowerCase()}<Icon i="next" /></button>;
  if (a === 0) return <><Scene P={P}><Title>Hello!<br />Pick one.</Title></Scene><div className="wrap body">{up}<div className="tots">{g.sub.map((s, i) => <button className="tot" key={i} style={{ background: tint(s.n) }} onClick={() => go('subject', { s: i })}><Art n={s.n} />{s.n}<span className="dots" role="img" aria-label={`${count(P, a, i)} of ${s.ch.length} done`}>{s.ch.map((_, c) => <i key={c} className={passed(P, key(a, i, c)) ? 'y' : ''} />)}</span></button>)}</div>
    {n && <button className="go play" onClick={() => open(n.s, n.c)}><Icon i="play" />{nc.t}</button>}{note}</div></>;
  const lm = P.mocks.filter(x => x.a === a).at(-1), mine = P.wrong.filter(w => w.a === a).length, fun = a < 4;
  const cont = n ? <><div><p className="sm">{d ? 'Continue' : 'Start here'}: {g.sub[n.s].n}</p><h2>{nc.t}</h2></div><button className="go lg" onClick={() => open(n.s, n.c)}><Icon i="play" />Open lesson</button></> : <><div><h2>Every chapter passed. Well done!</h2><p className="sm">Review any chapter again to stay ready.</p></div>{up}</>;
  return <>{fun ? <Scene P={P}><Title>{g.n}</Title><p>{total(P) ? `Pip is ${total(P)} chapter${total(P) === 1 ? '' : 's'} long` : 'Pass a quiz to help Pip grow'}</p></Scene>
    : <section className="hero"><div className="wrap"><div><p>{g.cs ? 'Civil Service Exam' : g.t}</p><Title>{g.cs ? short(g) : g.n}</Title><p>{d} of {m} chapters passed</p></div><Ring v={d} of={m}>{Math.round(d / m * 100)}%</Ring></div></section>}
    <div className="wrap body lift"><div className="card cont">{cont}</div>{note}
      <h2>Subjects</h2><div className="covers">{g.sub.map((s, i) => <button className="cover" key={i} style={{ '--c': tint(s.n) }} onClick={() => go('subject', { s: i })}><span className="pic"><Art n={s.n} /></span><span className="txt"><b>{s.n}</b><Bar v={count(P, a, i)} of={s.ch.length} /><span className="sm">{count(P, a, i)} of {s.ch.length} passed</span></span></button>)}</div>
      {g.cs ? <><h2>Prepare for exam day</h2><div className="exam"><div className="card mockc"><Icon i="clock" /><h3>Mock exam</h3>{lm && <p className="num">{lm.sc}%<small> latest score</small></p>}<p>40 mixed questions in {MOCK_MIN[a]} minutes, close to the real exam's pace.</p><button className="go" onClick={() => go(P.mock?.a === a ? 'mock' : 'mockstart')}>{P.mock?.a === a ? 'Continue mock exam' : 'Start mock exam'}</button></div><div className="card"><Icon i="again" /><h3>My mistakes</h3><p className="num">{mine}<small> to practise</small></p><p>Questions you missed stay here until you get them right.</p><button disabled={!mine} onClick={() => start('fix')}>Practise my mistakes</button></div></div><p className="sm">The real exam needs a general rating of at least 80. A mock score is practice, not a prediction. Check current rules with the Civil Service Commission.</p></>
        : mine > 0 && <div className="card cont"><div><h2>My mistakes</h2><p className="sm">{mine} question{mine === 1 ? '' : 's'} to try again</p></div><button onClick={() => start('fix')}>Practise</button></div>}</div></>;
}
export function Subject({ s }) {
  const { P, a, g, go, open, free } = useApp(), b = g.sub[s], tot = a === 0, d = count(P, a, s), nx = b.ch.findIndex((_, i) => !passed(P, key(a, s, i)));
  return <><section className="hero sh" style={{ '--hb': tint(b.n) }}><div className="wrap"><div><Back to={() => go('home')}>{tot ? 'Back' : 'All subjects'}</Back><Title>{b.n}</Title><p>{d} of {b.ch.length} {tot ? 'done' : 'chapters passed'}</p></div><Art n={b.n} /></div></section>
    <div className="wrap body">{tot ? <div className="path">{b.ch.map((c, i) => { const y = passed(P, key(a, s, i)); return <button key={i} className={y ? 'y' : i === nx ? 'now' : ''} onClick={() => open(s, i)}><Html as="span" className="thumb" aria-hidden="true" h={c.v[0][0]} /><span className="cap"><b>{i + 1}</b>{c.t}</span>{!y && !free(s, i) && <span className="tick lk"><Icon i="lock" /><span className="vh">Locked</span></span>}{y && <span className="tick"><Icon i="star" /><span className="vh">Done</span></span>}</button>; })}</div>
      : <div className="list">{b.ch.map((c, i) => { const k = key(a, s, i), y = passed(P, k); return <button className={'ch' + (i === nx ? ' now' : '')} key={i} onClick={() => open(s, i)}><span className={'no ' + (y ? 'y' : '')}>{y ? <Icon i="check" /> : i + 1}</span><span><strong>{c.t}</strong><span className="sm">{y ? `Passed, best score ${P.best[k]} of ${g.len}` : P.tries[k] ? `Best score ${P.best[k] || 0} of ${g.len}. Needs ${g.need}` : 'Lesson, practice and quiz'}</span></span><Icon i={free(s, i) ? 'next' : 'lock'} /></button>; })}</div>}</div></>;
}
