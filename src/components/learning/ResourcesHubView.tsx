import {
  Bookmark,
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Library,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  STUDY_LANGUAGE_TRACKS,
  getStudyLanguageMeta,
  type StudyLanguageCode,
} from '../../utils/communityExperienceEngine';
import {
  buildStudyTaskTitleFromResource,
  isSafeExternalUrl,
  type ResourceItem,
  type StudySubject,
} from '../../utils/learningHubEngine';
import {
  RESOURCE_PLUS_TYPES,
  USED_RESOURCES_STORAGE_KEY,
  buildResourceDownloadText,
  filterPlusResources,
  inferSubjectFromLanguage,
  mapResourcePlusTypeToCategory,
  mergeWithMultiLangResources,
  resolveResourceDirection,
  type ExtendedResourceItem,
  type ResourcePlusType,
} from '../../utils/resourcesHubPlusEngine';
import { getAccentPalette, type AccentColorId, type SectionId } from '../../utils/sections';

interface ResourcesHubViewProps {
  accentColor: AccentColorId;
  resources: readonly ResourceItem[];
  savedIds: readonly string[];
  onToggleSave: (id: string) => void;
  onAddResource: (item: ResourceItem) => void;
  onUpdateResource?: (item: ResourceItem) => void;
  onDeleteResource?: (id: string) => void;
  onUseInStudyHub: (taskTitle: string, subject: StudySubject, resourceId: string) => void;
  onEarnXp?: (amount: number, reason: string) => void;
  onNavigateSection: (id: SectionId) => void;
}

const DISMISSED_SEEDS_KEY = 'ios27_resources_dismissed_seeds_v1';

