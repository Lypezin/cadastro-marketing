import { NextResponse } from 'next/server';
import { buildDashboardPayload } from '@/lib/dashboard-service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('mode') === 'tv' ? 'tv' : 'full';
    const refDate = searchParams.get('date') || undefined;
    const monthKey = searchParams.get('month') || undefined;
    const useDt1 = searchParams.get('useDt1') === 'true';
    const ifoodDays = Number(searchParams.get('ifoodDays') || 14);

    const payload = await buildDashboardPayload({
      mode,
      refDate,
      monthKey,
      useDt1,
      ifoodDays,
    });

    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        Pragma: 'no-cache',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
