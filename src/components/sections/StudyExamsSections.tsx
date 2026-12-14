import { Atom, Calculator, GraduationCap, Languages } from 'lucide-react';
import { useState } from 'react';
import { type Locale } from '../../utils/i18n';
import type {
  ActiveRecallItem,
  MistakeEntry,
  PracticeSessionResult,
  ResourceItem,
  StudyHubMeta,
  StudySubject,
  StudyTaskItem,
} from '../../utils/learningHubEngine';
import type { BookShelfItem } from '../../utils/booksLibrary';
import type { SmartGoalItem, TimelineMilestone } from '../../utils/portfolioEngine';
import type { ActivityItem, CertificateItem } from '../../utils/showcaseEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';
import {
  calculateIeltsOverall,
  calculateSatTotal,
  getCefrBandFromIelts,
} from '../../utils/studyLogic';
import { ApMockPlatform } from '../learning/ApMockPlatform';
import { CefrMockPlatform } from '../learning/CefrMockPlatform';
import { IeltsCdiMockPlatform } from '../learning/IeltsCdiMockPlatform';
import { LanguagesCdiSectionView } from '../learning/LanguagesCdiSectionView';
import { PracticeLabView } from '../learning/PracticeLabView';
import { ResourcesHubView } from '../learning/ResourcesHubView';
import { SatMockPlatform } from '../learning/SatMockPlatform';
import { StemMockPlatform } from '../learning/StemMockPlatform';
import { StudyHubView } from '../learning/StudyHubView';

export type StudyTask = StudyTaskItem;

interface StudyExamsProps {
  sectionId:
    | 'study-hub'
    | 'practice-lab'
    | 'resources-hub'
    | 'ielts'
    | 'sat'
    | 'cefr'
    | 'languages'
    | 'ap'
    | 'math'
    | 'science';
  locale: Locale;
  accentColor: AccentColorId;
  studyTasks: readonly StudyTask[];
  onToggleStudyTask: (id: string) => void;
  onAddStudyTask: (title: string, subject?: StudySubject, sourceResourceId?: string) => void;
  onDeleteStudyTask: (id: string) => void;
  goals: readonly SmartGoalItem[];
  milestones?: readonly TimelineMilestone[];
  certificates?: readonly CertificateItem[];
  activities?: readonly ActivityItem[];
  books?: readonly BookShelfItem[];
  studyMeta: StudyHubMeta;
  onUpdateStudyMeta: (next: StudyHubMeta) => void;
  recallItems: readonly ActiveRecallItem[];
  onToggleRecallItem: (id: string) => void;
  onCompletePomodoroFocus: () => void;
  practiceCorrect: number;
  onRecordPracticeAnswer: (isCorrect: boolean) => void;
  practiceHistory: readonly PracticeSessionResult[];
  onSavePracticeSession: (result: PracticeSessionResult) => void;
  mistakes: readonly MistakeEntry[];
  onAddMistake: (entry: MistakeEntry) => void;
  onToggleMistakeReviewed: (id: string) => void;
  resources: readonly ResourceItem[];
  savedResourceIds: readonly string[];
  onToggleSaveResource: (id: string) => void;
  onAddResource: (item: ResourceItem) => void;
  onUpdateResource?: (item: ResourceItem) => void;
  onDeleteResource?: (id: string) => void;
  onEarnXp?: (amount: number, reason: string) => void;
  totalXp?: number;
  xpMultiplier?: number;
  onNavigateSection: (id: SectionId) => void;
}

