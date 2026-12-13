import Link from 'next/link';
import { Archive, Search } from 'lucide-react';
import { getArticles, getSiteSettings } from '@/lib/articles-repo';
import { CATEGORIES, LANGUAGE_LABELS, type ArticleCategory, type ArticleLanguage } from '@/types/news';
import { MastheadHeader } from '@/components/MastheadHeader';
import { ArticleCard } from '@/components/ArticleCard';
import { AdSlot } from '@/components/AdSlot';
import { SiteFooter } from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

interface ArchivePageProps {
  searchParams: Promise<{ q?: string; cat?: string; lang?: string; year?: string }>;
}

export default async function ArchivePage({ searchParams }: ArchivePageProps) {
  const sp = await searchParams;
  const search = sp.q || '';
  const category = CATEGORIES.some((c) => c.id === sp.cat) ? (sp.cat as ArticleCategory) : 'all';
  const language: ArticleLanguage | 'all' =
    sp.lang === 'en' || sp.lang === 'gu' || sp.lang === 'hi' ? sp.lang : 'all';
  const year = sp.year || 'all';

  const [settings, allPublished, filtered] = await Promise.all([
    getSiteSettings(),
    getArticles({ status: 'published' }),
    getArticles({ status: 'published', category, language, search, year }),
  ]);

  const availableYears = Array.from(
    new Set(allPublished.map((a) => a.publishedAt.slice(0, 4))),
  ).sort((a, b) => b.localeCompare(a));

  return (
    <div className="min-h-screen flex flex-col">
      <MastheadHeader settings={settings} activeCategory="archive" activeLanguage={language} />

      <main className="flex-1 broadsheet-container py-8">
        <div className="border-b-2 border-[var(--brand-navy)] pb-4 mb-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand-crimson)]">
            <Archive className="w-4 h-4" />
            <span>Complete Knowledge &amp; News Archive</span>
          </div>
          <h1 className="font-masthead text-3xl sm:text-4xl font-extrabold mt-1">
            Search Old &amp; New Articles
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            Browse every published news report, evergreen explainer, and historical column across English, Gujarati, and Hindi.
          </p>
        </div>

        {/* Filter Form */}
        <form
          key={`${search}|${category}|${language}|${year}`}
          method="GET"
          action="/archive"
          className="bg-[var(--paper-warm)] border border-[var(--rule-hairline)] p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="q"
              defaultValue={search}
              placeholder="Search headlines, topics, tags..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[var(--rule-hairline)] rounded focus:outline-none focus:border-[var(--brand-navy)]"
            />
          </div>

          <select
            name="cat"
            defaultValue={category}
            className="px-3 py-2 text-sm bg-white border border-[var(--rule-hairline)] rounded"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            name="lang"
            defaultValue={language}
            className="px-3 py-2 text-sm bg-white border border-[var(--rule-hairline)] rounded"
          >
            <option value="all">All Languages</option>
            {(['en', 'gu', 'hi'] as const).map((l) => (
              <option key={l} value={l}>
                {LANGUAGE_LABELS[l].name} ({LANGUAGE_LABELS[l].native})
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              name="year"
              defaultValue={year}
              className="flex-1 px-3 py-2 text-sm bg-white border border-[var(--rule-hairline)] rounded"
            >
              <option value="all">All Years</option>
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--brand-navy)] text-white text-sm font-semibold rounded hover:bg-[var(--brand-navy-dark)] cursor-pointer"
            >
              Filter
            </button>
          </div>
        </form>

        <div className="mb-6">
          <AdSlot slotKey="inFeed" settings={settings} />
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] mb-4">
          <span>
            Showing <strong className="text-[var(--ink-primary)]">{filtered.length}</strong>{' '}
            {filtered.length === 1 ? 'article' : 'articles'}
          </span>
          {(search || category !== 'all' || language !== 'all' || year !== 'all') && (
            <Link href="/archive" className="text-[var(--brand-crimson)] font-semibold hover:underline">
              Reset Filters
            </Link>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 border border-[var(--rule-hairline)] bg-[var(--paper-warm)] text-center">
            <p className="font-medium">No articles matched your search criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>
        )}
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
