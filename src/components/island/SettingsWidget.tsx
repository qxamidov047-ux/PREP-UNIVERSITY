import { Globe, Image as ImageIcon, Layers, Lock, Moon, Palette, Snowflake, Sun, Volume2, VolumeX, Wind } from 'lucide-react';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import type { PasscodeModalMode } from '../../utils/passcode';
import {
  ACCENT_PALETTES,
  type AccentColorId,
  type GlassClarity,
  type GlassTheme,
  type WallpaperId,
} from '../../utils/sections';
import type { WindStrength } from '../../utils/snowPhysics';

interface SettingsWidgetProps {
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
  isMuted: boolean;
  onToggleMute: () => void;
  hasPasscode: boolean;
  onOpenPasscodeModal: (mode: PasscodeModalMode) => void;
  snowEnabled?: boolean;
  onToggleSnow?: () => void;
  windStrength?: WindStrength;
  onChangeWindStrength?: (wind: WindStrength) => void;
}

const LOCALES: readonly { id: Locale; label: string }[] = [
  { id: 'uz', label: 'UZ' },
  { id: 'en', label: 'EN' },
  { id: 'ru', label: 'RU' },
];

const WALLPAPERS: readonly WallpaperId[] = ['classic', 'aurora', 'amethyst'];
const ACCENTS: readonly AccentColorId[] = ['sky', 'violet', 'emerald', 'amber'];
const WINDS: readonly { id: WindStrength; label: { uz: string; en: string; ru: string } }[] = [
  { id: 'calm', label: { uz: 'Sokin', en: 'Calm', ru: 'Штиль' } },
  { id: 'breeze', label: { uz: 'Shabada', en: 'Breeze', ru: 'Бриз' } },
  { id: 'gusty', label: { uz: 'Kuchli', en: 'Gusty', ru: 'Порывы' } },
  { id: 'blizzard', label: { uz: 'Bo‘ron', en: 'Blizzard', ru: 'Метель' } },
];

