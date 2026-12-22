import { motion, useScroll, useTransform } from 'framer-motion';
import { FileText } from 'lucide-react';
import { useFx } from '../fx/fxContext';
import { profile } from '../data/content';
import CityBackdrop from './CityBackdrop';
import CopyEmail from './CopyEmail';

export default function Hero({ onNavigate, zoro }) {
  const { full } = useFx();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 700], [0, 110]);
  const opacity = useTransform(scrollY, [0, 620], [1, 0]);
  const first = zoro ? 'Zoro' : profile.firstName;
  const last = zoro ? 'Santoryu' : profile.lastName;

  return (
    <header className="hero" id="top">
      {!zoro && <CityBackdrop />}
      <motion.div className="hero-body wrap" style={full ? { y, opacity } : undefined}>
        {profile.availability && <p className="badge">{profile.availability}</p>}
        <h1 className="name">
          {zoro ? (
            <span className="name-line zoro-shout">
              {first}
              <span className="sword-slash" />
            </span>
          ) : (
            <span className="name-line glitch" data-text={first}>{first}</span>
          )}{' '}
          <span className={`name-line name-last ${zoro ? 'zoro-shout' : 'glitch'}`} data-text={last}>{last}</span>
        </h1>
        {zoro && <p className="zoro-note">Nothing happened.</p>}
        <p className="caption">{profile.role}</p>
        <p className="hero-intro">{profile.intro}</p>
        <div className="actions">
          <a
            className="btn btn-hot"
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('projects');
            }}
          >
            See projects
          </a>
          <a className="btn btn-sun" href={profile.resume} target="_blank" rel="noreferrer">
            <FileText size={18} aria-hidden="true" />
            Resume
          </a>
          <CopyEmail />
        </div>
      </motion.div>
    </header>
  );
}
