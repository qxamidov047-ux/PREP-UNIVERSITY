import {
  Award,
  ChevronLeft,
  ChevronRight,
  Film,
  GalleryHorizontalEnd,
  LayoutGrid,
  MessageSquareQuote,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Locale } from '../../utils/i18n';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  resolveTextDirection,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import {
  PARTNER_LOGOS,
  computeTestimonialAggregateRating,
  type TestimonialCategory,
  type TestimonialFilterTab,
  type TestimonialItem,
} from '../../utils/showcaseEngine';
import {
  TESTIMONIAL_ROLE_PRESETS,
  filterExtendedTestimonials,
  inferTestimonialLanguage,
  type TestimonialRoleFilter,
} from '../../utils/testimonialsPlusEngine';

interface TestimonialsSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  testimonials: readonly TestimonialItem[];
  onAddTestimonial: (item: TestimonialItem) => void;
  onUpdateTestimonial?: (item: TestimonialItem) => void;
  onDeleteTestimonial?: (id: string) => void;
  onToggleFeaturedTestimonial?: (id: string) => void;
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
}

const FILTER_OPTIONS: { id: TestimonialFilterTab | 'featured'; label: string }[] = [
  { id: 'all', label: 'Barchasi' },
  { id: 'featured', label: 'Featured' },
  { id: '5star', label: '5★' },
  { id: 'video', label: 'Video' },
  { id: 'business', label: 'Business' },
  { id: 'education', label: 'Education' },
];

