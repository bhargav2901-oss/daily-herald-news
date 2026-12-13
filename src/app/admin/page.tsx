import type { Metadata } from 'next';
import {
  getAnalyticsSummary,
  getArticles,
  getSiteSettings,
  getStorageModeInfo,
} from '@/lib/articles-repo';
import { isAdminAuthenticated } from '@/lib/auth';
import { AdminStudioClient } from '@/components/AdminStudioClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Writer Studio & AdSense Admin',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const [settings, storageInfo, articles, analytics] = await Promise.all([
    getSiteSettings(),
    Promise.resolve(getStorageModeInfo()),
    authenticated ? getArticles({ status: 'all' }) : Promise.resolve([]),
    authenticated ? getAnalyticsSummary() : Promise.resolve(null),
  ]);

  return (
    <AdminStudioClient
      initialAuthenticated={authenticated}
      initialArticles={articles}
      initialSettings={settings}
      initialAnalytics={analytics}
      storageInfo={storageInfo}
    />
  );
}
