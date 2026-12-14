import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateSafeMathExpression,
  isNumericAnswerMatch,
  countTextWords,
  formatNumberedCode,
  createSyncedMistakePair,
} from './examMockShared';
import {
  SAT_DOMAINS,
  getAllSatMocks,
  generateSatMockFull,
  filterSatMocks,
  computeSatAdaptiveRouting,
  recommendNextSatMock,
  buildSatScoreGapPlan,
  gradeSatMockAttempt,
} from './satMockEngine';
import {
  CEFR_LEVELS,
  getAllCefrMocks,
  resolveCefrDirection,
  generateCefrMockFull,
  filterCefrMocks,
  recommendNextCefrMock,
  buildCefrGapRoadmap,
  gradeCefrMockAttempt,
} from './cefrMockEngine';
import {
  AP_CATEGORIES,
  getAllApMocks,
  resolveApDirection,
  generateApMockFull,
  filterApMocks,
  recommendNextApMock,
  buildApGapRoadmap,
  gradeApMockAttempt,
} from './apMockEngine';
import {
  MATH_DOMAINS,
  SCIENCE_DISCIPLINES,
  getAllStemMocks,
  resolveStemDirection,
  generateStemMockFull,
  filterStemMocks,
  recommendNextStemMock,
  buildStemGapRoadmap,
  gradeStemMockAttempt,
} from './stemMockEngine';

test('examMockShared safe math parser & numeric matching', () => {
  assert.equal(evaluateSafeMathExpression('2 + 3 * 4'), 14);
  assert.equal(evaluateSafeMathExpression('(2 + 3) * 4'), 20);
  assert.equal(evaluateSafeMathExpression('sqrt(16) + 2^3'), 12);
  assert.equal(evaluateSafeMathExpression('sin(0) + cos(0)'), 1);
  assert.equal(evaluateSafeMathExpression('log(100) + ln(e)'), 3);
  assert.equal(evaluateSafeMathExpression('abs(-7.5)'), 7.5);
  assert.equal(evaluateSafeMathExpression('1.5e2'), 150);
  assert.equal(evaluateSafeMathExpression('pi * 2'), 6.283185);
  assert.equal(evaluateSafeMathExpression('10 / 0'), null);
  assert.equal(evaluateSafeMathExpression('sqrt(-4)'), null);
  assert.equal(evaluateSafeMathExpression('process.exit()'), null);

  assert.equal(isNumericAnswerMatch('3/4', 0.75), true);
  assert.equal(isNumericAnswerMatch('0.75', '3/4'), true);
  assert.equal(isNumericAnswerMatch('1.5e2', 150), true);
  assert.equal(isNumericAnswerMatch('', 10), false);
  assert.equal(countTextWords('  one two   three  '), 3);
  assert.equal(formatNumberedCode(42), '#0042');

  const pair = createSyncedMistakePair({
    platform: 'cefr',
    subject: 'General',
    mockId: 'cefr-mock-0001',
    mockCode: '#0001',
    domain: 'EN READING',
    mistakeType: 'Inference',
    question: 'Sample Q',
    chosenAnswer: 'A',
    correctAnswer: 'B',
    explanation: 'Because B',
  });
  assert.equal(pair.domainRecord.platform, 'cefr');
  assert.equal(pair.globalEntry.subject, 'General');
  assert.ok(pair.globalEntry.question.includes('[CEFR #0001'));
});

