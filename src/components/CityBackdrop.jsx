import { useEffect, useRef, useState, memo } from 'react';
import { useFx } from '../fx/fxContext';
import SkylinePoster from './SkylinePoster';

const Poster = memo(SkylinePoster);
function CityCanvas({ quality, day, paused, boost }) {
  const ref = useRef(null);
  const [state, setState] = useState('loading');
  useEffect(() => {
    let dispose;
    let cancelled = false;
    const fail = () => {
      if (!cancelled) setState('failed');
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || cancelled) return;
        observer.disconnect();
        import('../three/city')
          .then(({ createCity }) => {
            if (cancelled) return;
            dispose = createCity(ref.current, {
              quality,
              onReady: () => setState('ready'),
              onFail: fail,
            });
          })
          .catch(fail);
      },
      { rootMargin: '180px' },
    );
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelled = true;
      dispose?.();
    };
  }, [quality]);
  return (
    <canvas
      hidden={state === 'failed'}
      ref={ref}
      data-day={day}
      data-paused={paused}
      data-boost={boost}
      className={state === 'ready' ? 'city-canvas is-ready' : 'city-canvas'}
    />
  );
}

export default function CityBackdrop({ paused, boost }) {
  const { full, quality, time } = useFx();
  const day = (Math.sin(((time - 360) * Math.PI) / 720) + 1) / 2;
  return (
    <div
      className="backdrop"
      aria-hidden="true"
      style={{
        background:
          'linear-gradient(hsl(' +
          (257 - day * 60) +
          ' 80% ' +
          (10 + day * 45) +
          '%),hsl(' +
          (312 + day * 92) +
          ' 95% ' +
          (32 + day * 45) +
          '%) 78%)',
      }}
    >
      <div
        className="sun"
        style={{ top: 42 - 17 * day + '%', background: day < 0.3 ? '#cbe9ff' : '#ffdc55' }}
      />
      <Poster />
      {full && <CityCanvas key={quality} quality={quality} day={day} paused={paused} boost={boost} />}
    </div>
  );
}
