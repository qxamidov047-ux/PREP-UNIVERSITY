import { STUDY_LANGUAGE_TRACKS, type StudyLanguageCode } from './communityExperienceEngine';
import type { Locale } from './i18n';
import type { EcosystemTargets } from './ecosystemProgressEngine';
import type { GlassTheme } from './sections';

export type SpringMotionCurve = 'snappy' | 'fluid' | 'calm';
export type ThemeModePreference = 'system' | 'light' | 'dark';
export type StatusBarStylePreset = '24h-5g' | '12h-minimal' | 'full-telemetry';
export type HeaderTitleScale = 'compact' | 'large';
export type DefaultStudyMode = 'practice' | 'exam';
export type FocusPresetId = 'balanced-glass' | 'exam-guard' | 'low-motion-saver' | 'custom';
export type ExamTrackName = 'IELTS' | 'SAT' | 'CEFR' | 'AP' | 'Math' | 'Science';

export interface Ios27SettingsState {
  // Group 1: iOS 27 Liquid Glass & Motion (5)
  glassBlurPx: number; // 8..48
  specularStrength: number; // 0..100
  pointerGlassReflex: boolean;
  springMotionCurve: SpringMotionCurve;
  themeMode: ThemeModePreference;

  // Group 2: Status Bar & iOS 27 Chrome (5)
  showLiveStatusBar: boolean;
  statusBarStyle: StatusBarStylePreset;
  showStatusBarXpPill: boolean;
  headerTitleScale: HeaderTitleScale;
  hapticFeedback: boolean;

  // Group 3: 7-Language, RTL & Pinyin (5)
  studyLanguage: StudyLanguageCode;
  arabicRtlBehavior: 'auto' | 'force-rtl' | 'force-ltr';
  showChinesePinyin: boolean;
  secondaryLanguage: Locale;
  previewLanguageCode: StudyLanguageCode;

  // Group 4: Profile, Goals & Exam Defaults (5)
  learnerName: string;
  learnerHandle: string;
  learnerInitials: string;
  primaryTrack: ExamTrackName;
  defaultStudyMode: DefaultStudyMode;
  examGuardAlerts: boolean;

  // Group 5: Presets & Shortcuts (search/reset handled in UI/helpers)
  activePreset: FocusPresetId;
  keyboardShortcutsEnabled: boolean;
}

export interface SettingCatalogMeta {
  id: string;
  groupIndex: 1 | 2 | 3 | 4 | 5 | 6;
  groupTitle: string;
  title: string;
  keywords: string;
}

export interface StorageKeyStat {
  key: string;
  bytes: number;
  kb: number;
  category: 'Settings & UI' | 'Exams & Mocks' | 'Library & Study' | 'Operations & Logs' | 'Other';
}

export interface SettingsBackupPayload {
  schemaVersion: 1;
  app: 'ios27-settings';
  exportedAt: string;
  settings: Ios27SettingsState;
  targets?: EcosystemTargets;
}

export const IOS27_SETTINGS_STORAGE_KEY = 'ios27_system_settings_v1';
export const IOS27_CUSTOM_PRESET_STORAGE_KEY = 'ios27_custom_preset_v1';

export const DEFAULT_IOS27_SETTINGS: Ios27SettingsState = {
  glassBlurPx: 36,
  specularStrength: 62,
  pointerGlassReflex: true,
  springMotionCurve: 'fluid',
  themeMode: 'dark',

  showLiveStatusBar: true,
  statusBarStyle: '24h-5g',
  showStatusBarXpPill: true,
  headerTitleScale: 'large',
  hapticFeedback: true,

  studyLanguage: 'UZ',
  arabicRtlBehavior: 'auto',
  showChinesePinyin: true,
  secondaryLanguage: 'uz',
  previewLanguageCode: 'SA',

  learnerName: 'Student OS Learner',
  learnerHandle: '@studentos',
  learnerInitials: 'SO',
  primaryTrack: 'SAT',
  defaultStudyMode: 'practice',
  examGuardAlerts: true,

  activePreset: 'balanced-glass',
  keyboardShortcutsEnabled: true,
};

