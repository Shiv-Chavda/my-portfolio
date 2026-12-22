import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X, Zap, ZapOff } from 'lucide-react';
import { sections } from '../data/content';
import { useFx } from '../fx/fxContext';

export default function Nav({ onNavigate }) {
  const { full, toggle } = useFx();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const [solid, setSolid] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 40);
      // the active section is the last one whose top has passed the upper third
      let current = '';
      for (const { id } of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) current = id;
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = 'contact';
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const wide = window.matchMedia('(min-width: 861px)');
    const onWide = () => wide.matches && setOpen(false);
    const behind = document.querySelectorAll('.hero, .tape-clip, #main, .footer');
    behind.forEach((el) => (el.inert = true));
    document.documentElement.classList.add('menu-open');
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.documentElement.classList.remove('menu-open');
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  const go = (id) => (e) => {
    e.preventDefault();
    setOpen(false);
    // let the menu release its scroll lock before moving
    requestAnimationFrame(() => onNavigate(id));
  };

  return (
    <nav className={`nav${solid || open ? ' is-solid' : ''}`} aria-label="Main">
      <motion.div className="progress" style={{ scaleX: progress }} />
      <div className="nav-inner wrap">
        <a className="brand" href="#top" onClick={go('top')}>
          <img src="/logo.jpg" alt="" width="40" height="39" />
          <span>Shiv</span>
        </a>
        <div className={`nav-links${open ? ' is-open' : ''}`} id="nav-links">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} onClick={go(s.id)} aria-current={active === s.id ? 'true' : undefined}>
              {s.label}
            </a>
          ))}
        </div>
        <button type="button" className="icon-btn fx-toggle" onClick={toggle} aria-pressed={full} aria-label="3D and motion effects" title={full ? 'Turn effects off' : 'Turn effects on'}>
          {full ? <Zap size={18} aria-hidden="true" /> : <ZapOff size={18} aria-hidden="true" />}
          <span>{full ? 'Effects on' : 'Effects off'}</span>
        </button>
        <button type="button" className="icon-btn menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="nav-links" aria-label="Menu">
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>
    </nav>
  );
}
