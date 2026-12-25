import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Icon } from './art.jsx';
export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
// Lesson text and pictures are HTML written in src/data. Never pass typed text from a person to this.
export const Html = ({ as: Tag = 'div', h, ...p }) => <Tag {...p} dangerouslySetInnerHTML={{ __html: h }} />;
export const Bar = ({ v, of }) => <div className="bar" role="img" aria-label={`${v} of ${of}`}><i style={{ width: (of ? v / of * 100 : 0) + '%' }} /></div>;
export function Title({ children, ...p }) { const r = useRef(); useEffect(() => { r.current.focus({ preventScroll: true }); }, []); return <h1 tabIndex={-1} ref={r} {...p}>{children}</h1>; }
export const Steps = ({ n }) => <ol className="steps">{['Learn', 'Practise', 'Quiz'].map((t, i) => <li key={t} className={i < n ? 'was' : i === n ? 'on' : ''}><span>{i < n ? <Icon i="check" /> : i + 1}</span>{t}</li>)}</ol>;
export const Back = ({ to, children }) => <button className="back" onClick={to}><Icon i="back" />{children}</button>;
export const Busy = ({ on, children, ...p }) => <button {...p} disabled={on || p.disabled}>{on ? 'Please wait' : children}</button>;
export const Field = ({ id, label, hint, ...p }) => <div className="fld"><label htmlFor={id}>{label}</label>{p.rows ? <textarea id={id} name={id} {...p} /> : <input id={id} name={id} {...p} />}{hint && <small>{hint}</small>}</div>;
// A form that shows "Please wait", errors and a success line. "send" receives the typed values.
export function Form({ send, button, done, children, className }) {
  const [st, set] = useState({});
  return <form className={className} onSubmit={async e => { e.preventDefault(); const f = e.currentTarget, v = Object.fromEntries(new FormData(f)); set({ busy: true }); try { const m = await send(v, f); set({ ok: m || done }); } catch (x) { set({ err: x.message }); } }}>{children}{st.err && <p className="err" role="alert">{st.err}</p>}{st.ok && <p className="good" role="status"><Icon i="check" />{st.ok}</p>}<Busy on={st.busy} className="go">{button}</Busy></form>;
}
