
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { hush } from '../engine.js';
import { beforeSay } from '../voice.js';
import { boing, pop, sparkle } from '../sound.js';
import { Icon } from '../art.jsx';
import { useApp } from '../ui.jsx';
import { Animal } from './friends.jsx';
import { PALS } from './pals.js';
import { SONGS } from './songs.js';

// One music player for the whole preschool area.
let au = null;
let st = { id: null, on: false, t: 0, d: 0, rep: false };
let list = SONGS.map(s => s.id);

const subs = new Set();
const files = new Map();

const set = x => {
  st = { ...st, ...x };
  subs.forEach(f => f());
};

const song = id => SONGS.find(s => s.id === id);

// Create the shared audio player.
const el = () => {
  if (au) return au;

  au = new Audio();
  au.preload = 'auto';

  au.addEventListener('timeupdate', () => {
    set({
      t: au.currentTime,
      d: au.duration || st.d
    });
  });

  au.addEventListener('pause', () => set({ on: false }));
  au.addEventListener('play', () => set({ on: true }));

  au.addEventListener('ended', () => {
    if (st.rep) {
      playSong(st.id, 0);
    } else {
      step(1);
    }
  });

  au.addEventListener('error', () => {
    set({ on: false });
  });

  return au;
};

// Load the complete song file for smoother seeking.
const whole = id => {
  if (!files.has(id)) {
    files.set(
      id,
      fetch(`/songs/${id}.mp3?v=3`)
        .then(r => {
          if (!r.ok) throw new Error('Song not found');
          return r.blob();
        })
        .then(b => {
          const u = URL.createObjectURL(b);
          files.set(id, u);
          return u;
        })
        .catch(() => {
          files.delete(id);
          return null;
        })
    );
  }

  return files.get(id);
};

// Load a complete song before jumping to another position.
const swap = async (id, t) => {
  const u = await whole(id);
  const a = el();

  if (!u || st.id !== id) {
    set({ on: false });
    return;
  }

  try {
    if (a.src !== u) {
      a.src = u;
      a.load();

      await new Promise((resolve, reject) => {
        if (a.readyState >= 1) {
          resolve();
          return;
        }

        const loaded = () => {
          clean();
          resolve();
        };

        const failed = () => {
          clean();
          reject(new Error('Unable to load song'));
        };

        const timer = setTimeout(() => {
          clean();
          reject(new Error('Song loading took too long'));
        }, 10000);

        const clean = () => {
          clearTimeout(timer);
          a.removeEventListener('loadedmetadata', loaded);
          a.removeEventListener('error', failed);
        };

        a.addEventListener('loadedmetadata', loaded, { once: true });
        a.addEventListener('error', failed, { once: true });
      });
    }

    if (st.id !== id) return;

    a.currentTime = Math.max(0, Math.min(t, a.duration || t));
    set({ t: a.currentTime });

    await a.play();
  } catch {
    set({ on: false });
  }
};

// Play a song.
export function playSong(id, at) {
  const info = song(id);

  if (!info) return;

  hush();

  const a = el();
  const u = files.get(id);

  if (st.id !== id) {
    set({
      id,
      t: 0,
      d: info.sec,
      on: false
    });

    a.src = typeof u === 'string'
      ? u
      : `/songs/${id}.mp3?v=3`;

    a.load();
  } else if (at != null) {
    swap(id, at);
    return;
  }

  a.play().catch(e => {
    if (e.name === 'NotSupportedError') {
      swap(id, 0);
    } else if (e.name !== 'AbortError') {
      set({ on: false });
    }
  });

  whole(id);
}

const step = n => {
  if (!list.length) return;

  const i = list.indexOf(st.id);
  const next = (i + n + list.length) % list.length;

  playSong(list[next], 0);
};

export const pauseSong = () => {
  if (au && !au.paused) au.pause();
};

export const songOn = () => st.on;

export const stopSong = () => {
  pauseSong();

  if (st.id) {
    set({
      id: null,
      on: false,
      t: 0
    });
  }
};

// Pause music when someone starts speaking.
beforeSay.f = pauseSong;

const useSong = () =>
  useSyncExternalStore(
    f => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => st
  );

const seek = t => {
  set({ t });
  swap(st.id, t);
};

