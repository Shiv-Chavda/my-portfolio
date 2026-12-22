import { useState } from 'react';
import Heading from '../components/Heading';
import { skills } from '../data/content';
export default function Skills() {
  const [group, set] = useState(0);
  return (
    <section id="skills" className="section wrap">
      <Heading>Toolkit</Heading>
      <div className="choice">
        {skills.map((s, i) => (
          <button key={s.group} aria-pressed={group === i} onClick={() => set(i)}>
            {s.group}
          </button>
        ))}
      </div>
      <ul className="stickers" key={group}>
        {skills[group].items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
