import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { UI_COPY, t, type Locale } from '../utils/i18n';
import {
  evaluatePasscodeSetupStep,
  getInitialSetupStep,
  type PasscodeModalMode,
  type PasscodeSetupStep,
} from '../utils/passcode';
import { PasscodePad } from './PasscodePad';

interface PasscodeModalProps {
  isOpen: boolean;
  mode: PasscodeModalMode;
  storedHash: string | null;
  locale: Locale;
  onClose: () => void;
  onComplete: (nextHash: string | null, mode: PasscodeModalMode) => void;
  onTapSound?: () => void;
}

export function PasscodeModal({
  isOpen,
  mode,
  storedHash,
  locale,
  onClose,
  onComplete,
  onTapSound,
}: PasscodeModalProps) {
  const [step, setStep] = useState<PasscodeSetupStep>(() => getInitialSetupStep(mode));
  const [pinInput, setPinInput] = useState('');
  const [draftNewPin, setDraftNewPin] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setStep(getInitialSetupStep(mode));
    setPinInput('');
    setDraftNewPin('');
    setErrorMessage(null);
    setShakeKey(0);
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const heading =
    mode === 'set'
      ? t(UI_COPY.passcode.setBtn, locale)
      : mode === 'change'
        ? t(UI_COPY.passcode.changeBtn, locale)
        : t(UI_COPY.passcode.removeBtn, locale);

  const stepPrompt =
    step === 'verifyCurrent'
      ? t(UI_COPY.passcode.enterCurrent, locale)
      : step === 'enterNew'
        ? t(UI_COPY.passcode.enterNew, locale)
        : t(UI_COPY.passcode.confirmNew, locale);

  const handleDigitComplete = (digits: string) => {
    const result = evaluatePasscodeSetupStep({
      mode,
      step,
      digitPin: digits,
      storedHash,
      draftNewPin,
    });

    if (!result.ok) {
      setPinInput('');
      setShakeKey((k) => k + 1);
      if (result.nextStep) {
        setStep(result.nextStep);
      }
      if (result.nextDraftNewPin !== undefined) {
        setDraftNewPin(result.nextDraftNewPin);
      }
      if (result.errorKey) {
        setErrorMessage(t(UI_COPY.passcode.errors[result.errorKey], locale));
      }
      return;
    }

    setErrorMessage(null);
    setPinInput('');

    if (result.completed) {
      onComplete(result.nextHash ?? null, mode);
      return;
    }

    if (result.nextStep) {
      setStep(result.nextStep);
    }
    if (result.nextDraftNewPin !== undefined) {
      setDraftNewPin(result.nextDraftNewPin);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      data-testid="passcode-setup-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md"
    >
      <div className="liquid-glass-shell animate-glass-in relative w-full max-w-[360px] rounded-[32px] bg-slate-950/88 text-white border border-white/24 p-5 sm:p-6 shadow-[0_28px_72px_rgba(0,0,0,0.65)]">
        <button
          type="button"
          onClick={onClose}
          data-testid="passcode-modal-close"
          aria-label={t(UI_COPY.sectionsContent.closeLabel, locale)}
          className="absolute right-4 top-4 inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-full bg-white/12 hover:bg-white/22 text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <PasscodePad
          locale={locale}
          title={heading}
          subtitle={stepPrompt}
          value={pinInput}
          onChange={(next) => {
            if (errorMessage) setErrorMessage(null);
            setPinInput(next);
          }}
          onComplete={handleDigitComplete}
          onCancel={onClose}
          errorMessage={errorMessage}
          shakeKey={shakeKey}
          onTapSound={onTapSound}
          testIdPrefix="setup-passcode"
        />
      </div>
    </div>
  );
}
