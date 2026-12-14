import {
  Bookmark,
  Calendar,
  CheckCircle2,
  Circle,
  Database,
  ExternalLink,
  Film,
  GraduationCap,
  Image as ImageIcon,
  Link2,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { t, UI_COPY, type Locale } from '../../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import {
  calculateAdmissionChance,
  collectLiveUniversityInfo,
  getCountryDisplayName,
  getUniversityAdmissionsProfile,
  parseYouTubeIdFromInput,
  type StudentProfile,
  type TopUniversityRecord,
  type UniversityDossierRecord,
} from '../../utils/universityEngine';

interface UniversityDetailModalProps {
  university: TopUniversityRecord;
  locale: Locale;
  accentColor: AccentColorId;
  studentProfile: StudentProfile;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  dossier: UniversityDossierRecord;
  onUpdateDossier: (next: UniversityDossierRecord) => void;
  onClose: () => void;
}

type ModalTab = 'admissions' | 'grants' | 'media' | 'collector';

export function UniversityDetailModal({
  university,
  locale,
  accentColor,
  studentProfile,
  isSaved,
  onToggleSave,
  dossier,
  onUpdateDossier,
  onClose,
}: UniversityDetailModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('admissions');
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [isCollecting, setIsCollecting] = useState(false);
  const [collectError, setCollectError] = useState<string | null>(null);
  const [youtubeInput, setYoutubeInput] = useState('');
  const [youtubeError, setYoutubeError] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');

  const palette = getAccentPalette(accentColor);
  const copy = UI_COPY.universities;
  const req = getUniversityAdmissionsProfile(university);
  const chance = calculateAdmissionChance(university, studentProfile);
  const countryName = getCountryDisplayName(university.cc, university.c, locale);

  const photos = dossier.galleryImages.length
    ? dossier.galleryImages
    : university.img
      ? [university.img]
      : [];
  const activePhoto = photos[selectedPhotoIdx] || photos[0] || '';
  const activeVideoId = dossier.customYoutubeId || university.yt || '';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCollectLive = async () => {
    setIsCollecting(true);
    setCollectError(null);
    try {
      const live = await collectLiveUniversityInfo(university);
      const mergedImages = [...dossier.galleryImages];
      for (const img of live.galleryImages) {
        if (!mergedImages.includes(img)) mergedImages.push(img);
      }
      onUpdateDossier({
        ...dossier,
        collectedAt: live.collectedAt,
        summaryText: live.summaryText,
        coordinates: live.coordinates,
        galleryImages: mergedImages.slice(0, 10),
        commonsVideoTitles: live.commonsVideoTitles,
      });
    } catch {
      setCollectError(
        locale === 'uz'
          ? "Wikipedia bilan bog'lanib bo'lmadi."
          : locale === 'ru'
            ? 'Не удалось получить данные из Wikipedia.'
            : 'Could not reach Wikipedia right now.',
      );
    } finally {
      setIsCollecting(false);
    }
  };

  const handleAttachYoutube = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseYouTubeIdFromInput(youtubeInput);
    if (!id) {
      setYoutubeError(true);
      return;
    }
    setYoutubeError(false);
    setYoutubeInput('');
    onUpdateDossier({ ...dossier, customYoutubeId: id });
  };

  const handleAddChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    onUpdateDossier({
      ...dossier,
      checklist: [
        ...dossier.checklist,
        { id: `chk-${Date.now()}`, label: trimmed, done: false },
      ],
    });
    setNewTaskText('');
  };

  const handleToggleChecklist = (itemId: string) => {
    onUpdateDossier({
      ...dossier,
      checklist: dossier.checklist.map((item) =>
        item.id === itemId ? { ...item, done: !item.done } : item,
      ),
    });
  };

  const handleAddCustomLink = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = linkUrl.trim();
    if (!cleanUrl) return;
    const normalizedUrl = cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`;
    onUpdateDossier({
      ...dossier,
      customLinks: [
        ...dossier.customLinks,
        {
          id: `lnk-${Date.now()}`,
          title: linkTitle.trim() || normalizedUrl,
          url: normalizedUrl,
        },
      ],
    });
    setLinkTitle('');
    setLinkUrl('');
  };

  const chanceColorClass =
    chance.category === 'safety'
      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
      : chance.category === 'target'
        ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/35'
        : chance.category === 'reach'
          ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/35'
          : 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/35';

  const completedTasks = dossier.checklist.filter((c) => c.done).length;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={university.n}
      data-testid="university-detail-modal"
      className="fixed inset-0 z-[120] flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/60 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-[28px] bg-white/92 dark:bg-slate-900/92 border border-white/60 dark:border-white/15 shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-3 p-4 sm:p-5 border-b border-slate-900/10 dark:border-white/12">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className={`px-2 py-0.5 rounded-full font-bold tabular-nums ${palette.softBgClass} ${palette.textAccentClass}`}>
                #{university.r}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                {university.ct ? `${university.ct}, ` : ''}
                {countryName}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-900/7 dark:bg-white/10 font-medium">
                {t(req.tierLabel, locale)} · {req.acceptanceRate}
              </span>
            </div>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
              {university.n}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(university.id)}
              aria-label={isSaved ? t(copy.shortlistedBtn, locale) : t(copy.shortlistBtn, locale)}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                isSaved
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {isSaved ? t(copy.shortlistedBtn, locale) : t(copy.shortlistBtn, locale)}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
              data-testid="close-uni-modal"
              className="w-9 h-9 rounded-full bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white flex items-center justify-center hover:bg-slate-900/16 dark:hover:bg-white/20 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label={university.n}
          className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 bg-slate-900/4 dark:bg-white/5 border-b border-slate-900/8 dark:border-white/10 overflow-x-auto"
        >
          {(
            [
              { id: 'admissions', label: copy.tabs.admissions },
              { id: 'grants', label: copy.tabs.grants },
              { id: 'media', label: copy.tabs.media },
              { id: 'collector', label: copy.tabs.collector },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              data-testid={`modal-tab-${tab.id}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? palette.solidBgClass
                  : 'text-slate-700 dark:text-white/75 hover:bg-slate-900/8 dark:hover:bg-white/10'
              }`}
            >
              {t(tab.label, locale)}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-4">
          {activeTab === 'admissions' && (
            <div className="flex flex-col gap-4">
              {/* Chance Calculator Match Card */}
              <div className={`rounded-[20px] border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${chanceColorClass}`}>
                <div>
                  <p className="text-xs font-medium opacity-85">{t(copy.yourChance, locale)}</p>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span data-testid="modal-chance-percent" className="text-3xl font-bold tabular-nums">
                      {chance.percent}%
                    </span>
                    <span className="text-xs font-semibold">{t(chance.categoryLabel, locale)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-medium tabular-nums">
                  <span className="px-2.5 py-1 rounded-full bg-white/55 dark:bg-slate-950/35">
                    GPA {chance.breakdown.gpaDelta >= 0 ? `+${chance.breakdown.gpaDelta}` : chance.breakdown.gpaDelta}%
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/55 dark:bg-slate-950/35">
                    IELTS {chance.breakdown.ieltsDelta >= 0 ? `+${chance.breakdown.ieltsDelta}` : chance.breakdown.ieltsDelta}%
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/55 dark:bg-slate-950/35">
                    SAT {chance.breakdown.satDelta >= 0 ? `+${chance.breakdown.satDelta}` : chance.breakdown.satDelta}%
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/55 dark:bg-slate-950/35">
                    AP {chance.breakdown.apDelta >= 0 ? `+${chance.breakdown.apDelta}` : chance.breakdown.apDelta}%
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/55 dark:bg-slate-950/35">
                    Awards +{chance.breakdown.achievementBonus}%
                  </span>
                </div>
              </div>

              {/* Exam Score Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">IELTS</p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                    {req.ieltsMin.toFixed(1)}+
                  </p>
                </div>
                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">SAT</p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                    {req.satMin}–{req.satMax}
                  </p>
                </div>
                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">GPA (min)</p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                    {req.gpaMin.toFixed(2)} / 4.0
                  </p>
                </div>
                <div className="rounded-[18px] bg-slate-900/5 dark:bg-white/7 p-3">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">AP / IB</p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white leading-snug">
                    {t(req.apNote, locale)}
                  </p>
                </div>
              </div>

              {/* How to Apply */}
              <div className="rounded-[20px] bg-slate-900/4 dark:bg-white/6 p-4 flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <GraduationCap className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                    <span>{t(copy.howToApplyTitle, locale)}</span>
                  </h3>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/70 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                    {req.applicationPortal}
                  </span>
                </div>
                <ol className="flex flex-col gap-2 text-xs text-slate-700 dark:text-slate-200">
                  {req.howToApplySteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${palette.softBgClass} ${palette.textAccentClass}`}>
                        {idx + 1}
                      </span>
                      <span className="pt-0.5 leading-relaxed">{t(step, locale)}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Required Activities & Achievements */}
              <div className="rounded-[20px] bg-slate-900/4 dark:bg-white/6 p-4 flex flex-col gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t(copy.activitiesTitle, locale)}
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-200">
                  {req.requiredActivities.map((act, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-white/75 dark:bg-white/8 border border-slate-900/6 dark:border-white/10 p-2.5 leading-relaxed"
                    >
                      {t(act, locale)}
                    </li>
                  ))}
                </ul>
              </div>

              {/* External Official Website Link */}
              {university.u && (
                <div className="flex flex-wrap gap-2">
                  <a
                    href={university.u}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold ${palette.solidBgClass}`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(copy.openWebsite, locale)}</span>
                  </a>
                </div>
              )}
            </div>
          )}

          {activeTab === 'grants' && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-[20px] bg-slate-900/5 dark:bg-white/7 p-4">
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(copy.grantOpenLabel, locale)}</span>
                  </p>
                  <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                    {t(req.grantOpenMonths, locale)}
                  </p>
                </div>

                <div className="rounded-[20px] bg-slate-900/5 dark:bg-white/7 p-4">
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(copy.grantDeadlineLabel, locale)}</span>
                  </p>
                  <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                    {t(req.grantDeadlineMonths, locale)}
                  </p>
                </div>

                <div className="rounded-[20px] bg-slate-900/5 dark:bg-white/7 p-4">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t(copy.intakeLabel, locale)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                    {t(req.intakeMonths, locale)}
                  </p>
                </div>

                <div className="rounded-[20px] bg-slate-900/5 dark:bg-white/7 p-4">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t(copy.fundingLabel, locale)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    {t(req.fundingType, locale)}
                  </p>
                </div>
              </div>

              <div className="rounded-[20px] bg-slate-900/4 dark:bg-white/6 p-4 flex flex-col gap-2.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {locale === 'uz'
                    ? 'Asosiy grant va stipendiyalar'
                    : locale === 'ru'
                      ? 'Основные гранты и стипендии'
                      : 'Available Grant & Scholarship Programs'}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {req.grantNames.map((grant) => (
                    <span
                      key={grant}
                      className="px-3 py-1.5 rounded-full text-xs font-medium bg-white/80 dark:bg-white/10 text-slate-800 dark:text-white border border-slate-900/8 dark:border-white/12"
                    >
                      {grant}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="flex flex-col gap-4">
              {/* Campus Photo Showcase */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                    <ImageIcon className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                    <span>
                      {locale === 'uz'
                        ? 'Kampus rasmlari'
                        : locale === 'ru'
                          ? 'Фото кампуса'
                          : 'Campus Photography'}
                    </span>
                  </h3>
                  <button
                    type="button"
                    onClick={handleCollectLive}
                    disabled={isCollecting}
                    className="inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer disabled:opacity-60"
                  >
                    {isCollecting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{t(copy.refreshCollectBtn, locale)}</span>
                  </button>
                </div>

                {activePhoto ? (
                  <div className="rounded-[20px] overflow-hidden border border-slate-900/10 dark:border-white/15 bg-slate-950/10 aspect-[16/9] max-h-72 flex items-center justify-center">
                    <img
                      src={activePhoto}
                      alt={university.n}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="rounded-[20px] border border-dashed border-slate-900/15 dark:border-white/20 p-6 text-center text-xs text-slate-600 dark:text-slate-300">
                    {locale === 'uz'
                      ? "Kampus rasmlarini yuklash uchun 'Yangilash' tugmasini bosing."
                      : 'Click Refresh Data to fetch real campus images from Wikipedia.'}
                  </div>
                )}

                {photos.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {photos.map((src, idx) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setSelectedPhotoIdx(idx)}
                        aria-label={`Photo ${idx + 1}`}
                        className={`w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 cursor-pointer ${
                          selectedPhotoIdx === idx
                            ? 'border-sky-500'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={src} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Campus Tour Video Section */}
              <div className="flex flex-col gap-2.5 pt-2 border-t border-slate-900/10 dark:border-white/12">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                    <Film className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                    <span>
                      {locale === 'uz'
                        ? 'Kampus Video Turi'
                        : locale === 'ru'
                          ? 'Видео-тур по кампусу'
                          : 'Campus Video Tour'}
                    </span>
                  </h3>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${university.n} official campus tour`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(copy.searchYoutubeTour, locale)}</span>
                  </a>
                </div>

                {activeVideoId ? (
                  <div className="rounded-[20px] overflow-hidden border border-slate-900/10 dark:border-white/15 bg-black aspect-video">
                    <iframe
                      title={`${university.n} Campus Tour`}
                      src={`https://www.youtube.com/embed/${activeVideoId}?rel=0`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                ) : (
                  <div className="rounded-[20px] bg-slate-900/5 dark:bg-white/6 p-4 text-xs text-slate-600 dark:text-slate-300">
                    {locale === 'uz'
                      ? "Bu OTM uchun tayyor YouTube video hali ulanmagan — yuqoridagi tugma orqali qidiring va havolasini pastga qo'shing."
                      : 'No embedded video yet — search via YouTube above and paste the URL below to embed it permanently.'}
                  </div>
                )}

                <form onSubmit={handleAttachYoutube} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={youtubeInput}
                    onChange={(e) => {
                      setYoutubeInput(e.target.value);
                      if (youtubeError) setYoutubeError(false);
                    }}
                    placeholder={t(copy.youtubeAttachPlaceholder, locale)}
                    data-testid="attach-youtube-input"
                    className="flex-1 min-h-[38px] px-3.5 rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/16 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    data-testid="attach-youtube-submit"
                    className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                  >
                    {t(copy.attachVideoBtn, locale)}
                  </button>
                </form>
                {youtubeError && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    {t(UI_COPY.audio.invalidLink, locale)}
                  </p>
                )}

                {dossier.commonsVideoTitles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {dossier.commonsVideoTitles.map((title) => (
                      <a
                        key={title}
                        href={`https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, '_'))}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:underline"
                      >
                        <Film className="w-3 h-3" aria-hidden="true" />
                        <span className="truncate max-w-[220px]">{title.replace('File:', '')}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'collector' && (
            <div className="flex flex-col gap-4">
              {/* Live Data Collector Card */}
              <div className="rounded-[20px] bg-slate-900/5 dark:bg-white/7 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Database className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {locale === 'uz'
                        ? "Ma'lumot yig'ish tizimi"
                        : locale === 'ru'
                          ? 'Система сбора данных'
                          : 'University Research Collector'}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={handleCollectLive}
                    disabled={isCollecting}
                    data-testid="collect-live-info-btn"
                    className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60 ${palette.solidBgClass}`}
                  >
                    {isCollecting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isCollecting ? t(copy.collectingLabel, locale) : t(copy.collectNowBtn, locale)}</span>
                  </button>
                </div>

                {collectError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{collectError}</p>
                )}

                {dossier.summaryText && (
                  <div
                    data-testid="collected-summary-box"
                    className="rounded-xl bg-white/80 dark:bg-slate-950/45 border border-slate-900/8 dark:border-white/12 p-3 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    <p>{dossier.summaryText}</p>
                    <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                      {dossier.coordinates && (
                        <span>
                          GPS: {dossier.coordinates.lat.toFixed(3)}, {dossier.coordinates.lon.toFixed(3)}
                        </span>
                      )}
                      <span>
                        {photos.length} {locale === 'uz' ? 'ta rasm saqlandi' : 'photos'}
                      </span>
                      {dossier.collectedAt && (
                        <span>{new Date(dossier.collectedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Personal Admission Checklist */}
              <div className="rounded-[20px] bg-slate-900/4 dark:bg-white/6 p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {locale === 'uz' ? 'Topshirish cheklisti' : locale === 'ru' ? 'Чек-лист' : 'Application Checklist'}
                  </span>
                  <span className="tabular-nums text-slate-600 dark:text-slate-300">
                    {completedTasks}/{dossier.checklist.length}
                  </span>
                </div>

                <ul className="flex flex-col gap-1.5">
                  {dossier.checklist.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleToggleChecklist(item.id)}
                        className="w-full flex items-center gap-2.5 text-left rounded-xl px-2.5 py-2 bg-white/70 dark:bg-white/8 hover:bg-white dark:hover:bg-white/12 text-xs text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        {item.done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                        )}
                        <span className={item.done ? 'line-through opacity-60' : ''}>{item.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>

                <form onSubmit={handleAddChecklistItem} className="flex gap-2 mt-1">
                  <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder={
                      locale === 'uz'
                        ? "Yangi vazifa qo'shish..."
                        : locale === 'ru'
                          ? 'Добавить задачу...'
                          : 'Add checklist step...'
                    }
                    data-testid="collector-task-input"
                    className="flex-1 min-h-[36px] px-3 rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/16 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    aria-label="Add task"
                    data-testid="collector-task-add"
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${palette.solidBgClass}`}
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              </div>

              {/* Research Notes */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  {locale === 'uz' ? 'Yig‘ilgan shaxsiy eslatmalar' : locale === 'ru' ? 'Личные заметки' : 'Collected Notes'}
                </span>
                <textarea
                  rows={3}
                  value={dossier.notes}
                  onChange={(e) => onUpdateDossier({ ...dossier, notes: e.target.value })}
                  placeholder={t(copy.notesPlaceholder, locale)}
                  data-testid="collector-notes-textarea"
                  className="w-full rounded-[16px] p-3 bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/16 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
                />
              </label>

              {/* Saved Links */}
              <div className="rounded-[20px] bg-slate-900/4 dark:bg-white/6 p-4 flex flex-col gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {locale === 'uz' ? "Saqlangan foydali havolalar" : locale === 'ru' ? 'Сохранённые ссылки' : 'Saved Resource Links'}
                  </span>
                </span>

                {dossier.customLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {dossier.customLinks.map((lnk) => (
                      <div
                        key={lnk.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-white/10 text-xs"
                      >
                        <a
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sky-600 dark:text-sky-300 hover:underline font-medium"
                        >
                          {lnk.title}
                        </a>
                        <button
                          type="button"
                          aria-label={`Remove ${lnk.title}`}
                          onClick={() =>
                            onUpdateDossier({
                              ...dossier,
                              customLinks: dossier.customLinks.filter((x) => x.id !== lnk.id),
                            })
                          }
                          className="text-slate-500 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAddCustomLink} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  <input
                    type="text"
                    value={linkTitle}
                    onChange={(e) => setLinkTitle(e.target.value)}
                    placeholder={locale === 'uz' ? 'Nomi (Grant sahifasi)' : 'Label'}
                    className="sm:col-span-2 min-h-[36px] px-3 rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/16 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://..."
                    className="sm:col-span-2 min-h-[36px] px-3 rounded-full bg-white/80 dark:bg-slate-950/55 border border-slate-900/12 dark:border-white/16 text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    className={`min-h-[36px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                  >
                    +
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
