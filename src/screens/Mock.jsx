import { useEffect, useRef, useState } from 'react';
import { MOCK_MIN, addMiss, makeMock, short } from '../engine.js';
import { useLeave } from '../leave.js';
import { Icon, Ring } from '../art.jsx';
import { Back, Bar, Html, Title, useApp } from '../ui.jsx';
import { Review } from './Run.jsx';
export function MockStart() {
  const { a, g, change, go, gate, locked } = useApp();
  return <div className="narrow"><Back to={() => go('home')}>{short(g)}</Back><Title>{short(g)} mock exam</Title><div className="card"><p><strong>40 questions, {MOCK_MIN[a]} minutes.</strong> There are 10 from each subject, in mixed order.</p><p>You can skip questions and return to them. Answers and explanations appear at the end.</p><p>Leaving the page is counted. The third time submits your exam.</p><div className="row"><button className="go" onClick={() => { if (locked) return gate(); const m = makeMock(a); change(p => { p.mock = m; }); go('mock'); }}>Start now</button><button onClick={() => go('home')}>Not yet</button></div></div><p className="sm">This is a shorter practice exam. The 2026 test had {a === 7 ? 150 : 145} test items.</p></div>;
}
export function Mock() {
  const { g, P, change, go } = useApp(), m = P.mock, [sure, setSure] = useState(false), [ms, setMs] = useState(0), once = useRef(false), done = useRef();
  const mark = x => { if (once.current || !x) return; once.current = true;
    const log = x.items.map(q => ({ it: { q: q.q, a: q.a, o: q.o, x: q.x }, s: q.s, p: q.p == null ? null : q.op[q.p], ok: q.p != null && q.op[q.p] === q.a })), sc = Math.round(log.filter(l => l.ok).length / log.length * 100);
    change(p => { log.forEach(l => l.ok || addMiss(p, x.a, l.it)); p.mocks = [...p.mocks, { a: x.a, t: Date.now(), sc }].slice(-30); delete p.mock; }); go('mockresult', { log, sc }); };
  done.current = () => mark(m);
  useEffect(() => { if (!m) return; const f = () => { const l = Math.max(0, m.end - Date.now()); setMs(l); if (!l) done.current(); }; f(); const t = setInterval(f, 500); return () => clearInterval(t); }, [m?.end]);
  useLeave(!!m, () => change(p => { p.left++; if (p.mock) p.mock.left++; }), () => { if (m && m.left > 2) done.current(); });
  if (!m) return null;
  const it = m.items[m.i], n = m.items.filter(x => x.p != null).length, all = m.items.length, to = i => { setSure(false); change(p => { p.mock.i = i; }); };
  return <div className="narrow quiz"><div className="row sp"><strong>{g.sub[it.s].n}</strong><strong role="timer" className={'tm' + (ms < 3e5 ? ' low' : '')}><Icon i="clock" />{Math.floor(ms / 6e4)}:{String(Math.floor(ms / 1000) % 60).padStart(2, '0')} left</strong></div><p className="sm" style={{ margin: '4px 0 8px' }}>Question {m.i + 1} of {all}. {n} answered</p><Bar v={n} of={all} />
    <Html key={m.i} className="q" role="heading" aria-level="1" h={it.q} /><div className="opts">{it.op.map((o, i) => <Html as="button" key={o} h={o} data-l={'ABCD'[i]} className={it.p === i ? 'sel' : ''} aria-pressed={it.p === i} onClick={() => change(p => { p.mock.items[m.i].p = i; })} />)}</div>
    <div className="row sp"><button disabled={!m.i} onClick={() => to(m.i - 1)}>Previous</button>{m.i < all - 1 && <button className="go" onClick={() => to(m.i + 1)}>Next</button>}</div>
    <details style={{ marginTop: 22 }}><summary>All questions and submit</summary><div className="pal" style={{ margin: '14px 0' }}>{m.items.map((x, i) => <button key={i} className={i === m.i ? 'cur' : x.p != null ? 'an' : ''} aria-label={`Question ${i + 1}${x.p != null ? ', answered' : ''}`} onClick={() => to(i)}>{i + 1}</button>)}</div>{sure && <div className="warn">{all - n} unanswered. Submit anyway?</div>}<button onClick={() => n < all && !sure ? setSure(true) : done.current()}>{sure ? 'Yes, submit' : 'Submit exam'}</button></details></div>;
}
export function MockResult({ log, sc }) {
  const { g, go } = useApp(), by = g.sub.map((s, i) => [s.n, log.filter(l => l.s === i && l.ok).length, log.filter(l => l.s === i).length]), low = [...by].sort((x, y) => x[1] / x[2] - y[1] / y[2])[0];
  return <div className="narrow"><div className="card res"><Ring v={sc} of={100}>{sc}%</Ring><Title>Mock score: {sc}%</Title><p>{log.filter(l => l.ok).length} of {log.length} right. {sc >= 80 ? 'That is at or above 80% on this practice set. Keep it there on your next mock.' : `Study ${low[0]} next. It was your lowest subject.`}</p><div className="meter">{by.map(b => <div key={b[0]}><div className="row sp"><span>{b[0]}</span><strong>{b[1]} of {b[2]}</strong></div><Bar v={b[1]} of={b[2]} /></div>)}</div><div className="row" style={{ marginTop: 20 }}><button className="go" onClick={() => go('home')}>Back to my page</button></div></div><Review log={log} /></div>;
}
