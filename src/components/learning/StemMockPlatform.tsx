import {
  AlertTriangle,
  Award,
  Bookmark,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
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
import { STUDY_LANGUAGE_TRACKS, type StudyLanguageCode } from '../../utils/communityExperienceEngine';
import { formatNumberedCode, isNumericAnswerMatch, type DomainMistakeRecord } from '../../utils/examMockShared';
import type { MistakeEntry } from '../../utils/learningHubEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import {
  INITIAL_MATH_ATTEMPTS,
  INITIAL_SCIENCE_ATTEMPTS,
  MATH_ATTEMPTS_KEY,
  MATH_BOOKMARKS_KEY,
  MATH_CUSTOM_MOCKS_KEY,
  MATH_DOMAINS,
  MATH_MISTAKES_KEY,
  SCIENCE_ATTEMPTS_KEY,
  SCIENCE_BOOKMARKS_KEY,
  SCIENCE_CUSTOM_MOCKS_KEY,
  SCIENCE_DISCIPLINES,
  SCIENCE_MISTAKES_KEY,
  buildStemGapRoadmap,
  filterStemMocks,
  generateStemMockFull,
  getAllStemMocks,
  gradeStemMockAttempt,
  recommendNextStemMock,
  resolveStemDirection,
  type StemAttemptRecord,
  type StemDifficulty,
  type StemMockFull,
  type StemMockSummary,
  type StemPlatformKind,
} from '../../utils/stemMockEngine';
import { ScientificCalculatorModal } from './ScientificCalculatorModal';

interface StemMockPlatformProps {
  kind: StemPlatformKind;
  accentColor: AccentColorId;
  onAddMistake: (entry: MistakeEntry) => void;
  onEarnXp?: (amount: number, reason: string) => void;
}

const PAGE_SIZE = 12;

