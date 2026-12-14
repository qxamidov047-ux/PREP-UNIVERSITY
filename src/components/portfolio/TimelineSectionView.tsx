import {
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  Edit3,
  FolderGit2,
  GraduationCap,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  resolveTextDirection,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import { type Locale } from '../../utils/i18n';
import {
  cycleTimelineMilestoneStatus,
  resolveTimelineStatus,
} from '../../utils/languageTrackData';
import {
  sortTimelineMilestones,
  type TimelineKind,
  type TimelineMilestone,
  type TimelineStatus,
} from '../../utils/portfolioEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';

interface TimelineSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  milestones: readonly TimelineMilestone[];
  onAddMilestone: (m: TimelineMilestone) => void;
  onUpdateMilestone: (m: TimelineMilestone) => void;
  onDeleteMilestone: (id: string) => void;
  onNavigateSection: (id: SectionId) => void;
}

const KIND_META: Record<
  TimelineKind,
  { label: string; icon: typeof GraduationCap }
> = {
  education: { label: 'Education', icon: GraduationCap },
  work: { label: 'Career', icon: Briefcase },
  award: { label: 'Awards', icon: Award },
  project: { label: 'Projects', icon: FolderGit2 },
  life: { label: 'Vision / Life', icon: Compass },
};

const STATUS_LABELS: Record<TimelineStatus, string> = {
  completed: 'Completed',
  'in-progress': 'In Progress',
  upcoming: 'Upcoming',
};

const TRACK_TAGS = ['CDI Prep', 'Mock Exam', 'Vocabulary', 'XP+ Milestone', 'Portfolio'] as const;

