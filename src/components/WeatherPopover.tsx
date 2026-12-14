import { CloudSun, Compass, Droplets, Eye, Gauge, Moon, Snowflake, Sparkles, Sun, Thermometer, Wind, X } from 'lucide-react';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import {
  WEATHER_PRESETS,
  computeFeelsLikeC,
  getWeatherById,
  type WeatherPreset,
} from '../utils/island';
import type { WindStrength } from '../utils/snowPhysics';
import {
  convertTemp,
  getExtendedWeatherMetrics,
  type TemperatureUnit,
} from '../utils/topBarTelemetry';
import type { LiveWeatherData } from '../utils/weatherLive';

interface WeatherPopoverProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
  weatherId: WeatherPreset['id'];
  onSelectWeather: (id: WeatherPreset['id']) => void;
  tempUnit: TemperatureUnit;
  onToggleTempUnit: () => void;
  liveWeather?: LiveWeatherData | null;
  snowEnabled?: boolean;
  onToggleSnow?: () => void;
  windStrength?: WindStrength;
  onChangeWindStrength?: (wind: WindStrength) => void;
  onSyncAtmosphereWallpaper?: () => void;
}

const WIND_ORDER: readonly WindStrength[] = ['calm', 'breeze', 'gusty', 'blizzard'];
const WIND_LABELS: Record<WindStrength, Record<Locale, string>> = {
  calm: { uz: 'Shabada', en: 'Calm', ru: 'Штиль' },
  breeze: { uz: 'Shamol', en: 'Breeze', ru: 'Бриз' },
  gusty: { uz: 'Kuchli', en: 'Gusty', ru: 'Порывы' },
  blizzard: { uz: 'Bo‘ron', en: 'Blizzard', ru: 'Метель' },
};