export const SETTINGS_30_CATALOG: readonly SettingCatalogMeta[] = [
  // Group 1 (5)
  { id: 'glass-blur', groupIndex: 1, groupTitle: 'Prepare to University 2027-2035 & Motion', title: 'Glass Blur Intensity', keywords: 'blur glass intensity px backdrop' },
  { id: 'specular-strength', groupIndex: 1, groupTitle: 'Prepare to University 2027-2035 & Motion', title: 'Specular Highlight Strength', keywords: 'specular highlight shine rim light' },
  { id: 'pointer-reflex', groupIndex: 1, groupTitle: 'Prepare to University 2027-2035 & Motion', title: 'Pointer-Reactive Glass Reflex', keywords: 'pointer mouse cursor reflex glow' },
  { id: 'spring-curve', groupIndex: 1, groupTitle: 'Prepare to University 2027-2035 & Motion', title: 'Spring Motion Curve', keywords: 'spring motion animation snappy fluid calm' },
  { id: 'theme-mode', groupIndex: 1, groupTitle: 'Prepare to University 2027-2035 & Motion', title: 'Theme Mode', keywords: 'theme system light dark appearance' },
  // Group 2 (5)
  { id: 'live-status-bar', groupIndex: 2, groupTitle: 'Status Bar & Prepare to University 2027-2035 Chrome', title: 'Live Status Bar', keywords: 'status bar top bar chrome hide show' },
  { id: 'status-bar-style', groupIndex: 2, groupTitle: 'Status Bar & Prepare to University 2027-2035 Chrome', title: 'Status Bar Time & Signal Style', keywords: 'time signal 5g 12h 24h telemetry' },
  { id: 'status-xp-pill', groupIndex: 2, groupTitle: 'Status Bar & Prepare to University 2027-2035 Chrome', title: 'Live XP+ & Streak Pill', keywords: 'xp streak status bar pill' },
  { id: 'title-scale', groupIndex: 2, groupTitle: 'Status Bar & Prepare to University 2027-2035 Chrome', title: 'Compact vs. Large Title Header', keywords: 'compact large title header scale' },
  { id: 'haptic-feedback', groupIndex: 2, groupTitle: 'Status Bar & Prepare to University 2027-2035 Chrome', title: 'Haptic-Style Tap Feedback', keywords: 'haptic sound audio tap vibration' },
  // Group 3 (5)
  { id: 'global-7lang', groupIndex: 3, groupTitle: '7-Language, RTL & Pinyin', title: 'Global 7-Language Switcher', keywords: 'language en zh ru sa fr uz tr' },
  { id: 'arabic-rtl', groupIndex: 3, groupTitle: '7-Language, RTL & Pinyin', title: 'Automatic Arabic RTL Behavior', keywords: 'arabic sa rtl dir right to left' },
  { id: 'chinese-pinyin', groupIndex: 3, groupTitle: '7-Language, RTL & Pinyin', title: 'Chinese Pinyin Display', keywords: 'chinese zh pinyin tone hanzi' },
  { id: 'secondary-lang', groupIndex: 3, groupTitle: '7-Language, RTL & Pinyin', title: 'Secondary Explanation Language', keywords: 'secondary translation explanation uz en ru' },
  { id: 'script-preview', groupIndex: 3, groupTitle: '7-Language, RTL & Pinyin', title: 'Live 7-Language Script Preview', keywords: 'preview sample script arabic pinyin' },
  // Group 4 (5)
  { id: 'learner-profile', groupIndex: 4, groupTitle: 'Profile, Goals & Exam Defaults', title: 'Learner Profile Editor', keywords: 'profile name handle avatar initials' },
  { id: 'primary-track', groupIndex: 4, groupTitle: 'Profile, Goals & Exam Defaults', title: 'Primary Exam Track', keywords: 'track ielts sat cefr ap math science' },
  { id: 'target-score', groupIndex: 4, groupTitle: 'Profile, Goals & Exam Defaults', title: 'Quick Target Score / Level Setter', keywords: 'target score goal band sat cefr' },
  { id: 'default-mode', groupIndex: 4, groupTitle: 'Profile, Goals & Exam Defaults', title: 'Default Exam vs. Practice Mode', keywords: 'exam practice default mode mock' },
  { id: 'exam-guard', groupIndex: 4, groupTitle: 'Profile, Goals & Exam Defaults', title: 'Exam Guard & Timer Alerts', keywords: 'exam guard timer alerts warning' },
  // Group 5 (5)
  { id: 'instant-search', groupIndex: 5, groupTitle: 'Search, Presets & Shortcuts', title: 'Instant Settings Search', keywords: 'search filter find settings' },
  { id: 'focus-presets', groupIndex: 5, groupTitle: 'Search, Presets & Shortcuts', title: 'One-Click Focus Presets', keywords: 'preset exam guard balanced low motion' },
  { id: 'custom-preset', groupIndex: 5, groupTitle: 'Search, Presets & Shortcuts', title: 'Save / Apply Custom Preset', keywords: 'custom preset save apply profile' },
  { id: 'keyboard-shortcuts', groupIndex: 5, groupTitle: 'Search, Presets & Shortcuts', title: 'Keyboard Shortcuts (/ Esc 1-7)', keywords: 'keyboard shortcut slash esc 1 7' },
  { id: 'reset-defaults', groupIndex: 5, groupTitle: 'Search, Presets & Shortcuts', title: 'Reset Settings to Defaults', keywords: 'reset default factory restore' },
  // Group 6 (5)
  { id: 'storage-breakdown', groupIndex: 6, groupTitle: 'Storage, Backup & Diagnostics', title: 'localStorage Key & Size Breakdown', keywords: 'storage kb bytes localstorage keys' },
  { id: 'selective-cleanup', groupIndex: 6, groupTitle: 'Storage, Backup & Diagnostics', title: 'Selective Cache Cleanup', keywords: 'clean cache clear storage selective' },
  { id: 'undo-cleanup', groupIndex: 6, groupTitle: 'Storage, Backup & Diagnostics', title: 'Undo Recent Cleanup / Changes', keywords: 'undo revert rollback restore' },
  { id: 'settings-json', groupIndex: 6, groupTitle: 'Storage, Backup & Diagnostics', title: 'Settings JSON Export & Import', keywords: 'export import json backup file' },
  { id: 'sync-diagnostics', groupIndex: 6, groupTitle: 'Storage, Backup & Diagnostics', title: 'XP+ & Integration Sync Diagnostics', keywords: 'diagnostics xp integration sync health' },
];

