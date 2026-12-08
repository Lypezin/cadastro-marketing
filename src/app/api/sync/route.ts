import { NextResponse } from 'next/server';
import { PIPELINE_STATUS_ID } from '@/lib/constants';
import { fetchPipelineStatusFull } from '@/lib/datacrazy';
import { mapRawToPipelineLeads } from '@/lib/domain';
import {
  rpcFailSync,
  rpcFinalizeSync,
  rpcTryAcquireSyncLock,
  rpcUpsertLeadsInBatches,
} from '@/lib/supabase-server';

export const maxDuration = 60;

async function runSync(options: { force: boolean; cooldownSec: number }) {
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
    const raw = await fetchPipelineStatusFull();
    const mappedLeads = mapRawToPipelineLeads(raw.stages, raw.businesses, raw.leadsMap);

    await rpcUpsertLeadsInBatches(mappedLeads, 500);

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
  return runSync({ force, cooldownSec: 120 });
}

export async function POST(request: Request) {
  let body: { force?: boolean; cooldownSec?: number } = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  return runSync({
    force: Boolean(body.force),
    cooldownSec: typeof body.cooldownSec === 'number' ? body.cooldownSec : 120,
  });
}
