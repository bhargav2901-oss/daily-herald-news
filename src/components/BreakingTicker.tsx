import Link from 'next/link';
import type { Article } from '@/types/news';

interface BreakingTickerProps {
  articles: Article[];
}

export function BreakingTicker({ articles }: BreakingTickerProps) {
  if (articles.length === 0) return null;

  const items = articles.slice(0, 6);
  const looped = [...items, ...items];

  return (
    <div className="bg-[var(--paper-warm)] border-b border-[var(--rule-hairline)]">
      <div className="broadsheet-container py-2 flex items-center gap-3 overflow-hidden">
        <span className="shrink-0 bg-[var(--brand-crimson)] text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-sm">
          Latest News
        </span>
        <div className="min-w-0 flex-1 overflow-hidden pl-2">
          <div className="ticker-track gap-8 text-xs sm:text-sm font-medium text-[var(--ink-primary)]">
            {looped.map((article, idx) => (
              <Link
                key={`${article.id}-${idx}`}
                href={`/article/${article.slug}`}
                className="inline-flex items-center gap-2 hover:text-[var(--brand-crimson)] transition-colors whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-crimson)]" />
                <span>{article.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
