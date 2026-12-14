import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_LIBRARY_ARTICLES,
  MAX_LOCAL_PDF_BYTES,
  buildPrintableArticleHtml,
  filterLibraryArticles,
  getRelatedArticles,
  gradeArticleQuiz,
  validatePdfUploadSize,
} from './articlesLibraryEngine';

test('INITIAL_LIBRARY_ARTICLES includes all 7 languages and valid quizzes/vocab', () => {
  const langs = new Set(INITIAL_LIBRARY_ARTICLES.map((a) => a.languageCode));
  assert.deepEqual([...langs].sort(), ['EN', 'FR', 'RU', 'SA', 'TR', 'UZ', 'ZH']);
  assert.ok(INITIAL_LIBRARY_ARTICLES.every((a) => a.quiz.length >= 1 && a.vocab.length >= 1));
});

test('filterLibraryArticles filters by language, difficulty, bookmark, and search query', () => {
  const enOnly = filterLibraryArticles(INITIAL_LIBRARY_ARTICLES, {
    query: '',
    language: 'EN',
    status: 'all',
    difficulty: 'all',
  });
  assert.equal(enOnly.length, 1);
  assert.equal(enOnly[0].id, 'art-en-cdi-reading');

  const bookmarked = filterLibraryArticles(INITIAL_LIBRARY_ARTICLES, {
    query: '',
    language: 'all',
    status: 'bookmarked',
    difficulty: 'all',
  });
  assert.equal(bookmarked.length, 2);

  const searchHit = filterLibraryArticles(INITIAL_LIBRARY_ARTICLES, {
    query: 'HSK 4',
    language: 'all',
    status: 'all',
    difficulty: 'all',
  });
  assert.equal(searchHit.length, 1);
  assert.equal(searchHit[0].languageCode, 'ZH');
});

test('gradeArticleQuiz, getRelatedArticles, buildPrintableArticleHtml, and validatePdfUploadSize behave cleanly', () => {
  const art = INITIAL_LIBRARY_ARTICLES[0];
  const pass = gradeArticleQuiz(art.quiz, { 'q-en-1': 1, 'q-en-2': 1 });
  assert.equal(pass.correct, 2);
  assert.equal(pass.passed, true);

  const fail = gradeArticleQuiz(art.quiz, { 'q-en-1': 0, 'q-en-2': 0 });
  assert.equal(fail.correct, 0);
  assert.equal(fail.passed, false);

  const related = getRelatedArticles(INITIAL_LIBRARY_ARTICLES, art.id, 'EN');
  assert.equal(related.length, 3);
  assert.ok(related.every((r) => r.id !== art.id));

  const saArt = INITIAL_LIBRARY_ARTICLES.find((a) => a.languageCode === 'SA')!;
  const html = buildPrintableArticleHtml(saArt);
  assert.ok(html.includes('dir="rtl"'));
  assert.ok(html.includes(saArt.title));

  assert.equal(validatePdfUploadSize(500_000).ok, true);
  assert.equal(validatePdfUploadSize(MAX_LOCAL_PDF_BYTES + 10).ok, false);
});
