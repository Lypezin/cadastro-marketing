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
  computeWeekdayPattern,
  findAtendenteIndex,
} from '@/lib/domain';
import type { PipelineLead } from '@/lib/types';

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
  onSelectDate,
  onInspectMatrixCell,
}: {
  leads: PipelineLead[];
  todayIso: string;
  onSelectDate: (iso: string) => void;
  onInspectMatrixCell: (attendantName: string, regionValor: string) => void;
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-white">
          Análise &amp; Desempenho Operacional
        </h1>
        <p className="mt-0.5 text-xs text-zinc-500">
          Velocidade de liberação (Lead Time), padrão semanal, mapa de calor de 12 semanas e matriz Atendente × Praça
        </p>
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

      {/* VELOCIDADE DE LIBERAÇÃO + FUNIL DE CONVERSÃO 30D */}
      <div className="grid gap-5 xl:grid-cols-2">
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

      {/* RITMO POR DIA DA SEMANA */}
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
        <div className="overflow-x-auto">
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
