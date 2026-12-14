import {
  AlertTriangle,
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flag,
  Headphones,
  Mic,
  Pause,
  PenTool,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  TrendingUp,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  IELTS_ATTEMPTS_KEY,
  IELTS_BOOKMARKS_KEY,
  IELTS_CUSTOM_MOCKS_KEY,
  INITIAL_IELTS_ATTEMPTS,
  countWords,
  filterIeltsMocks,
  formatMockCode,
  generateIeltsMockFull,
  getAllGeneratedIeltsMockSummaries,
  gradeIeltsMockAttempt,
  recommendNextIeltsMock,
  type IeltsAttemptRecord,
  type IeltsMockFull,
  type IeltsMockSummary,
  type IeltsSkillKey,
  type IeltsTrackType,
} from '../../utils/ieltsMockEngine';
import type { MistakeEntry } from '../../utils/learningHubEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';

interface IeltsCdiMockPlatformProps {
  accentColor: AccentColorId;
  currentScores: Record<IeltsSkillKey, number>;
  mistakes: readonly MistakeEntry[];
  onAddMistake: (entry: MistakeEntry) => void;
  onToggleMistakeReviewed: (id: string) => void;
  onEarnXp?: (amount: number, reason: string) => void;
  onNavigateSection: (id: SectionId) => void;
}

const PAGE_SIZE = 12;

