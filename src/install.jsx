import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './art.jsx';
// Android hands the site an "install" event. We keep it until someone presses the button
let ask = null, done = false; const subs = new Set(), tell = () => subs.forEach(f => f());
if (typeof window !== 'undefined') {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; tell(); });
  addEventListener('appinstalled', () => { ask = null; done = true; tell(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
export const inApp = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
const inside = /FBAN|FBAV|FB_IAB|Messenger|Instagram|TikTok|musical_ly|Viber|Line\//i.test(ua), apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
const useAsk = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => (done ? 'done' : ask ? 'ask' : 'no'));
const Share = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.500l4-4 4 4M7 10H5v11h14V10h-2" fill="none" stroke="#1677ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>, Plus = () => <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="none" stroke="#1f1b3a" strokeWidth="2" /><path d="M12 8v8M8 12h8" stroke="#1f1b3a" strokeWidth="2" strokeLinecap="round" /></svg>, Dots = () => <svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#1f1b3a"><circle cx="12" cy="5" r="2.2" /><circle cx="12" cy="12" r="2.2" /><circle cx="12" cy="19" r="2.2" /></g></svg>, App = () => <img src="/icon-192.png" alt="" />;
const STEPS = inside ? [[<Dots key="d" />, <>Tap the <b>menu</b> (three dots) at the top or bottom.</>], [<App key="a" />, <>Choose <b>Open in {apple ? 'Safari' : 'Chrome'}</b> or <b>Open in browser</b>.</>], [<Icon key="i" i="check" />, <>Press <b>Install</b> again there.</>]]
  : apple ? [[<Share key="s" />, <>Open this page in <b>Safari</b> and tap <b>Share</b>. On newer iPhones, tap the three dots first.</>], [<Plus key="p" />, <>Scroll down and tap <b>Add to Home Screen</b>.</>], [<App key="a" />, <>Tap <b>Add</b>. Little Shelf is now on your phone!</>]]
  : android ? [[<Dots key="d" />, <>In <b>Chrome</b>, tap the <b>three dots</b> at the top right.</>], [<Plus key="p" />, <>Tap <b>Install app</b> or <b>Add to Home screen</b>.</>], [<App key="a" />, <>Tap <b>Install</b>. Little Shelf is now on your phone!</>]]
  : [[<App key="a" />, <>Open <b>little-shelf.nincriz.workers.dev</b> on your phone, in Chrome or Safari.</>], [<Plus key="p" />, <>Press <b>Install</b> there.</>], [<Icon key="i" i="check" />, <>On a computer, Chrome and Edge can install it too. Look for the install sign in the address bar.</>]];
function Steps({ close }) {
  const [ok, setOk] = useState(false);
  useEffect(() => { const k = e => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return <div className="insbg" onClick={e => e.target === e.currentTarget && close()}><div className="ins" role="dialog" aria-modal="true" aria-labelledby="inst"><img src="/icon-192.png" alt="" /><h2 id="inst">{inside ? 'One quick step first' : 'Put Little Shelf on your phone'}</h2><ol>{STEPS.map(([i, t], n) => <li key={n}><span>{i}</span><p>{t}</p></li>)}</ol>{!inside && apple && <p className="sm">Log in once inside the app to see your lessons.</p>}{inside && <button className="insb alt" onClick={() => navigator.clipboard?.writeText(location.origin).then(() => setOk(true)).catch(() => {})}>{ok ? 'Link copied!' : 'Copy the link'}</button>}<button className="insb" autoFocus onClick={close}>Got it</button></div></div>;
}
// The Install button. It hides itself inside the installed app
export default function Install({ cls = 'insb', children }) {
  const s = useAsk(), [show, setShow] = useState(false); if (inApp()) return null;
  if (s === 'done') return <span className="insok" role="status"><Icon i="check" />Installed!</span>;
  const go = async () => { if (!ask) return setShow(true); const e = ask; ask = null; try { await e.prompt(); await e.userChoice; } catch { setShow(true); } tell(); };
  return <><button className={cls} aria-label="Install the Little Shelf app" onClick={go}><svg className="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 10.500l5 5 5-5M4 20h16" /></svg>{children || 'Install'}</button>{show && createPortal(<Steps close={() => setShow(false)} />, document.body)}</>;
}
export const InstallCard = () => { const s = useAsk(); return inApp() || s === 'done' ? null : <section className="wrap"><div className="insc"><img src="/icon-192.png" alt="" /><div><h2>Keep Little Shelf on your phone</h2><p>Open it with one tap, full screen, just like an app. It's free.</p></div><Install>Install the app</Install></div></section>; };
