import type { Locale, LocalizedText } from './i18n';
import type { WeatherPreset } from './island';

export type TemperatureUnit = 'C' | 'F';

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  if (!Number.isFinite(tempC)) return 0;
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export interface ExtendedWeatherMetrics {
  uvIndex: number;
  uvLabel: LocalizedText;
  pressureHpa: number;
  visibilityKm: number;
  aqi: number;
  dailyForecast: ReadonlyArray<{ day: LocalizedText; lowC: number; highC: number; icon: 'sun' | 'cloud-sun' | 'moon' }>;
  tip: LocalizedText;
}

export function getExtendedWeatherMetrics(id: WeatherPreset['id']): ExtendedWeatherMetrics {
  switch (id) {
    case 'samarkand':
      return {
        uvIndex: 4,
        uvLabel: { uz: 'O‘rtacha', en: 'Moderate', ru: 'Умеренный' },
        pressureHpa: 1018,
        visibilityKm: 16,
        aqi: 26,
        dailyForecast: [
          { day: { uz: 'Bugun', en: 'Today', ru: 'Сегодня' }, lowC: 10, highC: 23, icon: 'sun' },
          { day: { uz: 'Ertaga', en: 'Tom', ru: 'Завтра' }, lowC: 9, highC: 21, icon: 'sun' },
          { day: { uz: 'Pay', en: 'Thu', ru: 'Чт' }, lowC: 8, highC: 19, icon: 'cloud-sun' },
          { day: { uz: 'Jum', en: 'Fri', ru: 'Пт' }, lowC: 7, highC: 17, icon: 'cloud-sun' },
          { day: { uz: 'Shan', en: 'Sat', ru: 'Сб' }, lowC: 8, highC: 20, icon: 'sun' },
        ],
        tip: {
          uz: 'Ochiq havo sayr va kunlik fokus sessiyasi uchun juda qulay.',
          en: 'Crisp clear sky — ideal for outdoor walks and deep focus.',
          ru: 'Ясная погода отлично подходит для прогулки и работы.',
        },
      };
    case 'london':
      return {
        uvIndex: 2,
        uvLabel: { uz: 'Past', en: 'Low', ru: 'Низкий' },
        pressureHpa: 1009,
        visibilityKm: 11,
        aqi: 31,
        dailyForecast: [
          { day: { uz: 'Bugun', en: 'Today', ru: 'Сегодня' }, lowC: 6, highC: 13, icon: 'cloud-sun' },
          { day: { uz: 'Ertaga', en: 'Tom', ru: 'Завтра' }, lowC: 5, highC: 11, icon: 'cloud-sun' },
          { day: { uz: 'Pay', en: 'Thu', ru: 'Чт' }, lowC: 4, highC: 10, icon: 'moon' },
          { day: { uz: 'Jum', en: 'Fri', ru: 'Пт' }, lowC: 5, highC: 12, icon: 'cloud-sun' },
          { day: { uz: 'Shan', en: 'Sat', ru: 'Сб' }, lowC: 6, highC: 13, icon: 'sun' },
        ],
        tip: {
          uz: 'Yengil shamol va salqin havo — issiq kofe bilan kod yozish vaqti.',
          en: 'Cool breeze outside — cozy indoor coding weather.',
          ru: 'Прохладный ветер — время для уютной работы с тёплым чаем.',
        },
      };
    case 'seoul':
      return {
        uvIndex: 3,
        uvLabel: { uz: 'Past', en: 'Low', ru: 'Низкий' },
        pressureHpa: 1022,
        visibilityKm: 18,
        aqi: 28,
        dailyForecast: [
          { day: { uz: 'Bugun', en: 'Today', ru: 'Сегодня' }, lowC: 7, highC: 16, icon: 'moon' },
          { day: { uz: 'Ertaga', en: 'Tom', ru: 'Завтра' }, lowC: 5, highC: 14, icon: 'sun' },
          { day: { uz: 'Pay', en: 'Thu', ru: 'Чт' }, lowC: 4, highC: 13, icon: 'sun' },
          { day: { uz: 'Jum', en: 'Fri', ru: 'Пт' }, lowC: 6, highC: 15, icon: 'cloud-sun' },
          { day: { uz: 'Shan', en: 'Sat', ru: 'Сб' }, lowC: 5, highC: 14, icon: 'moon' },
        ],
        tip: {
          uz: 'Salqin kechki havo — diqqatni jamlash va o‘qish uchun ayni muddao.',
          en: 'Crisp evening air — calm atmosphere for evening study.',
          ru: 'Свежий вечер — спокойная атмосфера для учёбы.',
        },
      };
    case 'tashkent':
    default:
      return {
        uvIndex: 3,
        uvLabel: { uz: 'Mo‘tadil', en: 'Moderate', ru: 'Умеренный' },
        pressureHpa: 1016,
        visibilityKm: 14,
        aqi: 34,
        dailyForecast: [
          { day: { uz: 'Bugun', en: 'Today', ru: 'Сегодня' }, lowC: 9, highC: 21, icon: 'sun' },
          { day: { uz: 'Ertaga', en: 'Tom', ru: 'Завтра' }, lowC: 7, highC: 18, icon: 'cloud-sun' },
          { day: { uz: 'Pay', en: 'Thu', ru: 'Чт' }, lowC: 5, highC: 15, icon: 'cloud-sun' },
          { day: { uz: 'Jum', en: 'Fri', ru: 'Пт' }, lowC: 4, highC: 14, icon: 'sun' },
          { day: { uz: 'Shan', en: 'Sat', ru: 'Сб' }, lowC: 6, highC: 17, icon: 'sun' },
        ],
        tip: {
          uz: 'Quyoshli qishki kun —Study Hub vazifalarini yakunlash uchun ajoyib kun.',
          en: 'Bright winter sunlight — great rhythm for daily study sprints.',
          ru: 'Солнечный зимний день — отличный ритм для задач.',
        },
      };
  }
}

