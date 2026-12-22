import { useRef, useState } from 'react';
import Heading from '../components/Heading';
import CityBackdrop from '../components/CityBackdrop';
import { TimeSlider } from '../components/Controls';
import { useFx } from '../fx/fxContext';

const nodes = [
  [10, 30],
  [32, 16],
  [35, 49],
  [14, 81],
  [55, 30],
  [63, 74],
  [82, 18],
  [90, 62],
];
const edges = [
  [0, 1],
  [0, 2],
  [2, 3],
  [1, 4],
  [2, 4],
  [3, 5],
  [4, 5],
  [4, 6],
  [5, 7],
  [6, 7],
];
const inks = ['#ff4561', '#ff9451', '#ffe076', '#49f3e1'];
function hops(source) {
  const queue = [source],
    dist = { [source]: 0 };
  for (const v of queue) {
    for (const [a, b] of edges) {
      const to = v === a ? b : v === b ? a : null;
      if (to !== null && !(to in dist)) {
        dist[to] = dist[v] + 1;
        queue.push(to);
      }
    }
  }
  return dist;
}
function Roads() {
  const [road, set] = useState(2);
  const dist = hops(road);
  return (
    <div className="roads">
      <div className="graph">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {edges.map(([a, b]) => (
            <line
              key={a + '-' + b}
              x1={nodes[a][0]}
              y1={nodes[a][1]}
              x2={nodes[b][0]}
              y2={nodes[b][1]}
              stroke={inks[Math.min(3, dist[a], dist[b])]}
              strokeWidth=".9"
              strokeDasharray="2 1"
            />
          ))}
        </svg>
        {nodes.map(([x, y], i) => (
          <button
            key={i}
            style={{ left: x + '%', top: y + '%', background: inks[Math.min(3, dist[i])] }}
            aria-label={'Close road ' + (i + 1)}
            aria-pressed={i === road}
            onClick={() => set(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="readout">
        <h3>CityBrain</h3>
        <p>Close a road on this sample network. Each hop follows one connection to another road.</p>
        <div aria-live="polite">
          <strong>Road {road + 1} closed</strong>
          {[0, 7].map((i, n) => (
            <p key={i} style={{ color: inks[Math.min(3, dist[i])] }}>
              {n ? 'East' : 'West'} hospital · road {i + 1} ·{' '}
              {dist[i] === 0 ? 'on site' : dist[i] + ' hop' + (dist[i] === 1 ? '' : 's')}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
function Board() {
  const canvas = useRef(null);
  const last = useRef(null);
  const [ink, set] = useState(0);
  function draw(e) {
    const c = canvas.current;
    if (!c.hasPointerCapture(e.pointerId)) return;
    const r = c.getBoundingClientRect(),
      ctx = c.getContext('2d');
    const point = [
      ((e.clientX - r.left) * c.width) / r.width,
      ((e.clientY - r.top) * c.height) / r.height,
    ];
    ctx.strokeStyle = inks[ink];
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(...(last.current || point));
    ctx.lineTo(...point);
    ctx.stroke();
    last.current = point;
  }
  return (
    <div className="board">
      <canvas
        ref={canvas}
        width="1600"
        height="660"
        aria-label="DoodleIt sketch pad"
        onPointerDown={(e) => {
          if (!e.isPrimary) return;
          last.current = null;
          e.currentTarget.setPointerCapture(e.pointerId);
          draw(e);
        }}
        onPointerMove={draw}
      />
      <div className="choice">
        {inks.map((color, i) => (
          <button
            key={color}
            aria-label={['Pink', 'Orange', 'Yellow', 'Blue'][i] + ' ink'}
            aria-pressed={i === ink}
            style={{ background: color }}
            onClick={() => set(i)}
          />
        ))}
        <button onClick={() => canvas.current.getContext('2d').clearRect(0, 0, 1600, 660)}>Clear</button>
        <button
          onClick={() => {
            const a = document.createElement('a');
            a.download = 'shiv-verse.png';
            a.href = canvas.current.toDataURL();
            a.click();
          }}
        >
          Save PNG
        </button>
      </div>
    </div>
  );
}
export default function Lab({ demo, choose, open }) {
  const [boost, accelerate] = useState(false);
  const [paused, set] = useState(false);
  const { full } = useFx();
  return (
    <section id="lab" className="section wrap">
      <div className="section-top">
        <Heading>Playground</Heading>
        <div className="choice">
          {[
            ['city', 'Skyline'],
            ['citybrain', 'CityBrain'],
            ['doodleit', 'DoodleIt'],
          ].map(([id, name]) => (
            <button key={id} aria-pressed={demo === id} onClick={() => choose(id)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      {demo === 'city' && (
        <div className="flight">
          <CityBackdrop paused={paused} boost={boost} />
          <div className="flight-bar">
            <TimeSlider />
            {full && (
              <div className="flying">
                <button
                  aria-pressed={boost}
                  disabled={paused}
                  data-swing
                  className="btn outline"
                  onClick={() => accelerate(!boost)}
                >
                  Boost
                </button>
                <button className="btn outline pause" onClick={() => set(!paused)}>
                  {paused ? 'Resume' : 'Pause'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {demo === 'citybrain' && <Roads />}
      <div hidden={demo !== 'doodleit'}>
        <Board />
      </div>
      <div className="lab-foot">
        <p>
          {demo === 'doodleit'
            ? 'Draw with a finger or mouse. Your sketch stays on this device.'
            : demo === 'city'
              ? 'The skyline shares its time of day with the rooftop.'
              : 'A miniature of the graph traversal in CityBrain.'}
        </p>
        <button onClick={() => open('Terminal')}>Open terminal ↗</button>
      </div>
    </section>
  );
}
