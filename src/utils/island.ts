import { SECTION_LABELS, t, type Locale, type LocalizedText } from './i18n';
import { SECTIONS, type SectionId } from './sections';

export type IslandTabId =
  | 'audio'
  | 'live'
  | 'search'
  | 'timer'
  | 'settings'
  | 'profile';

export type AudioOutputDevice = 'speaker' | 'airpods' | 'studio';

export interface WeatherPreset {
  id: 'tashkent' | 'samarkand' | 'london' | 'seoul';
  city: LocalizedText;
  condition: LocalizedText;
  tempC: number;
  highC: number;
  lowC: number;
  windKmh: number;
  humidityPct: number;
  icon: 'sun' | 'cloud-sun' | 'moon';
  hourly: ReadonlyArray<{ time: string; tempC: number }>;
}

export const WEATHER_PRESETS: readonly WeatherPreset[] = [
  {
    id: 'tashkent',
    city: { uz: 'Toshkent', en: 'Tashkent', ru: 'Ташкент' },
    condition: { uz: 'Quyoshli', en: 'Sunny', ru: 'Солнечно' },
    tempC: 18,
    highC: 21,
    lowC: 9,
    windKmh: 12,
    humidityPct: 38,
    icon: 'sun',
    hourly: [
      { time: '18:00', tempC: 17 },
      { time: '21:00', tempC: 13 },
      { time: '00:00', tempC: 10 },
    ],
  },
  {
    id: 'samarkand',
    city: { uz: 'Samarqand', en: 'Samarkand', ru: 'Самарканд' },
    condition: { uz: 'Ochiq osmon', en: 'Clear Sky', ru: 'Ясно' },
    tempC: 20,
    highC: 23,
    lowC: 10,
    windKmh: 9,
    humidityPct: 34,
    icon: 'sun',
    hourly: [
      { time: '18:00', tempC: 19 },
      { time: '21:00', tempC: 14 },
      { time: '00:00', tempC: 11 },
    ],
  },
  {
    id: 'london',
    city: { uz: 'London', en: 'London', ru: 'Лондон' },
    condition: { uz: 'Yengil bulut', en: 'Partly Cloudy', ru: 'Облачно' },
    tempC: 11,
    highC: 13,
    lowC: 6,
    windKmh: 18,
    humidityPct: 72,
    icon: 'cloud-sun',
    hourly: [
      { time: '18:00', tempC: 10 },
      { time: '21:00', tempC: 8 },
      { time: '00:00', tempC: 7 },
    ],
  },
  {
    id: 'seoul',
    city: { uz: 'Seul', en: 'Seoul', ru: 'Сеул' },
    condition: { uz: 'Salqin kech', en: 'Crisp Night', ru: 'Прохладно' },
    tempC: 14,
    highC: 16,
    lowC: 7,
    windKmh: 14,
    humidityPct: 51,
    icon: 'moon',
    hourly: [
      { time: '18:00', tempC: 13 },
      { time: '21:00', tempC: 10 },
      { time: '00:00', tempC: 8 },
    ],
  },
];

export function getWeatherById(id: WeatherPreset['id']): WeatherPreset {
  return WEATHER_PRESETS.find((w) => w.id === id) ?? WEATHER_PRESETS[0];
}

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  baseFreq: number;
  chordRatios: readonly [number, number, number];
  youtubeId?: string;
  sourceUrl?: string;
  coverUrl?: string;
}