test('Digital SAT 1000 mocks, adaptive routing, grading & mistake vault', () => {
  const all = getAllSatMocks();
  assert.equal(all.length, 1000);
  assert.equal(all[0].code, '#0001');
  assert.equal(all[999].code, '#1000');

  // Ensure all 8 domains appear across catalog
  const seenDomains = new Set<string>();
  for (const m of all.slice(0, 16)) {
    seenDomains.add(m.rwFocusDomain);
    seenDomains.add(m.mathFocusDomain);
  }
  for (const d of SAT_DOMAINS) {
    assert.ok(seenDomains.has(d), `Missing SAT domain: ${d}`);
  }

  assert.equal(computeSatAdaptiveRouting(2, 2), 'Harder (Adaptive Boost)');
  assert.equal(computeSatAdaptiveRouting(0, 2), 'Standard');

  const fullHard = generateSatMockFull(all[41], true, true);
  assert.equal(fullHard.questions.length, 8);
  assert.ok(fullHard.questions.some((q) => q.answerType === 'spr'));
  assert.ok(fullHard.questions.some((q) => q.moduleId === 'rw-2' && q.passage?.includes('Harder Module 2')));

  const filtered = filterSatMocks(all, { range: 'ALL', domain: 'ALL', query: '#0042' });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].mockNumber, 42);

  const rec = recommendNextSatMock({
    currentRw: 650,
    currentMath: 710,
    targetTotal: 1500,
    allMocks: all,
    completedMockIds: [all[0].id],
  });
  assert.equal(rec.weakestSection, 'Reading & Writing');
  assert.ok(rec.mock.id !== all[0].id);

  assert.ok(buildSatScoreGapPlan(650, 710, 1500).length >= 2);
  assert.equal(buildSatScoreGapPlan(780, 790, 1550).length, 1);

  // Grade perfect answers vs wrong SPR
  const mcqAnswers: Record<string, number> = {};
  const sprAnswers: Record<string, string> = {};
  for (const q of fullHard.questions) {
    if (q.answerType === 'mcq' && q.correctIndex !== undefined) {
      mcqAnswers[q.id] = q.correctIndex;
    } else if (q.answerType === 'spr' && q.expectedNumeric !== undefined) {
      sprAnswers[q.id] = q.expectedNumeric;
    }
  }
  const perfectRes = gradeSatMockAttempt({
    mock: fullHard,
    mode: 'exam',
    mcqAnswers,
    sprAnswers,
  });
  assert.equal(perfectRes.attempt.totalScore, 1600);
  assert.equal(perfectRes.domainMistakes.length, 0);

  // Introduce 1 SPR mistake and verify Mistake Vault capture
  const firstSpr = fullHard.questions.find((q) => q.answerType === 'spr')!;
  sprAnswers[firstSpr.id] = '99999';
  const wrongRes = gradeSatMockAttempt({
    mock: fullHard,
    mode: 'practice',
    mcqAnswers,
    sprAnswers,
  });
  assert.equal(wrongRes.domainMistakes.length, 1);
  assert.equal(wrongRes.globalMistakes.length, 1);
  assert.equal(wrongRes.domainMistakes[0].mistakeType, 'SPR Calculation');
});

test('CEFR 1000 mocks across 7 languages, SA RTL, grading & roadmap', () => {
  const all = getAllCefrMocks();
  assert.equal(all.length, 1000);
  assert.equal(resolveCefrDirection('SA'), 'rtl');
  assert.equal(resolveCefrDirection('EN'), 'ltr');

  const saMock = all.find((m) => m.languageCode === 'SA')!;
  assert.ok(saMock);
  const fullSa = generateCefrMockFull(saMock);
  assert.equal(fullSa.listeningParts.length, 3);
  assert.equal(fullSa.readingPassages.length, 2);
  assert.equal(fullSa.questions.length, 4);
  assert.ok(/[\u0600-\u06FF]/.test(fullSa.writingPrompt));

  const filteredSa = filterCefrMocks(all, { level: 'ALL', language: 'SA', query: '' });
  assert.ok(filteredSa.length > 100);

  const rec = recommendNextCefrMock({
    currentLevel: 'B2',
    targetLevel: 'C1',
    languageFilter: 'SA',
    skillEstimates: { listening: 'B2', reading: 'C1', writing: 'B1', speaking: 'B2' },
    allMocks: all,
    completedMockIds: [],
  });
  assert.equal(rec.weakestSkill, 'writing');
  assert.equal(rec.mock.languageCode, 'SA');
  assert.ok(buildCefrGapRoadmap('B1', 'C1').length === 3);

  const answers: Record<string, number> = {};
  for (const q of fullSa.questions) {
    answers[q.id] = q.correctIndex;
  }
  const graded = gradeCefrMockAttempt({
    mock: fullSa,
    mode: 'exam',
    answers,
    writingText: Array.from({ length: 130 }, () => 'word').join(' '),
  });
  assert.equal(graded.attempt.scorePercent, 100);
  assert.ok(CEFR_LEVELS.includes(graded.attempt.overallLevel));
  assert.equal(graded.domainMistakes.length, 0);
});

