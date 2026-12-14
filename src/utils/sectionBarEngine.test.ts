import test from 'node:test';
import assert from 'node:assert/strict';
import { SECTIONS } from './sections';
import {
  COMMAND_PALETTE_ACTIONS,
  MAX_PINNED_SECTIONS,
  MAX_SECTION_NOTE_LENGTH,
  WORKSPACE_PRESETS,
  buildWorkspaceSummaryText,
  filterCommandActions,
  filterDirectorySections,
  formatDurationShort,
  getCategoryAuraTheme,
  getCategoryProgressStats,
  getExplorerRank,
  getGroupCounts,
  getNextTourInterval,
  getNextTourSectionId,
  getOrderedFilteredSections,
  getRecommendedNextSection,
  getTopFocusedSections,
  getTotalTrackedSeconds,
  getVisitedProgress,
  getWorkspacePreset,
  incrementSectionDuration,
  markSectionVisited,
  movePinnedSection,
  pickRandomSectionId,
  pushRecentSection,
  sanitizeSectionDurations,
  sanitizeSectionIds,
  sanitizeSectionNotes,
  saveSectionNote,
  togglePinnedSection,
} from './sectionBarEngine';

test('togglePinnedSection pins, unpins, and rotates oldest when over cap', () => {
  const first = togglePinnedSection([], 'ielts');
  assert.equal(first.didPin, true);
  assert.deepEqual(first.nextPinned, ['ielts']);

  const unpin = togglePinnedSection(first.nextPinned, 'ielts');
  assert.equal(unpin.didPin, false);
  assert.deepEqual(unpin.nextPinned, []);

  const full = ['about', 'loyihalar', 'ielts', 'sat', 'languages', 'universities'] as const;
  assert.equal(full.length, MAX_PINNED_SECTIONS);
  const rotated = togglePinnedSection(full, 'settings');
  assert.equal(rotated.didPin, true);
  assert.equal(rotated.nextPinned.length, MAX_PINNED_SECTIONS);
  assert.equal(rotated.nextPinned[0], 'loyihalar');
  assert.equal(rotated.nextPinned[MAX_PINNED_SECTIONS - 1], 'settings');
});

test('movePinnedSection reorders pinned sections within bounds', () => {
  const initial = ['loyihalar', 'ielts', 'languages'] as const;
  assert.deepEqual(movePinnedSection(initial, 'ielts', 'left'), ['ielts', 'loyihalar', 'languages']);
  assert.deepEqual(movePinnedSection(initial, 'ielts', 'right'), ['loyihalar', 'languages', 'ielts']);
  assert.deepEqual(movePinnedSection(initial, 'loyihalar', 'left'), ['loyihalar', 'ielts', 'languages']);
  assert.deepEqual(movePinnedSection(initial, 'about', 'left'), ['loyihalar', 'ielts', 'languages']);
});

test('pushRecentSection keeps deduplicated MRU list capped at 6', () => {
  let list = pushRecentSection([], 'asosiy');
  list = pushRecentSection(list, 'ielts');
  list = pushRecentSection(list, 'sat');
  list = pushRecentSection(list, 'ielts');
  assert.deepEqual(list, ['ielts', 'sat', 'asosiy']);

  for (const id of ['math', 'science', 'cefr', 'languages', 'settings'] as const) {
    list = pushRecentSection(list, id);
  }
  assert.equal(list.length, 6);
  assert.equal(list[0], 'settings');
});

test('markSectionVisited and getVisitedProgress compute accurate progress', () => {
  let visited = markSectionVisited(['asosiy'], 'asosiy');
  assert.deepEqual(visited, ['asosiy']);
  visited = markSectionVisited(visited, 'languages');
  assert.deepEqual(visited, ['asosiy', 'languages']);

  const stats = getVisitedProgress(visited, SECTIONS);
  assert.equal(stats.visitedCount, 2);
  assert.equal(stats.totalCount, 32);
  assert.equal(stats.percent, 6);
});

test('getOrderedFilteredSections honors pinned order after asosiy and filters groups', () => {
  const ordered = getOrderedFilteredSections({
    filterMode: 'all',
    pinnedIds: ['languages', 'ielts'],
    activeSectionId: 'asosiy',
  });
  assert.equal(ordered[0].id, 'asosiy');
  assert.equal(ordered[1].id, 'languages');
  assert.equal(ordered[2].id, 'ielts');
  assert.equal(ordered.length, 32);

  const study = getOrderedFilteredSections({
    filterMode: 'study',
    pinnedIds: ['ielts'],
    activeSectionId: 'asosiy',
  });
  assert.equal(study.every((s) => s.group === 'study'), true);
  assert.equal(study.length, 10);

  const pinned = getOrderedFilteredSections({
    filterMode: 'pinned',
    pinnedIds: ['languages', 'loyihalar'],
    activeSectionId: 'asosiy',
  });
  assert.deepEqual(
    pinned.map((s) => s.id),
    ['languages', 'loyihalar'],
  );
});

