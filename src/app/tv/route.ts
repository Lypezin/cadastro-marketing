import { buildDashboardPayload } from '@/lib/dashboard-service';
import { renderSmartTvHtml } from '@/lib/tv-html';
import type { DashboardTVPayload } from '@/lib/types';

export async function GET() {
  let initialData: DashboardTVPayload | null = null;
  let initialError: string | null = null;

  try {
    initialData = (await buildDashboardPayload({ mode: 'tv' })) as DashboardTVPayload;
  } catch (err) {
    initialError = err instanceof Error ? err.message : String(err);
  }

  const html = renderSmartTvHtml({
    initialData,
    initialError,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  });

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      Pragma: 'no-cache',
    },
  });
}
