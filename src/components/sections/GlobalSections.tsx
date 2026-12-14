import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Database,
  Film,
  Flag,
  Globe,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  WORLD_CONTINENT_OPTIONS,
  filterWorldCountries,
  formatGdpBillions,
  getContinentCounts,
  getCountryFlagSvgUrl,
  getCountryLocalizedName,
  type CountrySortMode,
  type CountryStatusFilter,
  type WorldContinentId,
  type WorldCountryRecord,
} from '../../utils/countriesEngine';
import { t, UI_COPY, type Locale } from '../../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import {
  CONTINENT_OPTIONS,
  DEFAULT_STUDENT_PROFILE,
  RANK_BAND_OPTIONS,
  TOP_2000_UNIVERSITIES,
  calculateAdmissionChance,
  createDefaultDossier,
  filterTopUniversities,
  getAvailableCountries,
  getCountryDisplayName,
  getUniversityAdmissionsProfile,
  type ContinentId,
  type RankBand,
  type StudentProfile,
  type TopUniversityRecord,
  type UniversityDossierRecord,
} from '../../utils/universityEngine';
import { CountryDetailModal } from '../countries/CountryDetailModal';
import { UniversityChanceCalculator } from '../universities/UniversityChanceCalculator';
import { UniversityDetailModal } from '../universities/UniversityDetailModal';

interface GlobalSectionsProps {
  sectionId: 'universities' | 'flags-countries';
  locale: Locale;
  accentColor: AccentColorId;
  savedUniversityIds: readonly string[];
  onToggleSaveUniversity: (id: string) => void;
}

const STUDENT_PROFILE_KEY = 'glass_student_profile_v1';
const UNI_DOSSIERS_KEY = 'glass_uni_dossiers_v1';
const PAGE_SIZE = 24;

