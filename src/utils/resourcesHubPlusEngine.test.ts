import test from 'node:test';
import assert from 'node:assert/strict';
import { STUDY_LANGUAGE_TRACKS } from './communityExperienceEngine';
import { INITIAL_RESOURCES_HUB } from './learningHubEngine';
import {
  MULTI_LANG_SEED_RESOURCES,
  buildResourceDownloadText,
  filterPlusResources,
  mergeWithMultiLangResources,
  resolveResourceDirection,
} from './resourcesHubPlusEngine';

test('MULTI_LANG_SEED_RESOURCES covers all 7 languages and SA is RTL', () => {
  for (const lang of STUDY_LANGUAGE_TRACKS) {
    assert.ok(
      MULTI_LANG_SEED_RESOURCES.some((r) => r.languageCode === lang.code),
      `Missing resource for ${lang.code}`,
    );
  }
  const saItem = MULTI_LANG_SEED_RESOURCES.find((r) => r.languageCode === 'SA');
  assert.ok(saItem);
  assert.equal(resolveResourceDirection(saItem), 'rtl');
});

test('mergeWithMultiLangResources merges cleanly without duplicates and filters by type/tag', () => {
  const merged = mergeWithMultiLangResources(INITIAL_RESOURCES_HUB);
  assert.equal(merged.length, INITIAL_RESOURCES_HUB.length + MULTI_LANG_SEED_RESOURCES.length);

  const cheats = filterPlusResources(merged, {
    language: 'ALL',
    resourceType: 'Cheat Sheet',
    query: '',
    onlySaved: false,
    savedIds: [],
  });
  assert.ok(cheats.length >= 2);
  assert.ok(buildResourceDownloadText(cheats[0]).includes('Cheat Sheet'));

  const savedOnly = filterPlusResources(merged, {
    language: 'ALL',
    resourceType: 'ALL',
    query: '',
    onlySaved: true,
    savedIds: ['res-plus-sa-vocab'],
  });
  assert.equal(savedOnly.length, 1);
});
