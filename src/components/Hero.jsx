import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Mail, Pause, Play } from 'lucide-react';
import { strike } from '../fx/audio';
import { tongues } from '../fx/pads';
import { profile } from '../data/content';
import { Bar } from './Controls';
import { Github, Linkedin } from './Marks';

import Particles from './Particles';
import { useFx } from '../fx/fxContext';
const roles = ['Software Developer', 'Full Stack Developer', 'Flutter Developer', 'Backend Developer'];
function Roles() {
  const [index, set] = useState(0);
  const { full } = useFx();
  const [paused, pause] = useState(false);
  const ref = useRef();
  useEffect(() => {
    if (!full || paused) return;
    let id;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(id);
      if (entry.isIntersecting) id = setInterval(() => set((i) => (i + 1) % roles.length), 3300);
    });
    observer.observe(ref.current);
    return () => {
      clearInterval(id);
      observer.disconnect();
    };
  }, [full, paused]);
  return (
    <div ref={ref} className="role">
      I’m a{' '}
      <button
        className={'role-swap effect-' + index}
        onClick={() => {
          set((i) => (i + 1) % roles.length);
          pause(true);
        }}
        aria-label={roles[index] + '. Show next role'}
      >
        <span key={index}>
          {roles[index]}
          <svg aria-hidden="true" viewBox="0 0 240 13" preserveAspectRatio="none">
            <path d="M2 9Q87 -2 237 6Q169 6 141 11" />
          </svg>
        </span>
      </button>
      {full && (
        <button
          className="freeze"
          onClick={() => pause(!paused)}
          aria-label={paused ? 'Resume changing roles' : 'Pause changing roles'}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      )}
    </div>
  );
}
function Lettering({ word, offset = 0 }) {
  return Array.from(word, (letter, i) => (
    <b key={i} data-pad={(offset + i) % tongues.length}>
      {letter}
    </b>
  ));
}
// A single keyboard stop plays successive letters. Pointer users can pick
// one directly, and swiping over the printed title still scrolls the page.
function Signature() {
  const { prefs, full } = useFx();
  const next = useRef(0);
  function play(e) {
    const letters = e.currentTarget.querySelectorAll('b');
    const chosen = e.target.closest('b') || letters[next.current];
    next.current = (Array.prototype.indexOf.call(letters, chosen) + 1) % letters.length;
    if (prefs.sfx) strike(tongues[Number(chosen.dataset.pad)][1], prefs.effects, true);
    if (full) {
      chosen.animate(
        [
          { translate: '0 0' },
          { translate: '0 -.16em', offset: 0.36 },
          { translate: '0 .02em', offset: 0.76 },
          { translate: '0 0' },
        ],
        { duration: 370, easing: 'ease-out' },
      );
    }
  }
  return (
    <button
      type="button"
      className="signature"
      aria-label="Play the letters in Shiv Chavda"
      onClick={play}
    >
      <Lettering word="Shiv" />{' '}
      <span>
        <Lettering word="Chavda" offset={4} />
      </span>
    </button>
  );
}
export default function Hero() {
  return (
    <header id="top" className="hero">
      <Particles />
      <div className="wrap">
        <Bar />
        <div className="intro">
          <div className="perch" aria-hidden="true">
            {' '}
            <div className="nudge" aria-hidden="true">
              <svg viewBox="0 0 68 42">
                <path d="M3 36Q56 38 48 18C43 7 31 26 43 28Q57 30 62 4M52 9L62 3L65 14" />
              </svg>
              drag me!
            </div>
          </div>
          <div className="hello">
            Hey, I’m
            <svg viewBox="0 0 74 36" aria-hidden="true">
              <path d="M2 8Q36 -1 63 27L49 25M63 27L61 14" />
            </svg>
          </div>
          <h1 aria-label="Shiv Chavda">
            <Signature />
            <svg viewBox="0 0 60 56" aria-hidden="true">
              <path d="M8 32L17 6L22 9L12 32ZM17 39L47 17L50 22L20 42ZM22 48L52 44L51 50L22 51Z" />
            </svg>
          </h1>
          <Roles />
          <p>
            I build mobile apps with <b>Flutter</b> and the services behind them with <b>Node.js</b> and{' '}
            <b>Python</b>. Based in Gujarat, India.
          </p>
          <div className="actions">
            <a href="#contact" className="btn btn-hot">
              <Mail />
              Get in touch
            </a>
            <a href={profile.resume} className="btn outline" target="_blank" rel="noreferrer">
              Résumé <ArrowUpRight />
            </a>
            <div className="social">
              <a
                aria-label="GitHub"
                title="GitHub"
                href={profile.github}
                target="_blank"
                rel="noreferrer"
              >
                <Github />
              </a>
              <a
                aria-label="LinkedIn"
                title="LinkedIn"
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
              >
                <Linkedin />
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
