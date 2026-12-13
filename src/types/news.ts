export type ArticleCategory =
  | 'national'
  | 'world'
  | 'business'
  | 'tech'
  | 'explained'
  | 'opinion';

export type ArticleLanguage = 'en' | 'gu' | 'hi';

export type ArticleStatus = 'published' | 'draft';

export type AdSlotKey =
  | 'topLeaderboard'
  | 'sidebarRect'
  | 'sidebarSticky'
  | 'inFeed'
  | 'inArticle'
  | 'mobileAnchor';

export interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: ArticleCategory;
  language: ArticleLanguage;
  author: string;
  coverImage: string;
  imageCaption: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  status: ArticleStatus;
  isFeatured: boolean;
  isBreaking: boolean;
  readingTimeMinutes: number;
  views: number;
  seoDescription: string;
}

export interface ArticleInput {
  slug?: string;
  title: string;
  summary: string;
  content: string;
  category: ArticleCategory;
  language: ArticleLanguage;
  author: string;
  coverImage?: string;
  imageCaption?: string;
  tags?: string[];
  publishedAt?: string;
  status?: ArticleStatus;
  isFeatured?: boolean;
  isBreaking?: boolean;
  seoDescription?: string;
}

export interface ArticleQuery {
  category?: ArticleCategory | 'all';
  language?: ArticleLanguage | 'all';
  status?: ArticleStatus | 'all';
  search?: string;
  year?: string;
  limit?: number;
  featuredOnly?: boolean;
  breakingOnly?: boolean;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  edition: string;
  adsenseEnabled: boolean;
  adsenseClientId: string;
  gaMeasurementId: string;
  adsTxtContent: string;
  adSlots: Record<AdSlotKey, string>;
}

export type DeviceCategory = 'Mobile' | 'Desktop' | 'Tablet';

export interface PageViewEvent {
  id: string;
  visitorId: string;
  path: string;
  articleSlug?: string;
  articleTitle?: string;
  device: DeviceCategory;
  browser: string;
  source: string;
  country: string;
  city: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  todayUnique: number;
  deviceBreakdown: Array<{ label: string; count: number }>;
  sourceBreakdown: Array<{ label: string; count: number }>;
  countryBreakdown: Array<{ label: string; count: number }>;
  dailySeries: Array<{ date: string; views: number }>;
  recentVisits: PageViewEvent[];
}

export interface CategoryMeta {
  id: ArticleCategory;
  label: string;
  gujaratiLabel: string;
  description: string;
  accentColor: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'national',
    label: 'National',
    gujaratiLabel: 'નેશનલ',
    description: 'Policy, governance, states, and civic developments across India.',
    accentColor: '#133B5C',
  },
  {
    id: 'world',
    label: 'World',
    gujaratiLabel: 'વર્લ્ડ',
    description: 'Diplomacy, geopolitics, global markets, and international affairs.',
    accentColor: '#1F4E78',
  },
  {
    id: 'business',
    label: 'Business',
    gujaratiLabel: 'બિઝનેસ',
    description: 'Markets, startups, RBI policy, personal finance, and industry.',
    accentColor: '#2A5C45',
  },
  {
    id: 'tech',
    label: 'Tech',
    gujaratiLabel: 'ટેક',
    description: 'AI, digital infrastructure, science, gadgets, and cybersecurity.',
    accentColor: '#4A3F7A',
  },
  {
    id: 'explained',
    label: 'Explained',
    gujaratiLabel: 'જ્ઞાન / સમજૂતી',
    description: 'Deep-dive explainers and educational guides so readers learn clearly.',
    accentColor: '#9C4221',
  },
  {
    id: 'opinion',
    label: 'Opinion',
    gujaratiLabel: 'તંત્રીલેખ / મંતવ્ય',
    description: 'Editorials, columns, and thoughtful perspectives.',
    accentColor: '#B81D24',
  },
];

export const LANGUAGE_LABELS: Record<ArticleLanguage, { short: string; name: string; native: string }> = {
  en: { short: 'EN', name: 'English', native: 'English' },
  gu: { short: 'GU', name: 'Gujarati', native: 'ગુજરાતી' },
  hi: { short: 'HI', name: 'Hindi', native: 'हिन्दी' },
};
