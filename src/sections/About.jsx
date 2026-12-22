import {useState} from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import Heading from '../components/Heading';
import { about, highlights } from '../data/content';
import { useFx } from '../fx/fxContext';

export default function About() {
  const [flip,setFlip]=useState(false);
  const { full } = useFx();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(x, { stiffness: 160, damping: 18 });
  const rotateX = useSpring(y, { stiffness: 160, damping: 18 });

  const tilt = (e) => {
    if (!full || e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    x.set(px * 18);
    y.set(py * -18);
  };
  const rest = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <section id="about" className="section wrap">
      <Heading>Origin story</Heading>
      <div className="about">
        <div className="cover-stage" onPointerMove={tilt} onPointerLeave={rest}>
          <motion.button className="cover" onClick={()=>setFlip(!flip)} aria-pressed={flip} aria-label="Swap portrait" style={full ? { rotateX, rotateY } : undefined}>
            {flip?<img alt="Shiv’s rooftop illustration" src="/verse/dusk.webp"/>:<img
              src="/shiv-900.webp"
              srcSet="/shiv-480.webp 480w, /shiv-900.webp 900w"
              sizes="(max-width: 860px) 80vw, 380px"
              width="900"
              height="1349"
              loading="lazy"
              alt="Shiv Chavda laughing, wearing a mustard kurta and holding a decorated red pot"
            />}
            <span>{flip?"Back to reality":"Alternate universe"} ↻</span>
          </motion.button>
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
