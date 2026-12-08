'use client';

import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { ActivityHeatmap } from '@/components/ui/ActivityHeatmap';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { ConversionBar } from '@/components/ui/ConversionBar';
import { RadialGauge } from '@/components/ui/RadialGauge';
import { Sparkline } from '@/components/ui/Sparkline';
import type { TvKpiId, TvPanelId } from '@/lib/tv-config';
import type { DashboardTVPayload } from '@/lib/types';

function DeltaCaption({ atual, ontem }: { atual: number; ontem: number }) {
  const diff = atual - ontem;
  if (ontem === 0 && atual === 0) {
    return <span className="font-mono text-[1.25vh] text-zinc-600">ontem: 0</span>;
  }
  if (diff > 0) {
    return (
      <span className="font-mono text-[1.25vh] text-emerald-400">
        +{diff} vs ontem
      </span>
    );
  }
  return <span className="font-mono text-[1.25vh] text-zinc-500">ontem: {ontem}</span>;
}

function stageDotColor(etapa: string): string {
  const n = etapa.toLowerCase();
  if (n.includes('voltou') || n.includes('cancel')) return 'bg-amber-400';
  if (n.includes('aguardando')) return 'bg-emerald-400';
  return 'bg-[#0A66FF]';
}

function formatMovedTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ============================================================
// KPI WIDGETS (6 módulos disponíveis)
// ============================================================

