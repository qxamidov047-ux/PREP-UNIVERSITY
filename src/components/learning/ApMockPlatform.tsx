import {
  AlertTriangle,
  Award,
  Bookmark,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flag,
  Lightbulb,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  AP_ATTEMPTS_KEY,
  AP_BOOKMARKS_KEY,
  AP_CATEGORIES,
  AP_CUSTOM_MOCKS_KEY,
  AP_MISTAKES_KEY,
  INITIAL_AP_ATTEMPTS,
  buildApGapRoadmap,
  filterApMocks,
  generateApMockFull,
  getAllApMocks,
  gradeApMockAttempt,
  recommendNextApMock,
  resolveApDirection,
  type ApAttemptRecord,
  type ApCategory,
  type ApMockFull,
  type ApMockSummary,
} from '../../utils/apMockEngine';
import { STUDY_LANGUAGE_TRACKS, type StudyLanguageCode } from '../../utils/communityExperienceEngine';
import { countTextWords, formatNumberedCode, type DomainMistakeRecord } from '../../utils/examMockShared';
import type { MistakeEntry } from '../../utils/learningHubEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import { ScientificCalculatorModal } from './ScientificCalculatorModal';

interface ApMockPlatformProps {
  accentColor: AccentColorId;
  onAddMistake: (entry: MistakeEntry) => void;
  onEarnXp?: (amount: number, reason: string) => void;
}

const PAGE_SIZE = 12;

