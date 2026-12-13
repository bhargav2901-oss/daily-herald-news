'use client';

import { useState, type FormEvent, type ChangeEvent } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  CheckCircle2,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Lock,
  LogOut,
  MonitorSmartphone,
  PenSquare,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import {
  CATEGORIES,
  LANGUAGE_LABELS,
  type AnalyticsSummary,
  type Article,
  type ArticleCategory,
  type ArticleLanguage,
  type SiteSettings,
} from '@/types/news';
import { formatDisplayDate, parseArticleBlocks } from '@/lib/article-utils';

interface AdminStudioClientProps {
  initialAuthenticated: boolean;
  initialArticles: Article[];
  initialSettings: SiteSettings;
  initialAnalytics: AnalyticsSummary | null;
  storageInfo: { mode: 'supabase' | 'local'; usingDefaultPassword: boolean };
}

const PRESET_COVERS = [
  { label: 'National Grid', url: '/images/national-grid.svg' },
  { label: 'World Diplomacy', url: '/images/world-diplomacy.svg' },
  { label: 'Business Markets', url: '/images/business-markets.svg' },
  { label: 'Tech & AI', url: '/images/tech-ai.svg' },
  { label: 'Explained / Learn', url: '/images/explained-economy.svg' },
  { label: 'Opinion Desk', url: '/images/opinion-desk.svg' },
];

function toDateInputValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export function AdminStudioClient({
  initialAuthenticated,
  initialArticles,
  initialSettings,
  initialAnalytics,
  storageInfo,
}: AdminStudioClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<'compose' | 'articles' | 'analytics' | 'settings'>(
    'compose',
  );
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(initialAnalytics);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Composer form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<ArticleCategory>('national');
  const [language, setLanguage] = useState<ArticleLanguage>('en');
  const [author, setAuthor] = useState('Editorial Desk');
  const [coverImage, setCoverImage] = useState('/images/national-grid.svg');
  const [imageCaption, setImageCaption] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [publishedDate, setPublishedDate] = useState(new Date().toISOString().slice(0, 10));
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBreaking, setIsBreaking] = useState(false);
  const [seoDescription, setSeoDescription] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  // Manager filters
  const [filterSearch, setFilterSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const resetComposer = () => {
    setEditingId(null);
    setTitle('');
    setSummary('');
    setContent('');
    setCategory('national');
    setLanguage('en');
    setAuthor('Editorial Desk');
    setCoverImage('/images/national-grid.svg');
    setImageCaption('');
    setTagsText('');
    setPublishedDate(new Date().toISOString().slice(0, 10));
    setIsFeatured(false);
    setIsBreaking(false);
    setSeoDescription('');
    setShowPreview(false);
  };

  const refreshArticles = async () => {
    const res = await fetch('/api/articles?status=all');
    if (res.ok) {
      const data = (await res.json()) as { articles: Article[] };
      setArticles(data.articles);
    }
  };

  const refreshAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch('/api/analytics');
      if (res.ok) {
        const data = (await res.json()) as { summary: AnalyticsSummary };
        setAnalytics(data.summary);
      }
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setAuthError('Incorrect password. Please try again.');
        return;
      }
      setAuthenticated(true);
      setPassword('');
      await Promise.all([refreshArticles(), refreshAnalytics()]);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    setAuthenticated(false);
  };

  const insertSnippet = (snippet: string) => {
    setContent((prev) => (prev.trim() ? `${prev.trimEnd()}\n\n${snippet}` : snippet));
  };

  const handleImageFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      notify('err', 'Please choose an image under 1.5 MB (or paste an image URL).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverImage(reader.result);
        notify('ok', 'Image attached to article!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveArticle = async (status: 'published' | 'draft') => {
    if (!title.trim() || !summary.trim() || !content.trim()) {
      notify('err', 'Please fill in Headline, Summary, and Article Body.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title,
        summary,
        content,
        category,
        language,
        author,
        coverImage,
        imageCaption,
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        publishedAt: new Date(`${publishedDate}T09:00:00.000Z`).toISOString(),
        status,
        isFeatured,
        isBreaking,
        seoDescription: seoDescription || summary,
      };

      const url = editingId ? `/api/articles/${editingId}` : '/api/articles';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        notify('err', err.error || 'Could not save article.');
        return;
      }

      await refreshArticles();
      notify(
        'ok',
        editingId
          ? 'Article updated successfully!'
          : status === 'published'
            ? 'Article published live!'
            : 'Saved to drafts!',
      );
      resetComposer();
      setActiveTab('articles');
    } finally {
      setSaving(false);
    }
  };

  const startEditArticle = (art: Article) => {
    setEditingId(art.id);
    setTitle(art.title);
    setSummary(art.summary);
    setContent(art.content);
    setCategory(art.category);
    setLanguage(art.language);
    setAuthor(art.author);
    setCoverImage(art.coverImage);
    setImageCaption(art.imageCaption);
    setTagsText(art.tags.join(', '));
    setPublishedDate(toDateInputValue(art.publishedAt));
    setIsFeatured(art.isFeatured);
    setIsBreaking(art.isBreaking);
    setSeoDescription(art.seoDescription);
    setActiveTab('compose');
  };

  const togglePublishStatus = async (art: Article) => {
    const nextStatus = art.status === 'published' ? 'draft' : 'published';
    const res = await fetch(`/api/articles/${art.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await refreshArticles();
      notify('ok', `Article marked as ${nextStatus}.`);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!window.confirm('Delete this article permanently?')) return;
    const res = await fetch(`/api/articles/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshArticles();
      notify('ok', 'Article deleted.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const data = (await res.json()) as { settings: SiteSettings };
        setSettings(data.settings);
        notify('ok', 'Site & AdSense settings saved!');
      } else {
        notify('err', 'Failed to update settings.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[var(--paper-warm)] flex flex-col justify-center items-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-[var(--rule-hairline)] shadow-sm p-6 sm:p-8">
          <div className="text-center border-b border-[var(--rule-hairline)] pb-4 mb-6">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[var(--brand-navy)] text-white mb-3">
              <Lock className="w-5 h-5" />
            </span>
            <h1 className="font-masthead text-2xl font-bold text-[var(--brand-navy-dark)]">
              Writer Studio Login
            </h1>
            <p className="text-xs text-[var(--ink-muted)] mt-1">
              Publish news, archive articles, and manage Google AdSense slots
            </p>
          </div>

          {storageInfo.usingDefaultPassword && (
            <div className="mb-5 p-3 bg-amber-50 border border-amber-200 text-xs text-amber-900 rounded">
              <strong>Demo Mode Password:</strong> Enter <code className="font-mono font-bold">admin123</code> to sign in locally. Set <code className="font-mono">ADMIN_PASSWORD</code> in your hosting environment before going live.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3 py-2.5 text-sm border border-[var(--rule-hairline)] rounded focus:outline-none focus:border-[var(--brand-navy)]"
              />
            </div>

            {authError && <p className="text-xs text-[var(--brand-crimson)] font-medium">{authError}</p>}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 bg-[var(--brand-navy)] text-white text-sm font-semibold rounded hover:bg-[var(--brand-navy-dark)] cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Open Writer Studio'}
            </button>
          </form>

          <div className="mt-5 text-center">
            <Link href="/" className="text-xs text-[var(--brand-navy)] hover:underline">
              ← Back to Front Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredArticles = articles.filter((art) => {
    const matchesCat = filterCategory === 'all' || art.category === filterCategory;
    const term = filterSearch.trim().toLowerCase();
    const matchesSearch =
      !term ||
      art.title.toLowerCase().includes(term) ||
      art.author.toLowerCase().includes(term) ||
      art.tags.some((t) => t.toLowerCase().includes(term));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[var(--paper-warm)]">
      {/* Studio Top Bar */}
      <header className="bg-[#101822] text-white border-b-2 border-[var(--brand-crimson)]">
        <div className="broadsheet-container py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-masthead text-xl font-bold text-white hover:text-slate-200">
              {settings.siteName}
            </Link>
            <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              Writer Studio ({storageInfo.mode === 'supabase' ? 'Supabase Cloud' : 'Local JSON'})
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/"
              className="px-3 py-1.5 rounded border border-slate-600 hover:bg-slate-800 transition-colors"
            >
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="broadsheet-container py-6">
        {toast && (
          <div
            className={`mb-4 px-4 py-3 rounded border text-sm font-medium flex items-center gap-2 ${
              toast.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--rule-hairline)] pb-3 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('compose')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold cursor-pointer ${
              activeTab === 'compose'
                ? 'bg-[var(--brand-navy)] text-white'
                : 'bg-white border border-[var(--rule-hairline)] text-[var(--ink-primary)]'
            }`}
          >
            <PenSquare className="w-4 h-4" />
            <span>{editingId ? 'Editing Article' : 'Write New Article'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('articles')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold cursor-pointer ${
              activeTab === 'articles'
                ? 'bg-[var(--brand-navy)] text-white'
                : 'bg-white border border-[var(--rule-hairline)] text-[var(--ink-primary)]'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Manage Articles ({articles.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('analytics');
              refreshAnalytics();
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-[var(--brand-navy)] text-white'
                : 'bg-white border border-[var(--rule-hairline)] text-[var(--ink-primary)]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Visitors &amp; Analytics</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[var(--brand-navy)] text-white'
                : 'bg-white border border-[var(--rule-hairline)] text-[var(--ink-primary)]'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>AdSense &amp; Site Settings</span>
          </button>

          {editingId && activeTab === 'compose' && (
            <button
              type="button"
              onClick={resetComposer}
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-crimson)] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Start Fresh Article</span>
            </button>
          )}
        </div>

        {/* TAB 1: COMPOSE */}
        {activeTab === 'compose' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white border border-[var(--rule-hairline)] p-5 sm:p-6 space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  Headline (English, ગુજરાતી, or हिन्दी) *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter a clear, compelling newspaper headline..."
                  className="w-full px-3 py-2.5 text-base font-editorial font-bold border border-[var(--rule-hairline)] rounded focus:outline-none focus:border-[var(--brand-navy)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  Short Summary / Sub-headline *
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="1-2 sentences explaining why this story or lesson matters..."
                  className="w-full px-3 py-2 text-sm border border-[var(--rule-hairline)] rounded focus:outline-none focus:border-[var(--brand-navy)]"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]">
                    Article Content *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPreview(!showPreview)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-navy)] hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showPreview ? 'Back to Editor' : 'Preview Formatted Article'}</span>
                  </button>
                </div>

                {/* Formatting Toolbar */}
                <div className="flex flex-wrap gap-1.5 mb-2 p-2 bg-[var(--paper-warm)] border border-[var(--rule-hairline)] rounded-t text-xs">
                  <button
                    type="button"
                    onClick={() => insertSnippet('## Section Heading')}
                    className="px-2.5 py-1 bg-white border border-[var(--rule-hairline)] rounded hover:border-[var(--brand-navy)] cursor-pointer font-semibold"
                  >
                    + Heading
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('> Important quote or official statement here.')}
                    className="px-2.5 py-1 bg-white border border-[var(--rule-hairline)] rounded hover:border-[var(--brand-navy)] cursor-pointer"
                  >
                    + Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet('- First key point\n- Second key point')}
                    className="px-2.5 py-1 bg-white border border-[var(--rule-hairline)] rounded hover:border-[var(--brand-navy)] cursor-pointer"
                  >
                    + Bullet List
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertSnippet(
                        '[!TAKEAWAY] Key Takeaway: Summarize what the reader learned in 1-2 sentences.',
                      )
                    }
                    className="px-2.5 py-1 bg-[#eef4f8] border border-[var(--brand-navy)] text-[var(--brand-navy)] rounded font-semibold cursor-pointer"
                  >
                    + Key Takeaway Box
                  </button>
                </div>

                {showPreview ? (
                  <div className="min-h-[320px] p-4 border border-[var(--rule-hairline)] rounded-b bg-[var(--paper-warm)] space-y-4 font-editorial">
                    {parseArticleBlocks(content).map((b, i) => {
                      if (b.type === 'h2')
                        return (
                          <h2 key={i} className="text-xl font-bold text-[var(--brand-navy)]">
                            {b.text}
                          </h2>
                        );
                      if (b.type === 'h3')
                        return (
                          <h3 key={i} className="text-lg font-bold">
                            {b.text}
                          </h3>
                        );
                      if (b.type === 'quote')
                        return (
                          <blockquote key={i} className="border-l-4 border-[var(--brand-crimson)] pl-3 italic">
                            {b.text}
                          </blockquote>
                        );
                      if (b.type === 'takeaway')
                        return (
                          <div key={i} className="p-3 bg-blue-50 border-l-4 border-[var(--brand-navy)] font-sans text-sm">
                            <strong>Key Takeaway:</strong> {b.text}
                          </div>
                        );
                      if (b.type === 'list')
                        return (
                          <ul key={i} className="list-disc pl-6 space-y-1 text-sm">
                            {b.items.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        );
                      return <p key={i}>{b.text}</p>;
                    })}
                  </div>
                ) : (
                  <textarea
                    rows={14}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your full article here in English, Gujarati, or Hindi. Use ## for headings and [!TAKEAWAY] for learning summary boxes..."
                    className="w-full px-3 py-2.5 text-sm leading-relaxed border border-[var(--rule-hairline)] rounded-b focus:outline-none focus:border-[var(--brand-navy)]"
                  />
                )}
              </div>
            </div>

            {/* Metadata & Publishing Sidebar */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bg-white border border-[var(--rule-hairline)] p-5 space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] border-b border-[var(--rule-hairline)] pb-2">
                  Publishing Controls
                </h2>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                      className="w-full px-2.5 py-2 text-sm border border-[var(--rule-hairline)] rounded"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">Language</label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as ArticleLanguage)}
                      className="w-full px-2.5 py-2 text-sm border border-[var(--rule-hairline)] rounded"
                    >
                      {(['en', 'gu', 'hi'] as const).map((l) => (
                        <option key={l} value={l}>
                          {LANGUAGE_LABELS[l].name} ({LANGUAGE_LABELS[l].native})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Publish Date (Backdate for Old Archive)
                  </label>
                  <input
                    type="date"
                    value={publishedDate}
                    onChange={(e) => setPublishedDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm border border-[var(--rule-hairline)] rounded"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Author Name</label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm border border-[var(--rule-hairline)] rounded"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="India, Economy, Guide"
                    className="w-full px-2.5 py-2 text-sm border border-[var(--rule-hairline)] rounded"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                    />
                    <span>Feature as Front Page Lead Story</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isBreaking}
                      onChange={(e) => setIsBreaking(e.target.checked)}
                    />
                    <span>Show in Latest News Ticker</span>
                  </label>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveArticle('published')}
                    className="w-full py-2.5 bg-[var(--brand-navy)] text-white text-sm font-bold rounded hover:bg-[var(--brand-navy-dark)] cursor-pointer disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : editingId ? 'Update & Publish' : 'Publish Article Live'}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveArticle('draft')}
                    className="w-full py-2 bg-[var(--paper-warm)] border border-[var(--rule-hairline)] text-sm font-semibold rounded hover:bg-[var(--paper-tint)] cursor-pointer"
                  >
                    Save as Draft
                  </button>
                </div>
              </div>

              {/* Cover Image Panel */}
              <div className="bg-white border border-[var(--rule-hairline)] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)]">
                  <ImageIcon className="w-4 h-4" />
                  <span>Cover Image</span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {PRESET_COVERS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setCoverImage(preset.url)}
                      className={`text-[11px] px-2 py-1 rounded border cursor-pointer truncate ${
                        coverImage === preset.url
                          ? 'bg-[var(--brand-navy)] text-white border-[var(--brand-navy)]'
                          : 'bg-[var(--paper-warm)] border-[var(--rule-hairline)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="Paste image URL or upload below"
                  className="w-full px-2.5 py-2 text-xs border border-[var(--rule-hairline)] rounded"
                />

                <label className="block text-xs text-[var(--brand-navy)] font-semibold cursor-pointer hover:underline">
                  Upload local image file (PNG/JPG/WebP)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileUpload}
                    className="hidden"
                  />
                </label>

                <input
                  type="text"
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="Optional photo caption"
                  className="w-full px-2.5 py-2 text-xs border border-[var(--rule-hairline)] rounded"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MANAGE ARTICLES */}
        {activeTab === 'articles' && (
          <div className="bg-white border border-[var(--rule-hairline)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <input
                type="text"
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
                placeholder="Search articles by title, author, tag..."
                className="w-full sm:w-72 px-3 py-2 text-sm border border-[var(--rule-hairline)] rounded"
              />

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 text-sm border border-[var(--rule-hairline)] rounded"
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[var(--rule-strong)] text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                    <th className="py-2.5 pr-4">Headline</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Lang</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--rule-hairline)]">
                  {filteredArticles.map((art) => (
                    <tr key={art.id} className="hover:bg-[var(--paper-warm)]">
                      <td className="py-3 pr-4 max-w-md">
                        <div className="font-semibold text-[var(--ink-primary)] line-clamp-1">
                          {art.title}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">By {art.author}</div>
                      </td>
                      <td className="py-3 px-3 capitalize text-xs font-medium">{art.category}</td>
                      <td className="py-3 px-3 text-xs">{LANGUAGE_LABELS[art.language].short}</td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        {formatDisplayDate(art.publishedAt, art.language)}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => togglePublishStatus(art)}
                          className={`px-2 py-0.5 rounded text-xs font-semibold cursor-pointer ${
                            art.status === 'published'
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {art.status === 'published' ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap space-x-2">
                        {art.status === 'published' && (
                          <Link
                            href={`/article/${art.slug}`}
                            className="text-xs text-[var(--brand-navy)] hover:underline font-medium"
                          >
                            View
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => startEditArticle(art)}
                          className="text-xs text-[var(--ink-primary)] hover:underline font-medium cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteArticle(art.id)}
                          aria-label="Delete article"
                          className="inline-flex items-center text-xs text-[var(--brand-crimson)] hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: VISITORS & ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white border border-[var(--rule-hairline)] p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-masthead text-2xl font-bold">
                  Visitors &amp; Traffic Dashboard
                </h2>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Live reader counts, top articles, devices, traffic sources (Google, WhatsApp, Direct), and visitor locations.
                </p>
              </div>
              <button
                type="button"
                onClick={refreshAnalytics}
                disabled={loadingAnalytics}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[var(--brand-navy)] text-white text-xs font-semibold rounded hover:bg-[var(--brand-navy-dark)] cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingAnalytics ? 'animate-spin' : ''}`} />
                <span>{loadingAnalytics ? 'Refreshing...' : 'Refresh Live Data'}</span>
              </button>
            </div>

            {analytics ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-[var(--rule-hairline)] p-4">
                    <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[var(--ink-muted)] font-bold">
                      <span>Total Page Views</span>
                      <Eye className="w-4 h-4 text-[var(--brand-navy)]" />
                    </div>
                    <div className="mt-2 text-3xl font-extrabold font-masthead text-[var(--ink-primary)]">
                      {analytics.totalViews.toLocaleString()}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-1">Recorded site visits</div>
                  </div>

                  <div className="bg-white border border-[var(--rule-hairline)] p-4">
                    <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[var(--ink-muted)] font-bold">
                      <span>Unique Visitors</span>
                      <Users className="w-4 h-4 text-[var(--brand-crimson)]" />
                    </div>
                    <div className="mt-2 text-3xl font-extrabold font-masthead text-[var(--ink-primary)]">
                      {analytics.uniqueVisitors.toLocaleString()}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-1">Distinct reader browsers</div>
                  </div>

                  <div className="bg-white border border-[var(--rule-hairline)] p-4">
                    <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[var(--ink-muted)] font-bold">
                      <span>Today&apos;s Views</span>
                      <BarChart3 className="w-4 h-4 text-emerald-700" />
                    </div>
                    <div className="mt-2 text-3xl font-extrabold font-masthead text-[var(--ink-primary)]">
                      {analytics.todayViews.toLocaleString()}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-1">
                      {analytics.todayUnique} unique readers today
                    </div>
                  </div>

                  <div className="bg-white border border-[var(--rule-hairline)] p-4">
                    <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[var(--ink-muted)] font-bold">
                      <span>Top Device &amp; Country</span>
                      <MonitorSmartphone className="w-4 h-4 text-[var(--brand-navy)]" />
                    </div>
                    <div className="mt-2 text-xl font-bold text-[var(--ink-primary)]">
                      {analytics.deviceBreakdown[0]?.label || 'Desktop'} ·{' '}
                      {analytics.countryBreakdown[0]?.label || 'Local'}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-1">
                      Primary audience profile
                    </div>
                  </div>
                </div>

                {/* 7-Day Traffic + Breakdown Panels */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 bg-white border border-[var(--rule-hairline)] p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] mb-4">
                      Last 7 Days Traffic
                    </h3>
                    <div className="flex items-end gap-2 h-40 border-b border-[var(--rule-hairline)] pb-2">
                      {(() => {
                        const maxViews = Math.max(1, ...analytics.dailySeries.map((d) => d.views));
                        return analytics.dailySeries.map((day) => {
                          const barPx = day.views === 0 ? 4 : Math.max(12, Math.round((day.views / maxViews) * 96));
                          return (
                            <div
                              key={day.date}
                              className="flex-1 h-full flex flex-col items-center justify-end gap-1"
                            >
                              <span className="text-[11px] font-bold text-[var(--ink-primary)]">
                                {day.views}
                              </span>
                              <div
                                className={`w-full max-w-[32px] rounded-t ${
                                  day.views === 0 ? 'bg-slate-200' : 'bg-[var(--brand-navy)]'
                                }`}
                                style={{ height: `${barPx}px` }}
                                title={`${day.date}: ${day.views} views`}
                              />
                              <span className="text-[10px] text-[var(--ink-muted)]">
                                {day.date.slice(5)}
                              </span>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white border border-[var(--rule-hairline)] p-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] mb-3">
                        Where Readers Came From
                      </h3>
                      <ul className="space-y-2 text-xs">
                        {analytics.sourceBreakdown.slice(0, 5).map((item) => (
                          <li key={item.label} className="flex justify-between gap-2">
                            <span className="truncate font-medium">{item.label}</span>
                            <span className="font-bold">{item.count}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white border border-[var(--rule-hairline)] p-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] mb-3">
                        Devices Used
                      </h3>
                      <ul className="space-y-2 text-xs">
                        {analytics.deviceBreakdown.map((item) => (
                          <li key={item.label} className="flex justify-between gap-2">
                            <span className="font-medium">{item.label}</span>
                            <span className="font-bold">{item.count}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white border border-[var(--rule-hairline)] p-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] mb-3 flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5" />
                        <span>Locations</span>
                      </h3>
                      <ul className="space-y-2 text-xs">
                        {analytics.countryBreakdown.slice(0, 5).map((item) => (
                          <li key={item.label} className="flex justify-between gap-2">
                            <span className="font-medium">{item.label}</span>
                            <span className="font-bold">{item.count}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Top Articles + Recent Visitor Log */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 bg-white border border-[var(--rule-hairline)] p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-crimson)] mb-3">
                      Most Read Articles
                    </h3>
                    <ol className="space-y-3 text-sm">
                      {[...articles]
                        .sort((a, b) => b.views - a.views)
                        .slice(0, 6)
                        .map((art, i) => (
                          <li key={art.id} className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-2 min-w-0">
                              <span className="font-bold text-[var(--brand-navy)]">{i + 1}.</span>
                              <span className="line-clamp-2 font-medium">{art.title}</span>
                            </div>
                            <span className="shrink-0 text-xs font-bold px-2 py-0.5 bg-[var(--paper-warm)] border border-[var(--rule-hairline)] rounded">
                              {art.views.toLocaleString()} views
                            </span>
                          </li>
                        ))}
                    </ol>
                  </div>

                  <div className="lg:col-span-7 bg-white border border-[var(--rule-hairline)] p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-navy)] mb-3">
                      Recent Visitor Activity Log
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[var(--rule-strong)] text-[var(--ink-muted)] uppercase">
                            <th className="py-2 pr-3">Page / Article</th>
                            <th className="py-2 px-2">Location</th>
                            <th className="py-2 px-2">Device</th>
                            <th className="py-2 px-2">Source</th>
                            <th className="py-2 pl-2 text-right">Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--rule-hairline)]">
                          {analytics.recentVisits.map((visit) => (
                            <tr key={visit.id}>
                              <td className="py-2.5 pr-3 max-w-[200px] truncate font-medium">
                                {visit.articleTitle || visit.path}
                              </td>
                              <td className="py-2.5 px-2 whitespace-nowrap">
                                {visit.city}, {visit.country}
                              </td>
                              <td className="py-2.5 px-2 whitespace-nowrap">
                                {visit.device} ({visit.browser})
                              </td>
                              <td className="py-2.5 px-2 whitespace-nowrap">{visit.source}</td>
                              <td className="py-2.5 pl-2 text-right whitespace-nowrap text-[var(--ink-muted)]">
                                {new Date(visit.createdAt).toLocaleString('en-IN', {
                                  month: 'short',
                                  day: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="bg-[#f4f7fa] border border-[var(--brand-navy)]/30 p-4 text-xs text-[var(--ink-secondary)] leading-relaxed">
                  <strong>Privacy &amp; External Tools Note:</strong> Websites never reveal a reader&apos;s personal name or phone number unless they submit a form. For deeper real-time reports (Google Search keywords, age/interest demographics, and ad earnings), connect free <strong>Google Analytics 4</strong> in the <em>AdSense &amp; Site Settings</em> tab and check your <strong>Google AdSense</strong> &amp; <strong>Vercel Analytics</strong> dashboards.
                </div>
              </>
            ) : (
              <div className="bg-white border border-[var(--rule-hairline)] p-8 text-center text-sm text-[var(--ink-muted)]">
                Loading visitor statistics...
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ADSENSE & SITE SETTINGS */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-[var(--rule-hairline)] p-6 space-y-6 max-w-3xl"
          >
            <div>
              <h2 className="font-masthead text-2xl font-bold">Publication Identity</h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                Customize your newspaper name and tagline anytime.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Website / Masthead Name</label>
                <input
                  type="text"
                  value={settings.siteName}
                  onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[var(--rule-hairline)] rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Edition Subtitle</label>
                <input
                  type="text"
                  value={settings.edition}
                  onChange={(e) => setSettings({ ...settings, edition: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[var(--rule-hairline)] rounded"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase mb-1">Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[var(--rule-hairline)] rounded"
              />
            </div>

            <div className="pt-4 border-t border-[var(--rule-hairline)] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-masthead text-2xl font-bold">Google AdSense Monetization</h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Paste your AdSense Publisher ID once Google approves your domain.
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.adsenseEnabled}
                    onChange={(e) =>
                      setSettings({ ...settings, adsenseEnabled: e.target.checked })
                    }
                  />
                  <span>Show Ad Slots</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Google AdSense Publisher ID
                </label>
                <input
                  type="text"
                  value={settings.adsenseClientId}
                  onChange={(e) => setSettings({ ...settings, adsenseClientId: e.target.value })}
                  placeholder="ca-pub-1234567890123456"
                  className="w-full px-3 py-2 text-sm font-mono border border-[var(--rule-hairline)] rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  Google Analytics 4 Measurement ID (Optional, Free)
                </label>
                <input
                  type="text"
                  value={settings.gaMeasurementId || ''}
                  onChange={(e) => setSettings({ ...settings, gaMeasurementId: e.target.value })}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full px-3 py-2 text-sm font-mono border border-[var(--rule-hairline)] rounded"
                />
                <p className="text-[11px] text-[var(--ink-muted)] mt-1">
                  Paste your free Google Analytics 4 ID to unlock full real-time Google traffic &amp; keyword reports alongside the built-in Visitors tab.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    ['topLeaderboard', 'Top Leaderboard Slot ID'],
                    ['sidebarRect', 'Sidebar 300×250 Slot ID'],
                    ['sidebarSticky', 'Sticky 300×600 Slot ID'],
                    ['inFeed', 'In-Feed Banner Slot ID'],
                    ['inArticle', 'In-Article Mid-Read Slot ID'],
                    ['mobileAnchor', 'Mobile Bottom Anchor Slot ID'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold mb-1">{label}</label>
                    <input
                      type="text"
                      value={settings.adSlots[key]}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          adSlots: { ...settings.adSlots, [key]: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-mono border border-[var(--rule-hairline)] rounded"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">
                  ads.txt Content (served live at /ads.txt)
                </label>
                <textarea
                  rows={3}
                  value={settings.adsTxtContent}
                  onChange={(e) => setSettings({ ...settings, adsTxtContent: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono border border-[var(--rule-hairline)] rounded"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[var(--brand-navy)] text-white text-sm font-bold rounded hover:bg-[var(--brand-navy-dark)] cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
