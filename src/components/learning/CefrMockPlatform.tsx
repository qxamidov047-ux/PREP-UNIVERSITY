import {
  AlertTriangle,
  Award,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Headphones,
  Highlighter,
  Lightbulb,
  Mic,
  Pause,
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
import { STUDY_LANGUAGE_TRACKS, type StudyLanguageCode } from '../../utils/communityExperienceEngine';
import {
  CEFR_ATTEMPTS_KEY,
  CEFR_BOOKMARKS_KEY,
  CEFR_CUSTOM_MOCKS_KEY,
  CEFR_LEVELS,
  CEFR_MISTAKES_KEY,
  INITIAL_CEFR_ATTEMPTS,
  buildCefrGapRoadmap,
  filterCefrMocks,
  generateCefrMockFull,
  getAllCefrMocks,
  gradeCefrMockAttempt,
  recommendNextCefrMock,
  resolveCefrDirection,
  type CefrAttemptRecord,
  type CefrLevel,
  type CefrMockFull,
  type CefrMockSummary,
  type CefrSkillKey,
} from '../../utils/cefrMockEngine';
import { countTextWords, formatNumberedCode, type DomainMistakeRecord } from '../../utils/examMockShared';
import type { MistakeEntry } from '../../utils/learningHubEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';

interface CefrMockPlatformProps {
  accentColor: AccentColorId;
  activeLevel: CefrLevel;
  onAddMistake: (entry: MistakeEntry) => void;
  onEarnXp?: (amount: number, reason: string) => void;
}

const PAGE_SIZE = 12;

function formatMmSs(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function CefrMockPlatform({
  accentColor,
  activeLevel,
  onAddMistake,
  onEarnXp,
}: CefrMockPlatformProps) {
  const palette = getAccentPalette(accentColor);

  const [targetLevel, setTargetLevel] = useState<CefrLevel>('C1');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [langFilter, setLangFilter] = useState<'ALL' | StudyLanguageCode>('ALL');
  const [query, setQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [page, setPage] = useState(1);

  const [customMocks, setCustomMocks] = useState<CefrMockSummary[]>(() => {
    try {
      const raw = localStorage.getItem(CEFR_CUSTOM_MOCKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as CefrMockSummary[];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [attempts, setAttempts] = useState<CefrAttemptRecord[]>(() => {
    try {
      const raw = localStorage.getItem(CEFR_ATTEMPTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as CefrAttemptRecord[];
      }
    } catch {
      // ignore
    }
    return [...INITIAL_CEFR_ATTEMPTS];
  });

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CEFR_BOOKMARKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore
    }
    return ['cefr-mock-0001', 'cefr-mock-0011'];
  });

  const [vaultMistakes, setVaultMistakes] = useState<DomainMistakeRecord[]>(() => {
    try {
      const raw = localStorage.getItem(CEFR_MISTAKES_KEY);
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
      localStorage.setItem(CEFR_CUSTOM_MOCKS_KEY, JSON.stringify(customMocks));
    } catch {
      // ignore
    }
  }, [customMocks]);

  useEffect(() => {
    try {
      localStorage.setItem(CEFR_ATTEMPTS_KEY, JSON.stringify(attempts));
    } catch {
      // ignore
    }
  }, [attempts]);

  useEffect(() => {
    try {
      localStorage.setItem(CEFR_BOOKMARKS_KEY, JSON.stringify(bookmarkedIds));
    } catch {
      // ignore
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CEFR_MISTAKES_KEY, JSON.stringify(vaultMistakes));
    } catch {
      // ignore
    }
  }, [vaultMistakes]);

  const allMocks = useMemo(() => [...customMocks, ...getAllCefrMocks()], [customMocks]);
  const latestSkillEstimates = attempts[0]?.skillLevels ?? {
    listening: activeLevel,
    reading: activeLevel,
    writing: 'B2' as CefrLevel,
    speaking: activeLevel,
  };

  const recommendation = useMemo(
    () =>
      recommendNextCefrMock({
        currentLevel: activeLevel,
        targetLevel,
        languageFilter: langFilter,
        skillEstimates: latestSkillEstimates,
        allMocks,
        completedMockIds: attempts.map((a) => a.mockId),
      }),
    [activeLevel, targetLevel, langFilter, latestSkillEstimates, allMocks, attempts],
  );

  const roadmapSteps = useMemo(
    () => buildCefrGapRoadmap(activeLevel, targetLevel),
    [activeLevel, targetLevel],
  );

  const filteredMocks = useMemo(
    () =>
      filterCefrMocks(allMocks, {
        level: levelFilter,
        language: langFilter,
        query,
        onlyBookmarked,
        bookmarkedIds,
      }),
    [allMocks, levelFilter, langFilter, query, onlyBookmarked, bookmarkedIds],
  );

  const totalPages = Math.max(1, Math.ceil(filteredMocks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleMocks = useMemo(
    () => filteredMocks.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredMocks, safePage],
  );

  useEffect(() => {
    setPage(1);
  }, [levelFilter, langFilter, query, onlyBookmarked]);

  // Creator modal
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const [customLevel, setCustomLevel] = useState<CefrLevel>('C1');
  const [customLang, setCustomLang] = useState<StudyLanguageCode>('EN');

  const handleCreateCustom = (e: FormEvent) => {
    e.preventDefault();
    const num = 1001 + customMocks.length;
    const code = formatNumberedCode(num);
    const topic = customTopic.trim() || 'Custom Multi-Skill CEFR Mock';
    const created: CefrMockSummary = {
      id: `cefr-custom-${Date.now()}`,
      mockNumber: num,
      code,
      title: `CEFR Custom ${code} · ${customLevel} · ${customLang} — ${topic}`,
      level: customLevel,
      languageCode: customLang,
      topic,
      durationMinutes: 140,
      xpReward: 120,
      isCustom: true,
    };
    setCustomMocks((prev) => [created, ...prev]);
    setCreatorOpen(false);
    setCustomTopic('');
  };

  // Runner state
  const [activeMock, setActiveMock] = useState<CefrMockFull | null>(null);
  const [runnerMode, setRunnerMode] = useState<'exam' | 'practice'>('practice');
  const [skillTab, setSkillTab] = useState<CefrSkillKey>('listening');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [writingText, setWritingText] = useState('');
  const [speakingCueRunning, setSpeakingCueRunning] = useState(false);
  const [speakingSec, setSpeakingSec] = useState(120);
  const [audioPlayingPart, setAudioPlayingPart] = useState<number | null>(null);
  const [audioRate, setAudioRate] = useState<0.8 | 1.0 | 1.25>(1.0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [highlightedReading, setHighlightedReading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(40 * 60);
  const [gradedResult, setGradedResult] = useState<CefrAttemptRecord | null>(null);

  // Mistake vault filter + inline retry
  const [retryId, setRetryId] = useState<string | null>(null);
  const [retryText, setRetryText] = useState('');
  const [retryNotice, setRetryNotice] = useState<string | null>(null);

  const launchMock = (summary: CefrMockSummary, mode: 'exam' | 'practice') => {
    const full = generateCefrMockFull(summary);
    setActiveMock(full);
    setRunnerMode(mode);
    setSkillTab('listening');
    setAnswers({});
    setFlaggedIds([]);
    setWritingText('');
    setSpeakingCueRunning(false);
    setSpeakingSec(full.speakingPrompt.talkSeconds);
    setAudioPlayingPart(null);
    setShowTranscript(mode === 'practice');
    setHighlightedReading(false);
    setSecondsLeft(mode === 'exam' ? 40 * 60 : 60 * 60);
    setGradedResult(null);
  };

  useEffect(() => {
    if (!activeMock || gradedResult) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
      if (speakingCueRunning) {
        setSpeakingSec((sp) => (sp > 0 ? sp - 1 : 0));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeMock, gradedResult, speakingCueRunning]);

  const togglePlayAudio = (partNum: number, text: string, lang: StudyLanguageCode) => {
    if (audioPlayingPart === partNum) {
      setAudioPlayingPart(null);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    setAudioPlayingPart(partNum);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = audioRate;
        utter.lang =
          lang === 'SA'
            ? 'ar-SA'
            : lang === 'ZH'
              ? 'zh-CN'
              : lang === 'RU'
                ? 'ru-RU'
                : lang === 'FR'
                  ? 'fr-FR'
                  : lang === 'TR'
                    ? 'tr-TR'
                    : 'en-US';
        utter.onend = () => setAudioPlayingPart(null);
        window.speechSynthesis.speak(utter);
      } catch {
        // graceful fallback
      }
    }
  };

  const handleSubmitCefr = () => {
    if (!activeMock) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const { attempt, domainMistakes, globalMistakes } = gradeCefrMockAttempt({
      mock: activeMock,
      mode: runnerMode,
      answers,
      writingText,
    });
    setAttempts((prev) => [attempt, ...prev]);
    setGradedResult(attempt);
    if (domainMistakes.length > 0) {
      setVaultMistakes((prev) => [...domainMistakes, ...prev]);
      for (const gm of globalMistakes) onAddMistake(gm);
    }
    onEarnXp?.(attempt.xpEarned, `CEFR ${attempt.mockCode} (${attempt.overallLevel})`);
  };

  const catalogDir = langFilter === 'SA' ? 'rtl' : 'ltr';
  const runnerDir = activeMock
    ? resolveCefrDirection(activeMock.languageCode, activeMock.topic)
    : 'ltr';

  return (
    <div data-testid="cefr-platform-root" className="flex flex-col gap-5 mt-2">
      {/* Recommendation & Level-Gap Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Smart Recommended CEFR Mock
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs font-semibold mr-1 text-slate-600 dark:text-slate-300">
                Target:
              </span>
              {CEFR_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setTargetLevel(lvl)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    targetLevel === lvl
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div dir={resolveCefrDirection(recommendation.mock.languageCode, recommendation.mock.topic)}>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {recommendation.mock.title}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300" dir="ltr">
              {recommendation.reason}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => launchMock(recommendation.mock, 'exam')}
              data-testid="cefr-launch-recommended-exam"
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
              Custom CEFR Mock
            </button>
          </div>
        </div>

        <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className={`w-4 h-4 ${palette.textAccentClass}`} />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                CEFR Level-Gap Plan
              </span>
            </div>
            {attempts[0] && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300">
                Last: {attempts[0].overallLevel} ({attempts[0].scorePercent}%)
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

      {/* 1,000 CEFR Mock Catalog */}
      <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              1,000 CEFR Multi-Language Mock Catalog ({filteredMocks.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              A1–C2 · Listening, Reading, Writing &amp; Speaking · All 7 Languages (SA Arabic RTL)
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

        {/* 7-Language Quick Strip */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setLangFilter('ALL')}
            className={`min-h-[34px] px-3 rounded-xl text-xs font-bold cursor-pointer ${
              langFilter === 'ALL'
                ? palette.solidBgClass
                : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
            }`}
          >
            All 7 Languages
          </button>
          {STUDY_LANGUAGE_TRACKS.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => setLangFilter(lang.code)}
              data-testid={`cefr-lang-${lang.code}`}
              className={`min-h-[34px] px-3 rounded-xl text-xs font-bold cursor-pointer ${
                langFilter === lang.code
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
              }`}
            >
              {lang.code}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump #0011 or search CEFR topic..."
              data-testid="cefr-search-input"
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
            />
          </label>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as 'ALL' | CefrLevel)}
            className="min-h-[40px] px-3 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
          >
            <option value="ALL">All CEFR Levels (A1–C2)</option>
            {CEFR_LEVELS.map((l) => (
              <option key={l} value={l}>
                Level {l}
              </option>
            ))}
          </select>
        </div>

        <div dir={catalogDir} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleMocks.map((mock) => {
            const cardDir = resolveCefrDirection(mock.languageCode, mock.topic);
            const isBm = bookmarkedIds.includes(mock.id);
            const done = attempts.find((a) => a.mockId === mock.id);
            return (
              <div
                key={mock.id}
                dir={cardDir}
                data-testid={`cefr-mock-card-${mock.code}`}
                className="rounded-2xl bg-white/75 dark:bg-slate-900/50 border border-white/70 dark:border-white/12 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      <span className={palette.textAccentClass}>{mock.code}</span>
                      <span>·</span>
                      <span>{mock.level}</span>
                      <span>·</span>
                      <span>{mock.languageCode}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                      {mock.topic}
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
                    {done ? `Result: ${done.overallLevel} (${done.scorePercent}%)` : `${mock.durationMinutes}m · +${mock.xpReward} XP`}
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
                      data-testid={`cefr-start-exam-${mock.code}`}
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

      {/* CEFR Mistake Vault */}
      <div className="rounded-[24px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/12 p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            CEFR Mistake Vault ({vaultMistakes.length})
          </h3>
        </div>
        {vaultMistakes.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Listening va Reading bo‘limidagi xatolar avtomatik shu yerda to‘planadi.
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
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{m.question}</p>
                <p className="text-[11px] text-rose-600 dark:text-rose-300">
                  Sizning javob: {m.chosenAnswer} · To‘g‘ri: {m.correctAnswer}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRetryId(retryId === m.id ? null : m.id);
                      setRetryText('');
                      setRetryNotice(null);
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
                        value={retryText}
                        onChange={(e) => setRetryText(e.target.value)}
                        placeholder="To‘g‘ri javobni yozing..."
                        className="flex-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/15 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const ok = retryText.trim().toLowerCase() === m.correctAnswer.trim().toLowerCase();
                          setRetryNotice(ok ? `To‘g‘ri! ${m.explanation}` : `Kutilgan: ${m.correctAnswer}`);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${palette.solidBgClass}`}
                      >
                        Check
                      </button>
                    </div>
                    {retryNotice && <p className="text-[11px]">{retryNotice}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom CEFR Mock Modal */}
      {creatorOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Create Custom CEFR Mock"
          >
            <form
              onSubmit={handleCreateCustom}
              className="w-full max-w-md rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 p-5 flex flex-col gap-3.5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Create Custom CEFR Mock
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
                placeholder="Topic (e.g., Academic Debate & Media)"
                className="min-h-[42px] px-3.5 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              />
              <select
                value={customLevel}
                onChange={(e) => setCustomLevel(e.target.value as CefrLevel)}
                className="min-h-[42px] px-3 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              >
                {CEFR_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    Level {l}
                  </option>
                ))}
              </select>
              <select
                value={customLang}
                onChange={(e) => setCustomLang(e.target.value as StudyLanguageCode)}
                className="min-h-[42px] px-3 rounded-xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-sm text-slate-900 dark:text-white"
              >
                {STUDY_LANGUAGE_TRACKS.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.labelUz}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className={`min-h-[42px] rounded-xl text-sm font-bold cursor-pointer ${palette.solidBgClass}`}
              >
                Add CEFR Mock
              </button>
            </form>
          </div>,
          document.body,
        )}

      {/* CEFR Runner Modal */}
      {activeMock &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/65 backdrop-blur-md p-2 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeMock.title}
            data-testid="cefr-runner-modal"
          >
            <div
              dir={runnerDir}
              className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 shadow-2xl p-4 sm:p-6 flex flex-col gap-4 text-slate-900 dark:text-slate-100"
            >
              <div dir="ltr" className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/12 pb-3">
                <div>
                  <span className={`text-xs font-bold ${palette.textAccentClass}`}>
                    {activeMock.code} · {activeMock.level} · {activeMock.languageCode} · {runnerMode.toUpperCase()}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {activeMock.topic}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {formatMmSs(secondsLeft)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveMock(null)}
                    data-testid="cefr-runner-close"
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
                      CEFR Diagnostic Report
                    </p>
                    <h4 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      Estimated Level: {gradedResult.overallLevel} ({gradedResult.scorePercent}%)
                    </h4>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                      L: {gradedResult.skillLevels.listening} · R: {gradedResult.skillLevels.reading} · W:{' '}
                      {gradedResult.skillLevels.writing} · S: {gradedResult.skillLevels.speaking}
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
                    <div className="flex flex-wrap gap-1.5">
                      {(['listening', 'reading', 'writing', 'speaking'] as const).map((sk) => (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => setSkillTab(sk)}
                          className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                            skillTab === sk
                              ? palette.solidBgClass
                              : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {sk}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleSubmitCefr}
                      data-testid="cefr-submit-btn"
                      className={`min-h-[36px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${palette.solidBgClass}`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      Submit CEFR Mock
                    </button>
                  </div>

                  {skillTab === 'listening' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-3">
                        <div dir="ltr" className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold flex items-center gap-1.5">
                            <Headphones className="w-4 h-4" />
                            Audio Simulator
                          </span>
                          <div className="flex items-center gap-1">
                            {([0.8, 1.0, 1.25] as const).map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => setAudioRate(r)}
                                className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                  audioRate === r ? palette.solidBgClass : 'bg-slate-900/8 dark:bg-white/10'
                                }`}
                              >
                                {r}x
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => setShowTranscript((t) => !t)}
                              className="px-2.5 py-1 rounded-lg bg-slate-900/8 dark:bg-white/10 text-[11px] font-semibold cursor-pointer"
                            >
                              {showTranscript ? 'Hide Transcript' : 'Transcript'}
                            </button>
                          </div>
                        </div>

                        {activeMock.listeningParts.map((part) => (
                          <div
                            key={part.partNumber}
                            className="rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-3.5 flex flex-col gap-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900 dark:text-white">
                                {part.title}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  togglePlayAudio(part.partNumber, part.transcript, activeMock.languageCode)
                                }
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer ${palette.solidBgClass}`}
                              >
                                {audioPlayingPart === part.partNumber ? (
                                  <Pause className="w-3.5 h-3.5" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5" />
                                )}
                                {audioPlayingPart === part.partNumber ? 'Stop' : 'Play'}
                              </button>
                            </div>
                            {showTranscript && (
                              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                                {part.transcript}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col gap-3">
                        {activeMock.questions
                          .filter((q) => q.skill === 'listening')
                          .map((q) => (
                            <div
                              key={q.id}
                              className="rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-3.5 flex flex-col gap-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold">
                                  Q{q.number}. {q.prompt}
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
                              <div className="grid grid-cols-1 gap-1.5">
                                {q.options.map((opt, oi) => (
                                  <button
                                    key={oi}
                                    type="button"
                                    onClick={() => setAnswers((p) => ({ ...p, [q.id]: oi }))}
                                    className={`p-2.5 rounded-xl text-start text-xs font-medium border cursor-pointer ${
                                      answers[q.id] === oi
                                        ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-white'
                                        : 'border-slate-900/10 dark:border-white/12 bg-white/75 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {skillTab === 'reading' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-4 flex flex-col gap-3">
                        <div dir="ltr" className="flex items-center justify-between">
                          <span className="text-xs font-bold">Reading Passages</span>
                          <button
                            type="button"
                            onClick={() => setHighlightedReading((h) => !h)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                              highlightedReading
                                ? 'bg-amber-400/30 text-amber-800 dark:text-amber-200'
                                : 'bg-slate-900/8 dark:bg-white/10'
                            }`}
                          >
                            <Highlighter className="w-3 h-3" />
                            Highlight Key Text
                          </button>
                        </div>
                        {activeMock.readingPassages.map((rp) => (
                          <div
                            key={rp.label}
                            className={`p-3 rounded-xl text-xs sm:text-sm leading-relaxed ${
                              highlightedReading
                                ? 'bg-amber-200/50 dark:bg-amber-500/20'
                                : 'bg-white/75 dark:bg-slate-900/50'
                            }`}
                          >
                            <strong className="mr-1.5">[{rp.label}]</strong>
                            {rp.text}
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col gap-3">
                        {activeMock.questions
                          .filter((q) => q.skill === 'reading')
                          .map((q) => (
                            <div
                              key={q.id}
                              className="rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-3.5 flex flex-col gap-2"
                            >
                              <span className="text-xs font-bold">
                                Q{q.number}. {q.prompt}
                              </span>
                              <div className="grid grid-cols-1 gap-1.5">
                                {q.options.map((opt, oi) => (
                                  <button
                                    key={oi}
                                    type="button"
                                    onClick={() => setAnswers((p) => ({ ...p, [q.id]: oi }))}
                                    className={`p-2.5 rounded-xl text-start text-xs font-medium border cursor-pointer ${
                                      answers[q.id] === oi
                                        ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-white'
                                        : 'border-slate-900/10 dark:border-white/12 bg-white/75 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {skillTab === 'writing' && (
                    <div className="rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-4 flex flex-col gap-3">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {activeMock.writingPrompt}
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-300">
                        {activeMock.writingUpgradeTip}
                      </p>
                      <textarea
                        rows={7}
                        value={writingText}
                        onChange={(e) => setWritingText(e.target.value)}
                        placeholder="Write your CEFR essay response..."
                        className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-900/15 dark:border-white/15 text-sm text-slate-900 dark:text-white"
                      />
                      <div dir="ltr" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Word Count: {countTextWords(writingText)} words
                      </div>
                    </div>
                  )}

                  {skillTab === 'speaking' && (
                    <div className="rounded-2xl bg-slate-900/4 dark:bg-white/5 border border-slate-900/8 dark:border-white/10 p-4 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold flex items-center gap-2">
                          <Mic className="w-4 h-4" />
                          {activeMock.speakingPrompt.topic}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSpeakingCueRunning((r) => !r)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${palette.solidBgClass}`}
                        >
                          {speakingCueRunning ? 'Pause' : 'Start'} Cue Timer ({formatMmSs(speakingSec)})
                        </button>
                      </div>
                      <ul className="list-disc pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 flex flex-col gap-1">
                        {activeMock.speakingPrompt.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
