import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { profile } from '../data/content';

export default function CopyEmail({ className = 'btn' }) {
  const [state, setState] = useState('idle');

  useEffect(() => {
    if (state === 'idle') return undefined;
    const t = setTimeout(() => setState('idle'), 2400);
    return () => clearTimeout(t);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  return (
    <button type="button" className={className} onClick={copy}>
      {state === 'copied' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      <span aria-live="polite">
        {state === 'copied' ? 'Email copied' : state === 'failed' ? profile.email : 'Copy email'}
      </span>
    </button>
  );
}
