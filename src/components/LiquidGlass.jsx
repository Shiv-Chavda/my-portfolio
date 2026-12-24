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
      const el = e.target.closest('a,button');
      const i = controls.indexOf(el);
      if (i < 0) return;
      const rect = element.getBoundingClientRect();
      let dx = e.type === 'focusin' ? 0 : e.clientX - rect.left - centers[i];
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
      element.removeAttribute('data-lens');
      cancelAnimationFrame(frame);
      frame = 0;
      controls.forEach((el) => {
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
        if (e.pointerType === 'touch') hide();
      },
    };
    for (const [key, fn] of Object.entries(events)) element.addEventListener(key, fn);
    return () => {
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
