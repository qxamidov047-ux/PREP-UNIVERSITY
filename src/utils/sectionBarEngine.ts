import {
  SECTIONS,
  type SectionDefinition,
  type SectionGroupId,
  type SectionId,
} from './sections';

export type SectionFilterMode = 'all' | 'pinned' | 'unvisited' | SectionGroupId;
export type DirectoryViewFilter = 'all' | 'unvisited' | 'pinned';
export type WorkspacePresetId = 'exam' | 'portfolio' | 'global' | 'default';
export type TourIntervalMs = 3000 | 4500 | 8000;

export const MAX_PINNED_SECTIONS = 6;
export const MAX_RECENT_SECTIONS = 6;
export const MAX_SECTION_NOTE_LENGTH = 80;

export const PINNED_SECTIONS_STORAGE_KEY = 'ios27_pinned_sections_v1';
export const VISITED_SECTIONS_STORAGE_KEY = 'ios27_visited_sections_v1';
export const RECENT_SECTIONS_STORAGE_KEY = 'ios27_recent_sections_v1';
export const SECTION_NOTES_STORAGE_KEY = 'ios27_section_notes_v1';

export interface WorkspacePreset {
  id: WorkspacePresetId;
  label: { uz: string; en: string; ru: string };
  pinnedIds: readonly SectionId[];
  filterMode: SectionFilterMode;
  landingSectionId: SectionId;
}

export const WORKSPACE_PRESETS: readonly WorkspacePreset[] = [
  {
    id: 'exam',
    label: { uz: 'Imtihon rejimi', en: 'Exam Focus', ru: 'Режим экзамена' },
    pinnedIds: ['ielts', 'sat', 'cefr', 'languages', 'practice-lab', 'study-hub'],
    filterMode: 'study',
    landingSectionId: 'ielts',
  },
  {
    id: 'portfolio',
    label: { uz: 'Portfolio & IT', en: 'Portfolio & Dev', ru: 'Портфолио и IT' },
    pinnedIds: ['about', 'loyihalar', 'experiences', 'goals', 'certificates', 'timeline'],
    filterMode: 'portfolio',
    landingSectionId: 'loyihalar',
  },
  {
    id: 'global',
    label: { uz: 'Global & OTM', en: 'Global & Campuses', ru: 'Мир и вузы' },
    pinnedIds: ['universities', 'flags-countries', 'trips', 'ielts', 'languages', 'study-hub'],
    filterMode: 'all',
    landingSectionId: 'universities',
  },
  {
    id: 'default',
    label: { uz: 'Standart', en: 'Default', ru: 'Стандарт' },
    pinnedIds: ['loyihalar', 'ielts', 'languages'],
    filterMode: 'all',
    landingSectionId: 'asosiy',
  },
] as const;

export function sanitizeSectionIds(
  raw: unknown,
  validIds: readonly SectionId[] = SECTIONS.map((s) => s.id),
): SectionId[] {
  if (!Array.isArray(raw)) return [];
  const validSet = new Set<string>(validIds);
  const seen = new Set<SectionId>();
  const result: SectionId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && validSet.has(item) && !seen.has(item as SectionId)) {
      const id = item as SectionId;
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

export function sanitizeSectionNotes(
  raw: unknown,
  validIds: readonly SectionId[] = SECTIONS.map((s) => s.id),
): Partial<Record<SectionId, string>> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const validSet = new Set<string>(validIds);
  const result: Partial<Record<SectionId, string>> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (validSet.has(key) && typeof val === 'string') {
      const trimmed = val.trim().slice(0, MAX_SECTION_NOTE_LENGTH);
      if (trimmed.length > 0) {
        result[key as SectionId] = trimmed;
      }
    }
  }
  return result;
}

export function saveSectionNote(
  notes: Partial<Record<SectionId, string>>,
  sectionId: SectionId,
  rawText: string,
): Partial<Record<SectionId, string>> {
  const next = { ...notes };
  const trimmed = rawText.trim().slice(0, MAX_SECTION_NOTE_LENGTH);
  if (!trimmed) {
    delete next[sectionId];
  } else {
    next[sectionId] = trimmed;
  }
  return next;
}

