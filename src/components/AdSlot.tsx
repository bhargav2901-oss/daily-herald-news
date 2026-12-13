'use client';

import { useEffect } from 'react';
import type { AdSlotKey, SiteSettings } from '@/types/news';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  slotKey: AdSlotKey;
  settings: SiteSettings;
  className?: string;
}

const SLOT_SPECS: Record<
  AdSlotKey,
  { label: string; dimensions: string; minHeightClass: string; format: 'horizontal' | 'rectangle' | 'vertical' | 'fluid' }
> = {
  topLeaderboard: {
    label: 'Top Leaderboard Banner',
    dimensions: '728×90 Desktop / 320×50 Mobile',
    minHeightClass: 'min-h-[60px] md:min-h-[90px]',
    format: 'horizontal',
  },
  sidebarRect: {
    label: 'Sidebar Display Ad',
    dimensions: '300×250 Medium Rectangle',
    minHeightClass: 'min-h-[250px]',
    format: 'rectangle',
  },
  sidebarSticky: {
    label: 'Sticky Sidebar Skyscraper',
    dimensions: '300×600 Half Page',
    minHeightClass: 'min-h-[420px] lg:min-h-[600px]',
    format: 'vertical',
  },
  inFeed: {
    label: 'In-Feed Broadsheet Banner',
    dimensions: '970×90 / Responsive',
    minHeightClass: 'min-h-[100px]',
    format: 'horizontal',
  },
  inArticle: {
    label: 'In-Article Native Ad',
    dimensions: 'Responsive Fluid Unit',
    minHeightClass: 'min-h-[220px]',
    format: 'fluid',
  },
  mobileAnchor: {
    label: 'Mobile Sticky Anchor',
    dimensions: '320×50 Anchor',
    minHeightClass: 'min-h-[54px]',
    format: 'horizontal',
  },
};

export function AdSlot({ slotKey, settings, className = '' }: AdSlotProps) {
  const spec = SLOT_SPECS[slotKey];
  const slotId = settings.adSlots[slotKey];
  const clientId = settings.adsenseClientId?.trim();
  const isLiveAd =
    settings.adsenseEnabled &&
    Boolean(clientId) &&
    /^ca-pub-\d{10,}$/.test(clientId) &&
    !clientId.includes('0000000000') &&
    Boolean(slotId);

  useEffect(() => {
    if (!isLiveAd) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script blocked or still loading
    }
  }, [isLiveAd, slotId]);

  if (!settings.adsenseEnabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`w-full bg-[var(--ad-surface)] border border-[var(--ad-border)] flex flex-col items-center justify-center text-center px-3 py-2 ${spec.minHeightClass} ${className}`}
    >
      <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)] mb-1">
        Advertisement
      </span>
      {isLiveAd ? (
        <ins
          className="adsbygoogle block w-full"
          style={{ display: 'block' }}
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-ad-format={spec.format === 'fluid' ? 'fluid' : 'auto'}
          data-full-width-responsive="true"
        />
      ) : (
        <div className="flex flex-col items-center gap-0.5 text-[var(--ink-muted)]">
          <span className="text-xs font-medium text-[var(--ink-secondary)]">{spec.label}</span>
          <span className="text-[11px]">Google AdSense Slot · {spec.dimensions}</span>
        </div>
      )}
    </aside>
  );
}