function formatMmSs(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function StemMockPlatform({
  kind,
  accentColor,
  onAddMistake,
  onEarnXp,
}: StemMockPlatformProps) {
  const palette = getAccentPalette(accentColor);
  const label = kind === 'math' ? 'Math' : 'Science';
  const domains = kind === 'math' ? MATH_DOMAINS : SCIENCE_DISCIPLINES;

  const customKey = kind === 'math' ? MATH_CUSTOM_MOCKS_KEY : SCIENCE_CUSTOM_MOCKS_KEY;
  const attemptsKey = kind === 'math' ? MATH_ATTEMPTS_KEY : SCIENCE_ATTEMPTS_KEY;
  const bookmarksKey = kind === 'math' ? MATH_BOOKMARKS_KEY : SCIENCE_BOOKMARKS_KEY;
  const mistakesKey = kind === 'math' ? MATH_MISTAKES_KEY : SCIENCE_MISTAKES_KEY;

  const [targetPercent, setTargetPercent] = useState<number>(90);
  const [domainFilter, setDomainFilter] = useState<string>('ALL');
  const [diffFilter, setDiffFilter] = useState<'ALL' | StemDifficulty>('ALL');
  const [langFilter, setLangFilter] = useState<'ALL' | StudyLanguageCode>('ALL');
  const [query, setQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [page, setPage] = useState(1);

  const [customMocks, setCustomMocks] = useState<StemMockSummary[]>(() => {
    try {
      const raw = localStorage.getItem(customKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as StemMockSummary[];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [attempts, setAttempts] = useState<StemAttemptRecord[]>(() => {
    try {
      const raw = localStorage.getItem(attemptsKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as StemAttemptRecord[];
      }
    } catch {
      // ignore
    }
    return kind === 'math' ? [...INITIAL_MATH_ATTEMPTS] : [...INITIAL_SCIENCE_ATTEMPTS];
  });

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(bookmarksKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore
    }
    return [`${kind}-mock-0001`, `${kind}-mock-0003`];
  });

  const [vaultMistakes, setVaultMistakes] = useState<DomainMistakeRecord[]>(() => {
    try {
      const raw = localStorage.getItem(mistakesKey);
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
      localStorage.setItem(customKey, JSON.stringify(customMocks));
    } catch {
      // ignore
    }
  }, [customKey, customMocks]);

  useEffect(() => {
    try {
      localStorage.setItem(attemptsKey, JSON.stringify(attempts));
    } catch {
      // ignore
    }
  }, [attemptsKey, attempts]);

  useEffect(() => {
    try {
      localStorage.setItem(bookmarksKey, JSON.stringify(bookmarkedIds));
    } catch {
      // ignore
    }
  }, [bookmarksKey, bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(mistakesKey, JSON.stringify(vaultMistakes));
    } catch {
      // ignore
    }
  }, [mistakesKey, vaultMistakes]);

  const allMocks = useMemo(() => [...customMocks, ...getAllStemMocks(kind)], [customMocks, kind]);
  const latestAttempt = attempts[0];
  const currentPercent = latestAttempt?.scorePercent ?? 78;

  const weakestDomain = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of vaultMistakes) {
      if (!m.reviewed) counts[m.domain] = (counts[m.domain] ?? 0) + 1;
    }
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    return top ?? domains[0];
  }, [vaultMistakes, domains]);

  const recommendation = useMemo(
    () =>
      recommendNextStemMock({
        kind,
        currentPercent,
        targetPercent,
        weakestDomain,
        allMocks,
        completedMockIds: attempts.map((a) => a.mockId),
      }),
    [kind, currentPercent, targetPercent, weakestDomain, allMocks, attempts],
  );

  const roadmapSteps = useMemo(
    () => buildStemGapRoadmap(kind, currentPercent, targetPercent, weakestDomain),
    [kind, currentPercent, targetPercent, weakestDomain],
  );

  const filteredMocks = useMemo(
    () =>
      filterStemMocks(allMocks, {
        domain: domainFilter,
        difficulty: diffFilter,
        language: langFilter,
        query,
        onlyBookmarked,
        bookmarkedIds,
      }),
    [allMocks, domainFilter, diffFilter, langFilter, query, onlyBookmarked, bookmarkedIds],
  );

  const totalPages = Math.max(1, Math.ceil(filteredMocks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleMocks = useMemo(
    () => filteredMocks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredMocks, safePage],
  );

  useEffect(() => {
    setPage(1);
  }, [domainFilter, diffFilter, langFilter, query, onlyBookmarked]);

  // Custom Mock Creator
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [customDomain, setCustomDomain] = useState<string>(domains[0]);
  const [customDiff, setCustomDiff] = useState<StemDifficulty>('Intermediate');
  const [customLang, setCustomLang] = useState<StudyLanguageCode>('EN');

  const handleCreateCustom = (e: FormEvent) => {
    e.preventDefault();
    const num = 1001 + customMocks.length;
    const code = formatNumberedCode(num);
    const created: StemMockSummary = {
      id: `${kind}-custom-${Date.now()}`,
      kind,
      mockNumber: num,
      code,
      title: `${label} Custom ${code} — ${customDomain} (${customDiff})`,
      domain: customDomain,
      difficulty: customDiff,
      languageCode: customLang,
      durationMinutes: 60,
      xpReward: customDiff === 'Advanced' ? 120 : 100,
      isCustom: true,
    };
    setCustomMocks((prev) => [created, ...prev]);
    setCreatorOpen(false);
  };

  // Runner state
  const [activeMock, setActiveMock] = useState<StemMockFull | null>(null);
  const [runnerMode, setRunnerMode] = useState<'exam' | 'practice'>('practice');
  const [activeIdx, setActiveIdx] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [numericAnswers, setNumericAnswers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [scratchpad, setScratchpad] = useState<Record<string, string>>({});
  const [showHint, setShowHint] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(40 * 60);
  const [calcOpen, setCalcOpen] = useState(false);
  const [gradedResult, setGradedResult] = useState<StemAttemptRecord | null>(null);

  // Mistake Vault Filter + Retry
  const [vaultDomainFilter, setVaultDomainFilter] = useState<string>('ALL');
  const [retryId, setRetryId] = useState<string | null>(null);
  const [retryInput, setRetryInput] = useState('');
  const [retryMsg, setRetryMsg] = useState<string | null>(null);

  const launchMock = (summary: StemMockSummary, mode: 'exam' | 'practice') => {
    const full = generateStemMockFull(summary);
    setActiveMock(full);
    setRunnerMode(mode);
    setActiveIdx(0);
    setMcqAnswers({});
    setNumericAnswers({});
    setFlaggedIds([]);
    setScratchpad({});
    setShowHint(false);
    setSecondsLeft(mode === 'exam' ? 40 * 60 : 60 * 60);
    setGradedResult(null);
  };

  useEffect(() => {
    if (!activeMock || gradedResult) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeMock, gradedResult]);

  const handleSubmit = () => {
    if (!activeMock) return;
    const { attempt, domainMistakes, globalMistakes } = gradeStemMockAttempt({
      mock: activeMock,
      mode: runnerMode,
      mcqAnswers,
      numericAnswers,
    });
    setAttempts((prev) => [attempt, ...prev]);
    setGradedResult(attempt);
    if (domainMistakes.length > 0) {
      setVaultMistakes((prev) => [...domainMistakes, ...prev]);
      for (const gm of globalMistakes) onAddMistake(gm);
    }
    onEarnXp?.(attempt.xpEarned, `${label} ${attempt.mockCode} (${attempt.scorePercent}%)`);
  };

  const filteredVaultMistakes = useMemo(() => {
    if (vaultDomainFilter === 'ALL') return vaultMistakes;
    return vaultMistakes.filter((m) => m.domain === vaultDomainFilter);
  }, [vaultMistakes, vaultDomainFilter]);

  const currentQ = activeMock?.questions[activeIdx];
  const runnerDir = activeMock
    ? resolveStemDirection(activeMock.languageCode, activeMock.domain)
    : 'ltr';

  return (
    <div data-testid={`${kind}-platform-root`} className="flex flex-col gap-5 mt-2">
      {/* Recommendation & Score-Gap Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Smart Recommended {label} Mock
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs font-semibold mr-1 text-slate-600 dark:text-slate-300">
                Target:
              </span>
              {[75, 85, 90, 95].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTargetPercent(t)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold tabular-nums cursor-pointer ${
                    targetPercent === t
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {t}%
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
              data-testid={`${kind}-launch-recommended-exam`}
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
              Custom {label} Mock
            </button>
          </div>
        </div>

        <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className={`w-4 h-4 ${palette.textAccentClass}`} />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {label} Mastery Roadmap
              </span>
            </div>
            {latestAttempt && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300">
                Last: {latestAttempt.scorePercent}%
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

      {/* 1,000 Catalog */}
      <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              1,000 {label} Assessment Catalog ({filteredMocks.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              MCQ + Typed Numeric/Formula Expressions · Scientific Calculator &amp; 7 Languages (SA RTL)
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <label className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Jump #0010 or search ${label}...`}
              data-testid={`${kind}-search-input`}
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
          </label>

          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
          >
            <option value="ALL">All {label} Domains</option>
            {domains.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value as 'ALL' | StemDifficulty)}
            className="min-h-[40px] px-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
          >
            <option value="ALL">All Difficulties</option>
            <option value="Foundation">Foundation</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value as 'ALL' | StudyLanguageCode)}
            className="min-h-[40px] px-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
          >
            <option value="ALL">All 7 Languages</option>
            {STUDY_LANGUAGE_TRACKS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.code} — {l.labelUz}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleMocks.map((mock) => {
            const cardDir = resolveStemDirection(mock.languageCode, mock.domain);
            const isBm = bookmarkedIds.includes(mock.id);
            const done = attempts.find((a) => a.mockId === mock.id);
            return (
              <div
                key={mock.id}
                dir={cardDir}
                data-testid={`${kind}-mock-card-${mock.code}`}
                className="rounded-2xl bg-white/75 dark:bg-slate-900/50 border border-white/70 dark:border-white/12 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      <span className={palette.textAccentClass}>{mock.code}</span>
                      <span>·</span>
                      <span>{mock.difficulty}</span>
                      <span>·</span>
                      <span>{mock.languageCode}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                      {mock.domain}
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
                    {done ? `Score: ${done.scorePercent}%` : `${mock.durationMinutes}m · +${mock.xpReward} XP`}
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
                      data-testid={`${kind}-start-exam-${mock.code}`}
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

      {/* Mistake Vault */}
      <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {label} Mistake Vault ({vaultMistakes.length})
            </h3>
          </div>
          <select
            value={vaultDomainFilter}
            onChange={(e) => setVaultDomainFilter(e.target.value)}
            className="min-h-[34px] px-2.5 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-800 dark:text-white"
          >
            <option value="ALL">All Domains</option>
            {domains.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {filteredVaultMistakes.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Hisoblash va nazariy xatolar {label} Mistake Vault da avtomatik jamlanadi.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredVaultMistakes.slice(0, 6).map((m) => (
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
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{m.question}</p>
                <p className="text-[11px] text-rose-600 dark:text-rose-300">
                  Sizning javob: {m.chosenAnswer} · To‘g‘ri: {m.correctAnswer}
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
                        placeholder="Qayta qiymat kiriting..."
                        className="flex-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/15 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const numericExpected = m.correctAnswer.split(' ')[0];
                          const ok =
                            isNumericAnswerMatch(retryInput, numericExpected) ||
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

      {/* Custom Creator Modal */}
      {creatorOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`Create Custom ${label} Mock`}
          >
            <form
              onSubmit={handleCreateCustom}
              className="w-full max-w-md rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 p-5 flex flex-col gap-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Create Custom {label} Mock
                </h3>
                <button
                  type="button"
                  onClick={() => setCreatorOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-900/8 dark:bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <select
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              >
                {domains.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={customDiff}
                onChange={(e) => setCustomDiff(e.target.value as StemDifficulty)}
                className="min-h-[42px] px-3 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              >
                <option value="Foundation">Foundation</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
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
                Add {label} Mock
              </button>
            </form>
          </div>,
          document.body,
        )}

      {/* Test Runner Modal */}
      {activeMock &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/65 backdrop-blur-md p-2 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeMock.title}
            data-testid={`${kind}-runner-modal`}
          >
            <div
              dir={runnerDir}
              className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 shadow-2xl p-4 sm:p-6 flex flex-col gap-4 text-slate-900 dark:text-slate-100"
            >
              <div dir="ltr" className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/12 pb-3">
                <div>
                  <span className={`text-xs font-bold ${palette.textAccentClass}`}>
                    {activeMock.code} · {activeMock.domain} · {activeMock.difficulty} · {runnerMode.toUpperCase()}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {activeMock.title}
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
                    data-testid={`${kind}-open-calc-btn`}
                    className="min-h-[34px] px-3 rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    Scientific Calc
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMock(null)}
                    data-testid={`${kind}-runner-close`}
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
                      {label} Assessment Report
                    </p>
                    <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {gradedResult.scorePercent}% ({gradedResult.scaledScore} / 1000)
                    </h4>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                      Correct: {gradedResult.correctCount} / {gradedResult.totalQuestions}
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
                currentQ && (
                  <div className="flex flex-col gap-4">
                    {/* Question Navigator Palette */}
                    <div dir="ltr" className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {activeMock.questions.map((q, idx) => {
                          const answered =
                            q.answerType === 'mcq'
                              ? mcqAnswers[q.id] !== undefined
                              : Boolean((numericAnswers[q.id] ?? '').trim());
                          const flagged = flaggedIds.includes(q.id);
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => {
                                setActiveIdx(idx);
                                setShowHint(false);
                              }}
                              className={`w-9 h-9 rounded-lg text-xs font-bold cursor-pointer ${
                                idx === activeIdx
                                  ? palette.solidBgClass
                                  : flagged
                                    ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                                    : answered
                                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {q.number}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setFlaggedIds((p) =>
                            p.includes(currentQ.id)
                              ? p.filter((x) => x !== currentQ.id)
                              : [...p, currentQ.id],
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                          flaggedIds.includes(currentQ.id)
                            ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                            : 'bg-slate-900/8 dark:bg-white/10'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        Flag
                      </button>
                    </div>

                    <div className="rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-4 flex flex-col gap-3">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {currentQ.partLabel} · {currentQ.domain}
                      </span>
                      {currentQ.formulaOrData && (
                        <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/60 font-mono text-xs sm:text-sm text-sky-700 dark:text-sky-300">
                          {currentQ.formulaOrData}
                        </div>
                      )}
                      <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                        {currentQ.prompt}
                      </p>

                      {currentQ.answerType === 'mcq' && currentQ.options ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {currentQ.options.map((opt, oi) => (
                            <button
                              key={oi}
                              type="button"
                              onClick={() => setMcqAnswers((p) => ({ ...p, [currentQ.id]: oi }))}
                              className={`p-3 rounded-xl text-start text-xs sm:text-sm font-medium border cursor-pointer ${
                                mcqAnswers[currentQ.id] === oi
                                  ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-white'
                                  : 'border-slate-900/10 dark:border-white/12 bg-white/75 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={numericAnswers[currentQ.id] ?? ''}
                            onChange={(e) =>
                              setNumericAnswers((p) => ({ ...p, [currentQ.id]: e.target.value }))
                            }
                            data-testid={`${kind}-numeric-input`}
                            placeholder="Enter exact numeric value or expression..."
                            className="flex-1 min-w-[200px] min-h-[42px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/20 font-mono text-sm text-slate-900 dark:text-white"
                          />
                          {currentQ.unitLabel && (
                            <span className="px-3 py-2 rounded-xl bg-slate-900/8 dark:bg-white/10 font-mono text-xs font-bold text-slate-800 dark:text-slate-100">
                              {currentQ.unitLabel}
                            </span>
                          )}
                        </div>
                      )}

                      <textarea
                        rows={2}
                        value={scratchpad[currentQ.id] ?? ''}
                        onChange={(e) =>
                          setScratchpad((p) => ({ ...p, [currentQ.id]: e.target.value }))
                        }
                        placeholder="Lab / Derivation Scratchpad..."
                        className="w-full p-2.5 rounded-xl bg-white/75 dark:bg-slate-900/50 border border-slate-900/10 dark:border-white/10 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400"
                      />

                      {runnerMode === 'practice' && (
                        <div>
                          <button
                            type="button"
                            onClick={() => setShowHint((h) => !h)}
                            className="text-xs font-bold text-amber-600 dark:text-amber-300 cursor-pointer"
                          >
                            {showHint ? 'Hide Hint & Steps' : 'Show Hint & Steps'}
                          </button>
                          {showHint && (
                            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                              {currentQ.hint} — {currentQ.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div dir="ltr" className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIdx((i) => (i + 1) % Math.max(1, activeMock.questions.length))
                        }
                        className="min-h-[38px] px-4 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        Next Question
                      </button>
                      <button
                        type="button"
                        onClick={handleSubmit}
                        data-testid={`${kind}-submit-btn`}
                        className={`min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${palette.solidBgClass}`}
                      >
                        <Award className="w-3.5 h-3.5" />
                        Finish &amp; Grade
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>,
          document.body,
        )}

      <ScientificCalculatorModal
        isOpen={calcOpen}
        onClose={() => setCalcOpen(false)}
        accentColor={accentColor}
        title={`${label} Scientific Calculator`}
        onInsertValue={
          currentQ?.answerType === 'numeric'
            ? (val) => setNumericAnswers((prev) => ({ ...prev, [currentQ.id]: val }))
            : undefined
        }
      />
    </div>
  );
}