export function TvKpiCard({
  id,
  data,
  compact = false,
}: {
  id: TvKpiId;
  data: DashboardTVPayload;
  compact?: boolean;
}) {
  const { daySummary, sevenDays, monthly } = data;
  const sparkEnv = sevenDays.serieDiaria.map((d) => d.env);
  const sparkRod = sevenDays.serieDiaria.map((d) => d.rod);
  const numClass = compact
    ? 'mt-[0.5vh] font-mono text-[6.8vh] font-semibold leading-none tracking-tighter tabular-nums text-white'
    : 'mt-[0.6vh] font-mono text-[8.8vh] font-semibold leading-none tracking-tighter tabular-nums text-white';

  switch (id) {
    case 'kpi_enviados':
      return (
        <div className="flex flex-col justify-between px-[1.6vw] py-[1.8vh]">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[1.35vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0A66FF]" />
              Enviados
            </span>
            <Sparkline values={sparkEnv} color="#0A66FF" className="h-[2.8vh] w-[4.6vw]" />
          </div>
          <div className={numClass}>
            <AnimatedNumber value={daySummary.totais.env} />
          </div>
          <div className="mt-[0.8vh] flex items-center justify-between gap-2">
            <span className="text-[1.25vh] text-zinc-500">Hoje</span>
            <DeltaCaption atual={daySummary.totais.env} ontem={daySummary.comparativoOntem?.env ?? 0} />
          </div>
        </div>
      );

    case 'kpi_liberados':
      return (
        <div className="flex flex-col justify-between px-[1.6vw] py-[1.8vh]">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[1.35vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Liberados
            </span>
            <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[1.35vh] font-medium text-emerald-400">
              {daySummary.totais.taxaLib}%
            </span>
          </div>
          <div className={numClass}>
            <AnimatedNumber value={daySummary.totais.lib} />
          </div>
          <div className="mt-[0.8vh] space-y-1">
            <ConversionBar percent={daySummary.totais.taxaLib} color="#10B981" className="h-[0.45vh]" />
            <div className="flex items-center justify-between">
              <span className="text-[1.2vh] text-zinc-500">Taxa do dia</span>
              <DeltaCaption atual={daySummary.totais.lib} ontem={daySummary.comparativoOntem?.lib ?? 0} />
            </div>
          </div>
        </div>
      );

    case 'kpi_comecou_ontem':
      return (
        <div className="flex flex-col justify-between px-[1.6vw] py-[1.8vh]">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[1.35vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
              Começou Ontem
            </span>
            <Sparkline values={sparkRod} color="#71717A" className="h-[2.8vh] w-[4.6vw]" />
          </div>
          <div className={numClass}>
            <AnimatedNumber value={daySummary.totais.rod} />
          </div>
          <div className="mt-[0.8vh] flex items-center justify-between gap-2">
            <span className="text-[1.25vh] text-zinc-500">Rodou ontem</span>
            <DeltaCaption atual={daySummary.totais.rod} ontem={daySummary.comparativoOntem?.rod ?? 0} />
          </div>
        </div>
      );

    case 'kpi_aguardando':
      return (
        <div className="flex flex-col justify-between px-[1.6vw] py-[1.8vh]">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[1.35vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  daySummary.totais.aguardando > 0 ? 'bg-amber-400' : 'bg-emerald-500'
                }`}
              />
              Aguardando Fila
            </span>
            <span
              className={`rounded-md px-2 py-0.5 font-mono text-[1.2vh] ${
                daySummary.totais.aguardando > 0
                  ? 'border border-amber-500/20 bg-amber-500/10 text-amber-300'
                  : 'border border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
              }`}
            >
              {daySummary.totais.aguardando > 0 ? 'Em fila' : 'Zerada'}
            </span>
          </div>
          <div className={numClass}>
            <AnimatedNumber value={daySummary.totais.aguardando} />
          </div>
          <div className="mt-[0.8vh] text-[1.25vh] text-zinc-500">
            {daySummary.totais.aguardando === 0 ? 'Todos liberados' : 'Pendentes hoje'}
          </div>
        </div>
      );

    case 'kpi_eficiencia_7d':
      return (
        <div className="flex items-center justify-between gap-3 px-[1.6vw] py-[1.8vh]">
          <div className="flex flex-col justify-between">
            <span className="flex items-center gap-2 text-[1.35vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Eficiência 7d
            </span>
            <div className="mt-[0.8vh] font-mono text-[4.5vh] font-semibold leading-none tabular-nums text-white">
              {sevenDays.totais.lib}
              <span className="text-[2vh] text-zinc-500">/{sevenDays.totais.env}</span>
            </div>
            <div className="mt-[0.8vh] text-[1.25vh] text-zinc-500">
              Rodou 7d: <strong className="font-mono text-zinc-300">{sevenDays.totais.rod}</strong>
            </div>
          </div>
          <RadialGauge percent={sevenDays.totais.taxaLib} size={74} strokeWidth={5} color="#10B981" />
        </div>
      );

    case 'kpi_ritmo_mes':
      return (
        <div className="flex flex-col justify-between px-[1.6vw] py-[1.8vh]">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[1.35vh] font-medium uppercase tracking-[0.12em] text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0A66FF]" />
              Ritmo do Mês
            </span>
            <span className="font-mono text-[1.25vh] text-zinc-500">
              Dia {monthly.diasDecorridos}/{monthly.diasNoMes}
            </span>
          </div>
          <div className={numClass}>
            <AnimatedNumber value={monthly.totais.lib} />
          </div>
          <div className="mt-[0.8vh] flex items-center justify-between text-[1.25vh] text-zinc-500">
            <span>{monthly.totais.env} enviados</span>
            <span className="font-mono text-zinc-300">proj. {monthly.projecao.lib}</span>
          </div>
        </div>
      );
  }
}

// ============================================================
// PANEL WIDGETS (8 módulos disponíveis)
// ============================================================

export function TvPanelWidget({
  id,
  data,
  queuePage,
}: {
  id: TvPanelId;
  data: DashboardTVPayload;
  queuePage: number;
}) {
  const { daySummary, sevenDays, monthly, ifood, stageFunnel, recentActivity, heatmap, leadTime } = data;

  const rankedAtendentes = useMemo(() => {
    const list = [...daySummary.porAtendente];
    const outros = list.filter((a) => a.rotulo === 'Outros');
    const named = list
      .filter((a) => a.rotulo !== 'Outros')
      .sort((a, b) => b.lib - a.lib || b.env - a.env || b.rod - a.rod);
    return [...named, ...outros];
  }, [daySummary.porAtendente]);

  const hasAtActivity = rankedAtendentes.some((a) => a.env > 0 || a.lib > 0);
  const fila = daySummary.filaAguardando;
  const ITEMS_PER_PAGE = 7;
  const totalQueuePages = Math.max(1, Math.ceil(fila.length / ITEMS_PER_PAGE));
  const queueStart = (queuePage % totalQueuePages) * ITEMS_PER_PAGE;
  const visibleQueue = fila.slice(queueStart, queueStart + ITEMS_PER_PAGE).map((item, idx) => ({
    item,
    rank: queueStart + idx + 1,
  }));

  const maxSevenDayVal = Math.max(
    1,
    ...sevenDays.serieDiaria.map((d) => Math.max(d.env, d.lib, d.rod))
  );

  switch (id) {
    case 'panel_regioes':
      return (
        <div className="surface-card flex h-full min-h-0 flex-col rounded-2xl px-[1.4vw] py-[1.6vh]">
          <div className="mb-[1vh] flex items-center justify-between">
            <h2 className="text-[1.8vh] font-semibold tracking-tight text-white">Por Região</h2>
            <span className="font-mono text-[1.15vh] uppercase tracking-wider text-zinc-500">Hoje</span>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            <table className="h-full w-full border-collapse">
              <thead>
                <tr className="border-b border-white/[0.07] font-mono text-[1.15vh] uppercase tracking-wider text-zinc-500">
                  <th className="pb-[0.7vh] text-left font-medium">Região</th>
                  <th className="pb-[0.7vh] text-center font-medium">Env</th>
                  <th className="pb-[0.7vh] text-center font-medium">Lib</th>
                  <th className="pb-[0.7vh] text-center font-medium">Ontem</th>
                  <th className="w-[24%] pb-[0.7vh] text-right font-medium">Conv.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] tabular-nums">
                {daySummary.porRegiao.map((r) => {
                  const pct = r.env > 0 ? Math.round((r.lib / r.env) * 100) : 0;
                  const active = r.env > 0 || r.lib > 0 || r.rod > 0;
                  return (
                    <tr key={r.rotulo} className="text-[1.7vh]">
                      <td className={`truncate py-[0.2vh] font-medium ${active ? 'text-zinc-100' : 'text-zinc-500'}`}>
                        {r.rotulo}
                      </td>
                      <td className={`text-center font-mono ${r.env ? 'font-semibold text-white' : 'text-zinc-700'}`}>
                        {r.env}
                      </td>
                      <td className={`text-center font-mono ${r.lib ? 'font-semibold text-emerald-400' : 'text-zinc-700'}`}>
                        {r.lib}
                      </td>
                      <td className={`text-center font-mono ${r.rod ? 'text-zinc-300' : 'text-zinc-700'}`}>
                        {r.rod}
                      </td>
                      <td className="pl-2 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <ConversionBar percent={pct} color={pct >= 70 ? '#10B981' : '#0A66FF'} className="w-[3vw]" />
                          <span className="w-[3.4ch] font-mono text-[1.3vh] text-zinc-400">
                            {r.env ? `${pct}%` : '—'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-t border-white/[0.14] bg-white/[0.03] text-[1.8vh] font-semibold text-white">
                  <td className="pl-2">Total</td>
                  <td className="text-center font-mono">{daySummary.totais.env}</td>
                  <td className="text-center font-mono text-emerald-400">{daySummary.totais.lib}</td>
                  <td className="text-center font-mono text-zinc-300">{daySummary.totais.rod}</td>
                  <td className="pr-2 text-right font-mono text-[1.4vh] text-emerald-400">
                    {daySummary.totais.taxaLib}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      );

    case 'panel_atendentes':
      return (
        <div className="surface-card flex h-full min-h-0 flex-col rounded-2xl px-[1.4vw] py-[1.6vh]">
          <div className="mb-[1vh] flex items-center justify-between">
            <h2 className="text-[1.8vh] font-semibold tracking-tight text-white">Por Atendente</h2>
            <span className="font-mono text-[1.15vh] uppercase tracking-wider text-zinc-500">Ranking</span>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            <table className="h-full w-full border-collapse">
              <thead>
                <tr className="border-b border-white/[0.07] font-mono text-[1.15vh] uppercase tracking-wider text-zinc-500">
                  <th className="pb-[0.7vh] text-left font-medium">Atendente</th>
                  <th className="pb-[0.7vh] text-center font-medium">Env</th>
                  <th className="pb-[0.7vh] text-center font-medium">Lib</th>
                  <th className="pb-[0.7vh] text-center font-medium">Ontem</th>
                  <th className="w-[24%] pb-[0.7vh] text-right font-medium">Conv.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] tabular-nums">
                {rankedAtendentes.map((a, idx) => {
                  const pct = a.env > 0 ? Math.round((a.lib / a.env) * 100) : 0;
                  const isOutros = a.rotulo === 'Outros';
                  const isLeader = idx === 0 && hasAtActivity && !isOutros;
                  return (
                    <tr key={a.rotulo} className="text-[1.75vh]">
                      <td className="py-[0.3vh] font-medium text-zinc-200">
                        <span
                          className={`mr-2 inline-flex h-[2.5vh] w-[2.5vh] items-center justify-center rounded-full border font-mono text-[1.1vh] font-semibold align-middle ${
                            isLeader
                              ? 'border-[#0A66FF]/50 bg-[#0A66FF]/20 text-[#60A5FA]'
                              : 'border-white/[0.09] bg-white/[0.04] text-zinc-400'
                          }`}
                        >
                          {isOutros ? '·' : idx + 1}
                        </span>
                        <span className={isLeader ? 'text-white' : ''}>{a.rotulo}</span>
                      </td>
                      <td className={`text-center font-mono ${a.env ? 'font-semibold text-white' : 'text-zinc-700'}`}>
                        {a.env}
                      </td>
                      <td className={`text-center font-mono ${a.lib ? 'font-semibold text-emerald-400' : 'text-zinc-700'}`}>
                        {a.lib}
                      </td>
                      <td className={`text-center font-mono ${a.rod ? 'text-zinc-300' : 'text-zinc-700'}`}>
                        {a.rod}
                      </td>
                      <td className="pl-2 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <ConversionBar percent={pct} color={pct >= 70 ? '#10B981' : '#0A66FF'} className="w-[3vw]" />
                          <span className="w-[3.4ch] font-mono text-[1.3vh] text-zinc-400">
                            {a.env ? `${pct}%` : '—'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-t border-white/[0.14] bg-white/[0.03] text-[1.8vh] font-semibold text-white">
                  <td className="pl-2">Total</td>
                  <td className="text-center font-mono">{daySummary.totais.env}</td>
                  <td className="text-center font-mono text-emerald-400">{daySummary.totais.lib}</td>
                  <td className="text-center font-mono text-zinc-300">{daySummary.totais.rod}</td>
                  <td className="pr-2 text-right font-mono text-[1.4vh] text-emerald-400">
                    {daySummary.totais.taxaLib}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      );

    case 'panel_fila':
      return (
        <div className="surface-card flex h-full min-h-0 flex-col rounded-2xl px-[1.4vw] py-[1.6vh]">
          <div className="mb-[1vh] flex items-center justify-between">
            <h2 className="text-[1.8vh] font-semibold tracking-tight text-white">Aguardando</h2>
            <div className="flex items-center gap-2">
              {totalQueuePages > 1 && (
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalQueuePages }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === queuePage % totalQueuePages ? 'w-3.5 bg-[#0A66FF]' : 'w-1.5 bg-white/15'
                      }`}
                    />
                  ))}
                </div>
              )}
              <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[1.35vh] text-white">
                {fila.length}
              </span>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden">
            {fila.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                <CheckCircle2 className="h-[3.6vh] w-[3.6vh] text-emerald-500/80" />
                <div className="text-[1.8vh] font-medium text-zinc-200">Fila zerada</div>
                <div className="text-[1.3vh] text-zinc-500">Nenhum cadastro pendente</div>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`queue-${queuePage % totalQueuePages}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col divide-y divide-white/[0.06]"
                >
                  {visibleQueue.map(({ item, rank }) => (
                    <div key={item.lead_id} className="flex items-start gap-2.5 py-[0.85vh]">
                      <span className="mt-[0.2vh] font-mono text-[1.2vh] text-zinc-600">
                        {String(rank).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[1.65vh] font-medium text-zinc-100">{item.lead_name}</div>
                        <div className="mt-[0.2vh] flex items-center justify-between gap-2 text-[1.25vh] text-zinc-500">
                          <span className="truncate">
                            {item.attendant} · {item.regiao}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[1.05vh] text-zinc-300">
                            <span className={`h-1.5 w-1.5 rounded-full ${stageDotColor(item.etapa)}`} />
                            {item.etapa}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      );

    case 'panel_funil_etapas': {
      const topStages = stageFunnel.slice(0, 8);
      const maxCount = Math.max(1, ...topStages.map((s) => s.count));
      return (
        <div className="surface-card flex h-full min-h-0 flex-col rounded-2xl px-[1.5vw] py-[1.6vh]">
          <div className="mb-[1.2vh] flex items-center justify-between">
            <h2 className="text-[1.8vh] font-semibold tracking-tight text-white">Funil Pipeline Status</h2>
            <span className="font-mono text-[1.2vh] text-zinc-500">
              {stageFunnel.reduce((s, i) => s + i.count, 0)} negócios
            </span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col justify-between py-[0.4vh]">
            {topStages.map((s) => {
              const barPct = Math.max(3, Math.round((s.count / maxCount) * 100));
              const isLib = s.name.toLowerCase().includes('liberado');
              return (
                <div key={s.stage_id} className="space-y-[0.45vh]">
                  <div className="flex items-center justify-between text-[1.45vh]">
                    <span className="truncate pr-2 text-zinc-300">{s.name}</span>
                    <span className="font-mono tabular-nums text-white">
                      {s.count} <span className="text-[1.2vh] text-zinc-500">({s.pct}%)</span>
                    </span>
                  </div>
                  <ConversionBar percent={barPct} color={isLib ? '#10B981' : '#0A66FF'} className="h-[0.55vh]" />
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case 'panel_feed_recente':
      return (
        <div className="surface-card flex h-full min-h-0 flex-col rounded-2xl px-[1.4vw] py-[1.6vh]">
          <div className="mb-[1vh] flex items-center justify-between">
            <h2 className="text-[1.8vh] font-semibold tracking-tight text-white">Movimentações Recentes</h2>
            <span className="font-mono text-[1.15vh] uppercase tracking-wider text-zinc-500">Ao vivo</span>
          </div>
          <div className="min-h-0 flex-1 divide-y divide-white/[0.06] overflow-hidden">
            {recentActivity.slice(0, 7).map((ev) => (
              <div key={ev.lead_id} className="flex items-center justify-between gap-2 py-[0.85vh]">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        ev.isLiberadoHoje ? 'bg-emerald-400' : 'bg-[#0A66FF]'
                      }`}
                    />
                    <span className="truncate text-[1.6vh] font-medium text-zinc-100">{ev.lead_name}</span>
                  </div>
                  <div className="mt-[0.15vh] pl-3.5 text-[1.2vh] text-zinc-500">
                    {ev.attendant} · {ev.regiao} · <span className="text-zinc-300">{ev.etapa}</span>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[1.25vh] text-zinc-500">
                  {formatMovedTime(ev.last_moved_at)}
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'panel_evolucao_7d':
      return (
        <div className="surface-card flex h-full min-h-0 flex-col rounded-2xl px-[1.5vw] py-[1.6vh]">
          <div className="mb-[1.2vh] flex items-center justify-between">
            <div>
              <h2 className="text-[1.85vh] font-semibold tracking-tight text-white">Últimos 7 Dias</h2>
              <p className="font-mono text-[1.2vh] text-zinc-500">
                {sevenDays.totais.env} env · {sevenDays.totais.lib} lib ({sevenDays.totais.taxaLib}%) · {sevenDays.totais.rod} rodou
              </p>
            </div>
            <div className="flex items-center gap-3 text-[1.15vh] text-zinc-400">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-[#0A66FF]" /> Env</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-emerald-500" /> Lib</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-zinc-600" /> Rod</span>
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col justify-end pt-[1vh]">
            <div className="pointer-events-none absolute inset-x-0 bottom-[4.6vh] top-[1.5vh] flex flex-col justify-between">
              <div className="border-t border-dashed border-white/[0.05]" />
              <div className="border-t border-dashed border-white/[0.05]" />
              <div className="border-t border-white/[0.1]" />
            </div>
            <div className="relative z-10 grid h-full grid-cols-7 items-end gap-[0.9vw]">
              {sevenDays.serieDiaria.map((d) => {
                const isToday = d.date === data.hoje;
                const rate = d.env > 0 ? Math.round((d.lib / d.env) * 100) : 0;
                return (
                  <div key={d.date} className="flex h-full flex-col items-center justify-end gap-[0.6vh]">
                    <div className="flex h-full w-full items-end justify-center gap-[0.22vw]">
                      {[
                        { val: d.env, cor: '#0A66FF' },
                        { val: d.lib, cor: '#10B981' },
                        { val: d.rod, cor: '#52525B' },
                      ].map((bar, idx) => (
                        <div key={idx} className="flex h-full flex-1 flex-col items-center justify-end gap-0.5">
                          <span className="font-mono text-[1.15vh] tabular-nums text-zinc-400">
                            {bar.val > 0 ? bar.val : ''}
                          </span>
                          <div
                            className="w-full rounded-t-sm transition-all duration-700"
                            style={{
                              height: `${Math.max(bar.val > 0 ? 5 : 1, (bar.val / maxSevenDayVal) * 80)}%`,
                              backgroundColor: bar.cor,
                              opacity: bar.val > 0 ? 1 : 0.16,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="text-center leading-tight">
                      <div className={`font-mono text-[1.25vh] font-medium ${isToday ? 'text-[#0A66FF]' : 'text-zinc-400'}`}>
                        {isToday ? 'HOJE' : d.label}
                      </div>
                      <div className="font-mono text-[1.05vh] text-zinc-600">{d.env > 0 ? `${rate}%` : '—'}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );

    case 'panel_ifood':
      return (
        <div className="surface-card flex h-full min-h-0 flex-col rounded-2xl px-[1.5vw] py-[1.6vh]">
          <div className="mb-[1.2vh] flex items-center justify-between">
            <div>
              <h2 className="text-[1.85vh] font-semibold tracking-tight text-white">Situação iFood</h2>
              <p className="text-[1.25vh] text-zinc-500">Últimos {ifood.days} dias</p>
            </div>
            <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 font-mono text-[1.45vh] font-medium text-white">
              {ifood.total}
            </span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col justify-between py-[0.4vh]">
            {ifood.porCategoria.map((c) => (
              <div key={c.categoria} className="space-y-[0.5vh]">
                <div className="flex items-center justify-between text-[1.5vh]">
                  <span className="truncate pr-2 text-zinc-300">{c.categoria}</span>
                  <span className="font-mono tabular-nums text-white">
                    {c.count} <span className="text-[1.2vh] text-zinc-500">({c.pct}%)</span>
                  </span>
                </div>
                <ConversionBar percent={Math.max(c.count > 0 ? 2 : 0, c.pct)} color={c.cor} className="h-[0.6vh]" />
              </div>
            ))}
          </div>
        </div>
      );

    case 'panel_mensal':
      return (
        <div className="surface-card flex h-full min-h-0 flex-col justify-between rounded-2xl px-[1.5vw] py-[1.6vh]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[1.85vh] font-semibold tracking-tight text-white">Consolidado do Mês</h2>
              <p className="font-mono text-[1.2vh] text-zinc-500">
                {monthly.monthKey} · Dia {monthly.diasDecorridos} de {monthly.diasNoMes}
              </p>
            </div>
            <RadialGauge percent={monthly.totais.taxaLib} size={56} strokeWidth={4.5} color="#10B981" />
          </div>

          <div className="my-[1vh] grid flex-1 grid-rows-3 divide-y divide-white/[0.06]">
            {[
              { label: 'Enviados', atual: monthly.totais.env, media: `${monthly.mediaDiaria.env}/dia`, proj: monthly.projecao.env, dot: 'bg-[#0A66FF]' },
              { label: 'Liberados', atual: monthly.totais.lib, media: `${monthly.totais.taxaLib}% conv.`, proj: monthly.projecao.lib, dot: 'bg-emerald-500' },
              { label: 'Rodaram', atual: monthly.totais.rod, media: `${monthly.mediaDiaria.rod}/dia`, proj: monthly.projecao.rod, dot: 'bg-zinc-400' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between py-[0.8vh]">
                <div>
                  <div className="flex items-center gap-2 text-[1.35vh] font-medium uppercase tracking-wider text-zinc-400">
                    <span className={`h-1.5 w-1.5 rounded-full ${row.dot}`} />
                    {row.label}
                  </div>
                  <div className="mt-0.5 font-mono text-[1.2vh] text-zinc-500">{row.media}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[4.4vh] font-semibold leading-none tabular-nums text-white">
                    {row.atual}
                  </div>
                  <div className="mt-0.5 font-mono text-[1.15vh] text-zinc-500">
                    proj. <span className="text-zinc-300">{row.proj}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'panel_heatmap': {
      const last56 = (heatmap || []).slice(-56);
      return (
        <div className="surface-card flex h-full min-h-0 flex-col justify-between rounded-2xl px-[1.5vw] py-[1.6vh]">
          <div className="mb-[1vh] flex items-center justify-between">
            <div>
              <h2 className="text-[1.85vh] font-semibold tracking-tight text-white">
                Mapa de Calor · Liberações
              </h2>
              <p className="text-[1.2vh] text-zinc-500">Últimas 8 semanas de ritmo diário</p>
            </div>
            <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[1.25vh] text-emerald-400">
              {last56.reduce((s, d) => s + d.lib, 0)} lib
            </span>
          </div>
          <div className="my-auto">
            <ActivityHeatmap days={last56} metric="lib" compact />
          </div>
        </div>
      );
    }

    case 'panel_leadtime':
      return (
        <div className="surface-card flex h-full min-h-0 flex-col justify-between rounded-2xl px-[1.5vw] py-[1.6vh]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[1.85vh] font-semibold tracking-tight text-white">
                Velocidade de Liberação
              </h2>
              <p className="font-mono text-[1.2vh] text-zinc-500">
                Últimos 30 dias · média {leadTime?.avgDays ?? 0}d ({leadTime?.sampleSize ?? 0} amostras)
              </p>
            </div>
            <RadialGauge
              percent={leadTime?.sameDayPct ?? 0}
              size={60}
              strokeWidth={5}
              color="#10B981"
            />
          </div>

          <div className="mt-[1.4vh] flex min-h-0 flex-1 flex-col justify-between py-[0.4vh]">
            {(leadTime?.buckets || []).map((b, idx) => (
              <div key={b.label} className="space-y-[0.5vh]">
                <div className="flex items-center justify-between text-[1.5vh]">
                  <span className="text-zinc-300">{b.label}</span>
                  <span className="font-mono tabular-nums text-white">
                    {b.count} <span className="text-[1.2vh] text-zinc-500">({b.pct}%)</span>
                  </span>
                </div>
                <ConversionBar
                  percent={Math.max(b.count > 0 ? 3 : 0, b.pct)}
                  color={idx === 0 ? '#10B981' : idx === 1 ? '#0A66FF' : '#71717A'}
                  className="h-[0.65vh]"
                />
              </div>
            ))}
          </div>
        </div>
      );
  }
}