export function ResourcesHubView({
  accentColor,
  resources,
  savedIds,
  onToggleSave,
  onAddResource,
  onUpdateResource,
  onDeleteResource,
  onUseInStudyHub,
  onEarnXp,
  onNavigateSection,
}: ResourcesHubViewProps) {
  const palette = getAccentPalette(accentColor);

  const [languageFilter, setLanguageFilter] = useState<'ALL' | StudyLanguageCode>('ALL');
  const [resourceTypeFilter, setResourceTypeFilter] = useState<'ALL' | ResourcePlusType>('ALL');
  const [query, setQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [usedXpIds, setUsedXpIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(USED_RESOURCES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [dismissedSeedIds, setDismissedSeedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(DISMISSED_SEEDS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(USED_RESOURCES_STORAGE_KEY, JSON.stringify(usedXpIds));
    } catch {
      // ignore
    }
  }, [usedXpIds]);

  useEffect(() => {
    try {
      localStorage.setItem(DISMISSED_SEEDS_KEY, JSON.stringify(dismissedSeedIds));
    } catch {
      // ignore
    }
  }, [dismissedSeedIds]);

  const [previewResource, setPreviewResource] = useState<ExtendedResourceItem | null>(null);

  // Add / Edit drawer state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [languageCode, setLanguageCode] = useState<StudyLanguageCode>('EN');
  const [resourceType, setResourceType] = useState<ResourcePlusType>('Cheat Sheet');
  const [subjectTag, setSubjectTag] = useState<StudySubject>('IELTS');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [previewContent, setPreviewContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isFree, setIsFree] = useState(true);
  const [formError, setFormError] = useState('');

  const mergedResources = useMemo(() => {
    const dismissedSet = new Set(dismissedSeedIds);
    return mergeWithMultiLangResources(resources).filter((item) => !dismissedSet.has(item.id));
  }, [resources, dismissedSeedIds]);

  const visible = useMemo(
    () =>
      filterPlusResources(mergedResources, {
        language: languageFilter,
        resourceType: resourceTypeFilter,
        query,
        onlySaved,
        savedIds,
      }),
    [mergedResources, languageFilter, resourceTypeFilter, query, onlySaved, savedIds],
  );

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setLanguageCode('EN');
    setResourceType('Cheat Sheet');
    setSubjectTag('IELTS');
    setUrl('');
    setNote('');
    setPreviewContent('');
    setTagsInput('');
    setIsFree(true);
    setFormError('');
  };

  const openCreateDrawer = () => {
    if (isFormOpen && !editingId) {
      setIsFormOpen(false);
      return;
    }
    resetForm();
    setIsFormOpen(true);
  };

  const openEditDrawer = (res: ExtendedResourceItem) => {
    setEditingId(res.id);
    setTitle(res.title);
    setLanguageCode(res.languageCode ?? 'EN');
    setResourceType(res.resourceType ?? 'Exam Guide');
    setSubjectTag(res.subjectTag);
    setUrl(res.url);
    setNote(res.note);
    setPreviewContent(res.previewContent ?? '');
    setTagsInput((res.tags ?? []).join(', '));
    setIsFree(res.isFree);
    setFormError('');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !isSafeExternalUrl(url)) {
      setFormError('Sarlavha va https:// bilan boshlanuvchi to‘g‘ri havola kiriting.');
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const payload: ExtendedResourceItem = {
      id: editingId ?? `res-${Date.now()}`,
      title: title.trim(),
      category: mapResourcePlusTypeToCategory(resourceType),
      resourceType,
      languageCode,
      note: note.trim() || 'Shaxsiy qo‘shilgan o‘quv materiali.',
      url: url.trim(),
      isFree,
      addedAt: new Date().toISOString().slice(0, 10),
      subjectTag,
      tags: parsedTags.length > 0 ? parsedTags : [languageCode.toLowerCase(), subjectTag.toLowerCase()],
      xpBonus: 20,
      previewContent: previewContent.trim() || undefined,
    };

    if (editingId && onUpdateResource) {
      onUpdateResource(payload);
    } else {
      onAddResource(payload);
    }

    resetForm();
    setIsFormOpen(false);
  };

  const handleDelete = (id: string) => {
    const existsInUserList = resources.some((r) => r.id === id);
    if (existsInUserList && onDeleteResource) {
      onDeleteResource(id);
    } else {
      setDismissedSeedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
    if (previewResource?.id === id) {
      setPreviewResource(null);
    }
  };

  const awardOnceForResource = (res: ExtendedResourceItem) => {
    if (usedXpIds.includes(res.id)) return;
    setUsedXpIds((prev) => [...prev, res.id]);
    const xp = res.xpBonus ?? 15;
    onEarnXp?.(xp, `Resurs o‘rganildi: ${res.title}`);
  };

  const handleOpenPreview = (res: ExtendedResourceItem) => {
    setPreviewResource(res);
    awardOnceForResource(res);
  };

  const handleCopyResource = async (res: ExtendedResourceItem) => {
    const text = buildResourceDownloadText(res);
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // ignore headless clipboard fallback
    }
    setCopiedId(res.id);
    awardOnceForResource(res);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === res.id ? null : cur));
    }, 1800);
  };

  const handleDownloadResource = (res: ExtendedResourceItem) => {
    const text = buildResourceDownloadText(res);
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${res.id}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      // ignore
    }
    awardOnceForResource(res);
  };

  return (
    <div data-testid="section-resources-hub-content" className="animate-glass-in flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3.5">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <Library className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
              Resources Hub
            </h1>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
              · {mergedResources.length} material · 7 til
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
              <Zap className="w-3 h-3" aria-hidden="true" />
              {usedXpIds.length} ta ko‘rilgan
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            7 tildagi qo‘llanmalar, shablonlar va tezkor varaqalar · Har bir resursni ochib Study Hub ga bir bosishda qo‘shing
          </p>
        </div>

        <button
          type="button"
          data-testid="resources-add-btn"
          onClick={openCreateDrawer}
          className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{isFormOpen ? 'Yopish' : 'Resurs qo‘shish'}</span>
        </button>
      </div>

      {/* Add / Edit Resource Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          data-testid="resources-form"
          className="rounded-[22px] bg-white/68 dark:bg-white/8 border border-white/70 dark:border-white/15 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {editingId ? 'Resursni tahrirlash' : 'Yangi o‘quv resursi qo‘shish'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                resetForm();
              }}
              className="text-xs text-slate-500 hover:text-slate-800 dark:text-slate-300 dark:hover:text-white cursor-pointer"
            >
              Bekor qilish
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Resurs nomi..."
              className="min-h-[42px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="min-h-[42px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
            <select
              value={languageCode}
              onChange={(e) => {
                const nextLang = e.target.value as StudyLanguageCode;
                setLanguageCode(nextLang);
                setSubjectTag(inferSubjectFromLanguage(nextLang));
              }}
              className="min-h-[42px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
            >
              {STUDY_LANGUAGE_TRACKS.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.code} — {lang.labelUz}
                </option>
              ))}
            </select>
            <select
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value as ResourcePlusType)}
              className="min-h-[42px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
            >
              {RESOURCE_PLUS_TYPES.map((rt) => (
                <option key={rt} value={rt}>
                  {rt}
                </option>
              ))}
            </select>
            <select
              value={subjectTag}
              onChange={(e) => setSubjectTag(e.target.value as StudySubject)}
              className="min-h-[42px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3 text-sm text-slate-900 dark:text-white"
            >
              <option value="IELTS">IELTS</option>
              <option value="SAT">SAT</option>
              <option value="Math">Math</option>
              <option value="Code">Code</option>
              <option value="General">General</option>
            </select>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Teglar (vergul bilan: grammar, band-8)..."
              className="min-h-[42px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Qisqa izoh..."
            className="min-h-[42px] rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none"
          />

          <textarea
            rows={3}
            value={previewContent}
            onChange={(e) => setPreviewContent(e.target.value)}
            placeholder="Shablon yoki qisqa konspekt matni (Open/Preview oynasida ko‘rinadi)..."
            className="rounded-xl bg-white/80 dark:bg-slate-950/50 border border-slate-900/12 dark:border-white/16 p-3 text-sm text-slate-900 dark:text-white focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} />
              <span>Bepul (Free) resurs</span>
            </label>
            <button
              type="submit"
              className={`min-h-[38px] px-5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
            >
              {editingId ? 'O‘zgarishni saqlash' : 'Saqlash'}
            </button>
          </div>
          {formError && <p className="text-xs text-rose-500">{formError}</p>}
        </form>
      )}

      {/* 7-Language Filter Row */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Til bo‘yicha filtr">
        <button
          type="button"
          data-testid="resources-lang-ALL"
          onClick={() => setLanguageFilter('ALL')}
          className={`min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
            languageFilter === 'ALL'
              ? palette.solidBgClass
              : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-900/14 dark:hover:bg-white/16'
          }`}
        >
          All (7)
        </button>
        {STUDY_LANGUAGE_TRACKS.map((lang) => (
          <button
            key={lang.code}
            type="button"
            data-testid={`resources-lang-${lang.code}`}
            onClick={() => setLanguageFilter(lang.code)}
            className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
              languageFilter === lang.code
                ? palette.solidBgClass
                : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-900/14 dark:hover:bg-white/16'
            }`}
          >
            <span>{lang.flag}</span>
            <span>{lang.code}</span>
          </button>
        ))}
      </div>

      {/* Search + 6 Resource Type Filters + Saved Toggle */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Resurs, til, teg yoki mavzu bo‘yicha qidirish..."
              data-testid="resources-search-input"
              className="w-full min-h-[42px] rounded-full bg-white/70 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/16 pl-10 pr-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlySaved((p) => !p)}
            data-testid="resources-only-saved-btn"
            className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer shrink-0 ${
              onlySaved
                ? palette.solidBgClass
                : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Saqlangan ({savedIds.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Resurs turi">
          <button
            type="button"
            onClick={() => setResourceTypeFilter('ALL')}
            className={`min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer ${
              resourceTypeFilter === 'ALL'
                ? palette.solidBgClass
                : 'bg-slate-900/6 dark:bg-white/8 text-slate-700 dark:text-slate-200'
            }`}
          >
            Barcha turlar
          </button>
          {RESOURCE_PLUS_TYPES.map((rt) => (
            <button
              key={rt}
              type="button"
              onClick={() => setResourceTypeFilter(rt)}
              className={`min-h-[32px] px-3 rounded-full text-xs font-medium cursor-pointer ${
                resourceTypeFilter === rt
                  ? palette.solidBgClass
                  : 'bg-slate-900/6 dark:bg-white/8 text-slate-700 dark:text-slate-200'
              }`}
            >
              {rt}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Grid */}
      {visible.length === 0 ? (
        <div className="rounded-[22px] bg-white/55 dark:bg-white/6 border border-white/60 dark:border-white/12 p-8 text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-white">
            Tanlangan filtr bo‘yicha resurs topilmadi.
          </p>
          <button
            type="button"
            onClick={() => {
              setLanguageFilter('ALL');
              setResourceTypeFilter('ALL');
              setQuery('');
              setOnlySaved(false);
            }}
            className="mt-3 min-h-[36px] px-4 rounded-full text-xs font-semibold bg-slate-900/10 dark:bg-white/14 text-slate-800 dark:text-white cursor-pointer"
          >
            Filtrlarni tozalash
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visible.map((res) => {
            const saved = savedIds.includes(res.id);
            const safeUrl = isSafeExternalUrl(res.url);
            const sentToStudy = addedFeedbackId === res.id;
            const dir = resolveResourceDirection(res);
            const langMeta = getStudyLanguageMeta(res.languageCode ?? 'EN');
            const alreadyEarnedXp = usedXpIds.includes(res.id);

            return (
              <article
                key={res.id}
                data-testid={`resource-card-${res.id}`}
                dir={dir}
                className="rounded-[22px] bg-white/60 dark:bg-white/8 border border-white/65 dark:border-white/14 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-white">
                        {langMeta.flag} {langMeta.code}
                      </span>
                      <span>·</span>
                      <span>{res.resourceType ?? res.category}</span>
                      <span>·</span>
                      <span>{res.subjectTag}</span>
                      <span>·</span>
                      <span className={alreadyEarnedXp ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-600 dark:text-amber-300 font-semibold'}>
                        {alreadyEarnedXp ? '✓ XP olingan' : `+${res.xpBonus ?? 15} XP`}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {res.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {res.note}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" dir="ltr">
                    <button
                      type="button"
                      onClick={() => openEditDrawer(res)}
                      aria-label="Resursni tahrirlash"
                      className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-full bg-slate-900/6 dark:bg-white/10 text-slate-600 dark:text-slate-200 hover:bg-slate-900/12 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(res.id)}
                      aria-label="Resursni o‘chirish"
                      className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(res.id)}
                      aria-label="Resursni saqlash"
                      className={`inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-full cursor-pointer ${
                        saved
                          ? palette.solidBgClass
                          : 'bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-white'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Action Footer */}
                <div
                  dir="ltr"
                  className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-900/8 dark:border-white/10"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-testid={`resource-preview-btn-${res.id}`}
                      onClick={() => handleOpenPreview(res)}
                      className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full text-xs font-semibold bg-slate-900/8 hover:bg-slate-900/14 dark:bg-white/12 dark:hover:bg-white/20 text-slate-900 dark:text-white cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopyResource(res)}
                      aria-label="Matnni nusxalash"
                      className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full text-xs font-medium bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {copiedId === res.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedId === res.id ? 'Nusxalandi' : 'Copy'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadResource(res)}
                      aria-label="TXT yuklab olish"
                      className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full text-xs font-medium bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    {safeUrl && (
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Tashqi havolani ochish"
                        className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full text-xs font-medium bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid={`resource-use-today-${res.id}`}
                      onClick={() => {
                        onUseInStudyHub(buildStudyTaskTitleFromResource(res), res.subjectTag, res.id);
                        awardOnceForResource(res);
                        setAddedFeedbackId(res.id);
                      }}
                      className={`inline-flex items-center gap-1 min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                        sentToStudy ? 'bg-emerald-600 text-white' : `${palette.softBgClass} ${palette.textAccentClass}`
                      }`}
                    >
                      {sentToStudy ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Study Hub ga qo‘shildi</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Bugun ishlat</span>
                        </>
                      )}
                    </button>
                    {sentToStudy && (
                      <button
                        type="button"
                        onClick={() => onNavigateSection('study-hub')}
                        className="text-xs font-semibold underline text-sky-600 dark:text-sky-300 cursor-pointer"
                      >
                        Ochish
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Open / Preview Portal Modal */}
      {previewResource &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={previewResource.title}
            data-testid="resource-preview-modal"
          >
            <div className="w-full max-w-2xl rounded-[28px] bg-white/95 dark:bg-slate-900/95 border border-white/70 dark:border-white/15 shadow-2xl p-5 sm:p-6 flex flex-col gap-4 max-h-[88vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-3">
                <div dir={resolveResourceDirection(previewResource)} className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-sky-600 dark:text-sky-300">
                    {getStudyLanguageMeta(previewResource.languageCode ?? 'EN').flag}{' '}
                    {previewResource.languageCode ?? 'EN'} ·{' '}
                    {previewResource.resourceType ?? previewResource.category} ·{' '}
                    {previewResource.subjectTag}
                  </p>
                  <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {previewResource.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewResource(null)}
                  aria-label="Modalni yopish"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div
                dir={resolveResourceDirection(previewResource)}
                className="rounded-2xl bg-slate-900/5 dark:bg-white/6 border border-slate-900/10 dark:border-white/10 p-4 flex flex-col gap-2.5"
              >
                <p className="text-sm text-slate-700 dark:text-slate-200">{previewResource.note}</p>
                {previewResource.previewContent ? (
                  <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-100 bg-white/75 dark:bg-slate-950/60 rounded-xl p-3.5 border border-slate-900/10 dark:border-white/10">
                    {previewResource.previewContent}
                  </pre>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Asosiy material tashqi manbada joylashgan. Nusxalash yoki yuklab olish tugmalari orqali tezkor qayd sifatida saqlashingiz mumkin.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900/10 dark:border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyResource(previewResource)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copiedId === previewResource.id ? 'Nusxalandi' : 'Matnni nusxalash'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadResource(previewResource)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Yuklab olish (.txt)</span>
                  </button>
                  {isSafeExternalUrl(previewResource.url) && (
                    <a
                      href={previewResource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold bg-slate-900/8 dark:bg-white/12 text-slate-800 dark:text-white"
                    >
                      <span>Manbani ochish</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onUseInStudyHub(
                      buildStudyTaskTitleFromResource(previewResource),
                      previewResource.subjectTag,
                      previewResource.id,
                    );
                    setAddedFeedbackId(previewResource.id);
                    setPreviewResource(null);
                  }}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Study Hub ga qo‘shish</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
