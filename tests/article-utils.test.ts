import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildNewsArticleJsonLd,
  createSlug,
  estimateReadingTime,
  formatDisplayDate,
  parseArticleBlocks,
} from '../src/lib/article-utils';
import type { Article } from '../src/types/news';

test('createSlug generates clean lowercase ASCII slug for English titles', () => {
  assert.equal(
    createSlug('India Launches Solar Grid Corridor: 2026 Policy Brief!'),
    'india-launches-solar-grid-corridor-2026-policy-brief',
  );
});

test('createSlug produces non-empty safe fallback slug for Gujarati/Hindi titles', () => {
  const guSlug = createSlug('ભારતમાં ડિજિટલ પેમેન્ટ્સનો નવો રેકોર્ડ', 'gu-101');
  assert.ok(guSlug.length > 0);
  assert.match(guSlug, /^[a-z0-9-]+$/);
  assert.ok(guSlug.includes('gu-101'));

  const hiSlug = createSlug('अर्थव्यवस्था की नई रफ्तार');
  assert.ok(hiSlug.length > 0);
  assert.match(hiSlug, /^[a-z0-9-]+$/);
});

test('estimateReadingTime calculates realistic minutes with minimum 1', () => {
  assert.equal(estimateReadingTime('Short note.'), 1);
  const longText = Array.from({ length: 450 }, () => 'journalism').join(' ');
  assert.equal(estimateReadingTime(longText), 3);
});

test('parseArticleBlocks parses headings, quotes, lists, takeaways, and strips raw HTML tags', () => {
  const input = [
    '## Policy Overview',
    'First paragraph with **bold insight** and <script>alert(1)</script> safety.',
    '> Accountability starts with transparent budgets.',
    '- Point one',
    '- Point two',
    '[!TAKEAWAY] Citizens can track local funds via open portals.',
  ].join('\n\n');

  const blocks = parseArticleBlocks(input);
  assert.equal(blocks[0]?.type, 'h2');
  assert.equal(blocks[0]?.text, 'Policy Overview');
  assert.equal(blocks[1]?.type, 'paragraph');
  assert.ok(!blocks[1]?.text.includes('<script>'));
  assert.equal(blocks[2]?.type, 'quote');
  assert.equal(blocks[3]?.type, 'list');
  assert.deepEqual(blocks[3]?.items, ['Point one', 'Point two']);
  assert.equal(blocks[4]?.type, 'takeaway');
});

test('formatDisplayDate formats readable date strings across languages', () => {
  const formatted = formatDisplayDate('2026-12-13T09:00:00.000Z', 'en');
  assert.ok(formatted.includes('2026'));
  assert.ok(formatted.includes('Dec'));
});

test('buildNewsArticleJsonLd builds valid schema.org NewsArticle metadata', () => {
  const article: Article = {
    id: 'art-1',
    slug: 'sample-story',
    title: 'Sample Story',
    summary: 'Short summary',
    content: 'Body text',
    category: 'national',
    language: 'en',
    author: 'Editorial Desk',
    coverImage: 'https://example.com/cover.jpg',
    imageCaption: 'Caption',
    tags: ['policy'],
    publishedAt: '2026-12-13T08:00:00.000Z',
    updatedAt: '2026-12-13T08:00:00.000Z',
    status: 'published',
    isFeatured: true,
    isBreaking: false,
    readingTimeMinutes: 2,
    views: 10,
    seoDescription: 'SEO description',
  };

  const jsonLd = buildNewsArticleJsonLd(article, 'https://dailyherald.example', 'THE DAILY HERALD');
  assert.equal(jsonLd['@type'], 'NewsArticle');
  assert.equal(jsonLd.headline, 'Sample Story');
  assert.equal(jsonLd.inLanguage, 'en');
});
