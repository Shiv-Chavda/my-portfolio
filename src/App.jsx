import { useCallback, useEffect, useRef, useState } from 'react';
import Burst from './components/Burst';
import EasterEggs from './components/EasterEggs';
import Hero from './components/Hero';
import Nav from './components/Nav';
import Tape from './components/Tape';
import { useFx } from './fx/fxContext';
import About from './sections/About';
import Contact from './sections/Contact';
import Experience from './sections/Experience';
import GithubActivity from './sections/GithubActivity';
import Projects from './sections/Projects';
import Skills from './sections/Skills';

export default function App() {
  const { full } = useFx();
  const [zoro, setZoro] = useState(false);
  const [wipe, setWipe] = useState(0);
  const timers = useRef([]);

  const jump = (id, behavior) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior });
    history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`);
    // move keyboard focus along with the view
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };

  // sections are drawn by React, so honour links like /#projects once they exist
  useEffect(() => {
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  // In full mode a halftone panel sweeps across and the page changes behind it.
  const navigate = (id) => {
    timers.current.forEach(clearTimeout);
    if (!full) {
      jump(id, 'auto');
      return;
    }
    setWipe((n) => n + 1);
    timers.current = [setTimeout(() => jump(id, 'instant'), 300), setTimeout(() => setWipe(0), 720)];
  };

  const santoryu = useCallback(() => {
    setZoro(true);
    window.scrollTo({ top: 0 });
    setTimeout(() => setZoro(false), 6500);
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <EasterEggs onSantoryu={santoryu} />
      {zoro && (
        <div className="zoro-video-bg">
          <img src="https://media.tenor.com/yNq8PTrXLdgAAAAC/zoro-roronoa-zoro.gif" alt="" />
          <div className="zoro-video-overlay" />
        </div>
      )}
      <Nav onNavigate={navigate} />
      <Hero onNavigate={navigate} zoro={zoro} />
      <Tape />
      <main id="main">
        <About />
        <Experience />
        <Projects />
        <Skills />
        <GithubActivity />
        <Contact />
      </main>
      <footer className="footer">
        <p className="footer-big">To be continued…</p>
        <p>© {new Date().getFullYear()} Shiv Chavda</p>
        <button type="button" className="btn" onClick={() => navigate('top')}>Back to top</button>
      </footer>
      <Burst />
      {wipe > 0 && <div key={wipe} className="wipe" aria-hidden="true" />}
    </>
  );
}