function formatTimerHms(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function IeltsCdiMockPlatform({
  accentColor,
  currentScores,
  mistakes,
  onAddMistake,
  onToggleMistakeReviewed,
  onEarnXp,
  onNavigateSection,
}: IeltsCdiMockPlatformProps) {
  const palette = getAccentPalette(accentColor);

  const [targetBand, setTargetBand] = useState<number>(7.5);
  const [trackFilter, setTrackFilter] = useState<'ALL' | IeltsTrackType>('ALL');
  const [tierFilter, setTierFilter] = useState<'ALL' | IeltsMockSummary['targetBandTier']>('ALL');
  const [query, setQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [page, setPage] = useState(1);

  const [customMocks, setCustomMocks] = useState<IeltsMockSummary[]>(() => {
    try {
      const raw = localStorage.getItem(IELTS_CUSTOM_MOCKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as IeltsMockSummary[];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [attempts, setAttempts] = useState<IeltsAttemptRecord[]>(() => {
    try {
      const raw = localStorage.getItem(IELTS_ATTEMPTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as IeltsAttemptRecord[];
      }
    } catch {
      // ignore
    }
    return [...INITIAL_IELTS_ATTEMPTS];
  });

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(IELTS_BOOKMARKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore
    }
    return ['mock-0001', 'mock-0048'];
  });

  useEffect(() => {
    try {
      localStorage.setItem(IELTS_CUSTOM_MOCKS_KEY, JSON.stringify(customMocks));
    } catch {
      // ignore
    }
  }, [customMocks]);

  useEffect(() => {
    try {
      localStorage.setItem(IELTS_ATTEMPTS_KEY, JSON.stringify(attempts));
    } catch {
      // ignore
    }
  }, [attempts]);

  useEffect(() => {
    try {
      localStorage.setItem(IELTS_BOOKMARKS_KEY, JSON.stringify(bookmarkedIds));
    } catch {
      // ignore
    }
  }, [bookmarkedIds]);

  const allMocks = useMemo(() => {
    const generated = getAllGeneratedIeltsMockSummaries();
    return [...customMocks, ...generated];
  }, [customMocks]);

  const recommendation = useMemo(
    () =>
      recommendNextIeltsMock({
        currentScores,
        targetBand,
        allMocks,
        completedMockIds: attempts.map((a) => a.mockId),
      }),
    [currentScores, targetBand, allMocks, attempts],
  );

  const filteredMocks = useMemo(
    () =>
      filterIeltsMocks(allMocks, {
        track: trackFilter,
        tier: tierFilter,
        query,
        onlyBookmarked,
        bookmarkedIds,
      }),
    [allMocks, trackFilter, tierFilter, query, onlyBookmarked, bookmarkedIds],
  );

  const totalPages = Math.max(1, Math.ceil(filteredMocks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleMocks = useMemo(
    () => filteredMocks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredMocks, safePage],
  );

  useEffect(() => {
    setPage(1);
  }, [trackFilter, tierFilter, query, onlyBookmarked]);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  // Custom Mock Creator modal state
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const [customTrack, setCustomTrack] = useState<IeltsTrackType>('Academic');
  const [customTier, setCustomTier] = useState<IeltsMockSummary['targetBandTier']>('7.5–8.0' as never);

  useEffect(() => {
    if (customTier !== '6.0–6.5' && customTier !== '7.0–7.5' && customTier !== '8.0–9.0') {
      setCustomTier('7.0–7.5');
    }
  }, [customTier]);

  const handleCreateCustomMock = (e: FormEvent) => {
    e.preventDefault();
    const cleanTopic = customTopic.trim();
    if (!cleanTopic) return;
    const nextNumber = 1001 + customMocks.length;
    const code = formatMockCode(nextNumber);
    const created: IeltsMockSummary = {
      id: `mock-custom-${Date.now()}`,
      mockNumber: nextNumber,
      code,
      title: `Mock ${code} — ${cleanTopic}`,
      track: customTrack,
      targetBandTier: customTier,
      topic: cleanTopic,
      durationMinutes: 165,
      xpReward: 120,
      isCustom: true,
    };
    setCustomMocks((prev) => [created, ...prev]);
    setCustomTopic('');
    setIsCreatorOpen(false);
    setPage(1);
  };

  // Active CDI Runner State
  const [activeMock, setActiveMock] = useState<IeltsMockFull | null>(null);
  const [runnerMode, setRunnerMode] = useState<'exam' | 'practice'>('exam');
  const [runnerSection, setRunnerSection] = useState<IeltsSkillKey>('listening');
  const [examSecondsLeft, setExamSecondsLeft] = useState(165 * 60);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [readingNotes, setReadingNotes] = useState('');
  const [highlightedLabels, setHighlightedLabels] = useState<string[]>([]);
  const [writingTask1Text, setWritingTask1Text] = useState('');
  const [writingTask2Text, setWritingTask2Text] = useState('');
  const [listeningPartIdx, setListeningPartIdx] = useState(0);
  const [listeningSpeed, setListeningSpeed] = useState<0.8 | 1 | 1.25>(1);
  const [isListeningPlaying, setIsListeningPlaying] = useState(false);
  const [listeningElapsedSec, setListeningElapsedSec] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [speakingPhase, setSpeakingPhase] = useState<'idle' | 'prep' | 'talk'>('idle');
  const [speakingSecondsLeft, setSpeakingSecondsLeft] = useState(60);
  const [submittedResult, setSubmittedResult] = useState<IeltsAttemptRecord | null>(null);

  const stopSpeech = () => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  };

  const launchMock = (summary: IeltsMockSummary, mode: 'exam' | 'practice') => {
    stopSpeech();
    const full = generateIeltsMockFull(summary);
    setActiveMock(full);
    setRunnerMode(mode);
    setRunnerSection('listening');
    setExamSecondsLeft(summary.durationMinutes * 60);
    setAnswers({});
    setFlaggedIds([]);
    setReadingNotes('');
    setHighlightedLabels([]);
    setWritingTask1Text('');
    setWritingTask2Text('');
    setListeningPartIdx(0);
    setListeningSpeed(1);
    setIsListeningPlaying(false);
    setListeningElapsedSec(0);
    setShowTranscript(mode === 'practice');
    setSpeakingPhase('idle');
    setSpeakingSecondsLeft(full.speakingCueCard.prepSeconds);
    setSubmittedResult(null);
  };

  const closeRunner = () => {
    stopSpeech();
    setIsListeningPlaying(false);
    setSpeakingPhase('idle');
    setActiveMock(null);
  };

  // Main countdown timer while runner is open and unsubmitted
  useEffect(() => {
    if (!activeMock || submittedResult) return;
    const timer = window.setInterval(() => {
      setExamSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeMock, submittedResult]);

  // Listening visual progress simulator
  useEffect(() => {
    if (!activeMock || !isListeningPlaying) return;
    const part = activeMock.listeningParts[listeningPartIdx];
    const timer = window.setInterval(() => {
      setListeningElapsedSec((prev) => {
        if (part && prev + 1 >= part.durationSec) {
          setIsListeningPlaying(false);
          return part.durationSec;
        }
        return prev + 1;
      });
    }, Math.round(1000 / listeningSpeed));
    return () => window.clearInterval(timer);
  }, [activeMock, isListeningPlaying, listeningPartIdx, listeningSpeed]);

  // Speaking cue-card timer
  useEffect(() => {
    if (!activeMock || speakingPhase === 'idle') return;
    const timer = window.setInterval(() => {
      setSpeakingSecondsLeft((prev) => {
        if (prev <= 1) {
          if (speakingPhase === 'prep') {
            setSpeakingPhase('talk');
            return activeMock.speakingCueCard.talkSeconds;
          }
          setSpeakingPhase('idle');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeMock, speakingPhase]);

  const handleToggleListeningPlay = () => {
    if (!activeMock) return;
    const part = activeMock.listeningParts[listeningPartIdx];
    if (!part) return;

    if (isListeningPlaying) {
      stopSpeech();
      setIsListeningPlaying(false);
      return;
    }

    setIsListeningPlaying(true);
    try {
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined'
      ) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(part.transcript);
        utter.lang = 'en-GB';
        utter.rate = listeningSpeed;
        utter.onend = () => setIsListeningPlaying(false);
        utter.onerror = () => {
          // keep visual timer fallback running even if speech backend fails
        };
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // visual simulator timer runs gracefully
    }
  };

  const handleSubmitMock = () => {
    if (!activeMock || submittedResult) return;
    stopSpeech();
    setIsListeningPlaying(false);
    setSpeakingPhase('idle');

    const { attempt, mistakes: newMistakes } = gradeIeltsMockAttempt({
      mock: activeMock,
      mode: runnerMode,
      answers,
      writingTask1Text,
      writingTask2Text,
    });

    setAttempts((prev) => [attempt, ...prev]);
    newMistakes.forEach((m) => onAddMistake(m));
    onEarnXp?.(attempt.xpEarned, `IELTS ${attempt.mockCode} (${attempt.overallBand.toFixed(1)})`);
    setSubmittedResult(attempt);
  };

  const ieltsMistakes = useMemo(
    () => mistakes.filter((m) => m.subject === 'IELTS'),
    [mistakes],
  );
  const unreviewedIeltsMistakes = useMemo(
    () => ieltsMistakes.filter((m) => !m.reviewed),
    [ieltsMistakes],
  );

  // Band progression chart data (chronological order, last 8 attempts)
  const chartAttempts = useMemo(() => [...attempts].slice(0, 8).reverse(), [attempts]);
  const avgBand = useMemo(() => {
    if (attempts.length === 0) return 0;
    return attempts.reduce((sum, a) => sum + a.overallBand, 0) / attempts.length;
  }, [attempts]);

  const chartPoints = useMemo(() => {
    if (chartAttempts.length === 0) return '';
    return chartAttempts
      .map((att, idx) => {
        const x =
          chartAttempts.length === 1 ? 150 : 24 + (idx / (chartAttempts.length - 1)) * 252;
        const clampedBand = Math.max(4.5, Math.min(9.0, att.overallBand));
        const y = 92 - ((clampedBand - 4.5) / 4.5) * 72;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [chartAttempts]);

  const activeQuestionsForSection = useMemo(() => {
    if (!activeMock) return [];
    if (runnerSection === 'listening') {
      return activeMock.questions.filter((q) => q.skill === 'listening');
    }
    if (runnerSection === 'reading') {
      return activeMock.questions.filter((q) => q.skill === 'reading');
    }
    return [];
  }, [activeMock, runnerSection]);

  return (
    <div data-testid="ielts-cdi-platform" className="mt-4 flex flex-col gap-5 border-t border-slate-900/10 dark:border-white/12 pt-5">
      {/* Smart Recommended Mock Banner */}
      <div className="rounded-[24px] bg-gradient-to-br from-sky-500/14 via-indigo-500/10 to-white/60 dark:from-sky-500/18 dark:via-indigo-500/14 dark:to-white/6 border border-white/70 dark:border-white/15 p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                IELTS 1,000 Full Mock CDI Platform
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                1,000 ta to‘liq kompyuter testi · Smart tavsiya · Listening, Reading, Writing & Speaking
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Maqsad Band:
            </span>
            {[7.0, 7.5, 8.0, 8.5].map((band) => (
              <button
                key={band}
                type="button"
                onClick={() => setTargetBand(band)}
                className={`min-h-[32px] px-2.5 rounded-full text-xs font-bold tabular-nums cursor-pointer ${
                  targetBand === band
                    ? palette.solidBgClass
                    : 'bg-white/70 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                }`}
              >
                {band.toFixed(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/10 dark:border-white/12 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wide text-sky-600 dark:text-sky-300">
              Tavsiya etilgan navbatdagi test · {recommendation.mock.track} ({recommendation.mock.targetBandTier})
            </p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
              {recommendation.mock.title}
            </p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {recommendation.reason}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="ielts-launch-recommended-exam"
              onClick={() => launchMock(recommendation.mock, 'exam')}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Exam Mode</span>
            </button>
            <button
              type="button"
              data-testid="ielts-launch-recommended-practice"
              onClick={() => launchMock(recommendation.mock, 'practice')}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Practice Mode</span>
            </button>
          </div>
        </div>
      </div>

      {/* Analytics + Mistake Vault Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Band Progression Chart */}
        <div className="rounded-[22px] bg-white/58 dark:bg-white/7 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Band Progression ({attempts.length} urinish)
              </h3>
            </div>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
              O‘rtacha: {avgBand.toFixed(1)}
            </span>
          </div>

          <svg viewBox="0 0 300 105" className="w-full h-28 overflow-visible" aria-label="Band Progression Chart">
            <line x1="16" y1="20" x2="288" y2="20" stroke="currentColor" className="text-slate-900/10 dark:text-white/10" strokeDasharray="3 3" />
            <line x1="16" y1="56" x2="288" y2="56" stroke="currentColor" className="text-slate-900/10 dark:text-white/10" strokeDasharray="3 3" />
            <line x1="16" y1="92" x2="288" y2="92" stroke="currentColor" className="text-slate-900/10 dark:text-white/10" />
            {chartPoints && (
              <polyline
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={chartPoints}
              />
            )}
            {chartAttempts.map((att, idx) => {
              const x =
                chartAttempts.length === 1 ? 150 : 24 + (idx / (chartAttempts.length - 1)) * 252;
              const clampedBand = Math.max(4.5, Math.min(9.0, att.overallBand));
              const y = 92 - ((clampedBand - 4.5) / 4.5) * 72;
              return (
                <g key={att.id}>
                  <circle cx={x} cy={y} r="4.5" fill="#0ea5e9" />
                  <text
                    x={x}
                    y={y - 9}
                    textAnchor="middle"
                    className="fill-slate-700 dark:fill-slate-200 text-[9px] font-bold"
                  >
                    {att.overallBand.toFixed(1)}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
            {(['listeningBand', 'readingBand', 'writingBand', 'speakingBand'] as const).map((k) => {
              const avg =
                attempts.length > 0
                  ? attempts.reduce((s, a) => s + a[k], 0) / attempts.length
                  : 0;
              return (
                <div
                  key={k}
                  className="rounded-xl bg-white/70 dark:bg-white/6 px-2 py-1.5 border border-slate-900/8 dark:border-white/10"
                >
                  <p className="text-slate-500 dark:text-slate-400 capitalize">
                    {k.replace('Band', '')}
                  </p>
                  <p className="font-bold text-slate-900 dark:text-white tabular-nums">
                    {avg.toFixed(1)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* IELTS Mistake Vault Queue */}
        <div className="rounded-[22px] bg-white/58 dark:bg-white/7 border border-white/65 dark:border-white/14 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                IELTS Mistake Vault
              </h3>
            </div>
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-300 tabular-nums">
              {unreviewedIeltsMistakes.length} ta takrorlash
            </span>
          </div>

          {ieltsMistakes.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-300 py-4 text-center">
              Hozircha IELTS xatolari yo‘q — Exam yoki Practice Mode topshirib tahlil to‘plang.
            </p>
          ) : (
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
              {ieltsMistakes.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/10 dark:border-white/10 p-2.5 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {m.question}
                    </p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-300">
                      To‘g‘ri javob: {m.correctAnswer}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleMistakeReviewed(m.id)}
                    className={`shrink-0 min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                      m.reviewed
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-white'
                    }`}
                  >
                    {m.reviewed ? 'Takrorlandi' : 'Belgilash'}
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Practice Lab xatolar arxivi bilan sinxronlangan
            </span>
            <button
              type="button"
              onClick={() => onNavigateSection('practice-lab')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-300 cursor-pointer"
            >
              <span>Practice Lab</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* 1,000 Mock Catalog Header & Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              1,000 Mock Catalog ({filteredMocks.length} / {allMocks.length})
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Raqam (#0042), mavzu yoki daraja bo‘yicha tez qidiring va CDI interfeysda boshlang
            </p>
          </div>
          <button
            type="button"
            data-testid="ielts-create-custom-mock-btn"
            onClick={() => setIsCreatorOpen(true)}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Custom Mock yaratish</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mock #0001..#1000 yoki mavzu (masalan: #0042, Climate)..."
              data-testid="ielts-mock-search-input"
              className="w-full min-h-[40px] rounded-full bg-white/75 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 pl-10 pr-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'Academic', 'General Training'] as const).map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => setTrackFilter(tr)}
                className={`min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                  trackFilter === tr
                    ? palette.solidBgClass
                    : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                }`}
              >
                {tr === 'ALL' ? 'Barcha Track' : tr}
              </button>
            ))}

            {(['ALL', '6.0–6.5', '7.0–7.5', '8.0–9.0'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`min-h-[34px] px-2.5 rounded-full text-xs font-medium cursor-pointer ${
                  tierFilter === tier
                    ? palette.solidBgClass
                    : 'bg-slate-900/6 dark:bg-white/8 text-slate-700 dark:text-slate-200'
                }`}
              >
                {tier === 'ALL' ? 'Barcha Band' : tier}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setOnlyBookmarked((p) => !p)}
              className={`inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                onlyBookmarked
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Saqlangan ({bookmarkedIds.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Paginated Mock Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {visibleMocks.map((mock) => {
          const bookmarked = bookmarkedIds.includes(mock.id);
          const doneCount = attempts.filter((a) => a.mockId === mock.id).length;

          return (
            <article
              key={mock.id}
              data-testid={`ielts-mock-card-${mock.id}`}
              className="rounded-[20px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-3.5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="text-sky-600 dark:text-sky-300 tabular-nums">{mock.code}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600 dark:text-slate-300">{mock.track}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-emerald-600 dark:text-emerald-300 tabular-nums">
                      Band {mock.targetBandTier}
                    </span>
                  </div>
                  <h4 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                    {mock.topic}
                  </h4>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {mock.durationMinutes} min · +{mock.xpReward} XP
                    {doneCount > 0 ? ` · ✓ ${doneCount}x bajarilgan` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleBookmark(mock.id)}
                  aria-label="Mock testni saqlash"
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 cursor-pointer ${
                    bookmarked
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-600 dark:text-slate-200'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-900/8 dark:border-white/10">
                <button
                  type="button"
                  data-testid={`ielts-start-exam-${mock.id}`}
                  onClick={() => launchMock(mock, 'exam')}
                  className={`flex-1 inline-flex items-center justify-center gap-1 min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                >
                  <Play className="w-3 h-3" aria-hidden="true" />
                  <span>Exam</span>
                </button>
                <button
                  type="button"
                  data-testid={`ielts-start-practice-${mock.id}`}
                  onClick={() => launchMock(mock, 'practice')}
                  className="flex-1 inline-flex items-center justify-center gap-1 min-h-[34px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  <span>Practice</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          Sahifa {safePage} / {totalPages} ({filteredMocks.length} ta test)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-white disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Oldingi</span>
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-white disabled:opacity-40 cursor-pointer"
          >
            <span>Keyingi</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Custom Mock Creator Portal Modal */}
      {isCreatorOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Custom Mock yaratish"
          >
            <form
              onSubmit={handleCreateCustomMock}
              className="w-full max-w-md rounded-[26px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 p-5 shadow-2xl flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Yangi Custom IELTS Mock
                </h2>
                <button
                  type="button"
                  onClick={() => setIsCreatorOpen(false)}
                  aria-label="Yopish"
                  className="w-8 h-8 rounded-full bg-slate-900/8 dark:bg-white/10 flex items-center justify-center text-slate-700 dark:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <input
                type="text"
                required
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Mavzu (masalan: Quantum Computing in Healthcare)..."
                className="min-h-[42px] rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/15 dark:border-white/15 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={customTrack}
                  onChange={(e) => setCustomTrack(e.target.value as IeltsTrackType)}
                  className="min-h-[40px] rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/15 dark:border-white/15 px-3 text-sm text-slate-900 dark:text-white"
                >
                  <option value="Academic">Academic</option>
                  <option value="General Training">General Training</option>
                </select>
                <select
                  value={customTier}
                  onChange={(e) =>
                    setCustomTier(e.target.value as IeltsMockSummary['targetBandTier'])
                  }
                  className="min-h-[40px] rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/15 dark:border-white/15 px-3 text-sm text-slate-900 dark:text-white"
                >
                  <option value="6.0–6.5">6.0–6.5</option>
                  <option value="7.0–7.5">7.0–7.5</option>
                  <option value="8.0–9.0">8.0–9.0</option>
                </select>
              </div>
              <button
                type="submit"
                className={`min-h-[40px] rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                Katalogga qo‘shish
              </button>
            </form>
          </div>,
          document.body,
        )}

      {/* CDI Split-Screen Test Runner Portal Modal */}
      {activeMock &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={activeMock.title}
            data-testid="ielts-cdi-runner-modal"
          >
            <div className="w-full max-w-6xl h-[92vh] rounded-[28px] bg-slate-50 dark:bg-slate-950 border border-white/70 dark:border-white/15 shadow-2xl flex flex-col overflow-hidden">
              {/* Runner Top Bar */}
              <header className="px-4 sm:px-6 py-3 bg-white/90 dark:bg-slate-900/90 border-b border-slate-900/10 dark:border-white/12 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${palette.solidBgClass}`}>
                      {runnerMode === 'exam' ? 'CDI Exam Mode' : 'Practice Mode'}
                    </span>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                      {activeMock.code} · {activeMock.track}
                    </span>
                  </div>
                  <h2 className="mt-0.5 text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                    {activeMock.topic}
                  </h2>
                </div>

                {/* Section Switcher */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'listening', label: 'Listening', icon: Headphones },
                      { id: 'reading', label: 'Reading', icon: Eye },
                      { id: 'writing', label: 'Writing', icon: PenTool },
                      { id: 'speaking', label: 'Speaking', icon: Mic },
                    ] as const
                  ).map((sec) => {
                    const Icon = sec.icon;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        data-testid={`cdi-tab-${sec.id}`}
                        onClick={() => setRunnerSection(sec.id)}
                        className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                          runnerSection === sec.id
                            ? palette.solidBgClass
                            : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{sec.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Timer + Submit + Close */}
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/8 dark:bg-white/10 text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
                    {formatTimerHms(examSecondsLeft)}
                  </span>

                  {!submittedResult && (
                    <button
                      type="button"
                      data-testid="cdi-submit-grade-btn"
                      onClick={handleSubmitMock}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-4 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Submit & Grade</span>
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="cdi-close-btn"
                    onClick={closeRunner}
                    aria-label="Testni yopish"
                    className="w-9 h-9 rounded-full bg-slate-900/8 dark:bg-white/12 flex items-center justify-center text-slate-700 dark:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </header>

              {/* Runner Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                {submittedResult ? (
                  <div
                    data-testid="cdi-grade-summary"
                    className="max-w-2xl mx-auto rounded-[24px] bg-white dark:bg-slate-900 border border-slate-900/10 dark:border-white/12 p-6 flex flex-col gap-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Award className="w-8 h-8 text-amber-500" aria-hidden="true" />
                        <div>
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {submittedResult.mockCode} Natijasi ({submittedResult.mode})
                          </p>
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                            Overall Band {submittedResult.overallBand.toFixed(1)}
                          </h3>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold tabular-nums">
                        <Zap className="w-3.5 h-3.5" aria-hidden="true" />+{submittedResult.xpEarned} XP
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                      {[
                        { label: 'Listening', val: submittedResult.listeningBand },
                        { label: 'Reading', val: submittedResult.readingBand },
                        { label: 'Writing', val: submittedResult.writingBand },
                        { label: 'Speaking', val: submittedResult.speakingBand },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-3"
                        >
                          <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
                          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                            {item.val.toFixed(1)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      To‘g‘ri javoblar: {submittedResult.correctCount} / {submittedResult.totalQuestions}. Noto‘g‘ri savollar avtomatik ravishda IELTS Mistake Vault ro‘yxatiga qo‘shildi.
                    </p>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={closeRunner}
                        className={`min-h-[38px] px-5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                      >
                        Katalogga qaytish
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* LISTENING SECTION */}
                    {runnerSection === 'listening' && (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="rounded-[22px] bg-white dark:bg-slate-900 border border-slate-900/10 dark:border-white/12 p-4 flex flex-col gap-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Volume2 className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                CDI Audio Simulator
                              </h3>
                            </div>
                            <div className="flex items-center gap-1">
                              {([0.8, 1, 1.25] as const).map((spd) => (
                                <button
                                  key={spd}
                                  type="button"
                                  onClick={() => setListeningSpeed(spd)}
                                  className={`px-2 py-1 rounded-full text-[11px] font-bold tabular-nums cursor-pointer ${
                                    listeningSpeed === spd
                                      ? palette.solidBgClass
                                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {spd}x
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-4 gap-1.5">
                            {activeMock.listeningParts.map((part, idx) => (
                              <button
                                key={part.partNumber}
                                type="button"
                                onClick={() => {
                                  stopSpeech();
                                  setIsListeningPlaying(false);
                                  setListeningPartIdx(idx);
                                  setListeningElapsedSec(0);
                                }}
                                className={`min-h-[32px] rounded-xl text-xs font-semibold cursor-pointer ${
                                  listeningPartIdx === idx
                                    ? palette.solidBgClass
                                    : 'bg-slate-900/6 dark:bg-white/8 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                Part {part.partNumber}
                              </button>
                            ))}
                          </div>

                          {activeMock.listeningParts[listeningPartIdx] && (
                            <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-4 flex flex-col gap-3">
                              <p className="text-xs font-semibold text-slate-800 dark:text-white">
                                {activeMock.listeningParts[listeningPartIdx].title}
                              </p>
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  data-testid="cdi-listening-play-btn"
                                  onClick={handleToggleListeningPlay}
                                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                                >
                                  {isListeningPlaying ? (
                                    <>
                                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Pauza</span>
                                    </>
                                  ) : (
                                    <>
                                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Audioni ijro etish</span>
                                    </>
                                  )}
                                </button>
                                <span className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                                  {Math.floor(listeningElapsedSec / 60)}:
                                  {String(listeningElapsedSec % 60).padStart(2, '0')} /{' '}
                                  {Math.floor(
                                    activeMock.listeningParts[listeningPartIdx].durationSec / 60,
                                  )}
                                  :
                                  {String(
                                    activeMock.listeningParts[listeningPartIdx].durationSec % 60,
                                  ).padStart(2, '0')}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => setShowTranscript((p) => !p)}
                                className="self-start text-xs font-semibold underline text-sky-600 dark:text-sky-300 cursor-pointer"
                              >
                                {showTranscript ? 'Transkriptni yashirish' : 'Transkriptni ko‘rsatish'}
                              </button>

                              {showTranscript && (
                                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-950/60 p-3 rounded-xl">
                                  {activeMock.listeningParts[listeningPartIdx].transcript}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Listening Questions */}
                        <div className="flex flex-col gap-3">
                          {activeQuestionsForSection.map((q) => {
                            const picked = answers[q.id];
                            const flagged = flaggedIds.includes(q.id);
                            return (
                              <div
                                key={q.id}
                                className="rounded-[20px] bg-white dark:bg-slate-900 border border-slate-900/10 dark:border-white/12 p-4 flex flex-col gap-2.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Q{q.number}. {q.prompt}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setFlaggedIds((prev) =>
                                        prev.includes(q.id)
                                          ? prev.filter((x) => x !== q.id)
                                          : [...prev, q.id],
                                      )
                                    }
                                    aria-label="Savolni belgilash"
                                    className={`p-1.5 rounded-full cursor-pointer ${
                                      flagged
                                        ? 'bg-amber-500 text-white'
                                        : 'bg-slate-900/6 dark:bg-white/10 text-slate-500'
                                    }`}
                                  >
                                    <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                                <div className="grid grid-cols-1 gap-1.5">
                                  {q.options.map((opt, oIdx) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                      }
                                      className={`text-left px-3 py-2 rounded-xl text-xs font-medium border cursor-pointer ${
                                        picked === oIdx
                                          ? 'bg-sky-500/15 border-sky-500 text-sky-900 dark:text-sky-100 font-semibold'
                                          : 'bg-slate-900/4 dark:bg-white/5 border-transparent text-slate-700 dark:text-slate-200'
                                      }`}
                                    >
                                      {String.fromCharCode(65 + oIdx)}. {opt}
                                    </button>
                                  ))}
                                </div>
                                {runnerMode === 'practice' && picked !== undefined && (
                                  <p className="text-xs text-sky-700 dark:text-sky-300 bg-sky-500/10 rounded-xl px-3 py-2">
                                    {picked === q.correctIndex ? '✓ To‘g‘ri! ' : '✕ Izoh: '}
                                    {q.explanation}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* READING SPLIT-PANE SECTION */}
                    {runnerSection === 'reading' && (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {/* Left Passage Pane */}
                        <div className="rounded-[22px] bg-white dark:bg-slate-900 border border-slate-900/10 dark:border-white/12 p-4 sm:p-5 flex flex-col gap-3 max-h-[68vh] overflow-y-auto">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {activeMock.readingTitle}
                          </h3>
                          {activeMock.readingPassages.map((p) => {
                            const highlighted = highlightedLabels.includes(p.label);
                            return (
                              <div
                                key={p.label}
                                onClick={() =>
                                  setHighlightedLabels((prev) =>
                                    prev.includes(p.label)
                                      ? prev.filter((x) => x !== p.label)
                                      : [...prev, p.label],
                                  )
                                }
                                className={`rounded-xl p-3 text-sm leading-relaxed cursor-pointer transition-colors ${
                                  highlighted
                                    ? 'bg-amber-200/60 dark:bg-amber-500/20 text-slate-900 dark:text-amber-50'
                                    : 'bg-slate-900/4 dark:bg-white/5 text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                <span className="font-bold mr-2">[{p.label}]</span>
                                {p.text}
                              </div>
                            );
                          })}
                          <textarea
                            rows={2}
                            value={readingNotes}
                            onChange={(e) => setReadingNotes(e.target.value)}
                            placeholder="Reading bo‘yicha tezkor belgi va qaydlar (paragrafni bosib sariq bilan belgilashingiz mumkin)..."
                            className="rounded-xl bg-slate-900/5 dark:bg-white/6 border border-slate-900/10 dark:border-white/10 p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                          />
                        </div>

                        {/* Right Reading Questions & Palette */}
                        <div className="flex flex-col gap-3">
                          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-900/10 dark:border-white/12 p-3 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                              Question Palette:
                            </span>
                            {activeMock.questions.map((q) => {
                              const answered = answers[q.id] !== undefined;
                              const flagged = flaggedIds.includes(q.id);
                              return (
                                <span
                                  key={q.id}
                                  className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center tabular-nums ${
                                    flagged
                                      ? 'bg-amber-500 text-white'
                                      : answered
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {q.number}
                                </span>
                              );
                            })}
                          </div>

                          {activeQuestionsForSection.map((q) => {
                            const picked = answers[q.id];
                            const flagged = flaggedIds.includes(q.id);
                            return (
                              <div
                                key={q.id}
                                className="rounded-[20px] bg-white dark:bg-slate-900 border border-slate-900/10 dark:border-white/12 p-4 flex flex-col gap-2.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Q{q.number}. {q.prompt}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setFlaggedIds((prev) =>
                                        prev.includes(q.id)
                                          ? prev.filter((x) => x !== q.id)
                                          : [...prev, q.id],
                                      )
                                    }
                                    aria-label="Savolni belgilash"
                                    className={`p-1.5 rounded-full cursor-pointer ${
                                      flagged
                                        ? 'bg-amber-500 text-white'
                                        : 'bg-slate-900/6 dark:bg-white/10 text-slate-500'
                                    }`}
                                  >
                                    <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                                <div className="grid grid-cols-1 gap-1.5">
                                  {q.options.map((opt, oIdx) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                      }
                                      className={`text-left px-3 py-2 rounded-xl text-xs font-medium border cursor-pointer ${
                                        picked === oIdx
                                          ? 'bg-sky-500/15 border-sky-500 text-sky-900 dark:text-sky-100 font-semibold'
                                          : 'bg-slate-900/4 dark:bg-white/5 border-transparent text-slate-700 dark:text-slate-200'
                                      }`}
                                    >
                                      {String.fromCharCode(65 + oIdx)}. {opt}
                                    </button>
                                  ))}
                                </div>
                                {runnerMode === 'practice' && picked !== undefined && (
                                  <p className="text-xs text-sky-700 dark:text-sky-300 bg-sky-500/10 rounded-xl px-3 py-2">
                                    {picked === q.correctIndex ? '✓ To‘g‘ri! ' : '✕ Maslahat: '}
                                    {q.explanation}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* WRITING SECTION */}
                    {runnerSection === 'writing' && (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="rounded-[22px] bg-white dark:bg-slate-900 border border-slate-900/10 dark:border-white/12 p-4 flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                              Writing Task 1 (150+ so‘z)
                            </h3>
                            <span
                              className={`text-xs font-bold tabular-nums ${
                                countWords(writingTask1Text) >= 150
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {countWords(writingTask1Text)} words
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-900/5 dark:bg-white/6 p-3 rounded-xl">
                            {activeMock.writingTask1Prompt}
                          </p>
                          <textarea
                            rows={10}
                            value={writingTask1Text}
                            onChange={(e) => setWritingTask1Text(e.target.value)}
                            placeholder="Task 1 javobingizni shu yerga yozing..."
                            className="rounded-xl bg-slate-900/4 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/12 p-3 text-sm text-slate-900 dark:text-white focus:outline-none"
                          />
                        </div>

                        <div className="rounded-[22px] bg-white dark:bg-slate-900 border border-slate-900/10 dark:border-white/12 p-4 flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                              Writing Task 2 (250+ so‘z)
                            </h3>
                            <span
                              className={`text-xs font-bold tabular-nums ${
                                countWords(writingTask2Text) >= 250
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {countWords(writingTask2Text)} words
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-900/5 dark:bg-white/6 p-3 rounded-xl">
                            {activeMock.writingTask2Prompt}
                          </p>
                          <textarea
                            rows={10}
                            value={writingTask2Text}
                            onChange={(e) => setWritingTask2Text(e.target.value)}
                            placeholder="Task 2 esseni shu yerga yozing..."
                            className="rounded-xl bg-slate-900/4 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/12 p-3 text-sm text-slate-900 dark:text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* SPEAKING SECTION */}
                    {runnerSection === 'speaking' && (
                      <div className="max-w-2xl mx-auto rounded-[22px] bg-white dark:bg-slate-900 border border-slate-900/10 dark:border-white/12 p-5 flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            Speaking Part 2 Cue Card
                          </h3>
                          <span className="px-3 py-1 rounded-full bg-slate-900/8 dark:bg-white/10 text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                            {speakingPhase === 'idle'
                              ? 'Tayyor'
                              : `${speakingPhase === 'prep' ? 'Prep' : 'Talk'}: ${speakingSecondsLeft}s`}
                          </span>
                        </div>

                        <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-4">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {activeMock.speakingCueCard.topic}
                          </p>
                          <ul className="mt-2.5 list-disc list-inside text-xs text-slate-700 dark:text-slate-200 space-y-1">
                            {activeMock.speakingCueCard.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSpeakingPhase('prep');
                              setSpeakingSecondsLeft(activeMock.speakingCueCard.prepSeconds);
                            }}
                            className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                          >
                            1:00 Prep boshlash
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSpeakingPhase('talk');
                              setSpeakingSecondsLeft(activeMock.speakingCueCard.talkSeconds);
                            }}
                            className="min-h-[38px] px-4 rounded-full text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
                          >
                            2:00 Talk boshlash
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSpeakingPhase('idle');
                              setSpeakingSecondsLeft(activeMock.speakingCueCard.prepSeconds);
                            }}
                            className="inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-white cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Reset</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
