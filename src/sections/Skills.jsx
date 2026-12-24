import { useState } from 'react';
import { ArrowUpRight, Braces, Boxes, Database, Terminal } from 'lucide-react';
import Heading from '../components/Heading';
import { projects, skills } from '../data/content';

const examples = [
  {
    icon: Braces,
    slug: 'groove',
    color: '#ffc83e',
    copy: 'I wrote Groove’s player in Dart and its search API in JavaScript.',
  },
  {
    icon: Boxes,
    slug: 'ytmate',
    color: '#fa7285',
    copy: 'In YtMate, React handles the conversation and FastAPI retrieves passages from the transcript.',
  },
  {
    icon: Database,
    slug: 'citybrain',
    color: '#44d4cb',
    copy: 'CityBrain uses Neo4j to follow connected roads and PostGIS to find nearby hospitals.',
  },
  {
    icon: Terminal,
    slug: 'doodleit',
    color: '#ba9afa',
    copy: 'In DoodleIt, Socket.IO sends each brush stroke to the other players in the room.',
  },
];
const rays = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  return [Math.round(176 * Math.cos(a)), Math.round(143 * Math.sin(a))];
});
function ring(k) {
  return rays.reduce(
    (d, [x, y], i) => {
      const [a, b] = rays[(i + 1) % rays.length];
      return d + ' Q' + (x + a) * k * 0.36 + ' ' + (y + b) * k * 0.36 + ' ' + a * k + ' ' + b * k;
    },
    'M' + rays[0][0] * k + ' 0',
  );
}

export default function Skills({ onProject }) {
  const [index, set] = useState(0);
  const example = examples[index];
  const project = projects.find((row) => row.slug === example.slug);
  return (
    <section id="skills" className="section wrap">
      <Heading>Tech stack</Heading>
      <div className="stack" style={{ '--pad': example.color }}>
        <div className="stack-web" role="group" aria-label="Explore my toolkit">
          <svg aria-hidden="true" viewBox="-180 -145 360 290" className="radials">
            {rays.map(([x, y], i) => (
              <path key={i} d={'M0 0L' + x + ' ' + y} />
            ))}
            {[0.24, 0.43, 0.66, 0.9].map((n) => (
              <path key={n} d={ring(n)} />
            ))}
            <path
              className="signal"
              key={index}
              d={
                'M0 0L' +
                [
                  [-94, -70],
                  [94, -70],
                  [-94, 70],
                  [94, 70],
                ][index].join(' ')
              }
            />
          </svg>
          <div aria-hidden="true" className="stack-hub">
            <strong>SC</strong>
          </div>
          {skills.map(({ group }, i) => {
            const Icon = examples[i].icon;
            return (
              <button
                key={group}
                aria-pressed={index === i}
                aria-controls="skill-details"
                onClick={() => set(i)}
                aria-label={group}
              >
                <span>
                  <Icon size={25} />
                </span>
                {i === 3 ? 'Tools' : group}
              </button>
            );
          })}
        </div>
        <div className="stack-page" id="skill-details" aria-live="polite">
          <div key={index}>
            <h3>
              {skills[index].group}
              <span>0{index + 1} / 04</span>
            </h3>
            <ul className="stickers">
              {skills[index].items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>{example.copy}</p>
            <button className="stack-case" aria-haspopup="dialog" onClick={() => onProject(project)}>
              Explore {project.title} <ArrowUpRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
