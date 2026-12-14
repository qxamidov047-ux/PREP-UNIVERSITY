import {
  BookOpenCheck,
  Check,
  Clock,
  Copy,
  Eraser,
  FilePenLine,
  Highlighter,
  Languages,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CDI_LANGUAGE_PACKS,
  countWritingWords,
  formatCdiClock,
  getCdiLanguagePack,
  type CdiAiWritingReport,
  type CdiGradeSummary,
  type CdiLanguageId,
} from '../../utils/cdiLanguageEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import { CdiSplitExamModal } from './CdiSplitExamModal';

interface LanguagesCdiSectionViewProps {
  accentColor: AccentColorId;
}

type LanguageModeTab = 'reading' | 'writing';
type WritingContrast = 'glass' | 'light' | 'yellow';

export function LanguagesCdiSectionView({ accentColor }: LanguagesCdiSectionViewProps) {
  const palette = getAccentPalette(accentColor);
  const [selectedLangId, setSelectedLangId] = useState<CdiLanguageId>('english');
  const [modeTab, setModeTab] = useState<LanguageModeTab>('reading');
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [lastScores, setLastScores] = useState<Partial<Record<CdiLanguageId, CdiGradeSummary>>>({});

  // CDI Writing Mode state (kept per language so switching preserves drafts)
  const [essaysByLang, setEssaysByLang] = useState<Partial<Record<CdiLanguageId, string>>>({});
  const [writingContrast, setWritingContrast] = useState<WritingContrast>('glass');
  const [writingSeconds, setWritingSeconds] = useState(30 * 60);
  const [isWritingTimerRunning, setIsWritingTimerRunning] = useState(false);
  const [aiWritingLoading, setAiWritingLoading] = useState(false);
  const [aiWritingError, setAiWritingError] = useState<string | null>(null);
  const [aiWritingReports, setAiWritingReports] = useState<
    Partial<Record<CdiLanguageId, CdiAiWritingReport>>
  >({});
  const [copiedCorrected, setCopiedCorrected] = useState(false);

  const pack = getCdiLanguagePack(selectedLangId);
  const essayText = essaysByLang[selectedLangId] ?? '';
  const wordCount = countWritingWords(essayText);
  const activeWritingReport = aiWritingReports[selectedLangId];
  const lastLangScore = lastScores[selectedLangId];

  useEffect(() => {
    setWritingSeconds(pack.writingTask.recommendedMinutes * 60);
    setIsWritingTimerRunning(false);
    setAiWritingError(null);
    setCopiedCorrected(false);
  }, [selectedLangId, pack.writingTask.recommendedMinutes]);

  useEffect(() => {
    if (!isWritingTimerRunning) return;
    const timer = window.setInterval(() => {
      setWritingSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isWritingTimerRunning]);

  const handleCheckWriting = async () => {
    setAiWritingError(null);
    setAiWritingLoading(true);
    try {
      const res = await fetch('/api/ai/cdi/check-writing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          languageId: pack.id,
          languageNameUz: pack.nameUz,
          nativeName: pack.nativeName,
          promptTitle: pack.writingTask.title,
          promptText: pack.writingTask.prompt,
          essayText,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        report?: CdiAiWritingReport;
      };
      if (!res.ok || !data.report) {
        setAiWritingError(
          data.error || 'AI writing tekshiruvida xatolik yuz berdi. Qayta urinib ko‘ring.',
        );
        return;
      }
      setAiWritingReports((prev) => ({ ...prev, [pack.id]: data.report }));
    } catch {
      setAiWritingError('Server bilan aloqa o‘rnatilmadi. Internet yoki serverni tekshiring.');
    } finally {
      setAiWritingLoading(false);
    }
  };

  const handleCopyCorrected = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCorrected(true);
      window.setTimeout(() => setCopiedCorrected(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const writingEditorClass =
    writingContrast === 'yellow'
      ? 'bg-[#fdf6d8] text-[#1f1c12] border-[#d6c98e] placeholder:text-[#7c7148]'
      : writingContrast === 'light'
        ? 'bg-white text-slate-900 border-slate-300 placeholder:text-slate-400'
        : 'bg-slate-950/35 dark:bg-white/[0.06] text-slate-900 dark:text-white border-white/50 dark:border-white/15 placeholder:text-slate-500 dark:placeholder:text-white/40';

  return (
    <div data-testid="section-languages-content" className="animate-glass-in flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div className="flex items-center gap-2.5">
          <Languages className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Tillar va CDI Testlar
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              7 til bo‘yicha haqiqiy CDI split-screen imtihon, Arab tili RTL va Gemini AI tahlilchi.
            </p>
          </div>
        </div>
        <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/60 dark:bg-white/10 border border-white/60 dark:border-white/15 text-slate-800 dark:text-slate-200">
          7 Til · CDI + AI Mentor
        </span>
      </div>

      {/* 7 Language Cards / Tabs */}
      <div
        role="tablist"
        aria-label="7 ta til bo'limlari"
        data-testid="cdi-language-cards"
        className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5"
      >
        {CDI_LANGUAGE_PACKS.map((lang) => {
          const isSelected = lang.id === selectedLangId;
          const score = lastScores[lang.id];
          return (
            <button
              key={lang.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedLangId(lang.id)}
              data-testid={`cdi-lang-tab-${lang.id}`}
              className={`group relative rounded-[18px] border p-3 text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                isSelected
                  ? `${palette.solidBgClass} border-transparent shadow-md scale-[1.01]`
                  : 'bg-white/55 dark:bg-white/[0.07] border-white/60 dark:border-white/12 text-slate-900 dark:text-white hover:bg-white/80 dark:hover:bg-white/14'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-lg leading-none" aria-hidden="true">
                  {lang.flag}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-900/8 dark:bg-white/12 opacity-75'
                  }`}
                >
                  {lang.dir === 'rtl' ? 'RTL' : lang.shortCode}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold leading-tight">{lang.nameUz}</p>
              <p className="text-[11px] opacity-75 truncate">{lang.nativeName}</p>
              {score && (
                <span className="text-[10px] font-bold tabular-nums opacity-90">
                  Oxirgi: {score.correctCount}/{score.totalQuestions} ({score.estimatedCefr})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Language Workspace */}
      <div className="rounded-[24px] bg-white/55 dark:bg-white/[0.06] border border-white/65 dark:border-white/14 p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl" aria-hidden="true">
              {pack.flag}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {pack.nameUz}
                </h2>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${pack.badgeClass}`}>
                  {pack.examStandard}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {pack.dir === 'rtl'
                  ? 'O‘ngdan chapga (RTL) o‘qish va yozish yo‘nalishi avtomatik yoqilgan.'
                  : `${pack.nativeName} · CDI standart test va AI insho tahlili.`}
              </p>
            </div>
          </div>

          {/* 2 Mode Tabs inside selected language */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setModeTab('reading')}
              data-testid="lang-mode-reading"
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                modeTab === 'reading'
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-white hover:bg-slate-900/14 dark:hover:bg-white/18'
              }`}
            >
              <BookOpenCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>CDI Test (Reading / Grammar)</span>
            </button>

            <button
              type="button"
              onClick={() => setModeTab('writing')}
              data-testid="lang-mode-writing"
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                modeTab === 'writing'
                  ? palette.solidBgClass
                  : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-white hover:bg-slate-900/14 dark:hover:bg-white/18'
              }`}
            >
              <FilePenLine className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>AI Writing Tekshiruv (Insho va Matn tahlili)</span>
            </button>
          </div>
        </div>

        {/* TAB 1: CDI READING / GRAMMAR LAUNCHER */}
        {modeTab === 'reading' && (
          <div
            data-testid="cdi-reading-tab-panel"
            className={`rounded-[20px] bg-gradient-to-br ${pack.accentGradient} border border-white/60 dark:border-white/14 p-5 flex flex-col gap-4`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {pack.readingTest.subtitle}
                </p>
                <h3
                  dir={pack.dir}
                  className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
                >
                  {pack.readingTest.title}
                </h3>
                <p
                  dir={pack.dir}
                  className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 line-clamp-2 opacity-90"
                >
                  {pack.readingTest.paragraphs[0]?.text}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsExamModalOpen(true)}
                data-testid="cdi-start-test-btn"
                className={`inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full text-sm font-bold cursor-pointer shadow-md transition-transform active:scale-95 ${palette.solidBgClass}`}
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>CDI Testni boshlash</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-800 dark:text-slate-200">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/55 dark:bg-white/10">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                25 daqiqa taymer
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/55 dark:bg-white/10">
                <Highlighter className="w-3.5 h-3.5" aria-hidden="true" />
                Matn marker (Highlight)
              </span>
              <span className="px-3 py-1 rounded-full bg-white/55 dark:bg-white/10">
                MCQ · True/False/Not Given · Fill-in-blanks
              </span>
              <span className="px-3 py-1 rounded-full bg-white/55 dark:bg-white/10">
                Light / Dark / Yellow rejimlar
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-500/20 text-sky-800 dark:text-sky-200">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Post-test AI Xatolar Tahlilchisi
              </span>
            </div>

            {lastLangScore && (
              <div className="rounded-2xl bg-white/60 dark:bg-slate-950/35 border border-white/60 dark:border-white/12 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span>
                  So‘nggi natija: <strong>{lastLangScore.correctCount}/{lastLangScore.totalQuestions}</strong> ({lastLangScore.scorePercent}%) · Taxminiy daraja: <strong>{lastLangScore.estimatedCefr}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setIsExamModalOpen(true)}
                  className={`font-semibold underline cursor-pointer ${palette.textAccentClass}`}
                >
                  Qayta topshirish
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CDI WRITING MODE + GEMINI AI WRITING CHECKER */}
        {modeTab === 'writing' && (
          <div data-testid="cdi-writing-tab-panel" className="flex flex-col gap-4">
            {/* Split-Screen Writing Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Pane: Task Prompt + Live Word Counter + Timer */}
              <div className="lg:col-span-5 rounded-[20px] bg-white/65 dark:bg-white/[0.06] border border-white/70 dark:border-white/14 p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                      CDI Writing Topshirig‘i
                    </span>
                    <div
                      data-testid="cdi-writing-timer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/8 dark:bg-white/10 text-xs font-bold tabular-nums"
                    >
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{formatCdiClock(writingSeconds)}</span>
                    </div>
                  </div>

                  <h3
                    dir={pack.dir}
                    className="text-base sm:text-lg font-bold text-slate-900 dark:text-white"
                  >
                    {pack.writingTask.title}
                  </h3>
                  <p
                    dir={pack.dir}
                    className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200"
                  >
                    {pack.writingTask.prompt}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-900/10 dark:border-white/12">
                  {/* Live Word Counter */}
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      So‘zlar hisoblagichi (Min: {pack.writingTask.minWords})
                    </span>
                    <span
                      data-testid="cdi-writing-word-count"
                      className={`px-3 py-0.5 rounded-full font-bold tabular-nums ${
                        wordCount >= pack.writingTask.minWords
                          ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                          : 'bg-sky-500/15 text-sky-700 dark:text-sky-200'
                      }`}
                    >
                      {wordCount} so‘z
                    </span>
                  </div>

                  {/* Writing Controls: Timer & Starter & Contrast */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsWritingTimerRunning((r) => !r)}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 hover:bg-slate-900/15 dark:hover:bg-white/20 cursor-pointer"
                    >
                      {isWritingTimerRunning ? (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isWritingTimerRunning ? 'Pauza' : 'Taymer'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsWritingTimerRunning(false);
                        setWritingSeconds(pack.writingTask.recommendedMinutes * 60);
                      }}
                      aria-label="Taymerni qayta sozlash"
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-900/8 dark:bg-white/12 hover:bg-slate-900/15 dark:hover:bg-white/20 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setEssaysByLang((prev) => ({
                          ...prev,
                          [pack.id]: pack.writingTask.sampleStarter,
                        }))
                      }
                      data-testid="cdi-writing-sample-btn"
                      className="h-8 px-3 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-200 hover:bg-sky-500/25 cursor-pointer"
                    >
                      Namuna matn
                    </button>

                    {essayText && (
                      <button
                        type="button"
                        onClick={() =>
                          setEssaysByLang((prev) => ({ ...prev, [pack.id]: '' }))
                        }
                        aria-label="Matnni tozalash"
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-full text-xs text-rose-500 hover:bg-rose-500/15 cursor-pointer"
                      >
                        <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Pane: Clean Editor + Submit to Gemini AI */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Matn muharriri ({pack.dir.toUpperCase()})
                  </span>
                  <div className="inline-flex items-center gap-1 rounded-full bg-slate-900/8 dark:bg-white/10 p-0.5 text-[11px] font-semibold">
                    {(['glass', 'light', 'yellow'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setWritingContrast(mode)}
                        className={`px-2.5 py-1 rounded-full capitalize cursor-pointer ${
                          writingContrast === mode
                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={9}
                  dir={pack.dir}
                  value={essayText}
                  onChange={(e) =>
                    setEssaysByLang((prev) => ({ ...prev, [pack.id]: e.target.value }))
                  }
                  placeholder={
                    pack.dir === 'rtl'
                      ? 'اكتب مقالتك هنا باللغة العربية...'
                      : `${pack.nameUz}da insho yoki akademik matningizni shu yerga yozing...`
                  }
                  data-testid="cdi-writing-editor"
                  className={`w-full rounded-[20px] border p-4 text-sm sm:text-[15px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-400/50 transition-colors ${writingEditorClass}`}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    Gemini AI daraja, xatolar va mukammal tahrirlangan variantni O‘zbekcha izoh bilan qaytaradi.
                  </span>
                  <button
                    type="button"
                    disabled={aiWritingLoading || essayText.trim().length < 20}
                    onClick={handleCheckWriting}
                    data-testid="cdi-check-writing-btn"
                    className={`inline-flex items-center gap-2 min-h-[42px] px-5 rounded-full text-xs sm:text-sm font-bold cursor-pointer transition-transform active:scale-95 disabled:opacity-55 ${palette.solidBgClass}`}
                  >
                    {aiWritingLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {aiWritingLoading ? 'AI tekshirmoqda...' : 'AI bilan tekshirish'}
                    </span>
                  </button>
                </div>

                {aiWritingError && (
                  <div
                    role="alert"
                    data-testid="cdi-writing-error"
                    className="rounded-2xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
                  >
                    {aiWritingError}
                  </div>
                )}
              </div>
            </div>

            {/* Structured Gemini AI Writing Report */}
            {activeWritingReport && (
              <div
                data-testid="cdi-writing-report"
                className="rounded-[22px] border border-sky-400/35 bg-sky-500/10 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/20 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-sky-500 dark:text-sky-300" aria-hidden="true" />
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      AI Writing Tahlili ({pack.nameUz})
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-3.5 py-1 rounded-full text-xs font-bold ${palette.solidBgClass}`}>
                      CEFR: {activeWritingReport.cefrLevel}
                    </span>
                    <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-700 dark:text-emerald-200">
                      IELTS Band: {activeWritingReport.ieltsBand}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/60 dark:bg-white/12 tabular-nums">
                      {activeWritingReport.overallScorePct}%
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  {activeWritingReport.overallFeedbackUz}
                </p>

                {/* Mistakes Breakdown */}
                {activeWritingReport.mistakes.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Xatolar tahlili (Grammar, Spelling, Vocabulary, Coherence)
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {activeWritingReport.mistakes.map((m, idx) => (
                        <div
                          key={`${m.category}-${idx}`}
                          className="rounded-2xl bg-white/75 dark:bg-slate-950/45 border border-white/60 dark:border-white/12 p-3.5 space-y-1 text-xs sm:text-sm"
                        >
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-700 dark:text-amber-200">
                            {m.category}
                          </span>
                          <p dir={pack.dir} className="font-medium">
                            <span className="line-through text-rose-500">{m.original}</span>{' '}
                            <span className="mx-1">→</span>{' '}
                            <span className="text-emerald-600 dark:text-emerald-300 font-bold">
                              {m.correction}
                            </span>
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {m.explanationUz}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Corrected & Improved Version */}
                <div className="rounded-2xl bg-white/80 dark:bg-slate-950/55 border border-emerald-400/35 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      To‘g‘irlangan va mukammallashtirilgan variant
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopyCorrected(activeWritingReport.correctedVersion)}
                      className="inline-flex items-center gap-1 h-7 px-3 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 cursor-pointer"
                    >
                      {copiedCorrected ? (
                        <Check className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>{copiedCorrected ? 'Nusxalandi' : 'Nusxalash'}</span>
                    </button>
                  </div>
                  <p
                    dir={pack.dir}
                    className="text-sm sm:text-[15px] leading-relaxed text-slate-900 dark:text-white whitespace-pre-wrap"
                  >
                    {activeWritingReport.correctedVersion}
                  </p>

                  {activeWritingReport.improvements.length > 0 && (
                    <div className="pt-2 border-t border-slate-900/10 dark:border-white/10 flex flex-wrap gap-2">
                      {activeWritingReport.improvements.map((imp, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-400/25"
                        >
                          <strong dir={pack.dir}>{imp.phrase}</strong>
                          <span className="opacity-75">— {imp.reasonUz}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Authentic Split-Screen CDI Reading Overlay */}
      {isExamModalOpen && (
        <CdiSplitExamModal
          pack={pack}
          accentColor={accentColor}
          onClose={() => setIsExamModalOpen(false)}
          onRecordExamScore={(summary) =>
            setLastScores((prev) => ({ ...prev, [summary.languageId]: summary }))
          }
        />
      )}
    </div>
  );
}
