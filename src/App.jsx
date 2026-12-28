import { lessons } from './little/content.js';
import { stopSong } from './little/Music.jsx';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api.js';
import { AGES, DAY, LOOK, blank, draw, hush, key, passed, peso } from './engine.js';
import { PRICES, SELL, TRIAL_DAYS } from '../shared/plans.js';
import { Icon } from './art.jsx';
import { Ctx } from './ui.jsx';
import { Home, Levels, Subject } from './screens/Home.jsx';
import Lesson from './screens/Lesson.jsx';
import { Run, Result } from './screens/Run.jsx';
import { Mock, MockStart, MockResult } from './screens/Mock.jsx';
import Auth from './screens/Auth.jsx';
import { Account, Checkout, Plans } from './screens/Account.jsx';
import { Game } from './screens/Games.jsx';
import { alertSound } from './sound.js';
import { LittleAsk, LittleDraw, LittlePark, LittleGame, LittleGames, LittleGrown, LittleAge, LittleBooks, LittleRead, LittleMusic, LittleSong, LittleHome, LittleLesson, LittleStickers, LittleWorld, Rest, addTime, overTime } from './little/Little.jsx';
import Install from './install.jsx';
import { Privacy, Terms } from './screens/Legal.jsx';

const SCREENS = { home: Home, levels: Levels, subject: Subject, lesson: Lesson, run: Run, result: Result, mockstart: MockStart, mock: Mock, mockresult: MockResult, auth: Auth, account: Account, plans: Plans, checkout: Checkout, game: Game, privacy: Privacy, terms: Terms };
// Ages 3 to 5 have their own screens
const LITTLE = { home: LittleHome, subject: LittleWorld, lesson: LittleLesson, lgames: LittleGames, lgame: LittleGame, ldraw: LittleDraw, lage: LittleAge, lmusic: LittleMusic, lbooks: LittleBooks, lread: LittleRead, lsong: LittleSong, lpark: LittlePark, lstick: LittleStickers, lgrown: LittleGrown, lask: LittleAsk }, CALM = ['home', 'subject', 'lgames', 'lstick', 'lpark', 'lage', 'lmusic', 'lsong', 'lbooks'], NOLIMIT = ['lgrown', 'lask'];
const FULL = ['home', 'levels', 'subject'], PLAIN = ['auth', 'account', 'plans', 'checkout', 'privacy', 'terms'], MEMBER = ['account', 'checkout'];
const STORE = 'little-shelf';
const load = () => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(STORE)) }; } catch { return blank(); } };

