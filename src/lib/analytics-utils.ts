import type { AnalyticsSummary, DeviceCategory, PageViewEvent } from '@/types/news';

export function detectDeviceAndBrowser(userAgent: string): {
  device: DeviceCategory;
  browser: string;
} {
  const ua = userAgent.toLowerCase();

  let device: DeviceCategory = 'Desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    device = 'Tablet';
  } else if (/mobile|iphone|ipod|android.*mobile|blackberry|iemobile|opera mini/i.test(ua)) {
    device = 'Mobile';
  }

  let browser = 'Other';
  if (ua.includes('edg/')) {
    browser = 'Edge';
  } else if (ua.includes('opr/') || ua.includes('opera')) {
    browser = 'Opera';
  } else if (ua.includes('chrome/') || ua.includes('crios/')) {
    browser = 'Chrome';
  } else if (ua.includes('firefox/') || ua.includes('fxios/')) {
    browser = 'Firefox';
  } else if (ua.includes('safari/')) {
    browser = 'Safari';
  }

  return { device, browser };
}

export function classifyTrafficSource(referer: string, currentHost = ''): string {
  const raw = referer.trim();
  if (!raw) return 'Direct / Bookmark';

  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();
    if (currentHost && url.host.toLowerCase() === currentHost.toLowerCase()) {
      return 'Direct / Bookmark';
    }
    if (host.includes('google.')) return 'Google Search';
    if (host.includes('bing.com')) return 'Bing Search';
    if (host.includes('whatsapp.') || host.includes('wa.me')) return 'WhatsApp';
    if (host === 't.co' || host.includes('twitter.com') || host.includes('x.com')) {
      return 'X / Twitter';
    }
    if (host.includes('facebook.') || host.includes('fb.com')) return 'Facebook';
    if (host.includes('instagram.')) return 'Instagram';
    if (host.includes('youtube.')) return 'YouTube';
    if (host.includes('linkedin.')) return 'LinkedIn';
    return host.replace(/^www\./, '');
  } catch {
    return 'Direct / Bookmark';
  }
}

function countBreakdown(items: string[]): Array<{ label: string; count: number }> {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item, (counts.get(item) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

export function aggregateAnalytics(
  events: PageViewEvent[],
  todayIsoDate = new Date().toISOString().slice(0, 10),
): AnalyticsSummary {
  const sorted = [...events].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const uniqueAll = new Set(sorted.map((e) => e.visitorId));
  const todayEvents = sorted.filter((e) => e.createdAt.startsWith(todayIsoDate));
  const uniqueToday = new Set(todayEvents.map((e) => e.visitorId));

  // Build 7-day traffic series ending at todayIsoDate
  const dailySeries: Array<{ date: string; views: number }> = [];
  const baseDate = new Date(`${todayIsoDate}T00:00:00.000Z`);
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(baseDate.getTime() - offset * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    const views = sorted.filter((e) => e.createdAt.startsWith(key)).length;
    dailySeries.push({ date: key, views });
  }

  return {
    totalViews: sorted.length,
    uniqueVisitors: uniqueAll.size,
    todayViews: todayEvents.length,
    todayUnique: uniqueToday.size,
    deviceBreakdown: countBreakdown(sorted.map((e) => e.device)),
    sourceBreakdown: countBreakdown(sorted.map((e) => e.source)),
    countryBreakdown: countBreakdown(sorted.map((e) => e.country || 'Local')),
    dailySeries,
    recentVisits: sorted.slice(0, 25),
  };
}
