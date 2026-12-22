import { useEffect, useState } from 'react';
import { useFx } from '../fx/fxContext';

const words = ['ZAP!', 'POW!', 'BOOM!', 'WHAM!'];
const ignore =
  'a, button, input, textarea, label, dialog, nav, summary, canvas, .bar, .horizon, .flight-bar';

// A comic sound effect wherever an empty part of the page is clicked or tapped.
export default function Burst() {
  const { full } = useFx();
  const [bursts, setBursts] = useState([]);

  useEffect(() => {
    if (!full) return undefined;
    let n = 0;
    const onClick = (e) => {
      if (!e.detail || e.target.closest(ignore) || String(window.getSelection())) return;
      const id = ++n;
      setBursts((b) => [
        ...b.slice(-3),
        { id, x: e.clientX, y: e.clientY, word: words[id % words.length] },
      ]);
    };
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, [full]);

  if (!full) return null;
  return bursts.map((b) => (
    <span
      key={b.id}
      className="burst"
      style={{ left: b.x, top: b.y }}
      aria-hidden="true"
      onAnimationEnd={() => setBursts((all) => all.filter((x) => x.id !== b.id))}
    >
      {b.word}
    </span>
  ));
}
