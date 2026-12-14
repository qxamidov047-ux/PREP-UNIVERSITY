import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_ABOUT_PROFILE,
  INITIAL_EXPERIENCES,
  INITIAL_SMART_GOALS,
  INITIAL_TIMELINE_MILESTONES,
  buildAboutCvMarkdown,
  computeGoalProgressFromChecklist,
  filterExperiences,
  generateAiGoalBreakdown,
  sortTimelineMilestones,
} from './portfolioEngine';

test('INITIAL_ABOUT_PROFILE and Experiences maintain consistent metrics', () => {
  assert.ok(INITIAL_ABOUT_PROFILE.fullName.includes('Azizbek'));
  assert.ok(INITIAL_ABOUT_PROFILE.ieltsScore >= 7.5);
  assert.ok(INITIAL_ABOUT_PROFILE.satScore >= 1450);
  assert.ok(INITIAL_ABOUT_PROFILE.skills.some((s) => s.group === 'hard'));
  assert.ok(INITIAL_ABOUT_PROFILE.skills.some((s) => s.group === 'soft'));
  assert.ok(INITIAL_ABOUT_PROFILE.skills.some((s) => s.group === 'tools'));
  assert.ok(INITIAL_EXPERIENCES.length >= 6);
  assert.ok(INITIAL_EXPERIENCES.some((e) => e.isCurrent));
});

test('filterExperiences filters by type, domain, and year cleanly', () => {
  const teaching = filterExperiences(INITIAL_EXPERIENCES, {
    type: 'teaching',
    domain: 'all',
    year: 'all',
  });
  assert.equal(teaching.length, 1);
  assert.equal(teaching[0].domain, 'education');

  const onlyIt2025 = filterExperiences(INITIAL_EXPERIENCES, {
    type: 'all',
    domain: 'it',
    year: 2025,
  });
  assert.equal(onlyIt2025.length, 1);
  assert.equal(onlyIt2025[0].id, 'exp-edupulse');
});

test('computeGoalProgressFromChecklist and generateAiGoalBreakdown work accurately', () => {
  const pct = computeGoalProgressFromChecklist([
    { id: '1', text: 'A', done: true },
    { id: '2', text: 'B', done: false },
    { id: '3', text: 'C', done: true },
    { id: '4', text: 'D', done: false },
  ]);
  assert.equal(pct, 50);

  const ai = generateAiGoalBreakdown('SAT 1550+', 'study', 'uz');
  assert.equal(ai.steps.length, 5);
  assert.ok(ai.weeklyPlan.length >= 4);
  assert.ok(ai.blockerAnalysis.includes('SAT 1550+'));
});

test('sortTimelineMilestones orders newest/vision first and buildAboutCvMarkdown generates valid CV', () => {
  const sorted = sortTimelineMilestones(INITIAL_TIMELINE_MILESTONES);
  assert.equal(sorted[0].year, 2027);
  assert.equal(sorted[sorted.length - 1].year, 2023);

  const md = buildAboutCvMarkdown(
    INITIAL_ABOUT_PROFILE,
    INITIAL_EXPERIENCES,
    INITIAL_SMART_GOALS,
    18,
  );
  assert.ok(md.includes('Azizbek Karimov'));
  assert.ok(md.includes('18+ Loyiha'));
  assert.ok(md.includes('Glass Studio Labs'));
});
