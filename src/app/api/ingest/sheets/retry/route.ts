import { NextResponse } from 'next/server';
import { processSingleSheetRow } from '@/lib/sheets-ingest';
import { createServerReadClient, rpcUpdateSheetIngestLog } from '@/lib/supabase-server';
import type { SheetMapping } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { logId } = (await request.json()) as { logId: number };
    if (!logId) {
      return NextResponse.json({ error: 'logId obrigatório' }, { status: 400 });
    }

    const sb = createServerReadClient();
    const [logRes, mappingRes] = await Promise.all([
      sb.from('sheet_ingest_logs').select('*').eq('id', logId).maybeSingle(),
      sb.from('sheet_mappings').select('*').eq('id', 'default').maybeSingle(),
    ]);

    if (!logRes.data) {
      return NextResponse.json({ error: 'Log não encontrado' }, { status: 404 });
    }

    const mapping = mappingRes.data as SheetMapping;
    const result = await processSingleSheetRow(
      {
        rowNumber: logRes.data.row_number,
        data: (logRes.data.payload || {}) as Record<string, unknown>,
      },
      mapping,
      { skipDedupe: true }
    );

    if (result.status === 'success') {
      await rpcUpdateSheetIngestLog({
        id: logId,
        dc_lead_id: result.leadId || null,
        dc_business_id: result.businessId || null,
        status: 'retried_ok',
        error: null,
      }).catch(() => {});
    }

    return NextResponse.json({ ok: result.status === 'success', result });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
