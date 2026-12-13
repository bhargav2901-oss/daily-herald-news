import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, Lightbulb, User } from 'lucide-react';
import { getArticleBySlug, getArticles, getSiteSettings } from '@/lib/articles-repo';
import { buildNewsArticleJsonLd, formatDisplayDate, parseArticleBlocks } from '@/lib/article-utils';
import { CATEGORIES, LANGUAGE_LABELS } from '@/types/news';
import { MastheadHeader } from '@/components/MastheadHeader';
import { ArticleCard, ArticleImage } from '@/components/ArticleCard';
import { AdSlot } from '@/components/AdSlot';
import { ShareBar } from '@/components/ShareBar';
import { SiteFooter } from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

function renderBoldSegments(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[var(--ink-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const [article, settings] = await Promise.all([getArticleBySlug(slug), getSiteSettings()]);
  if (!article) {
    return { title: 'Article Not Found' };
  }
  return {
    title: article.title,
    description: article.seoDescription || article.summary,
    openGraph: {
      type: 'article',
      title: article.title,
      description: article.seoDescription || article.summary,
      publishedTime: article.publishedAt,
      authors: [article.author],
      siteName: settings.siteName,
      images: [article.coverImage],
    },
    alternates: {
      canonical: `/article/${article.slug}`,
    },
  };
}

export default async function ArticleReaderPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const [article, settings, allPublished] = await Promise.all([
    getArticleBySlug(slug),
    getSiteSettings(),
    getArticles({ status: 'published' }),
  ]);

  if (!article) {
    notFound();
  }

  const catMeta = CATEGORIES.find((c) => c.id === article.category);
  const langMeta = LANGUAGE_LABELS[article.language];
  const blocks = parseArticleBlocks(article.content);
  const midPoint = Math.max(1, Math.floor(blocks.length / 2));

  const related = allPublished
    .filter((a) => a.id !== article.id && (a.category === article.category || a.language === article.language))
    .slice(0, 3);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const jsonLd = buildNewsArticleJsonLd(article, siteUrl, settings.siteName);

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <MastheadHeader
        settings={settings}
        activeCategory={article.category}
        activeLanguage={article.language}
      />

      <main className="flex-1 broadsheet-container py-8">
        <div className="mb-4">
          <Link
            href={`/section/${article.category}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] hover:text-[var(--brand-crimson)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {catMeta?.label || article.category}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Article Column */}
          <article className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider mb-3">
              <span
                className="px-2.5 py-1 text-white rounded-sm"
                style={{ backgroundColor: catMeta?.accentColor || 'var(--brand-navy)' }}
              >
                {catMeta?.label || article.category}
              </span>
              <span className="px-2.5 py-1 bg-[var(--paper-tint)] text-[var(--ink-primary)] rounded-sm">
                {langMeta.native}
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-[var(--ink-primary)]">
              {article.title}
            </h1>

            <p className="mt-4 text-lg sm:text-xl text-[var(--ink-secondary)] leading-relaxed">
              {article.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--ink-muted)] pb-4">
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] font-semibold">
                <User className="w-3.5 h-3.5" />
                {article.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {formatDisplayDate(article.publishedAt, article.language)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {article.readingTimeMinutes} min read
              </span>
            </div>

            <ShareBar title={article.title} slug={article.slug} />

            <figure className="my-6 border border-[var(--rule-hairline)] bg-[var(--paper-warm)]">
              <ArticleImage
                src={article.coverImage}
                alt={article.title}
                className="w-full aspect-[16/9] object-cover"
              />
              {article.imageCaption && (
                <figcaption className="px-4 py-2.5 text-xs text-[var(--ink-muted)] border-t border-[var(--rule-hairline)]">
                  {article.imageCaption}
                </figcaption>
              )}
            </figure>

            {/* Article Body with Natural Mid-Article AdSense Slot */}
            <div className="space-y-5 text-[17px] sm:text-[18px] leading-[1.8] text-[var(--ink-primary)] font-editorial">
              {blocks.map((block, index) => {
                const showMidAd = index === midPoint;
                return (
                  <div key={index} className="space-y-5">
                    {showMidAd && (
                      <div className="my-6 not-prose font-sans">
                        <AdSlot slotKey="inArticle" settings={settings} />
                      </div>
                    )}

                    {block.type === 'h2' && (
                      <h2 className="text-2xl font-bold text-[var(--brand-navy-dark)] pt-3 border-t border-[var(--rule-hairline)]">
                        {block.text}
                      </h2>
                    )}

                    {block.type === 'h3' && (
                      <h3 className="text-xl font-bold text-[var(--ink-primary)] pt-2">
                        {block.text}
                      </h3>
                    )}

                    {block.type === 'quote' && (
                      <blockquote className="border-l-4 border-[var(--brand-crimson)] bg-[var(--paper-warm)] px-5 py-4 italic text-[var(--ink-secondary)]">
                        {renderBoldSegments(block.text)}
                      </blockquote>
                    )}

                    {block.type === 'takeaway' && (
                      <div className="font-sans bg-[#f4f7fa] border-l-4 border-[var(--brand-navy)] p-4 sm:p-5 rounded-r">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] mb-1.5">
                          <Lightbulb className="w-4 h-4" />
                          <span>Key Reader Takeaway</span>
                        </div>
                        <p className="text-sm sm:text-base text-[var(--ink-primary)] leading-relaxed">
                          {renderBoldSegments(block.text)}
                        </p>
                      </div>
                    )}

                    {block.type === 'list' && (
                      <ul className="list-disc pl-6 space-y-2 text-[16px] sm:text-[17px]">
                        {block.items.map((item, idx) => (
                          <li key={idx}>{renderBoldSegments(item)}</li>
                        ))}
                      </ul>
                    )}

                    {block.type === 'paragraph' && <p>{renderBoldSegments(block.text)}</p>}
                  </div>
                );
              })}
            </div>

            {/* Tags */}
            {article.tags.length > 0 && (
              <div className="mt-8 pt-4 border-t border-[var(--rule-hairline)] flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)] mr-1">
                  Topics:
                </span>
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/archive?q=${encodeURIComponent(tag)}`}
                    className="px-2.5 py-1 text-xs bg-[var(--paper-warm)] border border-[var(--rule-hairline)] rounded hover:border-[var(--brand-navy)]"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Related Stories */}
            {related.length > 0 && (
              <section className="mt-10 pt-6 border-t-2 border-[var(--rule-strong)]">
                <h2 className="font-masthead text-2xl font-bold mb-5">Related Reading</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {related.map((rel) => (
                    <ArticleCard key={rel.id} article={rel} />
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Reader Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <AdSlot slotKey="sidebarRect" settings={settings} />

            <div className="bg-[var(--paper-warm)] border border-[var(--rule-hairline)] p-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand-navy)] mb-2">
                Latest Stories
              </h2>
              <div>
                {allPublished
                  .filter((a) => a.id !== article.id)
                  .slice(0, 5)
                  .map((a) => (
                    <ArticleCard key={a.id} article={a} variant="compact" />
                  ))}
              </div>
            </div>

            <div className="lg:sticky lg:top-16">
              <AdSlot slotKey="sidebarSticky" settings={settings} />
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
