import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Flame,
  GraduationCap,
  Library,
  Pause,
  Play,
  Plus,
  RotateCcw,
  StickyNote,
  Target,
  Timer,
  Trash2,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import { getGeneratedCatalogBooks } from '../../utils/booksCatalogEngine';
import type { Locale } from '../../utils/i18n';
import type { SmartGoalItem, TimelineMilestone } from '../../utils/portfolioEngine';
import type { ActivityItem, CertificateItem } from '../../utils/showcaseEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';
import {
  computeStudyGoalsSummary,
  formatCountdownMmSs,
  type ActiveRecallItem,
  type StudyHubMeta,
  type StudySubject,
  type StudyTaskItem,
} from '../../utils/learningHubEngine';
import {
  FOCUS_TIMER_PROFILES,
  INITIAL_FOCUS_LOGS,
  INITIAL_LANGUAGE_NOTES,
  QUICK_JUMP_SHORTCUTS,
  STUDY_ACTIVE_LANG_STORAGE_KEY,
  STUDY_FOCUS_LOGS_STORAGE_KEY,
  STUDY_LANG_NOTES_STORAGE_KEY,
  buildContinueLearningCards,
  filterLanguageNotes,
  getLanguageSummaryLabel,
  resolveStudyHubDirection,
  type LanguageQuickNote,
  type StudyFocusSessionLog,
} from '../../utils/studyHubPlusEngine';
import { XP_RATES, formatXp } from '../../utils/xpEngine';

interface StudyHubViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  studyTasks: readonly StudyTaskItem[];
  onToggleStudyTask: (id: string) => void;
  onAddStudyTask: (title: string, subject?: StudySubject) => void;
  onDeleteStudyTask: (id: string) => void;
  goals: readonly SmartGoalItem[];
  milestones?: readonly TimelineMilestone[];
  certificates?: readonly CertificateItem[];
  activities?: readonly ActivityItem[];
  books?: ReadonlyArray<{
    id: string;
    title: string;
    author: string;
    readPages: number;
    totalPages: number;
    languageCode?: StudyLanguageCode;
    pdfUrl?: string;
  }>;
  studyMeta: StudyHubMeta;
  onUpdateStudyMeta: (next: StudyHubMeta) => void;
  recallItems: readonly ActiveRecallItem[];
  onToggleRecallItem: (id: string) => void;
  onCompletePomodoroFocus: () => void;
  onEarnXp?: (amount: number, reason: string) => void;
  totalXp: number;
  xpMultiplier: number;
  onNavigateSection: (id: SectionId) => void;
}

const SUBJECT_BLOCKS: Array<{
  id: StudySubject;
  title: string;
  subtitle: string;
  targetSection: SectionId;
}> = [
  { id: 'IELTS', title: 'IELTS', subtitle: '1,000 Mock · CDI · Band kalkulyator', targetSection: 'ielts' },
  { id: 'SAT', title: 'SAT', subtitle: 'Digital SAT Math · Reading & Writing', targetSection: 'sat' },
  { id: 'Math', title: 'Math', subtitle: 'Calculus · Algebra formulalari', targetSection: 'math' },
  { id: 'Code', title: 'Code', subtitle: '7-Language Drills · Coding Kata', targetSection: 'practice-lab' },
];

