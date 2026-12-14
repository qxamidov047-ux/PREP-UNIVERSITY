import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_SEO_CONFIG,
  buildRobotsTxt,
  buildSchemaOrgJsonLd,
  buildSectionUrlPath,
  buildSitemapXml,
  getPublicIndexableRoutes,
  getRouteSeoMeta,
  resolveSectionFromLocation,
  sanitizeVerificationToken,
} from './seoEngine.ts';

test('resolveSectionFromLocation resolves clean URL paths and falls back to hash cleanly', () => {
  assert.equal(resolveSectionFromLocation('/', ''), 'asosiy');
  assert.equal(resolveSectionFromLocation('/universities', ''), 'universities');
  assert.equal(resolveSectionFromLocation('/flags-countries/', ''), 'flags-countries');
  assert.equal(resolveSectionFromLocation('/', '#ielts'), 'ielts');
  assert.equal(resolveSectionFromLocation('/non-existent-route', ''), 'asosiy');
  assert.equal(buildSectionUrlPath('asosiy'), '/');
  assert.equal(buildSectionUrlPath('universities'), '/universities');
});

test('sanitizeVerificationToken extracts content from meta tag snippets and blocks scripts', () => {
  assert.equal(sanitizeVerificationToken('abc123_XYZ-99'), 'abc123_XYZ-99');
  assert.equal(
    sanitizeVerificationToken('<meta name="yandex-verification" content="9a8b7c6d5e4f3210" />'),
    '9a8b7c6d5e4f3210',
  );
  assert.equal(sanitizeVerificationToken('<script>alert(1)</script>'), '');
});

test('buildSitemapXml and buildRobotsTxt include public routes and exclude admin-panel', () => {
  const routes = getPublicIndexableRoutes();
  assert.ok(routes.some((r) => r.path === '/universities'));
  assert.ok(!routes.some((r) => r.id === 'admin-panel'));

  const robots = buildRobotsTxt('https://example.com');
  assert.ok(robots.includes('User-agent: Yandex'));
  assert.ok(robots.includes('Disallow: /admin-panel'));
  assert.ok(robots.includes('Sitemap: https://example.com/sitemap.xml'));

  const xml = buildSitemapXml('https://example.com', '2026-12-06T00:00:00Z');
  assert.ok(xml.includes('<loc>https://example.com/</loc>'));
  assert.ok(xml.includes('<loc>https://example.com/universities</loc>'));
  assert.ok(!xml.includes('admin-panel'));
});

test('getRouteSeoMeta and buildSchemaOrgJsonLd generate clean canonical data and escape tags', () => {
  const meta = getRouteSeoMeta('universities', DEFAULT_SEO_CONFIG, 'https://example.com');
  assert.equal(meta.canonicalUrl, 'https://example.com/universities');
  assert.ok(meta.title.includes('Top 2000'));

  const aboutMeta = getRouteSeoMeta('about', DEFAULT_SEO_CONFIG, 'https://example.com');
  assert.equal(aboutMeta.canonicalUrl, 'https://example.com/about');
  assert.ok(aboutMeta.description.includes('Student developer'));
  assert.ok(aboutMeta.description.includes('SAT 1450'));

  const ld = buildSchemaOrgJsonLd(
    'asosiy',
    { ...DEFAULT_SEO_CONFIG, siteName: 'Test <script>' },
    'https://example.com',
  );
  assert.ok(!ld.includes('<script>'));
  assert.ok(ld.includes('\\u003cscript>'));
});
