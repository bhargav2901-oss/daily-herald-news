import Link from 'next/link';
import { CATEGORIES, type SiteSettings } from '@/types/news';

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  return (
    <footer className="mt-14 bg-[#101822] text-slate-200 border-t-4 border-[var(--brand-crimson)]">
      <div className="broadsheet-container py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <h2 className="font-masthead text-2xl font-bold text-white">{settings.siteName}</h2>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">{settings.tagline}</p>
          <p className="mt-3 text-xs text-slate-400">
            Multilingual journalism &amp; public knowledge in English, Gujarati, and Hindi.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
            Sections
          </h3>
          <ul className="space-y-2 text-sm">
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <Link href={`/section/${cat.id}`} className="hover:text-white transition-colors">
                  {cat.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
            Archives &amp; Languages
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/archive" className="hover:text-white transition-colors">
                Full News Archive
              </Link>
            </li>
            <li>
              <Link href="/?lang=en" className="hover:text-white transition-colors">
                English Edition
              </Link>
            </li>
            <li>
              <Link href="/?lang=gu" className="hover:text-white transition-colors">
                ગુજરાતી આર્ટિકલ્સ
              </Link>
            </li>
            <li>
              <Link href="/?lang=hi" className="hover:text-white transition-colors">
                हिन्दी लेख
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
            Publishing &amp; Monetization
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/admin" className="hover:text-white transition-colors">
                Writer Studio / Admin Panel
              </Link>
            </li>
            <li>
              <Link href="/sitemap.xml" className="hover:text-white transition-colors">
                XML Sitemap (SEO)
              </Link>
            </li>
            <li>
              <Link href="/ads.txt" className="hover:text-white transition-colors">
                Google AdSense ads.txt
              </Link>
            </li>
            <li>
              <Link href="/robots.txt" className="hover:text-white transition-colors">
                Robots.txt
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {settings.siteName}. Built for fast reading, open archives, and sustainable ad monetization.
      </div>
    </footer>
  );
}
