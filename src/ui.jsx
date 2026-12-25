import { createContext, useContext, useEffect, useRef } from 'react';
import { total } from './engine.js';
export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
// Lesson text and pictures are HTML written in src/data. Never pass typed text from a person to this.
export const Html = ({ as: Tag = 'div', h, ...p }) => <Tag {...p} dangerouslySetInnerHTML={{ __html: h }} />;
export const Bar = ({ v, of }) => <div className="bar" role="img" aria-label={`${v} of ${of}`}><i style={{ width: (of ? v / of * 100 : 0) + '%' }} /></div>;
export function Title({ children, ...p }) { const r = useRef(); useEffect(() => { r.current.focus({ preventScroll: true }); }, []); return <h1 tabIndex={-1} ref={r} {...p}>{children}</h1>; }
export const Steps = ({ n }) => <ol className="steps">{['Learn', 'Practise', 'Quiz'].map((t, i) => <li key={t} className={i <= n ? 'on' : ''}>{t}</li>)}</ol>;
function Pip({ n, ...p }) {
  const m = Math.min(n, 12), C = ['#d3401f', '#1f5fbf', '#26703a', '#6636b8'], x = 60 + m * 34, y = i => 75 + Math.round(Math.sin(i * .9) * 10);
  return <svg viewBox="0 0 530 125" role="img" aria-label={`Pip the bookworm, ${n} chapters long`} {...p}>
    {Array.from({ length: m }, (_, i) => <g key={i}><circle cx={60 + i * 34} cy={y(i)} r="24" fill={C[i % 4]} /><path d={`M${44 + i * 34} ${y(i) - 8}q6-10 16-9`} stroke="#fff8" strokeWidth="5" fill="none" strokeLinecap="round" /></g>)}
    <circle cx={x} cy="66" r="35" fill="#f08a24" /><path d={`M${x - 22} 50q8-13 22-13`} stroke="#fff8" strokeWidth="6" fill="none" strokeLinecap="round" />
    <circle cx={x - 10} cy="61" r="5.5" fill="#14213d" /><circle cx={x + 14} cy="61" r="5.5" fill="#14213d" /><path d={`M${x - 9} 77q11 11 22 0`} stroke="#14213d" strokeWidth="4" fill="none" strokeLinecap="round" />
    {n >= 6 && <g fill="none" stroke="#14213d" strokeWidth="3"><circle cx={x - 10} cy="61" r="10" /><circle cx={x + 14} cy="61" r="10" /></g>}
    {n >= 10 ? <path d={`M${x - 22} 37l-4-28 14 12 12-17 12 17 14-12-4 28z`} fill="#ffc928" /> : n >= 3 && <path d={`M${x - 22} 37L${x} 3l22 34z`} fill="#d3401f" />}
  </svg>;
}
export const Scene = ({ P }) => <div className="scene"><svg className="bgs" viewBox="0 0 1200 330" preserveAspectRatio="xMidYMax slice">
  <defs><linearGradient id="sk" x2="0" y2="1"><stop stopColor="#7cc9f2" /><stop offset="1" stopColor="#dff4fb" /></linearGradient></defs><path fill="url(#sk)" d="M0 0h1200v330H0z" /><circle cx="805" cy="66" r="42" fill="#ffd23f" />
  <g fill="#fff"><ellipse cx="420" cy="70" rx="62" ry="20" /><circle cx="405" cy="56" r="24" /><circle cx="440" cy="52" r="30" /><ellipse cx="1010" cy="110" rx="70" ry="20" /><circle cx="1000" cy="92" r="30" /><ellipse cx="130" cy="120" rx="64" ry="18" /><circle cx="140" cy="104" r="27" /></g>
  <path fill="#a9dba0" d="M0 245Q220 130 480 215T900 190t300 40v100H0z" /><path fill="#74bf72" d="M0 285Q300 200 640 262t560-26v94H0z" /><path fill="#4fa257" d="M0 315q380-54 700-20t500-14v49H0z" />
  <Pip n={P ? total(P) : 4} x="335" y="178" width="530" height="125" /></svg></div>;
export function Busy({ on, children, ...p }) { return <button {...p} disabled={on || p.disabled}>{on ? 'Please wait' : children}</button>; }
