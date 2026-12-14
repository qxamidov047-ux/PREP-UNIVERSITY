import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Bell,
  Calculator,
  Check,
  CloudSun,
  Crown,
  Disc,
  Disc3,
  Flame,
  Flashlight,
  GraduationCap,
  Lock,
  Mic,
  Moon,
  Pin,
  Search,
  Share2,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  StickyNote,
  Sun,
  Target,
  Timer,
  User,
  WifiOff,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { SECTION_LABELS, UI_COPY, t, type Locale } from '../utils/i18n';
import {
  formatDurationMMSS,
  getWeatherById,
  resolveIslandActivityState,
  type AudioOutputDevice,
  type AudioTrack,
  type IslandNotification,
  type IslandTabId,
  type StopwatchLap,
  type WeatherPreset,
} from '../utils/island';
import type { PasscodeModalMode } from '../utils/passcode';
import {
  formatDurationShort,
  getCategoryAuraTheme,
} from '../utils/sectionBarEngine';
import {
  formatStatusSeconds,
  getAccentPalette,
  getBatteryStatusVariant,
  type AccentColorId,
  type GlassClarity,
  type GlassTheme,
  type NetworkBadge,
  type SectionGroupId,
  type SectionId,
  type WallpaperId,
} from '../utils/sections';
import {
  WIND_PRESETS,
  cycleWindStrength,
  type WindStrength,
} from '../utils/snowPhysics';
import {
  INITIAL_HOLIDAY_GOALS_2027,
  convertTemp,
  formatClockDisplay,
  type HolidayGarlandTheme,
  type HolidayGoalItem,
  type PowerModeId,
  type TemperatureUnit,
} from '../utils/topBarTelemetry';
import type { UpgradeTierId } from '../utils/upgradeEngine';
import type { LiveWeatherData } from '../utils/weatherLive';
import { formatXp } from '../utils/xpEngine';
import { BatteryPopover } from './BatteryPopover';
import { ClockPopover } from './ClockPopover';
import { ControlCenter } from './ControlCenter';
import { HolidayNewYearLights } from './HolidayNewYearLights';
import { HolidayPopover } from './HolidayPopover';
import { NetworkPopover } from './NetworkPopover';
import { StatusBatteryIcon } from './StatusBatteryIcon';
import { WeatherPopover } from './WeatherPopover';
import { AudioWidget } from './island/AudioWidget';
import { LiveActivityWidget } from './island/LiveActivityWidget';
import { ProfileWidget } from './island/ProfileWidget';
import {
  SearchWidget,
  type SearchCommandAction,
  type SearchContentItem,
} from './island/SearchWidget';
import { SettingsWidget } from './island/SettingsWidget';
import { TimerWidget } from './island/TimerWidget';

interface DynamicIslandProps {
  statusTime: string;
  statusDate: string;
  batteryLevel: number;
  isCharging: boolean;
  onToggleCharging: () => void;
  isLowPower: boolean;
  onToggleLowPower: () => void;
  isWifiOn: boolean;
  onToggleWifi: () => void;
  isCellularOn: boolean;
  networkType: NetworkBadge;
  onToggleCellular: () => void;
  onCycleNetworkType: () => void;
  isBluetoothOn: boolean;
  onToggleBluetooth: () => void;
  isFocusOn: boolean;
  onToggleFocus: () => void;
  isLocationOn: boolean;
  onToggleLocation: () => void;
  brightness: number;
  onChangeBrightness: (value: number) => void;
  volume: number;
  onChangeVolume: (value: number) => void;
  wallpaperId: WallpaperId;
  onChangeWallpaper: (id: WallpaperId) => void;
  accentColor: AccentColorId;
  onChangeAccentColor: (id: AccentColorId) => void;
  isFlashlightOn: boolean;
  onToggleFlashlight: () => void;
  isScreenRecording: boolean;
  screenRecSeconds: number;
  onToggleScreenRecord: () => void;
  isVoiceMemoActive: boolean;
  voiceMemoSeconds: number;
  onToggleVoiceMemo: () => void;
  isHapticSoundOn: boolean;
  onToggleHapticSound: () => void;
  hasPasscode: boolean;
  onOpenPasscodeModal: (mode: PasscodeModalMode) => void;
  onOpenTools: () => void;
  onLockScreen: () => void;
  isControlCenterOpen: boolean;
  onToggleControlCenter: () => void;
  onCloseControlCenter: () => void;
  activeSectionLabel: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onOpenToTab: (tab: IslandTabId) => void;
  onClose: () => void;
  activeTab: IslandTabId;
  onSelectTab: (tab: IslandTabId) => void;
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  theme: GlassTheme;
  onToggleTheme: () => void;
  glassClarity: GlassClarity;
  onToggleGlassClarity: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  // Weather Flanking Widget
  weatherId: WeatherPreset['id'];
  onChangeWeatherId: (id: WeatherPreset['id']) => void;
  liveWeather?: LiveWeatherData | null;
  // Audio
  tracks: readonly AudioTrack[];
  track: AudioTrack;
  isPlaying: boolean;
  audioElapsedSec: number;
  audioOutput: AudioOutputDevice;
  onChangeAudioOutput: (device: AudioOutputDevice) => void;
  onSeekAudio: (sec: number) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSelectTrack: (index: number) => void;
  onAddYouTubeTrack: (videoId: string) => void;
  isYouTubeVideoOpen: boolean;
  onToggleYouTubeVideo: () => void;
  // Live & Notifications
  syncProgress: number;
  isSyncing: boolean;
  onTriggerSync: () => void;
  notifications: readonly IslandNotification[];
  unreadCount: number;
  islandBannerText: string | null;
  onDismissBanner: () => void;
  onClearNotifications: () => void;
  onMarkRead: (id: string) => void;
  // Search
  searchQuery: string;
  onChangeSearchQuery: (q: string) => void;
  onSelectSection: (id: SectionId) => void;
  // Timer
  timerRemainingSec: number;
  timerPresetSec: number;
  isTimerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onSelectTimerPreset: (sec: number) => void;
  onAdjustTimer?: (deltaSec: number) => void;
  onLogQuickFocusXp?: () => void;
  onPushTestNotification?: (customTitle?: string) => void;
  snowEnabled?: boolean;
  onToggleSnow?: () => void;
  windStrength?: WindStrength;
  onChangeWindStrength?: (wind: WindStrength) => void;
  streakDays?: number;
  goalsAvgProgress?: number;
  studyTasksDoneCount?: number;
  studyTasksTotalCount?: number;
  // Enhanced Top Bar Controls & Telemetry
  onChangeBatteryLevel?: (level: number) => void;
  powerMode?: PowerModeId;
  onChangePowerMode?: (mode: PowerModeId) => void;
  onChangeNetworkType?: (type: NetworkBadge) => void;
  garlandTheme?: HolidayGarlandTheme;
  onChangeGarlandTheme?: (theme: HolidayGarlandTheme) => void;
  quickNote?: string;
  onChangeQuickNote?: (note: string) => void;
  searchContentItems?: readonly SearchContentItem[];
  onPlayChime?: () => void;
  onTriggerSnowburst?: () => void;
  // Profile
  isSignedIn: boolean;
  memberProfile?: {
    fullName: string;
    email: string;
    provider: 'gmail' | 'apple' | 'email';
  } | null;
  onToggleSignIn: () => void;
  activeUpgradeTier?: UpgradeTierId;
  totalXp?: number;
  xpLevel?: number;
  // Section Dock & Stopwatch Bridge
  activeSectionId?: SectionId;
  activeSectionGroup?: SectionGroupId;
  pinnedSectionIds?: readonly SectionId[];
  onTogglePinSection?: (id: SectionId) => void;
  visitedCount?: number;
  totalSectionsCount?: number;
  activeSectionSeconds?: number;
  stopwatchElapsedSec?: number;
  isStopwatchRunning?: boolean;
  stopwatchLaps?: readonly StopwatchLap[];
  onToggleStopwatch?: () => void;
  onLapStopwatch?: () => void;
  onResetStopwatch?: () => void;
  // iOS 27 Chrome & Status Bar Settings
  showLiveStatusBar?: boolean;
  statusBarStyle?: '24h-5g' | '12h-minimal' | 'full-telemetry';
  showStatusBarXpPill?: boolean;
}

const ISLAND_TABS: ReadonlyArray<{
  id: IslandTabId;
  icon: typeof Disc3;
}> = [
  { id: 'audio', icon: Disc3 },
  { id: 'live', icon: Activity },
  { id: 'search', icon: Search },
  { id: 'timer', icon: Timer },
  { id: 'settings', icon: SlidersHorizontal },
  { id: 'profile', icon: User },
];

type TopBarPopoverId = 'none' | 'weather' | 'clock' | 'battery' | 'network' | 'holiday';

const GOALS_2027_STORAGE_KEY = 'ios27_goals_2027_v1';

