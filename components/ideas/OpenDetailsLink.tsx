'use client';

import type { CSSProperties, ReactNode } from 'react';

// An in-page link to a section that sits inside a collapsed <details>.
// A plain #anchor scrolls there but leaves the <details> closed, which looks
// like nothing happened (Amelie, Dec 2026). This opens it, then scrolls.

export default function OpenDetailsLink({
  targetId,
  className,
  style,
  children,
}: {
  /** id of the element that contains (or is) the <details>. */
  targetId: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <a
      href={`#${targetId}`}
      className={className}
      style={style}
      onClick={(e) => {
        const target = document.getElementById(targetId);
        if (!target) return;
        e.preventDefault();
        const details = target instanceof HTMLDetailsElement ? target : target.querySelector('details');
        if (details) details.open = true;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', `#${targetId}`);
      }}
    >
      {children}
    </a>
  );
}
