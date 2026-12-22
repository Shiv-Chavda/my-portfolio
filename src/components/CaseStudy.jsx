import { useEffect, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import ProjectArt from './ProjectArt';

// A native <dialog> handles focus trapping, Escape and returning focus for us.
export default function CaseStudy({ project, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (project && !dialog.open) dialog.showModal();
    if (!project && dialog.open) dialog.close();
  }, [project]);

  return (
    <dialog
      ref={ref}
      className="case"
      aria-labelledby="case-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      {project && (
        <div className="case-page">
          <button type="button" className="icon-btn case-close" onClick={() => ref.current.close()} aria-label="Close">
            <X size={22} aria-hidden="true" />
          </button>
          <div className="case-art">
            <ProjectArt slug={project.slug} />
          </div>
          <div className="case-body">
            <h3 id="case-title">{project.title}</h3>
            <p className="case-summary">{project.summary}</p>
            <ul className="points">
              {project.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <ul className="chips" aria-label="Built with">
              {project.tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className="actions">
              {project.live && (
                <a className="btn btn-hot" href={project.live} target="_blank" rel="noreferrer">
                  <ExternalLink size={18} aria-hidden="true" />
                  Open live site
                </a>
              )}
              <a className="btn" href={project.github} target="_blank" rel="noreferrer">
                View code
              </a>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
