import Heading from '../components/Heading';
import StoryArt from '../components/StoryArt';
import { experience } from '../data/content';

export default function Experience() {
  return (
    <section id="experience" className="section wrap">
      <Heading>Experience &amp; education</Heading>
      <ol className="timeline">
        {experience.map((item, i) => (
          <li key={item.org} data-scene={item.scene}>
            <details className="job" open={i === 0}>
              <summary>
                <span className="story-frame">
                  <StoryArt scene={item.scene} />
                </span>
                <span className="period">{item.period}</span>
                <strong>{item.org}</strong>
                <span className="org">{item.title}</span>
                <span className="fold" aria-hidden="true" />
              </summary>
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
