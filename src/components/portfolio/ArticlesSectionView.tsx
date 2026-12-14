import {
  Award,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileText,
  Layers,
  Maximize2,
  Minimize2,
  Plus,
  Printer,
  Search,
  Sparkles,
  ThumbsUp,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ARTICLES_LIBRARY_STORAGE_KEY,
  ARTICLES_SAVED_VOCAB_STORAGE_KEY,
  INITIAL_LIBRARY_ARTICLES,
  buildPrintableArticleHtml,
  filterLibraryArticles,
  getRelatedArticles,
  gradeArticleQuiz,
  validatePdfUploadSize,
  type ArticleCategory,
  type ArticleDifficulty,
  type ArticleStatusFilter,
  type ArticleVocabItem,
  type LibraryArticleItem,
  type SavedVocabFlashcard,
} from '../../utils/articlesLibraryEngine';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  resolveTextDirection,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import type { Locale } from '../../utils/i18n';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';

interface ArticlesSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
}

const DIFFICULTY_OPTIONS: readonly ArticleDifficulty[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'CDI / Exam Prep',
];

const CATEGORY_OPTIONS: readonly ArticleCategory[] = [
  'CDI Guide',
  'Grammar',
  'Vocabulary',
  'Exam Tips',
];

type ReaderFontSize = 'sm' | 'md' | 'lg' | 'xl';

const FONT_SIZE_CLASSES: Record<ReaderFontSize, string> = {
  sm: 'text-[13px] leading-relaxed',
  md: 'text-[15px] leading-relaxed',
  lg: 'text-[17px] leading-[1.75]',
  xl: 'text-[19px] leading-[1.8]',
};

function loadStoredArticles(): LibraryArticleItem[] {
  try {
    const raw = localStorage.getItem(ARTICLES_LIBRARY_STORAGE_KEY);
    if (!raw) return INITIAL_LIBRARY_ARTICLES;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_LIBRARY_ARTICLES;
    const existingIds = new Set(parsed.map((a) => (a as LibraryArticleItem)?.id).filter(Boolean));
    const missingSeeds = INITIAL_LIBRARY_ARTICLES.filter((s) => !existingIds.has(s.id));
    return [...(parsed as LibraryArticleItem[]), ...missingSeeds];
  } catch {
    return INITIAL_LIBRARY_ARTICLES;
  }
}

function loadSavedVocab(): SavedVocabFlashcard[] {
  try {
    const raw = localStorage.getItem(ARTICLES_SAVED_VOCAB_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as SavedVocabFlashcard[]) : [];
  } catch {
    return [];
  }
}

