import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Award,
  BookOpen,
  Briefcase,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Crown,
  EyeOff,
  FileText,
  Flag,
  FlaskConical,
  FolderKanban,
  Gauge,
  Globe,
  GraduationCap,
  Home,
  Image as ImageIcon,
  Languages,
  Layers,
  LayoutGrid,
  Library,
  Mail,
  MessageSquareQuote,
  Newspaper,
  Pause,
  Pin,
  Plane,
  Play,
  Plug,
  Search,
  Settings,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Star,
  StickyNote,
  Target,
  Timer,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import {
  SECTION_EMPTY_DESCRIPTIONS,
  SECTION_GROUP_LABELS,
  SECTION_LABELS,
  t,
  type Locale,
} from '../utils/i18n';
import {
  MAX_SECTION_NOTE_LENGTH,
  WORKSPACE_PRESETS,
  buildWorkspaceSummaryText,
  filterCommandActions,
  filterDirectorySections,
  formatDurationShort,
  getCategoryAuraTheme,
  getCategoryProgressStats,
  getExplorerRank,
  getGroupCounts,
  getNextTourInterval,
  getNextTourSectionId,
  getOrderedFilteredSections,
  getRecommendedNextSection,
  getTopFocusedSections,
  getTotalTrackedSeconds,
  getVisitedProgress,
  getWorkspacePreset,
  pickRandomSectionId,
  type CommandPaletteActionId,
  type DirectoryViewFilter,
  type SectionFilterMode,
  type TourIntervalMs,
  type WorkspacePresetId,
} from '../utils/sectionBarEngine';
import {
  SECTIONS,
  getSectionById,
  type GlassTheme,
  type SectionGroupId,
  type SectionId,
} from '../utils/sections';

interface SectionBarProps {
  activeSectionId: SectionId;
  onSelectSection: (id: SectionId) => void;
  locale: Locale;
  hiddenSectionIds?: readonly SectionId[];
  pinnedSectionIds?: readonly SectionId[];
  visitedSectionIds?: readonly SectionId[];
  recentSectionIds?: readonly SectionId[];
  sectionNotes?: Partial<Record<SectionId, string>>;
  sectionDurations?: Partial<Record<SectionId, number>>;
  previousSectionId?: SectionId | null;
  onTogglePinSection?: (id: SectionId) => void;
  onMovePinSection?: (id: SectionId, direction: 'left' | 'right') => void;
  onSaveSectionNote?: (id: SectionId, note: string) => void;
  onApplyPinnedPreset?: (pinnedIds: readonly SectionId[], landingId: SectionId) => void;
  onGoBackSection?: () => void;
  onOpenSearch?: () => void;
  onOpenTools?: () => void;
  onToggleTheme?: () => void;
  theme?: GlassTheme;
}

const GROUPS: readonly SectionGroupId[] = [
  'portfolio',
  'media',
  'study',
  'global',
  'workspace',
];

const SHORT_GROUP_LABELS: Record<SectionGroupId, { uz: string; en: string; ru: string }> = {
  portfolio: { uz: 'Portfolio', en: 'Portfolio', ru: 'Портфолио' },
  media: { uz: 'Media', en: 'Media', ru: 'Медиа' },
  study: { uz: 'Ta’lim', en: 'Study', ru: 'Учёба' },
  global: { uz: 'Dunyo', en: 'Global', ru: 'Мир' },
  workspace: { uz: 'Tizim', en: 'System', ru: 'Система' },
};

function getCategoryIcon(groupId: SectionGroupId) {
  switch (groupId) {
    case 'portfolio':
      return User;
    case 'media':
      return Sparkles;
    case 'study':
      return GraduationCap;
    case 'global':
      return Globe;
    case 'workspace':
      return Settings;
  }
}

function getSectionIcon(id: SectionId) {
  switch (id) {
    case 'asosiy':
      return Home;
    case 'about':
      return User;
    case 'experiences':
      return Briefcase;
    case 'loyihalar':
      return FolderKanban;
    case 'goals':
      return Target;
    case 'timeline':
      return Clock;
    case 'certificates':
      return Award;
    case 'articles':
      return FileText;
    case 'books':
      return BookOpen;
    case 'news':
      return Newspaper;
    case 'activities':
      return Sparkles;
    case 'galereya':
      return ImageIcon;
    case 'testimonials':
      return MessageSquareQuote;
    case 'trips':
      return Plane;
    case 'study-hub':
      return GraduationCap;
    case 'practice-lab':
      return FlaskConical;
    case 'resources-hub':
      return Library;
    case 'ielts':
    case 'cefr':
    case 'languages':
      return Languages;
    case 'sat':
    case 'ap':
    case 'math':
      return Calculator;
    case 'science':
      return Atom;
    case 'universities':
      return Globe;
    case 'flags-countries':
      return Flag;
    case 'upgrade':
      return Crown;
    case 'aloqa':
      return Mail;
    case 'integrations':
      return Plug;
    case 'progress':
      return TrendingUp;
    case 'settings':
      return Settings;
    case 'admin-panel':
      return ShieldCheck;
  }
}

