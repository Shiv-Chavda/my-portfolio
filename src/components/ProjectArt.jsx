import {Network, Captions, PenLine, Disc3, Mic, Clapperboard} from 'lucide-react';
const symbols={citybrain:Network,ytmate:Captions,doodleit:PenLine,groove:Disc3,jarvis:Mic,movies:Clapperboard};
export default function ProjectArt({slug}){
  const Icon=symbols[slug];
  return <span className={'print '+slug} aria-hidden="true"><Icon/></span>
}
