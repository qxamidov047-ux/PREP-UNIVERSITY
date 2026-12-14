import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IELTS_TOTAL_GENERATED_MOCKS,
  countWords,
  filterIeltsMocks,
  formatMockCode,
  generateIeltsMockFull,
  getAllGeneratedIeltsMockSummaries,
  gradeIeltsMockAttempt,
  recommendNextIeltsMock,
} from './ieltsMockEngine';

test('getAllGeneratedIeltsMockSummaries returns exactly 1,000 deterministic mocks #0001..#1000', () => {
  const all = getAllGeneratedIeltsMockSummaries();
  assert.equal(all.length, IELTS_TOTAL_GENERATED_MOCKS);
  assert.equal(all[0].code, '#0001');
  assert.equal(all[999].code, '#1000');
  assert.equal(formatMockCode(42), '#0042');
});

test('filterIeltsMocks jumps accurately by mock number and track', () => {
  const all = getAllGeneratedIeltsMockSummaries();
  const jump = filterIeltsMocks(all, {
    track: 'ALL',
    tier: 'ALL',
    query: '#0777',
  });
  assert.equal(jump.length, 1);
  assert.equal(jump[0].mockNumber, 777);

  const gt = filterIeltsMocks(all, {
    track: 'General Training',
    tier: 'ALL',
    query: '',
  });
  assert.equal(gt.length, 200);
});

test('recommendNextIeltsMock detects weakest skill and picks uncompleted mock matching target tier', () => {
  const all = getAllGeneratedIeltsMockSummaries();
  const rec = recommendNextIeltsMock({
    currentScores: { listening: 8.0, reading: 7.5, writing: 6.0, speaking: 7.0 },
    targetBand: 7.5,
    allMocks: all,
    completedMockIds: ['mock-0002'],
  });
  assert.equal(rec.weakestSkill, 'writing');
  assert.equal(rec.mock.targetBandTier, '7.0–7.5');
  assert.notEqual(rec.mock.id, 'mock-0002');
});

test('gradeIeltsMockAttempt scores answers, counts writing words, and emits IELTS Mistake Vault entries', () => {
  const all = getAllGeneratedIeltsMockSummaries();
  const full = generateIeltsMockFull(all[0]);
  assert.equal(full.listeningParts.length, 4);
  assert.equal(full.questions.length, 6);

  const answers: Record<string, number> = {};
  full.questions.forEach((q, idx) => {
    answers[q.id] = idx === 0 ? (q.correctIndex + 1) % 4 : q.correctIndex;
  });
  const graded = gradeIeltsMockAttempt({
    mock: full,
    mode: 'exam',
    answers,
    writingTask1Text: 'word '.repeat(155),
    writingTask2Text: 'essay '.repeat(260),
  });
  assert.equal(graded.attempt.correctCount, 5);
  assert.equal(graded.mistakes.length, 1);
  assert.equal(graded.mistakes[0].subject, 'IELTS');
  assert.equal(countWords('one   two\nthree'), 3);
  assert.ok(graded.attempt.writingBand === 7.5);
});
