'use client';

import React, { useRef } from 'react';
import { cn } from '@/lib/cn';

export function SpotlightCard({
  children,
  className,
  bezel = false,
}: {
  children: React.ReactNode;
  className?: string;
  bezel?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  if (bezel) {
    return (
      <div className="bezel-shell min-w-0 max-w-full">
        <div
          ref={ref}
          onMouseMove={handleMove}
          className={cn('spotlight-card bezel-core min-w-0 max-w-full', className)}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      className={cn('spotlight-card min-w-0 max-w-full rounded-xl', className)}
    >
      {children}
    </div>
  );
}
