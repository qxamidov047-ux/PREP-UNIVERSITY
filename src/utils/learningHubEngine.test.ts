import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_ABOUT_PROFILE, INITIAL_SMART_GOALS } from './portfolioEngine';
import {
  CODING_KATAS,
  INITIAL_PRACTICE_HISTORY,
  INITIAL_RESOURCES_HUB,
  buildStudyTaskTitleFromResource,
  buildWeeklyPracticeSeries,
  computeEarnedBadges,
  computeOverallProgressPercent,
  computeStudyGoalsSummary,
  evaluateCodingKata,
  filterResources,
  formatCountdownMmSs,
  isSafeExternalUrl,
  isValidIntegrationValue,
} from './learningHubEngine';

test('formatCountdownMmSs formats seconds accurately', () => {
  assert.equal(formatCountdownMmSs(1500), '25:00');
  assert.equal(formatCountdownMmSs(305), '05:05');
  assert.equal(formatCountdownMmSs(-10), '00:00');
});

test('computeStudyGoalsSummary links active goals and average progress', () => {
  const summary = computeStudyGoalsSummary(INITIAL_SMART_GOALS);
  assert.ok(summary.activeCount >= 1);
  assert.ok(summary.avgProgress > 0 && summary.avgProgress <= 100);
  assert.ok(summary.topGoal !== null);
});

test('filterResources filters by category, search query, saved ids, and validates https urls', () => {
  assert.equal(isSafeExternalUrl('https://react.dev/learn'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);

  const docs = filterResources(INITIAL_RESOURCES_HUB, {
    category: 'Docs',
    query: '',
    onlySaved: false,
    savedIds: [],
  });
  assert.ok(docs.every((r) => r.category === 'Docs'));
  assert.ok(docs.length >= 2);

  const searchRes = filterResources(INITIAL_RESOURCES_HUB, {
    category: 'All',
    query: 'bluebook',
    onlySaved: false,
    savedIds: [],
  });
  assert.equal(searchRes.length, 1);
  assert.equal(buildStudyTaskTitleFromResource(searchRes[0]), 'SAT: Bluebook Digital SAT Official Practice');
});

test('evaluateCodingKata runs test cases deterministically and catches failures', () => {
  const kata = CODING_KATAS[0];
  const passEval = evaluateCodingKata(kata.starterCode, kata);
  assert.equal(passEval.passed, passEval.total);

  const failEval = evaluateCodingKata('function solve() { return -1; }', kata);
  assert.equal(failEval.passed, 0);
});

test('isValidIntegrationValue validates GitHub, GA4, Telegram/Email, and URLs', () => {
  assert.equal(isValidIntegrationValue('github', 'sarvarbek-dev'), true);
  assert.equal(isValidIntegrationValue('github', 'bad user!'), false);
  assert.equal(isValidIntegrationValue('google-analytics', 'G-1234ABCD'), true);
  assert.equal(isValidIntegrationValue('google-analytics', 'UA-123'), false);
  assert.equal(isValidIntegrationValue('telegram-email', '@sarvarbek'), true);
  assert.equal(isValidIntegrationValue('calendly', 'https://calendly.com/demo'), true);
  assert.equal(isValidIntegrationValue('calendly', 'ftp://bad.com'), false);
});

test('Progress metrics compute Overall %, weekly series, and About-synced badges', () => {
  const overall = computeOverallProgressPercent(INITIAL_SMART_GOALS, INITIAL_PRACTICE_HISTORY);
  assert.ok(overall.overallPercent > 0 && overall.overallPercent <= 100);
  assert.ok(overall.practiceAveragePercent > 80);

  const series = buildWeeklyPracticeSeries(INITIAL_PRACTICE_HISTORY, 2);
  assert.equal(series.length, 7);
  assert.ok(series.every((d) => d.minutes > 0));

  const badges = computeEarnedBadges({
    streakDays: 6,
    longestStreak: 14,
    practiceCount: 5,
    totalProjectsCount: 4,
    aboutProfile: INITIAL_ABOUT_PROFILE,
  });
  assert.equal(badges.filter((b) => b.earned).length, 5);
});
