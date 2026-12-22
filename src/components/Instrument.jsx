import { useEffect, useRef } from 'react';
import { strike } from '../fx/audio';
import { useFx } from '../fx/fxContext';

// Clockwise, starting at the top of Shiv's eight-note steel tongue drum.
const tongues = [
  ['G♯4', 68],
  ['F5', 77],
  ['B4', 71],
  ['A5', 81],
  ['C♯5', 73],
  ['F♯5', 78],
  ['B4', 71],
  ['D♯5', 75],
];
export default function Instrument() {
  const pads = useRef(null);
  const { prefs, full } = useFx();
  useEffect(() => {
    const press = (e) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || !/^[1-8]$/.test(e.key)) return;
      pads.current.children[Number(e.key) - 1].click();
    };
    document.addEventListener('keydown', press);
    return () => document.removeEventListener('keydown', press);
  }, []);
  function play(e, midi) {
    strike(midi, prefs.music);
    if (full)
      e.currentTarget.animate(
        [
          { transform: 'translateY(4px)', color: '#171522', background: '#ffda4f' },
          { transform: 'translateY(0)' },
        ],
        { duration: 460 },
      );
  }
  return (
    <div className="instrument">
      <div>
        Steel tongue drum <small>Tap or press 1–8</small>
      </div>
      <div className="notes" ref={pads}>
        {tongues.map(([note, midi], i) => (
          <button key={i} aria-label={'Play ' + note + ' pad ' + (i + 1)} onClick={(e) => play(e, midi)}>
            <small>{i + 1}</small>
            {note}
          </button>
        ))}
      </div>
    </div>
  );
}
