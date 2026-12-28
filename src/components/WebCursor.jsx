import { useEffect, useRef } from 'react';
import { useFx } from '../fx/fxContext';
import './web-cursor.css';

const targets = 'a[href],button:enabled,summary,[data-key]';
const native = 'dialog,.swing,input,textarea,select,[contenteditable],.gh-scrubber';

// The pointer itself is a native SVG cursor. This short, decorative strand
// can never delay the hotspot or intercept a click.
export default function WebCursor() {
  const strand = useRef();
  const { full } = useFx();
  useEffect(() => {
    if (!full) return;
    const fine = matchMedia('(hover: hover) and (pointer: fine) and (forced-colors: none)');
    const web = strand.current;
    let current,
      motion,
      ax,
      ay,
      x,
      y,
      frame = 0;

    function clear() {
      motion?.cancel();
      motion = current = null;
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function stretch() {
      frame = 0;
      const dx = x - ax,
        dy = y - ay;
      const distance = Math.hypot(dx, dy);
      if (distance > 95 || distance < 4) {
        motion?.cancel();
        return false;
      }
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      web.setAttribute(
        'transform',
        'translate(' + ax + ' ' + ay + ') rotate(' + angle + ') scale(' + distance / 60 + ' 1)',
      );
      return true;
    }

    function move(e) {
      if (!fine.matches || e.pointerType !== 'mouse' || e.buttons || e.target.closest(native)) {
        if (current) clear();
        return;
      }
      const target = e.target.closest(targets);
      if (!target) {
        if (current) clear();
        return;
      }
      x = e.clientX;
      y = e.clientY;
      if (current !== target) {
        clear();
        current = target;
        // Catch a nearby edge once. Travel across child nodes of the same
        // button without restarting the animation or measuring it again.
        const r = target.getBoundingClientRect();
        const side = x < r.left + r.width / 2 ? 1 : -1;
        ax = Math.max(r.left + 4, Math.min(r.right - 4, x + 40 * side));
        ay = y < r.top + r.height / 2 ? r.top + 3 : r.bottom - 3;
        if (!stretch()) return;
        motion = web.firstElementChild.animate(
          [
            { opacity: 0, transform: 'scaleX(.1)' },
            { opacity: 0.92, transform: 'scaleX(1)', offset: 0.16 },
            { opacity: 0.75, transform: 'scaleX(1)', offset: 0.56 },
            { opacity: 0, transform: 'scaleX(0)' },
          ],
          { duration: 680, easing: 'ease-out' },
        );
      } else if (motion?.playState === 'running' && !frame) {
        frame = requestAnimationFrame(stretch);
      }
    }
    const resetEvents = ['blur', 'scroll', 'resize', 'pointerdown', 'keydown'];
    window.addEventListener('pointermove', move, { passive: true });
    resetEvents.forEach((type) => window.addEventListener(type, clear, { passive: true }));
    document.addEventListener('pointerleave', clear);
    fine.addEventListener('change', clear);
    return () => {
      clear();
      window.removeEventListener('pointermove', move);
      resetEvents.forEach((type) => window.removeEventListener(type, clear));
      document.removeEventListener('pointerleave', clear);
      fine.removeEventListener('change', clear);
    };
  }, [full]);
  if (!full) return null;
  return (
    <svg className="cursor-silk" aria-hidden="true" data-lg-ignore="">
      <g ref={strand}>
        <g opacity="0">
          <path
            stroke="var(--text)"
            strokeWidth="1.2"
            d="M0 0Q24 6 60 0M0-7Q20 1 60 0M0 7Q21 13 60 0M10-4Q15-1 10 2Q15 5 10 8M23-2Q28 0 23 3Q28 5 23 8M38 0Q42 2 38 3Q42 4 38 6"
          />
          <path stroke="var(--red)" strokeWidth="1.3" d="M0 1Q22 8 60 0" />
          <path
            fill="var(--red)"
            stroke="var(--card)"
            strokeWidth="1"
            d="M0-6Q1-1 6 0Q1 1 0 6Q-1 1-6 0Q-1-1 0-6Z"
          />
        </g>
      </g>
    </svg>
  );
}
