import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CDI_LANGUAGE_PACKS,
  buildCdiAnalyzeErrorsPrompt,
  buildCdiCheckWritingPrompt,
  countWritingWords,
  formatCdiClock,
  getCdiLanguagePack,
  gradeCdiTest,
  validateAnalyzeErrorsPayload,
  validateCheckWritingPayload,
} from './cdiLanguageEngine';

test('CDI_LANGUAGE_PACKS includes all 7 exact languages with Arabic RTL and 5 diverse questions each', () => {
  assert.equal(CDI_LANGUAGE_PACKS.length, 7);
  assert.deepEqual(
    CDI_LANGUAGE_PACKS.map((p) => p.nameUz),
    [
      'Ingliz tili',
      'Xitoy tili',
      'Rus tili',
      'Arab tili',
      'Fransuz tili',
      "O'zbek tili",
      'Turk tili',
    ],
  );

  const arabic = getCdiLanguagePack('arabic');
  assert.equal(arabic.dir, 'rtl');
  assert.equal(getCdiLanguagePack('english').dir, 'ltr');

  for (const pack of CDI_LANGUAGE_PACKS) {
    assert.ok(pack.readingTest.paragraphs.length >= 3);
    assert.equal(pack.readingTest.questions.length, 5);
    const types = new Set(pack.readingTest.questions.map((q) => q.type));
    assert.equal(types.has('mcq'), true);
    assert.equal(types.has('tfng'), true);
    assert.equal(types.has('fill'), true);
  }
});

test('gradeCdiTest evaluates mcq, tfng, and case-insensitive fill answers accurately', () => {
  const en = getCdiLanguagePack('english');
  const fullScore = gradeCdiTest(en, {
    'en-q1': 'B. Impervious roads and dark facades release stored solar heat slowly.',
    'en-q2': 'FALSE',
    'en-q3': 'NOT GIVEN',
    'en-q4': '  MOBILITY! ',
    'en-q5': 'B. would have fallen',
  });
  assert.equal(fullScore.correctCount, 5);
  assert.equal(fullScore.wrongCount, 0);
  assert.equal(fullScore.scorePercent, 100);
  assert.equal(fullScore.estimatedCefr, 'C2');
  assert.equal(fullScore.estimatedIeltsBand, '8.5');

  const partial = gradeCdiTest(en, {
    'en-q1': 'B. Impervious roads and dark facades release stored solar heat slowly.',
    'en-q2': 'TRUE',
  });
  assert.equal(partial.correctCount, 1);
  assert.equal(partial.wrongCount, 4);
  assert.equal(partial.unansweredCount, 3);
  assert.equal(partial.wrongItems.length, 4);
});

test('countWritingWords handles Latin, Cyrillic, Arabic, and CJK ideographs', () => {
  assert.equal(countWritingWords(''), 0);
  assert.equal(countWritingWords('Urban green roofs lower heat.'), 5);
  assert.equal(countWritingWords('العمارة المستدامة تحافظ على الظل'), 5);
  assert.equal(countWritingWords('我喜欢看电子书'), 7);
});

test('formatCdiClock zero-pads MM:SS cleanly', () => {
  assert.equal(formatCdiClock(1500), '25:00');
  assert.equal(formatCdiClock(65), '01:05');
  assert.equal(formatCdiClock(-4), '00:00');
});

test('validateAnalyzeErrorsPayload & validateCheckWritingPayload enforce clean input bounds', () => {
  assert.equal(validateAnalyzeErrorsPayload(null).ok, false);
  assert.equal(
    validateAnalyzeErrorsPayload({ languageId: 'english', mistakes: [] }).ok,
    false,
  );
  const validAnalyze = validateAnalyzeErrorsPayload({
    languageId: 'arabic',
    mistakes: [
      {
        questionId: 'ar-q2',
        number: 2,
        prompt: 'Test prompt',
        userAnswer: 'TRUE',
        correctAnswer: 'FALSE',
        skillTag: 'TFNG',
      },
    ],
  });
  assert.equal(validAnalyze.ok, true);
  if (validAnalyze.ok) {
    const prompt = buildCdiAnalyzeErrorsPrompt(validAnalyze.data);
    assert.ok(prompt.includes('Arab tili'));
    assert.ok(prompt.includes('ar-q2'));
  }

  assert.equal(
    validateCheckWritingPayload({ languageId: 'english', essayText: 'too short' }).ok,
    false,
  );
  const validWriting = validateCheckWritingPayload({
    languageId: 'french',
    essayText: 'Les transports publics gratuits améliorent la vie urbaine et réduisent la pollution.',
  });
  assert.equal(validWriting.ok, true);
  if (validWriting.ok) {
    const prompt = buildCdiCheckWritingPrompt(validWriting.data);
    assert.ok(prompt.includes('Fransuz tili'));
  }
});
