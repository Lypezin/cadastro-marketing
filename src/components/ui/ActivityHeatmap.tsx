'use client';

import React, { useMemo, useState } from 'react';
import { formatDateBR } from '@/lib/domain';
import type { HeatmapDay } from '@/lib/types';

type MetricMode = 'lib' | 'env' | 'rod';

function cellColor(val: number, max: number, metric: MetricMode): string {
  if (val <= 0) return 'bg-white/[0.04]';
  const ratio = val / Math.max(1, max);
  if (metric === 'lib') {
    if (ratio < 0.25) return 'bg-emerald-950/90 border border-emerald-900/50';
    if (ratio < 0.5) return 'bg-emerald-700/75';
    if (ratio < 0.78) return 'bg-emerald-500/85';
    return 'bg-emerald-400';
  }
  if (metric === 'env') {
    if (ratio < 0.25) return 'bg-[#0A2558]';
    if (ratio < 0.5) return 'bg-[#0A47B2]';
    if (ratio < 0.78) return 'bg-[#0A66FF]';
    return 'bg-[#60A5FA]';
  }
  if (ratio < 0.25) return 'bg-zinc-800';
  if (ratio < 0.5) return 'bg-zinc-600';
  if (ratio < 0.78) return 'bg-zinc-400';
  return 'bg-zinc-200';
}

export function ActivityHeatmap({
  days,
  metric = 'lib',
  onSelectDate,
  compact = false,
}: {
  days: HeatmapDay[];
  metric?: MetricMode;
  onSelectDate?: (iso: string) => void;
  compact?: boolean;
}) {
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);

  // Agrupa em semanas (colunas de 7 dias alinhadas Dom..Sab)
  const { weeks, maxVal, total } = useMemo(() => {
    if (!days.length) return { weeks: [] as Array<Array<HeatmapDay | null>>, maxVal: 1, total: 0 };
    const firstPad = days[0].weekday;
    const padded: Array<HeatmapDay | null> = [...Array(firstPad).fill(null), ...days];
    const cols: Array<Array<HeatmapDay | null>> = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      while (slice.length < 7) slice.push(null);
      cols.push(slice);
    }
    let m = 1;
    let sum = 0;
    for (const d of days) {
      const v = d[metric];
      if (v > m) m = v;
      sum += v;
    }
    return { weeks: cols, maxVal: m, total: sum };
  }, [days, metric]);

  const metricLabel = metric === 'lib' ? 'liberados' : metric === 'env' ? 'enviados' : 'rodou';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <div className="font-mono text-[11px] text-zinc-400">
          {hovered ? (
            <span>
              <strong className="text-white">{formatDateBR(hovered.date)}</strong> ·{' '}
              <span className="text-white">{hovered[metric]}</span> {metricLabel}
              {' · '}
              <span className="text-zinc-500">
                {hovered.env} env / {hovered.lib} lib / {hovered.rod} rod
              </span>
            </span>
          ) : (
            <span>
              Total no período: <strong className="text-white">{total}</strong> {metricLabel}
              {onSelectDate ? ' · clique num dia para filtrar' : ''}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-[10px] text-zinc-500">
          <span>Menos</span>
          {[0, 0.2, 0.45, 0.72, 1].map((r, i) => (
            <span
              key={i}
              className={`h-2.5 w-2.5 rounded-[3px] ${cellColor(Math.round(r * 10), 10, metric)}`}
            />
          ))}
          <span>Mais</span>
        </div>
      </div>

      <div className="flex items-start gap-2 overflow-x-auto pb-1">
        <div className="grid grid-rows-7 gap-1 pt-0.5 font-mono text-[9px] text-zinc-600">
          <span>D</span>
          <span>S</span>
          <span>T</span>
          <span>Q</span>
          <span>Q</span>
          <span>S</span>
          <span>S</span>
        </div>
        <div
          className="grid flex-1 gap-1"
          style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
        >
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="grid grid-rows-7 gap-1">
              {week.map((day, dIdx) => {
                if (!day) return <div key={dIdx} className={compact ? 'h-3 w-full' : 'aspect-square w-full'} />;
                const v = day[metric];
                return (
                  <button
                    key={day.date}
                    type="button"
                    disabled={!onSelectDate}
                    onMouseEnter={() => setHovered(day)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => onSelectDate?.(day.date)}
                    title={`${formatDateBR(day.date)}: ${day.env} env · ${day.lib} lib · ${day.rod} rodou`}
                    className={`rounded-[3px] transition-transform duration-150 ${
                      compact ? 'h-3 w-full' : 'aspect-square min-h-[12px] w-full'
                    } ${cellColor(v, maxVal, metric)} ${
                      onSelectDate ? 'cursor-pointer hover:scale-110 hover:ring-1 hover:ring-white/60' : 'cursor-default'
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
