import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCKOUT_DURATION_SEC,
  MAX_PASSCODE_ATTEMPTS,
  evaluatePasscodeSetupStep,
  evaluateUnlockAttempt,
  getInitialSetupStep,
  hashPasscode,
  isValidPasscodeFormat,
  verifyPasscode,
} from './passcode';

test('isValidPasscodeFormat validates exact 4 numeric digits', () => {
  assert.equal(isValidPasscodeFormat('2580'), true);
  assert.equal(isValidPasscodeFormat('0000'), true);
  assert.equal(isValidPasscodeFormat('123'), false);
  assert.equal(isValidPasscodeFormat('12345'), false);
  assert.equal(isValidPasscodeFormat('12a4'), false);
});

test('hashPasscode produces non-plaintext digest and verifyPasscode checks accurately', () => {
  const digest = hashPasscode('2580');
  assert.ok(digest.startsWith('v1:'));
  assert.ok(!digest.includes('2580'));
  assert.equal(verifyPasscode('2580', digest), true);
  assert.equal(verifyPasscode('9999', digest), false);
  assert.equal(verifyPasscode('', null), true);
});

test('evaluateUnlockAttempt tracks failures and locks out at threshold', () => {
  const hash = hashPasscode('4321');
  const firstFail = evaluateUnlockAttempt('0000', hash, 0);
  assert.equal(firstFail.unlocked, false);
  assert.equal(firstFail.nextFailedAttempts, 1);
  assert.equal(firstFail.lockoutSec, 0);
  assert.equal(firstFail.errorKey, 'wrongPasscode');

  const thresholdFail = evaluateUnlockAttempt(
    '0000',
    hash,
    MAX_PASSCODE_ATTEMPTS - 1,
  );
  assert.equal(thresholdFail.unlocked, false);
  assert.equal(thresholdFail.nextFailedAttempts, MAX_PASSCODE_ATTEMPTS);
  assert.equal(thresholdFail.lockoutSec, LOCKOUT_DURATION_SEC);
  assert.equal(thresholdFail.errorKey, 'lockedOut');

  const success = evaluateUnlockAttempt('4321', hash, 3);
  assert.equal(success.unlocked, true);
  assert.equal(success.nextFailedAttempts, 0);
  assert.equal(success.lockoutSec, 0);
});

test('evaluatePasscodeSetupStep handles set, mismatch, change, and remove flows', () => {
  assert.equal(getInitialSetupStep('set'), 'enterNew');
  assert.equal(getInitialSetupStep('change'), 'verifyCurrent');
  assert.equal(getInitialSetupStep('remove'), 'verifyCurrent');

  // Set flow: enter -> confirm mismatch -> re-enter -> confirm match
  const step1 = evaluatePasscodeSetupStep({
    mode: 'set',
    step: 'enterNew',
    digitPin: '2580',
    storedHash: null,
    draftNewPin: '',
  });
  assert.equal(step1.ok, true);
  assert.equal(step1.nextStep, 'confirmNew');
  assert.equal(step1.nextDraftNewPin, '2580');

  const mismatch = evaluatePasscodeSetupStep({
    mode: 'set',
    step: 'confirmNew',
    digitPin: '1111',
    storedHash: null,
    draftNewPin: '2580',
  });
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.errorKey, 'mismatch');
  assert.equal(mismatch.nextStep, 'enterNew');

  const confirmed = evaluatePasscodeSetupStep({
    mode: 'set',
    step: 'confirmNew',
    digitPin: '2580',
    storedHash: null,
    draftNewPin: '2580',
  });
  assert.equal(confirmed.ok, true);
  assert.equal(confirmed.completed, true);
  assert.ok(typeof confirmed.nextHash === 'string' && confirmed.nextHash.length > 0);

  // Change flow: verify current -> disallow same passcode -> confirm new
  const savedHash = confirmed.nextHash ?? null;
  const wrongCur = evaluatePasscodeSetupStep({
    mode: 'change',
    step: 'verifyCurrent',
    digitPin: '0000',
    storedHash: savedHash,
    draftNewPin: '',
  });
  assert.equal(wrongCur.ok, false);
  assert.equal(wrongCur.errorKey, 'wrongCurrent');

  const samePin = evaluatePasscodeSetupStep({
    mode: 'change',
    step: 'enterNew',
    digitPin: '2580',
    storedHash: savedHash,
    draftNewPin: '',
  });
  assert.equal(samePin.ok, false);
  assert.equal(samePin.errorKey, 'sameAsOld');

  // Remove flow
  const removed = evaluatePasscodeSetupStep({
    mode: 'remove',
    step: 'verifyCurrent',
    digitPin: '2580',
    storedHash: savedHash,
    draftNewPin: '',
  });
  assert.equal(removed.ok, true);
  assert.equal(removed.completed, true);
  assert.equal(removed.nextHash, null);
});
