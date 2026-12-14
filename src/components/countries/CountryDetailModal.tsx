import {
  BookOpen,
  ExternalLink,
  Film,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Landmark,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  Shield,
  TrendingUp,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  WORLD_CONTINENT_OPTIONS,
  fetchAspectMediaFromCommons,
  fetchCountryWikiExtract,
  findCountryByCca3,
  formatGdpBillions,
  formatPopulation,
  getCountryArticle,
  getCountryFlagSvgUrl,
  getCountryGlobalStats,
  getCountryLocalizedName,
  type AspectMediaBundle,
  type CountryAspectId,
  type CountryEncyclopediaCache,
  type WorldCountryRecord,
} from '../../utils/countriesEngine';
import { t, UI_COPY, type Locale } from '../../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import { TOP_2000_UNIVERSITIES, parseYouTubeIdFromInput } from '../../utils/universityEngine';

interface CountryDetailModalProps {
  country: WorldCountryRecord;
  locale: Locale;
  accentColor: AccentColorId;
  onSelectCountry: (country: WorldCountryRecord) => void;
  onClose: () => void;
}

type CountryModalTab = 'overview' | CountryAspectId;

const COUNTRY_CACHE_KEY = 'glass_country_encyclopedia_v1';

function readCountryCache(cc: string): CountryEncyclopediaCache {
  try {
    const raw = localStorage.getItem(COUNTRY_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, CountryEncyclopediaCache>;
      if (parsed[cc]) return parsed[cc];
    }
  } catch {
    // ignore
  }
  return { aspects: {} };
}

