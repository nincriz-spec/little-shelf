import { useCallback, useEffect, useMemo, useState } from 'react';
import { AGES, LOOK, blank, draw, hush, key } from './engine.js';
import { Ctx } from './ui.jsx';
import { Home, Levels, Subject } from './screens/Home.jsx';
import Lesson from './screens/Lesson.jsx';
import { Run, Result } from './screens/Run.jsx';
import { Mock, MockStart, MockResult } from './screens/Mock.jsx';

const SCREENS = { home: Home, levels: Levels, subject: Subject, lesson: Lesson, run: Run, result: Result, mockstart: MockStart, mock: Mock, mockresult: MockResult };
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
  useEffect(() => { document.documentElement.dataset.lv = start0 ? 'pro' : LOOK[a]; }, [start0, a]);
  const Screen = SCREENS[view.name];
  return <Ctx.Provider value={app}>
    <header><div className="wrap row sp"><button className="logo" onClick={() => go('home')}>Little Shelf</button>{!start0 && <button className="link" onClick={() => go('levels')}>Change level</button>}</div></header>
    <main className="wrap"><Screen key={view.id} {...view} /></main>
    <footer><div className="wrap"><p className="sm" style={{ margin: 0 }}>Your scores are saved only on this device. Civil Service lessons are independent practice material, not from or approved by the Civil Service Commission.</p></div></footer>
  </Ctx.Provider>;
}
