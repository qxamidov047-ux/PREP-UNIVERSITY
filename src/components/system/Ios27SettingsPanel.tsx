import {
  Check,
  Database,
  Download,
  Globe,
  HardDrive,
  Keyboard,
  KeyRound,
  Languages,
  Lock,
  RotateCcw,
  Save,
  Search,
  Settings as SettingsIcon,
  ShieldAlert,
  Sliders,
  Snowflake,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  UserCheck,
  Wind,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { STUDY_LANGUAGE_TRACKS, type StudyLanguageCode } from '../../utils/communityExperienceEngine';
import { CEFR_LEVELS, type CefrLevel } from '../../utils/cefrMockEngine';
import {
  DEFAULT_ECOSYSTEM_TARGETS,
  ECOSYSTEM_TARGETS_KEY,
  type EcosystemTargets,
} from '../../utils/ecosystemProgressEngine';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import {
  DEFAULT_IOS27_SETTINGS,
  IOS27_CUSTOM_PRESET_STORAGE_KEY,
  KEYBOARD_SHORTCUT_ITEMS,
  SETTINGS_30_CATALOG,
  applyFocusPreset,
  filterSettingsCatalog,
  getLanguageScriptPreview,
  summarizeStorageEntries,
  validateSettingsImportJson,
  type ExamTrackName,
  type Ios27SettingsState,
  type SettingsBackupPayload,
  type SpringMotionCurve,
  type StatusBarStylePreset,
  type ThemeModePreference,
} from '../../utils/iosSettingsEngine';
import type { IntegrationConfig } from '../../utils/learningHubEngine';
import type { PasscodeModalMode } from '../../utils/passcode';
import type { AboutProfile } from '../../utils/portfolioEngine';
import {
  ACCENT_PALETTES,
  getAccentPalette,
  type AccentColorId,
  type GlassClarity,
  type GlassTheme,
  type WallpaperId,
} from '../../utils/sections';
import { WIND_PRESETS, type WindStrength } from '../../utils/snowPhysics';
import type { XpWorkspaceSummary } from '../../utils/xpEngine';

interface Ios27SettingsPanelProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  theme: GlassTheme;
  onToggleTheme: () => void;
  glassClarity: GlassClarity;
  onToggleGlassClarity: () => void;
  wallpaperId: WallpaperId;
  onChangeWallpaper: (id: WallpaperId) => void;
  accentColor: AccentColorId;
  onChangeAccentColor: (id: AccentColorId) => void;
  isHapticSoundOn: boolean;
  onToggleHapticSound: () => void;
  snowEnabled?: boolean;
  onToggleSnow?: () => void;
  windStrength?: WindStrength;
  onChangeWindStrength?: (strength: WindStrength) => void;
  hasPasscode: boolean;
  onOpenPasscodeModal: (mode: PasscodeModalMode) => void;
  ios27Settings: Ios27SettingsState;
  onUpdateIos27Settings: (
    next: Ios27SettingsState | ((prev: Ios27SettingsState) => Ios27SettingsState),
  ) => void;
  xpSummary: XpWorkspaceSummary;
  integrations: readonly IntegrationConfig[];
  aboutProfile: AboutProfile;
  onNotifyBanner?: (message: string) => void;
}

interface UndoSnapshot {
  label: string;
  settings: Ios27SettingsState;
  removedStorage?: Record<string, string>;
}

function readAllStorageMap(): Record<string, string> {
  const map: Record<string, string> = {};
  if (typeof window === 'undefined') return map;
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k) {
        map[k] = localStorage.getItem(k) ?? '';
      }
    }
  } catch {
    // ignore
  }
  return map;
}

