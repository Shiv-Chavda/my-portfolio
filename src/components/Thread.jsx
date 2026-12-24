import { useEffect, useRef } from 'react';
import { Pip } from './Spider';
const sections = [
  ['top', 'Home'],
  ['projects', 'Work'],
  ['about', 'About'],
  ['experience', 'Experience'],
  ['skills', 'Toolkit'],
  ['github', 'GitHub'],
  ['contact', 'Contact'],
];

export default function Thread() {
  const ref = useRef();
  useEffect(() => {
    const rail = ref.current,
      caption = rail.querySelector('span'),
      targets = sections.map(([id]) => document.getElementById(id));
    const anchors = [...rail.querySelectorAll('a')];
    let scheduled,
      extent = 1;
    function update() {
      scheduled = 0;
      const value = Math.max(0, Math.min(1, scrollY / extent));
      rail.style.setProperty('--progress', value * 100 + '%');
      caption.textContent = Math.round(value * 100) + '%';
      rail.dataset.started = String(scrollY > 80);
    }
    function request() {
      if (!scheduled) scheduled = requestAnimationFrame(update);
    }
    function layout() {
      extent = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      targets.forEach(
        (t, i) => (anchors[i].style.top = Math.min(100, (100 * t.offsetTop) / extent) + '%'),
      );
      request();
    }
    const observer = new ResizeObserver(layout);
    observer.observe(document.body);
    targets.forEach((t) => observer.observe(t));
    window.addEventListener('resize', layout);
    window.addEventListener('scroll', request, { passive: true });
    layout();
    return () => {
      cancelAnimationFrame(scheduled);
      observer.disconnect();
      window.removeEventListener('resize', layout);
      window.removeEventListener('scroll', request);
    };
  }, []);
  return (
    <nav className="thread" ref={ref} aria-label="Reading progress">
      {sections.map(([id, name]) => (
        <a key={id} href={'#' + id} aria-label={'Jump to ' + name}>
          <b>{name}</b>
        </a>
      ))}
      <div className="tracker">
        <Pip small />
        <span>0%</span>
      </div>
    </nav>
  );
}
