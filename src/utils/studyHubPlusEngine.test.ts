import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_SMART_GOALS, INITIAL_TIMELINE_MILESTONES } from './portfolioEngine';
import {
  FOCUS_TIMER_PROFILES,
  INITIAL_LANGUAGE_NOTES,
  QUICK_JUMP_SHORTCUTS,
  buildContinueLearningCards,
  filterLanguageNotes,
  resolveStudyHubDirection,
} from './studyHubPlusEngine';

test('Study Hub focus profiles include 25/5 and 50/10 and shortcuts include all core sections', () => {
  assert.equal(FOCUS_TIMER_PROFILES.length, 2);
  assert.equal(FOCUS_TIMER_PROFILES[0].focusSeconds, 1500);
  assert.equal(FOCUS_TIMER_PROFILES[1].focusSeconds, 3000);
  const ids = QUICK_JUMP_SHORTCUTS.map((s) => s.sectionId);
  for (const required of ['languages', 'goals', 'timeline', 'articles', 'books', 'activities', 'certificates'] as const) {
    assert.ok(ids.includes(required), `Missing quick jump ${required}`);
  }
});

test('resolveStudyHubDirection applies rtl strictly for SA or Arabic script', () => {
  assert.equal(resolveStudyHubDirection('SA', 'English fallback'), 'rtl');
  assert.equal(resolveStudyHubDirection('EN', 'Academic Reading'), 'ltr');
  assert.equal(resolveStudyHubDirection('EN', 'اللغة العربية'), 'rtl');
});

test('buildContinueLearningCards prioritizes active language items across goals, books, and milestones', () => {
  const cards = buildContinueLearningCards({
    activeLang: 'SA',
    goals: INITIAL_SMART_GOALS,
    books: [
      {
        id: 'b-uz',
        title: 'Test UZ Book',
        author: 'Author A',
        readPages: 10,
        totalPages: 100,
        languageCode: 'UZ',
      },
      {
        id: 'b-sa',
        title: 'دليل القراءة السريعة',
        author: 'Author B',
        readPages: 5,
        totalPages: 50,
        languageCode: 'SA',
      },
    ],
    milestones: INITIAL_TIMELINE_MILESTONES,
  });

  assert.equal(cards.length, 3);
  const bookCard = cards.find((c) => c.kind === 'book');
  assert.ok(bookCard);
  assert.equal(bookCard?.languageCode, 'SA');
  assert.equal(bookCard?.dir, 'rtl');
});

test('filterLanguageNotes filters accurately per language', () => {
  const saNotes = filterLanguageNotes(INITIAL_LANGUAGE_NOTES, 'SA');
  assert.ok(saNotes.length >= 1);
  assert.ok(saNotes.every((n) => n.languageCode === 'SA'));
  assert.equal(filterLanguageNotes(INITIAL_LANGUAGE_NOTES, 'ALL').length, INITIAL_LANGUAGE_NOTES.length);
});
