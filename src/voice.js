// Mum's recorded voice for ages 3 to 5. Each line has its own small sound file in public/voice.
// If a line has no file, the phone's own voice reads it.
export const id = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of t.replace(/\s+/g, ' ').trim()) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0').slice(0, 4); };
let el, turn = 0, busy = false, last = '';
const player = () => el ||= Object.assign(new Audio(), { preload: 'auto' });
// Phones only allow sound after the first touch
if (typeof document !== 'undefined') document.addEventListener('pointerup', () => { const p = player(); if (!busy && !p.src) { p.src = '/voice/quiet.mp3'; p.play().catch(() => {}); } }, { once: true, capture: true });
// The nicest voice on this phone or computer, for lines without a recording
const GOOD = [/natural/i, /samantha|ava|allison|karen|moira/i, /google us english/i, /aria|jenny|zira/i, /female/i];
export function niceVoice() { const v = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); for (const g of GOOD) { const f = v.find(x => g.test(x.name) && !/\b(guy|davis|tony|ryan|male)\b/i.test(x.name)); if (f) return f; } return v[0]; }
const robot = (t, end) => { if (!('speechSynthesis' in window)) return end(); const u = new SpeechSynthesisUtterance(t); u.text = t.replace(/^[a-z]+\|/, ''); const v = niceVoice(); if (v) u.voice = v; u.lang = 'en-US'; u.rate = .85; u.pitch = 1.1; u.onend = u.onerror = end; speechSynthesis.speak(u); };
export const talking = () => busy;
export function quiet() { turn++; busy = false; if (el && !el.paused) el.pause(); }
export function say(...lines) {
  quiet(); if ('speechSynthesis' in window) speechSynthesis.cancel(); const me = ++turn, list = lines.flat().filter(Boolean); busy = true;
  const next = () => { if (me !== turn) return; const t = list.shift(); if (!t) { busy = false; return; } const p = player(); let used = false; const over = () => { if (!used) { used = true; next(); } }, miss = () => { if (used || me !== turn) return; used = true; robot(t, next); };
    p.onended = over; p.onerror = miss; p.src = `/voice/${id(t)}.mp3`; p.play().catch(e => { if (e.name === 'NotAllowedError') over(); }); };
  next();
}
// Runs fn after at least ms, and once the voice has finished
export function after(ms, fn) { const t0 = Date.now(); let t = setTimeout(function step() { if (busy && Date.now() - t0 < 12000) t = setTimeout(step, 150); else fn(); }, ms); return () => clearTimeout(t); }
export const PRAISE = ["Yes! Good job, sweetheart!", "That's right! I'm so proud of you!", 'Wonderful! You are so smart!', 'Hooray! You did it!', 'Very good, my love!', 'Yes! You are doing so well!'];
export const AGAIN = ["Almost! Try again. You can do it!", "Good try, sweetheart! Let's try one more time.", "That's okay. Look again, my love.", "So close! Take your time. You can do it!"];
const pick = l => { let x; do x = l[Math.floor(Math.random() * l.length)]; while (x === last); return last = x; };
export const praise = () => pick(PRAISE), again = () => pick(AGAIN);
