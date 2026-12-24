import Instrument from './Instrument';
import { useEffect, useState } from 'react';
import {
  Moon,
  Sun,
  Sunset,
  Sunrise,
  Clock3,
  Volume2,
  VolumeX,
  Drum,
  House,
  Layers,
  UserRound,
  Mail,
  SquareTerminal,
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
export function Bar({ open }) {
  const { dark, prefs, toggleSound, theme } = useFx();
  return (
    <div className="bar">
      <a href="#top" className="brand" aria-label="Shiv Verse home">
        SHIV<b>//</b>VERSE
      </a>
      <div className="utilities">
        <Clock />
        <div className="tools glass">
          <button
            data-mute
            onClick={toggleSound}
            aria-label={prefs.sfx ? 'Mute effects' : 'Enable effects'}
            title="Sound effects"
          >
            {prefs.sfx ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            data-swing
            onClick={() => theme(dark ? 'light' : 'dark')}
            aria-label={dark ? 'Light mode' : 'Dark mode'}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button aria-label="Open steel drum" title="Steel drum" onClick={() => open('Steel drum')}>
            <Drum />
          </button>
        </div>
      </div>
    </div>
  );
}

export function TimeSlider() {
  const { time, prefs, update } = useFx();
  const period =
    time < 300 || time >= 1200 ? 'Night' : time < 480 ? 'Dawn' : time < 990 ? 'Daylight' : 'Sunset';
  const Icon =
    period === 'Night' ? Moon : period === 'Dawn' ? Sunrise : period === 'Sunset' ? Sunset : Sun;
  const value = [Math.floor(time / 60), time % 60].map((n) => String(n).padStart(2, '0')).join(':');
  return (
    <div className="time-panel glass">
      <div>
        <Icon />
        <b>{period}</b>
        <time>{value}</time>
        <button
          className={prefs.sync ? 'synced' : ''}
          aria-label="Sync with India time"
          title="Sync with India time"
          aria-pressed={prefs.sync}
          onClick={() => update({ sync: !prefs.sync, time })}
        >
          <Clock3 />
        </button>
      </div>
      <input
        aria-label="Time of day"
        type="range"
        min="0"
        max="1440"
        value={time}
        aria-valuetext={value}
        onChange={(e) => update({ sync: false, time: +e.target.value })}
      />
    </div>
  );
}
export function Player({ open }) {
  return (
    <div className="player">
      <button className="drum-launch" onClick={() => open('Steel drum')} aria-label="Play steel drum">
        <Drum />
        <span>Steel drum</span>
        <i aria-hidden="true">
          {[9, 18, 13, 21, 12, 7].map((h) => (
            <i key={h} style={{ height: h }} />
          ))}
        </i>
      </button>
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
  ['contact', 'Contact', Mail],
];
export function Dock({ open }) {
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
      <nav className="dock glass" aria-label="Portfolio">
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
        <button onClick={() => open('Terminal')} aria-label="Terminal">
          <SquareTerminal />
          <span>Terminal /</span>
        </button>
      </nav>
    </>
  );
}