export const AUDIO_TRACKS: readonly AudioTrack[] = [
  {
    id: 'yt-selena-gomez',
    title: 'Selena Gomez — Music That Heals',
    artist: 'Selena Gomez · YouTube Mix',
    durationSec: 2700,
    baseFreq: 293.66,
    chordRatios: [1, 1.2, 1.5],
    youtubeId: '3wFYe_H6oUE',
    sourceUrl: 'https://youtu.be/3wFYe_H6oUE',
    coverUrl: 'https://i.ytimg.com/vi/3wFYe_H6oUE/hqdefault.jpg',
  },
  {
    id: 'yt-billie-eilish',
    title: 'Billie Eilish — Best Songs Collection',
    artist: 'Billie Eilish · YouTube Mix',
    durationSec: 3200,
    baseFreq: 220,
    chordRatios: [1, 1.2, 1.5],
    youtubeId: 'Ty__RLk7WYI',
    sourceUrl: 'https://youtu.be/Ty__RLk7WYI',
    coverUrl: 'https://i.ytimg.com/vi/Ty__RLk7WYI/hqdefault.jpg',
  },
  {
    id: 'yt-ed-sheeran',
    title: 'Ed Sheeran — Greatest Hits',
    artist: 'Ed Sheeran · Playlist 2024',
    durationSec: 3600,
    baseFreq: 246.94,
    chordRatios: [1, 1.25, 1.5],
    youtubeId: 'VqMautzzoxk',
    sourceUrl: 'https://youtu.be/VqMautzzoxk',
    coverUrl: 'https://i.ytimg.com/vi/VqMautzzoxk/hqdefault.jpg',
  },
  {
    id: 'yt-imagine-dragons',
    title: 'Imagine Dragons — Greatest Hits 2024',
    artist: 'Imagine Dragons · Full Album',
    durationSec: 3400,
    baseFreq: 261.63,
    chordRatios: [1, 1.25, 1.5],
    youtubeId: '4pkOoKf_e8U',
    sourceUrl: 'https://youtu.be/4pkOoKf_e8U',
    coverUrl: 'https://i.ytimg.com/vi/4pkOoKf_e8U/hqdefault.jpg',
  },
  {
    id: 'obsidian-drift',
    title: 'Obsidian Drift',
    artist: 'Liquid Ambient',
    durationSec: 185,
    baseFreq: 220, // A3
    chordRatios: [1, 1.25, 1.5],
  },
  {
    id: 'titanium-mist',
    title: 'Titanium Mist',
    artist: 'Spatial Sound',
    durationSec: 210,
    baseFreq: 261.63, // C4
    chordRatios: [1, 1.2, 1.5],
  },
  {
    id: 'prism-horizon',
    title: 'Prism Horizon',
    artist: 'Glass Studio',
    durationSec: 164,
    baseFreq: 196, // G3
    chordRatios: [1, 1.25, 1.5],
  },
];

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function parseYouTubeVideoId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const url = new URL(withProtocol);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const candidate = url.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID_PATTERN.test(candidate) ? candidate : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const vParam = url.searchParams.get('v') ?? '';
      if (YOUTUBE_ID_PATTERN.test(vParam)) return vParam;

      const segments = url.pathname.split('/').filter(Boolean);
      if (
        (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live') &&
        segments[1] &&
        YOUTUBE_ID_PATTERN.test(segments[1])
      ) {
        return segments[1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function buildYouTubeTrack(videoId: string, customTitle?: string): AudioTrack {
  return {
    id: `yt-${videoId}`,
    title: customTitle?.trim() || `YouTube Mix · ${videoId}`,
    artist: 'YouTube Audio',
    durationSec: 1800,
    baseFreq: 246.94,
    chordRatios: [1, 1.25, 1.5],
    youtubeId: videoId,
    sourceUrl: `https://youtu.be/${videoId}`,
    coverUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}

export function buildYouTubeEmbedUrl(videoId: string, autoplay: boolean): string {
  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    enablejsapi: '1',
    playsinline: '1',
    rel: '0',
  });
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

export interface IslandNotification {
  id: string;
  title: Record<Locale, string>;
  timeLabel: string;
  unread: boolean;
}

export const INITIAL_NOTIFICATIONS: readonly IslandNotification[] = [
  {
    id: 'n1',
    title: {
      uz: 'Prepare to University 2027-2035 interfeysi tayyor',
      en: 'Prepare to University 2027-2035 interface ready',
      ru: 'Интерфейс Prepare to University 2027-2035 готов',
    },
    timeLabel: '09:41',
    unread: true,
  },
  {
    id: 'n2',
    title: {
      uz: "Bo'limlar paneli ulandi",
      en: 'Section navigation connected',
      ru: 'Панель разделов подключена',
    },
    timeLabel: '09:45',
    unread: true,
  },
];

export interface SearchResultItem {
  id: string;
  kind: 'section' | 'tool';
  label: string;
  targetSectionId?: SectionId;
  targetIslandTab?: IslandTabId;
}

export const TIMER_PRESETS_SEC = [300, 900, 1500, 2700] as const;

export const MIN_TIMER_SECONDS = 60;
export const MAX_TIMER_SECONDS = 5400;

export function adjustTimerSeconds(currentSec: number, deltaSec: number): number {
  const safeCurrent = Number.isFinite(currentSec) ? currentSec : MIN_TIMER_SECONDS;
  const safeDelta = Number.isFinite(deltaSec) ? deltaSec : 0;
  return Math.max(
    MIN_TIMER_SECONDS,
    Math.min(MAX_TIMER_SECONDS, Math.round(safeCurrent + safeDelta)),
  );
}

export interface HolidayLedTone {
  id: 'red' | 'gold' | 'emerald' | 'cyan' | 'violet' | 'rose';
  hex: string;
  glowHex: string;
  textDarkHex: string;
}

export type HolidayLightMode = 'wave' | 'sparkle' | 'champagne';

export const HOLIDAY_LIGHT_MODES: readonly HolidayLightMode[] = ['wave', 'sparkle', 'champagne'];

export function cycleHolidayLightMode(current: HolidayLightMode): HolidayLightMode {
  const idx = HOLIDAY_LIGHT_MODES.indexOf(current);
  return HOLIDAY_LIGHT_MODES[(idx + 1) % HOLIDAY_LIGHT_MODES.length];
}

export function computeFeelsLikeC(tempC: number, windKmh: number): number {
  const safeTemp = Number.isFinite(tempC) ? tempC : 15;
  const safeWind = Math.max(0, Number.isFinite(windKmh) ? windKmh : 0);
  if (safeTemp <= 20 && safeWind > 8) {
    return Math.round(safeTemp - Math.min(5, (safeWind - 8) * 0.25));
  }
  return Math.round(safeTemp);
}

export const HOLIDAY_LED_PALETTE: readonly HolidayLedTone[] = [
  { id: 'red', hex: '#ff4d6d', glowHex: 'rgba(255, 77, 109, 0.85)', textDarkHex: '#e11d48' },
  { id: 'gold', hex: '#fbbf24', glowHex: 'rgba(251, 191, 36, 0.85)', textDarkHex: '#d97706' },
  { id: 'emerald', hex: '#34d399', glowHex: 'rgba(52, 211, 153, 0.85)', textDarkHex: '#059669' },
  { id: 'cyan', hex: '#38bdf8', glowHex: 'rgba(56, 189, 248, 0.85)', textDarkHex: '#0284c7' },
  { id: 'violet', hex: '#c084fc', glowHex: 'rgba(192, 132, 252, 0.85)', textDarkHex: '#7c3aed' },
  { id: 'rose', hex: '#fb7185', glowHex: 'rgba(251, 113, 133, 0.85)', textDarkHex: '#be123c' },
];

export interface HolidayLedCharNode {
  char: string;
  index: number;
  tone: HolidayLedTone;
  delayMs: number;
}

export function buildHolidayLedNodes(phrase = 'Happy New Year'): HolidayLedCharNode[] {
  let colorCursor = 0;
  return Array.from(phrase).map((char, index) => {
    const isSpace = char === ' ';
    const tone = HOLIDAY_LED_PALETTE[colorCursor % HOLIDAY_LED_PALETTE.length];
    if (!isSpace) {
      colorCursor += 1;
    }
    return {
      char,
      index,
      tone,
      delayMs: (colorCursor * 170) % 1800,
    };
  });
}

export function getAdjacentTrackIndex(
  currentIndex: number,
  direction: 'next' | 'prev',
  total = AUDIO_TRACKS.length,
): number {
  if (total <= 0) return 0;
  const delta = direction === 'next' ? 1 : -1;
  return (currentIndex + delta + total) % total;
}

export function formatDurationMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function stepCountdown(remainingSec: number): {
  nextSec: number;
  finished: boolean;
} {
  if (remainingSec <= 1) {
    return { nextSec: 0, finished: true };
  }
  return { nextSec: remainingSec - 1, finished: false };
}

export function countUnreadNotifications(
  items: readonly IslandNotification[],
): number {
  return items.reduce((count, item) => (item.unread ? count + 1 : count), 0);
}

const TOOL_SEARCH_KEYWORDS: ReadonlyArray<{
  tab: IslandTabId;
  labels: Record<Locale, string>;
  keywords: string;
}> = [
  {
    tab: 'audio',
    labels: { uz: 'Musiqa pleyer', en: 'Audio Player', ru: 'Аудиоплеер' },
    keywords: 'audio music musiqa trek sound pleyer',
  },
  {
    tab: 'live',
    labels: { uz: 'Jonli bildirishnomalar', en: 'Live Notifications', ru: 'Уведомления и события' },
    keywords: 'live jonli notification bildirishnoma sync jarayon',
  },
  {
    tab: 'timer',
    labels: { uz: 'Taymer va Pomodoro', en: 'Timer & Pomodoro', ru: 'Таймер и Помодоро' },
    keywords: 'timer taymer vaqt countdown pomodoro',
  },
  {
    tab: 'settings',
    labels: { uz: 'Til va oyna sozlamalari', en: 'Theme & Language', ru: 'Язык и тема' },
    keywords: 'settings sozlama theme dark light til language ovoz',
  },
  {
    tab: 'profile',
    labels: { uz: 'Profil va tezkor aloqa', en: 'Profile & Contact', ru: 'Профиль и контакты' },
    keywords: 'profile profil account hisob aloqa contact',
  },
];

export function filterIslandSearch(
  query: string,
  locale: Locale,
): SearchResultItem[] {
  const q = query.trim().toLowerCase();

  const sectionResults: SearchResultItem[] = SECTIONS.map((section) => ({
    id: `section-${section.id}`,
    kind: 'section',
    label: t(SECTION_LABELS[section.id], locale),
    targetSectionId: section.id,
  }));

  const toolResults: SearchResultItem[] = TOOL_SEARCH_KEYWORDS.map((tool) => ({
    id: `tool-${tool.tab}`,
    kind: 'tool',
    label: tool.labels[locale],
    targetIslandTab: tool.tab,
  }));

  const combined = [...sectionResults, ...toolResults];
  if (!q) {
    return sectionResults.slice(0, 6);
  }

  return combined.filter((item) => {
    if (item.label.toLowerCase().includes(q)) return true;
    if (item.targetSectionId) {
      if (item.targetSectionId.includes(q)) return true;
      const meta = SECTIONS.find((s) => s.id === item.targetSectionId);
      if (
        meta &&
        (meta.label.toLowerCase().includes(q) ||
          meta.description.toLowerCase().includes(q))
      ) {
        return true;
      }
    }
    if (item.targetIslandTab) {
      const toolMeta = TOOL_SEARCH_KEYWORDS.find(
        (meta) => meta.tab === item.targetIslandTab,
      );
      if (toolMeta && toolMeta.keywords.includes(q)) return true;
    }
    return false;
  });
}

export function clampAudioSeek(targetSec: number, durationSec: number): number {
  if (!Number.isFinite(targetSec) || durationSec <= 0) return 0;
  return Math.max(0, Math.min(Math.floor(durationSec), Math.round(targetSec)));
}

export type IslandPrimaryKind = 'recording' | 'voice' | 'timer' | 'stopwatch' | 'audio' | 'section';
export type IslandSplitKind = 'recording' | 'voice' | 'timer' | 'stopwatch' | 'audio' | null;

export interface StopwatchLap {
  id: string;
  index: number;
  totalSec: number;
  splitSec: number;
}

export function createStopwatchLap(
  existingLaps: readonly StopwatchLap[],
  elapsedSec: number,
): StopwatchLap[] {
  const safeTotal = Math.max(0, Math.floor(elapsedSec));
  const prevTotal = existingLaps.length > 0 ? existingLaps[0].totalSec : 0;
  const splitSec = Math.max(0, safeTotal - prevTotal);
  const nextLap: StopwatchLap = {
    id: `lap-${existingLaps.length + 1}-${safeTotal}`,
    index: existingLaps.length + 1,
    totalSec: safeTotal,
    splitSec,
  };
  return [nextLap, ...existingLaps].slice(0, 12);
}

export type BreathPhaseId = 'inhale' | 'hold1' | 'exhale' | 'hold2';

export interface BreathPhaseState {
  phase: BreathPhaseId;
  remainingInPhaseSec: number;
  progress: number;
  scale: number;
}

export function getBoxBreathPhase(elapsedSec: number, phaseLengthSec = 4): BreathPhaseState {
  const safeLen = Math.max(2, Math.floor(phaseLengthSec));
  const cycleLen = safeLen * 4;
  const pos = Math.max(0, Math.floor(elapsedSec)) % cycleLen;
  const phaseIndex = Math.floor(pos / safeLen);
  const intoPhase = pos % safeLen;
  const remainingInPhaseSec = safeLen - intoPhase;
  const progress = (intoPhase + 1) / safeLen;

  const phases: readonly BreathPhaseId[] = ['inhale', 'hold1', 'exhale', 'hold2'];
  const phase = phases[phaseIndex] ?? 'inhale';

  const scale =
    phase === 'inhale'
      ? 0.72 + progress * 0.36
      : phase === 'hold1'
        ? 1.08
        : phase === 'exhale'
          ? 1.08 - progress * 0.36
          : 0.72;

  return {
    phase,
    remainingInPhaseSec,
    progress,
    scale: Number(scale.toFixed(3)),
  };
}

export function resolveIslandActivityState(flags: {
  isScreenRecording: boolean;
  isVoiceMemoActive: boolean;
  isTimerRunning: boolean;
  isStopwatchRunning?: boolean;
  isPlaying: boolean;
}): {
  primary: IslandPrimaryKind;
  split: IslandSplitKind;
  splitTab: IslandTabId;
} {
  const {
    isScreenRecording,
    isVoiceMemoActive,
    isTimerRunning,
    isStopwatchRunning = false,
    isPlaying,
  } = flags;

  const primary: IslandPrimaryKind = isScreenRecording
    ? 'recording'
    : isVoiceMemoActive
      ? 'voice'
      : isTimerRunning
        ? 'timer'
        : isStopwatchRunning
          ? 'stopwatch'
          : isPlaying
            ? 'audio'
            : 'section';

  let split: IslandSplitKind = null;
  if (primary === 'recording') {
    split = isTimerRunning
      ? 'timer'
      : isStopwatchRunning
        ? 'stopwatch'
        : isPlaying
          ? 'audio'
          : isVoiceMemoActive
            ? 'voice'
            : 'recording';
  } else if (primary === 'voice') {
    split = isTimerRunning ? 'timer' : isStopwatchRunning ? 'stopwatch' : isPlaying ? 'audio' : 'voice';
  } else if (primary === 'timer') {
    split = isStopwatchRunning ? 'stopwatch' : isPlaying ? 'audio' : 'timer';
  } else if (primary === 'stopwatch') {
    split = isPlaying ? 'audio' : 'stopwatch';
  } else if (primary === 'audio') {
    split = 'audio';
  }

  const splitTab: IslandTabId =
    split === 'recording' || split === 'voice'
      ? 'live'
      : split === 'timer' || split === 'stopwatch'
        ? 'timer'
        : 'audio';

  return { primary, split, splitTab };
}

