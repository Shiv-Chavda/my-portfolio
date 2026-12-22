import { useEffect, useRef, useState } from 'react';
import { useFx } from '../fx/fxContext';
import SkylinePoster from './SkylinePoster';

function CityCanvas() {
  const ref = useRef(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    let dispose;
    let cancelled = false;
    const fail = () => !cancelled && setState('failed');
    // three.js is only downloaded when 3D is actually wanted
    import('../three/city')
      .then(({ createCity }) => {
        if (cancelled) return;
        dispose = createCity(ref.current, { onReady: () => setState('ready'), onFail: fail });
      })
      .catch(fail);
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  if (state === 'failed') return null;
  return <canvas ref={ref} className={`city-canvas${state === 'ready' ? ' is-ready' : ''}`} />;
}

export default function CityBackdrop() {
  const { full } = useFx();
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="sun" />
      <SkylinePoster />
      {full && <CityCanvas />}
      <div className="backdrop-shade" />
    </div>
  );
}
