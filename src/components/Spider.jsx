import { useLayoutEffect, useRef } from 'react';
import { prime, sound } from '../fx/audio';
import { useFx } from '../fx/fxContext';

function Headphones() {
  return (
    <g className="phones" stroke="#13131c" strokeLinecap="round" strokeLinejoin="round">
      <path d="M28 51C28 -8 112 -8 112 51" strokeWidth="12" />
      <path d="M28 51C28 -8 112 -8 112 51" stroke="#ffb532" strokeWidth="6" />
      <path d="M34 24Q46 5 72 6" stroke="#fff2aa" strokeWidth="2.5" />
      {[false, true].map((mirror) => (
        <g key={String(mirror)} transform={mirror ? 'translate(140 0) scale(-1 1)' : undefined}>
          <g transform="rotate(-8 29 55)">
            <rect x="25" y="37" width="13" height="34" rx="6" strokeWidth="4" fill="#262740" />
            <rect x="18" y="40" width="14" height="27" rx="6" strokeWidth="3.5" fill="#39d9ed" />
            <path d="M22 51V47Q22 44 26 44" stroke="white" strokeWidth="2.7" />
            <path d="M23 61H27" strokeWidth="2.6" />
          </g>
        </g>
      ))}
    </g>
  );
}

function Dozing() {
  return (
    <g className="dozing" strokeLinecap="round" strokeLinejoin="round">
      <path d="M44 55Q54 65 64 55M76 55Q86 65 96 55" stroke="#fffaf0" strokeWidth="4.5" />
      <ellipse
        className="snore"
        cx="70"
        cy="74"
        rx="3.5"
        ry="4.5"
        fill="#f5909b"
        stroke="#161624"
        strokeWidth="1.5"
      />
      <g className="sleep-letters" stroke="var(--text)" strokeWidth="3.6">
        <path d="M115 14l9 -2 -7 11 9 -2" />
        <path d="M128 0l12 -3 -9 15 12 -3" />
        <path d="M141 -18l15 -3 -12 19 16 -3" />
      </g>
    </g>
  );
}

