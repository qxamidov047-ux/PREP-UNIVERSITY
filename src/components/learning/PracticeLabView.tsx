import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Code2,
  FlaskConical,
  History,
  Languages,
  LayoutGrid,
  MessageSquare,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Square,
  Timer,
  Trash2,
  XCircle,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import type { Locale } from '../../utils/i18n';
import {
  CODING_KATAS,
  FLASHCARDS_DECK,
  MOCK_INTERVIEW_PROMPTS,
  evaluateCodingKata,
  formatCountdownMmSs,
  type MistakeEntry,
  type PracticeMode,
  type PracticeSessionResult,
  type StudySubject,
} from '../../utils/learningHubEngine';
import {
  DRILL_DIFFICULTIES,
  DRILL_SKILL_TYPES,
  INITIAL_LANGUAGE_DRILLS,
  PRACTICE_CUSTOM_DRILLS_KEY,
  PRACTICE_DRILL_STATS_KEY,
  computeDrillAccuracy,
  filterLanguageDrills,
  recordDrillOutcome,
  resolveDrillDirection,
  type DrillDifficulty,
  type DrillSkillType,
  type LanguageDrillItem,
  type PracticeLabStats,
} from '../../utils/practiceLabPlusEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';
import { PRACTICE_QUESTIONS } from '../../utils/studyLogic';
import { XP_RATES, formatXp } from '../../utils/xpEngine';

interface PracticeLabViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  practiceCorrect: number;
  onRecordPracticeAnswer: (isCorrect: boolean) => void;
  practiceHistory: readonly PracticeSessionResult[];
  onSavePracticeSession: (result: PracticeSessionResult) => void;
  mistakes: readonly MistakeEntry[];
  onAddMistake: (entry: MistakeEntry) => void;
  onToggleMistakeReviewed: (id: string) => void;
  onEarnXp?: (amount: number, reason: string) => void;
  totalXp: number;
  xpMultiplier: number;
  onNavigateSection: (id: SectionId) => void;
}

type LabTabMode = 'language-drills' | PracticeMode;

const TIMED_TRACKS = [
  {
    id: 'sat-math',
    subject: 'SAT' as StudySubject,
    title: 'SAT Math Module 2 Sprint',
    seconds: 300,
    prompt:
      'Line k passes through (2, 5) and (6, 13). If line m is perpendicular to k and passes through (4, 1), find the y-intercept of line m.',
    checkpoints: [
      'Slope k = (13 - 5) / (6 - 2) = 2',
      'Perpendicular slope m = -1/2',
      '1 = (-1/2)(4) + b → b = 3',
    ],
  },
  {
    id: 'ielts-writing',
    subject: 'IELTS' as StudySubject,
    title: 'IELTS Writing Task 2 Outline & Intro',
    seconds: 900,
    prompt:
      'Some educators argue AI tutors will replace traditional homework. Discuss both views and give your balanced opinion in 250+ words.',
    checkpoints: [
      'Clear thesis statement with both viewpoints',
      'Academic topic sentences & linking words',
      'Concrete EdTech example + conclusion',
    ],
  },
] as const;

