// Little sparkles and cheers, drawn straight on the page so they are fast
const COL = ['#ffd23f', '#ff6b5e', '#4cb963', '#3f9bf5', '#f36ca4', '#9a6bea'], calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export function spray(x, y, n = 14, far = 110) {
  if (calm()) return;
  for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = Math.PI * 2 * i / n + Math.random() * .4, r = far * (.55 + Math.random() * .6), s = 10 + Math.random() * 14; e.className = 'fxs'; e.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${COL[i % 6]}`; document.body.append(e);
    e.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(200deg) scale(1)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 40}px) rotate(320deg) scale(0)`, opacity: 0 }], { duration: 620 + Math.random() * 260, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => e.remove(); }
}
export const burst = el => { const r = el.getBoundingClientRect(); spray(r.x + r.width / 2, r.y + r.height / 2, 18, Math.max(90, r.width * .8)); };
export function shout(text) { const e = document.createElement('div'); e.className = 'fxt'; e.textContent = text; e.setAttribute('aria-hidden', 'true'); document.body.append(e); setTimeout(() => e.remove(), 1300); }
let run = 0;
export const STREAKS = ['Three in a row! Amazing!', 'Five in a row! You are a superstar!'];
export const streakOff = () => { run = 0; };
export const streakUp = () => { run++; if (run === 3) { shout('3 in a row!'); return STREAKS[0]; } if (run % 5 === 0) { shout(run + ' in a row!'); if (run === 5) return STREAKS[1]; } return null; };
// Every touch leaves a few sparkles
export const touch = e => { if (e.pointerType !== 'mouse' || e.buttons) spray(e.clientX, e.clientY, 5, 42); };