export function WeatherPopover({
  locale,
  isOpen,
  onClose,
  weatherId,
  onSelectWeather,
  tempUnit,
  onToggleTempUnit,
  liveWeather = null,
  snowEnabled = true,
  onToggleSnow,
  windStrength = 'blizzard',
  onChangeWindStrength,
  onSyncAtmosphereWallpaper,
}: WeatherPopoverProps) {
  if (!isOpen) return null;

  const preset = getWeatherById(weatherId);
  const extendedBase = getExtendedWeatherMetrics(weatherId);
  const current = liveWeather
    ? {
        ...preset,
        tempC: liveWeather.tempC,
        windKmh: liveWeather.windKmh,
        humidityPct: liveWeather.humidityPct,
        icon: liveWeather.icon,
        condition: liveWeather.condition,
        highC: liveWeather.highC,
        lowC: liveWeather.lowC,
      }
    : preset;
  const extended =
    liveWeather?.dailyForecast && liveWeather.dailyForecast.length > 0
      ? { ...extendedBase, dailyForecast: liveWeather.dailyForecast }
      : extendedBase;

  const feelsLikeC = computeFeelsLikeC(current.tempC, current.windKmh);
  const disp = (c: number) => convertTemp(c, tempUnit);
  const WeatherIcon =
    current.icon === 'sun' ? Sun : current.icon === 'cloud-sun' ? CloudSun : Moon;

  const skyAtmosphereClass =
    current.icon === 'sun'
      ? 'from-amber-500/20 via-sky-500/10 to-slate-950/96'
      : current.icon === 'cloud-sun'
        ? 'from-sky-500/20 via-cyan-500/10 to-slate-950/96'
        : 'from-indigo-500/22 via-slate-800/30 to-slate-950/96';

  const iconWrapClass =
    current.icon === 'sun'
      ? 'bg-amber-400/18 border-amber-300/30 text-amber-300'
      : current.icon === 'cloud-sun'
        ? 'bg-sky-400/18 border-sky-300/30 text-sky-200'
        : 'bg-indigo-400/18 border-indigo-300/30 text-indigo-200';

  const tempRangeSpan = Math.max(1, current.highC - current.lowC);
  const currentRangePosPct = Math.min(
    100,
    Math.max(0, Math.round(((current.tempC - current.lowC) / tempRangeSpan) * 100)),
  );

  return (
    <div
      role="dialog"
      aria-label={t(UI_COPY.weather.title, locale)}
      data-testid="weather-popover-panel"
      className={`liquid-glass-shell animate-glass-in absolute left-1.5 sm:left-3 top-[78px] sm:top-[84px] z-40 w-[min(360px,calc(100vw-1.5rem))] max-h-[calc(100vh-6.5rem)] overflow-y-auto rounded-[28px] bg-gradient-to-b ${skyAtmosphereClass} bg-slate-950/95 text-white border border-white/22 p-4 shadow-[0_28px_72px_rgba(0,0,0,0.7)] flex flex-col gap-3`}
    >
      {/* Hero Header + Feature 1: °C / °F Unit Toggle */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`flex items-center justify-center w-11 h-11 rounded-2xl border shrink-0 ${iconWrapClass}`}
          >
            <WeatherIcon className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <p className="text-[15px] font-bold tracking-tight text-white truncate">
                {t(current.city, locale)}
              </p>
              {liveWeather?.isLive && (
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[9px] font-bold tracking-wider uppercase text-emerald-300 shrink-0">
                  LIVE
                </span>
              )}
            </div>
            <p className="text-xs text-white/75 truncate">{t(current.condition, locale)}</p>
            <p className="inline-flex items-center gap-1 text-[10.5px] text-white/60 tabular-nums mt-0.5">
              <Thermometer className="w-3 h-3 text-sky-300" aria-hidden="true" />
              <span>
                {t({ uz: 'His qilinadi', en: 'Feels like', ru: 'Ощущается' }, locale)} {disp(feelsLikeC)}°{tempUnit}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-2xl font-bold tracking-tight tabular-nums text-white" data-testid="weather-main-temp">
            {disp(current.tempC)}°
          </span>
          <button
            type="button"
            onClick={onToggleTempUnit}
            data-testid="weather-unit-toggle"
            aria-label="Toggle °C / °F"
            className="inline-flex items-center justify-center min-h-[32px] px-2 rounded-full bg-white/12 hover:bg-white/22 text-[11px] font-bold text-sky-200 cursor-pointer"
          >
            °{tempUnit}
          </button>
          <button
            type="button"
            onClick={onClose}
            data-testid="weather-popover-close"
            aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
            className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Thermal Range Bar */}
      <div className="rounded-2xl bg-white/6 border border-white/10 px-3 py-2 flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[11px] tabular-nums">
          <span className="text-sky-200 font-medium">{disp(current.lowC)}° min</span>
          <span className="text-white/60 text-[10px] uppercase tracking-wider font-semibold">
            {t(UI_COPY.weather.highLow, locale)}
          </span>
          <span className="text-amber-200 font-medium">{disp(current.highC)}° max</span>
        </div>
        <div className="relative w-full h-1.5 rounded-full bg-white/12 overflow-hidden">
          <div className="w-full h-full rounded-full bg-gradient-to-r from-sky-400 via-emerald-300 to-amber-400 opacity-85" />
          <span
            aria-hidden="true"
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-white border border-slate-900 shadow"
            style={{ left: `${currentRangePosPct}%` }}
          />
        </div>
      </div>

      {/* Feature 2: 6 Atmospheric Metrics (Wind, Humidity, Snow, UV, Pressure, Visibility/AQI) */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="inline-flex items-center justify-center gap-1 text-[10px] text-white/60">
            <Wind className="w-3 h-3 text-sky-300" aria-hidden="true" />
            <span>{t(UI_COPY.weather.wind, locale)}</span>
          </p>
          <p className="text-xs font-semibold tabular-nums text-white mt-0.5">
            {current.windKmh} km/h
          </p>
        </div>

        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="inline-flex items-center justify-center gap-1 text-[10px] text-white/60">
            <Droplets className="w-3 h-3 text-cyan-300" aria-hidden="true" />
            <span>{t(UI_COPY.weather.humidity, locale)}</span>
          </p>
          <p className="text-xs font-semibold tabular-nums text-white mt-0.5">
            {current.humidityPct}%
          </p>
        </div>

        {onToggleSnow ? (
          <button
            type="button"
            onClick={onToggleSnow}
            data-testid="weather-snow-toggle"
            aria-pressed={snowEnabled}
            className={`rounded-xl border p-2 flex flex-col items-center justify-center transition-colors cursor-pointer ${
              snowEnabled
                ? 'bg-cyan-500/22 border-cyan-300/35 text-cyan-100'
                : 'bg-white/6 border-white/10 text-white/70 hover:bg-white/14'
            }`}
          >
            <span className="inline-flex items-center gap-1 text-[10px] opacity-80">
              <Snowflake className="w-3 h-3" aria-hidden="true" />
              <span>{t({ uz: 'Qor', en: 'Snow', ru: 'Снег' }, locale)}</span>
            </span>
            <span className="text-xs font-semibold mt-0.5">{snowEnabled ? 'ON' : 'OFF'}</span>
          </button>
        ) : (
          <div className="rounded-xl bg-white/6 border border-white/10 p-2">
            <p className="text-[10px] text-white/60">AQI</p>
            <p className="text-xs font-semibold tabular-nums text-emerald-300 mt-0.5">{extended.aqi}</p>
          </div>
        )}

        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="inline-flex items-center justify-center gap-1 text-[10px] text-white/60">
            <Compass className="w-3 h-3 text-amber-300" aria-hidden="true" />
            <span>UV · AQI</span>
          </p>
          <p className="text-xs font-semibold tabular-nums text-white mt-0.5">
            {extended.uvIndex} · {extended.aqi}
          </p>
        </div>

        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="inline-flex items-center justify-center gap-1 text-[10px] text-white/60">
            <Gauge className="w-3 h-3 text-indigo-300" aria-hidden="true" />
            <span>{t({ uz: 'Bosim', en: 'Pressure', ru: 'Давл.' }, locale)}</span>
          </p>
          <p className="text-xs font-semibold tabular-nums text-white mt-0.5">
            {extended.pressureHpa} hPa
          </p>
        </div>

        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="inline-flex items-center justify-center gap-1 text-[10px] text-white/60">
            <Eye className="w-3 h-3 text-sky-200" aria-hidden="true" />
            <span>{t({ uz: 'Ko‘rish', en: 'Visibility', ru: 'Видим.' }, locale)}</span>
          </p>
          <p className="text-xs font-semibold tabular-nums text-white mt-0.5">
            {extended.visibilityKm} km
          </p>
        </div>
      </div>

      {/* Feature 3: Snowstorm / Wind Intensity Control inside Weather */}
      {onChangeWindStrength && (
        <div className="flex flex-col gap-1.5">
          <p className="text-[11px] font-medium text-white/65">
            {t({ uz: 'Shamol va bo‘ron kuchi', en: 'Wind & Snow Intensity', ru: 'Сила ветра и метели' }, locale)}
          </p>
          <div className="grid grid-cols-4 gap-1">
            {WIND_ORDER.map((mode) => {
              const active = windStrength === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeWindStrength(mode)}
                  data-testid={`weather-wind-${mode}`}
                  aria-pressed={active}
                  className={`min-h-[30px] rounded-xl border text-[10.5px] font-medium cursor-pointer transition-colors ${
                    active
                      ? 'bg-cyan-400/24 border-cyan-300/45 text-cyan-100'
                      : 'bg-white/6 border-white/10 text-white/70 hover:bg-white/12'
                  }`}
                >
                  {WIND_LABELS[mode][locale]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Hourly Forecast */}
      <div className="flex flex-col gap-1.5">
        <p className="text-[11px] font-medium text-white/65">
          {t(UI_COPY.weather.forecast, locale)}
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {current.hourly.map((slot, idx) => {
            const SlotIcon = idx === 2 ? Moon : current.icon === 'sun' && idx === 0 ? Sun : CloudSun;
            return (
              <div
                key={slot.time}
                className="rounded-xl bg-white/6 border border-white/10 p-2 text-center flex flex-col items-center gap-1"
              >
                <p className="text-[11px] text-white/70 tabular-nums">{slot.time}</p>
                <SlotIcon
                  className={`w-3.5 h-3.5 ${idx === 2 ? 'text-indigo-200' : 'text-amber-300'}`}
                  aria-hidden="true"
                />
                <p className="text-xs font-bold text-white tabular-nums">{disp(slot.tempC)}°</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature 4: 5-Day Mini Forecast */}
      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-medium text-white/65">
          {t({ uz: '5 kunlik prognoz', en: '5-Day Outlook', ru: 'Прогноз на 5 дней' }, locale)}
        </p>
        <div className="grid grid-cols-5 gap-1 text-center">
          {extended.dailyForecast.map((d, i) => (
            <div key={i} className="rounded-xl bg-white/6 border border-white/8 py-1.5 px-1">
              <p className="text-[10px] text-white/65 truncate">{t(d.day, locale)}</p>
              <p className="text-[11px] font-bold tabular-nums text-white mt-0.5">{disp(d.highC)}°</p>
              <p className="text-[10px] tabular-nums text-sky-200/75">{disp(d.lowC)}°</p>
            </div>
          ))}
        </div>
      </div>

      {/* Feature 5: Weather Focus Tip + Atmosphere Wallpaper Sync */}
      <div className="rounded-xl bg-white/6 border border-white/10 px-2.5 py-2 flex items-center justify-between gap-2">
        <p className="text-[11px] text-white/80 leading-snug">{t(extended.tip, locale)}</p>
        {onSyncAtmosphereWallpaper && (
          <button
            type="button"
            onClick={onSyncAtmosphereWallpaper}
            data-testid="weather-sync-sky-btn"
            className="inline-flex items-center gap-1 min-h-[28px] px-2 rounded-full bg-white/12 hover:bg-white/20 text-[10.5px] font-medium text-amber-200 shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>{t({ uz: 'Moslash', en: 'Sync Sky', ru: 'Фон' }, locale)}</span>
          </button>
        )}
      </div>

      {/* City Switcher */}
      <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/10">
        {WEATHER_PRESETS.map((preset) => {
          const active = preset.id === weatherId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectWeather(preset.id)}
              data-testid={`weather-city-${preset.id}`}
              className={`min-h-[30px] px-2.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                active
                  ? 'bg-white text-slate-950 font-semibold'
                  : 'bg-white/10 hover:bg-white/18 text-white/85'
              }`}
            >
              {t(preset.city, locale)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
