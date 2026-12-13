import type { Article, ArticleLanguage } from '@/types/news';

export type ArticleBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'takeaway'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'paragraph'; text: string };

function stripUnsafeTags(input: string): string {
  return input.replace(/<[^>]*>/g, '');
}

export function createSlug(title: string, fallbackId?: string): string {
  const ascii = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);

  if (ascii.length >= 3) {
    return fallbackId ? `${ascii}-${fallbackId.replace(/[^a-z0-9-]/gi, '').toLowerCase()}` : ascii;
  }

  const suffix = fallbackId
    ? fallbackId.replace(/[^a-z0-9-]/gi, '').toLowerCase()
    : Date.now().toString(36);
  return `story-${suffix || 'post'}`;
}

export function estimateReadingTime(content: string): number {
  const words = content
    .replace(/\[!TAKEAWAY\]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export function parseArticleBlocks(content: string): ArticleBlock[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ArticleBlock[] = [];
  let listBuffer: string[] = [];
  let paraBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push({ type: 'list', items: listBuffer });
      listBuffer = [];
    }
  };

  const flushParagraph = () => {
    if (paraBuffer.length > 0) {
      blocks.push({ type: 'paragraph', text: stripUnsafeTags(paraBuffer.join(' ')) });
      paraBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      continue;
    }

    if (line.startsWith('## ')) {
      flushList();
      flushParagraph();
      blocks.push({ type: 'h2', text: stripUnsafeTags(line.slice(3).trim()) });
      continue;
    }

    if (line.startsWith('### ')) {
      flushList();
      flushParagraph();
      blocks.push({ type: 'h3', text: stripUnsafeTags(line.slice(4).trim()) });
      continue;
    }

    if (line.startsWith('> ')) {
      flushList();
      flushParagraph();
      blocks.push({ type: 'quote', text: stripUnsafeTags(line.slice(2).trim()) });
      continue;
    }

    if (line.startsWith('[!TAKEAWAY]')) {
      flushList();
      flushParagraph();
      blocks.push({
        type: 'takeaway',
        text: stripUnsafeTags(line.replace('[!TAKEAWAY]', '').trim()),
      });
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      flushParagraph();
      listBuffer.push(stripUnsafeTags(line.slice(2).trim()));
      continue;
    }

    flushList();
    paraBuffer.push(line);
  }

  flushList();
  flushParagraph();
  return blocks;
}

export function formatDisplayDate(isoDate: string, language: ArticleLanguage = 'en'): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  const locale = language === 'gu' ? 'gu-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function buildNewsArticleJsonLd(
  article: Article,
  siteUrl: string,
  siteName: string,
): Record<string, unknown> {
  const cleanSiteUrl = siteUrl.replace(/\/$/, '');
  const articleUrl = `${cleanSiteUrl}/article/${article.slug}`;
  const imageUrl = article.coverImage.startsWith('http')
    ? article.coverImage
    : `${cleanSiteUrl}${article.coverImage.startsWith('/') ? '' : '/'}${article.coverImage}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.seoDescription || article.summary,
    inLanguage: article.language,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: {
      '@type': 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: siteName,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    image: [imageUrl],
    articleSection: article.category,
  };
}
