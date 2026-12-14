import { Globe, Monitor, Smartphone } from 'lucide-react';
import type { MouseEvent } from 'react';
import { SECTION_LABELS, type Locale } from '../utils/i18n';
import type { AccentColorId, SectionId } from '../utils/sections';
import { getAccentPalette } from '../utils/sections';
import { buildSectionUrlPath } from '../utils/seoEngine';
import type { PortalLayoutMode } from './IPhoneFrame';

interface SiteFooterProps {
  locale: Locale;
  accentColor: AccentColorId;
  activeSectionId: SectionId;
  layoutMode: PortalLayoutMode;
  onToggleLayoutMode: () => void;
  onSelectSection: (id: SectionId) => void;
}

const FOOTER_SECTION_IDS: readonly SectionId[] = [
  'asosiy',
  'universities',
  'flags-countries',
  'ielts',
  'sat',
  'upgrade',
  'aloqa',
];

export function SiteFooter({
  locale,
  accentColor,
  activeSectionId,
  layoutMode,
  onToggleLayoutMode,
  onSelectSection,
}: SiteFooterProps) {
  const palette = getAccentPalette(accentColor);

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, sectionId: SectionId) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    onSelectSection(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      role="contentinfo"
      data-testid="site-footer"
      className="mt-1 rounded-[22px] bg-white/42 dark:bg-slate-950/38 border border-white/50 dark:border-white/12 px-4 py-3.5 sm:px-5 flex flex-col gap-3 backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
          <Globe className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
          <span>Prepare to University 2027-2035</span>
          <span className="text-[11px] font-normal text-slate-600 dark:text-slate-300">
            · Global Ta’lim va Ma’lumot Portali
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="footer-sitemap-link"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:underline px-2 py-1"
          >
            <span>Sitemap XML</span>
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="footer-robots-link"
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:underline px-2 py-1"
          >
            <span>Robots.txt</span>
          </a>
          <button
            type="button"
            onClick={onToggleLayoutMode}
            data-testid="toggle-layout-mode-btn"
            className="inline-flex items-center gap-1.5 min-h-[30px] px-3 rounded-full bg-white/70 dark:bg-white/12 border border-slate-900/10 dark:border-white/15 text-[11px] font-semibold text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-white/20 cursor-pointer transition-colors"
          >
            {layoutMode === 'web' ? (
              <>
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>iPhone ramka</span>
              </>
            ) : (
              <>
                <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sayt rejimi</span>
              </>
            )}
          </button>
        </div>
      </div>

      <nav
        aria-label="Sayt xaritasi havolalari"
        className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-900/8 dark:border-white/10 pt-2.5"
      >
        {FOOTER_SECTION_IDS.map((id) => {
          const href = buildSectionUrlPath(id);
          const label = SECTION_LABELS[id][locale];
          const isCurrent = activeSectionId === id;
          return (
            <a
              key={id}
              href={href}
              onClick={(e) => handleLinkClick(e, id)}
              data-testid={`footer-nav-${id}`}
              aria-current={isCurrent ? 'page' : undefined}
              className={`text-xs transition-colors hover:underline ${
                isCurrent
                  ? `font-bold ${palette.textAccentClass}`
                  : 'font-medium text-slate-700 dark:text-slate-300'
              }`}
            >
              {label}
            </a>
          );
        })}
      </nav>
    </footer>
  );
}
