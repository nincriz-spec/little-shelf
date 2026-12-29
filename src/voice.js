
// Little Shelf - Preschool Voice System
// Keeps existing recorded voice files and provides a friendlier
// browser voice when a recording is unavailable.

import { cheer } from './sound.js';

// Keep this function unchanged so existing recorded MP3 filenames
// continue to work.
export const id = t => {
  let a = 0xdeadbeef, b = 0x41c6ce57;

  for (const c of t.replace(/\s+/g, ' ').trim()) {
    const n = c.codePointAt(0);
    a = Math.imul(a ^ n, 2654435761);
    b = Math.imul(b ^ n, 1597334677);
  }

  a = Math.imul(a ^ (a >>> 16), 2246822507) ^
      Math.imul(b ^ (b >>> 13), 3266489909);

  b = Math.imul(b ^ (b >>> 16), 2246822507) ^
      Math.imul(a ^ (a >>> 13), 3266489909);

  return (b >>> 0).toString(16).padStart(8, '0') +
    (a >>> 0).toString(16).padStart(8, '0').slice(0, 4);
};

let el;
let turn = 0;
let busy = false;
let last = '';

// Audio recording cache
const store = new Map();
const want = [];
let busyLoads = 0;

// Load recordings before they are needed.
const pump = () => {
  while (busyLoads < 5 && want.length) {
    const k = want.shift();

    if (store.has(k)) continue;

    store.set(k, null);
    busyLoads++;

    fetch(`/voice/${k}.mp3?v=3`)
      .then(r =>
        r.ok && /audio/.test(r.headers.get('content-type') || '')
          ? r.blob()
          : null
      )
      .then(b => {
        if (b) {
          store.set(k, URL.createObjectURL(b));
        } else {
          store.delete(k);
        }
      })
      .catch(() => store.delete(k))
      .finally(() => {
        busyLoads--;
        pump();
      });
  }

  if (store.size > 320) {
    for (const [k, u] of store) {
      if (store.size <= 260) break;

      if (u && !(el && el.src === u)) {
        URL.revokeObjectURL(u);
        store.delete(k);
      }
    }
  }
};

export const getReady = (...lines) => {
  const k = lines.flat(3)
    .filter(Boolean)
    .map(id)
    .filter(x => !store.get(x));

  want.unshift(...k);
  want.length = Math.min(want.length, 200);

  pump();
};

const player = () => {
  if (!el) {
    el = Object.assign(new Audio(), {
      preload: 'auto'
    });
  }

  return el;
};

// Allow audio playback after the first user interaction.
if (typeof document !== 'undefined') {
  document.addEventListener('pointerup', () => {
    const p = player();

    if (!busy && !p.src) {
      p.src = '/voice/quiet.mp3?v=3';
      p.play().catch(() => {});
    }
  }, {
    once: true,
    capture: true
  });
}

// Language support for browser narration.
// Existing character prefixes such as benny| remain supported.
// You can use fil| or tl| at the beginning of a line
// when Filipino narration is needed.
const LANGUAGES = {
  en: 'en-US',
  fil: 'fil-PH',
  tl: 'fil-PH',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  ja: 'ja-JP',
  zh: 'zh-CN',
  ko: 'ko-KR'
};

// Read the language prefix without changing the recorded audio ID.
const languageOf = t => {
  const match = t.match(/^([a-z]{2,3})\|/i);

  if (!match) return 'en-US';

  return LANGUAGES[match[1].toLowerCase()] || 'en-US';
};

// Remove character or language prefixes before speaking.
const spokenText = t => t.replace(/^[a-z]+\|/i, '').trim();

// Preferred English voices for fallback narration.
const GOOD = [
  /natural/i,
  /samantha|ava|allison|karen|moira/i,
  /google us english/i,
  /aria|jenny|zira/i,
  /female/i
];

// Find the best available voice for the requested language.
export function niceVoice(language = 'en-US') {
  if (!('speechSynthesis' in window)) return null;

  const voices = speechSynthesis.getVoices();

  if (!voices.length) return null;

  const lang = language.toLowerCase();
  const base = lang.split('-')[0];

  const matching = voices.filter(v =>
    v.lang.toLowerCase().startsWith(base)
  );

  if (!matching.length) return null;

  // Prefer voices that sound natural and friendly.
  for (const g of GOOD) {
    const found = matching.find(v =>
      g.test(v.name) &&
      !/\b(guy|davis|tony|ryan|male)\b/i.test(v.name)
    );

    if (found) return found;
  }

  return matching[0];
}

