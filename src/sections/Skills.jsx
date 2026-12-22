import Heading from '../components/Heading';
import { skills } from '../data/content';

export default function Skills() {
  return (
    <section id="skills" className="section wrap">
      <Heading>Power-ups</Heading>
      <div className="skills">
        {skills.map((s) => (
          <div key={s.group} className={`panel skill tone-${s.color}`}>
            <h3>{s.group}</h3>
            <ul className="stickers">
              {s.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
