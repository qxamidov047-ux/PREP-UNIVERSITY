export const PASSCODE_LENGTH = 4;
export const MAX_PASSCODE_ATTEMPTS = 5;
export const LOCKOUT_DURATION_SEC = 15;
export const PASSCODE_STORAGE_KEY = 'ios27_lock_passcode_hash_v1';

export type PasscodeModalMode = 'set' | 'change' | 'remove';
export type PasscodeSetupStep = 'verifyCurrent' | 'enterNew' | 'confirmNew';

export type PasscodeSetupError =
  | 'invalidFormat'
  | 'wrongCurrent'
  | 'sameAsOld'
  | 'mismatch';

export type PasscodeUnlockError = 'wrongPasscode' | 'lockedOut';

export function isValidPasscodeFormat(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

export function hashPasscode(pin: string): string {
  if (!isValidPasscodeFormat(pin)) {
    return '';
  }

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const salted = `ios27.2::glass-lock::${pin}::uz`;

  for (let i = 0; i < salted.length; i += 1) {
    const code = salted.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= code + ((i + 1) * 31);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }

  return `v1:${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export function verifyPasscode(inputPin: string, storedHash: string | null): boolean {
  if (!storedHash) return true;
  if (!isValidPasscodeFormat(inputPin)) return false;
  return hashPasscode(inputPin) === storedHash;
}

export function evaluateUnlockAttempt(
  inputPin: string,
  storedHash: string | null,
  failedAttempts: number,
): {
  unlocked: boolean;
  nextFailedAttempts: number;
  lockoutSec: number;
  errorKey?: PasscodeUnlockError;
} {
  if (!storedHash) {
    return { unlocked: true, nextFailedAttempts: 0, lockoutSec: 0 };
  }

  if (verifyPasscode(inputPin, storedHash)) {
    return { unlocked: true, nextFailedAttempts: 0, lockoutSec: 0 };
  }

  const nextFailedAttempts = failedAttempts + 1;
  if (nextFailedAttempts >= MAX_PASSCODE_ATTEMPTS) {
    return {
      unlocked: false,
      nextFailedAttempts,
      lockoutSec: LOCKOUT_DURATION_SEC,
      errorKey: 'lockedOut',
    };
  }

  return {
    unlocked: false,
    nextFailedAttempts,
    lockoutSec: 0,
    errorKey: 'wrongPasscode',
  };
}

export function getInitialSetupStep(mode: PasscodeModalMode): PasscodeSetupStep {
  return mode === 'set' ? 'enterNew' : 'verifyCurrent';
}

export function evaluatePasscodeSetupStep(params: {
  mode: PasscodeModalMode;
  step: PasscodeSetupStep;
  digitPin: string;
  storedHash: string | null;
  draftNewPin: string;
}): {
  ok: boolean;
  completed?: boolean;
  nextStep?: PasscodeSetupStep;
  nextDraftNewPin?: string;
  nextHash?: string | null;
  errorKey?: PasscodeSetupError;
} {
  const { mode, step, digitPin, storedHash, draftNewPin } = params;

  if (!isValidPasscodeFormat(digitPin)) {
    return { ok: false, errorKey: 'invalidFormat' };
  }

  if (step === 'verifyCurrent') {
    if (!verifyPasscode(digitPin, storedHash)) {
      return { ok: false, errorKey: 'wrongCurrent' };
    }

    if (mode === 'remove') {
      return {
        ok: true,
        completed: true,
        nextHash: null,
      };
    }

    return {
      ok: true,
      completed: false,
      nextStep: 'enterNew',
      nextDraftNewPin: '',
    };
  }

  if (step === 'enterNew') {
    if (mode === 'change' && storedHash && hashPasscode(digitPin) === storedHash) {
      return { ok: false, errorKey: 'sameAsOld' };
    }

    return {
      ok: true,
      completed: false,
      nextStep: 'confirmNew',
      nextDraftNewPin: digitPin,
    };
  }

  // confirmNew
  if (digitPin !== draftNewPin) {
    return {
      ok: false,
      errorKey: 'mismatch',
      nextStep: 'enterNew',
      nextDraftNewPin: '',
    };
  }

  return {
    ok: true,
    completed: true,
    nextHash: hashPasscode(digitPin),
  };
}