export function TimelineSectionView({
  accentColor,
  milestones,
  onAddMilestone,
  onUpdateMilestone,
  onDeleteMilestone,
  onNavigateSection,
}: TimelineSectionViewProps) {
  const palette = getAccentPalette(accentColor);
  const [kindFilter, setKindFilter] = useState<'all' | TimelineKind>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TimelineStatus>('all');
  const [languageFilter, setLanguageFilter] = useState<'all' | StudyLanguageCode>('all');
  const [yearRange, setYearRange] = useState<'all' | '2022-2024' | '2025-2027' | 'future'>('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);

  // Add / Edit Form
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState('2027-06');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [kind, setKind] = useState<TimelineKind>('education');
  const [languageCode, setLanguageCode] = useState<StudyLanguageCode>('EN');
  const [statusInput, setStatusInput] = useState<TimelineStatus>('in-progress');
  const [trackTag, setTrackTag] = useState<string>('CDI Prep');
  const [tagsText, setTagsText] = useState('CDI Prep, Milestone');

  const sorted = useMemo(() => sortTimelineMilestones(milestones), [milestones]);

  const filtered = useMemo(
    () =>
      sorted.filter((m) => {
        const st = resolveTimelineStatus(m);
        if (featuredOnly && !m.featured) return false;
        if (kindFilter !== 'all' && m.kind !== kindFilter) return false;
        if (statusFilter !== 'all' && st !== statusFilter) return false;
        if (languageFilter !== 'all' && (m.languageCode ?? 'EN') !== languageFilter) return false;
        if (yearRange === '2022-2024' && (m.year < 2022 || m.year > 2024)) return false;
        if (yearRange === '2025-2027' && (m.year < 2025 || m.year > 2027)) return false;
        if (yearRange === 'future' && !m.isFuture && m.year <= 2027) return false;
        return true;
      }),
    [sorted, featuredOnly, kindFilter, statusFilter, languageFilter, yearRange],
  );

  const visibleList = showAll || filtered.length <= 8 ? filtered : filtered.slice(0, 8);
  const completedCount = milestones.filter((m) => resolveTimelineStatus(m) === 'completed').length;
  const inProgressCount = milestones.filter((m) => resolveTimelineStatus(m) === 'in-progress').length;
  const progressPercent = Math.min(
    100,
    Math.round((completedCount / Math.max(1, milestones.length)) * 100),
  );

  const openCreate = () => {
    setEditingId(null);
    setDate('2027-02');
    setTitle('');
    setDescription('');
    setKind('education');
    setLanguageCode('EN');
    setStatusInput('in-progress');
    setTrackTag('CDI Prep');
    setTagsText('CDI Prep, Mock Exam');
    setIsFormOpen(true);
  };

  const openEdit = (m: TimelineMilestone) => {
    setEditingId(m.id);
    setDate(m.date);
    setTitle(m.title);
    setDescription(m.description);
    setKind(m.kind);
    setLanguageCode(m.languageCode ?? 'EN');
    setStatusInput(resolveTimelineStatus(m));
    setTrackTag(m.trackTag || 'CDI Prep');
    setTagsText(m.tags.join(', '));
    setIsFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const cleanDate = date.trim() || '2027-06';
    const yearNum = Number(cleanDate.slice(0, 4)) || 2027;
    const tags = tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: TimelineMilestone = {
      id: editingId || `tl-${Date.now()}`,
      date: cleanDate,
      year: yearNum,
      title: title.trim(),
      description: description.trim() || 'Yangi o‘quv va imtihon bosqichi qo‘shildi.',
      kind,
      languageCode,
      status: statusInput,
      trackTag,
      tags: tags.length ? tags : [languageCode, trackTag],
      isCurrent: statusInput === 'in-progress',
      isFuture: statusInput === 'upcoming' || yearNum > 2027,
      featured: true,
    };

    if (editingId) {
      onUpdateMilestone(payload);
    } else {
      onAddMilestone(payload);
    }
    setIsFormOpen(false);
  };

  return (
    <div data-testid="section-timeline-content" className="animate-glass-in flex flex-col gap-4">
      {/* Header + Progress Stats */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Clock className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Timeline
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <span>{milestones.length} ta bosqich</span>
            <span aria-hidden="true"> · </span>
            <span className="text-emerald-700 dark:text-emerald-300 font-medium">
              {completedCount} yakunlangan
            </span>
            <span aria-hidden="true"> · </span>
            <span className="text-sky-700 dark:text-sky-300 font-medium">
              {inProgressCount} jarayonda
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          data-testid="timeline-add-btn"
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Nuqta qo‘shish</span>
        </button>
      </div>

      {/* Filters: Status, Kind, 7-Languages */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10">
            {(['all', 'completed', 'in-progress', 'upcoming'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                data-testid={`timeline-status-filter-${st}`}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                  statusFilter === st ? palette.solidBgClass : 'text-slate-700 dark:text-white/75'
                }`}
              >
                {st === 'all' ? 'All' : STATUS_LABELS[st]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <select
              aria-label="Tur bo‘yicha"
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as 'all' | TimelineKind)}
              data-testid="timeline-kind-select"
              className="min-h-[34px] rounded-full bg-white/75 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 px-3 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="all">Barcha turlar</option>
              {(['education', 'work', 'award', 'project', 'life'] as const).map((k) => (
                <option key={k} value={k}>{KIND_META[k].label}</option>
              ))}
            </select>

            <select
              aria-label="Yil oralig‘i"
              value={yearRange}
              onChange={(e) => setYearRange(e.target.value as typeof yearRange)}
              className="min-h-[34px] rounded-full bg-white/75 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 px-3 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="all">2022–2027+</option>
              <option value="2022-2024">2022–2024</option>
              <option value="2025-2027">2025–2027</option>
              <option value="future">Vision 2027+</option>
            </select>

            <button
              type="button"
              onClick={() => setFeaturedOnly((v) => !v)}
              className={`min-h-[34px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                featuredOnly ? palette.solidBgClass : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200'
              }`}
            >
              Muhimlar
            </button>
          </div>
        </div>

        {/* 7-Language Filter Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setLanguageFilter('all')}
            data-testid="timeline-lang-filter-all"
            className={`min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              languageFilter === 'all'
                ? palette.solidBgClass
                : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-slate-200'
            }`}
          >
            Barcha tillar ({milestones.length})
          </button>
          {STUDY_LANGUAGE_TRACKS.map((tr) => (
            <button
              key={tr.code}
              type="button"
              onClick={() => setLanguageFilter(tr.code)}
              data-testid={`timeline-lang-filter-${tr.code}`}
              className={`inline-flex items-center gap-1 min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                languageFilter === tr.code
                  ? palette.solidBgClass
                  : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-slate-200'
              }`}
            >
              <span>{tr.flag}</span>
              <span>{tr.code}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Add / Edit Milestone Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          data-testid="timeline-form"
          className="animate-glass-in rounded-[22px] bg-white/75 dark:bg-slate-950/65 border border-white/70 dark:border-white/15 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          <input
            type="text"
            required
            placeholder="Sana (YYYY-MM, masalan: 2027-02)"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            data-testid="timeline-input-date"
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          />
          <select
            aria-label="Til yo‘nalishi"
            value={languageCode}
            onChange={(e) => setLanguageCode(e.target.value as StudyLanguageCode)}
            data-testid="timeline-input-lang"
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          >
            {STUDY_LANGUAGE_TRACKS.map((tr) => (
              <option key={tr.code} value={tr.code}>
                {tr.flag} {tr.fullLabelUz}
              </option>
            ))}
          </select>
          <select
            aria-label="Holat"
            value={statusInput}
            onChange={(e) => setStatusInput(e.target.value as TimelineStatus)}
            data-testid="timeline-input-status"
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          >
            <option value="completed">Completed</option>
            <option value="in-progress">In Progress</option>
            <option value="upcoming">Upcoming</option>
          </select>

          <input
            type="text"
            required
            dir={languageCode === 'SA' ? 'rtl' : 'ltr'}
            placeholder="Bosqich sarlavhasi"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            data-testid="timeline-input-title"
            className="sm:col-span-2 min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs sm:text-sm text-slate-900 dark:text-white"
          />
          <select
            aria-label="Yo‘nalish tegi"
            value={trackTag}
            onChange={(e) => setTrackTag(e.target.value)}
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          >
            {TRACK_TAGS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <textarea
            rows={2}
            dir={languageCode === 'SA' ? 'rtl' : 'ltr'}
            placeholder="1–2 jumla tavsif"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="sm:col-span-2 lg:col-span-3 rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 p-2.5 text-xs text-slate-900 dark:text-white"
          />
          <select
            aria-label="Kategoriya"
            value={kind}
            onChange={(e) => setKind(e.target.value as TimelineKind)}
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          >
            <option value="education">Education</option>
            <option value="work">Career</option>
            <option value="award">Award</option>
            <option value="project">Project</option>
            <option value="life">Life / Vision</option>
          </select>
          <input
            type="text"
            placeholder="Taglar (vergul bilan)"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            className="sm:col-span-2 min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          />

          <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="min-h-[38px] px-4 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              data-testid="timeline-submit-btn"
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              Saqlash
            </button>
          </div>
        </form>
      )}

      {/* Vertical Timeline with Progress Rail */}
      <div className="relative flex flex-col gap-3.5 pl-4 sm:pl-6">
        <div
          aria-hidden="true"
          className="absolute left-1.5 sm:left-2.5 top-2 bottom-2 w-1 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden"
        >
          <div
            className={`w-full rounded-full ${palette.solidBgClass}`}
            style={{ height: `${progressPercent}%` }}
          />
        </div>

        {visibleList.map((m) => {
          const meta = KIND_META[m.kind];
          const Icon = meta.icon;
          const status = resolveTimelineStatus(m);
          const langCode = m.languageCode ?? 'EN';
          const langMeta = getStudyLanguageMeta(langCode);
          const textDir = resolveTextDirection(langCode, `${m.title} ${m.description}`);

          return (
            <div
              key={m.id}
              data-testid={`timeline-item-${m.id}`}
              className="relative flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-4"
            >
              {/* Node dot (pulses strictly when actively In Progress) */}
              <span
                aria-hidden="true"
                className={`absolute -left-[15px] sm:-left-[20px] top-4 w-3 h-3 rounded-full ring-4 ring-white/40 dark:ring-slate-950/60 ${
                  status === 'in-progress'
                    ? 'bg-emerald-400 animate-pulse'
                    : status === 'upcoming'
                      ? 'bg-amber-400'
                      : palette.solidBgClass
                }`}
              />

              {/* Date Column */}
              <div className="sm:w-24 shrink-0 pt-2">
                <span className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                  {status === 'in-progress' ? 'Hozir' : m.date}
                </span>
              </div>

              {/* Milestone Card */}
              <article
                dir={textDir}
                className={`flex-1 rounded-[20px] border p-4 transition-all duration-200 hover:-translate-y-0.5 ${
                  status === 'in-progress'
                    ? 'bg-white/75 dark:bg-white/12 border-emerald-400/50 shadow-md'
                    : status === 'upcoming'
                      ? 'bg-amber-500/8 dark:bg-amber-400/8 border-amber-400/35'
                      : 'bg-white/55 dark:bg-white/7 border-white/60 dark:border-white/12'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {/* Unboxed clean metadata */}
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-1.5 tabular-nums">
                    <Icon className={`w-3.5 h-3.5 ${palette.textAccentClass}`} aria-hidden="true" />
                    <span className="font-semibold">
                      {langMeta.flag} {langCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{m.trackTag || meta.label}</span>
                    {m.tags.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{m.tags.slice(0, 3).join(' · ')}</span>
                      </>
                    )}
                  </p>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateMilestone(cycleTimelineMilestoneStatus(m))}
                      data-testid={`timeline-status-toggle-${m.id}`}
                      title="Holatni almashtirish"
                      className={`inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                        status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                          : status === 'in-progress'
                            ? 'bg-sky-500/20 text-sky-700 dark:text-sky-200'
                            : 'bg-amber-500/20 text-amber-700 dark:text-amber-200'
                      }`}
                    >
                      {status === 'completed' ? (
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <RefreshCw className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>{STATUS_LABELS[status]}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      aria-label={`Tahrirlash: ${m.title}`}
                      className="p-1.5 rounded-full hover:bg-slate-900/10 dark:hover:bg-white/12 text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMilestone(m.id)}
                      aria-label={`O‘chirish: ${m.title}`}
                      className="p-1.5 rounded-full hover:bg-rose-500/15 text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <h2 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-white">
                  {m.title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {m.description}
                </p>

                {m.linkSection && (
                  <button
                    type="button"
                    onClick={() => onNavigateSection(m.linkSection!)}
                    className="mt-2 text-xs font-semibold text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
                  >
                    {m.linkLabel || m.linkSection} bo‘limida ko‘rish →
                  </button>
                )}
              </article>
            </div>
          );
        })}
      </div>

      {filtered.length > 8 && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="min-h-[38px] px-5 rounded-full text-xs font-semibold bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-900 dark:text-white cursor-pointer"
          >
            {showAll ? 'Kamroq ko‘rsatish' : `Yana ko‘rsatish (${filtered.length - 8} ta)`}
          </button>
        </div>
      )}
    </div>
  );
}