export function getWorkspacePreset(presetId: WorkspacePresetId): WorkspacePreset {
  return WORKSPACE_PRESETS.find((p) => p.id === presetId) ?? WORKSPACE_PRESETS[3];
}

export function togglePinnedSection(
  pinnedIds: readonly SectionId[],
  targetId: SectionId,
  maxPinned = MAX_PINNED_SECTIONS,
): { nextPinned: SectionId[]; didPin: boolean } {
  if (pinnedIds.includes(targetId)) {
    return {
      nextPinned: pinnedIds.filter((id) => id !== targetId),
      didPin: false,
    };
  }
  const trimmed = pinnedIds.slice(0, Math.max(0, maxPinned));
  if (trimmed.length >= maxPinned) {
    return {
      nextPinned: [...trimmed.slice(1), targetId],
      didPin: true,
    };
  }
  return {
    nextPinned: [...trimmed, targetId],
    didPin: true,
  };
}

export function movePinnedSection(
  pinnedIds: readonly SectionId[],
  targetId: SectionId,
  direction: 'left' | 'right',
): SectionId[] {
  const index = pinnedIds.indexOf(targetId);
  if (index === -1) return [...pinnedIds];
  const swapIndex = direction === 'left' ? index - 1 : index + 1;
  if (swapIndex < 0 || swapIndex >= pinnedIds.length) {
    return [...pinnedIds];
  }
  const next = [...pinnedIds];
  const temp = next[swapIndex];
  next[swapIndex] = next[index];
  next[index] = temp;
  return next;
}

export function pushRecentSection(
  recentIds: readonly SectionId[],
  visitedId: SectionId,
  maxRecent = MAX_RECENT_SECTIONS,
): SectionId[] {
  const deduped = recentIds.filter((id) => id !== visitedId);
  return [visitedId, ...deduped].slice(0, Math.max(1, maxRecent));
}

export function markSectionVisited(
  visitedIds: readonly SectionId[],
  sectionId: SectionId,
): SectionId[] {
  if (visitedIds.includes(sectionId)) {
    return [...visitedIds];
  }
  return [...visitedIds, sectionId];
}

export function getVisitedProgress(
  visitedIds: readonly SectionId[],
  visibleSections: readonly SectionDefinition[],
): { visitedCount: number; totalCount: number; percent: number } {
  const totalCount = visibleSections.length;
  if (totalCount === 0) {
    return { visitedCount: 0, totalCount: 0, percent: 0 };
  }
  const visitedSet = new Set(visitedIds);
  let visitedCount = 0;
  for (const section of visibleSections) {
    if (visitedSet.has(section.id)) {
      visitedCount += 1;
    }
  }
  const percent = Math.round((visitedCount / totalCount) * 100);
  return { visitedCount, totalCount, percent };
}

export function getOrderedFilteredSections(options: {
  allSections?: readonly SectionDefinition[];
  hiddenSectionIds?: readonly SectionId[];
  pinnedIds?: readonly SectionId[];
  visitedIds?: readonly SectionId[];
  filterMode: SectionFilterMode;
  activeSectionId: SectionId;
}): SectionDefinition[] {
  const {
    allSections = SECTIONS,
    hiddenSectionIds = [],
    pinnedIds = [],
    visitedIds = [],
    filterMode,
    activeSectionId,
  } = options;

  const baseVisible = allSections.filter(
    (s) => !hiddenSectionIds.includes(s.id) || s.id === activeSectionId,
  );

  const pinnedSet = new Set(pinnedIds);
  const visitedSet = new Set(visitedIds);
  const pinOrderMap = new Map<SectionId, number>();
  pinnedIds.forEach((id, idx) => pinOrderMap.set(id, idx));

  const sortPinnedByUserOrder = (list: SectionDefinition[]) =>
    [...list].sort(
      (a, b) => (pinOrderMap.get(a.id) ?? 999) - (pinOrderMap.get(b.id) ?? 999),
    );

  if (filterMode === 'pinned') {
    const pinnedOnly = sortPinnedByUserOrder(baseVisible.filter((s) => pinnedSet.has(s.id)));
    if (pinnedOnly.length === 0) {
      const active = baseVisible.find((s) => s.id === activeSectionId);
      return active ? [active] : baseVisible.slice(0, 1);
    }
    return pinnedOnly;
  }

  if (filterMode === 'unvisited') {
    const unvisitedOnly = baseVisible.filter(
      (s) => !visitedSet.has(s.id) || s.id === activeSectionId,
    );
    return unvisitedOnly.length > 0 ? unvisitedOnly : baseVisible.slice(0, 1);
  }

  if (filterMode !== 'all') {
    const groupOnly = baseVisible.filter((s) => s.group === filterMode);
    return groupOnly.length > 0 ? groupOnly : baseVisible;
  }

  const home = baseVisible.filter((s) => s.id === 'asosiy');
  const pinned = sortPinnedByUserOrder(
    baseVisible.filter((s) => s.id !== 'asosiy' && pinnedSet.has(s.id)),
  );
  const rest = baseVisible.filter((s) => s.id !== 'asosiy' && !pinnedSet.has(s.id));
  return [...home, ...pinned, ...rest];
}