export function SectionBar({
  activeSectionId,
  onSelectSection,
  locale,
  hiddenSectionIds = [],
  pinnedSectionIds = [],
  visitedSectionIds = ['asosiy'],
  recentSectionIds = [],
  sectionNotes = {},
  sectionDurations = {},
  previousSectionId = null,
  onTogglePinSection,
  onMovePinSection,
  onSaveSectionNote,
  onApplyPinnedPreset,
  onGoBackSection,
  onOpenSearch,
  onOpenTools,
  onToggleTheme,
}: SectionBarProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const dirSearchInputRef = useRef<HTMLInputElement | null>(null);
  const tabRefs = useRef<Partial<Record<SectionId, HTMLButtonElement | null>>>({});
  const catFilterRefs = useRef<Partial<Record<SectionFilterMode, HTMLButtonElement | null>>>({});
  const dragScrollRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({ active: false, startX: 0, startScrollLeft: 0, moved: false });

  const [lensStyle, setLensStyle] = useState<{ left: number; width: number } | null>(null);
  const [catLensStyle, setCatLensStyle] = useState<{ left: number; width: number } | null>(null);
  const [lensSnapKey, setLensSnapKey] = useState(0);
  const [hoverState, setHoverState] = useState<{
    id: SectionId;
    left: number;
    width: number;
    previewCenterX: number;
  } | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isDirectoryOpen, setIsDirectoryOpen] = useState(false);
  const [dirSearch, setDirSearch] = useState('');
  const [dirViewFilter, setDirViewFilter] = useState<DirectoryViewFilter>('all');
  const [dirGroupFilter, setDirGroupFilter] = useState<'all' | SectionGroupId>('all');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [filterMode, setFilterMode] = useState<SectionFilterMode>('all');
  const [activePresetId, setActivePresetId] = useState<WorkspacePresetId | null>(null);
  const [filterBurstKey, setFilterBurstKey] = useState(0);
  const [pinBurstKey, setPinBurstKey] = useState(0);
  const [shuffleBurst, setShuffleBurst] = useState(false);
  const [isAutoTour, setIsAutoTour] = useState(false);
  const [tourIntervalMs, setTourIntervalMs] = useState<TourIntervalMs>(4500);
  const [isInlineNoteOpen, setIsInlineNoteOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);

  const allVisibleSections = useMemo(
    () =>
      SECTIONS.filter(
        (section) => !hiddenSectionIds.includes(section.id) || section.id === activeSectionId,
      ),
    [hiddenSectionIds, activeSectionId],
  );

  const displayedSections = useMemo(
    () =>
      getOrderedFilteredSections({
        allSections: SECTIONS,
        hiddenSectionIds,
        pinnedIds: pinnedSectionIds,
        visitedIds: visitedSectionIds,
        filterMode,
        activeSectionId,
      }),
    [hiddenSectionIds, pinnedSectionIds, visitedSectionIds, filterMode, activeSectionId],
  );

  const groupCounts = useMemo(
    () => getGroupCounts(allVisibleSections, pinnedSectionIds, visitedSectionIds),
    [allVisibleSections, pinnedSectionIds, visitedSectionIds],
  );

  const categoryStatsMap = useMemo(() => {
    const map = {} as Record<SectionGroupId, ReturnType<typeof getCategoryProgressStats>>;
    for (const g of GROUPS) {
      map[g] = getCategoryProgressStats({
        groupId: g,
        sections: allVisibleSections,
        visitedIds: visitedSectionIds,
        pinnedIds: pinnedSectionIds,
        durations: sectionDurations,
      });
    }
    return map;
  }, [allVisibleSections, visitedSectionIds, pinnedSectionIds, sectionDurations]);

  const visitedProgress = useMemo(
    () => getVisitedProgress(visitedSectionIds, allVisibleSections),
    [visitedSectionIds, allVisibleSections],
  );

  const explorerRank = useMemo(
    () => getExplorerRank(visitedProgress.visitedCount, visitedProgress.totalCount),
    [visitedProgress.visitedCount, visitedProgress.totalCount],
  );

  const recommendedNext = useMemo(
    () =>
      getRecommendedNextSection({
        sections: allVisibleSections,
        activeSectionId,
        visitedIds: visitedSectionIds,
        pinnedIds: pinnedSectionIds,
      }),
    [allVisibleSections, activeSectionId, visitedSectionIds, pinnedSectionIds],
  );

  const totalTrackedSeconds = useMemo(
    () => getTotalTrackedSeconds(sectionDurations),
    [sectionDurations],
  );

  const topFocusedSections = useMemo(
    () =>
      getTopFocusedSections({
        sections: allVisibleSections,
        durations: sectionDurations,
        limit: 3,
      }),
    [allVisibleSections, sectionDurations],
  );

  const matchedCommands = useMemo(() => filterCommandActions(dirSearch), [dirSearch]);
  const isCommandMode = dirSearch.trim().startsWith('>');

  const filteredDirectorySections = useMemo(
    () =>
      filterDirectorySections({
        sections: allVisibleSections,
        query: dirSearch,
        viewFilter: dirViewFilter,
        visitedIds: visitedSectionIds,
        pinnedIds: pinnedSectionIds,
        notes: sectionNotes,
        getLocalizedLabel: (s) => t(SECTION_LABELS[s.id], locale),
      }),
    [allVisibleSections, dirSearch, dirViewFilter, visitedSectionIds, pinnedSectionIds, sectionNotes, locale],
  );

  const pinnedSet = useMemo(() => new Set(pinnedSectionIds), [pinnedSectionIds]);
  const visitedSet = useMemo(() => new Set(visitedSectionIds), [visitedSectionIds]);

  const activeGlobalIndex = Math.max(
    0,
    allVisibleSections.findIndex((section) => section.id === activeSectionId),
  );
  const progressRatio =
    allVisibleSections.length > 0 ? (activeGlobalIndex + 1) / allVisibleSections.length : 0;

  const isCurrentPinned = pinnedSet.has(activeSectionId);

  const selectManually = (id: SectionId) => {
    setIsAutoTour(false);
    setHoverState(null);
    onSelectSection(id);
  };

  useEffect(() => {
    setNoteDraft(sectionNotes[activeSectionId] ?? '');
    setLensSnapKey((prev) => prev + 1);
  }, [activeSectionId, sectionNotes[activeSectionId]]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [dirSearch, dirViewFilter, isDirectoryOpen]);

  useEffect(() => {
    if (!isDirectoryOpen) {
      setDirSearch('');
    }
  }, [isDirectoryOpen]);

  const updateScrollEdges = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    setCanScrollLeft(scroller.scrollLeft > 8);
    setCanScrollRight(scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 8);
  };

  const updateLensPosition = () => {
    const activeEl = tabRefs.current[activeSectionId];
    if (!activeEl) {
      setLensStyle(null);
    } else {
      setLensStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
      });
    }
    const activeCatEl = catFilterRefs.current[filterMode];
    if (!activeCatEl) {
      setCatLensStyle(null);
    } else {
      setCatLensStyle({
        left: activeCatEl.offsetLeft,
        width: activeCatEl.offsetWidth,
      });
    }
    updateScrollEdges();
  };

  useLayoutEffect(() => {
    updateLensPosition();
    const activeEl = tabRefs.current[activeSectionId];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeSectionId, locale, hiddenSectionIds.length, filterMode, pinnedSectionIds.join(',')]);

  useEffect(() => {
    window.addEventListener('resize', updateLensPosition);
    const scroller = scrollerRef.current;
    let resizeObserver: ResizeObserver | null = null;
    if (scroller && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        updateLensPosition();
      });
      resizeObserver.observe(scroller);
    }
    return () => {
      window.removeEventListener('resize', updateLensPosition);
      resizeObserver?.disconnect();
    };
  }, [activeSectionId, locale, filterMode, pinnedSectionIds.join(',')]);

  // Live Auto-Tour showcase loop
  useEffect(() => {
    if (!isAutoTour) return;
    const tourPool = displayedSections.length > 1 ? displayedSections : allVisibleSections;
    if (tourPool.length <= 1) return;
    const timer = window.setInterval(() => {
      const nextId = getNextTourSectionId(tourPool, activeSectionId);
      onSelectSection(nextId);
    }, tourIntervalMs);
    return () => window.clearInterval(timer);
  }, [isAutoTour, tourIntervalMs, displayedSections, allVisibleSections, activeSectionId, onSelectSection]);

  // Focus Directory Search input smoothly when opened
  useEffect(() => {
    if (!isDirectoryOpen) return;
    const raf = window.requestAnimationFrame(() => {
      dirSearchInputRef.current?.focus();
    });
    const handlePointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setIsDirectoryOpen(false);
      }
    };
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setIsDirectoryOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isDirectoryOpen]);

  // Global keyboard shortcuts: Ctrl+K / / (open Directory Search), [ / ] (step), Alt+1..6 (Pinned jump)
  useEffect(() => {
    const handleGlobalShortcuts = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsDirectoryOpen(true);
        return;
      }

      if (isEditable) return;

      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setIsDirectoryOpen(true);
        return;
      }

      if (event.key === '[' || event.key === ']') {
        const pool = displayedSections.length > 0 ? displayedSections : allVisibleSections;
        const idx = pool.findIndex((s) => s.id === activeSectionId);
        if (idx !== -1 && pool.length > 1) {
          event.preventDefault();
          const delta = event.key === ']' ? 1 : -1;
          const next = pool[(idx + delta + pool.length) % pool.length];
          selectManually(next.id);
        }
        return;
      }

      if (event.altKey && /^[1-6]$/.test(event.key)) {
        const pinIdx = Number(event.key) - 1;
        const targetPin = pinnedSectionIds[pinIdx];
        if (targetPin) {
          event.preventDefault();
          selectManually(targetPin);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalShortcuts);
    return () => window.removeEventListener('keydown', handleGlobalShortcuts);
  }, [displayedSections, allVisibleSections, activeSectionId, pinnedSectionIds]);

  const scrollBarBy = (delta: number) => {
    scrollerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleSelectFilter = (nextMode: SectionFilterMode) => {
    setFilterMode(nextMode);
    setActivePresetId(null);
    setFilterBurstKey((prev) => prev + 1);
    setHoverState(null);
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const handleApplyPreset = (presetId: WorkspacePresetId) => {
    const preset = getWorkspacePreset(presetId);
    setIsAutoTour(false);
    setActivePresetId(preset.id);
    setFilterMode(preset.filterMode);
    setFilterBurstKey((prev) => prev + 1);
    if (onApplyPinnedPreset) {
      onApplyPinnedPreset(preset.pinnedIds, preset.landingSectionId);
    } else {
      onSelectSection(preset.landingSectionId);
    }
    setIsDirectoryOpen(false);
  };

  const handleTogglePin = (id: SectionId) => {
    setPinBurstKey((prev) => prev + 1);
    setActivePresetId(null);
    onTogglePinSection?.(id);
  };

  const handleExploreRandom = () => {
    setIsAutoTour(false);
    const pool = displayedSections.length > 1 ? displayedSections : allVisibleSections;
    const unvisitedPool = pool.filter((s) => !visitedSet.has(s.id) && s.id !== activeSectionId);
    const targetPool = unvisitedPool.length > 0 ? unvisitedPool : pool;
    const nextId = pickRandomSectionId(targetPool, activeSectionId);
    setShuffleBurst(true);
    window.setTimeout(() => setShuffleBurst(false), 380);
    onSelectSection(nextId);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentId: SectionId,
  ) => {
    const idx = displayedSections.findIndex((s) => s.id === currentId);
    if (idx === -1 || displayedSections.length === 0) return;

    let nextSection = null;
    if (event.key === 'ArrowRight') {
      nextSection = displayedSections[(idx + 1) % displayedSections.length];
    } else if (event.key === 'ArrowLeft') {
      nextSection =
        displayedSections[(idx - 1 + displayedSections.length) % displayedSections.length];
    } else if (event.key === 'Home') {
      nextSection = displayedSections[0];
    } else if (event.key === 'End') {
      nextSection = displayedSections[displayedSections.length - 1];
    }

    if (nextSection) {
      event.preventDefault();
      selectManually(nextSection.id);
      tabRefs.current[nextSection.id]?.focus();
    }
  };

  const executeCommandAction = (actionId: CommandPaletteActionId) => {
    setIsDirectoryOpen(false);
    switch (actionId) {
      case 'toggle-theme':
        onToggleTheme?.();
        return;
      case 'open-tools':
        onOpenTools?.();
        return;
      case 'open-search':
        onOpenSearch?.();
        return;
      case 'random-section':
        handleExploreRandom();
        return;
      case 'apply-exam-preset':
        handleApplyPreset('exam');
        return;
    }
  };

  const handleDirectoryInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isCommandMode) {
      if (matchedCommands.length === 0) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % matchedCommands.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setHighlightedIndex(
          (prev) => (prev - 1 + matchedCommands.length) % matchedCommands.length,
        );
      } else if (event.key === 'Enter') {
        event.preventDefault();
        const cmd = matchedCommands[highlightedIndex] ?? matchedCommands[0];
        if (cmd) executeCommandAction(cmd.id);
      }
      return;
    }

    if (filteredDirectorySections.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % filteredDirectorySections.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex(
        (prev) => (prev - 1 + filteredDirectorySections.length) % filteredDirectorySections.length,
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target =
        filteredDirectorySections[highlightedIndex] ?? filteredDirectorySections[0];
      if (target) {
        selectManually(target.id);
        setIsDirectoryOpen(false);
      }
    }
  };

  const handleScrollerWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    if (maxScroll <= 2) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
      scroller.scrollLeft += e.deltaY;
    }
  };

  const handleScrollerPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !scrollerRef.current) return;
    dragScrollRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: scrollerRef.current.scrollLeft,
      moved: false,
    };
  };

  const handleScrollerPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragScrollRef.current;
    if (!drag.active || !scrollerRef.current) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 6) {
      drag.moved = true;
      scrollerRef.current.scrollLeft = drag.startScrollLeft - dx;
    }
  };

  const handleScrollerPointerUp = () => {
    if (dragScrollRef.current.active) {
      dragScrollRef.current.active = false;
      window.setTimeout(() => {
        dragScrollRef.current.moved = false;
      }, 40);
    }
  };

  const handleSaveCurrentNote = () => {
    if (!onSaveSectionNote) return;
    onSaveSectionNote(activeSectionId, noteDraft);
    setNoteSavedToast(true);
    window.setTimeout(() => setNoteSavedToast(false), 1600);
  };

  const handleCopyWorkspaceSummary = () => {
    const notesCount = Object.keys(sectionNotes).filter((k) => Boolean(sectionNotes[k as SectionId])).length;
    const summary = buildWorkspaceSummaryText({
      rankLevel: explorerRank.level,
      rankTitle: t(explorerRank.title, locale),
      visitedCount: visitedProgress.visitedCount,
      totalCount: visitedProgress.totalCount,
      totalSeconds: totalTrackedSeconds,
      pinnedCount: pinnedSectionIds.length,
      notesCount,
      activeSectionLabel: t(SECTION_LABELS[activeSectionId], locale),
    });
    try {
      void navigator.clipboard?.writeText(summary)?.catch(() => {
        // Clipboard permission denied in sandboxed iframe
      });
    } catch {
      // ignore
    }
    setSummaryCopied(true);
    window.setTimeout(() => setSummaryCopied(false), 1800);
  };

  const activeMeta = getSectionById(activeSectionId);
  const categoryAura = getCategoryAuraTheme(activeMeta.group);
  const prevMeta = previousSectionId ? getSectionById(previousSectionId) : null;
  const hoveredMeta = hoverState ? getSectionById(hoverState.id) : null;
  const highlightedSectionId =
    !isCommandMode && dirSearch.trim().length > 0 && filteredDirectorySections[highlightedIndex]
      ? filteredDirectorySections[highlightedIndex].id
      : null;

  const ringRadius = 6.5;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - visitedProgress.percent / 100);

  return (
    <nav
      ref={navRef}
      aria-label="Bo'limlarga o'tish paneli"
      data-testid="section-nav-root"
      style={
        {
          '--rail-start': categoryAura.railStart,
          '--rail-end': categoryAura.railEnd,
          '--lens-glow': categoryAura.glowRgba,
        } as CSSProperties
      }
      className="relative z-20 w-full flex flex-col items-center"
    >
      <div className="liquid-glass-bar topbar-live-bar sectionbar-live-shell section-dock-unified relative flex flex-col w-full max-w-full rounded-[26px] bg-white/55 dark:bg-white/10 border border-white/60 dark:border-white/18">
        {/* Specular Diagonal Prism Sheen on Dock Surface */}
        <span
          aria-hidden="true"
          className="section-dock-sheen pointer-events-none absolute inset-0 rounded-[26px] overflow-hidden"
        />

        {/* Live Bottom Chromatic Progress Rail Tracking Active Section */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-6 right-6 h-[2.5px] rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden"
        >
          <span
            style={{
              transform: `scaleX(${Math.max(0.04, progressRatio)})`,
            }}
            className="block h-full w-full origin-left rounded-full section-chromatic-rail transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          />
        </span>

        {/* Top Row: Directory Button + Scroll Arrows + Magnetic Sliding Lens Tablist + Quick Hub */}
        <div className="relative z-10 flex items-center gap-1 w-full p-1 sm:p-1.5">
          {/* All Sections Directory Grid Button */}
          <button
            type="button"
            onClick={() => setIsDirectoryOpen((prev) => !prev)}
            data-testid="section-directory-btn"
            aria-expanded={isDirectoryOpen}
            aria-label={t(
              { uz: "Barcha bo'limlar", en: 'All sections', ru: 'Все разделы' },
              locale,
            )}
            className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[42px] px-2.5 sm:px-3 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 active:scale-[0.97] whitespace-nowrap ${
              isDirectoryOpen
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm'
                : 'bg-white/65 dark:bg-white/14 text-slate-900 dark:text-white hover:bg-white/85 dark:hover:bg-white/22'
            }`}
          >
            <LayoutGrid
              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                isDirectoryOpen ? 'rotate-45 scale-105' : 'live-float-slow'
              }`}
              aria-hidden="true"
            />
            <span className="tabular-nums">
              <span className="hidden sm:inline opacity-65">{activeGlobalIndex + 1}/</span>
              {allVisibleSections.length}
            </span>
            <span className="hidden xl:inline text-[11px] font-medium opacity-70 pl-0.5 whitespace-nowrap">
              · {t(SECTION_GROUP_LABELS[activeMeta.group], locale)}
            </span>
          </button>

          {/* Scroll Left Arrow (Desktop) */}
          <button
            type="button"
            onClick={() => scrollBarBy(-260)}
            disabled={!canScrollLeft}
            aria-label="Chapga surish"
            data-testid="section-scroll-left"
            className={`hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-all ${
              canScrollLeft
                ? 'text-slate-700 hover:text-slate-950 hover:bg-white/55 dark:text-white/80 dark:hover:text-white dark:hover:bg-white/14 cursor-pointer active:scale-95'
                : 'text-slate-400/40 dark:text-white/25 cursor-default'
            }`}
          >
            <ChevronLeft
              className={`w-4 h-4 ${canScrollLeft ? 'section-chevron-left' : ''}`}
              aria-hidden="true"
            />
          </button>

          {/* Horizontally Scrollable Tablist with Wheel + Drag Scroll, Magnetic Hover Ghost & Chromatic Sliding Lens */}
          <div
            ref={scrollerRef}
            onScroll={() => {
              updateScrollEdges();
              setHoverState(null);
            }}
            onWheel={handleScrollerWheel}
            onPointerDown={handleScrollerPointerDown}
            onPointerMove={handleScrollerPointerMove}
            onPointerUp={handleScrollerPointerUp}
            onPointerCancel={handleScrollerPointerUp}
            onMouseLeave={() => {
              setHoverState(null);
              handleScrollerPointerUp();
            }}
            role="tablist"
            aria-label="Bo'limlar"
            data-testid="section-bar"
            style={{
              maskImage:
                canScrollLeft && canScrollRight
                  ? 'linear-gradient(90deg, transparent 0%, black 22px, black calc(100% - 22px), transparent 100%)'
                  : canScrollLeft
                    ? 'linear-gradient(90deg, transparent 0%, black 22px, black 100%)'
                    : canScrollRight
                      ? 'linear-gradient(90deg, black 0%, black calc(100% - 22px), transparent 100%)'
                      : undefined,
              WebkitMaskImage:
                canScrollLeft && canScrollRight
                  ? 'linear-gradient(90deg, transparent 0%, black 22px, black calc(100% - 22px), transparent 100%)'
                  : canScrollLeft
                    ? 'linear-gradient(90deg, transparent 0%, black 22px, black 100%)'
                    : canScrollRight
                      ? 'linear-gradient(90deg, black 0%, black calc(100% - 22px), transparent 100%)'
                      : undefined,
            }}
            className="no-scrollbar relative flex-1 min-w-0 flex items-center gap-1 overflow-x-auto scroll-smooth py-0.5 select-none"
          >
            {/* Magnetic Hover Ghost Lens */}
            {hoverState && (
              <span
                aria-hidden="true"
                data-testid="section-hover-ghost"
                style={{
                  width: `${hoverState.width}px`,
                  transform: `translate3d(${hoverState.left}px, 0, 0)`,
                }}
                className="section-hover-ghost pointer-events-none absolute top-0.5 bottom-0.5 left-0 z-0 rounded-full bg-white/45 dark:bg-white/12 border border-white/50 dark:border-white/18 transition-[transform,width,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
              />
            )}

            {/* Sliding Shimmering Category-Adaptive Liquid Glass Lens */}
            {lensStyle && (
              <span
                aria-hidden="true"
                style={{
                  width: `${lensStyle.width}px`,
                  transform: `translate3d(${lensStyle.left}px, 0, 0)`,
                }}
                className="pointer-events-none absolute top-0.5 bottom-0.5 left-0 z-0 transition-[transform,width] duration-[260ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
              >
                <span
                  key={`lens-snap-${lensSnapKey}`}
                  className="liquid-glass-lens live-lens-shimmer lens-spring-snap section-chromatic-lens relative block w-full h-full rounded-full bg-white/88 dark:bg-white/22 border border-white/80 dark:border-white/25"
                >
                  <span className="pointer-events-none absolute bottom-[2px] left-3 right-3 h-[2px] rounded-full section-chromatic-rail opacity-90" />
                </span>
              </span>
            )}

            {displayedSections.map((section, idx) => {
              const isActive = section.id === activeSectionId;
              const isPinned = pinnedSet.has(section.id);
              const isVisited = visitedSet.has(section.id);
              const hasNote = Boolean(sectionNotes[section.id]);
              const Icon = getSectionIcon(section.id);
              const localizedLabel = t(SECTION_LABELS[section.id], locale);

              return (
                <button
                  key={`${filterBurstKey}-${section.id}`}
                  ref={(el) => {
                    tabRefs.current[section.id] = el;
                  }}
                  id={`tab-${section.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${section.id}`}
                  tabIndex={isActive ? 0 : -1}
                  data-testid={`section-tab-${section.id}`}
                  style={
                    filterBurstKey > 0
                      ? { animationDelay: `${Math.min(idx, 10) * 18}ms` }
                      : undefined
                  }
                  onMouseEnter={(e) => {
                    if (isActive) {
                      setHoverState(null);
                      return;
                    }
                    const btn = e.currentTarget;
                    const navRect = navRef.current?.getBoundingClientRect();
                    const btnRect = btn.getBoundingClientRect();
                    const rawCenter = navRect
                      ? btnRect.left - navRect.left + btnRect.width / 2
                      : btn.offsetLeft + btn.offsetWidth / 2;
                    const clampedCenter = navRect
                      ? Math.max(130, Math.min(navRect.width - 130, rawCenter))
                      : rawCenter;

                    setHoverState({
                      id: section.id,
                      left: btn.offsetLeft,
                      width: btn.offsetWidth,
                      previewCenterX: clampedCenter,
                    });
                  }}
                  onClick={() => {
                    if (dragScrollRef.current.moved) return;
                    selectManually(section.id);
                  }}
                  onKeyDown={(e) => handleKeyDown(e, section.id)}
                  className={`group/tab relative z-10 flex items-center justify-center gap-1.5 min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 active:scale-[0.97] ${
                    filterBurstKey > 0 ? 'animate-tab-enter' : ''
                  } ${
                    isActive
                      ? 'text-slate-950 dark:text-white font-semibold'
                      : isVisited
                        ? 'text-slate-800 hover:text-slate-950 dark:text-white/85 dark:hover:text-white'
                        : 'text-slate-600 hover:text-slate-950 dark:text-white/68 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                      isActive
                        ? 'live-float-slow text-sky-600 dark:text-sky-300'
                        : 'group-hover/tab:scale-110'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{localizedLabel}</span>
                  {hasNote && (
                    <StickyNote
                      className="w-2.5 h-2.5 shrink-0 text-sky-500 dark:text-sky-300"
                      aria-hidden="true"
                    />
                  )}
                  {isPinned && (
                    <Star
                      className="w-2.5 h-2.5 shrink-0 text-amber-500 dark:text-amber-300 fill-amber-400 dark:fill-amber-300"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Scroll Right Arrow (Desktop) */}
          <button
            type="button"
            onClick={() => scrollBarBy(260)}
            disabled={!canScrollRight}
            aria-label="O'ngga surish"
            data-testid="section-scroll-right"
            className={`hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-all ${
              canScrollRight
                ? 'text-slate-700 hover:text-slate-950 hover:bg-white/55 dark:text-white/80 dark:hover:text-white dark:hover:bg-white/14 cursor-pointer active:scale-95'
                : 'text-slate-400/40 dark:text-white/25 cursor-default'
            }`}
          >
            <ChevronRight
              className={`w-4 h-4 ${canScrollRight ? 'section-chevron-right' : ''}`}
              aria-hidden="true"
            />
          </button>

          {/* Right Quick Hub Cluster inside SectionBar */}
          <div className="hidden lg:flex items-center gap-0.5 pl-1 border-l border-slate-900/12 dark:border-white/16 shrink-0">
            <button
              type="button"
              onClick={() => selectManually('loyihalar')}
              data-testid="sectionbar-ai-btn"
              aria-label="AI Projects Studio"
              className={`section-ailab-glow inline-flex items-center gap-1 h-9 px-2.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
                activeSectionId === 'loyihalar'
                  ? 'bg-sky-500/28 text-sky-700 dark:text-sky-100 border border-sky-400/40'
                  : 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-400/20 hover:bg-sky-500/22'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 live-float-slow shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline whitespace-nowrap">AI Lab</span>
            </button>

            <button
              type="button"
              onClick={() => selectManually('study-hub')}
              data-testid="sectionbar-study-btn"
              aria-label="Study Hub"
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-all cursor-pointer active:scale-95 shrink-0 ${
                activeSectionId === 'study-hub'
                  ? 'bg-emerald-500/25 text-emerald-700 dark:text-emerald-200'
                  : 'text-slate-700 dark:text-white/75 hover:bg-white/60 dark:hover:bg-white/14 hover:scale-105'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>

            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                data-testid="sectionbar-search-btn"
                aria-label="Quick Search"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-slate-700 dark:text-white/75 hover:bg-white/60 dark:hover:bg-white/14 hover:scale-105 transition-all cursor-pointer active:scale-95 shrink-0"
              >
                <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            )}

            {onOpenTools && (
              <button
                type="button"
                onClick={onOpenTools}
                data-testid="sectionbar-calc-btn"
                aria-label="Calculator"
                className="hidden xl:inline-flex items-center justify-center w-9 h-9 rounded-full text-slate-700 dark:text-white/75 hover:bg-white/60 dark:hover:bg-white/14 hover:scale-105 transition-all cursor-pointer active:scale-95 shrink-0"
              >
                <Calculator className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            )}

            {onToggleTheme && (
              <button
                type="button"
                onClick={() => selectManually('settings')}
                data-testid="sectionbar-settings-btn"
                aria-label="Settings"
                className={`hidden xl:inline-flex items-center justify-center w-9 h-9 rounded-full transition-all cursor-pointer active:scale-95 shrink-0 ${
                  activeSectionId === 'settings'
                    ? 'bg-white/80 dark:bg-white/20 text-slate-900 dark:text-white'
                    : 'text-slate-700 dark:text-white/75 hover:bg-white/60 dark:hover:bg-white/14'
                }`}
              >
                <Settings className="w-3.5 h-3.5 live-spin-slow shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Bottom Command Ribbon: Category Filters + Visited Ring + Auto-Tour + Pin + Back + Random */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 border-t border-slate-900/10 dark:border-white/12">
          {/* Scrollable Category Filter Strip with Sliding Chromatic Lens */}
          <div
            role="group"
            aria-label={t(
              { uz: "Bo'lim toifalari", en: 'Section categories', ru: 'Категории разделов' },
              locale,
            )}
            data-testid="section-category-strip"
            style={
              filterMode !== 'all' && filterMode !== 'pinned' && filterMode !== 'unvisited'
                ? ({
                    '--cat-soft-bg': getCategoryAuraTheme(filterMode).softBgRgba,
                    '--cat-border': getCategoryAuraTheme(filterMode).borderRgba,
                    '--cat-glow': getCategoryAuraTheme(filterMode).glowRgba,
                  } as CSSProperties)
                : filterMode === 'pinned'
                  ? ({
                      '--cat-soft-bg': 'rgba(251, 191, 36, 0.22)',
                      '--cat-border': 'rgba(251, 191, 36, 0.48)',
                      '--cat-glow': 'rgba(251, 191, 36, 0.30)',
                    } as CSSProperties)
                  : filterMode === 'unvisited'
                    ? ({
                        '--cat-soft-bg': 'rgba(16, 185, 129, 0.22)',
                        '--cat-border': 'rgba(52, 211, 153, 0.48)',
                        '--cat-glow': 'rgba(52, 211, 153, 0.28)',
                      } as CSSProperties)
                    : ({
                        '--cat-soft-bg': 'rgba(255, 255, 255, 0.24)',
                        '--cat-border': 'rgba(255, 255, 255, 0.45)',
                        '--cat-glow': 'rgba(56, 189, 248, 0.24)',
                      } as CSSProperties)
            }
            className="no-scrollbar relative w-full sm:w-auto sm:flex-1 min-w-0 flex items-center gap-1 overflow-x-auto py-0.5"
          >
            {catLensStyle && (
              <span
                aria-hidden="true"
                data-testid="section-category-lens"
                style={{
                  width: `${catLensStyle.width}px`,
                  transform: `translate3d(${catLensStyle.left}px, 0, 0)`,
                }}
                className="cat-lens-pill pointer-events-none absolute top-0.5 bottom-0.5 left-0 z-0 rounded-full border transition-[transform,width] duration-[260ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
              />
            )}

            <button
              ref={(el) => {
                catFilterRefs.current.all = el;
              }}
              type="button"
              onClick={() => handleSelectFilter('all')}
              aria-pressed={filterMode === 'all'}
              data-testid="section-filter-all"
              className={`relative z-10 inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-full text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-95 ${
                filterMode === 'all'
                  ? 'text-slate-950 dark:text-white font-semibold'
                  : 'text-slate-700 dark:text-white/72 hover:bg-white/35 dark:hover:bg-white/10'
              }`}
            >
              <LayoutGrid className="w-3 h-3 shrink-0 opacity-80" aria-hidden="true" />
              <span>{t({ uz: 'Hammasi', en: 'All', ru: 'Все' }, locale)}</span>
              <span className="text-[10.5px] opacity-65 tabular-nums">{groupCounts.all}</span>
            </button>

            <button
              ref={(el) => {
                catFilterRefs.current.pinned = el;
              }}
              type="button"
              onClick={() => handleSelectFilter('pinned')}
              aria-pressed={filterMode === 'pinned'}
              disabled={groupCounts.pinned === 0 && filterMode !== 'pinned'}
              data-testid="section-filter-pinned"
              className={`relative z-10 inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-full text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-all ${
                filterMode === 'pinned'
                  ? 'text-amber-950 dark:text-amber-200 font-semibold cursor-pointer'
                  : groupCounts.pinned > 0
                    ? 'text-slate-700 dark:text-white/80 hover:bg-white/35 dark:hover:bg-white/10 cursor-pointer active:scale-95'
                    : 'text-slate-400/50 dark:text-white/30 cursor-default'
              }`}
            >
              <Star
                className={`w-3 h-3 shrink-0 ${
                  groupCounts.pinned > 0
                    ? 'text-amber-500 dark:text-amber-300 fill-amber-400 dark:fill-amber-300'
                    : ''
                }`}
                aria-hidden="true"
              />
              <span>{t({ uz: 'Qadalgan', en: 'Pinned', ru: 'Закреплённые' }, locale)}</span>
              <span className="text-[10.5px] opacity-70 tabular-nums">{groupCounts.pinned}</span>
            </button>

            <button
              ref={(el) => {
                catFilterRefs.current.unvisited = el;
              }}
              type="button"
              onClick={() => handleSelectFilter('unvisited')}
              aria-pressed={filterMode === 'unvisited'}
              disabled={groupCounts.unvisited === 0 && filterMode !== 'unvisited'}
              data-testid="section-filter-unvisited"
              className={`relative z-10 inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-full text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-all ${
                filterMode === 'unvisited'
                  ? 'text-emerald-950 dark:text-emerald-200 font-semibold cursor-pointer'
                  : groupCounts.unvisited > 0
                    ? 'text-slate-700 dark:text-white/80 hover:bg-white/35 dark:hover:bg-white/10 cursor-pointer active:scale-95'
                    : 'text-slate-400/55 dark:text-white/35 cursor-default'
              }`}
            >
              <EyeOff className="w-3 h-3 shrink-0 text-emerald-500 dark:text-emerald-300" aria-hidden="true" />
              <span>{t({ uz: 'Yangi', en: 'New', ru: 'Новые' }, locale)}</span>
              <span className="text-[10.5px] opacity-70 tabular-nums">
                {groupCounts.unvisited > 0 ? groupCounts.unvisited : '✓'}
              </span>
            </button>

            {GROUPS.map((groupId) => {
              const selected = filterMode === groupId;
              const CatIcon = getCategoryIcon(groupId);
              const stats = categoryStatsMap[groupId];
              const catTheme = getCategoryAuraTheme(groupId);
              const isMastered = stats.totalCount > 0 && stats.visitedCount === stats.totalCount;

              return (
                <button
                  key={groupId}
                  ref={(el) => {
                    catFilterRefs.current[groupId] = el;
                  }}
                  type="button"
                  onClick={() => handleSelectFilter(groupId)}
                  aria-pressed={selected}
                  data-testid={`section-filter-${groupId}`}
                  className={`relative z-10 inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-full text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-95 ${
                    selected
                      ? 'text-slate-950 dark:text-white font-semibold'
                      : 'text-slate-700 dark:text-white/72 hover:bg-white/35 dark:hover:bg-white/10'
                  }`}
                >
                  <CatIcon
                    style={selected ? { color: catTheme.accentHex } : undefined}
                    className={`w-3 h-3 shrink-0 transition-transform ${
                      selected ? 'scale-110' : 'opacity-75'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{t(SHORT_GROUP_LABELS[groupId], locale)}</span>
                  <span className="text-[10.5px] opacity-65 tabular-nums">
                    {selected ? `${stats.visitedCount}/${stats.totalCount}` : groupCounts[groupId]}
                  </span>
                  {isMastered && (
                    <Check
                      className="w-2.5 h-2.5 text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Action Controls: Visited Ring + Auto-Tour + Pin + Back + Random Explorer */}
          <div className="flex items-center justify-between sm:justify-end gap-1 shrink-0 pt-1 sm:pt-0 sm:pl-1.5 border-t sm:border-t-0 sm:border-l border-slate-900/10 dark:border-white/14">
            {/* Visited Sections Live Progress Ring */}
            <button
              type="button"
              onClick={() => setIsDirectoryOpen(true)}
              data-testid="section-visited-tracker"
              aria-label={t(
                {
                  uz: `Ko'rilgan bo'limlar: ${visitedProgress.visitedCount} / ${visitedProgress.totalCount}`,
                  en: `Explored sections: ${visitedProgress.visitedCount} of ${visitedProgress.totalCount}`,
                  ru: `Открыто разделов: ${visitedProgress.visitedCount} из ${visitedProgress.totalCount}`,
                },
                locale,
              )}
              className="inline-flex items-center gap-1.5 min-h-[32px] px-2 rounded-full text-[11px] font-medium text-slate-800 dark:text-white/85 hover:bg-white/50 dark:hover:bg-white/14 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <svg
                className="w-4 h-4 -rotate-90 shrink-0"
                viewBox="0 0 18 18"
                aria-hidden="true"
              >
                <circle
                  cx="9"
                  cy="9"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.18"
                  strokeWidth="2.2"
                />
                <circle
                  cx="9"
                  cy="9"
                  r={ringRadius}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                />
              </svg>
              <span className="tabular-nums">
                <span className="hidden md:inline opacity-70 mr-1">
                  {t({ uz: "Ko'rildi", en: 'Seen', ru: 'Открыто' }, locale)}
                </span>
                {visitedProgress.visitedCount}/{visitedProgress.totalCount}
              </span>
            </button>

            {/* Live Auto-Tour Showcase Mode Toggle + Countdown Sweep */}
            <div className="inline-flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsAutoTour((prev) => !prev)}
                aria-pressed={isAutoTour}
                data-testid="section-autotour-btn"
                aria-label={t(
                  isAutoTour
                    ? { uz: 'Avto-sayohatni to‘xtatish', en: 'Pause auto tour', ru: 'Остановить тур' }
                    : { uz: 'Jonli avto-sayohat', en: 'Start auto tour', ru: 'Запустить автотур' },
                  locale,
                )}
                className={`relative overflow-hidden inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
                  isAutoTour
                    ? 'section-autotour-active bg-emerald-500/24 text-emerald-800 dark:text-emerald-200 border border-emerald-400/45'
                    : 'text-slate-700 dark:text-white/78 hover:bg-white/50 dark:hover:bg-white/14'
                }`}
              >
                {isAutoTour ? (
                  <Pause className="w-3 h-3 shrink-0" aria-hidden="true" />
                ) : (
                  <Play className="w-3 h-3 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {t(
                    isAutoTour
                      ? { uz: 'Pauza', en: 'Pause', ru: 'Пауза' }
                      : { uz: 'Avto', en: 'Tour', ru: 'Тур' },
                    locale,
                  )}
                </span>
                {isAutoTour && (
                  <span
                    key={`tour-sweep-${activeSectionId}-${tourIntervalMs}`}
                    style={{ '--tour-duration': `${tourIntervalMs}ms` } as CSSProperties}
                    aria-hidden="true"
                    className="autotour-sweep-bar pointer-events-none absolute bottom-0 left-1 right-1 h-[2px] rounded-full bg-emerald-400"
                  />
                )}
              </button>

              {isAutoTour && (
                <button
                  type="button"
                  onClick={() => setTourIntervalMs((prev) => getNextTourInterval(prev))}
                  data-testid="section-autotour-speed-btn"
                  aria-label={t(
                    {
                      uz: `Sayohat tezligi: ${tourIntervalMs / 1000} soniya`,
                      en: `Tour speed: ${tourIntervalMs / 1000}s`,
                      ru: `Скорость тура: ${tourIntervalMs / 1000}с`,
                    },
                    locale,
                  )}
                  className="inline-flex items-center gap-0.5 min-h-[32px] px-2 rounded-full text-[10.5px] font-semibold tabular-nums bg-emerald-500/16 text-emerald-800 dark:text-emerald-200 border border-emerald-400/30 hover:bg-emerald-500/28 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Gauge className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{(tourIntervalMs / 1000).toFixed(tourIntervalMs === 4500 ? 1 : 0)}s</span>
                </button>
              )}
            </div>

            {/* Inline Active Section Quick Note Toggle */}
            {onSaveSectionNote && (
              <button
                type="button"
                onClick={() => setIsInlineNoteOpen((prev) => !prev)}
                aria-expanded={isInlineNoteOpen}
                data-testid="section-inline-note-btn"
                aria-label={t(
                  {
                    uz: `${t(SECTION_LABELS[activeSectionId], locale)} eslatmasi`,
                    en: `Note for ${t(SECTION_LABELS[activeSectionId], locale)}`,
                    ru: `Заметка: ${t(SECTION_LABELS[activeSectionId], locale)}`,
                  },
                  locale,
                )}
                className={`inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
                  isInlineNoteOpen || Boolean(sectionNotes[activeSectionId])
                    ? 'bg-sky-500/20 text-sky-700 dark:text-sky-200 border border-sky-400/35'
                    : 'text-slate-700 dark:text-white/78 hover:bg-white/50 dark:hover:bg-white/14'
                }`}
              >
                <StickyNote className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="hidden xl:inline">
                  {t({ uz: 'Qayd', en: 'Note', ru: 'Заметка' }, locale)}
                </span>
              </button>
            )}

            {/* Pin / Unpin Active Section */}
            <button
              key={`pin-btn-${pinBurstKey}`}
              type="button"
              onClick={() => handleTogglePin(activeSectionId)}
              aria-pressed={isCurrentPinned}
              data-testid="section-pin-active-btn"
              aria-label={t(
                isCurrentPinned
                  ? {
                      uz: `${t(SECTION_LABELS[activeSectionId], locale)} bo'limini qadashdan olish`,
                      en: `Unpin ${t(SECTION_LABELS[activeSectionId], locale)}`,
                      ru: `Открепить ${t(SECTION_LABELS[activeSectionId], locale)}`,
                    }
                  : {
                      uz: `${t(SECTION_LABELS[activeSectionId], locale)} bo'limini qadash`,
                      en: `Pin ${t(SECTION_LABELS[activeSectionId], locale)}`,
                      ru: `Закрепить ${t(SECTION_LABELS[activeSectionId], locale)}`,
                    },
                locale,
              )}
              className={`inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
                pinBurstKey > 0 ? 'section-pin-pop' : ''
              } ${
                isCurrentPinned
                  ? 'bg-amber-400/24 text-amber-800 dark:text-amber-200 border border-amber-400/40'
                  : 'text-slate-700 dark:text-white/78 hover:bg-white/50 dark:hover:bg-white/14'
              }`}
            >
              <Pin
                className={`w-3 h-3 shrink-0 transition-transform ${
                  isCurrentPinned ? 'rotate-45 text-amber-500 dark:text-amber-300' : ''
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {t(
                  isCurrentPinned
                    ? { uz: 'Qadalgan', en: 'Pinned', ru: 'Закреплено' }
                    : { uz: 'Qadash', en: 'Pin', ru: 'Закрепить' },
                  locale,
                )}
              </span>
            </button>

            {/* Go Back to Previous Visited Section */}
            <button
              type="button"
              onClick={() => {
                setIsAutoTour(false);
                onGoBackSection?.();
              }}
              disabled={!previousSectionId || !onGoBackSection}
              data-testid="section-back-btn"
              title={
                prevMeta
                  ? `${t({ uz: 'Oldingi', en: 'Back to', ru: 'Назад' }, locale)}: ${t(
                      SECTION_LABELS[prevMeta.id],
                      locale,
                    )}`
                  : undefined
              }
              aria-label={
                prevMeta
                  ? `${t({ uz: 'Oldingi bo‘lim', en: 'Previous section', ru: 'Предыдущий раздел' }, locale)}: ${t(
                      SECTION_LABELS[prevMeta.id],
                      locale,
                    )}`
                  : t({ uz: 'Orqaga', en: 'Back', ru: 'Назад' }, locale)
              }
              className={`inline-flex items-center gap-1 min-h-[32px] px-2 rounded-full text-[11px] font-medium transition-all whitespace-nowrap shrink-0 ${
                previousSectionId && onGoBackSection
                  ? 'text-slate-800 dark:text-white/85 hover:bg-white/55 dark:hover:bg-white/16 cursor-pointer active:scale-95'
                  : 'text-slate-400/45 dark:text-white/25 cursor-default'
              }`}
            >
              <ArrowLeft className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">
                {t({ uz: 'Orqaga', en: 'Back', ru: 'Назад' }, locale)}
              </span>
            </button>

            {/* Smart Recommended Next Section Chip (Desktop XL+) */}
            {recommendedNext && (
              <button
                type="button"
                onClick={() => selectManually(recommendedNext.id)}
                data-testid="section-recommended-btn"
                aria-label={t(
                  {
                    uz: `Keyingi tavsiya: ${t(SECTION_LABELS[recommendedNext.id], locale)}`,
                    en: `Next up: ${t(SECTION_LABELS[recommendedNext.id], locale)}`,
                    ru: `Далее: ${t(SECTION_LABELS[recommendedNext.id], locale)}`,
                  },
                  locale,
                )}
                className="hidden xl:inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-full text-[11px] font-medium bg-white/55 dark:bg-white/12 text-slate-800 dark:text-white/90 border border-white/50 dark:border-white/18 hover:bg-white/80 dark:hover:bg-white/20 transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
              >
                <span className="text-[10px] uppercase tracking-wide text-sky-600 dark:text-sky-300 font-semibold">
                  {t({ uz: 'Tavsiya', en: 'Next', ru: 'Далее' }, locale)}
                </span>
                <span className="max-w-[96px] truncate">
                  {t(SECTION_LABELS[recommendedNext.id], locale)}
                </span>
                <ArrowRight className="w-3 h-3 shrink-0 opacity-75" aria-hidden="true" />
              </button>
            )}

            {/* Random / Discovery Explorer Button */}
            <button
              type="button"
              onClick={handleExploreRandom}
              data-testid="section-random-btn"
              aria-label={t(
                { uz: 'Tasodifiy bo‘limni ochish', en: 'Open random section', ru: 'Случайный раздел' },
                locale,
              )}
              className="inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold bg-sky-500/12 dark:bg-sky-400/14 text-sky-700 dark:text-sky-200 border border-sky-400/22 hover:bg-sky-500/24 transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
            >
              <Shuffle
                className={`w-3 h-3 shrink-0 transition-transform duration-300 ${
                  shuffleBurst ? 'rotate-180 scale-110' : 'section-shuffle-live'
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {t({ uz: 'Tasodifiy', en: 'Explore', ru: 'Случайно' }, locale)}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline Active Section Quick Bookmark Note Bar */}
      {isInlineNoteOpen && onSaveSectionNote && !isDirectoryOpen && (
        <div
          data-testid="section-inline-note-bar"
          className="section-preview-in mx-auto mt-2 w-full max-w-[560px] rounded-2xl border border-white/55 dark:border-white/20 bg-white/82 dark:bg-slate-900/86 backdrop-blur-2xl px-3 py-2 shadow-[0_14px_34px_rgba(15,23,42,0.18)]"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveCurrentNote();
            }}
            className="flex flex-wrap sm:flex-nowrap items-center gap-2"
          >
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 shrink-0 max-w-[140px]">
              <StickyNote className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t(SECTION_LABELS[activeSectionId], locale)}</span>
            </div>
            <input
              type="text"
              value={noteDraft}
              maxLength={MAX_SECTION_NOTE_LENGTH}
              onChange={(e) => setNoteDraft(e.target.value)}
              data-testid="section-inline-note-input"
              placeholder={t(
                {
                  uz: 'Bo‘lim uchun qisqa qayd yozing...',
                  en: 'Write a quick bookmark note...',
                  ru: 'Краткая заметка к разделу...',
                },
                locale,
              )}
              aria-label={t(
                {
                  uz: `${t(SECTION_LABELS[activeSectionId], locale)} uchun qayd`,
                  en: `Note for ${t(SECTION_LABELS[activeSectionId], locale)}`,
                  ru: `Заметка для ${t(SECTION_LABELS[activeSectionId], locale)}`,
                },
                locale,
              )}
              className="flex-1 min-w-[140px] min-h-[34px] rounded-xl border border-slate-900/10 dark:border-white/15 bg-white/75 dark:bg-white/10 px-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
            />
            <div className="flex items-center gap-1.5 shrink-0 ml-auto">
              <button
                type="submit"
                data-testid="section-inline-note-save"
                className={`inline-flex items-center gap-1 min-h-[34px] px-3 rounded-xl text-[11px] font-semibold transition-all cursor-pointer active:scale-95 ${
                  noteSavedToast
                    ? 'bg-emerald-500 text-white'
                    : 'bg-sky-500 hover:bg-sky-600 text-white'
                }`}
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {noteSavedToast
                    ? t({ uz: 'Saqlandi', en: 'Saved', ru: 'Сохранено' }, locale)
                    : t({ uz: 'Saqlash', en: 'Save', ru: 'Сохранить' }, locale)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsInlineNoteOpen(false)}
                aria-label={t({ uz: 'Qaydni yopish', en: 'Close note', ru: 'Закрыть заметку' }, locale)}
                className="inline-flex items-center justify-center w-8 h-8 rounded-xl text-slate-600 dark:text-white/70 hover:bg-slate-900/10 dark:hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Desktop Live Hover Glass Preview Card */}
      {hoverState && hoveredMeta && !isDirectoryOpen && (
        <div
          aria-hidden="true"
          data-testid="section-hover-preview"
          style={{ left: `${hoverState.previewCenterX}px` }}
          className="hidden md:block pointer-events-none section-preview-in absolute top-[calc(100%+8px)] -translate-x-1/2 z-30 w-64 rounded-2xl bg-slate-950/92 text-white border border-white/20 px-3.5 py-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="truncate">{t(SECTION_LABELS[hoveredMeta.id], locale)}</span>
            <span className="text-[10.5px] font-medium text-sky-300 shrink-0">
              {t(SHORT_GROUP_LABELS[hoveredMeta.group], locale)}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-white/75 line-clamp-2">
            {locale === 'uz'
              ? hoveredMeta.description
              : t(SECTION_EMPTY_DESCRIPTIONS[hoveredMeta.id], locale)}
          </p>
          {sectionNotes[hoveredMeta.id] && (
            <p className="mt-1.5 flex items-center gap-1 text-[10.5px] text-sky-300 truncate">
              <StickyNote className="w-3 h-3 shrink-0" />
              <span className="truncate">{sectionNotes[hoveredMeta.id]}</span>
            </p>
          )}
          <div className="mt-1.5 flex items-center gap-2 text-[10px] text-white/50">
            <span>
              {visitedSet.has(hoveredMeta.id)
                ? t({ uz: "Ko'rilgan", en: 'Visited', ru: 'Открыто' }, locale)
                : t({ uz: 'Yangi', en: 'Unexplored', ru: 'Новое' }, locale)}
            </span>
            {(sectionDurations[hoveredMeta.id] ?? 0) > 0 && (
              <>
                <span>·</span>
                <span className="tabular-nums text-emerald-300">
                  {formatDurationShort(sectionDurations[hoveredMeta.id] ?? 0)}
                </span>
              </>
            )}
            {pinnedSet.has(hoveredMeta.id) && (
              <>
                <span>·</span>
                <span className="text-amber-300">
                  {t({ uz: 'Qadalgan', en: 'Pinned', ru: 'Закреплено' }, locale)}
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Categorized 32-Section Liquid Glass App Directory & Command Palette Popover */}
      {isDirectoryOpen && (
        <div
          role="dialog"
          aria-label="Bo'limlar katalogi"
          data-testid="section-directory-panel"
          className="liquid-glass-shell animate-glass-in absolute top-[calc(100%+10px)] left-0 right-0 z-40 rounded-[28px] bg-slate-950/[0.97] backdrop-blur-2xl text-white border border-white/22 p-4 sm:p-5 shadow-[0_28px_80px_rgba(0,0,0,0.68)] max-h-[75vh] overflow-y-auto flex flex-col gap-4"
        >
          {/* Top Search (Arrow/Enter enabled) + Directory View Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1 flex items-center">
              <Search
                className="w-4 h-4 text-white/55 absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={dirSearchInputRef}
                type="search"
                value={dirSearch}
                onChange={(e) => setDirSearch(e.target.value)}
                onKeyDown={handleDirectoryInputKeyDown}
                placeholder={t(
                  {
                    uz: "Qidirish yoki '>' buyruqlar (↑↓ tanlash · Enter ochish)",
                    en: "Search or type '>' for commands (↑↓ · Enter)",
                    ru: "Поиск или '>' команды (↑↓ · Enter)",
                  },
                  locale,
                )}
                data-testid="directory-search-input"
                className="w-full min-h-[40px] pl-9 pr-3 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-sky-400 transition-colors"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0">
              <div
                role="group"
                aria-label={t({ uz: 'Katalog filtri', en: 'Directory filter', ru: 'Фильтр' }, locale)}
                className="flex items-center gap-1 p-1 rounded-full bg-white/8 border border-white/12"
              >
                {(['all', 'unvisited', 'pinned'] as const).map((viewOpt) => (
                  <button
                    key={viewOpt}
                    type="button"
                    onClick={() => setDirViewFilter(viewOpt)}
                    aria-pressed={dirViewFilter === viewOpt}
                    data-testid={`dir-view-${viewOpt}`}
                    className={`min-h-[30px] px-2.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      dirViewFilter === viewOpt
                        ? 'bg-white text-slate-950 font-semibold'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {viewOpt === 'all'
                      ? t({ uz: 'Hammasi', en: 'All', ru: 'Все' }, locale)
                      : viewOpt === 'unvisited'
                        ? t({ uz: "Ko'rilmagan", en: 'Unvisited', ru: 'Новые' }, locale)
                        : t({ uz: 'Qadalgan', en: 'Pinned', ru: 'Закреп.' }, locale)}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsDirectoryOpen(false)}
                data-testid="section-directory-close"
                aria-label="Yopish"
                className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-white/12 hover:bg-white/22 text-white cursor-pointer shrink-0 transition-transform active:scale-95"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Command Palette '>' Quick Actions Mode */}
          {isCommandMode ? (
            <div data-testid="dir-command-list" className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-white/65 px-1">
                <span>
                  {t(
                    {
                      uz: 'Tezkor tizim buyruqlari',
                      en: 'Quick system commands',
                      ru: 'Быстрые команды',
                    },
                    locale,
                  )}
                </span>
                <span className="tabular-nums text-white/45">{matchedCommands.length}</span>
              </div>
              {matchedCommands.length === 0 ? (
                <p className="py-6 text-center text-xs text-white/55">
                  {t(
                    {
                      uz: 'Mos buyruq topilmadi. Masalan: > mavzu, > kalkulyator, > imtihon',
                      en: 'No matching command. Try > theme, > calc, > exam',
                      ru: 'Команда не найдена.',
                    },
                    locale,
                  )}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {matchedCommands.map((cmd, idx) => (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => executeCommandAction(cmd.id)}
                      data-testid={`dir-cmd-${cmd.id}`}
                      data-highlighted={idx === highlightedIndex ? 'true' : undefined}
                      className={`flex items-center justify-between gap-2 min-h-[42px] px-3.5 rounded-2xl text-xs text-left transition-all cursor-pointer ${
                        idx === highlightedIndex
                          ? 'bg-white text-slate-950 ring-2 ring-sky-400 font-semibold'
                          : 'bg-white/10 hover:bg-white/18 text-white'
                      }`}
                    >
                      <span className="truncate">{t(cmd.label, locale)}</span>
                      <span
                        className={`text-[11px] font-mono shrink-0 ${
                          idx === highlightedIndex ? 'text-sky-700' : 'text-sky-300'
                        }`}
                      >
                        {cmd.command}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Explorer Rank, Tracked Focus Time & Smart Next Section Strip */}
              {!dirSearch.trim() && (
                <div
                  data-testid="dir-explorer-strip"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                >
                  <div className="rounded-2xl bg-white/6 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-white/55">
                        {t({ uz: 'Kashfiyot darajasi', en: 'Explorer rank', ru: 'Уровень' }, locale)}
                      </p>
                      <p className="text-xs font-semibold text-white truncate">
                        Lv.{explorerRank.level} · {t(explorerRank.title, locale)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyWorkspaceSummary}
                      data-testid="dir-copy-summary-btn"
                      aria-label={t({ uz: 'Hisobotni nusxalash', en: 'Copy summary', ru: 'Копировать' }, locale)}
                      className="inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full bg-white/10 hover:bg-white/18 text-[10.5px] font-semibold text-sky-200 cursor-pointer shrink-0 transition-colors"
                    >
                      {summaryCopied ? (
                        <Check className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>
                        {summaryCopied
                          ? t({ uz: 'Nusxalandi', en: 'Copied', ru: 'Готово' }, locale)
                          : `${visitedProgress.visitedCount}/${visitedProgress.totalCount}`}
                      </span>
                    </button>
                  </div>

                  <div className="rounded-2xl bg-white/6 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-white/55">
                        {t({ uz: 'Faol fokus vaqti', en: 'Active focus time', ru: 'Время фокуса' }, locale)}
                      </p>
                      <p className="text-xs font-semibold text-emerald-300 tabular-nums truncate">
                        {formatDurationShort(totalTrackedSeconds)}
                      </p>
                    </div>
                    <span className="text-[11px] tabular-nums text-white/60 shrink-0">
                      {t(SECTION_LABELS[activeSectionId], locale).slice(0, 12)}:{' '}
                      {formatDurationShort(sectionDurations[activeSectionId] ?? 0)}
                    </span>
                  </div>

                  {recommendedNext && (
                    <button
                      type="button"
                      onClick={() => {
                        selectManually(recommendedNext.id);
                        setIsDirectoryOpen(false);
                      }}
                      data-testid="dir-recommended-btn"
                      className="rounded-2xl bg-sky-500/14 hover:bg-sky-500/24 border border-sky-400/28 px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-all cursor-pointer active:scale-[0.98]"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] text-sky-300">
                          {t({ uz: 'Keyingi tavsiya', en: 'Suggested next', ru: 'Рекомендуем' }, locale)}
                        </p>
                        <p className="text-xs font-semibold text-white truncate">
                          {t(SECTION_LABELS[recommendedNext.id], locale)}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              {/* Top Focused Sections Time Breakdown */}
              {!dirSearch.trim() && topFocusedSections.length > 0 && (
                <div
                  data-testid="dir-focus-breakdown"
                  className="rounded-2xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between text-[11px] text-white/65">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Timer className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                      {t(
                        {
                          uz: "Eng ko'p vaqt sarflangan bo'limlar",
                          en: 'Most focused sections',
                          ru: 'Топ разделов по времени',
                        },
                        locale,
                      )}
                    </span>
                    <span className="tabular-nums text-white/45">
                      {formatDurationShort(totalTrackedSeconds)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {topFocusedSections.map((entry) => {
                      const entryTheme = getCategoryAuraTheme(entry.section.group);
                      return (
                        <button
                          key={`focus-top-${entry.section.id}`}
                          type="button"
                          onClick={() => {
                            selectManually(entry.section.id);
                            setIsDirectoryOpen(false);
                          }}
                          data-testid={`dir-focus-top-${entry.section.id}`}
                          className="rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 px-2.5 py-2 flex flex-col gap-1.5 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-white truncate">
                              {t(SECTION_LABELS[entry.section.id], locale)}
                            </span>
                            <span className="text-[11px] font-semibold text-emerald-300 tabular-nums shrink-0">
                              {formatDurationShort(entry.seconds)}
                            </span>
                          </div>
                          <div className="h-[3px] w-full rounded-full bg-white/10 overflow-hidden">
                            <div
                              style={{
                                width: `${entry.sharePercent}%`,
                                background: `linear-gradient(90deg, ${entryTheme.railStart}, ${entryTheme.railEnd})`,
                              }}
                              className="h-full rounded-full transition-[width] duration-300"
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

          {/* Workspace Presets & Active Section Bookmark Note Row */}
          {!dirSearch.trim() && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {/* Smart Workspace Presets */}
              <div className="rounded-2xl bg-white/6 border border-white/10 p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-white/75">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Layers className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                    {t(
                      {
                        uz: 'Tezkor ish rejimlari',
                        en: 'Workspace presets',
                        ru: 'Быстрые пресеты',
                      },
                      locale,
                    )}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {WORKSPACE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPreset(preset.id)}
                      data-testid={`dir-preset-${preset.id}`}
                      aria-pressed={activePresetId === preset.id}
                      className={`min-h-[32px] px-3 rounded-full text-xs font-medium transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
                        activePresetId === preset.id
                          ? 'bg-sky-400 text-slate-950 font-semibold'
                          : 'bg-white/10 hover:bg-white/18 text-white'
                      }`}
                    >
                      {t(preset.label, locale)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Section Bookmark Note */}
              {onSaveSectionNote && (
                <div className="rounded-2xl bg-white/6 border border-white/10 p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs text-white/75">
                    <span className="inline-flex items-center gap-1.5 font-medium truncate">
                      <StickyNote className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {t(
                          {
                            uz: `${t(SECTION_LABELS[activeSectionId], locale)} eslatmasi`,
                            en: `Note for ${t(SECTION_LABELS[activeSectionId], locale)}`,
                            ru: `Заметка: ${t(SECTION_LABELS[activeSectionId], locale)}`,
                          },
                          locale,
                        )}
                      </span>
                    </span>
                    {noteSavedToast && (
                      <span className="text-[11px] text-emerald-300 shrink-0">
                        {t({ uz: 'Saqlandi', en: 'Saved', ru: 'Сохранено' }, locale)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      maxLength={MAX_SECTION_NOTE_LENGTH}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveCurrentNote();
                        }
                      }}
                      placeholder={t(
                        {
                          uz: 'Qisqa eslatma yozing (masalan: Task 2 mashq)...',
                          en: 'Add short bookmark note...',
                          ru: 'Короткая заметка...',
                        },
                        locale,
                      )}
                      data-testid="dir-note-input"
                      className="flex-1 min-w-0 min-h-[34px] px-3 rounded-full bg-white/10 border border-white/14 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-sky-400"
                    />
                    <button
                      type="button"
                      onClick={handleSaveCurrentNote}
                      data-testid="dir-note-save-btn"
                      className="min-h-[34px] px-3 rounded-full text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      {t({ uz: 'Saqlash', en: 'Save', ru: 'Сохранить' }, locale)}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Pinned Order Manager Bar (Reorder with ← / → & Alt+1..6 shortcuts) */}
          {pinnedSectionIds.length > 0 && !dirSearch.trim() && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-white/65 px-1">
                <span>
                  {t(
                    {
                      uz: 'Qadalganlar tartibi (Alt+1..6)',
                      en: 'Pinned order (Alt+1..6)',
                      ru: 'Порядок закреплённых (Alt+1..6)',
                    },
                    locale,
                  )}
                </span>
                <span className="tabular-nums text-white/45">{pinnedSectionIds.length}/6</span>
              </div>
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {pinnedSectionIds.map((pinId, idx) => {
                  const Icon = getSectionIcon(pinId);
                  return (
                    <div
                      key={`pin-mgr-${pinId}`}
                      className="inline-flex items-center rounded-full bg-amber-400/14 border border-amber-300/28 text-xs shrink-0"
                    >
                      {onMovePinSection && (
                        <button
                          type="button"
                          onClick={() => onMovePinSection(pinId, 'left')}
                          disabled={idx === 0}
                          data-testid={`dir-pin-left-${pinId}`}
                          aria-label={`${t(SECTION_LABELS[pinId], locale)} chapga`}
                          className={`min-h-[32px] px-1.5 rounded-l-full transition-colors ${
                            idx === 0
                              ? 'text-white/20 cursor-default'
                              : 'text-amber-200/80 hover:text-white cursor-pointer'
                          }`}
                        >
                          <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          selectManually(pinId);
                          setIsDirectoryOpen(false);
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[32px] px-1.5 text-white hover:text-amber-200 cursor-pointer whitespace-nowrap"
                      >
                        <span className="text-[10px] font-semibold text-amber-300/80 tabular-nums">
                          {idx + 1}
                        </span>
                        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t(SECTION_LABELS[pinId], locale)}</span>
                      </button>
                      {onMovePinSection && (
                        <button
                          type="button"
                          onClick={() => onMovePinSection(pinId, 'right')}
                          disabled={idx === pinnedSectionIds.length - 1}
                          data-testid={`dir-pin-right-${pinId}`}
                          aria-label={`${t(SECTION_LABELS[pinId], locale)} o'ngga`}
                          className={`min-h-[32px] px-1.5 rounded-r-full transition-colors ${
                            idx === pinnedSectionIds.length - 1
                              ? 'text-white/20 cursor-default'
                              : 'text-amber-200/80 hover:text-white cursor-pointer'
                          }`}
                        >
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recently Visited Strip inside Directory */}
          {recentSectionIds.length > 0 && !dirSearch.trim() && dirViewFilter === 'all' && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-white/65 px-1">
                <span>
                  {t(
                    {
                      uz: "So'nggi ko'rilganlar",
                      en: 'Recently visited',
                      ru: 'Недавно открытые',
                    },
                    locale,
                  )}
                </span>
                <span className="tabular-nums">
                  {visitedProgress.visitedCount}/{visitedProgress.totalCount}{' '}
                  {t({ uz: "ko'rildi", en: 'explored', ru: 'открыто' }, locale)}
                </span>
              </div>
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {recentSectionIds.map((recentId) => {
                  const Icon = getSectionIcon(recentId);
                  const active = recentId === activeSectionId;
                  return (
                    <button
                      key={`recent-${recentId}`}
                      type="button"
                      onClick={() => {
                        selectManually(recentId);
                        setIsDirectoryOpen(false);
                      }}
                      data-testid={`dir-recent-${recentId}`}
                      className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-95 ${
                        active
                          ? 'bg-white text-slate-950 font-semibold'
                          : 'bg-white/10 hover:bg-white/18 text-white/90'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t(SECTION_LABELS[recentId], locale)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Categorized Cards Grid with Isolation Tabs, Chromatic Mastery Bars & Category Quick Actions */}
          <div className="flex flex-col gap-3">
            {/* Quick Category Isolation Strip inside Directory */}
            <div
              role="group"
              aria-label={t({ uz: 'Toifa tanlash', en: 'Select category', ru: 'Выбор категории' }, locale)}
              className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
            >
              <button
                type="button"
                onClick={() => setDirGroupFilter('all')}
                data-testid="dir-cat-tab-all"
                aria-pressed={dirGroupFilter === 'all'}
                className={`inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  dirGroupFilter === 'all'
                    ? 'bg-sky-400/22 border-sky-300/50 text-white font-semibold shadow-[0_0_14px_rgba(56,189,248,0.2)]'
                    : 'bg-white/8 border-white/10 text-white/75 hover:bg-white/15 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
                <span>{t({ uz: 'Barcha toifalar', en: 'All categories', ru: 'Все категории' }, locale)}</span>
              </button>

              {GROUPS.map((groupId) => {
                const CatIcon = getCategoryIcon(groupId);
                const catStats = categoryStatsMap[groupId];
                const catTheme = getCategoryAuraTheme(groupId);
                const activeGroup = dirGroupFilter === groupId;

                return (
                  <button
                    key={`dir-tab-${groupId}`}
                    type="button"
                    onClick={() => setDirGroupFilter(groupId)}
                    data-testid={`dir-cat-tab-${groupId}`}
                    aria-pressed={activeGroup}
                    style={
                      activeGroup
                        ? {
                            background: catTheme.softBgRgba,
                            borderColor: catTheme.borderRgba,
                          }
                        : undefined
                    }
                    className={`inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      activeGroup
                        ? 'text-white font-semibold'
                        : 'bg-white/8 border-white/10 text-white/75 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    <CatIcon
                      style={{ color: catTheme.accentHex }}
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t(SHORT_GROUP_LABELS[groupId], locale)}</span>
                    <span className="text-[10.5px] opacity-70 tabular-nums">
                      {catStats.visitedCount}/{catStats.totalCount}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredDirectorySections.length === 0 ? (
              <div className="py-8 text-center text-xs sm:text-sm text-white/60">
                {t(
                  {
                    uz: "Mos keluvchi bo'lim topilmadi. Filtrni o'zgartirib ko'ring.",
                    en: 'No matching sections found. Try clearing your filter.',
                    ru: 'Подходящих разделов не найдено.',
                  },
                  locale,
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {GROUPS.filter(
                  (groupId) => dirGroupFilter === 'all' || dirGroupFilter === groupId,
                ).map((groupId, gIdx) => {
                  const items = filteredDirectorySections.filter((s) => s.group === groupId);
                  if (items.length === 0) return null;
                  const CatIcon = getCategoryIcon(groupId);
                  const catStats = categoryStatsMap[groupId];
                  const catTheme = getCategoryAuraTheme(groupId);

                  return (
                    <div
                      key={groupId}
                      data-testid={`dir-cat-card-${groupId}`}
                      style={{
                        animationDelay: `${gIdx * 45}ms`,
                        borderColor:
                          dirGroupFilter === groupId ? catTheme.borderRgba : undefined,
                      }}
                      className="animate-dir-card cat-card-hover rounded-[20px] bg-white/6 border border-white/12 p-3.5 flex flex-col gap-2.5"
                    >
                      {/* Category Header with Icon, Progress & Focus / Next Actions */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            style={{
                              backgroundColor: catTheme.softBgRgba,
                              borderColor: catTheme.borderRgba,
                              color: catTheme.accentHex,
                            }}
                            className="inline-flex items-center justify-center w-7 h-7 rounded-xl border shrink-0"
                          >
                            <CatIcon className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">
                              {t(SECTION_GROUP_LABELS[groupId], locale)}
                            </p>
                            <p className="text-[10.5px] text-white/55 tabular-nums flex items-center gap-1.5">
                              <span>
                                {catStats.visitedCount}/{catStats.totalCount} · {catStats.percent}%
                              </span>
                              {catStats.totalSeconds > 0 && (
                                <span className="text-emerald-300">
                                  · {formatDurationShort(catStats.totalSeconds)}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectFilter(groupId);
                              if (catStats.nextSectionId) {
                                selectManually(catStats.nextSectionId);
                              }
                              setIsDirectoryOpen(false);
                            }}
                            data-testid={`dir-cat-focus-${groupId}`}
                            className="min-h-[26px] px-2 rounded-full text-[10.5px] font-medium bg-white/10 hover:bg-white/20 text-white/85 cursor-pointer transition-colors"
                          >
                            {t({ uz: 'Filtr', en: 'Focus', ru: 'Фильтр' }, locale)}
                          </button>

                          {catStats.nextSectionId && (
                            <button
                              type="button"
                              onClick={() => {
                                if (catStats.nextSectionId) {
                                  selectManually(catStats.nextSectionId);
                                }
                                setIsDirectoryOpen(false);
                              }}
                              data-testid={`dir-cat-next-${groupId}`}
                              aria-label={`${t(SECTION_GROUP_LABELS[groupId], locale)} keyingi`}
                              className="inline-flex items-center gap-0.5 min-h-[26px] px-2 rounded-full text-[10.5px] font-semibold bg-white/12 hover:bg-white/22 text-white cursor-pointer transition-colors"
                            >
                              <span>{t({ uz: 'Ochish', en: 'Open', ru: 'Открыть' }, locale)}</span>
                              <ArrowRight className="w-2.5 h-2.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Chromatic Category Mastery Rail */}
                      <div className="h-[3px] w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          style={{
                            width: `${Math.max(4, catStats.percent)}%`,
                            background: `linear-gradient(90deg, ${catTheme.railStart}, ${catTheme.railEnd})`,
                          }}
                          className="h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        />
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                      {items.map((section) => {
                        const Icon = getSectionIcon(section.id);
                        const active = section.id === activeSectionId;
                        const pinned = pinnedSet.has(section.id);
                        const visited = visitedSet.has(section.id);
                        const hasNote = Boolean(sectionNotes[section.id]);
                        const trackedSec = sectionDurations[section.id] ?? 0;
                        const highlighted = highlightedSectionId === section.id;
                        const label = t(SECTION_LABELS[section.id], locale);

                        return (
                          <div
                            key={section.id}
                            data-highlighted={highlighted ? 'true' : undefined}
                            className={`inline-flex items-center rounded-xl transition-all ${
                              highlighted ? 'ring-2 ring-sky-400' : ''
                            } ${
                              active
                                ? 'bg-white text-slate-950 shadow-[0_0_16px_rgba(125,211,252,0.4)] font-semibold'
                                : 'bg-white/10 hover:bg-white/18 text-white'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                selectManually(section.id);
                                setIsDirectoryOpen(false);
                              }}
                              data-testid={`dir-item-${section.id}`}
                              title={sectionNotes[section.id]}
                              className="inline-flex items-center gap-1.5 min-h-[36px] pl-2.5 pr-1.5 text-xs font-medium cursor-pointer whitespace-nowrap active:scale-95"
                            >
                              <Icon
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  active ? 'text-sky-600 live-float-slow' : ''
                                }`}
                                aria-hidden="true"
                              />
                              <span>{label}</span>
                              {trackedSec >= 5 && (
                                <span
                                  className={`text-[10px] tabular-nums ${
                                    active ? 'text-slate-600' : 'text-emerald-300/85'
                                  }`}
                                >
                                  {formatDurationShort(trackedSec)}
                                </span>
                              )}
                              {hasNote && (
                                <StickyNote
                                  className={`w-3 h-3 shrink-0 ${
                                    active ? 'text-sky-600' : 'text-sky-300'
                                  }`}
                                  aria-hidden="true"
                                />
                              )}
                              {visited && !active && (
                                <Check
                                  className="w-3 h-3 text-emerald-300/80 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </button>

                            {onTogglePinSection && (
                              <button
                                type="button"
                                onClick={() => handleTogglePin(section.id)}
                                data-testid={`dir-pin-${section.id}`}
                                aria-pressed={pinned}
                                aria-label={t(
                                  pinned
                                    ? {
                                        uz: `${label}ni qadashdan olish`,
                                        en: `Unpin ${label}`,
                                        ru: `Открепить ${label}`,
                                      }
                                    : {
                                        uz: `${label}ni qadash`,
                                        en: `Pin ${label}`,
                                        ru: `Закрепить ${label}`,
                                      },
                                  locale,
                                )}
                                className={`inline-flex items-center justify-center min-h-[36px] min-w-[28px] pr-2 pl-0.5 rounded-r-xl transition-colors cursor-pointer ${
                                  active
                                    ? 'text-slate-700 hover:text-amber-600'
                                    : 'text-white/55 hover:text-amber-300'
                                }`}
                              >
                                <Star
                                  className={`w-3 h-3 ${
                                    pinned ? 'text-amber-400 fill-amber-400' : ''
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              </div>
            )}
          </div>
            </>
          )}

          {/* Subtle Keyboard Shortcuts Legend */}
          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/45 px-1">
            <span>
              {t(
                {
                  uz: "Tezkor tugmalar: Ctrl+K / Qidiruv · '>' Buyruqlar · ↑↓ Enter · [ ] Oldingi/Keyingi · Alt+1..6 · Esc",
                  en: "Shortcuts: Ctrl+K / Search · '>' Commands · ↑↓ Enter · [ ] Prev/Next · Alt+1..6 · Esc",
                  ru: "Клавиши: Ctrl+K / Поиск · '>' Команды · ↑↓ Enter · [ ] Назад/Вперёд · Alt+1..6 · Esc",
                },
                locale,
              )}
            </span>
          </div>
        </div>
      )}
    </nav>
  );
}
