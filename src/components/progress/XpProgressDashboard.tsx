import {
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Calculator,
  Flame,
  FlaskConical,
  FolderGit2,
  GraduationCap,
  Medal,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_ECOSYSTEM_TARGETS,
  ECOSYSTEM_TARGETS_KEY,
  aggregateEcosystemProgress,
  getCefrTargetOptions,
  type EcosystemTargets,
} from '../../utils/ecosystemProgressEngine';
import { t, type Locale } from '../../utils/i18n';
import {
  INITIAL_PRACTICE_HISTORY,
  INITIAL_SCORE_HISTORY,
  INITIAL_STUDY_META,
  buildWeeklyPracticeSeries,
  computeEarnedBadges,
  computeOverallProgressPercent,
  type PracticeSessionResult,
  type ScoreHistoryEntry,
  type StudyHubMeta,
} from '../../utils/learningHubEngine';
import { INITIAL_ABOUT_PROFILE, INITIAL_SMART_GOALS, type AboutProfile, type SmartGoalItem } from '../../utils/portfolioEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';
import { PAID_UPGRADE_TIERS, getUpgradeTier, type UpgradeTierId } from '../../utils/upgradeEngine';
import {
  XP_RATES,
  formatXp,
  simulateXpCalculator,
  type XpWorkspaceInput,
  type XpWorkspaceSummary,
} from '../../utils/xpEngine';

interface XpProgressDashboardProps {
  locale: Locale;
  accentColor: AccentColorId;
  activeUpgradeTier: UpgradeTierId;
  xpSummary: XpWorkspaceSummary;
  workspaceCounts: XpWorkspaceInput & {
    goalsTotalCount: number;
    studyTasksTotalCount: number;
  };
  goals?: readonly SmartGoalItem[];
  practiceHistory?: readonly PracticeSessionResult[];
  studyMeta?: StudyHubMeta;
  aboutProfile?: AboutProfile;
  totalProjectsCount?: number;
  scoreHistory?: readonly ScoreHistoryEntry[];
  onLogQuickFocusXp: () => void;
  onNavigateSection: (id: SectionId) => void;
}