export function getGroupCounts(
  visibleSections: readonly SectionDefinition[],
  pinnedIds: readonly SectionId[],
  visitedIds: readonly SectionId[] = [],
): Record<SectionFilterMode, number> {
  const pinnedSet = new Set(pinnedIds);
  const visitedSet = new Set(visitedIds);
  const counts: Record<SectionFilterMode, number> = {
    all: visibleSections.length,
    pinned: 0,
    unvisited: 0,
    portfolio: 0,
    media: 0,
    study: 0,
    global: 0,
    workspace: 0,
  };
  for (const section of visibleSections) {
    counts[section.group] += 1;
    if (pinnedSet.has(section.id)) {
      counts.pinned += 1;
    }
    if (!visitedSet.has(section.id)) {
      counts.unvisited += 1;
    }
  }
  return counts;
}

export function pickRandomSectionId(
  candidates: readonly SectionDefinition[],
  currentId: SectionId,
  randomFn: () => number = Math.random,
): SectionId {
  const pool = candidates.filter((s) => s.id !== currentId);
  if (pool.length === 0) return currentId;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(randomFn() * pool.length)));
  return pool[idx].id;
}

export function getNextTourSectionId(
  candidates: readonly SectionDefinition[],
  currentId: SectionId,
): SectionId {
  if (candidates.length === 0) return currentId;
  const idx = candidates.findIndex((s) => s.id === currentId);
  if (idx === -1) return candidates[0].id;
  return candidates[(idx + 1) % candidates.length].id;
}

export function getNextTourInterval(current: TourIntervalMs): TourIntervalMs {
  if (current === 4500) return 3000;
  if (current === 3000) return 8000;
  return 4500;
}

export function filterDirectorySections(options: {
  sections: readonly SectionDefinition[];
  query: string;
  viewFilter: DirectoryViewFilter;
  visitedIds: readonly SectionId[];
  pinnedIds: readonly SectionId[];
  notes?: Partial<Record<SectionId, string>>;
  getLocalizedLabel: (section: SectionDefinition) => string;
}): SectionDefinition[] {
  const {
    sections,
    query,
    viewFilter,
    visitedIds,
    pinnedIds,
    notes = {},
    getLocalizedLabel,
  } = options;
  const q = query.trim().toLowerCase();
  const visitedSet = new Set(visitedIds);
  const pinnedSet = new Set(pinnedIds);

  const filtered = sections.filter((section) => {
    if (viewFilter === 'unvisited' && visitedSet.has(section.id)) return false;
    if (viewFilter === 'pinned' && !pinnedSet.has(section.id)) return false;
    if (!q) return true;
    const noteText = notes[section.id]?.toLowerCase() ?? '';
    return (
      getLocalizedLabel(section).toLowerCase().includes(q) ||
      section.id.toLowerCase().includes(q) ||
      section.label.toLowerCase().includes(q) ||
      section.description.toLowerCase().includes(q) ||
      noteText.includes(q)
    );
  });

  if (!q) return filtered;

  const scoreMatch = (section: SectionDefinition): number => {
    const label = getLocalizedLabel(section).toLowerCase();
    const id = section.id.toLowerCase();
    if (label === q || id === q) return 0;
    if (label.startsWith(q) || id.startsWith(q)) return 1;
    if (label.includes(q) || id.includes(q)) return 2;
    return 3;
  };

  return [...filtered].sort((a, b) => scoreMatch(a) - scoreMatch(b));
}

