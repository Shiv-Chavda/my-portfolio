import LiquidGlass from './LiquidGlass';
import { Github } from './Marks';
import Instrument from './Instrument';
import { useEffect, useState } from 'react';
import {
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
    const id = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <time className="clock" title="India Standard Time">
      <i />
      {clockFormat.format(date)} <span>IST</span>
    </time>
  );
}
export function Bar() {
  const { dark, prefs, toggleSound, theme } = useFx();
  return (
    <div className="bar">
      <a href="#top" className="brand" aria-label="Shiv Verse home">
        SHIV<b>//</b>VERSE
      </a>
      <div className="utilities">
        <Clock />
        <LiquidGlass className="tools">
          <button
            data-mute
            onClick={toggleSound}
            aria-label={prefs.sfx ? 'Mute effects' : 'Enable effects'}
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
      </LiquidGlass>
    </>
  );
}