const mmss = t =>
  `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

const Heart = ({ on }) => (
  <svg
    viewBox="0 0 24 24"
    className="mheart"
    fill={on ? '#ff7043' : 'none'}
    stroke={on ? '#ff7043' : '#b8a68a'}
    strokeWidth="2.2"
    aria-hidden="true"
  >
    <path d="M12 20.500C4 15 2.5 11 3.5 7.8 4.8 4 9.5 3.8 12 7.5 14.5 3.8 19.2 4 20.5 7.8 21.5 11 20 15 12 20.500z" />
  </svg>
);

const Play = ({ on }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    {on ? (
      <>
        <rect x="6" y="4.5" width="4.5" height="15" rx="1.8" />
        <rect x="13.5" y="4.5" width="4.5" height="15" rx="1.8" />
      </>
    ) : (
      <path d="M8 4.800q0-1.3 1.2-.7l10.3 7q1.1.9 0 1.800l-10.3 7Q8 20.5 8 19.200z" />
    )}
  </svg>
);

const Note = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M9 18.500a3.5 3 0 11-2-2.700V5.500q0-1 1-1.300l9-2q1-.2 1 .8v12.500a3.5 3 0 11-2-2.700V7L9 8.600z" />
  </svg>
);

const Thumb = ({ s, big }) => (
  <span
    className={'mth' + (big ? ' big' : '')}
    style={{ background: s.c }}
  >
    <Animal dress k={PALS[s.p].k} />
  </span>
);

export { Note };

const useFav = () => {
  const { P, change } = useApp();
  const fav = P.fav || [];

  return [
    fav,
    id => {
      sparkle();

      change(p => {
        const f = p.fav || [];

        p.fav = f.includes(id)
          ? f.filter(x => x !== id)
          : [...f, id];
      });
    }
  ];
};

export const useOpen = () => {
  const { active, trial } = useApp();

  return i => i < 4 || !!trial || !!active(0);
};

// Small player shown while browsing other screens.
export function Mini() {
  const { go } = useApp();
  const s = useSong();
  const x = s.id && song(s.id);

  if (!x) return null;

  return (
    <div className="mmini">
      <button
        className="mmi"
        aria-label={`Now playing ${x.t}. Open`}
        onClick={() => go('lsong', { song: x.id })}
      >
        <Thumb s={x} />
        <span>
          <b>{x.t}</b>
          <small>{x.n}</small>
        </span>
      </button>

      <button
        className="mpp"
        aria-label={s.on ? 'Pause' : 'Play'}
        onClick={() => s.on ? pauseSong() : playSong(x.id)}
      >
        <Play on={s.on} />
      </button>

      <i style={{
        width: s.t / (s.d || x.sec) * 100 + '%'
      }} />
    </div>
  );
}

// Song library.
export function MusicList() {
  const { go } = useApp();
  const s = useSong();
  const [fav, heart] = useFav();
  const can = useOpen();

  const [only, setOnly] = useState(false);

  const l = SONGS
    .map((x, i) => [x, i])
    .filter(([x]) => !only || fav.includes(x.id));

  const hero = SONGS[new Date().getDate() % 4];

  const play = (x, i) => {
    if (!can(i)) return go('lask');

    list = SONGS
      .filter((_, j) => can(j))
      .map(y => y.id);

    playSong(
      x.id,
      s.id === x.id ? undefined : 0
    );

    go('lsong', { song: x.id });
  };

  return (
    <>
      <button
        className="mhero"
        style={{ '--h': hero.c }}
        onClick={() => play(hero, SONGS.indexOf(hero))}
      >
        <span>
          <small>Song of the day</small>
          <b>{hero.t}</b>
          <em><Play />Play</em>
        </span>

        <span className="mh3">
          <Animal dress k={PALS[hero.p].k} talk />
          <Animal dress k="bunny" />
          <Animal dress k="panda" />
        </span>
      </button>

      <div className="mhd">
        <h2>{only ? 'My favorites' : 'All songs'}</h2>

        <button
          className="mfl"
          aria-pressed={only}
          onClick={() => {
            pop();
            setOnly(!only);
          }}
        >
          <Heart on={only} />
          {only ? 'Show all' : 'Favorites'}
        </button>
      </div>

      {l.length ? (
        <ul className="mlist">
          {l.map(([x, i]) => (
            <li
              key={x.id}
              className={s.id === x.id ? 'now' : ''}
            >
              <button
                className="mrow"
                onClick={() => play(x, i)}
              >
                <Thumb s={x} />

                <span>
                  <b>{x.t}</b>
                  <small>{x.n}</small>
                </span>

                {s.id === x.id && s.on && (
                  <span className="meq" aria-label="Playing">
                    <i />
                    <i />
                    <i />
                  </span>
                )}

                {!can(i) ? (
                  <span className="mlk">
                    <Icon i="lock" />
                    <span className="vh">For subscribers</span>
                  </span>
                ) : (
                  <span className="mpl"><Play /></span>
                )}
              </button>

              <button
                className="mhb"
                aria-label={`${fav.includes(x.id) ? 'Remove from' : 'Add to'} favorites: ${x.t}`}
                aria-pressed={fav.includes(x.id)}
                onClick={() => heart(x.id)}
              >
                <Heart on={fav.includes(x.id)} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mnone">Tap a heart to keep a song here.</p>
      )}
    </>
  );
}

// Full song player with lyrics and animated friends.
export function NowPlaying({ id }) {
  const s = useSong();
  const x = song(s.id || id) || SONGS[0];

  const [fav, heart] = useFav();

  const d = s.d || x.sec;

  const cur = x.lines.findIndex(
    l => s.t >= l[0] - 0.15 && s.t < l[1]
  );

  const nx = x.lines.find(l => l[0] > s.t);
  const bar = useRef();

  useEffect(() => {
    if (!s.id) playSong(id, 0);
  }, []);

  const words = cur >= 0
    ? x.lines[cur][2].split(' ')
    : [];

  const k = cur >= 0
    ? Math.floor(
        (s.t - x.lines[cur][0]) /
        (x.lines[cur][1] - x.lines[cur][0]) *
        words.length
      )
    : -1;

  const team = [
    PALS[x.p].k,
    ...['bunny', 'cat', 'frog'].filter(
      z => z !== PALS[x.p].k
    )
  ].slice(0, 3);

  const at = e => {
    const r = bar.current.getBoundingClientRect();

    seek(
      Math.max(
        0,
        Math.min(1, (e.clientX - r.left) / r.width)
      ) * (d - 0.5)
    );
  };

  return (
    <div className={'mnow' + (s.on ? ' on' : '')}>
      <div className="mdisc" style={{ '--h': x.c }}>
        <span className="mring" />

        {team.map((a, i) => (
          <button
            key={a}
            className={'mf' + i}
            aria-label="Make them jump"
            onClick={e => {
              boing();

              e.currentTarget.animate(
                [
                  { translate: '0 0' },
                  { translate: '0 -40px' },
                  { translate: '0 0' }
                ],
                { duration: 420 }
              );
            }}
          >
            <Animal dress k={a} talk={s.on && cur >= 0} />
          </button>
        ))}

        <Note />
      </div>

      <div className="mttl">
        <div>
          <h1>{x.t}</h1>
          <p>Sing along with {PALS[x.p].n}!</p>
        </div>

        <button
          className="mhb"
          aria-label={fav.includes(x.id) ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={fav.includes(x.id)}
          onClick={() => heart(x.id)}
        >
          <Heart on={fav.includes(x.id)} />
        </button>
      </div>

      <p className="mly" aria-live="off">
        {cur >= 0
          ? words.map((w, i) => (
              <span key={i} className={i <= k ? 'y' : ''}>
                {w}{' '}
              </span>
            ))
          : nx
            ? <em>Get ready…</em>
            : <em>Hooray!</em>
        }
      </p>

      <div
        className="mwave"
        ref={bar}
        role="slider"
        tabIndex={0}
        aria-label="Song position"
        aria-valuemin={0}
        aria-valuemax={Math.round(d)}
        aria-valuenow={Math.round(s.t)}
        aria-valuetext={`${mmss(s.t)} of ${mmss(d)}`}
        onPointerDown={at}
        onKeyDown={e => {
          if (e.key === 'ArrowRight') {
            seek(Math.min(d - 1, s.t + 5));
          }

          if (e.key === 'ArrowLeft') {
            seek(Math.max(0, s.t - 5));
          }
        }}
      >
        {x.wave.map((v, i) => (
          <i
            key={i}
            className={i / x.wave.length <= s.t / d ? 'y' : ''}
            style={{ height: 14 + v * 0.86 + '%' }}
          />
        ))}
      </div>

      <div className="mtime">
        <span>{mmss(s.t)}</span>
        <span>{mmss(d)}</span>
      </div>

      <div className="mctl">
        <button
          aria-label="Repeat this song"
          aria-pressed={s.rep}
          onClick={() => {
            pop();
            set({ rep: !st.rep });
          }}
        >
          <Icon i="again" />
        </button>

        <button
          aria-label="Song before"
          onClick={() => step(-1)}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20 5.500v13q0 1.2-1 .5l-9-6.200q-.9-.8 0-1.600L19 5q1-.7 1 .5zM5 5h2.600v14H5z" />
          </svg>
        </button>

        <button
          className="big"
          aria-label={s.on ? 'Pause' : 'Play'}
          onClick={() => s.on ? pauseSong() : playSong(x.id)}
        >
          <Play on={s.on} />
        </button>

        <button
          aria-label="Next song"
          onClick={() => step(1)}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M4 5.500v13q0 1.2 1 .5l9-6.200q.9-.8 0-1.600L5 5q-1-.7-1 .5zM16.4 5H19v14h-2.600z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