export const SECTION_DURATIONS_STORAGE_KEY = 'ios27_section_durations_v1';

export interface ExplorerRankInfo {
  level: 1 | 2 | 3 | 4;
  title: { uz: string; en: string; ru: string };
  nextThreshold: number;
  percent: number;
}

export function getExplorerRank(visitedCount: number, totalCount: number): ExplorerRankInfo {
  const safeTotal = Math.max(1, totalCount);
  const clamped = Math.max(0, Math.min(safeTotal, visitedCount));
  const percent = Math.round((clamped / safeTotal) * 100);
  if (clamped >= 25) {
    return {
      level: 4,
      title: { uz: 'Portal Master', en: 'Portal Master', ru: 'Мастер портала' },
      nextThreshold: safeTotal,
      percent,
    };
  }
  if (clamped >= 16) {
    return {
      level: 3,
      title: { uz: 'Bilimdon', en: 'Scholar', ru: 'Знаток' },
      nextThreshold: 25,
      percent,
    };
  }
  if (clamped >= 8) {
    return {
      level: 2,
      title: { uz: 'Izlanuvchi', en: 'Pathfinder', ru: 'Следопыт' },
      nextThreshold: 16,
      percent,
    };
  }
  return {
    level: 1,
    title: { uz: 'Yangi yo‘lchi', en: 'Explorer', ru: 'Новичок' },
    nextThreshold: 8,
    percent,
  };
}

export interface CategoryAuraTheme {
  accentHex: string;
  glowRgba: string;
  softBgRgba: string;
  borderRgba: string;
  railStart: string;
  railEnd: string;
}

export function getCategoryAuraTheme(group: SectionGroupId): CategoryAuraTheme {
  switch (group) {
    case 'portfolio':
      return {
        accentHex: '#38bdf8',
        glowRgba: 'rgba(56, 189, 248, 0.38)',
        softBgRgba: 'rgba(56, 189, 248, 0.14)',
        borderRgba: 'rgba(56, 189, 248, 0.38)',
        railStart: '#38bdf8',
        railEnd: '#818cf8',
      };
    case 'media':
      return {
        accentHex: '#c084fc',
        glowRgba: 'rgba(192, 132, 252, 0.38)',
        softBgRgba: 'rgba(192, 132, 252, 0.14)',
        borderRgba: 'rgba(192, 132, 252, 0.38)',
        railStart: '#c084fc',
        railEnd: '#f472b6',
      };
    case 'study':
      return {
        accentHex: '#34d399',
        glowRgba: 'rgba(52, 211, 153, 0.38)',
        softBgRgba: 'rgba(52, 211, 153, 0.14)',
        borderRgba: 'rgba(52, 211, 153, 0.38)',
        railStart: '#34d399',
        railEnd: '#38bdf8',
      };
    case 'global':
      return {
        accentHex: '#fbbf24',
        glowRgba: 'rgba(251, 191, 36, 0.38)',
        softBgRgba: 'rgba(251, 191, 36, 0.14)',
        borderRgba: 'rgba(251, 191, 36, 0.38)',
        railStart: '#fbbf24',
        railEnd: '#fb923c',
      };
    case 'workspace':
      return {
        accentHex: '#60a5fa',
        glowRgba: 'rgba(96, 165, 250, 0.38)',
        softBgRgba: 'rgba(96, 165, 250, 0.14)',
        borderRgba: 'rgba(96, 165, 250, 0.38)',
        railStart: '#60a5fa',
        railEnd: '#22d3ee',
      };
  }
}

export function sanitizeSectionDurations(
  raw: unknown,
  validIds: readonly SectionId[] = SECTIONS.map((s) => s.id),
): Partial<Record<SectionId, number>> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const validSet = new Set<string>(validIds);
  const result: Partial<Record<SectionId, number>> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (validSet.has(key) && typeof val === 'number' && Number.isFinite(val) && val > 0) {
      result[key as SectionId] = Math.min(86400 * 7, Math.floor(val));
    }
  }
  return result;
}

