import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AnalyticsSummary,
  Article,
  ArticleInput,
  ArticleQuery,
  PageViewEvent,
  SiteSettings,
} from '@/types/news';
import { createSlug, estimateReadingTime } from '@/lib/article-utils';
import { aggregateAnalytics } from '@/lib/analytics-utils';
import { DEFAULT_SITE_SETTINGS, SEED_ARTICLES, SEED_PAGE_VIEWS } from '@/lib/seed-data';

interface LocalDbSchema {
  articles: Article[];
  settings: SiteSettings;
  pageViews: PageViewEvent[];
}

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  );
}

function getSupabaseClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient(url, key, { auth: { persistSession: false } });
}

function getLocalDbPath(): string {
  if (process.env.LOCAL_DB_PATH) {
    return process.env.LOCAL_DB_PATH;
  }
  return path.join(process.cwd(), 'data', 'db.json');
}

function getTmpFallbackPath(): string {
  return path.join(os.tmpdir(), 'daily-herald-db.json');
}

async function readLocalDb(): Promise<LocalDbSchema> {
  const dbPath = getLocalDbPath();
  const candidates = process.env.LOCAL_DB_PATH
    ? [dbPath]
    : [getTmpFallbackPath(), dbPath];
  for (const candidate of candidates) {
    try {
      const raw = await fs.readFile(/*turbopackIgnore: true*/ candidate, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
      return {
        articles: Array.isArray(parsed.articles) ? parsed.articles : [...SEED_ARTICLES],
        settings: parsed.settings ? { ...DEFAULT_SITE_SETTINGS, ...parsed.settings } : { ...DEFAULT_SITE_SETTINGS },
        pageViews: Array.isArray(parsed.pageViews) ? parsed.pageViews : [...SEED_PAGE_VIEWS],
      };
    } catch {
      // try next candidate
    }
  }
  const initial: LocalDbSchema = {
    articles: [...SEED_ARTICLES],
    settings: { ...DEFAULT_SITE_SETTINGS },
    pageViews: [...SEED_PAGE_VIEWS],
  };
  try {
    await writeLocalDb(initial);
  } catch {
    // Ignore write failure on strictly read-only filesystems
  }
  return initial;
}

async function writeLocalDb(data: LocalDbSchema): Promise<void> {
  const dbPath = getLocalDbPath();
  try {
    await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(dbPath), { recursive: true });
    await fs.writeFile(/*turbopackIgnore: true*/ dbPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'EROFS' || code === 'EACCES' || code === 'EPERM' || code === 'ENOENT') {
      const tmpPath = getTmpFallbackPath();
      await fs.mkdir(path.dirname(tmpPath), { recursive: true });
      await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
      return;
    }
    throw err;
  }
}

function mapRowToArticle(row: Record<string, unknown>): Article {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    summary: String(row.summary),
    content: String(row.content),
    category: row.category as Article['category'],
    language: (row.language as Article['language']) || 'en',
    author: String(row.author || 'Editorial Desk'),
    coverImage: String(row.cover_image || '/images/national-grid.svg'),
    imageCaption: String(row.image_caption || ''),
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    publishedAt: String(row.published_at),
    updatedAt: String(row.updated_at || row.published_at),
    status: (row.status as Article['status']) || 'published',
    isFeatured: Boolean(row.is_featured),
    isBreaking: Boolean(row.is_breaking),
    readingTimeMinutes: Number(row.reading_time_minutes || 2),
    views: Number(row.views || 0),
    seoDescription: String(row.seo_description || row.summary || ''),
  };
}

function applyArticleFilters(articles: Article[], query: ArticleQuery = {}): Article[] {
  let result = [...articles];

  if (query.status && query.status !== 'all') {
    result = result.filter((a) => a.status === query.status);
  }
  if (query.category && query.category !== 'all') {
    result = result.filter((a) => a.category === query.category);
  }
  if (query.language && query.language !== 'all') {
    result = result.filter((a) => a.language === query.language);
  }
  if (query.featuredOnly) {
    result = result.filter((a) => a.isFeatured);
  }
  if (query.breakingOnly) {
    result = result.filter((a) => a.isBreaking);
  }
  if (query.year && query.year !== 'all') {
    result = result.filter((a) => a.publishedAt.startsWith(query.year!));
  }
  if (query.search && query.search.trim()) {
    const term = query.search.trim().toLowerCase();
    result = result.filter(
      (a) =>
        a.title.toLowerCase().includes(term) ||
        a.summary.toLowerCase().includes(term) ||
        a.content.toLowerCase().includes(term) ||
        a.author.toLowerCase().includes(term) ||
        a.tags.some((t) => t.toLowerCase().includes(term)),
    );
  }

  result.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  if (query.limit && query.limit > 0) {
    result = result.slice(0, query.limit);
  }

  return result;
}

