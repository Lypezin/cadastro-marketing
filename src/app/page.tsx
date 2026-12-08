'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Plug,
  RefreshCw,
  Search,
  Tv,
  X,
} from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { BrandAmbientBackground } from '@/components/ui/BrandAmbientBackground';
import { ConversionBar } from '@/components/ui/ConversionBar';
import { EntregoLogo } from '@/components/ui/EntregoLogo';
import { LiveStatusPill } from '@/components/ui/LiveStatusPill';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Sparkline } from '@/components/ui/Sparkline';
import { CATEGORIAS_IFOOD, CORES_IFOOD } from '@/lib/constants';
import {
  addDaysISO,
  computeDaySummary,
  computeIfoodSummary,
  computeMonthlySummary,
  computeSevenDaysSummary,
  formatDateBR,
} from '@/lib/domain';
import { getSupabaseBrowserClient } from '@/lib/supabase-client';
import type { DashboardFullPayload, RowMetric } from '@/lib/types';

type TabKey = 'hoje' | '7dias' | 'mensal' | 'ifood' | 'base';

function formatBRL(v: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0);
}

function formatDateTimeSP(iso: string | null | undefined): string {
  if (!iso) return 'Nunca';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
}

function DeltaLabel({ atual, ontem }: { atual: number; ontem: number }) {
  const diff = atual - ontem;
  if (diff > 0) {
    return <span className="font-mono text-[11px] text-emerald-400">+{diff} vs ontem</span>;
  }
  return <span className="font-mono text-[11px] text-zinc-500">ontem: {ontem}</span>;
}

function PrecisionTable({
  title,
  colLabel,
  rows,
  totais,
  rodLabel,
  showAvatar = false,
}: {
  title: string;
  colLabel: string;
  rows: RowMetric[];
  totais: { env: number; lib: number; rod: number; taxaLib: number };
  rodLabel: string;
  showAvatar?: boolean;
}) {
  return (
    <div className="surface-card rounded-xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-tight text-white">{title}</h3>
        <span className="font-mono text-[11px] text-zinc-500">{totais.taxaLib}% conv.</span>
      </div>
      <div className="overflow-x-auto">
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
              return (
                <tr key={r.rotulo} className="transition-colors hover:bg-white/[0.02]">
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
    </div>
  );
}

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#111114',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '10px',
  fontSize: '12px',
  color: '#FAFAFA',
};

