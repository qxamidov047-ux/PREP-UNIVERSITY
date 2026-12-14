import {
  CheckCircle2,
  Clock,
  Eraser,
  Flag,
  Highlighter,
  Loader2,
  RotateCcw,
  Sparkles,
  Sun,
  Moon,
  Eye,
  X,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  formatCdiClock,
  gradeCdiTest,
  type CdiAiErrorAnalysisReport,
  type CdiGradeSummary,
  type CdiLanguagePack,
} from '../../utils/cdiLanguageEngine';
import type { AccentColorId } from '../../utils/sections';
import { getAccentPalette } from '../../utils/sections';

type CdiContrastMode = 'dark' | 'light' | 'yellow';
type CdiFontSize = 'sm' | 'md' | 'lg';
type HighlightColorId = 'yellow' | 'cyan' | 'rose';

interface PassageHighlight {
  id: string;
  paragraphLabel: string;
  text: string;
  color: HighlightColorId;
}

interface CdiSplitExamModalProps {
  pack: CdiLanguagePack;
  accentColor: AccentColorId;
  onClose: () => void;
  onRecordExamScore?: (summary: CdiGradeSummary) => void;
}

const HIGHLIGHT_CLASSES: Record<HighlightColorId, Record<CdiContrastMode, string>> = {
  yellow: {
    dark: 'bg-amber-300/35 text-amber-100 ring-1 ring-amber-300/50',
    light: 'bg-amber-200/90 text-slate-950 ring-1 ring-amber-400/60',
    yellow: 'bg-amber-300/80 text-[#1f1c12] ring-1 ring-amber-600/40',
  },
  cyan: {
    dark: 'bg-cyan-400/30 text-cyan-100 ring-1 ring-cyan-300/45',
    light: 'bg-cyan-200/85 text-slate-950 ring-1 ring-cyan-400/60',
    yellow: 'bg-sky-200/85 text-[#1f1c12] ring-1 ring-sky-500/40',
  },
  rose: {
    dark: 'bg-rose-400/30 text-rose-100 ring-1 ring-rose-300/45',
    light: 'bg-rose-200/85 text-slate-950 ring-1 ring-rose-400/60',
    yellow: 'bg-rose-200/85 text-[#1f1c12] ring-1 ring-rose-500/40',
  },
};

function renderHighlightedParagraph(
  text: string,
  paragraphHighlights: readonly PassageHighlight[],
  contrast: CdiContrastMode,
  onRemoveHighlight: (id: string) => void,
) {
  if (paragraphHighlights.length === 0) {
    return <span>{text}</span>;
  }

  // Build non-overlapping ranges for highlighted snippets inside this paragraph
  const spans: Array<{ start: number; end: number; hl: PassageHighlight }> = [];
  for (const hl of paragraphHighlights) {
    const idx = text.indexOf(hl.text);
    if (idx === -1) continue;
    const end = idx + hl.text.length;
    const overlaps = spans.some((s) => idx < s.end && end > s.start);
    if (!overlaps) {
      spans.push({ start: idx, end, hl });
    }
  }
  spans.sort((a, b) => a.start - b.start);

  if (spans.length === 0) return <span>{text}</span>;

  const nodes: Array<{ key: string; slice: string; hl?: PassageHighlight }> = [];
  let cursor = 0;
  for (const s of spans) {
    if (s.start > cursor) {
      nodes.push({ key: `t-${cursor}`, slice: text.slice(cursor, s.start) });
    }
    nodes.push({ key: s.hl.id, slice: text.slice(s.start, s.end), hl: s.hl });
    cursor = s.end;
  }
  if (cursor < text.length) {
    nodes.push({ key: `t-${cursor}`, slice: text.slice(cursor) });
  }

  return (
    <>
      {nodes.map((node) =>
        node.hl ? (
          <mark
            key={node.key}
            onClick={() => onRemoveHighlight(node.hl!.id)}
            title="Ajratishni olib tashlash uchun bosing"
            className={`rounded px-0.5 py-[1px] cursor-pointer transition-opacity hover:opacity-80 ${HIGHLIGHT_CLASSES[node.hl.color][contrast]}`}
          >
            {node.slice}
          </mark>
        ) : (
          <span key={node.key}>{node.slice}</span>
        ),
      )}
    </>
  );
}

