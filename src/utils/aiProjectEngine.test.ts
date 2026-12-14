import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_SAVED_AI_PROJECTS,
  PROJECT_TEMPLATE_CATALOG,
  filterProjectTemplates,
  generateAiProjectBrief,
  generateProjectNameVariants,
} from './aiProjectEngine';

test('PROJECT_TEMPLATE_CATALOG contains over 400 templates across all 8 categories', () => {
  assert.ok(PROJECT_TEMPLATE_CATALOG.length >= 400);
  const categories = new Set(PROJECT_TEMPLATE_CATALOG.map((t) => t.category));
  assert.equal(categories.size, 8);
});

test('filterProjectTemplates filters by category, type, and search query cleanly', () => {
  const talimQuiz = filterProjectTemplates({
    category: 'talim',
    projectType: 'Activity',
    query: 'quiz',
  });
  assert.ok(talimQuiz.length >= 1);
  assert.ok(talimQuiz.every((t) => t.category === 'talim' && t.projectType === 'Activity'));
});

test('generateAiProjectBrief creates 10 name variants, README, HTML preview, MVP vs Pro, and Roadmap', () => {
  const names = generateProjectNameVariants('MedCare', 'App');
  assert.equal(names.length, 10);

  const brief = generateAiProjectBrief({
    topic: 'SAT Grammar Bot',
    goal: 'Improve student scores fast',
    audience: 'High school students',
    projectType: 'Bot',
    category: 'ai-tools',
    style: 'glass',
    pages: ['Home', 'Quiz', 'Stats'],
  });
  assert.equal(brief.nameVariants.length, 10);
  assert.ok(brief.mvpFeatures.length >= 3);
  assert.ok(brief.proFeatures.length >= 3);
  assert.ok(brief.userStories.length >= 3);
  assert.ok(brief.roadmap.length === 3);
  assert.ok(brief.risks.length >= 3);
  assert.ok(brief.readmeMarkdown.includes('SAT Grammar Bot'));
  assert.ok(brief.htmlPreview.includes('<!doctype html>'));
  assert.ok(INITIAL_SAVED_AI_PROJECTS.length >= 3);
});
