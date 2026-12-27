import { useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { tongues } from './pads';
import { FxContext } from './fxContext';
import { prime, sound, strike, unlock, volumes } from './audio';

const defaults = { theme: 'light', music: 42, effects: 38, sfx: true };
const storageKey = 'verse-3';
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return {
      ...defaults,
      theme: saved?.theme === 'dark' ? 'dark' : 'light',
      music: Number.isFinite(saved?.music) ? Math.max(0, Math.min(100, saved.music)) : defaults.music,
      sfx: saved?.sfx !== false,
    };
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
export default function FxProvider({ children }) {
  const [prefs, set] = useState(load);

  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const weak =
    navigator.connection?.saveData || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
  const quality = weak ? 'Low' : 'Auto';
  const full = !reduced && !weak;
  const dark = prefs.theme === 'dark';
  const update = (patch) => set((prev) => ({ ...prev, ...patch }));
  useLayoutEffect(() => {
    document.documentElement.dataset.fx = full ? 'full' : 'lite';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#121319' : '#faf9f6';
  }, [dark, full]);
  useEffect(() => {
    const save = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(prefs));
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
    let pop = 0;
    const target = (e) => e.target.closest('button,a,summary,[data-pad]');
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
      if (el.matches('[data-pad]')) projectTone(el);
      else if (el.closest('#skills,#experience,.cover')) sound('paper', 1.5, 0.25, true);
      else if (el.closest('.dock,.tools')) sound('glass', 1.35, 0.27, true);
      else if (el.closest('#github,#contact')) sound('glass', 0.85, 0.26, true);
      else sound('paper', 2, 0.18, true);
    };
    const click = (e) => {
      const el = target(e);
      if (
        !prefs.sfx ||
        e.target.closest('.notes,.swing,[data-mute],input,textarea,select,[contenteditable]')
      )
        return;
      unlock();
      volumes(prefs.music, prefs.effects);
      if (!el) sound('glass', [1.55, 0.97, 1.19, 1.76, 1.08][pop++ % 5], 0.58);
      else if (el.matches('[data-pad]')) {
        if (e.pointerType !== 'mouse') projectTone(el);
        else sound('paper');
      } else if (el.matches('.cover'))
        sound('peel', el.getAttribute('aria-pressed') === 'true' ? 1.28 : 1, 1.15);
      else if (el.closest('[data-swing],.thread')) sound('sling');
      else if (el.closest('#skills,#experience')) sound('paper', 0.85);
      else sound('glass');
    };
    function start() {
      if (!prefs.sfx) return;
      prime();
      volumes(prefs.music, prefs.effects);
    }
    document.addEventListener('pointerdown', start, { once: true, capture: true });
    document.addEventListener('keydown', start, { once: true, capture: true });
    document.addEventListener('pointerover', hover);
    document.addEventListener('click', click, true);
    return () => {
      document.removeEventListener('keydown', start, true);
      document.removeEventListener('pointerdown', start, true);
      document.removeEventListener('pointerover', hover);
      document.removeEventListener('click', click, true);
    };
  }, [prefs.sfx, prefs.music, prefs.effects]);
  // A single supplied recording can be bundled locally. No third-party player or tracking.
  useEffect(() => {
    const src = import.meta.env.VITE_SOUNDTRACK_URL;
    if (!src || !prefs.sfx) return;
    const song = new Audio(src);
    song.volume = 0.18;
    song.loop = true;
    const play = () => {
      if (song.paused && !document.hidden) song.play().catch(() => {});
    };
    const resume = () => (document.hidden ? song.pause() : play());
    play();
    document.addEventListener('click', play);
    document.addEventListener('keydown', play);
    document.addEventListener('visibilitychange', resume);
    return () => {
      song.pause();
      document.removeEventListener('click', play);
      document.removeEventListener('keydown', play);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [prefs.sfx]);
  function theme(value) {
    const root = document.documentElement;
    const change = () => update({ theme: value });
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
    <FxContext.Provider value={{ prefs, update, dark, full, theme, quality, toggleSound }}>
      {children}
    </FxContext.Provider>
  );
}