export async function getArticles(query: ArticleQuery = {}): Promise<Article[]> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('published_at', { ascending: false });
    if (!error && data) {
      return applyArticleFilters(data.map((r) => mapRowToArticle(r as Record<string, unknown>)), query);
    }
  }

  const db = await readLocalDb();
  return applyArticleFilters(db.articles, query);
}

export async function getArticleBySlug(slug: string, includeDrafts = false): Promise<Article | null> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('articles').select('*').eq('slug', slug).maybeSingle();
    if (!error && data) {
      const mapped = mapRowToArticle(data as Record<string, unknown>);
      if (!includeDrafts && mapped.status !== 'published') return null;
      return mapped;
    }
  }

  const db = await readLocalDb();
  const found = db.articles.find((a) => a.slug === slug) ?? null;
  if (!found) return null;
  if (!includeDrafts && found.status !== 'published') return null;
  return found;
}

export async function getArticleById(id: string): Promise<Article | null> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('articles').select('*').eq('id', id).maybeSingle();
    if (!error && data) {
      return mapRowToArticle(data as Record<string, unknown>);
    }
  }

  const db = await readLocalDb();
  return db.articles.find((a) => a.id === id) ?? null;
}

function buildUniqueSlug(desiredSlug: string, existingSlugs: Set<string>, excludeSlug?: string): string {
  let candidate = desiredSlug;
  let counter = 2;
  while (existingSlugs.has(candidate) && candidate !== excludeSlug) {
    candidate = `${desiredSlug}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export async function createArticle(input: ArticleInput): Promise<Article> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const rawSlug = input.slug?.trim() ? createSlug(input.slug) : createSlug(input.title, id.slice(0, 6));
  const readingTime = estimateReadingTime(input.content);
  const publishedAt = input.publishedAt ? new Date(input.publishedAt).toISOString() : now;

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const existing = await getArticles({ status: 'all' });
    const slug = buildUniqueSlug(rawSlug, new Set(existing.map((a) => a.slug)));

    const payload = {
      id,
      slug,
      title: input.title.trim(),
      summary: input.summary.trim(),
      content: input.content.trim(),
      category: input.category,
      language: input.language || 'en',
      author: input.author.trim() || 'Editorial Desk',
      cover_image: input.coverImage?.trim() || '/images/national-grid.svg',
      image_caption: input.imageCaption?.trim() || '',
      tags: input.tags || [],
      published_at: publishedAt,
      updated_at: now,
      status: input.status || 'published',
      is_featured: Boolean(input.isFeatured),
      is_breaking: Boolean(input.isBreaking),
      reading_time_minutes: readingTime,
      views: 0,
      seo_description: input.seoDescription?.trim() || input.summary.trim(),
    };

    const { data, error } = await supabase.from('articles').insert(payload).select().single();
    if (error) {
      throw new Error(`Supabase insert failed: ${error.message}`);
    }
    return mapRowToArticle(data as Record<string, unknown>);
  }

  const db = await readLocalDb();
  const slug = buildUniqueSlug(rawSlug, new Set(db.articles.map((a) => a.slug)));
  const article: Article = {
    id,
    slug,
    title: input.title.trim(),
    summary: input.summary.trim(),
    content: input.content.trim(),
    category: input.category,
    language: input.language || 'en',
    author: input.author.trim() || 'Editorial Desk',
    coverImage: input.coverImage?.trim() || '/images/national-grid.svg',
    imageCaption: input.imageCaption?.trim() || '',
    tags: input.tags || [],
    publishedAt,
    updatedAt: now,
    status: input.status || 'published',
    isFeatured: Boolean(input.isFeatured),
    isBreaking: Boolean(input.isBreaking),
    readingTimeMinutes: readingTime,
    views: 0,
    seoDescription: input.seoDescription?.trim() || input.summary.trim(),
  };

  db.articles.unshift(article);
  await writeLocalDb(db);
  return article;
}

export async function updateArticle(id: string, patch: Partial<ArticleInput>): Promise<Article | null> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const existing = await getArticleById(id);
    if (!existing) return null;
    const supabase = getSupabaseClient();
    const content = patch.content !== undefined ? patch.content.trim() : existing.content;
    const summary = patch.summary !== undefined ? patch.summary.trim() : existing.summary;

    const payload = {
      ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
      ...(patch.summary !== undefined ? { summary } : {}),
      ...(patch.content !== undefined
        ? { content, reading_time_minutes: estimateReadingTime(content) }
        : {}),
      ...(patch.category !== undefined ? { category: patch.category } : {}),
      ...(patch.language !== undefined ? { language: patch.language } : {}),
      ...(patch.author !== undefined ? { author: patch.author.trim() } : {}),
      ...(patch.coverImage !== undefined ? { cover_image: patch.coverImage.trim() } : {}),
      ...(patch.imageCaption !== undefined ? { image_caption: patch.imageCaption.trim() } : {}),
      ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
      ...(patch.publishedAt !== undefined
        ? { published_at: new Date(patch.publishedAt).toISOString() }
        : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.isFeatured !== undefined ? { is_featured: patch.isFeatured } : {}),
      ...(patch.isBreaking !== undefined ? { is_breaking: patch.isBreaking } : {}),
      ...(patch.seoDescription !== undefined ? { seo_description: patch.seoDescription.trim() } : {}),
      updated_at: now,
    };

    const { data, error } = await supabase.from('articles').update(payload).eq('id', id).select().single();
    if (error || !data) return null;
    return mapRowToArticle(data as Record<string, unknown>);
  }

  const db = await readLocalDb();
  const idx = db.articles.findIndex((a) => a.id === id);
  if (idx === -1) return null;

  const current = db.articles[idx];
  const nextContent = patch.content !== undefined ? patch.content.trim() : current.content;
  const updated: Article = {
    ...current,
    ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
    ...(patch.summary !== undefined ? { summary: patch.summary.trim() } : {}),
    ...(patch.content !== undefined
      ? { content: nextContent, readingTimeMinutes: estimateReadingTime(nextContent) }
      : {}),
    ...(patch.category !== undefined ? { category: patch.category } : {}),
    ...(patch.language !== undefined ? { language: patch.language } : {}),
    ...(patch.author !== undefined ? { author: patch.author.trim() } : {}),
    ...(patch.coverImage !== undefined ? { coverImage: patch.coverImage.trim() } : {}),
    ...(patch.imageCaption !== undefined ? { imageCaption: patch.imageCaption.trim() } : {}),
    ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
    ...(patch.publishedAt !== undefined ? { publishedAt: new Date(patch.publishedAt).toISOString() } : {}),
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    ...(patch.isFeatured !== undefined ? { isFeatured: patch.isFeatured } : {}),
    ...(patch.isBreaking !== undefined ? { isBreaking: patch.isBreaking } : {}),
    ...(patch.seoDescription !== undefined ? { seoDescription: patch.seoDescription.trim() } : {}),
    updatedAt: now,
  };

  db.articles[idx] = updated;
  await writeLocalDb(db);
  return updated;
}

export async function deleteArticle(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('articles').delete().eq('id', id).select('id');
    if (error) {
      throw new Error(`Supabase delete failed: ${error.message}`);
    }
    return Array.isArray(data) && data.length > 0;
  }

  const db = await readLocalDb();
  const initialLen = db.articles.length;
  db.articles = db.articles.filter((a) => a.id !== id);
  if (db.articles.length === initialLen) return false;
  await writeLocalDb(db);
  return true;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
    if (error) {
      console.error('Supabase getSiteSettings failed:', error.message);
      return { ...DEFAULT_SITE_SETTINGS };
    }
    if (!data) {
      return { ...DEFAULT_SITE_SETTINGS };
    }
    return {
      siteName: String(data.site_name || DEFAULT_SITE_SETTINGS.siteName),
      tagline: String(data.tagline || DEFAULT_SITE_SETTINGS.tagline),
      edition: String(data.edition || DEFAULT_SITE_SETTINGS.edition),
      adsenseEnabled: Boolean(data.adsense_enabled ?? true),
      adsenseClientId: String(data.adsense_client_id || DEFAULT_SITE_SETTINGS.adsenseClientId),
      gaMeasurementId: String(data.ga_measurement_id || DEFAULT_SITE_SETTINGS.gaMeasurementId),
      adsTxtContent: String(data.ads_txt_content || DEFAULT_SITE_SETTINGS.adsTxtContent),
      adSlots: {
        ...DEFAULT_SITE_SETTINGS.adSlots,
        ...((data.ad_slots as Partial<SiteSettings['adSlots']>) || {}),
      },
    };
  }

  const db = await readLocalDb();
  return db.settings;
}

export async function updateSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const next: SiteSettings = {
    ...current,
    ...patch,
    adSlots: {
      ...current.adSlots,
      ...(patch.adSlots || {}),
    },
  };

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('site_settings').upsert({
      id: 1,
      site_name: next.siteName,
      tagline: next.tagline,
      edition: next.edition,
      adsense_enabled: next.adsenseEnabled,
      adsense_client_id: next.adsenseClientId,
      ga_measurement_id: next.gaMeasurementId,
      ads_txt_content: next.adsTxtContent,
      ad_slots: next.adSlots,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      throw new Error(`Supabase settings update failed: ${error.message}`);
    }
    return next;
  }

  const db = await readLocalDb();
  db.settings = next;
  await writeLocalDb(db);
  return next;
}

export function getStorageModeInfo(): { mode: 'supabase' | 'local'; usingDefaultPassword: boolean } {
  return {
    mode: isSupabaseConfigured() ? 'supabase' : 'local',
    usingDefaultPassword: !process.env.ADMIN_PASSWORD,
  };
}

export async function recordPageView(
  input: Omit<PageViewEvent, 'id' | 'createdAt'>,
): Promise<PageViewEvent> {
  const event: PageViewEvent = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const { error: insertError } = await supabase.from('page_views').insert({
      id: event.id,
      visitor_id: event.visitorId,
      path: event.path,
      article_slug: event.articleSlug || null,
      article_title: event.articleTitle || null,
      device: event.device,
      browser: event.browser,
      source: event.source,
      country: event.country,
      city: event.city,
      created_at: event.createdAt,
    });
    if (insertError) {
      console.error('Supabase page_views insert failed:', insertError.message);
    }

    if (event.articleSlug) {
      const existing = await getArticleBySlug(event.articleSlug, true);
      if (existing) {
        const { error: viewUpdateError } = await supabase
          .from('articles')
          .update({ views: existing.views + 1 })
          .eq('id', existing.id);
        if (viewUpdateError) {
          console.error('Supabase article views update failed:', viewUpdateError.message);
        }
      }
    }
    return event;
  }

  const db = await readLocalDb();
  if (event.articleSlug) {
    const target = db.articles.find((a) => a.slug === event.articleSlug);
    if (target) {
      target.views += 1;
      event.articleTitle = event.articleTitle || target.title;
    }
  }
  db.pageViews.unshift(event);
  if (db.pageViews.length > 2000) {
    db.pageViews = db.pageViews.slice(0, 2000);
  }
  await writeLocalDb(db);
  return event;
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('page_views')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1000);

    if (!error && data) {
      const events: PageViewEvent[] = data.map((row: Record<string, unknown>) => ({
        id: String(row.id),
        visitorId: String(row.visitor_id),
        path: String(row.path),
        articleSlug: row.article_slug ? String(row.article_slug) : undefined,
        articleTitle: row.article_title ? String(row.article_title) : undefined,
        device: (row.device as PageViewEvent['device']) || 'Desktop',
        browser: String(row.browser || 'Chrome'),
        source: String(row.source || 'Direct / Bookmark'),
        country: String(row.country || 'Unknown'),
        city: String(row.city || 'Unknown'),
        createdAt: String(row.created_at),
      }));
      return aggregateAnalytics(events);
    }
  }

  const db = await readLocalDb();
  return aggregateAnalytics(db.pageViews);
}
