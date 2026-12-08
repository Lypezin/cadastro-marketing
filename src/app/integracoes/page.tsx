'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  FileSpreadsheet,
  RefreshCw,
  RotateCcw,
  Save,
  Tv,
  Zap,
} from 'lucide-react';
import { BrandAmbientBackground } from '@/components/ui/BrandAmbientBackground';
import { EntregoLogo } from '@/components/ui/EntregoLogo';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { SyncTelemetryControl } from '@/components/ui/SyncTelemetryControl';
import type { TvBgPattern } from '@/lib/tv-config';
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
  const [bgPattern, setBgPattern] = useState<TvBgPattern>('clean');
  const [bgIntensity, setBgIntensity] = useState<'highlight' | 'subtle' | 'off'>('subtle');
  const [bgAccent, setBgAccent] = useState<string>('#0A66FF');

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
    fetch('/api/tv-config', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.config) {
          if (j.config.bgPattern) setBgPattern(j.config.bgPattern);
          if (j.config.ambientIntensity) setBgIntensity(j.config.ambientIntensity);
          if (j.config.primaryColor) setBgAccent(j.config.primaryColor);
        }
      })
      .catch(() => {});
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
 * Micro-script Push: Google Sheets -> EntreGO Marketing -> DataCrazy
 * Envia APENAS linhas novas (sem carimbo em Status_DataCrazy).
 * Configure um gatilho em Extensões > Apps Script > Acionadores:
 *   - Função: enviarNovasLinhasParaDataCrazy
 *   - Evento: Ao alterar (onChange) OU Ao enviar formulário (onFormSubmit) OU a cada 5 min.
 */
