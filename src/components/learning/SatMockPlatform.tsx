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
  Highlighter,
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
import type { DomainMistakeRecord } from '../../utils/examMockShared';
import { formatNumberedCode } from '../../utils/examMockShared';
import type { MistakeEntry } from '../../utils/learningHubEngine';
import {
  INITIAL_SAT_ATTEMPTS,
  SAT_ATTEMPTS_KEY,
  SAT_BOOKMARKS_KEY,
  SAT_CUSTOM_MOCKS_KEY,
  SAT_DOMAINS,
  SAT_MISTAKES_KEY,
  buildSatScoreGapPlan,
  computeSatAdaptiveRouting,
  filterSatMocks,
  generateSatMockFull,
  getAllSatMocks,
  gradeSatMockAttempt,
  recommendNextSatMock,
  type SatAttemptRecord,
  type SatDomain,
  type SatMockFull,
  type SatMockSummary,
  type SatModuleId,
} from '../../utils/satMockEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import { ScientificCalculatorModal } from './ScientificCalculatorModal';

interface SatMockPlatformProps {
  accentColor: AccentColorId;
  currentRw: number;
  currentMath: number;
  onAddMistake: (entry: MistakeEntry) => void;
  onEarnXp?: (amount: number, reason: string) => void;
}

const PAGE_SIZE = 12;

