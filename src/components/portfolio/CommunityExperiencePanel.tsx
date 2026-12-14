import { CheckCircle2, MessageSquarePlus, Send, Sparkles, Star, ThumbsUp } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  COMMUNITY_EXPERIENCES_STORAGE_KEY,
  INITIAL_COMMUNITY_EXPERIENCES,
  STUDY_LANGUAGE_TRACKS,
  computeExperienceStats,
  filterAndSortExperiences,
  getAuthorInitials,
  getStudyLanguageMeta,
  resolveTextDirection,
  sendExperienceTelegramHook,
  validateExperienceSubmission,
  type CommunityExperienceReview,
  type ExperienceSortMode,
  type StudyLanguageCode,
  type TelegramNotifyConfig,
} from '../../utils/communityExperienceEngine';
import type { Locale } from '../../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';

interface CommunityExperiencePanelProps {
  locale: Locale;
  accentColor: AccentColorId;
  telegramConfig?: TelegramNotifyConfig;
  onNotifyBanner?: (message: string) => void;
  onEarnXp?: (amount: number, reason: string) => void;
}

function loadStoredExperiences(): CommunityExperienceReview[] {
  try {
    const raw = localStorage.getItem(COMMUNITY_EXPERIENCES_STORAGE_KEY);
    if (!raw) return INITIAL_COMMUNITY_EXPERIENCES;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_COMMUNITY_EXPERIENCES;
    return parsed as CommunityExperienceReview[];
  } catch {
    return INITIAL_COMMUNITY_EXPERIENCES;
  }
}

