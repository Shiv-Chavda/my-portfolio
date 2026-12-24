import { useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { FxContext } from './fxContext';
import { play, sound, stop, tracks, unlock, volumes } from './audio';

const defaults = {
  theme: 'auto',
  time: 720,
  sync: false,
  graphics: 'Auto',
  music: 42,
  effects: 38,
  sfx: false,
  track: 0,
};
function load() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem('verse-2')) };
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
  const [playing, setPlaying] = useState(false);
  const [minutes, setMinutes] = useState(indiaTime);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const system = useMedia('(prefers-color-scheme: dark)');
  const weak =
    navigator.connection?.saveData || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
  const quality = prefs.graphics === 'Auto' ? (weak ? 'Low' : 'Auto') : prefs.graphics;
  const full = !reduced && quality !== 'Low';
  const time = prefs.sync ? minutes : prefs.time;
  const dark =
    prefs.theme === 'system'
      ? system
      : prefs.theme === 'auto'
        ? time < 390 || time >= 1080
        : prefs.theme === 'dark';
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
    const hover = (e) => {
      if (!prefs.sfx) return;
      const el = e.target.closest('button,a,summary');
      if (
        e.pointerType === 'mouse' &&
        !e.target.closest('.notes') &&
        el &&
        !el.contains(e.relatedTarget)
      )
        sound('hover');
    };
    const click = (e) => {
      if (e.target.closest('.notes') || !e.target.closest('button,a,summary') || !prefs.sfx) return;
      unlock();
      volumes(prefs.music, prefs.effects);
      sound(e.target.closest('[data-swing]') ? 'swing' : 'click');
    };
    document.addEventListener('pointerover', hover);
    document.addEventListener('click', click, true);
    return () => {
      clearInterval(id);
      document.removeEventListener('pointerover', hover);
      document.removeEventListener('click', click, true);
    };
  }, [prefs.sfx, prefs.music, prefs.effects]);
  useEffect(() => stop, []);
  function theme(value) {
    if (!full || !document.startViewTransition) return update({ theme: value });
    document.startViewTransition(() => flushSync(() => update({ theme: value })));
  }
  function toggleSound() {
    if (!prefs.sfx && unlock()) {
      volumes(prefs.music, prefs.effects);
      sound('click');
    }
    update({ sfx: !prefs.sfx });
  }
  function music(index) {
    const next = (index + tracks.length) % tracks.length;
    if (playing && next === prefs.track) {
      stop();
      setPlaying(false);
      return;
    }
    update({ track: next });
    setPlaying(play(next));
    volumes(prefs.music, prefs.sfx ? prefs.effects : 0);
  }
  return (
    <FxContext.Provider
      value={{ prefs, update, dark, full, time, theme, quality, playing, music, toggleSound }}
    >
      {children}
    </FxContext.Provider>
  );
}
