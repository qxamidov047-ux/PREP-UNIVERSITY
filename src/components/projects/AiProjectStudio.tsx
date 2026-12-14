import {
  Bot,
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  Layers,
  LayoutGrid,
  Loader2,
  Printer,
  Rocket,
  Search,
  Send,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  PROJECT_TEMPLATE_CATALOG,
  TEMPLATE_CATEGORY_META,
  filterProjectTemplates,
  generateAiProjectBrief,
  generateProjectNameVariants,
  type AiProjectBrief,
  type ProjectBuildType,
  type ProjectTemplateCategory,
  type ProjectTemplateSpec,
  type ProjectVisualStyle,
} from '../../utils/aiProjectEngine';
import { type Locale } from '../../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';

const BUILD_TYPES: readonly ProjectBuildType[] = [
  'Website',
  'App',
  'Desktop',
  'Bot',
  'Activity',
  'Game',
  'Dashboard',
];

const CATEGORIES: readonly ProjectTemplateCategory[] = [
  'biznes',
  'talim',
  'portfolio',
  'ijtimoiy',
  'utility',
  'ai-tools',
  'event',
  'admin',
];

const STYLES: readonly { id: ProjectVisualStyle; label: string; desc: string }[] = [
  { id: 'glass', label: 'Prepare to University 2027-2035', desc: 'Shaffof qatlamlar va zamonaviy gradient' },
  { id: 'minimal', label: 'Minimal', desc: 'Toza oq-kulrang va tez o‘qiladigan tipografiya' },
  { id: 'corporate', label: 'Corporate', desc: 'Ishonchli biznes va B2B uslubi' },
];

const COMMON_PAGES = [
  'Home',
  'About',
  'Features',
  'Dashboard',
  'Quiz',
  'Pricing',
  'Blog',
  'Contact',
  'Profile',
  'Leaderboard',
];

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface AiGeneratorViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  seedTemplate?: ProjectTemplateSpec | null;
  seedBrief?: AiProjectBrief | null;
  onSaveProject: (brief: AiProjectBrief, isEdit?: boolean) => void;
}

