'use client';

import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Bike, Clock, MapPin, Timer } from 'lucide-react';
import { ActivityHeatmap } from '@/components/ui/ActivityHeatmap';
import { ConversionBar } from '@/components/ui/ConversionBar';
import { RadialGauge } from '@/components/ui/RadialGauge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { ATENDENTES, REGIOES } from '@/lib/constants';
import {
  addDaysISO,
  computeHeatmapDays,
  computeLeadTimeMetrics,
  computeSlaRadar,
  computeSubpracaModalSummary,
  computeWeekdayPattern,
  computeWeekOverWeek,
  findAtendenteIndex,
} from '@/lib/domain';
import type { AttendantTimeSummary, PipelineLead } from '@/lib/types';

function formatMinutesLabel(min: number | null | undefined): string {
  if (min === null || min === undefined || Number.isNaN(min)) return '—';
  if (min < 1) return '<1m';
  if (min < 60) return `${Math.round(min)}m`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

const TOOLTIP_STYLE = {
  backgroundColor: '#111114',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '10px',
  fontSize: '12px',
  color: '#FAFAFA',
};

export function PerformanceView({
  leads,
  todayIso,
  attendantTime,
  onSelectDate,
  onInspectMatrixCell,
  onInspectSubpraca,
  onInspectSla,
}: {
  leads: PipelineLead[];
  todayIso: string;
  attendantTime?: AttendantTimeSummary;
  onSelectDate: (iso: string) => void;
  onInspectMatrixCell: (attendantName: string, regionValor: string) => void;
  onInspectSubpraca?: (subpraca: string) => void;
  onInspectSla?: (severity?: 'all' | 'critico') => void;
}) {
  const [heatMetric, setHeatMetric] = useState<'lib' | 'env' | 'rod'>('lib');
  const start30 = addDaysISO(todayIso, -29);

  const heatmap = useMemo(() => computeHeatmapDays(leads, todayIso, 84), [leads, todayIso]);
  const leadTime = useMemo(
    () => computeLeadTimeMetrics(leads, start30, todayIso),
    [leads, start30, todayIso]
  );
  const weekdays = useMemo(
    () => computeWeekdayPattern(leads, todayIso, 30),
    [leads, todayIso]
  );
  const weekOverWeek = useMemo(() => computeWeekOverWeek(leads, todayIso), [leads, todayIso]);
  const subpracaModal = useMemo(
    () => computeSubpracaModalSummary(leads, todayIso, 30),
    [leads, todayIso]
  );
  const slaRadar = useMemo(() => computeSlaRadar(leads, todayIso), [leads, todayIso]);

  // Funil de conversão dos últimos 30 dias (Criados -> Enviados -> Liberados -> Rodaram)
  const funnel30 = useMemo(() => {
    let criados = 0;
    let enviados = 0;
    let liberados = 0;
    let rodou = 0;
    for (const l of leads) {
      if (l.criado_em && l.criado_em >= start30 && l.criado_em <= todayIso) criados++;
      if (l.dt_enviar && l.dt_enviar >= start30 && l.dt_enviar <= todayIso) enviados++;
      if (l.liberado_dia && l.liberado_dia >= start30 && l.liberado_dia <= todayIso) liberados++;
      if (l.rodou_dia && l.rodou_dia >= start30 && l.rodou_dia <= todayIso) rodou++;
    }
    const base = Math.max(1, criados, enviados);
    return [
      { label: '1. Criados na Pipeline', count: criados, pct: Math.min(100, Math.round((criados / base) * 100)), stepRate: '100%', color: '#52525B' },
      { label: '2. Enviados (DT a enviar)', count: enviados, pct: Math.min(100, Math.round((enviados / base) * 100)), stepRate: criados > 0 ? `${Math.round((enviados / criados) * 100)}% dos criados` : '—', color: '#0A66FF' },
      { label: '3. Liberados', count: liberados, pct: Math.min(100, Math.round((liberados / base) * 100)), stepRate: enviados > 0 ? `${Math.round((liberados / enviados) * 100)}% dos enviados` : '—', color: '#10B981' },
      { label: '4. Entraram Rodando', count: rodou, pct: Math.min(100, Math.round((rodou / base) * 100)), stepRate: liberados > 0 ? `${Math.round((rodou / liberados) * 100)}% dos liberados` : '—', color: '#34D399' },
    ];
  }, [leads, start30, todayIso]);

  // Matriz Atendente x Região (Liberados nos últimos 30 dias)
  const matrix = useMemo(() => {
    const regKeys = REGIOES.map((r) => r.valor);
    const grid = ATENDENTES.map((a) => ({
      name: a.nome,
      counts: Object.fromEntries(regKeys.map((r) => [r, 0])) as Record<string, number>,
      total: 0,
    }));

    let maxCell = 1;
    for (const l of leads) {
      if (!l.liberado_dia || l.liberado_dia < start30 || l.liberado_dia > todayIso) continue;
      const aIdx = findAtendenteIndex(l.attendant);
      if (aIdx >= ATENDENTES.length) continue;
      if (grid[aIdx].counts[l.regiao] !== undefined) {
        grid[aIdx].counts[l.regiao]++;
        grid[aIdx].total++;
        if (grid[aIdx].counts[l.regiao] > maxCell) maxCell = grid[aIdx].counts[l.regiao];
      }
    }
    return { regKeys, rows: grid.sort((a, b) => b.total - a.total), maxCell };
  }, [leads, start30, todayIso]);

  const maxSubLib = Math.max(1, ...subpracaModal.topSubpracas.map((s) => s.lib || s.env));

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Análise &amp; Desempenho Operacional
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500">
            Heatmap 12 semanas, Lead Time D+0, Comparativo Semanal (WoW), Subpraças &amp; Modal, Radar SLA e Matriz Atendente × Praça
          </p>
        </div>
        {slaRadar.total > 0 && onInspectSla && (
          <button
            type="button"
            onClick={() => onInspectSla(slaRadar.critico > 0 ? 'critico' : 'all')}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 font-mono text-xs text-amber-300 transition hover:bg-amber-500/15"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>
              {slaRadar.total} pendentes SLA ({slaRadar.critico} &gt;72h)
            </span>
          </button>
        )}
      </div>

      {/* MAPA DE CALOR (84 DIAS) */}
      <SpotlightCard bezel className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Mapa de Calor de Atividade · Últimas 12 Semanas
            </h2>
            <p className="text-xs text-zinc-500">
              Clique em qualquer dia do mapa para abrir o detalhamento completo na Visão Geral
            </p>
          </div>
          <SegmentedControl
            layoutId="heatmap-metric"
            value={heatMetric}
            onChange={setHeatMetric}
            options={[
              { value: 'lib', label: 'Liberados' },
              { value: 'env', label: 'Enviados' },
              { value: 'rod', label: 'Rodou' },
            ]}
          />
        </div>
        <ActivityHeatmap days={heatmap} metric={heatMetric} onSelectDate={onSelectDate} />
      </SpotlightCard>

      {/* TEMPO MÉDIO POR ATENDENTE (DATACRAZY CONVERSAS) */}
      {attendantTime && attendantTime.attendants.length > 0 && (
        <SpotlightCard className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Timer className="h-4 w-4 text-[#0A66FF]" />
                Tempo Médio por Atendente (DataCrazy)
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">
                Tempo médio de 1º atendimento (espera) e resposta nos chats ativos ({attendantTime.totalConversations} conversas recentes)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="rounded-md border border-white/[0.08] bg-[#0D0D11] px-2.5 py-1 text-zinc-300">
                Equipe 1º atend.:{' '}
                <strong className="text-white">{formatMinutesLabel(attendantTime.teamAvgWaitMin)}</strong>
              </span>
              {attendantTime.teamAvgRespMin !== null && (
                <span className="rounded-md border border-white/[0.08] bg-[#0D0D11] px-2.5 py-1 text-zinc-300">
                  Resposta:{' '}
                  <strong className="text-white">{formatMinutesLabel(attendantTime.teamAvgRespMin)}</strong>
                </span>
              )}
              {attendantTime.fastestAttendant && (
                <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-emerald-400">
                  Mais rápido: <strong>{attendantTime.fastestAttendant.nome}</strong> (
                  {formatMinutesLabel(attendantTime.fastestAttendant.avgWaitMin)})
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(() => {
              const maxWait = Math.max(
                15,
                ...attendantTime.attendants.map((a) => a.avgWaitMin ?? 0)
              );
              return attendantTime.attendants.map((att, idx) => {
                const wait = att.avgWaitMin;
                const pct = wait !== null ? Math.min(100, Math.max(8, Math.round((wait / maxWait) * 100))) : 0;
                const barColor =
                  wait === null
                    ? '#52525B'
                    : wait <= 12
                      ? '#10B981'
                      : wait <= 30
                        ? '#0A66FF'
                        : '#F59E0B';
                return (
                  <div
                    key={att.nome}
                    className="rounded-xl border border-white/[0.07] bg-[#0D0D11] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] font-mono text-[11px] font-semibold text-zinc-200"
                        >
                          {idx + 1}
                        </span>
                        <span className="truncate text-xs font-semibold text-white">{att.nome}</span>
                      </div>
                      <span
                        className="shrink-0 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold"
                        style={{
                          borderColor: `${barColor}44`,
                          backgroundColor: `${barColor}1A`,
                          color: wait === null ? '#71717A' : barColor === '#0A66FF' ? '#60A5FA' : barColor,
                        }}
                      >
                        {formatMinutesLabel(wait)}
                      </span>
                    </div>

                    <div className="mt-2.5">
                      <ConversionBar percent={pct} color={barColor} className="h-1.5" />
                    </div>

                    <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-zinc-500">
                      <span>
                        Resp.: <strong className="text-zinc-300">{formatMinutesLabel(att.avgRespMin)}</strong>
                      </span>
                      <span>
                        <strong className="text-zinc-300">{att.activeChats}</strong> chats
                        {att.pendingChats > 0 && (
                          <span className="text-amber-300"> · {att.pendingChats} pend.</span>
                        )}
                      </span>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </SpotlightCard>
      )}

      {/* COMPARATIVO SEMANAL (WoW) + SUBPRAÇAS & MODAL */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <SpotlightCard className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Comparativo Semanal (Esta Semana vs Anterior)
              </h3>
              <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                Últimos 7 dias comparados contra os 7 dias anteriores
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-[#0A66FF]" /> Atual
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-zinc-600" /> Anterior
              </span>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-3 gap-2.5">
            {[
              { label: 'Enviados', cur: weekOverWeek.current.env, prev: weekOverWeek.previous.env, delta: weekOverWeek.deltaPct.env },
              { label: 'Liberados', cur: weekOverWeek.current.lib, prev: weekOverWeek.previous.lib, delta: weekOverWeek.deltaPct.lib },
              { label: 'Rodou', cur: weekOverWeek.current.rod, prev: weekOverWeek.previous.rod, delta: weekOverWeek.deltaPct.rod },
            ].map((m) => {
              const up = (m.delta ?? 0) >= 0;
              return (
                <div
                  key={m.label}
                  className="rounded-lg border border-white/[0.07] bg-[#0D0D11] px-3 py-2.5"
                >
                  <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    {m.label}
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-1">
                    <span className="font-mono text-xl font-semibold tabular-nums text-white">
                      {m.cur}
                    </span>
                    {m.delta !== null && (
                      <span
                        className={`inline-flex items-center font-mono text-[11px] font-medium ${
                          up ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                        {Math.abs(m.delta)}%
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-zinc-500">ant: {m.prev}</div>
                </div>
              );
            })}
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weekOverWeek.dailyPaired}
                barGap={3}
                margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
              >
                <CartesianGrid vertical={false} stroke="#27272A" strokeDasharray="3 3" />
                <XAxis dataKey="dayLabel" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="anteriorLib" name="Lib. Semana Anterior" fill="#3F3F46" radius={[3, 3, 0, 0]} />
                <Bar dataKey="atualLib" name="Lib. Semana Atual" fill="#0A66FF" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <MapPin className="h-4 w-4 text-[#0A66FF]" />
                Top Subpraças &amp; Modalidade (30 dias)
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">
                Clique em uma subpraça para inspecionar os leads no Drawer
              </p>
            </div>
            <div className="flex items-center gap-2">
              {subpracaModal.modais.map((m) => (
                <span
                  key={m.modal}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#0D0D11] px-2.5 py-1 font-mono text-[11px] text-zinc-200"
                >
                  <Bike className="h-3 w-3" style={{ color: m.color }} />
                  {m.modal} <strong className="text-white">{m.pct}%</strong>
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {subpracaModal.topSubpracas.map((s) => (
              <button
                key={s.subpraca}
                type="button"
                disabled={!onInspectSubpraca}
                onClick={() => onInspectSubpraca?.(s.subpraca)}
                className="group block w-full space-y-1 rounded-md p-1 text-left transition hover:bg-white/[0.03] disabled:cursor-default"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate pr-2 font-medium text-zinc-200 group-hover:text-white">
                    {s.subpraca}
                  </span>
                  <span className="font-mono tabular-nums text-white">
                    {s.lib}{' '}
                    <span className="text-zinc-500">
                      lib / {s.env} env ({s.taxaLib}%)
                    </span>
                  </span>
                </div>
                <ConversionBar
                  percent={Math.max(4, Math.round(((s.lib || s.env) / maxSubLib) * 100))}
                  color={s.taxaLib >= 70 ? '#10B981' : '#0A66FF'}
                />
              </button>
            ))}
          </div>
        </SpotlightCard>
      </div>

      {/* VELOCIDADE DE LIBERAÇÃO + FUNIL DE CONVERSÃO 30D */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <SpotlightCard className="p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Velocidade de Liberação (Lead Time · 30d)
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">
                Tempo entre <code className="text-zinc-300">DT A ENVIAR</code> e{' '}
                <code className="text-zinc-300">LIBERADO DIA</code> · média de{' '}
                <strong className="font-mono text-white">{leadTime.avgDays} dias</strong> ({leadTime.sampleSize} amostras)
              </p>
            </div>
            <RadialGauge
              percent={leadTime.sameDayPct}
              size={68}
              strokeWidth={5}
              color="#10B981"
            />
          </div>

          <div className="space-y-3.5">
            {leadTime.buckets.map((b, idx) => (
              <div key={b.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-200">{b.label}</span>
                  <span className="font-mono tabular-nums text-white">
                    {b.count} <span className="text-zinc-500">({b.pct}%)</span>
                  </span>
                </div>
                <ConversionBar
                  percent={Math.max(b.count > 0 ? 2 : 0, b.pct)}
                  color={idx === 0 ? '#10B981' : idx === 1 ? '#0A66FF' : '#71717A'}
                  className="h-1.5"
                />
              </div>
            ))}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Funil de Conversão Operacional (30 dias)
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">
                Eficiência de passagem de Criados → Enviados → Liberados → Rodando
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {funnel30.map((step) => (
              <div key={step.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-200">{step.label}</span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-[11px] text-zinc-500">{step.stepRate}</span>
                    <span className="font-semibold text-white">{step.count}</span>
                  </div>
                </div>
                <ConversionBar
                  percent={Math.max(step.count > 0 ? 3 : 0, step.pct)}
                  color={step.color}
                  className="h-2"
                />
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>

      {/* RADAR SLA GLOBAL + RITMO POR DIA DA SEMANA */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <SpotlightCard className="flex flex-col justify-between p-5">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Clock className="h-4 w-4 text-amber-400" />
                  Radar de SLA · Fila Global
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Leads parados em etapas de fila somando todas as datas
                </p>
              </div>
              {onInspectSla && slaRadar.total > 0 && (
                <button
                  type="button"
                  onClick={() => onInspectSla('all')}
                  className="rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  Inspecionar ({slaRadar.total})
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-lg border border-white/[0.07] bg-[#0D0D11] p-3">
                <div className="font-mono text-[10px] uppercase text-zinc-500">Hoje</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-emerald-400">{slaRadar.hoje}</div>
              </div>
              <div className="rounded-lg border border-white/[0.07] bg-[#0D0D11] p-3">
                <div className="font-mono text-[10px] uppercase text-zinc-500">1–2 dias</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#60A5FA]">{slaRadar.atencao}</div>
              </div>
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/[0.06] p-3">
                <div className="font-mono text-[10px] uppercase text-amber-300">3+ dias</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-amber-300">{slaRadar.critico}</div>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {slaRadar.byStage.map((st) => (
                <div
                  key={st.stage}
                  className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0C0C10] px-3 py-2 text-xs"
                >
                  <span className="truncate pr-2 text-zinc-300">{st.stage}</span>
                  <div className="flex shrink-0 items-center gap-2 font-mono">
                    {st.critico > 0 && (
                      <span className="text-[10px] text-amber-300">{st.critico} &gt;72h</span>
                    )}
                    <span className="font-semibold text-white">{st.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-zinc-500">
            Espera média na fila ativa: <strong className="text-zinc-200">{slaRadar.avgAgeDays} dias</strong>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Ritmo por Dia da Semana (Últimos 30 dias)
              </h3>
              <p className="text-xs text-zinc-500">
                Identifica os dias de maior produtividade de envio e liberação
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-[#0A66FF]" /> Enviados
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-emerald-500" /> Liberados
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm bg-zinc-600" /> Rodou
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekdays} barGap={4} margin={{ top: 6, right: 6, left: -16, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#27272A" strokeDasharray="3 3" />
                <XAxis dataKey="label" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="env" name="Enviados" fill="#0A66FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lib" name="Liberados" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="rod" name="Rodou" fill="#52525B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>
      </div>

      {/* MATRIZ ATENDENTE x REGIÃO (30 DIAS, CLICÁVEL) */}
      <SpotlightCard className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Matriz de Liberações · Atendente × Praça (30 dias)
            </h3>
            <p className="text-xs text-zinc-500">
              Clique em qualquer célula com volume para inspecionar os leads no Drawer
            </p>
          </div>
        </div>
        <div className="max-w-full overflow-x-auto">
          <table className="w-full border-collapse text-xs tabular-nums">
            <thead>
              <tr className="border-b border-white/[0.08] font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                <th className="pb-2.5 text-left">Atendente</th>
                {matrix.regKeys.map((reg) => (
                  <th key={reg} className="pb-2.5 text-center">
                    {reg === 'Taboão da Serra' ? 'Taboão' : reg}
                  </th>
                ))}
                <th className="pb-2.5 text-right">Total 30d</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {matrix.rows.map((row) => (
                <tr key={row.name}>
                  <td className="py-2 pr-3 font-medium text-zinc-200">{row.name}</td>
                  {matrix.regKeys.map((reg) => {
                    const val = row.counts[reg] || 0;
                    const alpha = val > 0 ? 0.14 + (val / matrix.maxCell) * 0.45 : 0;
                    return (
                      <td key={reg} className="p-1 text-center">
                        <button
                          type="button"
                          disabled={val === 0}
                          onClick={() => onInspectMatrixCell(row.name, reg)}
                          style={{
                            backgroundColor:
                              val > 0 ? `rgba(10, 102, 255, ${alpha.toFixed(2)})` : 'rgba(255,255,255,0.02)',
                          }}
                          className={`w-full rounded-md py-1.5 font-mono text-xs transition ${
                            val > 0
                              ? 'cursor-pointer font-semibold text-white hover:ring-1 hover:ring-[#60A5FA]'
                              : 'cursor-default text-zinc-700'
                          }`}
                        >
                          {val || '·'}
                        </button>
                      </td>
                    );
                  })}
                  <td className="py-2 pl-3 text-right font-mono font-semibold text-emerald-400">
                    {row.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SpotlightCard>
    </div>
  );
}
