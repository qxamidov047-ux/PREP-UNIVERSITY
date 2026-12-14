import {
  BatteryCharging,
  Calculator,
  Disc,
  Flashlight,
  Headphones,
  Layers,
  Lock,
  Moon,
  Navigation,
  Radio,
  Search,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import {
  ACCENT_PALETTES,
  type AccentColorId,
  type GlassClarity,
  type GlassTheme,
  type NetworkBadge,
  type WallpaperId,
} from '../utils/sections';

interface ControlCenterProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
  batteryLevel?: number;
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
  isCharging: boolean;
  onToggleCharging: () => void;
  isLowPower: boolean;
  onToggleLowPower: () => void;
  theme: GlassTheme;
  onToggleTheme: () => void;
  glassClarity: GlassClarity;
  onToggleGlassClarity: () => void;
  wallpaperId: WallpaperId;
  onChangeWallpaper: (id: WallpaperId) => void;
  accentColor: AccentColorId;
  onChangeAccentColor: (id: AccentColorId) => void;
  isFlashlightOn: boolean;
  onToggleFlashlight: () => void;
  isScreenRecording: boolean;
  onToggleScreenRecord: () => void;
  isHapticSoundOn: boolean;
  onToggleHapticSound: () => void;
  onOpenTools: () => void;
  onLockScreen: () => void;
  brightness: number;
  onChangeBrightness: (value: number) => void;
  volume: number;
  onChangeVolume: (value: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenSearch: () => void;
}

const WALLPAPERS: readonly WallpaperId[] = ['classic', 'aurora', 'amethyst'];
const ACCENTS: readonly AccentColorId[] = ['sky', 'violet', 'emerald', 'amber'];

export function ControlCenter(props: ControlCenterProps) {
  const {
    locale,
    isOpen,
    onClose,
    batteryLevel = 96,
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
    isCharging,
    onToggleCharging,
    isLowPower,
    onToggleLowPower,
    theme,
    onToggleTheme,
    glassClarity,
    onToggleGlassClarity,
    wallpaperId,
    onChangeWallpaper,
    accentColor,
    onChangeAccentColor,
    isFlashlightOn,
    onToggleFlashlight,
    isScreenRecording,
    onToggleScreenRecord,
    isHapticSoundOn,
    onToggleHapticSound,
    onOpenTools,
    onLockScreen,
    brightness,
    onChangeBrightness,
    volume,
    onChangeVolume,
    isMuted,
    onToggleMute,
    onOpenSearch,
  } = props;

  if (!isOpen) return null;

  const effectiveVolume = isMuted ? 0 : volume;
  const batteryBarColor = isCharging
    ? 'from-emerald-400 to-green-400'
    : isLowPower
      ? 'from-amber-400 to-yellow-300'
      : batteryLevel <= 20
        ? 'from-rose-500 to-red-400'
        : 'from-sky-400 to-cyan-300';

  return (
    <div
      role="dialog"
      aria-label={t(UI_COPY.controlCenter.title, locale)}
      data-testid="control-center-panel"
      className="liquid-glass-shell animate-glass-in absolute right-1.5 sm:right-3 top-[78px] sm:top-[84px] z-40 w-[min(360px,calc(100vw-1.75rem))] max-h-[calc(100vh-6.5rem)] overflow-y-auto rounded-[30px] bg-slate-950/84 dark:bg-[#080a0f]/88 text-white border border-white/24 p-3.5 shadow-[0_28px_72px_rgba(0,0,0,0.62)] flex flex-col gap-2.5"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold tracking-tight text-white/85">
          {t(UI_COPY.controlCenter.title, locale)}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLockScreen();
            }}
            data-testid="cc-lock-btn"
            aria-label={t(UI_COPY.controlCenter.lockScreen, locale)}
            className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-full bg-white/12 hover:bg-white/22 text-[11px] font-medium text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(UI_COPY.controlCenter.lockScreen, locale)}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            data-testid="control-center-close"
            aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
            className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-full bg-white/12 hover:bg-white/22 text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Battery & Power Summary Strip */}
      <div
        data-testid="cc-battery-summary"
        className="flex items-center justify-between gap-3 rounded-[18px] bg-white/8 border border-white/12 px-3 py-2"
      >
        <div className="flex items-center gap-2 min-w-0">
          <BatteryCharging
            className={`w-4 h-4 shrink-0 ${
              isCharging
                ? 'text-emerald-300 animate-pulse'
                : isLowPower
                  ? 'text-amber-300'
                  : 'text-sky-300'
            }`}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-white tabular-nums">
              {batteryLevel}% ·{' '}
              <span className="text-white/75 font-medium">
                {isCharging
                  ? t(UI_COPY.controlCenter.charging, locale)
                  : isLowPower
                    ? t(UI_COPY.controlCenter.lowPower, locale)
                    : t({ uz: 'Optimal quvvat', en: 'Healthy power', ru: 'Оптимально' }, locale)}
              </span>
            </p>
            <div className="w-32 sm:w-40 h-1.5 rounded-full bg-white/12 overflow-hidden mt-1">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${batteryBarColor} transition-[width] duration-300`}
                style={{ width: `${Math.min(100, Math.max(5, batteryLevel))}%` }}
              />
            </div>
          </div>
        </div>
        <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-white/80 tabular-nums shrink-0">
          {isCellularOn ? networkType : 'Offline'}
        </span>
      </div>

      {/* Connectivity Tiles */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onToggleWifi}
          data-testid="cc-wifi-btn"
          aria-pressed={isWifiOn}
          className={`flex flex-col items-center justify-center gap-1 min-h-[56px] rounded-[20px] border text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isWifiOn
              ? 'bg-sky-500/85 border-sky-300/45 text-white'
              : 'bg-white/10 border-white/12 text-white/70 hover:bg-white/16'
          }`}
        >
          <Wifi className="w-4 h-4" aria-hidden="true" />
          <span>{t(UI_COPY.controlCenter.wifi, locale)}</span>
        </button>

        <button
          type="button"
          onClick={onToggleCellular}
          data-testid="cc-cellular-btn"
          aria-pressed={isCellularOn}
          className={`flex flex-col items-center justify-center gap-1 min-h-[56px] rounded-[20px] border text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isCellularOn
              ? 'bg-emerald-500/80 border-emerald-300/45 text-white'
              : 'bg-white/10 border-white/12 text-white/70 hover:bg-white/16'
          }`}
        >
          <Radio className="w-4 h-4" aria-hidden="true" />
          <span>
            {isCellularOn ? networkType : t(UI_COPY.controlCenter.cellular, locale)}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleBluetooth}
          data-testid="cc-bluetooth-btn"
          aria-pressed={isBluetoothOn}
          className={`flex flex-col items-center justify-center gap-1 min-h-[56px] rounded-[20px] border text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isBluetoothOn
              ? 'bg-indigo-500/85 border-indigo-300/45 text-white'
              : 'bg-white/10 border-white/12 text-white/70 hover:bg-white/16'
          }`}
        >
          <Headphones className="w-4 h-4" aria-hidden="true" />
          <span>{t(UI_COPY.controlCenter.bluetooth, locale)}</span>
        </button>
      </div>

      {/* Liquid Glass Brightness & Volume Sliders */}
      <div className="flex flex-col gap-2">
        {/* Brightness Slider */}
        <div className="relative flex items-center justify-between min-h-[44px] px-3 rounded-[18px] bg-white/10 border border-white/14 overflow-hidden focus-within:outline-2 focus-within:outline-sky-400">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-200/25 via-white/28 to-white/36 shadow-[inset_-1.5px_0_0_rgba(255,255,255,0.65)] transition-[width] duration-100"
            style={{ width: `${((brightness - 45) / 55) * 100}%` }}
          />
          <span className="relative z-10 inline-flex items-center gap-2 pointer-events-none">
            <Sun className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
            <span className="text-[11.5px] font-medium text-white/90">
              {t(UI_COPY.controlCenter.brightness, locale)}
            </span>
          </span>
          <input
            type="range"
            min={45}
            max={100}
            value={brightness}
            onChange={(e) => onChangeBrightness(Number(e.target.value))}
            aria-label={t(UI_COPY.controlCenter.brightness, locale)}
            data-testid="cc-brightness-slider"
            className="absolute inset-0 z-20 w-full h-full opacity-0 cursor-pointer"
          />
          <span className="relative z-10 text-[11px] font-semibold tabular-nums text-white/90 pointer-events-none">
            {brightness}%
          </span>
        </div>

        {/* Volume Slider + Quick Mute */}
        <div className="relative flex items-center justify-between gap-2 min-h-[44px] pr-3 pl-1.5 rounded-[18px] bg-white/10 border border-white/14 overflow-hidden focus-within:outline-2 focus-within:outline-sky-400">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-sky-300/25 via-white/26 to-white/34 shadow-[inset_-1.5px_0_0_rgba(255,255,255,0.65)] transition-[width] duration-100"
            style={{ width: `${effectiveVolume}%` }}
          />
          <span className="relative z-10 inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={t(UI_COPY.settings.sound, locale)}
              data-testid="cc-mute-btn"
              className="relative z-30 inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/18 text-white shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-white/75" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-sky-200" aria-hidden="true" />
              )}
            </button>
            <span className="text-[11.5px] font-medium text-white/90 pointer-events-none">
              {t(UI_COPY.controlCenter.volume, locale)}
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={effectiveVolume}
            onChange={(e) => onChangeVolume(Number(e.target.value))}
            aria-label={t(UI_COPY.controlCenter.volume, locale)}
            data-testid="cc-volume-slider"
            className="absolute inset-0 z-20 w-full h-full opacity-0 cursor-pointer"
          />
          <span className="relative z-10 text-[11px] font-semibold tabular-nums text-white/90 pointer-events-none">
            {effectiveVolume}%
          </span>
        </div>
      </div>

      {/* Flashlight, Screen Recording, Calculator & Tactile Sound */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onToggleFlashlight}
          data-testid="cc-flashlight-btn"
          aria-pressed={isFlashlightOn}
          className={`flex items-center gap-2 min-h-[44px] px-3 rounded-[18px] border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isFlashlightOn
              ? 'bg-amber-300 border-amber-200 text-slate-950'
              : 'bg-white/10 border-white/12 text-white/85 hover:bg-white/16'
          }`}
        >
          <Flashlight className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t(UI_COPY.controlCenter.flashlight, locale)}</span>
        </button>

        <button
          type="button"
          onClick={onToggleScreenRecord}
          data-testid="cc-screenrec-btn"
          aria-pressed={isScreenRecording}
          className={`flex items-center gap-2 min-h-[44px] px-3 rounded-[18px] border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isScreenRecording
              ? 'bg-rose-500 border-rose-300/45 text-white'
              : 'bg-white/10 border-white/12 text-white/85 hover:bg-white/16'
          }`}
        >
          <Disc className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t(UI_COPY.controlCenter.screenRecord, locale)}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenTools();
          }}
          data-testid="cc-tools-btn"
          className="flex items-center gap-2 min-h-[44px] px-3 rounded-[18px] border bg-white/10 border-white/12 text-white/85 hover:bg-white/16 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <Calculator className="w-4 h-4 shrink-0 text-sky-300" aria-hidden="true" />
          <span className="truncate">{t(UI_COPY.controlCenter.calculator, locale)}</span>
        </button>

        <button
          type="button"
          onClick={onToggleHapticSound}
          data-testid="cc-haptics-btn"
          aria-pressed={isHapticSoundOn}
          className={`flex items-center gap-2 min-h-[44px] px-3 rounded-[18px] border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isHapticSoundOn
              ? 'bg-sky-500/80 border-sky-300/45 text-white'
              : 'bg-white/10 border-white/12 text-white/80 hover:bg-white/16'
          }`}
        >
          <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t(UI_COPY.controlCenter.haptics, locale)}</span>
        </button>
      </div>

      {/* Focus, Location, Battery Modes */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onToggleFocus}
          data-testid="cc-focus-btn"
          aria-pressed={isFocusOn}
          className={`flex items-center gap-2 min-h-[44px] px-3 rounded-[18px] border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isFocusOn
              ? 'bg-violet-500/85 border-violet-300/45 text-white'
              : 'bg-white/10 border-white/12 text-white/80 hover:bg-white/16'
          }`}
        >
          <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t(UI_COPY.controlCenter.focus, locale)}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLocation}
          data-testid="cc-location-btn"
          aria-pressed={isLocationOn}
          className={`flex items-center gap-2 min-h-[44px] px-3 rounded-[18px] border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isLocationOn
              ? 'bg-sky-500/80 border-sky-300/45 text-white'
              : 'bg-white/10 border-white/12 text-white/80 hover:bg-white/16'
          }`}
        >
          <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t(UI_COPY.controlCenter.location, locale)}</span>
        </button>

        <button
          type="button"
          onClick={onToggleCharging}
          data-testid="cc-charging-btn"
          aria-pressed={isCharging}
          className={`flex items-center gap-2 min-h-[44px] px-3 rounded-[18px] border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isCharging
              ? 'bg-emerald-500/80 border-emerald-300/45 text-white'
              : 'bg-white/10 border-white/12 text-white/80 hover:bg-white/16'
          }`}
        >
          <BatteryCharging className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t(UI_COPY.controlCenter.charging, locale)}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLowPower}
          data-testid="cc-lowpower-btn"
          aria-pressed={isLowPower}
          className={`flex items-center gap-2 min-h-[44px] px-3 rounded-[18px] border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isLowPower
              ? 'bg-amber-500/90 border-amber-300/45 text-slate-950'
              : 'bg-white/10 border-white/12 text-white/80 hover:bg-white/16'
          }`}
        >
          <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t(UI_COPY.controlCenter.lowPower, locale)}</span>
        </button>
      </div>

      {/* Wallpaper & Accent Picker */}
      <div className="flex flex-col gap-2 rounded-[18px] bg-white/8 border border-white/10 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-white/75">
            {t(UI_COPY.appearance.wallpaper, locale)}
          </span>
          <div className="flex items-center gap-1">
            {WALLPAPERS.map((wp) => {
              const active = wp === wallpaperId;
              return (
                <button
                  key={wp}
                  type="button"
                  onClick={() => onChangeWallpaper(wp)}
                  data-testid={`cc-wp-${wp}`}
                  aria-pressed={active}
                  className={`min-h-[30px] px-2 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950'
                      : 'text-white/75 hover:bg-white/14'
                  }`}
                >
                  {t(UI_COPY.appearance.wallpapers[wp], locale)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-white/75">
            {t(UI_COPY.appearance.accent, locale)}
          </span>
          <div className="flex items-center gap-2">
            {ACCENTS.map((id) => {
              const active = id === accentColor;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeAccentColor(id)}
                  data-testid={`cc-accent-${id}`}
                  aria-label={id}
                  aria-pressed={active}
                  className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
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

      {/* Bottom Quick Utilities */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={onCycleNetworkType}
          data-testid="cc-network-cycle-btn"
          aria-label="5G / LTE"
          className="flex items-center justify-center min-h-[42px] rounded-[18px] bg-white/10 hover:bg-white/18 border border-white/10 text-xs font-semibold text-white cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {networkType}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={t(UI_COPY.settings.appearance, locale)}
          className="flex items-center justify-center min-h-[42px] rounded-[18px] bg-white/10 hover:bg-white/18 border border-white/10 text-white cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {theme === 'dark' ? (
            <Moon className="w-4 h-4 text-sky-300" aria-hidden="true" />
          ) : (
            <Sun className="w-4 h-4 text-amber-300" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleGlassClarity}
          aria-label={t(UI_COPY.settings.glassStyle, locale)}
          className="flex items-center justify-center min-h-[42px] rounded-[18px] bg-white/10 hover:bg-white/18 border border-white/10 text-white cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <Layers
            className={`w-4 h-4 ${glassClarity === 'clear' ? 'text-sky-300' : 'text-white'}`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenSearch();
          }}
          aria-label={t(UI_COPY.controlCenter.quickSearch, locale)}
          className="flex items-center justify-center min-h-[42px] rounded-[18px] bg-white/10 hover:bg-white/18 border border-white/10 text-white cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
