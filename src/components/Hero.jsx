import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { profile } from '../data/content';
import { Bar, Player, TimeSlider } from './Controls';
import { useFx } from '../fx/fxContext';

const ramp = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
function Skyline() {
  const { time, full } = useFx();
  const h = time / 60;
  const night = 1 - ramp(h, 4.5, 6.5) + ramp(h, 18, 21);
  const day = ramp(h, 6.5, 10) * (1 - ramp(h, 14, 18));
  function move(e) {
    if (!full || e.pointerType === 'touch') return;
    e.currentTarget.style.setProperty('--px', (e.clientX / innerWidth - 0.5) * -20 + 'px');
    e.currentTarget.style.setProperty('--py', (e.clientY / innerHeight - 0.5) * -14 + 'px');
  }
  return (
    <div className="sky" aria-hidden="true" onPointerMove={move}>
      <div className="photos">
        <img
          alt=""
          src="/verse/dusk.webp"
          srcSet="/verse/dusk-small.webp 1280w, /verse/dusk.webp 1838w"
          sizes="(max-width:700px) 600px, 100vw"
          fetchPriority="high"
        />
        <img
          alt=""
          fetchPriority={night > 0 ? 'high' : 'low'}
          src="/verse/night.webp"
          srcSet="/verse/night-small.webp 1280w, /verse/night.webp 1838w"
          sizes="(max-width:700px) 600px, 100vw"
          style={{ opacity: night }}
        />
        <img
          alt=""
          fetchPriority={day > 0 ? 'high' : 'low'}
          src="/verse/day.webp"
          srcSet="/verse/day-small.webp 1280w, /verse/day.webp 1838w"
          sizes="(max-width:700px) 600px, 100vw"
          style={{ opacity: day }}
        />
        <div
          className="air"
          style={{
            background: h < 12 ? '#ffdc86' : '#601cba',
            opacity: Math.abs(Math.sin((h * Math.PI) / 12)) * (h < 12 ? 0.25 : 0.09),
          }}
        />
      </div>
      <div className="shade" />
      {full && (
        <div className="sparks">
          {Array.from({ length: 25 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 41) % 101) + '%',
                top: ((i * 67) % 100) + '%',
                animationDelay: -i * 0.817 + 's',
                animationDuration: 5 + (i % 6) + 's',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
export default function Hero({ open }) {
  return (
    <header className="hero" id="top">
      <Skyline />
      <Bar open={open} />
      <div className="intro">
        <div className="hello">
          Hey, I’m
          <svg viewBox="0 0 80 36" aria-hidden="true">
            <path d="M3 9Q36 2 67 26L55 25M68 27L64 15" />
          </svg>
        </div>
        <h1 aria-label="Shiv Chavda">
          <span>Shiv</span> <span>Chavda</span>
        </h1>
        <div className="role">Software Engineer</div>
        <p>
          I build mobile apps, real-time systems
          <br />
          and interactive experiences.
        </p>
        <div className="actions">
          <a href="#projects" data-swing className="btn btn-hot">
            View projects <ArrowDownRight />
          </a>
          <a className="btn outline" href={profile.resume} target="_blank" rel="noreferrer">
            Résumé <ArrowUpRight />
          </a>
        </div>
      </div>
      <div className="horizon">
        <Player open={open} />
        <TimeSlider />
      </div>
    </header>
  );
}