export function DynamicIsland(props: DynamicIslandProps) {
  const headerRef = useRef<HTMLElement | null>(null);
  const [activePopover, setActivePopover] = useState<TopBarPopoverId>('none');
  const [use24h, setUse24h] = useState(true);
  const [showSeconds, setShowSeconds] = useState(true);
  const [tempUnit, setTempUnit] = useState<TemperatureUnit>('C');
  const [showIslandNote, setShowIslandNote] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [goals2027, setGoals2027] = useState<HolidayGoalItem[]>(() => {
    try {
      const raw = localStorage.getItem(GOALS_2027_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as HolidayGoalItem[];
      }
    } catch {
      // ignore
    }
    return [...INITIAL_HOLIDAY_GOALS_2027];
  });
  const [liveNow, setLiveNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(GOALS_2027_STORAGE_KEY, JSON.stringify(goals2027));
    } catch {
      // ignore
    }
  }, [goals2027]);

  const {
    statusTime,
    statusDate,
    batteryLevel,
    isCharging,
    onToggleCharging,
    isLowPower,
    onToggleLowPower,
    isWifiOn,
    onToggleWifi,
    isCellularOn,
    networkType,
    onToggleCellular,
    onCycleNetworkType,
    isBluetoothOn,
    onToggleBluetooth,
    isFocusOn,
    onToggleFocus,
    isLocationOn,
    onToggleLocation,
    brightness,
    onChangeBrightness,
    volume,
    onChangeVolume,
    wallpaperId,
    onChangeWallpaper,
    accentColor,
    onChangeAccentColor,
    isFlashlightOn,
    onToggleFlashlight,
    isScreenRecording,
    screenRecSeconds,
    onToggleScreenRecord,
    isVoiceMemoActive,
    voiceMemoSeconds,
    onToggleVoiceMemo,
    isHapticSoundOn,
    onToggleHapticSound,
    hasPasscode,
    onOpenPasscodeModal,
    onOpenTools,
    onLockScreen,
    isControlCenterOpen,
    onToggleControlCenter,
    onCloseControlCenter,
    activeSectionLabel,
    isExpanded,
    onToggleExpand,
    onOpenToTab,
    onClose,
    activeTab,
    onSelectTab,
    locale,
    onChangeLocale,
    theme,
    onToggleTheme,
    glassClarity,
    onToggleGlassClarity,
    isMuted,
    onToggleMute,
    weatherId,
    onChangeWeatherId,
    tracks,
    track,
    isPlaying,
    audioElapsedSec,
    audioOutput,
    onChangeAudioOutput,
    onSeekAudio,
    onTogglePlay,
    onPrevTrack,
    onNextTrack,
    onSelectTrack,
    onAddYouTubeTrack,
    isYouTubeVideoOpen,
    onToggleYouTubeVideo,
    syncProgress,
    isSyncing,
    onTriggerSync,
    notifications,
    unreadCount,
    islandBannerText,
    onDismissBanner,
    onClearNotifications,
    onMarkRead,
    searchQuery,
    onChangeSearchQuery,
    onSelectSection,
    timerRemainingSec,
    timerPresetSec,
    isTimerRunning,
    onToggleTimer,
    onResetTimer,
    onSelectTimerPreset,
    onAdjustTimer,
    onLogQuickFocusXp,
    onPushTestNotification,
    snowEnabled = true,
    onToggleSnow,
    windStrength = 'breeze',
    onChangeWindStrength,
    streakDays = 0,
    goalsAvgProgress = 0,
    studyTasksDoneCount = 0,
    studyTasksTotalCount = 0,
    onChangeBatteryLevel,
    powerMode = 'balanced',
    onChangePowerMode,
    onChangeNetworkType,
    garlandTheme = 'champagne',
    onChangeGarlandTheme,
    quickNote = '',
    onChangeQuickNote,
    searchContentItems = [],
    onPlayChime,
    onTriggerSnowburst,
    isSignedIn,
    memberProfile,
    onToggleSignIn,
    activeUpgradeTier = 'free',
    totalXp = 0,
    xpLevel = 1,
    activeSectionId = 'asosiy',
    activeSectionGroup = 'portfolio',
    pinnedSectionIds = [],
    onTogglePinSection,
    visitedCount = 1,
    totalSectionsCount = 32,
    activeSectionSeconds = 0,
    stopwatchElapsedSec = 0,
    isStopwatchRunning = false,
    stopwatchLaps = [],
    onToggleStopwatch,
    onLapStopwatch,
    onResetStopwatch,
    liveWeather = null,
    showLiveStatusBar = true,
    statusBarStyle = '24h-5g',
    showStatusBarXpPill = true,
  } = props;

  const togglePopover = (target: Exclude<TopBarPopoverId, 'none'>) => {
    if (isControlCenterOpen) onCloseControlCenter();
    if (isExpanded) onClose();
    setActivePopover((prev) => (prev === target ? 'none' : target));
  };

  useEffect(() => {
    if (!isExpanded && !isControlCenterOpen && activePopover === 'none') return;
    const handlePointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        if (isControlCenterOpen) onCloseControlCenter();
        if (isExpanded) onClose();
        if (activePopover !== 'none') setActivePopover('none');
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && activePopover !== 'none') {
        setActivePopover('none');
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isExpanded, isControlCenterOpen, activePopover, onClose, onCloseControlCenter]);

  const palette = getAccentPalette(accentColor);
  const weatherPreset = getWeatherById(weatherId);
  const weather = liveWeather
    ? {
        ...weatherPreset,
        tempC: liveWeather.tempC,
        windKmh: liveWeather.windKmh,
        humidityPct: liveWeather.humidityPct,
        icon: liveWeather.icon,
        condition: liveWeather.condition,
        highC: liveWeather.highC,
        lowC: liveWeather.lowC,
      }
    : weatherPreset;
  const WeatherIcon =
    weather.icon === 'sun' ? Sun : weather.icon === 'cloud-sun' ? CloudSun : Moon;
  const batteryVariant = getBatteryStatusVariant(batteryLevel, {
    isCharging,
    isLowPower,
  });
  const statusSeconds = formatStatusSeconds(liveNow);
  const { main: clockMain, suffix: clockSuffix } = formatClockDisplay(liveNow, use24h);
  const [clockHours = statusTime, clockMinutes = ''] = clockMain.split(':');
  const displayWeatherTemp = convertTemp(weather.tempC, tempUnit);

  const searchCommands: readonly SearchCommandAction[] = [
    {
      id: 'toggle-theme',
      label: { uz: 'Yorug‘ / Tungi mavzu', en: 'Toggle Dark / Light Theme', ru: 'Сменить тему' },
      keywords: 'theme dark light appearance mode mavzu',
      run: () => {
        onToggleTheme();
        onClose();
      },
    },
    {
      id: 'cycle-wind',
      label: { uz: 'Qor va shamol rejimini almashtirish', en: 'Cycle Wind & Snowfall', ru: 'Переключить метель' },
      keywords: 'snow wind blizzard storm qor shamol',
      run: () => {
        onChangeWindStrength?.(cycleWindStrength(windStrength));
        onClose();
      },
    },
    {
      id: 'start-pomodoro',
      label: { uz: '25 daqiqa Pomodoro boshlash', en: 'Start 25m Focus Timer', ru: 'Запустить 25м фокус' },
      keywords: 'timer focus pomodoro 25m taymer',
      run: () => {
        onSelectTimerPreset(25 * 60);
        onSelectTab('timer');
      },
    },
    {
      id: 'snowburst-2027',
      label: { uz: '2027 Qor bo‘roni effekti', en: 'Trigger 2027 Snowburst', ru: 'Запустить снегопад 2027' },
      keywords: '2027 new year snowburst bayram',
      run: () => {
        onTriggerSnowburst?.();
        onClose();
      },
    },
    {
      id: 'eco-power',
      label: { uz: 'Eco energiya rejimi', en: 'Enable Eco Power Mode', ru: 'Включить эко-режим' },
      keywords: 'battery eco power low batareya',
      run: () => {
        onChangePowerMode?.('eco');
        onClose();
      },
    },
    {
      id: 'lock-screen',
      label: { uz: 'Ekranni qulflash', en: 'Lock Screen', ru: 'Заблокировать экран' },
      keywords: 'lock screen passcode qulf',
      run: () => {
        onClose();
        onLockScreen();
      },
    },
  ];

  const audioProgress = Math.min(1, audioElapsedSec / Math.max(1, track.durationSec));
  const timerProgress = Math.min(1, timerRemainingSec / Math.max(1, timerPresetSec));
  const sectionExplorationRatio = Math.min(1, visitedCount / Math.max(1, totalSectionsCount));
  const activeAura = getCategoryAuraTheme(activeSectionGroup);
  const isCurrentPinned = pinnedSectionIds.includes(activeSectionId);

  const activityState = resolveIslandActivityState({
    isScreenRecording,
    isVoiceMemoActive,
    isTimerRunning,
    isStopwatchRunning,
    isPlaying,
  });

  // Compact Dynamic Island readout: Alert Banner Morph -> Primary Activity -> Active Section
  const hasBanner = Boolean(islandBannerText) && !isScreenRecording;
  const compactCenterContent = hasBanner ? (
    <span
      data-testid="island-alert-banner"
      className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-semibold tracking-tight text-sky-200 whitespace-nowrap truncate max-w-full"
    >
      <Bell className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
      <span className="truncate">{islandBannerText}</span>
    </span>
  ) : activityState.primary === 'recording' ? (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-semibold tracking-tight text-rose-300 tabular-nums whitespace-nowrap">
      <Disc className="w-3.5 h-3.5 text-rose-400 shrink-0" aria-hidden="true" />
      <span>{formatDurationMMSS(screenRecSeconds)}</span>
    </span>
  ) : activityState.primary === 'voice' ? (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-semibold tracking-tight text-amber-200 tabular-nums whitespace-nowrap">
      <Mic className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
      <span>{formatDurationMMSS(voiceMemoSeconds)}</span>
    </span>
  ) : activityState.primary === 'timer' ? (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-semibold tracking-tight text-amber-200 tabular-nums whitespace-nowrap">
      <Timer className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
      <span>{formatDurationMMSS(timerRemainingSec)}</span>
    </span>
  ) : activityState.primary === 'stopwatch' ? (
    <span
      data-testid="island-compact-stopwatch"
      className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-semibold tracking-tight text-cyan-200 tabular-nums whitespace-nowrap"
    >
      <Timer className="w-3.5 h-3.5 text-cyan-300 animate-pulse shrink-0" aria-hidden="true" />
      <span>{formatDurationMMSS(stopwatchElapsedSec)}</span>
    </span>
  ) : activityState.primary === 'audio' ? (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-medium tracking-tight text-sky-200 whitespace-nowrap max-w-[78px] sm:max-w-[138px] truncate">
      <span aria-hidden="true" className="inline-flex items-end gap-[2px] h-3 shrink-0">
        <span className={`w-[2px] h-2.5 rounded-full bg-sky-300 ${!isMuted && volume > 0 ? 'eq-bar-1' : 'scale-y-50'}`} />
        <span className={`w-[2px] h-3 rounded-full bg-sky-200 ${!isMuted && volume > 0 ? 'eq-bar-2' : 'scale-y-75'}`} />
        <span className={`w-[2px] h-2 rounded-full bg-sky-300 ${!isMuted && volume > 0 ? 'eq-bar-3' : 'scale-y-40'}`} />
        <span className={`w-[2px] h-2.5 rounded-full bg-sky-200 ${!isMuted && volume > 0 ? 'eq-bar-4' : 'scale-y-60'}`} />
      </span>
      <span className="truncate">{track.title}</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-medium tracking-tight text-white/95 whitespace-nowrap truncate max-w-full">
      <span aria-hidden="true" className="hidden sm:inline-flex items-end gap-[2px] h-3 shrink-0 opacity-95">
        <span className="w-[2px] h-2.5 rounded-full bg-sky-300 eq-bar-1" />
        <span className="w-[2px] h-3 rounded-full bg-emerald-300 eq-bar-2" />
        <span className="w-[2px] h-2 rounded-full bg-sky-200 eq-bar-3" />
        <span className="w-[2px] h-2.5 rounded-full bg-cyan-300 eq-bar-4" />
      </span>
      <span className="truncate">{activeSectionLabel}</span>
    </span>
  );

  // Split Mini-Capsule Geometry & Colors
  const showSplitCapsule = !isExpanded && activityState.split !== null;
  const splitTargetTab = activityState.splitTab;
  const splitProgress =
    activityState.split === 'recording' || activityState.split === 'voice'
      ? 0.72
      : activityState.split === 'timer'
        ? timerProgress
        : activityState.split === 'stopwatch'
          ? (stopwatchElapsedSec % 60) / 60
          : audioProgress;
  const compactBarRatio =
    activityState.primary === 'timer'
      ? timerProgress
      : activityState.primary === 'stopwatch'
        ? (stopwatchElapsedSec % 60) / 60
        : activityState.primary === 'audio'
          ? audioProgress
          : sectionExplorationRatio;
  const ringCircumference = 2 * Math.PI * 14.5;
  const ringDashOffset = ringCircumference * (1 - splitProgress);
  const ringStroke =
    activityState.split === 'recording'
      ? '#fb7185'
      : activityState.split === 'stopwatch'
        ? '#22d3ee'
        : activityState.split === 'timer' || activityState.split === 'voice'
          ? '#fbbf24'
          : palette.strokeHex;

  // Optical border glow on compact pill matching active activity
  const pillGlowClass = hasBanner
    ? 'border-sky-300/45 shadow-[0_8px_28px_rgba(56,189,248,0.28),inset_0_1px_0.5px_rgba(255,255,255,0.3)]'
    : activityState.primary === 'recording'
      ? 'border-rose-400/45 shadow-[0_8px_28px_rgba(244,63,94,0.28),inset_0_1px_0.5px_rgba(255,255,255,0.24)]'
      : activityState.primary === 'stopwatch'
        ? 'border-cyan-300/45 shadow-[0_8px_26px_rgba(34,211,238,0.26),inset_0_1px_0.5px_rgba(255,255,255,0.26)]'
        : activityState.primary === 'timer' || activityState.primary === 'voice'
          ? 'border-amber-300/40 shadow-[0_8px_26px_rgba(251,191,36,0.24),inset_0_1px_0.5px_rgba(255,255,255,0.24)]'
          : activityState.primary === 'audio'
            ? 'border-sky-300/35 shadow-[0_8px_26px_rgba(56,189,248,0.22),inset_0_1px_0.5px_rgba(255,255,255,0.24)]'
            : 'border-white/16 shadow-[0_8px_24px_rgba(0,0,0,0.45),inset_0_1px_0.5px_rgba(255,255,255,0.24)]';

  const windLabelMap: Record<WindStrength, { uz: string; en: string; ru: string }> = {
    calm: { uz: 'Shabada', en: 'Calm', ru: 'Штиль' },
    breeze: { uz: 'Shamol', en: 'Breeze', ru: 'Бриз' },
    gusty: { uz: 'Kuchli', en: 'Gusty', ru: 'Порывы' },
    blizzard: { uz: 'Bo‘ron', en: 'Blizzard', ru: 'Метель' },
  };
  const nextLocale = locale === 'uz' ? 'en' : locale === 'en' ? 'ru' : 'uz';

  const effectiveUse24h = statusBarStyle === '12h-minimal' ? false : use24h;
  const isMinimalStatus = statusBarStyle === '12h-minimal';
  const showFullTelemetry = statusBarStyle === 'full-telemetry';

  return (
    <header ref={headerRef} className="relative z-30 flex flex-col items-center w-full gap-1.5" data-status-bar-visible={showLiveStatusBar ? 'true' : 'false'}>
      {/* Row 1: Top-Left Live Workspace Telemetry & Storm Strip + Top-Right Champagne "Happy New Year" */}
      <div className="w-full flex items-center justify-end sm:justify-between gap-2 px-0.5 sm:px-2">
        <div
          data-testid="top-live-telemetry-bar"
          className={`topbar-live-bar live-sheen-delay-1 ${showLiveStatusBar ? 'hidden sm:flex' : 'hidden'} items-center gap-0.5 h-[30px] p-[2.5px] rounded-full liquid-glass-bar bg-white/55 dark:bg-white/[0.08] border border-white/55 dark:border-white/16 shrink-0`}
        >
          {showStatusBarXpPill && (
            <button
              type="button"
              onClick={() => {
                setActivePopover('none');
                onSelectSection('progress');
              }}
              data-testid="top-xp-btn"
              aria-label={`Progress XP: ${formatXp(totalXp)}`}
              className="inline-flex items-center gap-1 h-6 px-2 rounded-full text-[11px] font-semibold tabular-nums bg-amber-500/18 hover:bg-amber-500/28 text-amber-800 dark:text-amber-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5 text-amber-500 dark:text-amber-300 live-flame-flicker shrink-0" aria-hidden="true" />
              <span>{streakDays}d</span>
              <span className="opacity-40 hidden md:inline">·</span>
              <span className="hidden md:inline">Lv.{xpLevel}</span>
              <span className="opacity-40">·</span>
              <span>{formatXp(totalXp)}</span>
            </button>
          )}

          {onChangeWindStrength && (
            <button
              type="button"
              onClick={() => onChangeWindStrength(cycleWindStrength(windStrength))}
              data-testid="top-wind-cycle-btn"
              aria-label={`Wind: ${WIND_PRESETS[windStrength].labelUz}`}
              className="inline-flex items-center gap-1 h-6 px-2 rounded-full text-[11px] font-medium bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-800 dark:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Wind className="w-3 h-3 live-wind-gust shrink-0" aria-hidden="true" />
              <span>{t(windLabelMap[windStrength], locale)}</span>
              <span className="hidden lg:inline opacity-65 tabular-nums">· {weather.windKmh} km/h</span>
            </button>
          )}

          {onLogQuickFocusXp && (
            <button
              type="button"
              onClick={onLogQuickFocusXp}
              data-testid="top-quick-xp-btn"
              aria-label="+25 XP"
              className="inline-flex items-center gap-0.5 h-6 px-2 rounded-full text-[10.5px] font-bold bg-emerald-500/18 hover:bg-emerald-500/28 text-emerald-700 dark:text-emerald-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-3 h-3 live-zap-pulse shrink-0" aria-hidden="true" />
              <span>+XP</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setActivePopover('none');
              onSelectSection('goals');
            }}
            data-testid="top-goals-btn"
            aria-label="Goals"
            className="hidden md:inline-flex items-center gap-1.5 h-6 px-2 rounded-full text-[11px] font-semibold tabular-nums text-sky-700 dark:text-sky-200 hover:bg-white/55 dark:hover:bg-white/14 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="relative inline-flex items-center justify-center w-3.5 h-3.5 shrink-0" aria-hidden="true">
              <svg className="w-3.5 h-3.5 -rotate-90" viewBox="0 0 16 16">
                <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2" />
                <circle
                  cx="8"
                  cy="8"
                  r="6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={37.7}
                  strokeDashoffset={37.7 * (1 - Math.max(0, Math.min(100, goalsAvgProgress)) / 100)}
                />
              </svg>
              <span className="absolute w-1 h-1 rounded-full bg-sky-400 live-breath-dot" />
            </span>
            <span>{goalsAvgProgress}%</span>
          </button>
        </div>

        <HolidayNewYearLights
          theme={theme}
          garlandTheme={garlandTheme}
          isPopoverOpen={activePopover === 'holiday'}
          onTogglePopover={() => togglePopover('holiday')}
        />
      </div>

      {/* Row 2: iOS 27.2 Top Status Row: Left Flanking Zone + Center Dynamic Island + Right Flanking Zone */}
      <div className="w-full grid grid-cols-[auto_minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1 sm:gap-2 px-0.5 sm:px-2 min-h-[44px]">
        {/* LEFT FLANKING ZONE */}
        <div
          data-testid="top-left-cluster"
          className={`${showLiveStatusBar ? 'flex' : 'opacity-0 pointer-events-none select-none flex'} items-center justify-start gap-1 sm:gap-1.5 min-w-0 transition-opacity`}
        >
          {/* Far Left: Liquid Glass Clock Capsule (opens ClockPopover) + Lock + Seconds + Date + GPS */}
          <div className="topbar-live-bar inline-flex items-center gap-0.5 sm:gap-1 min-w-0 shrink-0 h-[28px] sm:h-[34px] px-1.5 sm:px-2 rounded-full liquid-glass-bar bg-white/55 dark:bg-white/10 border border-white/55 dark:border-white/16">
            <span aria-hidden="true" className="hidden sm:inline-flex relative h-2 w-2 shrink-0 ml-0.5 items-center justify-center">
              <span className="live-breath-dot relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>

            <button
              type="button"
              onClick={() => togglePopover('clock')}
              data-testid="status-time"
              aria-expanded={activePopover === 'clock'}
              aria-label={t({ uz: 'Soat studiyasi', en: 'Clock Studio', ru: 'Часы и тайминг' }, locale)}
              className={`inline-flex items-center gap-0.5 text-[11px] sm:text-[13px] font-bold tracking-tight tabular-nums select-none shrink-0 whitespace-nowrap min-h-[24px] sm:min-h-[28px] px-1 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                activePopover === 'clock'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              {clockMinutes ? (
                <>
                  <span>{effectiveUse24h ? clockHours : formatClockDisplay(liveNow, false).main.split(':')[0]}</span>
                  <span className="clock-colon-pulse opacity-90" aria-hidden="true">
                    :
                  </span>
                  <span>{clockMinutes}</span>
                </>
              ) : (
                <span>{clockMain}</span>
              )}
              {showSeconds && !isMinimalStatus && (
                <span
                  data-testid="status-seconds"
                  className={`clock-seconds-live hidden xl:inline text-[10px] font-semibold tabular-nums ml-0.5 ${
                    activePopover === 'clock' ? 'opacity-80' : 'text-sky-600 dark:text-sky-300'
                  }`}
                >
                  :{statusSeconds}
                </span>
              )}
              {(!effectiveUse24h || clockSuffix) && (
                <span className="text-[9.5px] font-semibold opacity-75 ml-0.5">
                  {clockSuffix || formatClockDisplay(liveNow, false).suffix}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onLockScreen}
              data-testid="status-lock-btn"
              aria-label={t(UI_COPY.controlCenter.lockScreen, locale)}
              className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-full text-slate-600 dark:text-white/65 hover:bg-white/50 dark:hover:bg-white/14 transition-colors cursor-pointer shrink-0"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
            </button>

            {!isMinimalStatus && (
              <span
                className="hidden xl:inline text-[10.5px] font-medium text-slate-600 dark:text-white/75 whitespace-nowrap shrink-0 select-none pl-1.5 border-l border-slate-900/12 dark:border-white/16"
                data-testid="status-date"
              >
                {statusDate}
              </span>
            )}
            {showFullTelemetry && (
              <span className="hidden 2xl:inline text-[10px] font-semibold text-sky-600 dark:text-sky-300 pl-1.5 border-l border-slate-900/12 dark:border-white/16 whitespace-nowrap">
                {batteryLevel}% · {networkType}
              </span>
            )}

            <button
              type="button"
              onClick={onToggleLocation}
              data-testid="status-location-btn"
              aria-pressed={isLocationOn}
              aria-label={t(UI_COPY.controlCenter.location, locale)}
              className={`hidden 2xl:inline-flex items-center justify-center w-6 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                isLocationOn
                  ? 'text-sky-600 dark:text-sky-300 bg-sky-500/12'
                  : 'text-slate-400 dark:text-white/35 hover:bg-white/40 dark:hover:bg-white/10'
              }`}
            >
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" className={isLocationOn ? 'live-float-slow' : ''}>
                <path
                  d="M10.7 1.3L1.4 5.2C0.95 5.39 0.99 6.04 1.46 6.18L5.1 7.25L6.17 10.89C6.31 11.36 6.96 11.4 7.15 10.95L11.05 1.65C11.18 1.34 1.01 1.17 10.7 1.3Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          </div>

          {/* Left Flanking Liquid Glass Pill (Weather, Focus, Timer, Snow, Wind) */}
          <div className="topbar-live-bar live-sheen-delay-2 hidden md:flex items-center gap-0.5 h-[34px] p-[3px] rounded-full liquid-glass-bar bg-white/50 dark:bg-white/10 border border-white/55 dark:border-white/16 shrink-0">
            <button
              type="button"
              onClick={() => togglePopover('weather')}
              data-testid="weather-pill-btn"
              aria-expanded={activePopover === 'weather'}
              aria-label={`${t(UI_COPY.weather.title, locale)}: ${t(weather.city, locale)} ${displayWeatherTemp}°${tempUnit}`}
              className={`inline-flex items-center gap-1 h-7 px-2 rounded-full text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                activePopover === 'weather'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm'
                  : weather.icon === 'sun'
                    ? 'bg-gradient-to-r from-amber-400/20 to-orange-300/12 text-slate-900 dark:text-white hover:from-amber-400/32 hover:to-orange-300/22'
                    : 'bg-gradient-to-r from-sky-400/20 to-indigo-400/12 text-slate-900 dark:text-white hover:from-sky-400/32 hover:to-indigo-400/22'
              }`}
            >
              <WeatherIcon
                className={`w-3.5 h-3.5 shrink-0 ${
                  weather.icon === 'sun'
                    ? 'text-amber-500 dark:text-amber-300 live-spin-slow'
                    : 'text-sky-600 dark:text-sky-300 live-float-slow'
                }`}
                aria-hidden="true"
              />
              <span className="tabular-nums font-bold">{displayWeatherTemp}°</span>
            </button>

            <button
              type="button"
              onClick={onToggleFocus}
              data-testid="status-focus-btn"
              aria-pressed={isFocusOn}
              aria-label={t(UI_COPY.controlCenter.focus, locale)}
              className={`inline-flex items-center justify-center gap-1 h-7 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                isFocusOn
                  ? 'px-2 bg-violet-500/25 text-violet-700 dark:bg-violet-400/28 dark:text-violet-200'
                  : 'w-7 text-slate-700 hover:text-slate-950 hover:bg-white/60 dark:text-white/75 dark:hover:text-white dark:hover:bg-white/16'
              }`}
            >
              <Moon className={`w-3.5 h-3.5 shrink-0 ${isFocusOn ? 'fill-current animate-pulse' : ''}`} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePopover('none');
                onOpenToTab('timer');
              }}
              data-testid="left-timer-btn"
              aria-label={t(UI_COPY.islandTabs.timer, locale)}
              className={`hidden xl:inline-flex items-center gap-1 h-7 px-1.5 rounded-full text-[10.5px] font-medium tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                isTimerRunning
                  ? 'bg-amber-400/25 text-amber-800 dark:text-amber-200'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-white/60 dark:text-white/75 dark:hover:text-white dark:hover:bg-white/16'
              }`}
            >
              <Timer className={`w-3 h-3 shrink-0 ${isTimerRunning ? 'animate-pulse' : ''}`} aria-hidden="true" />
              <span>{formatDurationMMSS(timerRemainingSec)}</span>
            </button>

            {onToggleSnow && (
              <button
                type="button"
                onClick={onToggleSnow}
                data-testid="left-snow-btn"
                aria-pressed={snowEnabled}
                aria-label={t({ uz: 'Qor animatsiyasi', en: 'Snowfall', ru: 'Снегопад' }, locale)}
                className={`hidden lg:inline-flex items-center justify-center w-7 h-7 rounded-full transition-colors cursor-pointer ${
                  snowEnabled
                    ? 'bg-cyan-500/24 text-cyan-700 dark:bg-cyan-400/28 dark:text-cyan-200'
                    : 'text-slate-600 dark:text-white/60 hover:bg-white/60 dark:hover:bg-white/16'
                }`}
              >
                <Snowflake
                  className={`w-3.5 h-3.5 shrink-0 ${snowEnabled ? 'live-spin-slow' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}

            {onChangeWindStrength && (
              <button
                type="button"
                onClick={() => onChangeWindStrength(cycleWindStrength(windStrength))}
                data-testid="left-wind-btn"
                aria-label={`Wind: ${WIND_PRESETS[windStrength].labelUz}`}
                className={`hidden lg:inline-flex items-center justify-center w-7 h-7 rounded-full transition-colors cursor-pointer ${
                  windStrength === 'blizzard' || windStrength === 'gusty'
                    ? 'bg-sky-500/22 text-sky-700 dark:bg-sky-400/25 dark:text-sky-200'
                    : 'text-slate-600 dark:text-white/60 hover:bg-white/60 dark:hover:bg-white/16'
                }`}
              >
                <Wind className="w-3.5 h-3.5 live-wind-gust shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* CENTER DYNAMIC ISLAND + DUAL SPLIT CAPSULE */}
        <div className="flex items-center justify-center gap-1 sm:gap-1.5 shrink-0 min-w-0 max-w-full">
          {!isExpanded ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setActivePopover('none');
                  if (hasBanner) {
                    onDismissBanner();
                    onOpenToTab('live');
                  } else {
                    onToggleExpand();
                  }
                }}
                aria-expanded="false"
                aria-label={`Prepare to University 2027-2035, ${activeSectionLabel}`}
                data-testid="dynamic-island-trigger"
                className="group relative min-h-[38px] sm:min-h-[40px] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 rounded-full cursor-pointer min-w-0 max-w-full"
              >
                <span
                  className={`topbar-live-bar island-live-aura relative flex items-center justify-between gap-1 sm:gap-2.5 h-[28px] sm:h-[36px] min-w-[74px] sm:min-w-[156px] lg:min-w-[188px] px-2 sm:px-3 rounded-full bg-[#06070a] border transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] group-active:scale-[0.98] ${
                    showSplitCapsule
                      ? 'max-w-[100px] sm:max-w-[184px] lg:max-w-[216px]'
                      : 'max-w-[122px] sm:max-w-[200px] lg:max-w-[234px]'
                  } ${pillGlowClass}`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full ring-1 shrink-0 ${
                      isScreenRecording
                        ? 'bg-rose-500 ring-rose-300/70 live-breath-dot'
                        : isVoiceMemoActive
                          ? 'bg-amber-400 ring-amber-200/70 live-breath-dot'
                          : 'hidden sm:block bg-sky-400/80 ring-sky-300/60 live-breath-dot'
                    }`}
                  />

                  <span className="min-w-0 truncate flex items-center justify-center">
                    {compactCenterContent}
                  </span>

                  <span className="flex items-center gap-1.5 shrink-0">
                    {activeUpgradeTier !== 'free' && (
                      <span
                        data-testid="island-upgrade-badge"
                        className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold uppercase"
                      >
                        <Crown className="w-2.5 h-2.5" aria-hidden="true" />
                        <span>{activeUpgradeTier}</span>
                      </span>
                    )}
                    {!isFocusOn && unreadCount > 0 && !isScreenRecording && !hasBanner && (
                      <span
                        data-testid="island-unread-badge"
                        className={`items-center gap-0.5 text-[11px] font-semibold text-sky-300 tabular-nums ${
                          activityState.primary === 'section' ? 'inline-flex' : 'hidden sm:inline-flex'
                        }`}
                      >
                        <Bell className="w-3 h-3 live-bell-swing" aria-hidden="true" />
                        <span>{unreadCount}</span>
                      </span>
                    )}

                    <span
                      aria-hidden="true"
                      className="relative flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#0d1424] ring-1 ring-sky-300/30 shrink-0"
                    >
                      <span className="w-2 h-2 rounded-full bg-gradient-to-tr from-indigo-900 via-sky-400/70 to-slate-900" />
                      <span className="island-lens-glint absolute top-[3px] right-[3px] w-[3px] h-[3px] rounded-full bg-sky-200" />
                    </span>
                  </span>

                  {/* Subtle Optical Category / Activity Progress Hairline */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-3.5 right-3.5 h-[1.5px] rounded-full bg-white/10 overflow-hidden"
                  >
                    <span
                      style={{
                        transform: `scaleX(${Math.max(0.06, compactBarRatio)})`,
                        background:
                          activityState.primary === 'stopwatch'
                            ? '#22d3ee'
                            : activityState.primary === 'timer'
                              ? '#fbbf24'
                              : activeAura.railStart,
                      }}
                      className="block h-full w-full origin-left rounded-full transition-transform duration-300"
                    />
                  </span>
                </span>
              </button>

              {showSplitCapsule && (
                <button
                  type="button"
                  onClick={() => {
                    setActivePopover('none');
                    onOpenToTab(splitTargetTab);
                  }}
                  data-testid="split-dynamic-island"
                  aria-label={
                    splitTargetTab === 'live'
                      ? t(UI_COPY.islandTabs.live, locale)
                      : splitTargetTab === 'timer'
                        ? t(UI_COPY.islandTabs.timer, locale)
                        : t(UI_COPY.islandTabs.audio, locale)
                  }
                  className="min-h-[38px] sm:min-h-[40px] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 rounded-full cursor-pointer shrink-0"
                >
                  <span className="relative flex items-center justify-center w-[28px] h-[28px] sm:w-[36px] sm:h-[36px] rounded-full bg-[#06070a] border border-white/18 shadow-[0_8px_20px_rgba(0,0,0,0.45),inset_0_1px_0.5px_rgba(255,255,255,0.22)] transition-transform duration-150 hover:scale-105 active:scale-95">
                    <svg
                      className="absolute inset-0 w-full h-full -rotate-90"
                      viewBox="0 0 36 36"
                      aria-hidden="true"
                    >
                      <circle
                        cx="18"
                        cy="18"
                        r="14.5"
                        fill="none"
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="2"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="14.5"
                        fill="none"
                        stroke={ringStroke}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringDashOffset}
                        className="transition-[stroke-dashoffset] duration-300"
                      />
                    </svg>
                    {activityState.split === 'recording' ? (
                      <Disc className="relative z-10 w-3.5 h-3.5 text-rose-400 animate-pulse" aria-hidden="true" />
                    ) : activityState.split === 'voice' ? (
                      <Mic className="relative z-10 w-3.5 h-3.5 text-amber-300 animate-pulse" aria-hidden="true" />
                    ) : activityState.split === 'stopwatch' ? (
                      <Timer className="relative z-10 w-3.5 h-3.5 text-cyan-300 animate-pulse" aria-hidden="true" />
                    ) : activityState.split === 'timer' ? (
                      <Timer className="relative z-10 w-3.5 h-3.5 text-amber-300 animate-pulse" aria-hidden="true" />
                    ) : (
                      <Disc3 className="relative z-10 w-3.5 h-3.5 text-sky-300 live-spin-slow" aria-hidden="true" />
                    )}
                  </span>
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              aria-expanded="true"
              aria-label="Prepare to University 2027-2035"
              data-testid="dynamic-island-trigger"
              className="min-h-[40px] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 rounded-full cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 h-[32px] px-3.5 rounded-full bg-[#06070a] border border-white/18 text-[11px] font-medium text-white/80 whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-[#0e1118] ring-1 ring-white/15"
                />
                <span>Prepare to University 2027-2035</span>
              </span>
            </button>
          )}
        </div>

        {/* RIGHT FLANKING ZONE: Compact Quick Action Pill + iOS 27.2 Status Cluster */}
        <div
          data-testid="top-right-cluster"
          className={`${showLiveStatusBar ? 'flex' : 'opacity-0 pointer-events-none select-none flex'} items-center justify-end gap-1 sm:gap-1.5 min-w-0 transition-opacity`}
        >
          {/* Right Flanking Liquid Glass Quick Utility Pill */}
          <div className="topbar-live-bar live-sheen-delay-2 hidden lg:flex items-center gap-0.5 h-[34px] p-[3px] rounded-full liquid-glass-bar bg-white/50 dark:bg-white/10 border border-white/55 dark:border-white/16 shrink-0">
            <button
              type="button"
              onClick={onTogglePlay}
              data-testid="right-audio-btn"
              aria-pressed={isPlaying}
              aria-label={isPlaying ? t(UI_COPY.audio.pause, locale) : t(UI_COPY.audio.play, locale)}
              className={`relative hidden lg:inline-flex items-center justify-center w-6.5 h-7 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                isPlaying
                  ? 'bg-sky-500/22 text-sky-700 dark:bg-sky-400/25 dark:text-sky-200'
                  : 'hover:bg-white/60 dark:hover:bg-white/16 text-slate-800 dark:text-white'
              }`}
            >
              <Disc3
                className={`w-3.5 h-3.5 ${isPlaying ? 'animate-spin' : ''}`}
                style={isPlaying ? { animationDuration: '4s' } : undefined}
                aria-hidden="true"
              />
              {isPlaying && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-400 live-breath-dot" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePopover('none');
                onSelectSection('study-hub');
              }}
              data-testid="right-study-btn"
              aria-label="Study Hub"
              className="hidden lg:inline-flex items-center justify-center w-6.5 h-7 rounded-full hover:bg-white/60 dark:hover:bg-white/16 text-slate-800 dark:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePopover('none');
                onSelectSection('loyihalar');
              }}
              data-testid="right-ai-projects-btn"
              aria-label="AI Projects Studio"
              className="hidden xl:inline-flex items-center justify-center w-6.5 h-7 rounded-full hover:bg-white/60 dark:hover:bg-white/16 text-sky-700 dark:text-sky-300 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Sparkles className="w-3.5 h-3.5 live-float-slow" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePopover('none');
                onOpenToTab('search');
              }}
              data-testid="quick-search-circle"
              aria-label={t(UI_COPY.controlCenter.quickSearch, locale)}
              className="inline-flex items-center justify-center w-6.5 h-7 rounded-full hover:bg-white/60 dark:hover:bg-white/16 text-slate-800 dark:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePopover('none');
                onOpenToTab('live');
              }}
              data-testid="right-bell-btn"
              aria-label={t(UI_COPY.live.notifications, locale)}
              className="relative hidden xl:inline-flex items-center justify-center w-6.5 h-7 rounded-full hover:bg-white/60 dark:hover:bg-white/16 text-slate-800 dark:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Bell className={`w-3.5 h-3.5 ${unreadCount > 0 ? 'live-bell-swing text-sky-600 dark:text-sky-300' : ''}`} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-300 live-breath-dot" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onChangeLocale(nextLocale)}
              data-testid="right-locale-btn"
              aria-label={t(UI_COPY.settings.language, locale)}
              className="hidden xl:inline-flex items-center justify-center min-w-[24px] h-7 px-1 rounded-full text-[10px] font-bold uppercase hover:bg-white/60 dark:hover:bg-white/16 text-slate-800 dark:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {locale}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="quick-theme-circle"
              aria-label={t(UI_COPY.settings.appearance, locale)}
              className="inline-flex items-center justify-center w-6.5 h-7 rounded-full hover:bg-white/60 dark:hover:bg-white/16 text-slate-800 dark:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {theme === 'dark' ? (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Sun className="w-3.5 h-3.5 live-spin-slow text-amber-500" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Far Right: Segmented Liquid Glass Capsule (5G/Network Popover | Battery Popover | Control Center) */}
          <div
            className={`topbar-live-bar live-sheen-delay-3 inline-flex items-center justify-end gap-0 sm:gap-1 h-[28px] sm:h-[34px] p-[2px] sm:p-[3px] rounded-full liquid-glass-bar border text-slate-900 dark:text-white transition-all select-none shrink-0 ${
              isControlCenterOpen || activePopover === 'battery' || activePopover === 'network'
                ? 'bg-slate-900/12 dark:bg-white/20 border-sky-400/50 shadow-md'
                : batteryVariant === 'charging'
                  ? 'bg-white/60 dark:bg-white/12 border-emerald-400/45 shadow-[0_0_16px_rgba(52,211,153,0.18)]'
                  : batteryVariant === 'low-power'
                    ? 'bg-white/60 dark:bg-white/12 border-amber-400/45'
                    : 'bg-white/55 dark:bg-white/10 border-white/55 dark:border-white/16'
            }`}
          >
            {/* 5G & Network Popover Trigger */}
            <button
              type="button"
              onClick={() => togglePopover('network')}
              data-testid="network-pill-btn"
              aria-expanded={activePopover === 'network'}
              aria-label={t({ uz: '5G va tarmoq holati', en: '5G & Connectivity', ru: '5G и сеть' }, locale)}
              className={`inline-flex items-center gap-0.5 sm:gap-1 h-6 sm:h-7 px-1 sm:px-2 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                activePopover === 'network'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'hover:bg-white/55 dark:hover:bg-white/14'
              }`}
            >
              {isBluetoothOn && (
                <span
                  aria-hidden="true"
                  className="hidden xl:inline-flex items-center justify-center w-4 h-4 rounded-full bg-indigo-500/18 dark:bg-indigo-400/22 text-indigo-700 dark:text-indigo-200 shrink-0 live-float-slow"
                >
                  <svg width="10" height="9" viewBox="0 0 14 13" fill="none">
                    <path
                      d="M2.6 5.2C2.6 2.88 4.48 1 6.8 1H7.2C9.52 1 11.4 2.88 11.4 5.2V6.4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <rect x="1.3" y="5.6" width="2.7" height="5.4" rx="1.35" fill="currentColor" />
                    <rect x="10.0" y="5.6" width="2.7" height="5.4" rx="1.35" fill="currentColor" />
                  </svg>
                </span>
              )}

              {isCellularOn && (
                <span
                  className="live-5g-pulse hidden md:inline-flex items-center px-1.5 py-[2px] rounded-md bg-sky-500/15 dark:bg-sky-400/20 text-sky-700 dark:text-sky-200 border border-sky-400/30 text-[10px] font-bold tracking-tight leading-none shrink-0"
                  data-testid="status-network-badge"
                >
                  {networkType}
                </span>
              )}

              <svg
                width="13"
                height="10"
                viewBox="0 0 18 12"
                fill="none"
                className={`shrink-0 transition-opacity ${
                  isCellularOn ? 'opacity-100' : 'opacity-30'
                }`}
                aria-hidden="true"
              >
                <rect x="0.5" y="7.4" width="2.8" height="4.4" rx="1.4" fill="currentColor" className={isCellularOn ? 'signal-bar-1' : ''} />
                <rect x="5.0" y="5.1" width="2.8" height="6.7" rx="1.4" fill="currentColor" className={isCellularOn ? 'signal-bar-2' : ''} />
                <rect x="9.5" y="2.7" width="2.8" height="9.1" rx="1.4" fill="currentColor" className={isCellularOn ? 'signal-bar-3' : ''} />
                <rect x="14.0" y="0.3" width="2.8" height="11.5" rx="1.4" fill="currentColor" fillOpacity={isCellularOn ? '0.95' : '0.4'} className={isCellularOn ? 'signal-bar-4' : ''} />
              </svg>

              {isWifiOn ? (
                <svg
                  width="13"
                  height="10"
                  viewBox="0 0 17 13"
                  fill="none"
                  className={`wifi-live-pulse shrink-0 ${
                    activePopover === 'network' ? 'text-current' : 'text-sky-600 dark:text-sky-300'
                  }`}
                  aria-hidden="true"
                >
                  <circle cx="8.5" cy="10.4" r="1.45" fill="currentColor" className="wifi-arc-1" />
                  <path
                    d="M5.35 7.65C6.22 6.82 7.31 6.38 8.5 6.38C9.69 6.38 10.78 6.82 11.65 7.65"
                    stroke="currentColor"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                    className="wifi-arc-2"
                  />
                  <path
                    d="M2.35 4.7C4.02 3.12 6.16 2.25 8.5 2.25C10.84 2.25 12.98 3.12 14.65 4.7"
                    stroke="currentColor"
                    strokeWidth="1.85"
                    strokeLinecap="round"
                    className="wifi-arc-3"
                  />
                </svg>
              ) : (
                <WifiOff className="w-3.5 h-3.5 opacity-45 shrink-0" aria-hidden="true" />
              )}
            </button>

            <span className="hidden lg:inline-block h-3.5 w-[1px] bg-slate-900/14 dark:bg-white/16" aria-hidden="true" />

            {/* Battery Popover Trigger */}
            <button
              type="button"
              onClick={() => togglePopover('battery')}
              data-testid="battery-pill-btn"
              aria-expanded={activePopover === 'battery'}
              aria-label={t({ uz: 'Batareya va quvvat', en: 'Battery & Power', ru: 'Батарея и питание' }, locale)}
              className={`inline-flex items-center justify-center h-6 sm:h-7 px-1 sm:px-1.5 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                activePopover === 'battery'
                  ? 'bg-white/25 ring-1 ring-white/40'
                  : 'hover:bg-white/55 dark:hover:bg-white/14'
              }`}
            >
              <StatusBatteryIcon
                level={batteryLevel}
                isCharging={isCharging}
                isLowPower={isLowPower}
              />
            </button>

            <span className="hidden lg:inline-block h-3.5 w-[1px] bg-slate-900/14 dark:bg-white/16" aria-hidden="true" />

            {/* Control Center Trigger */}
            <button
              type="button"
              onClick={() => {
                setActivePopover('none');
                onToggleControlCenter();
              }}
              aria-expanded={isControlCenterOpen}
              aria-label={t(UI_COPY.controlCenter.title, locale)}
              data-testid="ios-status-icons"
              className={`inline-flex items-center justify-center w-6 sm:w-7 h-6 sm:h-7 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                isControlCenterOpen
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'hover:bg-white/55 dark:hover:bg-white/14'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Top-Right Holiday 2027 Studio Popover */}
      <HolidayPopover
        locale={locale}
        isOpen={activePopover === 'holiday'}
        onClose={() => setActivePopover('none')}
        garlandTheme={garlandTheme}
        onChangeGarlandTheme={(next) => onChangeGarlandTheme?.(next)}
        goals2027={goals2027}
        onToggleGoal2027={(id) =>
          setGoals2027((prev) => prev.map((g) => (g.id === id ? { ...g, done: !g.done } : g)))
        }
        onAddGoal2027={(text) =>
          setGoals2027((prev) => [...prev, { id: `goal-${Date.now()}`, text, done: false }])
        }
        onDeleteGoal2027={(id) =>
          setGoals2027((prev) => prev.filter((g) => g.id !== id))
        }
        onTriggerSnowburst={() => onTriggerSnowburst?.()}
        onPlayChime={() => onPlayChime?.()}
      />

      {/* Left Zone Clock Studio Popover */}
      <ClockPopover
        locale={locale}
        isOpen={activePopover === 'clock'}
        onClose={() => setActivePopover('none')}
        use24h={use24h}
        onToggle24h={() => setUse24h((p) => !p)}
        showSeconds={showSeconds}
        onToggleSeconds={() => setShowSeconds((p) => !p)}
        onSelectPomodoro={(sec) => {
          onSelectTimerPreset(sec);
          onOpenToTab('timer');
        }}
        onLockScreen={onLockScreen}
        onPlayChime={() => onPlayChime?.()}
      />

      {/* Left Zone Floating Weather & Ambient Forecast Popover */}
      <WeatherPopover
        locale={locale}
        isOpen={activePopover === 'weather'}
        onClose={() => setActivePopover('none')}
        weatherId={weatherId}
        onSelectWeather={onChangeWeatherId}
        tempUnit={tempUnit}
        onToggleTempUnit={() => setTempUnit((u) => (u === 'C' ? 'F' : 'C'))}
        liveWeather={liveWeather}
        snowEnabled={snowEnabled}
        onToggleSnow={onToggleSnow}
        windStrength={windStrength}
        onChangeWindStrength={onChangeWindStrength}
        onSyncAtmosphereWallpaper={() =>
          onChangeWallpaper(
            weather.icon === 'sun'
              ? 'classic'
              : weather.icon === 'cloud-sun'
                ? 'aurora'
                : 'amethyst',
          )
        }
      />

      {/* Right Zone Battery & Power Popover */}
      <BatteryPopover
        locale={locale}
        isOpen={activePopover === 'battery'}
        onClose={() => setActivePopover('none')}
        batteryLevel={batteryLevel}
        onChangeBatteryLevel={(val) => onChangeBatteryLevel?.(val)}
        isCharging={isCharging}
        onToggleCharging={onToggleCharging}
        isLowPower={isLowPower}
        onToggleLowPower={onToggleLowPower}
        powerMode={powerMode}
        onChangePowerMode={(m) => onChangePowerMode?.(m)}
        onOptimizeSnowForBattery={() => {
          onChangePowerMode?.('eco');
          onChangeWindStrength?.('calm');
        }}
        onOpenControlCenter={onToggleControlCenter}
      />

      {/* Right Zone 5G & Connectivity Popover */}
      <NetworkPopover
        locale={locale}
        isOpen={activePopover === 'network'}
        onClose={() => setActivePopover('none')}
        isWifiOn={isWifiOn}
        onToggleWifi={onToggleWifi}
        isCellularOn={isCellularOn}
        onToggleCellular={onToggleCellular}
        networkType={networkType}
        onChangeNetworkType={(type) => onChangeNetworkType?.(type)}
        isBluetoothOn={isBluetoothOn}
        onToggleBluetooth={onToggleBluetooth}
        isLocationOn={isLocationOn}
        onToggleLocation={onToggleLocation}
      />

      {/* Right Zone Control Center Floating Liquid Glass Panel */}
      <ControlCenter
        locale={locale}
        isOpen={isControlCenterOpen}
        onClose={onCloseControlCenter}
        batteryLevel={batteryLevel}
        isWifiOn={isWifiOn}
        onToggleWifi={onToggleWifi}
        isCellularOn={isCellularOn}
        networkType={networkType}
        onToggleCellular={onToggleCellular}
        onCycleNetworkType={onCycleNetworkType}
        isBluetoothOn={isBluetoothOn}
        onToggleBluetooth={onToggleBluetooth}
        isFocusOn={isFocusOn}
        onToggleFocus={onToggleFocus}
        isLocationOn={isLocationOn}
        onToggleLocation={onToggleLocation}
        isCharging={isCharging}
        onToggleCharging={onToggleCharging}
        isLowPower={isLowPower}
        onToggleLowPower={onToggleLowPower}
        theme={theme}
        onToggleTheme={onToggleTheme}
        glassClarity={glassClarity}
        onToggleGlassClarity={onToggleGlassClarity}
        wallpaperId={wallpaperId}
        onChangeWallpaper={onChangeWallpaper}
        accentColor={accentColor}
        onChangeAccentColor={onChangeAccentColor}
        isFlashlightOn={isFlashlightOn}
        onToggleFlashlight={onToggleFlashlight}
        isScreenRecording={isScreenRecording}
        onToggleScreenRecord={onToggleScreenRecord}
        isHapticSoundOn={isHapticSoundOn}
        onToggleHapticSound={onToggleHapticSound}
        onOpenTools={onOpenTools}
        onLockScreen={onLockScreen}
        brightness={brightness}
        onChangeBrightness={onChangeBrightness}
        volume={volume}
        onChangeVolume={onChangeVolume}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        onOpenSearch={() => onOpenToTab('search')}
      />

      {/* In-Flow Expanded Dynamic Island Hub */}
      {isExpanded && (
        <div
          role="region"
          aria-label="Prepare to University 2027-2035"
          data-testid="dynamic-island-expanded"
          className="animate-island-expand w-full max-w-[680px] rounded-[28px] bg-[#06070a]/96 text-white border border-white/20 p-3 sm:p-4 shadow-[0_24px_56px_rgba(0,0,0,0.58),inset_0_1px_0.5px_rgba(255,255,255,0.28)] backdrop-blur-2xl flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-2.5">
            <div
              role="tablist"
              aria-label="Prepare to University 2027-2035 funksiyalari"
              className="flex items-center gap-1 flex-1 min-w-0"
            >
              {ISLAND_TABS.map(({ id, icon: Icon }) => {
                const isSelected = id === activeTab;
                const label = t(UI_COPY.islandTabs[id], locale);
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={label}
                    data-testid={`island-tab-${id}`}
                    onClick={() => onSelectTab(id)}
                    className={`relative flex items-center justify-center gap-1.5 flex-1 sm:flex-initial min-h-[44px] px-1.5 sm:px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      isSelected
                        ? 'bg-white/20 text-white border border-white/25'
                        : 'text-white/65 hover:text-white hover:bg-white/10 border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              data-testid="dynamic-island-close"
              aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Expanded Island Live Mini-Telemetry Deck */}
          <div
            data-testid="island-telemetry-strip"
            className="flex flex-wrap items-center justify-between gap-1.5 rounded-2xl bg-white/6 border border-white/10 px-2.5 py-1.5 text-[11px]"
          >
            <div className="flex flex-wrap items-center gap-2 text-white/85 tabular-nums">
              <span className="font-bold text-white">
                {clockMain}:{statusSeconds}
              </span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span
                data-testid="island-active-focus-badge"
                className="inline-flex items-center gap-1 text-sky-200 font-medium"
              >
                <span>{activeSectionLabel}</span>
                {activeSectionSeconds > 0 && (
                  <span className="text-emerald-300">{formatDurationShort(activeSectionSeconds)}</span>
                )}
                <span className="text-white/45">({visitedCount}/{totalSectionsCount})</span>
              </span>
              <span className="text-white/25 hidden sm:inline" aria-hidden="true">·</span>
              <span
                className={`hidden sm:inline-flex items-center gap-1 font-semibold ${
                  isCharging
                    ? 'text-emerald-300'
                    : isLowPower
                      ? 'text-amber-300'
                      : 'text-white/85'
                }`}
              >
                <BatteryCharging className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{batteryLevel}%</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {onTogglePinSection && (
                <button
                  type="button"
                  onClick={() => onTogglePinSection(activeSectionId)}
                  data-testid="island-pin-section-btn"
                  aria-pressed={isCurrentPinned}
                  className={`inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full border text-[10.5px] font-medium cursor-pointer transition-colors ${
                    isCurrentPinned
                      ? 'bg-amber-400/28 border-amber-300/45 text-amber-100'
                      : 'bg-white/8 border-white/12 text-white/80 hover:bg-white/16'
                  }`}
                >
                  <Pin className={`w-3 h-3 ${isCurrentPinned ? 'rotate-45' : ''}`} aria-hidden="true" />
                  <span>{isCurrentPinned ? t({ uz: 'Qadalgan', en: 'Pinned', ru: 'Закреп.' }, locale) : t({ uz: 'Qadash', en: 'Pin', ru: 'Закр.' }, locale)}</span>
                </button>
              )}

              {onChangeQuickNote && (
                <button
                  type="button"
                  onClick={() => setShowIslandNote((p) => !p)}
                  data-testid="island-note-toggle"
                  aria-expanded={showIslandNote}
                  className={`inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full border text-[10.5px] font-medium cursor-pointer transition-colors ${
                    showIslandNote
                      ? 'bg-amber-400/28 border-amber-300/45 text-amber-100'
                      : 'bg-white/8 border-white/12 text-white/80 hover:bg-white/16'
                  }`}
                >
                  <StickyNote className="w-3 h-3" aria-hidden="true" />
                  <span>{t({ uz: 'Qayd', en: 'Note', ru: 'Заметка' }, locale)}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onToggleFocus}
                data-testid="island-telemetry-focus-btn"
                aria-pressed={isFocusOn}
                className={`inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full border text-[10.5px] font-medium cursor-pointer transition-colors ${
                  isFocusOn
                    ? 'bg-violet-500/30 border-violet-300/40 text-violet-100'
                    : 'bg-white/8 border-white/12 text-white/70 hover:bg-white/16'
                }`}
              >
                <Moon className="w-3 h-3" aria-hidden="true" />
                <span>{t(UI_COPY.controlCenter.focus, locale)}</span>
              </button>

              <button
                type="button"
                onClick={onToggleVoiceMemo}
                data-testid="island-telemetry-voice-btn"
                aria-pressed={isVoiceMemoActive}
                className={`inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full border text-[10.5px] font-medium cursor-pointer transition-colors ${
                  isVoiceMemoActive
                    ? 'bg-amber-500/30 border-amber-300/45 text-amber-100 animate-pulse'
                    : 'bg-white/8 border-white/12 text-white/70 hover:bg-white/16'
                }`}
              >
                <Mic className="w-3 h-3" aria-hidden="true" />
                <span>Voice</span>
              </button>

              <button
                type="button"
                onClick={onToggleScreenRecord}
                data-testid="island-telemetry-rec-btn"
                aria-pressed={isScreenRecording}
                className={`inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full border text-[10.5px] font-medium cursor-pointer transition-colors ${
                  isScreenRecording
                    ? 'bg-rose-500/30 border-rose-300/45 text-rose-100 animate-pulse'
                    : 'bg-white/8 border-white/12 text-white/70 hover:bg-white/16'
                }`}
              >
                <Disc className="w-3 h-3" aria-hidden="true" />
                <span>Rec</span>
              </button>

              {onToggleSnow && (
                <button
                  type="button"
                  onClick={onToggleSnow}
                  data-testid="island-telemetry-snow-btn"
                  aria-pressed={snowEnabled}
                  className={`inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full border text-[10.5px] font-medium cursor-pointer transition-colors ${
                    snowEnabled
                      ? 'bg-cyan-500/25 border-cyan-300/40 text-cyan-100'
                      : 'bg-white/8 border-white/12 text-white/70 hover:bg-white/16'
                  }`}
                >
                  <Snowflake className={`w-3 h-3 ${snowEnabled ? 'live-spin-slow' : ''}`} aria-hidden="true" />
                  <span>{snowEnabled ? 'Snow' : 'Off'}</span>
                </button>
              )}

              {onChangeWindStrength && (
                <button
                  type="button"
                  onClick={() => onChangeWindStrength(cycleWindStrength(windStrength))}
                  data-testid="island-telemetry-wind-btn"
                  className="inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full border bg-sky-500/20 border-sky-300/35 text-sky-100 text-[10.5px] font-medium cursor-pointer hover:bg-sky-500/30 transition-colors"
                >
                  <Wind className="w-3 h-3 live-wind-gust" aria-hidden="true" />
                  <span>{t(windLabelMap[windStrength], locale)}</span>
                </button>
              )}
            </div>
          </div>

          {/* Inline Dynamic Island Quick Scratchpad Note */}
          {showIslandNote && onChangeQuickNote && (
            <div className="rounded-2xl bg-white/8 border border-amber-200/25 p-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[10.5px] text-amber-200/90 font-medium">
                <span>{t({ uz: 'Tezkor qayd (Lock Screen bilan sinxron)', en: 'Quick Scratchpad (syncs with Lock Screen)', ru: 'Быстрая заметка (синхронизируется с экраном блокировки)' }, locale)}</span>
                <span className="text-white/45 tabular-nums">{quickNote.length}</span>
              </div>
              <textarea
                rows={2}
                value={quickNote}
                onChange={(e) => onChangeQuickNote(e.target.value)}
                data-testid="island-note-input"
                placeholder={t({ uz: 'Bugungi muhim fikr yoki eslatma...', en: 'Jot down a quick note...', ru: 'Быстрая заметка...' }, locale)}
                className="w-full rounded-xl bg-black/35 border border-white/12 px-2.5 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-amber-300/60 resize-none"
              />
            </div>
          )}

          {/* Pinned Sections Quick-Switch Strip + Hub Launcher */}
          {pinnedSectionIds.length > 0 && (
            <div
              data-testid="island-pinned-strip"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
            >
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-amber-300/80 shrink-0 pr-0.5">
                <Pin className="w-2.5 h-2.5" aria-hidden="true" />
                <span>{t({ uz: 'Qadalgan', en: 'Pinned', ru: 'Закр.' }, locale)}</span>
              </span>
              {pinnedSectionIds.map((pinId) => {
                const isActivePin = pinId === activeSectionId;
                return (
                  <button
                    key={`island-pin-${pinId}`}
                    type="button"
                    onClick={() => {
                      onSelectSection(pinId);
                      onClose();
                    }}
                    data-testid={`island-pinned-${pinId}`}
                    className={`inline-flex items-center gap-1 min-h-[26px] px-2.5 rounded-full border text-[10.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isActivePin
                        ? 'bg-amber-400 text-slate-950 border-amber-300 font-semibold'
                        : 'bg-amber-400/12 hover:bg-amber-400/24 border-amber-300/25 text-amber-100'
                    }`}
                  >
                    <span>{t(SECTION_LABELS[pinId], locale)}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Quick Hub Jump Launcher Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(['study-hub', 'practice-lab', 'resources-hub', 'progress', 'goals'] as const).map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  onSelectSection(sec);
                  onClose();
                }}
                data-testid={`island-hub-${sec}`}
                className="inline-flex items-center gap-1 min-h-[26px] px-2.5 rounded-full bg-white/8 hover:bg-white/16 border border-white/10 text-[10.5px] font-medium text-white/85 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <Sparkles className="w-2.5 h-2.5 text-sky-300" aria-hidden="true" />
                <span>{t(SECTION_LABELS[sec], locale)}</span>
              </button>
            ))}
          </div>

          <div className="pt-0.5">
            {activeTab === 'audio' && (
              <AudioWidget
                locale={locale}
                tracks={tracks}
                track={track}
                isPlaying={isPlaying}
                elapsedSec={audioElapsedSec}
                audioOutput={audioOutput}
                onChangeAudioOutput={onChangeAudioOutput}
                onSeek={onSeekAudio}
                onTogglePlay={onTogglePlay}
                onPrevTrack={onPrevTrack}
                onNextTrack={onNextTrack}
                onSelectTrack={onSelectTrack}
                onAddYouTubeTrack={onAddYouTubeTrack}
                isYouTubeVideoOpen={isYouTubeVideoOpen}
                onToggleYouTubeVideo={onToggleYouTubeVideo}
                isMuted={isMuted}
                onToggleMute={onToggleMute}
                volume={volume}
                onChangeVolume={onChangeVolume}
              />
            )}

            {activeTab === 'live' && (
              <LiveActivityWidget
                locale={locale}
                syncProgress={syncProgress}
                isSyncing={isSyncing}
                onTriggerSync={onTriggerSync}
                isScreenRecording={isScreenRecording}
                screenRecSeconds={screenRecSeconds}
                onToggleScreenRecord={onToggleScreenRecord}
                isVoiceMemoActive={isVoiceMemoActive}
                voiceMemoSeconds={voiceMemoSeconds}
                onToggleVoiceMemo={onToggleVoiceMemo}
                notifications={notifications}
                onClearNotifications={onClearNotifications}
                onMarkRead={onMarkRead}
                onPushTestNotification={onPushTestNotification}
                streakDays={streakDays}
                studyTasksDoneCount={studyTasksDoneCount}
                studyTasksTotalCount={studyTasksTotalCount}
                snowEnabled={snowEnabled}
                onToggleSnow={onToggleSnow}
                windStrength={windStrength}
                isFocusOn={isFocusOn}
                onToggleFocus={onToggleFocus}
              />
            )}

            {activeTab === 'search' && (
              <SearchWidget
                locale={locale}
                query={searchQuery}
                onChangeQuery={onChangeSearchQuery}
                onSelectSection={(sectionId) => {
                  onSelectSection(sectionId);
                  onClose();
                }}
                onSelectIslandTab={onSelectTab}
                commands={searchCommands}
                contentItems={searchContentItems}
              />
            )}

            {activeTab === 'timer' && (
              <TimerWidget
                locale={locale}
                remainingSec={timerRemainingSec}
                selectedPresetSec={timerPresetSec}
                isRunning={isTimerRunning}
                onToggleRun={onToggleTimer}
                onReset={onResetTimer}
                onSelectPreset={onSelectTimerPreset}
                onAdjustTimer={onAdjustTimer}
                onLogQuickFocusXp={onLogQuickFocusXp}
                isFocusOn={isFocusOn}
                onToggleFocus={onToggleFocus}
                stopwatchElapsedSec={stopwatchElapsedSec}
                isStopwatchRunning={isStopwatchRunning}
                stopwatchLaps={stopwatchLaps}
                onToggleStopwatch={onToggleStopwatch}
                onLapStopwatch={onLapStopwatch}
                onResetStopwatch={onResetStopwatch}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsWidget
                locale={locale}
                onChangeLocale={onChangeLocale}
                theme={theme}
                onToggleTheme={onToggleTheme}
                glassClarity={glassClarity}
                onToggleGlassClarity={onToggleGlassClarity}
                wallpaperId={wallpaperId}
                onChangeWallpaper={onChangeWallpaper}
                accentColor={accentColor}
                onChangeAccentColor={onChangeAccentColor}
                isMuted={isMuted}
                onToggleMute={onToggleMute}
                hasPasscode={hasPasscode}
                onOpenPasscodeModal={onOpenPasscodeModal}
                snowEnabled={snowEnabled}
                onToggleSnow={onToggleSnow}
                windStrength={windStrength}
                onChangeWindStrength={onChangeWindStrength}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileWidget
                locale={locale}
                isSignedIn={isSignedIn}
                memberProfile={memberProfile}
                totalXp={totalXp}
                xpLevel={xpLevel}
                streakDays={streakDays}
                goalsAvgProgress={goalsAvgProgress}
                onToggleSignIn={onToggleSignIn}
                onOpenContactSection={() => {
                  onSelectSection('aloqa');
                  onClose();
                }}
                onOpenProgressSection={() => {
                  onSelectSection('progress');
                  onClose();
                }}
                onOpenAboutSection={() => {
                  onSelectSection('about');
                  onClose();
                }}
              />
            )}
          </div>

          {/* Expanded Island Bottom Quick Status & Dock */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/10 text-[11px] text-white/70">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <WeatherIcon className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>
                {t(weather.city, locale)} {displayWeatherTemp}°{tempUnit} · {isCellularOn ? networkType : 'Offline'} · {batteryLevel}%
              </span>
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  try {
                    void navigator.clipboard?.writeText(window.location.href)?.catch(() => {
                      // Clipboard permission denied in sandboxed iframe
                    });
                  } catch {
                    // ignore
                  }
                  setLinkCopied(true);
                  window.setTimeout(() => setLinkCopied(false), 1800);
                }}
                data-testid="island-share-btn"
                className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-full bg-white/10 hover:bg-white/18 text-white/90 cursor-pointer transition-colors"
              >
                {linkCopied ? <Check className="w-3 h-3 text-emerald-300" aria-hidden="true" /> : <Share2 className="w-3 h-3" aria-hidden="true" />}
                <span>{linkCopied ? t({ uz: 'Nusxalandi', en: 'Copied', ru: 'Скопировано' }, locale) : t({ uz: 'Ulashish', en: 'Share', ru: 'Поделиться' }, locale)}</span>
              </button>
              <button
                type="button"
                onClick={onToggleFlashlight}
                data-testid="island-dock-flashlight"
                aria-pressed={isFlashlightOn}
                className={`inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-full cursor-pointer transition-colors ${
                  isFlashlightOn
                    ? 'bg-amber-400/30 text-amber-100'
                    : 'bg-white/10 hover:bg-white/18 text-white/90'
                }`}
              >
                <Flashlight className="w-3 h-3" aria-hidden="true" />
                <span>{t(UI_COPY.controlCenter.flashlight, locale)}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeLocale(nextLocale)}
                data-testid="island-dock-locale"
                className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-full bg-white/10 hover:bg-white/18 text-white/90 cursor-pointer uppercase font-semibold"
              >
                <span>{locale}</span>
              </button>
              {onLogQuickFocusXp && (
                <button
                  type="button"
                  onClick={onLogQuickFocusXp}
                  data-testid="island-dock-xp"
                  className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 cursor-pointer font-semibold"
                >
                  <Zap className="w-3 h-3" aria-hidden="true" />
                  <span>+25 XP</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTools();
                }}
                className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-full bg-white/10 hover:bg-white/18 text-white/90 cursor-pointer"
              >
                <Calculator className="w-3 h-3" aria-hidden="true" />
                <span>{t(UI_COPY.controlCenter.calculator, locale)}</span>
              </button>
              <button
                type="button"
                onClick={onLockScreen}
                className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-full bg-white/10 hover:bg-white/18 text-white/90 cursor-pointer"
              >
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>{t(UI_COPY.controlCenter.lockScreen, locale)}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
