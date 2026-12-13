import Link from 'next/link';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { getArticles, getSiteSettings } from '@/lib/articles-repo';
import { CATEGORIES, type ArticleCategory, type ArticleLanguage } from '@/types/news';
import { MastheadHeader } from '@/components/MastheadHeader';
import { BreakingTicker } from '@/components/BreakingTicker';
import { ArticleCard } from '@/components/ArticleCard';
import { AdSlot } from '@/components/AdSlot';
import { SiteFooter } from '@/components/SiteFooter';
import { formatDisplayDate } from '@/lib/article-utils';

export const dynamic = 'force-dynamic';

interface HomePageProps {
  searchParams: Promise<{ lang?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const sp = await searchParams;
  const langParam = sp.lang;
  const activeLanguage: ArticleLanguage | 'all' =
    langParam === 'en' || langParam === 'gu' || langParam === 'hi' ? langParam : 'all';

  const [settings, allPublished] = await Promise.all([
    getSiteSettings(),
    getArticles({ status: 'published', language: activeLanguage }),
  ]);

  const breakingArticles = allPublished.filter((a) => a.isBreaking);
  const tickerList = breakingArticles.length > 0 ? breakingArticles : allPublished.slice(0, 5);

  const featuredLead = allPublished.find((a) => a.isFeatured) || allPublished[0];
  const remainingAfterLead = allPublished.filter((a) => a.id !== featuredLead?.id);
  const subLeads = remainingAfterLead.slice(0, 3);
  const frontPageDigest = remainingAfterLead.slice(3, 9);
  const latestSidebar = [...allPublished]
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 6);
  const mostReadSidebar = [...allPublished].sort((a, b) => b.views - a.views).slice(0, 5);

  const coreSections: ArticleCategory[] = ['national', 'world', 'business', 'tech'];
  const explainedArticles = allPublished.filter((a) => a.category === 'explained').slice(0, 3);
  const opinionArticles = allPublished.filter((a) => a.category === 'opinion').slice(0, 3);
  const olderArchiveArticles = [...allPublished]
    .sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
    .slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col">
      <MastheadHeader settings={settings} activeCategory="home" activeLanguage={activeLanguage} />
      <BreakingTicker articles={tickerList} />