export const KEYBOARD_SHORTCUT_ITEMS = [
  { keyLabel: '/', action: 'Tezkor qidiruvni (Settings / Island Search) fokuslash' },
  { keyLabel: 'Esc', action: 'Ochiq modal, Control Center yoki qidiruvni yopish' },
  { keyLabel: '1–7', action: '7 ta til yo‘nalishini (EN, ZH, RU, SA, FR, UZ, TR) tezkor almashtirish' },
] as const;

export interface LanguageScriptPreview {
  code: StudyLanguageCode;
  flag: string;
  labelUz: string;
  dir: 'ltr' | 'rtl';
  sampleHeadline: string;
  pinyinLine?: string;
  examHint: string;
}

export function getLanguageScriptPreview(
  code: StudyLanguageCode,
  opts: { arabicRtlBehavior: Ios27SettingsState['arabicRtlBehavior']; showPinyin: boolean },
): LanguageScriptPreview {
  const meta = STUDY_LANGUAGE_TRACKS.find((l) => l.code === code) ?? STUDY_LANGUAGE_TRACKS[0];
  const samples: Record<StudyLanguageCode, { headline: string; pinyin?: string }> = {
    EN: { headline: 'Academic Fluency & Analytical Precision · Ready for Band 8.5' },
    ZH: {
      headline: '每日坚持练习，稳步提升汉语水平考试成绩',
      pinyin: 'Měirì jiānchí liànxí, wěnbù tíshēng Hànyǔ Shuǐpíng Kǎoshì chéngjī',
    },
    RU: { headline: 'Системная подготовка к академическим тестам и эссе' },
    SA: { headline: 'التفوق الأكاديمي يبدأ بالانضباط اليومي والقراءة العميقة' },
    FR: { headline: 'Maîtrise académique et expression structurée pour le DALF' },
    UZ: { headline: 'Har kunlik intizom — xalqaro imtihonlarda yuqori natija kaliti' },
    TR: { headline: 'Düzenli pratik ile akademik Türkçe ve sınav başarısı' },
  };

  let dir: 'ltr' | 'rtl' = meta.dir;
  if (opts.arabicRtlBehavior === 'force-rtl') dir = 'rtl';
  else if (opts.arabicRtlBehavior === 'force-ltr') dir = 'ltr';

  const entry = samples[code];
  return {
    code,
    flag: meta.flag,
    labelUz: meta.labelUz,
    dir,
    sampleHeadline: entry.headline,
    pinyinLine: code === 'ZH' && opts.showPinyin ? entry.pinyin : undefined,
    examHint: meta.examStandard,
  };
}

