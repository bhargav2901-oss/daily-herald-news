import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';
import { getAnalyticsSummary, recordPageView } from '@/lib/articles-repo';
import { classifyTrafficSource, detectDeviceAndBrowser } from '@/lib/analytics-utils';
import { isAdminAuthenticated } from '@/lib/auth';

const VISITOR_COOKIE_NAME = 'herald_vid';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const summary = await getAnalyticsSummary();
  return NextResponse.json({ summary });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      path?: string;
      articleSlug?: string;
      articleTitle?: string;
      referrer?: string;
    };

    const rawPath = (body.path || '/').slice(0, 200);
    if (rawPath.startsWith('/admin') || rawPath.startsWith('/api')) {
      return NextResponse.json({ skipped: true });
    }

    const cookieStore = await cookies();
    let visitorId = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
    let needsCookie = false;
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      needsCookie = true;
    }

    const hdrs = await headers();
    const userAgent = hdrs.get('user-agent') || '';
    const host = hdrs.get('host') || '';
    const referer = body.referrer || hdrs.get('referer') || '';
    const country = hdrs.get('x-vercel-ip-country') || 'Local';
    const city = hdrs.get('x-vercel-ip-city')
      ? decodeURIComponent(hdrs.get('x-vercel-ip-city')!)
      : country === 'Local'
        ? 'Localhost'
        : 'Unknown';

    const { device, browser } = detectDeviceAndBrowser(userAgent);
    const source = classifyTrafficSource(referer, host);

    const slugMatch = rawPath.match(/^\/article\/([^/?#]+)/);
    const articleSlug = body.articleSlug || slugMatch?.[1];

    await recordPageView({
      visitorId,
      path: rawPath,
      articleSlug,
      articleTitle: body.articleTitle,
      device,
      browser,
      source,
      country,
      city,
    });

    const response = NextResponse.json({ recorded: true });
    if (needsCookie) {
      response.cookies.set(VISITOR_COOKIE_NAME, visitorId, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 365 * 24 * 60 * 60,
      });
    }
    return response;
  } catch {
    return NextResponse.json({ recorded: false }, { status: 400 });
  }
}
