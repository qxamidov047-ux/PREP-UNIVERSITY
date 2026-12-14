import { ArrowRight, Calculator, Lock, Palette, UserCheck, UserPlus } from 'lucide-react';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import type { MemberAccountProvider } from '../../utils/memberWelcomeEngine';
import {
  ACCENT_PALETTES,
  getAccentPalette,
  type AccentColorId,
  type SectionId,
  type WallpaperId,
} from '../../utils/sections';

interface HomeSectionProps {
  locale: Locale;
  accentColor: AccentColorId;
  wallpaperId: WallpaperId;
  memberProfile?: {
    fullName: string;
    email: string;
    provider: MemberAccountProvider;
  } | null;
  onOpenJoinModal: () => void;
  onChangeWallpaper: (id: WallpaperId) => void;
  onChangeAccentColor: (id: AccentColorId) => void;
  onNavigateSection: (id: SectionId) => void;
  onOpenLockScreen: () => void;
  onOpenTools: () => void;
  onOpenDynamicIsland: () => void;
}

const WALLPAPERS: readonly WallpaperId[] = ['classic', 'aurora', 'amethyst'];
const ACCENTS: readonly AccentColorId[] = ['sky', 'violet', 'emerald', 'amber'];

export function HomeSection({
  locale,
  accentColor,
  wallpaperId,
  memberProfile,
  onOpenJoinModal,
  onChangeWallpaper,
  onChangeAccentColor,
  onNavigateSection,
  onOpenLockScreen,
  onOpenTools,
  onOpenDynamicIsland,
}: HomeSectionProps) {
  const palette = getAccentPalette(accentColor);

  return (
    <div
      data-testid="section-home-content"
      className="animate-glass-in w-full flex flex-col justify-between gap-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Editorial Hero & Primary Actions */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Prepare to University 2027-2035
            </p>
            <div
              data-testid="home-hero-title-row"
              className="flex flex-nowrap items-center gap-1.5 sm:gap-2.5 w-full min-w-0"
            >
              {/* Left: USA Flag + Harvard & Stanford University Logos */}
              <div
                data-testid="home-hero-brand-logos"
                className="inline-flex items-center gap-1 sm:gap-1.5 shrink-0"
              >
                {/* USA Flag */}
                <button
                  type="button"
                  onClick={() => onNavigateSection('flags-countries')}
                  title="United States of America"
                  aria-label="USA Flag"
                  data-testid="home-logo-usa"
                  className="inline-flex items-center justify-center w-7 h-5 sm:w-9 sm:h-7 rounded-lg sm:rounded-xl bg-white/85 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/18 p-0.5 shadow-sm hover:scale-105 transition-transform cursor-pointer"
                >
                  <svg
                    viewBox="0 0 60 40"
                    className="w-full h-full rounded-[4px]"
                    role="img"
                    aria-hidden="true"
                  >
                    <rect width="60" height="40" fill="#FFFFFF" />
                    <rect y="0" width="60" height="3.08" fill="#B22234" />
                    <rect y="6.15" width="60" height="3.08" fill="#B22234" />
                    <rect y="12.31" width="60" height="3.08" fill="#B22234" />
                    <rect y="18.46" width="60" height="3.08" fill="#B22234" />
                    <rect y="24.62" width="60" height="3.08" fill="#B22234" />
                    <rect y="30.77" width="60" height="3.08" fill="#B22234" />
                    <rect y="36.92" width="60" height="3.08" fill="#B22234" />
                    <rect width="26" height="21.54" fill="#3C3B6E" />
                    <g fill="#FFFFFF">
                      <circle cx="4.5" cy="4" r="1.1" />
                      <circle cx="9.8" cy="4" r="1.1" />
                      <circle cx="15.1" cy="4" r="1.1" />
                      <circle cx="20.5" cy="4" r="1.1" />
                      <circle cx="7.2" cy="7.5" r="1.1" />
                      <circle cx="12.5" cy="7.5" r="1.1" />
                      <circle cx="17.8" cy="7.5" r="1.1" />
                      <circle cx="4.5" cy="11" r="1.1" />
                      <circle cx="9.8" cy="11" r="1.1" />
                      <circle cx="15.1" cy="11" r="1.1" />
                      <circle cx="20.5" cy="11" r="1.1" />
                      <circle cx="7.2" cy="14.5" r="1.1" />
                      <circle cx="12.5" cy="14.5" r="1.1" />
                      <circle cx="17.8" cy="14.5" r="1.1" />
                      <circle cx="4.5" cy="18" r="1.1" />
                      <circle cx="9.8" cy="18" r="1.1" />
                      <circle cx="15.1" cy="18" r="1.1" />
                      <circle cx="20.5" cy="18" r="1.1" />
                    </g>
                  </svg>
                </button>

                {/* Harvard University Crest Logo */}
                <button
                  type="button"
                  onClick={() => onNavigateSection('universities')}
                  title="Harvard University"
                  aria-label="Harvard University Logo"
                  data-testid="home-logo-harvard"
                  className="inline-flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-white/90 dark:bg-slate-900/80 border border-[#A51C30]/35 dark:border-[#A51C30]/55 p-0.5 shadow-sm hover:scale-105 transition-transform cursor-pointer"
                >
                  <svg
                    viewBox="0 0 40 44"
                    className="w-full h-full"
                    role="img"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 4h32v19c0 10.2-7.2 15.8-16 19C11.2 38.8 4 33.2 4 23V4z"
                      fill="#A51C30"
                      stroke="#F3D27A"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M9 9h9v9H9zM22 9h9v9h-9zM15.5 22h9v9h-9z"
                      fill="#FFFFFF"
                      stroke="#7A1120"
                      strokeWidth="0.9"
                    />
                    <path
                      d="M11 12.2h5M11 14.8h5M24 12.2h5M24 14.8h5M17.5 25.2h5M17.5 27.8h5"
                      stroke="#A51C30"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <text
                      x="20"
                      y="37.5"
                      textAnchor="middle"
                      fontSize="5.2"
                      fontWeight="800"
                      fill="#F3D27A"
                      letterSpacing="0.8"
                    >
                      HARVARD
                    </text>
                  </svg>
                </button>

                {/* Stanford University Crest Logo */}
                <button
                  type="button"
                  onClick={() => onNavigateSection('universities')}
                  title="Stanford University"
                  aria-label="Stanford University Logo"
                  data-testid="home-logo-stanford"
                  className="inline-flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-white/90 dark:bg-slate-900/80 border border-[#8C1515]/35 dark:border-[#8C1515]/55 p-0.5 shadow-sm hover:scale-105 transition-transform cursor-pointer"
                >
                  <svg
                    viewBox="0 0 40 44"
                    className="w-full h-full"
                    role="img"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 4h32v19c0 10.2-7.2 15.8-16 19C11.2 38.8 4 33.2 4 23V4z"
                      fill="#8C1515"
                      stroke="#E2D9C8"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M26.5 13.5c0-2.6-2.7-4.3-6.5-4.3s-6.3 1.7-6.3 4.1c0 2.5 2.4 3.6 6.4 4.5 3.8.8 6.4 1.9 6.4 4.7 0 2.9-2.8 4.8-6.8 4.8-4 0-6.8-1.8-6.9-4.7"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M20 7.5l-5.5 8.5h3l-3.8 6.5h3.5l-3.2 6h12l-3.2-6h3.5l-3.8-6.5h3L20 7.5z"
                      fill="#175E54"
                      stroke="#FFFFFF"
                      strokeWidth="0.9"
                      strokeLinejoin="round"
                    />
                    <rect x="18.7" y="28.2" width="2.6" height="4.2" fill="#4D2C1D" />
                    <text
                      x="20"
                      y="38"
                      textAnchor="middle"
                      fontSize="4.8"
                      fontWeight="800"
                      fill="#FFFFFF"
                      letterSpacing="0.5"
                    >
                      STANFORD
                    </text>
                  </svg>
                </button>
              </div>

              <h1 className="text-[13px] min-[420px]:text-base sm:text-2xl lg:text-[1.7rem] xl:text-[1.95rem] font-bold tracking-tight leading-none whitespace-nowrap text-slate-900 dark:text-white">
                {t(UI_COPY.sectionsContent.homeHeroTitle, locale)}
              </h1>

              {/* Right: Uzbekistan Flag + MIT & Cambridge University Logos */}
              <div
                data-testid="home-hero-right-logos"
                className="inline-flex items-center gap-1 sm:gap-1.5 shrink-0"
              >
                {/* Uzbekistan Flag */}
                <button
                  type="button"
                  onClick={() => onNavigateSection('flags-countries')}
                  title="O‘zbekiston Respublikasi"
                  aria-label="Uzbekistan Flag"
                  data-testid="home-logo-uzbekistan"
                  className="inline-flex items-center justify-center w-7 h-5 sm:w-9 sm:h-7 rounded-lg sm:rounded-xl bg-white/85 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/18 p-0.5 shadow-sm hover:scale-105 transition-transform cursor-pointer"
                >
                  <svg
                    viewBox="0 0 60 40"
                    className="w-full h-full rounded-[4px]"
                    role="img"
                    aria-hidden="true"
                  >
                    <rect y="0" width="60" height="12.5" fill="#0099B5" />
                    <rect y="12.5" width="60" height="1.5" fill="#CE1126" />
                    <rect y="14" width="60" height="12" fill="#FFFFFF" />
                    <rect y="26" width="60" height="1.5" fill="#CE1126" />
                    <rect y="27.5" width="60" height="12.5" fill="#1EB53A" />
                    {/* Crescent */}
                    <circle cx="10.5" cy="6.25" r="4.2" fill="#FFFFFF" />
                    <circle cx="11.9" cy="6.25" r="3.4" fill="#0099B5" />
                    {/* 12 Stars */}
                    <g fill="#FFFFFF">
                      <circle cx="19" cy="3.2" r="0.9" />
                      <circle cx="22.8" cy="3.2" r="0.9" />
                      <circle cx="26.6" cy="3.2" r="0.9" />
                      <circle cx="17" cy="6.2" r="0.9" />
                      <circle cx="20.8" cy="6.2" r="0.9" />
                      <circle cx="24.6" cy="6.2" r="0.9" />
                      <circle cx="28.4" cy="6.2" r="0.9" />
                      <circle cx="15.2" cy="9.2" r="0.9" />
                      <circle cx="19" cy="9.2" r="0.9" />
                      <circle cx="22.8" cy="9.2" r="0.9" />
                      <circle cx="26.6" cy="9.2" r="0.9" />
                      <circle cx="30.4" cy="9.2" r="0.9" />
                    </g>
                  </svg>
                </button>

                {/* MIT Logo */}
                <button
                  type="button"
                  onClick={() => onNavigateSection('universities')}
                  title="Massachusetts Institute of Technology (MIT)"
                  aria-label="MIT Logo"
                  data-testid="home-logo-mit"
                  className="inline-flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-white/95 dark:bg-white/92 border border-[#A31F34]/35 dark:border-[#A31F34]/55 p-1 shadow-sm hover:scale-105 transition-transform cursor-pointer"
                >
                  <svg
                    viewBox="0 0 44 30"
                    className="w-full h-full"
                    role="img"
                    aria-hidden="true"
                  >
                    {/* Geometric MIT Bars */}
                    <rect x="2" y="4" width="4.8" height="22" fill="#A31F34" />
                    <rect x="9.2" y="4" width="4.8" height="14.5" fill="#A31F34" />
                    <rect x="16.4" y="4" width="4.8" height="22" fill="#A31F34" />
                    <rect x="24" y="4" width="4.8" height="4.8" fill="#A31F34" />
                    <rect x="24" y="11" width="4.8" height="15" fill="#8A8B8C" />
                    <rect x="31.5" y="4" width="10.5" height="4.8" fill="#A31F34" />
                    <rect x="31.5" y="11" width="4.8" height="15" fill="#A31F34" />
                  </svg>
                </button>

                {/* University of Cambridge Crest Logo */}
                <button
                  type="button"
                  onClick={() => onNavigateSection('universities')}
                  title="University of Cambridge"
                  aria-label="Cambridge University Logo"
                  data-testid="home-logo-cambridge"
                  className="inline-flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-white/90 dark:bg-slate-900/80 border border-[#A31F34]/35 dark:border-[#A31F34]/55 p-0.5 shadow-sm hover:scale-105 transition-transform cursor-pointer"
                >
                  <svg
                    viewBox="0 0 40 44"
                    className="w-full h-full"
                    role="img"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 4h32v19c0 10.2-7.2 15.8-16 19C11.2 38.8 4 33.2 4 23V4z"
                      fill="#A31F34"
                      stroke="#F3D27A"
                      strokeWidth="1.8"
                    />
                    {/* White St George Cross */}
                    <rect x="16.5" y="5" width="7" height="34" fill="#FFFFFF" />
                    <rect x="5" y="16" width="30" height="7" fill="#FFFFFF" />
                    {/* 4 Gold Lions */}
                    <rect x="8.5" y="8.5" width="5" height="4" rx="1" fill="#F3C64F" />
                    <rect x="26.5" y="8.5" width="5" height="4" rx="1" fill="#F3C64F" />
                    <rect x="8.5" y="26.5" width="5" height="4" rx="1" fill="#F3C64F" />
                    <rect x="26.5" y="26.5" width="5" height="4" rx="1" fill="#F3C64F" />
                    {/* Center Book */}
                    <rect
                      x="14.8"
                      y="15"
                      width="10.4"
                      height="9"
                      rx="1.2"
                      fill="#FFFFFF"
                      stroke="#A31F34"
                      strokeWidth="1"
                    />
                    <path d="M20 15.5v8M16.5 18h2.2M21.3 18h2.2M16.5 20.5h2.2M21.3 20.5h2.2" stroke="#A31F34" strokeWidth="0.9" />
                  </svg>
                </button>
              </div>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 max-w-xl">
              {t(UI_COPY.sectionsContent.homeHeroSubtitle, locale)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateSection('loyihalar')}
              data-testid="home-cta-projects"
              className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold transition-transform active:scale-95 cursor-pointer ${palette.solidBgClass} ${palette.solidHoverClass} ${palette.ringClass}`}
            >
              <span>{t(UI_COPY.sectionsContent.openProjects, locale)}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenJoinModal}
              data-testid="home-cta-join"
              className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                memberProfile
                  ? `${palette.softBgClass} ${palette.textAccentClass} border-sky-400/35`
                  : 'bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-900 dark:text-white border-slate-900/10 dark:border-white/18'
              }`}
            >
              {memberProfile ? (
                <>
                  <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{memberProfile.fullName}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {t(
                      { uz: 'Saytga qo‘shilish', en: 'Join with Gmail / Apple', ru: 'Присоединиться' },
                      locale,
                    )}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('galereya')}
              data-testid="home-cta-gallery"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-900 dark:text-white border border-slate-900/10 dark:border-white/18 transition-colors cursor-pointer"
            >
              <span>{t(UI_COPY.sectionsContent.openGallery, locale)}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLockScreen}
              data-testid="home-cta-lock"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium bg-slate-900/6 hover:bg-slate-900/12 dark:bg-white/10 dark:hover:bg-white/18 text-slate-800 dark:text-white/90 border border-slate-900/10 dark:border-white/15 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(UI_COPY.sectionsContent.openLockScreen, locale)}</span>
            </button>
          </div>

          {/* Hairline-Separated Interactive Quick Customization Row */}
          <div className="border-t border-slate-900/10 dark:border-white/12 pt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {t(UI_COPY.appearance.wallpaper, locale)}:
              </span>
              <div className="flex items-center gap-1">
                {WALLPAPERS.map((wp) => {
                  const active = wp === wallpaperId;
                  return (
                    <button
                      key={wp}
                      type="button"
                      onClick={() => onChangeWallpaper(wp)}
                      data-testid={`home-wp-${wp}`}
                      aria-pressed={active}
                      className={`min-h-[34px] px-2.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? `${palette.solidBgClass}`
                          : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-900/12 dark:hover:bg-white/18'
                      }`}
                    >
                      {t(UI_COPY.appearance.wallpapers[wp], locale)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Palette className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <div className="flex items-center gap-1.5">
                {ACCENTS.map((id) => {
                  const active = id === accentColor;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChangeAccentColor(id)}
                      data-testid={`home-accent-${id}`}
                      aria-label={id}
                      aria-pressed={active}
                      className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                        ACCENT_PALETTES[id].swatchClass
                      } ${
                        active
                          ? 'ring-2 ring-slate-900 dark:ring-white ring-offset-2 ring-offset-transparent scale-110'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onOpenTools}
                data-testid="home-open-tools"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-medium bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-900 dark:text-white transition-colors cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(UI_COPY.tools.calculatorTab, locale)}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Optical Visual Showcase */}
        <div className="lg:col-span-5 relative rounded-[24px] overflow-hidden border border-white/40 dark:border-white/16 min-h-[240px] lg:min-h-[320px] bg-gradient-to-br from-slate-800 to-slate-950">
          <img
            src="/src/assets/images/gallery_spatial_orb_1796479353145.jpg"
            alt={t(UI_COPY.sectionsContent.homeHeroTitle, locale)}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-5">
            <p className="text-xs text-white/75">
              Prepare to University 2027-2035
            </p>
            <p className="mt-1 text-base font-semibold text-white">
              {t(UI_COPY.sectionsContent.activeThemeLabel, locale)}:{' '}
              {t(UI_COPY.appearance.wallpapers[wallpaperId], locale)}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive 3-Column Editorial Quick-Launch Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-900/10 dark:border-white/12 pt-5">
        <button
          type="button"
          onClick={onOpenDynamicIsland}
          className="text-left rounded-[20px] p-4 bg-white/45 hover:bg-white/65 dark:bg-white/6 dark:hover:bg-white/10 border border-white/55 dark:border-white/12 transition-colors cursor-pointer"
        >
          <p className={`text-sm font-semibold ${palette.textAccentClass}`}>
            {t(UI_COPY.sectionsContent.homeFeatures.islandTitle, locale)}
          </p>
          <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
            {t(UI_COPY.sectionsContent.homeFeatures.islandDesc, locale)}
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenTools}
          className="text-left rounded-[20px] p-4 bg-white/45 hover:bg-white/65 dark:bg-white/6 dark:hover:bg-white/10 border border-white/55 dark:border-white/12 transition-colors cursor-pointer"
        >
          <p className={`text-sm font-semibold ${palette.textAccentClass}`}>
            {t(UI_COPY.sectionsContent.homeFeatures.toolsTitle, locale)}
          </p>
          <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
            {t(UI_COPY.sectionsContent.homeFeatures.toolsDesc, locale)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateSection('aloqa')}
          className="text-left rounded-[20px] p-4 bg-white/45 hover:bg-white/65 dark:bg-white/6 dark:hover:bg-white/10 border border-white/55 dark:border-white/12 transition-colors cursor-pointer"
        >
          <p className={`text-sm font-semibold ${palette.textAccentClass}`}>
            {t(UI_COPY.sectionsContent.homeFeatures.contactTitle, locale)}
          </p>
          <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
            {t(UI_COPY.sectionsContent.homeFeatures.contactDesc, locale)}
          </p>
        </button>
      </div>
    </div>
  );
}
