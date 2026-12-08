'use client';

import React, { useMemo, useState } from 'react';
import { formatDateBR } from '@/lib/domain';
import type { HeatmapDay } from '@/lib/types';

type MetricMode = 'lib' | 'env' | 'rod';

const MONTH_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DAY_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function cellColor(val: number, max: number, metric: MetricMode): string {
  if (val <= 0) return 'bg-white/[0.04] border border-white/[0.04]';
  const ratio = val / Math.max(1, max);
  if (metric === 'lib') {
    if (ratio < 0.25) return 'bg-emerald-950/95 border border-emerald-900/60';
    if (ratio < 0.5) return 'bg-emerald-700/75 border border-emerald-600/30';
    if (ratio < 0.78) return 'bg-emerald-500/85 border border-emerald-400/30';
    return 'bg-emerald-400 border border-emerald-300/40';
  }
  if (metric === 'env') {
    if (ratio < 0.25) return 'bg-[#0A2558] border border-[#0A47B2]/40';
    if (ratio < 0.5) return 'bg-[#0A47B2] border border-[#0A66FF]/40';
    if (ratio < 0.78) return 'bg-[#0A66FF] border border-[#60A5FA]/30';
    return 'bg-[#60A5FA] border border-white/30';
  }
  if (ratio < 0.25) return 'bg-zinc-800 border border-white/[0.06]';
  if (ratio < 0.5) return 'bg-zinc-600 border border-white/[0.08]';
  if (ratio < 0.78) return 'bg-zinc-400 border border-white/20';
  return 'bg-zinc-200 border border-white/30';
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

  const { weeks, monthLabels, maxVal, total, peakDay } = useMemo(() => {
    if (!days.length) {
      return {
        weeks: [] as Array<Array<HeatmapDay | null>>,
        monthLabels: [] as string[],
        maxVal: 1,
        total: 0,
        peakDay: null as HeatmapDay | null,
      };
    }
    const firstPad = days[0].weekday;
    const padded: Array<HeatmapDay | null> = [...Array(firstPad).fill(null), ...days];
    const cols: Array<Array<HeatmapDay | null>> = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      while (slice.length < 7) slice.push(null);
      cols.push(slice);
    }

    const mLabels: string[] = [];
    let lastMonth = -1;
    for (const col of cols) {
      const firstReal = col.find((d) => d !== null);
      if (firstReal) {
        const m = Number(firstReal.date.slice(5, 7)) - 1;
        if (m !== lastMonth) {
          mLabels.push(MONTH_PT[m] || '');
          lastMonth = m;
        } else {
          mLabels.push('');
        }
      } else {
        mLabels.push('');
      }
    }

    let m = 1;
    let sum = 0;
    let peak: HeatmapDay | null = null;
    for (const d of days) {
      const v = d[metric];
      if (v > m) m = v;
      if (!peak || v > peak[metric]) peak = d;
      sum += v;
    }
    return { weeks: cols, monthLabels: mLabels, maxVal: m, total: sum, peakDay: peak };
  }, [days, metric]);

  const metricLabel = metric === 'lib' ? 'liberados' : metric === 'env' ? 'enviados' : 'rodou';
  const rowH = compact ? 'h-3.5' : 'h-7';
  const rowGap = compact ? 'gap-1' : 'gap-1.5';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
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
              {peakDay && peakDay[metric] > 0 && !compact ? (
                <span className="text-zinc-500">
                  {' '}
                  · pico <strong className="text-zinc-300">{peakDay[metric]}</strong> em{' '}
                  {formatDateBR(peakDay.date)}
                </span>
              ) : null}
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

      {/* Grade unificada com alinhamento 1:1 entre rótulo do dia e linha de células */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[520px]">
          {/* Cabeçalho de meses */}
          {!compact && (
            <div className="mb-1.5 flex items-center gap-2">
              <div className="w-8 shrink-0" />
              <div
                className={`grid flex-1 ${rowGap}`}
                style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
              >
                {monthLabels.map((lbl, idx) => (
                  <div
                    key={idx}
                    className="font-mono text-[10px] uppercase tracking-wider text-zinc-500"
                  >
                    {lbl}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7 linhas alinhadas horizontalmente (Dom..Sáb) */}
          <div className={`flex flex-col ${rowGap}`}>
            {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => (
              <div key={dayIdx} className="flex items-center gap-2">
                <span
                  className={`${
                    compact ? 'w-3.5 text-[9px]' : 'w-8 text-[10px]'
                  } shrink-0 text-right font-mono text-zinc-500`}
                >
                  {compact ? DAY_SHORT[dayIdx] : DAY_LABELS[dayIdx]}
                </span>
                <div
                  className={`grid flex-1 ${rowGap}`}
                  style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                >
                  {weeks.map((week, wIdx) => {
                    const day = week[dayIdx];
                    if (!day) {
                      return <div key={wIdx} className={`${rowH} w-full`} />;
                    }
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
                        className={`flex items-center justify-center rounded-[5px] font-mono text-[10px] tabular-nums transition-transform duration-150 ${rowH} w-full ${cellColor(
                          v,
                          maxVal,
                          metric
                        )} ${
                          onSelectDate
                            ? 'cursor-pointer hover:scale-[1.05] hover:ring-1 hover:ring-white/60'
                            : 'cursor-default'
                        }`}
                      >
                        {!compact && v > 0 ? (
                          <span className="text-[10px] font-medium text-white/85 drop-shadow-sm">
                            {v}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
