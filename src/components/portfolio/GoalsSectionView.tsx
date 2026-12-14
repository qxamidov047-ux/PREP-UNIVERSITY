import {
  Award,
  Check,
  Edit3,
  Flame,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  resolveTextDirection,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import { type Locale } from '../../utils/i18n';
import {
  computeGoalDaysLeft,
  computeGoalSummaryMetrics,
  incrementGoalMetric,
} from '../../utils/languageTrackData';
import {
  computeGoalProgressFromChecklist,
  generateAiGoalBreakdown,
  type GoalCategoryId,
  type GoalChecklistStep,
  type GoalHorizon,
  type GoalPriorityTag,
  type GoalStatus,
  type SmartGoalItem,
} from '../../utils/portfolioEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';

interface GoalsSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  goals: readonly SmartGoalItem[];
  onToggleGoal: (id: string) => void;
  onAddGoal: (goal: SmartGoalItem) => void;
  onUpdateGoal: (goal: SmartGoalItem) => void;
  onDeleteGoal: (id: string) => void;
  onNavigateSection: (id: SectionId) => void;
}

const CAT_LABELS: Record<GoalCategoryId, Record<Locale, string>> = {
  study: { uz: 'Ta’lim', en: 'Study', ru: 'Учёба' },
  career: { uz: 'Karyera', en: 'Career', ru: 'Карьера' },
  health: { uz: 'Salomatlik', en: 'Health', ru: 'Здоровье' },
  money: { uz: 'Moliya', en: 'Money', ru: 'Финансы' },
  skill: { uz: 'Ko‘nikma', en: 'Skill', ru: 'Навыки' },
};

const PRIORITY_TAGS: readonly GoalPriorityTag[] = [
  'Exam Prep',
  'Daily Habit',
  'Vocabulary',
  'Mock Test',
];

