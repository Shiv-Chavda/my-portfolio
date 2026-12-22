import { useEffect, useRef, useState } from 'react';

// Section title that glitches once as it scrolls into view.
export default function Heading({ children }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <h2 ref={ref} className={`heading${seen ? ' is-seen' : ''}`} data-text={children}>
      {children}
    </h2>
  );
}
