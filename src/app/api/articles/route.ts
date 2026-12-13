import { NextResponse } from 'next/server';
import { createArticle, getArticles } from '@/lib/articles-repo';
import { isAdminAuthenticated } from '@/lib/auth';
import { CATEGORIES, type ArticleCategory, type ArticleInput, type ArticleLanguage } from '@/types/news';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categoryParam = searchParams.get('category');
  const languageParam = searchParams.get('language');
  const statusParam = searchParams.get('status');
  const search = searchParams.get('q') || undefined;
  const year = searchParams.get('year') || undefined;

  const isAuth = await isAdminAuthenticated();
  const status =
    isAuth && (statusParam === 'all' || statusParam === 'draft' || statusParam === 'published')
      ? statusParam
      : 'published';

  const category = CATEGORIES.some((c) => c.id === categoryParam)
    ? (categoryParam as ArticleCategory)
    : 'all';
  const language: ArticleLanguage | 'all' =
    languageParam === 'en' || languageParam === 'gu' || languageParam === 'hi'
      ? languageParam
      : 'all';

  const articles = await getArticles({ category, language, status, search, year });
  return NextResponse.json({ articles });
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<ArticleInput>;
    if (!body.title?.trim() || !body.summary?.trim() || !body.content?.trim()) {
      return NextResponse.json(
        { error: 'Title, summary, and article content are required.' },
        { status: 400 },
      );
    }

    const validCategory = CATEGORIES.some((c) => c.id === body.category)
      ? body.category!
      : 'national';
    const validLanguage: ArticleLanguage =
      body.language === 'gu' || body.language === 'hi' ? body.language : 'en';

    const created = await createArticle({
      title: body.title,
      summary: body.summary,
      content: body.content,
      category: validCategory,
      language: validLanguage,
      author: body.author || 'Editorial Desk',
      coverImage: body.coverImage,
      imageCaption: body.imageCaption,
      tags: Array.isArray(body.tags) ? body.tags : [],
      publishedAt: body.publishedAt,
      status: body.status === 'draft' ? 'draft' : 'published',
      isFeatured: Boolean(body.isFeatured),
      isBreaking: Boolean(body.isBreaking),
      seoDescription: body.seoDescription,
      slug: body.slug,
    });

    return NextResponse.json({ article: created }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create article';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
