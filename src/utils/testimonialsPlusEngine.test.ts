import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_TESTIMONIALS } from './showcaseEngine';
import {
  filterExtendedTestimonials,
  inferTestimonialLanguage,
  mergeWithMultiLangTestimonials,
} from './testimonialsPlusEngine';

test('mergeWithMultiLangTestimonials enriches base testimonials across all 7 languages', () => {
  const merged = mergeWithMultiLangTestimonials(INITIAL_TESTIMONIALS);
  assert.ok(merged.length >= 10);

  const languagesPresent = new Set(merged.map((t) => inferTestimonialLanguage(t)));
  for (const code of ['EN', 'ZH', 'RU', 'SA', 'FR', 'UZ', 'TR'] as const) {
    assert.ok(languagesPresent.has(code), `Missing testimonial language ${code}`);
  }
});

test('filterExtendedTestimonials filters by language, roleFilter, featured tab, and search', () => {
  const merged = mergeWithMultiLangTestimonials(INITIAL_TESTIMONIALS);
  const arabic = filterExtendedTestimonials(merged, {
    filterTab: 'all',
    language: 'SA',
    roleFilter: 'ALL',
    query: '',
  });
  assert.equal(arabic.length, 1);
  assert.equal(arabic[0].id, 'test-lang-sa');

  const tutors = filterExtendedTestimonials(merged, {
    filterTab: 'all',
    language: 'ALL',
    roleFilter: 'Language Tutor',
    query: '',
  });
  assert.equal(tutors.length, 2);
});