export function incrementSectionDuration(
  durations: Partial<Record<SectionId, number>>,
  sectionId: SectionId,
  deltaSeconds = 1,
): Partial<Record<SectionId, number>> {
  const step = Math.max(0, Math.floor(deltaSeconds));
  if (step === 0) return durations;
  const current = durations[sectionId] ?? 0;
  return {
    ...durations,
    [sectionId]: Math.min(86400 * 7, current + step),
  };
}

export function formatDurationShort(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  if (sec < 60) return `${sec}s`;
  const mins = Math.floor(sec / 60);
  const remSec = sec % 60;
  if (mins < 60) return remSec > 0 ? `${mins}m ${remSec}s` : `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs}h ${remMins}m`;
}

export function getTotalTrackedSeconds(durations: Partial<Record<SectionId, number>>): number {
  let sum = 0;
  for (const val of Object.values(durations)) {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      sum += val;
    }
  }
  return sum;
}

export function getRecommendedNextSection(options: {
  sections: readonly SectionDefinition[];
  activeSectionId: SectionId;
  visitedIds: readonly SectionId[];
  pinnedIds: readonly SectionId[];
}): SectionDefinition | null {
  const { sections, activeSectionId, visitedIds, pinnedIds } = options;
  if (sections.length === 0) return null;

  const visitedSet = new Set(visitedIds);
  const activeMeta = sections.find((s) => s.id === activeSectionId) ?? sections[0];
  const candidates = sections.filter((s) => s.id !== activeSectionId);
  if (candidates.length === 0) return null;

  // 1. Same-group unvisited section
  const sameGroupUnvisited = candidates.find(
    (s) => s.group === activeMeta.group && !visitedSet.has(s.id),
  );
  if (sameGroupUnvisited) return sameGroupUnvisited;

  // 2. Any pinned unvisited section
  const pinnedSet = new Set(pinnedIds);
  const pinnedUnvisited = candidates.find((s) => pinnedSet.has(s.id) && !visitedSet.has(s.id));
  if (pinnedUnvisited) return pinnedUnvisited;

  // 3. Any unvisited section
  const anyUnvisited = candidates.find((s) => !visitedSet.has(s.id));
  if (anyUnvisited) return anyUnvisited;

  // 4. Wrap cleanly to next section in list when all explored
  const idx = sections.findIndex((s) => s.id === activeSectionId);
  return sections[(idx + 1) % sections.length];
}

export type CommandPaletteActionId =
  | 'toggle-theme'
  | 'open-tools'
  | 'open-search'
  | 'random-section'
  | 'apply-exam-preset';

export interface CommandPaletteAction {
  id: CommandPaletteActionId;
  command: string;
  label: { uz: string; en: string; ru: string };
  keywords: string;
}

export const COMMAND_PALETTE_ACTIONS: readonly CommandPaletteAction[] = [
  {
    id: 'toggle-theme',
    command: '> mavzu',
    label: { uz: 'Tungi / Kunduzgi mavzuni almashtirish', en: 'Toggle Dark / Light theme', ru: 'Сменить тему' },
    keywords: 'theme dark light mavzu tun kun',
  },
  {
    id: 'open-tools',
    command: '> kalkulyator',
    label: { uz: 'Mini Kalkulyator va Eslatmalarni ochish', en: 'Open Calculator & Quick Notes', ru: 'Калькулятор и заметки' },
    keywords: 'calc calculator notes eslatma kalkulyator',
  },
  {
    id: 'open-search',
    command: '> island',
    label: { uz: 'Prepare to University 2027-2035 qidiruvini ochish', en: 'Open Prepare to University 2027-2035 Search', ru: 'Поиск Prepare to University 2027-2035' },
    keywords: 'island search qidiruv dynamic',
  },
  {
    id: 'random-section',
    command: '> tasodifiy',
    label: { uz: 'Tasodifiy bo‘limga o‘tish', en: 'Jump to random section', ru: 'Случайный раздел' },
    keywords: 'random explore tasodifiy',
  },
  {
    id: 'apply-exam-preset',
    command: '> imtihon',
    label: { uz: 'Imtihon ish rejimini yoqish', en: 'Activate Exam Focus preset', ru: 'Режим экзамена' },
    keywords: 'exam ielts sat cefr preset imtihon',
  },
] as const;

