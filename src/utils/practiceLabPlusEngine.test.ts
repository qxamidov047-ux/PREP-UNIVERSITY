import test from 'node:test';
import assert from 'node:assert/strict';
import { STUDY_LANGUAGE_TRACKS } from './communityExperienceEngine';
import {
  INITIAL_LANGUAGE_DRILLS,
  computeDrillAccuracy,
  filterLanguageDrills,
  recordDrillOutcome,
  resolveDrillDirection,
} from './practiceLabPlusEngine';

test('INITIAL_LANGUAGE_DRILLS covers all 7 languages and Pinyin for ZH + RTL for SA', () => {
  for (const lang of STUDY_LANGUAGE_TRACKS) {
    const items = INITIAL_LANGUAGE_DRILLS.filter((d) => d.languageCode === lang.code);
    assert.ok(items.length >= 2, `Expected >= 2 drills for ${lang.code}`);
  }
  const zhDrill = INITIAL_LANGUAGE_DRILLS.find((d) => d.languageCode === 'ZH');
  assert.ok(zhDrill?.pinyin && zhDrill.pinyin.length > 0);

  const saDrill = INITIAL_LANGUAGE_DRILLS.find((d) => d.languageCode === 'SA');
  assert.ok(saDrill);
  assert.equal(resolveDrillDirection(saDrill), 'rtl');
});

test('filterLanguageDrills handles language, skill type, difficulty, and missed retry queue', () => {
  const stats = recordDrillOutcome(
    { attempted: 0, correct: 0, completedIds: [], missedIds: [] },
    'dr-en-gram',
    false,
  );
  assert.deepEqual(stats.missedIds, ['dr-en-gram']);

  const missed = filterLanguageDrills(INITIAL_LANGUAGE_DRILLS, {
    language: 'ALL',
    skillType: 'ALL',
    difficulty: 'ALL',
    query: '',
    missedOnly: true,
    missedIds: stats.missedIds,
  });
  assert.equal(missed.length, 1);
  assert.equal(missed[0].id, 'dr-en-gram');

  const resolved = recordDrillOutcome(stats, 'dr-en-gram', true);
  assert.equal(resolved.missedIds.length, 0);
  assert.equal(resolved.completedIds.includes('dr-en-gram'), true);
  assert.equal(computeDrillAccuracy(resolved), 50);
});
