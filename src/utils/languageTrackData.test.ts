import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_SMART_GOALS,
  INITIAL_TIMELINE_MILESTONES,
} from './portfolioEngine';
import { INITIAL_CERTIFICATES } from './showcaseEngine';
import {
  LANGUAGE_CERTIFICATE_SEEDS,
  LANGUAGE_GOAL_SEEDS,
  LANGUAGE_TIMELINE_SEEDS,
  MAX_CERT_IMAGE_BYTES,
  computeGoalDaysLeft,
  computeGoalSummaryMetrics,
  cycleTimelineMilestoneStatus,
  filterExtendedCertificates,
  incrementGoalMetric,
  mergeLanguageCertificates,
  mergeLanguageGoals,
  mergeLanguageTimeline,
  validateCertificateImageSize,
} from './languageTrackData';

test('7-language Goals merge, increment, days-left, and summary calculations work accurately', () => {
  const langs = new Set(LANGUAGE_GOAL_SEEDS.map((g) => g.languageCode));
  assert.deepEqual([...langs].sort(), ['EN', 'FR', 'RU', 'SA', 'TR', 'UZ', 'ZH']);

  const merged = mergeLanguageGoals(INITIAL_SMART_GOALS);
  assert.equal(merged.length, INITIAL_SMART_GOALS.length + LANGUAGE_GOAL_SEEDS.length);

  const enGoal = merged.find((g) => g.id === 'gl-en-cdi')!;
  const incremented = incrementGoalMetric(enGoal, 6);
  assert.equal(incremented.currentValue, 30);
  assert.equal(incremented.progress, 100);
  assert.equal(incremented.done, true);
  assert.equal(incremented.status, 'done');

  const days = computeGoalDaysLeft('2026-12-22', new Date('2026-12-12T00:00:00Z'));
  assert.ok(days !== null && days >= 10);

  const summary = computeGoalSummaryMetrics(merged);
  assert.equal(summary.totalCount, merged.length);
  assert.ok(summary.totalXpEarned >= 240);
});

test('7-language Timeline merge and status cycling work cleanly', () => {
  const langs = new Set(LANGUAGE_TIMELINE_SEEDS.map((m) => m.languageCode));
  assert.deepEqual([...langs].sort(), ['EN', 'FR', 'RU', 'SA', 'TR', 'UZ', 'ZH']);

  const merged = mergeLanguageTimeline(INITIAL_TIMELINE_MILESTONES);
  assert.equal(merged.length, INITIAL_TIMELINE_MILESTONES.length + LANGUAGE_TIMELINE_SEEDS.length);

  const upcoming = LANGUAGE_TIMELINE_SEEDS.find((m) => m.status === 'upcoming')!;
  const inProgress = cycleTimelineMilestoneStatus(upcoming);
  assert.equal(inProgress.status, 'in-progress');
  assert.equal(inProgress.isCurrent, true);
  const completed = cycleTimelineMilestoneStatus(inProgress);
  assert.equal(completed.status, 'completed');
});

test('7-language Certificates merge, filter by source/status/language, and validate image size', () => {
  const langs = new Set(LANGUAGE_CERTIFICATE_SEEDS.map((c) => c.languageCode));
  assert.deepEqual([...langs].sort(), ['EN', 'FR', 'RU', 'SA', 'TR', 'UZ', 'ZH']);

  const merged = mergeLanguageCertificates(INITIAL_CERTIFICATES);
  assert.equal(merged.length, INITIAL_CERTIFICATES.length + LANGUAGE_CERTIFICATE_SEEDS.length);

  const intlOnly = filterExtendedCertificates(merged, {
    category: 'all',
    source: 'international',
    status: 'all',
    language: 'all',
  });
  assert.ok(intlOnly.length >= 5);
  assert.ok(intlOnly.every((c) => c.sourceType === 'international'));

  const inProgressZh = filterExtendedCertificates(merged, {
    category: 'all',
    source: 'all',
    status: 'in-progress',
    language: 'ZH',
  });
  assert.equal(inProgressZh.length, 1);

  assert.equal(validateCertificateImageSize(300_000).ok, true);
  assert.equal(validateCertificateImageSize(MAX_CERT_IMAGE_BYTES + 1).ok, false);
});
