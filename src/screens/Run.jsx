import { useEffect, useMemo, useRef, useState } from 'react';
import { AGES, addMiss, earn, canTalk, dropMiss, full, key, mix, plain, talk, total } from '../engine.js';
import { useLeave } from '../leave.js';
import { ding, oops, yay } from '../sound.js';
import { Confetti, Icon, Pip, Ring, Stars } from '../art.jsx';
import { Bar, Html, Steps, Title, useApp } from '../ui.jsx';
export function Run({ mode, s, c, items, len: size }) {
  const [more, setMore] = useState(0), len = size + more; // In practice, a missed question comes back at the end
  const { a, g, change, go, open } = useApp(), quiz = mode === 'quiz', tot = a === 0;
  const [list, setList] = useState(items), [n, setN] = useState(0), [picked, setPicked] = useState(null), [log, setLog] = useState([]), [warn, setWarn] = useState(false), [away, setAway] = useState(false), left = useRef(0), nx = useRef(), once = useRef(false);
  const it = list[n], opts = useMemo(() => mix([it.a, ...it.o]), [it]), secs = quiz && g.secs ? g.secs * (it.q.includes('psg') ? 2 : 1) : 0, [sec, setSec] = useState(secs);
  const finish = (l, out) => { if (once.current) return; once.current = true; const right = l.filter(x => x.ok && !x.again).length; change(p => earn(p, l.filter(x => x.ok).length)); if (l.length && right >= size * .8) yay(); if (quiz && !out) change(p => { const k = key(a, s, c); p.best[k] = Math.max(p.best[k] || 0, right); }); go('result', { mode, s, c, len: size, out, log: l, right }); };
  const next = l => { setWarn(false); if (n + 1 >= len) return finish(l); setN(n + 1); setPicked(null); };
  const answer = i => {
    if (picked !== null || away || once.current) return; const ok = i >= 0 && opts[i] === it.a, l = [...log, { it, ok, again: n >= size, p: i < 0 ? null : opts[i] }];
    change(p => { if (!ok) addMiss(p, a, it); else if (mode === 'fix') dropMiss(p, a, it); }); setLog(l); if (!(quiz && a > 1)) ok ? ding() : oops(); if (!ok && mode === 'prac' && more < size) { setList(q => [...q, it]); setMore(more + 1); }
    if (quiz && a > 1) return next(l); setPicked(i); if (tot) talk((ok ? 'Yes! Great job! ' : 'Good try! ') + plain(it.x || ''), a, 1.4);
  };
  const act = useRef(); act.current = answer;
  useEffect(() => { if (tot) talk(plain(it.q), a); }, [it, tot, a]);
  useEffect(() => { if (!secs || picked !== null || away) return; const end = Date.now() + secs * 1000; setSec(secs); const t = setInterval(() => { const r = Math.max(0, Math.ceil((end - Date.now()) / 1000)); setSec(r); if (!r) { clearInterval(t); act.current(-1); } }, 250); return () => clearInterval(t); }, [it, secs, picked, away]);
  useEffect(() => { if (picked !== null) { nx.current?.focus({ preventScroll: true }); nx.current?.scrollIntoView({ block: 'nearest' }); } }, [picked]);
  useLeave(quiz && picked === null, () => { left.current++; setAway(true); change(p => { p.left++; }); }, () => { setAway(false); if (left.current > 1 || list.length <= len) return finish(log, true); setList(q => q.filter((_, i) => i !== n)); setWarn(true); });
  const ok = picked !== null && opts[picked] === it.a;
  return <div className={'narrow' + (quiz ? ' quiz' : '')}>{mode === 'fix' ? <Title>My mistakes</Title> : !tot && <Steps n={quiz ? 2 : 1} />}{warn && <div className="warn" role="alert">You left the quiz, so here is a new question. Leaving again will end it.</div>}
    <div className="row sp sm"><span>{n >= size ? 'Let us try the missed ones again' : `Question ${n + 1} of ${size}`}</span>{secs > 0 && <span className={'tm' + (sec <= 10 ? ' low' : '')}><Icon i="clock" />{sec} seconds left</span>}</div><div style={{ marginTop: 8 }}><Bar v={n} of={len} /></div>
    <Html key={it.q} className="q" role="heading" aria-level="2" h={it.q} />{a < 4 && canTalk && <p style={tot ? { textAlign: 'center', marginInline: 'auto' } : undefined}><button onClick={() => talk(plain(it.q), a)}><Icon i="on" />Hear it</button></p>}
    <div className={'opts' + (tot ? ' big' : '')}>{opts.map((o, i) => <Html as="button" key={o} h={o} data-l={'ABCD'[i]} disabled={picked !== null} className={picked === null ? '' : o === it.a ? 'yes' : i === picked ? 'bad' : ''} onClick={() => answer(i)} />)}</div>
    <div aria-live="polite">{picked !== null && <div className={'fb ' + (ok ? 'yep' : 'nope')}><strong><Icon i={ok ? 'check' : tot ? 'star' : 'x'} />{ok ? tot ? 'Yes! Great job!' : 'Correct' : tot ? 'Good try!' : 'The answer is ' + plain(it.a)}</strong>{it.x && <Html as="p" h={it.x} />}</div>}</div>
    {picked !== null && <button className={'go ' + (tot ? 'play' : 'lg wide')} ref={nx} onClick={() => next(log)}>{n + 1 >= len ? 'Finish' : 'Next'}<Icon i="next" /></button>}{!quiz && <p><button className="link" onClick={() => mode === 'fix' ? go('home') : open(s, c)}>Stop practice</button></p>}</div>;
}
export const Review = ({ log }) => { const bad = log.filter(l => !l.ok); return bad.length > 0 && <div className="card"><h2>Learn from what you missed</h2>{bad.map((l, i) => <div className="rev" key={i}><Html style={{ fontWeight: 700, marginBottom: 6 }} h={l.it.q} /><p>{l.p == null ? 'No answer given.' : 'You chose: ' + plain(l.p)}</p><p style={{ color: 'var(--ok)' }}><strong>Correct answer: {plain(l.it.a)}</strong></p>{l.it.x && <Html as="p" h={l.it.x} />}</div>)}</div>; };
export function Result({ mode, s, c, len, out, log, right }) {
  const { P, a, g, change, go, open, start } = useApp(), near = right >= len - 1;
  if (mode !== 'quiz') return <div className="narrow"><div className="card res"><Ring v={right} of={len}>{right}/{len}</Ring><Title>{right} of {len} right</Title><p>{mode === 'fix' ? (right ? right + ' removed from your list. ' : '') + (right < len ? 'Try the others again tomorrow.' : '') : near ? 'You are ready for the quiz.' : 'Read the key ideas again, or practise with new questions.'}</p><div className="row">{mode === 'fix' ? <button className="go" onClick={() => go('home')}>Back to my page</button> : <><button className={near ? 'go' : ''} onClick={() => start('quiz', s, c)}>Take the quiz</button><button className={near ? '' : 'go'} onClick={() => start('prac', s, c)}>Practise again</button><button onClick={() => open(s, c)}>Read the lesson</button></>}</div></div></div>;
  const ok = !out && right >= g.need, more = g.sub[s].ch[c + 1], up = ok && full(P, a) && a < 5;
  return <div className="narrow">{ok && a < 4 && <Confetti />}<div className="card res">{a < 4 ? <><Stars n={out ? 0 : right === len ? 3 : ok ? 2 : right ? 1 : 0} />{ok && <Pip n={total(P)} />}</> : <Ring v={out ? 0 : right} of={len}>{out ? '–' : `${right}/${len}`}</Ring>}<Title>{out ? 'The quiz has ended' : ok ? 'You passed!' : a ? 'Not yet. You are getting there' : 'Good try! Let us watch again.'}</Title><p>{out ? 'The page was left twice. Go over the lesson, then start a new quiz.' : `${right} of ${len} right. ` + (ok ? a < 4 ? 'Pip grew longer!' : 'This chapter is done.' : `You need ${g.need}. The next quiz will have a new mix of questions.`)}</p>
    <div className="row">{up ? <button className="go" onClick={() => { change(p => { p.at = a + 1; }); go('home'); }}>Move up to {AGES[a + 1].n.toLowerCase()}</button> : ok ? more ? <button className="go" onClick={() => open(s, c + 1)}>Next: {more.t}</button> : <button className="go" onClick={() => go('home')}>Choose another subject</button> : <button className="go" onClick={() => open(s, c)}>{a ? 'Read the lesson' : 'Watch again'}</button>}<button onClick={() => go('subject', { s })}>All chapters</button></div></div>{a > 1 && <Review log={log} />}</div>;
}