export function GoalsSectionView({
  locale,
  accentColor,
  goals,
  onToggleGoal,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onNavigateSection,
}: GoalsSectionViewProps) {
  const palette = getAccentPalette(accentColor);
  const [statusFilter, setStatusFilter] = useState<'all' | GoalStatus>('all');
  const [languageFilter, setLanguageFilter] = useState<'all' | StudyLanguageCode>('all');
  const [horizonFilter, setHorizonFilter] = useState<'all' | GoalHorizon>('all');
  const [catFilter, setCatFilter] = useState<'all' | GoalCategoryId>('all');
  const [sortBy, setSortBy] = useState<'default' | 'progress' | 'deadline'>('default');
  const [featuredOnly, setFeaturedOnly] = useState(false);

  // New / Edit Form
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formLanguage, setFormLanguage] = useState<StudyLanguageCode>('EN');
  const [formCat, setFormCat] = useState<GoalCategoryId>('study');
  const [formPriority, setFormPriority] = useState<GoalPriorityTag>('Exam Prep');
  const [formHorizon, setFormHorizon] = useState<GoalHorizon>('monthly');
  const [formDeadline, setFormDeadline] = useState('2027-03-01');
  const [formTargetValue, setFormTargetValue] = useState('30');
  const [formCurrentValue, setFormCurrentValue] = useState('0');
  const [formUnitLabel, setFormUnitLabel] = useState('tests');
  const [formWhy, setFormWhy] = useState('');
  const [formNextAction, setFormNextAction] = useState('');
  const [formBeforeAfter, setFormBeforeAfter] = useState('');
  const [formChecklistText, setFormChecklistText] = useState('');

  // AI Goal Assistant state
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [aiGoalInput, setAiGoalInput] = useState('');
  const [aiCat, setAiCat] = useState<GoalCategoryId>('study');
  const [aiResult, setAiResult] = useState<ReturnType<typeof generateAiGoalBreakdown> | null>(null);

  const summary = useMemo(() => computeGoalSummaryMetrics(goals), [goals]);
  const maxStreak = goals.reduce((m, g) => Math.max(m, g.streakDays), 0);

  const filteredGoals = useMemo(() => {
    const list = goals.filter((g) => {
      if (featuredOnly && !g.featured) return false;
      if (statusFilter !== 'all' && g.status !== statusFilter) return false;
      if (languageFilter !== 'all' && (g.languageCode ?? 'EN') !== languageFilter) return false;
      if (horizonFilter !== 'all' && g.horizon !== horizonFilter) return false;
      if (catFilter !== 'all' && g.categoryKey !== catFilter) return false;
      return true;
    });

    if (sortBy === 'progress') {
      return [...list].sort((a, b) => b.progress - a.progress);
    }
    if (sortBy === 'deadline') {
      return [...list].sort((a, b) => a.deadline.localeCompare(b.deadline));
    }
    return list;
  }, [goals, featuredOnly, statusFilter, languageFilter, horizonFilter, catFilter, sortBy]);

  const handleToggleChecklistStep = (goal: SmartGoalItem, stepId: string) => {
    const nextChecklist: GoalChecklistStep[] = goal.checklist.map((s) =>
      s.id === stepId ? { ...s, done: !s.done } : s,
    );
    const nextProgress = computeGoalProgressFromChecklist(nextChecklist, goal.progress);
    const allDone = nextChecklist.length > 0 && nextChecklist.every((s) => s.done);
    const targetVal = goal.targetValue ?? 100;
    onUpdateGoal({
      ...goal,
      checklist: nextChecklist,
      progress: nextProgress,
      currentValue: Math.round((nextProgress / 100) * targetVal),
      done: allDone,
      status: allDone ? 'done' : 'active',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleIncrementMetric = (goal: SmartGoalItem, delta: number) => {
    onUpdateGoal(incrementGoalMetric(goal, delta));
  };

  const handleManualMetricChange = (goal: SmartGoalItem, raw: string) => {
    const num = Number.parseInt(raw, 10);
    if (!Number.isFinite(num)) return;
    const target = Math.max(1, goal.targetValue ?? 100);
    const clamped = Math.max(0, Math.min(target, num));
    const nextPct = Math.round((clamped / target) * 100);
    const isDone = nextPct >= 100;
    onUpdateGoal({
      ...goal,
      currentValue: clamped,
      targetValue: target,
      progress: nextPct,
      done: isDone,
      status: isDone ? 'done' : 'active',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleChangeGoalStatus = (goal: SmartGoalItem, status: GoalStatus) => {
    onUpdateGoal({
      ...goal,
      status,
      done: status === 'done',
      progress: status === 'done' ? 100 : goal.progress === 100 ? 75 : goal.progress,
      currentValue:
        status === 'done'
          ? goal.targetValue ?? 100
          : goal.currentValue,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const openCreateForm = () => {
    setEditingId(null);
    setFormTitle('');
    setFormLanguage('EN');
    setFormCat('study');
    setFormPriority('Exam Prep');
    setFormHorizon('monthly');
    setFormDeadline('2027-03-01');
    setFormTargetValue('30');
    setFormCurrentValue('0');
    setFormUnitLabel('tests');
    setFormWhy('');
    setFormNextAction('Bugun 1 qadam: 30 daqiqa boshlash');
    setFormBeforeAfter('');
    setFormChecklistText('1-qadam: Reja tuzish\n2-qadam: Asosiy mashq\n3-qadam: Yakuniy natija');
    setIsFormOpen(true);
  };

  const openEditForm = (goal: SmartGoalItem) => {
    setEditingId(goal.id);
    setFormTitle(goal.title[locale]);
    setFormLanguage(goal.languageCode ?? 'EN');
    setFormCat(goal.categoryKey);
    setFormPriority(goal.priorityTag ?? 'Exam Prep');
    setFormHorizon(goal.horizon);
    setFormDeadline(goal.deadline);
    setFormTargetValue(String(goal.targetValue ?? 100));
    setFormCurrentValue(String(goal.currentValue ?? goal.progress));
    setFormUnitLabel(goal.unitLabel || '%');
    setFormWhy(goal.whyMatters);
    setFormNextAction(goal.nextAction);
    setFormBeforeAfter(goal.beforeAfter || '');
    setFormChecklistText(goal.checklist.map((c) => c.text).join('\n'));
    setIsFormOpen(true);
  };

  const handleSaveGoal = (e: FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const steps: GoalChecklistStep[] = formChecklistText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 7)
      .map((text, idx) => ({ id: `step-${Date.now()}-${idx}`, text, done: false }));

    const targetVal = Math.max(1, Number.parseInt(formTargetValue, 10) || 10);
    const currentVal = Math.max(0, Math.min(targetVal, Number.parseInt(formCurrentValue, 10) || 0));
    const computedPct = Math.round((currentVal / targetVal) * 100);
    const existing = editingId ? goals.find((g) => g.id === editingId) : undefined;
    const mergedChecklist = existing
      ? steps.map((s, idx) => ({
          ...s,
          done: existing.checklist[idx]?.done ?? false,
        }))
      : steps;

    const isDone = computedPct >= 100;
    const nextGoal: SmartGoalItem = {
      id: editingId || `g-${Date.now()}`,
      title: {
        uz: formTitle.trim(),
        en: formTitle.trim(),
        ru: formTitle.trim(),
      },
      category: CAT_LABELS[formCat],
      categoryKey: formCat,
      languageCode: formLanguage,
      priorityTag: formPriority,
      targetValue: targetVal,
      currentValue: currentVal,
      unitLabel: formUnitLabel.trim() || 'qadam',
      xpReward: existing?.xpReward ?? 120,
      done: isDone,
      status: isDone ? 'done' : existing?.status === 'paused' ? 'paused' : 'active',
      progress: computedPct,
      deadline: formDeadline || '2027-12-31',
      year: Number((formDeadline || '2027').slice(0, 4)) || 2027,
      horizon: formHorizon,
      featured: existing?.featured ?? true,
      whyMatters: formWhy.trim() || 'O‘sish va aniq natija uchun muhim maqsad.',
      nextAction: formNextAction.trim() || 'Bugun 1 qadamni bajarish',
      checklist: mergedChecklist,
      streakDays: existing?.streakDays ?? 1,
      weeklyCheckIn: `${currentVal} / ${targetVal} ${formUnitLabel.trim() || ''}`.trim(),
      beforeAfter: formBeforeAfter.trim() || undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    if (editingId) {
      onUpdateGoal(nextGoal);
    } else {
      onAddGoal(nextGoal);
    }
    setIsFormOpen(false);
  };

  const handleGenerateAi = () => {
    const clean = aiGoalInput.trim() || 'SAT 1550+ & Full Scholarship';
    setAiResult(generateAiGoalBreakdown(clean, aiCat, locale));
  };

  const handleSaveAiGoal = () => {
    if (!aiResult) return;
    const title = aiGoalInput.trim() || 'SAT 1550+ & Full Scholarship';
    onAddGoal({
      id: `g-ai-${Date.now()}`,
      title: { uz: title, en: title, ru: title },
      category: CAT_LABELS[aiCat],
      categoryKey: aiCat,
      languageCode: 'EN',
      priorityTag: 'Exam Prep',
      targetValue: 5,
      currentValue: 0,
      unitLabel: 'steps',
      xpReward: 120,
      done: false,
      status: 'active',
      progress: 0,
      deadline: aiResult.suggestedDeadline,
      year: Number(aiResult.suggestedDeadline.slice(0, 4)) || 2027,
      horizon: 'monthly',
      featured: true,
      whyMatters: aiResult.blockerAnalysis,
      nextAction: aiResult.steps[0]?.text || 'Bugun 1 qadam',
      checklist: aiResult.steps,
      streakDays: 1,
      weeklyCheckIn: aiResult.weeklyPlan[0] || 'AI haftalik reja tuzildi',
      beforeAfter: 'Boshlang‘ich reja → 5 qadamli SMART yo‘l',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setIsAiOpen(false);
    setAiGoalInput('');
    setAiResult(null);
  };

  return (
    <div data-testid="section-goals-content" className="animate-glass-in flex flex-col gap-4">
      {/* Header + Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Target className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Maqsadlar (SMART Goals)
            </h1>
          </div>
          <p
            data-testid="goals-summary-strip"
            className="mt-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums"
          >
            <span>Jami: {summary.totalCount}</span>
            <span aria-hidden="true"> · </span>
            <span>Faol: {summary.activeCount}</span>
            <span aria-hidden="true"> · </span>
            <span>O‘rtacha bajarilish: {summary.averageCompletion}%</span>
            <span aria-hidden="true"> · </span>
            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
              +{summary.totalXpEarned} XP+
            </span>
            <span aria-hidden="true"> · </span>
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
              <Flame className="w-3.5 h-3.5 inline" aria-hidden="true" />
              {maxStreak} kun streak
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAiOpen((v) => !v)}
            data-testid="goals-ai-toggle"
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>AI Yordam</span>
          </button>
          <button
            type="button"
            onClick={openCreateForm}
            data-testid="goals-add-btn"
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Yangi maqsad</span>
          </button>
        </div>
      </div>

      {/* Overall Completion Bar */}
      <div className="w-full h-2.5 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
        <div
          className={`h-full transition-[width] duration-300 ${palette.solidBgClass}`}
          style={{ width: `${summary.averageCompletion}%` }}
        />
      </div>

      {/* AI Goal Breakdown Drawer */}
      {isAiOpen && (
        <div
          data-testid="goals-ai-panel"
          className="rounded-[22px] bg-white/70 dark:bg-slate-950/60 border border-sky-400/35 p-4 flex flex-col gap-3"
        >
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <span>AI Maqsad Yordamchisi (SMART qadamlar + haftalik reja)</span>
          </h2>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={aiGoalInput}
              onChange={(e) => setAiGoalInput(e.target.value)}
              placeholder="Katta maqsadingizni yozing (masalan: IELTS 8.5 yoki 150 ta iyeroglif)..."
              data-testid="goals-ai-input"
              className="flex-1 min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
            />
            <select
              value={aiCat}
              onChange={(e) => setAiCat(e.target.value as GoalCategoryId)}
              className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs font-semibold text-slate-900 dark:text-white"
            >
              {(Object.keys(CAT_LABELS) as GoalCategoryId[]).map((c) => (
                <option key={c} value={c}>{CAT_LABELS[c][locale]}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleGenerateAi}
              data-testid="goals-ai-generate"
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              Reja tuzish
            </button>
          </div>

          {aiResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-900/10 dark:border-white/12 text-xs">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">5 ta SMART qadam:</p>
                <ul className="mt-1.5 space-y-1 text-slate-700 dark:text-slate-200">
                  {aiResult.steps.map((s) => (
                    <li key={s.id}>• {s.text}</li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Haftalik reja & To‘siq tahlili:</p>
                  <ul className="mt-1 space-y-1 text-slate-700 dark:text-slate-200">
                    {aiResult.weeklyPlan.map((w, i) => (
                      <li key={i}>• {w}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-amber-700 dark:text-amber-300 font-medium">
                    {aiResult.blockerAnalysis} (Tavsiya muddat: {aiResult.suggestedDeadline})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveAiGoal}
                  data-testid="goals-ai-save-goal"
                  className={`self-start min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                >
                  Maqsadlarimga qo‘shish
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New / Edit Goal Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSaveGoal}
          data-testid="goals-form"
          className="animate-glass-in rounded-[22px] bg-white/75 dark:bg-slate-950/65 border border-white/70 dark:border-white/15 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          <input
            type="text"
            required
            dir={formLanguage === 'SA' ? 'rtl' : 'ltr'}
            placeholder="Maqsad nomi (masalan: Reach Band 7.5 in CDI Reading)"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            data-testid="goals-input-title"
            className="sm:col-span-2 min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
          />
          <select
            aria-label="Til yo‘nalishi"
            value={formLanguage}
            onChange={(e) => setFormLanguage(e.target.value as StudyLanguageCode)}
            data-testid="goals-input-language"
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs font-medium text-slate-900 dark:text-white"
          >
            {STUDY_LANGUAGE_TRACKS.map((tr) => (
              <option key={tr.code} value={tr.code}>
                {tr.flag} {tr.fullLabelUz}
              </option>
            ))}
          </select>

          <select
            aria-label="Kategoriya"
            value={formCat}
            onChange={(e) => setFormCat(e.target.value as GoalCategoryId)}
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          >
            {(Object.keys(CAT_LABELS) as GoalCategoryId[]).map((c) => (
              <option key={c} value={c}>{CAT_LABELS[c][locale]}</option>
            ))}
          </select>

          <select
            aria-label="Prioritet tegi"
            value={formPriority}
            onChange={(e) => setFormPriority(e.target.value as GoalPriorityTag)}
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          >
            {PRIORITY_TAGS.map((tag) => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Maqsad sanasi"
            value={formDeadline}
            onChange={(e) => setFormDeadline(e.target.value)}
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          />

          <input
            type="number"
            min={0}
            aria-label="Hozirgi qiymat"
            placeholder="Hozirgi qiymat (masalan: 10)"
            value={formCurrentValue}
            onChange={(e) => setFormCurrentValue(e.target.value)}
            data-testid="goals-input-current"
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          />
          <input
            type="number"
            min={1}
            aria-label="Maqsad qiymati"
            placeholder="Maqsad qiymat (masalan: 30)"
            value={formTargetValue}
            onChange={(e) => setFormTargetValue(e.target.value)}
            data-testid="goals-input-target"
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          />
          <input
            type="text"
            aria-label="Birlik"
            placeholder="Birlik (tests, XP+, chars)"
            value={formUnitLabel}
            onChange={(e) => setFormUnitLabel(e.target.value)}
            data-testid="goals-input-unit"
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          />

          <input
            type="text"
            placeholder="Nima uchun muhim? (1 jumla)"
            value={formWhy}
            onChange={(e) => setFormWhy(e.target.value)}
            className="sm:col-span-2 min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          />
          <select
            aria-label="Davr"
            value={formHorizon}
            onChange={(e) => setFormHorizon(e.target.value as GoalHorizon)}
            className="min-h-[40px] rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 px-3 text-xs text-slate-900 dark:text-white"
          >
            <option value="yearly">Yillik</option>
            <option value="monthly">Oylik</option>
            <option value="weekly">Haftalik</option>
          </select>

          <textarea
            rows={2}
            placeholder="Checklist qadamlari (har qatorda 1 ta qadam)"
            value={formChecklistText}
            onChange={(e) => setFormChecklistText(e.target.value)}
            className="sm:col-span-2 lg:col-span-3 rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/16 p-2.5 text-xs text-slate-900 dark:text-white"
          />
          <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="min-h-[38px] px-4 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              data-testid="goals-submit-btn"
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              Saqlash
            </button>
          </div>
        </form>
      )}

      {/* Status, 7-Language & Sort Controls */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10">
            {(['all', 'active', 'done', 'paused'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                data-testid={`goals-filter-status-${st}`}
                className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                  statusFilter === st ? palette.solidBgClass : 'text-slate-700 dark:text-white/75'
                }`}
              >
                {st === 'all' ? 'All' : st === 'active' ? 'Active' : st === 'done' ? 'Completed' : 'Paused'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <select
              aria-label="Saralash"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              data-testid="goals-sort-select"
              className="min-h-[34px] rounded-full bg-white/75 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 px-3 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="default">Tartib: Standart</option>
              <option value="progress">Saralash: Progress</option>
              <option value="deadline">Saralash: Muddat</option>
            </select>

            <select
              aria-label="Kategoriya"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as 'all' | GoalCategoryId)}
              className="min-h-[34px] rounded-full bg-white/75 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 px-3 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="all">Barcha toifalar</option>
              {(Object.keys(CAT_LABELS) as GoalCategoryId[]).map((c) => (
                <option key={c} value={c}>{CAT_LABELS[c][locale]}</option>
              ))}
            </select>

            <select
              aria-label="Davr"
              value={horizonFilter}
              onChange={(e) => setHorizonFilter(e.target.value as 'all' | GoalHorizon)}
              className="min-h-[34px] rounded-full bg-white/75 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 px-3 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="all">Barcha davrlar</option>
              <option value="yearly">Yillik</option>
              <option value="monthly">Oylik</option>
              <option value="weekly">Haftalik</option>
            </select>

            <button
              type="button"
              onClick={() => setFeaturedOnly((v) => !v)}
              className={`min-h-[34px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                featuredOnly ? palette.solidBgClass : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200'
              }`}
            >
              Top Featured
            </button>
          </div>
        </div>

        {/* 7-Language Filter Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setLanguageFilter('all')}
            data-testid="goals-filter-lang-all"
            className={`min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              languageFilter === 'all'
                ? palette.solidBgClass
                : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-slate-200'
            }`}
          >
            Barcha tillar ({goals.length})
          </button>
          {STUDY_LANGUAGE_TRACKS.map((tr) => {
            const count = goals.filter((g) => (g.languageCode ?? 'EN') === tr.code).length;
            return (
              <button
                key={tr.code}
                type="button"
                onClick={() => setLanguageFilter(tr.code)}
                data-testid={`goals-filter-lang-${tr.code}`}
                className={`inline-flex items-center gap-1 min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  languageFilter === tr.code
                    ? palette.solidBgClass
                    : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span>{tr.flag}</span>
                <span>{tr.code}</span>
                <span className="opacity-70 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SMART Goals List */}
      <div className="flex flex-col gap-3">
        {filteredGoals.map((goal) => {
          const langCode = goal.languageCode ?? 'EN';
          const langMeta = getStudyLanguageMeta(langCode);
          const dir = resolveTextDirection(langCode, goal.title[locale]);
          const daysLeft = computeGoalDaysLeft(goal.deadline);
          const targetVal = goal.targetValue ?? 100;
          const currentVal =
            typeof goal.currentValue === 'number'
              ? goal.currentValue
              : Math.round((goal.progress / 100) * targetVal);

          return (
            <article
              key={goal.id}
              data-testid={`goal-card-${goal.id}`}
              dir={dir}
              className="rounded-[22px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3 transition-transform duration-200"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  {/* Unboxed clean metadata */}
                  <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className={`font-semibold ${palette.textAccentClass}`}>
                      {langMeta.flag} {langCode} · {goal.priorityTag || goal.category[locale]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {currentVal} / {targetVal} {goal.unitLabel || '%'}
                    </span>
                    {daysLeft !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {daysLeft > 0 ? `${daysLeft} kun qoldi` : daysLeft === 0 ? 'Bugun muddat' : 'Muddati o‘tgan'}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>+{goal.xpReward ?? 120} XP+</span>
                  </p>

                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <h2
                      className={`text-base font-semibold ${
                        goal.done ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {goal.title[locale]}
                    </h2>
                    {goal.done && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <Award className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Bajarildi (+{goal.xpReward ?? 120} XP+)</span>
                      </span>
                    )}
                  </div>

                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {goal.whyMatters}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleGoal(goal.id)}
                    data-testid={`goal-toggle-${goal.id}`}
                    aria-pressed={goal.done}
                    className={`min-h-[36px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                      goal.done
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                        : palette.solidBgClass
                    }`}
                  >
                    {goal.done ? 'Bajarilgan ✓' : 'Yakunlash'}
                  </button>
                  {goal.status !== 'paused' && !goal.done && (
                    <button
                      type="button"
                      onClick={() => handleChangeGoalStatus(goal, 'paused')}
                      className="min-h-[36px] px-2.5 rounded-full text-[11px] font-medium bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      Pauza
                    </button>
                  )}
                  {goal.status === 'paused' && (
                    <button
                      type="button"
                      onClick={() => handleChangeGoalStatus(goal, 'active')}
                      className="min-h-[36px] px-2.5 rounded-full text-[11px] font-medium bg-sky-500/20 text-sky-700 dark:text-sky-200 cursor-pointer"
                    >
                      Davom etish
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditForm(goal)}
                    aria-label="Maqsadni tahrirlash"
                    className="p-2 rounded-full hover:bg-slate-900/10 dark:hover:bg-white/12 text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGoal(goal.id)}
                    aria-label="Maqsadni o‘chirish"
                    className="p-2 rounded-full hover:bg-rose-500/15 text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Animated Progress Bar + Quick +1 / +5 / +25 Increment Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[160px] h-2.5 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      goal.done ? 'bg-emerald-500' : palette.solidBgClass
                    }`}
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
                <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                  {goal.progress}%
                </span>

                <div className="flex items-center gap-1">
                  {[1, 5, 25].map((stepVal) => (
                    <button
                      key={stepVal}
                      type="button"
                      onClick={() => handleIncrementMetric(goal, stepVal)}
                      disabled={goal.progress >= 100}
                      data-testid={`goal-inc-${stepVal}-${goal.id}`}
                      className="min-h-[30px] px-2.5 rounded-full text-[11px] font-semibold bg-white/75 dark:bg-white/10 hover:bg-white dark:hover:bg-white/18 text-slate-800 dark:text-white disabled:opacity-40 cursor-pointer tabular-nums"
                    >
                      +{stepVal}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={0}
                    max={targetVal}
                    aria-label={`${goal.title[locale]} qiymatini qo‘lda tahrirlash`}
                    value={currentVal}
                    onChange={(e) => handleManualMetricChange(goal, e.target.value)}
                    className="w-14 min-h-[30px] rounded-full bg-white/80 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 px-2 text-center text-[11px] font-semibold text-slate-900 dark:text-white tabular-nums"
                  />
                </div>
              </div>

              {/* Next Action & Proof Link */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <p className="text-slate-800 dark:text-slate-100">
                  <strong className={palette.textAccentClass}>Bugun 1 qadam:</strong> {goal.nextAction}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                  {goal.beforeAfter && <span>{goal.beforeAfter}</span>}
                  {goal.proofLink && (
                    <button
                      type="button"
                      onClick={() => onNavigateSection(goal.proofLink as SectionId)}
                      className="font-semibold text-sky-600 dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      Bo‘limga o‘tish →
                    </button>
                  )}
                </div>
              </div>

              {/* Checklist Steps */}
              {goal.checklist.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2 border-t border-slate-900/8 dark:border-white/10">
                  {goal.checklist.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => handleToggleChecklistStep(goal, step.id)}
                      className="flex items-center gap-2 rounded-xl bg-white/50 hover:bg-white/75 dark:bg-white/5 dark:hover:bg-white/10 px-2.5 py-1.5 text-left text-xs cursor-pointer"
                    >
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 ${
                          step.done
                            ? `${palette.solidBgClass} border-transparent`
                            : 'border-slate-400/60 dark:border-white/30'
                        }`}
                      >
                        {step.done && <Check className="w-2.5 h-2.5" aria-hidden="true" />}
                      </span>
                      <span
                        className={
                          step.done
                            ? 'line-through text-slate-500 dark:text-slate-400'
                            : 'text-slate-800 dark:text-slate-200'
                        }
                      >
                        {step.text}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>Haftalik check-in: {goal.weeklyCheckIn}</span>
                <span>Yangilangan: {goal.updatedAt}</span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
