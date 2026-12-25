import { useEffect, useRef } from 'react';
// Notices when someone leaves the page during a quiz or mock exam. Copying is also turned off.
export function useLeave(on, onLeave, onReturn) {
  const f = useRef(); f.current = { onLeave, onReturn };
  useEffect(() => {
    if (!on) return; let gone = false;
    const out = () => { if (!gone) { gone = true; f.current.onLeave(); } }, back = () => { if (gone && !document.hidden) { gone = false; f.current.onReturn(); } };
    const vis = () => document.hidden ? out() : back(), stop = e => e.preventDefault();
    document.addEventListener('visibilitychange', vis); addEventListener('blur', out); addEventListener('focus', back); addEventListener('pointerdown', back, true);
    for (const n of ['copy', 'cut', 'contextmenu']) document.addEventListener(n, stop);
    return () => { document.removeEventListener('visibilitychange', vis); removeEventListener('blur', out); removeEventListener('focus', back); removeEventListener('pointerdown', back, true); for (const n of ['copy', 'cut', 'contextmenu']) document.removeEventListener(n, stop); };
  }, [on]);
}
