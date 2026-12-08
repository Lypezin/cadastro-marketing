import { NextResponse } from 'next/server';
import { z } from 'zod';
import { processSingleSheetRow, type SheetRowInput } from '@/lib/sheets-ingest';
import { createServerReadClient, rpcSaveSheetMapping } from '@/lib/supabase-server';
import type { SheetMapping } from '@/lib/types';

export const maxDuration = 60;

export async function GET() {
  try {
    const sb = createServerReadClient();
    const [mappingRes, logsRes, webhooksRes, syncRes] = await Promise.all([
      sb.from('sheet_mappings').select('*').eq('id', 'default').maybeSingle(),
      sb
        .from('sheet_ingest_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100),
      sb
        .from('webhook_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(40),
      sb.from('sync_state').select('*').eq('id', 'main').maybeSingle(),
    ]);

    return NextResponse.json(
      {
        mapping: mappingRes.data as SheetMapping | null,
        logs: logsRes.data || [],
        webhookEvents: webhooksRes.data || [],
        syncState: syncRes.data || null,
        secrets: {
          datacrazyWebhookSecret: process.env.DATACRAZY_WEBHOOK_SECRET || '',
          sheetsIngestSecret: process.env.SHEETS_INGEST_SECRET || '',
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
          Pragma: 'no-cache',
        },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

const MappingSchema = z.object({
  pipeline_id: z.string().min(1),
  stage_id: z.string().nullable(),
  column_map: z.record(z.string(), z.string()),
  dedupe_by: z.enum(['phone', 'row']),
  create_business: z.boolean(),
});

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const parsed = MappingSchema.parse(body);
    await rpcSaveSheetMapping(parsed);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const expectedSecret = process.env.SHEETS_INGEST_SECRET || '';
  const providedSecret =
    request.headers.get('x-webhook-secret') || searchParams.get('secret') || '';

  if (expectedSecret && providedSecret !== expectedSecret) {
    return NextResponse.json({ error: 'Invalid sheets secret' }, { status: 401 });
  }

  try {
    const body = await request.json();
    let rows: SheetRowInput[] = [];

    if (Array.isArray(body?.rows)) {
      rows = body.rows.slice(0, 25);
    } else if (body && typeof body === 'object') {
      rows = [{ rowNumber: body.rowNumber ?? null, data: body.data || body }];
    }

    if (!rows.length) {
      return NextResponse.json({ ok: true, results: [] });
    }

    const sb = createServerReadClient();
    const { data: mappingData } = await sb
      .from('sheet_mappings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    const mapping: SheetMapping = (mappingData as SheetMapping) || {
      id: 'default',
      pipeline_id: process.env.DATACRAZY_PIPELINE_STATUS_ID || '7fee98d6-7ee1-4bf3-a974-9ba9c73a661f',
      stage_id: null,
      column_map: { name: 'Nome', phone: 'Telefone', email: 'Email' },
      dedupe_by: 'phone',
      create_business: true,
    };

    const results = [];
    for (const row of rows) {
      const res = await processSingleSheetRow(row, mapping);
      results.push(res);
    }

    return NextResponse.json({ ok: true, results });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