export function resolveEffectiveTheme(
  pref: ThemeModePreference,
  prefersDarkSystem: boolean,
): GlassTheme {
  if (pref === 'system') return prefersDarkSystem ? 'dark' : 'light';
  return pref;
}

export function computeGlassCssVars(settings: Ios27SettingsState): Record<string, string> {
  const blur = Math.max(8, Math.min(48, Math.round(settings.glassBlurPx)));
  const spec = (Math.max(0, Math.min(100, settings.specularStrength)) / 100).toFixed(2);
  const curveMap: Record<SpringMotionCurve, { bezier: string; ms: string }> = {
    snappy: { bezier: 'cubic-bezier(0.2, 1.15, 0.32, 1)', ms: '180ms' },
    fluid: { bezier: 'cubic-bezier(0.16, 1, 0.3, 1)', ms: '260ms' },
    calm: { bezier: 'cubic-bezier(0.25, 0.85, 0.35, 1)', ms: '360ms' },
  };
  const curve = curveMap[settings.springMotionCurve];
  return {
    '--ios27-glass-blur': `${blur}px`,
    '--ios27-specular-alpha': spec,
    '--ios27-spring-curve': curve.bezier,
    '--ios27-motion-ms': curve.ms,
  };
}

export function applyFocusPreset(
  current: Ios27SettingsState,
  presetId: Exclude<FocusPresetId, 'custom'>,
): Ios27SettingsState {
  if (presetId === 'exam-guard') {
    return {
      ...current,
      activePreset: 'exam-guard',
      glassBlurPx: 22,
      specularStrength: 35,
      pointerGlassReflex: false,
      springMotionCurve: 'snappy',
      showLiveStatusBar: true,
      showStatusBarXpPill: false,
      defaultStudyMode: 'exam',
      examGuardAlerts: true,
    };
  }
  if (presetId === 'low-motion-saver') {
    return {
      ...current,
      activePreset: 'low-motion-saver',
      glassBlurPx: 14,
      specularStrength: 20,
      pointerGlassReflex: false,
      springMotionCurve: 'calm',
      hapticFeedback: false,
    };
  }
  return {
    ...current,
    activePreset: 'balanced-glass',
    glassBlurPx: DEFAULT_IOS27_SETTINGS.glassBlurPx,
    specularStrength: DEFAULT_IOS27_SETTINGS.specularStrength,
    pointerGlassReflex: true,
    springMotionCurve: 'fluid',
    showLiveStatusBar: true,
    showStatusBarXpPill: true,
    hapticFeedback: true,
  };
}

export function filterSettingsCatalog(query: string): SettingCatalogMeta[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...SETTINGS_30_CATALOG];
  return SETTINGS_30_CATALOG.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.groupTitle.toLowerCase().includes(q) ||
      item.keywords.toLowerCase().includes(q),
  );
}

