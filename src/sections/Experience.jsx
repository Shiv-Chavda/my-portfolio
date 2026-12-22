import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Heading from '../components/Heading';
import { experience } from '../data/content';

export default function Experience() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });

  return (
    <section id="experience" className="section wrap">
      <Heading>Experience</Heading>
      <ol className="timeline" ref={ref}>
        <motion.span className="timeline-line" style={{ scaleY }} aria-hidden="true" />
        {experience.map((item,i) => (
          <li key={item.org} className={`tone-${item.color}`}>
            <details className="panel job" open={i===1}><summary>
              <p className="period">{item.period}</p>
              <h3>{item.title}</h3>
              <p className="org">{item.org}</p></summary>
              <ul className="points">
                {item.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