export default function App() {
  const [P, setP] = useState(load), [me, setMe] = useState(undefined), [view, setView] = useState({ name: 'home' }), [saved, setSaved] = useState(true);
  const dirty = useRef(false), last = useRef(P), off = useRef(0), who = useRef(null); last.current = P; who.current = me;
  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(P)); } catch {} }, [P]);

  // After logging in, scores earned before logging in are kept too
  const enter = useCallback(d => {
    off.current = d.now - Date.now(); setMe(d);
    setP(l => { const s = d.progress || {}, mine = !l.by || l.by === d.user.mail, best = { ...(s.best || {}) }; if (mine) for (const [k, v] of Object.entries(l.best)) best[k] = Math.max(best[k] || 0, v); dirty.current = true; return { ...blank(), ...(Object.keys(s).length || !mine ? s : l), best, ...(mine ? Object.fromEntries(['park', 'child', 'turn', 'kid', 'limit', 'time', 'extra', 'played', 'slips', 'books'].filter(k => l[k] !== undefined).map(k => [k, typeof l[k] === 'object' ? { ...(s[k] || {}), ...l[k] } : l[k]])) : {}), xp: Math.max(s.xp || 0, mine ? l.xp || 0 : 0), days: { ...(mine ? l.days : {}), ...(s.days || {}) }, fav: [...new Set([...(s.fav || []), ...(mine ? l.fav || [] : [])])], at: (mine ? l.at : null) ?? s.at ?? null, by: d.user.mail }; });
  }, []);
  const refresh = useCallback(async () => { const d = await api('GET', '/me'); off.current = d.now - Date.now(); setMe(d); return d; }, []);
  // The lessons work even when log-in is not available
  useEffect(() => { api('GET', '/me').then(enter).catch(() => setMe(null)); }, [enter]);
  const push = useCallback(async keep => { if (!dirty.current || !who.current) return; dirty.current = false; try { const { by, ...p } = last.current; await api('POST', '/progress', p, keep); setSaved(true); } catch (e) { if (e.status === 401) setMe(null); else { dirty.current = true; setSaved(false); } } }, []);
  useEffect(() => { if (!me || !dirty.current) return; const t = setTimeout(() => push(), 1200); return () => clearTimeout(t); }, [P, me, push]);
  useEffect(() => { if (saved) return; const t = setInterval(() => push(), 8000); return () => clearInterval(t); }, [saved, push]);
  useEffect(() => { const h = () => { if (document.hidden) push(true); }; document.addEventListener('visibilitychange', h); return () => document.removeEventListener('visibilitychange', h); }, [push]);

  // The owner hears a sound and sees a number when a new payment arrives, while the site is open
  const [wait, setWait] = useState(0), seen = useRef(null), isOwner = !!me?.user.owner;
  const checkPay = useCallback(async () => { try { const { wait: n } = await api('GET', '/owner/alerts'); if (seen.current !== null && n > seen.current) { alertSound(); try { new Notification('New payment on Little Shelf', { body: `${n} payment${n === 1 ? '' : 's'} to check` }); } catch {} } seen.current = n; setWait(n); } catch {} }, []);
  useEffect(() => { if (!isOwner) { seen.current = null; setWait(0); return; } checkPay(); const t = setInterval(checkPay, 20000); return () => clearInterval(t); }, [isOwner, checkPay]);
  useEffect(() => { document.title = wait ? `(${wait}) New payment - Little Shelf` : 'Little Shelf by WISP'; }, [wait]);

  const change = useCallback(fn => { dirty.current = true; setP(p => { const n = structuredClone(p); fn(n); return n; }); }, []);
  const gate2 = useRef(false);
  const go = useCallback((name, p = {}) => { hush(); if (LITTLE[name] && name !== 'lgrown') gate2.current = false; setView({ name, ...p, id: Math.random() }); scrollTo(0, 0); }, []);
  const a = AGES[P.at] ? P.at : 7, start0 = view.name === 'levels' || (view.name === 'home' && P.at == null), plain = PLAIN.includes(view.name);
  const app = useMemo(() => {
    const now = Date.now() + off.current, ends = l => { const t = me ? Object.entries(me.plans).filter(([p]) => +p === l || (+p < 6 && l < +p)).map(([, t]) => t) : []; return Math.max(0, ...t); };
    const trial = me ? Math.max(0, Math.ceil((me.start + TRIAL_DAYS * DAY - now) / DAY)) : 0, active = l => ends(l) > now, locked = SELL.includes(a) && !trial && !active(a);
    const free = (s, c) => !locked || c === (a === 0 ? lessons(s, P.kid || 4)[0] : 0) || passed(P, key(a, s, c)); // Chapter 1 and passed chapters are always free
    const gate = () => a === 0 ? go('lask') : me ? go('checkout', { level: a, ended: true }) : go('auth', { why: true });
    const note = !SELL.includes(a) || me === undefined ? null : !me ? <p className="note"><Icon i="lock" /><span>Chapter 1 of every subject is free. <button className="link" onClick={() => go('auth')}>Create an account</button> to open everything free for {TRIAL_DAYS} days.</span></p>
      : active(a) ? null : trial ? <p className="note"><Icon i="clock" /><span>Free trial: {trial} day{trial === 1 ? '' : 's'} left. <button className="link" onClick={() => go('plans')}>See plans</button></span></p>
      : <p className="note"><Icon i="lock" /><span>Your free trial has ended. <button className="link" onClick={() => go('checkout', { level: a })}>Open every chapter for {peso(PRICES[a])}</button></span></p>;
    return { P, a, gate2, g: AGES[a], me, go, change, enter, refresh, setMe, wait, checkPay, trial, active, ends, locked, free, gate, note, now,
      open: (s, c) => free(s, c) ? go('lesson', { s, c }) : gate(),
      start: (mode, s, c) => {
        if (mode === 'fix') { const w = P.wrong.filter(x => x.a === a).slice(-10).reverse().map(x => x.it); return w.length ? go('run', { mode, items: w, len: w.length }) : go('home'); }
        if (!free(s, c)) return gate();
        const ch = AGES[a].sub[s].ch[c]; if (mode === 'prac') return go('run', { mode, s, c, items: draw(ch, 5), len: 5 });
        change(p => { const k = key(a, s, c); p.tries[k] = (p.tries[k] || 0) + 1; }); go('run', { mode, s, c, items: draw(ch, AGES[a].len + 1), len: AGES[a].len });
      },
      leave: async call => { if (call) { await push(); try { await api('POST', '/logout', {}); } catch {} } dirty.current = false; setMe(null); setP(blank()); go('home'); } };
  }, [P, a, me, wait, checkPay, go, change, enter, refresh, push]);
  useEffect(() => { document.documentElement.dataset.lv = start0 || plain ? 'shelf' : LOOK[a]; }, [start0, plain, a]);
  const little = a === 0 && P.at === 0 && !!LITTLE[view.name], over0 = useMemo(() => overTime(P), [view.id]);
  const rest = little && !NOLIMIT.includes(view.name) && overTime(P) && (over0 || CALM.includes(view.name));
  useEffect(() => { if (!little || rest) stopSong(); }, [little, rest]);
  // Counts learning time for the grown-ups page
  const counting = little && !rest && !NOLIMIT.includes(view.name), sec = useRef(0);
  useEffect(() => { if (!counting) return; const save = () => { if (sec.current >= 10) { const s = sec.current; sec.current = 0; change(p => addTime(p, s)); } }, t = setInterval(() => { if (!document.hidden) sec.current += 5; if (sec.current >= 60) save(); }, 5000); return () => { clearInterval(t); save(); }; }, [counting, view.id, change]);
  const Screen = rest ? Rest : little ? LITTLE[view.name] : LITTLE[view.name] && !SCREENS[view.name] ? Home : MEMBER.includes(view.name) && !me ? Auth : SCREENS[view.name];
  return <Ctx.Provider value={app}>
    {!little && <header><div className="wrap row sp"><button className="logo" aria-label="Little Shelf, home" onClick={() => go('levels')}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 5h7v19H3z" fill="#d3401f" /><path d="M11 9h6v15h-6z" fill="#ffc928" /><path d="M19 7l6-2 5 18-6 2z" fill="#1f5fbf" /><path d="M1 25h30v4H1z" fill="#8a4b22" /></svg><span>Little Shelf<small>by WISP</small></span></button>
      <div className="row nav">{start0 && <Install cls="insh" />}{me === undefined ? null : me ? <button className="acct" onClick={() => go('account', wait ? { tab: 'dash' } : {})}><i>{me.user.name[0].toUpperCase()}</i>My account{wait > 0 && <span className="badge" aria-label={`${wait} new payments`}>{wait}</span>}</button> : <button className="go in" onClick={() => go('auth', { mode: 'login' })}><Icon i="user" />Log in</button>}</div></div></header>}
    <main className={little || FULL.includes(view.name) ? '' : 'wrap body'}>{!saved && me && <p className="warn wrap" role="status">Your latest scores are not saved to your account yet. We will keep trying.</p>}<Screen key={view.id} {...view} /></main>
    {(!little || view.name === 'lgrown') && <footer className={little ? 'lfoot' : undefined}><div className="wrap"><b className="fby">Little Shelf by WISP</b><button className="link" onClick={() => go('plans')}>Plans</button><button className="link" onClick={() => go('privacy')}>Privacy</button><button className="link" onClick={() => go('terms')}>Terms</button>{(start0 || (a > 5 && !plain)) && <p className="sm" style={{ margin: 0 }}>Civil Service lessons are independent practice material, not from or approved by the Civil Service Commission.</p>}</div></footer>}
  </Ctx.Provider>;
}