export function XpProgressDashboard({
  locale,
  accentColor,
  activeUpgradeTier,
  xpSummary,
  workspaceCounts,
  goals = INITIAL_SMART_GOALS,
  practiceHistory = INITIAL_PRACTICE_HISTORY,
  studyMeta = INITIAL_STUDY_META,
  aboutProfile = INITIAL_ABOUT_PROFILE,
  totalProjectsCount = INITIAL_ABOUT_PROFILE.baseProjectsCount,
  scoreHistory = INITIAL_SCORE_HISTORY,
  onLogQuickFocusXp,
  onNavigateSection,
}: XpProgressDashboardProps) {
  const palette = getAccentPalette(accentColor);
  const overallMetrics = computeOverallProgressPercent(goals, practiceHistory);
  const weeklyBars = buildWeeklyPracticeSeries(
    practiceHistory,
    workspaceCounts.focusSessionsCount ?? 0,
  );
  const maxWeeklyMinutes = Math.max(30, ...weeklyBars.map((b) => b.minutes));
  const badges = computeEarnedBadges({
    streakDays: studyMeta.streakDays,
    longestStreak: studyMeta.longestStreak,
    practiceCount: practiceHistory.length,
    totalProjectsCount,
    aboutProfile,
  });

  const [targets, setTargets] = useState<EcosystemTargets>(() => {
    try {
      const raw = localStorage.getItem(ECOSYSTEM_TARGETS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<EcosystemTargets>;
        if (parsed && typeof parsed === 'object') {
          return { ...DEFAULT_ECOSYSTEM_TARGETS, ...parsed };
        }
      }
    } catch {
      // fallback
    }
    return DEFAULT_ECOSYSTEM_TARGETS;
  });
  const [showTargetPanel, setShowTargetPanel] = useState(false);
  const [activeTrendIndex, setActiveTrendIndex] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(ECOSYSTEM_TARGETS_KEY, JSON.stringify(targets));
    } catch {
      // ignore storage errors
    }
  }, [targets]);

  const ecosystem = useMemo(() => {
    const reader = (key: string) => {
      try {
        return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
      } catch {
        return null;
      }
    };
    return aggregateEcosystemProgress(targets, reader);
  }, [targets]);

  const activeTrendPoint = ecosystem.trendPoints[activeTrendIndex] ?? ecosystem.trendPoints[0];

  // Interactive XP Calculator state
  const [calcGoals, setCalcGoals] = useState(workspaceCounts.goalsDoneCount);
  const [calcTasks, setCalcTasks] = useState(workspaceCounts.studyTasksDoneCount);
  const [calcPractice, setCalcPractice] = useState(workspaceCounts.practiceCorrectCount);
  const [calcPages, setCalcPages] = useState(workspaceCounts.bookPagesRead);
  const [calcUniversities, setCalcUniversities] = useState(workspaceCounts.savedUniversitiesCount);
  const [calcFocus, setCalcFocus] = useState(workspaceCounts.focusSessionsCount ?? 0);
  const [calcTier, setCalcTier] = useState<UpgradeTierId>(activeUpgradeTier);
  const [calcDays, setCalcDays] = useState(30);

  const sim = simulateXpCalculator(
    {
      goalsDoneCount: calcGoals,
      studyTasksDoneCount: calcTasks,
      practiceCorrectCount: calcPractice,
      bookPagesRead: calcPages,
      savedUniversitiesCount: calcUniversities,
      focusSessionsCount: calcFocus,
    },
    calcTier,
    calcDays,
  );

  const cards = [
    {
      id: 'goals',
      icon: Target,
      label: t({ uz: 'Maqsadlar', en: 'Goals Completed', ru: 'Цели' }, locale),
      countText: `${workspaceCounts.goalsDoneCount}/${workspaceCounts.goalsTotalCount}`,
      xpValue: xpSummary.breakdown.goalsXp,
      rateHint: `+${XP_RATES.goalDone * xpSummary.multiplier} XP`,
      targetSection: 'goals' as SectionId,
    },
    {
      id: 'study',
      icon: GraduationCap,
      label: t({ uz: 'O‘quv vazifalari', en: 'Study Tasks Done', ru: 'Учебные задачи' }, locale),
      countText: `${workspaceCounts.studyTasksDoneCount}/${workspaceCounts.studyTasksTotalCount}`,
      xpValue: xpSummary.breakdown.studyTasksXp,
      rateHint: `+${XP_RATES.studyTaskDone * xpSummary.multiplier} XP`,
      targetSection: 'study-hub' as SectionId,
    },
    {
      id: 'practice',
      icon: FlaskConical,
      label: t({ uz: 'Practice Lab', en: 'Practice Correct', ru: 'Практикум' }, locale),
      countText: `${workspaceCounts.practiceCorrectCount}`,
      xpValue: xpSummary.breakdown.practiceXp,
      rateHint: `+${XP_RATES.practiceCorrect * xpSummary.multiplier} XP`,
      targetSection: 'practice-lab' as SectionId,
    },
    {
      id: 'books',
      icon: BookOpen,
      label: t({ uz: 'Kitob sahifalari', en: 'Pages Read', ru: 'Прочитано стр.' }, locale),
      countText: `${workspaceCounts.bookPagesRead}`,
      xpValue: xpSummary.breakdown.booksXp,
      rateHint: `+${XP_RATES.bookPageRead * xpSummary.multiplier} XP/bet`,
      targetSection: 'books' as SectionId,
    },
    {
      id: 'universities',
      icon: Building2,
      label: t({ uz: 'Tanlangan OTMlar', en: 'Shortlisted Unis', ru: 'Избранные вузы' }, locale),
      countText: `${workspaceCounts.savedUniversitiesCount}`,
      xpValue: xpSummary.breakdown.universitiesXp,
      rateHint: `+${XP_RATES.universitySaved * xpSummary.multiplier} XP`,
      targetSection: 'universities' as SectionId,
    },
    {
      id: 'focus',
      icon: Flame,
      label: t({ uz: 'Fokus sessiyalar', en: 'Focus Sessions', ru: 'Фокус-сессии' }, locale),
      countText: `${workspaceCounts.focusSessionsCount ?? 0}`,
      xpValue: xpSummary.breakdown.focusXp,
      rateHint: `+${XP_RATES.focusSession * xpSummary.multiplier} XP`,
      targetSection: null,
    },
  ];

  const handleLoadLive = () => {
    setCalcGoals(workspaceCounts.goalsDoneCount);
    setCalcTasks(workspaceCounts.studyTasksDoneCount);
    setCalcPractice(workspaceCounts.practiceCorrectCount);
    setCalcPages(workspaceCounts.bookPagesRead);
    setCalcUniversities(workspaceCounts.savedUniversitiesCount);
    setCalcFocus(workspaceCounts.focusSessionsCount ?? 0);
    setCalcTier(activeUpgradeTier);
  };

  const handleResetCalc = () => {
    setCalcGoals(0);
    setCalcTasks(0);
    setCalcPractice(0);
    setCalcPages(0);
    setCalcUniversities(0);
    setCalcFocus(0);
    setCalcDays(30);
  };

  return (
    <div data-testid="section-progress-content" className="animate-glass-in flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/12 pb-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <TrendingUp className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              {t(
                { uz: 'Progress va XP Tizimi', en: 'Progress & XP System', ru: 'Прогресс и система XP' },
                locale,
              )}
            </h1>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <button type="button" onClick={() => onNavigateSection('study-hub')} className="hover:underline cursor-pointer">
              Study Hub
            </button>
            <span>→</span>
            <button type="button" onClick={() => onNavigateSection('practice-lab')} className="hover:underline cursor-pointer">
              Practice Lab
            </button>
            <span>→</span>
            <span className="font-semibold text-slate-900 dark:text-white">Progress</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            data-testid="progress-xp-badge"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${palette.softBgClass} ${palette.textAccentClass}`}
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {activeUpgradeTier === 'free'
                ? 'Free (1x XP)'
                : `${activeUpgradeTier.toUpperCase()} · ${getUpgradeTier(activeUpgradeTier).xpMultiplier} XP`}
            </span>
          </span>
          <button
            type="button"
            onClick={onLogQuickFocusXp}
            data-testid="progress-add-focus-xp-btn"
            className={`inline-flex items-center gap-1 min-h-[32px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            <span>+{XP_RATES.focusSession * xpSummary.multiplier} XP</span>
          </button>
        </div>
      </div>

      {/* Top Overall Summary Row: Overall %, Streak, About KPI Sync, Projects Trend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          data-testid="progress-overall-card"
          className="rounded-[20px] bg-white/65 dark:bg-white/9 border border-white/70 dark:border-white/15 p-4 flex flex-col justify-between gap-2"
        >
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Umumiy o‘sish (Goals + Practice)</p>
          <p className={`text-3xl font-extrabold tabular-nums ${palette.textAccentClass}`}>
            {overallMetrics.overallPercent}%
          </p>
          <div className="h-2 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
            <div className={`h-full rounded-full ${palette.solidBgClass}`} style={{ width: `${overallMetrics.overallPercent}%` }} />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            Goals {overallMetrics.goalsAveragePercent}% · Practice {overallMetrics.practiceAveragePercent}%
          </p>
        </div>

        <div className="rounded-[20px] bg-white/65 dark:bg-white/9 border border-white/70 dark:border-white/15 p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Streak va eng uzun seriya</p>
            <Flame className="w-4 h-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {studyMeta.streakDays} kun
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            Eng uzun seriya: {studyMeta.longestStreak} kun · Oxirgi: {studyMeta.lastCheckInDate}
          </p>
        </div>

        <div className="rounded-[20px] bg-white/65 dark:bg-white/9 border border-white/70 dark:border-white/15 p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">About KPI Sinxron</p>
            <button
              type="button"
              onClick={() => onNavigateSection('about')}
              className="text-[11px] font-semibold text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
            >
              About →
            </button>
          </div>
          <p className="text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            IELTS {aboutProfile.ieltsScore} · SAT {aboutProfile.satScore}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Yangilangan: {aboutProfile.lastUpdated}
          </p>
        </div>

        <div className="rounded-[20px] bg-white/65 dark:bg-white/9 border border-white/70 dark:border-white/15 p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Loyihalar soni</p>
            <FolderGit2 className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {totalProjectsCount}+
          </p>
          <button
            type="button"
            onClick={() => onNavigateSection('loyihalar')}
            className="self-start text-[11px] font-semibold text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
          >
            +{Math.max(0, totalProjectsCount - 12)} o‘sish (2026 → 2027) · Ochish →
          </button>
        </div>
      </div>

      {/* Live XP Hero + Level Bar */}
      <div
        data-testid="xp-hero-card"
        className="rounded-[24px] bg-white/65 dark:bg-white/9 border border-white/70 dark:border-white/15 p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              {t({ uz: 'Jami yig‘ilgan XP', en: 'Total Earned XP', ru: 'Всего заработано XP' }, locale)}
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
              <span
                data-testid="progress-total-xp"
                className={`text-3xl sm:text-4xl font-extrabold tabular-nums tracking-tight ${palette.textAccentClass}`}
              >
                {formatXp(xpSummary.totalXp)}
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                ({formatXp(xpSummary.baseXp)} × {xpSummary.multiplier})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p
                data-testid="progress-level-label"
                className="text-base font-bold text-slate-900 dark:text-white tabular-nums"
              >
                Level {xpSummary.levelInfo.level} · {t(xpSummary.levelInfo.rankTitle, locale)}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                {t(
                  {
                    uz: `Keyingi darajagacha ${formatXp(xpSummary.levelInfo.xpToNextLevel)}`,
                    en: `${formatXp(xpSummary.levelInfo.xpToNextLevel)} to next level`,
                    ru: `До следующего уровня ${formatXp(xpSummary.levelInfo.xpToNextLevel)}`,
                  },
                  locale,
                )}
              </p>
            </div>
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${palette.solidBgClass}`}
            >
              <Award className="w-6 h-6" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex flex-col gap-1.5">
          <div className="h-3 w-full rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
            <div
              data-testid="xp-level-progressbar"
              className={`h-full rounded-full transition-all duration-300 ${palette.solidBgClass}`}
              style={{ width: `${xpSummary.levelInfo.progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
            <span>
              {formatXp(xpSummary.levelInfo.currentLevelXp)} / {formatXp(xpSummary.levelInfo.nextLevelRequiredXp)}
            </span>
            <span>{xpSummary.levelInfo.progressPercent}%</span>
          </div>
        </div>

        {activeUpgradeTier === 'free' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900/10 dark:border-white/10">
            <p className="text-xs text-slate-700 dark:text-slate-200">
              {t(
                {
                  uz: 'Plus (2x), Pro (3x) yoki Ultra (5x) bilan har bir harakatingiz XP darajasini ko‘paytiring.',
                  en: 'Boost every earned XP by 2x, 3x, or 5x with Plus, Pro, or Ultra.',
                  ru: 'Ускорьте набор XP в 2x, 3x или 5x с тарифами Plus, Pro и Ultra.',
                },
                locale,
              )}
            </p>
            <button
              type="button"
              onClick={() => onNavigateSection('upgrade')}
              className={`inline-flex items-center gap-1 min-h-[32px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Upgrade (2x–5x)</span>
            </button>
          </div>
        )}
      </div>

      {/* 6-Card Breakdown in XP + Counts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.id}
              data-testid={`xp-breakdown-${c.id}`}
              className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Icon className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                  <span>{c.label}</span>
                </span>
                <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                  {c.countText}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <p className={`text-2xl font-bold tabular-nums ${palette.textAccentClass}`}>
                  {formatXp(c.xpValue)}
                </p>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {c.rateHint}
                </span>
              </div>
              {c.targetSection ? (
                <button
                  type="button"
                  onClick={() => onNavigateSection(c.targetSection!)}
                  className="self-start text-[11px] font-semibold text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
                >
                  {t({ uz: 'Bo‘limga o‘tish →', en: 'Open section →', ru: 'Перейти →' }, locale)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onLogQuickFocusXp}
                  className="self-start text-[11px] font-semibold text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
                >
                  {t({ uz: '+1 sessiya qo‘shish', en: '+1 focus session', ru: '+1 фокус-сессия' }, locale)}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Weekly Practice Chart + IELTS/SAT Score History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section
          data-testid="progress-weekly-chart"
          className="lg:col-span-7 rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Haftalik mashq kunlari (daqiqa)
              </h2>
            </div>
            <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
              Jami: {weeklyBars.reduce((s, b) => s + b.minutes, 0)} daq
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-36 pt-2">
            {weeklyBars.map((bar) => {
              const pct = Math.max(14, Math.round((bar.minutes / maxWeeklyMinutes) * 100));
              return (
                <div key={bar.dayLabel} className="flex flex-col items-center justify-end gap-1.5 h-full">
                  <span className="text-[10px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                    {bar.minutes}m
                  </span>
                  <div className="w-full max-w-[34px] flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-xl transition-all ${palette.solidBgClass}`}
                      style={{ height: `${pct}%` }}
                      title={`${bar.dayLabel}: ${bar.minutes} daq (${bar.sessions} sessiya)`}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    {bar.dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section
          data-testid="progress-score-history"
          className="lg:col-span-5 rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              IELTS / SAT ball tarixi
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              6.5 → {aboutProfile.ieltsScore} · 1320 → {aboutProfile.satScore}
            </span>
          </div>
          <div className="flex flex-col gap-2 max-h-44 overflow-y-auto pr-1">
            {scoreHistory.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-white/65 dark:bg-white/8 border border-white/60 dark:border-white/12 px-3 py-2 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {item.exam} · {item.note}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.date}</p>
                </div>
                <span className={`text-sm font-extrabold tabular-nums ${palette.textAccentClass}`}>
                  {item.score}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Unified 6-Exam Ecosystem Analytics + Target Adjustments + SVG Trend + 7-Language Cards */}
      <section
        data-testid="ecosystem-analytics-section"
        className="rounded-[24px] bg-white/62 dark:bg-white/8 border border-white/65 dark:border-white/14 p-5 flex flex-col gap-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
              6-Yo‘nalishli Imtihon Ekotizimi & 7-Til Analitikasi
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              IELTS, Digital SAT, CEFR, AP, Mathematics va Science bo‘yicha umumiy natija va maqsad farqlari
            </p>
          </div>
          <button
            type="button"
            data-testid="ecosystem-targets-toggle-btn"
            onClick={() => setShowTargetPanel((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-900 dark:text-slate-100 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showTargetPanel ? 'Maqsadlarni yopish' : 'Maqsadlarni sozlash'}</span>
          </button>
        </div>

        {/* Ecosystem Overview KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white/70 dark:bg-slate-950/35 border border-white/60 dark:border-white/12 p-3.5">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">Bajarilgan Mock Imtihonlar</p>
            <p data-testid="ecosystem-total-mocks" className={`mt-1 text-2xl font-extrabold tabular-nums ${palette.textAccentClass}`}>
              {ecosystem.totalCompletedMocks} / 6,000
            </p>
          </div>
          <div className="rounded-2xl bg-white/70 dark:bg-slate-950/35 border border-white/60 dark:border-white/12 p-3.5">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">Umumiy aniqlik (Accuracy)</p>
            <p data-testid="ecosystem-overall-accuracy" className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {ecosystem.overallAccuracyPercent}%
            </p>
          </div>
          <div className="rounded-2xl bg-white/70 dark:bg-slate-950/35 border border-white/60 dark:border-white/12 p-3.5">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">O‘rtacha tayyorgarlik (Readiness)</p>
            <p data-testid="ecosystem-avg-readiness" className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-300">
              {ecosystem.averageReadinessPercent}%
            </p>
          </div>
        </div>

        {/* Target Adjustments Panel */}
        {showTargetPanel && (
          <div
            data-testid="ecosystem-targets-panel"
            className="rounded-2xl bg-slate-900/5 dark:bg-slate-950/45 border border-slate-900/10 dark:border-white/12 p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
          >
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span>IELTS Target</span>
              <select
                data-testid="target-input-ielts"
                value={targets.ieltsBand}
                onChange={(e) => setTargets((prev) => ({ ...prev, ieltsBand: Number(e.target.value) }))}
                className="min-h-[36px] rounded-xl bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/16 px-2.5 text-xs text-slate-900 dark:text-slate-100"
              >
                {[6.5, 7.0, 7.5, 8.0, 8.5, 9.0].map((v) => (
                  <option key={v} value={v}>
                    Band {v.toFixed(1)}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span>SAT Target</span>
              <input
                type="number"
                min={800}
                max={1600}
                step={10}
                data-testid="target-input-sat"
                value={targets.satScore}
                onChange={(e) =>
                  setTargets((prev) => ({
                    ...prev,
                    satScore: Math.max(800, Math.min(1600, Number(e.target.value) || 1500)),
                  }))
                }
                className="min-h-[36px] rounded-xl bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/16 px-2.5 text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span>CEFR Target</span>
              <select
                data-testid="target-input-cefr"
                value={targets.cefrLevel}
                onChange={(e) => setTargets((prev) => ({ ...prev, cefrLevel: e.target.value as EcosystemTargets['cefrLevel'] }))}
                className="min-h-[36px] rounded-xl bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/16 px-2.5 text-xs text-slate-900 dark:text-slate-100"
              >
                {getCefrTargetOptions().map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span>AP Target</span>
              <select
                data-testid="target-input-ap"
                value={targets.apScore}
                onChange={(e) => setTargets((prev) => ({ ...prev, apScore: Number(e.target.value) as 3 | 4 | 5 }))}
                className="min-h-[36px] rounded-xl bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/16 px-2.5 text-xs text-slate-900 dark:text-slate-100"
              >
                {[3, 4, 5].map((v) => (
                  <option key={v} value={v}>
                    {v} / 5
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span>Math Target %</span>
              <input
                type="number"
                min={50}
                max={100}
                data-testid="target-input-math"
                value={targets.mathPercent}
                onChange={(e) =>
                  setTargets((prev) => ({
                    ...prev,
                    mathPercent: Math.max(50, Math.min(100, Number(e.target.value) || 90)),
                  }))
                }
                className="min-h-[36px] rounded-xl bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/16 px-2.5 text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span>Science Target %</span>
              <input
                type="number"
                min={50}
                max={100}
                data-testid="target-input-science"
                value={targets.sciencePercent}
                onChange={(e) =>
                  setTargets((prev) => ({
                    ...prev,
                    sciencePercent: Math.max(50, Math.min(100, Number(e.target.value) || 90)),
                  }))
                }
                className="min-h-[36px] rounded-xl bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/16 px-2.5 text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>
        )}

        {/* 6 Exam Track Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ecosystem.tracks.map((track) => (
            <div
              key={track.id}
              data-testid={`ecosystem-track-${track.id}`}
              className="rounded-2xl bg-white/70 dark:bg-slate-950/35 border border-white/60 dark:border-white/12 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">{track.name}</span>
                <span
                  data-testid={`ecosystem-gap-${track.id}`}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    track.gapDisplay === 'Target Reached'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {track.gapDisplay}
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className={`font-extrabold text-base tabular-nums ${palette.textAccentClass}`}>
                  {track.currentDisplay}
                </span>
                <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                  Maqsad: <strong>{track.targetDisplay}</strong>
                </span>
              </div>

              <div className="h-2 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
                <div
                  className={`h-full rounded-full ${palette.solidBgClass}`}
                  style={{ width: `${track.readinessPercent}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <span className="tabular-nums">
                  {track.completedMocks} / {track.totalCatalogMocks} mock · {track.readinessPercent}%
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateSection(track.sectionId)}
                  className="font-semibold text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
                >
                  Ochish →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive SVG Score & XP Progression Trend Chart */}
        <div
          data-testid="ecosystem-svg-trend-chart"
          className="rounded-2xl bg-white/65 dark:bg-slate-950/35 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Yo‘nalishlar bo‘yicha Ball & XP Dinamikasi
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Nuqtani bosing — tanlangan yo‘nalish tafsiloti ko‘rsatiladi
              </p>
            </div>
            {activeTrendPoint && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-900/8 dark:bg-white/12 text-slate-900 dark:text-slate-100 tabular-nums">
                {activeTrendPoint.label}: {activeTrendPoint.scorePercent}% · +{activeTrendPoint.xpEarned} XP
              </span>
            )}
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox="0 0 600 160" className="w-full min-w-[320px] h-40" role="img" aria-label="Exam score trend chart">
              <defs>
                <linearGradient id="ecoTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[25, 50, 75, 100].map((pct) => {
                const y = 130 - pct * 1.05;
                return (
                  <line
                    key={pct}
                    x1="36"
                    y1={y}
                    x2="572"
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.12"
                    strokeDasharray="4 4"
                  />
                );
              })}
              {(() => {
                const pts = ecosystem.trendPoints.map((pt, idx) => {
                  const x = 56 + idx * 96;
                  const y = 130 - Math.max(10, Math.min(100, pt.scorePercent)) * 1.05;
                  return { ...pt, x, y, idx };
                });
                const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                const areaPath = `${linePath} L ${pts[pts.length - 1].x} 130 L ${pts[0].x} 130 Z`;
                return (
                  <g className={palette.textAccentClass}>
                    <path d={areaPath} fill="url(#ecoTrendFill)" />
                    <path d={linePath} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    {pts.map((p) => {
                      const isActive = p.idx === activeTrendIndex;
                      return (
                        <g
                          key={p.label}
                          onClick={() => setActiveTrendIndex(p.idx)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isActive ? 7 : 5}
                            fill="currentColor"
                            stroke="white"
                            strokeWidth="2"
                          />
                          <text
                            x={p.x}
                            y={p.y - 11}
                            textAnchor="middle"
                            className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold"
                          >
                            {p.scorePercent}%
                          </text>
                          <text
                            x={p.x}
                            y={150}
                            textAnchor="middle"
                            className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold"
                          >
                            {p.label}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })()}
            </svg>
          </div>
        </div>

        {/* 7-Language Progress Cards (with RTL for SA) */}
        <div className="flex flex-col gap-2.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            7 Til bo‘yicha Tayyorgarlik (EN, ZH, RU, SA, FR, UZ, TR)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {ecosystem.languages.map((lang) => (
              <div
                key={lang.code}
                dir={lang.dir}
                data-testid={`ecosystem-lang-card-${lang.code}`}
                className="rounded-2xl bg-white/70 dark:bg-slate-950/35 border border-white/60 dark:border-white/12 p-3 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {lang.flag} {lang.code} · {lang.labelUz}
                  </span>
                  <span className={`font-extrabold tabular-nums ${palette.textAccentClass}`}>
                    {lang.masteryPercent}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">{lang.examStandard}</p>
                <div className="h-1.5 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${palette.solidBgClass}`}
                    style={{ width: `${lang.masteryPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Achievements / Badges */}
      <section className="rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Medal className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Yutuqlar va Badgelar
            </h2>
          </div>
          <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
            {badges.filter((b) => b.earned).length}/{badges.length} ochildi
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-3 flex flex-col justify-between gap-1.5 ${
                b.earned
                  ? 'bg-emerald-500/12 border-emerald-400/35'
                  : 'bg-slate-900/4 dark:bg-white/5 border-white/40 dark:border-white/10 opacity-75'
              }`}
            >
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                {b.earned ? '★ ' : '○ '}
                {b.title}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">{b.subtitle}</p>
              <p className="text-[11px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                {b.progressText}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive XP Calculator */}
      <section
        data-testid="xp-calculator-panel"
        aria-label={t({ uz: 'XP Kalkulyator', en: 'XP Calculator', ru: 'Калькулятор XP' }, locale)}
        className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calculator className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                {t({ uz: 'XP Kalkulyator', en: 'XP Calculator', ru: 'Калькулятор XP' }, locale)}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t(
                  {
                    uz: 'Vazifalar, testlar, kitob sahifalari va tarif tezligiga qarab XP ni hisoblang.',
                    en: 'Simulate tasks, practice quizzes, reading pages, and tier multiplier in XP.',
                    ru: 'Рассчитайте XP по задачам, тестам, страницам книг и множителю тарифа.',
                  },
                  locale,
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadLive}
              data-testid="xp-calc-load-live"
              className="min-h-[34px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-900 dark:text-white cursor-pointer"
            >
              {t({ uz: 'Joriy natijam', en: 'Load Current', ru: 'Мои данные' }, locale)}
            </button>
            <button
              type="button"
              onClick={handleResetCalc}
              data-testid="xp-calc-reset"
              className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>0</span>
            </button>
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              id: 'goals',
              label: t({ uz: 'Maqsadlar (+120 XP)', en: 'Goals (+120 XP)', ru: 'Цели (+120 XP)' }, locale),
              value: calcGoals,
              max: 50,
              onChange: setCalcGoals,
            },
            {
              id: 'tasks',
              label: t({ uz: 'O‘quv vazifalar (+50 XP)', en: 'Study Tasks (+50 XP)', ru: 'Задачи (+50 XP)' }, locale),
              value: calcTasks,
              max: 100,
              onChange: setCalcTasks,
            },
            {
              id: 'practice',
              label: t({ uz: 'To‘g‘ri testlar (+40 XP)', en: 'Correct Quizzes (+40 XP)', ru: 'Тесты (+40 XP)' }, locale),
              value: calcPractice,
              max: 200,
              onChange: setCalcPractice,
            },
            {
              id: 'pages',
              label: t({ uz: 'Kitob sahifalari (+1 XP)', en: 'Pages Read (+1 XP)', ru: 'Страницы (+1 XP)' }, locale),
              value: calcPages,
              max: 3000,
              onChange: setCalcPages,
            },
            {
              id: 'unis',
              label: t({ uz: 'OTM saqlash (+30 XP)', en: 'Saved Unis (+30 XP)', ru: 'Вузы (+30 XP)' }, locale),
              value: calcUniversities,
              max: 100,
              onChange: setCalcUniversities,
            },
            {
              id: 'focus',
              label: t({ uz: 'Fokus sessiya (+25 XP)', en: 'Focus Sessions (+25 XP)', ru: 'Фокус (+25 XP)' }, locale),
              value: calcFocus,
              max: 100,
              onChange: setCalcFocus,
            },
          ].map((field) => (
            <label
              key={field.id}
              className="rounded-2xl bg-white/60 dark:bg-slate-950/35 border border-white/65 dark:border-white/12 px-3.5 py-2.5 flex flex-col gap-1.5"
            >
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                {field.label}
              </span>
              <input
                type="number"
                min={0}
                max={field.max}
                value={field.value}
                data-testid={`xp-calc-input-${field.id}`}
                onChange={(e) => {
                  const parsed = Math.max(0, Math.min(field.max, Number(e.target.value) || 0));
                  field.onChange(parsed);
                }}
                className="w-full min-h-[36px] rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-900/12 dark:border-white/16 px-3 text-sm font-bold tabular-nums text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
              />
            </label>
          ))}
        </div>

        {/* Tier Multiplier Selector + Days */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 mr-1">
              {t({ uz: 'Tarif tezligi:', en: 'Multiplier:', ru: 'Множитель:' }, locale)}
            </span>
            {(['free', ...PAID_UPGRADE_TIERS.map((tier) => tier.id)] as const).map((tierId) => {
              const active = calcTier === tierId;
              const multLabel =
                tierId === 'free' ? 'Free (1x)' : `${tierId.toUpperCase()} (${getUpgradeTier(tierId).xpMultiplier})`;
              return (
                <button
                  key={tierId}
                  type="button"
                  onClick={() => setCalcTier(tierId)}
                  data-testid={`xp-calc-tier-${tierId}`}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                    active
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white'
                  }`}
                >
                  {multLabel}
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>{t({ uz: 'Kunlar:', en: 'Days:', ru: 'Дней:' }, locale)}</span>
            <input
              type="number"
              min={1}
              max={365}
              value={calcDays}
              data-testid="xp-calc-days"
              onChange={(e) => setCalcDays(Math.max(1, Math.min(365, Number(e.target.value) || 1)))}
              className="w-20 min-h-[34px] rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-900/12 dark:border-white/16 px-2.5 text-sm font-bold tabular-nums text-slate-900 dark:text-white focus:outline-none"
            />
          </label>
        </div>

        {/* Calculated Output Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-900/10 dark:border-white/12">
          <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3.5">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {t({ uz: 'Hisoblangan XP', en: 'Calculated XP', ru: 'Рассчитано XP' }, locale)}
            </p>
            <p
              data-testid="xp-calc-result-total"
              className={`mt-1 text-2xl font-extrabold tabular-nums ${palette.textAccentClass}`}
            >
              {formatXp(sim.calculatedXp)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {formatXp(sim.baseXp)} × {sim.multiplier}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3.5">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {t({ uz: 'Daraja (Level)', en: 'Resulting Level', ru: 'Уровень' }, locale)}
            </p>
            <p
              data-testid="xp-calc-result-level"
              className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white"
            >
              Level {sim.levelInfo.level}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t(sim.levelInfo.rankTitle, locale)} · {sim.levelInfo.progressPercent}%
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3.5">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              {t(
                { uz: `${calcDays} kunlik prognoz`, en: `${calcDays}-Day Forecast`, ru: `Прогноз за ${calcDays} дн.` },
                locale,
              )}
            </p>
            <p
              data-testid="xp-calc-result-projected"
              className={`mt-1 text-2xl font-extrabold tabular-nums ${palette.textAccentClass}`}
            >
              {formatXp(sim.projected30dXp)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Level {sim.projected30dLevelInfo.level} ({t(sim.projected30dLevelInfo.rankTitle, locale)})
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