export interface Countdown2027 {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  progressPct: number;
  isNewYearReached: boolean;
}

export function computeCountdownTo2027(now: Date): Countdown2027 {
  const targetMs = new Date(2027, 0, 1, 0, 0, 0).getTime();
  const yearStartMs = new Date(2026, 0, 1, 0, 0, 0).getTime();
  const currentMs = now.getTime();
  const totalYearSpan = Math.max(1, targetMs - yearStartMs);
  const progressPct = Math.min(
    100,
    Math.max(0, Number((((currentMs - yearStartMs) / totalYearSpan) * 100).toFixed(1))),
  );
  const diffMs = targetMs - currentMs;
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, progressPct: 100, isNewYearReached: true };
  }
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, progressPct, isNewYearReached: false };
}

export type HolidayGarlandTheme = 'champagne' | 'frost' | 'pine' | 'starlight';

export const HOLIDAY_GARLAND_THEMES: ReadonlyArray<{
  id: HolidayGarlandTheme;
  label: LocalizedText;
  swatches: readonly [string, string, string];
  textGradientDark: string;
  textGradientLight: string;
  pillGlowColor: string;
}> = [
  {
    id: 'champagne',
    label: { uz: 'Shampan oltin', en: 'Champagne', ru: 'Шампань' },
    swatches: ['#f3d08b', '#fde68a', '#e2e8f0'],
    textGradientDark: 'from-amber-200 via-white to-amber-200',
    textGradientLight: 'from-slate-900 via-amber-700 to-slate-800',
    pillGlowColor: 'rgba(245, 208, 120, 0.24)',
  },
  {
    id: 'frost',
    label: { uz: 'Shimoliy muz', en: 'Nordic Frost', ru: 'Северный лёд' },
    swatches: ['#bae6fd', '#e0f2fe', '#c7d2fe'],
    textGradientDark: 'from-sky-200 via-white to-indigo-200',
    textGradientLight: 'from-slate-900 via-sky-700 to-indigo-700',
    pillGlowColor: 'rgba(125, 211, 252, 0.24)',
  },
  {
    id: 'pine',
    label: { uz: 'Archa zumrad', en: 'Emerald Pine', ru: 'Хвойный' },
    swatches: ['#6ee7b7', '#fde68a', '#a7f3d0'],
    textGradientDark: 'from-emerald-200 via-amber-100 to-emerald-200',
    textGradientLight: 'from-emerald-900 via-amber-700 to-slate-900',
    pillGlowColor: 'rgba(110, 231, 183, 0.22)',
  },
  {
    id: 'starlight',
    label: { uz: 'Yulduzli tun', en: 'Starlight', ru: 'Звёздный свет' },
    swatches: ['#f5d0fe', '#fde68a', '#bae6fd'],
    textGradientDark: 'from-slate-100 via-amber-100 to-sky-200',
    textGradientLight: 'from-slate-900 via-indigo-700 to-amber-700',
    pillGlowColor: 'rgba(196, 181, 253, 0.22)',
  },
];