function formatTimer(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function SatMockPlatform({
  accentColor,
  currentRw,
  currentMath,
  onAddMistake,
  onEarnXp,
}: SatMockPlatformProps) {
  const palette = getAccentPalette(accentColor);

  const [targetTotal, setTargetTotal] = useState<number>(1500);
  const [rangeFilter, setRangeFilter] = useState<'ALL' | SatMockSummary['targetRange']>('ALL');
  const [domainFilter, setDomainFilter] = useState<'ALL' | SatDomain>('ALL');
  const [query, setQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [page, setPage] = useState(1);

  const [customMocks, setCustomMocks] = useState<SatMockSummary[]>(() => {
    try {
      const raw = localStorage.getItem(SAT_CUSTOM_MOCKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as SatMockSummary[];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [attempts, setAttempts] = useState<SatAttemptRecord[]>(() => {
    try {
      const raw = localStorage.getItem(SAT_ATTEMPTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as SatAttemptRecord[];
      }
    } catch {
      // ignore
    }
    return [...INITIAL_SAT_ATTEMPTS];
  });

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAT_BOOKMARKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore
    }
    return ['sat-mock-0001', 'sat-mock-0042'];
  });

  const [vaultMistakes, setVaultMistakes] = useState<DomainMistakeRecord[]>(() => {
    try {
      const raw = localStorage.getItem(SAT_MISTAKES_KEY);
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
      localStorage.setItem(SAT_CUSTOM_MOCKS_KEY, JSON.stringify(customMocks));
    } catch {
      // ignore
    }
  }, [customMocks]);

  useEffect(() => {
    try {
      localStorage.setItem(SAT_ATTEMPTS_KEY, JSON.stringify(attempts));
    } catch {
      // ignore
    }
  }, [attempts]);

  useEffect(() => {
    try {
      localStorage.setItem(SAT_BOOKMARKS_KEY, JSON.stringify(bookmarkedIds));
    } catch {
      // ignore
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(SAT_MISTAKES_KEY, JSON.stringify(vaultMistakes));
    } catch {
      // ignore
    }
  }, [vaultMistakes]);

  const allMocks = useMemo(() => [...customMocks, ...getAllSatMocks()], [customMocks]);

  const weakestDomain = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of vaultMistakes) {
      if (!m.reviewed) counts[m.domain] = (counts[m.domain] ?? 0) + 1;
    }
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    return SAT_DOMAINS.find((d) => d === top);
  }, [vaultMistakes]);

  const recommendation = useMemo(
    () =>
      recommendNextSatMock({
        currentRw,
        currentMath,
        targetTotal,
        allMocks,
        completedMockIds: attempts.map((a) => a.mockId),
        weakestDomain,
      }),
    [currentRw, currentMath, targetTotal, allMocks, attempts, weakestDomain],
  );

  const gapPlan = useMemo(
    () => buildSatScoreGapPlan(currentRw, currentMath, targetTotal),
    [currentRw, currentMath, targetTotal],
  );

  const filteredMocks = useMemo(
    () =>
      filterSatMocks(allMocks, {
        range: rangeFilter,
        domain: domainFilter,
        query,
        onlyBookmarked,
        bookmarkedIds,
      }),
    [allMocks, rangeFilter, domainFilter, query, onlyBookmarked, bookmarkedIds],
  );

  const totalPages = Math.max(1, Math.ceil(filteredMocks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleMocks = useMemo(
    () => filteredMocks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredMocks, safePage],
  );

  useEffect(() => {
    setPage(1);
  }, [rangeFilter, domainFilter, query, onlyBookmarked]);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // Custom Mock Creator
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const [customRange, setCustomRange] = useState<SatMockSummary['targetRange']>('1430–1600');
  const [customRwDomain, setCustomRwDomain] = useState<SatDomain>('Craft & Structure');
  const [customMathDomain, setCustomMathDomain] = useState<SatDomain>('Algebra');

  const handleCreateCustomMock = (e: FormEvent) => {
    e.preventDefault();
    const num = 1001 + customMocks.length;
    const code = formatNumberedCode(num);
    const topic = customTopic.trim() || 'Custom Adaptive SAT Simulation';
    const created: SatMockSummary = {
      id: `sat-custom-${Date.now()}`,
      mockNumber: num,
      code,
      title: `SAT Custom ${code} — ${topic}`,
      topic,
      targetRange: customRange,
      rwFocusDomain: customRwDomain,
      mathFocusDomain: customMathDomain,
      durationMinutes: 134,
      xpReward: 140,
      isCustom: true,
    };
    setCustomMocks((prev) => [created, ...prev]);
    setCreatorOpen(false);
    setCustomTopic('');
  };

  // Runner state
  const [activeMock, setActiveMock] = useState<SatMockFull | null>(null);
  const [runnerMode, setRunnerMode] = useState<'exam' | 'practice'>('practice');
  const [activeModule, setActiveModule] = useState<SatModuleId>('rw-1');
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [sprAnswers, setSprAnswers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [notesByQuestion, setNotesByQuestion] = useState<Record<string, string>>({});
  const [highlightedPassages, setHighlightedPassages] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(32 * 60);
  const [calcOpen, setCalcOpen] = useState(false);
  const [gradedResult, setGradedResult] = useState<SatAttemptRecord | null>(null);

  // Mistake vault filter & inline retry
  const [vaultDomainFilter, setVaultDomainFilter] = useState<string>('ALL');
  const [retryMistakeId, setRetryMistakeId] = useState<string | null>(null);
  const [retryInput, setRetryInput] = useState('');
  const [retryFeedback, setRetryFeedback] = useState<string | null>(null);

  const launchMock = (summary: SatMockSummary, mode: 'exam' | 'practice') => {
    const full = generateSatMockFull(summary, false, false);
    setActiveMock(full);
    setRunnerMode(mode);
    setActiveModule('rw-1');
    setActiveQuestionIdx(0);
    setMcqAnswers({});
    setSprAnswers({});
    setFlaggedIds([]);
    setNotesByQuestion({});
    setHighlightedPassages({});
    setShowHint(false);
    setSecondsLeft(mode === 'exam' ? 32 * 60 : 45 * 60);
    setGradedResult(null);
  };

  useEffect(() => {
    if (!activeMock || gradedResult) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeMock, gradedResult]);

  // Adaptive module regeneration when switching into Module 2
  const switchModule = (modId: SatModuleId) => {
    if (!activeMock) return;
    if (modId === 'rw-2' || modId === 'math-2') {
      const rw1Qs = activeMock.questions.filter((q) => q.moduleId === 'rw-1');
      const rw1Ok = rw1Qs.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
      const m1Qs = activeMock.questions.filter((q) => q.moduleId === 'math-1');
      const m1Ok = m1Qs.filter((q) =>
        q.answerType === 'mcq'
          ? mcqAnswers[q.id] === q.correctIndex
          : (sprAnswers[q.id] ?? '').trim() === (q.expectedNumeric ?? ''),
      ).length;
      const hardRw = computeSatAdaptiveRouting(rw1Ok, rw1Qs.length) === 'Harder (Adaptive Boost)';
      const hardMath = computeSatAdaptiveRouting(m1Ok, m1Qs.length) === 'Harder (Adaptive Boost)';
      setActiveMock(generateSatMockFull(activeMock, hardMath, hardRw));
    }
    setActiveModule(modId);
    setActiveQuestionIdx(0);
    setShowHint(false);
  };

  const handleSubmitSat = () => {
    if (!activeMock) return;
    const { attempt, domainMistakes, globalMistakes } = gradeSatMockAttempt({
      mock: activeMock,
      mode: runnerMode,
      mcqAnswers,
      sprAnswers,
    });
    setAttempts((prev) => [attempt, ...prev]);
    setGradedResult(attempt);
    if (domainMistakes.length > 0) {
      setVaultMistakes((prev) => [...domainMistakes, ...prev]);
      for (const gm of globalMistakes) onAddMistake(gm);
    }
    onEarnXp?.(attempt.xpEarned, `Digital SAT ${attempt.mockCode} (${attempt.totalScore}/1600)`);
  };

  const filteredVaultMistakes = useMemo(() => {
    if (vaultDomainFilter === 'ALL') return vaultMistakes;
    return vaultMistakes.filter((m) => m.domain === vaultDomainFilter);
  }, [vaultMistakes, vaultDomainFilter]);

  const moduleQuestions = activeMock
    ? activeMock.questions.filter((q) => q.moduleId === activeModule)
    : [];
  const currentQ = moduleQuestions[activeQuestionIdx] ?? moduleQuestions[0];

  const latestAttempt = attempts[0];

  return (
    <div data-testid="sat-platform-root" className="flex flex-col gap-5 mt-2">
      {/* KPI & Smart Recommendation Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Smart Recommended SAT Mock
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>Target:</span>
              {[1350, 1450, 1500, 1560].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTargetTotal(t)}
                  className={`px-2.5 py-1 rounded-lg tabular-nums cursor-pointer ${
                    targetTotal === t
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {t}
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
              data-testid="sat-launch-recommended-exam"
              className={`min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${palette.solidBgClass}`}
            >
              <Play className="w-3.5 h-3.5" />
              Start Exam Mode
            </button>
            <button
              type="button"
              onClick={() => launchMock(recommendation.mock, 'practice')}
              data-testid="sat-launch-recommended-practice"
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
              Create Custom SAT Mock
            </button>
          </div>
        </div>

        {/* Score-Gap Roadmap + Latest Telemetry */}
        <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Score-Gap Roadmap
              </span>
            </div>
            {latestAttempt && (
              <span className="text-xs font-bold tabular-nums text-emerald-600 dark:text-emerald-300">
                Last: {latestAttempt.totalScore}/1600
              </span>
            )}
          </div>
          <ul className="flex flex-col gap-2 text-xs text-slate-700 dark:text-slate-300">
            {gapPlan.map((step, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-500" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 1,000 SAT Mock Catalog Filters */}
      <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              1,000 Digital SAT Full Mock Library ({filteredMocks.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Adaptive R&W Modules 1–2 + Math Modules 1–2 · MCQ &amp; SPR + Built-in Calculator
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
              placeholder="Jump #0042 or search topic..."
              data-testid="sat-search-input"
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </label>

          <select
            value={rangeFilter}
            onChange={(e) => setRangeFilter(e.target.value as 'ALL' | SatMockSummary['targetRange'])}
            className="min-h-[40px] px-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
          >
            <option value="ALL">All Score Tiers (400–1600)</option>
            <option value="1050–1240">Tier: 1050–1240</option>
            <option value="1250–1420">Tier: 1250–1420</option>
            <option value="1430–1600">Tier: 1430–1600</option>
          </select>

          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value as 'ALL' | SatDomain)}
            className="min-h-[40px] px-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
          >
            <option value="ALL">All 8 SAT Domains</option>
            {SAT_DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Mock Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleMocks.map((mock) => {
            const isBookmarked = bookmarkedIds.includes(mock.id);
            const done = attempts.find((a) => a.mockId === mock.id);
            return (
              <div
                key={mock.id}
                data-testid={`sat-mock-card-${mock.code}`}
                className="rounded-2xl bg-white/75 dark:bg-slate-900/50 border border-white/70 dark:border-white/12 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      <span className={palette.textAccentClass}>{mock.code}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-600 dark:text-slate-300">{mock.targetRange}</span>
                      {mock.isCustom && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300">
                          Custom
                        </span>
                      )}
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                      {mock.topic}
                    </h4>
                    <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                      {mock.rwFocusDomain} · {mock.mathFocusDomain}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(mock.id)}
                    aria-label="Bookmark SAT mock"
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      isBookmarked
                        ? 'text-amber-500 bg-amber-500/15'
                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-900/8 dark:border-white/10">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                    {done ? `Best: ${done.totalScore}/1600` : `${mock.durationMinutes}m · +${mock.xpReward} XP`}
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
                      data-testid={`sat-start-exam-${mock.code}`}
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

        {/* Pagination */}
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

      {/* SAT Mistake Vault */}
      <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              SAT Mistake Vault ({vaultMistakes.length})
            </h3>
          </div>
          <select
            value={vaultDomainFilter}
            onChange={(e) => setVaultDomainFilter(e.target.value)}
            className="min-h-[34px] px-2.5 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-800 dark:text-white"
          >
            <option value="ALL">All Domains</option>
            {SAT_DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {filteredVaultMistakes.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Xatolar bo‘sh! SAT mock yechganingizda noto‘g‘ri MCQ/SPR savollar avtomatik shu yerda saqlanadi.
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
                  <span className="text-slate-500 dark:text-slate-400">{m.mistakeType}</span>
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2">
                  {m.question}
                </p>
                <p className="text-[11px] text-rose-600 dark:text-rose-300">
                  Sizning javob: {m.chosenAnswer} · To‘g‘ri: {m.correctAnswer}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setRetryMistakeId(retryMistakeId === m.id ? null : m.id);
                      setRetryInput('');
                      setRetryFeedback(null);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-900/8 dark:bg-white/10 text-[11px] font-bold text-slate-800 dark:text-white flex items-center gap-1 cursor-pointer"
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

                {retryMistakeId === m.id && (
                  <div className="mt-1 p-2.5 rounded-xl bg-slate-900/5 dark:bg-white/5 flex flex-col gap-2">
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={retryInput}
                        onChange={(e) => setRetryInput(e.target.value)}
                        placeholder="Qayta javob yozing..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/15 text-xs text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const ok =
                            retryInput.trim().toLowerCase() === m.correctAnswer.trim().toLowerCase();
                          setRetryFeedback(
                            ok
                              ? `Barakalla! To‘g‘ri javob: ${m.correctAnswer}. ${m.explanation}`
                              : `Yaqinroq harakat qiling. To‘g‘ri: ${m.correctAnswer}. ${m.explanation}`,
                          );
                          if (ok) {
                            setVaultMistakes((prev) =>
                              prev.map((x) =>
                                x.id === m.id
                                  ? { ...x, reviewed: true, retryCount: x.retryCount + 1 }
                                  : x,
                              ),
                            );
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${palette.solidBgClass}`}
                      >
                        Check
                      </button>
                    </div>
                    {retryFeedback && (
                      <p className="text-[11px] text-slate-700 dark:text-slate-200">{retryFeedback}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom SAT Mock Creator Modal */}
      {creatorOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Create Custom SAT Mock"
          >
            <form
              onSubmit={handleCreateCustomMock}
              className="w-full max-w-md rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 p-5 flex flex-col gap-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Create Custom Digital SAT Mock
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
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Topic (e.g., Quadratic Optimization & Rhetoric)"
                className="min-h-[42px] px-3.5 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              />
              <select
                value={customRange}
                onChange={(e) => setCustomRange(e.target.value as SatMockSummary['targetRange'])}
                className="min-h-[42px] px-3 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              >
                <option value="1050–1240">1050–1240</option>
                <option value="1250–1420">1250–1420</option>
                <option value="1430–1600">1430–1600</option>
              </select>
              <select
                value={customRwDomain}
                onChange={(e) => setCustomRwDomain(e.target.value as SatDomain)}
                className="min-h-[42px] px-3 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              >
                {SAT_DOMAINS.slice(0, 4).map((d) => (
                  <option key={d} value={d}>
                    R&amp;W: {d}
                  </option>
                ))}
              </select>
              <select
                value={customMathDomain}
                onChange={(e) => setCustomMathDomain(e.target.value as SatDomain)}
                className="min-h-[42px] px-3 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              >
                {SAT_DOMAINS.slice(4).map((d) => (
                  <option key={d} value={d}>
                    Math: {d}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className={`min-h-[42px] rounded-xl text-sm font-bold cursor-pointer ${palette.solidBgClass}`}
              >
                Add to SAT Library
              </button>
            </form>
          </div>,
          document.body,
        )}

      {/* Adaptive Digital SAT Test Runner Modal */}
      {activeMock &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/65 backdrop-blur-md p-2 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeMock.title}
            data-testid="sat-runner-modal"
          >
            <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 shadow-2xl p-4 sm:p-6 flex flex-col gap-4">
              {/* Top Runner Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/12 pb-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span className={palette.textAccentClass}>{activeMock.code}</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 uppercase">
                      {runnerMode} mode
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {activeMock.topic}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-mono font-bold tabular-nums flex items-center gap-1.5 text-slate-900 dark:text-white">
                    <Clock className="w-3.5 h-3.5" />
                    {formatTimer(secondsLeft)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCalcOpen(true)}
                    data-testid="sat-open-calc-btn"
                    className="min-h-[34px] px-3 rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    Calculator
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMock(null)}
                    aria-label="Close SAT runner"
                    data-testid="sat-runner-close"
                    className="w-8 h-8 rounded-full bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {gradedResult ? (
                <div className="flex flex-col gap-4" data-testid="sat-graded-summary">
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-300">
                        Digital SAT Score Report
                      </p>
                      <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                        {gradedResult.totalScore} / 1600
                      </h4>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                        R&amp;W: {gradedResult.rwScore} ({gradedResult.rwRouting}) · Math:{' '}
                        {gradedResult.mathScore} ({gradedResult.mathRouting})
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300 text-sm font-bold flex items-center gap-1.5">
                        <Zap className="w-4 h-4" />+{gradedResult.xpEarned} XP
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveMock(null)}
                        className={`min-h-[40px] px-4 rounded-xl text-xs font-bold cursor-pointer ${palette.solidBgClass}`}
                      >
                        Back to Library
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Module Switcher */}
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'rw-1', label: 'R&W Module 1' },
                        { id: 'rw-2', label: 'R&W Module 2' },
                        { id: 'math-1', label: 'Math Module 1' },
                        { id: 'math-2', label: 'Math Module 2' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => switchModule(m.id)}
                        className={`min-h-[36px] px-3 rounded-xl text-xs font-bold cursor-pointer ${
                          activeModule === m.id
                            ? palette.solidBgClass
                            : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {/* Question Navigator & Flag */}
                  {currentQ && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      <div className="lg:col-span-7 flex flex-col gap-3 rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                            Q{currentQ.number} · {currentQ.domain} ({currentQ.answerType.toUpperCase()})
                          </span>
                          <div className="flex items-center gap-1.5">
                            {currentQ.passage && (
                              <button
                                type="button"
                                onClick={() =>
                                  setHighlightedPassages((p) => ({
                                    ...p,
                                    [currentQ.id]: !p[currentQ.id],
                                  }))
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                                  highlightedPassages[currentQ.id]
                                    ? 'bg-amber-400/30 text-amber-800 dark:text-amber-200'
                                    : 'bg-slate-900/8 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                <Highlighter className="w-3 h-3" />
                                Highlight
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setFlaggedIds((prev) =>
                                  prev.includes(currentQ.id)
                                    ? prev.filter((x) => x !== currentQ.id)
                                    : [...prev, currentQ.id],
                                )
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                                flaggedIds.includes(currentQ.id)
                                  ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                                  : 'bg-slate-900/8 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <Flag className="w-3 h-3" />
                              Flag
                            </button>
                          </div>
                        </div>

                        {currentQ.passage && (
                          <p
                            className={`p-3 rounded-xl text-xs sm:text-sm leading-relaxed ${
                              highlightedPassages[currentQ.id]
                                ? 'bg-amber-200/50 dark:bg-amber-500/20 text-slate-900 dark:text-white'
                                : 'bg-white/70 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {currentQ.passage}
                          </p>
                        )}

                        <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                          {currentQ.prompt}
                        </p>

                        <textarea
                          rows={2}
                          value={notesByQuestion[currentQ.id] ?? ''}
                          onChange={(e) =>
                            setNotesByQuestion((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                          }
                          placeholder="Scratchpad / quick notes..."
                          className="w-full p-2.5 rounded-xl bg-white/70 dark:bg-slate-900/50 border border-slate-900/10 dark:border-white/10 text-xs text-slate-800 dark:text-slate-200"
                        />
                      </div>

                      <div className="lg:col-span-5 flex flex-col gap-3 rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-4">
                        <div className="flex flex-wrap gap-1.5">
                          {moduleQuestions.map((mq, idx) => {
                            const answered =
                              mq.answerType === 'mcq'
                                ? mcqAnswers[mq.id] !== undefined
                                : Boolean((sprAnswers[mq.id] ?? '').trim());
                            const flagged = flaggedIds.includes(mq.id);
                            return (
                              <button
                                key={mq.id}
                                type="button"
                                onClick={() => {
                                  setActiveQuestionIdx(idx);
                                  setShowHint(false);
                                }}
                                className={`w-9 h-9 rounded-lg text-xs font-bold cursor-pointer ${
                                  idx === activeQuestionIdx
                                    ? palette.solidBgClass
                                    : flagged
                                      ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                                      : answered
                                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                {mq.number}
                              </button>
                            );
                          })}
                        </div>

                        {currentQ.answerType === 'mcq' && currentQ.options ? (
                          <div className="flex flex-col gap-2">
                            {currentQ.options.map((opt, oi) => {
                              const selected = mcqAnswers[currentQ.id] === oi;
                              return (
                                <button
                                  key={oi}
                                  type="button"
                                  onClick={() =>
                                    setMcqAnswers((prev) => ({ ...prev, [currentQ.id]: oi }))
                                  }
                                  className={`p-3 rounded-xl text-left text-xs sm:text-sm font-medium border cursor-pointer ${
                                    selected
                                      ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-white'
                                      : 'border-slate-900/10 dark:border-white/12 bg-white/75 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200'
                                  }`}
                                >
                                  <span className="font-bold mr-2">{String.fromCharCode(65 + oi)}.</span>
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                              Student-Produced Response (SPR Numeric / Fraction)
                            </label>
                            <input
                              type="text"
                              value={sprAnswers[currentQ.id] ?? ''}
                              onChange={(e) =>
                                setSprAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                              }
                              data-testid="sat-spr-input"
                              placeholder="Masalan: 240 yoki 3/4"
                              className="min-h-[42px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/20 font-mono text-sm text-slate-900 dark:text-white"
                            />
                          </div>
                        )}

                        {runnerMode === 'practice' && (
                          <div className="flex flex-col gap-2">
                            <button
                              type="button"
                              onClick={() => setShowHint((h) => !h)}
                              className="self-start text-xs font-bold text-amber-600 dark:text-amber-300 cursor-pointer"
                            >
                              {showHint ? 'Hide Hint & Explanation' : 'Show Hint / Explanation'}
                            </button>
                            {showHint && (
                              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-slate-800 dark:text-slate-200">
                                <p className="font-semibold">Hint: {currentQ.hint}</p>
                                <p className="mt-1">{currentQ.explanation}</p>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveQuestionIdx((i) => (i + 1) % Math.max(1, moduleQuestions.length))
                            }
                            className="min-h-[38px] px-3.5 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-white cursor-pointer"
                          >
                            Next Question
                          </button>
                          <button
                            type="button"
                            onClick={handleSubmitSat}
                            data-testid="sat-submit-btn"
                            className={`min-h-[38px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${palette.solidBgClass}`}
                          >
                            <Award className="w-3.5 h-3.5" />
                            Finish &amp; Score
                          </button>
                        </div>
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
        title="Digital SAT Graphing & Scientific Calculator"
        onInsertValue={
          currentQ?.answerType === 'spr'
            ? (val) => setSprAnswers((prev) => ({ ...prev, [currentQ.id]: val }))
            : undefined
        }
      />
    </div>
  );
}
