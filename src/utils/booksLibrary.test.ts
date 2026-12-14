import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_BOOKS,
  filterBooksLibrary,
  mergeStoredBooks,
  type BookShelfItem,
} from './booksLibrary';

test('INITIAL_BOOKS includes all 9 unique PDF books with valid local asset paths', () => {
  const pdfBooks = INITIAL_BOOKS.filter((b) => Boolean(b.pdfUrl));
  assert.equal(pdfBooks.length, 9);
  for (const b of pdfBooks) {
    assert.ok(b.pdfUrl?.startsWith('/assets/aistudio/'));
    assert.ok(b.pdfUrl?.endsWith('.pdf'));
    assert.ok(b.totalPages > 0);
  }
  assert.ok(INITIAL_BOOKS.some((b) => b.title.includes('Bu Ummatning qizi')));
  assert.ok(INITIAL_BOOKS.some((b) => b.title.includes('Hokimyatning 48 qonuni')));
  assert.ok(INITIAL_BOOKS.some((b) => b.title.includes('Speaking A1')));
  assert.ok(INITIAL_BOOKS.some((b) => b.title.includes('Imomning maneken qizi')));
});

test('mergeStoredBooks preserves existing progress and appends newly bundled PDFs without duplicates', () => {
  const legacyStored: BookShelfItem[] = [
    {
      id: 'b1',
      title: 'The Design of Everyday Things',
      author: 'Don Norman',
      readPages: 300,
      totalPages: 368,
    },
  ];
  const merged = mergeStoredBooks(legacyStored, INITIAL_BOOKS);
  const b1 = merged.find((b) => b.id === 'b1');
  assert.equal(b1?.readPages, 300);
  assert.equal(b1?.category, 'design');
  assert.equal(merged.length, INITIAL_BOOKS.length);
  const pdfCount = merged.filter((b) => Boolean(b.pdfUrl)).length;
  assert.equal(pdfCount, 9);
});

test('filterBooksLibrary filters by PDF tag, category, and text search', () => {
  const onlyPdfs = filterBooksLibrary({ books: INITIAL_BOOKS, query: '', filter: 'pdf' });
  assert.equal(onlyPdfs.length, 9);

  const nuriddin = filterBooksLibrary({ books: INITIAL_BOOKS, query: 'Nuriddin', filter: 'all' });
  assert.equal(nuriddin.length, 1);
  assert.equal(nuriddin[0].id, 'pdf-bu-ummatning-qizi');

  const strategy = filterBooksLibrary({ books: INITIAL_BOOKS, query: '', filter: 'strategy' });
  assert.equal(strategy.length, 2);
});
