import LiquidGlass from './LiquidGlass';
import { Github } from './Marks';
import { startMusic, unlock } from '../fx/audio';
import Instrument from './Instrument';
import { useEffect, useState } from 'react';
import {
  Music2,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  House,
  Layers,
  UserRound,
  Mail,
  Wrench,
  BriefcaseBusiness,
} from 'lucide-react';
import { useFx } from '../fx/fxContext';

const clockFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});
function Clock() {
  const [date, set] = useState(() => new Date());
  useEffect(() => {
    let id;
    function tick() {
      const now = new Date();
      set(now);
      id = setTimeout(tick, 1000 - now.getMilliseconds());
    }
    tick();
    return () => clearTimeout(id);
  }, []);
  const time = clockFormat.format(date);
  return (
    <time className="clock" title="India Standard Time" dateTime={time}>
      <strong>
        {Array.from(time, (char, i) => (
          <em key={i}>
            <b key={char}>{char}</b>
          </em>
        ))}
      </strong>{' '}
      <span>IST</span>
    </time>
  );
}
export function Bar() {
  const { dark, prefs, toggleSound, theme } = useFx();
  return (
    <div className="bar">
      <div className="identity">
        <a href="#top" className="brand" aria-label="Shiv home">
          Shiv<b>.</b>
        </a>
        <a href="#contact" className="available">
          <i />
          Open to work
        </a>
      </div>
      <div className="utilities">
        <Clock />
        <LiquidGlass className="tools">
          <button
            data-mute
            onClick={toggleSound}
            aria-label={prefs.sfx ? 'Mute sound' : 'Enable sound'}
            title="Sound and music"
          >
            {prefs.sfx ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            data-swing
            onClick={(e) => theme(dark ? 'light' : 'dark', e.currentTarget)}
            aria-label={dark ? 'Light mode' : 'Dark mode'}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </LiquidGlass>
      </div>
    </div>
  );
}

export function DrumPanel() {
  const { prefs, update } = useFx();
  return (
    <>
      <Instrument />
      <label>
        Drum volume
        <input type="range" value={prefs.music} onChange={(e) => update({ music: +e.target.value })} />
      </label>
      <p>Turn on sound effects to hear a different drum tongue as you explore each project.</p>
    </>
  );
}

function MusicControl() {
  const { prefs, update } = useFx();
  const enabled = prefs.sfx && prefs.ambient;
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    return startMusic(setPlaying);
  }, [enabled]);
  const live = enabled && playing;
  useEffect(() => {
    document.documentElement.toggleAttribute('data-music', live);
    return () => document.documentElement.removeAttribute('data-music');
  }, [live]);
  const action = live ? 'Pause music' : 'Play music';
  function toggle() {
    if (live) {
      setPlaying(false);
      update({ ambient: false });
    } else {
      if (unlock()) update({ sfx: true, ambient: true });
    }
  }
  return (
    <button data-track className="track" onClick={toggle} aria-label={action}>
      {live ? (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          {[6, 13, 18, 10, 5].map((h, i) => (
            <line
              key={i}
              x1={4 + i * 4}
              x2={4 + i * 4}
              y1={12 - h / 2}
              y2={12 + h / 2}
              style={{ animationDelay: -i * 0.26 + 's' }}
            />
          ))}
        </svg>
      ) : (
        <Music2 />
      )}
      <span>{action} · After Hours</span>
    </button>
  );
}
const links = [
  ['top', 'Home', House],
  ['projects', 'Projects', Layers],
  ['about', 'About', UserRound],
  ['experience', 'Experience', BriefcaseBusiness],

  ['skills', 'Toolkit', Wrench],
  ['github', 'GitHub', Github],
  ['contact', 'Contact', Mail],
];
export function Dock() {
  const [active, set] = useState('top');
  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id));
    const scroll = () =>
      set(
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 5
          ? 'contact'
          : sections.filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.45).at(-1)?.id ||
              'top',
      );
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => window.removeEventListener('scroll', scroll);
  }, []);
  return (
    <>
      <LiquidGlass as="nav" className="dock" aria-label="Portfolio">
        {links.map(([id, label, Icon]) => (
          <a
            key={id}
            data-swing
            href={'#' + id}
            aria-label={label}
            aria-current={id === active ? 'location' : undefined}
          >
            <Icon />
            <span>{label}</span>
          </a>
        ))}
        <MusicControl />
      </LiquidGlass>
    </>
  );
}
