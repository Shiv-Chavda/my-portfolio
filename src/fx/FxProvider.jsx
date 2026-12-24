import { useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { tongues } from './pads';
import { FxContext } from './fxContext';
import { prime, sound, strike, unlock, volumes } from './audio';

const defaults = {
  theme: 'auto',
  time: 720,
  sync: false,
  graphics: 'Auto',
  music: 42,
  effects: 38,
  sfx: false,
};
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('verse-2'));
    const result = { ...defaults };
    for (const key of Object.keys(defaults))
      if (typeof saved?.[key] === typeof defaults[key]) result[key] = saved[key];
    // There is no separate override panel any more. Migrate pinned themes
    // to a matching time and restore audible effects for old zero-volume saves.
    if (!result.sync && result.theme !== 'auto') {
      const dark =
        result.theme === 'system'
          ? matchMedia('(prefers-color-scheme: dark)').matches
          : result.theme === 'dark';
      result.time = dark ? 1320 : 720;
    }
    result.theme = 'auto';
    result.graphics = 'Auto';
    if (!result.effects) result.effects = defaults.effects;
    return result;
  } catch {
    return defaults;
  }
}
function useMedia(query) {
  const [matches, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const change = () => set(m.matches);
    m.addEventListener('change', change);
    return () => m.removeEventListener('change', change);
  }, [query]);
  return matches;
}
function indiaTime() {
  const d = new Date(Date.now() + 330 * 60000);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}
export default function FxProvider({ children }) {
  const [prefs, set] = useState(load);

  const [minutes, setMinutes] = useState(indiaTime);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const weak =
    navigator.connection?.saveData || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
  const quality = prefs.graphics === 'Auto' ? (weak ? 'Low' : 'Auto') : prefs.graphics;
  const full = !reduced && quality !== 'Low';
  const time = prefs.sync ? minutes : prefs.time;
  const dark = time < 390 || time >= 1080;
  const update = (patch) => set((prev) => ({ ...prev, ...patch }));
  useLayoutEffect(() => {
    document.documentElement.dataset.fx = full ? 'full' : 'lite';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#121319' : '#faf9f6';
  }, [dark, full]);
  useEffect(() => {
    const save = () => {
      try {
        localStorage.setItem('verse-2', JSON.stringify(prefs));
      } catch {
        /* optional */
      }
    };
    const pending = setTimeout(save, 120);
    window.addEventListener('pagehide', save);
    return () => {
      clearTimeout(pending);
      window.removeEventListener('pagehide', save);
    };
  }, [prefs]);
  useEffect(() => {
    volumes(prefs.music, prefs.sfx ? prefs.effects : 0);
  }, [prefs.music, prefs.sfx, prefs.effects]);
  useEffect(() => {
    const id = setInterval(() => setMinutes(indiaTime()), 10000);
    const target = (e) => e.target.closest('button,a,summary');
    const projectTone = (el) => {
      const pad = tongues[Number(el.dataset.pad)];
      if (pad) strike(pad[1], prefs.effects, true);
    };
    const hover = (e) => {
      const el = target(e);
      if (
        !prefs.sfx ||
        e.pointerType !== 'mouse' ||
        !el ||
        el.contains(e.relatedTarget) ||
        el.closest('.notes')
      )
        return;
      if (el.matches('.project')) projectTone(el);
      else if (el.closest('#skills,#experience,.cover')) sound('paper', 1.5, 0.25, true);
      else if (el.closest('.dock,.tools')) sound('glass', 1.35, 0.27, true);
      else if (el.closest('#github,#contact')) sound('glass', 0.85, 0.26, true);
      else sound('paper', 2, 0.18, true);
    };
    const click = (e) => {
      const el = target(e);
      if (!prefs.sfx || !el || el.closest('.notes,.swing,[data-mute]')) return;
      unlock();
      volumes(prefs.music, prefs.effects);
      if (el.matches('.project')) {
        if (e.pointerType !== 'mouse') projectTone(el);
        else sound('paper');
      } else if (el.matches('.cover'))
        sound('peel', el.getAttribute('aria-pressed') === 'true' ? 1.28 : 1, 1.15);
      else if (el.closest('[data-swing],.thread')) sound('sling');
      else if (el.closest('#skills,#experience')) sound('paper', 0.85);
      else sound('glass');
    };
    function start() {
      if (prefs.sfx) {
        prime();
        volumes(prefs.music, prefs.effects);
      }
    }
    document.addEventListener('pointerdown', start, { once: true, capture: true });
    document.addEventListener('pointerover', hover);
    document.addEventListener('click', click, true);
    return () => {
      clearInterval(id);
      document.removeEventListener('pointerdown', start, true);
      document.removeEventListener('pointerover', hover);
      document.removeEventListener('click', click, true);
    };
  }, [prefs.sfx, prefs.music, prefs.effects]);
  function theme(value) {
    const root = document.documentElement;
    const change = () => update({ theme: 'auto', sync: false, time: value === 'dark' ? 1320 : 720 });
    if (!full) return change();
    root.dataset.rift = value;
    if (!document.startViewTransition) {
      change();
      root.animate(
        [{ transform: 'translateX(-3px)' }, { transform: 'translateX(2px)' }, { transform: 'none' }],
        { duration: 180 },
      );
      return;
    }
    const turn = document.startViewTransition(() => flushSync(change));
    turn.finished.then(() => {
      if (root.dataset.fx !== 'full' || scrollY > 100) return;
      document.querySelector('.intro h1')?.animate(
        [
          { filter: 'drop-shadow(-5px 0 #ff2f53) drop-shadow(4px 1px #15d6db)', translate: '2px 0' },
          { filter: 'drop-shadow(2px 1px #ff2f53) drop-shadow(-2px 0 #15d6db)', translate: '-2px 0' },
          { filter: 'none', translate: '0 0' },
        ],
        { duration: 190, easing: 'steps(5)' },
      );
    });
  }
  function toggleSound() {
    if (!prefs.sfx && unlock()) {
      prime();
      volumes(prefs.music, prefs.effects);
      sound('glass');
    }
    update({ sfx: !prefs.sfx });
  }
  return (
    <FxContext.Provider value={{ prefs, update, dark, full, time, theme, quality, toggleSound }}>
      {children}
    </FxContext.Provider>
  );
}