// Browser voice fallback.
// Slightly lively, warm and expressive for young children.
const robot = (t, end) => {
  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window)
  ) {
    end();
    return;
  }

  const language = languageOf(t);
  const u = new SpeechSynthesisUtterance(spokenText(t));
  const v = niceVoice(language);

  if (v) u.voice = v;

  u.lang = language;
  u.rate = 0.91;
  u.pitch = 1.16;
  u.volume = 1;

  let finished = false;

  const done = () => {
    if (finished) return;
    finished = true;
    end();
  };

  u.onend = done;
  u.onerror = done;

  speechSynthesis.speak(u);
};

export const talking = () => busy;

export const clock = () =>
  el && busy && !el.paused
    ? [el.currentTime, el.duration || 0]
    : [0, 0];

// Stop the current narration.
export function quiet() {
  turn++;
  busy = false;

  if (el && !el.paused) {
    el.pause();
  }
}

// Pause a song when narration starts.
export const beforeSay = {
  f: null
};

// Main narration function.
export function say(...lines) {
  beforeSay.f?.();

  quiet();

  if (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window
  ) {
    speechSynthesis.cancel();
  }

  const me = ++turn;
  const list = lines.flat().filter(Boolean);

  busy = true;

  getReady(list);

  const next = () => {
    if (me !== turn) return;

    const t = list.shift();

    if (!t) {
      busy = false;
      return;
    }

    const p = player();
    let used = false;

    const over = () => {
      if (used) return;

      used = true;
      next();
    };

    const miss = () => {
      if (used || me !== turn) return;

      used = true;
      robot(t, next);
    };

    p.onended = over;
    p.onerror = miss;

    p.src = store.get(id(t)) || `/voice/${id(t)}.mp3?v=3`;

    p.play().catch(e => {
      if (me !== turn || used) return;

      // If the browser blocks playback, move on rather than
      // leaving the child waiting.
      if (e.name === 'NotAllowedError') {
        over();
      } else {
        miss();
      }
    });
  };

  next();
}

// Continue an activity after narration finishes.
// A child's tap can also move things along immediately.
export function after(ms, fn) {
  const t0 = Date.now();

  let t;
  let off = false;

  const end = () => {
    if (off) return;

    off = true;
    clearTimeout(t);

    document.removeEventListener('pointerdown', skip, true);

    fn();
  };

  const skip = () => {
    if (Date.now() - t0 > 550) {
      end();
    }
  };

  document.addEventListener('pointerdown', skip, true);

  t = setTimeout(function step() {
    if (busy && Date.now() - t0 < 12000) {
      t = setTimeout(step, 40);
    } else {
      end();
    }
  }, ms);

  return () => {
    off = true;
    clearTimeout(t);

    document.removeEventListener('pointerdown', skip, true);
  };
}

// Encouraging preschool phrases.
export const PRAISE = [
  'Yay! You did it!',
  'Wow! You are so smart!',
  'Woohoo! High five!',
  'Yes, yes, yes! Good job!',
  'Amazing! You are a superstar!',
  'Hooray! That was so good!'
];

export const AGAIN = [
  'Oopsie! Try again!',
  'Almost! One more time!',
  'So close! You can do it!',
  "Uh oh! Let's look again!"
];

export const QUICK = [
  'Yes!',
  'Wow!',
  'Yay!',
  'Super!',
  'Woohoo!',
  'You got it!',
  'Great job!',
  'Amazing!'
];

const pick = l => {
  if (!l.length) return '';

  if (l.length === 1) {
    last = l[0];
    return last;
  }

  let x;

  do {
    x = l[Math.floor(Math.random() * l.length)];
  } while (x === last);

  last = x;

  return x;
};

let good = 0;

export const praise = () => {
  good++;

  if (good % 2) cheer();

  return pick(good % 4 ? QUICK : PRAISE);
};

export const again = () => pick(AGAIN);