function UniversityCardThumbnail({
  uni,
  imgUrl,
  hasVideo,
  hasDossier,
}: {
  uni: TopUniversityRecord;
  imgUrl?: string;
  hasVideo: boolean;
  hasDossier: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imgUrl]);

  const initials = uni.n
    .split(/\s+/)
    .filter((w) => w.length > 2 && !/^(the|of|and|for)$/i.test(w))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'U';

  return (
    <div className="relative h-28 w-full rounded-[16px] overflow-hidden bg-gradient-to-br from-slate-800/80 via-sky-900/70 to-indigo-950/85 border border-white/25 dark:border-white/12 flex items-center justify-center">
      {imgUrl && !imgFailed ? (
        <img
          src={imgUrl}
          alt={uni.n}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-1 text-white/85">
          <span className="text-xl font-bold tracking-wider">{initials}</span>
          <span className="text-[10px] uppercase tracking-widest opacity-70">{uni.cc}</span>
        </div>
      )}

      <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-1 pointer-events-none">
        <span className="px-2 py-0.5 rounded-full bg-slate-950/75 text-white text-[11px] font-bold tabular-nums backdrop-blur-sm">
          #{uni.r}
        </span>

        <div className="flex items-center gap-1">
          {hasVideo && (
            <span
              title="Campus Video"
              className="w-6 h-6 rounded-full bg-rose-600/85 text-white flex items-center justify-center backdrop-blur-sm"
            >
              <Film className="w-3 h-3" aria-hidden="true" />
            </span>
          )}
          {hasDossier && (
            <span
              title="Collected Dossier"
              className="w-6 h-6 rounded-full bg-emerald-600/85 text-white flex items-center justify-center backdrop-blur-sm"
            >
              <Database className="w-3 h-3" aria-hidden="true" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function GlobalSections({
  sectionId,
  locale,
  accentColor,
  savedUniversityIds,
  onToggleSaveUniversity,
}: GlobalSectionsProps) {
  const palette = getAccentPalette(accentColor);
  const copy = UI_COPY.universities;

  // Top 2000 Filters & State
  const [uniContinent, setUniContinent] = useState<'all' | ContinentId>('all');
  const [uniCountry, setUniCountry] = useState<string>('all');
  const [rankBand, setRankBand] = useState<RankBand>('all');
  const [uniQuery, setUniQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'rank' | 'chance-desc'>('rank');
  const [page, setPage] = useState(1);
  const [activeUniId, setActiveUniId] = useState<string | null>(null);

  const [studentProfile, setStudentProfile] = useState<StudentProfile>(() => {
    try {
      const raw = localStorage.getItem(STUDENT_PROFILE_KEY);
      if (raw) return { ...DEFAULT_STUDENT_PROFILE, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
    return DEFAULT_STUDENT_PROFILE;
  });

  const [dossiers, setDossiers] = useState<Record<string, UniversityDossierRecord>>(() => {
    try {
      const raw = localStorage.getItem(UNI_DOSSIERS_KEY);
      if (raw) return JSON.parse(raw) as Record<string, UniversityDossierRecord>;
    } catch {
      // ignore
    }
    return {};
  });

  // Countries & Flags State
  const [countryContinent, setCountryContinent] = useState<'all' | WorldContinentId>('all');
  const [countryStatus, setCountryStatus] = useState<CountryStatusFilter>('all');
  const [countrySort, setCountrySort] = useState<CountrySortMode>('name');
  const [countryQuery, setCountryQuery] = useState('');
  const [countryPage, setCountryPage] = useState(1);
  const [activeCountry, setActiveCountry] = useState<WorldCountryRecord | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STUDENT_PROFILE_KEY, JSON.stringify(studentProfile));
    } catch {
      // ignore
    }
  }, [studentProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(UNI_DOSSIERS_KEY, JSON.stringify(dossiers));
    } catch {
      // ignore
    }
  }, [dossiers]);

  const availableCountries = useMemo(
    () => getAvailableCountries(uniContinent, locale),
    [uniContinent, locale],
  );

  // Reset country filter if switched continent doesn't contain it
  useEffect(() => {
    if (
      uniCountry !== 'all' &&
      !availableCountries.some((c) => c.code === uniCountry)
    ) {
      setUniCountry('all');
    }
  }, [availableCountries, uniCountry]);

  // Reset page when any filter changes
  useEffect(() => {
    setPage(1);
  }, [uniContinent, uniCountry, rankBand, uniQuery, savedOnly, sortBy]);

  useEffect(() => {
    setCountryPage(1);
  }, [countryContinent, countryStatus, countrySort, countryQuery]);

  const filteredUnis = useMemo(
    () =>
      filterTopUniversities({
        query: uniQuery,
        continent: uniContinent,
        countryCode: uniCountry,
        rankBand,
        savedOnly,
        savedIds: savedUniversityIds,
        locale,
        sortBy,
        studentProfile,
      }),
    [
      uniQuery,
      uniContinent,
      uniCountry,
      rankBand,
      savedOnly,
      savedUniversityIds,
      locale,
      sortBy,
      studentProfile,
    ],
  );

  if (sectionId === 'universities') {
    const totalPages = Math.max(1, Math.ceil(filteredUnis.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const pageItems = filteredUnis.slice(
      (safePage - 1) * PAGE_SIZE,
      safePage * PAGE_SIZE,
    );

    const activeUni = activeUniId
      ? TOP_2000_UNIVERSITIES.find((u) => u.id === activeUniId) || null
      : null;

    const activeDossier = activeUni
      ? dossiers[activeUni.id] || createDefaultDossier(activeUni, locale)
      : null;

    const resetAllFilters = () => {
      setUniContinent('all');
      setUniCountry('all');
      setRankBand('all');
      setUniQuery('');
      setSavedOnly(false);
      setSortBy('rank');
      setPage(1);
    };

    return (
      <div
        data-testid="section-universities-content"
        className="animate-glass-in flex flex-col gap-4"
      >
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Globe className={`w-5 h-5 shrink-0 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-lg sm:text-2xl font-semibold text-slate-900 dark:text-white truncate">
              {t(copy.title, locale)}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span
              data-testid="uni-filtered-count"
              className="px-2.5 py-1 rounded-full bg-slate-900/6 dark:bg-white/10 text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200"
            >
              {filteredUnis.length} {t(copy.resultsCount, locale)}
            </span>

            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              aria-pressed={savedOnly}
              data-testid="uni-saved-filter-btn"
              className={`inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                savedOnly
                  ? palette.solidBgClass
                  : 'bg-slate-900/7 dark:bg-white/10 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                {t(copy.savedOnly, locale)}: {savedUniversityIds.length}
              </span>
            </button>
          </div>
        </div>

        {/* Personalized Admission Chance Calculator */}
        <UniversityChanceCalculator
          locale={locale}
          accentColor={accentColor}
          profile={studentProfile}
          onChange={setStudentProfile}
        />

        {/* Search, Continent, Country, Rank Tier, Sort Controls */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1 flex items-center">
              <Search
                className="w-4 h-4 text-slate-500 dark:text-white/50 absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={uniQuery}
                onChange={(e) => setUniQuery(e.target.value)}
                placeholder={t(copy.searchPlaceholder, locale)}
                aria-label={t(copy.searchPlaceholder, locale)}
                data-testid="uni-search-input"
                className="w-full min-h-[40px] pl-10 pr-3.5 rounded-full bg-white/75 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs">
                <span className="sr-only">{t(copy.countryLabel, locale)}</span>
                <select
                  value={uniCountry}
                  onChange={(e) => setUniCountry(e.target.value)}
                  aria-label={t(copy.countryLabel, locale)}
                  data-testid="uni-country-select"
                  className="min-h-[40px] px-3 rounded-full bg-white/75 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 text-xs font-medium text-slate-900 dark:text-white cursor-pointer max-w-[190px]"
                >
                  <option value="all">
                    {t(copy.allCountries, locale)} ({availableCountries.length})
                  </option>
                  {availableCountries.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name} ({country.count})
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5 text-xs">
                <span className="sr-only">{t(copy.rankBandLabel, locale)}</span>
                <select
                  value={rankBand}
                  onChange={(e) => setRankBand(e.target.value as RankBand)}
                  aria-label={t(copy.rankBandLabel, locale)}
                  data-testid="uni-rank-select"
                  className="min-h-[40px] px-3 rounded-full bg-white/75 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 text-xs font-medium text-slate-900 dark:text-white cursor-pointer"
                >
                  {RANK_BAND_OPTIONS.map((band) => (
                    <option key={band.id} value={band.id}>
                      {t(band.label, locale)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5 text-xs">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 dark:text-white/60 hidden sm:inline" aria-hidden="true" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'rank' | 'chance-desc')}
                  aria-label={t(copy.sortLabel, locale)}
                  data-testid="uni-sort-select"
                  className="min-h-[40px] px-3 rounded-full bg-white/75 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 text-xs font-medium text-slate-900 dark:text-white cursor-pointer"
                >
                  <option value="rank">{t(copy.sortByRank, locale)}</option>
                  <option value="chance-desc">{t(copy.sortByChance, locale)}</option>
                </select>
              </label>
            </div>
          </div>

          {/* Continent Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10 overflow-x-auto">
            {CONTINENT_OPTIONS.map((cont) => (
              <button
                key={cont.id}
                type="button"
                onClick={() => setUniContinent(cont.id)}
                data-testid={`uni-continent-${cont.id}`}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                  uniContinent === cont.id
                    ? palette.solidBgClass
                    : 'text-slate-700 dark:text-white/75 hover:bg-slate-900/6 dark:hover:bg-white/8'
                }`}
              >
                {t(cont.label, locale)}
              </button>
            ))}
          </div>
        </div>

        {/* Empty State or Paginated Cards Grid */}
        {pageItems.length === 0 ? (
          <div className="rounded-[22px] bg-white/50 dark:bg-white/6 border border-white/50 dark:border-white/12 p-8 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              {t(copy.emptyState, locale)}
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              {t(copy.resetFilters, locale)}
            </button>
          </div>
        ) : (
          <>
            <div
              data-testid="uni-cards-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
            >
              {pageItems.map((u) => {
                const saved = savedUniversityIds.includes(u.id);
                const req = getUniversityAdmissionsProfile(u);
                const chance = calculateAdmissionChance(u, studentProfile);
                const dossier = dossiers[u.id];
                const previewImg = dossier?.galleryImages?.[0] || u.img;
                const hasVideo = Boolean(dossier?.customYoutubeId || u.yt);
                const hasCollected = Boolean(dossier?.collectedAt || dossier?.notes);
                const countryLabel = getCountryDisplayName(u.cc, u.c, locale);

                const chanceBadgeClass =
                  chance.category === 'safety'
                    ? 'bg-emerald-500/18 text-emerald-700 dark:text-emerald-300'
                    : chance.category === 'target'
                      ? 'bg-sky-500/18 text-sky-700 dark:text-sky-300'
                      : chance.category === 'reach'
                        ? 'bg-amber-500/18 text-amber-700 dark:text-amber-300'
                        : 'bg-rose-500/18 text-rose-700 dark:text-rose-300';

                return (
                  <article
                    key={u.id}
                    data-testid={`uni-card-${u.id}`}
                    className="rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-3 flex flex-col justify-between gap-2.5 shadow-sm"
                  >
                    <div className="flex flex-col gap-2">
                      <UniversityCardThumbnail
                        uni={u}
                        imgUrl={previewImg}
                        hasVideo={hasVideo}
                        hasDossier={hasCollected}
                      />

                      <div className="flex items-start justify-between gap-2 px-0.5">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate">
                            {u.ct ? `${u.ct}, ` : ''}
                            {countryLabel}
                          </p>
                          <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                            {u.n}
                          </h2>
                        </div>

                        <span
                          title={t(chance.categoryLabel, locale)}
                          data-testid={`uni-chance-${u.id}`}
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums shrink-0 ${chanceBadgeClass}`}
                        >
                          {chance.percent}%
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-700 dark:text-slate-200 tabular-nums px-0.5">
                        <span className="px-2 py-0.5 rounded-full bg-slate-900/6 dark:bg-white/10">
                          IELTS {req.ieltsMin.toFixed(1)}+
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-900/6 dark:bg-white/10">
                          SAT {req.satMin}+
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-900/6 dark:bg-white/10">
                          AP {req.apMinCount}+
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-600 dark:text-slate-300 px-0.5 truncate">
                        {t(copy.grantWindowShort, locale)}: {t(req.grantOpenMonths, locale)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveUniId(u.id)}
                        data-testid={`uni-details-${u.id}`}
                        className={`flex-1 min-h-[36px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                      >
                        {t(copy.detailsBtn, locale)}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleSaveUniversity(u.id)}
                        aria-label={
                          saved
                            ? `${t(copy.shortlistedBtn, locale)} ${u.n}`
                            : `${t(copy.shortlistBtn, locale)} ${u.n}`
                        }
                        data-testid={`uni-save-${u.id}`}
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                          saved
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination Footer */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-900/10 dark:border-white/12">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  data-testid="uni-prev-page"
                  className="inline-flex items-center gap-1 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{t(copy.prevPage, locale)}</span>
                </button>

                <span
                  data-testid="uni-page-indicator"
                  className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200"
                >
                  {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  data-testid="uni-next-page"
                  className="inline-flex items-center gap-1 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white disabled:opacity-40 cursor-pointer"
                >
                  <span>{t(copy.nextPage, locale)}</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}

        {/* University Detail & Live Collector Modal */}
        {activeUni && activeDossier && (
          <UniversityDetailModal
            university={activeUni}
            locale={locale}
            accentColor={accentColor}
            studentProfile={studentProfile}
            isSaved={savedUniversityIds.includes(activeUni.id)}
            onToggleSave={onToggleSaveUniversity}
            dossier={activeDossier}
            onUpdateDossier={(next) =>
              setDossiers((prev) => ({
                ...prev,
                [activeUni.id]: next,
              }))
            }
            onClose={() => setActiveUniId(null)}
          />
        )}
      </div>
    );
  }

  const flagCopy = UI_COPY.flagsCountries;
  const continentCounts = getContinentCounts(countryStatus);
  const worldCountries = filterWorldCountries({
    continent: countryContinent,
    status: countryStatus,
    query: countryQuery,
    locale,
    sortBy: countrySort,
  });

  const COUNTRIES_PAGE_SIZE = 36;
  const totalCountryPages = Math.max(1, Math.ceil(worldCountries.length / COUNTRIES_PAGE_SIZE));
  const safeCountryPage = Math.min(countryPage, totalCountryPages);
  const countryPageItems = worldCountries.slice(
    (safeCountryPage - 1) * COUNTRIES_PAGE_SIZE,
    safeCountryPage * COUNTRIES_PAGE_SIZE,
  );

  const resetCountryFilters = () => {
    setCountryContinent('all');
    setCountryStatus('all');
    setCountrySort('name');
    setCountryQuery('');
    setCountryPage(1);
  };

  return (
    <div data-testid="section-flags-countries-content" className="animate-glass-in flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
        <div className="flex items-center gap-2">
          <Flag className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
          <h1 className="text-lg sm:text-2xl font-semibold text-slate-900 dark:text-white">
            {t(flagCopy.title, locale)}
          </h1>
        </div>
        <span
          data-testid="countries-filtered-count"
          className="px-2.5 py-1 rounded-full bg-slate-900/6 dark:bg-white/10 text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200"
        >
          {worldCountries.length}
        </span>
      </div>

      {/* Search & Status/Sort Controls */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 flex items-center">
            <Search
              className="w-4 h-4 text-slate-500 dark:text-white/50 absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={countryQuery}
              onChange={(e) => setCountryQuery(e.target.value)}
              placeholder={t(flagCopy.searchPlaceholder, locale)}
              aria-label={t(flagCopy.searchPlaceholder, locale)}
              data-testid="country-search-input"
              className="w-full min-h-[40px] pl-10 pr-3.5 rounded-full bg-white/75 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={countryStatus}
              onChange={(e) => setCountryStatus(e.target.value as CountryStatusFilter)}
              aria-label="Status"
              data-testid="country-status-select"
              className="min-h-[40px] px-3 rounded-full bg-white/75 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 text-xs font-medium text-slate-900 dark:text-white cursor-pointer"
            >
              <option value="all">{t(flagCopy.allStatus, locale)}</option>
              <option value="sovereign">{t(flagCopy.sovereignOnly, locale)}</option>
              <option value="territory">{t(flagCopy.territoriesOnly, locale)}</option>
            </select>

            <select
              value={countrySort}
              onChange={(e) => setCountrySort(e.target.value as CountrySortMode)}
              aria-label="Sort"
              data-testid="country-sort-select"
              className="min-h-[40px] px-3 rounded-full bg-white/75 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 text-xs font-medium text-slate-900 dark:text-white cursor-pointer"
            >
              <option value="name">{t(flagCopy.sortName, locale)}</option>
              <option value="gdp-desc">{t(flagCopy.sortGdp, locale)}</option>
              <option value="pop-desc">{t(flagCopy.sortPop, locale)}</option>
              <option value="area-desc">{t(flagCopy.sortArea, locale)}</option>
              <option value="code">{t(flagCopy.sortCode, locale)}</option>
            </select>
          </div>
        </div>

        {/* 7 Continents Tabs with Live Counts */}
        <div className="flex items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10 overflow-x-auto">
          {WORLD_CONTINENT_OPTIONS.map((cont) => (
            <button
              key={cont.id}
              type="button"
              onClick={() => setCountryContinent(cont.id)}
              data-testid={`country-continent-${cont.id}`}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer tabular-nums ${
                countryContinent === cont.id
                  ? palette.solidBgClass
                  : 'text-slate-700 dark:text-white/75 hover:bg-slate-900/6 dark:hover:bg-white/8'
              }`}
            >
              {t(cont.label, locale)} ({continentCounts[cont.id]})
            </button>
          ))}
        </div>
      </div>

      {countryPageItems.length === 0 ? (
        <div className="rounded-[22px] bg-white/50 dark:bg-white/6 border border-white/50 dark:border-white/12 p-8 text-center flex flex-col items-center gap-3">
          <p className="text-sm text-slate-700 dark:text-slate-200">{t(flagCopy.emptyState, locale)}</p>
          <button
            type="button"
            onClick={resetCountryFilters}
            className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            {t(flagCopy.resetFilters, locale)}
          </button>
        </div>
      ) : (
        <>
          <div
            data-testid="country-cards-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {countryPageItems.map((country) => {
              const localName = getCountryLocalizedName(country, locale);
              return (
                <button
                  key={country.cc}
                  type="button"
                  onClick={() => setActiveCountry(country)}
                  data-testid={`country-card-${country.cc}`}
                  className="text-left rounded-[20px] bg-white/60 dark:bg-white/8 hover:bg-white/80 dark:hover:bg-white/12 border border-white/65 dark:border-white/14 p-3.5 flex items-center gap-3.5 transition-colors cursor-pointer shadow-sm"
                >
                  <div className="w-16 h-11 rounded-lg overflow-hidden border border-slate-900/12 dark:border-white/18 bg-slate-900/5 dark:bg-slate-950/40 flex items-center justify-center shrink-0">
                    <img
                      src={getCountryFlagSvgUrl(country.cc)}
                      alt={`${localName} flag`}
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget;
                        img.style.display = 'none';
                        const fallback = img.nextElementSibling as HTMLElement | null;
                        if (fallback) fallback.style.display = 'inline';
                      }}
                      className="w-full h-full object-cover"
                    />
                    <span className="hidden text-2xl leading-none select-none">{country.em}</span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                      <span className="truncate">
                        {country.cc} · {country.cu || country.c3}
                      </span>
                      {country.g ? (
                        <span className="shrink-0 font-semibold text-emerald-700 dark:text-emerald-300">
                          {formatGdpBillions(country.g, locale)}
                        </span>
                      ) : country.ph ? (
                        <span className="shrink-0 opacity-80">{country.ph}</span>
                      ) : null}
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {localName}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                      {country.cp || country.sr}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {totalCountryPages > 1 && (
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-900/10 dark:border-white/12">
              <button
                type="button"
                disabled={safeCountryPage <= 1}
                onClick={() => setCountryPage((p) => Math.max(1, p - 1))}
                data-testid="country-prev-page"
                className="inline-flex items-center gap-1 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t(copy.prevPage, locale)}</span>
              </button>

              <span
                data-testid="country-page-indicator"
                className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200"
              >
                {safeCountryPage} / {totalCountryPages}
              </span>

              <button
                type="button"
                disabled={safeCountryPage >= totalCountryPages}
                onClick={() => setCountryPage((p) => Math.min(totalCountryPages, p + 1))}
                data-testid="country-next-page"
                className="inline-flex items-center gap-1 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white disabled:opacity-40 cursor-pointer"
              >
                <span>{t(copy.nextPage, locale)}</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}

      {activeCountry && (
        <CountryDetailModal
          country={activeCountry}
          locale={locale}
          accentColor={accentColor}
          onSelectCountry={(next) => setActiveCountry(next)}
          onClose={() => setActiveCountry(null)}
        />
      )}
    </div>
  );
}
