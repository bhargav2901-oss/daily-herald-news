'use client';

import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';

interface ShareBarProps {
  title: string;
  slug: string;
}

export function ShareBar({ title, slug }: ShareBarProps) {
  const [copied, setCopied] = useState(false);

  const getUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/article/${slug}`;
    }
    return `/article/${slug}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${title} — ${getUrl()}`)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(getUrl())}`;

  return (
    <div className="flex flex-wrap items-center gap-2 py-3 border-y border-[var(--rule-hairline)] text-xs">
      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[var(--ink-muted)] mr-2">
        <Share2 className="w-3.5 h-3.5" />
        Share
      </span>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 rounded bg-[#1f7a4c] text-white font-medium hover:opacity-90 transition-opacity"
      >
        WhatsApp
      </a>
      <a
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 rounded bg-[#121417] text-white font-medium hover:opacity-90 transition-opacity"
      >
        Share on X
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[var(--rule-hairline)] bg-[var(--paper-warm)] text-[var(--ink-primary)] font-medium hover:bg-[var(--paper-tint)] cursor-pointer"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
      </button>
    </div>
  );
}
