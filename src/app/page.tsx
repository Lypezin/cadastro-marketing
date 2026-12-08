'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Command,
  Copy,
  Database,
  Download,
  ExternalLink,
  Gauge,
  Layers,
  LayoutGrid,
  Plug,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Tv,
  Utensils,
  X,
} from 'lucide-react';
import { PerformanceView } from '@/components/admin/PerformanceView';
import { TvBuilder } from '@/components/admin/TvBuilder';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { BrandAmbientBackground } from '@/components/ui/BrandAmbientBackground';
import { CommandPalette, type CommandItem } from '@/components/ui/CommandPalette';
import { ConversionBar } from '@/components/ui/ConversionBar';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { EntregoLogo } from '@/components/ui/EntregoLogo';
import { LeadDrilldownDrawer, type DrilldownContext } from '@/components/ui/LeadDrilldownDrawer';
import { OperationalInsightsStrip } from '@/components/ui/OperationalInsightsStrip';
import { RadialGauge } from '@/components/ui/RadialGauge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Sparkline } from '@/components/ui/Sparkline';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { SyncTelemetryControl } from '@/components/ui/SyncTelemetryControl';
import { TrendBadge } from '@/components/ui/TrendBadge';
import { ATENDENTES, CATEGORIAS_IFOOD, CORES_IFOOD, REGIOES, SEM_REGIAO } from '@/lib/constants';
import {
  addDaysISO,
  computeIfoodSummary,
  computeLeadTimeMetrics,
  computeMonthlySummary,
  computeOperationalInsights,
  computeRangeSummary,
  computeSevenDaysSummary,
  computeSlaRadar,
  computeWeekOverWeek,
  findAtendenteIndex,
  formatDateBR,
} from '@/lib/domain';
import { getSupabaseBrowserClient } from '@/lib/supabase-client';
import { sanitizeTvConfig, type TvConfig } from '@/lib/tv-config';
import type { DashboardFullPayload, RowMetric } from '@/lib/types';

type TabKey = 'geral' | 'performance' | '7dias' | 'mensal' | 'ifood' | 'base' | 'tv-builder';
type ChartKind = 'area' | 'bar';

function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
}

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#111114',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '10px',
  fontSize: '12px',
  color: '#FAFAFA',
};

