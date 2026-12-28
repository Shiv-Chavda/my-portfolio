import { useState } from 'react';

import Heading from '../components/Heading';
import { about } from '../data/content';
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
      <Heading>About me</Heading>
      <div className="about">
        <div className="cover-stage" onPointerMove={tilt} onPointerLeave={rest}>
          <button
            className="cover"
            onClick={() => setFlip(!flip)}
            aria-pressed={flip}
            aria-label="Swap portrait"
          >
            {flip ? (
              <span className="snapshot">
                Say hi in Gujarati,
                <br />
                Hindi or English.
                <br />
                Send me a song
                <br />
                you love!
                <br />
                <b>— Shiv ♬</b>
              </span>
            ) : (
              <img
                src="/shiv-900.webp"
                srcSet="/shiv-480.webp 480w, /shiv-900.webp 900w"
                sizes="220px"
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
          {about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
