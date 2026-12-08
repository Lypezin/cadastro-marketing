'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Calendar,
  Check,
  Download,
  Plug,
  RefreshCw,
  Search,
  Target,
  Tv,
  Wifi,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { CATEGORIAS_IFOOD, CORES_IFOOD } from '@/lib/constants';
import { formatDateBR } from '@/lib/domain';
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
  return d.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function MetricTable({
  title,
  colLabel,
  rows,
  totais,
  rodLabel,
  showDot = false,
}: {
  title: string;
  colLabel: string;
  rows: RowMetric[];
  totais: { env: number; lib: number; rod: number; taxaLib: number };
  rodLabel: string;
  showDot?: boolean;
}) {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <h3 className="mb-4 font-display text-lg font-bold text-white">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-[#8FA3CF]">
              <th className="pb-2.5 text-left font-semibold">{colLabel}</th>
              <th className="pb-2.5 text-center font-semibold">Enviados</th>
              <th className="pb-2.5 text-center font-semibold">Liberados</th>
              <th className="pb-2.5 text-center font-semibold">{rodLabel}</th>
              <th className="pb-2.5 text-right font-semibold">Conv.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] tabular-nums">
            {rows.map((r) => {
              const pct = r.env > 0 ? Math.round((r.lib / r.env) * 100) : 0;
              return (
                <tr key={r.rotulo} className="hover:bg-white/[0.025]">
                  <td className="py-2.5 font-medium text-slate-100">
                    {showDot && (
                      <span
                        className="mr-2 inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: r.cor }}
                      />
                    )}
                    {r.rotulo}
                  </td>
                  <td className={`py-2.5 text-center font-semibold ${r.env ? 'text-[#FF9F43]' : 'text-slate-600'}`}>
                    {r.env}
                  </td>
                  <td className={`py-2.5 text-center font-semibold ${r.lib ? 'text-[#2EE59D]' : 'text-slate-600'}`}>
                    {r.lib}
                  </td>
                  <td className={`py-2.5 text-center font-semibold ${r.rod ? 'text-[#5B9BFF]' : 'text-slate-600'}`}>
                    {r.rod}
                  </td>
                  <td className="py-2.5 text-right font-mono text-xs text-[#8FA3CF]">
                    {r.env ? `${pct}%` : '—'}
                  </td>
                </tr>
              );
            })}
            <tr className="border-t-2 border-[#5B9BFF]/40 bg-[#2B68E8]/15 font-bold text-white">
              <td className="py-2.5 pl-2">TOTAL</td>
              <td className="py-2.5 text-center text-[#FF9F43]">{totais.env}</td>
              <td className="py-2.5 text-center text-[#2EE59D]">{totais.lib}</td>
              <td className="py-2.5 text-center text-[#5B9BFF]">{totais.rod}</td>
              <td className="py-2.5 pr-2 text-right font-mono text-xs text-[#2EE59D]">{totais.taxaLib}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [tab, setTab] = useState<TabKey>('hoje');
  const [data, setData] = useState<DashboardFullPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [realtimeOk, setRealtimeOk] = useState(false);

  // Filtros das abas
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [useDt1, setUseDt1] = useState(false);
  const [ifoodDays, setIfoodDays] = useState<14 | 30>(14);

  // Inputs de custos e metas
  const [custoDiaInput, setCustoDiaInput] = useState('0');
  const [custoSemanaInput, setCustoSemanaInput] = useState('0');
  const [goalForm, setGoalForm] = useState({ env: '0', lib: '0', rod: '0', custo: '0' });
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Filtros da aba Base de Leads
  const [search, setSearch] = useState('');
  const [filterEtapa, setFilterEtapa] = useState('');
  const [filterRegiao, setFilterRegiao] = useState('');
  const [filterAtendente, setFilterAtendente] = useState('');
  const [filterIfood, setFilterIfood] = useState('');
  const [page, setPage] = useState(1);

  const loadData = useCallback(async () => {
    try {
      const params = new URLSearchParams({ mode: 'full', ifoodDays: String(ifoodDays) });
      if (selectedDate) params.set('date', selectedDate);
      if (selectedMonth) params.set('month', selectedMonth);
      if (useDt1) params.set('useDt1', 'true');

      const res = await fetch(`/api/dashboard?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as DashboardFullPayload;
      setData(json);

      if (!selectedDate) setSelectedDate(json.hoje);
      if (!selectedMonth) setSelectedMonth(json.hoje.slice(0, 7));

      setCustoDiaInput(String(json.custoDia || 0));
      setCustoSemanaInput(String(json.custoSemana || 0));
      setGoalForm({
        env: String(json.monthly.meta.meta_env || 0),
        lib: String(json.monthly.meta.meta_lib || 0),
        rod: String(json.monthly.meta.meta_rod || 0),
        custo: String(json.monthly.meta.custo || 0),
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [ifoodDays, selectedDate, selectedMonth, useDt1]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Supabase Realtime no painel gerencial
  useEffect(() => {
    const sb = getSupabaseBrowserClient();
    const channel = sb
      .channel('dashboard-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sync_state' }, () => loadData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'daily_costs' }, () => loadData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'monthly_goals' }, () => loadData())
      .subscribe((status) => setRealtimeOk(status === 'SUBSCRIBED'));

    return () => {
      sb.removeChannel(channel);
    };
  }, [loadData]);

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    setSyncNotice('Sincronizando DataCrazy (~15s)…');
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true }),
      });
      const json = await res.json();
      if (json.ok) {
        setSyncNotice(
          json.skipped
            ? `Sincronização já em andamento (${json.reason}).`
            : `Atualizado: ${json.totalLeads} leads em ${(json.durationMs / 1000).toFixed(1)}s`
        );
        await loadData();
      } else {
        setSyncNotice(`Erro: ${json.error}`);
      }
    } catch (e) {
      setSyncNotice(`Falha: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncNotice(null), 6000);
    }
  };

  const flashSaved = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 3000);
  };

  const saveDailyCost = async () => {
    const refDate = selectedDate || data?.hoje;
    if (!refDate) return;
    await fetch('/api/costs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'daily', refDate, custo: Number(custoDiaInput) || 0 }),
    });
    flashSaved('Custo do dia salvo!');
    loadData();
  };

  const saveWeekCost = async () => {
    await fetch('/api/costs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'period', periodKey: 'week:current', custo: Number(custoSemanaInput) || 0 }),
    });
    flashSaved('Custo de 7 dias salvo!');
    loadData();
  };

  const saveMonthlyGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const monthKey = selectedMonth || data?.hoje.slice(0, 7);
    if (!monthKey) return;
    await fetch('/api/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        monthKey,
        metaEnv: Number(goalForm.env) || 0,
        metaLib: Number(goalForm.lib) || 0,
        metaRod: Number(goalForm.rod) || 0,
        custo: Number(goalForm.custo) || 0,
      }),
    });
    flashSaved('Metas e custo do mês salvos!');
    loadData();
  };

  // Filtros da Base de Leads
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

  const exportCSV = () => {
    const header = [
      'Código',
      'Lead',
      'Telefone',
      'Atendente',
      'Região',
      'Subpraça',
      'Etapa',
      'Status',
      'Rodando',
      'Criado em',
      'DT a enviar',
      'DT 1',
      'Liberado dia',
      'Rodou dia',
      'Situação iFood',
      'Categoria iFood',
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredLeads.map((l) =>
      [
        l.code ?? '',
        l.lead_name,
        l.phone,
        l.attendant,
        l.regiao,
        l.subpraca,
        l.etapa,
        l.status_negocio,
        l.rodando,
        l.criado_em ?? '',
        l.dt_enviar ?? '',
        l.dt_1 ?? '',
        l.liberado_dia ?? '',
        l.rodou_dia ?? '',
        l.ifood,
        l.categoria_ifood,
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
    a.download = `leads-status-${data?.hoje || 'export'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <BrandLogo className="h-14 w-14" />
        <p className="text-sm text-[#8FA3CF]">Carregando painel gerencial…</p>
      </div>
    );
  }

  const { daySummary, sevenDays, monthly, ifood, syncState } = data;
  const custoPorEnvDia = daySummary.totais.env > 0 ? data.custoDia / daySummary.totais.env : 0;
  const custoPorLibDia = daySummary.totais.lib > 0 ? data.custoDia / daySummary.totais.lib : 0;
  const custoPorEnvSem = sevenDays.totais.env > 0 ? data.custoSemana / sevenDays.totais.env : 0;
  const custoPorEnvMes = monthly.totais.env > 0 ? monthly.meta.custo / monthly.totais.env : 0;

  return (
    <div className="min-h-screen pb-16">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060B1A]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-10 w-10" />
            <div>
              <h1 className="font-display text-lg font-bold leading-tight text-white">
                Controle de Liberação
              </h1>
              <div className="flex items-center gap-2 text-xs text-[#8FA3CF]">
                <span>Marketing · Entrego Itaim</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Wifi className={`h-3 w-3 ${realtimeOk ? 'text-[#2EE59D]' : 'text-slate-500'}`} />
                  Sync: {formatDateTimeSP(syncState.last_webhook_at || syncState.last_full_sync_at)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin text-[#5B9BFF]' : ''}`} />
              <span>{syncing ? 'Sincronizando…' : 'Sincronizar'}</span>
            </button>

            <Link
              href="/integracoes"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/10"
            >
              <Plug className="h-3.5 w-3.5 text-[#A78BFA]" />
              <span>Integrações</span>
            </Link>

            <Link
              href="/tv"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2B68E8] to-[#3B82F6] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#2B68E8]/30 transition hover:brightness-110"
            >
              <Tv className="h-3.5 w-3.5" />
              <span>Abrir Modo TV</span>
            </Link>
          </div>
        </div>

        {/* TABS */}
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-5 pb-2">
          {(
            [
              { key: 'hoje', label: 'Hoje' },
              { key: '7dias', label: 'Últimos 7 Dias' },
              { key: 'mensal', label: 'Mensal & Metas' },
              { key: 'ifood', label: 'Leads iFood' },
              { key: 'base', label: `Base de Leads (${data.leads.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.key
                  ? 'bg-[#2B68E8]/25 text-white ring-1 ring-[#5B9BFF]/50'
                  : 'text-[#8FA3CF] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* TOASTS */}
      {(syncNotice || savedToast) && (
        <div className="mx-auto mt-4 max-w-7xl px-5">
          <div className="rounded-xl border border-[#2EE59D]/30 bg-[#0D2B24]/80 px-4 py-2.5 text-xs font-medium text-[#2EE59D]">
            {syncNotice || savedToast}
          </div>
        </div>
      )}

      <main className="mx-auto mt-6 max-w-7xl space-y-6 px-5">
        {/* ================= ABA HOJE ================= */}
        {tab === 'hoje' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-[#5B9BFF]" />
                <label className="text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">
                  Data do relatório:
                </label>
                <input
                  type="date"
                  value={selectedDate || data.hoje}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#0D152C] px-3 py-1.5 font-mono text-sm text-white focus:border-[#5B9BFF] focus:outline-none"
                />
                {selectedDate && selectedDate !== data.hoje && (
                  <button
                    onClick={() => setSelectedDate(data.hoje)}
                    className="text-xs font-medium text-[#5B9BFF] hover:underline"
                  >
                    Voltar para hoje
                  </button>
                )}
              </div>

              {/* Editor rápido de Custo do Dia */}
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D152C]/80 px-3 py-1.5">
                <span className="text-xs text-[#8FA3CF]">Custo do dia (R$):</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={custoDiaInput}
                  onChange={(e) => setCustoDiaInput(e.target.value)}
                  className="w-24 rounded-lg border border-white/10 bg-[#060B1A] px-2 py-1 text-right font-mono text-xs text-white"
                />
                <button
                  onClick={saveDailyCost}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2EE59D]/20 px-2.5 py-1 text-xs font-semibold text-[#2EE59D] hover:bg-[#2EE59D]/30"
                >
                  <Check className="h-3.5 w-3.5" /> Salvar
                </button>
              </div>
            </div>

            {/* KPIs do Dia */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="glass-panel rounded-2xl p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">Enviados</div>
                <div className="mt-2 font-display text-4xl font-extrabold tabular-nums text-[#FF9F43]">
                  {daySummary.totais.env}
                </div>
                <div className="mt-1 text-xs text-[#8FA3CF]">DT a enviar = {formatDateBR(daySummary.dataRef)}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">
                  <span>Liberados</span>
                  <span className="font-mono text-[#2EE59D]">{daySummary.totais.taxaLib}%</span>
                </div>
                <div className="mt-2 font-display text-4xl font-extrabold tabular-nums text-[#2EE59D]">
                  {daySummary.totais.lib}
                </div>
                <div className="mt-1 text-xs text-[#8FA3CF]">Liberado dia = {formatDateBR(daySummary.dataRef)}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">Começou Ontem</div>
                <div className="mt-2 font-display text-4xl font-extrabold tabular-nums text-[#5B9BFF]">
                  {daySummary.totais.rod}
                </div>
                <div className="mt-1 text-xs text-[#8FA3CF]">Rodou dia = {formatDateBR(daySummary.ontem)}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">Aguardando</div>
                <div className="mt-2 font-display text-4xl font-extrabold tabular-nums text-[#FF8585]">
                  {daySummary.totais.aguardando}
                </div>
                <div className="mt-1 text-xs text-[#8FA3CF]">Na fila de liberação</div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">Custo / Enviado</div>
                <div className="mt-2 font-display text-3xl font-extrabold tabular-nums text-white">
                  {formatBRL(custoPorEnvDia)}
                </div>
                <div className="mt-1 text-xs text-[#8FA3CF]">
                  Por liberado: <span className="text-slate-200">{formatBRL(custoPorLibDia)}</span>
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <MetricTable
                title="Por Região"
                colLabel="Região"
                rows={daySummary.porRegiao}
                totais={daySummary.totais}
                rodLabel="Ontem"
              />
              <MetricTable
                title="Por Atendente"
                colLabel="Atendente"
                rows={daySummary.porAtendente}
                totais={daySummary.totais}
                rodLabel="Ontem"
                showDot
              />
            </div>

            {/* Fila completa de Aguardando Liberação */}
            <div className="glass-panel rounded-2xl p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  Aguardando Liberação ({daySummary.filaAguardando.length})
                </h3>
              </div>
              {daySummary.filaAguardando.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#2EE59D]">
                  Tudo liberado para esta data ✓
                </p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {daySummary.filaAguardando.map((l) => (
                    <div
                      key={l.lead_id}
                      className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                    >
                      <div className="truncate font-semibold text-white">{l.lead_name}</div>
                      <div className="mt-1 flex items-center justify-between text-xs text-[#8FA3CF]">
                        <span className="truncate">
                          {l.attendant} · {l.regiao}
                        </span>
                        <span className="rounded bg-[#2B68E8]/25 px-2 py-0.5 text-[11px] text-[#9EC2FF]">
                          {l.etapa}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ================= ABA 7 DIAS ================= */}
        {tab === '7dias' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Últimos 7 Dias ({formatDateBR(sevenDays.inicio)} a {formatDateBR(sevenDays.fim)})
                </h2>
                <p className="text-xs text-[#8FA3CF]">
                  Enviados = DT A ENVIAR · Liberados = LIBERADO DIA · Rodou = RODOU DIA no período
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D152C]/80 px-3 py-1.5">
                <span className="text-xs text-[#8FA3CF]">Custo 7 dias (R$):</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={custoSemanaInput}
                  onChange={(e) => setCustoSemanaInput(e.target.value)}
                  className="w-24 rounded-lg border border-white/10 bg-[#060B1A] px-2 py-1 text-right font-mono text-xs text-white"
                />
                <button
                  onClick={saveWeekCost}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2EE59D]/20 px-2.5 py-1 text-xs font-semibold text-[#2EE59D] hover:bg-[#2EE59D]/30"
                >
                  <Check className="h-3.5 w-3.5" /> Salvar
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div className="glass-panel rounded-2xl p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">Enviados (7d)</div>
                <div className="mt-2 font-display text-4xl font-extrabold text-[#FF9F43]">{sevenDays.totais.env}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">Liberados (7d)</div>
                <div className="mt-2 font-display text-4xl font-extrabold text-[#2EE59D]">
                  {sevenDays.totais.lib}{' '}
                  <span className="font-mono text-base font-normal text-[#8FA3CF]">({sevenDays.totais.taxaLib}%)</span>
                </div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">Rodou (7d)</div>
                <div className="mt-2 font-display text-4xl font-extrabold text-[#5B9BFF]">{sevenDays.totais.rod}</div>
              </div>
              <div className="glass-panel rounded-2xl p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">Custo / Enviado</div>
                <div className="mt-2 font-display text-3xl font-extrabold text-white">{formatBRL(custoPorEnvSem)}</div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <h3 className="mb-4 font-display text-lg font-bold text-white">Evolução Diária</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sevenDays.serieDiaria}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="label" stroke="#8FA3CF" fontSize={12} />
                    <YAxis stroke="#8FA3CF" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A1228',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="env" name="Enviados" fill="#FF9F43" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="lib" name="Liberados" fill="#2EE59D" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="rod" name="Rodou" fill="#5B9BFF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <MetricTable
                title="Por Região (7 dias)"
                colLabel="Região"
                rows={sevenDays.porRegiao}
                totais={sevenDays.totais}
                rodLabel="Rodou"
              />
              <MetricTable
                title="Por Atendente (7 dias)"
                colLabel="Atendente"
                rows={sevenDays.porAtendente}
                totais={sevenDays.totais}
                rodLabel="Rodou"
                showDot
              />
            </div>
          </>
        )}

        {/* ================= ABA MENSAL & METAS ================= */}
        {tab === 'mensal' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Target className="h-4 w-4 text-[#A78BFA]" />
                <input
                  type="month"
                  value={selectedMonth || data.hoje.slice(0, 7)}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#0D152C] px-3 py-1.5 font-mono text-sm text-white"
                />
                <div className="inline-flex rounded-xl border border-white/10 bg-[#0D152C] p-1 text-xs">
                  <button
                    onClick={() => setUseDt1(false)}
                    className={`rounded-lg px-3 py-1 font-semibold ${!useDt1 ? 'bg-[#2B68E8] text-white' : 'text-[#8FA3CF]'}`}
                  >
                    Base: DT A ENVIAR
                  </button>
                  <button
                    onClick={() => setUseDt1(true)}
                    className={`rounded-lg px-3 py-1 font-semibold ${useDt1 ? 'bg-[#2B68E8] text-white' : 'text-[#8FA3CF]'}`}
                  >
                    Base: DT 1
                  </button>
                </div>
              </div>
              <div className="text-xs text-[#8FA3CF]">
                Dia {monthly.diasDecorridos} de {monthly.diasNoMes} · Custo/Env:{' '}
                <strong className="text-white">{formatBRL(custoPorEnvMes)}</strong>
              </div>
            </div>

            {/* Cards de Meta e Projeção */}
            <div className="grid gap-4 md:grid-cols-3">
              {[
                { label: 'Enviados', atual: monthly.totais.env, meta: monthly.meta.meta_env, proj: monthly.projecao.env, cor: '#FF9F43' },
                { label: 'Liberados', atual: monthly.totais.lib, meta: monthly.meta.meta_lib, proj: monthly.projecao.lib, cor: '#2EE59D' },
                { label: 'Rodou', atual: monthly.totais.rod, meta: monthly.meta.meta_rod, proj: monthly.projecao.rod, cor: '#5B9BFF' },
              ].map((m) => {
                const pct = m.meta > 0 ? Math.min(100, Math.round((m.atual / m.meta) * 100)) : 0;
                return (
                  <div key={m.label} className="glass-panel rounded-2xl p-5">
                    <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#8FA3CF]">
                      <span>{m.label}</span>
                      <span className="font-mono font-bold" style={{ color: m.cor }}>
                        {m.meta > 0 ? `${pct}%` : 'Sem meta'}
                      </span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-display text-4xl font-extrabold tabular-nums" style={{ color: m.cor }}>
                        {m.atual}
                      </span>
                      {m.meta > 0 && <span className="font-mono text-sm text-[#8FA3CF]">/ {m.meta}</span>}
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: m.cor }} />
                    </div>
                    <div className="mt-2 text-xs text-[#8FA3CF]">
                      Projeção linear: <strong className="text-white">{m.proj}</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Formulário Metas & Custo Mensal */}
            <form onSubmit={saveMonthlyGoal} className="glass-panel rounded-2xl p-5">
              <h3 className="mb-3 font-display text-base font-bold text-white">
                Definir Metas e Custo do Mês ({monthly.monthKey})
              </h3>
              <div className="grid gap-3 sm:grid-cols-5">
                {[
                  { key: 'env', label: 'Meta Enviados' },
                  { key: 'lib', label: 'Meta Liberados' },
                  { key: 'rod', label: 'Meta Rodou' },
                  { key: 'custo', label: 'Custo Total (R$)' },
                ].map((f) => (
                  <label key={f.key} className="flex flex-col gap-1 text-xs text-[#8FA3CF]">
                    <span>{f.label}</span>
                    <input
                      type="number"
                      min="0"
                      step={f.key === 'custo' ? '0.01' : '1'}
                      value={goalForm[f.key as keyof typeof goalForm]}
                      onChange={(e) => setGoalForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                      className="rounded-xl border border-white/10 bg-[#060B1A] px-3 py-2 font-mono text-sm text-white"
                    />
                  </label>
                ))}
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#2B68E8] px-4 py-2 text-sm font-bold text-white hover:brightness-110"
                  >
                    Salvar Metas
                  </button>
                </div>
              </div>
            </form>

            <div className="grid gap-6 lg:grid-cols-2">
              <MetricTable
                title="Por Região (Mês)"
                colLabel="Região"
                rows={monthly.porRegiao}
                totais={monthly.totais}
                rodLabel="Rodou"
              />
              <MetricTable
                title="Por Atendente (Mês)"
                colLabel="Atendente"
                rows={monthly.porAtendente}
                totais={monthly.totais}
                rodLabel="Rodou"
                showDot
              />
            </div>
          </>
        )}

        {/* ================= ABA LEADS IFOOD ================= */}
        {tab === 'ifood' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Situação iFood · Últimos {ifood.days} dias ({ifood.total} leads criados)
                </h2>
                <p className="text-xs text-[#8FA3CF]">
                  Leads criados na pipeline Status entre {formatDateBR(ifood.inicio)} e {formatDateBR(ifood.fim)}
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-white/10 bg-[#0D152C] p-1 text-xs">
                <button
                  onClick={() => setIfoodDays(14)}
                  className={`rounded-lg px-3 py-1 font-semibold ${ifoodDays === 14 ? 'bg-[#2B68E8] text-white' : 'text-[#8FA3CF]'}`}
                >
                  14 dias
                </button>
                <button
                  onClick={() => setIfoodDays(30)}
                  className={`rounded-lg px-3 py-1 font-semibold ${ifoodDays === 30 ? 'bg-[#2B68E8] text-white' : 'text-[#8FA3CF]'}`}
                >
                  30 dias
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              {ifood.porCategoria.map((c) => (
                <div key={c.categoria} className="glass-panel rounded-2xl p-4">
                  <div className="truncate text-xs font-semibold text-[#8FA3CF]">{c.categoria}</div>
                  <div className="mt-2 font-display text-3xl font-extrabold tabular-nums" style={{ color: c.cor }}>
                    {c.count}
                  </div>
                  <div className="mt-1 font-mono text-xs text-slate-400">{c.pct}% do total</div>
                </div>
              ))}
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <h3 className="mb-4 font-display text-lg font-bold text-white">
                Distribuição Diária por Situação iFood
              </h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ifood.serieDiaria}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="label" stroke="#8FA3CF" fontSize={12} />
                    <YAxis stroke="#8FA3CF" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A1228',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                      }}
                    />
                    <Legend />
                    {CATEGORIAS_IFOOD.map((cat) => (
                      <Bar key={cat} dataKey={cat} stackId="a" fill={CORES_IFOOD[cat]} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {/* ================= ABA BASE DE LEADS ================= */}
        {tab === 'base' && (
          <div className="glass-panel rounded-2xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8FA3CF]" />
                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Buscar nome, telefone, código…"
                    className="w-64 rounded-xl border border-white/10 bg-[#060B1A] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-[#5B9BFF] focus:outline-none"
                  />
                </div>
                <select
                  value={filterEtapa}
                  onChange={(e) => {
                    setFilterEtapa(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-white/10 bg-[#060B1A] px-3 py-2 text-xs text-white"
                >
                  <option value="">Todas as etapas</option>
                  {data.stages.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  value={filterRegiao}
                  onChange={(e) => {
                    setFilterRegiao(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-white/10 bg-[#060B1A] px-3 py-2 text-xs text-white"
                >
                  <option value="">Todas as regiões</option>
                  {uniqueRegioes.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <select
                  value={filterAtendente}
                  onChange={(e) => {
                    setFilterAtendente(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-white/10 bg-[#060B1A] px-3 py-2 text-xs text-white"
                >
                  <option value="">Todos atendentes</option>
                  {uniqueAtendentes.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
                <select
                  value={filterIfood}
                  onChange={(e) => {
                    setFilterIfood(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-white/10 bg-[#060B1A] px-3 py-2 text-xs text-white"
                >
                  <option value="">Todas situações iFood</option>
                  {CATEGORIAS_IFOOD.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={exportCSV}
                className="inline-flex items-center gap-2 rounded-xl border border-[#2EE59D]/35 bg-[#2EE59D]/15 px-3.5 py-2 text-xs font-semibold text-[#2EE59D] hover:bg-[#2EE59D]/25"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Exportar CSV ({filteredLeads.length})</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-left uppercase tracking-wider text-[#8FA3CF]">
                    <th className="py-2.5 pr-3">Cód</th>
                    <th className="py-2.5 pr-3">Lead</th>
                    <th className="py-2.5 pr-3">Telefone</th>
                    <th className="py-2.5 pr-3">Atendente</th>
                    <th className="py-2.5 pr-3">Região</th>
                    <th className="py-2.5 pr-3">Etapa</th>
                    <th className="py-2.5 pr-3">DT Enviar</th>
                    <th className="py-2.5 pr-3">Liberado</th>
                    <th className="py-2.5 pr-3">Rodou</th>
                    <th className="py-2.5">iFood</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] tabular-nums">
                  {pagedLeads.map((l) => (
                    <tr key={l.lead_id} className="hover:bg-white/[0.025]">
                      <td className="py-2 pr-3 font-mono text-slate-400">{l.code ?? '—'}</td>
                      <td className="max-w-[200px] truncate py-2 pr-3 font-medium text-white">{l.lead_name}</td>
                      <td className="py-2 pr-3 font-mono text-slate-300">{l.phone || '—'}</td>
                      <td className="py-2 pr-3 text-slate-200">{l.attendant}</td>
                      <td className="py-2 pr-3 text-slate-200">{l.regiao}</td>
                      <td className="py-2 pr-3">
                        <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] text-[#9EC2FF]">
                          {l.etapa}
                        </span>
                      </td>
                      <td className="py-2 pr-3 font-mono text-[#FF9F43]">{formatDateBR(l.dt_enviar)}</td>
                      <td className="py-2 pr-3 font-mono text-[#2EE59D]">{formatDateBR(l.liberado_dia)}</td>
                      <td className="py-2 pr-3 font-mono text-[#5B9BFF]">{formatDateBR(l.rodou_dia)}</td>
                      <td className="py-2 text-slate-300">{l.categoria_ifood}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-[#8FA3CF]">
              <span>
                Mostrando {pagedLeads.length} de {filteredLeads.length} leads
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-white/10 px-3 py-1 disabled:opacity-40"
                >
                  Anterior
                </button>
                <span className="font-mono">
                  {Math.min(page, totalPages)} / {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-white/10 px-3 py-1 disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
