import { Bell, Clock, Flag, Globe, Lock, Pause, Play, RotateCcw, Sparkles, Timer, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import { formatDurationMMSS } from '../utils/island';
import {
  WORLD_CLOCK_CITIES,
  computeCountdownTo2027,
  formatTimeInZone,
} from '../utils/topBarTelemetry';

interface ClockPopoverProps {
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
  use24h: boolean;
  onToggle24h: () => void;
  showSeconds: boolean;
  onToggleSeconds: () => void;
  onSelectPomodoro: (sec: number) => void;
  onLockScreen: () => void;
  onPlayChime: () => void;
}

export function ClockPopover({
  locale,
  isOpen,
  onClose,
  use24h,
  onToggle24h,
  showSeconds,
  onToggleSeconds,
  onSelectPomodoro,
  onLockScreen,
  onPlayChime,
}: ClockPopoverProps) {
  const [now, setNow] = useState(() => new Date());
  const [swSeconds, setSwSeconds] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, [isOpen]);

  useEffect(() => {
    if (!swRunning) return;
    const id = window.setInterval(() => setSwSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [swRunning]);

  if (!isOpen) return null;

  const countdown2027 = computeCountdownTo2027(now);

  return (
    <div
      role="dialog"
      aria-label={t({ uz: 'Soat va Vaqt markazi', en: 'Clock & Time Hub', ru: 'Часы и время' }, locale)}
      data-testid="clock-popover-panel"
      className="liquid-glass-shell animate-glass-in absolute left-1.5 sm:left-3 top-[78px] sm:top-[84px] z-40 w-[min(348px,calc(100vw-1.5rem))] max-h-[calc(100vh-6.5rem)] overflow-y-auto rounded-[28px] bg-slate-950/94 text-white border border-white/22 p-4 shadow-[0_28px_72px_rgba(0,0,0,0.68)] flex flex-col gap-3"
    >
      {/* Header + Lock Screen CTA */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-9 h-9 rounded-2xl bg-sky-500/18 border border-sky-300/28 text-sky-200">
            <Clock className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-white">
              {t({ uz: 'Soat studiyasi', en: 'Clock Studio', ru: 'Часы и тайминг' }, locale)}
            </p>
            <p className="text-[11px] text-white/60 tabular-nums">
              {t({ uz: `2027 yilgacha ${countdown2027.days} kun`, en: `${countdown2027.days}d until 2027`, ru: `До 2027: ${countdown2027.days} дн.` }, locale)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLockScreen();
            }}
            data-testid="clock-popover-lock-btn"
            className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full bg-white/12 hover:bg-white/20 text-[11px] font-medium text-white cursor-pointer"
          >
            <Lock className="w-3 h-3" aria-hidden="true" />
            <span>{t(UI_COPY.controlCenter.lockScreen, locale)}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            data-testid="clock-popover-close"
            aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
            className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 1. World Clock (4 Live Timezones) */}
      <div className="flex flex-col gap-1.5">
        <p className="inline-flex items-center gap-1 text-[11px] font-medium text-white/65">
          <Globe className="w-3 h-3 text-sky-300" aria-hidden="true" />
          <span>{t({ uz: 'Dunyo soatlari', en: 'World Clocks', ru: 'Мировое время' }, locale)}</span>
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {WORLD_CLOCK_CITIES.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-xl bg-white/6 border border-white/10 px-2.5 py-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-white truncate">{t(c.city, locale)}</p>
                <p className="text-[10px] text-white/50">{c.tag}</p>
              </div>
              <span className="text-xs font-bold tabular-nums text-sky-200 shrink-0">
                {formatTimeInZone(now, c.timeZone, use24h)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Clock Format Toggles (24h/12h & Seconds) */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={onToggle24h}
          data-testid="clock-toggle-24h"
          aria-pressed={use24h}
          className={`min-h-[34px] px-2 rounded-xl border text-[11px] font-medium cursor-pointer transition-colors ${
            use24h
              ? 'bg-sky-500/24 border-sky-300/35 text-sky-100'
              : 'bg-white/8 border-white/10 text-white/80'
          }`}
        >
          {use24h ? '24-soat' : '12h AM/PM'}
        </button>

        <button
          type="button"
          onClick={onToggleSeconds}
          data-testid="clock-toggle-seconds"
          aria-pressed={showSeconds}
          className={`min-h-[34px] px-2 rounded-xl border text-[11px] font-medium cursor-pointer transition-colors ${
            showSeconds
              ? 'bg-emerald-500/22 border-emerald-300/35 text-emerald-100'
              : 'bg-white/8 border-white/10 text-white/75'
          }`}
        >
          {showSeconds
            ? t({ uz: 'Soniya: ON', en: 'Sec: ON', ru: 'Сек: ВКЛ' }, locale)
            : t({ uz: 'Soniya: OFF', en: 'Sec: OFF', ru: 'Сек: ВЫКЛ' }, locale)}
        </button>

        <button
          type="button"
          onClick={onPlayChime}
          data-testid="clock-chime-btn"
          className="inline-flex items-center justify-center gap-1 min-h-[34px] px-2 rounded-xl border bg-white/8 hover:bg-white/15 border-white/10 text-[11px] font-medium text-amber-200 cursor-pointer"
        >
          <Bell className="w-3 h-3" aria-hidden="true" />
          <span>{t({ uz: 'Soat ovozi', en: 'Chime', ru: 'Сигнал' }, locale)}</span>
        </button>
      </div>

      {/* 3. Built-in Stopwatch + Laps */}
      <div className="rounded-2xl bg-white/6 border border-white/10 p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10.5px] text-white/60">
              {t({ uz: 'Sekundomer', en: 'Stopwatch', ru: 'Секундомер' }, locale)}
            </p>
            <p data-testid="clock-stopwatch-readout" className="text-xl font-bold tabular-nums text-white">
              {formatDurationMMSS(swSeconds)}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSwRunning((r) => !r)}
              data-testid="clock-stopwatch-toggle"
              className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full bg-white text-slate-950 hover:bg-white/90 text-xs font-semibold cursor-pointer"
            >
              {swRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{swRunning ? t(UI_COPY.timer.pause, locale) : t(UI_COPY.timer.start, locale)}</span>
            </button>
            <button
              type="button"
              onClick={() => setLaps((prev) => [swSeconds, ...prev].slice(0, 4))}
              data-testid="clock-stopwatch-lap"
              aria-label="Lap"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/12 hover:bg-white/20 text-white cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSwRunning(false);
                setSwSeconds(0);
                setLaps([]);
              }}
              data-testid="clock-stopwatch-reset"
              aria-label="Reset stopwatch"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/12 hover:bg-white/20 text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
        {laps.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/10">
            {laps.map((sec, idx) => (
              <span
                key={`${idx}-${sec}`}
                className="text-[10.5px] tabular-nums text-sky-200 px-2 py-0.5 rounded-md bg-white/6"
              >
                #{laps.length - idx} · {formatDurationMMSS(sec)}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 4 & 5. Quick Focus Presets + StandBy */}
      <div className="flex flex-col gap-1.5">
        <p className="inline-flex items-center gap-1 text-[11px] font-medium text-white/65">
          <Timer className="w-3 h-3 text-amber-300" aria-hidden="true" />
          <span>{t({ uz: 'Tezkor fokus taymeri', en: 'Quick Focus Presets', ru: 'Быстрый фокус-таймер' }, locale)}</span>
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {[15, 25, 45].map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => {
                onSelectPomodoro(mins * 60);
                onClose();
              }}
              data-testid={`clock-quick-timer-${mins}`}
              className="inline-flex items-center justify-center gap-1 min-h-[34px] rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-300/25 text-xs font-semibold text-amber-100 tabular-nums cursor-pointer"
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>{mins}m</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
