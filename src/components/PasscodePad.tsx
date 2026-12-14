import { Delete, Lock } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import { PASSCODE_LENGTH } from '../utils/passcode';

interface PasscodePadProps {
  locale: Locale;
  title: string;
  subtitle?: string;
  value: string;
  onChange: (next: string) => void;
  onComplete: (pin: string) => void;
  onCancel?: () => void;
  errorMessage?: string | null;
  shakeKey?: number;
  disabled?: boolean;
  onTapSound?: () => void;
  testIdPrefix?: string;
}

const KEYPAD_ROWS: ReadonlyArray<ReadonlyArray<{ digit: string; letters: string }>> = [
  [
    { digit: '1', letters: '' },
    { digit: '2', letters: 'ABC' },
    { digit: '3', letters: 'DEF' },
  ],
  [
    { digit: '4', letters: 'GHI' },
    { digit: '5', letters: 'JKL' },
    { digit: '6', letters: 'MNO' },
  ],
  [
    { digit: '7', letters: 'PQRS' },
    { digit: '8', letters: 'TUV' },
    { digit: '9', letters: 'WXYZ' },
  ],
];

export function PasscodePad({
  locale,
  title,
  subtitle,
  value,
  onChange,
  onComplete,
  onCancel,
  errorMessage,
  shakeKey = 0,
  disabled = false,
  onTapSound,
  testIdPrefix = 'passcode',
}: PasscodePadProps) {
  const latestRef = useRef({ value, onChange, onComplete, onCancel, disabled, onTapSound });
  latestRef.current = { value, onChange, onComplete, onCancel, disabled, onTapSound };

  const appendDigit = (digit: string) => {
    if (disabled) return;
    if (value.length >= PASSCODE_LENGTH) return;
    onTapSound?.();
    const next = `${value}${digit}`;
    onChange(next);
    if (next.length === PASSCODE_LENGTH) {
      window.setTimeout(() => {
        latestRef.current.onComplete(next);
      }, 90);
    }
  };

  const handleBackspace = () => {
    if (disabled || value.length === 0) return;
    onTapSound?.();
    onChange(value.slice(0, -1));
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      const cur = latestRef.current;
      if (event.key === 'Escape' && cur.onCancel) {
        event.preventDefault();
        cur.onCancel();
        return;
      }

      if (cur.disabled) return;

      if (/^\d$/.test(event.key)) {
        event.preventDefault();
        if (cur.value.length >= PASSCODE_LENGTH) return;
        cur.onTapSound?.();
        const next = `${cur.value}${event.key}`;
        cur.onChange(next);
        if (next.length === PASSCODE_LENGTH) {
          window.setTimeout(() => {
            latestRef.current.onComplete(next);
          }, 90);
        }
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        if (cur.value.length > 0) {
          cur.onTapSound?.();
          cur.onChange(cur.value.slice(0, -1));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div
      data-testid={`${testIdPrefix}-pad`}
      className="flex flex-col items-center text-center w-full max-w-[292px] mx-auto select-none"
    >
      <Lock className="w-5 h-5 text-white/90 mb-2" aria-hidden="true" />
      <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-0.5 text-xs text-white/70">{subtitle}</p>
      )}

      {/* 4 Liquid Glass Passcode Dots */}
      <div
        key={shakeKey}
        data-testid={`${testIdPrefix}-dots`}
        aria-label={`${value.length} / ${PASSCODE_LENGTH}`}
        className={`mt-4 mb-3 flex items-center justify-center gap-4 ${
          shakeKey > 0 ? 'animate-passcode-shake' : ''
        }`}
      >
        {Array.from({ length: PASSCODE_LENGTH }, (_, idx) => {
          const filled = idx < value.length;
          return (
            <span
              key={idx}
              aria-hidden="true"
              className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                filled
                  ? 'bg-white border-white scale-110 shadow-[0_0_12px_rgba(255,255,255,0.65)]'
                  : 'bg-white/8 border-white/55'
              }`}
            />
          );
        })}
      </div>

      {/* Inline Error / Status Message */}
      <div className="min-h-[20px] mb-3 flex items-center justify-center">
        {errorMessage && (
          <p
            role="alert"
            data-testid={`${testIdPrefix}-error`}
            className="text-xs font-medium text-rose-300"
          >
            {errorMessage}
          </p>
        )}
      </div>

      {/* iOS 27.2 Circular Liquid Glass Keypad */}
      <div className="grid grid-cols-3 gap-3 sm:gap-3.5 w-full place-items-center">
        {KEYPAD_ROWS.flat().map((key) => (
          <button
            key={key.digit}
            type="button"
            disabled={disabled}
            onClick={() => appendDigit(key.digit)}
            data-testid={`${testIdPrefix}-key-${key.digit}`}
            aria-label={key.digit}
            className="w-[62px] h-[62px] sm:w-[68px] sm:h-[68px] rounded-full bg-white/14 hover:bg-white/24 active:scale-92 border border-white/22 shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.42)] flex flex-col items-center justify-center text-white transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <span className="text-xl sm:text-2xl font-medium leading-none tabular-nums">
              {key.digit}
            </span>
            {key.letters ? (
              <span className="mt-0.5 text-[9px] tracking-[0.16em] font-semibold text-white/70 leading-none">
                {key.letters}
              </span>
            ) : (
              <span className="mt-0.5 text-[9px] opacity-0 leading-none" aria-hidden="true">
                ·
              </span>
            )}
          </button>
        ))}

        {/* Bottom Left: Cancel */}
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            data-testid={`${testIdPrefix}-cancel`}
            className="w-[62px] h-[62px] sm:w-[68px] sm:h-[68px] rounded-full flex items-center justify-center text-xs font-medium text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {t(UI_COPY.passcode.cancel, locale)}
          </button>
        ) : (
          <span aria-hidden="true" />
        )}

        {/* Bottom Center: 0 */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => appendDigit('0')}
          data-testid={`${testIdPrefix}-key-0`}
          aria-label="0"
          className="w-[62px] h-[62px] sm:w-[68px] sm:h-[68px] rounded-full bg-white/14 hover:bg-white/24 active:scale-92 border border-white/22 shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.42)] flex flex-col items-center justify-center text-white transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <span className="text-xl sm:text-2xl font-medium leading-none tabular-nums">
            0
          </span>
          <span className="mt-0.5 text-[9px] tracking-[0.16em] font-semibold text-white/70 leading-none">
            +
          </span>
        </button>

        {/* Bottom Right: Delete */}
        <button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={handleBackspace}
          data-testid={`${testIdPrefix}-delete`}
          aria-label={t(UI_COPY.passcode.deleteDigit, locale)}
          className="w-[62px] h-[62px] sm:w-[68px] sm:h-[68px] rounded-full flex items-center justify-center text-white/85 hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <Delete className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