export function filterCommandActions(rawQuery: string): readonly CommandPaletteAction[] {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed.startsWith('>')) return [];
  const sub = trimmed.slice(1).trim();
  if (!sub) return COMMAND_PALETTE_ACTIONS;
  return COMMAND_PALETTE_ACTIONS.filter(
    (act) =>
      act.command.toLowerCase().includes(sub) ||
      act.label.uz.toLowerCase().includes(sub) ||
      act.label.en.toLowerCase().includes(sub) ||
      act.keywords.includes(sub),
  );
}

export interface CategoryProgressStats {
  groupId: SectionGroupId;
  totalCount: number;
  visitedCount: number;
  pinnedCount: number;
  percent: number;
  totalSeconds: number;
  nextSectionId: SectionId | null;
}

export function getCategoryProgressStats(options: {
  groupId: SectionGroupId;
  sections: readonly SectionDefinition[];
  visitedIds: readonly SectionId[];
  pinnedIds: readonly SectionId[];
  durations?: Partial<Record<SectionId, number>>;
}): CategoryProgressStats {
  const { groupId, sections, visitedIds, pinnedIds, durations = {} } = options;
  const groupItems = sections.filter((s) => s.group === groupId);
  const visitedSet = new Set(visitedIds);
  const pinnedSet = new Set(pinnedIds);

  let visitedCount = 0;
  let pinnedCount = 0;
  let totalSeconds = 0;
  let firstUnvisited: SectionId | null = null;

  for (const item of groupItems) {
    if (visitedSet.has(item.id)) {
      visitedCount += 1;
    } else if (!firstUnvisited) {
      firstUnvisited = item.id;
    }
    if (pinnedSet.has(item.id)) {
      pinnedCount += 1;
    }
    totalSeconds += durations[item.id] ?? 0;
  }

  const totalCount = groupItems.length;
  const percent = totalCount > 0 ? Math.round((visitedCount / totalCount) * 100) : 0;

  return {
    groupId,
    totalCount,
    visitedCount,
    pinnedCount,
    percent,
    totalSeconds,
    nextSectionId: firstUnvisited ?? groupItems[0]?.id ?? null,
  };
}

export interface FocusedSectionEntry {
  section: SectionDefinition;
  seconds: number;
  sharePercent: number;
}

export function getTopFocusedSections(options: {
  sections: readonly SectionDefinition[];
  durations: Partial<Record<SectionId, number>>;
  limit?: number;
}): FocusedSectionEntry[] {
  const { sections, durations, limit = 3 } = options;
  const maxLimit = Math.max(1, Math.floor(limit));
  const entries = sections
    .map((section) => ({
      section,
      seconds: Math.max(0, Math.floor(durations[section.id] ?? 0)),
    }))
    .filter((item) => item.seconds > 0)
    .sort((a, b) => b.seconds - a.seconds);

  if (entries.length === 0) return [];
  const maxSeconds = Math.max(1, entries[0].seconds);
  return entries.slice(0, maxLimit).map((item) => ({
    section: item.section,
    seconds: item.seconds,
    sharePercent: Math.max(12, Math.round((item.seconds / maxSeconds) * 100)),
  }));
}

export function buildWorkspaceSummaryText(options: {
  rankLevel: number;
  rankTitle: string;
  visitedCount: number;
  totalCount: number;
  totalSeconds: number;
  pinnedCount: number;
  notesCount: number;
  activeSectionLabel: string;
}): string {
  const {
    rankLevel,
    rankTitle,
    visitedCount,
    totalCount,
    totalSeconds,
    pinnedCount,
    notesCount,
    activeSectionLabel,
  } = options;
  const pct = totalCount > 0 ? Math.round((visitedCount / totalCount) * 100) : 0;
  return [
    `Lv.${rankLevel} ${rankTitle}`,
    `${visitedCount}/${totalCount} (${pct}%)`,
    `Focus: ${formatDurationShort(totalSeconds)}`,
    `Pinned: ${pinnedCount}`,
    `Notes: ${notesCount}`,
    `Active: ${activeSectionLabel}`,
  ].join(' · ');
}
