import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArticles, getSiteSettings } from '@/lib/articles-repo';
import { CATEGORIES, LANGUAGE_LABELS, type ArticleCategory, type ArticleLanguage } from '@/types/news';
import { MastheadHeader } from '@/components/MastheadHeader';
import { ArticleCard } from '@/components/ArticleCard';
import { AdSlot } from '@/components/AdSlot';
import { SiteFooter } from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

interface SectionPageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ lang?: string }>;
}

export default async function SectionPage({ params, searchParams }: SectionPageProps) {
  const { category } = await params;
  const sp = await searchParams;
  const categoryMeta = CATEGORIES.find((c) => c.id === category);

  if (!categoryMeta) {
    notFound();
  }

  const activeLanguage: ArticleLanguage | 'all' =
    sp.lang === 'en' || sp.lang === 'gu' || sp.lang === 'hi' ? sp.lang : 'all';

  const [settings, articles] = await Promise.all([
    getSiteSettings(),
    getArticles({
      category: category as ArticleCategory,
      language: activeLanguage,
      status: 'published',
    }),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <MastheadHeader settings={settings} activeCategory={category} activeLanguage={activeLanguage} />

      <main className="flex-1 broadsheet-container py-8">
        <div
          className="border-b-2 pb-4 mb-6 flex flex-wrap items-end justify-between gap-4"
          style={{ borderColor: categoryMeta.accentColor }}
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
              Section · {categoryMeta.gujaratiLabel}
            </span>
            <h1 className="font-masthead text-3xl sm:text-4xl font-extrabold text-[var(--ink-primary)] mt-1">
              {categoryMeta.label}
            </h1>
            <p className="text-sm text-[var(--ink-secondary)] mt-1">{categoryMeta.description}</p>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            {(['all', 'en', 'gu', 'hi'] as const).map((lang) => (
              <Link
                key={lang}
                href={lang === 'all' ? `/section/${category}` : `/section/${category}?lang=${lang}`}
                className={`px-3 py-1.5 rounded border font-medium transition-colors ${
                  activeLanguage === lang
                    ? 'bg-[var(--brand-navy)] text-white border-[var(--brand-navy)]'
                    : 'bg-[var(--paper-warm)] text-[var(--ink-primary)] border-[var(--rule-hairline)] hover:border-[var(--brand-navy)]'
                }`}
              >
                {lang === 'all' ? 'All Languages' : LANGUAGE_LABELS[lang].native}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            {articles.length === 0 ? (
              <div className="p-8 border border-[var(--rule-hairline)] bg-[var(--paper-warm)] text-center">
                <p className="text-base font-medium">No published articles in this filter yet.</p>
                <Link
                  href="/admin"
                  className="inline-block mt-3 px-4 py-2 bg-[var(--brand-navy)] text-white text-sm rounded"
                >
                  Write the First Article
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {articles.map((art) => (
                  <ArticleCard key={art.id} article={art} />
                ))}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <AdSlot slotKey="sidebarRect" settings={settings} />
            <AdSlot slotKey="sidebarSticky" settings={settings} />
          </aside>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