function PrecisionTable({
  title,
  colLabel,
  rows,
  totais,
  rodLabel,
  showAvatar = false,
  onRowClick,
}: {
  title: string;
  colLabel: string;
  rows: RowMetric[];
  totais: { env: number; lib: number; rod: number; taxaLib: number };
  rodLabel: string;
  showAvatar?: boolean;
  onRowClick?: (row: RowMetric) => void;
}) {
  return (
    <SpotlightCard className="p-5">
      <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-2">
        <h3 className="truncate text-sm font-semibold tracking-tight text-white">{title}</h3>
        <span className="shrink-0 font-mono text-[11px] text-zinc-500">
          {onRowClick ? 'clique p/ inspecionar · ' : ''}
          {totais.taxaLib}% conv.
        </span>
      </div>
      <div className="max-w-full overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-white/[0.07] font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              <th className="pb-2.5 text-left font-medium">{colLabel}</th>
              <th className="pb-2.5 text-center font-medium">Env</th>
              <th className="pb-2.5 text-center font-medium">Lib</th>
              <th className="pb-2.5 text-center font-medium">{rodLabel}</th>
              <th className="w-28 pb-2.5 text-right font-medium">Conv.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] tabular-nums">
            {rows.map((r) => {
              const pct = r.env > 0 ? Math.round((r.lib / r.env) * 100) : 0;
              const clickable = !!onRowClick && (r.env > 0 || r.lib > 0 || r.rod > 0);
              return (
                <tr
                  key={r.rotulo}
                  onClick={() => clickable && onRowClick?.(r)}
                  className={`transition-colors ${
                    clickable ? 'cursor-pointer hover:bg-white/[0.04]' : 'hover:bg-white/[0.015]'
                  }`}
                >
                  <td className="py-2.5 font-medium text-zinc-200">
                    {showAvatar && (
                      <span className="mr-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] font-mono text-[11px] font-medium text-zinc-300 align-middle">
                        {r.rotulo.slice(0, 1)}
                      </span>
                    )}
                    {r.rotulo}
                  </td>
                  <td className={`py-2.5 text-center font-mono ${r.env ? 'font-medium text-white' : 'text-zinc-700'}`}>
                    {r.env}
                  </td>
                  <td className={`py-2.5 text-center font-mono ${r.lib ? 'font-medium text-emerald-400' : 'text-zinc-700'}`}>
                    {r.lib}
                  </td>
                  <td className={`py-2.5 text-center font-mono ${r.rod ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    {r.rod}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <ConversionBar
                        percent={pct}
                        color={pct >= 70 ? '#10B981' : '#0A66FF'}
                        className="w-12"
                      />
                      <span className="w-8 font-mono text-xs text-zinc-400">
                        {r.env ? `${pct}%` : '—'}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
            <tr className="border-t border-white/[0.12] bg-white/[0.025] font-semibold text-white">
              <td className="py-2.5 pl-2">Total</td>
              <td className="py-2.5 text-center font-mono">{totais.env}</td>
              <td className="py-2.5 text-center font-mono text-emerald-400">{totais.lib}</td>
              <td className="py-2.5 text-center font-mono text-zinc-300">{totais.rod}</td>
              <td className="py-2.5 pr-2 text-right font-mono text-xs text-emerald-400">
                {totais.taxaLib}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </SpotlightCard>
  );
}

function TelemetryChart({
  title,
  subtitle,
  data,
  kind,
  onKindChange,
  layoutId,
  height = 270,
}: {
  title: string;
  subtitle?: string;
  data: Array<{ date: string; label: string; env: number; lib: number; rod: number }>;
  kind: ChartKind;
  onKindChange: (k: ChartKind) => void;
  layoutId: string;
  height?: number;
}) {
  return (
    <SpotlightCard className="p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-white">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-3 text-xs text-zinc-400 sm:flex">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-[#0A66FF]" /> Enviados
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-emerald-500" /> Liberados
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-zinc-500" /> Rodou
            </span>
          </div>
          <SegmentedControl
            layoutId={layoutId}
            value={kind}
            onChange={onKindChange}
            options={[
              { value: 'area', label: 'Área' },
              { value: 'bar', label: 'Barras' },
            ]}
          />
        </div>
      </div>

      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          {kind === 'area' ? (
            <AreaChart data={data} margin={{ top: 6, right: 6, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id={`${layoutId}-env`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0A66FF" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#0A66FF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id={`${layoutId}-lib`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.24} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#27272A" strokeDasharray="3 3" />
              <XAxis dataKey="label" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              <Area type="monotone" dataKey="env" name="Enviados" stroke="#0A66FF" strokeWidth={2} fill={`url(#${layoutId}-env)`} />
              <Area type="monotone" dataKey="lib" name="Liberados" stroke="#10B981" strokeWidth={2} fill={`url(#${layoutId}-lib)`} />
              <Area type="monotone" dataKey="rod" name="Rodou" stroke="#71717A" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
            </AreaChart>
          ) : (
            <BarChart data={data} barGap={4} margin={{ top: 6, right: 6, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#27272A" strokeDasharray="3 3" />
              <XAxis dataKey="label" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={CHART_TOOLTIP_STYLE} />
              <Bar dataKey="env" name="Enviados" fill="#0A66FF" radius={[4, 4, 0, 0]} />
              <Bar dataKey="lib" name="Liberados" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="rod" name="Rodou" fill="#52525B" radius={[4, 4, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </SpotlightCard>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('geral');
  const [data, setData] = useState<DashboardFullPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [realtimeOk, setRealtimeOk] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [drilldown, setDrilldown] = useState<DrilldownContext | null>(null);

  const [rangeStart, setRangeStart] = useState<string>('');
  const [rangeEnd, setRangeEnd] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [useDt1, setUseDt1] = useState(false);
  const [ifoodDays, setIfoodDays] = useState<'14' | '30'>('14');
  const [chartKind, setChartKind] = useState<ChartKind>('area');
  const [queueView, setQueueView] = useState<'periodo' | 'sla'>('periodo');

  const [search, setSearch] = useState('');
  const [filterEtapa, setFilterEtapa] = useState('');
  const [filterRegiao, setFilterRegiao] = useState('');
  const [filterAtendente, setFilterAtendente] = useState('');
  const [filterIfood, setFilterIfood] = useState('');
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const flash = useCallback((msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  }, []);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get('tab') as TabKey | null;
    if (t && ['geral', 'performance', '7dias', 'mensal', 'ifood', 'base', 'tv-builder'].includes(t)) {
      setTab(t);
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard?mode=full', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as DashboardFullPayload;
      setData(json);
      setRangeStart((prev) => prev || json.hoje);
      setRangeEnd((prev) => prev || json.hoje);
      setSelectedMonth((prev) => prev || json.hoje.slice(0, 7));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    const channel = sb
      .channel('admin-telemetry-v3')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sync_state' }, () => loadData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tv_layout_config' }, (payload) => {
        const rec = (payload as { new?: { config?: unknown } })?.new;
        if (rec?.config) {
          const nextCfg = sanitizeTvConfig(rec.config);
          setData((prev) => (prev ? { ...prev, tvConfig: nextCfg } : prev));
        } else {
          loadData();
        }
      })
      .subscribe((status) => setRealtimeOk(status === 'SUBSCRIBED'));

    return () => {
      sb.removeChannel(channel);
    };
  }, [loadData]);

  // Auto-sync incremental silencioso (~2s) ao abrir o painel e a cada 3 min se a base estiver >3 min
  const autoSyncingRef = useRef(false);
  const lastSyncAtIso = data?.syncState?.last_full_sync_at || null;
  const syncInProgress = Boolean(data?.syncState?.in_progress);

  useEffect(() => {
    if (!data) return;
    const maybeAutoSync = async () => {
      if (document.hidden || autoSyncingRef.current || syncing || syncInProgress) return;
      const ageMs = lastSyncAtIso ? Date.now() - new Date(lastSyncAtIso).getTime() : Infinity;
      if (ageMs <= 180_000) return;
      autoSyncingRef.current = true;
      try {
        const res = await fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ force: false, cooldownSec: 120, mode: 'incremental' }),
        });
        const json = await res.json().catch(() => null);
        if (json?.ok && !json?.skipped) {
          await loadData();
        }
      } catch {
        // silencioso em background
      } finally {
        autoSyncingRef.current = false;
      }
    };

    const bootTimer = setTimeout(maybeAutoSync, 1500);
    const intervalId = setInterval(maybeAutoSync, 180_000);
    return () => {
      clearTimeout(bootTimer);
      clearInterval(intervalId);
    };
  }, [data, lastSyncAtIso, loadData, syncInProgress, syncing]);

  const activeStart = rangeStart || data?.hoje || '';
  const activeEnd = rangeEnd || data?.hoje || '';
  const activeMonth = selectedMonth || (data?.hoje ? data.hoje.slice(0, 7) : '');

  const rangeSummary = useMemo(() => {
    if (!data || !activeStart || !activeEnd) return null;
    return computeRangeSummary(data.leads, activeStart, activeEnd);
  }, [data, activeStart, activeEnd]);

  const sevenDays = useMemo(() => {
    if (!data) return null;
    return computeSevenDaysSummary(data.leads, data.hoje);
  }, [data]);

  const monthly = useMemo(() => {
    if (!data || !activeMonth) return null;
    return computeMonthlySummary(data.leads, activeMonth, data.hoje, 0, useDt1);
  }, [data, activeMonth, useDt1]);

  const ifood = useMemo(() => {
    if (!data) return null;
    return computeIfoodSummary(data.leads, data.hoje, Number(ifoodDays));
  }, [data, ifoodDays]);

  const leadTime30 = useMemo(() => {
    if (!data) return null;
    return computeLeadTimeMetrics(data.leads, addDaysISO(data.hoje, -29), data.hoje);
  }, [data]);

  const slaRadar = useMemo(() => {
    if (!data) return null;
    return computeSlaRadar(data.leads, data.hoje);
  }, [data]);

  const weekOverWeek = useMemo(() => {
    if (!data) return null;
    return computeWeekOverWeek(data.leads, data.hoje);
  }, [data]);

  const rangeInsights = useMemo(() => {
    if (!rangeSummary || !leadTime30) return null;
    return computeOperationalInsights(
      rangeSummary.porAtendente,
      rangeSummary.porRegiao,
      rangeSummary.filaAguardando,
      leadTime30
    );
  }, [leadTime30, rangeSummary]);

  // Funções de Drill-Down Drawer (clique em Região, Atendente, Etapa ou Célula da Matriz)
  const openRegionDrilldown = useCallback(
    (valorOrRotulo: string, startIso: string, endIso: string) => {
      if (!data) return;
      const found = REGIOES.find((r) => r.rotulo === valorOrRotulo || r.valor === valorOrRotulo);
      const targetVal = found ? found.valor : valorOrRotulo === SEM_REGIAO ? SEM_REGIAO : valorOrRotulo;
      const matched = data.leads.filter((l) => {
        const matchReg = found ? l.regiao === targetVal : targetVal === SEM_REGIAO ? !REGIOES.some((r) => r.valor === l.regiao) : l.regiao === targetVal;
        if (!matchReg) return false;
        const inEnv = !!l.dt_enviar && l.dt_enviar >= startIso && l.dt_enviar <= endIso;
        const inLib = !!l.liberado_dia && l.liberado_dia >= startIso && l.liberado_dia <= endIso;
        const inRod = !!l.rodou_dia && l.rodou_dia >= addDaysISO(startIso, -1) && l.rodou_dia <= endIso;
        return inEnv || inLib || inRod;
      });
      setDrilldown({
        title: `Praça · ${found ? found.rotulo : targetVal}`,
        subtitle: `${formatDateBR(startIso)}${startIso !== endIso ? ` até ${formatDateBR(endIso)}` : ''}`,
        leads: matched,
        startDate: startIso,
        endDate: endIso,
      });
    },
    [data]
  );

  const openAttendantDrilldown = useCallback(
    (name: string, startIso: string, endIso: string) => {
      if (!data) return;
      const atIdx = ATENDENTES.findIndex((a) => a.nome === name);
      const matched = data.leads.filter((l) => {
        const idx = findAtendenteIndex(l.attendant);
        const matchAt = atIdx >= 0 ? idx === atIdx : idx >= ATENDENTES.length;
        if (!matchAt) return false;
        const inEnv = !!l.dt_enviar && l.dt_enviar >= startIso && l.dt_enviar <= endIso;
        const inLib = !!l.liberado_dia && l.liberado_dia >= startIso && l.liberado_dia <= endIso;
        const inRod = !!l.rodou_dia && l.rodou_dia >= addDaysISO(startIso, -1) && l.rodou_dia <= endIso;
        return inEnv || inLib || inRod;
      });
      setDrilldown({
        title: `Atendente · ${name}`,
        subtitle: `${formatDateBR(startIso)}${startIso !== endIso ? ` até ${formatDateBR(endIso)}` : ''}`,
        leads: matched,
        startDate: startIso,
        endDate: endIso,
      });
    },
    [data]
  );

  const openStageDrilldown = useCallback(
    (stageName: string) => {
      if (!data) return;
      const matched = data.leads.filter((l) => l.etapa === stageName);
      setDrilldown({
        title: `Etapa · ${stageName}`,
        subtitle: `${matched.length} negócios ativos nesta etapa da pipeline Status`,
        leads: matched,
        startDate: addDaysISO(data.hoje, -30),
        endDate: data.hoje,
      });
    },
    [data]
  );

  const openMatrixCellDrilldown = useCallback(
    (attendantName: string, regionValor: string) => {
      if (!data) return;
      const start30 = addDaysISO(data.hoje, -29);
      const atIdx = ATENDENTES.findIndex((a) => a.nome === attendantName);
      const matched = data.leads.filter((l) => {
        if (findAtendenteIndex(l.attendant) !== atIdx) return false;
        if (l.regiao !== regionValor) return false;
        return !!l.liberado_dia && l.liberado_dia >= start30 && l.liberado_dia <= data.hoje;
      });
      setDrilldown({
        title: `${attendantName} × ${regionValor}`,
        subtitle: `Liberados nos últimos 30 dias (${formatDateBR(start30)} até ${formatDateBR(data.hoje)})`,
        leads: matched,
        startDate: start30,
        endDate: data.hoje,
      });
    },
    [data]
  );

  const openSubpracaDrilldown = useCallback(
    (subpraca: string) => {
      if (!data) return;
      const start30 = addDaysISO(data.hoje, -29);
      const matched = data.leads.filter((l) => {
        if (String(l.subpraca || '').trim() !== subpraca) return false;
        const inEnv = !!l.dt_enviar && l.dt_enviar >= start30 && l.dt_enviar <= data.hoje;
        const inLib = !!l.liberado_dia && l.liberado_dia >= start30 && l.liberado_dia <= data.hoje;
        return inEnv || inLib;
      });
      setDrilldown({
        title: `Subpraça · ${subpraca}`,
        subtitle: `Últimos 30 dias (${formatDateBR(start30)} até ${formatDateBR(data.hoje)})`,
        leads: matched,
        startDate: start30,
        endDate: data.hoje,
      });
    },
    [data]
  );

  const openSlaDrilldown = useCallback(
    (severity: 'all' | 'critico' = 'all') => {
      if (!data || !slaRadar) return;
      const ids = new Set(
        slaRadar.items
          .filter((item) => severity === 'all' || item.severity === 'critico')
          .map((item) => item.lead_id)
      );
      const matched = data.leads.filter((l) => ids.has(l.lead_id));
      setDrilldown({
        title: severity === 'critico' ? 'Radar SLA · Críticos (>72h)' : 'Radar SLA · Toda Fila Ativa',
        subtitle: `${matched.length} leads pendentes aguardando liberação na pipeline Status`,
        leads: matched,
        startDate: addDaysISO(data.hoje, -30),
        endDate: data.hoje,
      });
    },
    [data, slaRadar]
  );

  const handleSync = useCallback(async () => {
    if (syncing) return;
    setSyncing(true);
    setNotice('Sincronizando DataCrazy…');
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true, mode: 'incremental' }),
      });
      const json = await res.json();
      if (json.ok) {
        flash(
          json.skipped
            ? `Sincronização já em andamento (${json.reason}).`
            : json.mode === 'incremental'
              ? `Atualizado: ${json.updatedLeads ?? 0} recentes em ${(json.durationMs / 1000).toFixed(1)}s · ${json.totalLeads} leads`
              : `Atualizado: ${json.totalLeads} leads em ${(json.durationMs / 1000).toFixed(1)}s`
        );
        await loadData();
      } else {
        flash(`Erro: ${json.error}`);
      }
    } catch (e) {
      flash(`Falha: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setSyncing(false);
    }
  }, [flash, loadData, syncing]);

  const activeFiltersCount = [search, filterEtapa, filterRegiao, filterAtendente, filterIfood].filter(
    Boolean
  ).length;

  const clearBaseFilters = () => {
    setSearch('');
    setFilterEtapa('');
    setFilterRegiao('');
    setFilterAtendente('');
    setFilterIfood('');
    setPage(1);
  };

  const filteredLeads = useMemo(() => {
    if (!data?.leads) return [];
    const q = search.trim().toLowerCase();
    return data.leads.filter((l) => {
      if (filterEtapa && l.etapa !== filterEtapa) return false;
      if (filterRegiao && l.regiao !== filterRegiao) return false;
      if (filterAtendente && l.attendant !== filterAtendente) return false;
      if (filterIfood && l.categoria_ifood !== filterIfood) return false;
      if (q) {
        const hay = `${l.lead_name} ${l.phone} ${l.code ?? ''} ${l.subpraca}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data?.leads, filterAtendente, filterEtapa, filterIfood, filterRegiao, search]);

  const uniqueRegioes = useMemo(
    () => Array.from(new Set((data?.leads || []).map((l) => l.regiao))).sort(),
    [data?.leads]
  );
  const uniqueAtendentes = useMemo(
    () => Array.from(new Set((data?.leads || []).map((l) => l.attendant))).sort(),
    [data?.leads]
  );

  const PAGE_SIZE = 50;
  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / PAGE_SIZE));
  const pagedLeads = useMemo(() => {
    const start = (Math.min(page, totalPages) - 1) * PAGE_SIZE;
    return filteredLeads.slice(start, start + PAGE_SIZE);
  }, [filteredLeads, page, totalPages]);

  const copyPhone = async (id: string, phone: string) => {
    if (!phone) return;
    await navigator.clipboard.writeText(phone);
    setCopiedPhoneId(id);
    setTimeout(() => setCopiedPhoneId(null), 1600);
  };

  const exportCSV = () => {
    const header = [
      'Código', 'Lead', 'Telefone', 'Atendente', 'Região', 'Subpraça', 'Etapa',
      'Status', 'Rodando', 'Criado em', 'DT a enviar', 'DT 1', 'Liberado dia',
      'Rodou dia', 'Situação iFood', 'Categoria iFood',
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredLeads.map((l) =>
      [
        l.code ?? '', l.lead_name, l.phone, l.attendant, l.regiao, l.subpraca, l.etapa,
        l.status_negocio, l.rodando, l.criado_em ?? '', l.dt_enviar ?? '', l.dt_1 ?? '',
        l.liberado_dia ?? '', l.rodou_dia ?? '', l.ifood, l.categoria_ifood,
      ]
        .map(esc)
        .join(';')
    );
    const blob = new Blob(['\uFEFF' + [header.map(esc).join(';'), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `entrego-leads-${data?.hoje || 'export'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const commandItems: CommandItem[] = useMemo(() => {
    if (!data) return [];
    const ontem = addDaysISO(data.hoje, -1);
    return [
      { id: 'tab-geral', group: 'Navegar', label: 'Visão Geral (Dia / Intervalo)', onSelect: () => setTab('geral') },
      { id: 'tab-perf', group: 'Navegar', label: 'Performance (Heatmap, Lead Time & Matriz)', onSelect: () => setTab('performance') },
      { id: 'tab-7d', group: 'Navegar', label: 'Últimos 7 Dias', onSelect: () => setTab('7dias') },
      { id: 'tab-mes', group: 'Navegar', label: 'Consolidado Mensal', onSelect: () => setTab('mensal') },
      { id: 'tab-ifood', group: 'Navegar', label: 'Situação iFood', onSelect: () => setTab('ifood') },
      { id: 'tab-base', group: 'Navegar', label: 'Base de Leads', onSelect: () => setTab('base') },
      { id: 'tab-tvb', group: 'Modo TV', label: 'Configurar Módulos da TV', onSelect: () => setTab('tv-builder') },
      { id: 'go-tv', group: 'Modo TV', label: 'Abrir Tela da TV (/tv)', onSelect: () => { window.location.href = '/tv'; } },
      { id: 'go-int', group: 'Sistema', label: 'Central de Integrações', onSelect: () => router.push('/integracoes') },
      {
        id: 'p-hoje',
        group: 'Período',
        label: 'Filtrar: Hoje',
        onSelect: () => { setTab('geral'); setRangeStart(data.hoje); setRangeEnd(data.hoje); },
      },
      {
        id: 'p-ontem',
        group: 'Período',
        label: 'Filtrar: Ontem',
        onSelect: () => { setTab('geral'); setRangeStart(ontem); setRangeEnd(ontem); },
      },
      {
        id: 'p-7d',
        group: 'Período',
        label: 'Filtrar: Últimos 7 dias',
        onSelect: () => { setTab('geral'); setRangeStart(addDaysISO(data.hoje, -6)); setRangeEnd(data.hoje); },
      },
      { id: 'act-sync', group: 'Ação', label: 'Sincronizar DataCrazy agora', onSelect: () => handleSync() },
    ];
  }, [data, handleSync, router]);

  if (loading || !data || !rangeSummary || !sevenDays || !monthly || !ifood) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center gap-5 bg-[#09090B]">
        <BrandAmbientBackground variant="admin" hasSidebar={false} pattern="clean" />
        <EntregoLogo variant="full" className="relative z-10 h-8" />
        <p className="relative z-10 font-mono text-xs tracking-widest text-zinc-500 uppercase">
          Carregando dados…
        </p>
      </div>
    );
  }

  const { syncState, stageFunnel } = data;
  const sparkEnv = sevenDays.serieDiaria.map((d) => d.env);
  const sparkRod = sevenDays.serieDiaria.map((d) => d.rod);
  const ontemIso = addDaysISO(data.hoje, -1);
  const maxStageCount = Math.max(1, ...stageFunnel.map((s) => s.count));

  const navItems: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }> = [
    { key: 'geral', label: 'Visão Geral', icon: LayoutGrid },
    { key: 'performance', label: 'Performance', icon: Gauge },
    { key: '7dias', label: '7 Dias', icon: BarChart3 },
    { key: 'mensal', label: 'Mensal', icon: CalendarRange },
    { key: 'ifood', label: 'Leads iFood', icon: Utensils },
    { key: 'base', label: 'Base de Leads', icon: Database, badge: data.leads.length },
  ];

  const handleTvConfigSaved = (nextCfg: TvConfig) => {
    setData((prev) => (prev ? { ...prev, tvConfig: nextCfg } : prev));
    flash('Layout da TV aplicado em tempo real!');
  };

  return (
    <div className="relative flex min-h-screen overflow-x-clip bg-[#09090B]">
      <BrandAmbientBackground
        variant="admin"
        hasSidebar={true}
        pattern={data.tvConfig.bgPattern}
        intensity={data.tvConfig.ambientIntensity}
        accentColor={data.tvConfig.primaryColor}
      />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} items={commandItems} />
      <LeadDrilldownDrawer context={drilldown} onClose={() => setDrilldown(null)} />

      {/* ================= SIDEBAR EXECUTIVA (DESKTOP) ================= */}
      <aside className="sticky top-0 z-30 hidden h-screen w-[240px] shrink-0 flex-col justify-between border-r border-white/[0.07] bg-[#0B0B0E]/92 px-3.5 py-5 backdrop-blur-md lg:flex">
        <div className="space-y-6">
          <div className="px-2">
            <EntregoLogo variant="full" className="h-6" />
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
              Marketing · Entrego Itaim
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="flex w-full items-center justify-between rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-2 text-xs text-zinc-500 transition hover:border-white/[0.15] hover:text-zinc-300"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              <span>Acesso rápido…</span>
            </span>
            <kbd className="inline-flex items-center gap-0.5 rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>

          <div className="space-y-1">
            <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-600">
              Operação
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-white/[0.085] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                      : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${active ? 'text-[#0A66FF]' : 'text-zinc-500'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="font-mono text-[10px] text-zinc-500">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-1">
            <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-600">
              Operação TV
            </div>
            <button
              type="button"
              onClick={() => setTab('tv-builder')}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                tab === 'tv-builder'
                  ? 'bg-white/[0.085] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                  : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
              }`}
            >
              <SlidersHorizontal
                className={`h-4 w-4 ${tab === 'tv-builder' ? 'text-[#0A66FF]' : 'text-zinc-500'}`}
              />
              <span>Configurar TV</span>
            </button>
            <a
              href="/tv"
              className="group flex w-full items-center justify-between rounded-lg bg-[#0A66FF]/15 px-2.5 py-2 text-xs font-semibold text-[#60A5FA] ring-1 ring-[#0A66FF]/30 transition hover:bg-[#0A66FF]/25 hover:text-white"
            >
              <span className="flex items-center gap-2.5">
                <Tv className="h-4 w-4" />
                <span>Abrir Modo TV</span>
              </span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0A66FF]/20 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ExternalLink className="h-2.5 w-2.5" />
              </span>
            </a>
          </div>

          <div className="space-y-1">
            <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-600">
              Sistema
            </div>
            <Link
              href="/integracoes"
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-zinc-200"
            >
              <Plug className="h-4 w-4 text-zinc-500" />
              <span>Integrações</span>
            </Link>
          </div>
        </div>

        <div className="border-t border-white/[0.07] pt-4">
          <SyncTelemetryControl
            variant="sidebar"
            connected={realtimeOk}
            syncing={syncing || syncState.in_progress}
            error={syncState.last_error}
            lastSyncIso={syncState.last_full_sync_at}
            lastWebhookIso={syncState.last_webhook_at}
            totalLeads={data.leads.length}
            rateLimitRemaining={syncState.rate_limit_remaining}
            onSync={handleSync}
          />
        </div>
      </aside>

      {/* ================= CONTEÚDO PRINCIPAL ================= */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-x-clip">
        {/* Barra Superior Executiva (Desktop) */}
        <div className="sticky top-0 z-20 hidden min-w-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#09090B]/82 px-6 py-2.5 backdrop-blur-md lg:flex xl:px-8">
          <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-zinc-500">
            <span className="shrink-0 text-zinc-400">EntreGO</span>
            <span className="shrink-0">/</span>
            <span className="truncate text-white">
              {tab === 'geral'
                ? 'Visão Geral'
                : tab === 'performance'
                  ? 'Performance'
                  : tab === '7dias'
                    ? 'Últimos 7 Dias'
                    : tab === 'mensal'
                      ? 'Consolidado Mensal'
                      : tab === 'ifood'
                        ? 'Situação iFood'
                        : tab === 'base'
                          ? 'Base de Leads'
                          : 'Configurar TV'}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {slaRadar && slaRadar.critico > 0 && (
              <button
                type="button"
                onClick={() => openSlaDrilldown('critico')}
                className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/25 bg-amber-500/[0.08] px-2.5 py-1 font-mono text-[11px] text-amber-300 transition hover:bg-amber-500/15"
              >
                <AlertTriangle className="h-3 w-3" />
                <span>{slaRadar.critico} SLA &gt;72h</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#101014] px-2.5 py-1 text-[11px] text-zinc-400 transition hover:border-white/[0.16] hover:text-zinc-200"
            >
              <Search className="h-3 w-3" />
              <span>Buscar</span>
              <kbd className="font-mono text-[10px] text-zinc-500">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setTab('tv-builder')}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#101014] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-white/[0.16] hover:text-white"
            >
              <SlidersHorizontal className="h-3 w-3 text-[#0A66FF]" />
              <span>Configurar TV</span>
            </button>
          </div>
        </div>
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#09090B]/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <EntregoLogo variant="full" className="h-5" />
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleSync}
                disabled={syncing}
                className="rounded-lg border border-white/[0.08] bg-[#111114] p-2 text-zinc-300"
                title="Sincronizar"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin text-[#0A66FF]' : ''}`} />
              </button>
              <Link
                href="/integracoes"
                className="rounded-lg border border-white/[0.08] bg-[#111114] p-2 text-zinc-300"
                title="Integrações"
              >
                <Plug className="h-3.5 w-3.5" />
              </Link>
              <a
                href="/tv"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A66FF] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Tv className="h-3.5 w-3.5" /> TV
              </a>
            </div>
          </div>
          <div className="mt-3 overflow-x-auto pb-0.5">
            <SegmentedControl
              layoutId="mobile-tabs"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'geral', label: 'Geral' },
                { value: 'performance', label: 'Performance' },
                { value: '7dias', label: '7 Dias' },
                { value: 'mensal', label: 'Mensal' },
                { value: 'ifood', label: 'iFood' },
                { value: 'base', label: 'Base' },
                { value: 'tv-builder', label: 'TV' },
              ]}
            />
          </div>
        </header>

        <AnimatePresence>
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="fixed right-6 top-5 z-50 inline-flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-[#111114]/95 px-4 py-2.5 text-xs font-medium text-emerald-400 shadow-2xl"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{notice}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="mx-auto w-full min-w-0 max-w-[1360px] flex-1 overflow-x-clip px-4 py-6 sm:px-5 lg:px-6 xl:px-8">
          <AnimatePresence mode="wait">
            {/* ================= ABA VISÃO GERAL ================= */}
            {tab === 'geral' && (
              <motion.div
                key="tab-geral"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-6"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-semibold tracking-tight text-white">
                        {rangeSummary.isSingleDay
                          ? activeStart === data.hoje
                            ? 'Operação de Hoje'
                            : `Operação · ${formatDateBR(activeStart)}`
                          : `Período · ${formatDateBR(rangeSummary.startDate)} até ${formatDateBR(rangeSummary.endDate)}`}
                      </h1>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {rangeSummary.isSingleDay
                          ? 'Clique em qualquer região, atendente ou etapa do funil para inspecionar os leads no Drawer'
                          : `Consolidado de ${rangeSummary.daysCount} dias · comparativo contra os ${rangeSummary.daysCount} dias anteriores`}
                      </p>
                    </div>

                    {rangeSummary.isSingleDay && rangeSummary.totais.env === 0 && activeStart === data.hoje && (
                      <button
                        type="button"
                        onClick={() => {
                          setRangeStart(ontemIso);
                          setRangeEnd(ontemIso);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#0A66FF]/30 bg-[#0A66FF]/10 px-3 py-1.5 text-xs font-medium text-[#60A5FA] hover:bg-[#0A66FF]/20"
                      >
                        <span>Ver ontem ({formatDateBR(ontemIso)})</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <DateRangePicker
                    todayIso={data.hoje}
                    startDate={activeStart}
                    endDate={activeEnd}
                    onChange={(s, e) => {
                      setRangeStart(s);
                      setRangeEnd(e);
                    }}
                  />
                </div>

                {/* 4 KPIs Herói com Double-Bezel Usinado */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <SpotlightCard bezel className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0A66FF]" /> Enviados
                      </span>
                      <Sparkline values={sparkEnv} color="#0A66FF" className="h-6 w-16" />
                    </div>
                    <div className="mt-3 font-mono text-4xl font-semibold tracking-tight tabular-nums text-white">
                      <AnimatedNumber value={rangeSummary.totais.env} />
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] text-zinc-500">DT a enviar</span>
                      <TrendBadge
                        atual={rangeSummary.totais.env}
                        anterior={rangeSummary.comparativoAnterior.env}
                        label={rangeSummary.comparativoAnterior.label}
                      />
                    </div>
                  </SpotlightCard>

                  <SpotlightCard bezel className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Liberados
                        </span>
                        <div className="mt-3 font-mono text-4xl font-semibold tracking-tight tabular-nums text-white">
                          <AnimatedNumber value={rangeSummary.totais.lib} />
                        </div>
                      </div>
                      <RadialGauge percent={rangeSummary.totais.taxaLib} size={62} strokeWidth={5} color="#10B981" />
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] text-zinc-500">Taxa de liberação</span>
                      <TrendBadge
                        atual={rangeSummary.totais.lib}
                        anterior={rangeSummary.comparativoAnterior.lib}
                        label={rangeSummary.comparativoAnterior.label}
                      />
                    </div>
                  </SpotlightCard>

                  <SpotlightCard bezel className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                        {rangeSummary.isSingleDay ? 'Começou Ontem' : 'Rodou no Período'}
                      </span>
                      <Sparkline values={sparkRod} color="#71717A" className="h-6 w-16" />
                    </div>
                    <div className="mt-3 font-mono text-4xl font-semibold tracking-tight tabular-nums text-white">
                      <AnimatedNumber value={rangeSummary.totais.rod} />
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] text-zinc-500">
                        {rangeSummary.isSingleDay ? formatDateBR(rangeSummary.ontem) : 'Rodou dia'}
                      </span>
                      <TrendBadge
                        atual={rangeSummary.totais.rod}
                        anterior={rangeSummary.comparativoAnterior.rod}
                        label={rangeSummary.comparativoAnterior.label}
                      />
                    </div>
                  </SpotlightCard>

                  <SpotlightCard bezel className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            rangeSummary.totais.aguardando > 0 ? 'bg-amber-400' : 'bg-emerald-500'
                          }`}
                        />
                        Aguardando Fila
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] ${
                          rangeSummary.totais.aguardando > 0
                            ? 'border border-amber-500/20 bg-amber-500/10 text-amber-300'
                            : 'border border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                        }`}
                      >
                        {rangeSummary.totais.aguardando > 0 ? 'Em fila' : 'Zerada'}
                      </span>
                    </div>
                    <div className="mt-3 font-mono text-4xl font-semibold tracking-tight tabular-nums text-white">
                      <AnimatedNumber value={rangeSummary.totais.aguardando} />
                    </div>
                    <div className="mt-3 text-[11px] text-zinc-500">
                      {rangeSummary.totais.aguardando === 0
                        ? 'Todos os enviados liberados'
                        : 'Pendentes nas etapas de fila'}
                    </div>
                  </SpotlightCard>
                </div>

                {/* Faixa de Inteligência Operacional (Data Storytelling) */}
                {rangeInsights && (
                  <OperationalInsightsStrip
                    insights={rangeInsights}
                    onInspectRegion={(name) => openRegionDrilldown(name, activeStart, activeEnd)}
                    onInspectAttendant={(name) => openAttendantDrilldown(name, activeStart, activeEnd)}
                    onInspectStage={(stageName) => openStageDrilldown(stageName)}
                    onOpenPerformance={() => setTab('performance')}
                  />
                )}

                {/* Gráfico automático para intervalos */}
                {!rangeSummary.isSingleDay && (
                  <TelemetryChart
                    title={`Evolução Diária (${formatDateBR(rangeSummary.startDate)} → ${formatDateBR(rangeSummary.endDate)})`}
                    subtitle={`${rangeSummary.daysCount} dias selecionados`}
                    data={rangeSummary.serieDiaria}
                    kind={chartKind}
                    onKindChange={setChartKind}
                    layoutId="range-chart-kind"
                    height={260}
                  />
                )}

                {/* Tabelas Clicáveis (abrem Drill-Down Drawer!) */}
                <div className="grid gap-5 xl:grid-cols-2">
                  <PrecisionTable
                    title="Por Região"
                    colLabel="Região"
                    rows={rangeSummary.porRegiao}
                    totais={rangeSummary.totais}
                    rodLabel={rangeSummary.isSingleDay ? 'Ontem' : 'Rodou'}
                    onRowClick={(r) => openRegionDrilldown(r.valor || r.rotulo, activeStart, activeEnd)}
                  />
                  <PrecisionTable
                    title="Por Atendente"
                    colLabel="Atendente"
                    rows={rangeSummary.porAtendente}
                    totais={rangeSummary.totais}
                    rodLabel={rangeSummary.isSingleDay ? 'Ontem' : 'Rodou'}
                    showAvatar
                    onRowClick={(r) => openAttendantDrilldown(r.rotulo, activeStart, activeEnd)}
                  />
                </div>

                {/* Bento Inferior: Fila + Funil Clicável */}
                <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
                  <SpotlightCard className="p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                        {queueView === 'sla' ? (
                          <Clock className="h-4 w-4 text-amber-400" />
                        ) : (
                          <Activity className="h-4 w-4 text-zinc-400" />
                        )}
                        {queueView === 'sla' ? 'Radar SLA · Fila Global' : 'Aguardando Liberação'}
                      </h3>
                      <SegmentedControl
                        layoutId="queue-view-mode"
                        value={queueView}
                        onChange={setQueueView}
                        options={[
                          { value: 'periodo', label: `Período (${rangeSummary.filaAguardando.length})` },
                          { value: 'sla', label: `SLA Global (${slaRadar?.total ?? 0})` },
                        ]}
                      />
                    </div>

                    {queueView === 'periodo' ? (
                      rangeSummary.filaAguardando.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-2 py-9 text-center">
                          <p className="text-xs text-zinc-400">
                            Fila zerada neste período.
                          </p>
                          {slaRadar && slaRadar.total > 0 && (
                            <button
                              type="button"
                              onClick={() => setQueueView('sla')}
                              className="rounded-md border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-300 hover:bg-amber-500/15"
                            >
                              Ver {slaRadar.total} pendências no Radar SLA Global →
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="grid max-h-72 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                          {rangeSummary.filaAguardando.map((l) => (
                            <div
                              key={l.lead_id}
                              className="rounded-lg border border-white/[0.07] bg-[#0D0D10] px-3.5 py-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-sm font-medium text-zinc-100">{l.lead_name}</span>
                                {l.phone && (
                                  <button
                                    type="button"
                                    onClick={() => copyPhone(l.lead_id, l.phone)}
                                    className="shrink-0 text-zinc-500 hover:text-white"
                                    title="Copiar telefone"
                                  >
                                    {copiedPhoneId === l.lead_id ? (
                                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                )}
                              </div>
                              <div className="mt-1 flex items-center justify-between gap-2 text-xs text-zinc-500">
                                <span className="truncate">
                                  {l.attendant} · {l.regiao}
                                </span>
                                <span className="shrink-0 rounded border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                                  {l.etapa}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    ) : !slaRadar || slaRadar.items.length === 0 ? (
                      <p className="py-10 text-center text-xs text-emerald-400">
                        Nenhuma pendência em toda a pipeline.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
                          <span>
                            {slaRadar.hoje} hoje · {slaRadar.atencao} (1–2d) ·{' '}
                            <span className="text-amber-300">{slaRadar.critico} críticos (3+d)</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => openSlaDrilldown('all')}
                            className="text-[#60A5FA] hover:underline"
                          >
                            Abrir no Drawer
                          </button>
                        </div>
                        <div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                          {slaRadar.items.slice(0, 16).map((item) => (
                            <div
                              key={item.lead_id}
                              className="rounded-lg border border-white/[0.07] bg-[#0D0D10] px-3 py-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-xs font-medium text-zinc-100">
                                  {item.lead_name}
                                </span>
                                <span
                                  className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                    item.severity === 'critico'
                                      ? 'border border-amber-500/30 bg-amber-500/15 text-amber-300'
                                      : item.severity === 'atencao'
                                        ? 'border border-[#0A66FF]/30 bg-[#0A66FF]/10 text-[#60A5FA]'
                                        : 'border border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                                  }`}
                                >
                                  {item.ageDays === 0 ? 'HOJE' : `${item.ageDays}d`}
                                </span>
                              </div>
                              <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                                <span className="truncate">
                                  {item.attendant} · {item.regiao}
                                </span>
                                {item.phone && (
                                  <button
                                    type="button"
                                    onClick={() => copyPhone(item.lead_id, item.phone)}
                                    className="shrink-0 text-zinc-500 hover:text-white"
                                    title="Copiar telefone"
                                  >
                                    {copiedPhoneId === item.lead_id ? (
                                      <Check className="h-3 w-3 text-emerald-400" />
                                    ) : (
                                      <Copy className="h-3 w-3" />
                                    )}
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </SpotlightCard>

                  <SpotlightCard className="p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                        <Layers className="h-4 w-4 text-zinc-400" />
                        Funil Pipeline Status
                      </h3>
                      <span className="font-mono text-[11px] text-zinc-500">clique na etapa</span>
                    </div>
                    <div className="space-y-2.5">
                      {stageFunnel.slice(0, 8).map((s) => {
                        const pctBar = Math.max(3, Math.round((s.count / maxStageCount) * 100));
                        const isLib = s.name.toLowerCase().includes('liberado');
                        return (
                          <button
                            key={s.stage_id}
                            type="button"
                            onClick={() => openStageDrilldown(s.name)}
                            className="group block w-full space-y-1 rounded-md p-1 text-left transition hover:bg-white/[0.03]"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="truncate pr-2 text-zinc-300 group-hover:text-white">
                                {s.name}
                              </span>
                              <span className="font-mono tabular-nums text-white">
                                {s.count} <span className="text-zinc-500">({s.pct}%)</span>
                              </span>
                            </div>
                            <ConversionBar percent={pctBar} color={isLib ? '#10B981' : '#0A66FF'} />
                          </button>
                        );
                      })}
                    </div>
                  </SpotlightCard>
                </div>
              </motion.div>
            )}

            {/* ================= ABA PERFORMANCE (HEATMAP, LEAD TIME, SEMANAL, MATRIZ) ================= */}
            {tab === 'performance' && (
              <motion.div
                key="tab-performance"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              >
                <PerformanceView
                  leads={data.leads}
                  todayIso={data.hoje}
                  onSelectDate={(iso) => {
                    setRangeStart(iso);
                    setRangeEnd(iso);
                    setTab('geral');
                  }}
                  onInspectMatrixCell={openMatrixCellDrilldown}
                  onInspectSubpraca={openSubpracaDrilldown}
                  onInspectSla={openSlaDrilldown}
                />
              </motion.div>
            )}

            {/* ================= ABA 7 DIAS ================= */}
            {tab === '7dias' && (
              <motion.div
                key="tab-7dias"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-white">
                    Últimos 7 Dias · {formatDateBR(sevenDays.inicio)} a {formatDateBR(sevenDays.fim)}
                  </h1>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Consolidado semanal da pipeline Status · clique nas tabelas para inspecionar os leads
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <SpotlightCard bezel className="p-5">
                    <div className="flex items-center justify-between">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Enviados (7d)</div>
                      {weekOverWeek && (
                        <TrendBadge
                          atual={weekOverWeek.current.env}
                          anterior={weekOverWeek.previous.env}
                          label="vs 7d ant."
                        />
                      )}
                    </div>
                    <div className="mt-2 font-mono text-4xl font-semibold tabular-nums text-white">
                      {sevenDays.totais.env}
                    </div>
                  </SpotlightCard>
                  <SpotlightCard bezel className="flex items-center justify-between p-5">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Liberados (7d)</div>
                      <div className="mt-2 font-mono text-4xl font-semibold tabular-nums text-white">
                        {sevenDays.totais.lib}
                      </div>
                      {weekOverWeek && (
                        <div className="mt-2">
                          <TrendBadge
                            atual={weekOverWeek.current.lib}
                            anterior={weekOverWeek.previous.lib}
                            label="vs 7d ant."
                          />
                        </div>
                      )}
                    </div>
                    <RadialGauge percent={sevenDays.totais.taxaLib} size={64} strokeWidth={5} color="#10B981" />
                  </SpotlightCard>
                  <SpotlightCard bezel className="p-5">
                    <div className="flex items-center justify-between">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Rodou (7d)</div>
                      {weekOverWeek && (
                        <TrendBadge
                          atual={weekOverWeek.current.rod}
                          anterior={weekOverWeek.previous.rod}
                          label="vs 7d ant."
                        />
                      )}
                    </div>
                    <div className="mt-2 font-mono text-4xl font-semibold tabular-nums text-white">
                      {sevenDays.totais.rod}
                    </div>
                  </SpotlightCard>
                </div>

                <TelemetryChart
                  title="Evolução Diária (7 dias)"
                  data={sevenDays.serieDiaria}
                  kind={chartKind}
                  onKindChange={setChartKind}
                  layoutId="week-chart-kind"
                  height={280}
                />

                <div className="grid gap-5 xl:grid-cols-2">
                  <PrecisionTable
                    title="Por Região (7 dias)"
                    colLabel="Região"
                    rows={sevenDays.porRegiao}
                    totais={sevenDays.totais}
                    rodLabel="Rodou"
                    onRowClick={(r) => openRegionDrilldown(r.valor || r.rotulo, sevenDays.inicio, sevenDays.fim)}
                  />
                  <PrecisionTable
                    title="Por Atendente (7 dias)"
                    colLabel="Atendente"
                    rows={sevenDays.porAtendente}
                    totais={sevenDays.totais}
                    rodLabel="Rodou"
                    showAvatar
                    onRowClick={(r) => openAttendantDrilldown(r.rotulo, sevenDays.inicio, sevenDays.fim)}
                  />
                </div>
              </motion.div>
            )}

            {/* ================= ABA MENSAL ================= */}
            {tab === 'mensal' && (
              <motion.div
                key="tab-mensal"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-semibold tracking-tight text-white">
                      Consolidado Mensal · {monthly.monthKey}
                    </h1>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Dia {monthly.diasDecorridos} de {monthly.diasNoMes} · Projeção baseada no ritmo médio diário
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center rounded-lg border border-white/[0.08] bg-[#111114] p-0.5">
                      <button
                        type="button"
                        onClick={() => setSelectedMonth(shiftMonth(activeMonth, -1))}
                        className="rounded-md p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="month"
                        value={activeMonth}
                        onChange={(e) => e.target.value && setSelectedMonth(e.target.value)}
                        className="bg-transparent px-2 font-mono text-xs text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setSelectedMonth(shiftMonth(activeMonth, 1))}
                        disabled={activeMonth >= data.hoje.slice(0, 7)}
                        className="rounded-md p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <SegmentedControl
                      layoutId="dt-base"
                      value={useDt1 ? 'dt1' : 'dtenv'}
                      onChange={(v) => setUseDt1(v === 'dt1')}
                      options={[
                        { value: 'dtenv', label: 'Base: DT A ENVIAR' },
                        { value: 'dt1', label: 'Base: DT 1' },
                      ]}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <SpotlightCard bezel className="p-5">
                    <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                      <span>Enviados no Mês</span>
                      <span className="font-mono text-zinc-500">{monthly.mediaDiaria.env}/dia</span>
                    </div>
                    <div className="mt-2 font-mono text-4xl font-semibold text-white">{monthly.totais.env}</div>
                    <div className="mt-2 text-xs text-zinc-500">
                      Projeção: <span className="font-mono text-zinc-300">{monthly.projecao.env}</span>
                    </div>
                  </SpotlightCard>

                  <SpotlightCard bezel className="flex items-center justify-between p-5">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                        Liberados no Mês
                      </div>
                      <div className="mt-2 font-mono text-4xl font-semibold text-white">{monthly.totais.lib}</div>
                      <div className="mt-2 text-xs text-zinc-500">
                        Projeção: <span className="font-mono text-zinc-300">{monthly.projecao.lib}</span>
                      </div>
                    </div>
                    <RadialGauge percent={monthly.totais.taxaLib} size={66} strokeWidth={5} color="#10B981" />
                  </SpotlightCard>

                  <SpotlightCard bezel className="p-5">
                    <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                      <span>Rodou no Mês</span>
                      <span className="font-mono text-zinc-500">{monthly.mediaDiaria.rod}/dia</span>
                    </div>
                    <div className="mt-2 font-mono text-4xl font-semibold text-white">{monthly.totais.rod}</div>
                    <div className="mt-2 text-xs text-zinc-500">
                      Projeção: <span className="font-mono text-zinc-300">{monthly.projecao.rod}</span>
                    </div>
                  </SpotlightCard>
                </div>

                <TelemetryChart
                  title={`Ritmo Diário · ${monthly.monthKey}`}
                  data={monthly.serieDiaria}
                  kind={chartKind}
                  onKindChange={setChartKind}
                  layoutId="month-chart-kind"
                  height={270}
                />

                <div className="grid gap-5 xl:grid-cols-2">
                  <PrecisionTable
                    title="Por Região (Mês)"
                    colLabel="Região"
                    rows={monthly.porRegiao}
                    totais={monthly.totais}
                    rodLabel="Rodou"
                    onRowClick={(r) =>
                      openRegionDrilldown(
                        r.valor || r.rotulo,
                        `${monthly.monthKey}-01`,
                        `${monthly.monthKey}-${String(monthly.diasNoMes).padStart(2, '0')}`
                      )
                    }
                  />
                  <PrecisionTable
                    title="Por Atendente (Mês)"
                    colLabel="Atendente"
                    rows={monthly.porAtendente}
                    totais={monthly.totais}
                    rodLabel="Rodou"
                    showAvatar
                    onRowClick={(r) =>
                      openAttendantDrilldown(
                        r.rotulo,
                        `${monthly.monthKey}-01`,
                        `${monthly.monthKey}-${String(monthly.diasNoMes).padStart(2, '0')}`
                      )
                    }
                  />
                </div>
              </motion.div>
            )}

            {/* ================= ABA LEADS IFOOD ================= */}
            {tab === 'ifood' && (
              <motion.div
                key="tab-ifood"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-semibold tracking-tight text-white">
                      Situação iFood · Últimos {ifood.days} dias ({ifood.total} leads)
                    </h1>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Criados na pipeline Status entre {formatDateBR(ifood.inicio)} e {formatDateBR(ifood.fim)}
                    </p>
                  </div>
                  <SegmentedControl
                    layoutId="ifood-days"
                    value={ifoodDays}
                    onChange={setIfoodDays}
                    options={[
                      { value: '14', label: '14 dias' },
                      { value: '30', label: '30 dias' },
                    ]}
                  />
                </div>

                <div className="bezel-shell">
                  <div className="bezel-core grid divide-y divide-white/[0.07] overflow-hidden sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0">
                    {ifood.porCategoria.map((c) => (
                      <div key={c.categoria} className="p-4">
                        <div className="flex items-center gap-1.5 truncate text-[11px] font-medium text-zinc-400">
                          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: c.cor }} />
                          <span className="truncate">{c.categoria}</span>
                        </div>
                        <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">
                          {c.count}
                        </div>
                        <ConversionBar percent={c.pct} color={c.cor} className="mt-2" />
                        <div className="mt-1 font-mono text-[11px] text-zinc-500">{c.pct}%</div>
                      </div>
                    ))}
                  </div>
                </div>

                <SpotlightCard className="p-5">
                  <h3 className="mb-4 text-sm font-semibold text-white">Distribuição Diária</h3>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ifood.serieDiaria}>
                        <CartesianGrid vertical={false} stroke="#27272A" strokeDasharray="3 3" />
                        <XAxis dataKey="label" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={CHART_TOOLTIP_STYLE} />
                        {CATEGORIAS_IFOOD.map((cat) => (
                          <Bar key={cat} dataKey={cat} stackId="a" fill={CORES_IFOOD[cat]} />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </SpotlightCard>

                <div className="grid gap-5 xl:grid-cols-2">
                  <SpotlightCard className="p-5">
                    <h3 className="mb-4 text-sm font-semibold text-white">Por Região × Situação iFood</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-xs tabular-nums">
                        <thead>
                          <tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                            <th className="pb-2 text-left">Região</th>
                            <th className="pb-2 text-center">Sem conta</th>
                            <th className="pb-2 text-center">Nuvem</th>
                            <th className="pb-2 text-center">Sou OL</th>
                            <th className="pb-2 text-center">Fila</th>
                            <th className="pb-2 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05]">
                          {ifood.porRegiao.map((r) => (
                            <tr key={r.regiao} className="hover:bg-white/[0.02]">
                              <td className="py-2 font-medium text-zinc-200">{r.regiao}</td>
                              <td className="py-2 text-center font-mono text-zinc-300">{r.porCat['Não tenho conta no IFood'] || 0}</td>
                              <td className="py-2 text-center font-mono text-zinc-300">{r.porCat['Nuvem'] || 0}</td>
                              <td className="py-2 text-center font-mono text-emerald-400">{r.porCat['Sou OL'] || 0}</td>
                              <td className="py-2 text-center font-mono text-amber-300">{r.porCat['Fila de espera'] || 0}</td>
                              <td className="py-2 text-right font-mono font-semibold text-white">{r.total}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </SpotlightCard>

                  <SpotlightCard className="p-5">
                    <h3 className="mb-4 text-sm font-semibold text-white">Por Atendente × Situação iFood</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-xs tabular-nums">
                        <thead>
                          <tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                            <th className="pb-2 text-left">Atendente</th>
                            <th className="pb-2 text-center">Sem conta</th>
                            <th className="pb-2 text-center">Nuvem</th>
                            <th className="pb-2 text-center">Sou OL</th>
                            <th className="pb-2 text-center">Fila</th>
                            <th className="pb-2 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05]">
                          {ifood.porAtendente.map((a) => (
                            <tr key={a.atendente} className="hover:bg-white/[0.02]">
                              <td className="py-2 font-medium text-zinc-200">{a.atendente}</td>
                              <td className="py-2 text-center font-mono text-zinc-300">{a.porCat['Não tenho conta no IFood'] || 0}</td>
                              <td className="py-2 text-center font-mono text-zinc-300">{a.porCat['Nuvem'] || 0}</td>
                              <td className="py-2 text-center font-mono text-emerald-400">{a.porCat['Sou OL'] || 0}</td>
                              <td className="py-2 text-center font-mono text-amber-300">{a.porCat['Fila de espera'] || 0}</td>
                              <td className="py-2 text-right font-mono font-semibold text-white">{a.total}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </SpotlightCard>
                </div>
              </motion.div>
            )}

            {/* ================= ABA BASE DE LEADS ================= */}
            {tab === 'base' && (
              <motion.div
                key="tab-base"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              >
                <SpotlightCard className="p-5">
                  <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <div className="relative w-full sm:w-60">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                        <input
                          value={search}
                          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                          placeholder="Buscar nome, telefone, código…"
                          className="w-full rounded-lg border border-white/[0.08] bg-[#09090B] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-zinc-600 focus:border-[#0A66FF] focus:outline-none"
                        />
                      </div>
                      <select
                        value={filterEtapa}
                        onChange={(e) => { setFilterEtapa(e.target.value); setPage(1); }}
                        className="max-w-full rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-200"
                      >
                        <option value="">Todas etapas</option>
                        {data.stages.map((s) => (
                          <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                      </select>
                      <select
                        value={filterRegiao}
                        onChange={(e) => { setFilterRegiao(e.target.value); setPage(1); }}
                        className="max-w-full rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-200"
                      >
                        <option value="">Todas regiões</option>
                        {uniqueRegioes.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                      <select
                        value={filterAtendente}
                        onChange={(e) => { setFilterAtendente(e.target.value); setPage(1); }}
                        className="max-w-full rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-200"
                      >
                        <option value="">Todos atendentes</option>
                        {uniqueAtendentes.map((a) => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                      <select
                        value={filterIfood}
                        onChange={(e) => { setFilterIfood(e.target.value); setPage(1); }}
                        className="max-w-full rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-200"
                      >
                        <option value="">Situação iFood</option>
                        {CATEGORIAS_IFOOD.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      {activeFiltersCount > 0 && (
                        <button
                          type="button"
                          onClick={clearBaseFilters}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.08]"
                        >
                          <X className="h-3 w-3" />
                          <span>Limpar ({activeFiltersCount})</span>
                        </button>
                      )}
                    </div>

                    <button
                      onClick={exportCSV}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.08]"
                    >
                      <Download className="h-3.5 w-3.5 text-zinc-400" />
                      <span>Exportar CSV ({filteredLeads.length})</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-left font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                          <th className="py-2.5 pr-3">Cód</th>
                          <th className="py-2.5 pr-3">Lead</th>
                          <th className="py-2.5 pr-3">Telefone</th>
                          <th className="py-2.5 pr-3">Atendente</th>
                          <th className="py-2.5 pr-3">Região</th>
                          <th className="py-2.5 pr-3">Etapa</th>
                          <th className="py-2.5 pr-3">Rodando</th>
                          <th className="py-2.5 pr-3">DT Enviar</th>
                          <th className="py-2.5 pr-3">Liberado</th>
                          <th className="py-2.5 pr-3">Rodou</th>
                          <th className="py-2.5">iFood</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05] tabular-nums">
                        {pagedLeads.map((l) => (
                          <tr key={l.lead_id} className="transition-colors hover:bg-white/[0.02]">
                            <td className="py-2 pr-3 font-mono text-zinc-500">{l.code ?? '—'}</td>
                            <td className="max-w-[190px] truncate py-2 pr-3 font-medium text-zinc-100">{l.lead_name}</td>
                            <td className="py-2 pr-3 font-mono text-zinc-400">
                              {l.phone ? (
                                <button
                                  type="button"
                                  onClick={() => copyPhone(l.lead_id, l.phone)}
                                  className="group inline-flex items-center gap-1.5 hover:text-white"
                                  title="Copiar telefone"
                                >
                                  <span>{l.phone}</span>
                                  {copiedPhoneId === l.lead_id ? (
                                    <Check className="h-3 w-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-60" />
                                  )}
                                </button>
                              ) : (
                                '—'
                              )}
                            </td>
                            <td className="py-2 pr-3 text-zinc-300">{l.attendant}</td>
                            <td className="py-2 pr-3 text-zinc-300">{l.regiao}</td>
                            <td className="py-2 pr-3">
                              <span className="rounded border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                                {l.etapa}
                              </span>
                            </td>
                            <td className="py-2 pr-3">
                              {l.rodando ? (
                                <span
                                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                                    l.rodando.toLowerCase() === 'sim'
                                      ? 'bg-emerald-500/10 text-emerald-400'
                                      : 'bg-white/[0.04] text-zinc-400'
                                  }`}
                                >
                                  {l.rodando}
                                </span>
                              ) : (
                                <span className="text-zinc-700">—</span>
                              )}
                            </td>
                            <td className="py-2 pr-3 font-mono text-zinc-200">{formatDateBR(l.dt_enviar)}</td>
                            <td className="py-2 pr-3 font-mono text-emerald-400">{formatDateBR(l.liberado_dia)}</td>
                            <td className="py-2 pr-3 font-mono text-zinc-400">{formatDateBR(l.rodou_dia)}</td>
                            <td className="py-2 text-zinc-400">{l.categoria_ifood}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
                    <span>
                      Mostrando {pagedLeads.length} de {filteredLeads.length} leads
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="rounded-md border border-white/[0.08] px-2.5 py-1 text-zinc-300 hover:bg-white/[0.05] disabled:opacity-30"
                      >
                        Anterior
                      </button>
                      <span className="font-mono text-zinc-400">
                        {Math.min(page, totalPages)} / {totalPages}
                      </span>
                      <button
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="rounded-md border border-white/[0.08] px-2.5 py-1 text-zinc-300 hover:bg-white/[0.05] disabled:opacity-30"
                      >
                        Próxima
                      </button>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            )}

            {/* ================= ABA CONFIGURAR TV ================= */}
            {tab === 'tv-builder' && (
              <motion.div
                key="tab-tv-builder"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              >
                <TvBuilder initialConfig={data.tvConfig} onSaved={handleTvConfigSaved} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
