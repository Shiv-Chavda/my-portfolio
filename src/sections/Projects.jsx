import { useState } from 'react';
import { motion } from 'framer-motion';
import CaseStudy from '../components/CaseStudy';
import Heading from '../components/Heading';
import ProjectArt from '../components/ProjectArt';
import { projects } from '../data/content';

export default function Projects() {
  const [open, setOpen] = useState(null);

  return (
    <section id="projects" className="section wrap">
      <Heading>Projects</Heading>
      <div className="comic-grid">
        {projects.map((p, i) => (
          <motion.article
            key={p.slug}
            className={`project project-${i}`}
            initial={{ scale: 0.92, rotate: i % 2 ? 2 : -2, opacity: 0 }}
            whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <div className="project-art">
              <ProjectArt slug={p.slug} />
            </div>
            <div className="project-info">
              <h3>
                <button type="button" className="project-open" onClick={() => setOpen(p)} aria-haspopup="dialog">
                  {p.title}
                </button>
              </h3>
              <p>{p.tagline}</p>
              <ul className="chips" aria-label="Built with">
                {p.tech.slice(0, 4).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <span className="read" aria-hidden="true">Read the case study</span>
            </div>
          </motion.article>
        ))}
      </div>
      <CaseStudy project={open} onClose={() => setOpen(null)} />
    </section>
  );
}
