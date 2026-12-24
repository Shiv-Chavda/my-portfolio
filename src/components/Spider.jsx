import { useLayoutEffect, useRef } from 'react';
import { prime, sound } from '../fx/audio';
import { useFx } from '../fx/fxContext';

// The same tiny companion hangs from the header and rides the reading indicator.
function Pip() {
  return (
    <svg className="pip" viewBox="0 0 140 120" fill="none" aria-hidden="true">
      <g stroke="#13131c" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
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

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const mix = (from, to, t) => from + (to - from) * t;

// One fixed spider travels from the introduction to the moving end of the web.
// The tether and the body are painted in viewport coordinates in the same frame.
export default function Spider({ tip }) {
  const ref = useRef();
  const { full, prefs } = useFx();
  useLayoutEffect(() => {
    const root = ref.current,
      pet = root.querySelector('button'),
      line = root.querySelector('line');
    const perch = document.querySelector('.perch');
    let homeX, homeY, rope, width, height, base;
    let frame = 0,
      last = 0,
      x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      drag,
      timer,
      previousTrack = 0,
      travel = scrollY > 80 ? 1 : 0;
    function layout() {
      const r = perch.getBoundingClientRect();
      width = innerWidth;
      height = innerHeight;
      homeX = r.x + r.width / 2;
      homeY = r.bottom + scrollY;
      rope = r.height;
      base = width <= 600 ? 63 : width <= 800 ? 82 : width <= 980 ? 94 : 108;
      wake();
    }
    function paint(t) {
      frame = 0;
      if (document.hidden) return;
      const dt = Math.min(0.032, Math.max(0, (t - last) / 1000));
      last = t;
      const small = width <= 800;
      // Complete the swing even if the reader stops scrolling mid-flight.
      const target = Number(scrollY > (small ? 55 : 95));
      travel = full ? clamp(travel + Math.sign(target - travel) * dt * 2.55, 0, 1) : target;
      const progress = travel * travel * (3 - 2 * travel);
      const riding = progress === 1;
      const { x: tipX, y: tipY } = tip.current;
      const size = mix(base, small ? 36 : 46, progress);
      const anchorX = mix(homeX, tipX, progress);
      const anchorY = mix(Math.max(-10, homeY - scrollY - rope), tipY, progress);
      const active = full && !drag;
      const sway = active ? Math.sin(t * 0.00155) * (small ? 5 : 10) * (1 - progress) : 0;
      const arch = full ? Math.sin(progress * Math.PI) * Math.min(100, homeY * 0.36) : 0;
      const restY = mix(Math.max(50, homeY - scrollY), tipY, progress) - arch;
      if (drag) {
        x = drag.x - anchorX;
        y = drag.y - restY;
      } else if (active) {
        vx += ((sway - x) * 62 - vx * 9) * dt;
        vy += (((riding ? 0 : Math.cos(t * 0.003) * 2) - y) * 76 - vy * 10) * dt;
        x += vx * dt;
        y += vy * dt;
      } else x = y = 0;
      const cx = clamp(anchorX + x, size * 0.47, width - size * 0.47),
        cy = clamp(restY + y, size * 0.39, height - size * 0.45);
      const angle = clamp(-(cx - anchorX) * 0.18 + (progress - previousTrack) * 180, -36, 36);
      previousTrack = progress;
      pet.style.width = size + 'px';
      pet.style.transform =
        'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%) rotate(' + angle + 'deg)';
      root.dataset.riding = String(riding);
      perch.style.opacity = String(1 - progress);
      line.setAttribute('x1', anchorX);
      line.setAttribute('y1', anchorY);
      line.setAttribute('x2', cx);
      line.setAttribute('y2', cy);
      if (travel !== target) wake();
      if (active && (!riding || Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) > 0.2)) wake();
    }
    function wake() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
    }
    tip.current.wake = wake;
    function start(e) {
      if (e.button !== 0 || drag) return;
      const rect = pet.getBoundingClientRect();
      const px = rect.x + rect.width / 2,
        py = rect.y + rect.height / 2;
      drag = {
        id: e.pointerId,
        x: px,
        y: py,
        dx: px - e.clientX,
        dy: py - e.clientY,
        ox: px,
        oy: py,
        moved: false,
      };
      pet.setPointerCapture(e.pointerId);
      root.dataset.dragging = 'true';
      vx = vy = 0;
      if (prefs.sfx) {
        prime();
        sound('sling', 1.22, 0.68);
      }
      wake();
    }
    function move(e) {
      if (drag && drag.id === e.pointerId) {
        drag.x = clamp(e.clientX + drag.dx, 15, width - 15);
        drag.y = clamp(e.clientY + drag.dy, 15, height - 15);
        drag.moved ||= Math.hypot(drag.x - drag.ox, drag.y - drag.oy) > 9;
        wake();
      }
      if (previousTrack === 1 && !drag) return;
      if (!full || e.pointerType === 'touch') return;
      const rect = pet.getBoundingClientRect();
      const dx = e.clientX - rect.left - rect.width / 2,
        dy = e.clientY - rect.top - rect.height / 2;
      const length = Math.max(80, Math.hypot(dx, dy));
      pet.style.setProperty('--look-x', (dx * 3) / length + 'px');
      pet.style.setProperty('--look-y', (dy * 4) / length + 'px');
    }
    function love() {
      clearTimeout(timer);
      root.dataset.happy = 'true';
      timer = setTimeout(() => delete root.dataset.happy, 1550);
      wake();
    }
    function release(e) {
      if (drag?.id !== e.pointerId) return;
      if (!drag.moved) vy = -160;
      else if (prefs.sfx) sound('sling', 0.8);
      drag = null;
      delete root.dataset.dragging;
      love();
    }
    function key(e) {
      if (e.detail === 0) {
        vy = -175;
        if (prefs.sfx) {
          prime();
          sound('sling');
        }
        love();
      }
    }
    const resize = new ResizeObserver(layout);
    resize.observe(perch);
    resize.observe(document.querySelector('.bar'));
    const handlers = [
      [window, 'resize', layout],
      [window, 'scroll', wake],
      [window, 'pointermove', move],
      [document, 'visibilitychange', wake],
      [pet, 'pointerdown', start],
      [pet, 'lostpointercapture', release],
      [pet, 'click', key],
    ];
    handlers.forEach(([el, event, fn]) => el.addEventListener(event, fn, { passive: true }));
    layout();
    const end = tip.current;
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      resize.disconnect();
      delete root.dataset.happy;
      delete root.dataset.dragging;
      delete end.wake;
      handlers.forEach(([el, event, fn]) => el.removeEventListener(event, fn));
    };
  }, [tip, full, prefs.sfx]);
  return (
    <div className="swing" ref={ref}>
      <svg className="silk" aria-hidden="true">
        <line />
      </svg>
      <button aria-label="Give Pip the spider a swing">
        <Pip />
        <span aria-hidden="true">♥</span>
      </button>
    </div>
  );
}