function formatMmSs(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function ApMockPlatform({ accentColor, onAddMistake, onEarnXp }: ApMockPlatformProps) {
  const palette = getAccentPalette(accentColor);

  const [targetScore, setTargetScore] = useState<3 | 4 | 5>(5);
  const [catFilter, setCatFilter] = useState<'ALL' | ApCategory>('ALL');
  const [langFilter, setLangFilter] = useState<'ALL' | StudyLanguageCode>('ALL');
  const [query, setQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [page, setPage] = useState(1);

  const [customMocks, setCustomMocks] = useState<ApMockSummary[]>(() => {
    try {
      const raw = localStorage.getItem(AP_CUSTOM_MOCKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as ApMockSummary[];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [attempts, setAttempts] = useState<ApAttemptRecord[]>(() => {
    try {
      const raw = localStorage.getItem(AP_ATTEMPTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as ApAttemptRecord[];
      }
    } catch {
      // ignore
    }
    return [...INITIAL_AP_ATTEMPTS];
  });

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(AP_BOOKMARKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore
    }
    return ['ap-mock-0001', 'ap-mock-0008'];
  });

  const [vaultMistakes, setVaultMistakes] = useState<DomainMistakeRecord[]>(() => {
    try {
      const raw = localStorage.getItem(AP_MISTAKES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as DomainMistakeRecord[];
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(AP_CUSTOM_MOCKS_KEY, JSON.stringify(customMocks));
    } catch {
      // ignore
    }
  }, [customMocks]);

  useEffect(() => {
    try {
      localStorage.setItem(AP_ATTEMPTS_KEY, JSON.stringify(attempts));
    } catch {
      // ignore
    }
  }, [attempts]);

  useEffect(() => {
    try {
      localStorage.setItem(AP_BOOKMARKS_KEY, JSON.stringify(bookmarkedIds));
    } catch {
      // ignore
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(AP_MISTAKES_KEY, JSON.stringify(vaultMistakes));
    } catch {
      // ignore
    }
  }, [vaultMistakes]);

  const allMocks = useMemo(() => [...customMocks, ...getAllApMocks()], [customMocks]);
  const latestAttempt = attempts[0];
  const currentScore = latestAttempt?.apScore ?? 4;
  const weakestSection: 'MCQ' | 'FRQ' =
    latestAttempt && latestAttempt.frqPercent < latestAttempt.mcqPercent ? 'FRQ' : 'MCQ';

  const recommendation = useMemo(
    () =>
      recommendNextApMock({
        currentApScore: currentScore,
        targetApScore: targetScore,
        weakestSection,
        preferredCategory: catFilter,
        allMocks,
        completedMockIds: attempts.map((a) => a.mockId),
      }),
    [currentScore, targetScore, weakestSection, catFilter, allMocks, attempts],
  );

  const roadmapSteps = useMemo(
    () => buildApGapRoadmap(currentScore, targetScore),
    [currentScore, targetScore],
  );

  const filteredMocks = useMemo(
    () =>
      filterApMocks(allMocks, {
        category: catFilter,
        language: langFilter,
        query,
        onlyBookmarked,
        bookmarkedIds,
      }),
    [allMocks, catFilter, langFilter, query, onlyBookmarked, bookmarkedIds],
  );

  const totalPages = Math.max(1, Math.ceil(filteredMocks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleMocks = useMemo(
    () => filteredMocks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredMocks, safePage],
  );

  useEffect(() => {
    setPage(1);
  }, [catFilter, langFilter, query, onlyBookmarked]);

  // Custom Mock Creator
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [customSubject, setCustomSubject] = useState('');
  const [customCat, setCustomCat] = useState<ApCategory>('Sciences');
  const [customLang, setCustomLang] = useState<StudyLanguageCode>('EN');

  const handleCreateCustom = (e: FormEvent) => {
    e.preventDefault();
    const num = 1001 + customMocks.length;
    const code = formatNumberedCode(num);
    const subjectName = customSubject.trim() || 'AP Custom Seminar';
    const created: ApMockSummary = {
      id: `ap-custom-${Date.now()}`,
      mockNumber: num,
      code,
      title: `AP Custom ${code} — ${subjectName}`,
      subjectName,
      category: customCat,
      languageCode: customLang,
      durationMinutes: 180,
      xpReward: 130,
      isCustom: true,
    };
    setCustomMocks((prev) => [created, ...prev]);
    setCreatorOpen(false);
    setCustomSubject('');
  };

  // Runner state
  const [activeMock, setActiveMock] = useState<ApMockFull | null>(null);
  const [runnerMode, setRunnerMode] = useState<'exam' | 'practice'>('practice');
  const [sectionTab, setSectionTab] = useState<'mcq' | 'frq'>('mcq');
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [frqText, setFrqText] = useState('');
  const [checkedRubricIds, setCheckedRubricIds] = useState<string[]>([]);
  const [showModelSolution, setShowModelSolution] = useState(false);
  const [showHintId, setShowHintId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [calcOpen, setCalcOpen] = useState(false);
  const [gradedResult, setGradedResult] = useState<ApAttemptRecord | null>(null);

  // Vault retry
  const [retryId, setRetryId] = useState<string | null>(null);
  const [retryInput, setRetryInput] = useState('');
  const [retryMsg, setRetryMsg] = useState<string | null>(null);

  const launchMock = (summary: ApMockSummary, mode: 'exam' | 'practice') => {
    const full = generateApMockFull(summary);
    setActiveMock(full);
    setRunnerMode(mode);
    setSectionTab('mcq');
    setMcqAnswers({});
    setFlaggedIds([]);
    setFrqText('');
    setCheckedRubricIds([]);
    setShowModelSolution(mode === 'practice');
    setShowHintId(null);
    setSecondsLeft(mode === 'exam' ? 45 * 60 : 60 * 60);
    setGradedResult(null);
  };

  useEffect(() => {
    if (!activeMock || gradedResult) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeMock, gradedResult]);

  const handleSubmitAp = () => {
    if (!activeMock) return;
    const { attempt, domainMistakes, globalMistakes } = gradeApMockAttempt({
      mock: activeMock,
      mode: runnerMode,
      mcqAnswers,
      frqText,
      checkedRubricIds,
    });
    setAttempts((prev) => [attempt, ...prev]);
    setGradedResult(attempt);
    if (domainMistakes.length > 0) {
      setVaultMistakes((prev) => [...domainMistakes, ...prev]);
      for (const gm of globalMistakes) onAddMistake(gm);
    }
    onEarnXp?.(attempt.xpEarned, `AP ${attempt.mockCode} (Score ${attempt.apScore}/5)`);
  };

  const runnerDir = activeMock
    ? resolveApDirection(activeMock.languageCode, activeMock.subjectName)
    : 'ltr';

  return (
    <div data-testid="ap-platform-root" className="flex flex-col gap-5 mt-2">
      {/* Recommendation & Score-Gap Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Smart Recommended AP Mock
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs font-semibold mr-1 text-slate-600 dark:text-slate-300">
                Target AP:
              </span>
              {([3, 4, 5] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTargetScore(s)}
                  className={`w-8 h-7 rounded-lg text-xs font-bold tabular-nums cursor-pointer ${
                    targetScore === s
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {recommendation.mock.title}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {recommendation.reason}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => launchMock(recommendation.mock, 'exam')}
              data-testid="ap-launch-recommended-exam"
              className={`min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${palette.solidBgClass}`}
            >
              <Play className="w-3.5 h-3.5" />
              Exam Mode
            </button>
            <button
              type="button"
              onClick={() => launchMock(recommendation.mock, 'practice')}
              className="min-h-[38px] px-4 rounded-xl bg-slate-900/8 dark:bg-white/12 text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Practice Mode
            </button>
            <button
              type="button"
              onClick={() => setCreatorOpen(true)}
              className="min-h-[38px] px-3.5 rounded-xl bg-slate-900/8 dark:bg-white/12 text-xs font-semibold text-slate-800 dark:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Custom AP Mock
            </button>
          </div>
        </div>

        <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className={`w-4 h-4 ${palette.textAccentClass}`} />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                AP 1–5 Roadmap
              </span>
            </div>
            {latestAttempt && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300">
                Last: {latestAttempt.apScore}/5
              </span>
            )}
          </div>
          <ul className="flex flex-col gap-2 text-xs text-slate-700 dark:text-slate-300">
            {roadmapSteps.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-500" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 1,000 AP Catalog */}
      <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              1,000 AP Exam Library ({filteredMocks.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Section I MCQ + Section II FRQ Rubric Workspace · Built-in Calculator · 6 AP Categories
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOnlyBookmarked((b) => !b)}
            className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              onlyBookmarked
                ? palette.solidBgClass
                : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Saved ({bookmarkedIds.length})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <label className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump #0008 or search AP subject..."
              data-testid="ap-search-input"
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
          </label>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'ALL' | ApCategory)}
            className="min-h-[40px] px-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
          >
            <option value="ALL">All 6 AP Categories</option>
            {AP_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value as 'ALL' | StudyLanguageCode)}
            className="min-h-[40px] px-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
          >
            <option value="ALL">All Languages</option>
            {STUDY_LANGUAGE_TRACKS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.code} — {l.labelUz}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleMocks.map((mock) => {
            const cardDir = resolveApDirection(mock.languageCode, mock.subjectName);
            const isBm = bookmarkedIds.includes(mock.id);
            const done = attempts.find((a) => a.mockId === mock.id);
            return (
              <div
                key={mock.id}
                dir={cardDir}
                data-testid={`ap-mock-card-${mock.code}`}
                className="rounded-2xl bg-white/75 dark:bg-slate-900/50 border border-white/70 dark:border-white/12 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      <span className={palette.textAccentClass}>{mock.code}</span>
                      <span>·</span>
                      <span>{mock.languageCode}</span>
                      <span>·</span>
                      <span className="truncate">{mock.category}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                      {mock.subjectName}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBookmarkedIds((p) =>
                        p.includes(mock.id) ? p.filter((x) => x !== mock.id) : [...p, mock.id],
                      )
                    }
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      isBm ? 'text-amber-500 bg-amber-500/15' : 'text-slate-400'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                <div
                  dir="ltr"
                  className="flex items-center justify-between gap-2 pt-2 border-t border-slate-900/8 dark:border-white/10"
                >
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {done ? `Score: ${done.apScore}/5` : `${mock.durationMinutes}m · +${mock.xpReward} XP`}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => launchMock(mock, 'practice')}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900/8 dark:bg-white/10 text-[11px] font-bold text-slate-800 dark:text-white cursor-pointer"
                    >
                      Practice
                    </button>
                    <button
                      type="button"
                      onClick={() => launchMock(mock, 'exam')}
                      data-testid={`ap-start-exam-${mock.code}`}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${palette.solidBgClass}`}
                    >
                      Exam
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            Page {safePage} / {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[34px] px-3 rounded-lg bg-slate-900/8 dark:bg-white/10 disabled:opacity-40 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[34px] px-3 rounded-lg bg-slate-900/8 dark:bg-white/10 disabled:opacity-40 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1 cursor-pointer"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* AP Mistake Vault */}
      <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            AP Mistake Vault ({vaultMistakes.length})
          </h3>
        </div>
        {vaultMistakes.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-300">
            MCQ xatolari va FRQ rubrika bo‘shliqlari avtomatik shu yerda saqlanadi.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {vaultMistakes.slice(0, 6).map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-white/75 dark:bg-slate-900/50 border border-white/70 dark:border-white/12 p-3.5 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className={palette.textAccentClass}>
                    {m.mockCode} · {m.domain}
                  </span>
                  <span className="text-slate-500">{m.mistakeType}</span>
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2">
                  {m.question}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRetryId(retryId === m.id ? null : m.id);
                      setRetryInput('');
                      setRetryMsg(null);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-900/8 dark:bg-white/10 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Retry
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setVaultMistakes((prev) =>
                        prev.map((x) => (x.id === m.id ? { ...x, reviewed: !x.reviewed } : x)),
                      )
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      m.reviewed
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {m.reviewed ? 'Reviewed' : 'Mark Reviewed'}
                  </button>
                </div>
                {retryId === m.id && (
                  <div className="p-2 rounded-xl bg-slate-900/5 dark:bg-white/5 flex flex-col gap-1.5">
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={retryInput}
                        onChange={(e) => setRetryInput(e.target.value)}
                        placeholder="Javobni kiriting..."
                        className="flex-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/15 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const ok =
                            retryInput.trim().toLowerCase() === m.correctAnswer.trim().toLowerCase();
                          setRetryMsg(ok ? `To‘g‘ri! ${m.explanation}` : `Kutilgan: ${m.correctAnswer}`);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${palette.solidBgClass}`}
                      >
                        Check
                      </button>
                    </div>
                    {retryMsg && <p className="text-[11px]">{retryMsg}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom AP Mock Modal */}
      {creatorOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Create Custom AP Mock"
          >
            <form
              onSubmit={handleCreateCustom}
              className="w-full max-w-md rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 p-5 flex flex-col gap-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Create Custom AP Mock
                </h3>
                <button
                  type="button"
                  onClick={() => setCreatorOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-900/8 dark:bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder="Subject (e.g., AP Chemistry Equilibrium)"
                className="min-h-[42px] px-3.5 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              />
              <select
                value={customCat}
                onChange={(e) => setCustomCat(e.target.value as ApCategory)}
                className="min-h-[42px] px-3 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              >
                {AP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={customLang}
                onChange={(e) => setCustomLang(e.target.value as StudyLanguageCode)}
                className="min-h-[42px] px-3 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              >
                {STUDY_LANGUAGE_TRACKS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.labelUz}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className={`min-h-[42px] rounded-xl text-sm font-bold cursor-pointer ${palette.solidBgClass}`}
              >
                Add AP Mock
              </button>
            </form>
          </div>,
          document.body,
        )}

      {/* AP Test Runner Modal */}
      {activeMock &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/65 backdrop-blur-md p-2 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeMock.title}
            data-testid="ap-runner-modal"
          >
            <div
              dir={runnerDir}
              className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 shadow-2xl p-4 sm:p-6 flex flex-col gap-4 text-slate-900 dark:text-slate-100"
            >
              <div dir="ltr" className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/12 pb-3">
                <div>
                  <span className={`text-xs font-bold ${palette.textAccentClass}`}>
                    {activeMock.code} · {activeMock.category} · {runnerMode.toUpperCase()}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {activeMock.subjectName}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {formatMmSs(secondsLeft)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCalcOpen(true)}
                    data-testid="ap-open-calc-btn"
                    className="min-h-[34px] px-3 rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    Calculator
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMock(null)}
                    data-testid="ap-runner-close"
                    className="w-8 h-8 rounded-full bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {gradedResult ? (
                <div dir="ltr" className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-300">
                      AP Exam Score Report
                    </p>
                    <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                      AP Score: {gradedResult.apScore} / 5
                    </h4>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                      Section I MCQ: {gradedResult.mcqPercent}% · Section II FRQ: {gradedResult.frqPercent}%
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" />+{gradedResult.xpEarned} XP
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveMock(null)}
                      className={`min-h-[38px] px-4 rounded-xl text-xs font-bold cursor-pointer ${palette.solidBgClass}`}
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div dir="ltr" className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSectionTab('mcq')}
                        className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold cursor-pointer ${
                          sectionTab === 'mcq'
                            ? palette.solidBgClass
                            : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Section I: MCQ ({activeMock.mcqQuestions.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSectionTab('frq')}
                        data-testid="ap-tab-frq"
                        className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold cursor-pointer ${
                          sectionTab === 'frq'
                            ? palette.solidBgClass
                            : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Section II: FRQ &amp; Rubric
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleSubmitAp}
                      data-testid="ap-submit-btn"
                      className={`min-h-[36px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${palette.solidBgClass}`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      Submit AP Exam
                    </button>
                  </div>

                  {sectionTab === 'mcq' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {activeMock.mcqQuestions.map((q) => (
                        <div
                          key={q.id}
                          className="rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-4 flex flex-col gap-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-slate-500">
                              Q{q.number} · {q.topicTag}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setFlaggedIds((p) =>
                                  p.includes(q.id) ? p.filter((x) => x !== q.id) : [...p, q.id],
                                )
                              }
                              className={`p-1 rounded ${
                                flaggedIds.includes(q.id) ? 'text-rose-500' : 'text-slate-400'
                              }`}
                            >
                              <Flag className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                            {q.prompt}
                          </p>
                          <div className="flex flex-col gap-1.5">
                            {q.options.map((opt, oi) => (
                              <button
                                key={oi}
                                type="button"
                                onClick={() => setMcqAnswers((p) => ({ ...p, [q.id]: oi }))}
                                className={`p-2.5 rounded-xl text-start text-xs font-medium border cursor-pointer ${
                                  mcqAnswers[q.id] === oi
                                    ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-white'
                                    : 'border-slate-900/10 dark:border-white/12 bg-white/75 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                          {runnerMode === 'practice' && (
                            <div>
                              <button
                                type="button"
                                onClick={() => setShowHintId(showHintId === q.id ? null : q.id)}
                                className="text-[11px] font-bold text-amber-600 dark:text-amber-300 cursor-pointer"
                              >
                                {showHintId === q.id ? 'Hide Explanation' : 'Hint & Explanation'}
                              </button>
                              {showHintId === q.id && (
                                <p className="mt-1 text-[11px] text-slate-700 dark:text-slate-300">
                                  {q.hint} — {q.explanation}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-7 rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-4 flex flex-col gap-3">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {activeMock.frqPrompt}
                        </p>
                        <textarea
                          rows={8}
                          value={frqText}
                          onChange={(e) => setFrqText(e.target.value)}
                          placeholder="Write your FRQ derivation, claim, and justification..."
                          className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/15 text-sm text-slate-900 dark:text-white"
                        />
                        <div dir="ltr" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Words: {countTextWords(frqText)}
                        </div>
                      </div>

                      <div className="lg:col-span-5 rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-4 flex flex-col gap-3">
                        <h4 className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
                          FRQ Scoring Rubric Checklist
                        </h4>
                        <div className="flex flex-col gap-2">
                          {activeMock.frqRubric.map((r) => {
                            const checked = checkedRubricIds.includes(r.id);
                            return (
                              <label
                                key={r.id}
                                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/75 dark:bg-slate-900/50 border border-slate-900/10 dark:border-white/10 cursor-pointer text-xs"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    setCheckedRubricIds((prev) =>
                                      prev.includes(r.id)
                                        ? prev.filter((x) => x !== r.id)
                                        : [...prev, r.id],
                                    )
                                  }
                                  className="mt-0.5 accent-sky-500"
                                />
                                <span>
                                  <strong>+{r.points} pts:</strong> {r.criterion}
                                </span>
                              </label>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowModelSolution((s) => !s)}
                          className="min-h-[36px] px-3 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {showModelSolution ? 'Hide Model Solution' : 'Reveal Model Solution'}
                        </button>
                        {showModelSolution && (
                          <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/25 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                            {activeMock.frqModelSolution}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>,
          document.body,
        )}

      <ScientificCalculatorModal
        isOpen={calcOpen}
        onClose={() => setCalcOpen(false)}
        accentColor={accentColor}
        title="AP Exam Scientific Calculator"
      />
    </div>
  );
}
