import { BatteryCharging, Cpu, Gauge, Leaf, SlidersHorizontal, Snowflake, X, Zap } from 'lucide-react';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import {
  computeBatteryTelemetry,
  type PowerModeId,
} from '../utils/topBarTelemetry';

interface BatteryPopoverProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
  batteryLevel: number;
  onChangeBatteryLevel: (level: number) => void;
  isCharging: boolean;
  onToggleCharging: () => void;
  isLowPower: boolean;
  onToggleLowPower: () => void;
  powerMode: PowerModeId;
  onChangePowerMode: (mode: PowerModeId) => void;
  onOptimizeSnowForBattery: () => void;
  onOpenControlCenter: () => void;
}

const POWER_MODES: ReadonlyArray<{ id: PowerModeId; label: { uz: string; en: string; ru: string }; icon: typeof Leaf }> = [
  { id: 'eco', label: { uz: 'Eco', en: 'Eco', ru: 'Эко' }, icon: Leaf },
  { id: 'balanced', label: { uz: 'Balans', en: 'Balanced', ru: 'Баланс' }, icon: Gauge },
  { id: 'turbo', label: { uz: 'Turbo', en: 'Turbo', ru: 'Турбо' }, icon: Zap },
];

export function BatteryPopover({
  locale,
  isOpen,
  onClose,
  batteryLevel,
  onChangeBatteryLevel,
  isCharging,
  onToggleCharging,
  isLowPower,
  onToggleLowPower,
  powerMode,
  onChangePowerMode,
  onOptimizeSnowForBattery,
  onOpenControlCenter,
}: BatteryPopoverProps) {
  if (!isOpen) return null;

  const telemetry = computeBatteryTelemetry(batteryLevel, isCharging, powerMode);
  const accentFill = isCharging
    ? 'from-emerald-400 to-green-300'
    : isLowPower || powerMode === 'eco'
      ? 'from-amber-400 to-yellow-300'
      : batteryLevel <= 20
        ? 'from-rose-500 to-red-400'
        : 'from-sky-400 to-cyan-300';

  return (
    <div
      role="dialog"
      aria-label={t({ uz: 'Batareya va quvvat', en: 'Battery & Power', ru: 'Батарея и питание' }, locale)}
      data-testid="battery-popover-panel"
      className="liquid-glass-shell animate-glass-in absolute right-1.5 sm:right-3 top-[78px] sm:top-[84px] z-40 w-[min(346px,calc(100vw-1.5rem))] max-h-[calc(100vh-6.5rem)] overflow-y-auto rounded-[28px] bg-slate-950/94 text-white border border-white/22 p-4 shadow-[0_28px_72px_rgba(0,0,0,0.68)] flex flex-col gap-3"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex items-center justify-center w-9 h-9 rounded-2xl border ${
              isCharging
                ? 'bg-emerald-500/20 border-emerald-300/35 text-emerald-300'
                : 'bg-sky-500/18 border-sky-300/28 text-sky-200'
            }`}
          >
            <BatteryCharging className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-white tabular-nums">
              {batteryLevel}% · {telemetry.wattageLabel}
            </p>
            <p className="text-[11px] text-white/65">{t(telemetry.remainingLabel, locale)}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          data-testid="battery-popover-close"
          aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
          className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* 1. Power Mode Selector (Eco / Balanced / Turbo) */}
      <div className="flex flex-col gap-1.5">
        <p className="text-[11px] font-medium text-white/65">
          {t({ uz: 'Quvvat profili', en: 'Power Profile', ru: 'Режим питания' }, locale)}
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {POWER_MODES.map(({ id, label, icon: Icon }) => {
            const active = powerMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangePowerMode(id)}
                data-testid={`battery-mode-${id}`}
                aria-pressed={active}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-white text-slate-950 border-white font-semibold'
                    : 'bg-white/8 hover:bg-white/14 border-white/10 text-white/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(label, locale)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Interactive Charge Level Simulator + Charging / Low-Power Toggles */}
      <div className="rounded-2xl bg-white/6 border border-white/10 p-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-white/65">
            {t({ uz: 'Quvvat darajasi simulyatsiyasi', en: 'Charge Simulator', ru: 'Симулятор заряда' }, locale)}
          </span>
          <span className="font-bold tabular-nums text-white">{batteryLevel}%</span>
        </div>
        <div className="relative h-4 flex items-center">
          <div className="w-full h-2 rounded-full bg-white/12 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${accentFill} transition-[width] duration-150`}
              style={{ width: `${batteryLevel}%` }}
            />
          </div>
          <input
            type="range"
            min={5}
            max={100}
            value={batteryLevel}
            onChange={(e) => onChangeBatteryLevel(Number(e.target.value))}
            aria-label="Battery level"
            data-testid="battery-level-slider"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onToggleCharging}
            data-testid="battery-charging-toggle"
            aria-pressed={isCharging}
            className={`min-h-[34px] rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
              isCharging
                ? 'bg-emerald-500/26 border-emerald-300/40 text-emerald-100'
                : 'bg-white/8 border-white/10 text-white/80 hover:bg-white/14'
            }`}
          >
            {t(UI_COPY.controlCenter.charging, locale)}
          </button>
          <button
            type="button"
            onClick={onToggleLowPower}
            data-testid="battery-lowpower-toggle"
            aria-pressed={isLowPower}
            className={`min-h-[34px] rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
              isLowPower
                ? 'bg-amber-400/28 border-amber-300/45 text-amber-100'
                : 'bg-white/8 border-white/10 text-white/80 hover:bg-white/14'
            }`}
          >
            {t(UI_COPY.controlCenter.lowPower, locale)}
          </button>
        </div>
      </div>

      {/* 3. Battery Health, Cycles & Thermal Telemetry */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="text-[10px] text-white/55">{t({ uz: 'Sog‘liq', en: 'Health', ru: 'Ёмкость' }, locale)}</p>
          <p className="text-xs font-bold text-emerald-300 tabular-nums mt-0.5">{telemetry.healthPct}%</p>
        </div>
        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="text-[10px] text-white/55">{t({ uz: 'Sikl', en: 'Cycles', ru: 'Циклы' }, locale)}</p>
          <p className="text-xs font-bold text-white tabular-nums mt-0.5">{telemetry.cycleCount}</p>
        </div>
        <div className="rounded-xl bg-white/6 border border-white/10 p-2">
          <p className="text-[10px] text-white/55">{t({ uz: 'Harorat', en: 'Temp', ru: 'Темп.' }, locale)}</p>
          <p className="text-xs font-bold text-sky-200 tabular-nums mt-0.5">{telemetry.tempC}°C</p>
        </div>
      </div>

      {/* 4. Per-Module Power Draw */}
      <div className="rounded-2xl bg-white/6 border border-white/10 p-2.5 flex flex-col gap-1.5">
        <p className="inline-flex items-center gap-1 text-[11px] font-medium text-white/70">
          <Cpu className="w-3 h-3 text-sky-300" aria-hidden="true" />
          <span>{t({ uz: 'Modullar energiya sarfi', en: 'App Energy Impact', ru: 'Расход по модулям' }, locale)}</span>
        </p>
        {telemetry.moduleDraw.map((mod) => (
          <div key={mod.id} className="flex items-center gap-2 text-[11px]">
            <span className="w-24 truncate text-white/80">{t(mod.label, locale)}</span>
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300"
                style={{ width: `${mod.pct}%` }}
              />
            </div>
            <span className="w-8 text-right tabular-nums text-white/70">{mod.pct}%</span>
          </div>
        ))}
      </div>

      {/* 5. Eco Snow Optimization & Control Center Shortcut */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={onOptimizeSnowForBattery}
          data-testid="battery-optimize-snow-btn"
          className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 rounded-xl bg-cyan-500/18 hover:bg-cyan-500/28 border border-cyan-300/30 text-[11px] font-medium text-cyan-100 cursor-pointer"
        >
          <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t({ uz: 'Qorni tejash', en: 'Eco Snow', ru: 'Эко-снег' }, locale)}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenControlCenter();
          }}
          data-testid="battery-open-cc-btn"
          className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/12 text-[11px] font-medium text-white cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t(UI_COPY.controlCenter.title, locale)}</span>
        </button>
      </div>
    </div>
  );
}
