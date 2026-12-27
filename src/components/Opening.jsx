import { useEffect, useState } from 'react';
import { useFx } from '../fx/fxContext';

const key = 'verse-cover';
function firstPage() {
  if (location.hash || scrollY > 10) return false;
  try {
    return !sessionStorage.getItem(key);
  } catch {
    return true;
  }
}
export default function Opening() {
  const { full } = useFx();
  const [open, setOpen] = useState(() => full && firstPage());
  useEffect(() => {
    if (!open) return;
    try {
      sessionStorage.setItem(key, 'seen');
    } catch {
      /* Browsing without storage still works. */
    }
    const skip = () => setOpen(false);
    const events = ['keydown', 'pointerdown', 'wheel', 'scroll'];
    for (const name of events) window.addEventListener(name, skip, { passive: true });
    const timer = setTimeout(skip, 1260);
    return () => {
      clearTimeout(timer);
      for (const name of events) window.removeEventListener(name, skip);
    };
  }, [open]);
  if (!open || !full) return null;
  return (
    <div className="opening" aria-hidden="true" data-lg-ignore="">
      <div className="edition">
        <i />
        SHIV<b>//</b>VERSE
        <i />
      </div>
    </div>
  );
}