export function ArticlesSectionView({
  locale,
  accentColor,
  onEarnXp,
  onNotifyBanner,
}: ArticlesSectionViewProps) {
  const palette = getAccentPalette(accentColor);

  const [articles, setArticles] = useState<LibraryArticleItem[]>(loadStoredArticles);
  const [savedVocab, setSavedVocab] = useState<SavedVocabFlashcard[]>(loadSavedVocab);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | StudyLanguageCode>('all');
  const [statusFilter, setStatusFilter] = useState<ArticleStatusFilter>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | ArticleDifficulty>('all');

  // Author / Admin mode + Flashcards drawer
  const [isAuthorMode, setIsAuthorMode] = useState(false);
  const [isVocabDrawerOpen, setIsVocabDrawerOpen] = useState(false);
  const [revealedFlashcardIds, setRevealedFlashcardIds] = useState<Record<string, boolean>>({});

  // Author Add/Edit form state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formSummary, setFormSummary] = useState('');
  const [formLang, setFormLang] = useState<StudyLanguageCode>('EN');
  const [formDifficulty, setFormDifficulty] = useState<ArticleDifficulty>('CDI / Exam Prep');
  const [formCategory, setFormCategory] = useState<ArticleCategory>('CDI Guide');
  const [formAuthor, setFormAuthor] = useState('Azizbek Karimov');
  const [formPages, setFormPages] = useState('8');
  const [formMinutes, setFormMinutes] = useState('5');
  const [formTakeaways, setFormTakeaways] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formPdfUrl, setFormPdfUrl] = useState('');
  const [formPdfDataUrl, setFormPdfDataUrl] = useState<string | undefined>(undefined);
  const [formPdfFileName, setFormPdfFileName] = useState<string | undefined>(undefined);
  const [formPdfSizeLabel, setFormPdfSizeLabel] = useState<string | undefined>(undefined);
  const [formVocabTerm, setFormVocabTerm] = useState('');
  const [formVocabTranslation, setFormVocabTranslation] = useState('');
  const [formQuizQuestion, setFormQuizQuestion] = useState('');
  const [formQuizOptionA, setFormQuizOptionA] = useState('');
  const [formQuizOptionB, setFormQuizOptionB] = useState('');
  const [formQuizCorrect, setFormQuizCorrect] = useState<0 | 1>(0);
  const [formError, setFormError] = useState<string | null>(null);

  // Reader modal state
  const [readerArticleId, setReaderArticleId] = useState<string | null>(null);
  const [readerMode, setReaderMode] = useState<'article' | 'pdf'>('article');
  const [readerFontSize, setReaderFontSize] = useState<ReaderFontSize>('md');
  const [isComfortMode, setIsComfortMode] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{
    total: number;
    correct: number;
    passed: boolean;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(ARTICLES_LIBRARY_STORAGE_KEY, JSON.stringify(articles));
    } catch {
      // ignore quota errors
    }
  }, [articles]);

  useEffect(() => {
    try {
      localStorage.setItem(ARTICLES_SAVED_VOCAB_STORAGE_KEY, JSON.stringify(savedVocab));
    } catch {
      // ignore
    }
  }, [savedVocab]);

  const filteredArticles = useMemo(
    () =>
      filterLibraryArticles(articles, {
        query: searchQuery,
        language: langFilter,
        status: statusFilter,
        difficulty: difficultyFilter,
      }),
    [articles, searchQuery, langFilter, statusFilter, difficultyFilter],
  );

  const activeArticle = useMemo(
    () => (readerArticleId ? articles.find((a) => a.id === readerArticleId) ?? null : null),
    [articles, readerArticleId],
  );

  const relatedArticles = useMemo(
    () =>
      activeArticle
        ? getRelatedArticles(articles, activeArticle.id, activeArticle.languageCode)
        : [],
    [articles, activeArticle],
  );

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReaderArticleId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeArticle]);

  const stats = useMemo(() => {
    const completed = articles.filter((a) => a.completed).length;
    const bookmarked = articles.filter((a) => a.bookmarked).length;
    const pdfCount = articles.filter((a) => Boolean(a.pdfDataUrl || a.pdfUrl)).length;
    return { total: articles.length, completed, bookmarked, pdfCount };
  }, [articles]);

  const resetEditor = () => {
    setEditingId(null);
    setFormTitle('');
    setFormSummary('');
    setFormLang('EN');
    setFormDifficulty('CDI / Exam Prep');
    setFormCategory('CDI Guide');
    setFormAuthor('Azizbek Karimov');
    setFormPages('8');
    setFormMinutes('5');
    setFormTakeaways('');
    setFormBody('');
    setFormPdfUrl('');
    setFormPdfDataUrl(undefined);
    setFormPdfFileName(undefined);
    setFormPdfSizeLabel(undefined);
    setFormVocabTerm('');
    setFormVocabTranslation('');
    setFormQuizQuestion('');
    setFormQuizOptionA('');
    setFormQuizOptionB('');
    setFormQuizCorrect(0);
    setFormError(null);
  };

  const openEditorForCreate = () => {
    resetEditor();
    setIsEditorOpen(true);
  };

  const openEditorForEdit = (art: LibraryArticleItem) => {
    setEditingId(art.id);
    setFormTitle(art.title);
    setFormSummary(art.summary);
    setFormLang(art.languageCode);
    setFormDifficulty(art.difficulty);
    setFormCategory(art.category);
    setFormAuthor(art.authorName);
    setFormPages(String(art.pageCount));
    setFormMinutes(String(art.readMinutes));
    setFormTakeaways(art.takeaways.join('\n'));
    setFormBody(art.bodyParagraphs.join('\n\n'));
    setFormPdfUrl(art.pdfUrl ?? '');
    setFormPdfDataUrl(art.pdfDataUrl);
    setFormPdfFileName(art.pdfFileName);
    setFormPdfSizeLabel(art.pdfSizeLabel);
    setFormVocabTerm(art.vocab[0]?.term ?? '');
    setFormVocabTranslation(art.vocab[0]?.translation ?? '');
    setFormQuizQuestion(art.quiz[0]?.question ?? '');
    setFormQuizOptionA(art.quiz[0]?.options[0] ?? '');
    setFormQuizOptionB(art.quiz[0]?.options[1] ?? '');
    setFormQuizCorrect((art.quiz[0]?.correctIndex === 1 ? 1 : 0) as 0 | 1);
    setFormError(null);
    setIsEditorOpen(true);
  };

  const handlePdfUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validatePdfUploadSize(file.size);
    if (!check.ok) {
      setFormError(check.error ?? 'PDF hajmi juda katta.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormPdfDataUrl(reader.result);
        setFormPdfFileName(file.name);
        setFormPdfSizeLabel(`${Math.max(1, Math.round(file.size / 1024))} KB`);
        setFormError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveArticle = (e: FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim();
    const summary = formSummary.trim();
    if (!title || !summary) {
      setFormError('Maqola sarlavhasi va qisqa mazmuni kiritilishi shart.');
      return;
    }
    const trimmedPdfUrl = formPdfUrl.trim();
    if (
      trimmedPdfUrl &&
      !trimmedPdfUrl.startsWith('/') &&
      !trimmedPdfUrl.startsWith('https://') &&
      !trimmedPdfUrl.startsWith('http://')
    ) {
      setFormError('PDF URL faqat https:// yoki /assets/... ko‘rinishida bo‘lishi kerak.');
      return;
    }

    const takeaways = formTakeaways
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const bodyParagraphs = formBody
      .split(/\n{2,}|\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const existing = editingId ? articles.find((a) => a.id === editingId) : undefined;
    const vocab: ArticleVocabItem[] =
      formVocabTerm.trim() && formVocabTranslation.trim()
        ? [
            {
              id: existing?.vocab[0]?.id ?? `v-${Date.now()}`,
              term: formVocabTerm.trim(),
              translation: formVocabTranslation.trim(),
              example: summary,
              languageCode: formLang,
            },
          ]
        : existing?.vocab
          ? [...existing.vocab]
          : [];

    const quiz =
      formQuizQuestion.trim() && formQuizOptionA.trim() && formQuizOptionB.trim()
        ? [
            {
              id: existing?.quiz[0]?.id ?? `q-${Date.now()}`,
              question: formQuizQuestion.trim(),
              options: [formQuizOptionA.trim(), formQuizOptionB.trim()],
              correctIndex: formQuizCorrect,
              explanation: 'Muallif tomonidan kiritilgan tekshiruv savoli.',
            },
          ]
        : existing?.quiz
          ? [...existing.quiz]
          : [];

    const nextItem: LibraryArticleItem = {
      id: editingId ?? `art-${Date.now()}`,
      title,
      summary,
      languageCode: formLang,
      difficulty: formDifficulty,
      category: formCategory,
      pageCount: Math.max(1, Number.parseInt(formPages, 10) || 6),
      readMinutes: Math.max(1, Number.parseInt(formMinutes, 10) || 4),
      authorName: formAuthor.trim() || 'Azizbek Karimov',
      publishedAt: existing?.publishedAt ?? new Date().toISOString().slice(0, 10),
      takeaways: takeaways.length ? takeaways : [summary],
      bodyParagraphs: bodyParagraphs.length ? bodyParagraphs : [summary],
      pdfUrl: trimmedPdfUrl || undefined,
      pdfDataUrl: formPdfDataUrl,
      pdfFileName: formPdfFileName,
      pdfSizeLabel: formPdfSizeLabel,
      viewsCount: existing?.viewsCount ?? 1,
      downloadsCount: existing?.downloadsCount ?? 0,
      helpfulCount: existing?.helpfulCount ?? 0,
      helpfulByMe: existing?.helpfulByMe,
      bookmarked: existing?.bookmarked,
      completed: existing?.completed,
      quizPassed: existing?.quizPassed,
      xpReward: existing?.xpReward ?? 35,
      vocab,
      quiz,
    };

    if (editingId) {
      setArticles((prev) => prev.map((a) => (a.id === editingId ? nextItem : a)));
      onNotifyBanner?.(`Maqola yangilandi: ${title}`);
    } else {
      setArticles((prev) => [nextItem, ...prev]);
      onNotifyBanner?.(`Yangi maqola chop etildi: ${title}`);
    }
    setIsEditorOpen(false);
    resetEditor();
  };

  const handleDeleteArticle = (id: string) => {
    setArticles((prev) => prev.filter((a) => a.id !== id));
    if (readerArticleId === id) setReaderArticleId(null);
  };

  const handleOpenArticle = (art: LibraryArticleItem, preferredMode: 'article' | 'pdf' = 'article') => {
    setArticles((prev) =>
      prev.map((a) => (a.id === art.id ? { ...a, viewsCount: a.viewsCount + 1 } : a)),
    );
    const hasPdf = Boolean(art.pdfDataUrl || art.pdfUrl);
    setReaderMode(preferredMode === 'pdf' && hasPdf ? 'pdf' : 'article');
    setQuizAnswers({});
    setQuizResult(null);
    setIsFullscreen(false);
    setReaderArticleId(art.id);
  };

  const handleToggleBookmark = (id: string) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, bookmarked: !a.bookmarked } : a)),
    );
  };

  const handleToggleHelpful = (id: string) => {
    setArticles((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const nextLiked = !a.helpfulByMe;
        return {
          ...a,
          helpfulByMe: nextLiked,
          helpfulCount: Math.max(0, a.helpfulCount + (nextLiked ? 1 : -1)),
        };
      }),
    );
  };

  const handleMarkCompleted = (art: LibraryArticleItem) => {
    if (art.completed) return;
    setArticles((prev) =>
      prev.map((a) => (a.id === art.id ? { ...a, completed: true } : a)),
    );
    onEarnXp?.(art.xpReward, `${art.title} o‘qib tugatildi`);
  };

  const handleDownloadArticle = (art: LibraryArticleItem) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === art.id ? { ...a, downloadsCount: a.downloadsCount + 1 } : a)),
    );
    const pdfSrc = art.pdfDataUrl || art.pdfUrl;
    if (pdfSrc) {
      const link = document.createElement('a');
      link.href = pdfSrc;
      link.download = art.pdfFileName || `${art.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    const html = buildPrintableArticleHtml(art);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${art.id}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveVocabCard = (art: LibraryArticleItem, vocab: ArticleVocabItem) => {
    const exists = savedVocab.some(
      (v) => v.term.toLowerCase() === vocab.term.toLowerCase() && v.languageCode === vocab.languageCode,
    );
    if (exists) {
      setSavedVocab((prev) =>
        prev.filter(
          (v) => !(v.term.toLowerCase() === vocab.term.toLowerCase() && v.languageCode === vocab.languageCode),
        ),
      );
      return;
    }
    const card: SavedVocabFlashcard = {
      id: `fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      articleId: art.id,
      articleTitle: art.title,
      term: vocab.term,
      translation: vocab.translation,
      example: vocab.example,
      languageCode: vocab.languageCode,
      mastered: false,
      savedAt: new Date().toISOString().slice(0, 10),
    };
    setSavedVocab((prev) => [card, ...prev]);
    onNotifyBanner?.(`Lug‘atga saqlandi: ${vocab.term}`);
  };

  const handleSubmitQuiz = (art: LibraryArticleItem) => {
    const graded = gradeArticleQuiz(art.quiz, quizAnswers);
    setQuizResult(graded);
    if (graded.passed && !art.quizPassed) {
      setArticles((prev) =>
        prev.map((a) => (a.id === art.id ? { ...a, quizPassed: true, completed: true } : a)),
      );
      onEarnXp?.(25, `${art.languageCode} mini-quiz topshirildi`);
    }
  };

  const handlePrintReaderArticle = (art: LibraryArticleItem) => {
    const win = window.open('', '_blank', 'noopener,noreferrer,width=840,height=680');
    if (win) {
      win.document.write(buildPrintableArticleHtml(art));
      win.document.close();
      win.focus();
      win.print();
    } else {
      window.print();
    }
  };

  return (
    <div data-testid="section-articles-content" className="animate-glass-in flex flex-col gap-4">
      {/* Header & Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
        <div className="flex items-center gap-2.5">
          <FileText className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Articles & PDF Library
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              {stats.total} {locale === 'uz' ? 'maqola' : 'articles'} · {stats.pdfCount} PDF ·{' '}
              {stats.completed} {locale === 'uz' ? 'o‘qildi' : 'completed'} · {stats.bookmarked}{' '}
              {locale === 'uz' ? 'saqlangan' : 'saved'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsVocabDrawerOpen((p) => !p)}
            data-testid="articles-vocab-drawer-btn"
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
              isVocabDrawerOpen
                ? palette.solidBgClass
                : 'bg-white/60 dark:bg-white/10 border-white/60 dark:border-white/15 text-slate-800 dark:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {locale === 'uz' ? 'Lug‘at kartochkalari' : 'Vocab Cards'} ({savedVocab.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsAuthorMode((p) => !p)}
            data-testid="articles-author-mode-btn"
            aria-pressed={isAuthorMode}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
              isAuthorMode
                ? 'bg-amber-500/20 border-amber-400/45 text-amber-800 dark:text-amber-200'
                : 'bg-white/60 dark:bg-white/10 border-white/60 dark:border-white/15 text-slate-700 dark:text-white/85'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{locale === 'uz' ? 'Author / Nashr' : 'Author Mode'}</span>
          </button>

          {isAuthorMode && (
            <button
              type="button"
              onClick={openEditorForCreate}
              data-testid="articles-add-btn"
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{locale === 'uz' ? 'Maqola / PDF qo‘shish' : 'Publish Article'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Saved Vocabulary Flashcards Drawer */}
      {isVocabDrawerOpen && (
        <div
          data-testid="articles-vocab-drawer"
          className="rounded-[22px] bg-white/65 dark:bg-white/8 border border-white/70 dark:border-white/15 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {locale === 'uz' ? 'Saqlangan lug‘at kartochkalari' : 'Saved Vocabulary Flashcards'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsVocabDrawerOpen(false)}
              className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-white cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {savedVocab.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {locale === 'uz'
                ? 'Hali kartochka saqlanmagan. Istalgan maqolani ochib “+ Lug‘atga saqlash” tugmasini bosing.'
                : 'No flashcards saved yet. Open any article to save key terms.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {savedVocab.map((card) => {
                const revealed = Boolean(revealedFlashcardIds[card.id]);
                const dir = resolveTextDirection(card.languageCode);
                return (
                  <div
                    key={card.id}
                    dir={dir}
                    className={`rounded-2xl p-3 border flex flex-col gap-2 ${
                      card.mastered
                        ? 'bg-emerald-500/10 border-emerald-400/35'
                        : 'bg-white/70 dark:bg-white/6 border-white/65 dark:border-white/12'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2" dir="ltr">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white">
                        {card.languageCode}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setSavedVocab((prev) =>
                              prev.map((c) =>
                                c.id === card.id ? { ...c, mastered: !c.mastered } : c,
                              ),
                            )
                          }
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                            card.mastered
                              ? 'bg-emerald-500 text-white'
                              : 'bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-white/80'
                          }`}
                        >
                          {card.mastered ? 'Mastered' : 'Review'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSavedVocab((prev) => prev.filter((c) => c.id !== card.id))
                          }
                          aria-label="O‘chirish"
                          className="p-1 text-rose-500 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setRevealedFlashcardIds((prev) => ({
                          ...prev,
                          [card.id]: !prev[card.id],
                        }))
                      }
                      className="text-start cursor-pointer"
                    >
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{card.term}</p>
                      {revealed ? (
                        <div className="mt-1 flex flex-col gap-0.5">
                          <p className="text-xs font-medium text-sky-700 dark:text-sky-300">
                            {card.translation}
                          </p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300">
                            {card.example}
                          </p>
                        </div>
                      ) : (
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-white/55">
                          {locale === 'uz' ? 'Tarjimani ko‘rish uchun bosing' : 'Tap to reveal meaning'}
                        </p>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Author Add / Edit Form */}
      {isEditorOpen && (
        <form
          onSubmit={handleSaveArticle}
          data-testid="articles-editor-form"
          className="rounded-[22px] bg-white/70 dark:bg-white/8 border border-white/75 dark:border-white/15 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {editingId
                ? locale === 'uz'
                  ? 'Maqolani tahrirlash'
                  : 'Edit Article'
                : locale === 'uz'
                  ? 'Yangi maqola / PDF yuklash'
                  : 'Publish New Article / PDF'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsEditorOpen(false);
                resetEditor();
              }}
              className="w-7 h-7 rounded-full inline-flex items-center justify-center bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-white cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="Maqola sarlavhasi *"
              className="sm:col-span-2 min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <select
              value={formLang}
              onChange={(e) => setFormLang(e.target.value as StudyLanguageCode)}
              aria-label="Til yo‘nalishi"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {STUDY_LANGUAGE_TRACKS.map((tr) => (
                <option key={tr.code} value={tr.code}>
                  {tr.code} — {tr.labelUz}
                </option>
              ))}
            </select>
            <select
              value={formDifficulty}
              onChange={(e) => setFormDifficulty(e.target.value as ArticleDifficulty)}
              aria-label="Qiyinlik darajasi"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {DIFFICULTY_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <select
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value as ArticleCategory)}
              aria-label="Kategoriya"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={formAuthor}
              onChange={(e) => setFormAuthor(e.target.value)}
              placeholder="Muallif"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="number"
              min={1}
              value={formPages}
              onChange={(e) => setFormPages(e.target.value)}
              placeholder="Sahifalar"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="number"
              min={1}
              value={formMinutes}
              onChange={(e) => setFormMinutes(e.target.value)}
              placeholder="Daqiqa"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <textarea
            rows={2}
            value={formSummary}
            onChange={(e) => setFormSummary(e.target.value)}
            placeholder="Qisqa annotatsiya / Summary *"
            className="w-full p-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <textarea
              rows={3}
              value={formTakeaways}
              onChange={(e) => setFormTakeaways(e.target.value)}
              placeholder="Asosiy xulosalar (har bir qator alohida bullet)"
              className="w-full p-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <textarea
              rows={3}
              value={formBody}
              onChange={(e) => setFormBody(e.target.value)}
              placeholder="Maqola matni (xatboshilar)"
              className="w-full p-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 items-center">
            <input
              type="text"
              value={formPdfUrl}
              onChange={(e) => setFormPdfUrl(e.target.value)}
              placeholder="Tashqi yoki /assets/... PDF URL (ixtiyoriy)"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <label className="inline-flex items-center justify-between gap-2 min-h-[38px] px-3 rounded-xl bg-white/75 dark:bg-slate-900/50 border border-dashed border-slate-900/20 dark:border-white/25 text-xs text-slate-700 dark:text-white/85 cursor-pointer">
              <span className="inline-flex items-center gap-1.5 truncate">
                <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {formPdfFileName
                    ? `${formPdfFileName} (${formPdfSizeLabel ?? 'PDF'})`
                    : 'Mahalliy .pdf yuklash (max 1.5 MB)'}
                </span>
              </span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handlePdfUpload}
                className="sr-only"
              />
            </label>
          </div>

          {/* Optional Vocab + Quiz builder */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={formVocabTerm}
              onChange={(e) => setFormVocabTerm(e.target.value)}
              placeholder="Kalit atama (ixtiyoriy lug‘at)"
              className="min-h-[36px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={formVocabTranslation}
              onChange={(e) => setFormVocabTranslation(e.target.value)}
              placeholder="Atama tarjimasi"
              className="min-h-[36px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input
              type="text"
              value={formQuizQuestion}
              onChange={(e) => setFormQuizQuestion(e.target.value)}
              placeholder="Mini-quiz savoli (ixtiyoriy)"
              className="sm:col-span-2 min-h-[36px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={formQuizOptionA}
              onChange={(e) => setFormQuizOptionA(e.target.value)}
              placeholder="Variant A"
              className="min-h-[36px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={formQuizOptionB}
                onChange={(e) => setFormQuizOptionB(e.target.value)}
                placeholder="Variant B"
                className="flex-1 min-w-0 min-h-[36px] px-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setFormQuizCorrect((p) => (p === 0 ? 1 : 0))}
                title="To‘g‘ri javob varianti"
                className="px-2.5 min-h-[36px] rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 text-[11px] font-bold shrink-0 cursor-pointer"
              >
                {formQuizCorrect === 0 ? 'A✓' : 'B✓'}
              </button>
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-300">{formError}</p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setIsEditorOpen(false);
                resetEditor();
              }}
              className="min-h-[36px] px-4 rounded-full text-xs font-medium bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-white cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              data-testid="articles-editor-submit"
              className={`min-h-[36px] px-5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              {editingId ? 'Saqlash' : 'Nashr qilish'}
            </button>
          </div>
        </form>
      )}

      {/* Search + Multi-Filter Controls */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              className="w-3.5 h-3.5 text-slate-500 dark:text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="articles-search-input"
              placeholder={
                locale === 'uz'
                  ? 'Maqola, muallif yoki mavzu qidirish...'
                  : 'Search articles, authors, or topics...'
              }
              className="w-full min-h-[36px] pl-8 pr-3 rounded-full bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'bookmarked', 'completed'] as const).map((st) => {
              const active = statusFilter === st;
              const label =
                st === 'all'
                  ? locale === 'uz'
                    ? 'Barchasi'
                    : 'All'
                  : st === 'bookmarked'
                    ? locale === 'uz'
                      ? 'Saqlangan'
                      : 'Bookmarked'
                    : locale === 'uz'
                      ? 'O‘qilgan'
                      : 'Completed';
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  data-testid={`articles-status-${st}`}
                  aria-pressed={active}
                  className={`min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                    active
                      ? palette.solidBgClass
                      : 'bg-white/55 dark:bg-white/8 border border-white/60 dark:border-white/12 text-slate-700 dark:text-white/80'
                  }`}
                >
                  {label}
                </button>
              );
            })}

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'all' | ArticleDifficulty)}
              aria-label="Qiyinlik darajasi"
              data-testid="articles-difficulty-select"
              className="min-h-[32px] px-3 rounded-full bg-white/70 dark:bg-white/10 border border-white/60 dark:border-white/15 text-xs font-medium text-slate-800 dark:text-white"
            >
              <option value="all">{locale === 'uz' ? 'Barcha daraja' : 'All Levels'}</option>
              {DIFFICULTY_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 7-Language Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setLangFilter('all')}
            data-testid="articles-lang-all"
            aria-pressed={langFilter === 'all'}
            className={`min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer shrink-0 ${
              langFilter === 'all'
                ? palette.solidBgClass
                : 'bg-white/55 dark:bg-white/8 border border-white/60 dark:border-white/12 text-slate-700 dark:text-white/80'
            }`}
          >
            All (7 til)
          </button>
          {STUDY_LANGUAGE_TRACKS.map((tr) => {
            const active = langFilter === tr.code;
            return (
              <button
                key={tr.code}
                type="button"
                onClick={() => setLangFilter(tr.code)}
                data-testid={`articles-lang-${tr.code}`}
                aria-pressed={active}
                className={`inline-flex items-center gap-1 min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer shrink-0 ${
                  active
                    ? palette.solidBgClass
                    : 'bg-white/55 dark:bg-white/8 border border-white/60 dark:border-white/12 text-slate-700 dark:text-white/80 hover:bg-white/80 dark:hover:bg-white/14'
                }`}
              >
                <span>{tr.flag}</span>
                <span>{tr.code}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles Cards Grid */}
      {filteredArticles.length === 0 ? (
        <div className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-6 text-center text-sm text-slate-600 dark:text-slate-300">
          {locale === 'uz'
            ? 'Tanlangan filtrlar bo‘yicha maqola topilmadi.'
            : 'No articles match the selected filters.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredArticles.map((art) => {
            const langMeta = getStudyLanguageMeta(art.languageCode);
            const dir = resolveTextDirection(art.languageCode);
            const hasPdf = Boolean(art.pdfDataUrl || art.pdfUrl);

            return (
              <article
                key={art.id}
                data-testid={`article-card-${art.id}`}
                className="rounded-[22px] bg-white/60 dark:bg-white/7 border border-white/65 dark:border-white/12 p-4 flex flex-col justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate">
                      {langMeta.flag} {art.languageCode} · {art.category} · {art.readMinutes} min ·{' '}
                      {art.pageCount} p.
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {hasPdf && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-200 border border-rose-400/25">
                          PDF
                        </span>
                      )}
                      {art.completed && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-200">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          <span>Done</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div dir={dir} className="flex flex-col gap-1.5">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white leading-snug">
                      {art.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                      {art.summary}
                    </p>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-white/55 tabular-nums">
                    {art.difficulty} · <bdi>{art.authorName}</bdi> · +{art.xpReward} XP+
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 pt-2 border-t border-slate-900/8 dark:border-white/10">
                  <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{art.viewsCount}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{art.downloadsCount}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleHelpful(art.id)}
                      data-testid={`article-helpful-${art.id}`}
                      className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                        art.helpfulByMe
                          ? palette.textAccentClass
                          : 'hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{art.helpfulCount}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenArticle(art, 'article')}
                      data-testid={`article-read-${art.id}`}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90 ${palette.solidBgClass}`}
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{locale === 'uz' ? 'O‘qish' : 'Read'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadArticle(art)}
                      data-testid={`article-download-${art.id}`}
                      aria-label={`${art.title} yuklab olish`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-slate-900/6 dark:bg-white/10 hover:bg-slate-900/12 dark:hover:bg-white/18 text-slate-700 dark:text-white cursor-pointer shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(art.id)}
                      data-testid={`article-bookmark-${art.id}`}
                      aria-label="Saqlash"
                      aria-pressed={Boolean(art.bookmarked)}
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-full cursor-pointer shrink-0 ${
                        art.bookmarked
                          ? `${palette.softBgClass} ${palette.textAccentClass}`
                          : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-white/75'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    {isAuthorMode && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditorForEdit(art)}
                          aria-label="Tahrirlash"
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-200 cursor-pointer shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteArticle(art.id)}
                          aria-label="O‘chirish"
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Portal-Mounted Reader & PDF Viewer Modal */}
      {activeArticle &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeArticle.title}
            data-testid="articles-reader-modal"
            className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-5 bg-slate-950/78 backdrop-blur-md"
          >
            <div
              className={`liquid-glass-shell w-full ${
                isFullscreen ? 'max-w-[96vw] h-[94vh]' : 'max-w-4xl max-h-[92vh]'
              } rounded-[28px] border shadow-[0_32px_90px_rgba(0,0,0,0.78)] flex flex-col overflow-hidden transition-all ${
                isComfortMode
                  ? 'bg-[#101624]/95 border-white/18 text-slate-100'
                  : 'bg-slate-950/96 border-white/22 text-white'
              }`}
            >
              {/* Reader Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-white/12">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-sky-300 font-medium truncate">
                    {getStudyLanguageMeta(activeArticle.languageCode).flag}{' '}
                    {activeArticle.languageCode} · {activeArticle.category} ·{' '}
                    {activeArticle.authorName} · {activeArticle.readMinutes} min
                  </p>
                  <h2
                    dir={resolveTextDirection(activeArticle.languageCode)}
                    className="text-sm sm:text-base font-semibold text-white truncate"
                  >
                    {activeArticle.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {(activeArticle.pdfDataUrl || activeArticle.pdfUrl) && (
                    <div className="flex items-center p-0.5 rounded-full bg-white/10">
                      <button
                        type="button"
                        onClick={() => setReaderMode('article')}
                        data-testid="reader-tab-article"
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                          readerMode === 'article' ? 'bg-sky-500 text-white' : 'text-white/75'
                        }`}
                      >
                        Matn & Quiz
                      </button>
                      <button
                        type="button"
                        onClick={() => setReaderMode('pdf')}
                        data-testid="reader-tab-pdf"
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                          readerMode === 'pdf' ? 'bg-rose-500 text-white' : 'text-white/75'
                        }`}
                      >
                        PDF
                      </button>
                    </div>
                  )}

                  {/* Font size selector */}
                  <div className="hidden sm:flex items-center p-0.5 rounded-full bg-white/10">
                    {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setReaderFontSize(sz)}
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase cursor-pointer ${
                          readerFontSize === sz ? 'bg-white/25 text-white' : 'text-white/65'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsComfortMode((p) => !p)}
                    className="hidden sm:inline-flex items-center min-h-[32px] px-2.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-medium text-white cursor-pointer"
                  >
                    {isComfortMode ? 'Comfort' : 'Contrast'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMarkCompleted(activeArticle)}
                    disabled={Boolean(activeArticle.completed)}
                    data-testid="reader-complete-btn"
                    className="inline-flex items-center gap-1 min-h-[32px] px-3 rounded-full bg-emerald-500/20 hover:bg-emerald-500/32 border border-emerald-400/40 text-xs font-semibold text-emerald-200 disabled:opacity-50 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {activeArticle.completed ? 'Tugatildi' : `Tugatish (+${activeArticle.xpReward} XP)`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadArticle(activeArticle)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    aria-label="Yuklab olish"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePrintReaderArticle(activeArticle)}
                    className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    aria-label="Chop etish"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFullscreen((p) => !p)}
                    className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    aria-label="To‘liq ekran"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setReaderArticleId(null)}
                    data-testid="article-reader-close"
                    aria-label="Yopish"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/14 hover:bg-white/24 text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Reader Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-5">
                {readerMode === 'pdf' && (activeArticle.pdfDataUrl || activeArticle.pdfUrl) ? (
                  <object
                    data={activeArticle.pdfDataUrl || activeArticle.pdfUrl}
                    type="application/pdf"
                    aria-label={activeArticle.title}
                    className="w-full h-[66vh] rounded-2xl border border-white/15 bg-slate-900/60"
                  >
                    <div className="h-full w-full flex flex-col items-center justify-center gap-3 p-6 text-center text-white/85">
                      <FileText className="w-10 h-10 text-sky-300" aria-hidden="true" />
                      <p className="text-sm font-semibold">{activeArticle.title}</p>
                      <button
                        type="button"
                        onClick={() => handleDownloadArticle(activeArticle)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full bg-sky-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        <span>PDF yuklab olish</span>
                      </button>
                    </div>
                  </object>
                ) : (
                  <>
                    <div
                      dir={resolveTextDirection(activeArticle.languageCode)}
                      className="flex flex-col gap-4"
                    >
                      <div className="rounded-2xl bg-white/7 border border-white/12 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-2">
                          Key Takeaways
                        </p>
                        <ul className="flex flex-col gap-1.5 text-sm text-white/90 list-disc ps-5">
                          {activeArticle.takeaways.map((tk, idx) => (
                            <li key={idx}>{tk}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-col gap-3">
                        {activeArticle.bodyParagraphs.map((para, idx) => (
                          <p
                            key={idx}
                            className={`${FONT_SIZE_CLASSES[readerFontSize]} text-white/90`}
                          >
                            {para}
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* Interactive Vocabulary Cards */}
                    {activeArticle.vocab.length > 0 && (
                      <div className="rounded-2xl bg-white/6 border border-white/12 p-4 flex flex-col gap-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                          Vocabulary & Flashcards
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {activeArticle.vocab.map((vb) => {
                            const isSaved = savedVocab.some(
                              (s) =>
                                s.term.toLowerCase() === vb.term.toLowerCase() &&
                                s.languageCode === vb.languageCode,
                            );
                            return (
                              <div
                                key={vb.id}
                                dir={resolveTextDirection(vb.languageCode)}
                                className="rounded-xl bg-white/7 border border-white/12 p-3 flex flex-col justify-between gap-2"
                              >
                                <div>
                                  <p className="text-sm font-bold text-white">{vb.term}</p>
                                  <p className="text-xs text-sky-300 mt-0.5">{vb.translation}</p>
                                  <p className="text-[11px] text-white/65 mt-1">{vb.example}</p>
                                </div>
                                <div dir="ltr" className="flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveVocabCard(activeArticle, vb)}
                                    data-testid={`reader-save-vocab-${vb.id}`}
                                    className={`inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                                      isSaved
                                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                                        : 'bg-white/12 hover:bg-white/20 text-white'
                                    }`}
                                  >
                                    {isSaved ? (
                                      <>
                                        <Check className="w-3 h-3" aria-hidden="true" />
                                        <span>Saqlandi</span>
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="w-3 h-3" aria-hidden="true" />
                                        <span>Lug‘atga saqlash</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Interactive Mini-Quiz */}
                    {activeArticle.quiz.length > 0 && (
                      <div
                        data-testid="reader-quiz-box"
                        className="rounded-2xl bg-white/6 border border-white/12 p-4 flex flex-col gap-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                            <Award className="w-4 h-4" aria-hidden="true" />
                            <span>Mini-Quiz (+25 XP)</span>
                          </h3>
                          {activeArticle.quizPassed && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/25 text-emerald-200">
                              Topshirildi
                            </span>
                          )}
                        </div>

                        {activeArticle.quiz.map((q) => (
                          <div
                            key={q.id}
                            dir={resolveTextDirection(activeArticle.languageCode)}
                            className="rounded-xl bg-white/5 border border-white/10 p-3 flex flex-col gap-2"
                          >
                            <p className="text-xs sm:text-sm font-semibold text-white">
                              {q.question}
                            </p>
                            <div className="flex flex-col gap-1.5">
                              {q.options.map((opt, idx) => {
                                const selected = quizAnswers[q.id] === idx;
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() =>
                                      setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))
                                    }
                                    data-testid={`reader-quiz-${q.id}-opt-${idx}`}
                                    className={`text-start px-3 py-2 rounded-lg text-xs border cursor-pointer transition-colors ${
                                      selected
                                        ? 'bg-sky-500/25 border-sky-400 text-white'
                                        : 'bg-white/5 border-white/12 text-white/80 hover:bg-white/10'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                            {quizResult && (
                              <p className="text-[11px] text-emerald-300">{q.explanation}</p>
                            )}
                          </div>
                        ))}

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleSubmitQuiz(activeArticle)}
                            data-testid="reader-quiz-submit"
                            className="min-h-[34px] px-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-semibold cursor-pointer"
                          >
                            Javoblarni tekshirish
                          </button>
                          {quizResult && (
                            <p className="text-xs font-semibold text-sky-300 tabular-nums">
                              Natija: {quizResult.correct}/{quizResult.total}{' '}
                              {quizResult.passed ? '— O‘tdingiz!' : '— Qayta urinib ko‘ring'}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Related Articles */}
                    {relatedArticles.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-white/65">
                          Aloqador maqolalar
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {relatedArticles.map((rel) => (
                            <button
                              key={rel.id}
                              type="button"
                              onClick={() => handleOpenArticle(rel, 'article')}
                              className="text-left rounded-xl bg-white/6 hover:bg-white/12 border border-white/12 p-3 cursor-pointer"
                            >
                              <p className="text-[10px] text-sky-300 font-semibold">
                                {getStudyLanguageMeta(rel.languageCode).flag} {rel.languageCode} ·{' '}
                                {rel.readMinutes} min
                              </p>
                              <p className="mt-1 text-xs font-semibold text-white line-clamp-2">
                                {rel.title}
                              </p>
                            </button>
                          ))}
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
