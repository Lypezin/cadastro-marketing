import React from 'react';
import { cn } from '@/lib/cn';

export function EntregoLogo({
  variant = 'full',
  className,
}: {
  variant?: 'full' | 'mark';
  className?: string;
}) {
  const src = variant === 'full' ? '/brand/entrego-dark.png' : '/brand/entrego-mark.png';
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="EntreGO"
      draggable={false}
      className={cn(
        'select-none object-contain',
        variant === 'full' ? 'h-7 w-auto' : 'h-8 w-8',
        className
      )}
    />
  );
}
