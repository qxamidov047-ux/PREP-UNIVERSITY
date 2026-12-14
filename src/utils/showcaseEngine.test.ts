import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_ABOUT_PROFILE,
  INITIAL_EXPERIENCES,
} from './portfolioEngine';
import {
  INITIAL_ACTIVITIES,
  INITIAL_CERTIFICATES,
  INITIAL_GALLERY_MEDIA,
  INITIAL_TESTIMONIALS,
  buildCertificatePrintHtml,
  computeTestimonialAggregateRating,
  filterActivities,
  filterCertificates,
  filterGalleryMedia,
  filterTestimonials,
  getAdjacentGalleryMediaId,
  hasExperienceOverlap,
  syncCertificatesWithAboutScores,
} from './showcaseEngine';

test('syncCertificatesWithAboutScores aligns IELTS and SAT badges with About scores', () => {
  const synced = syncCertificatesWithAboutScores(INITIAL_CERTIFICATES, {
    ieltsScore: 8.5,
    satScore: 1520,
  });
  const ielts = synced.find((c) => c.linkedScoreType === 'ielts');
  const sat = synced.find((c) => c.linkedScoreType === 'sat');
  assert.equal(ielts?.scoreOrLevel, 'Band 8.5 (C2)');
  assert.equal(sat?.scoreOrLevel, 'SAT 1520');
});

test('filterCertificates orders featured items first and filters by category', () => {
  const exams = filterCertificates(INITIAL_CERTIFICATES, 'exam');
  assert.equal(exams.length, 2);
  assert.ok(exams.every((c) => c.category === 'exam'));

  const allSorted = filterCertificates(INITIAL_CERTIFICATES, 'all');
  assert.equal(allSorted[0].featured, true);
  assert.equal(allSorted[allSorted.length - 1].featured, false);

  const html = buildCertificatePrintHtml(allSorted[0], INITIAL_ABOUT_PROFILE.fullName);
  assert.ok(html.includes(INITIAL_ABOUT_PROFILE.fullName));
  assert.ok(html.includes(allSorted[0].title));
});

test('filterActivities sorts active items first and verifies non-duplication with Experiences', () => {
  const clubs = filterActivities(INITIAL_ACTIVITIES, 'club');
  assert.equal(clubs.length, 1);
  assert.equal(clubs[0].isActive, true);

  for (const act of INITIAL_ACTIVITIES) {
    assert.equal(hasExperienceOverlap(act, INITIAL_EXPERIENCES), false);
  }
});

test('filterGalleryMedia and getAdjacentGalleryMediaId handle categories and wrapping cleanly', () => {
  const projectsAndWorkflow = filterGalleryMedia(INITIAL_GALLERY_MEDIA, 'projects');
  assert.equal(projectsAndWorkflow.length, 2);

  const beforeAfter = filterGalleryMedia(INITIAL_GALLERY_MEDIA, 'before-after');
  assert.equal(beforeAfter.length, 1);
  assert.ok(beforeAfter[0].beforeImageUrl);

  const next = getAdjacentGalleryMediaId(INITIAL_GALLERY_MEDIA, INITIAL_GALLERY_MEDIA[0].id, 'next');
  assert.equal(next, INITIAL_GALLERY_MEDIA[1].id);
  const prev = getAdjacentGalleryMediaId(INITIAL_GALLERY_MEDIA, INITIAL_GALLERY_MEDIA[0].id, 'prev');
  assert.equal(prev, INITIAL_GALLERY_MEDIA[INITIAL_GALLERY_MEDIA.length - 1].id);
});

test('filterTestimonials and computeTestimonialAggregateRating calculate rating accurately', () => {
  const stats = computeTestimonialAggregateRating(INITIAL_TESTIMONIALS);
  assert.equal(stats.total, 4);
  assert.ok(stats.average >= 4.8);

  const videoOnly = filterTestimonials(INITIAL_TESTIMONIALS, 'video');
  assert.equal(videoOnly.length, 1);
  assert.equal(videoOnly[0].mediaType, 'video');

  const fiveStar = filterTestimonials(INITIAL_TESTIMONIALS, '5star');
  assert.equal(fiveStar.length, 3);
});
