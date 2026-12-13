import { NextResponse } from 'next/server';
import { deleteArticle, updateArticle } from '@/lib/articles-repo';
import { isAdminAuthenticated } from '@/lib/auth';
import type { ArticleInput } from '@/types/news';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const patch = (await request.json()) as Partial<ArticleInput>;
    const updated = await updateArticle(id, patch);
    if (!updated) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }
    return NextResponse.json({ article: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update article' }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteArticle(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Article not found' }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