export function categorizeStorageKey(key: string): StorageKeyStat['category'] {
  if (key.includes('settings') || key.includes('preset') || key.includes('snow') || key.includes('layout') || key.includes('garland')) {
    return 'Settings & UI';
  }
  if (key.includes('ielts') || key.includes('sat') || key.includes('cefr') || key.includes('ap') || key.includes('math') || key.includes('science') || key.includes('mistake')) {
    return 'Exams & Mocks';
  }
  if (key.includes('book') || key.includes('study') || key.includes('goal') || key.includes('resource') || key.includes('recall')) {
    return 'Library & Study';
  }
  if (key.includes('admin') || key.includes('integration') || key.includes('contact') || key.includes('moderation')) {
    return 'Operations & Logs';
  }
  return 'Other';
}

export function summarizeStorageEntries(entries: Record<string, string>): {
  totalBytes: number;
  totalKb: number;
  items: StorageKeyStat[];
} {
  const items: StorageKeyStat[] = Object.entries(entries)
    .filter(([k]) => k.startsWith('ios27_'))
    .map(([key, val]) => {
      const bytes = (key.length + val.length) * 2;
      return {
        key,
        bytes,
        kb: Number((bytes / 1024).toFixed(2)),
        category: categorizeStorageKey(key),
      };
    })
    .sort((a, b) => b.bytes - a.bytes);

  const totalBytes = items.reduce((sum, i) => sum + i.bytes, 0);
  return {
    totalBytes,
    totalKb: Number((totalBytes / 1024).toFixed(2)),
    items,
  };
}

