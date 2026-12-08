import { NextResponse } from 'next/server';
import { createServerReadClient, rpcSaveTvConfig } from '@/lib/supabase-server';
import { sanitizeTvConfig } from '@/lib/tv-config';

export async function GET() {
  try {
    const sb = createServerReadClient();
    const { data, error } = await sb
      .from('tv_layout_config')
      .select('config, updated_at')
      .eq('id', 'default')
      .maybeSingle();

    if (error) throw new Error(error.message);

    return NextResponse.json(
      {
        config: sanitizeTvConfig(data?.config),
        updatedAt: data?.updated_at || null,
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

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const clean = sanitizeTvConfig(body?.config ?? body);
    await rpcSaveTvConfig(clean);

    // Broadcast instantâneo (<80ms) para todas as TVs conectadas (além do postgres_changes)
    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (sbUrl && sbKey) {
      try {
        await fetch(`${sbUrl.replace(/\/+$/, '')}/realtime/v1/api/broadcast`, {
          method: 'POST',
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sbKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages: [
              {
                topic: 'tv-smart-es5',
                event: 'tv_config',
                payload: { config: clean, ts: Date.now() },
              },
            ],
          }),
          signal: AbortSignal.timeout(2500),
        });
      } catch {
        // fallback silencioso: postgres_changes e PostgREST watcher cobrem automaticamente
      }
    }

    return NextResponse.json(
      { ok: true, config: clean },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
          Pragma: 'no-cache',
        },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