function writeCountryCache(cc: string, next: CountryEncyclopediaCache) {
  try {
    const raw = localStorage.getItem(COUNTRY_CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, CountryEncyclopediaCache>) : {};
    parsed[cc] = next;
    localStorage.setItem(COUNTRY_CACHE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore
  }
}

export function CountryDetailModal({
  country,
  locale,
  accentColor,
  onSelectCountry,
  onClose,
}: CountryDetailModalProps) {
  const [activeTab, setActiveTab] = useState<CountryModalTab>('overview');
  const [flagErr, setFlagErr] = useState(false);
  const [cache, setCache] = useState<CountryEncyclopediaCache>(() =>
    readCountryCache(country.cc),
  );
  const [isLoadingAspect, setIsLoadingAspect] = useState(false);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [selectedVideoIdx, setSelectedVideoIdx] = useState(0);
  const [youtubeInput, setYoutubeInput] = useState('');
  const [youtubeErr, setYoutubeErr] = useState(false);

  const palette = getAccentPalette(accentColor);
  const copy = UI_COPY.flagsCountries;
  const localName = getCountryLocalizedName(country, locale);
  const stats = getCountryGlobalStats(country);
  const continentLabel =
    WORLD_CONTINENT_OPTIONS.find((c) => c.id === country.rg)?.label ??
    WORLD_CONTINENT_OPTIONS[0].label;

  const uniCount = TOP_2000_UNIVERSITIES.filter((u) => u.cc === country.cc).length;

  useEffect(() => {
    setFlagErr(false);
    setSelectedPhotoIdx(0);
    setSelectedVideoIdx(0);
    setYoutubeInput('');
    setYoutubeErr(false);
    setCache(readCountryCache(country.cc));
  }, [country.cc]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Auto-fetch overview encyclopedia summary if missing
  useEffect(() => {
    if (cache.wikiExtract) return;
    let cancelled = false;
    fetchCountryWikiExtract(country).then((extract) => {
      if (cancelled || !extract) return;
      setCache((prev) => {
        const next: CountryEncyclopediaCache = { ...prev, wikiExtract: extract };
        writeCountryCache(country.cc, next);
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [country, cache.wikiExtract]);

  // Auto-fetch 5 photos & videos whenever an article aspect tab opens without cached media
  const loadAspectMedia = async (aspect: CountryAspectId) => {
    setIsLoadingAspect(true);
    try {
      const bundle = await fetchAspectMediaFromCommons(country, aspect);
      setCache((prev) => {
        const existingYt = prev.aspects[aspect]?.customYoutubeId;
        const next: CountryEncyclopediaCache = {
          ...prev,
          aspects: {
            ...prev.aspects,
            [aspect]: {
              ...bundle,
              ...(existingYt ? { customYoutubeId: existingYt } : {}),
            },
          },
        };
        writeCountryCache(country.cc, next);
        return next;
      });
    } finally {
      setIsLoadingAspect(false);
    }
  };

  useEffect(() => {
    setSelectedPhotoIdx(0);
    setSelectedVideoIdx(0);
    setYoutubeErr(false);
    if (activeTab === 'overview') return;
    if (!cache.aspects[activeTab]) {
      void loadAspectMedia(activeTab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, country.cc]);

  const neighbors = country.bd
    .map((code) => findCountryByCca3(code))
    .filter((x): x is WorldCountryRecord => Boolean(x));

  const handleAttachYoutube = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'overview') return;
    const vid = parseYouTubeIdFromInput(youtubeInput);
    if (!vid) {
      setYoutubeErr(true);
      return;
    }
    setYoutubeErr(false);
    setYoutubeInput('');
    setCache((prev) => {
      const curr: AspectMediaBundle = prev.aspects[activeTab] || {
        photos: [],
        videos: [],
      };
      const next: CountryEncyclopediaCache = {
        ...prev,
        aspects: {
          ...prev.aspects,
          [activeTab]: { ...curr, customYoutubeId: vid },
        },
      };
      writeCountryCache(country.cc, next);
      return next;
    });
  };

  const aspectBundle = activeTab !== 'overview' ? cache.aspects[activeTab] : undefined;
  const aspectPhotos = aspectBundle?.photos || [];
  const aspectVideos = aspectBundle?.videos || [];
  const activeArticle =
    activeTab !== 'overview' ? getCountryArticle(country, activeTab, locale) : null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={localName}
      data-testid="country-detail-modal"
      className="fixed inset-0 z-[120] flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/60 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-[28px] bg-white/94 dark:bg-slate-900/94 border border-white/60 dark:border-white/15 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 p-4 sm:p-5 border-b border-slate-900/10 dark:border-white/12">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-10 rounded-lg overflow-hidden border border-slate-900/12 dark:border-white/15 shrink-0 bg-slate-900/5 hidden sm:flex items-center justify-center">
              {!flagErr ? (
                <img
                  src={getCountryFlagSvgUrl(country.cc)}
                  alt=""
                  onError={() => setFlagErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl">{country.em}</span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className={`px-2 py-0.5 rounded-full font-bold ${palette.softBgClass} ${palette.textAccentClass}`}>
                  {country.cc} · {country.c3}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-900/7 dark:bg-white/10 text-slate-700 dark:text-slate-200 font-medium">
                  {t(continentLabel, locale)} · {country.sr}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium">
                  {country.un ? t(copy.unMemberBadge, locale) : t(copy.territoryBadge, locale)}
                </span>
              </div>
              <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug truncate">
                {localName}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 truncate">{country.on}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
            data-testid="close-country-modal"
            className="w-9 h-9 rounded-full bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white flex items-center justify-center shrink-0 hover:bg-slate-900/16 dark:hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 5 Article / Overview Tabs */}
        <div
          role="tablist"
          aria-label={localName}
          className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 bg-slate-900/4 dark:bg-white/5 border-b border-slate-900/8 dark:border-white/10 overflow-x-auto"
        >
          {(
            [
              { id: 'overview', label: copy.tabs.overview, Icon: Globe },
              { id: 'economy', label: copy.tabs.economy, Icon: TrendingUp },
              { id: 'culture', label: copy.tabs.culture, Icon: Landmark },
              { id: 'history', label: copy.tabs.history, Icon: BookOpen },
              { id: 'security', label: copy.tabs.security, Icon: Shield },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              data-testid={`country-tab-${id}`}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                activeTab === id
                  ? palette.solidBgClass
                  : 'text-slate-700 dark:text-white/75 hover:bg-slate-900/8 dark:hover:bg-white/10'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(label, locale)}</span>
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4">
          {activeTab === 'overview' && (
            <>
              {/* Large Official Flag Display */}
              <div className="rounded-[20px] overflow-hidden border border-slate-900/10 dark:border-white/15 bg-slate-950/5 dark:bg-slate-950/50 flex items-center justify-center aspect-[16/9] max-h-56">
                {!flagErr ? (
                  <img
                    src={getCountryFlagSvgUrl(country.cc)}
                    alt={`${localName} flag`}
                    onError={() => setFlagErr(true)}
                    className="w-full h-full object-contain p-3"
                  />
                ) : (
                  <span className="text-7xl select-none">{country.em}</span>
                )}
              </div>

              {/* Country Key Indicators Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{t(copy.capitalLabel, locale)}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                    {country.cp || '—'}
                  </p>
                </div>

                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{t(copy.gdpLabel, locale)}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                    {formatGdpBillions(country.g, locale)}
                    {stats.gdpRank ? ` (#${stats.gdpRank})` : ''}
                  </p>
                </div>

                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{t(copy.populationLabel, locale)}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                    {formatPopulation(country.p, locale)}
                    {stats.popRank ? ` (#${stats.popRank})` : ''}
                  </p>
                </div>

                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{t(copy.defenseLabel, locale)}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                    {country.mp != null ? `${country.mp}%` : '—'}
                    {stats.defenseBudgetUsdB ? ` · ${formatGdpBillions(stats.defenseBudgetUsdB, locale)}` : ''}
                  </p>
                </div>

                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{t(copy.currencyLabel, locale)}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                    {country.cu ? `${country.cu}${country.cs ? ` (${country.cs})` : ''}` : '—'}
                  </p>
                </div>

                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">{t(copy.areaLabel, locale)}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                    {country.ar > 0 ? `${country.ar.toLocaleString()} km²` : '—'}
                  </p>
                </div>

                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <Phone className="w-3 h-3" aria-hidden="true" />
                    <span>{t(copy.dialDomainLabel, locale)}</span>
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                    {country.ph || '—'} · {country.td || '—'}
                  </p>
                </div>

                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <GraduationCap className="w-3 h-3" aria-hidden="true" />
                    <span>{t(copy.topUnisBadge, locale)}</span>
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                    {uniCount}
                  </p>
                </div>
              </div>

              {cache.wikiExtract && (
                <div className="rounded-[20px] bg-slate-900/4 dark:bg-white/6 p-4 flex flex-col gap-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t(copy.wikiSummaryTitle, locale)}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-800 dark:text-slate-100 leading-relaxed">
                    {cache.wikiExtract}
                  </p>
                </div>
              )}

              {country.lg.length > 0 && (
                <div className="rounded-[18px] bg-slate-900/4 dark:bg-white/6 p-3.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(copy.languagesLabel, locale)}:</span>
                  </span>
                  {country.lg.map((lang) => (
                    <span
                      key={lang}
                      className="px-2.5 py-0.5 rounded-full text-xs bg-white/75 dark:bg-white/10 text-slate-800 dark:text-white"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              )}

              {neighbors.length > 0 && (
                <div className="rounded-[18px] bg-slate-900/4 dark:bg-white/6 p-3.5 flex flex-col gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t(copy.bordersLabel, locale)} ({neighbors.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {neighbors.map((nb) => (
                      <button
                        key={nb.cc}
                        type="button"
                        onClick={() => onSelectCountry(nb)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/80 dark:bg-white/10 text-slate-800 dark:text-white hover:bg-white dark:hover:bg-white/18 cursor-pointer"
                      >
                        <img
                          src={getCountryFlagSvgUrl(nb.cc)}
                          alt=""
                          className="w-4 h-3 rounded-[2px] object-cover"
                        />
                        <span>{getCountryLocalizedName(nb, locale)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://en.wikipedia.org/wiki/${encodeURIComponent(country.n.replace(/\s+/g, '_'))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold ${palette.solidBgClass}`}
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Wikipedia</span>
                </a>
              </div>
            </>
          )}

          {activeArticle && activeTab !== 'overview' && (
            <article
              data-testid={`country-article-${activeTab}`}
              className="flex flex-col gap-4"
            >
              {/* Key Stats Bar for this Pillar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {activeArticle.highlights.map((h) => (
                  <div
                    key={h.label}
                    className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3"
                  >
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{h.label}</p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {h.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Long-form Journalistic / Encyclopedia Article */}
              <div className="rounded-[22px] bg-slate-900/4 dark:bg-white/6 border border-slate-900/8 dark:border-white/10 p-4 sm:p-5 flex flex-col gap-3">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {activeArticle.title}
                </h3>
                <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                  {activeArticle.lead}
                </p>
                {activeArticle.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
              </div>

              {/* 5 Aspect-Matched Photos */}
              <div className="rounded-[22px] bg-slate-900/4 dark:bg-white/6 border border-slate-900/8 dark:border-white/10 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                    <ImageIcon className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                    <span>
                      {t(copy.photosHeading, locale)} ({aspectPhotos.length}/5)
                    </span>
                  </h4>

                  <button
                    type="button"
                    disabled={isLoadingAspect}
                    onClick={() => loadAspectMedia(activeTab)}
                    data-testid="country-refresh-media"
                    className="inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer disabled:opacity-50"
                  >
                    {isLoadingAspect ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{t(copy.reloadMedia, locale)}</span>
                  </button>
                </div>

                {isLoadingAspect && aspectPhotos.length === 0 ? (
                  <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{t(copy.loadingMedia, locale)}</span>
                  </div>
                ) : aspectPhotos.length > 0 ? (
                  <div className="flex flex-col gap-2.5">
                    <div className="rounded-[18px] overflow-hidden border border-slate-900/10 dark:border-white/14 bg-slate-950/15 aspect-[16/9] max-h-64">
                      <img
                        src={aspectPhotos[selectedPhotoIdx] || aspectPhotos[0]}
                        alt={`${localName} ${activeTab} ${selectedPhotoIdx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div
                      data-testid={`aspect-photos-${activeTab}`}
                      className="grid grid-cols-5 gap-2"
                    >
                      {aspectPhotos.slice(0, 5).map((src, i) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setSelectedPhotoIdx(i)}
                          aria-label={`Photo ${i + 1}`}
                          className={`aspect-[4/3] rounded-xl overflow-hidden border-2 cursor-pointer ${
                            selectedPhotoIdx === i
                              ? 'border-sky-500'
                              : 'border-transparent opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img src={src} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-600 dark:text-slate-300 py-4 text-center">
                    {t(copy.loadingMedia, locale)}
                  </p>
                )}
              </div>

              {/* Aspect Documentary / Wikimedia Video + Custom YouTube Attach */}
              <div className="rounded-[22px] bg-slate-900/4 dark:bg-white/6 border border-slate-900/8 dark:border-white/10 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                    <Film className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                    <span>{t(copy.videoHeading, locale)}</span>
                  </h4>

                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${country.n} ${activeTab} documentary`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(copy.searchYoutubeAspect, locale)}</span>
                  </a>
                </div>

                {aspectBundle?.customYoutubeId ? (
                  <div className="rounded-[18px] overflow-hidden border border-slate-900/10 dark:border-white/14 bg-black aspect-video">
                    <iframe
                      title={`${country.n} ${activeTab} YouTube Video`}
                      src={`https://www.youtube.com/embed/${aspectBundle.customYoutubeId}?rel=0`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                ) : aspectVideos.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    <div className="rounded-[18px] overflow-hidden border border-slate-900/10 dark:border-white/14 bg-slate-950 aspect-video">
                      <video
                        key={aspectVideos[selectedVideoIdx]?.url}
                        src={aspectVideos[selectedVideoIdx]?.url}
                        poster={aspectVideos[selectedVideoIdx]?.thumbUrl}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                      <span className="truncate max-w-md">
                        {aspectVideos[selectedVideoIdx]?.title}
                      </span>
                      {aspectVideos.length > 1 && (
                        <div className="flex gap-1">
                          {aspectVideos.map((v, idx) => (
                            <button
                              key={v.url}
                              type="button"
                              onClick={() => setSelectedVideoIdx(idx)}
                              className={`px-2 py-0.5 rounded-full font-semibold cursor-pointer ${
                                selectedVideoIdx === idx
                                  ? palette.solidBgClass
                                  : 'bg-slate-900/8 dark:bg-white/12'
                              }`}
                            >
                              #{idx + 1}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}

                <form onSubmit={handleAttachYoutube} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={youtubeInput}
                    onChange={(e) => {
                      setYoutubeInput(e.target.value);
                      if (youtubeErr) setYoutubeErr(false);
                    }}
                    placeholder={t(copy.youtubeDocPlaceholder, locale)}
                    className="flex-1 min-h-[36px] px-3.5 rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/16 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                  >
                    {t(UI_COPY.universities.attachVideoBtn, locale)}
                  </button>
                </form>
                {youtubeErr && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    {t(UI_COPY.audio.invalidLink, locale)}
                  </p>
                )}
              </div>
            </article>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
