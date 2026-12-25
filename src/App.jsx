import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api.js';
import { AGES, DAY, LOOK, blank, draw, hush, key, passed } from './engine.js';
import { Ctx } from './ui.jsx';
import Auth from './screens/Auth.jsx';
import { Home, Levels, Subject } from './screens/Home.jsx';
import Lesson from './screens/Lesson.jsx';
import { Run, Result } from './screens/Run.jsx';
import { Mock, MockStart, MockResult } from './screens/Mock.jsx';
import { Account, Checkout, Door, Pay, Plans, Waiting } from './screens/Account.jsx';
import Owner from './screens/Owner.jsx';
import { Privacy, Terms } from './screens/Legal.jsx';

const SCREENS = { home: Home, levels: Levels, subject: Subject, lesson: Lesson, run: Run, result: Result, mockstart: MockStart, mock: Mock, mockresult: MockResult, account: Account, door: Door, pay: Pay, plans: Plans, checkout: Checkout, waiting: Waiting, owner: Owner, privacy: Privacy, terms: Terms };
const NEUTRAL = ['levels', 'account', 'pay', 'plans', 'checkout', 'waiting', 'owner', 'privacy', 'terms'];

export default function App() {
  const [cfg, setCfg] = useState(null), [me, setMe] = useState(undefined), [P, setP] = useState(blank), [view, setView] = useState({ name: location.pathname === '/owner' ? 'owner' : 'home' }), [saved, setSaved] = useState(true), [fail, setFail] = useState('');
  const dirty = useRef(false), last = useRef(P), off = useRef(0), gate = useRef(false);
  last.current = P;

  const enter = useCallback(d => { off.current = d.now - Date.now(); dirty.current = false; setMe(d); setP({ ...blank(), ...d.progress }); }, []);
  const refresh = useCallback(async () => { const d = await api('GET', '/me'); off.current = d.now - Date.now(); setMe(d); return d; }, []);
  useEffect(() => { (async () => { try { setCfg(await api('GET', '/config')); } catch (e) { setFail(e.message); return; } try { enter(await api('GET', '/me')); } catch (e) { e.status === 401 ? setMe(null) : setFail(e.message); } })(); }, [enter]);

  // ---- Saving progress: a moment after each change, and when the page is hidden ----
  const push = useCallback(async keep => {
    if (!dirty.current) return true; dirty.current = false;
    try { await api('PUT', '/progress', last.current, keep); setSaved(true); return true; }
    catch (e) { if (e.status === 401) { setMe(null); return false; } dirty.current = true; setSaved(false); return false; }
  }, []);
  const change = useCallback(fn => { dirty.current = true; setP(p => { const n = structuredClone(p); fn(n); return n; }); }, []);
  useEffect(() => { if (!dirty.current) return; const t = setTimeout(() => push(), 1200); return () => clearTimeout(t); }, [P, push]);
  useEffect(() => { if (saved) return; const t = setInterval(() => push(), 8000); return () => clearInterval(t); }, [saved, push]);
  useEffect(() => { const h = () => { if (document.hidden) push(true); }; document.addEventListener('visibilitychange', h); return () => document.removeEventListener('visibilitychange', h); }, [push]);

  const go = useCallback((name, p = {}) => { hush(); if (location.pathname !== '/') history.replaceState(null, '', '/'); setView({ name, ...p, id: Math.random() }); scrollTo(0, 0); }, []);
  const a = cfg?.open.includes(P.at) ? P.at : cfg?.open.at(-1) ?? 7;
  const app = useMemo(() => {
    if (!cfg || !me) return { cfg, me, P, go, enter };
    const now = Date.now() + off.current, active = l => Object.entries(me.plans).some(([p, t]) => t > now && (+p === l || (+p < 6 && l < +p)));
    const trial = Math.max(0, Math.ceil((me.start + cfg.trial * DAY - now) / DAY)), locked = !trial && !active(a);
    // Free plan: passed chapters stay open, plus one new chapter each week
    const may = k => !locked || passed(P, k) || !P.free || now - P.free.t > 7 * DAY || P.free.k === k;
    const claim = k => { if (locked && !passed(P, k) && P.free?.k !== k) change(p => { p.free = { k, t: now }; }); };
    const open = (s, c) => { const k = key(a, s, c); if (!may(k)) return go('pay'); claim(k); go('lesson', { s, c }); };
    const start = (mode, s, c) => {
      if (mode === 'fix') { const w = P.wrong.filter(x => x.a === a).slice(-10).reverse().map(x => x.it); return w.length ? go('run', { mode, items: w, len: w.length }) : go('home'); }
      const k = key(a, s, c), ch = AGES[a].sub[s].ch[c]; if (!may(k)) return go('pay');
      if (mode === 'prac') return go('run', { mode, s, c, items: draw(ch, 5), len: 5 });
      change(p => { p.tries[k] = (p.tries[k] || 0) + 1; }); go('run', { mode, s, c, items: draw(ch, AGES[a].len + 1), len: AGES[a].len });
    };
    const logout = async () => { await push(); try { await api('POST', '/logout', {}); } catch {} gate.current = false; setMe(null); setP(blank()); go('home'); };
    return { cfg, me, P, a, g: AGES[a], go, enter, refresh, change, push, active, trial, locked, open, start, logout, gate, now, gone: () => { dirty.current = false; setMe(null); setP(blank()); go('home'); } };
  }, [cfg, me, P, a, go, enter, refresh, change, push]);

  const small = me && a === 0 && P.at === 0 && me.user.who === 'parent';
  useEffect(() => { document.documentElement.dataset.lv = !me || NEUTRAL.includes(view.name) || (view.name === 'home' && P.at == null) ? 'pro' : LOOK[a]; }, [me, view, a, P.at]);

  if (fail) return <main className="wrap"><h1>Little Shelf</h1><p>{fail}</p><button className="go" onClick={() => location.reload()}>Try again</button></main>;
  if (me === undefined || !cfg) return <main className="wrap"><h1>Little Shelf</h1><p>Opening your lessons.</p></main>;
  const legal = ['privacy', 'terms'].includes(view.name), Screen = SCREENS[view.name];
  const account = () => small && !gate.current ? go('door') : go('account');
  return <Ctx.Provider value={app}>
    {me && !small && (app.active(a) ? null : <div className="strip"><div className="wrap row sp"><span>{app.trial ? `Free trial: ${app.trial} day${app.trial === 1 ? '' : 's'} left` : 'Free plan'}</span><button onClick={() => go('plans')}>See plans</button></div></div>)}
    <header><div className="wrap row sp"><button className="logo" onClick={() => go('home')}>Little Shelf</button>{me && <div className="row">{!small && <button onClick={() => go('levels')}>Levels</button>}<button onClick={account}>{small ? 'Grown-ups' : 'Account'}</button>{me.user.owner && <button onClick={() => go('owner')}>Owner</button>}</div>}</div></header>
    <main className="wrap">
      {!saved && me && <div className="warn" role="status">Your latest progress is not saved yet. We will keep trying while this page is open.</div>}
      {!me && !legal ? <Auth owner={view.name === 'owner'} /> : <Screen key={view.id} {...view} />}
    </main>
    <footer><div className="wrap"><button className="link" onClick={() => go('privacy')}>Privacy Notice</button><button className="link" onClick={() => go('terms')}>Terms</button><p className="sm" style={{ margin: 0 }}>Independent practice material, not from or approved by the Civil Service Commission.</p></div></footer>
  </Ctx.Provider>;
}
