import { useLayoutEffect, useRef } from 'react';
import { capsuleRadii, shape, createGlassScene } from '@moerat/liquid-glass';
import { useFx } from '../fx/fxContext';

// One renderer captures the whole page for both surfaces. Keep controls in
// the DOM, with the same swipe geometry on browsers without GPU support.
let scene,
  users = 0;
function mountSurface(element) {
  scene ??= createGlassScene({
    root: document.getElementById('root'),
    appearance: document.documentElement.dataset.theme || 'light',
    specular: true,
    adaptive: false,
  });
  const handle = scene.addSurface(element, {
    radius: 'capsule',
    material: 'regular',
    floating: true,
    specular: true,
    labelsInGlass: false,
    overhang: 18,
    lensHeight: 52,
  });
  users++;
  return handle;
}
function detach(handle) {
  handle.remove();
  if (--users === 0) {
    scene.destroy();
    scene = null;
  }
}
export default function LiquidGlass({ as: Tag = 'div', children, className, ...props }) {
  const root = useRef();
  const { full, dark } = useFx();
  useLayoutEffect(() => {
    const element = root.current;
    const surface = full ? mountSurface(element) : null;
    const controls = [...element.querySelectorAll(':scope > a,:scope > button')];
    const bubble = element.querySelector('.lens');
    let width,
      height,
      swipe,
      cancelClickUntil = 0;
    let pos,
      target,
      speed = 0,
      last = 0,
      frame = 0,
      centers = [],
      widths = [];
    function measure() {
      height = element.clientHeight;
      centers = controls.map((el) => el.offsetLeft + el.offsetWidth / 2);
      widths = controls.map((el) => el.offsetWidth);
    }
    function draw(now) {
      frame = 0;
      // Damped spring in seconds so the lens has the same feel at 60 and 120 Hz.
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
      last = now;
      const error = pos - target;
      const decay = Math.exp(-20 * dt);
      const phase = 12 * dt;
      const offset = (speed + 20 * error) / 12;
      pos = target + decay * (error * Math.cos(phase) + offset * Math.sin(phase));
      speed = decay * (speed * Math.cos(phase) - (20 * offset + 12 * error) * Math.sin(phase));
      const settled = !full || (Math.abs(pos - target) < 0.08 && Math.abs(speed) < 2);
      if (settled) {
        pos = target;
        speed = last = 0;
      }
      const stretch = Math.min(0.34, Math.abs(speed) / 3100);
      if (surface) {
        const w = width * (1 + stretch),
          h = (height + 5) * (1 - stretch * 0.48);
        const lens = { x: pos - w / 2, y: (height - h) / 2, width: w, height: h };
        surface.setShapes([
          shape('lens', lens, capsuleRadii(lens), { lift: 1, magnify: 1.4, alpha: 1 }),
        ]);
      }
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
        el.style.setProperty('--zoom', 1 + 0.43 * reach * reach);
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
        swipe = { id: e.pointerId, startX: e.clientX, startY: e.clientY, index: i };
        el.setPointerCapture(e.pointerId);
      }
      if (swipe && swipe.id === e.pointerId && e.type === 'pointermove') {
        const distance = (j) => Math.abs(e.clientX - rect.left - centers[j]);
        i = centers.reduce((best, _, j) => (distance(j) < distance(best) ? j : best), 0);
        swipe.index = i;
        swipe.moved ||= Math.abs(e.clientX - swipe.startX) > 13;
        controls.forEach((node, j) => node.toggleAttribute('data-preview', j === i));
      }
      if (i < 0 && e.type === 'pointermove' && e.pointerType === 'mouse') {
        const d = (index) => Math.abs(e.clientX - rect.left - centers[index]);
        i = centers.reduce((closest, _, j) => (d(j) < d(closest) ? j : closest), 0);
      }
      if (i < 0) return;
      const dx = e.type === 'focusin' ? 0 : e.clientX - rect.left - centers[i];
      target = centers[i] + Math.max(-11, Math.min(11, dx * 0.52));
      if (!element.hasAttribute('data-lens')) {
        pos = target;
        speed = 0;
      }
      element.setAttribute('data-lens', '');
      bubble.style.setProperty('--shine', 50 + dx * 0.9 + '%');
      width = Math.max(widths[i], height) + 6;
      bubble.style.width = width + 'px';
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function hide() {
      swipe = null;
      surface?.setShapes([]);
      element.removeAttribute('data-lens');
      cancelAnimationFrame(frame);
      frame = last = 0;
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
      focusout: (e) => {
        if (!element.contains(e.relatedTarget)) hide();
      },
      pointerup: (e) => {
        if (e.pointerType !== 'touch') return;
        if (swipe?.id === e.pointerId) {
          // Some mobile browsers omit the compatibility click when a tap
          // follows a swipe. Resolve both on release, once, at the real point.
          cancelClickUntil = performance.now() + 420;
          const rect = element.getBoundingClientRect();
          if (
            (swipe.moved || Math.abs(e.clientY - swipe.startY) < 14) &&
            e.clientY >= rect.top - 24 &&
            e.clientY <= rect.bottom + 24 &&
            e.clientX >= rect.left &&
            e.clientX <= rect.right
          ) {
            controls[swipe.index].dispatchEvent(
              new PointerEvent('click', {
                pointerType: 'touch',
                clientX: e.clientX,
                clientY: e.clientY,
                bubbles: true,
                cancelable: true,
                detail: 1,
              }),
            );
          }
        }
        hide();
      },
    };
    // Ignore the browser's compatibility click on the starting icon after a swipe.
    const cancelDuplicate = (e) => {
      if (
        e.isTrusted &&
        e.detail &&
        element.contains(e.target) &&
        performance.now() < cancelClickUntil
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        cancelClickUntil = 0;
      }
    };
    window.addEventListener('click', cancelDuplicate, true);
    for (const [key, fn] of Object.entries(events)) element.addEventListener(key, fn);
    return () => {
      window.removeEventListener('click', cancelDuplicate, true);
      observer.disconnect();
      hide();
      if (surface) detach(surface);
      for (const [key, fn] of Object.entries(events)) element.removeEventListener(key, fn);
    };
  }, [full]);
  useLayoutEffect(() => {
    const appearance = dark ? 'dark' : 'light';
    if (scene && scene.appearance !== appearance) scene.configure({ appearance });
  }, [dark, full]);
  return (
    <Tag ref={root} className={className + ' liquid glass'} {...props}>
      {children}
      <i className="lens" aria-hidden="true" />
    </Tag>
  );
}
