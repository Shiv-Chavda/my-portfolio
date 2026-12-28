import { useEffect } from 'react';
import { useFx } from '../fx/fxContext';

export default function Burst() {
  const { full } = useFx();
  useEffect(() => {
    if (!full) return;
    const words = [
      'POW!',
      'BAM!',
      'ZAP!',
      'POP!',
      'THWIP!',
      'ZING!',
      'BOOP!',
      'WHAM!',
      'SWISH!',
      'BOP!',
      'KAPOW!',
      'ZIP!',
      'BONK!',
      'SNAP!',
      'PING!',
      'BLIP!',
      'WHIZZ!',
      'KRAK!',
    ];
    let count = 0;
    const current = new Set();
    function pop(e) {
      if (
        e.button !== 0 ||
        e.target.closest('input,textarea,select,.notes,.swing,.gh-calendar,dialog,[contenteditable]') ||
        e.detail === 0
      )
        return;
      if (current.size > 3) return;
      const mark = document.createElement('div');
      mark.className = 'ink-pop';
      mark.setAttribute('aria-hidden', 'true');
      mark.style.left = Math.max(57, Math.min(innerWidth - 57, e.clientX)) + 'px';
      mark.style.top = (e.clientY < 90 ? e.clientY + 55 : e.clientY - 50) + 'px';
      mark.style.setProperty('--twist', count % 2 ? '9deg' : '-11deg');
      mark.style.setProperty('--paper', ['#ffda36', '#ff3a56', '#4fddeb', '#fff5dd'][count % 4]);
      mark.textContent = words[count++ % words.length];
      if (mark.textContent.length > 4)
        mark.style.fontSize = mark.textContent.length > 5 ? '25px' : '29px';
      current.add(mark);
      document.body.append(mark);
      const remove = () => {
        mark.remove();
        current.delete(mark);
      };
      mark.addEventListener('animationend', remove, { once: true });
      mark.addEventListener('animationcancel', remove, { once: true });
    }
    document.addEventListener('click', pop, true);
    return () => {
      document.removeEventListener('click', pop, true);
      current.forEach((el) => el.remove());
    };
  }, [full]);
  return null;
}