const ENDPOINT_URL = '${sheetsEndpointUrl}';
const WEBHOOK_SECRET = '${secret}';
const ABA_NOME = '';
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
      if (statusAtual) continue;
      const obj = {};
      cab.forEach((col, idx) => { if (col && col !== COLUNA_STATUS) obj[col] = dados[i][idx]; });
      if (!Object.values(obj).some(v => String(v || '').trim() !== '')) continue;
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
        body: JSON.stringify({ force: true, mode: 'incremental' }),
      });
      const json = await res.json();
      notify(
        json.ok
          ? `Sync concluído: ${json.updatedLeads ?? json.totalLeads ?? ''} leads em ${((json.durationMs || 0) / 1000).toFixed(1)}s`
          : `Erro: ${json.error}`
      );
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
      if (res.ok) notify('Mapeamento salvo.');
      else notify('Erro ao salvar mapeamento.');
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
      notify(json.ok ? 'Linha reenviada com sucesso.' : `Falha: ${json.result?.message || json.error}`);
      await loadAll();
    } finally {
      setRetryingId(null);
    }
  };

  const sync = data?.syncState;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09090B] pb-16">
      <BrandAmbientBackground
        variant="admin"
        hasSidebar={false}
        pattern={bgPattern}
        intensity={bgIntensity}
        accentColor={bgAccent}
      />

      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#09090B]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-4">
            <EntregoLogo variant="full" className="h-6" />
            <div className="h-5 w-px bg-white/[0.1]" />
            <div>
              <h1 className="text-sm font-semibold text-white">Central de Integrações</h1>
              <p className="text-[11px] text-zinc-500">Tempo Real DataCrazy · Google Sheets → DataCrazy</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-white/[0.16]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-zinc-400" /> Painel
            </Link>
            <a
              href="/tv"
              className="group inline-flex items-center gap-2 rounded-lg bg-[#0A66FF] py-1.5 pl-3 pr-1.5 text-xs font-semibold text-white transition-all hover:brightness-110"
            >
              <Tv className="h-3.5 w-3.5" />
              <span>Modo TV</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/15 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-3 w-3" />
              </span>
            </a>
          </div>
        </div>
      </header>

      {toast && (
        <div className="relative z-10 mx-auto mt-4 max-w-6xl px-5">
          <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-[#111114] px-3.5 py-2 text-xs text-emerald-400">
            <Check className="h-3.5 w-3.5" /> {toast}
          </div>
        </div>
      )}

      <main className="relative z-10 mx-auto mt-6 max-w-6xl space-y-6 px-5">
        {/* BLOCO 1: TEMPO REAL DATACRAZY */}
        <SpotlightCard bezel className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#0A66FF]">
                <Zap className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-base font-semibold text-white">
                    1. Atualização em Tempo Real (DataCrazy → TV)
                  </h2>
                  <SyncTelemetryControl
                    variant="inline"
                    connected={true}
                    syncing={syncing || sync?.in_progress}
                    lastSyncIso={sync?.last_full_sync_at}
                    lastWebhookIso={sync?.last_webhook_at}
                  />
                </div>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Alterações no DataCrazy disparam o webhook, atualizam o banco em ~300ms e refletem na TV via Realtime.
                </p>
              </div>
            </div>
            <button
              onClick={handleSyncNow}
              disabled={syncing}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0A66FF] px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-40"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Sincronizando…' : 'Sincronizar Agora'}
            </button>
          </div>

          <div className="mt-5 grid divide-y divide-white/[0.07] overflow-hidden rounded-lg border border-white/[0.07] bg-[#0D0D10] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Último Sync Completo</div>
              <div className="mt-1 font-mono text-sm font-medium text-white">
                {formatDateTimeSP(sync?.last_full_sync_at)}
              </div>
              <div className="mt-0.5 text-[11px] text-zinc-500">
                {sync?.total_leads ?? 0} leads · {sync?.last_duration_ms ? `${(sync.last_duration_ms / 1000).toFixed(1)}s` : '—'}
              </div>
            </div>
            <div className="p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Último Webhook</div>
              <div className="mt-1 font-mono text-sm font-medium text-emerald-400">
                {formatDateTimeSP(sync?.last_webhook_at)}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-zinc-500">
                {sync?.last_event_summary || 'Aguardando eventos'}
              </div>
            </div>
            <div className="p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Rate Limit DataCrazy</div>
              <div className="mt-1 font-mono text-sm font-medium text-white">
                {sync?.rate_limit_remaining != null ? `${sync.rate_limit_remaining} / 60` : '60 req/min'}
              </div>
              <div className="mt-0.5 text-[11px] text-zinc-500">Sync otimizado (~13 reqs)</div>
            </div>
            <div className="p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Status</div>
              <div className="mt-1 font-mono text-sm font-medium text-white">{sync?.status || 'idle'}</div>
              {sync?.last_error && (
                <div className="mt-0.5 truncate text-[11px] text-red-400" title={sync.last_error}>
                  {sync.last_error}
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-white/[0.08] bg-[#0B0B0E] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-300">
                URL do Webhook de Saída (configure na Automação do DataCrazy)
              </span>
              <button
                onClick={() => copyText('dc-webhook', datacrazyWebhookUrl)}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-white hover:bg-white/[0.09]"
              >
                {copiedKey === 'dc-webhook' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-zinc-400" />}
                {copiedKey === 'dc-webhook' ? 'Copiado' : 'Copiar URL'}
              </button>
            </div>
            <code className="mt-2 block break-all rounded-md border border-white/[0.06] bg-[#09090B] p-2.5 font-mono text-xs text-zinc-300">
              POST {datacrazyWebhookUrl}
            </code>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs text-zinc-500">
              <li>No DataCrazy, abra <strong className="text-zinc-300">Automações</strong> e crie um fluxo para a pipeline <strong className="text-zinc-300">Status</strong>.</li>
              <li>Gatilhos: <em>Negócio criado</em>, <em>Negócio movido de etapa</em> e <em>Campo adicional atualizado</em>.</li>
              <li>Ação: <strong className="text-zinc-300">Requisição HTTP / Webhook (POST)</strong> para a URL acima com JSON <code className="text-zinc-300">{`{"leadId": "{{lead.id}}", "businessId": "{{business.id}}"}`}</code>.</li>
            </ol>
          </div>

          {data?.webhookEvents && data.webhookEvents.length > 0 && (
            <div className="mt-4">
              <h3 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Últimos eventos ({data.webhookEvents.length})
              </h3>
              <div className="max-h-44 overflow-y-auto rounded-lg border border-white/[0.07]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.03] font-mono text-[11px] text-zinc-500">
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
                        <td className="px-3 py-1.5 font-mono text-zinc-500">{formatDateTimeSP(ev.created_at)}</td>
                        <td className="px-3 py-1.5 text-zinc-300">{ev.event_type}</td>
                        <td className="px-3 py-1.5 font-mono text-emerald-400">{ev.status}</td>
                        <td className="px-3 py-1.5 text-zinc-400">{ev.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </SpotlightCard>

        {/* BLOCO 2: GOOGLE SHEETS -> DATACRAZY */}
        <SpotlightCard bezel className="p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-emerald-400">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                2. Google Sheets → DataCrazy (Push Econômico)
              </h2>
              <p className="text-xs text-zinc-500">
                Envia apenas linhas novas da planilha para a API com deduplicação por telefone e histórico completo.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveMapping} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="flex flex-col gap-1 text-xs text-zinc-400">
                <span>Pipeline de Destino</span>
                <select
                  value={pipelineId}
                  onChange={(e) => { setPipelineId(e.target.value); setStageId(''); }}
                  className="rounded-lg border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs text-white"
                >
                  {(meta?.pipelines || [{ id: pipelineId, name: 'Status' }]).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs text-zinc-400">
                <span>Etapa Inicial</span>
                <select
                  value={stageId}
                  onChange={(e) => setStageId(e.target.value)}
                  className="rounded-lg border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs text-white"
                >
                  <option value="">Selecionar etapa…</option>
                  {(meta?.stages || []).map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs text-zinc-400">
                <span>Deduplicação</span>
                <select
                  value={dedupeBy}
                  onChange={(e) => setDedupeBy(e.target.value as 'phone' | 'row')}
                  className="rounded-lg border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs text-white"
                >
                  <option value="phone">Telefone normalizado (+55)</option>
                  <option value="row">Conteúdo da linha</option>
                </select>
              </label>

              <label className="flex items-center gap-2 pt-5 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={createBusiness}
                  onChange={(e) => setCreateBusiness(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0A66FF]"
                />
                <span>Criar negócio na pipeline</span>
              </label>
            </div>

            <div className="rounded-lg border border-white/[0.07] bg-[#0D0D10] p-4">
              <div className="mb-3 text-xs font-medium text-zinc-300">
                Mapeamento: Campo no DataCrazy ← Coluna na Planilha
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(columnMap).map(([dcKey, sheetCol]) => (
                  <label key={dcKey} className="flex flex-col gap-1 text-xs text-zinc-500">
                    <span className="font-mono text-zinc-300">{dcKey}</span>
                    <input
                      value={sheetCol}
                      onChange={(e) => setColumnMap((prev) => ({ ...prev, [dcKey]: e.target.value }))}
                      className="rounded-md border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-xs text-white"
                    />
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingMap}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
            >
              <Save className="h-3.5 w-3.5 text-zinc-300" />
              {savingMap ? 'Salvando…' : 'Salvar Mapeamento'}
            </button>
          </form>

          <div className="mt-6 rounded-lg border border-white/[0.08] bg-[#0B0B0E] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-300">
                Micro-script Google Apps Script (cole em Extensões → Apps Script)
              </span>
              <button
                onClick={() => copyText('apps-script', appsScriptSnippet)}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-white hover:bg-white/[0.09]"
              >
                {copiedKey === 'apps-script' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-zinc-400" />}
                {copiedKey === 'apps-script' ? 'Copiado' : 'Copiar Script'}
              </button>
            </div>
            <pre className="max-h-72 overflow-auto rounded-md border border-white/[0.06] bg-[#09090B] p-3 font-mono text-[11px] leading-relaxed text-zinc-400">
              {appsScriptSnippet}
            </pre>
          </div>

          <div className="mt-6">
            <h3 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              Histórico de Envios ({data?.logs.length ?? 0})
            </h3>
            {!data?.logs.length ? (
              <p className="rounded-lg border border-white/[0.07] bg-[#0D0D10] py-6 text-center text-xs text-zinc-500">
                Nenhuma linha recebida ainda.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-white/[0.07]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.03] font-mono text-[11px] text-zinc-500">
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
                        <td className="px-3 py-2 font-mono text-zinc-500">{formatDateTimeSP(log.created_at)}</td>
                        <td className="px-3 py-2 font-mono text-zinc-400">{log.row_number ?? '—'}</td>
                        <td className="px-3 py-2 font-medium text-zinc-100">{log.lead_name || '—'}</td>
                        <td className="px-3 py-2 font-mono text-zinc-400">{log.phone || '—'}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[11px] ${
                              log.status === 'success' || log.status === 'retried_ok'
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : log.status === 'duplicate'
                                  ? 'bg-amber-500/10 text-amber-300'
                                  : 'bg-red-500/10 text-red-400'
                            }`}
                          >
                            {log.status}
                          </span>
                        </td>
                        <td className="max-w-[260px] truncate px-3 py-2 text-zinc-500" title={log.error_message || ''}>
                          {log.error_message || (log.datacrazy_lead_id ? `Lead ID: ${log.datacrazy_lead_id}` : 'OK')}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {log.status === 'error' && (
                            <button
                              onClick={() => handleRetry(log.id)}
                              disabled={retryingId === log.id}
                              className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-white/[0.05] px-2.5 py-1 text-[11px] text-white hover:bg-white/[0.1]"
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
        </SpotlightCard>
      </main>
    </div>
  );
}
