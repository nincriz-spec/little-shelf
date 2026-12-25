import { useCallback, useEffect, useMemo, useState } from 'react';
import { AGES, LOOK, blank, draw, hush, key } from './engine.js';
import { Ctx } from './ui.jsx';
import { Home, Levels, Subject } from './screens/Home.jsx';
import Lesson from './screens/Lesson.jsx';
import { Run, Result } from './screens/Run.jsx';
import { Mock, MockStart, MockResult } from './screens/Mock.jsx';

const SCREENS = { home: Home, levels: Levels, subject: Subject, lesson: Lesson, run: Run, result: Result, mockstart: MockStart, mock: Mock, mockresult: MockResult };
const FULL = ['home', 'levels', 'subject'];
const STORE = 'little-shelf';
const load = () => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(STORE)) }; } catch { return blank(); } };

export default function App() {
  const [P, setP] = useState(load), [view, setView] = useState({ name: 'home' });
  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(P)); } catch {} }, [P]);
  const change = useCallback(fn => setP(p => { const n = structuredClone(p); fn(n); return n; }), []);
  const go = useCallback((name, p = {}) => { hush(); setView({ name, ...p, id: Math.random() }); scrollTo(0, 0); }, []);
  const a = AGES[P.at] ? P.at : 7, start0 = view.name === 'levels' || (view.name === 'home' && P.at == null);
  const app = useMemo(() => ({
    P, a, g: AGES[a], go, change,
    open: (s, c) => go('lesson', { s, c }),
    start: (mode, s, c) => {
      if (mode === 'fix') { const w = P.wrong.filter(x => x.a === a).slice(-10).reverse().map(x => x.it); return w.length ? go('run', { mode, items: w, len: w.length }) : go('home'); }
      const ch = AGES[a].sub[s].ch[c];
      if (mode === 'prac') return go('run', { mode, s, c, items: draw(ch, 5), len: 5 });
      change(p => { const k = key(a, s, c); p.tries[k] = (p.tries[k] || 0) + 1; }); go('run', { mode, s, c, items: draw(ch, AGES[a].len + 1), len: AGES[a].len });
    },
  }), [P, a, go, change]);
  useEffect(() => { document.documentElement.dataset.lv = start0 ? 'shelf' : LOOK[a]; }, [start0, a]);
  const Screen = SCREENS[view.name];
  return <Ctx.Provider value={app}>
    <header><div className="wrap row sp"><button className="logo" onClick={() => go('home')}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 5h7v19H3z" fill="#d3401f" /><path d="M11 9h6v15h-6z" fill="#ffc928" /><path d="M19 7l6-2 5 18-6 2z" fill="#1f5fbf" /><path d="M1 25h30v4H1z" fill="#8a4b22" /></svg>Little Shelf</button>{!start0 && <button className="chg" onClick={() => go('levels')}>Change level</button>}</div></header>
    <main className={FULL.includes(view.name) ? '' : 'wrap body'}><Screen key={view.id} {...view} /></main>
    <footer><div className="wrap"><p className="sm" style={{ margin: 0 }}>Your scores are saved only on this device.{(start0 || a > 5) && ' Civil Service lessons are independent practice material, not from or approved by the Civil Service Commission.'}</p></div></footer>
  </Ctx.Provider>;
}
