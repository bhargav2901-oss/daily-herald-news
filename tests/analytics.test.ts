import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateAnalytics,
  classifyTrafficSource,
  detectDeviceAndBrowser,
} from '../src/lib/analytics-utils';
import type { PageViewEvent } from '../src/types/news';

test('detectDeviceAndBrowser distinguishes Mobile, Tablet, and Desktop cleanly', () => {
  const mobile = detectDeviceAndBrowser(
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/125.0 Mobile Safari/537.36',
  );
  assert.equal(mobile.device, 'Mobile');
  assert.equal(mobile.browser, 'Chrome');

  const tablet = detectDeviceAndBrowser(
    'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15',
  );
  assert.equal(tablet.device, 'Tablet');
  assert.equal(tablet.browser, 'Safari');

  const desktop = detectDeviceAndBrowser(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Edg/126.0.0.0',
  );
  assert.equal(desktop.device, 'Desktop');
  assert.equal(desktop.browser, 'Edge');
});

test('classifyTrafficSource groups Google, WhatsApp/Social, and Direct referrers', () => {
  assert.equal(classifyTrafficSource('https://www.google.co.in/search?q=news'), 'Google Search');
  assert.equal(classifyTrafficSource('https://l.whatsapp.net/'), 'WhatsApp');
  assert.equal(classifyTrafficSource('https://t.co/xyz'), 'X / Twitter');
  assert.equal(classifyTrafficSource(''), 'Direct / Bookmark');
  assert.equal(classifyTrafficSource('http://localhost:3000/archive', 'localhost:3000'), 'Direct / Bookmark');
});

test('aggregateAnalytics computes totals, unique visitors, breakdowns, and recent list', () => {
  const today = new Date().toISOString().slice(0, 10);
  const events: PageViewEvent[] = [
    {
      id: '1',
      visitorId: 'v1',
      path: '/',
      device: 'Mobile',
      browser: 'Chrome',
      source: 'Google Search',
      country: 'IN',
      city: 'Ahmedabad',
      createdAt: `${today}T08:00:00.000Z`,
    },
    {
      id: '2',
      visitorId: 'v1',
      path: '/article/solar-grid',
      articleSlug: 'solar-grid',
      articleTitle: 'Solar Grid',
      device: 'Mobile',
      browser: 'Chrome',
      source: 'Google Search',
      country: 'IN',
      city: 'Ahmedabad',
      createdAt: `${today}T08:05:00.000Z`,
    },
    {
      id: '3',
      visitorId: 'v2',
      path: '/archive',
      device: 'Desktop',
      browser: 'Safari',
      source: 'WhatsApp',
      country: 'US',
      city: 'New York',
      createdAt: '2026-12-10T10:00:00.000Z',
    },
  ];

  const summary = aggregateAnalytics(events, today);
  assert.equal(summary.totalViews, 3);
  assert.equal(summary.uniqueVisitors, 2);
  assert.equal(summary.todayViews, 2);
  assert.equal(summary.todayUnique, 1);
  assert.equal(summary.deviceBreakdown[0]?.label, 'Mobile');
  assert.equal(summary.deviceBreakdown[0]?.count, 2);
  assert.equal(summary.countryBreakdown[0]?.label, 'IN');
  assert.equal(summary.recentVisits[0]?.id, '2');
});
