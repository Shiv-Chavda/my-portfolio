import { useState } from 'react';

import Heading from '../components/Heading';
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
              <span className="portrait">
                <img
                  src="/shiv-900.webp"
                  srcSet="/shiv-480.webp 480w, /shiv-900.webp 900w"
                  sizes="(max-width: 610px) 284px, (max-width: 800px) 250px, 310px"
                  width="900"
                  height="1200"
                  loading="lazy"
                  alt="Shiv Chavda smiling on a boat with mountains and a lake behind him"
                />
              </span>
            )}
            <span>{flip ? 'Show photo' : 'Flip photo'} ↻</span>
          </button>
        </div>
        <div className="about-text">
          <p>
            I’m Shiv, a software developer based in Gujarat, India. I graduated from IIIT Vadodara in
            2026 with a B.Tech in Computer Science and Engineering.
          </p>
          <p>
            I build cross-platform apps with Flutter and <strong>scalable backends</strong> with Node.js
            and PostgreSQL. I love fine-tuning state management so real-time updates feel smooth, even
            when a lot is happening on screen.
          </p>
          <p>
            I’m drawn to <strong>practical uses of AI</strong>. I like exploring connections in
            <em> graph databases</em> and building apps where <em>large language models</em> can point
            people to the sources behind their answers.
          </p>
          <p>
            Away from the keyboard, I’m usually playing music and watching a movie or catching up on One
            Piece.
          </p>
        </div>
      </div>
    </section>
  );
}
