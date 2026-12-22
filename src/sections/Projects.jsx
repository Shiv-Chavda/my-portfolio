import { useState } from 'react';
import { ArrowUpRight, LayoutGrid, List } from 'lucide-react';
import CaseStudy from '../components/CaseStudy';
import Heading from '../components/Heading';
import ProjectArt from '../components/ProjectArt';
import { projects } from '../data/content';

export default function Projects({ play, openMusic }) {
  const [open, setOpen] = useState(null);
  const [list, setList] = useState(false);
  return (
    <section id="projects" className="section wrap">
      <div className="section-top">
        <Heading>Projects</Heading>
        <div className="choice">
          <button aria-label="Grid view" aria-pressed={!list} onClick={() => setList(false)}>
            <LayoutGrid />
          </button>
          <button aria-label="List view" aria-pressed={list} onClick={() => setList(true)}>
            <List />
          </button>
        </div>
      </div>
      <div className={'comic-grid ' + (list ? 'list' : '')}>
        {projects.map((p, i) => (
          <button
            key={p.slug}
            className={'project ' + (i >= 4 ? 'minor' : '')}
            onClick={() => setOpen(p)}
            aria-haspopup="dialog"
          >
            <span className="project-art">
              <ProjectArt slug={p.slug} />
            </span>
            <span className="project-info">
              <strong>{p.title}</strong>
              <span>{p.tagline}</span>
              <span className="chips">
                {p.tech.slice(0, 4).map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </span>
            </span>
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <CaseStudy project={open} onClose={() => setOpen(null)} play={play} openMusic={openMusic} />
    </section>
  );
}
