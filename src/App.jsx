import { Analytics } from '@vercel/analytics/react';
import Particles from './components/Particles';
import Opening from './components/Opening';
import Burst from './components/Burst';
import WebCursor from './components/WebCursor';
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

function DrumDialog({ close }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="modal glass"
      ref={ref}
      aria-label="Steel drum"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <button className="icon-btn case-close" aria-label="Close" onClick={close}>
          <X />
        </button>
        <h3>Steel drum</h3>
        <DrumPanel />
      </div>
    </dialog>
  );
}
export default function App() {
  const [project, setProject] = useState(null);
  const [drums, showDrums] = useState(false);
  useEffect(() => {
    const hash = location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' });
  }, []);
  return (
    <>
      <a className="skip" href="#projects">
        Skip to work
      </a>
      <Particles />
      <Opening />
      <Hero />
      <Thread />
      <div className="rail">
        <Dock />
      </div>

      <EasterEggs />
      <WebCursor />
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
      <CaseStudy project={project} onClose={() => setProject(null)} openMusic={() => showDrums(true)} />
      {drums && <DrumDialog close={() => showDrums(false)} />}
      <Analytics />
    </>
  );
}