function loadEcosystemTargets(): EcosystemTargets {
  try {
    const raw = localStorage.getItem(ECOSYSTEM_TARGETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EcosystemTargets>;
      return { ...DEFAULT_ECOSYSTEM_TARGETS, ...parsed };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_ECOSYSTEM_TARGETS };
}

export function Ios27SettingsPanel({
  locale,
  onChangeLocale,
  theme,
  onToggleTheme,
  glassClarity,
  onToggleGlassClarity,
  wallpaperId,
  onChangeWallpaper,
  accentColor,
  onChangeAccentColor,
  isHapticSoundOn,
  onToggleHapticSound,
  snowEnabled = true,
  onToggleSnow,
  windStrength = 'breeze',
  onChangeWindStrength,
  hasPasscode,
  onOpenPasscodeModal,
  ios27Settings,
  onUpdateIos27Settings,
  xpSummary,
  integrations,
  aboutProfile,
  onNotifyBanner,
}: Ios27SettingsPanelProps) {
  const palette = getAccentPalette(accentColor);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5 | 6>('all');
  const [targets, setTargets] = useState<EcosystemTargets>(loadEcosystemTargets);
  const [customPresetSaved, setCustomPresetSaved] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(IOS27_CUSTOM_PRESET_STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const [storageRefreshTick, setStorageRefreshTick] = useState(0);
  const [selectedCacheKeys, setSelectedCacheKeys] = useState<string[]>([]);
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);
  const [importJsonText, setImportJsonText] = useState('');
  const [showImportArea, setShowImportArea] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setStorageRefreshTick((t) => t + 1), 150);
    return () => window.clearTimeout(id);
  }, []);

  const matchedIds = useMemo(() => {
    const matches = filterSettingsCatalog(searchQuery);
    return new Set(matches.map((m) => m.id));
  }, [searchQuery]);

  const showItem = (id: string, groupIdx: 1 | 2 | 3 | 4 | 5 | 6) => {
    if (groupFilter !== 'all' && groupFilter !== groupIdx) return false;
    if (!searchQuery.trim()) return true;
    return matchedIds.has(id);
  };

  const showGroup = (groupIdx: 1 | 2 | 3 | 4 | 5 | 6) => {
    if (groupFilter !== 'all' && groupFilter !== groupIdx) return false;
    if (!searchQuery.trim()) return true;
    return SETTINGS_30_CATALOG.some((item) => item.groupIndex === groupIdx && matchedIds.has(item.id));
  };

  const matchedCount = useMemo(() => {
    if (!searchQuery.trim() && groupFilter === 'all') return SETTINGS_30_CATALOG.length;
    return SETTINGS_30_CATALOG.filter(
      (item) =>
        (groupFilter === 'all' || item.groupIndex === groupFilter) && matchedIds.has(item.id),
    ).length;
  }, [searchQuery, groupFilter, matchedIds]);

  const scriptPreview = useMemo(
    () =>
      getLanguageScriptPreview(ios27Settings.previewLanguageCode, {
        arabicRtlBehavior: ios27Settings.arabicRtlBehavior,
        showPinyin: ios27Settings.showChinesePinyin,
      }),
    [
      ios27Settings.previewLanguageCode,
      ios27Settings.arabicRtlBehavior,
      ios27Settings.showChinesePinyin,
    ],
  );

  const storageStats = useMemo(() => {
    void storageRefreshTick;
    return summarizeStorageEntries(readAllStorageMap());
  }, [storageRefreshTick, ios27Settings]);

  const connectedIntegrationsCount = useMemo(
    () => integrations.filter((i) => i.connected).length,
    [integrations],
  );

  const notify = (text: string, kind: 'ok' | 'err' = 'ok') => {
    setFeedbackMsg({ kind, text });
    if (kind === 'ok') {
      onNotifyBanner?.(text);
    }
  };

  const updateTargetField = <K extends keyof EcosystemTargets>(key: K, value: EcosystemTargets[K]) => {
    setTargets((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(ECOSYSTEM_TARGETS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSaveCustomPreset = () => {
    try {
      const payload: Ios27SettingsState = { ...ios27Settings, activePreset: 'custom' };
      localStorage.setItem(IOS27_CUSTOM_PRESET_STORAGE_KEY, JSON.stringify(payload));
      setCustomPresetSaved(true);
      onUpdateIos27Settings(payload);
      notify('Custom preset saqlandi.');
    } catch {
      notify('Custom preset saqlab bo‘lmadi.', 'err');
    }
  };

  const handleApplyCustomPreset = () => {
    try {
      const raw = localStorage.getItem(IOS27_CUSTOM_PRESET_STORAGE_KEY);
      if (!raw) {
        notify('Saqlangan custom preset topilmadi.', 'err');
        return;
      }
      const res = validateSettingsImportJson(raw);
      if (!res.ok) {
        notify(res.error, 'err');
        return;
      }
      setUndoSnapshot({ label: 'Custom preset qo‘llash', settings: ios27Settings });
      onUpdateIos27Settings({ ...res.settings, activePreset: 'custom' });
      notify('Custom preset qo‘llandi.');
    } catch {
      notify('Custom preset yuklanmadi.', 'err');
    }
  };

  const handleResetDefaults = () => {
    setUndoSnapshot({ label: 'Standart sozlamalarga tiklash', settings: ios27Settings });
    onUpdateIos27Settings({ ...DEFAULT_IOS27_SETTINGS });
    onChangeLocale('uz');
    notify('Barcha sozlamalar standart holatga tiklandi. Bekor qilish uchun Undo bosing.');
  };

  const handleCleanSelectedCaches = () => {
    if (selectedCacheKeys.length === 0) return;
    const removedStorage: Record<string, string> = {};
    for (const key of selectedCacheKeys) {
      try {
        const val = localStorage.getItem(key);
        if (val !== null) {
          removedStorage[key] = val;
          localStorage.removeItem(key);
        }
      } catch {
        // ignore
      }
    }
    setUndoSnapshot({
      label: `${selectedCacheKeys.length} ta kesh kaliti tozalandi`,
      settings: ios27Settings,
      removedStorage,
    });
    setSelectedCacheKeys([]);
    setStorageRefreshTick((t) => t + 1);
    notify(`${Object.keys(removedStorage).length} ta kesh kaliti tozalandi. Undo mavjud.`);
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    if (undoSnapshot.removedStorage) {
      for (const [key, val] of Object.entries(undoSnapshot.removedStorage)) {
        try {
          localStorage.setItem(key, val);
        } catch {
          // ignore
        }
      }
      setStorageRefreshTick((t) => t + 1);
    }
    onUpdateIos27Settings(undoSnapshot.settings);
    const label = undoSnapshot.label;
    setUndoSnapshot(null);
    notify(`Bekor qilindi: ${label}`);
  };

  const handleExportSettingsJson = () => {
    const payload: SettingsBackupPayload = {
      schemaVersion: 1,
      app: 'ios27-settings',
      exportedAt: new Date().toISOString(),
      settings: ios27Settings,
      targets,
    };
    const json = JSON.stringify(payload, null, 2);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ios27-settings-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('Settings JSON eksport qilindi.');
    } catch {
      setImportJsonText(json);
      setShowImportArea(true);
      notify('Eksport JSON matn ko‘rinishida tayyorlandi.');
    }
  };

  const handleImportSettingsJson = (raw: string) => {
    const res = validateSettingsImportJson(raw);
    if (!res.ok) {
      notify(res.error, 'err');
      return;
    }
    setUndoSnapshot({ label: 'Settings JSON import', settings: ios27Settings });
    onUpdateIos27Settings(res.settings);
    onChangeLocale(res.settings.secondaryLanguage);
    setImportJsonText('');
    setShowImportArea(false);
    notify('Settings JSON muvaffaqiyatli import qilindi!');
  };

  const isCompactHeader = ios27Settings.headerTitleScale === 'compact';

  return (
    <div data-testid="section-settings-content" className="animate-glass-in flex flex-col gap-4">
      {/* Header + Live Title Scale + Quick Counts */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/12 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`inline-flex items-center justify-center w-9 h-9 rounded-2xl ${palette.softBgClass} shrink-0`}>
            <SettingsIcon className={`w-5 h-5 ${palette.textAccentClass}`} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1
                data-testid="settings-main-title"
                className={`${isCompactHeader ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'} font-semibold tracking-tight text-slate-900 dark:text-white transition-all`}
              >
                Settings
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-400/25">
                Prepare to University 2027-2035
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
              Prepare to University 2027-2035 · 7-Language RTL, Exam Guard & Storage Diagnostics · 30 ta nazorat
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/70 dark:bg-slate-900/60 border border-slate-900/10 dark:border-white/14 text-slate-800 dark:text-slate-100 tabular-nums">
            {matchedCount}/30
          </span>
          {undoSnapshot && (
            <button
              type="button"
              onClick={handleUndo}
              data-testid="settings-undo-btn"
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 dark:text-amber-200 border border-amber-400/35 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Undo</span>
            </button>
          )}
        </div>
      </div>

      {/* Instant Settings Search + Group Filter Bar */}
      <div className="flex flex-col gap-2.5 rounded-[22px] bg-white/65 dark:bg-slate-900/55 border border-white/70 dark:border-white/14 p-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="30 ta sozlama ichidan qidirish (masalan: blur, pinyin, RTL, backup, exam)... [/]"
              data-testid="settings-search-input"
              className="w-full min-h-[42px] pl-10 pr-9 rounded-full bg-white/85 dark:bg-slate-950/60 border border-slate-900/12 dark:border-white/16 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Qidiruvni tozalash"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {([
              { id: 'all', label: 'Hammasi' },
              { id: 1, label: '1. Glass' },
              { id: 2, label: '2. Chrome' },
              { id: 3, label: '3. 7-Til' },
              { id: 4, label: '4. Profil' },
              { id: 5, label: '5. Preset' },
              { id: 6, label: '6. Xotira' },
            ] as const).map((tab) => (
              <button
                key={String(tab.id)}
                type="button"
                onClick={() => setGroupFilter(tab.id)}
                className={`min-h-[34px] px-2.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  groupFilter === tab.id
                    ? palette.solidBgClass
                    : 'bg-slate-900/6 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-900/12 dark:hover:bg-white/16'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {feedbackMsg && (
          <div
            data-testid="settings-feedback-banner"
            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium ${
              feedbackMsg.kind === 'err'
                ? 'bg-rose-500/15 text-rose-800 dark:text-rose-200 border border-rose-400/30'
                : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-400/30'
            }`}
          >
            <span>{feedbackMsg.text}</span>
            <button
              type="button"
              onClick={() => setFeedbackMsg(null)}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {matchedCount === 0 && (
        <div className="rounded-[20px] bg-white/60 dark:bg-slate-900/55 border border-white/65 dark:border-white/14 p-6 text-center text-sm text-slate-600 dark:text-slate-300">
          “{searchQuery}” bo‘yicha sozlama topilmadi.
        </div>
      )}

      {/* GROUP 1: iOS 27 Liquid Glass & Motion (5) */}
      {showGroup(1) && (
        <section
          data-testid="settings-group-1"
          className="rounded-[22px] bg-white/62 dark:bg-slate-900/52 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2">
            <Sparkles className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              1. Prepare to University 2027-2035 & Motion
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {showItem('glass-blur', 1) && (
              <div className="rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <span>Glass Blur Intensity</span>
                  <span data-testid="settings-blur-value" className={`${palette.textAccentClass} tabular-nums`}>
                    {ios27Settings.glassBlurPx}px
                  </span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={48}
                  step={2}
                  value={ios27Settings.glassBlurPx}
                  data-testid="settings-blur-slider"
                  onChange={(e) =>
                    onUpdateIos27Settings((prev) => ({
                      ...prev,
                      glassBlurPx: Number(e.target.value),
                      activePreset: 'custom',
                    }))
                  }
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>
            )}

            {showItem('specular-strength', 1) && (
              <div className="rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <span>Specular Highlight Strength</span>
                  <span className={`${palette.textAccentClass} tabular-nums`}>
                    {ios27Settings.specularStrength}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={2}
                  value={ios27Settings.specularStrength}
                  data-testid="settings-specular-slider"
                  onChange={(e) =>
                    onUpdateIos27Settings((prev) => ({
                      ...prev,
                      specularStrength: Number(e.target.value),
                      activePreset: 'custom',
                    }))
                  }
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>
            )}

            {showItem('pointer-reflex', 1) && (
              <button
                type="button"
                data-testid="settings-pointer-reflex-btn"
                onClick={() =>
                  onUpdateIos27Settings((prev) => ({
                    ...prev,
                    pointerGlassReflex: !prev.pointerGlassReflex,
                  }))
                }
                className="flex items-center justify-between min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <span>Pointer-Reactive Glass Reflex</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ios27Settings.pointerGlassReflex ? palette.solidBgClass : 'bg-slate-900/10 dark:bg-white/12 text-slate-600 dark:text-slate-300'}`}>
                  {ios27Settings.pointerGlassReflex ? 'On' : 'Off'}
                </span>
              </button>
            )}

            {showItem('spring-curve', 1) && (
              <div className="flex items-center justify-between gap-2 min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  Spring Motion Curve
                </span>
                <div className="flex items-center gap-1">
                  {(['snappy', 'fluid', 'calm'] as const satisfies readonly SpringMotionCurve[]).map(
                    (curve) => (
                      <button
                        key={curve}
                        type="button"
                        onClick={() =>
                          onUpdateIos27Settings((prev) => ({
                            ...prev,
                            springMotionCurve: curve,
                          }))
                        }
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                          ios27Settings.springMotionCurve === curve
                            ? palette.solidBgClass
                            : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {curve}
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}

            {showItem('theme-mode', 1) && (
              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Theme Mode:
                  </span>
                  {(['system', 'light', 'dark'] as const satisfies readonly ThemeModePreference[]).map(
                    (mode) => (
                      <button
                        key={mode}
                        type="button"
                        data-testid={`settings-theme-${mode}`}
                        onClick={() =>
                          onUpdateIos27Settings((prev) => ({ ...prev, themeMode: mode }))
                        }
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                          ios27Settings.themeMode === mode
                            ? palette.solidBgClass
                            : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {mode}
                      </button>
                    ),
                  )}
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    {t(UI_COPY.settings.appearance, locale)}:{' '}
                    {theme === 'dark' ? t(UI_COPY.settings.dark, locale) : t(UI_COPY.settings.light, locale)}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleGlassClarity}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    {t(UI_COPY.settings.glassStyle, locale)}:{' '}
                    {glassClarity === 'clear'
                      ? t(UI_COPY.settings.clear, locale)
                      : t(UI_COPY.settings.tinted, locale)}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['classic', 'aurora', 'amethyst'] as const).map((wp) => (
                    <button
                      key={wp}
                      type="button"
                      onClick={() => onChangeWallpaper(wp)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer ${
                        wallpaperId === wp
                          ? palette.solidBgClass
                          : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-white'
                      }`}
                    >
                      {t(UI_COPY.appearance.wallpapers[wp], locale)}
                    </button>
                  ))}
                  {(['sky', 'violet', 'emerald', 'amber'] as const).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChangeAccentColor(id)}
                      aria-label={id}
                      className={`w-5 h-5 rounded-full cursor-pointer ${
                        ACCENT_PALETTES[id].swatchClass
                      } ${accentColor === id ? 'ring-2 ring-slate-900 dark:ring-white ring-offset-2' : 'opacity-75'}`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* GROUP 2: Status Bar & iOS 27 Chrome (5) */}
      {showGroup(2) && (
        <section
          data-testid="settings-group-2"
          className="rounded-[22px] bg-white/62 dark:bg-slate-900/52 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2">
            <Sliders className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              2. Status Bar & Prepare to University 2027-2035 Chrome
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {showItem('live-status-bar', 2) && (
              <button
                type="button"
                data-testid="settings-statusbar-toggle"
                onClick={() =>
                  onUpdateIos27Settings((prev) => ({
                    ...prev,
                    showLiveStatusBar: !prev.showLiveStatusBar,
                  }))
                }
                className="flex items-center justify-between min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <span>Live Status Bar</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ios27Settings.showLiveStatusBar ? palette.solidBgClass : 'bg-slate-900/10 dark:bg-white/12 text-slate-600 dark:text-slate-300'}`}>
                  {ios27Settings.showLiveStatusBar ? 'Visible' : 'Hidden'}
                </span>
              </button>
            )}

            {showItem('status-xp-pill', 2) && (
              <button
                type="button"
                data-testid="settings-status-xp-toggle"
                onClick={() =>
                  onUpdateIos27Settings((prev) => ({
                    ...prev,
                    showStatusBarXpPill: !prev.showStatusBarXpPill,
                  }))
                }
                className="flex items-center justify-between min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <span>Live XP+ & Streak Pill</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ios27Settings.showStatusBarXpPill ? palette.solidBgClass : 'bg-slate-900/10 dark:bg-white/12 text-slate-600 dark:text-slate-300'}`}>
                  {ios27Settings.showStatusBarXpPill ? 'Shown' : 'Hidden'}
                </span>
              </button>
            )}

            {showItem('status-bar-style', 2) && (
              <div className="flex items-center justify-between gap-2 min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  Status Bar Time / Signal
                </span>
                <select
                  aria-label="Status Bar Style"
                  value={ios27Settings.statusBarStyle}
                  onChange={(e) =>
                    onUpdateIos27Settings((prev) => ({
                      ...prev,
                      statusBarStyle: e.target.value as StatusBarStylePreset,
                    }))
                  }
                  className="min-h-[34px] px-2.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold cursor-pointer"
                >
                  <option className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" value="24h-5g">
                    24h + 5G
                  </option>
                  <option className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" value="12h-minimal">
                    12h + Minimal
                  </option>
                  <option className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" value="full-telemetry">
                    Full Telemetry
                  </option>
                </select>
              </div>
            )}

            {showItem('title-scale', 2) && (
              <div className="flex items-center justify-between gap-2 min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  Header Title Scale
                </span>
                <div className="flex items-center gap-1">
                  {(['compact', 'large'] as const).map((scale) => (
                    <button
                      key={scale}
                      type="button"
                      data-testid={`settings-title-scale-${scale}`}
                      onClick={() =>
                        onUpdateIos27Settings((prev) => ({ ...prev, headerTitleScale: scale }))
                      }
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                        ios27Settings.headerTitleScale === scale
                          ? palette.solidBgClass
                          : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {scale}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showItem('haptic-feedback', 2) && (
              <button
                type="button"
                onClick={onToggleHapticSound}
                className="md:col-span-2 flex items-center justify-between min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <span>{t(UI_COPY.controlCenter.haptics, locale)}</span>
                <span className={palette.textAccentClass}>
                  {isHapticSoundOn
                    ? t(UI_COPY.settings.soundOn, locale)
                    : t(UI_COPY.settings.soundOff, locale)}
                </span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Preserved Snowfall & Lock Passcode Cards (shown when not filtered out by narrow search) */}
      {(groupFilter === 'all' || groupFilter === 2) && !searchQuery.trim() && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div
            data-testid="settings-snow-card"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white/60 dark:bg-slate-900/50 border border-white/65 dark:border-white/14 p-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`inline-flex items-center justify-center w-10 h-10 rounded-2xl shrink-0 ${
                  snowEnabled ? palette.softBgClass : 'bg-slate-900/8 dark:bg-white/10'
                }`}
              >
                <Snowflake
                  className={`w-4 h-4 ${snowEnabled ? palette.textAccentClass : 'text-slate-500'}`}
                  aria-hidden="true"
                />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Qor yog‘ishi va shamollar
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Ekran bo‘ylab qor parchalari va shamol oqimi effekti
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onToggleSnow && (
                <button
                  type="button"
                  data-testid="settings-snow-toggle-btn"
                  onClick={onToggleSnow}
                  className={`min-h-[36px] px-3 rounded-full text-xs font-semibold cursor-pointer ${
                    snowEnabled
                      ? palette.solidBgClass
                      : 'bg-slate-900/8 dark:bg-white/12 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {snowEnabled ? 'Yoqilgan' : 'O‘chirilgan'}
                </button>
              )}
              {snowEnabled && onChangeWindStrength && (
                <div className="flex flex-wrap items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 mr-0.5" aria-hidden="true" />
                  {(['calm', 'breeze', 'gusty', 'blizzard'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      data-testid={`settings-wind-${lvl}`}
                      onClick={() => onChangeWindStrength(lvl)}
                      className={`min-h-[32px] px-2.5 rounded-full text-xs font-medium cursor-pointer ${
                        windStrength === lvl
                          ? palette.solidBgClass
                          : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {WIND_PRESETS[lvl].labelUz}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div
            data-testid="settings-passcode-card"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white/60 dark:bg-slate-900/50 border border-white/65 dark:border-white/14 p-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`inline-flex items-center justify-center w-10 h-10 rounded-2xl shrink-0 ${
                  hasPasscode ? palette.softBgClass : 'bg-slate-900/8 dark:bg-white/10'
                }`}
              >
                {hasPasscode ? (
                  <Lock className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
                ) : (
                  <KeyRound className="w-4 h-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t(UI_COPY.passcode.title, locale)}
                  </p>
                  <span
                    data-testid="settings-passcode-status"
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      hasPasscode
                        ? `${palette.softBgClass} ${palette.textAccentClass}`
                        : 'bg-slate-900/8 dark:bg-white/12 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {hasPasscode
                      ? t(UI_COPY.passcode.enabled, locale)
                      : t(UI_COPY.passcode.disabled, locale)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {t(UI_COPY.passcode.subtitle, locale)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasPasscode ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenPasscodeModal('change')}
                    data-testid="settings-change-passcode-btn"
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${palette.solidBgClass}`}
                  >
                    {t(UI_COPY.passcode.changeBtn, locale)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPasscodeModal('remove')}
                    data-testid="settings-remove-passcode-btn"
                    className="min-h-[38px] px-3.5 rounded-full text-xs font-semibold bg-rose-500/12 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/25 cursor-pointer transition-colors"
                  >
                    {t(UI_COPY.passcode.removeBtn, locale)}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenPasscodeModal('set')}
                  data-testid="settings-set-passcode-btn"
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer transition-colors ${palette.solidBgClass}`}
                >
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t(UI_COPY.passcode.setBtn, locale)}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GROUP 3: 7-Language (EN, ZH, RU, SA, FR, UZ, TR), RTL & Pinyin (5) */}
      {showGroup(3) && (
        <section
          data-testid="settings-group-3"
          className="rounded-[22px] bg-white/62 dark:bg-slate-900/52 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2">
            <Languages className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              3. 7-Language, RTL & Pinyin
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {showItem('global-7lang', 3) && (
              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-sky-500" aria-hidden="true" />
                  Global 7-Language Track (Shortcuts 1–7)
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {STUDY_LANGUAGE_TRACKS.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      data-testid={`settings-lang-${lang.code}`}
                      onClick={() =>
                        onUpdateIos27Settings((prev) => ({
                          ...prev,
                          studyLanguage: lang.code,
                          previewLanguageCode: lang.code,
                        }))
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                        ios27Settings.studyLanguage === lang.code
                          ? palette.solidBgClass
                          : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showItem('arabic-rtl', 3) && (
              <div className="flex items-center justify-between gap-2 min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  Arabic RTL Behavior
                </span>
                <select
                  aria-label="Arabic RTL Behavior"
                  value={ios27Settings.arabicRtlBehavior}
                  onChange={(e) =>
                    onUpdateIos27Settings((prev) => ({
                      ...prev,
                      arabicRtlBehavior: e.target.value as Ios27SettingsState['arabicRtlBehavior'],
                    }))
                  }
                  className="min-h-[34px] px-2.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold cursor-pointer"
                >
                  <option className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" value="auto">
                    Auto (SA = RTL)
                  </option>
                  <option className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" value="force-rtl">
                    Force RTL
                  </option>
                  <option className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" value="force-ltr">
                    Force LTR
                  </option>
                </select>
              </div>
            )}

            {showItem('chinese-pinyin', 3) && (
              <button
                type="button"
                data-testid="settings-pinyin-toggle"
                onClick={() =>
                  onUpdateIos27Settings((prev) => ({
                    ...prev,
                    showChinesePinyin: !prev.showChinesePinyin,
                  }))
                }
                className="flex items-center justify-between min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <span>Chinese Pinyin Display (ZH)</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ios27Settings.showChinesePinyin ? palette.solidBgClass : 'bg-slate-900/10 dark:bg-white/12 text-slate-600 dark:text-slate-300'}`}>
                  {ios27Settings.showChinesePinyin ? 'Shown' : 'Hidden'}
                </span>
              </button>
            )}

            {showItem('secondary-lang', 3) && (
              <div className="md:col-span-2 flex items-center justify-between min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 text-sm font-medium text-slate-900 dark:text-slate-100">
                <span>Secondary Explanation Language ({t(UI_COPY.settings.language, locale)})</span>
                <div className="flex gap-1">
                  {(['uz', 'en', 'ru'] as const).map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        onChangeLocale(loc);
                        onUpdateIos27Settings((prev) => ({ ...prev, secondaryLanguage: loc }));
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-semibold uppercase cursor-pointer ${
                        locale === loc
                          ? palette.solidBgClass
                          : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showItem('script-preview', 3) && (
              <div
                data-testid="settings-script-preview"
                dir={scriptPreview.dir}
                className="md:col-span-2 rounded-2xl bg-white/75 dark:bg-slate-950/55 border border-sky-400/25 p-4 flex flex-col gap-2"
              >
                <div dir="ltr" className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Live 7-Language Script Preview · dir=&quot;{scriptPreview.dir}&quot;
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {STUDY_LANGUAGE_TRACKS.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        data-testid={`settings-preview-lang-${l.code}`}
                        onClick={() =>
                          onUpdateIos27Settings((prev) => ({
                            ...prev,
                            previewLanguageCode: l.code as StudyLanguageCode,
                          }))
                        }
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                          ios27Settings.previewLanguageCode === l.code
                            ? palette.solidBgClass
                            : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {l.code}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                  {scriptPreview.flag} {scriptPreview.sampleHeadline}
                </p>
                {scriptPreview.pinyinLine && (
                  <p data-testid="settings-preview-pinyin" className="text-xs font-medium text-sky-700 dark:text-sky-300">
                    Pinyin: {scriptPreview.pinyinLine}
                  </p>
                )}
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {scriptPreview.labelUz} · {scriptPreview.examHint}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* GROUP 4: Profile, Goals & Exam Defaults (5) */}
      {showGroup(4) && (
        <section
          data-testid="settings-group-4"
          className="rounded-[22px] bg-white/62 dark:bg-slate-900/52 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2">
            <UserCheck className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              4. Profile, Goals & Exam Defaults
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {showItem('learner-profile', 4) && (
              <div className="md:col-span-2 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Learner Name</span>
                  <input
                    type="text"
                    value={ios27Settings.learnerName}
                    onChange={(e) =>
                      onUpdateIos27Settings((prev) => ({ ...prev, learnerName: e.target.value }))
                    }
                    className="min-h-[38px] px-3 rounded-xl bg-white/90 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Handle (@username)</span>
                  <input
                    type="text"
                    value={ios27Settings.learnerHandle}
                    onChange={(e) =>
                      onUpdateIos27Settings((prev) => ({ ...prev, learnerHandle: e.target.value }))
                    }
                    className="min-h-[38px] px-3 rounded-xl bg-white/90 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Avatar Initials</span>
                  <input
                    type="text"
                    maxLength={3}
                    value={ios27Settings.learnerInitials}
                    onChange={(e) =>
                      onUpdateIos27Settings((prev) => ({
                        ...prev,
                        learnerInitials: e.target.value.toUpperCase(),
                      }))
                    }
                    className="min-h-[38px] px-3 rounded-xl bg-white/90 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold uppercase"
                  />
                </label>
              </div>
            )}

            {showItem('primary-track', 4) && (
              <div className="flex items-center justify-between gap-2 min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  Primary Exam Track
                </span>
                <select
                  aria-label="Primary Exam Track"
                  value={ios27Settings.primaryTrack}
                  onChange={(e) =>
                    onUpdateIos27Settings((prev) => ({
                      ...prev,
                      primaryTrack: e.target.value as ExamTrackName,
                    }))
                  }
                  className="min-h-[34px] px-2.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold cursor-pointer"
                >
                  {(['IELTS', 'SAT', 'CEFR', 'AP', 'Math', 'Science'] as const).map((tr) => (
                    <option key={tr} value={tr} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      {tr}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {showItem('default-mode', 4) && (
              <div className="flex items-center justify-between gap-2 min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  Default Study Mode
                </span>
                <div className="flex gap-1">
                  {(['practice', 'exam'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() =>
                        onUpdateIos27Settings((prev) => ({ ...prev, defaultStudyMode: m }))
                      }
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                        ios27Settings.defaultStudyMode === m
                          ? palette.solidBgClass
                          : 'bg-slate-900/8 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showItem('target-score', 4) && (
              <div className="md:col-span-2 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  <span>IELTS Target</span>
                  <input
                    type="number"
                    min={5}
                    max={9}
                    step={0.5}
                    value={targets.ieltsBand}
                    onChange={(e) => updateTargetField('ieltsBand', Number(e.target.value) || 7.5)}
                    className="min-h-[34px] px-2.5 rounded-xl bg-white/90 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  <span>SAT Target</span>
                  <input
                    type="number"
                    min={800}
                    max={1600}
                    step={20}
                    value={targets.satScore}
                    onChange={(e) => updateTargetField('satScore', Number(e.target.value) || 1500)}
                    className="min-h-[34px] px-2.5 rounded-xl bg-white/90 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  <span>CEFR Target</span>
                  <select
                    value={targets.cefrLevel}
                    onChange={(e) => updateTargetField('cefrLevel', e.target.value as CefrLevel)}
                    className="min-h-[34px] px-2 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold cursor-pointer"
                  >
                    {CEFR_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                        {lvl}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  <span>AP Target</span>
                  <select
                    value={targets.apScore}
                    onChange={(e) => updateTargetField('apScore', Number(e.target.value) as 3 | 4 | 5)}
                    className="min-h-[34px] px-2 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold cursor-pointer"
                  >
                    {[3, 4, 5].map((s) => (
                      <option key={s} value={s} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                        Score {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  <span>Math %</span>
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={targets.mathPercent}
                    onChange={(e) => updateTargetField('mathPercent', Number(e.target.value) || 90)}
                    className="min-h-[34px] px-2.5 rounded-xl bg-white/90 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  <span>Science %</span>
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={targets.sciencePercent}
                    onChange={(e) => updateTargetField('sciencePercent', Number(e.target.value) || 90)}
                    className="min-h-[34px] px-2.5 rounded-xl bg-white/90 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 text-xs font-semibold tabular-nums"
                  />
                </label>
              </div>
            )}

            {showItem('exam-guard', 4) && (
              <button
                type="button"
                onClick={() =>
                  onUpdateIos27Settings((prev) => ({
                    ...prev,
                    examGuardAlerts: !prev.examGuardAlerts,
                  }))
                }
                className="md:col-span-2 flex items-center justify-between min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-500" aria-hidden="true" />
                  Exam Guard & Timer Alerts
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ios27Settings.examGuardAlerts ? palette.solidBgClass : 'bg-slate-900/10 dark:bg-white/12 text-slate-600 dark:text-slate-300'}`}>
                  {ios27Settings.examGuardAlerts ? 'Enabled' : 'Muted'}
                </span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* GROUP 5: Search, Presets & Shortcuts (5) */}
      {showGroup(5) && (
        <section
          data-testid="settings-group-5"
          className="rounded-[22px] bg-white/62 dark:bg-slate-900/52 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3"
        >
          <div className="flex items-center gap-2">
            <Keyboard className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              5. Search, Presets & Shortcuts
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {showItem('focus-presets', 5) && (
              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  One-Click Focus Presets
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {([
                    { id: 'balanced-glass', label: 'Balanced Glass' },
                    { id: 'exam-guard', label: 'Exam Guard' },
                    { id: 'low-motion-saver', label: 'Low-Motion Saver' },
                  ] as const).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`settings-preset-${preset.id}`}
                      onClick={() => {
                        setUndoSnapshot({ label: `${preset.label} preseti`, settings: ios27Settings });
                        onUpdateIos27Settings((prev) => applyFocusPreset(prev, preset.id));
                        notify(`${preset.label} preseti faollashtirildi.`);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                        ios27Settings.activePreset === preset.id
                          ? palette.solidBgClass
                          : 'bg-slate-900/8 dark:bg-white/10 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showItem('custom-preset', 5) && (
              <div className="flex flex-wrap items-center justify-between gap-2 min-h-[48px] px-4 py-2 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  Custom Preset
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSaveCustomPreset}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                  >
                    <Save className="w-3 h-3" aria-hidden="true" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    disabled={!customPresetSaved}
                    onClick={handleApplyCustomPreset}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/10 dark:bg-white/12 text-slate-800 dark:text-slate-100 disabled:opacity-45 cursor-pointer"
                  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>Apply</span>
                  </button>
                </div>
              </div>
            )}

            {showItem('reset-defaults', 5) && (
              <div className="flex items-center justify-between gap-2 min-h-[48px] px-4 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  Reset Settings to Defaults
                </span>
                <button
                  type="button"
                  data-testid="settings-reset-defaults-btn"
                  onClick={handleResetDefaults}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-200 border border-rose-500/25 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            )}

            {showItem('keyboard-shortcuts', 5) && (
              <div className="md:col-span-2 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Keyboard Shortcuts (/, Esc, 1–7)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateIos27Settings((prev) => ({
                        ...prev,
                        keyboardShortcutsEnabled: !prev.keyboardShortcutsEnabled,
                      }))
                    }
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer ${
                      ios27Settings.keyboardShortcutsEnabled
                        ? palette.solidBgClass
                        : 'bg-slate-900/10 dark:bg-white/12 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {ios27Settings.keyboardShortcutsEnabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {KEYBOARD_SHORTCUT_ITEMS.map((item) => (
                    <div
                      key={item.keyLabel}
                      className="flex items-center gap-2 rounded-xl bg-white/80 dark:bg-slate-900/70 px-3 py-2 border border-slate-900/8 dark:border-white/10"
                    >
                      <kbd className="px-2 py-0.5 rounded-md bg-slate-900/10 dark:bg-white/15 text-[11px] font-bold text-slate-900 dark:text-white shrink-0">
                        {item.keyLabel}
                      </kbd>
                      <span className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                        {item.action}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* GROUP 6: Storage, Backup & Diagnostics (5) */}
      {showGroup(6) && (
        <section
          data-testid="settings-group-6"
          className="rounded-[22px] bg-white/62 dark:bg-slate-900/52 border border-white/65 dark:border-white/14 p-4 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <HardDrive className={`w-4 h-4 ${palette.textAccentClass}`} aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                6. Storage, Backup & Diagnostics
              </h2>
            </div>
            <span data-testid="settings-storage-total-kb" className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
              {storageStats.items.length} keys · {storageStats.totalKb} KB
            </span>
          </div>

          {(showItem('storage-breakdown', 6) || showItem('selective-cleanup', 6)) && (
            <div className="rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5 flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
                  localStorage Key Breakdown & Selective Cleanup
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={selectedCacheKeys.length === 0}
                    onClick={handleCleanSelectedCaches}
                    data-testid="settings-clean-cache-btn"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-200 border border-rose-500/25 disabled:opacity-40 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    <span>Clean ({selectedCacheKeys.length})</span>
                  </button>
                </div>
              </div>

              <div className="max-h-[180px] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
                {storageStats.items.map((stat) => {
                  const checked = selectedCacheKeys.includes(stat.key);
                  return (
                    <label
                      key={stat.key}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-900/8 dark:border-white/10 text-[11px] cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedCacheKeys((prev) =>
                              prev.includes(stat.key)
                                ? prev.filter((k) => k !== stat.key)
                                : [...prev, stat.key],
                            )
                          }
                          className="accent-sky-500 cursor-pointer"
                        />
                        <span className="truncate font-mono text-slate-800 dark:text-slate-200">
                          {stat.key}
                        </span>
                      </span>
                      <span className="shrink-0 tabular-nums font-semibold text-slate-600 dark:text-slate-400">
                        {stat.kb} KB
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {showItem('undo-cleanup', 6) && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  Undo Recent Cleanup / Changes
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {undoSnapshot
                    ? `Bekor qilish tayyor: ${undoSnapshot.label}`
                    : 'So‘nggi tozalash yoki preset o‘zgarishini 1 bosishda tiklash'}
                </p>
              </div>
              <button
                type="button"
                disabled={!undoSnapshot}
                onClick={handleUndo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 dark:text-amber-200 border border-amber-400/35 disabled:opacity-45 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Undo</span>
              </button>
            </div>
          )}

          {showItem('settings-json', 6) && (
            <div className="rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5 flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  Settings JSON Export & Import
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="settings-export-json-btn"
                    onClick={handleExportSettingsJson}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    type="button"
                    data-testid="settings-toggle-import-btn"
                    onClick={() => setShowImportArea((p) => !p)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-900/10 dark:bg-white/12 text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Import JSON</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      file.text().then((txt) => handleImportSettingsJson(txt));
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-900/10 dark:bg-white/12 text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    File...
                  </button>
                </div>
              </div>

              {showImportArea && (
                <div className="flex flex-col gap-2">
                  <textarea
                    rows={3}
                    value={importJsonText}
                    onChange={(e) => setImportJsonText(e.target.value)}
                    placeholder='{"app":"ios27-settings","settings":{...}}'
                    data-testid="settings-import-textarea"
                    className="w-full rounded-xl bg-white/90 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-900/12 dark:border-white/16 p-2.5 text-xs font-mono"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      data-testid="settings-apply-import-btn"
                      onClick={() => handleImportSettingsJson(importJsonText)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${palette.solidBgClass}`}
                    >
                      Apply Backup
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {showItem('sync-diagnostics', 6) && (
            <div
              data-testid="settings-diagnostics-card"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-2xl bg-white/65 dark:bg-slate-950/40 border border-slate-900/8 dark:border-white/10 p-3.5"
            >
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Total XP+</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                  {xpSummary.totalXp.toLocaleString()} XP
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Level & Multiplier</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                  Lv.{xpSummary.levelInfo.level} · {xpSummary.multiplier}x
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Integrations</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                  {connectedIntegrationsCount}/{integrations.length} active
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Profile Sync</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {aboutProfile.fullName}
                </span>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
