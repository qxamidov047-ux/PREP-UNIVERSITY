import {
  Camera,
  Disc3,
  Flashlight,
  KeyRound,
  Lock,
  Monitor,
  Pause,
  Play,
  ShieldCheck,
  Timer,
  Unlock,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import { formatDurationMMSS, type AudioTrack } from '../utils/island';
import { evaluateUnlockAttempt } from '../utils/passcode';
import { getAccentPalette, type AccentColorId } from '../utils/sections';
import { PasscodePad } from './PasscodePad';
import { StatusBatteryIcon } from './StatusBatteryIcon';

interface LockScreenProps {
  locale: Locale;
  accentColor: AccentColorId;
  statusTime: string;
  statusDate: string;
  batteryLevel: number;
  isCharging: boolean;
  isLowPower: boolean;
  isStandBy: boolean;
  onToggleStandBy: () => void;
  isFlashlightOn: boolean;
  onToggleFlashlight: () => void;
  passcodeHash: string | null;
  onOpenPasscodeSetup: () => void;
  onResetPasscode: () => void;
  onUnlock: () => void;
  onOpenGalleryFromLock: () => void;
  onTapSound?: () => void;
  isPlaying: boolean;
  track: AudioTrack;
  onTogglePlay: () => void;
  isTimerRunning: boolean;
  timerRemainingSec: number;
  quickNote: string;
}

export function LockScreen({
  locale,
  accentColor,
  statusTime,
  statusDate,
  batteryLevel,
  isCharging,
  isLowPower,
  isStandBy,
  onToggleStandBy,
  isFlashlightOn,
  onToggleFlashlight,
  passcodeHash,
  onOpenPasscodeSetup,
  onResetPasscode,
  onUnlock,
  onOpenGalleryFromLock,
  onTapSound,
  isPlaying,
  track,
  onTogglePlay,
  isTimerRunning,
  timerRemainingSec,
  quickNote,
}: LockScreenProps) {
  const palette = getAccentPalette(accentColor);
  const hasPasscode = Boolean(passcodeHash);

  const [isEnteringPasscode, setIsEnteringPasscode] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<'home' | 'gallery'>('home');
  const [pinInput, setPinInput] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSec, setLockoutSec] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    if (lockoutSec <= 0) return;
    const timer = window.setInterval(() => {
      setLockoutSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutSec]);

  useEffect(() => {
    if (!passcodeHash) {
      setIsEnteringPasscode(false);
      setPinInput('');
      setErrorMessage(null);
      setFailedAttempts(0);
      setLockoutSec(0);
      setShowResetConfirm(false);
    }
  }, [passcodeHash]);

  const requestUnlock = (target: 'home' | 'gallery') => {
    if (!hasPasscode) {
      if (target === 'gallery') {
        onOpenGalleryFromLock();
      } else {
        onUnlock();
      }
      return;
    }

    onTapSound?.();
    setPendingTarget(target);
    setPinInput('');
    setErrorMessage(null);
    setShowResetConfirm(false);
    setIsEnteringPasscode(true);
  };

  const handlePasscodeComplete = (digits: string) => {
    if (lockoutSec > 0) return;

    const result = evaluateUnlockAttempt(digits, passcodeHash, failedAttempts);
    if (result.unlocked) {
      setPinInput('');
      setFailedAttempts(0);
      setErrorMessage(null);
      setIsEnteringPasscode(false);
      if (pendingTarget === 'gallery') {
        onOpenGalleryFromLock();
      } else {
        onUnlock();
      }
      return;
    }

    setPinInput('');
    setFailedAttempts(result.nextFailedAttempts);
    setLockoutSec(result.lockoutSec);
    setShakeKey((k) => k + 1);
    if (result.errorKey === 'lockedOut') {
      setErrorMessage(
        `${t(UI_COPY.passcode.errors.lockedOut, locale)} ${result.lockoutSec}s`,
      );
    } else {
      setErrorMessage(t(UI_COPY.passcode.errors.wrongPasscode, locale));
    }
  };

  const activeErrorText =
    lockoutSec > 0
      ? `${t(UI_COPY.passcode.errors.lockedOut, locale)} ${lockoutSec}s`
      : errorMessage;

  return (
    <div
      role="region"
      aria-label={t(UI_COPY.controlCenter.lockScreen, locale)}
      data-testid="lock-screen-overlay"
      className={`animate-glass-in flex-1 flex flex-col justify-between rounded-[28px] sm:rounded-[34px] p-5 sm:p-8 transition-colors duration-300 ${
        isStandBy
          ? 'bg-slate-950/92 text-white border border-white/12'
          : 'liquid-glass-panel bg-slate-900/45 dark:bg-slate-950/55 text-white border border-white/25'
      }`}
    >
      {/* Top Status + StandBy Switch */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{statusDate}</span>
        </span>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setIsEnteringPasscode(false);
              onToggleStandBy();
            }}
            data-testid="standby-toggle-btn"
            aria-pressed={isStandBy}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
              isStandBy
                ? `${palette.solidBgClass} border-transparent`
                : 'bg-white/14 hover:bg-white/22 border-white/20 text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isStandBy
                ? t(UI_COPY.lockScreen.exitStandby, locale)
                : t(UI_COPY.lockScreen.standbyOn, locale)}
            </span>
          </button>

          <StatusBatteryIcon
            level={batteryLevel}
            isCharging={isCharging}
            isLowPower={isLowPower}
          />
        </div>
      </div>

      {/* Main Clock / Passcode Keypad / StandBy Dual Widget Area */}
      {isEnteringPasscode && hasPasscode ? (
        <div
          data-testid="lock-passcode-view"
          className="my-auto py-3 flex flex-col items-center gap-3"
        >
          <PasscodePad
            locale={locale}
            title={t(UI_COPY.passcode.enterPasscode, locale)}
            subtitle={statusTime}
            value={pinInput}
            onChange={(next) => {
              if (errorMessage) setErrorMessage(null);
              setPinInput(next);
            }}
            onComplete={handlePasscodeComplete}
            onCancel={() => {
              onTapSound?.();
              setPinInput('');
              setErrorMessage(null);
              setIsEnteringPasscode(false);
            }}
            errorMessage={activeErrorText}
            shakeKey={shakeKey}
            disabled={lockoutSec > 0}
            onTapSound={onTapSound}
            testIdPrefix="unlock-passcode"
          />

          {(failedAttempts >= 3 || lockoutSec > 0) && (
            <div className="mt-1 flex flex-col items-center gap-2">
              {showResetConfirm ? (
                <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-white/10 border border-white/16 px-3.5 py-2 text-xs">
                  <span className="text-white/85">
                    {t(UI_COPY.passcode.forgotConfirm, locale)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetPasscode();
                      setIsEnteringPasscode(false);
                    }}
                    data-testid="lock-passcode-reset-confirm"
                    className="px-2.5 py-1 rounded-full bg-rose-500 hover:bg-rose-400 text-white font-semibold cursor-pointer"
                  >
                    {t(UI_COPY.passcode.confirmResetBtn, locale)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(false)}
                    className="px-2.5 py-1 rounded-full bg-white/14 hover:bg-white/22 text-white cursor-pointer"
                  >
                    {t(UI_COPY.passcode.cancel, locale)}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowResetConfirm(true)}
                  data-testid="lock-passcode-forgot-btn"
                  className="text-xs font-medium text-white/70 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  {t(UI_COPY.passcode.forgotPasscode, locale)}
                </button>
              )}
            </div>
          )}
        </div>
      ) : isStandBy ? (
        <div
          data-testid="standby-mode-view"
          className="my-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-center py-6"
        >
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <p className="text-xs font-medium text-amber-300/90">
              {statusDate}
            </p>
            <div className="mt-1 text-7xl sm:text-8xl font-bold tracking-tight tabular-nums leading-none text-white">
              {statusTime}
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-[24px] bg-white/8 border border-white/14 p-5">
            {isTimerRunning ? (
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-amber-300">
                  <Timer className="w-4 h-4" aria-hidden="true" />
                  {t(UI_COPY.islandTabs.timer, locale)}
                </span>
                <span className="text-2xl font-semibold tabular-nums text-white">
                  {formatDurationMMSS(timerRemainingSec)}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Disc3 className="w-5 h-5 text-sky-300 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {track.title}
                    </p>
                    <p className="text-xs text-white/65 truncate">{track.artist}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={
                    isPlaying
                      ? t(UI_COPY.audio.pause, locale)
                      : t(UI_COPY.audio.play, locale)
                  }
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 translate-x-[1px]" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}

            <div className="border-t border-white/10 pt-3">
              <p className="text-xs font-medium text-white/60">
                {t(UI_COPY.tools.noteTab, locale)}
              </p>
              <p className="mt-1 text-sm text-white/90 line-clamp-2">
                {quickNote.trim() || t(UI_COPY.tools.notePlaceholder, locale)}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="my-auto flex flex-col items-center text-center py-4 gap-5">
          <div className="flex flex-col items-center">
            <p className="text-sm sm:text-base font-medium text-white/85">
              {statusDate}
            </p>
            <div
              data-testid="lock-screen-clock"
              className="mt-1 text-6xl sm:text-8xl font-bold tracking-tight tabular-nums leading-none text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
            >
              {statusTime}
            </div>

            {hasPasscode ? (
              <span
                data-testid="lock-passcode-protected-badge"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/18 px-3 py-1 text-[11px] font-medium text-white/90"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                <span>{t(UI_COPY.passcode.protectedBadge, locale)}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onOpenPasscodeSetup}
                data-testid="lock-setup-passcode-btn"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 px-3.5 py-1.5 text-xs font-medium text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <KeyRound className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                <span>{t(UI_COPY.passcode.setBtn, locale)}</span>
              </button>
            )}
          </div>

          {/* Live Lock Screen Media / Timer Widget */}
          {(isPlaying || isTimerRunning) && (
            <div className="w-full max-w-sm rounded-[22px] bg-white/12 backdrop-blur-xl border border-white/20 px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 text-left">
                {isTimerRunning ? (
                  <Timer className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                ) : (
                  <Disc3 className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    {isTimerRunning
                      ? t(UI_COPY.islandTabs.timer, locale)
                      : track.title}
                  </p>
                  <p className="text-[11px] text-white/70 tabular-nums truncate">
                    {isTimerRunning
                      ? formatDurationMMSS(timerRemainingSec)
                      : track.artist}
                  </p>
                </div>
              </div>
              {isPlaying && (
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={t(UI_COPY.audio.pause, locale)}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-white/18 hover:bg-white/28 text-white cursor-pointer"
                >
                  <Pause className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom Lock Screen Actions: Flashlight + Unlock + Gallery Camera */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onToggleFlashlight}
          data-testid="lock-flashlight-btn"
          aria-pressed={isFlashlightOn}
          aria-label={t(UI_COPY.controlCenter.flashlight, locale)}
          className={`inline-flex items-center justify-center min-h-[48px] min-w-[48px] rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isFlashlightOn
              ? 'bg-amber-300 text-slate-950 border-amber-200'
              : 'bg-white/14 hover:bg-white/24 text-white border-white/20'
          }`}
        >
          <Flashlight className="w-5 h-5" aria-hidden="true" />
        </button>

        {!isEnteringPasscode && (
          <button
            type="button"
            onClick={() => requestUnlock('home')}
            data-testid="lock-screen-unlock"
            className={`inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full font-semibold text-sm shadow-lg transition-transform active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${palette.solidBgClass} ${palette.solidHoverClass}`}
          >
            <Unlock className="w-4 h-4" aria-hidden="true" />
            <span>{t(UI_COPY.lockScreen.unlock, locale)}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => requestUnlock('gallery')}
          data-testid="lock-camera-btn"
          aria-label={t(UI_COPY.sectionsContent.openGallery, locale)}
          className="inline-flex items-center justify-center min-h-[48px] min-w-[48px] rounded-full bg-white/14 hover:bg-white/24 text-white border border-white/20 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <Camera className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
