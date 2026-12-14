import { useCallback, useEffect, useMemo, useState } from 'react';
import { DynamicIsland } from './components/DynamicIsland';
import { IPhoneFrame, type PortalLayoutMode } from './components/IPhoneFrame';
import { LockScreen } from './components/LockScreen';
import { MemberJoinModal } from './components/MemberJoinModal';
import { MiniToolsModal } from './components/MiniToolsModal';
import { PasscodeModal } from './components/PasscodeModal';
import { SectionBar } from './components/SectionBar';
import { SectionViewport } from './components/SectionViewport';
import { SiteFooter } from './components/SiteFooter';
import { YouTubePlayerHost } from './components/YouTubePlayerHost';
import {
  INITIAL_BOOKS,
  mergeStoredBooks,
  type BookShelfItem,
} from './utils/booksLibrary';
import type { StudyTask } from './components/sections/StudyExamsSections';
import {
  INITIAL_SAVED_AI_PROJECTS,
  type AiProjectBrief,
  type ProjectStatus,
} from './utils/aiProjectEngine';
import { ambientAudio } from './utils/ambientAudio';
import { SECTION_LABELS, UI_COPY, t, type Locale } from './utils/i18n';
import {
  INITIAL_ABOUT_PROFILE,
  INITIAL_EXPERIENCES,
  INITIAL_SMART_GOALS,
  INITIAL_TIMELINE_MILESTONES,
  type AboutProfile,
  type ExperienceItem,
  type SmartGoalItem,
  type TimelineMilestone,
} from './utils/portfolioEngine';
import {
  mergeLanguageCertificates,
  mergeLanguageGoals,
  mergeLanguageTimeline,
} from './utils/languageTrackData';
import {
  INITIAL_ACTIVITIES,
  INITIAL_CERTIFICATES,
  INITIAL_TESTIMONIALS,
  type ActivityItem,
  type CertificateItem,
  type TestimonialItem,
} from './utils/showcaseEngine';
import { mergeWithMultiLangTestimonials } from './utils/testimonialsPlusEngine';
import {
  GALLERY_SYNCED_TRIPS_STORAGE_KEY,
  INITIAL_TRIPS,
  TRIPS_STORAGE_KEY,
  syncTripsToGalleryMedia,
  type TripItem,
  type TripPhotoItem,
} from './utils/tripsGalleryEngine';
import {
  INITIAL_ACTIVE_RECALL,
  INITIAL_INTEGRATIONS,
  INITIAL_MISTAKES,
  INITIAL_PRACTICE_HISTORY,
  INITIAL_RESOURCES_HUB,
  INITIAL_STUDY_META,
  type ActiveRecallItem,
  type IntegrationConfig,
  type IntegrationId,
  type MistakeEntry,
  type PracticeSessionResult,
  type ResourceItem,
  type StudyHubMeta,
  type StudySubject,
} from './utils/learningHubEngine';
import {
  AUDIO_TRACKS,
  INITIAL_NOTIFICATIONS,
  adjustTimerSeconds,
  buildYouTubeTrack,
  clampAudioSeek,
  countUnreadNotifications,
  createStopwatchLap,
  getAdjacentTrackIndex,
  stepCountdown,
  type AudioOutputDevice,
  type AudioTrack,
  type IslandNotification,
  type IslandTabId,
  type StopwatchLap,
  type WeatherPreset,
} from './utils/island';
import {
  PASSCODE_STORAGE_KEY,
  type PasscodeModalMode,
} from './utils/passcode';
import {
  clampBatteryLevel,
  clampPercent,
  formatStatusDate,
  formatStatusTime,
  getSectionById,
  type AccentColorId,
  type GlassClarity,
  type GlassTheme,
  type NetworkBadge,
  type SectionId,
  type WallpaperId,
} from './utils/sections';
import {
  DEFAULT_SEO_CONFIG,
  buildSectionUrlPath,
  getRouteSeoMeta,
  resolveSectionFromLocation,
  type SeoConfig,
} from './utils/seoEngine';
import type { MemberAccountProvider, MemberJoinRecord } from './utils/memberWelcomeEngine';
import type { WindStrength } from './utils/snowPhysics';
import type { HolidayGarlandTheme, PowerModeId } from './utils/topBarTelemetry';
import type { UpgradeTierId } from './utils/upgradeEngine';
import {
  WEATHER_CITY_COORDS,
  buildOpenMeteoForecastUrl,
  parseOpenMeteoResponse,
  type LiveWeatherData,
} from './utils/weatherLive';
import { XP_RATES, calculateWorkspaceXp, formatXp } from './utils/xpEngine';
import {
  PINNED_SECTIONS_STORAGE_KEY,
  RECENT_SECTIONS_STORAGE_KEY,
  SECTION_DURATIONS_STORAGE_KEY,
  SECTION_NOTES_STORAGE_KEY,
  VISITED_SECTIONS_STORAGE_KEY,
  incrementSectionDuration,
  markSectionVisited,
  movePinnedSection,
  pushRecentSection,
  sanitizeSectionDurations,
  sanitizeSectionIds,
  sanitizeSectionNotes,
  saveSectionNote,
  togglePinnedSection,
} from './utils/sectionBarEngine';
import {
  DEFAULT_IOS27_SETTINGS,
  IOS27_SETTINGS_STORAGE_KEY,
  computeGlassCssVars,
  resolveEffectiveTheme,
  type Ios27SettingsState,
} from './utils/iosSettingsEngine';
import { STUDY_LANGUAGE_TRACKS } from './utils/communityExperienceEngine';
import type { SearchContentItem } from './components/island/SearchWidget';

const GARLAND_THEME_STORAGE_KEY = 'ios27_garland_theme_v1';
const QUICK_NOTE_STORAGE_KEY = 'ios27_quick_note_v1';
const CUSTOM_TRACKS_STORAGE_KEY = 'ios27_custom_yt_tracks_v1';
const MEMBER_PROFILE_STORAGE_KEY = 'ios27_member_profile_v1';
const LAYOUT_MODE_STORAGE_KEY = 'ios27_layout_mode_v1';
const ACTIVE_UPGRADE_STORAGE_KEY = 'ios27_active_upgrade_tier_v1';
const ABOUT_PROFILE_STORAGE_KEY = 'ios27_about_profile_v1';
const EXPERIENCES_STORAGE_KEY = 'ios27_experiences_v1';
const GOALS_STORAGE_KEY = 'ios27_smart_goals_v2';
const TIMELINE_STORAGE_KEY = 'ios27_timeline_v1';
const CERTIFICATES_STORAGE_KEY = 'ios27_certificates_v1';
const ACTIVITIES_STORAGE_KEY = 'ios27_activities_v1';
const TESTIMONIALS_STORAGE_KEY = 'ios27_testimonials_v1';
const SAVED_PROJECTS_STORAGE_KEY = 'ios27_ai_projects_v1';
const BOOKS_STORAGE_KEY = 'ios27_books_v1';
const STUDY_TASKS_STORAGE_KEY = 'ios27_study_tasks_v1';
const STUDY_META_STORAGE_KEY = 'ios27_study_meta_v1';
const ACTIVE_RECALL_STORAGE_KEY = 'ios27_active_recall_v1';
const PRACTICE_CORRECT_STORAGE_KEY = 'ios27_practice_correct_v1';
const PRACTICE_HISTORY_STORAGE_KEY = 'ios27_practice_history_v1';
const MISTAKES_STORAGE_KEY = 'ios27_mistakes_v1';
const RESOURCES_STORAGE_KEY = 'ios27_resources_v1';
const SAVED_RESOURCE_IDS_STORAGE_KEY = 'ios27_saved_resource_ids_v1';
const INTEGRATIONS_STORAGE_KEY = 'ios27_integrations_v1';
const SNOW_SETTINGS_STORAGE_KEY = 'ios27_snow_settings_v1';
const SAVED_UNIS_STORAGE_KEY = 'ios27_saved_unis_v1';
const FOCUS_SESSIONS_STORAGE_KEY = 'ios27_focus_sessions_v1';
const BONUS_XP_STORAGE_KEY = 'ios27_bonus_xp_v1';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadSafeSmartGoals(): SmartGoalItem[] {
  const parsed = loadStoredJson<unknown>(GOALS_STORAGE_KEY, null);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return mergeLanguageGoals(INITIAL_SMART_GOALS);
  }
  const valid = parsed.every(
    (g) =>
      g &&
      typeof g === 'object' &&
      'checklist' in g &&
      Array.isArray((g as SmartGoalItem).checklist) &&
      'status' in g,
  );
  return mergeLanguageGoals(valid ? (parsed as SmartGoalItem[]) : INITIAL_SMART_GOALS);
}

const INITIAL_STUDY_TASKS: StudyTask[] = [
  { id: 't1', title: 'IELTS Reading Passage 3 · Timed 20m', done: true, subject: 'IELTS', minutes: 20 },
  { id: 't2', title: 'SAT Bluebook Module 2 Math Drill', done: false, subject: 'SAT', minutes: 35 },
  { id: 't3', title: 'AP Calculus BC Integration Review', done: false, subject: 'Math', minutes: 30 },
  { id: 't4', title: 'React Custom Hooks & Coding Kata #1', done: false, subject: 'Code', minutes: 25 },
];

