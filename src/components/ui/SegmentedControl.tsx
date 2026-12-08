'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  badge?: number | string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className,
}: {
  options: Array<SegmentOption<T>>;
  value: T;
  onChange: (val: T) => void;
  layoutId: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-white/[0.07] bg-[#111114] p-1',
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative z-10 flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
              active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-md bg-white/[0.09] ring-1 ring-white/[0.08]"
              />
            )}
            <span>{opt.label}</span>
            {opt.badge !== undefined && (
              <span
                className={cn(
                  'font-mono text-[11px]',
                  active ? 'text-zinc-300' : 'text-zinc-500'
                )}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
