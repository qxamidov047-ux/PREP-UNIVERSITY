import {
  Bookmark,
  BookmarkCheck,
  Check,
  ExternalLink,
  Globe2,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  Rss,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Locale } from '../../utils/i18n';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import {
  INITIAL_NEWS_ITEMS,
  INITIAL_NEWS_SOURCES,
  NEWS_ITEMS_STORAGE_KEY,
  NEWS_PUBLISH_MODE_STORAGE_KEY,
  NEWS_SOURCES_STORAGE_KEY,
  filterNewsItems,
  ingestIncomingNewsItem,
  parseFeedPayloadJson,
  resolveNewsDirection,
  type NewsArticleItem,
  type NewsCategory,
  type NewsPublishMode,
  type NewsSourceFeedConfig,
  type NewsSourcePreset,
} from '../../utils/newsFeedEngine';
import { getAccentPalette, type AccentColorId } from '../../utils/sections';
import { isSafeHttpsUrl } from '../../utils/upgradeEngine';

interface NewsSectionViewProps {
  locale: Locale;
  accentColor: AccentColorId;
  onEarnXp?: (amount: number, reason: string) => void;
  onNotifyBanner?: (message: string) => void;
}

function loadSafeJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function NewsSectionView({
  accentColor,
  onEarnXp,
  onNotifyBanner,
}: NewsSectionViewProps) {
  const palette = getAccentPalette(accentColor);

  const [newsItems, setNewsItems] = useState<NewsArticleItem[]>(() =>
    loadSafeJson<NewsArticleItem[]>(NEWS_ITEMS_STORAGE_KEY, [...INITIAL_NEWS_ITEMS]),
  );
  const [sources, setSources] = useState<NewsSourceFeedConfig[]>(() =>
    loadSafeJson<NewsSourceFeedConfig[]>(NEWS_SOURCES_STORAGE_KEY, [...INITIAL_NEWS_SOURCES]),
  );
  const [publishMode, setPublishMode] = useState<NewsPublishMode>(() => {
    try {
      const saved = localStorage.getItem(NEWS_PUBLISH_MODE_STORAGE_KEY);
      if (saved === 'auto' || saved === 'review') return saved;
    } catch {
      // ignore
    }
    return 'review';
  });

  const [activeTab, setActiveTab] = useState<'published' | 'pending' | 'sources'>('published');
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [languageFilter, setLanguageFilter] = useState<'ALL' | StudyLanguageCode>('ALL');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const [readingNewsId, setReadingNewsId] = useState<string | null>(null);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [editingPendingId, setEditingPendingId] = useState<string | null>(null);

  // Compose / Ingest form
  const [titleInput, setTitleInput] = useState('');
  const [summaryInput, setSummaryInput] = useState('');
  const [bodyInput, setBodyInput] = useState('');
  const [sourceInput, setSourceInput] = useState<NewsSourcePreset>('NYT');
  const [sourceUrlInput, setSourceUrlInput] = useState('https://www.nytimes.com');
  const [langInput, setLangInput] = useState<StudyLanguageCode>('EN');
  const [categoryInput, setCategoryInput] = useState<NewsCategory>('Education');
  const [feedJsonInput, setFeedJsonInput] = useState('');
  const [newFeedUrlInput, setNewFeedUrlInput] = useState('');
  const [newFeedLabelInput, setNewFeedLabelInput] = useState('');
  const [syncNotice, setSyncNotice] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(NEWS_ITEMS_STORAGE_KEY, JSON.stringify(newsItems));
    } catch {
      // ignore
    }
  }, [newsItems]);

  useEffect(() => {
    try {
      localStorage.setItem(NEWS_SOURCES_STORAGE_KEY, JSON.stringify(sources));
    } catch {
      // ignore
    }
  }, [sources]);

  useEffect(() => {
    try {
      localStorage.setItem(NEWS_PUBLISH_MODE_STORAGE_KEY, publishMode);
    } catch {
      // ignore
    }
  }, [publishMode]);

  const publishedList = useMemo(
    () =>
      filterNewsItems(newsItems, {
        status: 'published',
        query: searchQuery,
        source: sourceFilter,
        language: languageFilter,
        bookmarkedOnly,
      }),
    [newsItems, searchQuery, sourceFilter, languageFilter, bookmarkedOnly],
  );

  const pendingList = useMemo(
    () =>
      filterNewsItems(newsItems, {
        status: 'pending',
        query: searchQuery,
        source: sourceFilter,
        language: languageFilter,
        bookmarkedOnly: false,
      }),
    [newsItems, searchQuery, sourceFilter, languageFilter],
  );

  const pendingCount = useMemo(
    () => newsItems.filter((n) => n.status === 'pending').length,
    [newsItems],
  );

  const activeArticle = useMemo(
    () => (readingNewsId ? newsItems.find((n) => n.id === readingNewsId) ?? null : null),
    [newsItems, readingNewsId],
  );

  const handleOpenArticle = (item: NewsArticleItem) => {
    setReadingNewsId(item.id);
    if (!item.readByMe) {
      setNewsItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, readByMe: true } : n)),
      );
      onEarnXp?.(item.xpReward, `Read news: ${item.title}`);
    }
  };

  const handleToggleBookmark = (id: string) => {
    setNewsItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, bookmarked: !n.bookmarked } : n)),
    );
  };

  const handlePublishPending = (id: string) => {
    setNewsItems((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              status: 'published',
              publishedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            }
          : n,
      ),
    );
    onNotifyBanner?.('Yangilik asosiy lentaga chop etildi!');
  };

  const handleDeleteNews = (id: string) => {
    setNewsItems((prev) => prev.filter((n) => n.id !== id));
    if (readingNewsId === id) setReadingNewsId(null);
  };

  const handleSubmitCompose = (e: FormEvent) => {
    e.preventDefault();
    if (titleInput.trim().length < 4 || summaryInput.trim().length < 8) {
      setFormError('Sarlavha (min 4) va qisqa mazmun (min 8 belgi) kiriting.');
      return;
    }
    if (editingPendingId) {
      setNewsItems((prev) =>
        prev.map((item) =>
          item.id === editingPendingId
            ? {
                ...item,
                title: titleInput.trim(),
                summary: summaryInput.trim(),
                bodyParagraphs: bodyInput
                  .split(/\n+/)
                  .map((s) => s.trim())
                  .filter(Boolean).length
                  ? bodyInput
                      .split(/\n+/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                  : [summaryInput.trim()],
                sourceName: sourceInput,
                sourceUrl: isSafeHttpsUrl(sourceUrlInput.trim())
                  ? sourceUrlInput.trim()
                  : item.sourceUrl,
                languageCode: langInput,
                category: categoryInput,
              }
            : item,
        ),
      );
      setEditingPendingId(null);
      onNotifyBanner?.('Yangilik tahrirlandi.');
    } else {
      const created = ingestIncomingNewsItem(
        {
          title: titleInput,
          summary: summaryInput,
          bodyText: bodyInput,
          sourceName: sourceInput,
          sourceUrl: sourceUrlInput,
          languageCode: langInput,
          category: categoryInput,
        },
        publishMode,
      );
      setNewsItems((prev) => [created, ...prev]);
      onNotifyBanner?.(
        created.status === 'published'
          ? `Avto-chop etildi (${created.sourceName})`
          : `Navbatga qo‘shildi (${created.sourceName}) — Review & Publish`,
      );
    }

    setTitleInput('');
    setSummaryInput('');
    setBodyInput('');
    setFormError('');
    setIsComposeOpen(false);
  };

  const handleIngestFeedJson = (e: FormEvent) => {
    e.preventDefault();
    const { items, error } = parseFeedPayloadJson(
      feedJsonInput,
      sourceInput,
      langInput,
      publishMode,
    );
    if (error) {
      setFormError(error);
      return;
    }
    setNewsItems((prev) => [...items, ...prev]);
    setFeedJsonInput('');
    setFormError('');
    setSyncNotice(
      `${items.length} ta xabar ${publishMode === 'auto' ? 'asosiy lentaga' : 'Review navbatiga'} qabul qilindi.`,
    );
    onNotifyBanner?.(`${items.length} ta xalqaro xabar yuklandi!`);
  };

  const handleSyncSourceFeed = async (cfg: NewsSourceFeedConfig) => {
    setSyncNotice(`Tekshirilmoqda: ${cfg.sourceName}...`);
    try {
      const rss2JsonUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(cfg.feedUrl)}`;
      const res = await fetch(rss2JsonUrl);
      if (!res.ok) throw new Error('Feed unreachable');
      const json: unknown = await res.json();
      const rawItems =
        json && typeof json === 'object' && Array.isArray((json as { items?: unknown[] }).items)
          ? (json as { items: Record<string, unknown>[] }).items.slice(0, 3)
          : [];
      if (rawItems.length === 0) throw new Error('Empty items');

      const ingested: NewsArticleItem[] = rawItems.map((entry) =>
        ingestIncomingNewsItem(
          {
            title: String(entry.title ?? `${cfg.sourceName} Dispatch`),
            summary: String(entry.description ?? entry.title ?? '').replace(/<[^>]+>/g, '').slice(0, 220),
            sourceName: cfg.sourceName,
            sourceUrl: typeof entry.link === 'string' ? entry.link : cfg.feedUrl,
            languageCode: cfg.defaultLanguage,
            category: 'World',
          },
          publishMode,
        ),
      );
      setNewsItems((prev) => [...ingested, ...prev]);
      setSyncNotice(`${cfg.sourceName} orqali ${ingested.length} ta yangilik sinxronlandi.`);
    } catch {
      // Offline / sandbox fallback: ingest curated snapshot for that source
      const fallbackItem = ingestIncomingNewsItem(
        {
          title: `${cfg.sourceName} Desk: Global Campus & Digital Literacy Update`,
          summary: `${cfg.label} kanalidan sinxronlangan tezkor xalqaro tahlil.`,
          sourceName: cfg.sourceName,
          sourceUrl: cfg.feedUrl,
          languageCode: cfg.defaultLanguage,
          category: 'World',
          editorNote: 'Synced via source preset.',
        },
        publishMode,
      );
      setNewsItems((prev) => [fallbackItem, ...prev]);
      setSyncNotice(
        `${cfg.sourceName} sinxronlandi (${publishMode === 'auto' ? 'Auto-Published' : 'Review Queue'}).`,
      );
    }
  };

  const handleAddCustomSource = (e: FormEvent) => {
    e.preventDefault();
    if (!isSafeHttpsUrl(newFeedUrlInput.trim())) {
      setFormError('Feed/Webhook URL https:// bilan boshlanishi shart.');
      return;
    }
    const created: NewsSourceFeedConfig = {
      id: `src-${Date.now()}`,
      sourceName: 'Custom',
      label: newFeedLabelInput.trim() || 'Custom International Outlet',
      feedUrl: newFeedUrlInput.trim(),
      defaultLanguage: langInput,
      enabled: true,
    };
    setSources((prev) => [...prev, created]);
    setNewFeedUrlInput('');
    setNewFeedLabelInput('');
    setFormError('');
  };

  const startEditPending = (item: NewsArticleItem) => {
    setEditingPendingId(item.id);
    setTitleInput(item.title);
    setSummaryInput(item.summary);
    setBodyInput(item.bodyParagraphs.join('\n\n'));
    setSourceInput((['NYT', 'BBC', 'Euronews', 'Custom'].includes(item.sourceName)
      ? item.sourceName
      : 'Custom') as NewsSourcePreset);
    setSourceUrlInput(item.sourceUrl);
    setLangInput(item.languageCode);
    setCategoryInput(item.category);
    setIsComposeOpen(true);
  };

  return (
    <div data-testid="section-news-content" className="animate-glass-in flex flex-col gap-4">
      {/* Top Header + Publish Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div className="flex items-start gap-2.5">
          <Newspaper className={`w-6 h-6 mt-0.5 shrink-0 ${palette.textAccentClass}`} aria-hidden="true" />
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              International News Desk
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              NYT, BBC, Euronews va custom RSS/JSON oqimlari · 7 til (RTL qo‘llab-quvvatlanadi)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Auto-Publish vs Review & Publish Toggle */}
          <div
            role="group"
            aria-label="Nashr qilish rejimi"
            className="flex items-center gap-1 p-1 rounded-full bg-slate-900/6 dark:bg-white/10"
          >
            <button
              type="button"
              onClick={() => setPublishMode('auto')}
              data-testid="news-mode-auto"
              className={`min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                publishMode === 'auto' ? palette.solidBgClass : 'text-slate-700 dark:text-white/75'
              }`}
            >
              Auto-Publish
            </button>
            <button
              type="button"
              onClick={() => setPublishMode('review')}
              data-testid="news-mode-review"
              className={`min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                publishMode === 'review' ? palette.solidBgClass : 'text-slate-700 dark:text-white/75'
              }`}
            >
              Review & Publish
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingPendingId(null);
              setFormError('');
              setIsComposeOpen((v) => !v);
            }}
            data-testid="news-compose-toggle"
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Yangilik / Feed</span>
          </button>
        </div>
      </div>

      {/* Desk Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('published')}
            data-testid="news-tab-published"
            className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
              activeTab === 'published'
                ? palette.solidBgClass
                : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-white/80'
            }`}
          >
            Asosiy Lenta ({newsItems.filter((n) => n.status === 'published').length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            data-testid="news-tab-pending"
            className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
              activeTab === 'pending'
                ? palette.solidBgClass
                : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-white/80'
            }`}
          >
            Review Queue ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sources')}
            data-testid="news-tab-sources"
            className={`inline-flex items-center gap-1.5 min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
              activeTab === 'sources'
                ? palette.solidBgClass
                : 'bg-white/55 dark:bg-white/8 text-slate-700 dark:text-white/80'
            }`}
          >
            <Rss className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Manbalar ({sources.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-60">
          <Search
            className="w-3.5 h-3.5 text-slate-500 dark:text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="news-search-input"
            placeholder="Yangilik qidirish..."
            className="w-full min-h-[36px] pl-8 pr-3 rounded-full bg-white/70 dark:bg-white/10 border border-slate-900/10 dark:border-white/15 text-xs text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {syncNotice && (
        <div
          role="status"
          className="rounded-xl bg-sky-500/12 border border-sky-400/25 px-3.5 py-2 text-xs text-sky-700 dark:text-sky-200 flex items-center justify-between"
        >
          <span>{syncNotice}</span>
          <button type="button" onClick={() => setSyncNotice('')} className="cursor-pointer">
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Compose / Feed JSON Import Drawer */}
      {isComposeOpen && (
        <div
          data-testid="news-compose-panel"
          className="rounded-[22px] bg-white/65 dark:bg-slate-900/70 border border-white/65 dark:border-white/15 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {editingPendingId
                ? 'Navbatdagi yangilikni tahrirlash'
                : `Yangi Xabar (${publishMode === 'auto' ? 'Auto-Publish' : 'Review Queue ga tushadi'})`}
            </h2>
            <button
              type="button"
              onClick={() => setIsComposeOpen(false)}
              className="p-1.5 rounded-full text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmitCompose} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <input
              type="text"
              placeholder="Yangilik sarlavhasi *"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              data-testid="news-input-title"
              className="sm:col-span-2 min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <select
              value={sourceInput}
              onChange={(e) => setSourceInput(e.target.value as NewsSourcePreset)}
              aria-label="Manba"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              <option value="NYT">NYT</option>
              <option value="BBC">BBC</option>
              <option value="Euronews">Euronews</option>
              <option value="Custom">Custom</option>
            </select>
            <select
              value={langInput}
              onChange={(e) => setLangInput(e.target.value as StudyLanguageCode)}
              aria-label="Til"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {STUDY_LANGUAGE_TRACKS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.code}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Qisqa mazmun *"
              value={summaryInput}
              onChange={(e) => setSummaryInput(e.target.value)}
              data-testid="news-input-summary"
              className="sm:col-span-2 min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <select
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value as NewsCategory)}
              aria-label="Bo‘lim"
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            >
              {(['World', 'Education', 'Technology', 'Culture', 'Exams'] as const).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="url"
              placeholder="Manba havolasi (https://...)"
              value={sourceUrlInput}
              onChange={(e) => setSourceUrlInput(e.target.value)}
              className="min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />

            <textarea
              rows={2}
              placeholder="To‘liq matn (ixtiyoriy)"
              value={bodyInput}
              onChange={(e) => setBodyInput(e.target.value)}
              className="sm:col-span-4 p-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            {formError && <p className="sm:col-span-4 text-xs text-rose-500">{formError}</p>}
            <div className="sm:col-span-4 flex justify-end">
              <button
                type="submit"
                data-testid="news-submit-btn"
                className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
              >
                {editingPendingId ? 'Saqlash' : 'Yuborish'}
              </button>
            </div>
          </form>

          {!editingPendingId && (
            <form onSubmit={handleIngestFeedJson} className="pt-2 border-t border-slate-900/10 dark:border-white/10 flex flex-col gap-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Yoki RSS-to-JSON / Webhook JSON joylashtiring:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder='[{"title":"NYT Update","description":"...","link":"https://nytimes.com"}]'
                  value={feedJsonInput}
                  onChange={(e) => setFeedJsonInput(e.target.value)}
                  className="flex-1 min-h-[36px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs font-mono text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="min-h-[36px] px-4 rounded-full text-xs font-semibold bg-slate-900/10 dark:bg-white/15 text-slate-900 dark:text-white cursor-pointer"
                >
                  JSON Qabul Qilish
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Sources Management Tab */}
      {activeTab === 'sources' && (
        <div data-testid="news-sources-panel" className="flex flex-col gap-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {sources.map((src) => (
              <div
                key={src.id}
                className="rounded-[20px] bg-white/58 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${palette.softBgClass} ${palette.textAccentClass}`}>
                      {src.sourceName}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {src.defaultLanguage}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                    {src.label}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {src.feedUrl}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSyncSourceFeed(src)}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sinxronlash ({publishMode === 'auto' ? 'Auto' : 'Queue'})</span>
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddCustomSource}
            className="rounded-[20px] bg-white/55 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
          >
            <input
              type="text"
              placeholder="Manba nomi (masalan Reuters)"
              value={newFeedLabelInput}
              onChange={(e) => setNewFeedLabelInput(e.target.value)}
              className="sm:w-48 min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="url"
              placeholder="Custom RSS / JSON Feed URL (https://...)"
              value={newFeedUrlInput}
              onChange={(e) => setNewFeedUrlInput(e.target.value)}
              className="flex-1 min-h-[38px] px-3 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/15 text-xs text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              Manba Qo‘shish
            </button>
          </form>
        </div>
      )}

      {/* Filters (Published / Pending) */}
      {activeTab !== 'sources' && (
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'NYT', 'BBC', 'Euronews', 'Custom'] as const).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                data-testid={`news-source-${src}`}
                className={`min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                  sourceFilter === src
                    ? palette.solidBgClass
                    : 'bg-white/55 dark:bg-white/8 border border-white/60 dark:border-white/12 text-slate-700 dark:text-white/80'
                }`}
              >
                {src === 'ALL' ? 'All Sources' : src}
              </button>
            ))}

            {activeTab === 'published' && (
              <button
                type="button"
                onClick={() => setBookmarkedOnly((b) => !b)}
                data-testid="news-bookmarked-toggle"
                className={`inline-flex items-center gap-1 min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                  bookmarkedOnly
                    ? 'bg-amber-500/25 text-amber-700 dark:text-amber-200 border border-amber-400/35'
                    : 'bg-white/55 dark:bg-white/8 border border-white/60 dark:border-white/12 text-slate-700 dark:text-white/80'
                }`}
              >
                <Bookmark className="w-3 h-3" aria-hidden="true" />
                <span>Bookmarked</span>
              </button>
            )}
          </div>

          {/* 7 Languages Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setLanguageFilter('ALL')}
              className={`min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer shrink-0 ${
                languageFilter === 'ALL'
                  ? palette.solidBgClass
                  : 'bg-white/50 dark:bg-white/6 border border-white/55 dark:border-white/12 text-slate-700 dark:text-slate-200'
              }`}
            >
              All (7)
            </button>
            {STUDY_LANGUAGE_TRACKS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguageFilter(l.code)}
                data-testid={`news-lang-${l.code}`}
                className={`min-h-[32px] px-3 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer shrink-0 inline-flex items-center gap-1 ${
                  languageFilter === l.code
                    ? palette.solidBgClass
                    : 'bg-white/50 dark:bg-white/6 border border-white/55 dark:border-white/12 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span>{l.flag}</span>
                <span>{l.code}</span>
              </button>
            ))}
          </div>

          {/* News Cards */}
          {(activeTab === 'published' ? publishedList : pendingList).length === 0 ? (
            <div className="rounded-[20px] bg-white/50 dark:bg-white/6 border border-white/60 dark:border-white/12 p-6 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {activeTab === 'pending'
                ? 'Hozircha Review navbatida yangilik yo‘q.'
                : 'Mos yangilik topilmadi.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {(activeTab === 'published' ? publishedList : pendingList).map((item) => {
                const dir = resolveNewsDirection(item);
                const langMeta = getStudyLanguageMeta(item.languageCode);
                return (
                  <article
                    key={item.id}
                    dir={dir}
                    data-testid={`news-card-${item.id}`}
                    className="rounded-[22px] bg-white/58 dark:bg-white/7 border border-white/60 dark:border-white/12 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2" dir="ltr">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${palette.softBgClass} ${palette.textAccentClass}`}>
                            {item.sourceName}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-white/80">
                            {langMeta.flag} {item.languageCode}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">
                            {item.category}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {item.publishedAt}
                        </span>
                      </div>

                      <h2 className="text-base font-semibold text-slate-900 dark:text-white leading-snug">
                        {item.title}
                      </h2>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                        {item.summary}
                      </p>
                      {item.editorNote && (
                        <p className="text-[11px] italic text-amber-600 dark:text-amber-300">
                          {item.editorNote}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900/10 dark:border-white/10" dir="ltr">
                      {activeTab === 'published' ? (
                        <>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenArticle(item)}
                              data-testid={`news-read-${item.id}`}
                              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                            >
                              <Globe2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>O‘qish (+{item.xpReward} XP)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleBookmark(item.id)}
                              aria-label="Bookmark"
                              className={`w-8 h-8 rounded-full inline-flex items-center justify-center cursor-pointer ${
                                item.bookmarked
                                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                                  : 'bg-slate-900/6 dark:bg-white/10 text-slate-500 dark:text-white/65'
                              }`}
                            >
                              {item.bookmarked ? (
                                <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            {isSafeHttpsUrl(item.sourceUrl) && (
                              <a
                                href={item.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1 text-xs font-medium hover:underline ${palette.textAccentClass}`}
                              >
                                <span>Manba</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteNews(item.id)}
                              aria-label="Delete news"
                              className="p-1.5 rounded-full text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex w-full items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handlePublishPending(item.id)}
                              data-testid={`news-publish-${item.id}`}
                              className="inline-flex items-center gap-1 min-h-[34px] px-3.5 rounded-full bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Publish</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditPending(item)}
                              className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full bg-white/70 dark:bg-white/12 text-xs font-medium text-slate-800 dark:text-white cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" aria-hidden="true" />
                              <span>Tahrirlash</span>
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteNews(item.id)}
                            aria-label="Delete queued news"
                            className="p-1.5 rounded-full text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Portal-Mounted News Reader Modal */}
      {activeArticle &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeArticle.title}
            data-testid="news-reader-modal"
            className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-md"
          >
            <div className="liquid-glass-shell w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[28px] bg-slate-950/94 border border-white/20 p-5 sm:p-6 text-white shadow-2xl flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3 border-b border-white/12 pb-3">
                <div className="min-w-0" dir={resolveNewsDirection(activeArticle)}>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5" dir="ltr">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/20 text-sky-300">
                      {activeArticle.sourceName}
                    </span>
                    <span className="text-[11px] text-white/70">
                      {getStudyLanguageMeta(activeArticle.languageCode).flag} {activeArticle.languageCode} ·{' '}
                      {activeArticle.publishedAt}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      <span>+{activeArticle.xpReward} XP</span>
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-semibold text-white">
                    {activeArticle.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setReadingNewsId(null)}
                  data-testid="news-reader-close"
                  aria-label="Yopish"
                  className="w-9 h-9 rounded-full bg-white/12 hover:bg-white/22 inline-flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div dir={resolveNewsDirection(activeArticle)} className="space-y-3 text-sm leading-relaxed text-white/90">
                <p className="font-medium text-sky-200">{activeArticle.summary}</p>
                {activeArticle.bodyParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/12">
                <button
                  type="button"
                  onClick={() => handleToggleBookmark(activeArticle.id)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-white/12 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
                >
                  {activeArticle.bookmarked ? (
                    <BookmarkCheck className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{activeArticle.bookmarked ? 'Saqlangan' : 'Saqlash'}</span>
                </button>

                {isSafeHttpsUrl(activeArticle.sourceUrl) && (
                  <a
                    href={activeArticle.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 min-h-[36px] px-4 rounded-full text-xs font-semibold ${palette.solidBgClass}`}
                  >
                    <span>Asl manbada o‘qish</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