export function CdiSplitExamModal({
  pack,
  accentColor,
  onClose,
  onRecordExamScore,
}: CdiSplitExamModalProps) {
  const palette = getAccentPalette(accentColor);
  const test = pack.readingTest;
  const [contrast, setContrast] = useState<CdiContrastMode>('dark');
  const [fontSize, setFontSize] = useState<CdiFontSize>('md');
  const [secondsLeft, setSecondsLeft] = useState(test.durationSec);
  const [activeIndex, setActiveIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [highlightColor, setHighlightColor] = useState<HighlightColorId>('yellow');
  const [highlights, setHighlights] = useState<PassageHighlight[]>([]);
  const [highlightNotice, setHighlightNotice] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<CdiGradeSummary | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiReport, setAiReport] = useState<CdiAiErrorAnalysisReport | null>(null);

  const isRtl = pack.dir === 'rtl';

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  useEffect(() => {
    if (submittedSummary) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          const autoGrade = gradeCdiTest(pack, answers);
          setSubmittedSummary(autoGrade);
          onRecordExamScore?.(autoGrade);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [submittedSummary, pack, answers, onRecordExamScore]);

  const handleFinishTest = () => {
    const summary = gradeCdiTest(pack, answers);
    setSubmittedSummary(summary);
    setAiError(null);
    setAiReport(null);
    onRecordExamScore?.(summary);
  };

  const handleRetryTest = () => {
    setAnswers({});
    setFlaggedIds([]);
    setHighlights([]);
    setSecondsLeft(test.durationSec);
    setActiveIndex(0);
    setSubmittedSummary(null);
    setAiError(null);
    setAiReport(null);
  };

  const handleToggleFlag = (qId: string) => {
    setFlaggedIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId],
    );
  };

  const handleHighlightSelection = () => {
    const sel = window.getSelection();
    const selectedText = sel?.toString().trim() ?? '';
    if (!selectedText || selectedText.length < 2) {
      setHighlightNotice('Matndan biror so‘z yoki jumlani belgilang, so‘ng tugmani bosing.');
      return;
    }

    const matchedParagraph = test.paragraphs.find((p) => p.text.includes(selectedText));
    if (!matchedParagraph) {
      setHighlightNotice('Faqat chap tarafdagi o‘qish matni ichidan parcha belgilang.');
      return;
    }

    setHighlights((prev) => {
      const exists = prev.some(
        (h) => h.paragraphLabel === matchedParagraph.label && h.text === selectedText,
      );
      if (exists) return prev;
      return [
        ...prev,
        {
          id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          paragraphLabel: matchedParagraph.label,
          text: selectedText,
          color: highlightColor,
        },
      ];
    });
    setHighlightNotice(null);
    sel?.removeAllRanges();
  };

  const handleAnalyzeWithAi = async () => {
    if (!submittedSummary || submittedSummary.wrongItems.length === 0) return;
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/ai/cdi/analyze-errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          languageId: pack.id,
          languageNameUz: pack.nameUz,
          passageTitle: test.title,
          passageText: test.paragraphs.map((p) => `${p.label}. ${p.text}`).join('\n\n'),
          mistakes: submittedSummary.wrongItems.map((m) => ({
            questionId: m.questionId,
            number: m.number,
            prompt: m.prompt,
            userAnswer: m.userAnswer,
            correctAnswer: m.correctAnswer,
            skillTag: m.skillTag,
          })),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        analysis?: CdiAiErrorAnalysisReport;
      };
      if (!res.ok || !data.analysis) {
        setAiError(data.error || 'AI tahlilini yuklab bo‘lmadi. Qayta urinib ko‘ring.');
        return;
      }
      setAiReport(data.analysis);
    } catch {
      setAiError('Server bilan aloqa o‘rnatilmadi. Internet yoki server holatini tekshiring.');
    } finally {
      setAiLoading(false);
    }
  };

  const shellTone =
    contrast === 'dark'
      ? 'bg-[#0b101b] text-slate-100 border-white/15'
      : contrast === 'yellow'
        ? 'bg-[#fdf6d8] text-[#1f1c12] border-[#d6c98e]'
        : 'bg-slate-50 text-slate-900 border-slate-300';

  const paneTone =
    contrast === 'dark'
      ? 'bg-white/[0.045] border-white/12'
      : contrast === 'yellow'
        ? 'bg-[#fffbe9] border-[#dfd39e]'
        : 'bg-white border-slate-200 shadow-sm';

  const headerTone =
    contrast === 'dark'
      ? 'bg-[#070b14] border-white/12'
      : contrast === 'yellow'
        ? 'bg-[#f4ebc0] border-[#d6c98e]'
        : 'bg-white border-slate-200';

  const textSizeClass =
    fontSize === 'sm'
      ? 'text-[13.5px] leading-relaxed'
      : fontSize === 'lg'
        ? 'text-[17px] leading-relaxed'
        : 'text-[15px] leading-relaxed';

  const currentQuestion = test.questions[activeIndex] ?? test.questions[0];
  const answeredCount = test.questions.filter((q) => Boolean((answers[q.id] ?? '').trim())).length;

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${pack.nameUz} CDI Exam Interface`}
      data-testid="cdi-split-exam-modal"
      data-cdi-contrast={contrast}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-md p-2 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full max-w-[1360px] h-[94vh] rounded-[24px] sm:rounded-[28px] border flex flex-col overflow-hidden shadow-[0_28px_90px_rgba(0,0,0,0.65)] transition-colors ${shellTone}`}
      >
        {/* CDI Top Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-5 py-2.5 border-b shrink-0 ${headerTone}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl leading-none" aria-hidden="true">
              {pack.flag}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm sm:text-base font-bold truncate">
                  {pack.nameUz} · CDI Simulyator
                </p>
                {isRtl && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-500 border border-emerald-500/30">
                    RTL
                  </span>
                )}
              </div>
              <p className="text-[11px] opacity-70 truncate">{test.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Countdown Timer */}
            <div
              data-testid="cdi-exam-timer"
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-bold tabular-nums border ${
                secondsLeft < 180
                  ? contrast === 'dark'
                    ? 'bg-rose-500/20 text-rose-400 border-rose-400/40'
                    : 'bg-rose-100 text-rose-700 border-rose-400/60'
                  : contrast === 'dark'
                    ? 'bg-sky-500/15 text-sky-300 border-sky-400/30'
                    : 'bg-sky-100 text-sky-800 border-sky-400/50'
              }`}
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{formatCdiClock(secondsLeft)}</span>
            </div>

            {/* Font Size Toggles */}
            <div className="inline-flex items-center rounded-full border border-current/15 p-0.5 text-[11px] font-bold">
              {(['sm', 'md', 'lg'] as const).map((sz, i) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  data-testid={`cdi-font-${sz}`}
                  aria-label={`Shrift o'lchami ${sz}`}
                  className={`px-2 py-1 rounded-full cursor-pointer transition-colors ${
                    fontSize === sz
                      ? 'bg-sky-500 text-white'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {i === 0 ? 'A-' : i === 1 ? 'A' : 'A+'}
                </button>
              ))}
            </div>

            {/* Contrast Toggles (Light / Dark / Yellow) */}
            <div className="inline-flex items-center rounded-full border border-current/15 p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setContrast('dark')}
                data-testid="cdi-contrast-dark"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full cursor-pointer ${
                  contrast === 'dark' ? 'bg-slate-800 text-white' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <Moon className="w-3 h-3" aria-hidden="true" />
                <span className="hidden sm:inline">Dark</span>
              </button>
              <button
                type="button"
                onClick={() => setContrast('light')}
                data-testid="cdi-contrast-light"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full cursor-pointer ${
                  contrast === 'light' ? 'bg-slate-900 text-white' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <Sun className="w-3 h-3" aria-hidden="true" />
                <span className="hidden sm:inline">Light</span>
              </button>
              <button
                type="button"
                onClick={() => setContrast('yellow')}
                data-testid="cdi-contrast-yellow"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full cursor-pointer ${
                  contrast === 'yellow'
                    ? 'bg-amber-400 text-slate-950'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                <Eye className="w-3 h-3" aria-hidden="true" />
                <span className="hidden sm:inline">Yellow</span>
              </button>
            </div>

            {!submittedSummary && (
              <button
                type="button"
                onClick={handleFinishTest}
                data-testid="cdi-finish-btn"
                className={`h-8 px-3.5 rounded-full text-xs font-bold cursor-pointer transition-transform active:scale-95 ${palette.solidBgClass}`}
              >
                Testni yakunlash
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              data-testid="cdi-close-btn"
              aria-label="Imtihon oynasini yopish"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-current/15 hover:bg-current/10 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main Body: Split Screen Exam OR Results Screen */}
        {!submittedSummary ? (
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-3 p-3 sm:p-4 overflow-hidden">
            {/* LEFT PANE: Reading Passage + Text Highlighting Tool */}
            <div
              className={`rounded-[20px] border flex flex-col min-h-0 overflow-hidden ${paneTone}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-current/10 shrink-0">
                <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                  Reading Passage · {test.levelLabel}
                </span>

                <div className="flex items-center gap-1.5">
                  {(['yellow', 'cyan', 'rose'] as const).map((colorId) => (
                    <button
                      key={colorId}
                      type="button"
                      onClick={() => setHighlightColor(colorId)}
                      aria-label={`Marker rangi ${colorId}`}
                      className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform ${
                        colorId === 'yellow'
                          ? 'bg-amber-300'
                          : colorId === 'cyan'
                            ? 'bg-cyan-300'
                            : 'bg-rose-300'
                      } ${
                        highlightColor === colorId
                          ? 'border-current scale-110'
                          : 'border-transparent opacity-70'
                      }`}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={handleHighlightSelection}
                    data-testid="cdi-highlight-btn"
                    className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full text-[11px] font-semibold border border-current/20 hover:bg-current/10 cursor-pointer"
                  >
                    <Highlighter className="w-3 h-3" aria-hidden="true" />
                    <span>Belgilash</span>
                  </button>
                  {highlights.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setHighlights([])}
                      data-testid="cdi-clear-highlights-btn"
                      aria-label="Markerlarni tozalash"
                      className="inline-flex items-center gap-1 h-7 px-2 rounded-full text-[11px] opacity-75 hover:opacity-100 hover:bg-current/10 cursor-pointer"
                    >
                      <Eraser className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {highlightNotice && (
                <div className="px-4 py-1.5 text-[11px] bg-amber-500/15 text-amber-500 border-b border-amber-500/20">
                  {highlightNotice}
                </div>
              )}

              <div
                dir={pack.dir}
                data-testid="cdi-passage-pane"
                className={`flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 select-text ${textSizeClass}`}
              >
                <h2 className="text-lg sm:text-xl font-bold leading-snug">{test.title}</h2>
                {test.paragraphs.map((p) => (
                  <div key={p.label} className="flex gap-3 items-start">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold shrink-0 mt-0.5 bg-sky-500/18 text-sky-400 border border-sky-400/25">
                      {p.label}
                    </span>
                    <p className="flex-1">
                      {renderHighlightedParagraph(
                        p.text,
                        highlights.filter((h) => h.paragraphLabel === p.label),
                        contrast,
                        (id) => setHighlights((prev) => prev.filter((item) => item.id !== id)),
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT PANE: Interactive CDI Questions */}
            <div
              className={`rounded-[20px] border flex flex-col min-h-0 overflow-hidden ${paneTone}`}
            >
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-current/10 shrink-0">
                <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                  Savollar ({answeredCount}/{test.questions.length} javob berildi)
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleFlag(currentQuestion.id)}
                  data-testid="cdi-flag-btn"
                  className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                    flaggedIds.includes(currentQuestion.id)
                      ? 'bg-amber-500/25 text-amber-400 border-amber-400/50'
                      : 'border-current/20 opacity-80 hover:opacity-100'
                  }`}
                >
                  <Flag className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {flaggedIds.includes(currentQuestion.id) ? 'Belgilangan' : 'Flag savol'}
                  </span>
                </button>
              </div>

              <div className={`flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 ${textSizeClass}`}>
                {test.questions.map((q, idx) => {
                  const isFocused = idx === activeIndex;
                  const userVal = answers[q.id] ?? '';
                  const isFlagged = flaggedIds.includes(q.id);

                  return (
                    <div
                      key={q.id}
                      onClick={() => setActiveIndex(idx)}
                      data-testid={`cdi-question-card-${q.number}`}
                      className={`rounded-[18px] border p-4 transition-all ${
                        isFocused
                          ? 'border-sky-400/70 ring-2 ring-sky-400/20'
                          : 'border-current/12 opacity-90'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold bg-sky-500 text-white">
                            {q.number}
                          </span>
                          <span className="text-[11px] font-semibold uppercase tracking-wide opacity-65">
                            {q.type === 'mcq'
                              ? 'Multiple Choice'
                              : q.type === 'tfng'
                                ? 'True / False / Not Given'
                                : 'Fill in the blanks'}
                          </span>
                        </div>
                        {isFlagged && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400">
                            <Flag className="w-3 h-3 fill-current" aria-hidden="true" />
                            Flagged
                          </span>
                        )}
                      </div>

                      <p dir={pack.dir} className="font-medium mb-3">
                        {q.prompt}
                      </p>

                      {q.type === 'fill' ? (
                        <input
                          type="text"
                          dir={pack.dir}
                          value={userVal}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          placeholder="Javobni kiriting..."
                          data-testid={`cdi-input-q${q.number}`}
                          className="w-full min-h-[42px] px-3.5 rounded-xl border border-current/25 bg-transparent focus:outline-none focus:border-sky-400 text-sm font-medium"
                        />
                      ) : (
                        <div
                          dir={q.type === 'mcq' ? pack.dir : 'ltr'}
                          className={`grid gap-2 ${
                            q.type === 'tfng' ? 'grid-cols-3' : 'grid-cols-1'
                          }`}
                        >
                          {(q.options ?? []).map((opt) => {
                            const selected = userVal === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveIndex(idx);
                                  setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                                }}
                                data-testid={`cdi-opt-q${q.number}-${opt.slice(0, 8)}`}
                                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                                  q.type === 'tfng' ? 'text-center font-bold' : ''
                                } ${
                                  selected
                                    ? 'bg-sky-500 text-white border-sky-400 shadow-sm'
                                    : 'border-current/15 hover:border-sky-400/50 hover:bg-sky-500/10'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* RESULTS SCREEN + AI XATOLAR TAHLILCHISI */
          <div
            data-testid="cdi-results-view"
            className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5"
          >
            <div className={`rounded-[22px] border p-5 flex flex-wrap items-center justify-between gap-4 ${paneTone}`}>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-70">
                  {pack.nameUz} · CDI Natijasi
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold mt-1 tabular-nums">
                  {submittedSummary.correctCount} / {submittedSummary.totalQuestions} to‘g‘ri ({submittedSummary.scorePercent}%)
                </h2>
                <p className="text-sm opacity-80 mt-1">
                  Taxminiy daraja: <strong>CEFR {submittedSummary.estimatedCefr}</strong> · Band{' '}
                  <strong>{submittedSummary.estimatedIeltsBand}</strong> · Xatolar:{' '}
                  {submittedSummary.wrongCount}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRetryTest}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full text-xs font-semibold border border-current/20 hover:bg-current/10 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Qayta yechish</span>
                </button>

                {submittedSummary.wrongItems.length > 0 && (
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleAnalyzeWithAi}
                    data-testid="cdi-ai-analyze-btn"
                    className={`inline-flex items-center gap-2 min-h-[40px] px-5 rounded-full text-xs sm:text-sm font-bold cursor-pointer transition-transform active:scale-95 disabled:opacity-60 ${palette.solidBgClass}`}
                  >
                    {aiLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {aiLoading
                        ? 'AI tahlil qilmoqda...'
                        : 'AI bilan xatolarni tahlil qilish'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {aiError && (
              <div
                role="alert"
                data-testid="cdi-ai-error-banner"
                className="rounded-[18px] border border-rose-400/40 bg-rose-500/15 p-4 text-sm text-rose-300"
              >
                {aiError}
              </div>
            )}

            {/* Gemini AI Post-Test Error Breakdown */}
            {aiReport && (
              <div
                data-testid="cdi-ai-analysis-report"
                className="rounded-[22px] border border-sky-400/35 bg-sky-500/10 p-5 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-sky-400" aria-hidden="true" />
                  <h3 className="text-base sm:text-lg font-bold">
                    AI Xatolar Tahlilchisi (O‘zbek tilida)
                  </h3>
                </div>
                <p className="text-sm leading-relaxed">{aiReport.overallFeedbackUz}</p>
                {aiReport.strengthsUz && (
                  <p className="text-xs sm:text-sm text-emerald-400 font-medium">
                    Kuchli tomoningiz: {aiReport.strengthsUz}
                  </p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {aiReport.items.map((item) => (
                    <div
                      key={item.questionId}
                      className={`rounded-2xl border p-4 space-y-1.5 ${paneTone}`}
                    >
                      <p className="text-xs font-bold uppercase text-sky-400">
                        Savol ({item.questionId})
                      </p>
                      <p className="text-xs sm:text-sm">
                        <strong>Sabab:</strong> {item.whyWrongUz}
                      </p>
                      <p className="text-xs sm:text-sm text-amber-400">
                        <strong>Qoida:</strong> {item.ruleUz}
                      </p>
                      <p className="text-xs sm:text-sm text-emerald-400">
                        <strong>Maslahat:</strong> {item.tipUz}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Per-Question Answer Review */}
            <div className="grid grid-cols-1 gap-3">
              {submittedSummary.results.map((r) => (
                <div
                  key={r.questionId}
                  className={`rounded-[18px] border p-4 flex flex-col gap-1.5 ${paneTone}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                      {r.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400" aria-hidden="true" />
                      )}
                      Savol {r.number} · {r.skillTag}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        r.isCorrect
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-rose-500/20 text-rose-400'
                      }`}
                    >
                      {r.isCorrect ? "To'g'ri" : 'Xato'}
                    </span>
                  </div>
                  <p dir={pack.dir} className="text-sm font-medium">
                    {r.prompt}
                  </p>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs mt-1">
                    <span>
                      Sizning javobingiz:{' '}
                      <strong
                        className={
                          r.isCorrect
                            ? contrast === 'dark'
                              ? 'text-emerald-400'
                              : 'text-emerald-700'
                            : contrast === 'dark'
                              ? 'text-rose-400'
                              : 'text-rose-700'
                        }
                      >
                        {r.userAnswer || '(Belgilanmagan)'}
                      </strong>
                    </span>
                    <span>
                      To‘g‘ri javob:{' '}
                      <strong className={contrast === 'dark' ? 'text-emerald-400' : 'text-emerald-700'}>
                        {r.correctAnswer}
                      </strong>
                    </span>
                  </div>
                  <p className="text-xs opacity-75">{r.explanationUz}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Question Palette */}
        {!submittedSummary && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t shrink-0 ${headerTone}`}
          >
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold opacity-70 mr-1 hidden sm:inline">
                Savollar palitrasi:
              </span>
              {test.questions.map((q, idx) => {
                const isCurrent = idx === activeIndex;
                const isAnswered = Boolean((answers[q.id] ?? '').trim());
                const isFlagged = flaggedIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    data-testid={`cdi-palette-${q.number}`}
                    className={`relative w-8 h-8 rounded-lg text-xs font-bold tabular-nums cursor-pointer transition-all border ${
                      isCurrent
                        ? 'bg-sky-500 text-white border-sky-300 scale-105'
                        : isAnswered
                          ? 'bg-emerald-500/25 text-emerald-400 border-emerald-400/50'
                          : 'border-current/20 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {q.number}
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-slate-900" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 h-8 px-3 rounded-full text-xs font-semibold border border-current/20 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Oldingi</span>
              </button>
              <button
                type="button"
                disabled={activeIndex === test.questions.length - 1}
                onClick={() => setActiveIndex((i) => Math.min(test.questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1 h-8 px-3 rounded-full text-xs font-semibold border border-current/20 disabled:opacity-40 cursor-pointer"
              >
                <span>Keyingi</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