export const WISH_PRESETS_2027: readonly LocalizedText[] = [
  {
    uz: '2027-yilda katta maqsadlar, mustahkam sog‘liq va uzluksiz rivojlanish tilayman!',
    en: 'Wishing you bold breakthroughs, clarity, and steady growth throughout 2027!',
    ru: 'Желаю смелых достижений, ясности и уверенного роста в 2027 году!',
  },
  {
    uz: 'Har bir kuningiz yangi g‘oyalar, ilhom va barakali yutuqlar bilan to‘lsin — Happy New Year 2027!',
    en: 'May 2027 bring calm focus, meaningful projects, and unforgettable milestones!',
    ru: 'Пусть 2027 год принесёт вдохновение, сильные проекты и яркие победы!',
  },
  {
    uz: 'Yangi 2027-yil barcha rejalaringizni ro‘yobga chiqaradigan eng samarali yil bo‘lsin!',
    en: 'Cheers to 2027 — a year of craftsmanship, learning, and quiet confidence!',
    ru: 'С Новым 2027 годом — годом мастерства, знаний и новых вершин!',
  },
];

export interface HolidayGoalItem {
  id: string;
  text: string;
  done: boolean;
}

export const INITIAL_HOLIDAY_GOALS_2027: readonly HolidayGoalItem[] = [
  { id: 'ny27-1', text: 'IELTS 8.0 & Top University Portfolio', done: true },
  { id: 'ny27-2', text: '12 Production AI & Design Projects', done: false },
  { id: 'ny27-3', text: '100-Day Study Hub Focus Streak', done: false },
];

export interface WorldClockCity {
  id: string;
  city: LocalizedText;
  timeZone: string;
  tag: string;
}

export const WORLD_CLOCK_CITIES: readonly WorldClockCity[] = [
  { id: 'tashkent', city: { uz: 'Toshkent', en: 'Tashkent', ru: 'Ташкент' }, timeZone: 'Asia/Tashkent', tag: 'UZT' },
  { id: 'london', city: { uz: 'London', en: 'London', ru: 'Лондон' }, timeZone: 'Europe/London', tag: 'GMT' },
  { id: 'newyork', city: { uz: 'Nyu-York', en: 'New York', ru: 'Нью-Йорк' }, timeZone: 'America/New_York', tag: 'EST' },
  { id: 'tokyo', city: { uz: 'Tokio', en: 'Tokyo', ru: 'Токио' }, timeZone: 'Asia/Tokyo', tag: 'JST' },
];

