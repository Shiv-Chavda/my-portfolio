import Heading from '../components/Heading';
import { experience } from '../data/content';

export default function Experience() {
  return (
    <section id="experience" className="section wrap">
      <Heading>Experience</Heading>
      <ol className="timeline">
        {experience.map((item, i) => (
          <li key={item.org} className={`tone-${item.color}`}>
            <details className="panel job" open={i === 0}>
              <summary>
                <p className="period">{item.period}</p>
                <h3>{item.title}</h3>
                <p className="org">{item.org}</p>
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