export function CommunityExperiencePanel({
  locale,
  accentColor,
  telegramConfig,
  onNotifyBanner,
  onEarnXp,
}: CommunityExperiencePanelProps) {
  const palette = getAccentPalette(accentColor);
  const [reviews, setReviews] = useState<CommunityExperienceReview[]>(loadStoredExperiences);
  const [languageFilter, setLanguageFilter] = useState<'all' | StudyLanguageCode>('all');
  const [sortMode, setSortMode] = useState<ExperienceSortMode>('newest');
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  // Submission Form State
  const [authorName, setAuthorName] = useState('');
  const [languageCode, setLanguageCode] = useState<StudyLanguageCode>('EN');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [milestoneTag, setMilestoneTag] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');
  const [submitNotice, setSubmitNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(COMMUNITY_EXPERIENCES_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // ignore storage failure
    }
  }, [reviews]);

  const filteredReviews = useMemo(
    () => filterAndSortExperiences(reviews, { language: languageFilter, sort: sortMode }),
    [reviews, languageFilter, sortMode],
  );

  const stats = useMemo(
    () => computeExperienceStats(reviews, filteredReviews),
    [reviews, filteredReviews],
  );

  const handleToggleHelpful = (id: string) => {
    setReviews((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextLiked = !item.helpfulByMe;
        return {
          ...item,
          helpfulByMe: nextLiked,
          helpfulCount: Math.max(0, item.helpfulCount + (nextLiked ? 1 : -1)),
        };
      }),
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateExperienceSubmission(
      { authorName, comment, rating, milestoneTag },
      reviews,
    );
    if (!check.valid) {
      setFormError(check.reason);
      return;
    }

    const langMeta = getStudyLanguageMeta(languageCode);
    const created: CommunityExperienceReview = {
      id: `crev-${Date.now()}`,
      authorName: check.authorName,
      languageCode,
      examTrack: langMeta.examStandard,
      rating: check.rating,
      milestoneTag: check.milestoneTag,
      comment: check.comment,
      createdAt: new Date().toISOString(),
      helpfulCount: 1,
      helpfulByMe: true,
    };

    setReviews((prev) => [created, ...prev]);
    setAuthorName('');
    setMilestoneTag('');
    setComment('');
    setRating(5);
    setFormError('');
    setSubmitNotice(
      locale === 'en'
        ? 'Your experience has been published! +20 XP earned.'
        : 'Tajribangiz muvaffaqiyatli qo‘shildi! +20 XP berildi.',
    );
    setIsComposerOpen(false);
    onEarnXp?.(20, 'Experience review submitted');
    onNotifyBanner?.(`${created.authorName} tajriba ulashdi (+20 XP)`);

    // Optional Telegram webhook (safe no-op if unconfigured)
    await sendExperienceTelegramHook(created, telegramConfig);
  };

  const activeStars = hoverRating ?? rating;

  return (
    <section
      aria-label="Foydalanuvchi tajribalari va sharhlar"
      data-testid="community-experiences-panel"
      className="flex flex-col gap-4 rounded-[26px] bg-white/48 dark:bg-white/6 border border-white/60 dark:border-white/12 p-4 sm:p-5"
    >
      {/* Header + Summary Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
              {locale === 'en'
                ? 'Student Experiences & CDI Reviews'
                : 'Foydalanuvchi Tajribalari & CDI Sharhlar'}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <span className="font-semibold text-amber-600 dark:text-amber-300">
              {stats.averageRating.toFixed(1)} ★
            </span>
            <span aria-hidden="true"> · </span>
            <span data-testid="community-exp-total">{stats.totalCount} ta tajriba</span>
            <span aria-hidden="true"> · </span>
            <span data-testid="community-exp-filtered">
              Ko‘rsatilmoqda: {stats.filteredCount}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Tajribalarni saralash"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as ExperienceSortMode)}
            data-testid="community-exp-sort"
            className="min-h-[38px] rounded-full bg-white/75 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 px-3.5 text-xs font-medium text-slate-900 dark:text-white"
          >
            <option value="newest">Eng yangilari</option>
            <option value="highest">Eng yuqori baho</option>
            <option value="helpful">Eng foydalilari</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setIsComposerOpen((v) => !v);
              setSubmitNotice('');
            }}
            data-testid="community-exp-toggle-form"
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-transform active:scale-95 ${palette.solidBgClass}`}
          >
            <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isComposerOpen ? 'Formani yopish' : 'Tajriba ulashish'}</span>
          </button>
        </div>
      </div>

      {submitNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200 animate-glass-in"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{submitNotice}</span>
        </div>
      )}

      {/* Submission Form */}
      {isComposerOpen && (
        <form
          onSubmit={handleSubmit}
          data-testid="community-exp-form"
          className="animate-glass-in rounded-[22px] bg-white/75 dark:bg-slate-950/65 border border-white/70 dark:border-white/15 p-4 flex flex-col gap-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="crev-name"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Ismingiz (bo‘sh qolsa: Anonymous Student)
              </label>
              <input
                id="crev-name"
                type="text"
                placeholder="Ism yoki taxallus..."
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                data-testid="community-exp-input-name"
                className="w-full min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="crev-lang"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Til va imtihon yo‘nalishi
              </label>
              <select
                id="crev-lang"
                value={languageCode}
                onChange={(e) => setLanguageCode(e.target.value as StudyLanguageCode)}
                data-testid="community-exp-input-lang"
                className="w-full min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
              >
                {STUDY_LANGUAGE_TRACKS.map((tr) => (
                  <option key={tr.code} value={tr.code}>
                    {tr.flag} {tr.fullLabelUz}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="crev-milestone"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Natija / Teg (ixtiyoriy)
              </label>
              <input
                id="crev-milestone"
                type="text"
                placeholder="Masalan: Band 7.5, +300 XP, HSK 4"
                value={milestoneTag}
                onChange={(e) => setMilestoneTag(e.target.value)}
                data-testid="community-exp-input-milestone"
                className="w-full min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1" role="group" aria-label="Yulduzli baho">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200 mr-1.5">
                Baho:
              </span>
              {[1, 2, 3, 4, 5].map((starVal) => {
                const active = starVal <= activeStars;
                return (
                  <button
                    key={starVal}
                    type="button"
                    onMouseEnter={() => setHoverRating(starVal)}
                    onMouseLeave={() => setHoverRating(null)}
                    onClick={() => setRating(starVal)}
                    data-testid={`community-exp-star-${starVal}`}
                    aria-label={`${starVal} yulduz`}
                    className="p-1 rounded-full transition-transform hover:scale-115 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        active
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-1.5 text-xs font-semibold tabular-nums text-amber-600 dark:text-amber-300">
                {rating}/5
              </span>
            </div>

            <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {comment.trim().length} / 500 belgi
            </span>
          </div>

          <textarea
            rows={3}
            maxLength={500}
            dir={languageCode === 'SA' ? 'rtl' : 'ltr'}
            placeholder={
              languageCode === 'SA'
                ? 'اكتب تجربتك مع الاختبارات أو المنصة هنا...'
                : 'CDI testlar yoki platformadan foydalanish tajribangizni yozing...'
            }
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (formError) setFormError('');
            }}
            data-testid="community-exp-input-comment"
            className="w-full rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 p-3 text-xs sm:text-sm text-slate-900 dark:text-white"
          />

          {formError && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-300 font-medium">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsComposerOpen(false)}
              className="min-h-[38px] px-4 rounded-full text-xs font-medium bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              data-testid="community-exp-submit"
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Yuborish</span>
            </button>
          </div>
        </form>
      )}

      {/* 7-Language Filter Strip */}
      <div
        role="tablist"
        aria-label="Til bo‘yicha filtrlash"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={languageFilter === 'all'}
          onClick={() => setLanguageFilter('all')}
          data-testid="community-exp-filter-all"
          className={`min-h-[34px] px-3.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            languageFilter === 'all'
              ? palette.solidBgClass
              : 'bg-white/60 dark:bg-white/8 text-slate-700 dark:text-slate-200 hover:bg-white/85 dark:hover:bg-white/14'
          }`}
        >
          All ({reviews.length})
        </button>
        {STUDY_LANGUAGE_TRACKS.map((tr) => {
          const active = languageFilter === tr.code;
          const count = reviews.filter((r) => r.languageCode === tr.code).length;
          return (
            <button
              key={tr.code}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setLanguageFilter(tr.code)}
              data-testid={`community-exp-filter-${tr.code}`}
              className={`inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? palette.solidBgClass
                  : 'bg-white/60 dark:bg-white/8 text-slate-700 dark:text-slate-200 hover:bg-white/85 dark:hover:bg-white/14'
              }`}
            >
              <span>{tr.flag}</span>
              <span>{tr.code}</span>
              <span className="opacity-70 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Reviews Grid */}
      {filteredReviews.length === 0 ? (
        <div className="rounded-2xl bg-white/40 dark:bg-white/5 p-6 text-center text-xs text-slate-600 dark:text-slate-300">
          Tanlangan til bo‘yicha hozircha sharh yo‘q. Birinchi bo‘lib tajribangizni ulashing!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredReviews.map((review) => {
            const langMeta = getStudyLanguageMeta(review.languageCode);
            const textDir = resolveTextDirection(review.languageCode, review.comment);
            const dateStr = review.createdAt.slice(0, 10);
            return (
              <article
                key={review.id}
                data-testid={`community-exp-card-${review.id}`}
                dir={textDir}
                className="animate-glass-in rounded-[22px] bg-white/62 dark:bg-white/8 border border-white/65 dark:border-white/12 p-4 flex flex-col justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        aria-hidden="true"
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${palette.softBgClass} ${palette.textAccentClass}`}
                      >
                        {getAuthorInitials(review.authorName)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {review.authorName}
                        </h3>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate tabular-nums">
                          {langMeta.flag} {review.languageCode} · {review.examTrack} · {dateStr}
                          {review.milestoneTag ? ` · ${review.milestoneTag}` : ''}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-0.5 shrink-0"
                      aria-label={`${review.rating} dan 5 yulduz`}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= review.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs sm:text-[13px] leading-relaxed text-slate-800 dark:text-slate-100">
                    {review.comment}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-900/8 dark:border-white/10">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {langMeta.labelUz}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleHelpful(review.id)}
                    data-testid={`community-exp-helpful-${review.id}`}
                    aria-pressed={Boolean(review.helpfulByMe)}
                    className={`inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer transition-all active:scale-95 tabular-nums ${
                      review.helpfulByMe
                        ? `${palette.softBgClass} ${palette.textAccentClass} border border-sky-400/30`
                        : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-900/12 dark:hover:bg-white/16'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Foydali · {review.helpfulCount}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
