'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Clock } from 'lucide-react';
import { CATEGORIES, LANGUAGE_LABELS, type Article } from '@/types/news';
import { formatDisplayDate } from '@/lib/article-utils';

interface ArticleImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ArticleImage({ src, alt, className = '' }: ArticleImageProps) {
  const [imgSrc, setImgSrc] = useState(src || '/images/national-grid.svg');
  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== '/images/national-grid.svg') {
          setImgSrc('/images/national-grid.svg');
        }
      }}
      className={className}
      loading="lazy"
    />
  );
}

interface ArticleCardProps {
  article: Article;
  variant?: 'hero' | 'standard' | 'compact';
}

export function ArticleCard({ article, variant = 'standard' }: ArticleCardProps) {
  const catMeta = CATEGORIES.find((c) => c.id === article.category);
  const langLabel = LANGUAGE_LABELS[article.language];

  if (variant === 'compact') {
    return (
      <article className="py-3 border-b border-[var(--rule-hairline)] last:border-b-0">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider font-semibold mb-1">
          <span style={{ color: catMeta?.accentColor || 'var(--brand-navy)' }}>
            {catMeta?.label || article.category}
          </span>
          {article.language !== 'en' && (
            <span className="px-1.5 py-0.2 bg-[var(--paper-tint)] text-[var(--ink-secondary)] rounded text-[10px]">
              {langLabel.native}
            </span>
          )}
          <span className="text-[var(--ink-muted)] font-normal ml-auto">
            {formatDisplayDate(article.publishedAt, article.language)}
          </span>
        </div>
        <Link href={`/article/${article.slug}`} className="group block">
          <h3 className="font-editorial text-base font-bold leading-snug text-[var(--ink-primary)] group-hover:text-[var(--brand-navy)] transition-colors">
            {article.title}
          </h3>
        </Link>
      </article>
    );
  }

  if (variant === 'hero') {
    return (
      <article className="pb-6 border-b border-[var(--rule-hairline)]">
        <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wider font-bold mb-2">
          <span
            className="px-2 py-0.5 text-white rounded-sm"
            style={{ backgroundColor: catMeta?.accentColor || 'var(--brand-navy)' }}
          >
            {catMeta?.label || article.category}
          </span>
          {article.language !== 'en' && (
            <span className="px-2 py-0.5 bg-[var(--paper-tint)] text-[var(--ink-primary)] rounded-sm">
              {langLabel.native}
            </span>
          )}
          <span className="text-[var(--ink-muted)] font-medium">
            {formatDisplayDate(article.publishedAt, article.language)}
          </span>
        </div>

        <Link href={`/article/${article.slug}`} className="group block">
          <h2 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-[var(--ink-primary)] group-hover:text-[var(--brand-navy)] transition-colors">
            {article.title}
          </h2>
        </Link>

        <p className="mt-3 text-base text-[var(--ink-secondary)] leading-relaxed">
          {article.summary}
        </p>

        <Link href={`/article/${article.slug}`} className="block mt-4 overflow-hidden border border-[var(--rule-hairline)]">
          <ArticleImage
            src={article.coverImage}
            alt={article.title}
            className="w-full aspect-[16/9] object-cover hover:scale-[1.01] transition-transform duration-300"
          />
        </Link>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span>
            By <strong className="text-[var(--ink-primary)]">{article.author}</strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {article.readingTimeMinutes} min read
          </span>
        </div>
      </article>
    );
  }

  return (
    <article className="flex flex-col h-full pb-4 border-b border-[var(--rule-hairline)]">
      <Link
        href={`/article/${article.slug}`}
        className="block overflow-hidden border border-[var(--rule-hairline)] mb-3"
      >
        <ArticleImage
          src={article.coverImage}
          alt={article.title}
          className="w-full aspect-[16/10] object-cover hover:scale-[1.02] transition-transform duration-300"
        />
      </Link>

      <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider font-bold mb-1.5">
        <span style={{ color: catMeta?.accentColor || 'var(--brand-navy)' }}>
          {catMeta?.label || article.category}
        </span>
        {article.language !== 'en' && (
          <span className="px-1.5 py-0.5 bg-[var(--paper-tint)] text-[var(--ink-primary)] rounded text-[10px]">
            {langLabel.native}
          </span>
        )}
      </div>

      <Link href={`/article/${article.slug}`} className="group block flex-1">
        <h3 className="font-editorial text-lg font-bold leading-snug text-[var(--ink-primary)] group-hover:text-[var(--brand-navy)] transition-colors">
          {article.title}
        </h3>
        <p className="mt-2 text-sm text-[var(--ink-secondary)] line-clamp-3 leading-relaxed">
          {article.summary}
        </p>
      </Link>

      <div className="mt-3 pt-2 flex items-center justify-between text-xs text-[var(--ink-muted)]">
        <span>{article.author}</span>
        <span>{formatDisplayDate(article.publishedAt, article.language)}</span>
      </div>
    </article>
  );
}
