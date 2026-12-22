import Instrument from './Instrument';
import { useEffect, useState } from 'react';
import {
  Moon,
  Sun,
  Sunset,
  Sunrise,
  SkipForward,
  SkipBack,
  Play,
  Pause,
  Clock3,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  House,
  Layers,
  UserRound,
  Mail,
  SquareTerminal,
  Gamepad2,
  Radio,
  BriefcaseBusiness,
} from 'lucide-react';
import { useFx } from '../fx/fxContext';
import { tracks } from '../fx/audio';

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
      <div className="tools glass">
        <Clock />
        <button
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
        <button aria-label="Settings" onClick={() => open('Settings')}>
          <SlidersHorizontal />
        </button>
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
export function Player({ large = false, open }) {
  const { playing, prefs, music } = useFx();
  const track = tracks[prefs.track];
  return (
    <div className={'player glass ' + (large ? 'large' : '')}>
      {large && (
        <button aria-label="Previous track" onClick={() => music(prefs.track - 1)}>
          <SkipBack />
        </button>
      )}
      <button
        className={'disc ' + (playing ? 'playing' : '')}
        onClick={() => music(prefs.track)}
        aria-label={playing ? 'Pause music' : 'Play music'}
      >
        {playing ? <Pause /> : <Play />}
      </button>
      <button className="song" onClick={() => (large ? music(prefs.track) : open('Soundtrack'))}>
        <small>{playing ? 'Now playing' : 'Soundtrack'}</small>
        <b>{track.name}</b>
      </button>
      <button aria-label="Next track" onClick={() => music(prefs.track + 1)}>
        <SkipForward />
      </button>
    </div>
  );
}
export function Soundtrack() {
  const { prefs, playing, music, update } = useFx();
  return (
    <>
      <Player large />
      <p>Three original loops, synthesized live in your browser.</p>
      {tracks.map((track, i) => (
        <button key={track.name} className="option" onClick={() => music(i)}>
          {playing && prefs.track === i ? <Pause /> : <Radio />}
          {track.name}
          <small>{track.bpm} BPM</small>
        </button>
      ))}
      <label>
        Music volume
        <input type="range" value={prefs.music} onChange={(e) => update({ music: +e.target.value })} />
      </label>
      <Instrument />
    </>
  );
}
export function Settings() {
  const { prefs, update, theme, toggleSound } = useFx();
  return (
    <div className="preferences">
      <label>
        Interface
        <select value={prefs.theme} onChange={(e) => theme(e.target.value)}>
          <option value="dark">Dark</option>
          <option value="light">Light</option>
          <option value="auto">Follow scene</option>
          <option value="system">Follow device</option>
        </select>
      </label>
      <label>
        Graphics
        <select value={prefs.graphics} onChange={(e) => update({ graphics: e.target.value })}>
          {['Auto', 'Low', 'Medium', 'High'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label>
        Sound effects
        <input type="checkbox" checked={prefs.sfx} onChange={toggleSound} />
      </label>
      {['effects', 'music'].map((key) => (
        <label key={key}>
          {key === 'effects' ? 'Effects' : 'Music'} volume
          <input type="range" value={prefs[key]} onChange={(e) => update({ [key]: +e.target.value })} />
        </label>
      ))}
      <TimeSlider />
    </div>
  );
}

const links = [
  ['top', 'Home', House],
  ['projects', 'Projects', Layers],
  ['about', 'About', UserRound],
  ['experience', 'Experience', BriefcaseBusiness],
  ['lab', 'Playground', Gamepad2],
  ['contact', 'Contact', Mail],
];
export function Dock({ open }) {
  const { playing, full } = useFx();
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
  function sweep(e) {
    if (!full || !e.target.closest('a') || e.target.closest('[aria-current]')) return;
    document
      .querySelector('.sweep')
      ?.animate(
        [
          { transform: 'translateX(-90vw) skew(-32deg)' },
          { transform: 'translateX(140vw) skew(-32deg)' },
        ],
        { duration: 450, easing: 'ease-in-out' },
      );
  }
  return (
    <>
      <div className="sweep" aria-hidden="true" />
      <nav onClick={sweep} className="dock glass" aria-label="Portfolio">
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
        {playing && active !== 'top' && (
          <button
            className="playing-mini"
            aria-label="Open music player"
            onClick={() => open('Soundtrack')}
          >
            <i />
            <i />
            <i />
            <i />
            <span>Playing</span>
          </button>
        )}
      </nav>
    </>
  );
}
