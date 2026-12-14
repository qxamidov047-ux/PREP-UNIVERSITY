import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateWorkspaceXp,
  formatXp,
  getTierXpMultiplier,
  getXpLevelInfo,
  simulateXpCalculator,
} from './xpEngine';

test('getTierXpMultiplier maps free, plus, pro, ultra accurately', () => {
  assert.equal(getTierXpMultiplier('free'), 1);
  assert.equal(getTierXpMultiplier('plus'), 2);
  assert.equal(getTierXpMultiplier('pro'), 3);
  assert.equal(getTierXpMultiplier('ultra'), 5);
});

test('calculateWorkspaceXp computes base XP, multiplier, and breakdown cleanly', () => {
  const freeSummary = calculateWorkspaceXp(
    {
      goalsDoneCount: 2,
      studyTasksDoneCount: 1,
      practiceCorrectCount: 3,
      bookPagesRead: 100,
      savedUniversitiesCount: 1,
      focusSessionsCount: 2,
    },
    'free',
  );

  // 2*120 + 1*50 + 3*40 + 100*1 + 1*30 + 2*25 = 240 + 50 + 120 + 100 + 30 + 50 = 590
  assert.equal(freeSummary.baseXp, 590);
  assert.equal(freeSummary.multiplier, 1);
  assert.equal(freeSummary.totalXp, 590);
  assert.equal(freeSummary.breakdown.goalsXp, 240);
  assert.equal(freeSummary.breakdown.practiceXp, 120);

  const proSummary = calculateWorkspaceXp(
    {
      goalsDoneCount: 2,
      studyTasksDoneCount: 1,
      practiceCorrectCount: 3,
      bookPagesRead: 100,
      savedUniversitiesCount: 1,
      focusSessionsCount: 2,
    },
    'pro',
  );
  assert.equal(proSummary.multiplier, 3);
  assert.equal(proSummary.totalXp, 590 * 3);
  assert.equal(proSummary.breakdown.goalsXp, 240 * 3);
});

test('getXpLevelInfo advances levels on progressive thresholds', () => {
  const lv1 = getXpLevelInfo(0);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.nextLevelRequiredXp, 300);
  assert.equal(lv1.xpToNextLevel, 300);

  const lv2 = getXpLevelInfo(300);
  assert.equal(lv2.level, 2);
  assert.equal(lv2.nextLevelRequiredXp, 400);
  assert.equal(lv2.currentLevelXp, 0);

  const lv3 = getXpLevelInfo(700);
  assert.equal(lv3.level, 3);
  assert.equal(lv3.nextLevelRequiredXp, 500);
});

test('simulateXpCalculator projects multi-day XP and level accurately', () => {
  const sim = simulateXpCalculator(
    {
      goalsDoneCount: 0,
      studyTasksDoneCount: 2,
      practiceCorrectCount: 5,
      bookPagesRead: 20,
      savedUniversitiesCount: 0,
    },
    'ultra',
    30,
  );
  // Base = 2*50 + 5*40 + 20 = 320. Ultra 5x = 1600 XP/day. 30 days = 48000 XP.
  assert.equal(sim.baseXp, 320);
  assert.equal(sim.calculatedXp, 1600);
  assert.equal(sim.projected30dXp, 48000);
  assert.ok(sim.projected30dLevelInfo.level > sim.levelInfo.level);
});

test('formatXp adds space thousands separator and XP suffix', () => {
  assert.equal(formatXp(0), '0 XP');
  assert.equal(formatXp(1165), '1 165 XP');
  assert.equal(formatXp(-50), '0 XP');
});

test('calculateWorkspaceXp includes bonusXp in baseXp before tier multiplier', () => {
  const summary = calculateWorkspaceXp(
    {
      goalsDoneCount: 0,
      studyTasksDoneCount: 0,
      practiceCorrectCount: 0,
      bookPagesRead: 0,
      savedUniversitiesCount: 0,
      focusSessionsCount: 0,
      bonusXp: 150,
    },
    'plus',
  );
  assert.equal(summary.baseXp, 150);
  assert.equal(summary.totalXp, 300);
});
