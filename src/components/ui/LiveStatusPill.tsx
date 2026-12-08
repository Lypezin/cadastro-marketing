import React from 'react';
import { cn } from '@/lib/cn';

export function LiveStatusPill({
  connected,
  syncing,
  error,
  updatedLabel,
  className,
}: {
  connected: boolean;
  syncing?: boolean;
  error?: string | null;
  updatedLabel: string;
  className?: string;
}) {
  const dotColor = error
    ? 'bg-red-500'
    : syncing
      ? 'bg-[#0A66FF]'
      : connected
        ? 'bg-emerald-500'
        : 'bg-zinc-500';

  const text = error
    ? 'Reconectando'
    : syncing
      ? 'Sincronizando'
      : `Ao vivo · ${updatedLabel}`;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111114]/90 px-2.5 py-1 font-mono text-[11px] text-zinc-400',
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        {(connected || syncing) && !error && (
          <span
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-60',
              dotColor
            )}
          />
        )}
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', dotColor)} />
      </span>
      <span className="text-zinc-300">{text}</span>
    </div>
  );
}
