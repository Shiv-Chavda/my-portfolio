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
  const pins = sections.map((_, i) =>
    point(i / 6, small ? 0.17 : [0.35, 0.54, 0.47, 0.58, 0.37, 0.55, 0.46][i]),
  );
  let path = 'M' + pins[0],
    web = '',
    echo = '';
  const at = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t);
  const segments = pins.slice(1).map((to, i) => {
    const from = pins[i],
      side = i % 2 ? -1 : 1;
    const arc = (swing) => point((i + 0.5) / 6, small ? swing : 0.5 + side * swing);
    const c = arc(small ? (i % 2 ? 0.9 : 1.42) : [0.88, 0.92, 0.73, 0.81, 0.99, 0.94][i]);
    const prefix = path;
    path += 'Q' + c + ' ' + to;
    const quad = (v, t) => at(at(from, v, t), at(v, to, t), t);
    // An offset, tapered stroke picks up the accent colour of the name.
    const flung = arc(small ? 0.24 : i % 2 ? 0.65 : 0.69);
    echo += 'M' + quad(c, 0.11) + 'Q' + flung + ' ' + quad(c, 0.91);
    if (!small && [0, 2, 5].includes(i)) {
      const origin = point((i + (i === 5 ? 0.92 : 0.06)) / 6, side === 1 ? 0.08 : 0.92);
      const spokes = [from, ...[0.19, 0.39, 0.6, 0.81].map((t) => quad(c, t)), to];
      for (const v of spokes) web += 'M' + origin + 'L' + v;
      for (const n of [0.34, 0.58, 0.82]) {
        web += 'M' + at(origin, spokes[0], n);
        spokes.slice(1).forEach((v, j) => {
          web += 'Q' + at(origin, at(spokes[j], v, 0.5), n * 0.78) + ' ' + at(origin, v, n);
        });
      }
    }
    return (t) => {
      const tip = quad(c, t);
      return { d: prefix + 'Q' + at(from, c, t) + ' ' + tip, tip };
    };
  });
  return { pins, segments, path, web, echo };
}
export default function Thread() {
  const ref = useRef(),
    tip = useRef({ x: 0, y: 0 });
  useLayoutEffect(() => {
    const nav = ref.current,
      endpoint = tip.current;
    const anchors = [...nav.querySelectorAll('a')];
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
      nav.style.setProperty('--progress', value);
      nav.dataset.started = String(scrollY > 80);
      let i = 0;
      while (i < 5 && value >= stops[i + 1]) i++;
      const t = (value - stops[i]) / (stops[i + 1] - stops[i]);
      const {
        d,
        tip: [x, y],
      } = geometry.segments[i](t);
      trace.setAttribute('d', d);
      endpoint.x = rect.left + x;
      endpoint.y = rect.top + y;
      endpoint.wake?.();
      const current = stops.findLastIndex((stop) => value >= stop - 0.001);
      anchors.forEach((a, index) => {
        const passed = String(index <= current);
        if (a.dataset.passed !== passed) a.dataset.passed = passed;
        if (index === current && !a.hasAttribute('aria-current'))
          a.setAttribute('aria-current', 'location');
        else if (index !== current) a.removeAttribute('aria-current');
      });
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
      nav.querySelector('.echo').setAttribute('d', geometry.echo);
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
      <nav ref={ref} aria-label="Reading progress" className="thread" data-lg-ignore="">
        <svg aria-hidden="true">
          <path className="mesh" />
          <path className="echo" />
          <path className="base" />
          <path className="trace" />
        </svg>
        {sections.map(([id, name]) => (
          <a key={id} href={'#' + id} aria-label={'Jump to ' + name}>
            <svg className="knot" aria-hidden="true" viewBox="-20 -20 40 40">
              <path d="M0-18Q1-6 12-12Q6-1 18 0Q6 1 12 12Q1 6 0 18Q-1 6-12 12Q-6 1-18 0Q-6-1-12-12Q-1-6 0-18Z" />
              <circle r="5" />
            </svg>
            <b>{name}</b>
          </a>
        ))}
      </nav>
      <Spider tip={tip} />
    </>
  );
}
