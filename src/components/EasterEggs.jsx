import { useEffect, useState } from 'react';
import { sound } from '../fx/audio';

export default function EasterEggs() {
  const [secret, set] = useState('');
  useEffect(() => {
    let recent = '',
      timer;
    const listen = (e) => {
      if (
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.repeat ||
        e.target.closest('dialog,input,select,textarea,[contenteditable]')
      )
        return;
      if (e.key === 'Escape') set('');
      recent = (recent + e.key.toLowerCase()).slice(-60);
      const slash = recent.endsWith('santoryu');
      if (!slash && !recent.endsWith('arrowuparrowdownarrowleftarrowrightenter')) return;
      e.preventDefault();
      sound('swing');
      set(slash ? 'slash' : 'sea');
      clearTimeout(timer);
      timer = setTimeout(() => set(''), 3600);
    };
    window.addEventListener('keydown', listen);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', listen);
    };
  }, []);
  if (!secret) return null;
  return (
    <button className={'secret ' + secret} onClick={() => set('')} aria-label="Close secret">
      <i />
      <i />
      <i />
      <strong>{secret === 'slash' ? 'Santoryu!' : 'The Grand Line'}</strong>
      <small>Secret {secret === 'slash' ? '01' : '02'} / 02 · Tap to return</small>
    </button>
  );
}
