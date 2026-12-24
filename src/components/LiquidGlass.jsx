import { useLayoutEffect, useRef } from 'react';
import { useFx } from '../fx/fxContext';

// Magnify only the glyphs. Stable hit areas let a pointer slide across the dock.
export default function LiquidGlass({ as: Tag = 'div', children, className, ...props }) {
  const root = useRef();
  const { full } = useFx();
  useLayoutEffect(() => {
    const element = root.current;
    const controls = [...element.querySelectorAll(':scope > a,:scope > button')];
    const bubble = element.querySelector('.lens');
    let swipe,
      cancelClickUntil = 0;
    let pos,
      target,
      speed = 0,
      frame = 0,
      centers = [],
      widths = [];
    function measure() {
      centers = controls.map((el) => el.offsetLeft + el.offsetWidth / 2);
      widths = controls.map((el) => el.offsetWidth);
    }
    function draw() {
      frame = 0;
      const error = target - pos;
      speed = full ? (speed + error * 0.23) * 0.63 : 0;
      pos = full ? pos + speed : target;
      const settled = Math.abs(error) < 0.1 && Math.abs(speed) < 0.1;
      if (settled) pos = target;
      const stretch = Math.min(0.42, Math.abs(speed) / 60);
      bubble.style.transform =
        'translate3d(' +
        pos +
        'px,-50%,0) translateX(-50%) scale(' +
        (1 + stretch) +
        ',' +
        (1 - stretch * 0.52) +
        ')';
      controls.forEach((el, i) => {
        const d = pos - centers[i];
        const reach = Math.max(0, 1 - Math.abs(d) / (widths[i] * 1.33));
        el.style.setProperty('--zoom', 1 + 0.34 * reach * reach);
        el.style.setProperty('--shift', -d * reach * 0.16 + 'px');
      });
      if (!settled) frame = requestAnimationFrame(draw);
    }
    function show(e) {
      // A new press always belongs to a new gesture, even if it occurs
      // during the preceding swipe's compatibility-click window.
      if (e.type === 'pointerdown') cancelClickUntil = 0;
      const el = e.target.closest('a,button');
      let i = controls.indexOf(el);
      const rect = element.getBoundingClientRect();
      if (e.type === 'pointerdown' && e.pointerType === 'touch' && element.matches('.dock') && i >= 0) {
        swipe = { id: e.pointerId, startX: e.clientX };
        el.setPointerCapture(e.pointerId);
      }
      if (swipe && swipe.id === e.pointerId && e.type === 'pointermove') {
        const distance = (j) => Math.abs(e.clientX - rect.left - centers[j]);
        i = centers.reduce((best, _, j) => (distance(j) < distance(best) ? j : best), 0);
        swipe.index = i;
        swipe.moved ||= Math.abs(e.clientX - swipe.startX) > 13;
        controls.forEach((node, j) => node.toggleAttribute('data-preview', j === i));
      }
      if (i < 0) return;
      const dx = e.type === 'focusin' ? 0 : e.clientX - rect.left - centers[i];
      target = centers[i] + Math.max(-8, Math.min(8, dx * 0.4));
      if (!element.hasAttribute('data-lens')) {
        pos = target;
        speed = 0;
      }
      element.setAttribute('data-lens', '');
      bubble.style.setProperty('--shine', 50 + dx * 0.9 + '%');
      bubble.style.width = widths[i] + 6 + 'px';
      if (!frame) draw();
    }
    function hide() {
      swipe = null;
      element.removeAttribute('data-lens');
      cancelAnimationFrame(frame);
      frame = 0;
      controls.forEach((el) => {
        el.removeAttribute('data-preview');
        el.style.removeProperty('--zoom');
        el.style.removeProperty('--shift');
      });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    const events = {
      pointermove: show,
      pointerdown: show,
      focusin: show,
      pointerleave: hide,
      pointercancel: hide,
      focusout: hide,
      pointerup: (e) => {
        if (e.pointerType !== 'touch') return;
        if (swipe?.moved && swipe.id === e.pointerId) {
          cancelClickUntil = performance.now() + 420;
          const rect = element.getBoundingClientRect();
          if (
            e.clientY >= rect.top - 24 &&
            e.clientY <= rect.bottom + 24 &&
            e.clientX >= rect.left &&
            e.clientX <= rect.right
          )
            controls[swipe.index].click();
        }
        hide();
      },
    };
    // Ignore the browser's compatibility click on the starting icon after a swipe.
    const cancelDuplicate = (e) => {
      if (e.detail && performance.now() < cancelClickUntil) {
        e.preventDefault();
        e.stopImmediatePropagation();
        cancelClickUntil = 0;
      }
    };
    element.addEventListener('click', cancelDuplicate, true);
    for (const [key, fn] of Object.entries(events)) element.addEventListener(key, fn);
    return () => {
      element.removeEventListener('click', cancelDuplicate, true);
      observer.disconnect();
      hide();
      for (const [key, fn] of Object.entries(events)) element.removeEventListener(key, fn);
    };
  }, [full]);
  return (
    <Tag ref={root} className={className + ' liquid glass'} {...props}>
      {children}
      <i className="lens" aria-hidden="true" />
    </Tag>
  );
}
