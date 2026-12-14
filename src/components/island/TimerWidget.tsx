import { useEffect, useState } from 'react';
import {
  Flag,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Wind,
  Zap,
} from 'lucide-react';
import { UI_COPY, t, type Locale } from '../../utils/i18n';
import {
  TIMER_PRESETS_SEC,
  formatDurationMMSS,
  getBoxBreathPhase,
  type BreathPhaseId,
  type StopwatchLap,
} from '../../utils/island';

export type TimerWidgetMode = 'countdown' | 'stopwatch' | 'breath';

interface TimerWidgetProps {
  locale: Locale;
  remainingSec: number;
  selectedPresetSec: number;
  isRunning: boolean;
  onToggleRun: () => void;
  onReset: () => void;
  onSelectPreset: (seconds: number) => void;
  onAdjustTimer?: (deltaSeconds: number) => void;
  onLogQuickFocusXp?: () => void;
  isFocusOn?: boolean;
  onToggleFocus?: () => void;
  stopwatchElapsedSec?: number;
  isStopwatchRunning?: boolean;
  stopwatchLaps?: readonly StopwatchLap[];
  onToggleStopwatch?: () => void;
  onLapStopwatch?: () => void;
  onResetStopwatch?: () => void;
}

const BREATH_PHASE_LABELS: Record<BreathPhaseId, { uz: string; en: string; ru: string }> = {
  inhale: { uz: 'Chuqur nafas oling', en: 'Breathe in smoothly', ru: 'Глубокий вдох' },
  hold1: { uz: 'Nafasni ushlab turing', en: 'Hold gently', ru: 'Задержите дыхание' },
  exhale: { uz: 'Sekin nafas chiqaring', en: 'Exhale slowly', ru: 'Медленный выдох' },
  hold2: { uz: 'Tinchlanish pauzasi', en: 'Rest calm', ru: 'Спокойная пауза' },
};

