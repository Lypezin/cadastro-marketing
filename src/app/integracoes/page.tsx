'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Copy,
  FileSpreadsheet,
  RefreshCw,
  RotateCcw,
  Save,
  Tv,
  Zap,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import type { SheetIngestLog, SheetMapping, SyncState, WebhookEventLog } from '@/lib/types';

interface IntegrationsPayload {
  mapping: SheetMapping | null;
  logs: SheetIngestLog[];
  webhookEvents: WebhookEventLog[];
  syncState: SyncState | null;
  secrets: {
    datacrazyWebhookSecret: string;
    sheetsIngestSecret: string;
  };
}

interface MetadataPayload {
  pipelines: Array<{ id: string; name: string }>;
  stages: Array<{ id: string; name: string; index: number }>;
  pipelineId: string;
}

function formatDateTimeSP(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function IntegracoesPage() {
  const [data, setData] = useState<IntegrationsPayload | null>(null);
  const [meta, setMeta] = useState<MetadataPayload | null>(null);
  const [origin, setOrigin] = useState('https://seu-dominio.vercel.app');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [savingMap, setSavingMap] = useState(false);
  const [retryingId, setRetryingId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [pipelineId, setPipelineId] = useState('7fee98d6-7ee1-4bf3-a974-9ba9c73a661f');
  const [stageId, setStageId] = useState('');
  const [dedupeBy, setDedupeBy] = useState<'phone' | 'row'>('phone');
  const [createBusiness, setCreateBusiness] = useState(true);
  const [columnMap, setColumnMap] = useState<Record<string, string>>({
    name: 'Nome',
    phone: 'Telefone',
    email: 'Email',
    Regiões: 'Regiao',
    Subpraça: 'Subpraca',
    'Situação IFood': 'Situacao_IFood',
    'DT A ENVIAR': 'DT_A_Enviar',
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const loadAll = useCallback(async () => {
    const res = await fetch('/api/ingest/sheets', { cache: 'no-store' });
    if (res.ok) {
      const json = (await res.json()) as IntegrationsPayload;
      setData(json);
      if (json.mapping) {
        setPipelineId(json.mapping.pipeline_id);
        setStageId(json.mapping.stage_id || '');
        setDedupeBy(json.mapping.dedupe_by || 'phone');
        setCreateBusiness(json.mapping.create_business ?? true);
        if (json.mapping.column_map && Object.keys(json.mapping.column_map).length > 0) {
          setColumnMap(json.mapping.column_map);
        }
      }
    }
  }, []);

  const loadMetadata = useCallback(async (pid: string) => {
    const res = await fetch(`/api/datacrazy/metadata?pipelineId=${encodeURIComponent(pid)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const json = (await res.json()) as MetadataPayload;
      setMeta(json);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') setOrigin(window.location.origin);
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (pipelineId) loadMetadata(pipelineId);
  }, [pipelineId, loadMetadata]);

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const datacrazyWebhookUrl = `${origin}/api/webhooks/datacrazy?secret=${data?.secrets.datacrazyWebhookSecret || 'SEU_SEGREDO'}`;
  const sheetsEndpointUrl = `${origin}/api/ingest/sheets`;

  const appsScriptSnippet = useMemo(() => {
    const secret = data?.secrets.sheetsIngestSecret || 'SEU_SHEETS_INGEST_SECRET';
    return `/**
 * Micro-script Push: Google Sheets -> Sistema Marketing -> DataCrazy
 * Consome o mínimo de recursos: envia APENAS linhas novas (sem carimbo na coluna Status_DataCrazy).
 * Configure um gatilho em Extensões > Apps Script > Acionadores:
 *   - Função: enviarNovasLinhasParaDataCrazy
 *   - Evento: Ao alterar (onChange) OU Ao enviar formulário (onFormSubmit) OU a cada 5 min.
 */
const ENDPOINT_URL = '${sheetsEndpointUrl}';
const WEBHOOK_SECRET = '${secret}';
const ABA_NOME = ''; // deixe vazio para usar a aba ativa
const COLUNA_STATUS = 'Status_DataCrazy';

function enviarNovasLinhasParaDataCrazy() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ABA_NOME ? ss.getSheetByName(ABA_NOME) : ss.getActiveSheet();
    if (!sh || sh.getLastRow() < 2) return;

    const dados = sh.getDataRange().getValues();
    const cab = dados[0].map(h => String(h).trim());
    let colStatus = cab.indexOf(COLUNA_STATUS);
    if (colStatus < 0) {
      colStatus = cab.length;
      sh.getRange(1, colStatus + 1).setValue(COLUNA_STATUS);
    }

    const pendentes = [];
    for (let i = 1; i < dados.length && pendentes.length < 25; i++) {
      const statusAtual = String(dados[i][colStatus] || '').trim();
      if (statusAtual) continue; // já enviado ou duplicado
      const obj = {};
      cab.forEach((col, idx) => { if (col && col !== COLUNA_STATUS) obj[col] = dados[i][idx]; });
      const temConteudo = Object.values(obj).some(v => String(v || '').trim() !== '');
      if (!temConteudo) continue;
      pendentes.push({ rowNumber: i + 1, data: obj });
    }

    if (!pendentes.length) return;

    const res = UrlFetchApp.fetch(ENDPOINT_URL, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-webhook-secret': WEBHOOK_SECRET },
      payload: JSON.stringify({ rows: pendentes }),
      muteHttpExceptions: true,
    });

    const json = JSON.parse(res.getContentText() || '{}');
    (json.results || []).forEach(r => {
      if (!r.rowNumber) return;
      const carimbo = r.status === 'success' ? 'OK' : r.status === 'duplicate' ? 'DUPLICADO' : 'ERRO: ' + (r.message || '');
      sh.getRange(r.rowNumber, colStatus + 1).setValue(carimbo);
    });
  } finally {
    lock.releaseLock();
  }
}`;
  }, [data?.secrets.sheetsIngestSecret, sheetsEndpointUrl]);

  const handleSyncNow = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true }),
      });
      const json = await res.json();
      notify(json.ok ? `Sync concluído: ${json.totalLeads ?? ''} leads` : `Erro: ${json.error}`);
      await loadAll();
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveMapping = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMap(true);
    try {
      const res = await fetch('/api/ingest/sheets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pipeline_id: pipelineId,
          stage_id: stageId || null,
          column_map: columnMap,
          dedupe_by: dedupeBy,
          create_business: createBusiness,
        }),
      });
      if (res.ok) notify('Configuração do Google Sheets salva com sucesso!');
      else notify('Erro ao salvar configuração.');
    } finally {
      setSavingMap(false);
    }
  };

  const handleRetry = async (logId: number) => {
    setRetryingId(logId);
    try {
      const res = await fetch('/api/ingest/sheets/retry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logId }),
      });
      const json = await res.json();
      notify(json.ok ? 'Linha reenviada com sucesso!' : `Falha ao reenviar: ${json.result?.message || json.error}`);
      await loadAll();
    } finally {
      setRetryingId(null);
    }
  };

  const sync = data?.syncState;

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060B1A]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-9 w-9" />
            <div>
              <h1 className="font-display text-lg font-bold text-white">Central de Integrações</h1>
              <p className="text-xs text-[#8FA3CF]">Tempo Real DataCrazy &amp; Google Sheets → DataCrazy</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-slate-100 hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Painel
            </Link>
            <Link
              href="/tv"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B68E8] px-3.5 py-2 text-xs font-bold text-white hover:brightness-110"
            >
              <Tv className="h-3.5 w-3.5" /> Modo TV
            </Link>
          </div>
        </div>
      </header>

      {toast && (
        <div className="mx-auto mt-4 max-w-6xl px-5">
          <div className="rounded-xl border border-[#2EE59D]/35 bg-[#0D2B24]/90 px-4 py-2.5 text-xs font-medium text-[#2EE59D]">
            {toast}
          </div>
        </div>
      )}

      <main className="mx-auto mt-6 max-w-6xl space-y-6 px-5">
        {/* BLOCO 1: TEMPO REAL DATACRAZY */}
        <section className="glass-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2EE59D]/15 text-[#2EE59D]">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  1. Atualização em Tempo Real (DataCrazy → TV)
                </h2>
                <p className="text-xs text-[#8FA3CF]">
                  Qualquer alteração no DataCrazy dispara este webhook, atualiza o Supabase em ~300ms e reflete na TV instantaneamente.
                </p>
              </div>
            </div>
            <button
              onClick={handleSyncNow}
              disabled={syncing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2B68E8] px-4 py-2 text-xs font-bold text-white hover:brightness-110 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Sincronizando…' : 'Sincronizar Tudo Agora'}
            </button>
          </div>

          {/* Métricas de saúde */}
          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-[#060B1A]/70 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#8FA3CF]">Último Sync Completo</div>
              <div className="mt-1 font-mono text-sm font-semibold text-white">
                {formatDateTimeSP(sync?.last_full_sync_at)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {sync?.total_leads ?? 0} leads · {sync?.last_duration_ms ? `${(sync.last_duration_ms / 1000).toFixed(1)}s` : '—'}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#060B1A]/70 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#8FA3CF]">Último Webhook</div>
              <div className="mt-1 font-mono text-sm font-semibold text-[#2EE59D]">
                {formatDateTimeSP(sync?.last_webhook_at)}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-slate-400">
                {sync?.last_event_summary || 'Aguardando eventos'}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#060B1A]/70 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#8FA3CF]">Rate Limit DataCrazy</div>
              <div className="mt-1 font-mono text-sm font-semibold text-[#5B9BFF]">
                {sync?.rate_limit_remaining != null ? `${sync.rate_limit_remaining} / 60 req/min` : '60 req/min'}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">Sync otimizado (~13 reqs)</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#060B1A]/70 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#8FA3CF]">Status</div>
              <div className="mt-1 font-mono text-sm font-semibold text-white">{sync?.status || 'idle'}</div>
              {sync?.last_error && (
                <div className="mt-0.5 truncate text-[11px] text-[#FF8585]" title={sync.last_error}>
                  {sync.last_error}
                </div>
              )}
            </div>
          </div>

          {/* URL do Webhook DataCrazy */}
          <div className="mt-5 rounded-xl border border-[#2EE59D]/25 bg-[#060B1A]/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#2EE59D]">
                URL do Webhook de Saída (configure na Automação do DataCrazy):
              </span>
              <button
                onClick={() => copyText('dc-webhook', datacrazyWebhookUrl)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20"
              >
                {copiedKey === 'dc-webhook' ? <Check className="h-3.5 w-3.5 text-[#2EE59D]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === 'dc-webhook' ? 'Copiado!' : 'Copiar URL'}
              </button>
            </div>
            <code className="mt-2 block break-all rounded-lg bg-black/40 p-2.5 font-mono text-xs text-slate-200">
              POST {datacrazyWebhookUrl}
            </code>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs text-[#8FA3CF]">
              <li>No DataCrazy, abra <strong>Automações</strong> e crie uma automação para a pipeline <strong>Status</strong>.</li>
              <li>Adicione gatilhos: <em>Negócio criado</em>, <em>Negócio movido de etapa</em> e <em>Campo adicional atualizado</em>.</li>
              <li>Adicione a ação <strong>Requisição HTTP / Webhook (POST)</strong> apontando para a URL acima, enviando JSON com <code className="text-slate-200">{`{"leadId": "{{lead.id}}", "businessId": "{{business.id}}"}`}</code>.</li>
              <li>Pronto! Cada alteração no CRM atualiza a TV em <strong>~1 segundo</strong> sem polling pesado.</li>
            </ol>
          </div>

          {/* Últimos eventos de webhook */}
          {data?.webhookEvents && data.webhookEvents.length > 0 && (
            <div className="mt-4">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">
                Últimos eventos recebidos ({data.webhookEvents.length})
              </h3>
              <div className="max-h-48 overflow-y-auto rounded-xl border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] text-[#8FA3CF]">
                    <tr>
                      <th className="px-3 py-2">Hora</th>
                      <th className="px-3 py-2">Evento</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Detalhes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {data.webhookEvents.slice(0, 12).map((ev) => (
                      <tr key={ev.id}>
                        <td className="px-3 py-1.5 font-mono text-slate-400">{formatDateTimeSP(ev.created_at)}</td>
                        <td className="px-3 py-1.5 text-slate-200">{ev.event_type}</td>
                        <td className="px-3 py-1.5 font-mono text-[#2EE59D]">{ev.status}</td>
                        <td className="px-3 py-1.5 text-slate-300">{ev.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* BLOCO 2: GOOGLE SHEETS -> DATACRAZY */}
        <section className="glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A78BFA]/15 text-[#A78BFA]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                2. Planilha Google Sheets → DataCrazy (Push Econômico)
              </h2>
              <p className="text-xs text-[#8FA3CF]">
                Zero polling desperdiçado: um micro-script na planilha envia apenas linhas novas para nossa API, com deduplicação e logs.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveMapping} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="flex flex-col gap-1 text-xs text-[#8FA3CF]">
                <span>Pipeline de Destino</span>
                <select
                  value={pipelineId}
                  onChange={(e) => {
                    setPipelineId(e.target.value);
                    setStageId('');
                  }}
                  className="rounded-xl border border-white/10 bg-[#060B1A] px-3 py-2 text-xs text-white"
                >
                  {(meta?.pipelines || [{ id: pipelineId, name: 'Status' }]).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs text-[#8FA3CF]">
                <span>Etapa Inicial do Negócio</span>
                <select
                  value={stageId}
                  onChange={(e) => setStageId(e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#060B1A] px-3 py-2 text-xs text-white"
                >
                  <option value="">Não criar negócio / Selecionar etapa</option>
                  {(meta?.stages || []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs text-[#8FA3CF]">
                <span>Evitar duplicidade por</span>
                <select
                  value={dedupeBy}
                  onChange={(e) => setDedupeBy(e.target.value as 'phone' | 'row')}
                  className="rounded-xl border border-white/10 bg-[#060B1A] px-3 py-2 text-xs text-white"
                >
                  <option value="phone">Telefone normalizado (+55)</option>
                  <option value="row">Conteúdo da linha</option>
                </select>
              </label>

              <label className="flex items-center gap-2 pt-5 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={createBusiness}
                  onChange={(e) => setCreateBusiness(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#2B68E8]"
                />
                <span>Criar negócio na pipeline selecionada</span>
              </label>
            </div>

            {/* Mapeamento de colunas */}
            <div className="rounded-xl border border-white/10 bg-[#060B1A]/60 p-4">
              <div className="mb-3 text-xs font-semibold text-white">
                Mapeamento: Campo no DataCrazy ← Nome exato da coluna na Planilha
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(columnMap).map(([dcKey, sheetCol]) => (
                  <label key={dcKey} className="flex flex-col gap-1 text-xs text-[#8FA3CF]">
                    <span className="font-mono text-slate-300">{dcKey}</span>
                    <input
                      value={sheetCol}
                      onChange={(e) =>
                        setColumnMap((prev) => ({ ...prev, [dcKey]: e.target.value }))
                      }
                      className="rounded-lg border border-white/10 bg-[#0D152C] px-2.5 py-1.5 text-xs text-white"
                    />
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingMap}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2EE59D]/20 px-4 py-2 text-xs font-bold text-[#2EE59D] ring-1 ring-[#2EE59D]/40 hover:bg-[#2EE59D]/30"
            >
              <Save className="h-3.5 w-3.5" />
              {savingMap ? 'Salvando…' : 'Salvar Mapeamento'}
            </button>
          </form>

          {/* Snippet Apps Script */}
          <div className="mt-6 rounded-xl border border-white/10 bg-[#060B1A]/85 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#A78BFA]">
                Micro-script Google Apps Script (cole em Extensões → Apps Script na sua planilha):
              </span>
              <button
                onClick={() => copyText('apps-script', appsScriptSnippet)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20"
              >
                {copiedKey === 'apps-script' ? <Check className="h-3.5 w-3.5 text-[#2EE59D]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === 'apps-script' ? 'Copiado!' : 'Copiar Script'}
              </button>
            </div>
            <pre className="max-h-72 overflow-auto rounded-lg bg-black/50 p-3 font-mono text-[11px] leading-relaxed text-slate-300">
              {appsScriptSnippet}
            </pre>
          </div>

          {/* Logs de ingestão */}
          <div className="mt-6">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#8FA3CF]">
              Histórico de Envios da Planilha ({data?.logs.length ?? 0})
            </h3>
            {!data?.logs.length ? (
              <p className="rounded-xl border border-white/10 bg-[#060B1A]/50 py-6 text-center text-xs text-slate-400">
                Nenhuma linha recebida ainda. Assim que o micro-script disparar, os envios aparecerão aqui.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] text-[#8FA3CF]">
                    <tr>
                      <th className="px-3 py-2">Hora</th>
                      <th className="px-3 py-2">Linha</th>
                      <th className="px-3 py-2">Lead</th>
                      <th className="px-3 py-2">Telefone</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Detalhe</th>
                      <th className="px-3 py-2 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {data.logs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-3 py-2 font-mono text-slate-400">{formatDateTimeSP(log.created_at)}</td>
                        <td className="px-3 py-2 font-mono text-slate-300">{log.row_number ?? '—'}</td>
                        <td className="px-3 py-2 font-medium text-white">{log.lead_name || '—'}</td>
                        <td className="px-3 py-2 font-mono text-slate-300">{log.phone || '—'}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                              log.status === 'success' || log.status === 'retried_ok'
                                ? 'bg-[#2EE59D]/15 text-[#2EE59D]'
                                : log.status === 'duplicate'
                                  ? 'bg-amber-400/15 text-amber-300'
                                  : 'bg-[#FF6B6B]/15 text-[#FF8585]'
                            }`}
                          >
                            {log.status}
                          </span>
                        </td>
                        <td className="max-w-[260px] truncate px-3 py-2 text-slate-400" title={log.error_message || ''}>
                          {log.error_message || (log.datacrazy_lead_id ? `Lead ID: ${log.datacrazy_lead_id}` : 'OK')}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {log.status === 'error' && (
                            <button
                              onClick={() => handleRetry(log.id)}
                              disabled={retryingId === log.id}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#2B68E8]/25 px-2.5 py-1 text-[11px] font-semibold text-[#9EC2FF] hover:bg-[#2B68E8]/40"
                            >
                              <RotateCcw className="h-3 w-3" /> Reenviar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
