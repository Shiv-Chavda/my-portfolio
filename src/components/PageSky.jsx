import { useEffect, useRef } from 'react';
import { useFx } from '../fx/fxContext';

// The plane follows the dashed print in the margin. Only its transform changes
// during a scroll and the paper texture stays out of the way of body text.
export default function PageSky() {
  const art = useRef(null);
  const { full } = useFx();
  useEffect(() => {
    if (!full) return;
    const sky = art.current;
    const plane = sky.querySelector('.glider');
    const route = sky.querySelector('.route');
    const length = route.getTotalLength();
    const haze = sky.querySelector('.flecks');
    const start = document.getElementById('top');
    let frame = 0,
      height = 0,
      cover = 0;
    const draw = () => {
      frame = 0;
      const ran = Math.max(0, Math.min(1, (scrollY - cover) / height));
      haze.style.transform = 'translate3d(0,' + -210 * ran + 'px,0)';
      if (innerWidth < 990) return;
      const d = length * (0.04 + 0.91 * ran);
      const here = route.getPointAtLength(d);
      const next = route.getPointAtLength(d + 2);
      const turn = (Math.atan2(next.y - here.y, next.x - here.x) * 180) / Math.PI;
      plane.setAttribute('transform', 'translate(' + here.x + ' ' + here.y + ')rotate(' + turn + ')');
    };
    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function measure() {
      cover = start.offsetHeight - innerHeight * 0.52;
      height = Math.max(1, document.documentElement.scrollHeight - innerHeight - cover);
      request();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(start);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', measure);
    };
  }, [full]);
  return (
    <div className="page-sky" aria-hidden="true" data-lg-ignore="" ref={art}>
      <div className="flecks">
        {Array.from({ length: 26 }, (_, i) => (
          <i
            key={i}
            style={{
              top: ((i * 43 + 8) % 97) + '%',
              left: (i % 2 ? 98 - ((i * 7.63) % 17) : 2 + ((i * 8.43) % 15)) + '%',
              animationDelay: -i * 0.43 + 's',
            }}
          />
        ))}
      </div>
      <svg className="airmail" viewBox="0 0 250 900" fill="none" strokeLinecap="round">
        <path
          className="route"
          stroke="currentColor"
          opacity=".32"
          strokeWidth="1.8"
          strokeDasharray="6 9"
          d="M259 18C20 98 160 233 203 192C248 130 41 123 63 308S289 488 202 616C118 747 23 618 97 598S261 815 32 887"
        />
        <g className="glider" transform="translate(63 308)rotate(80)">
          <g stroke="#20202e" strokeWidth="2" strokeLinejoin="round">
            <path d="M-25-19 32 0-25 19-16 2Z" fill="#fffaf0" />
            <path d="M-16 2 32 0-25 19Z" fill="#ff5161" />
            <path d="M-16 2 32 0-12 10-6 18Z" fill="#6ed8dd" />
            <path d="M-25-19 32 0-11-4Z" fill="#ff5261" />
            <path d="M-24-7h-8m6 4h-13" />
          </g>
        </g>
      </svg>
      <svg viewBox="0 0 1240 180" className="rooftops" preserveAspectRatio="none" fill="currentColor">
        <path d="M0 0h37v34h28v-13h6V11h8v10h7v13h14v45h42v-9h12v9h30v30h27V94h28v28h30v-10h40v27h44v-29h54v30h70v-12h40v28h64v-7h56v16h46v-14h17v-23h17v23h137v-32h30v-17h17V89h6v13h20v47h24v-16h69v-19h27V89h43V74h32V39h9V24h11v15h10v41h19V64h11V35h17V15h17v20h14V0h52v180H0Z" />
      </svg>
    </div>
  );
}
