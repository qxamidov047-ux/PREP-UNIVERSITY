import type { LocalizedText } from './i18n';
import type { WeatherPreset } from './island';

export interface CityCoordinates {
  lat: number;
  lon: number;
}

export const WEATHER_CITY_COORDS: Record<WeatherPreset['id'], CityCoordinates> = {
  tashkent: { lat: 41.2995, lon: 69.2401 },
  samarkand: { lat: 39.6542, lon: 66.9597 },
  london: { lat: 51.5072, lon: -0.1276 },
  seoul: { lat: 37.5665, lon: 126.978 },
};

export interface LiveWeatherDailyItem {
  day: LocalizedText;
  lowC: number;
  highC: number;
  icon: 'sun' | 'cloud-sun' | 'moon';
}

export interface LiveWeatherData {
  tempC: number;
  windKmh: number;
  humidityPct: number;
  icon: 'sun' | 'cloud-sun' | 'moon';
  condition: LocalizedText;
  highC: number;
  lowC: number;
  isLive: boolean;
  sourceCity?: LocalizedText;
  dailyForecast?: readonly LiveWeatherDailyItem[];
}

export function mapWmoCodeToWeatherMeta(
  code: number,
  isDay = true,
): { icon: 'sun' | 'cloud-sun' | 'moon'; condition: LocalizedText } {
  if (code === 0 || code === 1) {
    return {
      icon: isDay ? 'sun' : 'moon',
      condition: isDay
        ? { uz: 'Ochiq osmon', en: 'Clear Sky', ru: 'Ясно' }
        : { uz: 'Musaffo tun', en: 'Clear Night', ru: 'Ясная ночь' },
    };
  }
  if (code === 2 || code === 3 || code === 45 || code === 48) {
    return {
      icon: 'cloud-sun',
      condition: { uz: 'Bulutli', en: 'Partly Cloudy', ru: 'Облачно' },
    };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      icon: 'cloud-sun',
      condition: { uz: 'Yomg‘irli', en: 'Rain', ru: 'Дождь' },
    };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      icon: 'cloud-sun',
      condition: { uz: 'Qorli', en: 'Snow', ru: 'Снег' },
    };
  }
  if (code >= 95) {
    return {
      icon: 'cloud-sun',
      condition: { uz: 'Momaqaldiroq', en: 'Storm', ru: 'Гроза' },
    };
  }
  return {
    icon: isDay ? 'sun' : 'moon',
    condition: { uz: 'Ochiq', en: 'Clear', ru: 'Ясно' },
  };
}

export function buildOpenMeteoForecastUrl(lat: number, lon: number): string {
  const safeLat = Number.isFinite(lat) ? lat.toFixed(4) : '41.2995';
  const safeLon = Number.isFinite(lon) ? lon.toFixed(4) : '69.2401';
  return `https://api.open-meteo.com/v1/forecast?latitude=${safeLat}&longitude=${safeLon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
}

const WEEKDAY_UZ = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
const WEEKDAY_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_RU = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export function parseOpenMeteoResponse(
  payload: unknown,
  fallbackCity?: LocalizedText,
): LiveWeatherData | null {
  if (!payload || typeof payload !== 'object') return null;
  const root = payload as Record<string, unknown>;
  const current = root.current;
  if (!current || typeof current !== 'object') return null;
  const cur = current as Record<string, unknown>;

  const tempRaw = Number(cur.temperature_2m);
  const windRaw = Number(cur.wind_speed_10m);
  const humidityRaw = Number(cur.relative_humidity_2m);
  const wmoCode = Number(cur.weather_code ?? 0);
  const isDay = cur.is_day === undefined ? true : Number(cur.is_day) === 1;

  if (!Number.isFinite(tempRaw)) return null;

  const meta = mapWmoCodeToWeatherMeta(Number.isFinite(wmoCode) ? wmoCode : 0, isDay);

  let highC = Math.round(tempRaw) + 3;
  let lowC = Math.round(tempRaw) - 4;
  let dailyForecast: LiveWeatherDailyItem[] | undefined;

  const daily = root.daily;
  if (daily && typeof daily === 'object') {
    const d = daily as Record<string, unknown>;
    const times = Array.isArray(d.time) ? d.time : [];
    const maxArr = Array.isArray(d.temperature_2m_max) ? d.temperature_2m_max : [];
    const minArr = Array.isArray(d.temperature_2m_min) ? d.temperature_2m_min : [];
    const codeArr = Array.isArray(d.weather_code) ? d.weather_code : [];

    if (maxArr.length > 0 && Number.isFinite(Number(maxArr[0]))) {
      highC = Math.round(Number(maxArr[0]));
    }
    if (minArr.length > 0 && Number.isFinite(Number(minArr[0]))) {
      lowC = Math.round(Number(minArr[0]));
    }

    if (times.length > 0) {
      dailyForecast = times.slice(0, 5).map((dateStr, idx) => {
        const dt = new Date(`${String(dateStr)}T12:00:00`);
        const dayIdx = Number.isNaN(dt.getTime()) ? idx % 7 : dt.getDay();
        const dayLabel: LocalizedText =
          idx === 0
            ? { uz: 'Bugun', en: 'Today', ru: 'Сегодня' }
            : idx === 1
              ? { uz: 'Ertaga', en: 'Tom', ru: 'Завтра' }
              : {
                  uz: WEEKDAY_UZ[dayIdx] ?? 'Kun',
                  en: WEEKDAY_EN[dayIdx] ?? 'Day',
                  ru: WEEKDAY_RU[dayIdx] ?? 'Дн',
                };
        const dayMax = Number.isFinite(Number(maxArr[idx])) ? Math.round(Number(maxArr[idx])) : highC;
        const dayMin = Number.isFinite(Number(minArr[idx])) ? Math.round(Number(minArr[idx])) : lowC;
        const dayCode = Number.isFinite(Number(codeArr[idx])) ? Number(codeArr[idx]) : wmoCode;
        return {
          day: dayLabel,
          lowC: dayMin,
          highC: dayMax,
          icon: mapWmoCodeToWeatherMeta(dayCode, true).icon,
        };
      });
    }
  }

  return {
    tempC: Math.round(tempRaw),
    windKmh: Number.isFinite(windRaw) ? Math.max(0, Math.round(windRaw)) : 8,
    humidityPct: Number.isFinite(humidityRaw)
      ? Math.max(5, Math.min(100, Math.round(humidityRaw)))
      : 45,
    icon: meta.icon,
    condition: meta.condition,
    highC,
    lowC,
    isLive: true,
    sourceCity: fallbackCity,
    dailyForecast,
  };
}