export function StudyHubView({
  locale,
  accentColor,
  studyTasks,
  onToggleStudyTask,
  onAddStudyTask,
  onDeleteStudyTask,
  goals,
  milestones = [],
  certificates = [],
  activities = [],
  books = [],
  studyMeta,
  onUpdateStudyMeta,
  recallItems,
  onToggleRecallItem,
  onCompletePomodoroFocus,
  onEarnXp,
  totalXp,
  xpMultiplier,
  onNavigateSection,
}: StudyHubViewProps) {
  const palette = getAccentPalette(accentColor);

  // Active Language Focus (EN–TR) persisted
  const [activeLang, setActiveLang] = useState<StudyLanguageCode>(() => {
    if (typeof window === 'undefined') return 'EN';
    const raw = window.localStorage.getItem(STUDY_ACTIVE_LANG_STORAGE_KEY);
    if (raw && STUDY_LANGUAGE_TRACKS.some((l) => l.code === raw)) {
      return raw as StudyLanguageCode;
    }
    return 'EN';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STUDY_ACTIVE_LANG_STORAGE_KEY, activeLang);
    }
  }, [activeLang]);

  // Per-language Quick Study Notes persisted
  const [languageNotes, setLanguageNotes] = useState<LanguageQuickNote[]>(() => {
    if (typeof window === 'undefined') return [...INITIAL_LANGUAGE_NOTES];
    try {
      const raw = window.localStorage.getItem(STUDY_LANG_NOTES_STORAGE_KEY);
      if (!raw) return [...INITIAL_LANGUAGE_NOTES];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as LanguageQuickNote[]) : [...INITIAL_LANGUAGE_NOTES];
    } catch {
      return [...INITIAL_LANGUAGE_NOTES];
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STUDY_LANG_NOTES_STORAGE_KEY, JSON.stringify(languageNotes));
    }
  }, [languageNotes]);

  // Focus logs persisted
  const [focusLogs, setFocusLogs] = useState<StudyFocusSessionLog[]>(() => {
    if (typeof window === 'undefined') return [...INITIAL_FOCUS_LOGS];
    try {
      const raw = window.localStorage.getItem(STUDY_FOCUS_LOGS_STORAGE_KEY);
      if (!raw) return [...INITIAL_FOCUS_LOGS];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as StudyFocusSessionLog[]) : [...INITIAL_FOCUS_LOGS];
    } catch {
      return [...INITIAL_FOCUS_LOGS];
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STUDY_FOCUS_LOGS_STORAGE_KEY, JSON.stringify(focusLogs));
    }
  }, [focusLogs]);

  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState<StudySubject>('IELTS');
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | StudySubject>('ALL');

  // Quick Note input
  const [quickNoteText, setQuickNoteText] = useState('');
  const [showAllLangNotes, setShowAllLangNotes] = useState(false);

  // Pomodoro state (25/5 & 50/10 profiles)
  const [timerProfileId, setTimerProfileId] = useState<'25-5' | '50-10'>('25-5');
  const activeProfile =
    FOCUS_TIMER_PROFILES.find((p) => p.id === timerProfileId) ?? FOCUS_TIMER_PROFILES[0];
  const [pomodoroMode, setPomodoroMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(activeProfile.focusSeconds);
  const [isRunning, setIsRunning] = useState(false);

  // Active recall answer reveal state
  const [revealedRecallIds, setRevealedRecallIds] = useState<string[]>([]);

  // Weekly review quick takeaway input
  const [learnedInput, setLearnedInput] = useState('');

  const completeFocusCycle = () => {
    const mins = Math.round(activeProfile.focusSeconds / 60);
    const xpGain = activeProfile.xpReward * xpMultiplier;
    const nowLabel = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setFocusLogs((prev) => [
      {
        id: `fl-${Date.now()}`,
        languageCode: activeLang,
        presetLabel: activeProfile.label,
        minutes: mins,
        xpEarned: xpGain,
        completedAt: nowLabel,
      },
      ...prev,
    ]);
    onCompletePomodoroFocus();
    if (activeProfile.id === '50-10' && onEarnXp) {
      onEarnXp(45, `${activeLang} Deep Focus (50m)`);
    }
  };

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (pomodoroMode === 'focus') {
            completeFocusCycle();
            return activeProfile.breakSeconds;
          }
          return activeProfile.focusSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, pomodoroMode, activeProfile, activeLang]);

  const goalsSummary = computeStudyGoalsSummary(goals);
  const doneCount = studyTasks.filter((t) => t.done).length;

  const filteredTasks =
    subjectFilter === 'ALL'
      ? studyTasks
      : studyTasks.filter((t) => (t.subject ?? 'General') === subjectFilter);

  const catalogBooks = useMemo(() => {
    if (books.length > 0) return books;
    return getGeneratedCatalogBooks().slice(0, 24);
  }, [books]);

  const continueCards = useMemo(
    () =>
      buildContinueLearningCards({
        activeLang,
        goals,
        books: catalogBooks,
        milestones,
        activities,
      }),
    [activeLang, goals, catalogBooks, milestones, activities],
  );

  const visibleLangNotes = useMemo(
    () => filterLanguageNotes(languageNotes, showAllLangNotes ? 'ALL' : activeLang),
    [languageNotes, showAllLangNotes, activeLang],
  );

  const activeDir = resolveStudyHubDirection(activeLang);

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    onAddStudyTask(newTaskText.trim(), newTaskSubject);
    setNewTaskText('');
  };

  const handleAddLangNote = (e: FormEvent) => {
    e.preventDefault();
    if (!quickNoteText.trim()) return;
    setLanguageNotes((prev) => [
      {
        id: `ln-${Date.now()}`,
        languageCode: activeLang,
        text: quickNoteText.trim(),
        done: false,
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    setQuickNoteText('');
    onEarnXp?.(10, `${activeLang} Study Note`);
  };

  const handleStartToday = () => {
    setPomodoroMode('focus');
    setSecondsLeft(activeProfile.focusSeconds);
    setIsRunning(true);
    const timerEl = document.getElementById('study-pomodoro-card');
    timerEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleSwitchProfile = (profileId: '25-5' | '50-10') => {
    const next = FOCUS_TIMER_PROFILES.find((p) => p.id === profileId) ?? FOCUS_TIMER_PROFILES[0];
    setIsRunning(false);
    setTimerProfileId(profileId);
    setSecondsLeft(pomodoroMode === 'focus' ? next.focusSeconds : next.breakSeconds);
  };

  const handleSwitchPomodoroMode = (mode: 'focus' | 'break') => {
    setIsRunning(false);
    setPomodoroMode(mode);
    setSecondsLeft(mode === 'focus' ? activeProfile.focusSeconds : activeProfile.breakSeconds);
  };

  const handleAddWeeklyLearned = (e: FormEvent) => {
    e.preventDefault();
    if (!learnedInput.trim()) return;
    onUpdateStudyMeta({
      ...studyMeta,
      weeklyLearnedItems: [learnedInput.trim(), ...studyMeta.weeklyLearnedItems],
      lastCheckInDate: new Date().toISOString().slice(0, 10),
    });
    setLearnedInput('');
  };

  return (
    <div data-testid="section-study-hub-content" className="animate-glass-in flex flex-col gap-5">
      {/* Header + Primary "Bugun boshlash" CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <GraduationCap className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Study Hub · Personal Learning Cockpit
            </h1>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
              · {studyMeta.streakDays} kun streak · {certificates.length} sertifikat
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            7 til, CDI testlar, maqsadlar, kitoblar va fokus taymerini yagona markazda boshqaring
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateSection('progress')}
            data-testid="study-hub-xp-badge"
            className={`inline-flex items-center gap-1 min-h-[38px] px-3 rounded-full text-xs font-bold tabular-nums whitespace-nowrap cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{formatXp(totalXp)} (+{XP_RATES.studyTaskDone * xpMultiplier} XP)</span>
          </button>

          <button
            type="button"
            onClick={handleStartToday}
            data-testid="study-start-today-btn"
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bugun boshlash</span>
          </button>
        </div>
      </div>

      {/* 7-Language Focus Switcher + Quick Jump Navigation */}
      <section className="rounded-[22px] bg-white/58 dark:bg-white/7 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Faol til fokusi: {getLanguageSummaryLabel(activeLang)}
            </h2>
          </div>
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
            {activeLang === 'SA' ? 'RTL tartibi faol (o‘ngdan chapga)' : 'LTR tartibi'}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          role="group"
          aria-label="7 ta til fokusi"
        >
          {STUDY_LANGUAGE_TRACKS.map((lang) => (
            <button
              key={lang.code}
              type="button"
              data-testid={`study-hub-lang-${lang.code}`}
              onClick={() => setActiveLang(lang.code)}
              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                activeLang === lang.code
                  ? palette.solidBgClass
                  : 'bg-slate-900/6 hover:bg-slate-900/12 dark:bg-white/10 dark:hover:bg-white/18 text-slate-800 dark:text-white'
              }`}
            >
              <span>{lang.flag}</span>
              <span>{lang.code}</span>
              <span className="hidden sm:inline opacity-80">· {lang.labelUz}</span>
            </button>
          ))}
        </div>

        {/* Quick Jump Shortcuts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-1 border-t border-slate-900/8 dark:border-white/10">
          {QUICK_JUMP_SHORTCUTS.map((item) => (
            <button
              key={item.id}
              type="button"
              data-testid={`study-jump-${item.id}`}
              onClick={() => onNavigateSection(item.sectionId)}
              className="rounded-2xl bg-white/65 hover:bg-white/90 dark:bg-white/6 dark:hover:bg-white/14 border border-white/60 dark:border-white/10 px-3 py-2 text-left transition-colors cursor-pointer flex flex-col gap-0.5"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.label}</span>
                <ArrowRight className={`w-3 h-3 shrink-0 ${palette.textAccentClass}`} aria-hidden="true" />
              </div>
              <span className="text-[10px] text-slate-600 dark:text-slate-300 truncate">{item.sublabel}</span>
            </button>
          ))}
        </div>
      </section>

      {/* "Continue Where You Left Off" Cards */}
      <section data-testid="study-continue-cards" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            To‘xtagan joydan davom eting ({activeLang})
          </h2>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Maqsadlar, kitoblar va bosqichlar bilan bog‘langan
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {continueCards.map((card) => (
            <button
              key={card.id}
              type="button"
              dir={card.dir}
              data-testid={`continue-card-${card.kind}`}
              onClick={() => onNavigateSection(card.targetSection)}
              className="rounded-[20px] bg-white/58 hover:bg-white/80 dark:bg-white/7 dark:hover:bg-white/12 border border-white/65 dark:border-white/14 p-4 text-left flex flex-col justify-between gap-2.5 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2" dir="ltr">
                <span className={`text-[11px] font-bold uppercase tracking-wide ${palette.textAccentClass}`}>
                  {card.kind === 'goal' ? 'Goal' : card.kind === 'book' ? 'Book / PDF' : 'Milestone'}
                </span>
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                  {card.progressLabel}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {card.subtitle}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-300" dir="ltr">
                <span>Davom ettirish</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Top Row: Pomodoro (25/5 & 50/10) + Streak & Linked Goal Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        <div
          id="study-pomodoro-card"
          data-testid="study-pomodoro-card"
          className="lg:col-span-7 rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 sm:p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Timer className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Focus / Pomodoro Timer ({activeProfile.label})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* 25m/5m & 50m/10m Profile Toggle */}
              <div className="flex items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10">
                {FOCUS_TIMER_PROFILES.map((prof) => (
                  <button
                    key={prof.id}
                    type="button"
                    data-testid={`pomodoro-preset-${prof.id}`}
                    onClick={() => handleSwitchProfile(prof.id)}
                    className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                      timerProfileId === prof.id
                        ? palette.solidBgClass
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {prof.label}
                  </button>
                ))}
              </div>

              {/* Focus vs Break */}
              <div className="flex items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10">
                <button
                  type="button"
                  data-testid="pomodoro-mode-focus"
                  onClick={() => handleSwitchPomodoroMode('focus')}
                  className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                    pomodoroMode === 'focus'
                      ? palette.solidBgClass
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  Fokus {Math.round(activeProfile.focusSeconds / 60)}:00
                </button>
                <button
                  type="button"
                  data-testid="pomodoro-mode-break"
                  onClick={() => handleSwitchPomodoroMode('break')}
                  className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                    pomodoroMode === 'break'
                      ? palette.solidBgClass
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  Tanaffus {String(Math.round(activeProfile.breakSeconds / 60)).padStart(2, '0')}:00
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p
                data-testid="pomodoro-clock-readout"
                className={`text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight ${palette.textAccentClass}`}
              >
                {formatCountdownMmSs(secondsLeft)}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {pomodoroMode === 'focus'
                  ? `${activeLang} chuqur diqqat · Yakunlansa +${activeProfile.xpReward * xpMultiplier} XP`
                  : 'Qisqa tanaffus · Ko‘zlarni dam oldiring'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="pomodoro-toggle-btn"
                onClick={() => setIsRunning((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                {isRunning ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
                <span>{isRunning ? 'Pauza' : 'Boshlash'}</span>
              </button>

              <button
                type="button"
                data-testid="pomodoro-reset-btn"
                onClick={() => {
                  setIsRunning(false);
                  setSecondsLeft(
                    pomodoroMode === 'focus' ? activeProfile.focusSeconds : activeProfile.breakSeconds,
                  );
                }}
                aria-label="Timerni tiklash"
                className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-full bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="pomodoro-finish-now-btn"
                onClick={() => {
                  setIsRunning(false);
                  setSecondsLeft(
                    pomodoroMode === 'focus' ? activeProfile.focusSeconds : activeProfile.breakSeconds,
                  );
                  if (pomodoroMode === 'focus') completeFocusCycle();
                }}
                className="min-h-[42px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-800 dark:text-white cursor-pointer"
              >
                Yakunlash (+XP)
              </button>
            </div>
          </div>

          {focusLogs.length > 0 && (
            <div className="pt-2 border-t border-slate-900/8 dark:border-white/10 flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="font-semibold">Oxirgi sessiyalar ({focusLogs.length}):</span>
              {focusLogs.slice(0, 3).map((fl) => (
                <span key={fl.id} className="tabular-nums">
                  {getStudyLanguageMeta(fl.languageCode).flag} {fl.presetLabel} (+{fl.xpEarned} XP)
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Streak & Goals Sync Card */}
        <div className="lg:col-span-5 rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Streak va Maqsadlar
              </h2>
            </div>
            <span className="text-xs font-bold tabular-nums text-amber-600 dark:text-amber-300">
              {studyMeta.streakDays} kun · Rekord: {studyMeta.longestStreak}
            </span>
          </div>

          <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                <Target className={`w-3.5 h-3.5 ${palette.textAccentClass}`} aria-hidden="true" />
                <span>Goals o‘rtacha bajarilishi</span>
              </span>
              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                {goalsSummary.avgProgress}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
              <div
                className={`h-full rounded-full ${palette.solidBgClass}`}
                style={{ width: `${goalsSummary.avgProgress}%` }}
              />
            </div>
            {goalsSummary.topGoal && (
              <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                Asosiy maqsad: {goalsSummary.topGoal.title[locale]} ({goalsSummary.topGoal.progress}%)
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigateSection('practice-lab')}
              className={`inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
            >
              <span>Practice Lab</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('resources-hub')}
              className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              <Library className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Resources Hub</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('goals')}
              className="min-h-[36px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              Goals ({goalsSummary.doneCount}/{goals.length})
            </button>
          </div>
        </div>
      </div>

      {/* Quick Study Notes per Language (RTL aware) */}
      <section
        data-testid="study-quick-notes-panel"
        dir={activeDir}
        className="rounded-[22px] bg-white/58 dark:bg-white/7 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2" dir="ltr">
          <div className="flex items-center gap-2">
            <StickyNote className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Tezkor O‘quv Qaydlari ({showAllLangNotes ? 'Barcha 7 til' : activeLang})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowAllLangNotes((p) => !p)}
            className="min-h-[30px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
          >
            {showAllLangNotes ? `Faqat ${activeLang}` : 'Barcha tillar'}
          </button>
        </div>

        <form onSubmit={handleAddLangNote} className="flex flex-wrap sm:flex-nowrap gap-2" dir="ltr">
          <input
            type="text"
            dir={activeDir}
            value={quickNoteText}
            onChange={(e) => setQuickNoteText(e.target.value)}
            data-testid="study-lang-note-input"
            placeholder={
              activeLang === 'SA'
                ? 'أضف ملاحظة دراسية سريعة بالعربية...'
                : `${activeLang} bo‘yicha tezkor qayd yoki reja yozing...`
            }
            className="flex-1 min-w-[200px] min-h-[42px] rounded-full bg-white/75 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 px-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            data-testid="study-lang-note-add-btn"
            className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Qayd Qo‘shish (+10 XP)</span>
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {visibleLangNotes.map((note) => {
            const noteDir = resolveStudyHubDirection(note.languageCode, note.text);
            const meta = getStudyLanguageMeta(note.languageCode);
            return (
              <div
                key={note.id}
                dir={noteDir}
                data-testid={`study-lang-note-${note.id}`}
                className="rounded-2xl bg-white/65 dark:bg-white/8 border border-white/60 dark:border-white/12 px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() =>
                    setLanguageNotes((prev) =>
                      prev.map((n) => (n.id === note.id ? { ...n, done: !n.done } : n)),
                    )
                  }
                  className="flex-1 flex items-center gap-2.5 text-left cursor-pointer min-w-0"
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 ${
                      note.done
                        ? `${palette.solidBgClass} border-transparent`
                        : 'border-slate-400/60 dark:border-white/30'
                    }`}
                  >
                    {note.done && <Check className="w-2.5 h-2.5" aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs sm:text-sm font-medium ${
                        note.done
                          ? 'line-through text-slate-500 dark:text-slate-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {note.text}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400" dir="ltr">
                      {meta.flag} {note.languageCode} · {note.createdAt}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  aria-label="Qaydni o‘chirish"
                  onClick={() => setLanguageNotes((prev) => prev.filter((n) => n.id !== note.id))}
                  className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Subject Blocks: IELTS / SAT / Math / Code */}
      <section aria-label="Fan bloklari" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Fan bo‘yicha bloklar
          </h2>
          <div className="flex flex-wrap gap-1">
            {(['ALL', 'IELTS', 'SAT', 'Math', 'Code'] as const).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={`min-h-[30px] px-2.5 rounded-full text-xs font-medium cursor-pointer ${
                  subjectFilter === subj
                    ? palette.solidBgClass
                    : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                }`}
              >
                {subj === 'ALL' ? 'Barchasi' : subj}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {SUBJECT_BLOCKS.map((block) => (
            <button
              key={block.id}
              type="button"
              onClick={() => onNavigateSection(block.targetSection)}
              className="rounded-[18px] bg-white/55 hover:bg-white/75 dark:bg-white/7 dark:hover:bg-white/12 border border-white/60 dark:border-white/12 p-3.5 text-left transition-colors cursor-pointer flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className={`text-sm font-bold ${palette.textAccentClass}`}>{block.title}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{block.subtitle}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Today's Plan + Active Recall */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Bugungi Reja */}
        <section className="lg:col-span-7 rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Bugungi reja ({doneCount}/{studyTasks.length} bajarildi)
            </h2>
            <span className="text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
              {studyTasks.length > 0 ? Math.round((doneCount / studyTasks.length) * 100) : 0}%
            </span>
          </div>

          <form onSubmit={handleAddTask} className="flex flex-wrap sm:flex-nowrap gap-2">
            <select
              value={newTaskSubject}
              onChange={(e) => setNewTaskSubject(e.target.value as StudySubject)}
              aria-label="Fan tanlash"
              className="min-h-[44px] rounded-full bg-white/75 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none"
            >
              <option value="IELTS">IELTS</option>
              <option value="SAT">SAT</option>
              <option value="Math">Math</option>
              <option value="Code">Code</option>
              <option value="General">Umumiy</option>
            </select>
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Bugungi o'quv vazifasini qo'shing..."
              data-testid="study-task-input"
              className="flex-1 min-w-[180px] min-h-[44px] rounded-full bg-white/70 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 px-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              data-testid="study-task-add-btn"
              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Qo'shish</span>
            </button>
          </form>

          <div className="flex flex-col gap-2">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-2 rounded-[16px] bg-white/65 dark:bg-white/8 border border-white/60 dark:border-white/12 px-3.5 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => onToggleStudyTask(task.id)}
                  data-testid={`study-task-${task.id}`}
                  className="flex-1 flex items-center gap-3 text-left cursor-pointer min-w-0"
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                      task.done
                        ? `${palette.solidBgClass} border-transparent`
                        : 'border-slate-400/60 dark:border-white/30'
                    }`}
                  >
                    {task.done && <Check className="w-3 h-3" aria-hidden="true" />}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        task.done
                          ? 'line-through text-slate-500 dark:text-slate-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.subject && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {task.subject}
                        {task.minutes ? ` · ${task.minutes} daq` : ''}
                      </p>
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteStudyTask(task.id)}
                  aria-label="Vazifani o'chirish"
                  className="p-2 text-slate-400 hover:text-rose-500 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Active Recall Checklist */}
        <section className="lg:col-span-5 rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Active Recall Checklist
            </h2>
            <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
              {recallItems.filter((r) => r.mastered).length}/{recallItems.length}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {recallItems.map((item) => {
              const revealed = revealedRecallIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-[16px] bg-white/65 dark:bg-white/8 border border-white/60 dark:border-white/12 p-3 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleRecallItem(item.id)}
                      className="flex items-start gap-2.5 text-left cursor-pointer flex-1"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          item.mastered
                            ? 'text-emerald-500'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white">
                        {item.subject} · {item.prompt}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedRecallIds((prev) =>
                          prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id],
                        )
                      }
                      className="text-[11px] font-semibold text-sky-600 dark:text-sky-300 shrink-0 cursor-pointer"
                    >
                      {revealed ? 'Yopish' : 'Javob'}
                    </button>
                  </div>
                  {revealed && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 pl-6">
                      {item.answerHint}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Weekly Review ("Nima o'rgandim") */}
      <section className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Haftalik review — “Nima o‘rgandim?”
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Oxirgi yangilanish: {studyMeta.lastCheckInDate}
          </span>
        </div>

        <textarea
          rows={2}
          value={studyMeta.weeklyReviewNote}
          onChange={(e) =>
            onUpdateStudyMeta({
              ...studyMeta,
              weeklyReviewNote: e.target.value,
              lastCheckInDate: new Date().toISOString().slice(0, 10),
            })
          }
          placeholder="Shu hafta nimani tushundingiz va keyingi hafta nimaga fokus qilasiz?"
          className="w-full rounded-2xl bg-white/70 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
        />

        <form onSubmit={handleAddWeeklyLearned} className="flex gap-2">
          <input
            type="text"
            value={learnedInput}
            onChange={(e) => setLearnedInput(e.target.value)}
            placeholder="Yangi xulosa qo‘shing (masalan: Vieta teoremasi tez yechimi)..."
            className="flex-1 min-h-[40px] rounded-full bg-white/70 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 px-4 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
          />
          <button
            type="submit"
            className={`min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            Saqlash
          </button>
        </form>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {studyMeta.weeklyLearnedItems.slice(0, 4).map((note, idx) => (
            <li
              key={`${note}-${idx}`}
              className="rounded-xl bg-slate-900/4 dark:bg-white/6 px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
            >
              • {note}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