test('getGroupCounts and sanitizeSectionIds return valid counts and clean arrays', () => {
  const clean = sanitizeSectionIds(['asosiy', 'invalid', 'ielts', 'asosiy', 42]);
  assert.deepEqual(clean, ['asosiy', 'ielts']);

  const counts = getGroupCounts(SECTIONS, ['ielts', 'languages']);
  assert.equal(counts.all, 32);
  assert.equal(counts.pinned, 2);
  assert.equal(counts.study, 10);
  assert.equal(counts.portfolio, 7);
});

test('pickRandomSectionId, getNextTourSectionId, and getNextTourInterval behave accurately', () => {
  const picked = pickRandomSectionId(SECTIONS, 'asosiy', () => 0.5);
  assert.notEqual(picked, 'asosiy');
  const single = pickRandomSectionId([SECTIONS[0]], 'asosiy', () => 0);
  assert.equal(single, 'asosiy');

  const slice = SECTIONS.slice(0, 3);
  assert.equal(getNextTourSectionId(slice, slice[0].id), slice[1].id);
  assert.equal(getNextTourSectionId(slice, slice[2].id), slice[0].id);
  assert.equal(getNextTourSectionId(slice, 'settings'), slice[0].id);

  assert.equal(getNextTourInterval(4500), 3000);
  assert.equal(getNextTourInterval(3000), 8000);
  assert.equal(getNextTourInterval(8000), 4500);
});

test('filterDirectorySections ranks matches by relevance and searches section notes', () => {
  const unvisited = filterDirectorySections({
    sections: SECTIONS,
    query: '',
    viewFilter: 'unvisited',
    visitedIds: ['asosiy', 'about'],
    pinnedIds: ['ielts'],
    getLocalizedLabel: (s) => s.label,
  });
  assert.equal(unvisited.length, 30);
  assert.equal(unvisited.some((s) => s.id === 'asosiy'), false);

  const ranked = filterDirectorySections({
    sections: SECTIONS,
    query: 'cdi',
    viewFilter: 'all',
    visitedIds: [],
    pinnedIds: [],
    getLocalizedLabel: (s) => s.label,
  });
  assert.equal(ranked[0]?.id, 'languages');

  const byNote = filterDirectorySections({
    sections: SECTIONS,
    query: 'oxford',
    viewFilter: 'all',
    visitedIds: [],
    pinnedIds: [],
    notes: { universities: 'Oxford deadline review' },
    getLocalizedLabel: (s) => s.label,
  });
  assert.equal(byNote.some((s) => s.id === 'universities'), true);
});

test('saveSectionNote, sanitizeSectionNotes, and WORKSPACE_PRESETS operate cleanly', () => {
  let notes = saveSectionNote({}, 'ielts', '  Task 2 Writing focus  ');
  assert.equal(notes.ielts, 'Task 2 Writing focus');

  const tooLong = 'x'.repeat(MAX_SECTION_NOTE_LENGTH + 20);
  notes = saveSectionNote(notes, 'sat', tooLong);
  assert.equal(notes.sat?.length, MAX_SECTION_NOTE_LENGTH);

  notes = saveSectionNote(notes, 'ielts', '   ');
  assert.equal('ielts' in notes, false);

  const sanitized = sanitizeSectionNotes({ ielts: 'Valid', invalid: 'Ignore', sat: '  ' });
  assert.deepEqual(sanitized, { ielts: 'Valid' });

  assert.equal(WORKSPACE_PRESETS.length, 4);
  const exam = getWorkspacePreset('exam');
  assert.equal(exam.filterMode, 'study');
  assert.equal(exam.pinnedIds.includes('languages'), true);
});

test('getExplorerRank and getCategoryAuraTheme compute tiers and chromatic themes accurately', () => {
  assert.equal(getExplorerRank(1, 32).level, 1);
  assert.equal(getExplorerRank(8, 32).level, 2);
  assert.equal(getExplorerRank(18, 32).level, 3);
  assert.equal(getExplorerRank(27, 32).level, 4);

  const studyTheme = getCategoryAuraTheme('study');
  const mediaTheme = getCategoryAuraTheme('media');
  assert.notEqual(studyTheme.accentHex, mediaTheme.accentHex);
  assert.equal(studyTheme.accentHex.startsWith('#'), true);
});

