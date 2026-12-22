import Burst from './components/Burst';
import EasterEggs from './components/EasterEggs';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X, ArrowUp } from 'lucide-react';
import Hero from './components/Hero';
import { Dock, Settings, Soundtrack } from './components/Controls';
import About from './sections/About';
import Contact from './sections/Contact';
import Experience from './sections/Experience';
import GithubActivity from './sections/GithubActivity';
import Projects from './sections/Projects';
import Skills from './sections/Skills';
import Lab from './sections/Lab';
import Console from './components/Console';

function Overlay({ name, close, open }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const d = ref.current;
    d.showModal();
    d.querySelector('.prompt')?.focus();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="modal glass"
      ref={ref}
      aria-label={name}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <button className="icon-btn case-close" aria-label="Close" onClick={close}>
          <X />
        </button>
        <h3>{name}</h3>
        {name === 'Settings' ? (
          <Settings />
        ) : name === 'Soundtrack' ? (
          <Soundtrack />
        ) : (
          <Console open={open} close={close} />
        )}
      </div>
    </dialog>
  );
}
export default function App() {
  const [demo, choose] = useState('city');
  const play = (slug) => {
    choose(slug);
    location.hash = 'lab';
  };
  const [panel, open] = useState('');
  useEffect(() => {
    const hash = location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' });
    const keys = (e) => {
      if (
        document.querySelector('dialog[open]') ||
        e.target.closest('input,textarea,select,[contenteditable]')
      )
        return;
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        open('Terminal');
      }
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, []);
  return (
    <>
      <a className="skip" href="#projects">
        Skip to work
      </a>
      <Hero open={open} />
      <div className="rail">
        <Dock open={open} />
      </div>
      <Burst />
      <EasterEggs />
      <main>
        <Projects play={play} openMusic={() => open('Soundtrack')} />
        <About />
        <Experience />
        <Skills />
        <Lab demo={demo} choose={choose} open={open} />
        <GithubActivity />
        <Contact />
      </main>
      <footer className="wrap">
        <span>© {new Date().getFullYear()} Shiv Chavda</span>
        <a href="#top">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
      {panel && <Overlay key={panel} name={panel} open={open} close={() => open('')} />}
    </>
  );
}