export function AiProjectGeneratorPanel({
  locale,
  accentColor,
  seedTemplate,
  seedBrief,
  onSaveProject,
}: AiGeneratorViewProps) {
  const palette = getAccentPalette(accentColor);

  const [projectType, setProjectType] = useState<ProjectBuildType>('Website');
  const [category, setCategory] = useState<ProjectTemplateCategory>('talim');
  const [style, setStyle] = useState<ProjectVisualStyle>('glass');
  const [topic, setTopic] = useState('SAT & IELTS Tayyorgarlik Portali');
  const [goal, setGoal] = useState('O‘quvchilarga kundalik test va XP bilan 2x tez tayyorlanish imkonini berish');
  const [audience, setAudience] = useState('Abituriyentlar va xalqaro universitetga topshiruvchilar');
  const [pages, setPages] = useState<string[]>(['Home', 'Features', 'Quiz', 'Dashboard', 'Contact']);
  const [customPageInput, setCustomPageInput] = useState('');
  const [selectedName, setSelectedName] = useState('');
  const [stackInput, setStackInput] = useState('React, TypeScript, Tailwind CSS');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState('');
  const [aiError, setAiError] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<
    { id: string; role: 'user' | 'assistant'; text: string }[]
  >([
    {
      id: 'ai-welcome',
      role: 'assistant',
      text: 'Salom! Men sayt ichidagi AI Loyiha Yaratuvchiman. Menga qanday sayt, ilova, quiz, bot yoki o‘yin kerakligini yozing — men loyiha rejasi, README va darhol ishlaydigan interaktiv HTML/JS ilovani yaratib beraman.',
    },
  ]);
  const [outputTab, setOutputTab] = useState<'brief' | 'preview' | 'readme'>('brief');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [generatedBrief, setGeneratedBrief] = useState<AiProjectBrief>(() =>
    generateAiProjectBrief({
      topic: 'SAT & IELTS Tayyorgarlik Portali',
      goal: 'O‘quvchilarga kundalik test va XP bilan 2x tez tayyorlanish imkonini berish',
      audience: 'Abituriyentlar va xalqaro universitetga topshiruvchilar',
      projectType: 'Website',
      category: 'talim',
      style: 'glass',
      pages: ['Home', 'Features', 'Quiz', 'Dashboard', 'Contact'],
      stack: ['React', 'TypeScript', 'Tailwind CSS'],
    }),
  );

  // Sync incoming template or edited brief
  useEffect(() => {
    if (seedBrief) {
      setEditingId(seedBrief.id);
      setProjectType(seedBrief.projectType);
      setCategory(seedBrief.category);
      setStyle(seedBrief.style);
      setTopic(seedBrief.topic);
      setGoal(seedBrief.goal);
      setAudience(seedBrief.audience);
      setPages(seedBrief.pages);
      setSelectedName(seedBrief.name);
      setStackInput(seedBrief.stack.join(', '));
      setGeneratedBrief(seedBrief);
      return;
    }
    if (seedTemplate) {
      setEditingId(null);
      setProjectType(seedTemplate.projectType);
      setCategory(seedTemplate.category);
      setStyle(seedTemplate.style);
      setTopic(seedTemplate.name);
      setGoal(seedTemplate.description);
      setAudience(
        seedTemplate.category === 'biznes'
          ? 'Kichik va o‘rta biznes egalari'
          : seedTemplate.category === 'talim'
            ? 'Talabalar va o‘qituvchilar'
            : 'Zamonaviy raqamli foydalanuvchilar',
      );
      setPages(seedTemplate.pages);
      setSelectedName(seedTemplate.name);
      setStackInput(seedTemplate.stack.join(', '));
      const brief = generateAiProjectBrief({
        topic: seedTemplate.name,
        goal: seedTemplate.description,
        audience: 'Talabalar va foydalanuvchilar',
        projectType: seedTemplate.projectType,
        category: seedTemplate.category,
        style: seedTemplate.style,
        pages: seedTemplate.pages,
        stack: seedTemplate.stack,
        customName: seedTemplate.name,
      });
      setGeneratedBrief(brief);
    }
  }, [seedTemplate, seedBrief]);

  const liveNameVariants = useMemo(
    () => generateProjectNameVariants(topic, projectType),
    [topic, projectType],
  );

  const togglePage = (page: string) => {
    setPages((prev) =>
      prev.includes(page) ? (prev.length > 1 ? prev.filter((p) => p !== page) : prev) : [...prev, page],
    );
  };

  const handleAddCustomPage = () => {
    const clean = customPageInput.trim();
    if (!clean) return;
    if (!pages.includes(clean)) {
      setPages((prev) => [...prev, clean]);
    }
    setCustomPageInput('');
  };

  const handleGenerate = (overrideName?: string) => {
    if (topic.trim().length < 2 || goal.trim().length < 4) {
      setValidationError(
        locale === 'en'
          ? 'Please fill in both Topic and Goal (min 4 chars).'
          : 'Iltimos, mavzu va maqsadni kamida 4 ta belgidan iborat qilib kiriting.',
      );
      return;
    }
    setValidationError('');
    const stackList = stackInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const chosenName = overrideName ?? (selectedName || liveNameVariants[0]);
    const next = generateAiProjectBrief({
      topic,
      goal,
      audience,
      projectType,
      category,
      style,
      pages,
      stack: stackList.length ? stackList : undefined,
      customName: chosenName,
    });
    if (editingId) {
      next.id = editingId;
    }
    setGeneratedBrief(next);
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleGenerateWithAi = async (customPrompt?: string) => {
    if (topic.trim().length < 2 || goal.trim().length < 4) {
      setValidationError(
        locale === 'en'
          ? 'Please fill in both Topic and Goal (min 4 chars).'
          : 'Iltimos, mavzu va maqsadni kamida 4 ta belgidan iborat qilib kiriting.',
      );
      return;
    }
    setValidationError('');
    setAiError('');
    setIsAiLoading(true);
    try {
      const stackList = stackInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch('/api/ai/projects/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          goal,
          audience,
          projectType,
          category,
          style,
          pages,
          stack: stackList,
          customName: selectedName || undefined,
          customPrompt,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        project?: AiProjectBrief;
        error?: string;
      } | null;
      if (!res.ok || !data?.project) {
        setAiError(data?.error || 'AI loyiha yaratishda xatolik yuz berdi.');
        return;
      }
      const next = editingId ? { ...data.project, id: editingId } : data.project;
      setGeneratedBrief(next);
      setSelectedName(next.name);
      setOutputTab('preview');
      setChatMessages((prev) => [
        ...prev,
        {
          id: `ai-gen-${Date.now()}`,
          role: 'assistant',
          text: `“${next.name}” loyihasi AI yordamida yaratildi! Jonli preview oynasida sinab ko‘ring yoki chat orqali o‘zgartirish so‘rang.`,
        },
      ]);
    } catch {
      setAiError('Server bilan bog‘lanishda xatolik yuz berdi.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAiChatSubmit = async (e?: FormEvent, presetText?: string) => {
    e?.preventDefault();
    const msg = (presetText ?? chatInput).trim();
    if (msg.length < 2 || isAiLoading) return;
    setAiError('');
    setValidationError('');
    if (!presetText) setChatInput('');

    const nextHistory = [...chatMessages, { id: `u-${Date.now()}`, role: 'user' as const, text: msg }];
    setChatMessages(nextHistory);
    setIsAiLoading(true);

    try {
      const res = await fetch('/api/ai/projects/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          currentProject: {
            name: generatedBrief.name,
            topic: generatedBrief.topic,
            goal: generatedBrief.goal,
            audience: generatedBrief.audience,
            projectType: generatedBrief.projectType,
            category: generatedBrief.category,
            style: generatedBrief.style,
            pages: generatedBrief.pages,
            stack: generatedBrief.stack,
            headline: generatedBrief.headline,
            summary: generatedBrief.summary,
            htmlPreview: generatedBrief.htmlPreview,
          },
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        reply?: string;
        project?: AiProjectBrief;
        error?: string;
      } | null;

      if (!res.ok || !data?.project) {
        setAiError(data?.error || 'AI javob bera olmadi.');
        return;
      }

      const updated = editingId ? { ...data.project, id: editingId } : data.project;
      setGeneratedBrief(updated);
      setTopic(updated.topic);
      setGoal(updated.goal);
      setSelectedName(updated.name);
      setPages(updated.pages);
      setStackInput(updated.stack.join(', '));
      setOutputTab('preview');
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || `${updated.name} tayyor!`,
        },
      ]);
    } catch {
      setAiError('Server bilan bog‘lanishda xatolik yuz berdi.');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div data-testid="ai-project-generator" className="flex flex-col gap-5">
      {/* Live In-Site AI Assistant Banner & Conversational Builder */}
      <div className="rounded-[24px] bg-gradient-to-br from-sky-500/14 via-indigo-500/10 to-emerald-500/12 border border-sky-400/30 p-4 sm:p-5 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-start sm:items-center gap-2.5">
            <span className={`w-8 h-8 shrink-0 rounded-2xl flex items-center justify-center ${palette.solidBgClass}`}>
              <Bot className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                Sayt Ichidagi AI Loyiha Yaratuvchi
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                G‘oyangizni yozing — AI darhol ishlaydigan HTML/JS loyiha, reja va README ni yaratadi
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              'IELTS Flashcard & Quiz ilova yasab ber',
              '25/5 Pomodoro taymer va vazifalar ilovasi qil',
              'Talaba byudjeti va xarajat tracker yasab ber',
              'Mini xotira o‘yini (Memory game) yarat',
            ].map((promptSample) => (
              <button
                key={promptSample}
                type="button"
                disabled={isAiLoading}
                onClick={() => handleAiChatSubmit(undefined, promptSample)}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/75 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 text-slate-800 dark:text-slate-100 border border-slate-900/10 dark:border-white/15 cursor-pointer disabled:opacity-50"
              >
                + {promptSample}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Feed */}
        <div
          data-testid="ai-chat-history"
          className="max-h-44 overflow-y-auto rounded-2xl bg-white/60 dark:bg-slate-950/55 border border-white/60 dark:border-white/12 p-3 flex flex-col gap-2"
        >
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? palette.solidBgClass
                    : 'bg-slate-900/7 dark:bg-white/10 text-slate-800 dark:text-slate-100'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isAiLoading && (
            <div className="flex items-center gap-2 text-xs text-sky-600 dark:text-sky-300 px-2 py-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>AI loyihangiz va kodini yaratmoqda...</span>
            </div>
          )}
        </div>

        {aiError && (
          <div
            role="alert"
            data-testid="ai-error-banner"
            className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2 text-xs text-rose-700 dark:text-rose-200 font-medium"
          >
            {aiError}
          </div>
        )}

        <form onSubmit={(e) => handleAiChatSubmit(e)} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            data-testid="ai-chat-input"
            aria-label="AI ga loyiha buyrug‘ini yozing"
            placeholder="Masalan: Menga dark glass dizaynda SAT matematika quiz ilovasi yaratib ber..."
            className="flex-1 rounded-xl px-3.5 py-2.5 bg-white/85 dark:bg-slate-900/85 border border-slate-900/12 dark:border-white/15 text-xs sm:text-sm text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={isAiLoading || chatInput.trim().length < 2}
            data-testid="ai-chat-send-btn"
            className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 ${palette.solidBgClass}`}
          >
            {isAiLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4" aria-hidden="true" />
            )}
            <span>AI bilan Yaratish</span>
          </button>
        </form>
      </div>

      {/* Constructor Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-[24px] bg-white/55 dark:bg-white/6 border border-white/60 dark:border-white/12 p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Wand2 className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <span>Qadam-baqadam Loyiha Konstruktori</span>
            </h2>
            {editingId && (
              <span className="px-2 py-0.5 rounded-full text-[11px] bg-sky-500/15 text-sky-600 dark:text-sky-300 font-medium">
                Tahrirlash
              </span>
            )}
          </div>

          {/* Step 1: Type & Category */}
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              1. Loyiha turi
            </p>
            <div className="flex flex-wrap gap-1.5">
              {BUILD_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setProjectType(t)}
                  data-testid={`gen-type-${t}`}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                    projectType === t
                      ? palette.solidBgClass
                      : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-white/75'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Kategoriya</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectTemplateCategory)}
                className="rounded-xl px-3 py-2 bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 text-slate-900 dark:text-white text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {TEMPLATE_CATEGORY_META[c].label[locale]}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>2. Rang / Stil</span>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as ProjectVisualStyle)}
                className="rounded-xl px-3 py-2 bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 text-slate-900 dark:text-white text-xs"
              >
                {STYLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} — {s.desc}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Topic, Goal, Audience */}
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Mavzu / G‘oya</span>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              data-testid="gen-topic-input"
              placeholder="Masalan: IELTS Speaking AI Trener"
              className="rounded-xl px-3 py-2 bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 text-slate-900 dark:text-white text-sm"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Asosiy maqsad</span>
            <textarea
              rows={2}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              data-testid="gen-goal-input"
              placeholder="Foydalanuvchiga qanday muammoni hal qiladi?"
              className="rounded-xl px-3 py-2 bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 text-slate-900 dark:text-white text-xs"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Auditoriya</span>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                data-testid="gen-audience-input"
                className="rounded-xl px-3 py-2 bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 text-slate-900 dark:text-white text-xs"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Texnologiya stack</span>
              <input
                type="text"
                value={stackInput}
                onChange={(e) => setStackInput(e.target.value)}
                className="rounded-xl px-3 py-2 bg-white/80 dark:bg-slate-900/80 border border-slate-900/12 dark:border-white/15 text-slate-900 dark:text-white text-xs"
              />
            </label>
          </div>

          {/* Step 3: Pages */}
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              3. Sahifalarni belgilash
            </p>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_PAGES.map((p) => {
                const checked = pages.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePage(p)}
                    aria-pressed={checked}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer border transition-colors ${
                      checked
                        ? `${palette.softBgClass} ${palette.textAccentClass} border-current/25`
                        : 'bg-slate-900/5 dark:bg-white/6 text-slate-600 dark:text-slate-400 border-transparent'
                    }`}
                  >
                    {checked ? '✓ ' : '+ '}
                    {p}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={customPageInput}
                onChange={(e) => setCustomPageInput(e.target.value)}
                placeholder="Boshqa sahifa (masalan: Analytics)"
                className="flex-1 rounded-xl px-3 py-1.5 bg-white/75 dark:bg-slate-900/75 border border-slate-900/10 dark:border-white/12 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddCustomPage}
                className="px-3 py-1.5 rounded-xl bg-slate-900/8 dark:bg-white/12 text-xs font-medium text-slate-800 dark:text-white cursor-pointer"
              >
                Qo‘shish
              </button>
            </div>
          </div>

          {/* Step 4: Name Generator (10 variants) */}
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              4. AI Nom Generator (10 ta variant — tanlang)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {liveNameVariants.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => {
                    setSelectedName(variant);
                    handleGenerate(variant);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                    (selectedName || generatedBrief.name) === variant
                      ? `${palette.solidBgClass}`
                      : 'bg-slate-900/6 dark:bg-white/8 text-slate-700 dark:text-slate-300 hover:bg-slate-900/12'
                  }`}
                >
                  {variant}
                </button>
              ))}
            </div>
          </div>

          {validationError && (
            <p role="alert" className="text-xs text-rose-500 font-medium">
              {validationError}
            </p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={isAiLoading}
              onClick={() => handleGenerateWithAi()}
              data-testid="gen-ai-build-btn"
              className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 ${palette.solidBgClass}`}
            >
              {isAiLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              )}
              <span>AI bilan To‘liq Yaratish</span>
            </button>
            <button
              type="button"
              onClick={() => handleGenerate()}
              data-testid="gen-submit-btn"
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-xl text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
            >
              <span>Tezkor Shablon</span>
            </button>
            <button
              type="button"
              onClick={() => onSaveProject(generatedBrief, Boolean(editingId))}
              data-testid="gen-save-project-btn"
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
            >
              <Rocket className="w-4 h-4" aria-hidden="true" />
              <span>{editingId ? 'Yangilash' : 'Projects ga qo‘shish'}</span>
            </button>
          </div>
        </div>

        {/* Output Preview Column */}
        <div className="lg:col-span-7 rounded-[24px] bg-white/55 dark:bg-white/6 border border-white/60 dark:border-white/12 p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 dark:border-white/12 pb-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                1 Sahifali Loyiha Brief · {generatedBrief.projectType}
              </span>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {generatedBrief.name}
              </h3>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10">
              {(
                [
                  { id: 'brief', label: 'Brief & Reja' },
                  { id: 'preview', label: 'HTML Preview' },
                  { id: 'readme', label: 'README.md' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOutputTab(tab.id)}
                  data-testid={`gen-output-tab-${tab.id}`}
                  className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                    outputTab === tab.id
                      ? palette.solidBgClass
                      : 'text-slate-700 dark:text-white/75'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {outputTab === 'brief' && (
            <div className="flex flex-col gap-3.5 text-xs">
              {/* Generated Copy */}
              <div className="rounded-2xl bg-white/60 dark:bg-slate-900/50 border border-white/50 dark:border-white/10 p-3.5">
                <p className="font-semibold text-slate-900 dark:text-white text-sm">
                  {generatedBrief.headline}
                </p>
                <p className="mt-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                  {generatedBrief.summary}
                </p>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                  <strong>About matni:</strong> {generatedBrief.aboutCopy}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 font-medium">
                    CTA: {generatedBrief.ctaText}
                  </span>
                  {generatedBrief.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-0.5 rounded-full bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* MVP vs Pro */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-emerald-500/8 border border-emerald-500/20 p-3.5">
                  <h4 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-1.5">
                    MVP Funksiyalar (1-bosqich)
                  </h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {generatedBrief.mvpFeatures.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-violet-500/8 border border-violet-500/20 p-3.5">
                  <h4 className="font-semibold text-violet-700 dark:text-violet-300 mb-1.5">
                    Pro Funksiyalar (Kengaytirish)
                  </h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {generatedBrief.proFeatures.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* User Stories & Roadmap */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/50 dark:bg-white/5 border border-white/40 dark:border-white/10 p-3.5">
                  <h4 className="font-semibold text-slate-900 dark:text-white mb-1.5">
                    User Stories (3 ta)
                  </h4>
                  <ol className="space-y-1 text-slate-700 dark:text-slate-300 list-decimal pl-4">
                    {generatedBrief.userStories.map((st) => (
                      <li key={st}>{st}</li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-2xl bg-white/50 dark:bg-white/5 border border-white/40 dark:border-white/10 p-3.5">
                  <h4 className="font-semibold text-slate-900 dark:text-white mb-1.5">
                    Roadmap (1–2 hafta)
                  </h4>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                    {generatedBrief.roadmap.map((r) => (
                      <li key={r.phase}>
                        <strong className="text-slate-900 dark:text-white">{r.phase}:</strong> {r.tasks}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Risks */}
              <div className="rounded-2xl bg-rose-500/8 border border-rose-500/20 p-3.5">
                <h4 className="font-semibold text-rose-700 dark:text-rose-300 mb-1">
                  Texnik Risklar va Yechim
                </h4>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc pl-4">
                  {generatedBrief.risks.map((risk) => (
                    <li key={risk}>{risk}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {outputTab === 'preview' && (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Tanlangan <strong>{generatedBrief.style}</strong> stili va sahifalari asosida jonli interaktiv HTML/JS ilova:
              </p>
              <iframe
                title={`${generatedBrief.name} HTML Preview`}
                sandbox="allow-scripts"
                srcDoc={generatedBrief.htmlPreview}
                className="w-full h-[390px] rounded-2xl border border-slate-900/15 dark:border-white/15 bg-slate-950"
              />
            </div>
          )}

          {outputTab === 'readme' && (
            <div className="flex flex-col gap-2">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleCopy('readme', generatedBrief.readmeMarkdown)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/8 dark:bg-white/12 text-xs font-medium text-slate-800 dark:text-white cursor-pointer"
                >
                  {copiedKey === 'readme' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'readme' ? 'Nusxalandi' : 'README nusxalash'}</span>
                </button>
              </div>
              <pre className="w-full max-h-[360px] overflow-auto rounded-2xl bg-slate-950 text-slate-100 p-4 text-xs leading-relaxed whitespace-pre-wrap">
                {generatedBrief.readmeMarkdown}
              </pre>
            </div>
          )}

          {/* Exports Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-900/10 dark:border-white/10">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 mr-1">
              Eksport:
            </span>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${generatedBrief.name.toLowerCase().replace(/\s+/g, '-')}-brief.md`,
                  generatedBrief.readmeMarkdown,
                  'text/markdown;charset=utf-8',
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-medium text-slate-800 dark:text-white cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Markdown (.md)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${generatedBrief.name.toLowerCase().replace(/\s+/g, '-')}-preview.html`,
                  generatedBrief.htmlPreview,
                  'text/html;charset=utf-8',
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-medium text-slate-800 dark:text-white cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>HTML</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${generatedBrief.name.toLowerCase().replace(/\s+/g, '-')}-brief.json`,
                  JSON.stringify(generatedBrief, null, 2),
                  'application/json;charset=utf-8',
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-medium text-slate-800 dark:text-white cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>JSON</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/8 dark:bg-white/10 text-xs font-medium text-slate-800 dark:text-white cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PDF / Chop etish</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TemplateCatalogPanelProps {
  locale: Locale;
  accentColor: AccentColorId;
  onSelectTemplate: (tpl: ProjectTemplateSpec) => void;
}

export function TemplateCatalogPanel({
  locale,
  accentColor,
  onSelectTemplate,
}: TemplateCatalogPanelProps) {
  const palette = getAccentPalette(accentColor);
  const [category, setCategory] = useState<'all' | ProjectTemplateCategory>('all');
  const [projectType, setProjectType] = useState<'all' | ProjectBuildType>('all');
  const [query, setQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(24);

  const filtered = useMemo(
    () => filterProjectTemplates({ category, projectType, query }),
    [category, projectType, query],
  );

  const shown = filtered.slice(0, visibleLimit);

  return (
    <div data-testid="template-catalog-panel" className="flex flex-col gap-4">
      <div className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <LayoutGrid className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <span>{PROJECT_TEMPLATE_CATALOG.length} xil Loyiha Shablonlari Katalogi</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Biznes, Ta’lim, Portfolio, Utility, AI-tools, Quiz/Game, Telegram Bot va Admin panellardan birini tanlab konstruktorda oching.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white">
            Topildi: {filtered.length} ta
          </span>
        </div>

        {/* Search + ProjectType */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="sm:col-span-7 relative">
            <Search
              className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleLimit(24);
              }}
              data-testid="catalog-search-input"
              aria-label="Shablon qidirish"
              placeholder="Qidirish: quiz, flashcard, pomodoro, telegram bot, chrome, crm..."
              className="w-full rounded-xl pl-9 pr-3 py-2 bg-white/80 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <select
            value={projectType}
            onChange={(e) => {
              setProjectType(e.target.value as 'all' | ProjectBuildType);
              setVisibleLimit(24);
            }}
            aria-label="Loyiha turi bo‘yicha filtrlash"
            className="sm:col-span-5 rounded-xl px-3 py-2 bg-white/80 dark:bg-slate-900/75 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
          >
            <option value="all">Barcha turlar (Website / App / Bot / Game...)</option>
            {BUILD_TYPES.map((bt) => (
              <option key={bt} value={bt}>
                {bt}
              </option>
            ))}
          </select>
        </div>

        {/* 8 Category Tabs */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setVisibleLimit(24);
            }}
            data-testid="catalog-cat-all"
            className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              category === 'all'
                ? palette.solidBgClass
                : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-white/75'
            }`}
          >
            Barchasi ({PROJECT_TEMPLATE_CATALOG.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setVisibleLimit(24);
              }}
              data-testid={`catalog-cat-${cat}`}
              className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                category === cat
                  ? palette.solidBgClass
                  : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-white/75'
              }`}
            >
              {TEMPLATE_CATEGORY_META[cat].label[locale]}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Grid */}
      {shown.length === 0 ? (
        <div className="rounded-[20px] bg-white/50 dark:bg-white/5 border border-white/50 dark:border-white/10 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
          Hech qanday shablon topilmadi. Qidiruv so‘zini o‘zgartiring.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {shown.map((tpl) => (
            <article
              key={tpl.id}
              data-testid={`template-card-${tpl.id}`}
              className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {TEMPLATE_CATEGORY_META[tpl.category].label[locale]} · {tpl.projectType}
                  </span>
                  {tpl.activityHint && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                      {tpl.activityHint}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {tpl.name}
                </h3>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {tpl.description}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {tpl.pages.map((p) => (
                    <span
                      key={p}
                      className="px-2 py-0.5 rounded-md bg-slate-900/6 dark:bg-white/8 text-[10px] text-slate-600 dark:text-slate-300"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-900/8 dark:border-white/10">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {tpl.stack.join(' · ')}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTemplate(tpl)}
                  data-testid={`template-use-${tpl.id}`}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer ${palette.softBgClass} ${palette.textAccentClass}`}
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Konstruktorda ochish</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {visibleLimit < filtered.length && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleLimit((prev) => prev + 24)}
            data-testid="catalog-load-more"
            className="px-5 py-2.5 rounded-full bg-slate-900/8 dark:bg-white/12 text-xs font-semibold text-slate-800 dark:text-white hover:bg-slate-900/14 cursor-pointer"
          >
            Yana 24 ta ko‘rsatish ({filtered.length - visibleLimit} ta qoldi)
          </button>
        </div>
      )}
    </div>
  );
}
