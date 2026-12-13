import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  createArticle,
  deleteArticle,
  getAnalyticsSummary,
  getArticleBySlug,
  getArticles,
  getSiteSettings,
  recordPageView,
  updateArticle,
  updateSiteSettings,
} from '../src/lib/articles-repo';

async function withTempDb(fn: () => Promise<void>) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'herald-db-'));
  const dbPath = path.join(dir, 'db.json');
  process.env.LOCAL_DB_PATH = dbPath;
  try {
    await fn();
  } finally {
    delete process.env.LOCAL_DB_PATH;
    await fs.rm(dir, { recursive: true, force: true });
  }
}

test('getArticles returns seeded published articles sorted newest first including EN, GU, HI', async () => {
  await withTempDb(async () => {
    const all = await getArticles({ status: 'published' });
    assert.ok(all.length >= 10);
    assert.ok(all.some((a) => a.language === 'en'));
    assert.ok(all.some((a) => a.language === 'gu'));
    assert.ok(all.some((a) => a.language === 'hi'));

    // Verify newest-first descending order
    for (let i = 1; i < all.length; i += 1) {
      assert.ok(new Date(all[i - 1].publishedAt).getTime() >= new Date(all[i].publishedAt).getTime());
    }
  });
});

test('getArticles filters by category, language, archive year, and search query', async () => {
  await withTempDb(async () => {
    const guOnly = await getArticles({ language: 'gu', status: 'published' });
    assert.ok(guOnly.length >= 2);
    assert.ok(guOnly.every((a) => a.language === 'gu'));

    const archive2024 = await getArticles({ year: '2024', status: 'published' });
    assert.equal(archive2024.length, 1);
    assert.ok(archive2024[0].title.includes('2024'));

    const searchRes = await getArticles({ search: 'repo rate', status: 'published' });
    assert.ok(searchRes.length >= 1);
  });
});

test('createArticle, updateArticle, and deleteArticle persist cleanly in local store', async () => {
  await withTempDb(async () => {
    const created = await createArticle({
      title: 'ગુજરાતીમાં નવો આર્ટિકલ ટેસ્ટ',
      summary: 'ટૂંકો સારાંશ અહીં છે.',
      content: '## મુખ્ય મુદ્દો\n\nઆ એક સંપૂર્ણ પરીક્ષણ આર્ટિકલ છે.',
      category: 'explained',
      language: 'gu',
      author: 'Admin',
      publishedAt: '2025-03-10T10:00:00.000Z',
      status: 'published',
      isFeatured: false,
      isBreaking: false,
    });

    assert.ok(created.id);
    assert.ok(created.slug.length > 0);
    const fetched = await getArticleBySlug(created.slug);
    assert.equal(fetched?.title, 'ગુજરાતીમાં નવો આર્ટિકલ ટેસ્ટ');

    const updated = await updateArticle(created.id, { title: 'Updated Gujarati Title' });
    assert.equal(updated?.title, 'Updated Gujarati Title');

    const deleted = await deleteArticle(created.id);
    assert.equal(deleted, true);

    const afterDelete = await getArticleBySlug(created.slug);
    assert.equal(afterDelete, null);
  });
});

test('getSiteSettings and updateSiteSettings update AdSense client and masthead name', async () => {
  await withTempDb(async () => {
    const initial = await getSiteSettings();
    assert.equal(initial.siteName, 'THE DAILY HERALD');

    const updated = await updateSiteSettings({
      siteName: 'THE GUJARAT OBSERVER',
      adsenseClientId: 'ca-pub-1234567890123456',
      gaMeasurementId: 'G-TEST123456',
    });
    assert.equal(updated.siteName, 'THE GUJARAT OBSERVER');
    assert.equal(updated.adsenseClientId, 'ca-pub-1234567890123456');
    assert.equal(updated.gaMeasurementId, 'G-TEST123456');
  });
});

test('recordPageView increments article views and updates analytics summary', async () => {
  await withTempDb(async () => {
    const beforeArticle = await getArticleBySlug('india-expands-green-energy-grid-corridor-2026');
    assert.ok(beforeArticle);
    const beforeViews = beforeArticle.views;

    await recordPageView({
      visitorId: 'visitor-abc',
      path: '/article/india-expands-green-energy-grid-corridor-2026',
      articleSlug: 'india-expands-green-energy-grid-corridor-2026',
      device: 'Mobile',
      browser: 'Chrome',
      source: 'Google Search',
      country: 'IN',
      city: 'Vadodara',
    });

    const afterArticle = await getArticleBySlug('india-expands-green-energy-grid-corridor-2026');
    assert.equal(afterArticle?.views, beforeViews + 1);

    const summary = await getAnalyticsSummary();
    assert.ok(summary.totalViews >= 6);
    assert.equal(summary.recentVisits[0]?.city, 'Vadodara');
  });
});
