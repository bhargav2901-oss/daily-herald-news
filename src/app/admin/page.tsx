import type { Metadata } from 'next';
import { getArticles, getSiteSettings, getStorageModeInfo } from '@/lib/articles-repo';
import { isAdminAuthenticated } from '@/lib/auth';
import { AdminStudioClient } from '@/components/AdminStudioClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Writer Studio & AdSense Admin',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const [settings, storageInfo, articles] = await Promise.all([
    getSiteSettings(),
    Promise.resolve(getStorageModeInfo()),
    authenticated ? getArticles({ status: 'all' }) : Promise.resolve([]),
  ]);

  return (
    <AdminStudioClient
      initialAuthenticated={authenticated}
      initialArticles={articles}
      initialSettings={settings}
      storageInfo={storageInfo}
    />
  );
}
