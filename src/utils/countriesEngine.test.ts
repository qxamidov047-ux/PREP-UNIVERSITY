import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLD_COUNTRIES,
  filterWorldCountries,
  findCountryByCca3,
  formatGdpBillions,
  getContinentCounts,
  getCountryArticle,
  getCountryFlagSvgUrl,
  getCountryGlobalStats,
} from './countriesEngine';

test('world countries dataset includes all 250 countries and territories across 7 continents', () => {
  assert.equal(WORLD_COUNTRIES.length, 250);
  const counts = getContinentCounts('all');
  assert.equal(counts.all, 250);
  assert.ok(counts.asia >= 45);
  assert.ok(counts.europe >= 50);
  assert.ok(counts.africa >= 50);
  assert.ok(counts['north-america'] >= 35);
  assert.ok(counts['south-america'] >= 12);
  assert.ok(counts.oceania >= 20);
  assert.ok(counts.antarctica >= 1);

  const sovereignCounts = getContinentCounts('sovereign');
  assert.equal(sovereignCounts.all, 194);
});

test('filterWorldCountries filters and sorts by GDP and Population cleanly', () => {
  const uz = filterWorldCountries({
    continent: 'asia',
    status: 'sovereign',
    query: 'tashkent',
    locale: 'uz',
  });
  assert.equal(uz.length, 1);
  assert.equal(uz[0].cc, 'UZ');
  assert.equal(getCountryFlagSvgUrl(uz[0].cc), 'https://flagcdn.com/uz.svg');

  const topGdp = filterWorldCountries({
    continent: 'all',
    status: 'sovereign',
    query: '',
    locale: 'en',
    sortBy: 'gdp-desc',
  });
  assert.equal(topGdp[0].cc, 'US');
  assert.equal(topGdp[1].cc, 'CN');

  const sortedArea = filterWorldCountries({
    continent: 'south-america',
    status: 'sovereign',
    query: '',
    locale: 'en',
    sortBy: 'area-desc',
  });
  assert.equal(sortedArea[0].cc, 'BR');
});

test('country global stats & 4-aspect articles produce rich localized data', () => {
  const uz = WORLD_COUNTRIES.find((c) => c.cc === 'UZ')!;
  const stats = getCountryGlobalStats(uz);
  assert.ok(stats.gdpRank && stats.gdpRank > 0);
  assert.ok(stats.defenseBudgetUsdB && stats.defenseBudgetUsdB > 1);
  assert.ok(stats.securityBlocs.includes('UN'));

  for (const aspect of ['economy', 'culture', 'history', 'security'] as const) {
    const article = getCountryArticle(uz, aspect, 'uz');
    assert.ok(article.title.length > 10);
    assert.ok(article.paragraphs.length >= 3);
    assert.equal(article.highlights.length, 4);
  }
  assert.equal(formatGdpBillions(30769.7, 'en'), '$30.77T');
});

test('findCountryByCca3 resolves border country codes', () => {
  const kaz = findCountryByCca3('KAZ');
  assert.ok(kaz);
  assert.equal(kaz.cc, 'KZ');
});
