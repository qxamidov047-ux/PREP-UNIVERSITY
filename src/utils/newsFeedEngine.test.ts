import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_NEWS_ITEMS,
  filterNewsItems,
  ingestIncomingNewsItem,
  parseFeedPayloadJson,
  resolveNewsDirection,
} from './newsFeedEngine';

test('ingestIncomingNewsItem respects Auto-Publish vs Review & Publish workflow', () => {
  const autoItem = ingestIncomingNewsItem(
    {
      title: 'BBC World Science Update',
      summary: 'Breakthrough in AI language assessment.',
      sourceName: 'BBC',
      sourceUrl: 'https://www.bbc.com/news/science',
      languageCode: 'EN',
      category: 'Technology',
    },
    'auto',
  );
  assert.equal(autoItem.status, 'published');

  const reviewItem = ingestIncomingNewsItem(
    {
      title: 'NYT Editorial Pending Review',
      summary: 'Global education policy outlook.',
      sourceName: 'NYT',
      sourceUrl: 'javascript:alert(1)',
      languageCode: 'EN',
      category: 'Education',
    },
    'review',
  );
  assert.equal(reviewItem.status, 'pending');
  assert.equal(reviewItem.sourceUrl, 'https://www.bbc.com/news');
});

test('filterNewsItems handles published vs pending, source filter, language RTL, and search', () => {
  const pending = filterNewsItems(INITIAL_NEWS_ITEMS, {
    status: 'pending',
    query: '',
    source: 'ALL',
    language: 'ALL',
    bookmarkedOnly: false,
  });
  assert.equal(pending.length, 1);

  const arabicNews = filterNewsItems(INITIAL_NEWS_ITEMS, {
    status: 'published',
    query: '',
    source: 'BBC',
    language: 'SA',
    bookmarkedOnly: false,
  });
  assert.equal(arabicNews.length, 1);
  assert.equal(resolveNewsDirection(arabicNews[0]), 'rtl');
});

test('parseFeedPayloadJson imports multiple RSS/JSON feed items cleanly', () => {
  const parsed = parseFeedPayloadJson(
    JSON.stringify({
      items: [
        { title: 'Euronews Campus Special', description: 'New exchange grants.', link: 'https://www.euronews.com' },
        { title: 'أخبار التعليم العالي', description: 'مبادرة جامعية جديدة', languageCode: 'SA' },
      ],
    }),
    'Euronews',
    'FR',
    'review',
  );
  assert.equal(parsed.error, undefined);
  assert.equal(parsed.items.length, 2);
  assert.equal(parsed.items[0].status, 'pending');
  assert.equal(parsed.items[1].languageCode, 'SA');
});
