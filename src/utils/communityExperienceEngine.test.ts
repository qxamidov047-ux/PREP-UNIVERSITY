import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_COMMUNITY_EXPERIENCES,
  computeExperienceStats,
  filterAndSortExperiences,
  getAuthorInitials,
  resolveTextDirection,
  sendExperienceTelegramHook,
  validateExperienceSubmission,
} from './communityExperienceEngine';

test('INITIAL_COMMUNITY_EXPERIENCES covers all 7 language tracks cleanly', () => {
  const codes = new Set(INITIAL_COMMUNITY_EXPERIENCES.map((item) => item.languageCode));
  assert.deepEqual([...codes].sort(), ['EN', 'FR', 'RU', 'SA', 'TR', 'UZ', 'ZH']);
  assert.equal(resolveTextDirection('SA', 'مرحبا'), 'rtl');
  assert.equal(resolveTextDirection('EN', 'Hello'), 'ltr');
});

test('validateExperienceSubmission blocks short/duplicate spam and applies Anonymous Student fallback', () => {
  const empty = validateExperienceSubmission(
    { authorName: '', comment: 'short', rating: 5 },
    INITIAL_COMMUNITY_EXPERIENCES,
  );
  assert.equal(empty.valid, false);

  const duplicate = validateExperienceSubmission(
    { authorName: 'Test', comment: INITIAL_COMMUNITY_EXPERIENCES[0].comment, rating: 5 },
    INITIAL_COMMUNITY_EXPERIENCES,
  );
  assert.equal(duplicate.valid, false);

  const valid = validateExperienceSubmission(
    {
      authorName: '   ',
      comment: 'CDI mock sinovlari va XP tizimi tayyorgarligimni ikki barobar tezlashtirdi.',
      rating: 5,
      milestoneTag: 'Band 8.0',
    },
    INITIAL_COMMUNITY_EXPERIENCES,
  );
  assert.equal(valid.valid, true);
  if (valid.valid) {
    assert.equal(valid.authorName, 'Anonymous Student');
    assert.equal(valid.milestoneTag, 'Band 8.0');
  }
  assert.equal(getAuthorInitials('Anonymous Student'), 'AS');
});

test('filterAndSortExperiences and computeExperienceStats compute accurate counts', () => {
  const filteredSa = filterAndSortExperiences(INITIAL_COMMUNITY_EXPERIENCES, {
    language: 'SA',
    sort: 'newest',
  });
  assert.equal(filteredSa.length, 1);
  assert.equal(filteredSa[0].languageCode, 'SA');

  const sortedHelpful = filterAndSortExperiences(INITIAL_COMMUNITY_EXPERIENCES, {
    language: 'all',
    sort: 'helpful',
  });
  assert.ok(sortedHelpful[0].helpfulCount >= sortedHelpful[1].helpfulCount);

  const stats = computeExperienceStats(INITIAL_COMMUNITY_EXPERIENCES, filteredSa);
  assert.equal(stats.totalCount, INITIAL_COMMUNITY_EXPERIENCES.length);
  assert.equal(stats.filteredCount, 1);
  assert.ok(stats.averageRating >= 4.5);
});

test('sendExperienceTelegramHook resolves safely without throwing when unconfigured', async () => {
  const res = await sendExperienceTelegramHook(INITIAL_COMMUNITY_EXPERIENCES[0]);
  assert.equal(res.sent, false);
  assert.equal(res.reason, 'not-configured');
});