      <main className="flex-1 broadsheet-container py-6 md:py-8">
        {allPublished.length === 0 ? (
          <div className="border border-[var(--rule-hairline)] bg-[var(--paper-warm)] p-8 text-center">
            <h2 className="font-editorial text-2xl font-bold">No published articles match this filter yet.</h2>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Switch back to All Languages or publish a new story from Writer Studio.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link href="/" className="px-4 py-2 bg-[var(--brand-navy)] text-white text-sm rounded">
                View All Articles
              </Link>
              <Link href="/admin" className="px-4 py-2 border border-[var(--brand-navy)] text-sm rounded">
                Open Writer Studio
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Top Broadsheet Grid: Left/Center Main + Right Sidebar */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b-2 border-[var(--rule-strong)]">
              {/* Main Editorial Column */}
              <div className="lg:col-span-8 lg:border-r lg:border-[var(--rule-hairline)] lg:pr-8">
                {featuredLead && <ArticleCard article={featuredLead} variant="hero" />}

                {subLeads.length > 0 && (
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {subLeads.map((article) => (
                      <ArticleCard key={article.id} article={article} />
                    ))}
                  </div>
                )}

                {frontPageDigest.length > 0 && (
                  <div className="mt-8 pt-6 border-t-2 border-[var(--rule-strong)]">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-navy)]">
                        Front Page Digest · Multilingual &amp; Archive Highlights
                      </h2>
                      <Link
                        href="/archive"
                        className="text-xs font-semibold text-[var(--brand-crimson)] hover:underline"
                      >
                        Full Archive →
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0 divide-[var(--rule-hairline)]">
                      {frontPageDigest.map((article) => (
                        <ArticleCard key={article.id} article={article} variant="compact" />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Rail: Ads + Latest + Most Read */}
              <aside className="lg:col-span-4 space-y-6">
                <AdSlot slotKey="sidebarRect" settings={settings} />

                <div className="border-t-2 border-[var(--brand-navy)] pt-3">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-navy)]">
                      Latest Dispatches
                    </h2>
                    <Link href="/archive" className="text-xs text-[var(--brand-crimson)] font-semibold hover:underline">
                      View All
                    </Link>
                  </div>
                  <div>
                    {latestSidebar.map((article) => (
                      <ArticleCard key={article.id} article={article} variant="compact" />
                    ))}
                  </div>
                </div>

                <div className="bg-[var(--paper-warm)] border border-[var(--rule-hairline)] p-4">
                  <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-crimson)] mb-3">
                    Most Read
                  </h2>
                  <ol className="space-y-3">
                    {mostReadSidebar.map((article, idx) => (
                      <li key={article.id} className="flex items-start gap-3">
                        <span className="font-masthead text-xl font-bold text-[var(--brand-navy)] leading-none mt-0.5">
                          {idx + 1}
                        </span>
                        <Link
                          href={`/article/${article.slug}`}
                          className="text-sm font-semibold leading-snug text-[var(--ink-primary)] hover:text-[var(--brand-navy)]"
                        >
                          {article.title}
                        </Link>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="lg:sticky lg:top-16">
                  <AdSlot slotKey="sidebarSticky" settings={settings} />
                </div>
              </aside>
            </section>

            {/* Mid-Page Broadsheet Ad Banner */}
            <div className="my-8">
              <AdSlot slotKey="inFeed" settings={settings} />
            </div>

            {/* 4 Core News Sections: National, World, Business, Tech */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-10 border-b border-[var(--rule-hairline)]">
              {coreSections.map((catId) => {
                const meta = CATEGORIES.find((c) => c.id === catId)!;
                const catArticles = allPublished.filter((a) => a.category === catId).slice(0, 3);
                return (
                  <div key={catId} className="border-t-2 pt-3" style={{ borderColor: meta.accentColor }}>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="font-masthead text-2xl font-bold text-[var(--ink-primary)]">
                          {meta.label}
                        </h2>
                        <p className="text-xs text-[var(--ink-muted)]">{meta.description}</p>
                      </div>
                      <Link
                        href={`/section/${catId}`}
                        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] hover:text-[var(--brand-crimson)] shrink-0"
                      >
                        <span>More</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {catArticles.length === 0 ? (
                      <p className="text-sm text-[var(--ink-muted)] py-4">
                        No articles in this section yet.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {catArticles.map((art, index) =>
                          index === 0 ? (
                            <ArticleCard key={art.id} article={art} />
                          ) : (
                            <ArticleCard key={art.id} article={art} variant="compact" />
                          ),
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>

            {/* Explained & Public Knowledge Band */}
            <section className="my-10 bg-[var(--paper-warm)] border border-[var(--rule-hairline)] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--rule-hairline)] mb-6">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-5 h-5 text-[var(--brand-crimson)]" />
                  <div>
                    <h2 className="font-masthead text-2xl font-bold text-[var(--ink-primary)]">
                      Explained &amp; Public Knowledge
                    </h2>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      Clear deep-dives so readers learn policy, finance, and technology step by step.
                    </p>
                  </div>
                </div>
                <Link
                  href="/section/explained"
                  className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] hover:text-[var(--brand-crimson)]"
                >
                  <span>All Explainers</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {explainedArticles.map((art) => (
                  <ArticleCard key={art.id} article={art} />
                ))}
              </div>
            </section>

            {/* Opinion & Archive Dual Band */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
              <div className="lg:col-span-6 border-t-2 border-[var(--brand-crimson)] pt-3">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-masthead text-2xl font-bold">Opinion &amp; Editorial</h2>
                  <Link
                    href="/section/opinion"
                    className="text-xs font-bold uppercase tracking-wider text-[var(--brand-crimson)] hover:underline"
                  >
                    Read Columns
                  </Link>
                </div>
                <div className="divide-y divide-[var(--rule-hairline)]">
                  {opinionArticles.map((art) => (
                    <ArticleCard key={art.id} article={art} variant="compact" />
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 border-t-2 border-[var(--brand-navy)] pt-3">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-masthead text-2xl font-bold">From the News Archive</h2>
                  <Link
                    href="/archive"
                    className="text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] hover:underline"
                  >
                    Browse All Years
                  </Link>
                </div>
                <div className="divide-y divide-[var(--rule-hairline)]">
                  {olderArchiveArticles.map((art) => (
                    <div key={art.id} className="py-3 flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/article/${art.slug}`}
                          className="font-editorial font-bold text-base text-[var(--ink-primary)] hover:text-[var(--brand-navy)]"
                        >
                          {art.title}
                        </Link>
                        <p className="text-xs text-[var(--ink-muted)] mt-1 line-clamp-2">{art.summary}</p>
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                        <Clock className="w-3 h-3" />
                        {formatDisplayDate(art.publishedAt, art.language)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Mobile Sticky Bottom Ad */}
      <div className="md:hidden sticky bottom-0 z-30 bg-[var(--paper-bg)] border-t border-[var(--rule-hairline)] px-2 py-1">
        <AdSlot slotKey="mobileAnchor" settings={settings} />
      </div>

      <SiteFooter settings={settings} />
    </div>
  );
}
