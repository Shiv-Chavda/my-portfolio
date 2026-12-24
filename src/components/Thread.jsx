import { useLayoutEffect, useRef } from 'react';
import Spider from './Spider';
const sections = [
  ['top', 'Home'],
  ['projects', 'Work'],
  ['about', 'About'],
  ['experience', 'Experience'],
  ['skills', 'Toolkit'],
  ['github', 'GitHub'],
  ['contact', 'Contact'],
];

// Each section is one quadratic arc. Split the current arc at the exact
// reading position so the red path and Pip share an endpoint at every size.
function weave(w, h, small) {
  const point = (a, b) => (small ? [a * w, b * h] : [b * w, a * h]);
  const pins = sections.map((_, i) => point(i / 6, i % 2 ? 0.56 : 0.43));
  let path = 'M' + pins[0],
    web = '';
  const segments = pins.slice(1).map((to, i) => {
    const from = pins[i],
      c = point((i + 0.5) / 6, i % 2 ? 0.04 : 0.96);
    const prefix = path;
    path += 'Q' + c + ' ' + to;
    const back = point((i + 0.5) / 6, i % 2 ? 0.72 : 0.28);
    if (small) web += 'M' + from + 'Q' + back + ' ' + to;
    const at = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const quad = (v, t) => at(at(from, v, t), at(v, to, t), t);
    // Fans of secondary silk are stretched between alternate knots.
    if (!small && i % 2 === 0) {
      const origin = [2, from[1] + 6];
      const spokes = [from, quad(c, 0.24), quad(c, 0.52), quad(c, 0.8), to];
      for (const v of spokes) web += 'M' + origin + 'L' + v;
      for (const n of [0.35, 0.65]) {
        web += 'M' + at(origin, spokes[0], n);
        spokes.slice(1).forEach((v, j) => {
          web += 'Q' + at(origin, at(spokes[j], v, 0.5), n * 0.79) + ' ' + at(origin, v, n);
        });
      }
    }
    return (t) => {
      const tip = quad(c, t);
      return { d: prefix + 'Q' + at(from, c, t) + ' ' + tip, tip };
    };
  });
  return { pins, segments, path, web };
}
export default function Thread() {
  const ref = useRef(),
    tip = useRef({ x: 0, y: 0 });
  useLayoutEffect(() => {
    const nav = ref.current,
      endpoint = tip.current;
    const caption = nav.querySelector('span'),
      anchors = [...nav.querySelectorAll('a')];
    const targets = sections.map(([id]) => document.getElementById(id));
    const trace = nav.querySelector('.trace');
    let frame = 0,
      extent,
      stops,
      rect,
      geometry,
      small;
    function update() {
      frame = 0;
      const value = Math.max(0, Math.min(1, scrollY / extent));
      nav.style.setProperty('--progress', value * 100 + '%');
      nav.dataset.started = String(scrollY > 80);
      caption.textContent = Math.round(value * 100) + '%';
      let i = 0;
      while (i < 5 && value >= stops[i + 1]) i++;
      const t = (value - stops[i]) / (stops[i + 1] - stops[i]);
      const {
        d,
        tip: [x, y],
      } = geometry.segments[i](t);
      trace.setAttribute('d', d);
      endpoint.x = rect.left + x;
      endpoint.y = rect.top + y + (small ? 13 : 0);
      endpoint.wake?.();
      anchors.forEach((a, index) => (a.dataset.passed = String(value >= stops[index] - 0.0001)));
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function layout() {
      extent = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      rect = nav.getBoundingClientRect();
      small = innerWidth <= 800;
      stops = targets.map((el) => el.offsetTop / extent);
      stops[6] = 1;
      for (let i = 5; i > 0; i--) stops[i] = Math.min(stops[i], stops[i + 1] - 0.025);
      geometry = weave(rect.width, rect.height, small);
      nav.querySelector('.base').setAttribute('d', geometry.path);
      nav.querySelector('.mesh').setAttribute('d', geometry.web);
      geometry.pins.forEach(([x, y], i) => {
        anchors[i].style.left = x + 'px';
        anchors[i].style.top = y + 'px';
      });
      request();
    }
    const resize = new ResizeObserver(layout);
    [...targets, nav, document.body].forEach((el) => resize.observe(el));
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', layout);
    layout();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', layout);
      window.removeEventListener('scroll', request);
    };
  }, []);
  return (
    <>
      <nav ref={ref} aria-label="Reading progress" className="thread">
        <svg aria-hidden="true">
          <path className="mesh" />
          <path className="base" />
          <path className="trace" />
        </svg>
        {sections.map(([id, name]) => (
          <a key={id} href={'#' + id} aria-label={'Jump to ' + name}>
            <b>{name}</b>
          </a>
        ))}
        <div className="tracker">
          <span>0%</span>
        </div>
      </nav>
      <Spider tip={tip} />
    </>
  );
}
