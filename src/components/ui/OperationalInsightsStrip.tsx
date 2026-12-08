import React from 'react';
import { Award, Clock, MapPin, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { OperationalInsights } from '@/lib/types';

export function OperationalInsightsStrip({
  insights,
  onInspectRegion,
  onInspectAttendant,
  onInspectStage,
  onOpenPerformance,
}: {
  insights: OperationalInsights;
  onInspectRegion?: (name: string) => void;
  onInspectAttendant?: (name: string) => void;
  onInspectStage?: (stageName: string) => void;
  onOpenPerformance?: () => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <button
        type="button"
        disabled={!insights.topAttendant || !onInspectAttendant}
        onClick={() => insights.topAttendant && onInspectAttendant?.(insights.topAttendant.name)}
        className="surface-card group flex items-center gap-3 rounded-xl px-4 py-3 text-left transition hover:border-white/[0.14] disabled:cursor-default"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#0A66FF]/25 bg-[#0A66FF]/10 text-[#60A5FA]">
          <Award className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Líder de Liberação
          </div>
          <div className="truncate text-xs font-semibold text-white">
            {insights.topAttendant ? (
              <>
                {insights.topAttendant.name}{' '}
                <span className="font-mono font-normal text-emerald-400">
                  · {insights.topAttendant.lib} lib ({insights.topAttendant.taxa}%)
                </span>
              </>
            ) : (
              <span className="text-zinc-500">Sem movimento no período</span>
            )}
          </div>
        </div>
      </button>

      <button
        type="button"
        disabled={!insights.topRegion || !onInspectRegion}
        onClick={() => insights.topRegion && onInspectRegion?.(insights.topRegion.name)}
        className="surface-card group flex items-center gap-3 rounded-xl px-4 py-3 text-left transition hover:border-white/[0.14] disabled:cursor-default"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-300">
          <MapPin className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Praça em Destaque
          </div>
          <div className="truncate text-xs font-semibold text-white">
            {insights.topRegion ? (
              <>
                {insights.topRegion.name}{' '}
                <span className="font-mono font-normal text-zinc-400">
                  · {insights.topRegion.lib} lib
                </span>
              </>
            ) : (
              <span className="text-zinc-500">Sem movimento no período</span>
            )}
          </div>
        </div>
      </button>

      <button
        type="button"
        disabled={!onOpenPerformance}
        onClick={() => onOpenPerformance?.()}
        className="surface-card group flex items-center gap-3 rounded-xl px-4 py-3 text-left transition hover:border-white/[0.14] disabled:cursor-default"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
          <Clock className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Velocidade (30d)
          </div>
          <div className="truncate text-xs font-semibold text-white">
            {insights.sameDayRatePct}% no mesmo dia{' '}
            <span className="font-mono font-normal text-zinc-400">
              · média {insights.avgLeadTimeDays}d
            </span>
          </div>
        </div>
      </button>

      <button
        type="button"
        disabled={!insights.bottleneckStage || !onInspectStage}
        onClick={() => insights.bottleneckStage && onInspectStage?.(insights.bottleneckStage.name)}
        className="surface-card group flex items-center gap-3 rounded-xl px-4 py-3 text-left transition hover:border-white/[0.14] disabled:cursor-default"
      >
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
            insights.bottleneckStage
              ? 'border-amber-500/25 bg-amber-500/10 text-amber-300'
              : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
          }`}
        >
          {insights.bottleneckStage ? (
            <ShieldAlert className="h-4 w-4" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Gargalo Atual
          </div>
          <div className="truncate text-xs font-semibold text-white">
            {insights.bottleneckStage ? (
              <>
                {insights.bottleneckStage.name}{' '}
                <span className="font-mono font-normal text-amber-300">
                  ({insights.bottleneckStage.count})
                </span>
              </>
            ) : (
              <span className="text-emerald-400">Fila limpa · 0 pendências</span>
            )}
          </div>
        </div>
      </button>
    </div>
  );
}