export default function App() {
  const [activeSectionId, setActiveSectionId] = useState<SectionId>(() => {
    if (typeof window !== 'undefined') {
      return resolveSectionFromLocation(window.location.pathname, window.location.hash);
    }
    return 'asosiy';
  });
  const [layoutMode, setLayoutMode] = useState<PortalLayoutMode>(() => {
    try {
      const saved = localStorage.getItem(LAYOUT_MODE_STORAGE_KEY);
      if (saved === 'device' || saved === 'web') return saved;
    } catch {
      // ignore
    }
    return 'web';
  });
  const [seoConfig, setSeoConfig] = useState<SeoConfig>(DEFAULT_SEO_CONFIG);
  const [isIslandExpanded, setIsIslandExpanded] = useState(false);
  const [activeIslandTab, setActiveIslandTab] = useState<IslandTabId>('audio');
  const [isControlCenterOpen, setIsControlCenterOpen] = useState(false);

  // Lock Screen, StandBy & Mini Tools State
  const [isLocked, setIsLocked] = useState(false);
  const [isStandBy, setIsStandBy] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [passcodeHash, setPasscodeHash] = useState<string | null>(() => {
    try {
      return localStorage.getItem(PASSCODE_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [passcodeModalMode, setPasscodeModalMode] = useState<PasscodeModalMode | null>(null);
  const [quickNote, setQuickNote] = useState<string>(() => {
    try {
      return localStorage.getItem(QUICK_NOTE_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });

  // Appearance, Wallpaper, Accent & iOS 27 System Settings State
  const [ios27Settings, setIos27Settings] = useState<Ios27SettingsState>(() => {
    const stored = loadStoredJson<Partial<Ios27SettingsState>>(
      IOS27_SETTINGS_STORAGE_KEY,
      DEFAULT_IOS27_SETTINGS,
    );
    return { ...DEFAULT_IOS27_SETTINGS, ...stored };
  });
  const [theme, setTheme] = useState<GlassTheme>(() => {
    const stored = loadStoredJson<Partial<Ios27SettingsState>>(
      IOS27_SETTINGS_STORAGE_KEY,
      DEFAULT_IOS27_SETTINGS,
    );
    const pref = stored.themeMode ?? DEFAULT_IOS27_SETTINGS.themeMode;
    const prefersDark =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return resolveEffectiveTheme(pref, prefersDark);
  });
  const [glassClarity, setGlassClarity] = useState<GlassClarity>('clear');
  const [wallpaperId, setWallpaperId] = useState<WallpaperId>('classic');
  const [accentColor, setAccentColor] = useState<AccentColorId>('sky');
  const [locale, setLocale] = useState<Locale>('uz');
  const [isMuted, setIsMuted] = useState(false);
  const [isHapticSoundOn, setIsHapticSoundOn] = useState<boolean>(() => {
    const stored = loadStoredJson<Partial<Ios27SettingsState>>(
      IOS27_SETTINGS_STORAGE_KEY,
      DEFAULT_IOS27_SETTINGS,
    );
    return stored.hapticFeedback ?? DEFAULT_IOS27_SETTINGS.hapticFeedback;
  });
  const [snowSettings, setSnowSettings] = useState<{ enabled: boolean; windStrength: WindStrength }>(() =>
    loadStoredJson(SNOW_SETTINGS_STORAGE_KEY, { enabled: true, windStrength: 'blizzard' }),
  );
  const [garlandTheme, setGarlandTheme] = useState<HolidayGarlandTheme>(() => {
    try {
      const saved = localStorage.getItem(GARLAND_THEME_STORAGE_KEY);
      if (saved === 'champagne' || saved === 'frost' || saved === 'pine' || saved === 'starlight') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'champagne';
  });
  const [powerMode, setPowerMode] = useState<PowerModeId>('balanced');
  const [brightness, setBrightness] = useState(92);
  const [volume, setVolume] = useState(72);
  const [nowDate, setNowDate] = useState(() => new Date());

  // Device / Status Bar Controls State
  const [batteryLevel, setBatteryLevel] = useState(96);
  const [isCharging, setIsCharging] = useState(false);
  const [isLowPower, setIsLowPower] = useState(false);
  const [isWifiOn, setIsWifiOn] = useState(true);
  const [isCellularOn, setIsCellularOn] = useState(true);
  const [networkType, setNetworkType] = useState<NetworkBadge>('5G');
  const [isBluetoothOn, setIsBluetoothOn] = useState(true);
  const [isFocusOn, setIsFocusOn] = useState(false);
  const [isLocationOn, setIsLocationOn] = useState(true);
  const [isFlashlightOn, setIsFlashlightOn] = useState(false);

  // Live Activities State (Screen Recording & Voice Memo)
  const [isScreenRecording, setIsScreenRecording] = useState(false);
  const [screenRecSeconds, setScreenRecSeconds] = useState(0);
  const [isVoiceMemoActive, setIsVoiceMemoActive] = useState(false);
  const [voiceMemoSeconds, setVoiceMemoSeconds] = useState(0);

  // Audio Player State
  const [customTracks, setCustomTracks] = useState<AudioTrack[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_TRACKS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElapsedSec, setAudioElapsedSec] = useState(0);
  const [audioOutput, setAudioOutput] = useState<AudioOutputDevice>('airpods');
  const [isYouTubeVideoOpen, setIsYouTubeVideoOpen] = useState(false);
  const [seekRequest, setSeekRequest] = useState<{ seq: number; sec: number } | null>(null);

  // Flanking Weather & Island Banner State
  const [weatherId, setWeatherId] = useState<WeatherPreset['id']>('tashkent');
  const [liveWeather, setLiveWeather] = useState<LiveWeatherData | null>(null);
  const [islandBannerText, setIslandBannerText] = useState<string | null>(null);

  // Live Activity Sync & Notifications State
  const [syncProgress, setSyncProgress] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [notifications, setNotifications] = useState<IslandNotification[]>(() => [
    ...INITIAL_NOTIFICATIONS,
  ]);

  // Search & Timer & Stopwatch & Profile State
  const [searchQuery, setSearchQuery] = useState('');
  const [timerPresetSec, setTimerPresetSec] = useState(300);
  const [timerRemainingSec, setTimerRemainingSec] = useState(300);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [stopwatchElapsedSec, setStopwatchElapsedSec] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const [stopwatchLaps, setStopwatchLaps] = useState<StopwatchLap[]>([]);
  const [memberProfile, setMemberProfile] = useState<{
    id: string;
    fullName: string;
    email: string;
    provider: MemberAccountProvider;
  } | null>(() => {
    try {
      const raw = localStorage.getItem(MEMBER_PROFILE_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        id?: string;
        fullName?: string;
        email?: string;
        provider?: MemberAccountProvider;
      };
      if (parsed?.fullName && parsed?.email && parsed?.provider) {
        return {
          id: parsed.id || 'MEM-LOCAL',
          fullName: parsed.fullName,
          email: parsed.email,
          provider: parsed.provider,
        };
      }
    } catch {
      // ignore
    }
    return null;
  });
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const isSignedIn = Boolean(memberProfile);

  // Shared 31-Section Workspace State (persisted for continuous XP & portfolio tracking)
  const [aboutProfile, setAboutProfile] = useState<AboutProfile>(() =>
    loadStoredJson(ABOUT_PROFILE_STORAGE_KEY, INITIAL_ABOUT_PROFILE),
  );
  const [experiences, setExperiences] = useState<ExperienceItem[]>(() =>
    loadStoredJson(EXPERIENCES_STORAGE_KEY, INITIAL_EXPERIENCES),
  );
  const [goals, setGoals] = useState<SmartGoalItem[]>(loadSafeSmartGoals);
  const [milestones, setMilestones] = useState<TimelineMilestone[]>(() =>
    mergeLanguageTimeline(loadStoredJson(TIMELINE_STORAGE_KEY, INITIAL_TIMELINE_MILESTONES)),
  );
  const [certificates, setCertificates] = useState<CertificateItem[]>(() =>
    mergeLanguageCertificates(loadStoredJson(CERTIFICATES_STORAGE_KEY, INITIAL_CERTIFICATES)),
  );
  const [activities, setActivities] = useState<ActivityItem[]>(() =>
    loadStoredJson(ACTIVITIES_STORAGE_KEY, INITIAL_ACTIVITIES),
  );
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() =>
    mergeWithMultiLangTestimonials(loadStoredJson(TESTIMONIALS_STORAGE_KEY, INITIAL_TESTIMONIALS)),
  );
  const [trips, setTrips] = useState<TripItem[]>(() =>
    loadStoredJson(TRIPS_STORAGE_KEY, [...INITIAL_TRIPS]),
  );
  const syncedTripMedia = useMemo(() => syncTripsToGalleryMedia(trips), [trips]);
  const [savedProjects, setSavedProjects] = useState<AiProjectBrief[]>(() =>
    loadStoredJson(SAVED_PROJECTS_STORAGE_KEY, INITIAL_SAVED_AI_PROJECTS),
  );
  const [books, setBooks] = useState<BookShelfItem[]>(() =>
    mergeStoredBooks(loadStoredJson(BOOKS_STORAGE_KEY, []), INITIAL_BOOKS),
  );
  const [studyTasks, setStudyTasks] = useState<StudyTask[]>(() =>
    loadStoredJson(STUDY_TASKS_STORAGE_KEY, INITIAL_STUDY_TASKS),
  );
  const [studyMeta, setStudyMeta] = useState<StudyHubMeta>(() =>
    loadStoredJson(STUDY_META_STORAGE_KEY, INITIAL_STUDY_META),
  );
  const [recallItems, setRecallItems] = useState<ActiveRecallItem[]>(() =>
    loadStoredJson(ACTIVE_RECALL_STORAGE_KEY, INITIAL_ACTIVE_RECALL),
  );
  const [practiceCorrect, setPracticeCorrect] = useState<number>(() => {
    const val = loadStoredJson<number>(PRACTICE_CORRECT_STORAGE_KEY, 0);
    return Number.isFinite(val) ? Math.max(0, val) : 0;
  });
  const [practiceHistory, setPracticeHistory] = useState<PracticeSessionResult[]>(() =>
    loadStoredJson(PRACTICE_HISTORY_STORAGE_KEY, INITIAL_PRACTICE_HISTORY),
  );
  const [mistakes, setMistakes] = useState<MistakeEntry[]>(() =>
    loadStoredJson(MISTAKES_STORAGE_KEY, INITIAL_MISTAKES),
  );
  const [resources, setResources] = useState<ResourceItem[]>(() =>
    loadStoredJson(RESOURCES_STORAGE_KEY, INITIAL_RESOURCES_HUB),
  );
  const [savedResourceIds, setSavedResourceIds] = useState<string[]>(() =>
    loadStoredJson(SAVED_RESOURCE_IDS_STORAGE_KEY, ['res-1', 'res-3']),
  );
  const [integrations, setIntegrations] = useState<IntegrationConfig[]>(() =>
    loadStoredJson(INTEGRATIONS_STORAGE_KEY, INITIAL_INTEGRATIONS),
  );
  const [savedUniversityIds, setSavedUniversityIds] = useState<string[]>(() =>
    loadStoredJson(SAVED_UNIS_STORAGE_KEY, ['uni-oxford']),
  );
  const [focusSessionsCount, setFocusSessionsCount] = useState<number>(() => {
    const val = loadStoredJson<number>(FOCUS_SESSIONS_STORAGE_KEY, 0);
    return Number.isFinite(val) ? Math.max(0, val) : 0;
  });
  const [bonusXp, setBonusXp] = useState<number>(() => {
    const val = loadStoredJson<number>(BONUS_XP_STORAGE_KEY, 0);
    return Number.isFinite(val) ? Math.max(0, val) : 0;
  });
  const [hiddenSectionIds, setHiddenSectionIds] = useState<SectionId[]>([]);
  const [pinnedSectionIds, setPinnedSectionIds] = useState<SectionId[]>(() =>
    sanitizeSectionIds(
      loadStoredJson<unknown>(PINNED_SECTIONS_STORAGE_KEY, ['loyihalar', 'ielts', 'languages']),
    ),
  );
  const [visitedSectionIds, setVisitedSectionIds] = useState<SectionId[]>(() => {
    const initial = sanitizeSectionIds(
      loadStoredJson<unknown>(VISITED_SECTIONS_STORAGE_KEY, ['asosiy']),
    );
    return markSectionVisited(initial.length > 0 ? initial : ['asosiy'], activeSectionId);
  });
  const [recentSectionIds, setRecentSectionIds] = useState<SectionId[]>(() => {
    const initial = sanitizeSectionIds(
      loadStoredJson<unknown>(RECENT_SECTIONS_STORAGE_KEY, ['asosiy']),
    );
    return pushRecentSection(initial, activeSectionId);
  });
  const [sectionHistory, setSectionHistory] = useState<SectionId[]>([]);
  const [sectionNotes, setSectionNotes] = useState<Partial<Record<SectionId, string>>>(() =>
    sanitizeSectionNotes(loadStoredJson<unknown>(SECTION_NOTES_STORAGE_KEY, {})),
  );
  const [sectionDurations, setSectionDurations] = useState<Partial<Record<SectionId, number>>>(() =>
    sanitizeSectionDurations(loadStoredJson<unknown>(SECTION_DURATIONS_STORAGE_KEY, {})),
  );
  const [activeUpgradeTier, setActiveUpgradeTier] = useState<UpgradeTierId>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_UPGRADE_STORAGE_KEY);
      if (saved === 'plus' || saved === 'pro' || saved === 'ultra') return saved;
    } catch {
      // ignore
    }
    return 'free';
  });

  const allTracks: readonly AudioTrack[] = [...AUDIO_TRACKS, ...customTracks];
  const currentTrack = allTracks[trackIndex] ?? allTracks[0];

  const triggerTap = useCallback(
    (kind: 'tap' | 'lock' | 'unlock' = 'tap') => {
      ambientAudio.playTap(isHapticSoundOn, kind);
    },
    [isHapticSoundOn],
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(IOS27_SETTINGS_STORAGE_KEY, JSON.stringify(ios27Settings));
    } catch {
      // ignore
    }
    const vars = computeGlassCssVars(ios27Settings);
    const rootStyle = document.documentElement.style;
    for (const [k, v] of Object.entries(vars)) {
      rootStyle.setProperty(k, v);
    }
    const mediaQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;
    setTheme(resolveEffectiveTheme(ios27Settings.themeMode, Boolean(mediaQuery?.matches)));
    setIsHapticSoundOn(ios27Settings.hapticFeedback);

    if (ios27Settings.themeMode !== 'system' || !mediaQuery) return;
    const handleSystemChange = (e: MediaQueryListEvent) => {
      setTheme(e.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', handleSystemChange);
    return () => mediaQuery.removeEventListener('change', handleSystemChange);
  }, [ios27Settings]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    try {
      localStorage.setItem(LAYOUT_MODE_STORAGE_KEY, layoutMode);
    } catch {
      // ignore
    }
  }, [layoutMode]);

  useEffect(() => {
    try {
      localStorage.setItem(GARLAND_THEME_STORAGE_KEY, garlandTheme);
    } catch {
      // ignore
    }
  }, [garlandTheme]);

  useEffect(() => {
    fetch('/api/seo/public')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { siteName?: string; defaultTitle?: string; defaultDescription?: string } | null) => {
        if (!data) return;
        setSeoConfig((prev) => ({
          ...prev,
          siteName: data.siteName || prev.siteName,
          defaultTitle: data.defaultTitle || prev.defaultTitle,
          defaultDescription: data.defaultDescription || prev.defaultDescription,
        }));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const meta = getRouteSeoMeta(activeSectionId, seoConfig, window.location.origin);
    const effectiveDesc =
      activeSectionId === 'about' && aboutProfile.ogDescription
        ? aboutProfile.ogDescription
        : meta.description;
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', effectiveDesc);
    const ogTitleTag = document.querySelector('meta[property="og:title"]');
    if (ogTitleTag) ogTitleTag.setAttribute('content', meta.title);
    const ogDescTag = document.querySelector('meta[property="og:description"]');
    if (ogDescTag) ogDescTag.setAttribute('content', effectiveDesc);
    const canonicalTag = document.querySelector('link[rel="canonical"]');
    if (canonicalTag) canonicalTag.setAttribute('href', meta.canonicalUrl);
  }, [activeSectionId, seoConfig, aboutProfile.ogDescription]);

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_UPGRADE_STORAGE_KEY, activeUpgradeTier);
    } catch {
      // ignore
    }
  }, [activeUpgradeTier]);

  useEffect(() => {
    try {
      localStorage.setItem(ABOUT_PROFILE_STORAGE_KEY, JSON.stringify(aboutProfile));
      localStorage.setItem(EXPERIENCES_STORAGE_KEY, JSON.stringify(experiences));
      localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
      localStorage.setItem(TIMELINE_STORAGE_KEY, JSON.stringify(milestones));
      localStorage.setItem(CERTIFICATES_STORAGE_KEY, JSON.stringify(certificates));
      localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(activities));
      localStorage.setItem(TESTIMONIALS_STORAGE_KEY, JSON.stringify(testimonials));
      localStorage.setItem(SAVED_PROJECTS_STORAGE_KEY, JSON.stringify(savedProjects));
      localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
      localStorage.setItem(STUDY_TASKS_STORAGE_KEY, JSON.stringify(studyTasks));
      localStorage.setItem(STUDY_META_STORAGE_KEY, JSON.stringify(studyMeta));
      localStorage.setItem(ACTIVE_RECALL_STORAGE_KEY, JSON.stringify(recallItems));
      localStorage.setItem(PRACTICE_CORRECT_STORAGE_KEY, JSON.stringify(practiceCorrect));
      localStorage.setItem(PRACTICE_HISTORY_STORAGE_KEY, JSON.stringify(practiceHistory));
      localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(mistakes));
      localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(resources));
      localStorage.setItem(SAVED_RESOURCE_IDS_STORAGE_KEY, JSON.stringify(savedResourceIds));
      localStorage.setItem(INTEGRATIONS_STORAGE_KEY, JSON.stringify(integrations));
      localStorage.setItem(SAVED_UNIS_STORAGE_KEY, JSON.stringify(savedUniversityIds));
      localStorage.setItem(FOCUS_SESSIONS_STORAGE_KEY, JSON.stringify(focusSessionsCount));
      localStorage.setItem(BONUS_XP_STORAGE_KEY, JSON.stringify(bonusXp));
      localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(trips));
      localStorage.setItem(GALLERY_SYNCED_TRIPS_STORAGE_KEY, JSON.stringify(syncedTripMedia));
    } catch {
      // ignore
    }
  }, [
    aboutProfile,
    experiences,
    goals,
    milestones,
    certificates,
    activities,
    testimonials,
    savedProjects,
    books,
    studyTasks,
    studyMeta,
    recallItems,
    practiceCorrect,
    practiceHistory,
    mistakes,
    resources,
    savedResourceIds,
    integrations,
    savedUniversityIds,
    focusSessionsCount,
    bonusXp,
    trips,
    syncedTripMedia,
  ]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('upgrade_session');
    if (!sessionId) return;
    fetch('/api/upgrade/verify-stripe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { order?: { status?: string; tierId?: UpgradeTierId } } | null) => {
        if (data?.order?.status === 'approved' && data.order.tierId) {
          setActiveUpgradeTier(data.order.tierId);
          setActiveSectionId('upgrade');
          setIslandBannerText(`${data.order.tierId.toUpperCase()} rejasi faollashtirildi!`);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(QUICK_NOTE_STORAGE_KEY, quickNote);
    } catch {
      // Ignore storage errors in private frames
    }
  }, [quickNote]);

  useEffect(() => {
    try {
      if (passcodeHash) {
        localStorage.setItem(PASSCODE_STORAGE_KEY, passcodeHash);
      } else {
        localStorage.removeItem(PASSCODE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in private frames
    }
  }, [passcodeHash]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_TRACKS_STORAGE_KEY, JSON.stringify(customTracks));
    } catch {
      // Ignore storage errors in private frames
    }
  }, [customTracks]);

  useEffect(() => {
    const interval = window.setInterval(() => setNowDate(new Date()), 15_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fallbackCoords = WEATHER_CITY_COORDS[weatherId] ?? WEATHER_CITY_COORDS.tashkent;

    const loadForecast = async (lat: number, lon: number) => {
      try {
        const res = await fetch(buildOpenMeteoForecastUrl(lat, lon), {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json: unknown = await res.json();
        const parsed = parseOpenMeteoResponse(json);
        if (parsed && !controller.signal.aborted) {
          setLiveWeather(parsed);
        }
      } catch {
        // Offline / blocked network falls back cleanly to static preset
      }
    };

    if (
      weatherId === 'tashkent' &&
      isLocationOn &&
      typeof navigator !== 'undefined' &&
      navigator.geolocation &&
      typeof navigator.permissions?.query === 'function'
    ) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((perm) => {
          if (perm.state === 'granted') {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                void loadForecast(pos.coords.latitude, pos.coords.longitude);
              },
              () => {
                void loadForecast(fallbackCoords.lat, fallbackCoords.lon);
              },
              { timeout: 4000, maximumAge: 600_000 },
            );
          } else {
            void loadForecast(fallbackCoords.lat, fallbackCoords.lon);
          }
        })
        .catch(() => {
          void loadForecast(fallbackCoords.lat, fallbackCoords.lon);
        });
    } else {
      void loadForecast(fallbackCoords.lat, fallbackCoords.lon);
    }

    return () => controller.abort();
  }, [weatherId, isLocationOn]);

  useEffect(() => {
    type BatteryManager = {
      level: number;
      charging: boolean;
      addEventListener: (type: string, cb: () => void) => void;
      removeEventListener: (type: string, cb: () => void) => void;
    };
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<BatteryManager>;
    };
    if (typeof nav.getBattery !== 'function') return;

    let batteryRef: BatteryManager | null = null;
    const syncBattery = () => {
      if (batteryRef) {
        setBatteryLevel(clampBatteryLevel(batteryRef.level * 100));
        setIsCharging(Boolean(batteryRef.charging));
      }
    };

    nav
      .getBattery()
      .then((manager) => {
        batteryRef = manager;
        syncBattery();
        manager.addEventListener('levelchange', syncBattery);
        manager.addEventListener('chargingchange', syncBattery);
      })
      .catch(() => {});

    return () => {
      batteryRef?.removeEventListener('levelchange', syncBattery);
      batteryRef?.removeEventListener('chargingchange', syncBattery);
    };
  }, []);

  useEffect(() => {
    const handleLocationChange = () => {
      setActiveSectionId(
        resolveSectionFromLocation(window.location.pathname, window.location.hash),
      );
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        Boolean(target?.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsControlCenterOpen(false);
        setActiveIslandTab('search');
        setIsIslandExpanded(true);
        return;
      }
      if (event.key === 'Escape') {
        if (passcodeModalMode) setPasscodeModalMode(null);
        if (isToolsOpen) setIsToolsOpen(false);
        if (isControlCenterOpen) setIsControlCenterOpen(false);
        if (isIslandExpanded) setIsIslandExpanded(false);
        return;
      }
      if (!ios27Settings.keyboardShortcutsEnabled || isEditable || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (event.key === '/') {
        event.preventDefault();
        const settingsSearch = document.querySelector<HTMLInputElement>(
          '[data-testid="settings-search-input"]',
        );
        if (settingsSearch) {
          settingsSearch.focus();
          settingsSearch.select();
        } else {
          setIsControlCenterOpen(false);
          setActiveIslandTab('search');
          setIsIslandExpanded(true);
        }
        return;
      }
      if (/^[1-7]$/.test(event.key)) {
        const idx = Number(event.key) - 1;
        const lang = STUDY_LANGUAGE_TRACKS[idx];
        if (lang) {
          setIos27Settings((prev) => ({ ...prev, studyLanguage: lang.code }));
          setIslandBannerText(`Til: ${lang.flag} ${lang.code} · ${lang.labelUz}`);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isIslandExpanded,
    isControlCenterOpen,
    isToolsOpen,
    passcodeModalMode,
    ios27Settings.keyboardShortcutsEnabled,
  ]);

  // Audio progression & Web Audio sync
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setAudioElapsedSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          const nextIdx = getAdjacentTrackIndex(trackIndex, 'next', allTracks.length);
          const nextTrack = allTracks[nextIdx] ?? allTracks[0];
          setTrackIndex(nextIdx);
          if (nextTrack.youtubeId) {
            ambientAudio.stop();
          } else {
            ambientAudio.start(nextTrack, isMuted, volume);
          }
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, trackIndex, currentTrack.durationSec, allTracks, isMuted, volume]);

  useEffect(() => {
    ambientAudio.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    ambientAudio.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    return () => ambientAudio.stop();
  }, []);

  // Screen Recording & Voice Memo Counters
  useEffect(() => {
    if (!isScreenRecording) return;
    const interval = window.setInterval(() => {
      setScreenRecSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isScreenRecording]);

  useEffect(() => {
    if (!isVoiceMemoActive) return;
    const interval = window.setInterval(() => {
      setVoiceMemoSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isVoiceMemoActive]);

  // Auto-dismiss transient Dynamic Island alert banner
  useEffect(() => {
    if (!islandBannerText) return;
    const timer = window.setTimeout(() => setIslandBannerText(null), 4500);
    return () => window.clearTimeout(timer);
  }, [islandBannerText]);

  // Timer countdown loop
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = window.setInterval(() => {
      setTimerRemainingSec((prev) => {
        const { nextSec, finished } = stepCountdown(prev);
        if (finished) {
          setIsTimerRunning(false);
          setFocusSessionsCount((c) => c + 1);
          setIslandBannerText(`${t(UI_COPY.timer.finished, locale)} (+${XP_RATES.focusSession} XP)`);
          setNotifications((existing) => [
            {
              id: `timer-${Date.now()}`,
              title: {
                uz: 'Taymer yakunlandi (+XP)',
                en: 'Timer finished (+XP)',
                ru: 'Таймер завершён (+XP)',
              },
              timeLabel: formatStatusTime(new Date()),
              unread: true,
            },
            ...existing,
          ]);
        }
        return nextSec;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isTimerRunning, locale]);

  // Stopwatch loop
  useEffect(() => {
    if (!isStopwatchRunning) return;
    const interval = window.setInterval(() => {
      setStopwatchElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isStopwatchRunning]);

  // Live Activity sync progress loop
  useEffect(() => {
    if (!isSyncing) return;
    const interval = window.setInterval(() => {
      setSyncProgress((prev) => {
        const next = Math.min(100, prev + 20);
        if (next >= 100) {
          setIsSyncing(false);
        }
        return next;
      });
    }, 400);
    return () => window.clearInterval(interval);
  }, [isSyncing]);

  // Live active-section focus time tracker (persisted every 5s when tab is visible)
  useEffect(() => {
    if (isLocked || isStandBy) return;
    let tickCount = 0;
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      tickCount += 1;
      setSectionDurations((prev) => {
        const next = incrementSectionDuration(prev, activeSectionId, 1);
        if (tickCount % 5 === 0) {
          try {
            localStorage.setItem(SECTION_DURATIONS_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeSectionId, isLocked, isStandBy]);

  const handleSelectSection = (id: SectionId) => {
    triggerTap();
    if (id !== activeSectionId) {
      setSectionHistory((prev) => [...prev.slice(-14), activeSectionId]);
    }
    setActiveSectionId(id);
    setVisitedSectionIds((prev) => {
      const next = markSectionVisited(prev, id);
      try {
        localStorage.setItem(VISITED_SECTIONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setRecentSectionIds((prev) => {
      const next = pushRecentSection(prev, id);
      try {
        localStorage.setItem(RECENT_SECTIONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    if (typeof window !== 'undefined') {
      const nextPath = buildSectionUrlPath(id);
      if (window.location.pathname !== nextPath || window.location.hash) {
        window.history.pushState(null, '', nextPath);
      }
    }
  };

  const handleTogglePinSection = (id: SectionId) => {
    triggerTap();
    setPinnedSectionIds((prev) => {
      const { nextPinned } = togglePinnedSection(prev, id);
      try {
        localStorage.setItem(PINNED_SECTIONS_STORAGE_KEY, JSON.stringify(nextPinned));
      } catch {
        // ignore
      }
      return nextPinned;
    });
  };

  const handleMovePinSection = (id: SectionId, direction: 'left' | 'right') => {
    triggerTap();
    setPinnedSectionIds((prev) => {
      const nextPinned = movePinnedSection(prev, id, direction);
      try {
        localStorage.setItem(PINNED_SECTIONS_STORAGE_KEY, JSON.stringify(nextPinned));
      } catch {
        // ignore
      }
      return nextPinned;
    });
  };

  const handleSaveSectionNote = (id: SectionId, rawText: string) => {
    triggerTap();
    setSectionNotes((prev) => {
      const nextNotes = saveSectionNote(prev, id, rawText);
      try {
        localStorage.setItem(SECTION_NOTES_STORAGE_KEY, JSON.stringify(nextNotes));
      } catch {
        // ignore
      }
      return nextNotes;
    });
  };

  const handleApplyPinnedPreset = (nextPinnedIds: readonly SectionId[], landingId: SectionId) => {
    triggerTap();
    const sanitized = sanitizeSectionIds(nextPinnedIds);
    setPinnedSectionIds(sanitized);
    try {
      localStorage.setItem(PINNED_SECTIONS_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // ignore
    }
    handleSelectSection(landingId);
  };

  const handleGoBackSection = () => {
    const prevId = sectionHistory[sectionHistory.length - 1];
    if (!prevId) return;
    triggerTap();
    setSectionHistory((prev) => prev.slice(0, -1));
    setActiveSectionId(prevId);
    setRecentSectionIds((prev) => pushRecentSection(prev, prevId));
    if (typeof window !== 'undefined') {
      const nextPath = buildSectionUrlPath(prevId);
      if (window.location.pathname !== nextPath || window.location.hash) {
        window.history.pushState(null, '', nextPath);
      }
    }
  };

  const handleOpenIslandToTab = (tab: IslandTabId) => {
    triggerTap();
    setIsControlCenterOpen(false);
    setActiveIslandTab(tab);
    setIsIslandExpanded(true);
  };

  const activateTrackAt = (nextIdx: number, autoplay: boolean, list: readonly AudioTrack[] = allTracks) => {
    const nextTrack = list[nextIdx] ?? list[0];
    setTrackIndex(nextIdx);
    setAudioElapsedSec(0);
    if (autoplay) {
      if (nextTrack.youtubeId) {
        ambientAudio.stop();
      } else {
        ambientAudio.start(nextTrack, isMuted, volume);
      }
    } else {
      ambientAudio.stop();
    }
  };

  const handleTogglePlay = () => {
    triggerTap();
    if (isPlaying) {
      setIsPlaying(false);
      ambientAudio.stop();
    } else {
      setIsPlaying(true);
      if (currentTrack.youtubeId) {
        ambientAudio.stop();
      } else {
        ambientAudio.start(currentTrack, isMuted, volume);
      }
    }
  };

  const handleSwitchTrack = (direction: 'next' | 'prev') => {
    triggerTap();
    const nextIdx = getAdjacentTrackIndex(trackIndex, direction, allTracks.length);
    activateTrackAt(nextIdx, isPlaying);
  };

  const handleSelectTrack = (index: number) => {
    triggerTap();
    setIsPlaying(true);
    activateTrackAt(index, true);
  };

  const handleAddYouTubeTrack = (videoId: string) => {
    triggerTap();
    const existingIdx = allTracks.findIndex((item) => item.youtubeId === videoId);
    if (existingIdx >= 0) {
      setIsPlaying(true);
      activateTrackAt(existingIdx, true);
      return;
    }

    const newTrack = buildYouTubeTrack(videoId);
    const updatedCustom = [...customTracks, newTrack];
    const updatedAll = [...AUDIO_TRACKS, ...updatedCustom];
    setCustomTracks(updatedCustom);
    setIsPlaying(true);
    activateTrackAt(updatedAll.length - 1, true, updatedAll);
  };

  const handleTriggerSync = () => {
    triggerTap();
    setSyncProgress(syncProgress >= 100 ? 0 : syncProgress);
    setIsSyncing(true);
  };

  const handleToggleScreenRecord = () => {
    triggerTap();
    setIsScreenRecording((prev) => {
      if (!prev) setScreenRecSeconds(0);
      return !prev;
    });
  };

  const handleToggleVoiceMemo = () => {
    triggerTap();
    setIsVoiceMemoActive((prev) => {
      if (!prev) setVoiceMemoSeconds(0);
      return !prev;
    });
  };

  const handleLockScreen = () => {
    triggerTap('lock');
    setIsControlCenterOpen(false);
    setIsIslandExpanded(false);
    setIsStandBy(false);
    setIsLocked(true);
  };

  const handleUnlockScreen = () => {
    triggerTap('unlock');
    setIsStandBy(false);
    setIsLocked(false);
  };

  const handleOpenPasscodeModal = (mode: PasscodeModalMode) => {
    triggerTap();
    setIsControlCenterOpen(false);
    setIsIslandExpanded(false);
    setPasscodeModalMode(mode);
  };

  const handlePasscodeModalComplete = (
    nextHash: string | null,
    mode: PasscodeModalMode,
  ) => {
    triggerTap(nextHash ? 'lock' : 'unlock');
    setPasscodeHash(nextHash);
    setPasscodeModalMode(null);
    setIslandBannerText(
      mode === 'remove'
        ? t(UI_COPY.passcode.removedNotice, locale)
        : t(UI_COPY.passcode.savedNotice, locale),
    );
  };

  const handleToggleTimer = () => {
    triggerTap();
    if (timerRemainingSec === 0) {
      setTimerRemainingSec(timerPresetSec);
    }
    setIsTimerRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    triggerTap();
    setIsTimerRunning(false);
    setTimerRemainingSec(timerPresetSec);
  };

  const handleSelectTimerPreset = (seconds: number) => {
    triggerTap();
    setIsTimerRunning(false);
    setTimerPresetSec(seconds);
    setTimerRemainingSec(seconds);
  };

  const handleToggleStopwatch = () => {
    triggerTap();
    setIsStopwatchRunning((prev) => !prev);
  };

  const handleLapStopwatch = () => {
    triggerTap();
    setStopwatchLaps((prev) => createStopwatchLap(prev, stopwatchElapsedSec));
  };

  const handleResetStopwatch = () => {
    triggerTap();
    setIsStopwatchRunning(false);
    setStopwatchElapsedSec(0);
    setStopwatchLaps([]);
  };

  const handleToggleGoal = (id: string) => {
    triggerTap();
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const nextDone = !g.done;
        return {
          ...g,
          done: nextDone,
          status: nextDone ? 'done' : 'active',
          progress: nextDone ? 100 : Math.min(90, g.progress),
          updatedAt: new Date().toISOString().slice(0, 10),
        };
      }),
    );
  };

  const handleAddGoal = (goal: SmartGoalItem) => {
    triggerTap();
    setGoals((prev) => [goal, ...prev]);
    setIslandBannerText(`Yangi maqsad qo‘shildi: ${goal.title.uz}`);
  };

  const handleUpdateGoal = (updated: SmartGoalItem) => {
    triggerTap();
    setGoals((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
  };

  const handleDeleteGoal = (id: string) => {
    triggerTap();
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const handleAddExperience = (item: ExperienceItem) => {
    triggerTap();
    setExperiences((prev) => [item, ...prev]);
  };

  const handleUpdateExperience = (item: ExperienceItem) => {
    triggerTap();
    setExperiences((prev) => prev.map((e) => (e.id === item.id ? item : e)));
  };

  const handleDeleteExperience = (id: string) => {
    triggerTap();
    setExperiences((prev) => prev.filter((e) => e.id !== id));
  };

  const handleAddMilestone = (m: TimelineMilestone) => {
    triggerTap();
    setMilestones((prev) => [m, ...prev]);
  };

  const handleUpdateMilestone = (m: TimelineMilestone) => {
    triggerTap();
    setMilestones((prev) => prev.map((item) => (item.id === m.id ? m : item)));
  };

  const handleDeleteMilestone = (id: string) => {
    triggerTap();
    setMilestones((prev) => prev.filter((m) => m.id !== id));
  };

  const handleAddCertificate = (cert: CertificateItem) => {
    triggerTap();
    setCertificates((prev) => [cert, ...prev]);
    setIslandBannerText(`Sertifikat qo‘shildi: ${cert.title}`);
  };

  const handleUpdateCertificate = (updated: CertificateItem) => {
    triggerTap();
    setCertificates((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleDeleteCertificate = (id: string) => {
    triggerTap();
    setCertificates((prev) => prev.filter((c) => c.id !== id));
  };

  const handleToggleActivityActive = (id: string) => {
    triggerTap();
    setActivities((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isActive: !a.isActive } : a)),
    );
  };

  const handleAddActivity = (item: ActivityItem) => {
    triggerTap();
    setActivities((prev) => [item, ...prev]);
    setIslandBannerText(`Faoliyat qo‘shildi: ${item.title}`);
  };

  const handleDeleteActivity = (id: string) => {
    triggerTap();
    setActivities((prev) => prev.filter((a) => a.id !== id));
  };

  const handleAddTestimonial = (item: TestimonialItem) => {
    triggerTap();
    setTestimonials((prev) => [item, ...prev]);
    setIslandBannerText(`Yangi sharh qo‘shildi: ${item.authorName}`);
  };

  const handleUpdateTestimonial = (updated: TestimonialItem) => {
    triggerTap();
    setTestimonials((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleDeleteTestimonial = (id: string) => {
    triggerTap();
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
  };

  const handleToggleFeaturedTestimonial = (id: string) => {
    triggerTap();
    setTestimonials((prev) =>
      prev.map((t) => (t.id === id ? { ...t, featured: !t.featured } : t)),
    );
  };

  const handleAddTrip = (trip: TripItem) => {
    triggerTap('unlock');
    setTrips((prev) => [trip, ...prev]);
    setBonusXp((prev) => prev + 30);
    setIslandBannerText(`Sayohat qo‘shildi va Galereyaga sinxronlandi: ${trip.destination} (+30 XP)`);
  };

  const handleUpdateTrip = (updated: TripItem) => {
    triggerTap();
    setTrips((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setIslandBannerText(`Sayohat yangilandi: ${updated.destination}`);
  };

  const handleDeleteTrip = (id: string) => {
    triggerTap();
    setTrips((prev) => prev.filter((t) => t.id !== id));
  };

  const handleToggleJoinTrip = (id: string) => {
    triggerTap('unlock');
    const target = trips.find((t) => t.id === id);
    if (!target) return;
    const nextJoined = !target.joined;
    setTrips((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              joined: nextJoined,
              participantsCount: Math.max(1, t.participantsCount + (nextJoined ? 1 : -1)),
            }
          : t,
      ),
    );
    if (nextJoined) {
      setBonusXp((prev) => prev + target.xpReward);
      setIslandBannerText(`${target.destination} sayohatiga qo‘shildingiz! +${target.xpReward} XP`);
    }
  };

  const handleTogglePackingItem = (tripId: string, itemId: string) => {
    triggerTap();
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId
          ? {
              ...t,
              checklist: t.checklist.map((c) =>
                c.id === itemId ? { ...c, packed: !c.packed } : c,
              ),
            }
          : t,
      ),
    );
  };

  const handleAddPhotosToTrip = (tripId: string, photos: readonly TripPhotoItem[]) => {
    if (!photos.length) return;
    triggerTap('unlock');
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId ? { ...t, photos: [...photos, ...t.photos] } : t,
      ),
    );
    setBonusXp((prev) => prev + 15);
    setIslandBannerText(`${photos.length} ta foto Galereya bilan sinxronlandi (+15 XP)`);
  };

  const handleRemovePhotoFromTrip = (tripId: string, photoId: string) => {
    triggerTap();
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId ? { ...t, photos: t.photos.filter((p) => p.id !== photoId) } : t,
      ),
    );
  };

  const handleSaveProject = (brief: AiProjectBrief, isEdit?: boolean) => {
    triggerTap();
    setSavedProjects((prev) => {
      if (isEdit && prev.some((p) => p.id === brief.id)) {
        return prev.map((p) => (p.id === brief.id ? brief : p));
      }
      return [brief, ...prev];
    });
    setIslandBannerText(`Loyiha saqlandi: ${brief.name}`);
  };

  const handleToggleProjectFavorite = (id: string) => {
    triggerTap();
    setSavedProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)),
    );
  };

  const handleCycleProjectStatus = (id: string) => {
    triggerTap();
    const order: ProjectStatus[] = ['Idea', 'WIP', 'Live'];
    setSavedProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextStatus = order[(order.indexOf(p.status) + 1) % order.length];
        return { ...p, status: nextStatus };
      }),
    );
  };

  const handleDuplicateProject = (id: string) => {
    triggerTap();
    setSavedProjects((prev) => {
      const target = prev.find((p) => p.id === id);
      if (!target) return prev;
      const copy: AiProjectBrief = {
        ...target,
        id: `ai-proj-${Date.now()}`,
        name: `${target.name} (Nusxa)`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      return [copy, ...prev];
    });
  };

  const handleDeleteProject = (id: string) => {
    triggerTap();
    setSavedProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAdvanceBook = (id: string) => {
    triggerTap();
    setBooks((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, readPages: Math.min(b.totalPages, b.readPages + 15) } : b,
      ),
    );
  };

  const handleToggleStudyTask = (id: string) => {
    triggerTap();
    setStudyTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const handleAddStudyTask = (title: string, subject: StudySubject = 'General', sourceResourceId?: string) => {
    triggerTap();
    setStudyTasks((prev) => [
      { id: `t-${Date.now()}`, title, done: false, subject, minutes: 25, sourceResourceId },
      ...prev,
    ]);
    if (sourceResourceId) {
      setIslandBannerText('Resurs Study Hub rejasiga qo‘shildi!');
    }
  };

  const handleDeleteStudyTask = (id: string) => {
    triggerTap();
    setStudyTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleToggleRecallItem = (id: string) => {
    triggerTap();
    setRecallItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, mastered: !item.mastered } : item)),
    );
  };

  const handleCompletePomodoroFocus = () => {
    triggerTap('unlock');
    setFocusSessionsCount((prev) => prev + 1);
    const today = new Date().toISOString().slice(0, 10);
    setStudyMeta((prev) => {
      const nextStreak = prev.lastCheckInDate === today ? prev.streakDays : prev.streakDays + 1;
      return {
        ...prev,
        streakDays: nextStreak,
        longestStreak: Math.max(prev.longestStreak, nextStreak),
        lastCheckInDate: today,
      };
    });
    setIslandBannerText(`Pomodoro yakunlandi! +${XP_RATES.focusSession * xpSummary.multiplier} XP`);
  };

  const handleRecordPracticeAnswer = (isCorrect: boolean) => {
    triggerTap();
    if (isCorrect) {
      setPracticeCorrect((prev) => prev + 1);
    }
  };

  const handleSavePracticeSession = (result: PracticeSessionResult) => {
    triggerTap('unlock');
    setPracticeHistory((prev) => [result, ...prev]);
    setIslandBannerText(`${result.title} saqlandi (${result.scorePercent}%)`);
  };

  const handleAddMistake = (entry: MistakeEntry) => {
    setMistakes((prev) => [entry, ...prev]);
  };

  const handleToggleMistakeReviewed = (id: string) => {
    triggerTap();
    setMistakes((prev) => prev.map((m) => (m.id === id ? { ...m, reviewed: !m.reviewed } : m)));
  };

  const handleToggleSaveResource = (id: string) => {
    triggerTap();
    setSavedResourceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleAddResource = (item: ResourceItem) => {
    triggerTap('unlock');
    setResources((prev) => [item, ...prev]);
  };

  const handleUpdateResource = (item: ResourceItem) => {
    triggerTap();
    setResources((prev) => {
      const exists = prev.some((r) => r.id === item.id);
      return exists ? prev.map((r) => (r.id === item.id ? item : r)) : [item, ...prev];
    });
  };

  const handleDeleteResource = (id: string) => {
    triggerTap();
    setResources((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSaveIntegration = (id: IntegrationId, value: string, secondaryValue?: string) => {
    triggerTap('unlock');
    const today = new Date().toISOString().slice(0, 10);
    setIntegrations((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, value, secondaryValue, connected: true, updatedAt: today }
          : item,
      ),
    );
    setIslandBannerText(`${id.toUpperCase()} integratsiyasi saqlandi!`);
  };

  const handleDisconnectIntegration = (id: IntegrationId) => {
    triggerTap();
    setIntegrations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, connected: false } : item)),
    );
  };

  const handleToggleSaveUniversity = (id: string) => {
    triggerTap();
    setSavedUniversityIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleToggleSectionVisibility = (id: SectionId) => {
    if (id === 'asosiy' || id === 'admin-panel') return;
    triggerTap();
    setHiddenSectionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handlePushAnnouncement = (title: string) => {
    triggerTap();
    setIslandBannerText(title);
    setNotifications((prev) => [
      {
        id: `admin-${Date.now()}`,
        title: { uz: title, en: title, ru: title },
        timeLabel: formatStatusTime(new Date()),
        unread: true,
      },
      ...prev,
    ]);
  };

  const xpSummary = calculateWorkspaceXp(
    {
      goalsDoneCount: goals.filter((g) => g.done).length,
      studyTasksDoneCount: studyTasks.filter((task) => task.done).length,
      practiceCorrectCount: practiceCorrect,
      bookPagesRead: books.reduce((sum, b) => sum + b.readPages, 0),
      savedUniversitiesCount: savedUniversityIds.length,
      focusSessionsCount,
      bonusXp,
    },
    activeUpgradeTier,
  );

  const handleEarnXp = (amount: number, reason: string) => {
    const safeAmount = Math.max(0, Math.round(amount));
    if (!safeAmount) return;
    triggerTap('unlock');
    setBonusXp((prev) => prev + safeAmount);
    setIslandBannerText(`+${safeAmount * xpSummary.multiplier} XP · ${reason}`);
  };

  const handleAdjustBonusXp = (delta: number, reason?: string) => {
    const rounded = Math.round(delta);
    if (!rounded) return;
    triggerTap(rounded > 0 ? 'unlock' : 'tap');
    setBonusXp((prev) => Math.max(0, prev + rounded));
    setIslandBannerText(
      `${rounded > 0 ? `+${rounded}` : rounded} XP${reason ? ` · ${reason}` : ''}`,
    );
  };

  const handleLogQuickFocusXp = () => {
    triggerTap();
    setFocusSessionsCount((prev) => prev + 1);
    setIslandBannerText(`+${formatXp(XP_RATES.focusSession * xpSummary.multiplier)} qo‘shildi!`);
  };

  const activeSection = getSectionById(activeSectionId);
  const activeSectionLabel = t(SECTION_LABELS[activeSection.id], locale);
  const unreadCount = countUnreadNotifications(notifications);
  const statusTime = formatStatusTime(nowDate);
  const statusDate = formatStatusDate(nowDate, locale);
  const searchContentItems: SearchContentItem[] = [
    ...savedProjects.slice(0, 6).map((p) => ({
      id: `proj-${p.id}`,
      title: p.name,
      subtitle: p.category,
      sectionId: 'loyihalar' as SectionId,
    })),
    ...certificates.slice(0, 4).map((c) => ({
      id: `cert-${c.id}`,
      title: c.title,
      subtitle: c.issuer,
      sectionId: 'certificates' as SectionId,
    })),
    ...resources.slice(0, 4).map((r) => ({
      id: `res-${r.id}`,
      title: r.title,
      subtitle: r.category,
      sectionId: 'resources-hub' as SectionId,
    })),
  ];

  return (
    <IPhoneFrame
      theme={theme}
      glassClarity={glassClarity}
      brightness={brightness}
      wallpaperId={wallpaperId}
      isFlashlightOn={isFlashlightOn}
      snowEnabled={snowSettings.enabled}
      windStrength={snowSettings.windStrength}
      garlandTheme={garlandTheme}
      layoutMode={layoutMode}
      pointerGlassReflex={ios27Settings.pointerGlassReflex}
    >
      {isLocked ? (
        <LockScreen
          locale={locale}
          accentColor={accentColor}
          statusTime={statusTime}
          statusDate={statusDate}
          batteryLevel={batteryLevel}
          isCharging={isCharging}
          isLowPower={isLowPower}
          isStandBy={isStandBy}
          onToggleStandBy={() => {
            triggerTap();
            setIsStandBy((prev) => !prev);
          }}
          isFlashlightOn={isFlashlightOn}
          onToggleFlashlight={() => {
            triggerTap();
            setIsFlashlightOn((prev) => !prev);
          }}
          passcodeHash={passcodeHash}
          onOpenPasscodeSetup={() => handleOpenPasscodeModal('set')}
          onResetPasscode={() => {
            triggerTap('unlock');
            setPasscodeHash(null);
          }}
          onUnlock={handleUnlockScreen}
          onOpenGalleryFromLock={() => {
            handleUnlockScreen();
            handleSelectSection('galereya');
          }}
          onTapSound={() => triggerTap()}
          isPlaying={isPlaying}
          track={currentTrack}
          onTogglePlay={handleTogglePlay}
          isTimerRunning={isTimerRunning}
          timerRemainingSec={timerRemainingSec}
          quickNote={quickNote}
        />
      ) : (
        <>
          {/* 1. Top: iPhone Dynamic Island & iOS 27.2 Status Row */}
          <DynamicIsland
            statusTime={statusTime}
            statusDate={statusDate}
            batteryLevel={batteryLevel}
            isCharging={isCharging}
            onToggleCharging={() => {
              triggerTap();
              setIsCharging((prev) => !prev);
            }}
            isLowPower={isLowPower}
            onToggleLowPower={() => {
              triggerTap();
              setIsLowPower((prev) => !prev);
            }}
            isWifiOn={isWifiOn}
            onToggleWifi={() => {
              triggerTap();
              setIsWifiOn((prev) => !prev);
            }}
            isCellularOn={isCellularOn}
            networkType={networkType}
            onToggleCellular={() => {
              triggerTap();
              setIsCellularOn((prev) => !prev);
            }}
            onCycleNetworkType={() => {
              triggerTap();
              setNetworkType((prev) => (prev === '5G' ? 'LTE' : '5G'));
            }}
            isBluetoothOn={isBluetoothOn}
            onToggleBluetooth={() => {
              triggerTap();
              setIsBluetoothOn((prev) => !prev);
            }}
            isFocusOn={isFocusOn}
            onToggleFocus={() => {
              triggerTap();
              setIsFocusOn((prev) => !prev);
            }}
            isLocationOn={isLocationOn}
            onToggleLocation={() => {
              triggerTap();
              setIsLocationOn((prev) => !prev);
            }}
            brightness={brightness}
            onChangeBrightness={(value) => setBrightness(clampPercent(value, 45, 100))}
            volume={volume}
            onChangeVolume={(value) => {
              const next = clampPercent(value, 0, 100);
              setVolume(next);
              if (next === 0) setIsMuted(true);
              else if (isMuted) setIsMuted(false);
            }}
            wallpaperId={wallpaperId}
            onChangeWallpaper={(id) => {
              triggerTap();
              setWallpaperId(id);
            }}
            accentColor={accentColor}
            onChangeAccentColor={(id) => {
              triggerTap();
              setAccentColor(id);
            }}
            isFlashlightOn={isFlashlightOn}
            onToggleFlashlight={() => {
              triggerTap();
              setIsFlashlightOn((prev) => !prev);
            }}
            isScreenRecording={isScreenRecording}
            screenRecSeconds={screenRecSeconds}
            onToggleScreenRecord={handleToggleScreenRecord}
            isVoiceMemoActive={isVoiceMemoActive}
            voiceMemoSeconds={voiceMemoSeconds}
            onToggleVoiceMemo={handleToggleVoiceMemo}
            isHapticSoundOn={isHapticSoundOn}
            onToggleHapticSound={() =>
              setIos27Settings((prev) => ({ ...prev, hapticFeedback: !prev.hapticFeedback }))
            }
            hasPasscode={Boolean(passcodeHash)}
            onOpenPasscodeModal={handleOpenPasscodeModal}
            onOpenTools={() => {
              triggerTap();
              setIsToolsOpen(true);
            }}
            onLockScreen={handleLockScreen}
            isControlCenterOpen={isControlCenterOpen}
            onToggleControlCenter={() => {
              triggerTap();
              setIsIslandExpanded(false);
              setIsControlCenterOpen((prev) => !prev);
            }}
            onCloseControlCenter={() => setIsControlCenterOpen(false)}
            activeSectionLabel={activeSectionLabel}
            isExpanded={isIslandExpanded}
            onToggleExpand={() => {
              triggerTap();
              setIsControlCenterOpen(false);
              setIsIslandExpanded((prev) => !prev);
            }}
            onOpenToTab={handleOpenIslandToTab}
            onClose={() => setIsIslandExpanded(false)}
            activeTab={activeIslandTab}
            onSelectTab={(tab) => {
              triggerTap();
              setActiveIslandTab(tab);
            }}
            locale={locale}
            onChangeLocale={(loc) => {
              triggerTap();
              setLocale(loc);
            }}
            theme={theme}
            onToggleTheme={() => {
              triggerTap();
              setIos27Settings((prev) => ({
                ...prev,
                themeMode: theme === 'dark' ? 'light' : 'dark',
              }));
            }}
            glassClarity={glassClarity}
            onToggleGlassClarity={() => {
              triggerTap();
              setGlassClarity((prev) => (prev === 'clear' ? 'tinted' : 'clear'));
            }}
            isMuted={isMuted}
            onToggleMute={() => setIsMuted((prev) => !prev)}
            weatherId={weatherId}
            liveWeather={liveWeather}
            onChangeWeatherId={(id) => {
              triggerTap();
              setWeatherId(id);
            }}
            tracks={allTracks}
            track={currentTrack}
            isPlaying={isPlaying}
            audioElapsedSec={audioElapsedSec}
            audioOutput={audioOutput}
            onChangeAudioOutput={(dev) => {
              triggerTap();
              setAudioOutput(dev);
            }}
            onSeekAudio={(sec) => {
              const clamped = clampAudioSeek(sec, currentTrack.durationSec);
              setAudioElapsedSec(clamped);
              setSeekRequest((prev) => ({ seq: (prev?.seq ?? 0) + 1, sec: clamped }));
            }}
            onTogglePlay={handleTogglePlay}
            onPrevTrack={() => handleSwitchTrack('prev')}
            onNextTrack={() => handleSwitchTrack('next')}
            onSelectTrack={handleSelectTrack}
            onAddYouTubeTrack={handleAddYouTubeTrack}
            isYouTubeVideoOpen={isYouTubeVideoOpen}
            onToggleYouTubeVideo={() => {
              triggerTap();
              setIsYouTubeVideoOpen((prev) => !prev);
            }}
            syncProgress={syncProgress}
            isSyncing={isSyncing}
            onTriggerSync={handleTriggerSync}
            notifications={notifications}
            unreadCount={unreadCount}
            islandBannerText={islandBannerText}
            onDismissBanner={() => setIslandBannerText(null)}
            onClearNotifications={() => setNotifications([])}
            onMarkRead={(id) =>
              setNotifications((items) =>
                items.map((item) =>
                  item.id === id ? { ...item, unread: false } : item,
                ),
              )
            }
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            onSelectSection={handleSelectSection}
            timerRemainingSec={timerRemainingSec}
            timerPresetSec={timerPresetSec}
            isTimerRunning={isTimerRunning}
            onToggleTimer={handleToggleTimer}
            onResetTimer={handleResetTimer}
            onSelectTimerPreset={handleSelectTimerPreset}
            onAdjustTimer={(deltaSec) => {
              triggerTap();
              setTimerRemainingSec((prev) => adjustTimerSeconds(prev, deltaSec));
              setTimerPresetSec((prev) => adjustTimerSeconds(prev, deltaSec));
            }}
            onLogQuickFocusXp={handleLogQuickFocusXp}
            onPushTestNotification={(customTitle?: string) => {
              triggerTap();
              const label =
                customTitle && customTitle.trim().length > 0
                  ? customTitle.trim()
                  : `Live signal · ${studyMeta.streakDays}d streak · ${formatXp(xpSummary.totalXp)}`;
              setIslandBannerText(label);
              setNotifications((prev) => [
                {
                  id: `live-${Date.now()}`,
                  title:
                    customTitle && customTitle.trim().length > 0
                      ? {
                          uz: customTitle.trim(),
                          en: customTitle.trim(),
                          ru: customTitle.trim(),
                        }
                      : {
                          uz: `Jonli yangilanish: ${studyMeta.streakDays} kunlik streak faol!`,
                          en: `Live signal: ${studyMeta.streakDays}d streak active!`,
                          ru: `Живое обновление: серия ${studyMeta.streakDays} дн.!`,
                        },
                  timeLabel: statusTime,
                  unread: true,
                },
                ...prev,
              ]);
            }}
            snowEnabled={snowSettings.enabled}
            onToggleSnow={() => {
              triggerTap();
              setSnowSettings((prev) => {
                const next = { ...prev, enabled: !prev.enabled };
                try {
                  localStorage.setItem(SNOW_SETTINGS_STORAGE_KEY, JSON.stringify(next));
                } catch {
                  // ignore
                }
                return next;
              });
            }}
            windStrength={snowSettings.windStrength}
            onChangeWindStrength={(windStrength) => {
              triggerTap();
              setSnowSettings((prev) => {
                const next = { ...prev, windStrength };
                try {
                  localStorage.setItem(SNOW_SETTINGS_STORAGE_KEY, JSON.stringify(next));
                } catch {
                  // ignore
                }
                return next;
              });
            }}
            onChangeBatteryLevel={(val) => setBatteryLevel(clampBatteryLevel(val))}
            powerMode={powerMode}
            onChangePowerMode={(mode) => {
              triggerTap();
              setPowerMode(mode);
              if (mode === 'eco') {
                setIsLowPower(true);
                setSnowSettings((prev) => ({ ...prev, windStrength: 'calm' }));
              } else {
                setIsLowPower(false);
              }
            }}
            onChangeNetworkType={(type) => {
              triggerTap();
              setNetworkType(type);
            }}
            garlandTheme={garlandTheme}
            onChangeGarlandTheme={(next) => {
              triggerTap();
              setGarlandTheme(next);
            }}
            quickNote={quickNote}
            onChangeQuickNote={setQuickNote}
            searchContentItems={searchContentItems}
            onPlayChime={() => ambientAudio.playChime(isHapticSoundOn)}
            onTriggerSnowburst={() => {
              triggerTap();
              ambientAudio.playChime(isHapticSoundOn);
              setSnowSettings({ enabled: true, windStrength: 'blizzard' });
              setIslandBannerText('Happy New Year 2027 · Snowburst!');
            }}
            streakDays={studyMeta.streakDays}
            goalsAvgProgress={
              goals.length > 0
                ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length)
                : 0
            }
            studyTasksDoneCount={studyTasks.filter((task) => task.done).length}
            studyTasksTotalCount={studyTasks.length}
            isSignedIn={isSignedIn}
            memberProfile={memberProfile}
            onToggleSignIn={() => {
              triggerTap();
              if (memberProfile) {
                setMemberProfile(null);
                try {
                  localStorage.removeItem(MEMBER_PROFILE_STORAGE_KEY);
                } catch {
                  // ignore
                }
              } else {
                setIsIslandExpanded(false);
                setIsJoinModalOpen(true);
              }
            }}
            activeUpgradeTier={activeUpgradeTier}
            totalXp={xpSummary.totalXp}
            xpLevel={xpSummary.levelInfo.level}
            activeSectionId={activeSectionId}
            activeSectionGroup={activeSection.group}
            pinnedSectionIds={pinnedSectionIds}
            onTogglePinSection={handleTogglePinSection}
            visitedCount={visitedSectionIds.length}
            totalSectionsCount={32 - hiddenSectionIds.length}
            activeSectionSeconds={sectionDurations[activeSectionId] ?? 0}
            stopwatchElapsedSec={stopwatchElapsedSec}
            isStopwatchRunning={isStopwatchRunning}
            stopwatchLaps={stopwatchLaps}
            onToggleStopwatch={handleToggleStopwatch}
            onLapStopwatch={handleLapStopwatch}
            onResetStopwatch={handleResetStopwatch}
            showLiveStatusBar={ios27Settings.showLiveStatusBar}
            statusBarStyle={ios27Settings.statusBarStyle}
            showStatusBarXpPill={ios27Settings.showStatusBarXpPill}
          />

          {/* 2. Middle: Liquid Glass Section Switching Bar */}
          <SectionBar
            activeSectionId={activeSectionId}
            onSelectSection={handleSelectSection}
            locale={locale}
            hiddenSectionIds={hiddenSectionIds}
            pinnedSectionIds={pinnedSectionIds}
            visitedSectionIds={visitedSectionIds}
            recentSectionIds={recentSectionIds}
            sectionNotes={sectionNotes}
            sectionDurations={sectionDurations}
            previousSectionId={sectionHistory[sectionHistory.length - 1] ?? null}
            onTogglePinSection={handleTogglePinSection}
            onMovePinSection={handleMovePinSection}
            onSaveSectionNote={handleSaveSectionNote}
            onApplyPinnedPreset={handleApplyPinnedPreset}
            onGoBackSection={handleGoBackSection}
            onOpenSearch={() => handleOpenIslandToTab('search')}
            onOpenTools={() => {
              triggerTap();
              setIsToolsOpen(true);
            }}
            onToggleTheme={() => {
              triggerTap();
              setIos27Settings((prev) => ({
                ...prev,
                themeMode: theme === 'dark' ? 'light' : 'dark',
              }));
            }}
            theme={theme}
          />

          {/* 3. Bottom: Rich Liquid Glass Section Viewport */}
          <SectionViewport
            activeSection={activeSection}
            locale={locale}
            onChangeLocale={(loc) => {
              triggerTap();
              setLocale(loc);
            }}
            theme={theme}
            onToggleTheme={() => {
              triggerTap();
              setIos27Settings((prev) => ({
                ...prev,
                themeMode: theme === 'dark' ? 'light' : 'dark',
              }));
            }}
            glassClarity={glassClarity}
            onToggleGlassClarity={() => {
              triggerTap();
              setGlassClarity((prev) => (prev === 'clear' ? 'tinted' : 'clear'));
            }}
            accentColor={accentColor}
            wallpaperId={wallpaperId}
            onChangeWallpaper={(id) => {
              triggerTap();
              setWallpaperId(id);
            }}
            onChangeAccentColor={(id) => {
              triggerTap();
              setAccentColor(id);
            }}
            isHapticSoundOn={isHapticSoundOn}
            onToggleHapticSound={() =>
              setIos27Settings((prev) => ({ ...prev, hapticFeedback: !prev.hapticFeedback }))
            }
            snowEnabled={snowSettings.enabled}
            onToggleSnow={() => {
              triggerTap();
              setSnowSettings((prev) => {
                const next = { ...prev, enabled: !prev.enabled };
                try {
                  localStorage.setItem(SNOW_SETTINGS_STORAGE_KEY, JSON.stringify(next));
                } catch {
                  // ignore
                }
                return next;
              });
            }}
            windStrength={snowSettings.windStrength}
            onChangeWindStrength={(windStrength) => {
              triggerTap();
              setSnowSettings((prev) => {
                const next = { ...prev, windStrength };
                try {
                  localStorage.setItem(SNOW_SETTINGS_STORAGE_KEY, JSON.stringify(next));
                } catch {
                  // ignore
                }
                return next;
              });
            }}
            hasPasscode={Boolean(passcodeHash)}
            onOpenPasscodeModal={handleOpenPasscodeModal}
            onNavigateSection={handleSelectSection}
            onOpenLockScreen={handleLockScreen}
            onOpenTools={() => {
              triggerTap();
              setIsToolsOpen(true);
            }}
            onOpenDynamicIsland={() => handleOpenIslandToTab('live')}
            memberProfile={memberProfile}
            onOpenJoinModal={() => {
              triggerTap();
              setIsJoinModalOpen(true);
            }}
            aboutProfile={aboutProfile}
            onUpdateAboutProfile={(next) => {
              triggerTap();
              setAboutProfile(next);
            }}
            experiences={experiences}
            onAddExperience={handleAddExperience}
            onUpdateExperience={handleUpdateExperience}
            onDeleteExperience={handleDeleteExperience}
            goals={goals}
            onToggleGoal={handleToggleGoal}
            onAddGoal={handleAddGoal}
            onUpdateGoal={handleUpdateGoal}
            onDeleteGoal={handleDeleteGoal}
            milestones={milestones}
            onAddMilestone={handleAddMilestone}
            onUpdateMilestone={handleUpdateMilestone}
            onDeleteMilestone={handleDeleteMilestone}
            certificates={certificates}
            onAddCertificate={handleAddCertificate}
            onUpdateCertificate={handleUpdateCertificate}
            onDeleteCertificate={handleDeleteCertificate}
            telegramConfig={{
              botToken: import.meta.env.VITE_TELEGRAM_BOT_TOKEN,
              chatId: import.meta.env.VITE_TELEGRAM_CHAT_ID,
            }}
            onEarnXp={handleEarnXp}
            onNotifyBanner={(msg) => setIslandBannerText(msg)}
            activities={activities}
            onToggleActivityActive={handleToggleActivityActive}
            onAddActivity={handleAddActivity}
            onDeleteActivity={handleDeleteActivity}
            testimonials={testimonials}
            onAddTestimonial={handleAddTestimonial}
            onUpdateTestimonial={handleUpdateTestimonial}
            onDeleteTestimonial={handleDeleteTestimonial}
            onToggleFeaturedTestimonial={handleToggleFeaturedTestimonial}
            trips={trips}
            onAddTrip={handleAddTrip}
            onUpdateTrip={handleUpdateTrip}
            onDeleteTrip={handleDeleteTrip}
            onToggleJoinTrip={handleToggleJoinTrip}
            onTogglePackingItem={handleTogglePackingItem}
            onAddPhotosToTrip={handleAddPhotosToTrip}
            onRemovePhotoFromTrip={handleRemovePhotoFromTrip}
            syncedTripMedia={syncedTripMedia}
            projects={savedProjects}
            onSaveProject={handleSaveProject}
            onToggleProjectFavorite={handleToggleProjectFavorite}
            onCycleProjectStatus={handleCycleProjectStatus}
            onDuplicateProject={handleDuplicateProject}
            onDeleteProject={handleDeleteProject}
            books={books}
            onAdvanceBook={handleAdvanceBook}
            studyTasks={studyTasks}
            onToggleStudyTask={handleToggleStudyTask}
            onAddStudyTask={handleAddStudyTask}
            onDeleteStudyTask={handleDeleteStudyTask}
            studyMeta={studyMeta}
            onUpdateStudyMeta={setStudyMeta}
            recallItems={recallItems}
            onToggleRecallItem={handleToggleRecallItem}
            onCompletePomodoroFocus={handleCompletePomodoroFocus}
            practiceCorrect={practiceCorrect}
            onRecordPracticeAnswer={handleRecordPracticeAnswer}
            practiceHistory={practiceHistory}
            onSavePracticeSession={handleSavePracticeSession}
            mistakes={mistakes}
            onAddMistake={handleAddMistake}
            onToggleMistakeReviewed={handleToggleMistakeReviewed}
            resources={resources}
            savedResourceIds={savedResourceIds}
            onToggleSaveResource={handleToggleSaveResource}
            onAddResource={handleAddResource}
            onUpdateResource={handleUpdateResource}
            onDeleteResource={handleDeleteResource}
            integrations={integrations}
            onSaveIntegration={handleSaveIntegration}
            onDisconnectIntegration={handleDisconnectIntegration}
            savedUniversityIds={savedUniversityIds}
            onToggleSaveUniversity={handleToggleSaveUniversity}
            hiddenSectionIds={hiddenSectionIds}
            onToggleSectionVisibility={handleToggleSectionVisibility}
            onPushAnnouncement={handlePushAnnouncement}
            activeUpgradeTier={activeUpgradeTier}
            onActivateUpgradeTier={(tier) => {
              triggerTap();
              setActiveUpgradeTier(tier);
            }}
            focusSessionsCount={focusSessionsCount}
            xpSummary={xpSummary}
            onLogQuickFocusXp={handleLogQuickFocusXp}
            ios27Settings={ios27Settings}
            onUpdateIos27Settings={(updater) => {
              triggerTap();
              setIos27Settings((prev) =>
                typeof updater === 'function' ? updater(prev) : updater,
              );
            }}
            onAdjustBonusXp={handleAdjustBonusXp}
          />

          <SiteFooter
            locale={locale}
            accentColor={accentColor}
            activeSectionId={activeSectionId}
            layoutMode={layoutMode}
            onToggleLayoutMode={() => {
              triggerTap();
              setLayoutMode((prev) => (prev === 'web' ? 'device' : 'web'));
            }}
            onSelectSection={handleSelectSection}
          />
        </>
      )}

      {/* Calculator & Quick Note Liquid Glass Modal */}
      <MiniToolsModal
        isOpen={isToolsOpen}
        onClose={() => setIsToolsOpen(false)}
        locale={locale}
        accentColor={accentColor}
        quickNote={quickNote}
        onChangeQuickNote={setQuickNote}
        onTapSound={() => triggerTap()}
      />

      {/* Lock Passcode Setup / Change / Remove Modal */}
      <PasscodeModal
        isOpen={passcodeModalMode !== null}
        mode={passcodeModalMode ?? 'set'}
        storedHash={passcodeHash}
        locale={locale}
        onClose={() => setPasscodeModalMode(null)}
        onComplete={handlePasscodeModalComplete}
        onTapSound={() => triggerTap()}
      />

      {/* Join & Automated Welcome Email Modal (Gmail / Apple Account) */}
      <MemberJoinModal
        isOpen={isJoinModalOpen}
        locale={locale}
        accentColor={accentColor}
        onClose={() => setIsJoinModalOpen(false)}
        onJoined={(member: MemberJoinRecord) => {
          const summary = {
            id: member.id,
            fullName: member.fullName,
            email: member.email,
            provider: member.provider,
          };
          setMemberProfile(summary);
          try {
            localStorage.setItem(MEMBER_PROFILE_STORAGE_KEY, JSON.stringify(summary));
          } catch {
            // ignore
          }
          setIslandBannerText(`Xush kelibsiz, ${member.fullName}!`);
          setNotifications((prev) => [
            {
              id: `welcome-${member.id}`,
              title: {
                uz: `Xush kelibsiz, ${member.fullName}! Sayt haqida xat tayyorlandi (${member.email})`,
                en: `Welcome, ${member.fullName}! Site intro dispatched (${member.email})`,
                ru: `Добро пожаловать, ${member.fullName}!`,
              },
              source: 'Welcome',
              timeLabel: formatStatusTime(new Date()),
              unread: true,
            },
            ...prev,
          ]);
        }}
        onTapSound={() => triggerTap()}
      />

      {/* Persistent YouTube Audio / Video Bridge */}
      <YouTubePlayerHost
        locale={locale}
        track={currentTrack}
        isPlaying={isPlaying}
        isMuted={isMuted}
        volume={volume}
        isVideoOpen={isYouTubeVideoOpen}
        onCloseVideo={() => setIsYouTubeVideoOpen(false)}
        seekRequest={seekRequest}
      />
    </IPhoneFrame>
  );
}
