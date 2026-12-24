import { Clock3 } from 'lucide-react';
import { useFx } from '../fx/fxContext';

// The sky itself is the range. The orbit and the thumb share the same x coordinate.
export default function SkyDial() {
  const { prefs, time, update } = useFx();
  const value = [Math.floor(time / 60), time % 60].map((n) => String(n).padStart(2, '0')).join(':');
  const p = time / 1440;
  const night = time < 390 || time >= 1080;
  const phase = time < 300 || time >= 1200 ? 'Night' : time < 480 ? 'Dawn' : time < 990 ? 'Day' : 'Dusk';
  const x = 10 + 156 * p,
    y = 34 - 21 * Math.sin(Math.PI * p);
  const colors = {
    Night: ['#242450', '#7060ac'],
    Dawn: ['#fa8b87', '#ffdb97'],
    Day: ['#6ad4f3', '#fff3c4'],
    Dusk: ['#8c6bd7', '#ff936b'],
  }[phase];
  return (
    <div className="sky-dial time-panel">
      <div className="sky-info">
        <b>{phase}</b>
        <time>{value}</time>
        <button
          title="Sync with India time"
          aria-label="Sync with India time"
          aria-pressed={prefs.sync}
          onClick={() => update({ sync: !prefs.sync, time, theme: 'auto' })}
        >
          <Clock3 />
        </button>
      </div>
      <div className="sky-art">
        <svg viewBox="0 0 176 54" aria-hidden="true">
          <defs>
            <linearGradient id="sky" x2="0" y2="1">
              <stop stopColor={colors[0]} />
              <stop offset="1" stopColor={colors[1]} />
            </linearGradient>
            <pattern id="ink" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r=".75" fill="#100d44" opacity=".18" />
            </pattern>
            <pattern id="lit" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M2 0v2m4 2v2" stroke="#ffe194" strokeWidth="1.6" />
            </pattern>
          </defs>
          <path fill="url(#sky)" d="M0 0H176V54H0Z" />
          <path fill="url(#ink)" d="M0 0H176V34H0Z" />
          {night ? (
            <path
              d="M42 14h5m-2.5-2.5v5m85-6h5m-2.5-2.5v5m-22 9h4m-2-2v4M70 8h3m-1.5-1.5v3"
              stroke="white"
            />
          ) : (
            <path
              fill="#fffce6"
              d="M7 17h36l-9-2c-1-7-12-8-15-1q-5-2-7 2ZM115 23h37l-7-3q-6-10-15 0l-8 1Z"
            />
          )}
          <path
            d="M10 34 Q88 -8 166 34"
            stroke={night ? '#fff' : '#1c203d'}
            fill="none"
            strokeDasharray="2 4"
            opacity=".72"
          />
          <path
            d="M0 31h9v-6h9v12h8v-9h8v12h21v-7h8v-6h5v11h10v-6h12v7h10V27h9v8h11V23h6v13h16V26h11v10h9V19h7v7h7v30H0"
            fill="#504376"
            opacity=".48"
          />
          <path
            id="blocks"
            d="M0 41h12V30h13v12h5v-8h6v-7h3v-5h2v5h4v7h3v10h13v-5h10v7h18v-4h11v-7h10v7h10v-5h7v-7h10v10h8v-6h5V24h9v16h17v15H0Z"
            fill="#22213c"
          />
          <use href="#blocks" fill="url(#lit)" opacity={night ? 1 : 0.32} />
          <g transform={'translate(' + x + ' ' + y + ')'}>
            <circle r="9" fill={night ? '#fcf6ff' : '#ffdb33'} stroke="#242035" strokeWidth="1.6" />
            {night ? (
              <path d="M2-8A8 8 0 0 0 7 5Q12-3 2-8" fill="#383362" />
            ) : (
              <circle r="6" fill="#fff7a6" />
            )}
          </g>
        </svg>
        <input
          type="range"
          min="0"
          max="1440"
          aria-label="Time of day"
          title="Drag the sun or moon to set the time"
          aria-valuetext={value}
          value={time}
          onChange={(e) => update({ sync: false, theme: 'auto', time: +e.target.value })}
        />
      </div>
    </div>
  );
}
