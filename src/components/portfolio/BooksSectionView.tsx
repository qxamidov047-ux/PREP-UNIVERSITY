import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Layers,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { t, type Locale } from '../../utils/i18n';
import type { BookShelfItem } from '../../utils/booksLibrary';
import {
  BOOKS_CUSTOM_STORAGE_KEY,
  BOOKS_USER_STATE_STORAGE_KEY,
  BOOK_TYPES_25,
  buildBookNoteDownloadText,
  buildFullBooksCatalog,
  filterAndSortCatalogBooks,
  paginateCatalogBooks,
  parseImportedBooksJson,
  type BookCefrLevel,
  type BookReadingStatusFilter,
  type BookSortOrder,
  type BookType25,
  type BookUserProgressState,
  type CatalogBookItem,
} from '../../utils/booksCatalogEngine';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  resolveTextDirection,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';

interface BooksSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  books: readonly BookShelfItem[];
  onAdvanceBook: (id: string) => void;
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
}

const PAGE_BATCH_SIZE = 24;

function loadStoredJsonSafe<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function BooksSectionView({
  locale,
  accentColor,
  books,
  onAdvanceBook,
  onEarnXp,
  onNotifyBanner,
}: BooksSectionViewProps) {
  const palette = getAccentPalette(accentColor);

  const [customBooks, setCustomBooks] = useState<CatalogBookItem[]>(() =>
    loadStoredJsonSafe<CatalogBookItem[]>(BOOKS_CUSTOM_STORAGE_KEY, []),
  );
  const [userStateMap, setUserStateMap] = useState<Record<string, BookUserProgressState>>(() =>
    loadStoredJsonSafe<Record<string, BookUserProgressState>>(BOOKS_USER_STATE_STORAGE_KEY, {}),
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<'ALL' | StudyLanguageCode>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | BookType25>('ALL');
  const [statusFilter, setStatusFilter] = useState<BookReadingStatusFilter>('all');
  const [sortBy, setSortBy] = useState<BookSortOrder>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH_SIZE);

  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addTab, setAddTab] = useState<'manual' | 'json'>('manual');

  // Add manual book state
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newLanguage, setNewLanguage] = useState<StudyLanguageCode>('EN');
  const [newType, setNewType] = useState<BookType25>('CDI / IELTS Prep');
  const [newLevel, setNewLevel] = useState<BookCefrLevel>('B2');
  const [newPages, setNewPages] = useState('180');
  const [newDescription, setNewDescription] = useState('');
  const [jsonInput, setJsonInput] = useState(
    '[\n  {\n    "title": "CDI Writing Task 2 Band 8 Playbook",\n    "author": "Academic Studio",\n    "languageCode": "EN",\n    "bookType": "Writing & Essays",\n    "totalPages": 165\n  }\n]',
  );
  const [formError, setFormError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(BOOKS_CUSTOM_STORAGE_KEY, JSON.stringify(customBooks));
    } catch {
      // ignore storage quota errors
    }
  }, [customBooks]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKS_USER_STATE_STORAGE_KEY, JSON.stringify(userStateMap));
    } catch {
      // ignore storage quota errors
    }
  }, [userStateMap]);

  const fullCatalog = useMemo(
    () =>
      buildFullBooksCatalog({
        baseShelfBooks: books,
        customBooks,
        userStateMap,
      }),
    [books, customBooks, userStateMap],
  );

  const filteredBooks = useMemo(
    () =>
      filterAndSortCatalogBooks({
        books: fullCatalog,
        query: searchQuery,
        language: languageFilter,
        bookType: typeFilter,
        status: statusFilter,
        sortBy,
      }),
    [fullCatalog, searchQuery, languageFilter, typeFilter, statusFilter, sortBy],
  );

  const { visibleItems, hasMore, remainingCount } = useMemo(
    () => paginateCatalogBooks(filteredBooks, visibleCount),
    [filteredBooks, visibleCount],
  );

  const activeBook = useMemo(
    () => (activeBookId ? fullCatalog.find((b) => b.id === activeBookId) ?? null : null),
    [fullCatalog, activeBookId],
  );

  const stats = useMemo(() => {
    let savedCount = 0;
    let completedCount = 0;
    let pdfCount = 0;
    let pagesRead = 0;
    for (const b of fullCatalog) {
      if (b.saved) savedCount += 1;
      if (b.completed) completedCount += 1;
      if (b.pdfUrl) pdfCount += 1;
      pagesRead += b.readPages;
    }
    return { savedCount, completedCount, pdfCount, pagesRead };
  }, [fullCatalog]);

  const resetPaginationOnFilterChange = () => setVisibleCount(PAGE_BATCH_SIZE);

  const handleToggleSaved = (book: CatalogBookItem) => {
    const nextSaved = !book.saved;
    const prevState = userStateMap[book.id] ?? {};
    setUserStateMap((prev) => ({
      ...prev,
      [book.id]: {
        ...prev[book.id],
        saved: nextSaved,
        xpAwarded: prev[book.id]?.xpAwarded || nextSaved,
      },
    }));
    if (nextSaved && !prevState.xpAwarded) {
      onEarnXp?.(15, `Saved book: ${book.title}`);
    }
    onNotifyBanner?.(
      nextSaved ? `Javonga saqlandi: ${book.title}` : `Javondan olib tashlandi: ${book.title}`,
    );
  };

  const handleToggleCompleted = (book: CatalogBookItem) => {
    const nextCompleted = !book.completed;
    const prevState = userStateMap[book.id] ?? {};
    setUserStateMap((prev) => ({
      ...prev,
      [book.id]: {
        ...prev[book.id],
        completed: nextCompleted,
        readPages: nextCompleted ? book.totalPages : Math.min(book.totalPages - 1, book.readPages),
        xpAwarded: true,
      },
    }));
    if (nextCompleted && !prevState.xpAwarded) {
      onEarnXp?.(book.xpReward, `Completed book: ${book.title}`);
      onNotifyBanner?.(`${book.title} yakunlandi! +${book.xpReward} XP`);
    }
  };

  const handleAdvancePages = (book: CatalogBookItem) => {
    const isBaseShelf = books.some((b) => b.id === book.id);
    if (isBaseShelf) {
      onAdvanceBook(book.id);
    }
    const nextRead = Math.min(book.totalPages, book.readPages + 15);
    const finishedNow = nextRead >= book.totalPages;
    const prevState = userStateMap[book.id] ?? {};
    setUserStateMap((prev) => ({
      ...prev,
      [book.id]: {
        ...prev[book.id],
        readPages: nextRead,
        completed: finishedNow || prev[book.id]?.completed,
        xpAwarded: finishedNow ? true : prev[book.id]?.xpAwarded,
      },
    }));
    if (finishedNow && !prevState.xpAwarded) {
      onEarnXp?.(book.xpReward, `Finished book: ${book.title}`);
      onNotifyBanner?.(`${book.title} to‘liq o‘qildi! +${book.xpReward} XP`);
    }
  };

  const handleDownloadBookNote = (book: CatalogBookItem) => {
    const content = buildBookNoteDownloadText(book);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.id}-study-notes.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotifyBanner?.(`Kitob konspekti yuklab olindi: ${book.title}`);
  };

  const handleCreateCustomBook = (e: FormEvent) => {
    e.preventDefault();
    if (newTitle.trim().length < 2) {
      setFormError('Kitob nomini kamida 2 ta belgi bilan kiriting.');
      return;
    }
    const totalPages = Math.max(10, Math.min(2500, Number.parseInt(newPages, 10) || 160));
    const created: CatalogBookItem = {
      id: `custom-book-${Date.now()}`,
      title: newTitle.trim(),
      author: newAuthor.trim() || 'Mustaqil Muallif',
      readPages: 0,
      totalPages,
      languageCode: newLanguage,
      bookType: newType,
      level: newLevel,
      year: new Date().getFullYear(),
      saved: true,
      completed: false,
      description:
        newDescription.trim() ||
        `${newTitle.trim()} — ${newType} (${newLanguage} · ${newLevel}).`,
      sampleChapter:
        newDescription.trim() ||
        `${newTitle.trim()} uchun shaxsiy o‘quv konspekti va boblar rejasi.`,
      highlights: [newType, `${newLanguage} Track`, `${totalPages} sahifa`],
      xpReward: 35,
      isCustom: true,
    };
    setCustomBooks((prev) => [created, ...prev]);
    onEarnXp?.(20, `Added book: ${created.title}`);
    onNotifyBanner?.(`Yangi kitob qo‘shildi: ${created.title} (+20 XP)`);
    setNewTitle('');
    setNewAuthor('');
    setNewDescription('');
    setFormError('');
    setIsAddModalOpen(false);
  };

  const handleImportJsonSubmit = (e: FormEvent) => {
    e.preventDefault();
    const { imported, error } = parseImportedBooksJson(jsonInput);
    if (error) {
      setFormError(error);
      return;
    }
    setCustomBooks((prev) => [...imported, ...prev]);
    onEarnXp?.(25, `Imported ${imported.length} books`);
    onNotifyBanner?.(`${imported.length} ta kitob JSON orqali import qilindi!`);
    setFormError('');
    setIsAddModalOpen(false);
  };

  return (
    <div data-testid="section-books-content" className="animate-glass-in flex flex-col gap-4">
      {/* Header + Stats + Add CTA */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div className="flex items-start gap-2.5">
          <BookOpen className={`w-6 h-6 mt-0.5 shrink-0 ${palette.textAccentClass}`} aria-hidden="true" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
                Books · Digital Library
              </h1>
              <span
                data-testid="books-total-badge"
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${palette.softBgClass} ${palette.textAccentClass}`}
              >
                {fullCatalog.length.toLocaleString()} {t({ uz: 'kitob', en: 'books', ru: 'книг' }, locale)}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
              7 {t({ uz: 'til', en: 'languages', ru: 'языков' }, locale)} · 25{' '}
              {t({ uz: 'yo‘nalish', en: 'book types', ru: 'категорий' }, locale)} · {stats.pdfCount} PDF ·{' '}
              {stats.savedCount} {t({ uz: 'saqlangan', en: 'saved', ru: 'сохранено' }, locale)} ·{' '}
              {stats.completedCount} {t({ uz: 'tugallangan', en: 'completed', ru: 'прочитано' }, locale)} ·{' '}
              {stats.pagesRead.toLocaleString()} p.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-slate-500 dark:text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                resetPaginationOnFilterChange();
              }}
              data-testid="books-search-input"
              placeholder={t(
                { uz: 'Kitob, muallif, tur qidirish...', en: 'Search title, author, type...', ru: 'Поиск книги или автора...' },
                locale,
              )}
              className="w-full min-h-[38px] pl-8 pr-3 rounded-full bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setFormError('');
              setIsAddModalOpen(true);
            }}
            data-testid="books-add-open-btn"
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t({ uz: 'Kitob / JSON', en: 'Add / Import', ru: 'Добавить' }, locale)}</span>
          </button>
        </div>
      </div>

      {/* 7-Language Filter Row */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => {
            setLanguageFilter('ALL');
            resetPaginationOnFilterChange();
          }}
          data-testid="books-lang-ALL"
          aria-pressed={languageFilter === 'ALL'}
          className={`min-h-[34px] px-3 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer shrink-0 ${
            languageFilter === 'ALL'
              ? palette.solidBgClass
              : 'bg-white/55 dark:bg-white/8 border border-white/60 dark:border-white/12 text-slate-700 dark:text-white/80'
          }`}
        >
          All (7)
        </button>
        {STUDY_LANGUAGE_TRACKS.map((lang) => {
          const active = languageFilter === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => {
                setLanguageFilter(lang.code);
                resetPaginationOnFilterChange();
              }}
              data-testid={`books-lang-${lang.code}`}
              aria-pressed={active}
              className={`min-h-[34px] px-3 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer shrink-0 inline-flex items-center gap-1.5 ${
                active
                  ? palette.solidBgClass
                  : 'bg-white/55 dark:bg-white/8 border border-white/60 dark:border-white/12 text-slate-700 dark:text-white/80 hover:bg-white/80 dark:hover:bg-white/14'
              }`}
            >
              <span aria-hidden="true">{lang.flag}</span>
              <span>{lang.code}</span>
            </button>
          );
        })}
      </div>

      {/* Multi-Facet Row: Reading Status + 25 Book Types Dropdown + Sort */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center">
        <div className="lg:col-span-6 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'pdf', label: `PDF (${stats.pdfCount})` },
              { id: 'saved', label: `Saved / Shelf (${stats.savedCount})` },
              { id: 'reading', label: 'Reading' },
              { id: 'completed', label: `Completed (${stats.completedCount})` },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setStatusFilter(st.id);
                resetPaginationOnFilterChange();
              }}
              data-testid={`books-status-${st.id}`}
              aria-pressed={statusFilter === st.id}
              className={`min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer shrink-0 ${
                statusFilter === st.id
                  ? palette.solidBgClass
                  : 'bg-white/50 dark:bg-white/6 border border-white/55 dark:border-white/12 text-slate-700 dark:text-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className="lg:col-span-4">
          <label className="sr-only" htmlFor="books-type-select">
            Book Type (25 categories)
          </label>
          <div className="relative flex items-center">
            <Layers
              className="w-3.5 h-3.5 text-slate-500 dark:text-white/50 absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="books-type-select"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as 'ALL' | BookType25);
                resetPaginationOnFilterChange();
              }}
              data-testid="books-type-select"
              className="w-full min-h-[36px] pl-8 pr-3 rounded-full bg-white/70 dark:bg-slate-900/70 border border-slate-900/12 dark:border-white/15 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="ALL">25 ta tur — Barchasi (All Types)</option>
              {BOOK_TYPES_25.map((typeName, idx) => (
                <option key={typeName} value={typeName}>
                  {idx + 1}. {typeName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="lg:col-span-2">
          <label className="sr-only" htmlFor="books-sort-select">
            Sort Order
          </label>
          <select
            id="books-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as BookSortOrder)}
            data-testid="books-sort-select"
            className="w-full min-h-[36px] px-3 rounded-full bg-white/70 dark:bg-slate-900/70 border border-slate-900/12 dark:border-white/15 text-xs font-medium text-slate-900 dark:text-white"
          >
            <option value="featured">Featured / PDF</option>
            <option value="title">Title A–Z</option>
            <option value="pages">Most Pages</option>
            <option value="progress">Progress %</option>
          </select>
        </div>
      </div>

      {/* Active Result Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
        <span>
          Ko‘rsatilmoqda: <strong className="text-slate-900 dark:text-white">{visibleItems.length}</strong> /{' '}
          {filteredBooks.length.toLocaleString()} ta mos kitob
        </span>
        {(languageFilter !== 'ALL' || typeFilter !== 'ALL' || statusFilter !== 'all' || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setLanguageFilter('ALL');
              setTypeFilter('ALL');
              setStatusFilter('all');
              setSearchQuery('');
              resetPaginationOnFilterChange();
            }}
            className={`text-xs font-semibold hover:underline cursor-pointer ${palette.textAccentClass}`}
          >
            Filtrlarni tozalash
          </button>
        )}
      </div>

      {/* Grid of Paginated Books */}
      {visibleItems.length === 0 ? (
        <div className="rounded-[22px] bg-white/50 dark:bg-white/6 border border-white/60 dark:border-white/12 p-6 text-center text-sm text-slate-600 dark:text-slate-300">
          {t(
            { uz: 'Mos kitob topilmadi.', en: 'No matching books found.', ru: 'Подходящих книг не найдено.' },
            locale,
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleItems.map((book) => {
            const pct = Math.min(100, Math.round((book.readPages / Math.max(1, book.totalPages)) * 100));
            const langMeta = getStudyLanguageMeta(book.languageCode);
            const dir = resolveTextDirection(book.languageCode, book.title);

            return (
              <article
                key={book.id}
                dir={dir}
                data-testid={`book-card-${book.id}`}
                className="rounded-[22px] bg-white/60 dark:bg-white/7 border border-white/65 dark:border-white/12 p-4 flex flex-col justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2" dir="ltr">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white shrink-0">
                        <span aria-hidden="true">{langMeta.flag}</span>
                        <span>{book.languageCode}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-white/80 truncate">
                        {book.bookType}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {book.pdfUrl && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-200 border border-rose-400/25">
                          PDF
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleSaved(book)}
                        aria-label={book.saved ? 'Remove from shelf' : 'Save to shelf'}
                        data-testid={`book-save-${book.id}`}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full cursor-pointer transition-colors ${
                          book.saved
                            ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                            : 'bg-slate-900/6 dark:bg-white/10 text-slate-500 dark:text-white/60 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {book.saved ? (
                          <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate">
                    {book.author} · {book.level} · {book.year}
                  </p>

                  <h2 className="text-base font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                    {book.title}
                  </h2>

                  {book.description && (
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                      {book.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2" dir="ltr">
                  <div className="flex items-center justify-between text-xs tabular-nums text-slate-700 dark:text-slate-300">
                    <span>
                      {book.readPages}/{book.totalPages} p.
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {book.completed && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                      )}
                      <span>{pct}%</span>
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-900/10 dark:bg-white/12 overflow-hidden">
                    <div
                      className={`h-full transition-[width] duration-300 ${
                        book.completed ? 'bg-emerald-500' : palette.solidBgClass
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-1 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveBookId(book.id)}
                      data-testid={`book-read-${book.id}`}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90 ${palette.solidBgClass}`}
                    >
                      <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {book.pdfUrl
                          ? t({ uz: 'O‘qish (PDF)', en: 'Read PDF', ru: 'Читать PDF' }, locale)
                          : t({ uz: 'Ochish', en: 'Open Reader', ru: 'Открыть' }, locale)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAdvancePages(book)}
                      disabled={book.readPages >= book.totalPages}
                      data-testid={`book-plus-${book.id}`}
                      className={`px-3 inline-flex items-center justify-center gap-1 min-h-[36px] rounded-full text-xs font-semibold cursor-pointer disabled:opacity-45 ${palette.softBgClass} ${palette.textAccentClass}`}
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>+15 p.</span>
                    </button>

                    {book.pdfUrl ? (
                      <a
                        href={book.pdfUrl}
                        download
                        data-testid={`book-download-${book.id}`}
                        aria-label={`Download ${book.title} PDF`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-slate-900/6 dark:bg-white/10 hover:bg-slate-900/12 dark:hover:bg-white/18 text-slate-700 dark:text-white transition-colors shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDownloadBookNote(book)}
                        aria-label={`Export ${book.title} notes`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-slate-900/6 dark:bg-white/10 hover:bg-slate-900/12 dark:hover:bg-white/18 text-slate-700 dark:text-white transition-colors shrink-0 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Load More Pagination */}
      {hasMore && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_BATCH_SIZE)}
            data-testid="books-load-more"
            className="inline-flex items-center gap-2 min-h-[40px] px-5 rounded-full text-xs font-semibold bg-white/70 dark:bg-white/10 hover:bg-white/90 dark:hover:bg-white/16 border border-white/65 dark:border-white/15 text-slate-900 dark:text-white cursor-pointer"
          >
            <Sparkles className={`w-3.5 h-3.5 ${palette.textAccentClass}`} aria-hidden="true" />
            <span>
              Yana {Math.min(PAGE_BATCH_SIZE, remainingCount)} ta yuklash ({remainingCount.toLocaleString()} ta qoldi)
            </span>
          </button>
        </div>
      )}

      {/* Portal-Mounted Book Reader & Download Modal */}
      {activeBook &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeBook.title}
            data-testid="books-pdf-viewer-modal"
            className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-5 bg-slate-950/75 backdrop-blur-md"
          >
            <div className="liquid-glass-shell w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-[28px] bg-slate-950/94 border border-white/20 p-4 sm:p-6 text-white shadow-[0_32px_90px_rgba(0,0,0,0.75)] flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/12 pb-3">
                <div className="min-w-0" dir={resolveTextDirection(activeBook.languageCode, activeBook.title)}>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1" dir="ltr">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/12 text-sky-300">
                      {getStudyLanguageMeta(activeBook.languageCode).flag} {activeBook.languageCode}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/10 text-white/85">
                      {activeBook.bookType}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/20 text-emerald-300">
                      +{activeBook.xpReward} XP
                    </span>
                  </div>
                  <h2 className="text-base sm:text-xl font-semibold text-white">
                    {activeBook.title}
                  </h2>
                  <p className="text-xs text-white/70 mt-0.5">
                    {activeBook.author} · {activeBook.level} · {activeBook.totalPages} p.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleSaved(activeBook)}
                    className={`inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                      activeBook.saved
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                        : 'bg-white/12 hover:bg-white/20 text-white'
                    }`}
                  >
                    {activeBook.saved ? (
                      <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{activeBook.saved ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleCompleted(activeBook)}
                    data-testid="book-viewer-complete-btn"
                    className={`inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                      activeBook.completed
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                        : 'bg-white/12 hover:bg-white/20 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeBook.completed ? 'Completed' : 'Complete'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvancePages(activeBook)}
                    disabled={activeBook.readPages >= activeBook.totalPages}
                    data-testid="book-viewer-advance-btn"
                    className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/35 text-xs font-semibold text-sky-200 disabled:opacity-45 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>+15 p. ({activeBook.readPages}/{activeBook.totalPages})</span>
                  </button>

                  {activeBook.pdfUrl ? (
                    <a
                      href={activeBook.pdfUrl}
                      download
                      className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full bg-white/12 hover:bg-white/20 text-xs font-medium text-white"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>PDF</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDownloadBookNote(activeBook)}
                      className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full bg-white/12 hover:bg-white/20 text-xs font-medium text-white cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Export</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveBookId(null)}
                    data-testid="book-viewer-close"
                    aria-label="Yopish"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/12 hover:bg-white/22 text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {activeBook.pdfUrl ? (
                <object
                  data={activeBook.pdfUrl}
                  type="application/pdf"
                  aria-label={activeBook.title}
                  data-testid="books-pdf-iframe"
                  className="w-full h-[60vh] rounded-2xl border border-white/15 bg-slate-900/60"
                >
                  <div className="h-full w-full flex flex-col items-center justify-center gap-3 p-6 text-center text-white/85">
                    <FileText className="w-10 h-10 text-sky-300" aria-hidden="true" />
                    <p className="text-sm font-semibold">{activeBook.title}</p>
                    <a
                      href={activeBook.pdfUrl}
                      download
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>PDF yuklab olish</span>
                    </a>
                  </div>
                </object>
              ) : (
                <div
                  dir={resolveTextDirection(activeBook.languageCode, activeBook.sampleChapter)}
                  className="rounded-2xl bg-white/6 border border-white/12 p-5 flex flex-col gap-3"
                >
                  <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold" dir="ltr">
                    Digital Reader · Sample Extract
                  </p>
                  <p className="text-sm leading-relaxed text-white/90 whitespace-pre-line">
                    {activeBook.sampleChapter}
                  </p>
                  <div className="pt-3 border-t border-white/10" dir="ltr">
                    <p className="text-xs font-semibold text-white/80 mb-2">Asosiy yo‘nalishlar:</p>
                    <ul className="space-y-1 text-xs text-white/75 list-disc pl-4">
                      {activeBook.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] text-white/65 px-1">
                <span>{activeBook.description}</span>
                {activeBook.pdfUrl && (
                  <a
                    href={activeBook.pdfUrl}
                    download
                    className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 font-medium shrink-0"
                  >
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    <span>PDF</span>
                  </a>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Portal-Mounted Add Book / JSON Import Modal */}
      {isAddModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add or Import Books"
            data-testid="books-add-modal"
            className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-md"
          >
            <div className="liquid-glass-shell w-full max-w-xl rounded-[28px] bg-slate-950/94 border border-white/20 p-5 text-white shadow-2xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-white/12 pb-3">
                <h2 className="text-base font-semibold">Yangi Kitob Qo‘shish / JSON Import</h2>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  aria-label="Yopish"
                  className="w-9 h-9 rounded-full bg-white/12 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAddTab('manual')}
                  className={`min-h-[34px] px-4 rounded-full text-xs font-semibold cursor-pointer ${
                    addTab === 'manual' ? palette.solidBgClass : 'bg-white/10 text-white/80'
                  }`}
                >
                  Qo‘lda qo‘shish
                </button>
                <button
                  type="button"
                  onClick={() => setAddTab('json')}
                  className={`inline-flex items-center gap-1.5 min-h-[34px] px-4 rounded-full text-xs font-semibold cursor-pointer ${
                    addTab === 'json' ? palette.solidBgClass : 'bg-white/10 text-white/80'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>JSON Import</span>
                </button>
              </div>

              {addTab === 'manual' ? (
                <form onSubmit={handleCreateCustomBook} className="flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Kitob nomi *"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      data-testid="books-new-title"
                      className="min-h-[40px] px-3 rounded-xl bg-white/10 border border-white/18 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Muallif"
                      value={newAuthor}
                      onChange={(e) => setNewAuthor(e.target.value)}
                      className="min-h-[40px] px-3 rounded-xl bg-white/10 border border-white/18 text-xs text-white"
                    />
                    <select
                      value={newLanguage}
                      onChange={(e) => setNewLanguage(e.target.value as StudyLanguageCode)}
                      aria-label="Til"
                      className="min-h-[40px] px-3 rounded-xl bg-slate-900 border border-white/18 text-xs text-white"
                    >
                      {STUDY_LANGUAGE_TRACKS.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.flag} {l.fullLabelUz}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as BookType25)}
                      aria-label="Kitob turi"
                      className="min-h-[40px] px-3 rounded-xl bg-slate-900 border border-white/18 text-xs text-white"
                    >
                      {BOOK_TYPES_25.map((tp) => (
                        <option key={tp} value={tp}>
                          {tp}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newLevel}
                      onChange={(e) => setNewLevel(e.target.value as BookCefrLevel)}
                      aria-label="Daraja"
                      className="min-h-[40px] px-3 rounded-xl bg-slate-900 border border-white/18 text-xs text-white"
                    >
                      {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'CDI'] as const).map((lv) => (
                        <option key={lv} value={lv}>
                          {lv}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={5}
                      max={2500}
                      placeholder="Sahifalar soni"
                      value={newPages}
                      onChange={(e) => setNewPages(e.target.value)}
                      className="min-h-[40px] px-3 rounded-xl bg-white/10 border border-white/18 text-xs text-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Qisqa tavsif va o‘quv rejasi..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="p-3 rounded-xl bg-white/10 border border-white/18 text-xs text-white"
                  />
                  {formError && <p className="text-xs text-rose-300">{formError}</p>}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      data-testid="books-new-submit"
                      className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                    >
                      Kutubxonaga qo‘shish (+20 XP)
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleImportJsonSubmit} className="flex flex-col gap-3">
                  <p className="text-xs text-white/75">
                    JSON massivini joylashtiring (`title`, `author`, `languageCode`, `bookType`, `totalPages`).
                  </p>
                  <textarea
                    rows={7}
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    className="p-3 rounded-xl bg-white/10 border border-white/18 text-xs font-mono text-white"
                  />
                  {formError && <p className="text-xs text-rose-300">{formError}</p>}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      data-testid="books-import-json-submit"
                      className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                    >
                      JSON Import Qilish
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
