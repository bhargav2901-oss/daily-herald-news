-- Run this SQL inside your Supabase SQL Editor when upgrading from Local Demo Mode to Free Cloud Hosting.

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  summary text not null,
  content text not null,
  category text not null check (category in ('national', 'world', 'business', 'tech', 'explained', 'opinion')),
  language text not null default 'en' check (language in ('en', 'gu', 'hi')),
  author text not null default 'Editorial Desk',
  cover_image text not null default '/images/national-grid.svg',
  image_caption text not null default '',
  tags text[] not null default '{}',
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'published' check (status in ('published', 'draft')),
  is_featured boolean not null default false,
  is_breaking boolean not null default false,
  reading_time_minutes int not null default 2,
  views int not null default 0,
  seo_description text not null default ''
);

create index if not exists articles_published_idx on public.articles (status, published_at desc);
create index if not exists articles_category_idx on public.articles (category, published_at desc);

create table if not exists public.site_settings (
  id int primary key default 1,
  site_name text not null default 'THE DAILY HERALD',
  tagline text not null default 'Independent Journalism & Public Knowledge',
  edition text not null default 'India & Global Digital Edition',
  adsense_enabled boolean not null default true,
  adsense_client_id text not null default 'ca-pub-0000000000000000',
  ga_measurement_id text not null default '',
  ads_txt_content text not null default '',
  ad_slots jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  path text not null,
  article_slug text,
  article_title text,
  device text not null default 'Desktop',
  browser text not null default 'Chrome',
  source text not null default 'Direct / Bookmark',
  country text not null default 'Unknown',
  city text not null default 'Unknown',
  created_at timestamptz not null default now()
);

create index if not exists page_views_created_idx on public.page_views (created_at desc);

-- Enable Row Level Security
alter table public.articles enable row level security;
alter table public.site_settings enable row level security;
alter table public.page_views enable row level security;

-- Public readers can read published articles and site settings
create policy "Public read published articles"
  on public.articles for select
  using (status = 'published');

create policy "Public read site settings"
  on public.site_settings for select
  using (true);

create policy "Public insert page views"
  on public.page_views for insert
  with check (true);

-- Authenticated admin users can manage all articles, settings, and read analytics
create policy "Authenticated manage articles"
  on public.articles for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated manage settings"
  on public.site_settings for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated read page views"
  on public.page_views for select
  to authenticated
  using (true);