// The same tiny companion hangs from the header and rides the reading indicator.
function Pip() {
  return (
    <svg className="pip" viewBox="0 0 140 120" fill="none" aria-hidden="true">
      <g stroke="#13131c" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        {[0, 1].map((i) => (
          <g key={i} transform={i ? 'translate(140 0) scale(-1 1)' : undefined}>
            <path className={i ? 'paw' : ''} d="M43 47Q35 28 24 24L14 38" />
            <path d="M38 55Q26 42 16 45L6 64M37 65Q17 58 15 71L11 87M47 76Q26 79 27 88L28 100" />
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
          <g className={k === 1 ? 'eye right-eye' : 'eye'}>
            <ellipse rx="14" ry="18" fill="#fffdf5" />
            <g className="pupil">
              <ellipse rx="9.5" ry="12.5" fill="#10101a" />
              <circle cx="-3" cy="-5" r="4.2" fill="white" />
              <circle cx="4" cy="4" r="2.2" fill="#8fe8ff" />
            </g>
          </g>
          <path
            className="heart-eye"
            d="M0 12C-25-1-8-20 0-9C8-20 25-1 0 12"
            fill="#ff4d69"
            stroke="#ffb8c1"
            strokeWidth="1.25"
          />
          <ellipse cx={k * 9} cy="18" rx="5.2" ry="2.7" fill="#fa6679" />
        </g>
      ))}
      <Headphones />
      <g
        className="tunes"
        fill="var(--text)"
        stroke="var(--text)"
        strokeWidth="2"
        strokeLinejoin="round"
      >
        <path d="M119 15V2l9 3v4l-6-2v10c0 6-11 7-11 2 0-3 4-5 8-4Z" />
        <path d="M14 23V12l8-3v4l-5 2v10c0 5-10 6-10 1 0-3 4-4 7-3Z" />
      </g>
      <Dozing />
      <g className="shades" stroke="#11121b" fill="#171326" strokeWidth="3" strokeLinejoin="round">
        <path d="M36 41H104L100 61Q88 73 76 61L72 48H68L64 61Q52 73 40 61Z" stroke="#ffbf53" />
        <path stroke="#a7edf5" d="M44 54L53 45M48 59L61 46M79 54L88 45M84 59L96 46" />
      </g>
      <path
        className="smile"
        stroke="#fff8f4"
        d="M66 73q4 5 8 0"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const mix = (from, to, t) => from + (to - from) * t;

// Schedule one idle check at a time, even during a stream of pointer events.
const napAfter = 18000;
function watchForNaps(root) {
  let timer, wave, lastInput;
  function doze() {
    timer = null;
    if (document.hidden) return;
    const remaining = lastInput + napAfter - performance.now();
    if (remaining > 0 || root.hasAttribute('data-dragging')) {
      timer = setTimeout(doze, remaining > 0 ? remaining : napAfter);
    } else {
      root.dataset.asleep = 'true';
    }
  }
  function activity() {
    if (document.hidden) return;
    lastInput = performance.now();
    if (timer == null) {
      if (root.dataset.asleep) {
        delete root.dataset.asleep;
        root.dataset.waking = 'true';
        wave = setTimeout(() => delete root.dataset.waking, 800);
      }
      timer = setTimeout(doze, napAfter);
    }
  }
  const events = ['pointermove', 'pointerdown', 'pointerup', 'scroll', 'keydown', 'focus'];
  events.forEach((name) => window.addEventListener(name, activity, { passive: true }));
  document.addEventListener('visibilitychange', activity);
  activity();
  return () => {
    events.forEach((name) => window.removeEventListener(name, activity));
    document.removeEventListener('visibilitychange', activity);
    clearTimeout(timer);
    clearTimeout(wave);
    delete root.dataset.asleep;
    delete root.dataset.waking;
  };
}

// One fixed spider travels from the introduction to the moving end of the web.
// The tether and the body are painted in viewport coordinates in the same frame.
export default function Spider({ tip }) {
  const ref = useRef();
  const { full, prefs } = useFx();
  useLayoutEffect(() => {
    if (full) return watchForNaps(ref.current);
  }, [full]);
  useLayoutEffect(() => {
    const root = ref.current,
      pet = root.querySelector('button'),
      line = root.querySelector('line');
    const perch = document.querySelector('.perch');
    let homeX, homeY, rope, width, height, base, pointer;
    let gazeX = 0,
      gazeY = 0,
      followX,
      followY,
      visits = 0;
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
      const size = mix(base, small ? 35 : 45, progress);
      // Let the line stretch between frames on fast wheel and trackpad jumps.
      const lag = full && riding && !drag ? 1 - Math.exp(-22 * dt) : 1;
      followX = mix(followX ?? tipX, tipX, lag);
      followY = mix(followY ?? tipY, tipY, lag);
      const anchorX = mix(homeX, tipX, progress);
      const anchorY = mix(Math.max(-10, homeY - scrollY - rope), tipY, progress);
      const active = full && !drag;
      const arch = full ? Math.sin(progress * Math.PI) * Math.min(100, homeY * 0.36) : 0;
      const restY = mix(Math.max(50, homeY - scrollY), tipY + (small ? 14 : 34), progress) - arch;
      // Pointer motion only changes the gaze. Body offsets are reserved
      // for explicit tugs and the return spring after release.
      if (drag) {
        x = drag.x - anchorX;
        y = drag.y - restY;
      } else if (active) {
        vx += (-x * 113 - vx * 17) * dt;
        vy += (-y * 122 - vy * 17) * dt;
        x += vx * dt;
        y += vy * dt;
      } else x = y = 0;
      const cx = clamp(anchorX + x + (followX - tipX) * progress, size * 0.47, width - size * 0.47),
        cy = clamp(restY + y + (followY - tipY) * progress, size * 0.39, height - size * 0.45);
      const angle = clamp(-(cx - anchorX) * 0.18 + (progress - previousTrack) * 180, -36, 36);
      const dx = pointer ? pointer.x - cx : 0,
        dy = pointer ? pointer.y - cy : 0;
      const length = Math.max(58, Math.hypot(dx, dy));
      const eyeX = (dx * 3.8) / length,
        eyeY = (dy * 4.5) / length;
      const look = 1 - Math.exp(-20 * dt);
      gazeX = mix(gazeX, eyeX, look);
      gazeY = mix(gazeY, eyeY, look);
      pet.style.setProperty('--look-x', gazeX.toFixed(2) + 'px');
      pet.style.setProperty('--look-y', gazeY.toFixed(2) + 'px');
      previousTrack = progress;
      if (pet.style.width !== size + 'px') pet.style.width = size + 'px';
      pet.style.transform =
        'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%) rotate(' + angle + 'deg)';
      if (root.dataset.riding !== String(riding)) root.dataset.riding = String(riding);
      if (perch.style.opacity !== String(1 - progress)) perch.style.opacity = String(1 - progress);
      line.setAttribute('x1', anchorX);
      line.setAttribute('y1', anchorY);
      line.setAttribute('x2', cx);
      line.setAttribute('y2', cy);
      if (travel !== target) wake();
      const settling =
        Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) > 0.14 ||
        Math.hypot(eyeX - gazeX, eyeY - gazeY) > 0.02 ||
        Math.hypot(tipX - followX, tipY - followY) > 0.1;
      if (active && settling) wake();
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
      if (!full || e.pointerType === 'touch') return;
      pointer = { x: e.clientX, y: e.clientY };
      wake();
    }
    function clear() {
      pointer = null;
      wake();
    }
    function react(tug = false) {
      clearTimeout(timer);
      const mood = tug ? 'swing' : ['love', 'wink', 'cool'][visits++ % 3];
      root.dataset.happy = 'true';
      root.dataset.mood = mood;
      const badge = pet.querySelector('span');
      badge.textContent = { love: '♥', wink: 'Hi!', cool: '✦', swing: 'Whee!' }[mood];
      if (full) {
        for (const a of badge.getAnimations()) a.currentTime = 0;
      }
      timer = setTimeout(() => {
        delete root.dataset.happy;
        delete root.dataset.mood;
      }, 1500);
      wake();
    }
    function release(e) {
      if (drag?.id !== e.pointerId) return;
      const tug = drag.moved;
      if (tug && prefs.sfx) sound('sling', 0.8);
      drag = null;
      delete root.dataset.dragging;
      react(tug);
    }
    function key(e) {
      if (e.detail === 0) {
        if (prefs.sfx) {
          prime();
          sound('sling');
        }
        react();
      }
    }
    const resize = new ResizeObserver(layout);
    resize.observe(perch);
    resize.observe(document.querySelector('.bar'));
    const handlers = [
      [window, 'resize', layout],
      [window, 'scroll', wake],
      [window, 'pointermove', move],
      [window, 'blur', clear],
      [document, 'pointerleave', clear],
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
      delete root.dataset.mood;
      delete root.dataset.dragging;
      delete end.wake;
      handlers.forEach(([el, event, fn]) => el.removeEventListener(event, fn));
    };
  }, [tip, full, prefs.sfx]);
  return (
    <div className="swing" data-lg-ignore="" ref={ref}>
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
