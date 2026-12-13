import { NextResponse } from 'next/server';
import { getSiteSettings, updateSiteSettings } from '@/lib/articles-repo';
import { isAdminAuthenticated } from '@/lib/auth';
import type { SiteSettings } from '@/types/news';

export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<SiteSettings>;
    const updated = await updateSiteSettings(body);
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 400 });
  }
}
