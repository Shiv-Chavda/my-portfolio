import Skyline from './Skyline';
import { useEffect, useRef } from 'react';
import { useFx } from '../fx/fxContext';

// Slowly drifting dots connect into strands within reach of the pointer.
export default function Particles() {
  const ref = useRef();
  const { full, dark } = useFx();
  // The skyline is one fixed drawing for the entire document. Let its ink
  // recede as text moves over it without ever swapping the underlying paper.
  useEffect(() => {
    if (!full) return;
    const city = ref.current.parentElement.querySelector('.city');
    let frame = 0;
    function shade() {
      frame = 0;
      const ratio = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.48)));
      const opacity = String(0.89 - 0.78 * ratio * ratio * (3 - 2 * ratio));
      if (city.style.opacity !== opacity) city.style.opacity = opacity;
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(shade);
    }
    shade();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      city.style.removeProperty('opacity');
    };
  }, [full]);
  useEffect(() => {
    if (!full) return;
    const c = ref.current,
      ctx = c.getContext('2d');
    if (!ctx) return;
    let w,
      h,
      dots,
      visible = false,
      frame = 0,
      then = 0;
    let px = -300,
      py = -300;
    function resize() {
      w = c.clientWidth;
      h = c.clientHeight;
      const dpr = Math.min(devicePixelRatio, 1.4);
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      let seed = 187;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const count = Math.min(104, Math.ceil((w * h) / 7400));
      dots = Array.from({ length: count }, () => ({
        u: rand() * w,
        v: rand() * h,
        r: rand() * 1.45 + 0.5,
        a: rand() * 6.28,
      }));
    }
    const size = new ResizeObserver(resize);
    size.observe(c);
    resize();
    function draw(t) {
      frame = 0;
      if (!visible || document.hidden) return;
      frame = requestAnimationFrame(draw);
      // Drifting dots can tick slowly when nobody is interacting.
      if (t - then < (px < 0 ? 50 : 24)) return;
      then = t;
      ctx.clearRect(0, 0, w, h);
      const ink = dark ? '#e5edff' : '#2a2943';
      for (const dot of dots) {
        const x = dot.u + 19 * Math.sin(t * 0.00023 + dot.a),
          y = dot.v + 15 * Math.cos(t * 0.0004 + dot.a);
        const d = Math.hypot(x - px, y - py);
        const near = Math.max(0, 1 - d / 160);
        const left = x + (x - px) * near * 0.5,
          top = y + (y - py) * near * 0.5;
        ctx.globalAlpha = 0.12 + near * 0.58;
        ctx.fillStyle = near > 0.3 ? '#f23f50' : ink;
        ctx.beginPath();
        ctx.arc(left, top, dot.r + near, 0, Math.PI * 2);
        ctx.fill();
        if (near) {
          ctx.globalAlpha = near * 0.5;
          ctx.lineWidth = 0.9;
          ctx.strokeStyle = ink;
          ctx.beginPath();
          ctx.moveTo(left, top);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
      }
    }
    function wake() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function move(e) {
      if (visible && e.pointerType !== 'touch') {
        px = e.clientX;
        py = e.clientY;
      }
    }
    function clear() {
      px = py = -300;
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      wake();
    });
    observer.observe(c);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', clear, { passive: true });
    document.addEventListener('pointerleave', clear);
    document.addEventListener('visibilitychange', wake);
    return () => {
      size.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, w, h);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', clear);
      document.removeEventListener('pointerleave', clear);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [dark, full]);
  return (
    <div className="atmosphere" aria-hidden="true" data-lg-ignore="">
      <Skyline />
      <canvas ref={ref} />
    </div>
  );
}
