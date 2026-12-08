import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { PipelineLead, PipelineStage } from './types';
import type { TvConfig } from './tv-config';

function getServerSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Variáveis do Supabase não configuradas.');
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getInternalSecret(): string {
  const s = process.env.APP_INTERNAL_SECRET;
  if (!s) throw new Error('APP_INTERNAL_SECRET não configurada.');
  return s;
}

export function createServerReadClient(): SupabaseClient {
  return getServerSupabase();
}

export async function fetchAllPipelineLeadsFromDB(): Promise<PipelineLead[]> {
  const sb = getServerSupabase();
  const pageSize = 1000;
  const all: PipelineLead[] = [];
  let from = 0;

  for (;;) {
    const { data, error } = await sb
      .from('pipeline_leads')
      .select('*')
      .order('ordem_etapa', { ascending: true })
      .order('lead_name', { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) throw new Error(`Supabase pipeline_leads: ${error.message}`);
    const rows = (data || []) as PipelineLead[];
    all.push(...rows);
    if (rows.length < pageSize) break;
    from += pageSize;
  }

  return all;
}

export async function rpcTryAcquireSyncLock(minCooldownSec = 120, force = false) {
  const sb = getServerSupabase();
  const { data, error } = await sb.rpc('rpc_try_acquire_sync_lock', {
    p_secret: getInternalSecret(),
    p_min_cooldown_sec: minCooldownSec,
    p_force: force,
  });
  if (error) throw new Error(`rpc_try_acquire_sync_lock: ${error.message}`);
  return data as { acquired: boolean; reason?: string };
}

export async function rpcUpsertLeadsInBatches(leads: PipelineLead[], batchSize = 800) {
  const sb = getServerSupabase();
  const secret = getInternalSecret();
  const batches: PipelineLead[][] = [];
  for (let i = 0; i < leads.length; i += batchSize) {
    batches.push(leads.slice(i, i + batchSize));
  }
  let total = 0;
  // Executa 2 lotes em paralelo para reduzir pela metade o tempo de gravação no Supabase
  for (let i = 0; i < batches.length; i += 2) {
    const pair = batches.slice(i, i + 2);
    const results = await Promise.all(
      pair.map(async (batch, idx) => {
        const { data, error } = await sb.rpc('rpc_upsert_leads_batch', {
          p_secret: secret,
          p_leads: batch,
        });
        if (error) throw new Error(`rpc_upsert_leads_batch (lote ${i + idx}): ${error.message}`);
        return Number(data || 0);
      })
    );
    for (const n of results) total += n;
  }
  return total;
}

export async function rpcFinalizeSync(
  stages: PipelineStage[],
  keepLeadIds: string[],
  stats: {
    summary: string;
    total_businesses: number;
    total_leads: number;
    duration_ms: number;
    rate_limit_remaining: number | null;
  }
) {
  const sb = getServerSupabase();
  const { data, error } = await sb.rpc('rpc_finalize_sync', {
    p_secret: getInternalSecret(),
    p_stages: stages,
    p_keep_lead_ids: keepLeadIds,
    p_stats: stats,
  });
  if (error) throw new Error(`rpc_finalize_sync: ${error.message}`);
  return data as { ok: boolean; deleted: number; version: number };
}

export async function rpcFinalizeIncrementalSync(
  stages: PipelineStage[],
  stats: {
    summary: string;
    total_businesses: number;
    duration_ms: number;
    rate_limit_remaining: number | null;
  }
) {
  const sb = getServerSupabase();
  const { data, error } = await sb.rpc('rpc_finalize_incremental_sync', {
    p_secret: getInternalSecret(),
    p_stages: stages,
    p_stats: stats,
  });
  if (error) throw new Error(`rpc_finalize_incremental_sync: ${error.message}`);
  return data as { ok: boolean; total_leads: number; version: number };
}

export async function rpcFailSync(errorMsg: string) {
  const sb = getServerSupabase();
  await sb.rpc('rpc_fail_sync', {
    p_secret: getInternalSecret(),
    p_error: errorMsg,
  });
}

export async function rpcUpsertSingleLead(
  lead: (PipelineLead & { _delete?: boolean }) | { lead_id: string; _delete: true } | null,
  event: {
    source: string;
    event_type: string;
    lead_id?: string | null;
    business_id?: string | null;
    status: string;
    message: string;
    payload?: unknown;
  }
) {
  const sb = getServerSupabase();
  const { data, error } = await sb.rpc('rpc_upsert_single_lead', {
    p_secret: getInternalSecret(),
    p_lead: lead,
    p_event: event,
  });
  if (error) throw new Error(`rpc_upsert_single_lead: ${error.message}`);
  return data as { ok: boolean; version: number };
}

export async function rpcLogWebhookEvent(event: {
  source: string;
  event_type: string;
  lead_id?: string | null;
  business_id?: string | null;
  status: string;
  message: string;
  payload?: unknown;
}) {
  const sb = getServerSupabase();
  await sb.rpc('rpc_log_webhook_event', {
    p_secret: getInternalSecret(),
    p_source: event.source,
    p_event_type: event.event_type,
    p_lead_id: event.lead_id ?? null,
    p_business_id: event.business_id ?? null,
    p_status: event.status,
    p_message: event.message,
    p_payload: event.payload ?? null,
  });
}

export async function rpcSaveDailyCost(refDate: string, custo: number) {
  const sb = getServerSupabase();
  const { error } = await sb.rpc('rpc_save_daily_cost', {
    p_secret: getInternalSecret(),
    p_date: refDate,
    p_custo: custo,
  });
  if (error) throw new Error(error.message);
}

export async function rpcSavePeriodCost(periodKey: string, custo: number) {
  const sb = getServerSupabase();
  const { error } = await sb.rpc('rpc_save_period_cost', {
    p_secret: getInternalSecret(),
    p_key: periodKey,
    p_custo: custo,
  });
  if (error) throw new Error(error.message);
}

export async function rpcSaveMonthlyGoal(
  monthKey: string,
  metaEnv: number,
  metaLib: number,
  metaRod: number,
  custo: number
) {
  const sb = getServerSupabase();
  const { error } = await sb.rpc('rpc_save_monthly_goal', {
    p_secret: getInternalSecret(),
    p_month: monthKey,
    p_env: metaEnv,
    p_lib: metaLib,
    p_rod: metaRod,
    p_custo: custo,
  });
  if (error) throw new Error(error.message);
}

export async function rpcSaveSheetMapping(params: {
  pipeline_id: string;
  stage_id: string | null;
  column_map: Record<string, string>;
  dedupe_by: string;
  create_business: boolean;
}) {
  const sb = getServerSupabase();
  const { error } = await sb.rpc('rpc_save_sheet_mapping', {
    p_secret: getInternalSecret(),
    p_pipeline_id: params.pipeline_id,
    p_stage_id: params.stage_id,
    p_column_map: params.column_map,
    p_dedupe_by: params.dedupe_by,
    p_create_business: params.create_business,
  });
  if (error) throw new Error(error.message);
}

export async function rpcLogSheetIngest(params: {
  dedupe_key: string;
  row_number: number | null;
  lead_name: string | null;
  phone: string | null;
  dc_lead_id: string | null;
  dc_business_id: string | null;
  status: string;
  error: string | null;
  payload: unknown;
}): Promise<number> {
  const sb = getServerSupabase();
  const { data, error } = await sb.rpc('rpc_log_sheet_ingest', {
    p_secret: getInternalSecret(),
    p_dedupe_key: params.dedupe_key,
    p_row_number: params.row_number,
    p_lead_name: params.lead_name,
    p_phone: params.phone,
    p_dc_lead_id: params.dc_lead_id,
    p_dc_business_id: params.dc_business_id,
    p_status: params.status,
    p_error: params.error,
    p_payload: params.payload,
  });
  if (error) throw new Error(error.message);
  return Number(data);
}

export async function rpcUpdateSheetIngestLog(params: {
  id: number;
  dc_lead_id: string | null;
  dc_business_id: string | null;
  status: string;
  error: string | null;
}) {
  const sb = getServerSupabase();
  const { error } = await sb.rpc('rpc_update_sheet_ingest_log', {
    p_secret: getInternalSecret(),
    p_id: params.id,
    p_dc_lead_id: params.dc_lead_id,
    p_dc_business_id: params.dc_business_id,
    p_status: params.status,
    p_error: params.error,
  });
  if (error) throw new Error(error.message);
}

export async function rpcSaveTvConfig(config: TvConfig) {
  const sb = getServerSupabase();
  const { error } = await sb.rpc('rpc_save_tv_config', {
    p_secret: getInternalSecret(),
    p_config: config,
  });
  if (error) throw new Error(error.message);
}
