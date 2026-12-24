import { useState } from 'react';

import Heading from '../components/Heading';
import { about, highlights } from '../data/content';
import { useFx } from '../fx/fxContext';

export default function About() {
  const [flip, setFlip] = useState(false);
  const { full } = useFx();
  const tilt = (e) => {
    if (!full || e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty(
      '--turn',
      'rotateX(' + -18 * py + 'deg) rotateY(' + 18 * px + 'deg)',
    );
  };
  const rest = (e) => e.currentTarget.style.removeProperty('--turn');
  return (
    <section id="about" className="section wrap">
      <Heading>Origin story</Heading>
      <div className="about">
        <div className="cover-stage" onPointerMove={tilt} onPointerLeave={rest}>
          <button
            className="cover"
            onClick={() => setFlip(!flip)}
            aria-pressed={flip}
            aria-label="Swap portrait"
          >
            {flip ? (
              <span className="snapshot">Shiv Chavda<br/>Computer Science<br/>IIIT Vadodara<br/>Class of 2026</span>
            ) : (
              <img
                src="/shiv-900.webp"
                srcSet="/shiv-480.webp 480w, /shiv-900.webp 900w"
                sizes="(max-width: 860px) 80vw, 380px"
                width="900"
                height="1349"
                loading="lazy"
                alt="Shiv Chavda laughing, wearing a mustard kurta and holding a decorated red pot"
              />
            )}
            <span>{flip ? 'Show photo' : 'Flip photo'} ↻</span>
          </button>
        </div>
        <div className="about-text">
          {about.map((p, i) => (
            <p key={p} className={i === 0 ? 'bubble' : 'panel plain'}>
              {p}
            </p>
          ))}
          <dl className="stats">
            {highlights.map((h) => (
              <div key={h.label}>
                <dt>{h.label}</dt>
                <dd>{h.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
