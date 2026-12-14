import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_CHALLENGE_EVENTS,
  buildInitialPersonalLogs,
  computeWeeklyStreakMetrics,
  filterChallengeEvents,
  resolveEventDirection,
} from './activitiesTrackerEngine';

test('computeWeeklyStreakMetrics calculates 7-day bars, streak, and XP accurately', () => {
  const today = '2026-12-12';
  const logs = buildInitialPersonalLogs(today);
  const metrics = computeWeeklyStreakMetrics(logs, today);

  assert.equal(metrics.days.length, 7);
  assert.equal(metrics.currentStreakDays, 6);
  assert.equal(metrics.totalActions7d, 6);
  assert.equal(metrics.totalXp7d, 205);
});

test('filterChallengeEvents filters by language, format, joinedOnly, and supports RTL Arabic', () => {
  const arabic = filterChallengeEvents(INITIAL_CHALLENGE_EVENTS, {
    language: 'SA',
    format: 'Online',
    joinedOnly: false,
    query: '',
  });
  assert.equal(arabic.length, 1);
  assert.equal(resolveEventDirection(arabic[0]), 'rtl');

  const joined = filterChallengeEvents(INITIAL_CHALLENGE_EVENTS, {
    language: 'ALL',
    format: 'ALL',
    joinedOnly: true,
    query: '',
  });
  assert.equal(joined.length, 1);
  assert.equal(joined[0].id, 'ev-cdi-sprint');
});
