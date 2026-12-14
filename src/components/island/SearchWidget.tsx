import { ArrowUpRight, Clock, Command, History, Search, Sparkles, X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import { SECTION_LABELS, UI_COPY, t, type Locale } from '../../utils/i18n';
import { filterIslandSearch, type IslandTabId } from '../../utils/island';
import type { SectionId } from '../../utils/sections';

export interface SearchCommandAction {
  id: string;
  label: Record<Locale, string>;
  keywords: string;
  run: () => void;
}

export interface SearchContentItem {
  id: string;
  title: string;
  subtitle: string;
  sectionId: SectionId;
}

interface SearchWidgetProps {
  locale: Locale;
  query: string;
  onChangeQuery: (value: string) => void;
  onSelectSection: (id: SectionId) => void;
  onSelectIslandTab: (tab: IslandTabId) => void;
  commands?: readonly SearchCommandAction[];
  contentItems?: readonly SearchContentItem[];
}

type SearchFilterKind = 'all' | 'sections' | 'commands' | 'content';

const QUICK_JUMP_SECTIONS: readonly SectionId[] = [
  'study-hub',
  'practice-lab',
  'loyihalar',
  'progress',
  'settings',
];

const RECENT_SEARCHES_KEY = 'ios27_recent_searches_v1';

export function SearchWidget({
  locale,
  query,
  onChangeQuery,
  onSelectSection,
  onSelectIslandTab,
  commands = [],
  contentItems = [],
}: SearchWidgetProps) {
  const [filterKind, setFilterKind] = useState<SearchFilterKind>('all');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [recentQueries, setRecentQueries] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (!raw) return ['IELTS', 'AI Project', 'Study Hub'];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed.slice(0, 5) : ['IELTS', 'AI Project'];
    } catch {
      return ['IELTS', 'AI Project'];
    }
  });

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentQueries((prev) => {
      const next = [clean, ...prev.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const q = query.trim().toLowerCase();
  const baseResults = filterIslandSearch(query, locale);

  const matchedCommands = commands.filter((cmd) => {
    if (!q) return filterKind === 'commands';
    return (
      cmd.label[locale].toLowerCase().includes(q) ||
      cmd.keywords.toLowerCase().includes(q)
    );
  });

  const matchedContent = contentItems.filter((item) => {
    if (!q) return filterKind === 'content';
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q)
    );
  });

  type UnifiedEntry =
    | { key: string; id: string; kind: 'section' | 'tool'; label: string; sub: string; onPick: () => void }
    | { key: string; id: string; kind: 'command'; label: string; sub: string; onPick: () => void }
    | { key: string; id: string; kind: 'content'; label: string; sub: string; onPick: () => void };

  const unifiedEntries: UnifiedEntry[] = [];

  if (filterKind === 'all' || filterKind === 'sections') {
    for (const item of baseResults) {
      unifiedEntries.push({
        key: item.id,
        id: item.id,
        kind: item.kind,
        label: item.label,
        sub:
          item.kind === 'section'
            ? t(UI_COPY.search.sectionKind, locale)
            : t(UI_COPY.search.toolKind, locale),
        onPick: () => {
          recordSearch(query);
          if (item.targetSectionId) onSelectSection(item.targetSectionId);
          else if (item.targetIslandTab) onSelectIslandTab(item.targetIslandTab);
        },
      });
    }
  }

  if (filterKind === 'all' || filterKind === 'commands') {
    for (const cmd of matchedCommands.slice(0, 6)) {
      unifiedEntries.push({
        key: `cmd-${cmd.id}`,
        id: `cmd-${cmd.id}`,
        kind: 'command',
        label: cmd.label[locale],
        sub: t({ uz: 'Amal', en: 'Action', ru: 'Команда' }, locale),
        onPick: () => {
          recordSearch(query || cmd.label[locale]);
          cmd.run();
        },
      });
    }
  }

  if (filterKind === 'all' || filterKind === 'content') {
    for (const item of matchedContent.slice(0, 6)) {
      unifiedEntries.push({
        key: `cnt-${item.id}`,
        id: `cnt-${item.id}`,
        kind: 'content',
        label: item.title,
        sub: item.subtitle,
        onPick: () => {
          recordSearch(query || item.title);
          onSelectSection(item.sectionId);
        },
      });
    }
  }

  const boundedIdx = unifiedEntries.length > 0 ? Math.min(selectedIdx, unifiedEntries.length - 1) : 0;

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (unifiedEntries.length > 0) {
        setSelectedIdx((i) => (i + 1) % unifiedEntries.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (unifiedEntries.length > 0) {
        setSelectedIdx((i) => (i - 1 + unifiedEntries.length) % unifiedEntries.length);
      }
    } else if (e.key === 'Enter' && unifiedEntries[boundedIdx]) {
      e.preventDefault();
      unifiedEntries[boundedIdx].onPick();
    }
  };

  const filterTabs: ReadonlyArray<{ id: SearchFilterKind; label: Record<Locale, string> }> = [
    { id: 'all', label: { uz: 'Barchasi', en: 'All', ru: 'Все' } },
    { id: 'sections', label: { uz: "Bo'limlar", en: 'Sections', ru: 'Разделы' } },
    { id: 'commands', label: { uz: 'Buyruqlar', en: 'Commands', ru: 'Команды' } },
    { id: 'content', label: { uz: 'Kontent', en: 'Content', ru: 'Контент' } },
  ];

  return (
    <div className="flex flex-col gap-2.5" data-testid="island-widget-search">
      {/* Search Input + Shortcut Hint */}
      <div className="relative flex items-center">
        <Search
          className="w-4 h-4 text-white/60 absolute left-3.5 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            onChangeQuery(e.target.value);
            setSelectedIdx(0);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder={t(UI_COPY.search.placeholder, locale)}
          aria-label={t(UI_COPY.search.placeholder, locale)}
          data-testid="island-search-input"
          className="w-full min-h-[42px] pl-10 pr-20 rounded-2xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-sky-400"
        />
        <div className="absolute right-2.5 flex items-center gap-1">
          {query ? (
            <button
              type="button"
              onClick={() => onChangeQuery('')}
              aria-label="Tozalash"
              className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] font-mono text-white/60">
              ⌘K
            </span>
          )}
        </div>
      </div>

      {/* Feature 1: Category Filter Chips + Live Result Counter */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1 flex-wrap">
          {filterTabs.map((tab) => {
            const active = filterKind === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilterKind(tab.id);
                  setSelectedIdx(0);
                }}
                data-testid={`search-filter-${tab.id}`}
                aria-pressed={active}
                className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'bg-white/8 hover:bg-white/14 text-white/75'
                }`}
              >
                {tab.label[locale]}
              </button>
            );
          })}
          <span
            data-testid="search-results-count"
            className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/10 text-[10.5px] font-semibold tabular-nums text-sky-200"
          >
            {unifiedEntries.length}
          </span>
        </div>

        {/* Feature 2: Recent Searches Strip + Clear */}
        {recentQueries.length > 0 && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <History className="w-3 h-3 text-white/45 shrink-0" aria-hidden="true" />
            {recentQueries.slice(0, 3).map((rq) => (
              <button
                key={rq}
                type="button"
                onClick={() => onChangeQuery(rq)}
                data-testid={`search-recent-${rq}`}
                className="px-2 py-0.5 rounded-full bg-white/8 hover:bg-white/16 text-[10.5px] text-white/75 whitespace-nowrap cursor-pointer"
              >
                {rq}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setRecentQueries([]);
                try {
                  localStorage.removeItem(RECENT_SEARCHES_KEY);
                } catch {
                  // ignore
                }
              }}
              data-testid="search-clear-recent"
              aria-label={t({ uz: 'Tarixni tozalash', en: 'Clear recent', ru: 'Очистить' }, locale)}
              className="px-1.5 py-0.5 rounded-full bg-white/6 hover:bg-rose-500/20 text-[10px] text-white/55 hover:text-rose-200 cursor-pointer transition-colors"
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* Feature 3: Categorized Quick Hub Jump Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {QUICK_JUMP_SECTIONS.map((secId) => (
          <button
            key={secId}
            type="button"
            onClick={() => onSelectSection(secId)}
            data-testid={`search-chip-${secId}`}
            className="inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full bg-sky-500/16 hover:bg-sky-500/28 border border-sky-400/22 text-[11px] font-medium text-sky-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <span>{t(SECTION_LABELS[secId], locale)}</span>
            <ArrowUpRight className="w-3 h-3 opacity-80" aria-hidden="true" />
          </button>
        ))}
      </div>

      {/* Feature 4: Smart Topic Suggestions */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <span className="text-[10px] uppercase tracking-wider text-white/45 shrink-0">
          {t({ uz: 'Tavsiya:', en: 'Suggest:', ru: 'Темы:' }, locale)}
        </span>
        {(['2027', 'Pomodoro', 'IELTS', 'Weather', '5G'] as const).map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => {
              onChangeQuery(tag);
              setSelectedIdx(0);
            }}
            data-testid={`search-suggest-${tag}`}
            className="min-h-[24px] px-2.5 rounded-full bg-white/7 hover:bg-white/15 border border-white/10 text-[10.5px] font-medium text-white/80 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            #{tag}
          </button>
        ))}
      </div>

      {/* Feature 5: Results with Keyboard Selection Highlight */}
      {unifiedEntries.length === 0 ? (
        <p className="text-xs text-white/60 text-center py-2">
          {t(UI_COPY.search.noResults, locale)}
        </p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[144px] overflow-y-auto">
          {unifiedEntries.map((item, idx) => {
            const isHighlighted = idx === boundedIdx;
            return (
              <li key={item.key}>
                <button
                  type="button"
                  data-testid={`search-result-${item.id}`}
                  onClick={item.onPick}
                  className={`w-full flex items-center justify-between gap-2 min-h-[42px] px-3 rounded-xl text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    isHighlighted
                      ? 'bg-white/18 border border-sky-300/35'
                      : 'bg-white/8 hover:bg-white/14 border border-transparent'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white truncate">
                    {item.kind === 'command' && <Command className="w-3 h-3 text-amber-300 shrink-0" aria-hidden="true" />}
                    {item.kind === 'content' && <Sparkles className="w-3 h-3 text-sky-300 shrink-0" aria-hidden="true" />}
                    {item.kind === 'tool' && <Clock className="w-3 h-3 text-emerald-300 shrink-0" aria-hidden="true" />}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10.5px] text-white/60 whitespace-nowrap shrink-0">
                    <span>{item.sub}</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