export function formatTimeInZone(date: Date, timeZone: string, use24h: boolean): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: !use24h,
    }).format(date);
  } catch {
    const h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, '0');
    if (use24h) return `${String(h).padStart(2, '0')}:${m}`;
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m} ${period}`;
  }
}

export function formatClockDisplay(date: Date, use24h: boolean): { main: string; suffix: string } {
  const h24 = date.getHours();
  const mins = String(date.getMinutes()).padStart(2, '0');
  if (use24h) {
    return { main: `${String(h24).padStart(2, '0')}:${mins}`, suffix: '' };
  }
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return { main: `${h12}:${mins}`, suffix };
}

export type PowerModeId = 'eco' | 'balanced' | 'turbo';

export interface BatteryTelemetry {
  remainingLabel: LocalizedText;
  wattageLabel: string;
  healthPct: number;
  cycleCount: number;
  tempC: number;
  moduleDraw: ReadonlyArray<{ id: string; label: LocalizedText; pct: number }>;
}

export function computeBatteryTelemetry(
  level: number,
  isCharging: boolean,
  powerMode: PowerModeId,
): BatteryTelemetry {
  const clamped = Math.max(5, Math.min(100, Math.round(level)));
  const multiplier = powerMode === 'eco' ? 1.25 : powerMode === 'turbo' ? 0.78 : 1;

  let remainingLabel: LocalizedText;
  if (isCharging) {
    const minsToFull = Math.max(4, Math.round(((100 - clamped) / 100) * 68));
    const hrs = Math.floor(minsToFull / 60);
    const mins = minsToFull % 60;
    const span = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
    remainingLabel = {
      uz: `To‘lishigacha ~${span}`,
      en: `~${span} to 100%`,
      ru: `~${span} до 100%`,
    };
  } else {
    const totalMins = Math.round(clamped * 4.8 * multiplier);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    remainingLabel = {
      uz: `Qolgan vaqt ~${hrs}s ${mins}d`,
      en: `~${hrs}h ${mins}m left`,
      ru: `Осталось ~${hrs}ч ${mins}м`,
    };
  }

  return {
    remainingLabel,
    wattageLabel: isCharging ? '+20W PD' : powerMode === 'eco' ? '-3.1W' : powerMode === 'turbo' ? '-7.8W' : '-4.6W',
    healthPct: 98,
    cycleCount: 142,
    tempC: isCharging ? 33.8 : powerMode === 'turbo' ? 34.5 : 30.2,
    moduleDraw: [
      { id: 'glass', label: { uz: 'Prepare to University 2027-2035 UI', en: 'Prepare to University 2027-2035 UI', ru: 'Prepare to University 2027-2035 UI' }, pct: 38 },
      { id: 'snow', label: { uz: 'Qor va shamol', en: 'Snow Physics', ru: 'Физика снега' }, pct: powerMode === 'eco' ? 14 : 29 },
      { id: 'audio', label: { uz: 'Audio & Studio', en: 'Audio & Studio', ru: 'Аудио студия' }, pct: 21 },
    ],
  };
}

export interface NetworkTelemetry {
  downMbps: number;
  upMbps: number;
  pingMs: number;
  jitterMs: number;
  bandLabel: string;
  edgeNode: string;
}

export function getNetworkTelemetry(
  isCellularOn: boolean,
  isWifiOn: boolean,
  networkType: '5G' | 'LTE',
  isVpnOn: boolean,
  pingOffset = 0,
): NetworkTelemetry {
  if (!isWifiOn && !isCellularOn) {
    return {
      downMbps: 0,
      upMbps: 0,
      pingMs: 0,
      jitterMs: 0,
      bandLabel: 'Offline',
      edgeNode: 'Disconnected',
    };
  }
  const baseDown = isWifiOn ? 412 : networkType === '5G' ? 285 : 64;
  const baseUp = isWifiOn ? 148 : networkType === '5G' ? 52 : 18;
  const basePing = isWifiOn ? 11 : networkType === '5G' ? 18 : 34;
  const pingMs = Math.max(6, basePing + (isVpnOn ? 5 : 0) + pingOffset);
  return {
    downMbps: baseDown,
    upMbps: baseUp,
    pingMs,
    jitterMs: isWifiOn ? 2 : 4,
    bandLabel: isWifiOn ? 'Wi-Fi 6E · 5 GHz' : `${networkType} Ultra`,
    edgeNode: isVpnOn ? 'Private Relay · TLS 1.3' : 'Tashkent-IX · DNS 1.1.1.1',
  };
}

export function localizeText(text: LocalizedText, locale: Locale): string {
  return text[locale] ?? text.en;
}
