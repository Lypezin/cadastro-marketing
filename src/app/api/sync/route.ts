import { NextResponse } from 'next/server';
import { PIPELINE_STATUS_ID } from '@/lib/constants';
import { fetchPipelineStatusFull, fetchPipelineStatusIncremental } from '@/lib/datacrazy';
import { mapRawToPipelineLeads } from '@/lib/domain';
import {
  createServerReadClient,
  rpcFailSync,
  rpcFinalizeIncrementalSync,
  rpcFinalizeSync,
  rpcTryAcquireSyncLock,
  rpcUpsertLeadsInBatches,
} from '@/lib/supabase-server';

export const maxDuration = 60;

async function runSync(options: {
  force: boolean;
  cooldownSec: number;
  mode: 'incremental' | 'full' | 'auto';
}) {
  const lock = await rpcTryAcquireSyncLock(options.cooldownSec, options.force);
  if (!lock.acquired) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      reason: lock.reason || 'locked',
    });
  }

  const startedAt = Date.now();
  try {
    // Em modo 'auto', faz full apenas se o banco estiver vazio; caso contrário, incremental (~2s)
    let effectiveMode: 'incremental' | 'full' =
      options.mode === 'full' ? 'full' : 'incremental';

    if (options.mode === 'auto') {
      const sb = createServerReadClient();
      const { count } = await sb
        .from('pipeline_leads')
        .select('lead_id', { count: 'exact', head: true });
      if (!count || count < 100) {
        effectiveMode = 'full';
      }
    }

    if (effectiveMode === 'incremental') {
      const raw = await fetchPipelineStatusIncremental(200);
      const mappedLeads = mapRawToPipelineLeads(raw.stages, raw.businesses, raw.leadsMap);

      if (mappedLeads.length > 0) {
        await rpcUpsertLeadsInBatches(mappedLeads, 500);
      }

      const stagesPayload = raw.stages.map((s) => ({
        id: s.id,
        pipeline_id: PIPELINE_STATUS_ID,
        name: s.name,
        stage_index: s.index,
      }));

      const durationMs = Date.now() - startedAt;
      const finalized = await rpcFinalizeIncrementalSync(stagesPayload, {
        summary: `Sync rápido: ${mappedLeads.length} recentes atualizados em ${(durationMs / 1000).toFixed(1)}s`,
        total_businesses: raw.totalBusinesses,
        duration_ms: durationMs,
        rate_limit_remaining: raw.rateLimitRemaining,
      });

      return NextResponse.json({
        ok: true,
        skipped: false,
        mode: 'incremental',
        updatedLeads: mappedLeads.length,
        totalBusinesses: raw.totalBusinesses,
        totalLeads: finalized.total_leads,
        durationMs,
        rateLimitRemaining: raw.rateLimitRemaining,
        version: finalized.version,
      });
    }

    // Modo completo (cron matinal ou carga completa)
    const raw = await fetchPipelineStatusFull();
    const mappedLeads = mapRawToPipelineLeads(raw.stages, raw.businesses, raw.leadsMap);

    await rpcUpsertLeadsInBatches(mappedLeads, 800);

    const stagesPayload = raw.stages.map((s) => ({
      id: s.id,
      pipeline_id: PIPELINE_STATUS_ID,
      name: s.name,
      stage_index: s.index,
    }));

    const durationMs = Date.now() - startedAt;
    const finalized = await rpcFinalizeSync(
      stagesPayload,
      mappedLeads.map((l) => l.lead_id),
      {
        summary: `Sync completo: ${mappedLeads.length} leads (${raw.businesses.length} negócios) em ${(durationMs / 1000).toFixed(1)}s`,
        total_businesses: raw.businesses.length,
        total_leads: mappedLeads.length,
        duration_ms: durationMs,
        rate_limit_remaining: raw.rateLimitRemaining,
      }
    );

    return NextResponse.json({
      ok: true,
      skipped: false,
      mode: 'full',
      totalBusinesses: raw.businesses.length,
      totalLeads: mappedLeads.length,
      deletedOrphans: finalized.deleted,
      durationMs,
      rateLimitRemaining: raw.rateLimitRemaining,
      version: finalized.version,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await rpcFailSync(message).catch(() => {});
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const authHeader = request.headers.get('authorization') || '';
  const secretQuery = searchParams.get('secret') || '';
  const cronSecret = process.env.CRON_SECRET || '';

  const isAuthorized =
    !cronSecret ||
    authHeader === `Bearer ${cronSecret}` ||
    secretQuery === cronSecret;

  if (!isAuthorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const force = searchParams.get('force') === 'true';
  const modeParam = searchParams.get('mode');
  const mode =
    modeParam === 'full' ? 'full' : modeParam === 'incremental' ? 'incremental' : 'full';
  return runSync({ force, cooldownSec: 90, mode });
}

export async function POST(request: Request) {
  let body: { force?: boolean; cooldownSec?: number; mode?: 'incremental' | 'full' | 'auto' } = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  return runSync({
    force: Boolean(body.force),
    cooldownSec: typeof body.cooldownSec === 'number' ? body.cooldownSec : 90,
    mode: body.mode === 'full' ? 'full' : body.mode === 'incremental' ? 'incremental' : 'auto',
  });
}
