import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOOK_TYPES_25,
  buildBookNoteDownloadText,
  buildFullBooksCatalog,
  filterAndSortCatalogBooks,
  paginateCatalogBooks,
  parseImportedBooksJson,
} from './booksCatalogEngine';
import { STUDY_LANGUAGE_TRACKS } from './communityExperienceEngine';

test('BOOK_TYPES_25 defines exactly 25 distinct categories and catalog contains 3,000+ books across 7 languages', () => {
  assert.equal(BOOK_TYPES_25.length, 25);
  assert.equal(new Set(BOOK_TYPES_25).size, 25);

  const catalog = buildFullBooksCatalog({});
  assert.ok(catalog.length >= 3012, `Expected >= 3012 books, got ${catalog.length}`);

  for (const lang of STUDY_LANGUAGE_TRACKS) {
    const count = catalog.filter((b) => b.languageCode === lang.code).length;
    assert.ok(count >= 400, `Expected >= 400 books for ${lang.code}, got ${count}`);
  }

  for (const type of BOOK_TYPES_25) {
    const count = catalog.filter((b) => b.bookType === type).length;
    assert.ok(count >= 100, `Expected >= 100 books for ${type}, got ${count}`);
  }
});

test('filterAndSortCatalogBooks filters by language, bookType, reading status, and search query', () => {
  const catalog = buildFullBooksCatalog({
    userStateMap: {
      'cat-sa-1-1': { saved: true, readPages: 45 },
    },
  });

  const arabicSaved = filterAndSortCatalogBooks({
    books: catalog,
    query: '',
    language: 'SA',
    bookType: BOOK_TYPES_25[0],
    status: 'saved',
    sortBy: 'featured',
  });
  assert.ok(arabicSaved.length >= 1);
  assert.ok(arabicSaved.every((b) => b.languageCode === 'SA' && b.saved));

  const pdfOnly = filterAndSortCatalogBooks({
    books: catalog,
    query: '',
    language: 'ALL',
    bookType: 'ALL',
    status: 'pdf',
    sortBy: 'featured',
  });
  assert.equal(pdfOnly.length, 9);
});

test('paginateCatalogBooks slices cleanly and parseImportedBooksJson validates JSON payloads', () => {
  const catalog = buildFullBooksCatalog({});
  const page1 = paginateCatalogBooks(catalog, 24);
  assert.equal(page1.visibleItems.length, 24);
  assert.equal(page1.hasMore, true);
  assert.equal(page1.remainingCount, catalog.length - 24);

  const parsed = parseImportedBooksJson(
    JSON.stringify([
      {
        title: 'CDI Band 8.5 Intensive',
        author: 'IELTS Lab',
        languageCode: 'EN',
        bookType: 'CDI / IELTS Prep',
        totalPages: 210,
      },
      {
        title: 'دليل القواعد',
        languageCode: 'SA',
        bookType: 'Grammar',
        totalPages: 180,
      },
    ]),
  );
  assert.equal(parsed.error, undefined);
  assert.equal(parsed.imported.length, 2);
  assert.equal(parsed.imported[1].languageCode, 'SA');

  const downloadText = buildBookNoteDownloadText(parsed.imported[1]);
  assert.ok(downloadText.includes('RTL'));
});