export function StudyExamsSections({
  sectionId,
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
  practiceCorrect,
  onRecordPracticeAnswer,
  practiceHistory,
  onSavePracticeSession,
  mistakes,
  onAddMistake,
  onToggleMistakeReviewed,
  resources,
  savedResourceIds,
  onToggleSaveResource,
  onAddResource,
  onUpdateResource,
  onDeleteResource,
  onEarnXp,
  totalXp = 0,
  xpMultiplier = 1,
  onNavigateSection,
}: StudyExamsProps) {
  const palette = getAccentPalette(accentColor);

  // IELTS Calculator state
  const [ieltsScores, setIeltsScores] = useState({
    listening: 8.0,
    reading: 7.5,
    writing: 7.0,
    speaking: 7.5,
  });

  // SAT Estimator state
  const [satEbrw, setSatEbrw] = useState(720);
  const [satMath, setSatMath] = useState(780);

  // CEFR Active level
  const [cefrLevel, setCefrLevel] = useState<'B1' | 'B2' | 'C1' | 'C2'>('C1');

  // AP Targets
  const [apTargets, setApTargets] = useState<Record<string, number>>({
    'AP Calculus BC': 5,
    'AP Physics C': 5,
    'AP Computer Science A': 5,
    'AP Microeconomics': 4,
  });

  if (sectionId === 'study-hub') {
    return (
      <StudyHubView
        locale={locale}
        accentColor={accentColor}
        studyTasks={studyTasks}
        onToggleStudyTask={onToggleStudyTask}
        onAddStudyTask={onAddStudyTask}
        onDeleteStudyTask={onDeleteStudyTask}
        goals={goals}
        milestones={milestones}
        certificates={certificates}
        activities={activities}
        books={books}
        studyMeta={studyMeta}
        onUpdateStudyMeta={onUpdateStudyMeta}
        recallItems={recallItems}
        onToggleRecallItem={onToggleRecallItem}
        onCompletePomodoroFocus={onCompletePomodoroFocus}
        onEarnXp={onEarnXp}
        totalXp={totalXp}
        xpMultiplier={xpMultiplier}
        onNavigateSection={onNavigateSection}
      />
    );
  }

  if (sectionId === 'practice-lab') {
    return (
      <PracticeLabView
        locale={locale}
        accentColor={accentColor}
        practiceCorrect={practiceCorrect}
        onRecordPracticeAnswer={onRecordPracticeAnswer}
        practiceHistory={practiceHistory}
        onSavePracticeSession={onSavePracticeSession}
        mistakes={mistakes}
        onAddMistake={onAddMistake}
        onToggleMistakeReviewed={onToggleMistakeReviewed}
        onEarnXp={onEarnXp}
        totalXp={totalXp}
        xpMultiplier={xpMultiplier}
        onNavigateSection={onNavigateSection}
      />
    );
  }

  if (sectionId === 'resources-hub') {
    return (
      <ResourcesHubView
        accentColor={accentColor}
        resources={resources}
        savedIds={savedResourceIds}
        onToggleSave={onToggleSaveResource}
        onAddResource={onAddResource}
        onUpdateResource={onUpdateResource}
        onDeleteResource={onDeleteResource}
        onUseInStudyHub={onAddStudyTask}
        onEarnXp={onEarnXp}
        onNavigateSection={onNavigateSection}
      />
    );
  }

  if (sectionId === 'languages') {
    return <LanguagesCdiSectionView accentColor={accentColor} />;
  }

  if (sectionId === 'ielts') {
    const overall = calculateIeltsOverall(ieltsScores);
    const cefr = getCefrBandFromIelts(overall);

    return (
      <div data-testid="section-ielts-content" className="animate-glass-in flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
          <div className="flex items-center gap-2">
            <Languages className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              IELTS Band Calculator
            </h1>
          </div>
          <span
            data-testid="ielts-overall-badge"
            className={`px-4 py-1.5 rounded-full text-sm font-bold tabular-nums ${palette.solidBgClass}`}
          >
            Band {overall.toFixed(1)} · CEFR {cefr}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {(['listening', 'reading', 'writing', 'speaking'] as const).map((skill) => (
            <label
              key={skill}
              className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white capitalize">
                <span>{skill}</span>
                <span className="tabular-nums">{ieltsScores[skill].toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={4.0}
                max={9.0}
                step={0.5}
                value={ieltsScores[skill]}
                data-testid={`ielts-slider-${skill}`}
                onChange={(e) =>
                  setIeltsScores((prev) => ({
                    ...prev,
                    [skill]: Number(e.target.value),
                  }))
                }
                className="w-full accent-sky-500 cursor-pointer"
              />
            </label>
          ))}
        </div>

        <IeltsCdiMockPlatform
          accentColor={accentColor}
          currentScores={ieltsScores}
          mistakes={mistakes}
          onAddMistake={onAddMistake}
          onToggleMistakeReviewed={onToggleMistakeReviewed}
          onEarnXp={onEarnXp}
          onNavigateSection={onNavigateSection}
        />
      </div>
    );
  }

  if (sectionId === 'sat') {
    const total = calculateSatTotal(satEbrw, satMath);

    return (
      <div data-testid="section-sat-content" className="animate-glass-in flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
          <div className="flex items-center gap-2">
            <Calculator className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Digital SAT Score Estimator
            </h1>
          </div>
          <span
            data-testid="sat-total-badge"
            className={`px-4 py-1.5 rounded-full text-sm font-bold tabular-nums ${palette.solidBgClass}`}
          >
            {total} / 1600
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-2">
            <div className="flex justify-between text-sm font-semibold text-slate-900 dark:text-white">
              <span>Reading & Writing</span>
              <span className="tabular-nums">{satEbrw}</span>
            </div>
            <input
              type="range"
              min={200}
              max={800}
              step={10}
              value={satEbrw}
              data-testid="sat-slider-ebrw"
              onChange={(e) => setSatEbrw(Number(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
          </label>

          <label className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-2">
            <div className="flex justify-between text-sm font-semibold text-slate-900 dark:text-white">
              <span>Math</span>
              <span className="tabular-nums">{satMath}</span>
            </div>
            <input
              type="range"
              min={200}
              max={800}
              step={10}
              value={satMath}
              data-testid="sat-slider-math"
              onChange={(e) => setSatMath(Number(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
          </label>
        </div>

        <SatMockPlatform
          accentColor={accentColor}
          currentRw={satEbrw}
          currentMath={satMath}
          onAddMistake={onAddMistake}
          onEarnXp={onEarnXp}
        />
      </div>
    );
  }

  if (sectionId === 'cefr') {
    const levels: Record<'B1' | 'B2' | 'C1' | 'C2', string> = {
      B1: 'Intermediate · Clear everyday fluency & structured opinions.',
      B2: 'Upper-Intermediate · Confident academic essays & technical discussions.',
      C1: 'Advanced · Nuanced persuasion, complex lectures & IELTS 7.0–8.0.',
      C2: 'Proficiency · Near-native precision across research & literature.',
    };

    return (
      <div data-testid="section-cefr-content" className="animate-glass-in flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b border-slate-900/10 dark:border-white/12 pb-3">
          <Languages className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
            CEFR Proficiency Roadmap
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['B1', 'B2', 'C1', 'C2'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setCefrLevel(lvl)}
              className={`min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer ${
                cefrLevel === lvl
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-5">
          <p className={`text-sm font-bold ${palette.textAccentClass}`}>Level {cefrLevel}</p>
          <p className="mt-1.5 text-sm sm:text-base text-slate-800 dark:text-slate-200">
            {levels[cefrLevel]}
          </p>
        </div>

        <CefrMockPlatform
          accentColor={accentColor}
          activeLevel={cefrLevel}
          onAddMistake={onAddMistake}
          onEarnXp={onEarnXp}
        />
      </div>
    );
  }

  if (sectionId === 'ap') {
    return (
      <div data-testid="section-ap-content" className="animate-glass-in flex flex-col gap-4">
        <div className="flex items-center gap-2 border-b border-slate-900/10 dark:border-white/12 pb-3">
          <GraduationCap className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
            AP Courses & Target Scores
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(apTargets).map(([subject, score]) => (
            <div
              key={subject}
              className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex items-center justify-between gap-3"
            >
              <span className="text-sm font-semibold text-slate-900 dark:text-white">{subject}</span>
              <div className="flex items-center gap-1">
                {[3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setApTargets((prev) => ({ ...prev, [subject]: val }))}
                    className={`w-8 h-8 rounded-full text-xs font-bold tabular-nums cursor-pointer ${
                      score === val
                        ? palette.solidBgClass
                        : 'bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-white/75'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <ApMockPlatform
          accentColor={accentColor}
          onAddMistake={onAddMistake}
          onEarnXp={onEarnXp}
        />
      </div>
    );
  }

  if (sectionId === 'math') {
    const formulas = [
      { topic: 'Quadratic Formula', eq: 'x = (-b ± √(b² - 4ac)) / 2a' },
      { topic: 'Euler Identity', eq: 'e^(iπ) + 1 = 0' },
      { topic: 'Derivative Power Rule', eq: 'd/dx (xⁿ) = n · xⁿ⁻¹' },
      { topic: 'Circle Equation', eq: '(x - h)² + (y - k)² = r²' },
    ];

    return (
      <div data-testid="section-math-content" className="animate-glass-in flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
          <div className="flex items-center gap-2">
            <Calculator className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Mathematics Reference
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('practice-lab')}
            className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            Open Practice Lab
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {formulas.map((f) => (
            <div
              key={f.topic}
              className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4"
            >
              <p className="text-xs text-slate-600 dark:text-slate-300">{f.topic}</p>
              <p className="mt-1 font-mono text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                {f.eq}
              </p>
            </div>
          ))}
        </div>

        <StemMockPlatform
          kind="math"
          accentColor={accentColor}
          onAddMistake={onAddMistake}
          onEarnXp={onEarnXp}
        />
      </div>
    );
  }

  // Science
  const constants = [
    { field: 'Physics', title: 'Newton’s Second Law', value: 'F = m · a (kg·m/s²)' },
    { field: 'Physics', title: 'Planck Energy', value: 'E = h · f (h ≈ 6.626×10⁻³⁴ J·s)' },
    { field: 'Chemistry', title: 'Ideal Gas Law', value: 'P · V = n · R · T' },
    { field: 'Biology', title: 'Cellular Respiration', value: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP' },
  ];

  return (
    <div data-testid="section-science-content" className="animate-glass-in flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
        <div className="flex items-center gap-2">
          <Atom className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
            Science Studio
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigateSection('practice-lab')}
          className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
        >
          Science Quiz
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {constants.map((c) => (
          <div
            key={c.title}
            className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4"
          >
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {c.field} · {c.title}
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
              {c.value}
            </p>
          </div>
        ))}
      </div>

      <StemMockPlatform
        kind="science"
        accentColor={accentColor}
        onAddMistake={onAddMistake}
        onEarnXp={onEarnXp}
      />
    </div>
  );
}
