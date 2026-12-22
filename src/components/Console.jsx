import { useRef, useState } from 'react';
import { useFx } from '../fx/fxContext';
import { profile } from '../data/content';
const destinations = ['top', 'projects', 'about', 'experience', 'skills', 'lab', 'github', 'contact'];
const commands = [
  'help',
  ...destinations,
  'resume',
  'settings',
  'soundtrack',
  'theme',
  'midnight',
  'sunrise',
  'sunset',
  'play',
  'clear',
];
const puzzles = [
  ['A ferry crosses at dusk. Which way does the shadow point?', 'east', ['east', 'west']],
  ['The bridge has 8 lamps. Every second one goes dark. How many are lit?', '4', ['4', '6']],
  ['On the rooftop, tune the radio to the first track.', 'rooftop fm', ['after hours', 'rooftop fm']],
];
export default function Console({ open, close }) {
  const ref = useRef();
  const [text, set] = useState('');
  const [history, record] = useState([]);
  const [index, at] = useState(0);
  const [step, go] = useState(-1);
  const [message, show] = useState(
    'Type a command, or choose a shortcut. Tab completes a word. ↑ recalls a command.',
  );
  const { theme, dark, update, music, prefs, playing } = useFx();
  const options = step >= 0 ? puzzles[step][2] : commands;
  const matches = options.filter((c) => c.startsWith(text.trim().toLowerCase()));

  function run(value) {
    const name = value.trim().toLowerCase();
    if (!name) return;
    record([...history, name]);
    at(history.length + 1);
    set('');
    ref.current.focus();
    if (step >= 0) {
      if (name === 'quit') {
        go(-1);
        show('Back at the terminal.');
        return;
      }
      if (name !== puzzles[step][1]) {
        show('Try again. ' + puzzles[step][0]);
        return;
      }
      if (step === 2) {
        go(-1);
        show('Rooftop unlocked. Type sunset to head back.');
        update({ time: 0, sync: false });
        if (!playing || prefs.track !== 0) music(0);
        return;
      }
      go(step + 1);
      show(puzzles[step + 1][0]);
      return;
    }
    if (destinations.includes(name)) {
      close();
      location.hash = name;
      return;
    }
    const times = { midnight: 0, sunrise: 390, sunset: 1080 };
    if (Object.hasOwn(times, name)) {
      update({ time: times[name], sync: false });
      close();
      location.hash = 'top';
      return;
    }
    switch (name) {
      case 'settings':
        open('Settings');
        break;
      case 'soundtrack':
        open('Soundtrack');
        break;
      case 'resume':
        window.open(profile.resume, '_blank', 'noopener,noreferrer');
        break;
      case 'theme':
        theme(dark ? 'light' : 'dark');
        show('Switched to ' + (dark ? 'light' : 'dark') + ' mode.');
        break;
      case 'play':
        go(0);
        show(puzzles[0][0]);
        break;
      case 'help':
        show(commands.join(' · '));
        break;
      case 'clear':
        record([]);
        at(0);
        show('');
        break;
      default:
        show('Unknown command. Type help for the full list.');
    }
  }
  return (
    <div className="console">
      <p aria-live="polite">{message}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(text);
        }}
      >
        <span>❯</span>
        <input
          ref={ref}
          className="prompt"
          autoComplete="off"
          spellCheck={false}
          placeholder="help"
          aria-label="Command"
          value={text}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Tab' && !e.shiftKey && text && matches.length && matches[0] !== text) {
              e.preventDefault();
              set(matches[0]);
            }
            if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
              e.preventDefault();
              const next = Math.max(0, Math.min(history.length, index + (e.key === 'ArrowUp' ? -1 : 1)));
              at(next);
              set(history[next] || '');
            }
          }}
        />
      </form>
      <div className="choice">
        {(step >= 0
          ? [...options, 'quit']
          : text
            ? matches
            : ['projects', 'lab', 'play', 'theme', 'soundtrack', 'settings', 'help']
        ).map((name) => (
          <button key={name} onClick={() => run(name)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