export default function DashboardPage() {
  const [tab, setTab] = useState<TabKey>('hoje');
  const [data, setData] = useState<DashboardFullPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [realtimeOk, setRealtimeOk] = useState(false);

  // Filtros 100% client-side (zero chamadas extras na Vercel ao trocar data/mês/toggle!)
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [useDt1, setUseDt1] = useState(false);
  const [ifoodDays, setIfoodDays] = useState<'14' | '30'>('14');

  // Custos editáveis (atualizados imediatamente no estado local)
  const [custoDiaInput, setCustoDiaInput] = useState('0');
  const [custoSemanaInput, setCustoSemanaInput] = useState('0');
  const [custoMesInput, setCustoMesInput] = useState('0');

  // Filtros da Base de Leads
  const [search, setSearch] = useState('');
  const [filterEtapa, setFilterEtapa] = useState('');
  const [filterRegiao, setFilterRegiao] = useState('');
  const [filterAtendente, setFilterAtendente] = useState('');
  const [filterIfood, setFilterIfood] = useState('');
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  // Busca dados completos apenas na carga inicial, no Sync manual ou em eventos Realtime
  const loadData = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard?mode=full', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as DashboardFullPayload;
      setData(json);
      setSelectedDate((prev) => prev || json.hoje);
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
      .channel('admin-telemetry')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sync_state' }, () => loadData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'daily_costs' }, () => loadData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'period_costs' }, () => loadData())
      .subscribe((status) => setRealtimeOk(status === 'SUBSCRIBED'));

    return () => {
      sb.removeChannel(channel);
    };
  }, [loadData]);

  const activeDate = selectedDate || data?.hoje || '';
  const activeMonth = selectedMonth || (data?.hoje ? data.hoje.slice(0, 7) : '');

  // Recálculo instantâneo (<2ms) em memória ao mudar data/mês/toggle — ZERO invocations extras na Vercel!
  const custoDiaAtual = useMemo(
    () => (activeDate ? data?.dailyCosts[activeDate] || 0 : 0),
    [activeDate, data?.dailyCosts]
  );
  const custoSemanaAtual = useMemo(
    () => data?.periodCosts['week:current'] || 0,
    [data?.periodCosts]
  );
  const custoMesAtual = useMemo(
    () => (activeMonth ? data?.periodCosts[`month:${activeMonth}`] || 0 : 0),
    [activeMonth, data?.periodCosts]
  );

  useEffect(() => {
    setCustoDiaInput(String(custoDiaAtual));
  }, [custoDiaAtual]);

  useEffect(() => {
    setCustoSemanaInput(String(custoSemanaAtual));
  }, [custoSemanaAtual]);

  useEffect(() => {
    setCustoMesInput(String(custoMesAtual));
  }, [custoMesAtual]);

  const daySummary = useMemo(() => {
    if (!data || !activeDate) return null;
    return computeDaySummary(data.leads, activeDate);
  }, [data, activeDate]);

  const sevenDays = useMemo(() => {
    if (!data) return null;
    return computeSevenDaysSummary(data.leads, data.hoje);
  }, [data]);

  const monthly = useMemo(() => {
    if (!data || !activeMonth) return null;
    return computeMonthlySummary(data.leads, activeMonth, data.hoje, custoMesAtual, useDt1);
  }, [data, activeMonth, custoMesAtual, useDt1]);

  const ifood = useMemo(() => {
    if (!data) return null;
    return computeIfoodSummary(data.leads, data.hoje, Number(ifoodDays));
  }, [data, ifoodDays]);

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    setNotice('Sincronizando DataCrazy…');
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true }),
      });
      const json = await res.json();
      if (json.ok) {
        flash(
          json.skipped
            ? `Sincronização já em andamento (${json.reason}).`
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
  };

  const saveDailyCost = async () => {
    if (!activeDate) return;
    const val = Math.max(0, Number(custoDiaInput) || 0);
    await fetch('/api/costs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'daily', refDate: activeDate, custo: val }),
    });
    setData((prev) =>
      prev ? { ...prev, dailyCosts: { ...prev.dailyCosts, [activeDate]: val } } : prev
    );
    flash('Custo do dia salvo.');
  };

  const saveWeekCost = async () => {
    const val = Math.max(0, Number(custoSemanaInput) || 0);
    await fetch('/api/costs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'period', periodKey: 'week:current', custo: val }),
    });
    setData((prev) =>
      prev ? { ...prev, periodCosts: { ...prev.periodCosts, 'week:current': val } } : prev
    );
    flash('Custo de 7 dias salvo.');
  };

  const saveMonthCost = async () => {
    if (!activeMonth) return;
    const val = Math.max(0, Number(custoMesInput) || 0);
    await fetch('/api/costs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'period', periodKey: `month:${activeMonth}`, custo: val }),
    });
    setData((prev) =>
      prev
        ? { ...prev, periodCosts: { ...prev.periodCosts, [`month:${activeMonth}`]: val } }
        : prev
    );
    flash('Custo mensal salvo.');
  };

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

  if (loading || !data || !daySummary || !sevenDays || !monthly || !ifood) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center gap-5 bg-[#09090B]">
        <BrandAmbientBackground variant="admin" />
        <EntregoLogo variant="full" className="relative z-10 h-8" />
        <p className="relative z-10 font-mono text-xs tracking-widest text-zinc-500 uppercase">
          Carregando painel…
        </p>
      </div>
    );
  }

  const { syncState } = data;
  const lastSyncIso = syncState.last_webhook_at || syncState.last_full_sync_at;
  const sparkEnv = sevenDays.serieDiaria.map((d) => d.env);
  const sparkRod = sevenDays.serieDiaria.map((d) => d.rod);
  const ontemIso = addDaysISO(data.hoje, -1);

  const custoPorEnvDia = daySummary.totais.env > 0 ? custoDiaAtual / daySummary.totais.env : 0;
  const custoPorLibDia = daySummary.totais.lib > 0 ? custoDiaAtual / daySummary.totais.lib : 0;
  const custoPorEnvSem = sevenDays.totais.env > 0 ? custoSemanaAtual / sevenDays.totais.env : 0;
  const custoPorEnvMes = monthly.totais.env > 0 ? custoMesAtual / monthly.totais.env : 0;
  const custoPorLibMes = monthly.totais.lib > 0 ? custoMesAtual / monthly.totais.lib : 0;

  const isDiaCostDirty = Number(custoDiaInput || 0) !== custoDiaAtual;
  const isSemCostDirty = Number(custoSemanaInput || 0) !== custoSemanaAtual;
  const isMesCostDirty = Number(custoMesInput || 0) !== custoMesAtual;

  return (
    <div className="relative min-h-screen bg-[#09090B] pb-16">
      <BrandAmbientBackground variant="admin" />

      {/* TOPBAR MINIMALISTA */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#09090B]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-4">
            <EntregoLogo variant="full" className="h-6" />
            <div className="hidden h-5 w-px bg-white/[0.1] sm:block" />
            <div className="hidden sm:block">
              <div className="text-sm font-semibold tracking-tight text-white">
                Controle de Liberação
              </div>
              <div className="text-[11px] text-zinc-500">Marketing · Entrego Itaim</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LiveStatusPill
              connected={realtimeOk}
              syncing={syncing || syncState.in_progress}
              updatedLabel={formatDateTimeSP(lastSyncIso)}
            />
            <button
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/[0.16] hover:text-white disabled:opacity-40"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin text-[#0A66FF]' : 'text-zinc-400'}`} />
              <span>{syncing ? 'Sincronizando…' : 'Sincronizar'}</span>
            </button>
            <Link
              href="/integracoes"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-white/[0.16] hover:text-white"
            >
              <Plug className="h-3.5 w-3.5 text-zinc-400" />
              <span>Integrações</span>
            </Link>
            <Link
              href="/tv"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A66FF] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:brightness-110"
            >
              <Tv className="h-3.5 w-3.5" />
              <span>Modo TV</span>
            </Link>
          </div>
        </div>

        {/* NAVEGAÇÃO POR ABAS */}
        <div className="mx-auto flex max-w-7xl items-center justify-between overflow-x-auto px-5 pb-3">
          <SegmentedControl
            layoutId="main-tabs"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'hoje', label: 'Hoje' },
              { value: '7dias', label: '7 Dias' },
              { value: 'mensal', label: 'Mensal' },
              { value: 'ifood', label: 'Leads iFood' },
              { value: 'base', label: 'Base de Leads', badge: data.leads.length },
            ]}
          />
        </div>
      </header>

      {/* TOAST */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="relative z-20 mx-auto mt-4 max-w-7xl px-5"
          >
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-[#111114] px-3.5 py-2 text-xs text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              <span>{notice}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-10 mx-auto mt-6 max-w-7xl px-5">
        <AnimatePresence mode="wait">
          {/* ================= ABA HOJE ================= */}
          {tab === 'hoje' && (
            <motion.div
              key="tab-hoje"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center rounded-lg border border-white/[0.08] bg-[#111114] p-0.5">
                    <button
                      type="button"
                      onClick={() => setSelectedDate(addDaysISO(activeDate, -1))}
                      className="rounded-md p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                      title="Dia anterior"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <div className="flex items-center gap-1.5 px-2">
                      <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                      <input
                        type="date"
                        value={activeDate}
                        onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                        className="bg-transparent font-mono text-xs text-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedDate(addDaysISO(activeDate, 1))}
                      disabled={activeDate >= data.hoje}
                      className="rounded-md p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
                      title="Próximo dia"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSelectedDate(data.hoje)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                        activeDate === data.hoje
                          ? 'bg-white/[0.1] text-white'
                          : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                      }`}
                    >
                      Hoje
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDate(ontemIso)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                        activeDate === ontemIso
                          ? 'bg-white/[0.1] text-white'
                          : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                      }`}
                    >
                      Ontem
                    </button>
                  </div>

                  {daySummary.totais.env === 0 && activeDate === data.hoje && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate(ontemIso)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#0A66FF]/30 bg-[#0A66FF]/10 px-2.5 py-1 text-xs font-medium text-[#60A5FA] hover:bg-[#0A66FF]/20"
                    >
                      <span>Ver ontem ({formatDateBR(ontemIso)})</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-1.5">
                  <span className="text-xs text-zinc-400">Custo do dia (R$)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={custoDiaInput}
                    onChange={(e) => setCustoDiaInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveDailyCost()}
                    className="w-24 rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-1 text-right font-mono text-xs text-white focus:border-[#0A66FF] focus:outline-none"
                  />
                  <button
                    onClick={saveDailyCost}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      isDiaCostDirty
                        ? 'bg-[#0A66FF] text-white hover:brightness-110'
                        : 'bg-white/[0.07] text-zinc-300 hover:bg-white/[0.12]'
                    }`}
                  >
                    Salvar
                  </button>
                </div>
              </div>

              {/* 5 KPIs em Bento Hairline */}
              <div className="surface-card grid divide-y divide-white/[0.07] overflow-hidden rounded-xl sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0A66FF]" /> Enviados
                    </span>
                    <Sparkline values={sparkEnv} color="#0A66FF" className="h-5 w-14" />
                  </div>
                  <div className="mt-3 font-mono text-3xl font-semibold tabular-nums text-white">
                    <AnimatedNumber value={daySummary.totais.env} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-[11px] text-zinc-500">{formatDateBR(daySummary.dataRef)}</span>
                    <DeltaLabel atual={daySummary.totais.env} ontem={daySummary.comparativoOntem.env} />
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Liberados
                    </span>
                    <span className="font-mono text-xs font-medium text-emerald-400">
                      {daySummary.totais.taxaLib}%
                    </span>
                  </div>
                  <div className="mt-3 font-mono text-3xl font-semibold tabular-nums text-white">
                    <AnimatedNumber value={daySummary.totais.lib} />
                  </div>
                  <ConversionBar percent={daySummary.totais.taxaLib} color="#10B981" className="mt-2.5" />
                  <div className="mt-1 text-right">
                    <DeltaLabel atual={daySummary.totais.lib} ontem={daySummary.comparativoOntem.lib} />
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" /> Começou Ontem
                    </span>
                    <Sparkline values={sparkRod} color="#71717A" className="h-5 w-14" />
                  </div>
                  <div className="mt-3 font-mono text-3xl font-semibold tabular-nums text-white">
                    <AnimatedNumber value={daySummary.totais.rod} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-[11px] text-zinc-500">{formatDateBR(daySummary.ontem)}</span>
                    <DeltaLabel atual={daySummary.totais.rod} ontem={daySummary.comparativoOntem.rod} />
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          daySummary.totais.aguardando > 0 ? 'bg-amber-400' : 'bg-emerald-500'
                        }`}
                      />
                      Aguardando
                    </span>
                  </div>
                  <div className="mt-3 font-mono text-3xl font-semibold tabular-nums text-white">
                    <AnimatedNumber value={daySummary.totais.aguardando} />
                  </div>
                  <div className="mt-1.5 text-[11px] text-zinc-500">Na fila de liberação</div>
                </div>

                <div className="p-5">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    Custo / Enviado
                  </div>
                  <div className="mt-3 font-mono text-2xl font-semibold tabular-nums text-white">
                    {formatBRL(custoPorEnvDia)}
                  </div>
                  <div className="mt-1.5 text-[11px] text-zinc-500">
                    Por liberado: <span className="font-mono text-zinc-300">{formatBRL(custoPorLibDia)}</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <PrecisionTable
                  title="Por Região"
                  colLabel="Região"
                  rows={daySummary.porRegiao}
                  totais={daySummary.totais}
                  rodLabel="Ontem"
                />
                <PrecisionTable
                  title="Por Atendente"
                  colLabel="Atendente"
                  rows={daySummary.porAtendente}
                  totais={daySummary.totais}
                  rodLabel="Ontem"
                  showAvatar
                />
              </div>

              <div className="surface-card rounded-xl p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold tracking-tight text-white">
                    Aguardando Liberação
                  </h3>
                  <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-xs text-zinc-300">
                    {daySummary.filaAguardando.length}
                  </span>
                </div>
                {daySummary.filaAguardando.length === 0 ? (
                  <p className="py-6 text-center text-xs text-zinc-500">
                    Fila zerada para esta data.
                  </p>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {daySummary.filaAguardando.map((l) => (
                      <div
                        key={l.lead_id}
                        className="rounded-lg border border-white/[0.07] bg-[#0D0D10] px-3.5 py-2.5"
                      >
                        <div className="truncate text-sm font-medium text-zinc-100">{l.lead_name}</div>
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
                )}
              </div>
            </motion.div>
          )}

          {/* ================= ABA 7 DIAS ================= */}
          {tab === '7dias' && (
            <motion.div
              key="tab-7dias"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-white">
                    Últimos 7 Dias · {formatDateBR(sevenDays.inicio)} a {formatDateBR(sevenDays.fim)}
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Enviados = DT A ENVIAR · Liberados = LIBERADO DIA · Rodou = RODOU DIA
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-1.5">
                  <span className="text-xs text-zinc-400">Custo 7 dias (R$)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={custoSemanaInput}
                    onChange={(e) => setCustoSemanaInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveWeekCost()}
                    className="w-24 rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-1 text-right font-mono text-xs text-white"
                  />
                  <button
                    onClick={saveWeekCost}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      isSemCostDirty
                        ? 'bg-[#0A66FF] text-white hover:brightness-110'
                        : 'bg-white/[0.07] text-zinc-300 hover:bg-white/[0.12]'
                    }`}
                  >
                    Salvar
                  </button>
                </div>
              </div>

              <div className="surface-card grid divide-y divide-white/[0.07] overflow-hidden rounded-xl sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="p-5">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Enviados (7d)</div>
                  <div className="mt-2 font-mono text-3xl font-semibold text-white">{sevenDays.totais.env}</div>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    <span>Liberados (7d)</span>
                    <span className="font-mono text-emerald-400">{sevenDays.totais.taxaLib}%</span>
                  </div>
                  <div className="mt-2 font-mono text-3xl font-semibold text-white">{sevenDays.totais.lib}</div>
                </div>
                <div className="p-5">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Rodou (7d)</div>
                  <div className="mt-2 font-mono text-3xl font-semibold text-white">{sevenDays.totais.rod}</div>
                </div>
                <div className="p-5">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Custo / Enviado</div>
                  <div className="mt-2 font-mono text-2xl font-semibold text-white">{formatBRL(custoPorEnvSem)}</div>
                </div>
              </div>

              <div className="surface-card rounded-xl p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Evolução Diária</h3>
                  <div className="flex items-center gap-4 text-xs text-zinc-400">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[#0A66FF]" /> Enviados</span>
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-emerald-500" /> Liberados</span>
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-zinc-600" /> Rodou</span>
                  </div>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sevenDays.serieDiaria} barGap={4}>
                      <CartesianGrid vertical={false} stroke="#27272A" strokeDasharray="3 3" />
                      <XAxis dataKey="label" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={CHART_TOOLTIP_STYLE} />
                      <Bar dataKey="env" name="Enviados" fill="#0A66FF" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="lib" name="Liberados" fill="#10B981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="rod" name="Rodou" fill="#52525B" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <PrecisionTable
                  title="Por Região (7 dias)"
                  colLabel="Região"
                  rows={sevenDays.porRegiao}
                  totais={sevenDays.totais}
                  rodLabel="Rodou"
                />
                <PrecisionTable
                  title="Por Atendente (7 dias)"
                  colLabel="Atendente"
                  rows={sevenDays.porAtendente}
                  totais={sevenDays.totais}
                  rodLabel="Rodou"
                  showAvatar
                />
              </div>
            </motion.div>
          )}

          {/* ================= ABA MENSAL ================= */}
          {tab === 'mensal' && (
            <motion.div
              key="tab-mensal"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-lg border border-white/[0.08] bg-[#111114] p-0.5">
                    <button
                      type="button"
                      onClick={() => setSelectedMonth(shiftMonth(activeMonth, -1))}
                      className="rounded-md p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                      title="Mês anterior"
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
                      title="Próximo mês"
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

                <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-1.5">
                  <span className="text-xs text-zinc-400">Custo do mês (R$)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={custoMesInput}
                    onChange={(e) => setCustoMesInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveMonthCost()}
                    className="w-28 rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-1 text-right font-mono text-xs text-white"
                  />
                  <button
                    onClick={saveMonthCost}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      isMesCostDirty
                        ? 'bg-[#0A66FF] text-white hover:brightness-110'
                        : 'bg-white/[0.07] text-zinc-300 hover:bg-white/[0.12]'
                    }`}
                  >
                    Salvar
                  </button>
                </div>
              </div>

              <div className="surface-card grid divide-y divide-white/[0.07] overflow-hidden rounded-xl sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                <div className="p-5">
                  <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    <span>Enviados no Mês</span>
                    <span className="font-mono text-zinc-500">{monthly.mediaDiaria.env}/dia</span>
                  </div>
                  <div className="mt-2 font-mono text-3xl font-semibold text-white">{monthly.totais.env}</div>
                  <div className="mt-1.5 text-xs text-zinc-500">
                    Projeção: <span className="font-mono text-zinc-300">{monthly.projecao.env}</span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    <span>Liberados no Mês</span>
                    <span className="font-mono text-emerald-400">{monthly.totais.taxaLib}%</span>
                  </div>
                  <div className="mt-2 font-mono text-3xl font-semibold text-white">{monthly.totais.lib}</div>
                  <div className="mt-1.5 text-xs text-zinc-500">
                    Projeção: <span className="font-mono text-zinc-300">{monthly.projecao.lib}</span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    <span>Rodou no Mês</span>
                    <span className="font-mono text-zinc-500">Dia {monthly.diasDecorridos}/{monthly.diasNoMes}</span>
                  </div>
                  <div className="mt-2 font-mono text-3xl font-semibold text-white">{monthly.totais.rod}</div>
                  <div className="mt-1.5 text-xs text-zinc-500">
                    Projeção: <span className="font-mono text-zinc-300">{monthly.projecao.rod}</span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Custo / Enviado</div>
                  <div className="mt-2 font-mono text-2xl font-semibold text-white">{formatBRL(custoPorEnvMes)}</div>
                  <div className="mt-1.5 text-xs text-zinc-500">
                    Por liberado: <span className="font-mono text-zinc-300">{formatBRL(custoPorLibMes)}</span>
                  </div>
                </div>
              </div>

              <div className="surface-card rounded-xl p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Ritmo Diário · {monthly.monthKey}</h3>
                  <div className="flex items-center gap-4 text-xs text-zinc-400">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[#0A66FF]" /> Enviados</span>
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-emerald-500" /> Liberados</span>
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-zinc-600" /> Rodou</span>
                  </div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthly.serieDiaria}>
                      <CartesianGrid vertical={false} stroke="#27272A" strokeDasharray="3 3" />
                      <XAxis dataKey="label" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={CHART_TOOLTIP_STYLE} />
                      <Bar dataKey="env" name="Enviados" fill="#0A66FF" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="lib" name="Liberados" fill="#10B981" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="rod" name="Rodou" fill="#52525B" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <PrecisionTable
                  title="Por Região (Mês)"
                  colLabel="Região"
                  rows={monthly.porRegiao}
                  totais={monthly.totais}
                  rodLabel="Rodou"
                />
                <PrecisionTable
                  title="Por Atendente (Mês)"
                  colLabel="Atendente"
                  rows={monthly.porAtendente}
                  totais={monthly.totais}
                  rodLabel="Rodou"
                  showAvatar
                />
              </div>
            </motion.div>
          )}

          {/* ================= ABA LEADS IFOOD ================= */}
          {tab === 'ifood' && (
            <motion.div
              key="tab-ifood"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-white">
                    Situação iFood · Últimos {ifood.days} dias ({ifood.total} leads)
                  </h2>
                  <p className="text-xs text-zinc-500">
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

              <div className="surface-card grid divide-y divide-white/[0.07] overflow-hidden rounded-xl sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0">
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

              <div className="surface-card rounded-xl p-5">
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
              </div>

              {/* Breakdown por Região e por Atendente */}
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="surface-card rounded-xl p-5">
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
                </div>

                <div className="surface-card rounded-xl p-5">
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
                </div>
              </div>
            </motion.div>
          )}

          {/* ================= ABA BASE DE LEADS ================= */}
          {tab === 'base' && (
            <motion.div
              key="tab-base"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="surface-card rounded-xl p-5"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                    <input
                      value={search}
                      onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                      placeholder="Buscar nome, telefone, código…"
                      className="w-60 rounded-lg border border-white/[0.08] bg-[#09090B] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-zinc-600 focus:border-[#0A66FF] focus:outline-none"
                    />
                  </div>
                  <select
                    value={filterEtapa}
                    onChange={(e) => { setFilterEtapa(e.target.value); setPage(1); }}
                    className="rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-200"
                  >
                    <option value="">Todas etapas</option>
                    {data.stages.map((s) => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                  <select
                    value={filterRegiao}
                    onChange={(e) => { setFilterRegiao(e.target.value); setPage(1); }}
                    className="rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-200"
                  >
                    <option value="">Todas regiões</option>
                    {uniqueRegioes.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  <select
                    value={filterAtendente}
                    onChange={(e) => { setFilterAtendente(e.target.value); setPage(1); }}
                    className="rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-200"
                  >
                    <option value="">Todos atendentes</option>
                    {uniqueAtendentes.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                  <select
                    value={filterIfood}
                    onChange={(e) => { setFilterIfood(e.target.value); setPage(1); }}
                    className="rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-200"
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
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
