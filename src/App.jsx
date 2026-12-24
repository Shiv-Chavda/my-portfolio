import Burst from './components/Burst';
import Thread from './components/Thread';

import EasterEggs from './components/EasterEggs';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X, ArrowUp } from 'lucide-react';
import Hero from './components/Hero';
import { Dock, DrumPanel } from './components/Controls';
import About from './sections/About';
import Contact from './sections/Contact';
import Experience from './sections/Experience';
import GithubActivity from './sections/GithubActivity';
import CaseStudy from './components/CaseStudy';
import Projects from './sections/Projects';
import Skills from './sections/Skills';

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
        {name === 'Steel drum' ? <DrumPanel /> : <Console open={open} close={close} />}
      </div>
    </dialog>
  );
}
export default function App() {
  const [project, setProject] = useState(null);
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
      <Thread />
      <div className="rail">
        <Dock open={open} />
      </div>

      <EasterEggs />
      <Burst />
      <main>
        <Projects onProject={setProject} />
        <About />
        <Experience />
        <Skills onProject={setProject} />

        <GithubActivity />
        <Contact />
      </main>
      <footer className="wrap">
        <span>© {new Date().getFullYear()} Shiv Chavda</span>
        <a href="#top">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
      <CaseStudy
        project={project}
        onClose={() => setProject(null)}
        openMusic={() => open('Steel drum')}
      />
      {panel && <Overlay key={panel} name={panel} open={open} close={() => open('')} />}
    </>
  );
}
