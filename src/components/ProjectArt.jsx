import { Mic, Clapperboard } from 'lucide-react';
const covers = ['citybrain', 'ytmate', 'doodleit', 'groove'];
export default function ProjectArt({ slug }) {
  const index = covers.indexOf(slug);
  if (index === -1)
    return <span className={'print ' + slug}>{slug === 'jarvis' ? <Mic /> : <Clapperboard />}</span>;
  return <img alt="" loading="lazy" src={'/verse/work' + index + '.webp'} />;
}
