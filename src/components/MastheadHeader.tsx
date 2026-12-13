import Link from 'next/link';
import { Archive, PenSquare, Search } from 'lucide-react';
import { CATEGORIES, LANGUAGE_LABELS, type ArticleLanguage, type SiteSettings } from '@/types/news';
import { AdSlot } from '@/components/AdSlot';

interface MastheadHeaderProps {
  settings: SiteSettings;
  activeCategory?: string;
  activeLanguage?: ArticleLanguage | 'all';
}

export function MastheadHeader({
  settings,
  activeCategory = 'home',
  activeLanguage = 'all',
}: MastheadHeaderProps) {
  const todayFormatted = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <header className="bg-[var(--paper-bg)] border-b border-[var(--rule-hairline)]">
      {/* Top Leaderboard Ad */}
      <div className="bg-[var(--paper-warm)] border-b border-[var(--rule-hairline)] py-2">
        <div className="broadsheet-container">
          <AdSlot slotKey="topLeaderboard" settings={settings} />
        </div>
      </div>

      {/* Utility Strip */}
      <div className="border-b border-[var(--rule-hairline)] bg-[var(--paper-bg)]">
        <div className="broadsheet-container py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-medium text-[var(--ink-primary)]">{todayFormatted}</span>
            <span className="hidden sm:inline text-[var(--rule-hairline)]">|</span>
            <span className="hidden sm:inline">{settings.edition}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1 border border-[var(--rule-hairline)] rounded px-1.5 py-0.5 bg-[var(--paper-warm)]">
              <span className="text-[11px] text-[var(--ink-muted)] mr-1">Read:</span>
              {(['all', 'en', 'gu', 'hi'] as const).map((lang) => {
                const isActive = activeLanguage === lang;
                const href = lang === 'all' ? '/' : `/?lang=${lang}`;
                return (
                  <Link
                    key={lang}
                    href={href}
                    className={`px-1.5 py-0.5 rounded text-[11px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--brand-navy)] text-white'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--brand-navy)]'
                    }`}
                  >
                    {lang === 'all' ? 'All' : LANGUAGE_LABELS[lang].short}
                  </Link>
                );
              })}
            </div>

            <Link
              href="/archive"
              className="inline-flex items-center gap-1 hover:text-[var(--brand-navy)] font-medium"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
            </Link>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--brand-navy)] text-white rounded text-xs font-medium hover:bg-[var(--brand-navy-dark)] transition-colors"
            >
              <PenSquare className="w-3.5 h-3.5" />
              <span>Write Article</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Classic Broadsheet Masthead */}
      <div className="broadsheet-container py-5 md:py-6 text-center">
        <Link href="/" className="inline-block group">
          <h1 className="font-masthead text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[var(--brand-navy-dark)] group-hover:text-[var(--brand-navy)] transition-colors">
            {settings.siteName}
          </h1>
        </Link>
        <p className="mt-1.5 text-xs sm:text-sm uppercase tracking-[0.22em] text-[var(--ink-muted)] font-medium">
          {settings.tagline}
        </p>
      </div>

      {/* Sticky Section Navigation */}
      <nav
        aria-label="Primary sections"
        className="sticky top-0 z-30 bg-[var(--paper-bg)]/95 backdrop-blur-sm double-rule-top border-b-2 border-[var(--brand-navy)]"
      >
        <div className="broadsheet-container flex items-center gap-1 overflow-x-auto no-scrollbar whitespace-nowrap py-2.5 text-sm font-semibold">
          <Link
            href="/"
            className={`px-3 py-1 rounded-sm transition-colors ${
              activeCategory === 'home'
                ? 'bg-[var(--brand-navy)] text-white'
                : 'text-[var(--ink-primary)] hover:text-[var(--brand-crimson)]'
            }`}
          >
            Front Page
          </Link>

          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <Link
                key={cat.id}
                href={`/section/${cat.id}`}
                className={`px-3 py-1 rounded-sm transition-colors ${
                  isActive
                    ? 'bg-[var(--brand-navy)] text-white'
                    : 'text-[var(--ink-primary)] hover:text-[var(--brand-crimson)]'
                }`}
              >
                {cat.label}
              </Link>
            );
          })}

          <Link
            href="/archive"
            className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-sm transition-colors ${
              activeCategory === 'archive'
                ? 'bg-[var(--brand-crimson)] text-white'
                : 'text-[var(--brand-navy)] hover:text-[var(--brand-crimson)]'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Archive (Old &amp; New)</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
