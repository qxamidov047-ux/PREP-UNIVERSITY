import {
  Activity,
  Calendar,
  Check,
  ExternalLink,
  Flame,
  ListChecks,
  MapPin,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import type { Locale } from '../../utils/i18n';
import type { ExperienceItem } from '../../utils/portfolioEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';
import {
  filterActivities,
  type ActivityCategory,
  type ActivityFrequency,
  type ActivityItem,
  type ActivityRole,
} from '../../utils/showcaseEngine';
import {
  ACTIVITY_EVENTS_STORAGE_KEY,
  ACTIVITY_LOGS_STORAGE_KEY,
  INITIAL_CHALLENGE_EVENTS,
  buildInitialPersonalLogs,
  computeWeeklyStreakMetrics,
  filterChallengeEvents,
  resolveEventDirection,
  type ActivityChallengeEvent,
  type ActivityEventFormat,
  type PersonalActivityLogEntry,
} from '../../utils/activitiesTrackerEngine';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  resolveTextDirection,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import { isSafeHttpsUrl } from '../../utils/upgradeEngine';

interface ActivitiesSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  activities: readonly ActivityItem[];
  experiences: readonly ExperienceItem[];
  onToggleActivityActive: (id: string) => void;
  onAddActivity: (item: ActivityItem) => void;
  onDeleteActivity: (id: string) => void;
  onNavigateSection: (id: SectionId) => void;
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
}

const FILTER_LABELS: Record<'all' | ActivityCategory, string> = {
  all: 'Barchasi',
  club: 'Club',
  event: 'Event',
  volunteer: 'Volunteer',
  teaching: 'Teaching',
};

function loadSafeJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function ActivitiesSectionView({
  accentColor,
  activities,
  experiences,
  onToggleActivityActive,
  onAddActivity,
  onDeleteActivity,
  onNavigateSection,
  onEarnXp,
  onNotifyBanner,
}: ActivitiesSectionViewProps) {
  const palette = getAccentPalette(accentColor);
  const todayKey = new Date().toISOString().slice(0, 10);

  const [challengeEvents, setChallengeEvents] = useState<ActivityChallengeEvent[]>(() =>
    loadSafeJson<ActivityChallengeEvent[]>(ACTIVITY_EVENTS_STORAGE_KEY, [
      ...INITIAL_CHALLENGE_EVENTS,
    ]),
  );
  const [personalLogs, setPersonalLogs] = useState<PersonalActivityLogEntry[]>(() =>
    loadSafeJson<PersonalActivityLogEntry[]>(
      ACTIVITY_LOGS_STORAGE_KEY,
      buildInitialPersonalLogs(todayKey),
    ),
  );

  const [viewMode, setViewMode] = useState<'all' | 'calendar' | 'joined' | 'logs' | 'list'>('all');
  const [filter, setFilter] = useState<'all' | ActivityCategory>('all');
  const [languageFilter, setLanguageFilter] = useState<'ALL' | StudyLanguageCode>('ALL');
  const [formatFilter, setFormatFilter] = useState<'ALL' | ActivityEventFormat>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [isEventFormOpen, setIsEventFormOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  // Add club/community activity state
  const [titleInput, setTitleInput] = useState('');
  const [orgInput, setOrgInput] = useState('');
  const [roleInput, setRoleInput] = useState<ActivityRole>('Lead');
  const [freqInput, setFreqInput] = useState<ActivityFrequency>('Haftalik');
  const [periodInput, setPeriodInput] = useState('2027 — Hozir');
  const [catInput, setCatInput] = useState<ActivityCategory>('club');
  const [outcomeInput, setOutcomeInput] = useState('');
  const [reportUrlInput, setReportUrlInput] = useState('');
  const [formError, setFormError] = useState('');

  // Event / Challenge form state
  const [evTitle, setEvTitle] = useState('');
  const [evDesc, setEvDesc] = useState('');
  const [evDate, setEvDate] = useState(todayKey);
  const [evTime, setEvTime] = useState('18:00');
  const [evFormat, setEvFormat] = useState<ActivityEventFormat>('Online');
  const [evLocation, setEvLocation] = useState('');
  const [evLang, setEvLang] = useState<StudyLanguageCode>('EN');
  const [evXp, setEvXp] = useState('45');

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVITY_EVENTS_STORAGE_KEY, JSON.stringify(challengeEvents));
    } catch {
      // ignore
    }
  }, [challengeEvents]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVITY_LOGS_STORAGE_KEY, JSON.stringify(personalLogs));
    } catch {
      // ignore
    }
  }, [personalLogs]);

  const weeklyMetrics = useMemo(
    () => computeWeeklyStreakMetrics(personalLogs, todayKey),
    [personalLogs, todayKey],
  );

  const visibleActivities = useMemo(
    () =>
      filterActivities(activities, filter).filter((a) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.trim().toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.organization.toLowerCase().includes(q)
        );
      }),
    [activities, filter, searchQuery],
  );

  const visibleEvents = useMemo(
    () =>
      filterChallengeEvents(challengeEvents, {
        language: languageFilter,
        format: formatFilter,
        joinedOnly: viewMode === 'joined',
        query: searchQuery,
      }).filter((ev) => filter === 'all' || ev.category === filter),
    [challengeEvents, languageFilter, formatFilter, viewMode, searchQuery, filter],
  );

  const visibleLogs = useMemo(
    () =>
      personalLogs.filter((log) => {
        if (languageFilter !== 'ALL' && log.languageCode !== languageFilter) return false;
        if (!searchQuery.trim()) return true;
        return log.title.toLowerCase().includes(searchQuery.trim().toLowerCase());
      }),
    [personalLogs, languageFilter, searchQuery],
  );

  const appendLog = (entry: Omit<PersonalActivityLogEntry, 'id' | 'timestamp' | 'dateKey'>) => {
    const newEntry: PersonalActivityLogEntry = {
      ...entry,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      dateKey: todayKey,
    };
    setPersonalLogs((prev) => [newEntry, ...prev]);
  };

  const handleToggleJoinEvent = (ev: ActivityChallengeEvent) => {
    const nextJoined = !ev.joined;
    setChallengeEvents((prev) =>
      prev.map((item) =>
        item.id === ev.id
          ? {
              ...item,
              joined: nextJoined,
              participantsCount: Math.max(1, item.participantsCount + (nextJoined ? 1 : -1)),
            }
          : item,
      ),
    );
    if (nextJoined) {
      onEarnXp?.(ev.xpReward, `Joined challenge: ${ev.title}`);
      appendLog({
        actionType: 'challenge',
        title: `Ro‘yxatdan o‘tildi: ${ev.title}`,
        languageCode: ev.languageCode,
        xpEarned: ev.xpReward,
      });
      onNotifyBanner?.(`${ev.title} ga qo‘shildingiz! +${ev.xpReward} XP`);
    }
  };

  const handleSubmitNewActivity = (e: FormEvent) => {
    e.preventDefault();
    if (titleInput.trim().length < 3 || orgInput.trim().length < 2) {
      setFormError('Faoliyat nomi va tashkilotni kiriting.');
      return;
    }
    const cleanUrl = reportUrlInput.trim();
    if (cleanUrl && !isSafeHttpsUrl(cleanUrl)) {
      setFormError('Hisobot yoki foto havolasi https:// bilan boshlanishi kerak.');
      return;
    }
    const outcomes = outcomeInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const defaultTag: ActivityItem['tags'][number] =
      catInput === 'club' ? 'Club' : catInput === 'event' ? 'Hackathon' : 'Teaching';

    setFormError('');
    onAddActivity({
      id: `act-${Date.now()}`,
      title: titleInput.trim(),
      role: roleInput,
      organization: orgInput.trim(),
      period: periodInput.trim() || '2027',
      frequency: freqInput,
      category: catInput,
      outcomes: outcomes.length ? outcomes.slice(0, 3) : ['Faol hamjamiyat ishtiroki'],
      tags: [defaultTag],
      isActive: true,
      reportUrl: cleanUrl || undefined,
      complementsNote: 'Experiences bo‘limidan mustaqil jamoaviy faoliyat.',
    });
    appendLog({
      actionType: 'goal',
      title: `Yangi klub/faoliyat: ${titleInput.trim()}`,
      languageCode: 'UZ',
      xpEarned: 25,
    });
    onEarnXp?.(25, `Added activity: ${titleInput.trim()}`);
    setTitleInput('');
    setOrgInput('');
    setOutcomeInput('');
    setReportUrlInput('');
    setIsAddActivityOpen(false);
  };

  const handleSaveChallengeEvent = (e: FormEvent) => {
    e.preventDefault();
    if (evTitle.trim().length < 3) {
      setFormError('Tadbir nomini kiriting.');
      return;
    }
    const xpNum = Math.max(10, Math.min(200, Number.parseInt(evXp, 10) || 40));
    if (editingEventId) {
      setChallengeEvents((prev) =>
        prev.map((ev) =>
          ev.id === editingEventId
            ? {
                ...ev,
                title: evTitle.trim(),
                description: evDesc.trim() || ev.description,
                date: evDate,
                time: evTime,
                format: evFormat,
                locationOrLink: evLocation.trim() || ev.locationOrLink,
                languageCode: evLang,
                xpReward: xpNum,
              }
            : ev,
        ),
      );
      setEditingEventId(null);
    } else {
      const created: ActivityChallengeEvent = {
        id: `ev-${Date.now()}`,
        title: evTitle.trim(),
        description: evDesc.trim() || 'Hamjamiyat amaliy mashg‘uloti va savol-javob.',
        date: evDate,
        time: evTime,
        format: evFormat,
        locationOrLink: evLocation.trim() || (evFormat === 'Online' ? 'Zoom Studio' : 'Tashkent Hub'),
        languageCode: evLang,
        category: filter === 'all' ? 'event' : filter,
        participantsCount: 1,
        xpReward: xpNum,
        joined: true,
        createdByAuthor: true,
      };
      setChallengeEvents((prev) => [created, ...prev]);
      onNotifyBanner?.(`Yangi tadbir yaratildi: ${created.title}`);
    }
    setEvTitle('');
    setEvDesc('');
    setEvLocation('');
    setFormError('');
    setIsEventFormOpen(false);
  };

  const handleEditEvent = (ev: ActivityChallengeEvent) => {
    setEditingEventId(ev.id);
    setEvTitle(ev.title);
    setEvDesc(ev.description);
    setEvDate(ev.date);
    setEvTime(ev.time);
    setEvFormat(ev.format);
    setEvLocation(ev.locationOrLink);
    setEvLang(ev.languageCode);
    setEvXp(String(ev.xpReward));
    setIsEventFormOpen(true);
    setIsAddActivityOpen(false);
  };

  const handleDeleteEvent = (id: string) => {
    setChallengeEvents((prev) => prev.filter((ev) => ev.id !== id));
  };

  const handleQuickLogStudyAction = () => {
    const lang = languageFilter === 'ALL' ? 'EN' : languageFilter;
    appendLog({
      actionType: 'xp',
      title: `${lang} bo‘yicha 25 daqiqalik chuqur mashq qayd etildi`,
      languageCode: lang,
      xpEarned: 20,
    });
    onEarnXp?.(20, `Logged ${lang} study session`);
    onNotifyBanner?.('Shaxsiy faoliyat qayd etildi (+20 XP)');
  };

  return (
    <div data-testid="section-activities-content" className="animate-glass-in flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div className="flex items-start gap-2.5">
          <Sparkles className={`w-6 h-6 mt-0.5 shrink-0 ${palette.textAccentClass}`} aria-hidden="true" />
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Activities · Events, Streak & Community
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {challengeEvents.length} ta tadbir · {activities.filter((a) => a.isActive).length} ta faol klub ·{' '}
              {experiences.length} ta{' '}
              <button
                type="button"
                onClick={() => onNavigateSection('experiences')}
                className={`underline font-medium cursor-pointer ${palette.textAccentClass}`}
              >
                Experiences yozuvidan alohida
              </button>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingEventId(null);
              setIsEventFormOpen((v) => !v);
              setIsAddActivityOpen(false);
            }}
            data-testid="activities-create-event-toggle"
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-white/70 dark:bg-white/12 text-slate-900 dark:text-white border border-white/65 dark:border-white/15 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tadbir Yaratish</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAddActivityOpen((v) => !v);
              setIsEventFormOpen(false);
            }}
            data-testid="activities-add-toggle"
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Klub Qo‘shish</span>
          </button>
        </div>
      </div>

      {/* 7-Day Streak & Personal Activity Bar */}
      <section
        data-testid="activities-streak-visualizer"
        className="rounded-[24px] bg-white/58 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
              {weeklyMetrics.currentStreakDays} kunlik faol streak · {weeklyMetrics.totalActions7d} ta harakat
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              Oxirgi 7 kunda +{weeklyMetrics.totalXp7d} XP to‘plandi
            </p>
          </div>
        </div>

        <div className="flex items-end gap-2 overflow-x-auto no-scrollbar py-1">
          {weeklyMetrics.days.map((day) => {
            const barHeight = day.actionsCount > 0 ? Math.min(40, 14 + day.actionsCount * 10) : 8;
            return (
              <div key={day.dateKey} className="flex flex-col items-center gap-1 min-w-[36px]">
                <span className="text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                  {day.actionsCount > 0 ? `+${day.xpEarned}` : '0'}
                </span>
                <div className="h-10 w-5 rounded-full bg-slate-900/10 dark:bg-white/10 flex items-end overflow-hidden p-0.5">
                  <div
                    className={`w-full rounded-full transition-all ${
                      day.active ? palette.solidBgClass : 'bg-slate-400/30'
                    }`}
                    style={{ height: `${barHeight}px` }}
                  />
                </div>
                <span className="text-[10px] font-medium text-slate-700 dark:text-slate-200">
                  {day.dayLabel}
                </span>
              </div>
            );
          })}
          <button
            type="button"
            onClick={handleQuickLogStudyAction}
            data-testid="activities-quick-log-btn"
            className={`ml-2 min-h-[34px] px-3 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
          >
            + Harakat Qayd Etish
          </button>
        </div>
      </section>

      {/* Primary View Mode Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'all', label: 'Barchasi', icon: Sparkles },
              { id: 'calendar', label: `Events & Challenges (${challengeEvents.length})`, icon: Calendar },
              { id: 'joined', label: `Joined (${challengeEvents.filter((e) => e.joined).length})`, icon: Check },
              { id: 'logs', label: `My Activity Log (${personalLogs.length})`, icon: Activity },
              { id: 'list', label: `Clubs (${activities.length})`, icon: ListChecks },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewMode(id)}
              data-testid={`activities-view-${id}`}
              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer shrink-0 ${
                viewMode === id
                  ? palette.solidBgClass
                  : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-white/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-56">
          <Search
            className="w-3.5 h-3.5 text-slate-500 dark:text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tadbir yoki klub qidirish..."
            className="w-full min-h-[36px] pl-8 pr-3 rounded-full bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* 7-Language Pills + Format / Category Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setLanguageFilter('ALL')}
            className={`min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer shrink-0 ${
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
              data-testid={`activity-lang-${l.code}`}
              className={`min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer shrink-0 inline-flex items-center gap-1 ${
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

        <div className="flex items-center gap-1.5">
          {(['ALL', 'Online', 'Offline'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormatFilter(fmt)}
              className={`min-h-[30px] px-2.5 rounded-full text-[11px] font-medium cursor-pointer ${
                formatFilter === fmt
                  ? palette.solidBgClass
                  : 'bg-white/50 dark:bg-white/6 border border-white/55 dark:border-white/12 text-slate-700 dark:text-slate-200'
              }`}
            >
              {fmt === 'ALL' ? 'Online/Offline' : fmt}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Faoliyat kategoriyalari"
        className="flex flex-wrap items-center gap-1.5"
      >
        {(['all', 'club', 'event', 'volunteer', 'teaching'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={filter === cat}
            onClick={() => setFilter(cat)}
            data-testid={`activity-filter-${cat}`}
            className={`min-h-[34px] px-3.5 rounded-full text-xs font-medium cursor-pointer border ${
              filter === cat
                ? `${palette.solidBgClass} border-transparent`
                : 'bg-white/50 dark:bg-white/6 border-white/60 dark:border-white/12 text-slate-700 dark:text-slate-200'
            }`}
          >
            {FILTER_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Author/Admin Create or Edit Event Form */}
      {isEventFormOpen && (
        <form
          onSubmit={handleSaveChallengeEvent}
          data-testid="activities-event-form"
          className="rounded-[22px] bg-white/68 dark:bg-slate-900/70 border border-white/65 dark:border-white/15 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {editingEventId ? 'Tadbirni Tahrirlash' : 'Yangi Tadbir / Challenge Yaratish'}
            </h2>
            <button
              type="button"
              onClick={() => setIsEventFormOpen(false)}
              className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              placeholder="Tadbir / Challenge nomi *"
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              data-testid="event-title-input"
              className="sm:col-span-2 min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <select
              value={evLang}
              onChange={(e) => setEvLang(e.target.value as StudyLanguageCode)}
              aria-label="Til"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {STUDY_LANGUAGE_TRACKS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.code}
                </option>
              ))}
            </select>
            <select
              value={evFormat}
              onChange={(e) => setEvFormat(e.target.value as ActivityEventFormat)}
              aria-label="Format"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
            <input
              type="date"
              value={evDate}
              onChange={(e) => setEvDate(e.target.value)}
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="time"
              value={evTime}
              onChange={(e) => setEvTime(e.target.value)}
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Manzil yoki Zoom havola"
              value={evLocation}
              onChange={(e) => setEvLocation(e.target.value)}
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="number"
              min={10}
              max={200}
              placeholder="XP mukofot"
              value={evXp}
              onChange={(e) => setEvXp(e.target.value)}
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <input
            type="text"
            placeholder="Qisqa tavsif..."
            value={evDesc}
            onChange={(e) => setEvDesc(e.target.value)}
            className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
          />
          {formError && <p className="text-xs text-rose-500">{formError}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              data-testid="event-submit-btn"
              className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              {editingEventId ? 'Tadbirni Yangilash' : 'Tadbirni Saqlash'}
            </button>
          </div>
        </form>
      )}

      {/* Add Club Activity Form */}
      {isAddActivityOpen && (
        <form
          onSubmit={handleSubmitNewActivity}
          className="rounded-[22px] bg-white/65 dark:bg-slate-900/65 border border-white/65 dark:border-white/15 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Yangi Faoliyat / Klub Qo‘shish
            </h2>
            <button
              type="button"
              onClick={() => setIsAddActivityOpen(false)}
              aria-label="Yopish"
              className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Faoliyat nomi *"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Tashkilot *"
              value={orgInput}
              onChange={(e) => setOrgInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <select
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value as ActivityRole)}
              aria-label="Rol"
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              <option value="Lead">Lead</option>
              <option value="Member">Member</option>
              <option value="Volunteer">Volunteer</option>
            </select>
            <select
              value={catInput}
              onChange={(e) => setCatInput(e.target.value as ActivityCategory)}
              aria-label="Kategoriya"
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              <option value="club">Club</option>
              <option value="event">Event</option>
              <option value="volunteer">Volunteer</option>
              <option value="teaching">Teaching</option>
            </select>
            <select
              value={freqInput}
              onChange={(e) => setFreqInput(e.target.value as ActivityFrequency)}
              aria-label="Chastota"
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              <option value="Haftalik">Haftalik</option>
              <option value="Oylik">Oylik</option>
              <option value="Bir martalik">Bir martalik</option>
            </select>
            <input
              type="text"
              placeholder="Muddat (masalan 2027 — Hozir)"
              value={periodInput}
              onChange={(e) => setPeriodInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Natijalar (vergul bilan)"
              value={outcomeInput}
              onChange={(e) => setOutcomeInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="url"
              placeholder="Report havolasi (https://...)"
              value={reportUrlInput}
              onChange={(e) => setReportUrlInput(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
          </div>
          {formError && <p className="text-xs text-rose-600 dark:text-rose-300">{formError}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              Faoliyatni saqlash
            </button>
          </div>
        </form>
      )}

      {/* Upcoming Events & Challenges Grid */}
      {(viewMode === 'all' || viewMode === 'calendar' || viewMode === 'joined') && (
        <section data-testid="activities-calendar-view" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Yaqin Tadbirlar, Vebinarlar va Study Challenges ({visibleEvents.length})
            </h2>
          </div>

          {visibleEvents.length === 0 ? (
            <div className="rounded-[20px] bg-white/50 dark:bg-white/6 border border-white/60 dark:border-white/12 p-5 text-center text-xs text-slate-600 dark:text-slate-300">
              Tanlangan filtr bo‘yicha tadbir topilmadi.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {visibleEvents.map((ev) => {
                const dir = resolveEventDirection(ev);
                const langMeta = getStudyLanguageMeta(ev.languageCode);
                return (
                  <article
                    key={ev.id}
                    dir={dir}
                    data-testid={`challenge-event-${ev.id}`}
                    className="rounded-[22px] bg-white/58 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2" dir="ltr">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white">
                          <span>{langMeta.flag}</span>
                          <span>{ev.languageCode}</span>
                        </span>
                        <div className="flex items-center gap-1">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${palette.softBgClass} ${palette.textAccentClass}`}>
                            {ev.format === 'Online' ? (
                              <span className="inline-flex items-center gap-1">
                                <Video className="w-2.5 h-2.5" aria-hidden="true" />
                                Online
                              </span>
                            ) : (
                              'Offline'
                            )}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            +{ev.xpReward} XP
                          </span>
                        </div>
                      </div>

                      <p className={`mt-2 text-xs font-semibold tabular-nums ${palette.textAccentClass}`} dir="ltr">
                        {ev.date} · {ev.time}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-white leading-snug">
                        {ev.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {ev.description}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300" dir="ltr">
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{ev.locationOrLink}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-900/10 dark:border-white/10" dir="ltr">
                      <span className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                        <Users className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{ev.participantsCount}</span>
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEditEvent(ev)}
                          aria-label="Edit event"
                          className="p-1.5 rounded-full bg-slate-900/6 dark:bg-white/10 text-slate-600 dark:text-slate-300 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(ev.id)}
                          aria-label="Delete event"
                          className="p-1.5 rounded-full text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleJoinEvent(ev)}
                          data-testid={`event-join-${ev.id}`}
                          className={`min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer inline-flex items-center gap-1 ${
                            ev.joined
                              ? palette.solidBgClass
                              : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-white'
                          }`}
                        >
                          {ev.joined && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                          <span>{ev.joined ? 'Joined' : 'Join'}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Personal Activity Log Feed */}
      {(viewMode === 'all' || viewMode === 'logs') && (
        <section data-testid="activities-personal-logs" className="flex flex-col gap-2.5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Shaxsiy O‘quv Faoliyati Lenta ({visibleLogs.length})
          </h2>
          <div className="flex flex-col gap-2">
            {visibleLogs.slice(0, viewMode === 'logs' ? 20 : 5).map((log) => {
              const langMeta = getStudyLanguageMeta(log.languageCode);
              return (
                <div
                  key={log.id}
                  dir={resolveTextDirection(log.languageCode, log.title)}
                  className="rounded-2xl bg-white/55 dark:bg-white/6 border border-white/55 dark:border-white/10 px-4 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white shrink-0" dir="ltr">
                      {langMeta.flag} {log.languageCode}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white truncate">
                        {log.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums" dir="ltr">
                        {log.timestamp}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shrink-0 tabular-nums" dir="ltr">
                    +{log.xpEarned} XP
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Community Clubs & Ongoing Initiatives */}
      {(viewMode === 'all' || viewMode === 'list') && (
        <section className="flex flex-col gap-2.5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Hamjamiyat Klublari va Volontyorlik ({visibleActivities.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleActivities.map((act) => (
              <article
                key={act.id}
                data-testid={`activity-card-${act.id}`}
                className="rounded-[22px] bg-white/58 dark:bg-white/7 border border-white/60 dark:border-white/12 overflow-hidden flex flex-col justify-between"
              >
                {act.photoUrl && (
                  <div className="h-32 w-full bg-slate-900 relative overflow-hidden">
                    <img
                      src={act.photoUrl}
                      alt={act.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                  </div>
                )}

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                          {act.role} · {act.frequency} · {act.period}
                        </p>
                        <h3 className="mt-1 text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                          {act.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          {act.organization}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleActivityActive(act.id)}
                        data-testid={`activity-active-toggle-${act.id}`}
                        className={`shrink-0 min-h-[32px] px-3 rounded-full text-[11px] font-semibold cursor-pointer ${
                          act.isActive
                            ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-900/8 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {act.isActive ? 'Hozir active' : 'Yakunlangan'}
                      </button>
                    </div>

                    <ul className="mt-1 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-disc pl-4">
                      {act.outcomes.map((out) => (
                        <li key={out}>{out}</li>
                      ))}
                    </ul>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      {act.tags.join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900/10 dark:border-white/10">
                    {act.reportUrl && isSafeHttpsUrl(act.reportUrl) ? (
                      <a
                        href={act.reportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline ${palette.textAccentClass}`}
                      >
                        <span>Foto / Qisqa hisobot</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Hamjamiyat hisoboti
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteActivity(act.id)}
                      aria-label={`${act.title} o‘chirish`}
                      className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-full text-rose-600 dark:text-rose-300 hover:bg-rose-500/12 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