test('section duration tracking sanitizes, increments, formats, and totals cleanly', () => {
  const sanitized = sanitizeSectionDurations({ ielts: 95.8, sat: -4, nope: 50, nan: Number.NaN });
  assert.deepEqual(sanitized, { ielts: 95 });

  let durations = incrementSectionDuration(sanitized, 'ielts', 30);
  durations = incrementSectionDuration(durations, 'languages', 65);
  assert.equal(durations.ielts, 125);
  assert.equal(durations.languages, 65);
  assert.equal(getTotalTrackedSeconds(durations), 190);
  assert.equal(formatDurationShort(45), '45s');
  assert.equal(formatDurationShort(125), '2m 5s');
  assert.equal(formatDurationShort(3660), '1h 1m');
});

test('getRecommendedNextSection prioritizes same-group unvisited then pinned then wraps cleanly', () => {
  const recSameGroup = getRecommendedNextSection({
    sections: SECTIONS,
    activeSectionId: 'ielts',
    visitedIds: ['asosiy', 'ielts'],
    pinnedIds: ['languages'],
  });
  assert.equal(recSameGroup?.group, 'study');
  assert.notEqual(recSameGroup?.id, 'ielts');

  const allVisited = SECTIONS.map((s) => s.id);
  const recWrapped = getRecommendedNextSection({
    sections: SECTIONS,
    activeSectionId: SECTIONS[0].id,
    visitedIds: allVisited,
    pinnedIds: [],
  });
  assert.equal(recWrapped?.id, SECTIONS[1].id);
});

test('filterCommandActions activates on > prefix and matches command keywords', () => {
  assert.equal(filterCommandActions('ielts').length, 0);
  assert.equal(filterCommandActions('>').length, COMMAND_PALETTE_ACTIONS.length);
  const matched = filterCommandActions('> mavzu');
  assert.equal(matched.length, 1);
  assert.equal(matched[0].id, 'toggle-theme');
});

test('getCategoryProgressStats aggregates visited, pinned, duration, and next target per category', () => {
  const stats = getCategoryProgressStats({
    groupId: 'study',
    sections: SECTIONS,
    visitedIds: ['ielts', 'sat', 'about'],
    pinnedIds: ['ielts', 'languages'],
    durations: { ielts: 45, sat: 15, about: 99 },
  });

  assert.equal(stats.groupId, 'study');
  assert.equal(stats.totalCount, 10);
  assert.equal(stats.visitedCount, 2);
  assert.equal(stats.pinnedCount, 2);
  assert.equal(stats.percent, 20);
  assert.equal(stats.totalSeconds, 60);
  assert.notEqual(stats.nextSectionId, 'ielts');
  assert.notEqual(stats.nextSectionId, 'sat');
});

test('unvisited filter, getTopFocusedSections, and buildWorkspaceSummaryText operate cleanly', () => {
  const unvisitedList = getOrderedFilteredSections({
    filterMode: 'unvisited',
    visitedIds: ['asosiy', 'about'],
    activeSectionId: 'asosiy',
  });
  assert.equal(unvisitedList.some((s) => s.id === 'about'), false);
  assert.equal(unvisitedList.some((s) => s.id === 'ielts'), true);

  const counts = getGroupCounts(SECTIONS, ['ielts'], ['asosiy', 'about']);
  assert.equal(counts.unvisited, 30);

  const top = getTopFocusedSections({
    sections: SECTIONS,
    durations: { ielts: 120, sat: 60, math: 30, asosiy: 10 },
    limit: 3,
  });
  assert.equal(top.length, 3);
  assert.equal(top[0].section.id, 'ielts');
  assert.equal(top[0].sharePercent, 100);
  assert.equal(top[1].sharePercent, 50);

  const summary = buildWorkspaceSummaryText({
    rankLevel: 3,
    rankTitle: 'Bilimdon',
    visitedCount: 18,
    totalCount: 32,
    totalSeconds: 185,
    pinnedCount: 4,
    notesCount: 2,
    activeSectionLabel: 'IELTS',
  });
  assert.ok(summary.includes('Lv.3 Bilimdon'));
  assert.ok(summary.includes('18/32'));
  assert.ok(summary.includes('3m 5s'));
});