export function PracticeLabView({
  locale,
  accentColor,
  practiceCorrect,
  onRecordPracticeAnswer,
  practiceHistory,
  onSavePracticeSession,
  mistakes,
  onAddMistake,
  onToggleMistakeReviewed,
  onEarnXp,
  totalXp,
  xpMultiplier,
  onNavigateSection,
}: PracticeLabViewProps) {
  const palette = getAccentPalette(accentColor);
  const [mode, setMode] = useState<LabTabMode>('language-drills');

  // --- 7-LANGUAGE DRILLS STATE ---
  const [customDrills, setCustomDrills] = useState<LanguageDrillItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(PRACTICE_CUSTOM_DRILLS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as LanguageDrillItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PRACTICE_CUSTOM_DRILLS_KEY, JSON.stringify(customDrills));
    }
  }, [customDrills]);

  const [drillStats, setDrillStats] = useState<PracticeLabStats>(() => {
    if (typeof window === 'undefined') {
      return { attempted: 0, correct: 0, completedIds: [], missedIds: [] };
    }
    try {
      const raw = window.localStorage.getItem(PRACTICE_DRILL_STATS_KEY);
      if (!raw) return { attempted: 0, correct: 0, completedIds: [], missedIds: [] };
      const parsed = JSON.parse(raw) as Partial<PracticeLabStats>;
      return {
        attempted: Number(parsed.attempted) || 0,
        correct: Number(parsed.correct) || 0,
        completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
        missedIds: Array.isArray(parsed.missedIds) ? parsed.missedIds : [],
      };
    } catch {
      return { attempted: 0, correct: 0, completedIds: [], missedIds: [] };
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PRACTICE_DRILL_STATS_KEY, JSON.stringify(drillStats));
    }
  }, [drillStats]);

  const [drillLangFilter, setDrillLangFilter] = useState<'ALL' | StudyLanguageCode>('ALL');
  const [drillSkillFilter, setDrillSkillFilter] = useState<'ALL' | DrillSkillType>('ALL');
  const [drillDiffFilter, setDrillDiffFilter] = useState<'ALL' | DrillDifficulty>('ALL');
  const [drillQuery, setDrillQuery] = useState('');
  const [missedOnly, setMissedOnly] = useState(false);
  const [drillAnswers, setDrillAnswers] = useState<Record<string, number>>({});

  // Custom Drill Creator Form State
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [cLang, setCLang] = useState<StudyLanguageCode>('EN');
  const [cSkill, setCSkill] = useState<DrillSkillType>('Grammar & Sentence Check');
  const [cDiff, setCDiff] = useState<DrillDifficulty>('Intermediate');
  const [cPrompt, setCPrompt] = useState('');
  const [cPinyin, setCPinyin] = useState('');
  const [cOptA, setCOptA] = useState('');
  const [cOptB, setCOptB] = useState('');
  const [cOptC, setCOptC] = useState('');
  const [cOptD, setCOptD] = useState('');
  const [cCorrectIdx, setCCorrectIdx] = useState(0);
  const [cExplanation, setCExplanation] = useState('');
  const [cXp, setCXp] = useState(25);
  const [cError, setCError] = useState('');

  const allDrills = useMemo(
    () => [...customDrills, ...INITIAL_LANGUAGE_DRILLS],
    [customDrills],
  );

  const visibleDrills = useMemo(
    () =>
      filterLanguageDrills(allDrills, {
        language: drillLangFilter,
        skillType: drillSkillFilter,
        difficulty: drillDiffFilter,
        query: drillQuery,
        missedOnly,
        missedIds: drillStats.missedIds,
      }),
    [allDrills, drillLangFilter, drillSkillFilter, drillDiffFilter, drillQuery, missedOnly, drillStats.missedIds],
  );

  const accuracyPct = computeDrillAccuracy(drillStats);

  // 1. Classic Quiz mode state
  const [questionIdx, setQuestionIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizTotalAttempted, setQuizTotalAttempted] = useState(0);

  // 2. Timed Test state
  const [selectedTrackIdx, setSelectedTrackIdx] = useState(0);
  const [timedActive, setTimedActive] = useState(false);
  const [timedLeftSec, setTimedLeftSec] = useState<number>(TIMED_TRACKS[0].seconds);
  const [timedDraft, setTimedDraft] = useState('');
  const [timedChecked, setTimedChecked] = useState<number[]>([]);
  const [sessionSavedMsg, setSessionSavedMsg] = useState<string | null>(null);

  // 3. Flashcard state
  const [flashIdx, setFlashIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [flashKnownCount, setFlashKnownCount] = useState(0);

  // 4. Coding Kata state
  const [kataIdx, setKataIdx] = useState(0);
  const [kataCode, setKataCode] = useState<string>(CODING_KATAS[0].starterCode);
  const [kataEval, setKataEval] = useState<ReturnType<typeof evaluateCodingKata> | null>(null);
  const [showKataHint, setShowKataHint] = useState(false);

  // 5. Mock Interview & UI Experiment state
  const [interviewIdx, setInterviewIdx] = useState(0);
  const [showSampleAnswer, setShowSampleAnswer] = useState(false);
  const [uiGap, setUiGap] = useState<'gap-1' | 'gap-3' | 'gap-6'>('gap-3');
  const [uiAlign, setUiAlign] = useState<'justify-start' | 'justify-between' | 'justify-center'>('justify-between');
  const [uiSavedNotice, setUiSavedNotice] = useState(false);

  useEffect(() => {
    if (!timedActive) return;
    const id = window.setInterval(() => {
      setTimedLeftSec((prev) => {
        if (prev <= 1) {
          setTimedActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timedActive]);

  const currentTrack = TIMED_TRACKS[selectedTrackIdx] ?? TIMED_TRACKS[0];
  const currentCard = FLASHCARDS_DECK[flashIdx % FLASHCARDS_DECK.length];
  const currentKata = CODING_KATAS[kataIdx % CODING_KATAS.length];
  const currentInterview = MOCK_INTERVIEW_PROMPTS[interviewIdx % MOCK_INTERVIEW_PROMPTS.length];

  const q = PRACTICE_QUESTIONS[questionIdx % PRACTICE_QUESTIONS.length];
  const isAnswered = pickedOption !== null;
  const isCorrect = pickedOption === q.correctIndex;

  const handleAnswerDrill = (drill: LanguageDrillItem, optionIdx: number) => {
    if (drillAnswers[drill.id] !== undefined) return;
    setDrillAnswers((prev) => ({ ...prev, [drill.id]: optionIdx }));
    const ok = optionIdx === drill.correctIndex;
    setDrillStats((prev) => recordDrillOutcome(prev, drill.id, ok));
    onRecordPracticeAnswer(ok);
    if (ok) {
      onEarnXp?.(drill.xpReward, `${drill.languageCode} Drill`);
    } else {
      onAddMistake({
        id: `mis-drill-${drill.id}-${Date.now()}`,
        subject: drill.languageCode === 'EN' ? 'IELTS' : 'General',
        question: `[${drill.languageCode}] ${drill.prompt}`,
        chosenAnswer: drill.options[optionIdx],
        correctAnswer: drill.options[drill.correctIndex],
        explanation: drill.explanation,
        createdAt: new Date().toISOString().slice(0, 10),
        reviewed: false,
      });
    }
  };

  const handleCreateCustomDrill = (e: FormEvent) => {
    e.preventDefault();
    const opts = [cOptA.trim(), cOptB.trim(), cOptC.trim(), cOptD.trim()].filter(Boolean);
    if (!cPrompt.trim() || opts.length < 2) {
      setCError('Savol matni va kamida 2 ta variant kiriting.');
      return;
    }
    const safeIdx = Math.min(cCorrectIdx, opts.length - 1);
    const nextItem: LanguageDrillItem = {
      id: `dr-custom-${Date.now()}`,
      languageCode: cLang,
      skillType: cSkill,
      difficulty: cDiff,
      prompt: cPrompt.trim(),
      pinyin: cLang === 'ZH' && cPinyin.trim() ? cPinyin.trim() : undefined,
      options: opts,
      correctIndex: safeIdx,
      explanation: cExplanation.trim() || 'Shaxsiy qo‘shilgan mashq izohi.',
      xpReward: Math.max(10, Math.min(100, Number(cXp) || 25)),
      isCustom: true,
    };
    setCustomDrills((prev) => [nextItem, ...prev]);
    setCPrompt('');
    setCPinyin('');
    setCOptA('');
    setCOptB('');
    setCOptC('');
    setCOptD('');
    setCExplanation('');
    setCError('');
    setShowCustomForm(false);
  };

  const handleSaveQuizSession = () => {
    if (quizTotalAttempted === 0) return;
    const scorePercent = Math.round((quizCorrectCount / quizTotalAttempted) * 100);
    onSavePracticeSession({
      id: `pr-${Date.now()}`,
      mode: 'quiz',
      subject: 'SAT',
      title: `Quiz Sprint (${quizCorrectCount}/${quizTotalAttempted})`,
      scorePercent,
      correctCount: quizCorrectCount,
      totalCount: quizTotalAttempted,
      durationSec: quizTotalAttempted * 35,
      dateIso: new Date().toISOString().slice(0, 10),
    });
    setQuizCorrectCount(0);
    setQuizTotalAttempted(0);
    setSessionSavedMsg('Quiz natijasi saqlandi!');
  };

  const handleStartTimedSession = () => {
    setSessionSavedMsg(null);
    setTimedLeftSec(currentTrack.seconds);
    setTimedChecked([]);
    setTimedActive(true);
  };

  const handleFinishTimedSession = () => {
    setTimedActive(false);
    const elapsed = Math.max(15, currentTrack.seconds - timedLeftSec);
    const checkScore = Math.round(
      ((timedChecked.length + (timedDraft.trim().length > 20 ? 1 : 0)) /
        (currentTrack.checkpoints.length + 1)) *
        100,
    );
    const finalPct = Math.max(50, Math.min(100, checkScore));
    onSavePracticeSession({
      id: `pr-${Date.now()}`,
      mode: 'timed-test',
      subject: currentTrack.subject,
      title: currentTrack.title,
      scorePercent: finalPct,
      correctCount: timedChecked.length + 1,
      totalCount: currentTrack.checkpoints.length + 1,
      durationSec: elapsed,
      dateIso: new Date().toISOString().slice(0, 10),
    });
    onRecordPracticeAnswer(true);
    setSessionSavedMsg(`${currentTrack.title} natijasi saqlandi (${finalPct}%)`);
  };

  const handleRunKata = () => {
    const res = evaluateCodingKata(kataCode, currentKata);
    setKataEval(res);
    if (res.passed === res.total) {
      onRecordPracticeAnswer(true);
    }
  };

  const handleSaveKataResult = () => {
    const res = kataEval ?? evaluateCodingKata(kataCode, currentKata);
    setKataEval(res);
    const pct = Math.round((res.passed / res.total) * 100);
    onSavePracticeSession({
      id: `pr-${Date.now()}`,
      mode: 'coding-kata',
      subject: 'Code',
      title: currentKata.title,
      scorePercent: pct,
      correctCount: res.passed,
      totalCount: res.total,
      durationSec: 180,
      dateIso: new Date().toISOString().slice(0, 10),
    });
    setSessionSavedMsg(`Coding Kata natijasi saqlandi (${pct}%)`);
  };

  return (
    <div data-testid="section-practice-lab-content" className="animate-glass-in flex flex-col gap-5">
      {/* Header + Flow Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <FlaskConical className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Practice Lab · 7-Language Drills & Test Studio
            </h1>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => onNavigateSection('study-hub')}
              className="hover:underline cursor-pointer"
            >
              Study Hub
            </button>
            <span>→</span>
            <span className="font-semibold text-slate-900 dark:text-white">Practice Lab</span>
            <span>→</span>
            <button
              type="button"
              onClick={() => onNavigateSection('progress')}
              className="hover:underline cursor-pointer"
            >
              Progress
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateSection('progress')}
            data-testid="practice-xp-badge"
            className={`inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full text-xs font-bold tabular-nums whitespace-nowrap cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{formatXp(totalXp)} (+{XP_RATES.practiceCorrect * xpMultiplier} XP)</span>
          </button>
          <span className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
            Aniqlik: {accuracyPct}% · Score: {practiceCorrect}
          </span>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'language-drills', label: '7-Language Drills' },
            { id: 'quiz', label: 'Quiz Test' },
            { id: 'timed-test', label: 'Timed Test' },
            { id: 'flashcard', label: 'Flashcards' },
            { id: 'coding-kata', label: 'Coding Kata' },
            { id: 'interview-ui', label: 'Interview & UI Lab' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-testid={`practice-mode-${tab.id}`}
            onClick={() => {
              setMode(tab.id);
              setSessionSavedMsg(null);
            }}
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
              mode === tab.id
                ? palette.solidBgClass
                : 'bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/10 dark:hover:bg-white/16 text-slate-800 dark:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {sessionSavedMsg && (
        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
          <span>{sessionSavedMsg}</span>
          <button
            type="button"
            onClick={() => onNavigateSection('progress')}
            className="inline-flex items-center gap-1 underline cursor-pointer"
          >
            <span>Progress da ko‘rish</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* MODE 0: 7-LANGUAGE SKILL DRILLS */}
      {mode === 'language-drills' && (
        <div data-testid="practice-language-drills-panel" className="flex flex-col gap-4">
          {/* Stats Strip & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-200 tabular-nums">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Languages className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                <span>{allDrills.length} mashq · {drillStats.completedIds.length} yakunlandi</span>
              </span>
              {drillStats.missedIds.length > 0 && (
                <button
                  type="button"
                  data-testid="practice-retry-missed-toggle"
                  onClick={() => setMissedOnly((p) => !p)}
                  className={`min-h-[32px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                    missedOnly
                      ? 'bg-rose-600 text-white'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-200 border border-rose-400/30'
                  }`}
                >
                  Xatolarni qayta ishlash ({drillStats.missedIds.length})
                </button>
              )}
            </div>

            <button
              type="button"
              data-testid="practice-add-drill-toggle"
              onClick={() => setShowCustomForm((p) => !p)}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showCustomForm ? 'Formani yopish' : 'Mashq Qo‘shish'}</span>
            </button>
          </div>

          {/* Custom Drill Creator */}
          {showCustomForm && (
            <form
              onSubmit={handleCreateCustomDrill}
              data-testid="practice-custom-drill-form"
              className="rounded-[22px] bg-white/65 dark:bg-white/8 border border-white/70 dark:border-white/15 p-4 flex flex-col gap-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  value={cLang}
                  onChange={(e) => setCLang(e.target.value as StudyLanguageCode)}
                  aria-label="Til"
                  className="min-h-[40px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                >
                  {STUDY_LANGUAGE_TRACKS.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.code} — {l.labelUz}
                    </option>
                  ))}
                </select>
                <select
                  value={cSkill}
                  onChange={(e) => setCSkill(e.target.value as DrillSkillType)}
                  aria-label="Ko'nikma turi"
                  className="min-h-[40px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                >
                  {DRILL_SKILL_TYPES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select
                  value={cDiff}
                  onChange={(e) => setCDiff(e.target.value as DrillDifficulty)}
                  aria-label="Qiyinlik darajasi"
                  className="min-h-[40px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                >
                  {DRILL_DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                dir={cLang === 'SA' ? 'rtl' : 'ltr'}
                value={cPrompt}
                onChange={(e) => setCPrompt(e.target.value)}
                data-testid="custom-drill-prompt"
                placeholder="Savol yoki gap..."
                className="min-h-[40px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
              />

              {cLang === 'ZH' && (
                <input
                  type="text"
                  value={cPinyin}
                  onChange={(e) => setCPinyin(e.target.value)}
                  placeholder="Pinyin (ixtiyoriy, masalan: Nǐ hǎo)..."
                  className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={cOptA}
                  onChange={(e) => setCOptA(e.target.value)}
                  data-testid="custom-drill-opt-0"
                  placeholder="Variant A *"
                  className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={cOptB}
                  onChange={(e) => setCOptB(e.target.value)}
                  data-testid="custom-drill-opt-1"
                  placeholder="Variant B *"
                  className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={cOptC}
                  onChange={(e) => setCOptC(e.target.value)}
                  placeholder="Variant C"
                  className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={cOptD}
                  onChange={(e) => setCOptD(e.target.value)}
                  placeholder="Variant D"
                  className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={cCorrectIdx}
                  onChange={(e) => setCCorrectIdx(Number(e.target.value))}
                  aria-label="To‘g‘ri javob"
                  className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                >
                  <option value={0}>To‘g‘ri: Variant A</option>
                  <option value={1}>To‘g‘ri: Variant B</option>
                  <option value={2}>To‘g‘ri: Variant C</option>
                  <option value={3}>To‘g‘ri: Variant D</option>
                </select>
                <input
                  type="text"
                  value={cExplanation}
                  onChange={(e) => setCExplanation(e.target.value)}
                  placeholder="Qisqa izoh..."
                  className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={cXp}
                  onChange={(e) => setCXp(Number(e.target.value))}
                  aria-label="XP"
                  className="min-h-[38px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                {cError ? <p className="text-xs text-rose-500">{cError}</p> : <span />}
                <button
                  type="submit"
                  data-testid="custom-drill-submit-btn"
                  className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                >
                  Mashqni saqlash
                </button>
              </div>
            </form>
          )}

          {/* Filters: 7 Languages + Skill Type + Difficulty + Search */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                data-testid="drill-lang-ALL"
                onClick={() => setDrillLangFilter('ALL')}
                className={`min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  drillLangFilter === 'ALL'
                    ? palette.solidBgClass
                    : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-slate-200'
                }`}
              >
                All (7)
              </button>
              {STUDY_LANGUAGE_TRACKS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  data-testid={`drill-lang-${l.code}`}
                  onClick={() => setDrillLangFilter(l.code)}
                  className={`inline-flex items-center gap-1 min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    drillLangFilter === l.code
                      ? palette.solidBgClass
                      : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span>{l.flag}</span>
                  <span>{l.code}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  value={drillQuery}
                  onChange={(e) => setDrillQuery(e.target.value)}
                  placeholder="Mashq qidirish..."
                  className="w-full min-h-[38px] rounded-full bg-white/70 dark:bg-slate-900/60 border border-slate-900/12 dark:border-white/15 pl-9 pr-3 text-xs text-slate-900 dark:text-white focus:outline-none"
                />
              </div>
              <select
                value={drillSkillFilter}
                onChange={(e) => setDrillSkillFilter(e.target.value as 'ALL' | DrillSkillType)}
                aria-label="Ko'nikma filtri"
                className="min-h-[38px] rounded-full bg-white/70 dark:bg-slate-900/60 border border-slate-900/12 dark:border-white/15 px-3 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">Barcha mashq turlari</option>
                {DRILL_SKILL_TYPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={drillDiffFilter}
                onChange={(e) => setDrillDiffFilter(e.target.value as 'ALL' | DrillDifficulty)}
                aria-label="Daraja filtri"
                className="min-h-[38px] rounded-full bg-white/70 dark:bg-slate-900/60 border border-slate-900/12 dark:border-white/15 px-3 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">Barcha darajalar</option>
                {DRILL_DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Drill Cards */}
          {visibleDrills.length === 0 ? (
            <div className="rounded-[20px] bg-white/50 dark:bg-white/6 border border-white/60 dark:border-white/12 p-6 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Mos mashq topilmadi.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {visibleDrills.map((drill) => {
                const picked = drillAnswers[drill.id];
                const answered = picked !== undefined;
                const dir = resolveDrillDirection(drill);
                const langMeta = getStudyLanguageMeta(drill.languageCode);

                return (
                  <article
                    key={drill.id}
                    dir={dir}
                    data-testid={`drill-card-${drill.id}`}
                    className="rounded-[22px] bg-white/58 dark:bg-white/7 border border-white/65 dark:border-white/14 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 text-[11px]" dir="ltr">
                        <span className="font-semibold text-slate-600 dark:text-slate-300 truncate">
                          {langMeta.flag} {drill.languageCode} · {drill.skillType} · {drill.difficulty}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                            +{drill.xpReward} XP
                          </span>
                          {drill.isCustom && (
                            <button
                              type="button"
                              aria-label="Remove custom drill"
                              onClick={() => setCustomDrills((prev) => prev.filter((x) => x.id !== drill.id))}
                              className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      {drill.passageSnippet && (
                        <p className="rounded-xl bg-slate-900/5 dark:bg-white/6 p-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                          {drill.passageSnippet}
                        </p>
                      )}

                      <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                        {drill.prompt}
                      </h2>

                      {drill.pinyin && (
                        <p className="text-xs font-medium text-sky-700 dark:text-sky-300" dir="ltr">
                          Pinyin: {drill.pinyin}
                        </p>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                        {drill.options.map((opt, idx) => {
                          const right = idx === drill.correctIndex;
                          const chosen = picked === idx;
                          return (
                            <button
                              key={`${drill.id}-${idx}`}
                              type="button"
                              disabled={answered}
                              data-testid={`drill-opt-${drill.id}-${idx}`}
                              onClick={() => handleAnswerDrill(drill, idx)}
                              className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                                dir === 'rtl' ? 'text-right' : 'text-left'
                              } ${
                                !answered
                                  ? 'bg-white/70 hover:bg-white/95 dark:bg-white/8 dark:hover:bg-white/16 border-white/60 dark:border-white/14 text-slate-900 dark:text-white'
                                  : right
                                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                                    : chosen
                                      ? 'bg-rose-500/20 border-rose-400 text-rose-900 dark:text-rose-200'
                                      : 'bg-white/30 dark:bg-white/4 border-white/25 dark:border-white/8 text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              <span className="flex-1">{opt}</span>
                              {answered && right && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                              {answered && chosen && !right && <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {answered && (
                      <div className="pt-2 border-t border-slate-900/8 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed flex-1">
                          {drill.explanation}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setDrillAnswers((prev) => {
                              const next = { ...prev };
                              delete next[drill.id];
                              return next;
                            })
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-300 cursor-pointer shrink-0"
                          dir="ltr"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          <span>Qayta urinish</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODE 1: QUIZ */}
      {mode === 'quiz' && (
        <div className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              {q.subject} · Savol {questionIdx + 1}/{PRACTICE_QUESTIONS.length}
            </p>
            {quizTotalAttempted > 0 && (
              <button
                type="button"
                onClick={handleSaveQuizSession}
                className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Natijani saqlash ({quizCorrectCount}/{quizTotalAttempted})</span>
              </button>
            )}
          </div>

          <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
            {q.prompt[locale]}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {q.options.map((opt, idx) => {
              const selected = pickedOption === idx;
              const right = idx === q.correctIndex;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isAnswered}
                  data-testid={`practice-opt-${idx}`}
                  onClick={() => {
                    setPickedOption(idx);
                    const ok = idx === q.correctIndex;
                    onRecordPracticeAnswer(ok);
                    setQuizTotalAttempted((prev) => prev + 1);
                    if (ok) {
                      setQuizCorrectCount((prev) => prev + 1);
                    } else {
                      onAddMistake({
                        id: `mis-${Date.now()}`,
                        subject: q.subject.toUpperCase().includes('SAT')
                          ? 'SAT'
                          : q.subject.toUpperCase().includes('IELTS')
                            ? 'IELTS'
                            : 'Math',
                        question: q.prompt[locale],
                        chosenAnswer: opt,
                        correctAnswer: q.options[q.correctIndex],
                        explanation: q.explanation[locale],
                        createdAt: new Date().toISOString().slice(0, 10),
                        reviewed: false,
                      });
                    }
                  }}
                  className={`min-h-[44px] px-4 rounded-2xl border text-left text-sm font-medium transition-colors cursor-pointer flex items-center justify-between ${
                    !isAnswered
                      ? 'bg-white/60 hover:bg-white/85 dark:bg-white/10 dark:hover:bg-white/18 border-white/60 dark:border-white/14 text-slate-900 dark:text-white'
                      : right
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                        : selected
                          ? 'bg-rose-500/20 border-rose-400 text-rose-900 dark:text-rose-200'
                          : 'bg-white/30 dark:bg-white/5 border-white/30 dark:border-white/10 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <span>{opt}</span>
                  {isAnswered && right && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  {isAnswered && selected && !right && <XCircle className="w-4 h-4 text-rose-500" />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-900/10 dark:border-white/12">
              <p className={`text-xs sm:text-sm ${isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'}`}>
                {q.explanation[locale]} {!isCorrect ? '· Xatolar jurnaliga yozildi.' : ''}
              </p>
              <button
                type="button"
                data-testid="practice-next-btn"
                onClick={() => {
                  setPickedOption(null);
                  setQuestionIdx((prev) => (prev + 1) % PRACTICE_QUESTIONS.length);
                }}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Keyingi savol</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: TIMED TEST */}
      {mode === 'timed-test' && (
        <div data-testid="practice-timed-panel" className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {TIMED_TRACKS.map((tr, idx) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    setSelectedTrackIdx(idx);
                    setTimedActive(false);
                    setTimedLeftSec(tr.seconds);
                  }}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                    selectedTrackIdx === idx
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-white'
                  }`}
                >
                  {tr.title}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Timer className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <span
                data-testid="practice-timed-clock"
                className="text-xl font-extrabold tabular-nums text-slate-900 dark:text-white"
              >
                {formatCountdownMmSs(timedLeftSec)}
              </span>
              {!timedActive ? (
                <button
                  type="button"
                  data-testid="practice-start-session-btn"
                  onClick={handleStartTimedSession}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Start session</span>
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="practice-finish-session-btn"
                  onClick={handleFinishTimedSession}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Saqlash</span>
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900/5 dark:bg-white/6 p-4 flex flex-col gap-3">
            <p className="text-sm font-medium text-slate-900 dark:text-white">{currentTrack.prompt}</p>
            <textarea
              rows={4}
              value={timedDraft}
              onChange={(e) => setTimedDraft(e.target.value)}
              placeholder="Yechim yoki insho rejangizni shu yerga yozing..."
              className="w-full rounded-xl bg-white/75 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 p-3 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Tekshiruv nuqtalari:</p>
              {currentTrack.checkpoints.map((cp, idx) => {
                const checked = timedChecked.includes(idx);
                return (
                  <button
                    key={cp}
                    type="button"
                    onClick={() =>
                      setTimedChecked((prev) =>
                        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
                      )
                    }
                    className="flex items-center gap-2 text-left text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${checked ? 'text-emerald-500' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span>{cp}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: FLASHCARDS */}
      {mode === 'flashcard' && (
        <div className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span>
              Karta {(flashIdx % FLASHCARDS_DECK.length) + 1} / {FLASHCARDS_DECK.length} · {currentCard.subject}
            </span>
            <span className="font-semibold tabular-nums">Bilganlar: {flashKnownCount}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsFlipped((prev) => !prev)}
            className="min-h-[160px] rounded-2xl bg-white/75 dark:bg-slate-950/45 border border-white/70 dark:border-white/15 p-6 flex flex-col items-center justify-center text-center gap-2 cursor-pointer"
          >
            <span className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isFlipped ? 'Izoh va misol (bosib orqaga qaytaring)' : 'Tushuncha (bosib javobni oching)'}
            </span>
            <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {isFlipped ? currentCard.back : currentCard.front}
            </p>
            {isFlipped && (
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-lg">{currentCard.example}</p>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setIsFlipped(false);
                setFlashIdx((prev) => prev + 1);
              }}
              className="min-h-[40px] px-4 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              Qayta ko‘rish
            </button>
            <button
              type="button"
              onClick={() => {
                const nextKnown = flashKnownCount + 1;
                setFlashKnownCount(nextKnown);
                onRecordPracticeAnswer(true);
                setIsFlipped(false);
                setFlashIdx((prev) => prev + 1);
                if (nextKnown % 3 === 0) {
                  onSavePracticeSession({
                    id: `pr-${Date.now()}`,
                    mode: 'flashcard',
                    subject: currentCard.subject,
                    title: 'Flashcard Rapid Deck',
                    scorePercent: 90,
                    correctCount: nextKnown,
                    totalCount: nextKnown,
                    durationSec: 120,
                    dateIso: new Date().toISOString().slice(0, 10),
                  });
                }
              }}
              className={`min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              Bilaman (+XP)
            </button>
          </div>
        </div>
      )}

      {/* MODE 4: CODING KATA */}
      {mode === 'coding-kata' && (
        <div className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Code2 className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {currentKata.title}
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">· {currentKata.difficulty}</span>
            </div>
            <div className="flex gap-1.5">
              {CODING_KATAS.map((k, idx) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    setKataIdx(idx);
                    setKataCode(k.starterCode);
                    setKataEval(null);
                  }}
                  className={`min-h-[30px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                    kataIdx === idx
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  #{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-200">{currentKata.prompt}</p>

          <textarea
            rows={5}
            value={kataCode}
            onChange={(e) => setKataCode(e.target.value)}
            spellCheck={false}
            aria-label="Coding kata editor"
            className="w-full rounded-2xl bg-slate-950 text-emerald-300 font-mono text-xs sm:text-sm p-4 border border-white/15 focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRunKata}
              className={`min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              Testlarni ishlatish
            </button>
            <button
              type="button"
              onClick={handleSaveKataResult}
              className="min-h-[40px] px-4 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              Natijani saqlash
            </button>
            <button
              type="button"
              onClick={() => setShowKataHint((p) => !p)}
              className="text-xs font-semibold text-sky-600 dark:text-sky-300 px-2 cursor-pointer"
            >
              {showKataHint ? 'Maslahatni yopish' : 'Maslahat'}
            </button>
          </div>

          {showKataHint && (
            <p className="text-xs text-slate-600 dark:text-slate-300">Maslahat: {currentKata.hint}</p>
          )}

          {kataEval && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {kataEval.results.map((r) => (
                <div
                  key={r.label}
                  className={`rounded-xl px-3 py-2 text-xs border ${
                    r.pass
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-500/15 border-rose-400/40 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  <p className="font-semibold">{r.pass ? '✓ ' : '✗ '}{r.label}</p>
                  <p className="opacity-80">Natija: {r.actual}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE 5: MOCK INTERVIEW & UI EXPERIMENT */}
      {mode === 'interview-ui' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Mock Interview · {currentInterview.role}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowSampleAnswer(false);
                  setInterviewIdx((p) => p + 1);
                }}
                className="text-xs font-semibold text-sky-600 dark:text-sky-300 cursor-pointer"
              >
                Boshqa savol →
              </button>
            </div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">{currentInterview.question}</p>
            <ul className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-300">
              {currentInterview.checklist.map((c) => (
                <li key={c}>• {c}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setShowSampleAnswer((p) => !p)}
              className="self-start min-h-[34px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              {showSampleAnswer ? 'Namuna javobni yopish' : 'Namuna javob'}
            </button>
            {showSampleAnswer && (
              <p className="rounded-xl bg-slate-900/5 dark:bg-white/6 p-3 text-xs text-slate-700 dark:text-slate-200">
                {currentInterview.sampleAnswer}
              </p>
            )}
          </div>

          <div className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutGrid className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  UI Experiment — Flex & Spacing
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSavePracticeSession({
                    id: `pr-${Date.now()}`,
                    mode: 'interview-ui',
                    subject: 'Code',
                    title: 'UI Flex & Spacing Lab',
                    scorePercent: 95,
                    correctCount: 1,
                    totalCount: 1,
                    durationSec: 90,
                    dateIso: new Date().toISOString().slice(0, 10),
                  });
                  setUiSavedNotice(true);
                }}
                className={`min-h-[32px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                Saqlash
              </button>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {(['gap-1', 'gap-3', 'gap-6'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setUiGap(g)}
                  className={`px-2.5 py-1 rounded-full cursor-pointer ${
                    uiGap === g ? palette.solidBgClass : 'bg-slate-900/8 dark:bg-white/12'
                  }`}
                >
                  {g}
                </button>
              ))}
              {(['justify-start', 'justify-between', 'justify-center'] as const).map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => setUiAlign(j)}
                  className={`px-2.5 py-1 rounded-full cursor-pointer ${
                    uiAlign === j ? palette.solidBgClass : 'bg-slate-900/8 dark:bg-white/12'
                  }`}
                >
                  {j.replace('justify-', '')}
                </button>
              ))}
            </div>
            <div
              className={`rounded-2xl bg-slate-900/6 dark:bg-white/6 p-4 flex items-center min-h-[84px] ${uiGap} ${uiAlign}`}
            >
              {['Card A', 'Card B', 'Card C'].map((label) => (
                <div
                  key={label}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold ${palette.softBgClass} ${palette.textAccentClass}`}
                >
                  {label}
                </div>
              ))}
            </div>
            {uiSavedNotice && (
              <p className="text-xs text-emerald-600 dark:text-emerald-300">
                UI mashq natijasi Progress ga saqlandi!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Result History & Mistake Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section
          data-testid="practice-history-panel"
          className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Natija tarixi
              </h2>
            </div>
            <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {practiceHistory.length} yozuv
            </span>
          </div>

          <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
            {practiceHistory.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-white/65 dark:bg-white/8 border border-white/60 dark:border-white/12 px-3 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {item.subject} · {formatCountdownMmSs(item.durationSec)} · {item.dateIso}
                  </p>
                </div>
                <span className={`text-sm font-extrabold tabular-nums ${palette.textAccentClass}`}>
                  {item.scorePercent}%
                </span>
              </div>
            ))}
          </div>
        </section>

        <section
          data-testid="practice-mistakes-panel"
          className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Xatolar jurnali
              </h2>
            </div>
            <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {mistakes.filter((m) => !m.reviewed).length} faol
            </span>
          </div>

          <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
            {mistakes.map((m) => (
              <div
                key={m.id}
                className="rounded-xl bg-white/65 dark:bg-white/8 border border-white/60 dark:border-white/12 p-3 flex flex-col gap-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {m.subject} · {m.question}
                  </p>
                  <button
                    type="button"
                    onClick={() => onToggleMistakeReviewed(m.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                      m.reviewed
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {m.reviewed ? 'Hal qilindi' : 'Ko‘rib chiqish'}
                  </button>
                </div>
                <p className="text-[11px] text-rose-600 dark:text-rose-300">
                  Sizniki: {m.chosenAnswer} · To‘g‘ri: {m.correctAnswer}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">{m.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