export function SettingsWidget({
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
  isMuted,
  onToggleMute,
  hasPasscode,
  onOpenPasscodeModal,
  snowEnabled = true,
  onToggleSnow,
  windStrength = 'breeze',
  onChangeWindStrength,
}: SettingsWidgetProps) {
  return (
    <div className="flex flex-col gap-2" data-testid="island-widget-settings">
      {/* Appearance, iOS 27.2 Glass Style & Sound */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onToggleTheme}
          data-testid="theme-toggle-button"
          className="flex items-center justify-between gap-2 min-h-[44px] px-3 rounded-2xl bg-white/10 hover:bg-white/18 text-xs font-medium text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            {theme === 'dark' ? (
              <Moon className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            )}
            <span>{t(UI_COPY.settings.appearance, locale)}</span>
          </span>
          <span className="text-white/75 whitespace-nowrap">
            {theme === 'dark'
              ? t(UI_COPY.settings.dark, locale)
              : t(UI_COPY.settings.light, locale)}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleGlassClarity}
          data-testid="glass-clarity-button"
          className="flex items-center justify-between gap-2 min-h-[44px] px-3 rounded-2xl bg-white/10 hover:bg-white/18 text-xs font-medium text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Layers className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
            <span>{t(UI_COPY.settings.glassStyle, locale)}</span>
          </span>
          <span className="text-white/75 whitespace-nowrap">
            {glassClarity === 'clear'
              ? t(UI_COPY.settings.clear, locale)
              : t(UI_COPY.settings.tinted, locale)}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          data-testid="mute-toggle-button"
          className="flex items-center justify-between gap-2 min-h-[44px] px-3 rounded-2xl bg-white/10 hover:bg-white/18 text-xs font-medium text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-white/70 shrink-0" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
            )}
            <span>{t(UI_COPY.settings.sound, locale)}</span>
          </span>
          <span className="text-white/75 whitespace-nowrap">
            {isMuted
              ? t(UI_COPY.settings.soundOff, locale)
              : t(UI_COPY.settings.soundOn, locale)}
          </span>
        </button>
      </div>

      {/* Snowfall & Dynamic Winds Row */}
      {onToggleSnow && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/8 px-3 py-1.5">
          <button
            type="button"
            onClick={onToggleSnow}
            data-testid="settings-snow-toggle-btn"
            aria-pressed={snowEnabled}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              snowEnabled
                ? 'bg-cyan-500/25 border border-cyan-300/35 text-cyan-100'
                : 'bg-white/8 text-white/70 hover:bg-white/14'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t({ uz: 'Qor animatsiyasi', en: 'Snowfall', ru: 'Снегопад' }, locale)}</span>
            <span className="text-[10.5px] opacity-80">({snowEnabled ? 'On' : 'Off'})</span>
          </button>

          {onChangeWindStrength && (
            <div className="flex items-center gap-1">
              <Wind className="w-3.5 h-3.5 text-white/55 mr-0.5 shrink-0" aria-hidden="true" />
              {WINDS.map((w) => {
                const active = w.id === windStrength;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onChangeWindStrength(w.id)}
                    data-testid={`settings-wind-${w.id}`}
                    aria-pressed={active}
                    className={`min-h-[34px] px-2.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-950'
                        : 'text-white/75 hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    {t(w.label, locale)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Wallpaper & Accent Color Picker */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/8 px-3 py-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 whitespace-nowrap">
            <ImageIcon className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
            <span>{t(UI_COPY.appearance.wallpaper, locale)}</span>
          </span>
          <div className="flex items-center gap-1">
            {WALLPAPERS.map((wp) => {
              const active = wp === wallpaperId;
              return (
                <button
                  key={wp}
                  type="button"
                  onClick={() => onChangeWallpaper(wp)}
                  data-testid={`settings-wp-${wp}`}
                  aria-pressed={active}
                  className={`min-h-[36px] px-2.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-950'
                      : 'text-white/75 hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {t(UI_COPY.appearance.wallpapers[wp], locale)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/8 px-3 py-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 whitespace-nowrap">
            <Palette className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
            <span>{t(UI_COPY.appearance.accent, locale)}</span>
          </span>
          <div className="flex items-center gap-1.5">
            {ACCENTS.map((id) => {
              const active = id === accentColor;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeAccentColor(id)}
                  data-testid={`settings-accent-${id}`}
                  aria-label={id}
                  aria-pressed={active}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                    ACCENT_PALETTES[id].swatchClass
                  } ${
                    active
                      ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Language Switcher Row */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/8 px-3.5 py-1.5">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-white/80 whitespace-nowrap">
          <Globe className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
          <span>{t(UI_COPY.settings.language, locale)}</span>
        </span>

        <div className="flex items-center gap-1">
          {LOCALES.map((item) => {
            const active = item.id === locale;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeLocale(item.id)}
                data-testid={`locale-btn-${item.id}`}
                aria-pressed={active}
                className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  active
                    ? 'bg-white text-slate-950'
                    : 'text-white/75 hover:bg-white/12 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lock Passcode Shortcut Row */}
      <button
        type="button"
        onClick={() => onOpenPasscodeModal(hasPasscode ? 'change' : 'set')}
        data-testid="island-passcode-btn"
        className="flex items-center justify-between gap-3 min-h-[44px] rounded-2xl bg-white/8 hover:bg-white/14 px-3.5 py-1.5 text-xs font-medium text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
      >
        <span className="inline-flex items-center gap-2 text-white/85 whitespace-nowrap">
          <Lock className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
          <span>{t(UI_COPY.passcode.title, locale)}</span>
        </span>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            hasPasscode ? 'bg-emerald-400/20 text-emerald-200' : 'bg-white/10 text-white/70'
          }`}
        >
          {hasPasscode
            ? t(UI_COPY.passcode.enabled, locale)
            : t(UI_COPY.passcode.setBtn, locale)}
        </span>
      </button>
    </div>
  );
}