export function validateSettingsImportJson(
  rawJson: string,
): { ok: true; settings: Ios27SettingsState } | { ok: false; error: string } {
  if (!rawJson.trim() || rawJson.length > 200_000) {
    return { ok: false, error: 'Settings JSON bo‘sh yoki ruxsat etilgan hajmdan katta.' };
  }
  try {
    const parsed = JSON.parse(rawJson) as Partial<SettingsBackupPayload> & Partial<Ios27SettingsState>;
    const candidate: Partial<Ios27SettingsState> =
      parsed.app === 'ios27-settings' && parsed.settings && typeof parsed.settings === 'object'
        ? parsed.settings
        : parsed;

    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      return { ok: false, error: 'Settings JSON obyekt formatida bo‘lishi kerak.' };
    }

    const merged: Ios27SettingsState = {
      ...DEFAULT_IOS27_SETTINGS,
      glassBlurPx:
        typeof candidate.glassBlurPx === 'number'
          ? Math.max(8, Math.min(48, Math.round(candidate.glassBlurPx)))
          : DEFAULT_IOS27_SETTINGS.glassBlurPx,
      specularStrength:
        typeof candidate.specularStrength === 'number'
          ? Math.max(0, Math.min(100, Math.round(candidate.specularStrength)))
          : DEFAULT_IOS27_SETTINGS.specularStrength,
      pointerGlassReflex:
        typeof candidate.pointerGlassReflex === 'boolean'
          ? candidate.pointerGlassReflex
          : DEFAULT_IOS27_SETTINGS.pointerGlassReflex,
      springMotionCurve:
        candidate.springMotionCurve === 'snappy' ||
        candidate.springMotionCurve === 'fluid' ||
        candidate.springMotionCurve === 'calm'
          ? candidate.springMotionCurve
          : DEFAULT_IOS27_SETTINGS.springMotionCurve,
      themeMode:
        candidate.themeMode === 'system' ||
        candidate.themeMode === 'light' ||
        candidate.themeMode === 'dark'
          ? candidate.themeMode
          : DEFAULT_IOS27_SETTINGS.themeMode,
      showLiveStatusBar:
        typeof candidate.showLiveStatusBar === 'boolean'
          ? candidate.showLiveStatusBar
          : DEFAULT_IOS27_SETTINGS.showLiveStatusBar,
      statusBarStyle:
        candidate.statusBarStyle === '24h-5g' ||
        candidate.statusBarStyle === '12h-minimal' ||
        candidate.statusBarStyle === 'full-telemetry'
          ? candidate.statusBarStyle
          : DEFAULT_IOS27_SETTINGS.statusBarStyle,
      showStatusBarXpPill:
        typeof candidate.showStatusBarXpPill === 'boolean'
          ? candidate.showStatusBarXpPill
          : DEFAULT_IOS27_SETTINGS.showStatusBarXpPill,
      headerTitleScale:
        candidate.headerTitleScale === 'compact' || candidate.headerTitleScale === 'large'
          ? candidate.headerTitleScale
          : DEFAULT_IOS27_SETTINGS.headerTitleScale,
      hapticFeedback:
        typeof candidate.hapticFeedback === 'boolean'
          ? candidate.hapticFeedback
          : DEFAULT_IOS27_SETTINGS.hapticFeedback,
      studyLanguage: STUDY_LANGUAGE_TRACKS.some((l) => l.code === candidate.studyLanguage)
        ? (candidate.studyLanguage as StudyLanguageCode)
        : DEFAULT_IOS27_SETTINGS.studyLanguage,
      arabicRtlBehavior:
        candidate.arabicRtlBehavior === 'auto' ||
        candidate.arabicRtlBehavior === 'force-rtl' ||
        candidate.arabicRtlBehavior === 'force-ltr'
          ? candidate.arabicRtlBehavior
          : DEFAULT_IOS27_SETTINGS.arabicRtlBehavior,
      showChinesePinyin:
        typeof candidate.showChinesePinyin === 'boolean'
          ? candidate.showChinesePinyin
          : DEFAULT_IOS27_SETTINGS.showChinesePinyin,
      secondaryLanguage:
        candidate.secondaryLanguage === 'uz' ||
        candidate.secondaryLanguage === 'en' ||
        candidate.secondaryLanguage === 'ru'
          ? candidate.secondaryLanguage
          : DEFAULT_IOS27_SETTINGS.secondaryLanguage,
      previewLanguageCode: STUDY_LANGUAGE_TRACKS.some((l) => l.code === candidate.previewLanguageCode)
        ? (candidate.previewLanguageCode as StudyLanguageCode)
        : DEFAULT_IOS27_SETTINGS.previewLanguageCode,
      learnerName:
        typeof candidate.learnerName === 'string' && candidate.learnerName.trim()
          ? candidate.learnerName.trim().slice(0, 60)
          : DEFAULT_IOS27_SETTINGS.learnerName,
      learnerHandle:
        typeof candidate.learnerHandle === 'string' && candidate.learnerHandle.trim()
          ? candidate.learnerHandle.trim().slice(0, 40)
          : DEFAULT_IOS27_SETTINGS.learnerHandle,
      learnerInitials:
        typeof candidate.learnerInitials === 'string' && candidate.learnerInitials.trim()
          ? candidate.learnerInitials.trim().slice(0, 3).toUpperCase()
          : DEFAULT_IOS27_SETTINGS.learnerInitials,
      primaryTrack:
        candidate.primaryTrack === 'IELTS' ||
        candidate.primaryTrack === 'SAT' ||
        candidate.primaryTrack === 'CEFR' ||
        candidate.primaryTrack === 'AP' ||
        candidate.primaryTrack === 'Math' ||
        candidate.primaryTrack === 'Science'
          ? candidate.primaryTrack
          : DEFAULT_IOS27_SETTINGS.primaryTrack,
      defaultStudyMode:
        candidate.defaultStudyMode === 'exam' || candidate.defaultStudyMode === 'practice'
          ? candidate.defaultStudyMode
          : DEFAULT_IOS27_SETTINGS.defaultStudyMode,
      examGuardAlerts:
        typeof candidate.examGuardAlerts === 'boolean'
          ? candidate.examGuardAlerts
          : DEFAULT_IOS27_SETTINGS.examGuardAlerts,
      activePreset:
        candidate.activePreset === 'balanced-glass' ||
        candidate.activePreset === 'exam-guard' ||
        candidate.activePreset === 'low-motion-saver' ||
        candidate.activePreset === 'custom'
          ? candidate.activePreset
          : 'custom',
      keyboardShortcutsEnabled:
        typeof candidate.keyboardShortcutsEnabled === 'boolean'
          ? candidate.keyboardShortcutsEnabled
          : DEFAULT_IOS27_SETTINGS.keyboardShortcutsEnabled,
    };

    return { ok: true, settings: merged };
  } catch {
    return { ok: false, error: 'JSON sintaksisi noto‘g‘ri.' };
  }
}
