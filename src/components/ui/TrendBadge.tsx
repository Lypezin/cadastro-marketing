import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { cn } from '@/lib/cn';

export function TrendBadge({
  atual,
  anterior,
  label,
  className,
}: {
  atual: number;
  anterior: number;
  label?: string;
  className?: string;
}) {
  const diff = atual - anterior;

  if (diff > 0) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-0.5 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-400',
          className
        )}
      >
        <ArrowUpRight className="h-3 w-3" />
        <span>+{diff}</span>
        {label && <span className="ml-0.5 text-emerald-400/70">{label}</span>}
      </span>
    );
  }

  if (diff < 0) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-0.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-400',
          className
        )}
      >
        <ArrowDownRight className="h-3 w-3 text-zinc-500" />
        <span>{diff}</span>
        {label && <span className="ml-0.5 text-zinc-500">{label}</span>}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-md border border-white/[0.06] bg-white/[0.02] px-1.5 py-0.5 font-mono text-[11px] text-zinc-500',
        className
      )}
    >
      <Minus className="h-3 w-3" />
      <span>{anterior}</span>
      {label && <span className="ml-0.5">{label}</span>}
    </span>
  );
}
