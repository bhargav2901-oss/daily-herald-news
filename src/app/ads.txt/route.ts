import { NextResponse } from 'next/server';
import { getSiteSettings } from '@/lib/articles-repo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const settings = await getSiteSettings();
  return new NextResponse(settings.adsTxtContent || '', {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
