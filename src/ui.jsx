import { createContext, useContext, useEffect, useRef } from 'react';
import { Icon } from './art.jsx';
export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
// Lesson text and pictures are HTML written in src/data. Never pass typed text from a person to this.
export const Html = ({ as: Tag = 'div', h, ...p }) => <Tag {...p} dangerouslySetInnerHTML={{ __html: h }} />;
export const Bar = ({ v, of }) => <div className="bar" role="img" aria-label={`${v} of ${of}`}><i style={{ width: (of ? v / of * 100 : 0) + '%' }} /></div>;
export function Title({ children, ...p }) { const r = useRef(); useEffect(() => { r.current.focus({ preventScroll: true }); }, []); return <h1 tabIndex={-1} ref={r} {...p}>{children}</h1>; }
export const Steps = ({ n }) => <ol className="steps">{['Learn', 'Practise', 'Quiz'].map((t, i) => <li key={t} className={i < n ? 'was' : i === n ? 'on' : ''}><span>{i < n ? <Icon i="check" /> : i + 1}</span>{t}</li>)}</ol>;
export const Back = ({ to, children }) => <button className="back" onClick={to}><Icon i="back" />{children}</button>;
