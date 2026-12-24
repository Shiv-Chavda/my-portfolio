import { useEffect, useRef } from 'react';
import { useFx } from '../fx/fxContext';

// The same tiny companion hangs from the header and rides the reading indicator.
export function Pip({ small = false }) {
  return (
    <svg className="pip" viewBox="0 0 140 120" fill="none" aria-hidden="true">
      <g stroke="#13131c" strokeWidth={small ? 8 : 5} strokeLinecap="round" strokeLinejoin="round">
        {[0, 1].map((i) => (
          <g key={i} transform={i ? 'translate(140 0) scale(-1 1)' : undefined}>
            <path d="M43 47Q35 28 24 24L14 38M38 55Q26 42 16 45L6 64M37 65Q17 58 15 71L11 87M47 76Q26 79 27 88L28 100" />
          </g>
        ))}
        <path
          fill="#20202b"
          d="M33 56Q31 24 57 21L53 15L65 19L68 11L74 19L84 15L83 22Q108 25 108 58Q110 91 71 93Q31 92 33 56Z"
        />
        <path
          d="M91 88Q113 77 134 100L120 99L121 107Q108 94 90 96ZM87 87Q113 90 111 113L102 106L97 111Q99 100 87 96Z"
          fill="#ff2446"
          strokeWidth="3.5"
        />
        <path
          d="M40 79Q64 91 99 80Q105 84 100 92Q72 104 41 92Q36 87 40 79Z"
          fill="#ff2947"
          strokeWidth="3.5"
        />
      </g>
      <path d="M48 88Q55 91 62 91M95 87L91 91" stroke="#ff927a" strokeWidth="3" strokeLinecap="round" />
      {[-1, 1].map((k) => (
        <g key={k} transform={'translate(' + (70 + k * 16) + ' 54)'}>
          <g className="eye">
            <ellipse rx="14" ry="18" fill="#fffdf5" />
            <g className="pupil">
              <ellipse rx="9.5" ry="12.5" fill="#10101a" />
              <circle cx="-3" cy="-5" r="4.2" fill="white" />
              <circle cx="4" cy="4" r="2.2" fill="#8fe8ff" />
            </g>
          </g>
          <ellipse cx={k * 9} cy="18" rx="5.2" ry="2.7" fill="#fa6679" />
        </g>
      ))}
      <path stroke="#fff8f4" d="M66 73q4 5 8 0" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export default function Spider() {
  const ref = useRef();
  const { full } = useFx();
  useEffect(() => {
    const root = ref.current,
      pet = root.querySelector('button'),
      silk = root.querySelector('line');
    let x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      drag = null,
      frame = 0,
      previous = 0,
      visible = false,
      timeout;
    let width, height;
    const resize = () => {
      width = root.clientWidth;
      height = root.clientHeight;
      x = Math.max(-width * 0.48, Math.min(width * 0.48, x));
      y = Math.max(-height * 0.65, Math.min(height * 0.46, y));
      paint();
    };
    const size = new ResizeObserver(resize);
    size.observe(root);
    resize();
    function paint() {
      pet.style.transform =
        'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px) rotate(' + -x * 0.15 + 'deg)';
      silk.setAttribute('x2', width / 2 + x);
      silk.setAttribute('y2', height + y);
    }
    function tick(t) {
      frame = 0;
      if (!visible || !full || document.hidden) return;
      const dt = Math.min(0.032, (t - previous) / 1000);
      previous = t;
      if (!drag) {
        const target = Math.sin(t * 0.0015) * Math.min(11, width * 0.07);
        vx += ((target - x) * 22 - 2.9 * vx) * dt;
        vy += ((Math.cos(t * 0.003) * 2 - y) * 56 - 5 * vy) * dt;
        x += vx * dt;
        y += vy * dt;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    function wake() {
      if (!frame && visible && full && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    seen.observe(root);
    function move(e) {
      if (!visible) return;
      if (drag && drag.id === e.pointerId) {
        x = Math.max(-width * 0.48, Math.min(width * 0.48, drag.x + e.clientX - drag.cx));
        y = Math.max(-height * 0.65, Math.min(height * 0.46, drag.y + e.clientY - drag.cy));
        drag.moved ||= Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) > 5;
        paint();
      }
      if (!full || e.pointerType === 'touch') return;
      const r = pet.getBoundingClientRect(),
        dx = e.clientX - r.x - r.width / 2,
        dy = e.clientY - r.y - r.height / 2;
      const mag = Math.max(80, Math.hypot(dx, dy));
      pet.style.setProperty('--look-x', (dx * 3) / mag + 'px');
      pet.style.setProperty('--look-y', (dy * 4) / mag + 'px');
    }
    function love() {
      clearTimeout(timeout);
      root.dataset.happy = 'true';
      timeout = setTimeout(() => delete root.dataset.happy, 1600);
    }
    function start(e) {
      if (e.button !== 0 || drag) return;
      pet.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, cx: e.clientX, cy: e.clientY, x, y, moved: false };
      vx = vy = 0;
    }
    function release(e) {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.moved) vy = -160;
      drag = null;
      if (!full) {
        x = y = 0;
        paint();
      }
      love();
    }
    function click(e) {
      if (e.detail === 0) {
        vy = -160;
        love();
      }
    }
    pet.addEventListener('pointerdown', start);
    pet.addEventListener('lostpointercapture', release);
    pet.addEventListener('click', click);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', wake);
    paint();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      delete root.dataset.happy;
      size.disconnect();
      seen.disconnect();
      pet.removeEventListener('pointerdown', start);
      pet.removeEventListener('lostpointercapture', release);
      pet.removeEventListener('click', click);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [full]);
  return (
    <div className="swing" ref={ref}>
      <svg className="silk" aria-hidden="true">
        <line x1="50%" y1="0" x2="50%" y2="100%" />
      </svg>
      <button aria-label="Give Pip the spider a swing" data-swing>
        <Pip />
        <span aria-hidden="true">♥</span>
      </button>
      <div className="nudge" aria-hidden="true">
        <svg viewBox="0 0 68 42">
          <path d="M3 36Q56 38 48 18C43 7 31 26 43 28Q57 30 62 4M52 9L62 3L65 14" />
        </svg>
        drag me!
      </div>
    </div>
  );
}