test('AP 1000 mocks across 6 categories, MCQ+FRQ grading & AP 1-5 scale', () => {
  const all = getAllApMocks();
  assert.equal(all.length, 1000);
  assert.equal(resolveApDirection('SA'), 'rtl');

  const cats = new Set(all.slice(0, 12).map((m) => m.category));
  for (const c of AP_CATEGORIES) {
    assert.ok(cats.has(c), `Missing AP category: ${c}`);
  }

  const full = generateApMockFull(all[0]);
  assert.equal(full.mcqQuestions.length, 4);
  assert.equal(full.frqRubric.length, 3);

  const filtered = filterApMocks(all, {
    category: 'Math & Computer Science',
    language: 'ALL',
    query: '#0001',
  });
  assert.equal(filtered.length, 1);

  const rec = recommendNextApMock({
    currentApScore: 3,
    targetApScore: 5,
    weakestSection: 'FRQ',
    preferredCategory: 'Sciences',
    allMocks: all,
    completedMockIds: [],
  });
  assert.equal(rec.mock.category, 'Sciences');
  assert.ok(buildApGapRoadmap(3, 5).length === 3);

  const mcqAnswers: Record<string, number> = {};
  for (const q of full.mcqQuestions) mcqAnswers[q.id] = q.correctIndex;
  const graded5 = gradeApMockAttempt({
    mock: full,
    mode: 'exam',
    mcqAnswers,
    frqText: Array.from({ length: 70 }, () => 'analysis').join(' '),
    checkedRubricIds: full.frqRubric.map((r) => r.id),
  });
  assert.equal(graded5.attempt.apScore, 5);
  assert.equal(graded5.domainMistakes.length, 0);

  // Blank FRQ + 1 wrong MCQ triggers Mistake Vault
  mcqAnswers[full.mcqQuestions[0].id] = (full.mcqQuestions[0].correctIndex + 1) % 4;
  const gradedLow = gradeApMockAttempt({
    mock: full,
    mode: 'practice',
    mcqAnswers,
    frqText: '',
    checkedRubricIds: [],
  });
  assert.ok(gradedLow.domainMistakes.length >= 2);
});

test('Math & Science STEM 1000 mocks each, Arabic RTL, exact numeric grading & vault', () => {
  const mathMocks = getAllStemMocks('math');
  const sciMocks = getAllStemMocks('science');
  assert.equal(mathMocks.length, 1000);
  assert.equal(sciMocks.length, 1000);
  assert.equal(resolveStemDirection('SA'), 'rtl');

  const mathDom = new Set(mathMocks.slice(0, 12).map((m) => m.domain));
  for (const d of MATH_DOMAINS) assert.ok(mathDom.has(d));

  const sciDom = new Set(sciMocks.slice(0, 10).map((m) => m.domain));
  for (const d of SCIENCE_DISCIPLINES) assert.ok(sciDom.has(d));

  const mathSa = mathMocks.find((m) => m.languageCode === 'SA')!;
  const sciSa = sciMocks.find((m) => m.languageCode === 'SA')!;
  const mathFull = generateStemMockFull(mathSa);
  const sciFull = generateStemMockFull(sciSa);
  assert.equal(mathFull.questions.length, 4);
  assert.equal(sciFull.questions.length, 4);
  assert.ok(/[\u0600-\u06FF]/.test(mathFull.questions[0].prompt));
  assert.ok(/[\u0600-\u06FF]/.test(sciFull.questions[0].prompt));

  const filteredMath = filterStemMocks(mathMocks, {
    domain: 'ALL',
    difficulty: 'ALL',
    language: 'ALL',
    query: '#0100',
  });
  assert.equal(filteredMath.length, 1);

  const rec = recommendNextStemMock({
    kind: 'science',
    currentPercent: 68,
    targetPercent: 92,
    weakestDomain: 'Physics',
    allMocks: sciMocks,
    completedMockIds: [],
  });
  assert.equal(rec.mock.domain, 'Physics');
  assert.equal(rec.mock.difficulty, 'Advanced');
  assert.ok(buildStemGapRoadmap('science', 68, 92, 'Physics').length === 3);

  const mcqAnswers: Record<string, number> = {};
  const numericAnswers: Record<string, string> = {};
  for (const q of mathFull.questions) {
    if (q.answerType === 'mcq' && q.correctIndex !== undefined) {
      mcqAnswers[q.id] = q.correctIndex;
    } else if (q.answerType === 'numeric' && q.expectedNumeric !== undefined) {
      // Test expression evaluation match!
      numericAnswers[q.id] = `${q.expectedNumeric} * 1`;
    }
  }
  const mathGrade = gradeStemMockAttempt({
    mock: mathFull,
    mode: 'exam',
    mcqAnswers,
    numericAnswers,
  });
  assert.equal(mathGrade.attempt.scorePercent, 100);
  assert.equal(mathGrade.attempt.scaledScore, 1000);
  assert.equal(mathGrade.domainMistakes.length, 0);
});
