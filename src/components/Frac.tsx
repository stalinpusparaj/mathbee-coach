import type { ReactNode } from 'react';

/** A fraction written the school way: one number above the other, with a line between. */
export function Frac({ n, d, className = '', label }: { n: ReactNode; d: ReactNode; className?: string; label?: string }) {
  return (
    <span className={`frac ${className}`} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <span>{n}</span>
      <span>{d}</span>
    </span>
  );
}