export function TestimonialsSectionView({
  accentColor,
  testimonials,
  onAddTestimonial,
  onUpdateTestimonial,
  onDeleteTestimonial,
  onToggleFeaturedTestimonial,
  onEarnXp,
  onNotifyBanner,
}: TestimonialsSectionViewProps) {
  const palette = getAccentPalette(accentColor);
  const [filterTab, setFilterTab] = useState<TestimonialFilterTab | 'featured'>('all');
  const [languageFilter, setLanguageFilter] = useState<'ALL' | StudyLanguageCode>('ALL');
  const [roleFilter, setRoleFilter] = useState<TestimonialRoleFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'slider'>('grid');
  const [sliderIdx, setSliderIdx] = useState(0);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [activeMediaItem, setActiveMediaItem] = useState<TestimonialItem | null>(null);

  const [headlineInput, setHeadlineInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [authorInput, setAuthorInput] = useState('');
  const [roleInput, setRoleInput] = useState('CDI Candidate');
  const [companyInput, setCompanyInput] = useState('');
  const [outcomeInput, setOutcomeInput] = useState('');
  const [ratingInput, setRatingInput] = useState(5);
  const [categoryInput, setCategoryInput] = useState<TestimonialCategory>('education');
  const [langInput, setLangInput] = useState<StudyLanguageCode>('EN');
  const [featuredInput, setFeaturedInput] = useState(false);
  const [formNotice, setFormNotice] = useState('');
  const [formError, setFormError] = useState('');

  const aggregate = useMemo(
    () => computeTestimonialAggregateRating(testimonials),
    [testimonials],
  );

  const featuredQuotes = useMemo(
    () => testimonials.filter((t) => t.featured && t.moderationStatus === 'approved').slice(0, 3),
    [testimonials],
  );

  const filteredList = useMemo(
    () =>
      filterExtendedTestimonials(testimonials, {
        filterTab,
        language: languageFilter,
        roleFilter,
        query: searchQuery,
      }),
    [testimonials, filterTab, languageFilter, roleFilter, searchQuery],
  );

  const openEditForm = (item: TestimonialItem) => {
    setEditingItemId(item.id);
    setHeadlineInput(item.headline);
    setTextInput(item.text);
    setAuthorInput(item.authorName);
    setRoleInput(item.authorRole);
    setCompanyInput(item.company);
    setOutcomeInput(item.outcome);
    setRatingInput(item.rating);
    setCategoryInput(item.category);
    setLangInput(inferTestimonialLanguage(item));
    setFeaturedInput(item.featured);
    setFormError('');
    setIsAddOpen(true);
  };

  const resetForm = () => {
    setEditingItemId(null);
    setHeadlineInput('');
    setTextInput('');
    setAuthorInput('');
    setRoleInput('CDI Candidate');
    setCompanyInput('');
    setOutcomeInput('');
    setRatingInput(5);
    setCategoryInput('education');
    setLangInput('EN');
    setFeaturedInput(false);
    setFormError('');
  };

  const handleSubmitNew = (e: FormEvent) => {
    e.preventDefault();
    if (
      headlineInput.trim().length < 4 ||
      textInput.trim().length < 10 ||
      authorInput.trim().length < 2
    ) {
      setFormError('Sarlavha, fikr matni (min 10 belgi) va ismingizni kiriting.');
      return;
    }
    setFormError('');

    const existing = editingItemId
      ? testimonials.find((t) => t.id === editingItemId)
      : undefined;

    const payload: TestimonialItem = {
      id: existing?.id ?? `test-${Date.now()}`,
      headline: headlineInput.trim(),
      text: textInput.trim(),
      authorName: authorInput.trim(),
      authorRole: roleInput.trim() || 'CDI Candidate',
      company: companyInput.trim() || 'Global Study Cohort',
      avatarUrl: existing?.avatarUrl ?? '/src/assets/images/gallery_spatial_orb_1796479353145.jpg',
      rating: ratingInput,
      date: existing?.date ?? new Date().toISOString().slice(0, 10),
      outcome: outcomeInput.trim() || 'Tasdiqlangan natija',
      category: categoryInput,
      mediaType: existing?.mediaType ?? 'none',
      mediaCaption: existing?.mediaCaption,
      mediaImageUrl: existing?.mediaImageUrl,
      beforeLabel: existing?.beforeLabel,
      afterLabel: existing?.afterLabel,
      featured: featuredInput,
      moderationStatus: 'approved',
      languageCode: langInput,
    };

    if (existing && onUpdateTestimonial) {
      onUpdateTestimonial(payload);
      setFormNotice('Sharh muvaffaqiyatli yangilandi.');
      onNotifyBanner?.('Sharh yangilandi!');
    } else {
      onAddTestimonial(payload);
      onEarnXp?.(25, `Submitted testimonial: ${payload.headline}`);
      setFormNotice('Sharhingiz saqlandi va +25 XP berildi!');
    }

    resetForm();
    setIsAddOpen(false);
    window.setTimeout(() => setFormNotice(''), 3200);
  };

  const renderCard = (item: TestimonialItem) => {
    const langCode = inferTestimonialLanguage(item);
    const langMeta = getStudyLanguageMeta(langCode);
    const dir = resolveTextDirection(langCode, `${item.headline} ${item.text}`);

    return (
      <article
        key={item.id}
        dir={dir}
        data-testid={`testimonial-card-${item.id}`}
        className="rounded-[22px] bg-white/58 dark:bg-white/7 border border-white/60 dark:border-white/12 p-5 flex flex-col justify-between gap-4"
      >
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2" dir="ltr">
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white">
                {langMeta.flag} {langCode}
              </span>
              <div className="flex items-center gap-0.5 text-amber-400" aria-label={`${item.rating} yulduz`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.round(item.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className={`text-xs font-semibold tabular-nums ${palette.textAccentClass}`}>
                {item.outcome}
              </span>
              {onToggleFeaturedTestimonial && (
                <button
                  type="button"
                  onClick={() => onToggleFeaturedTestimonial(item.id)}
                  aria-label="Toggle Featured"
                  title="Featured"
                  className={`p-1.5 rounded-full cursor-pointer ${
                    item.featured
                      ? 'bg-amber-500/20 text-amber-500'
                      : 'bg-slate-900/6 dark:bg-white/10 text-slate-400'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {onUpdateTestimonial && (
                <button
                  type="button"
                  onClick={() => openEditForm(item)}
                  aria-label="Edit testimonial"
                  className="p-1.5 rounded-full bg-slate-900/6 dark:bg-white/10 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  <Pencil className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
              {onDeleteTestimonial && (
                <button
                  type="button"
                  onClick={() => onDeleteTestimonial(item.id)}
                  aria-label="Delete testimonial"
                  className="p-1.5 rounded-full text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <h3 className="text-base font-semibold text-slate-900 dark:text-white leading-snug">
            {item.headline}
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            “{item.text}”
          </p>

          {item.mediaType !== 'none' && item.mediaImageUrl && (
            <button
              type="button"
              onClick={() => setActiveMediaItem(item)}
              className="mt-1 relative h-28 w-full rounded-xl overflow-hidden border border-white/40 dark:border-white/12 text-left cursor-pointer group"
            >
              <img
                src={item.mediaImageUrl}
                alt={item.mediaCaption || item.headline}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-3 flex items-end justify-between text-white">
                <span className="text-[11px] font-medium">
                  {item.mediaCaption || 'Media natija'}
                </span>
                {item.mediaType === 'video' && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-sky-300">
                    <Film className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Video</span>
                  </span>
                )}
                {item.mediaType === 'before-after' && (
                  <span className="text-[11px] text-emerald-300 tabular-nums">
                    {item.beforeLabel} → {item.afterLabel}
                  </span>
                )}
              </div>
            </button>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 pt-3 border-t border-slate-900/10 dark:border-white/10" dir="ltr">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={item.avatarUrl}
              alt={item.authorName}
              className="w-9 h-9 rounded-full object-cover shrink-0 border border-white/40"
            />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                {item.authorName}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                {item.authorRole} · {item.company}
              </p>
            </div>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            {item.date}
          </span>
        </footer>
      </article>
    );
  };

  const safeSlideIdx = Math.min(sliderIdx, Math.max(0, filteredList.length - 1));

  return (
    <div data-testid="section-testimonials-content" className="animate-glass-in flex flex-col gap-5">
      {/* Header + Aggregate Trust Score */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-900/10 dark:border-white/12 pb-4">
        <div className="flex items-start gap-2.5">
          <MessageSquareQuote
            className={`w-6 h-6 mt-0.5 shrink-0 ${palette.textAccentClass}`}
            aria-hidden="true"
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Mijozlar, Talabalar va Mentorlar Sharhlari
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
              Umumiy reyting:{' '}
              <strong className="text-slate-900 dark:text-white">{aggregate.average} / 5.0</strong>{' '}
              ({aggregate.total} ta tasdiqlangan fikr · {aggregate.fiveStarPercent}% 5★ · 7 til)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10">
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              data-testid="testimonials-layout-grid"
              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                layoutMode === 'grid' ? palette.solidBgClass : 'text-slate-700 dark:text-white/75'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('slider')}
              data-testid="testimonials-layout-slider"
              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                layoutMode === 'slider' ? palette.solidBgClass : 'text-slate-700 dark:text-white/75'
              }`}
            >
              <GalleryHorizontalEnd className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Slider</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setIsAddOpen((v) => !v);
            }}
            data-testid="testimonial-add-toggle"
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sharh qo‘shish</span>
          </button>
        </div>
      </div>

      {/* Partner Logos Strip */}
      <div
        aria-label="Hamkorlar va jamoalar"
        className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
      >
        {PARTNER_LOGOS.map((partner) => (
          <div
            key={partner.id}
            className="rounded-2xl bg-white/45 dark:bg-white/5 border border-white/55 dark:border-white/10 px-3 py-2.5 flex items-center gap-2.5"
          >
            <span
              className={`w-7 h-7 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold ${palette.softBgClass} ${palette.textAccentClass}`}
              aria-hidden="true"
            >
              {partner.name.slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {partner.name}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {partner.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>

      {formNotice && (
        <div
          role="status"
          className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-200"
        >
          {formNotice}
        </div>
      )}

      {/* Add / Edit Testimonial Form */}
      {isAddOpen && (
        <form
          onSubmit={handleSubmitNew}
          data-testid="testimonial-add-form"
          className="rounded-[22px] bg-white/65 dark:bg-slate-900/65 border border-white/65 dark:border-white/15 p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {editingItemId ? 'Sharhni Tahrirlash' : 'Yangi Sharh Qoldirish'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsAddOpen(false);
                resetForm();
              }}
              aria-label="Formani yopish"
              className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Ismingiz *"
              value={authorInput}
              onChange={(e) => setAuthorInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Lavozim (CDI Candidate, Tutor, CEO)"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Kompaniya yoki klub"
              value={companyInput}
              onChange={(e) => setCompanyInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <select
              value={langInput}
              onChange={(e) => setLangInput(e.target.value as StudyLanguageCode)}
              aria-label="Til"
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {STUDY_LANGUAGE_TRACKS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.fullLabelUz}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Qisqa sarlavha *"
              value={headlineInput}
              onChange={(e) => setHeadlineInput(e.target.value)}
              className="sm:col-span-2 min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Natija (Band 8.0, HSK 5, +30%)"
              value={outcomeInput}
              onChange={(e) => setOutcomeInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <div className="flex items-center gap-2">
              <select
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value as TestimonialCategory)}
                aria-label="Yo‘nalish"
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              >
                <option value="education">Education</option>
                <option value="business">Business</option>
              </select>
              <select
                value={ratingInput}
                onChange={(e) => setRatingInput(Number(e.target.value))}
                aria-label="Reyting"
                className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              >
                <option value={5}>5 ★</option>
                <option value={4}>4 ★</option>
                <option value={3}>3 ★</option>
              </select>
            </div>
          </div>

          <textarea
            rows={2}
            dir={langInput === 'SA' ? 'rtl' : 'ltr'}
            placeholder="Batafsil fikringiz (min 10 belgi) *"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="p-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={featuredInput}
                onChange={(e) => setFeaturedInput(e.target.checked)}
                className="accent-sky-500"
              />
              <span>Featured highlight sifatida belgilash</span>
            </label>

            <button
              type="submit"
              data-testid="testimonial-submit-btn"
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              {editingItemId ? 'O‘zgarishlarni Saqlash' : 'Sharhni yuborish (+25 XP)'}
            </button>
          </div>
          {formError && <p className="text-xs text-rose-600 dark:text-rose-300">{formError}</p>}
        </form>
      )}

      {/* Featured 3 Highlights */}
      {filterTab === 'all' && languageFilter === 'ALL' && !searchQuery && featuredQuotes.length > 0 && layoutMode === 'grid' && (
        <section aria-label="Eng kuchli 3 ta iqtibos" className="flex flex-col gap-2.5">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Featured · Eng kuchli {featuredQuotes.length} ta natija
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {featuredQuotes.map(renderCard)}
          </div>
        </section>
      )}

      {/* Multi-Filter Toolbar: Category/Rating Tabs + Language Pills + Role + Search */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Sharhlar filtri"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={filterTab === opt.id}
                onClick={() => {
                  setFilterTab(opt.id);
                  setSliderIdx(0);
                }}
                data-testid={`testimonial-filter-${opt.id}`}
                className={`min-h-[34px] px-3.5 rounded-full text-xs font-medium cursor-pointer border ${
                  filterTab === opt.id
                    ? `${palette.solidBgClass} border-transparent`
                    : 'bg-white/50 dark:bg-white/6 border-white/60 dark:border-white/12 text-slate-700 dark:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as TestimonialRoleFilter)}
              aria-label="Rol filtri"
              className="min-h-[34px] px-3 rounded-full bg-white/70 dark:bg-slate-900/70 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {TESTIMONIAL_ROLE_PRESETS.map((r) => (
                <option key={r} value={r}>
                  {r === 'ALL' ? 'Barcha rollar' : r}
                </option>
              ))}
            </select>

            <div className="relative w-48">
              <Search
                className="w-3.5 h-3.5 text-slate-500 dark:text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Qidirish..."
                className="w-full min-h-[34px] pl-8 pr-3 rounded-full bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* 7-Language Filter Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setLanguageFilter('ALL')}
              className={`min-h-[30px] px-3 rounded-full text-xs font-medium cursor-pointer shrink-0 ${
                languageFilter === 'ALL'
                  ? palette.solidBgClass
                  : 'bg-white/50 dark:bg-white/6 border border-white/55 dark:border-white/12 text-slate-700 dark:text-slate-200'
              }`}
            >
              All (7)
            </button>
            {STUDY_LANGUAGE_TRACKS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguageFilter(l.code)}
                data-testid={`testimonial-lang-${l.code}`}
                className={`min-h-[30px] px-3 rounded-full text-xs font-medium cursor-pointer shrink-0 inline-flex items-center gap-1 ${
                  languageFilter === l.code
                    ? palette.solidBgClass
                    : 'bg-white/50 dark:bg-white/6 border border-white/55 dark:border-white/12 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span>{l.flag}</span>
                <span>{l.code}</span>
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
            {filteredList.length} ta sharh
          </span>
        </div>
      </div>

      {/* Grid or Slider */}
      {filteredList.length === 0 ? (
        <div className="rounded-[20px] bg-white/50 dark:bg-white/6 border border-white/60 dark:border-white/12 p-6 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          Tanlangan filtrlar bo‘yicha sharh topilmadi.
        </div>
      ) : layoutMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredList.map(renderCard)}
        </div>
      ) : (
        <div data-testid="testimonials-slider-view" className="flex flex-col gap-3">
          {renderCard(filteredList[safeSlideIdx])}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setSliderIdx((safeSlideIdx - 1 + filteredList.length) % filteredList.length)
              }
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-medium bg-white/60 dark:bg-white/10 text-slate-800 dark:text-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Oldingi</span>
            </button>
            <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              {safeSlideIdx + 1} / {filteredList.length}
            </span>
            <button
              type="button"
              onClick={() => setSliderIdx((safeSlideIdx + 1) % filteredList.length)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-medium bg-white/60 dark:bg-white/10 text-slate-800 dark:text-white cursor-pointer"
            >
              <span>Keyingi</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Portal-Mounted Media Proof Modal */}
      {activeMediaItem &&
        activeMediaItem.mediaImageUrl &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeMediaItem.headline}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl"
          >
            <div className="w-full max-w-xl rounded-[26px] bg-slate-900 border border-white/20 overflow-hidden shadow-2xl text-white">
              <div className="relative aspect-video bg-black">
                <img
                  src={activeMediaItem.mediaImageUrl}
                  alt={activeMediaItem.headline}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActiveMediaItem(null)}
                  aria-label="Yopish"
                  className="absolute top-3 right-3 inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-black/60 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-xs text-sky-300 font-semibold">{activeMediaItem.outcome}</p>
                <h3 className="mt-1 text-base font-semibold">{activeMediaItem.headline}</h3>
                <p className="mt-1 text-xs text-white/80">
                  {activeMediaItem.authorName} · {activeMediaItem.company}
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