export function TimerWidget({
  locale,
  remainingSec,
  selectedPresetSec,
  isRunning,
  onToggleRun,
  onReset,
  onSelectPreset,
  onAdjustTimer,
  onLogQuickFocusXp,
  isFocusOn = false,
  onToggleFocus,
  stopwatchElapsedSec = 0,
  isStopwatchRunning = false,
  stopwatchLaps = [],
  onToggleStopwatch,
  onLapStopwatch,
  onResetStopwatch,
}: TimerWidgetProps) {
  const [mode, setMode] = useState<TimerWidgetMode>(() =>
    isStopwatchRunning || (stopwatchElapsedSec > 0 && !isRunning) ? 'stopwatch' : 'countdown',
  );
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathSec, setBreathSec] = useState(0);

  useEffect(() => {
    if (!isBreathing) return;
    const timer = window.setInterval(() => {
      setBreathSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isBreathing]);

  const statusLabel =
    remainingSec === 0
      ? t(UI_COPY.timer.finished, locale)
      : isRunning
        ? t(UI_COPY.timer.running, locale)
        : t(UI_COPY.timer.ready, locale);

  const progress = Math.max(0, Math.min(1, remainingSec / Math.max(1, selectedPresetSec)));
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - progress);

  const breathState = getBoxBreathPhase(breathSec, 4);
  const breathCycles = Math.floor(breathSec / 16);

  return (
    <div className="flex flex-col gap-3" data-testid="island-widget-timer">
      {/* Mode Switcher: Countdown | Stopwatch | Guided Box Breath */}
      <div className="flex items-center justify-between gap-2">
        <div
          role="group"
          aria-label={t({ uz: 'Vaqt rejimi', en: 'Time mode', ru: 'Режим времени' }, locale)}
          className="inline-flex items-center gap-1 p-1 rounded-full bg-white/8 border border-white/10"
        >
          <button
            type="button"
            onClick={() => setMode('countdown')}
            data-testid="timer-mode-countdown"
            aria-pressed={mode === 'countdown'}
            className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'countdown'
                ? 'bg-amber-400 text-slate-950 font-semibold'
                : 'text-white/70 hover:text-white'
            }`}
          >
            {t({ uz: 'Taymer', en: 'Timer', ru: 'Таймер' }, locale)}
          </button>

          <button
            type="button"
            onClick={() => setMode('stopwatch')}
            data-testid="timer-mode-stopwatch"
            aria-pressed={mode === 'stopwatch'}
            className={`inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'stopwatch'
                ? 'bg-cyan-400 text-slate-950 font-semibold'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <span>{t({ uz: 'Sekundomer', en: 'Stopwatch', ru: 'Секундомер' }, locale)}</span>
            {isStopwatchRunning && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-breath-dot" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMode('breath')}
            data-testid="timer-mode-breath"
            aria-pressed={mode === 'breath'}
            className={`inline-flex items-center gap-1 min-h-[28px] px-2.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'breath'
                ? 'bg-emerald-400 text-slate-950 font-semibold'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Wind className="w-3 h-3" aria-hidden="true" />
            <span>{t({ uz: 'Nafas 4-4-4', en: 'Breathe', ru: 'Дыхание' }, locale)}</span>
          </button>
        </div>

        {onLogQuickFocusXp && (
          <button
            type="button"
            onClick={onLogQuickFocusXp}
            data-testid="timer-focus-xp-btn"
            className="inline-flex items-center justify-center gap-1 min-h-[30px] px-2.5 rounded-full bg-sky-500/22 hover:bg-sky-500/32 border border-sky-400/35 text-[11px] font-semibold text-sky-200 whitespace-nowrap cursor-pointer transition-colors"
          >
            <Zap className="w-3 h-3" aria-hidden="true" />
            <span>+XP</span>
          </button>
        )}
      </div>

      {mode === 'countdown' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                aria-hidden="true"
                className="relative flex items-center justify-center w-11 h-11 rounded-full bg-amber-400/12 text-amber-200 shrink-0"
              >
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 44 44">
                  <circle
                    cx="22"
                    cy="22"
                    r={radius}
                    fill="none"
                    stroke="rgba(251, 191, 36, 0.18)"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="22"
                    cy="22"
                    r={radius}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                    className="transition-[stroke-dashoffset] duration-300"
                  />
                </svg>
                <Timer className={`w-4 h-4 ${isRunning ? 'animate-pulse' : ''}`} />
              </span>

              <div className="min-w-0">
                <p className="text-[11px] font-medium text-white/65 leading-tight">
                  {statusLabel}
                </p>
                <p
                  className="text-2xl font-semibold tracking-tight text-white tabular-nums"
                  data-testid="timer-readout"
                >
                  {formatDurationMMSS(remainingSec)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {onAdjustTimer && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onAdjustTimer(-60)}
                    data-testid="timer-minus-1m-btn"
                    aria-label="-1m"
                    className="inline-flex items-center justify-center min-h-[38px] px-2 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white/85 cursor-pointer transition-colors"
                  >
                    <Minus className="w-3 h-3 mr-0.5" aria-hidden="true" />
                    <span>1m</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustTimer(60)}
                    data-testid="timer-plus-1m-btn"
                    aria-label="+1m"
                    className="inline-flex items-center justify-center min-h-[38px] px-2 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white/85 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3 mr-0.5" aria-hidden="true" />
                    <span>1m</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onToggleRun}
                data-testid="timer-toggle-btn"
                aria-label={isRunning ? t(UI_COPY.timer.pause, locale) : t(UI_COPY.timer.start, locale)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-full bg-amber-400 text-slate-950 hover:bg-amber-300 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>{t(UI_COPY.timer.pause, locale)}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>{t(UI_COPY.timer.start, locale)}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onReset}
                data-testid="timer-reset-btn"
                aria-label={t(UI_COPY.timer.reset, locale)}
                className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-full bg-white/12 hover:bg-white/20 text-white transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-[width] duration-300"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {TIMER_PRESETS_SEC.map((preset) => {
              const isSelected = selectedPresetSec === preset;
              const mins = Math.round(preset / 60);
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  data-testid={`timer-preset-${mins}`}
                  className={`flex-1 min-w-[62px] min-h-[38px] rounded-xl text-xs font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    isSelected
                      ? 'bg-white/22 text-white border border-white/30'
                      : 'bg-white/8 text-white/75 hover:bg-white/14 border border-transparent'
                  }`}
                >
                  {mins === 25 ? 'Pomodoro 25' : `${mins} ${t(UI_COPY.timer.minutesShort, locale)}`}
                </button>
              );
            })}

            {onToggleFocus && (
              <button
                type="button"
                onClick={onToggleFocus}
                data-testid="timer-focus-mode-btn"
                aria-pressed={isFocusOn}
                className={`inline-flex items-center justify-center gap-1 min-h-[38px] px-3 rounded-xl border text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  isFocusOn
                    ? 'bg-violet-500/35 border-violet-300/45 text-violet-100'
                    : 'bg-white/8 hover:bg-white/16 border-white/12 text-white/80'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(UI_COPY.controlCenter.focus, locale)}</span>
              </button>
            )}
          </div>
        </>
      )}

      {mode === 'stopwatch' && (
        <div className="flex flex-col gap-2.5" data-testid="stopwatch-panel">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-cyan-200/80">
                {isStopwatchRunning
                  ? t({ uz: 'Jonli hisoblanmoqda', en: 'Counting live', ru: 'Идёт отсчёт' }, locale)
                  : t({ uz: 'Tayyor sekundomer', en: 'Stopwatch ready', ru: 'Секундомер готов' }, locale)}
              </p>
              <p
                data-testid="stopwatch-readout"
                className="text-2xl font-semibold tracking-tight text-white tabular-nums"
              >
                {formatDurationMMSS(stopwatchElapsedSec)}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {onLapStopwatch && (
                <button
                  type="button"
                  onClick={onLapStopwatch}
                  data-testid="stopwatch-lap-btn"
                  disabled={stopwatchElapsedSec === 0 && !isStopwatchRunning}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-full bg-white/12 hover:bg-white/22 disabled:opacity-40 text-xs font-medium text-white cursor-pointer disabled:cursor-default transition-colors"
                >
                  <Flag className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                  <span>{t({ uz: 'Davra', en: 'Lap', ru: 'Круг' }, locale)}</span>
                </button>
              )}

              {onToggleStopwatch && (
                <button
                  type="button"
                  onClick={onToggleStopwatch}
                  data-testid="stopwatch-toggle-btn"
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-semibold cursor-pointer transition-colors"
                >
                  {isStopwatchRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>{t(UI_COPY.timer.pause, locale)}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>{t(UI_COPY.timer.start, locale)}</span>
                    </>
                  )}
                </button>
              )}

              {onResetStopwatch && (
                <button
                  type="button"
                  onClick={onResetStopwatch}
                  data-testid="stopwatch-reset-btn"
                  aria-label={t(UI_COPY.timer.reset, locale)}
                  className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-full bg-white/12 hover:bg-white/20 text-white cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {stopwatchLaps.length > 0 ? (
            <ul
              data-testid="stopwatch-laps-list"
              className="flex flex-col gap-1 max-h-[88px] overflow-y-auto no-scrollbar rounded-2xl bg-white/6 border border-white/10 p-2"
            >
              {stopwatchLaps.map((lap) => (
                <li
                  key={lap.id}
                  className="flex items-center justify-between text-[11px] tabular-nums px-1.5 py-0.5 text-white/85"
                >
                  <span className="font-medium text-cyan-200">
                    #{lap.index}
                  </span>
                  <span className="text-white/60">+{formatDurationMMSS(lap.splitSec)}</span>
                  <span className="font-semibold text-white">{formatDurationMMSS(lap.totalSec)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[11px] text-white/55">
              {t(
                {
                  uz: 'Davra tugmasi orqali vaqt bo‘laklarini yozib boring.',
                  en: 'Tap Lap while timing to capture split intervals.',
                  ru: 'Нажмите Круг для записи интервалов.',
                },
                locale,
              )}
            </p>
          )}
        </div>
      )}

      {mode === 'breath' && (
        <div
          data-testid="breath-panel"
          className="flex items-center justify-between gap-3 rounded-2xl bg-white/6 border border-white/10 px-3.5 py-2.5"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative flex items-center justify-center w-14 h-14 shrink-0">
              <span
                style={{
                  transform: `scale(${isBreathing ? breathState.scale : 0.84})`,
                }}
                className="breath-orb-glow w-11 h-11 rounded-full bg-gradient-to-br from-emerald-400/50 via-sky-400/40 to-cyan-300/35 border border-emerald-200/55 transition-transform duration-700 ease-out flex items-center justify-center"
              >
                <span className="text-xs font-bold text-white tabular-nums">
                  {isBreathing ? `${breathState.remainingInPhaseSec}s` : '4·4'}
                </span>
              </span>
            </div>

            <div className="min-w-0">
              <p
                data-testid="breath-phase-label"
                className="text-xs font-semibold text-emerald-200 truncate"
              >
                {isBreathing
                  ? t(BREATH_PHASE_LABELS[breathState.phase], locale)
                  : t({ uz: '4-4-4-4 Tinch nafas mashqi', en: '4-4-4-4 Box Breathing', ru: 'Дыхание 4-4-4-4' }, locale)}
              </p>
              <p className="text-[11px] text-white/65 tabular-nums">
                {t({ uz: 'Tsikl', en: 'Cycles', ru: 'Циклы' }, locale)}: {breathCycles} · {formatDurationMMSS(breathSec)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsBreathing((prev) => !prev)}
              data-testid="breath-toggle-btn"
              className={`inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                isBreathing
                  ? 'bg-rose-500/85 hover:bg-rose-500 text-white'
                  : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
              }`}
            >
              {isBreathing ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>{t(UI_COPY.timer.pause, locale)}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>{t(UI_COPY.timer.start, locale)}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsBreathing(false);
                setBreathSec(0);
              }}
              data-testid="breath-reset-btn"
              aria-label={t(UI_COPY.timer.reset, locale)}
              className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-full bg-white/12 hover:bg-white/20 text-white cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
