import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeAiProjectResponse,
  sanitizeGeneratedHtmlPreview,
  validateAiChatPayload,
  validateAiGeneratePayload,
} from './aiProjectParser.ts';

test('validateAiGeneratePayload rejects empty topic and accepts valid structured input', () => {
  const invalid = validateAiGeneratePayload({ topic: ' ', customPrompt: '' });
  assert.equal(invalid.ok, false);

  const valid = validateAiGeneratePayload({
    topic: 'IELTS Flashcards AI',
    goal: 'So‘zlarni tez yodlash',
    projectType: 'Activity',
    category: 'talim',
    style: 'glass',
    pages: ['Home', 'Deck', 'Quiz'],
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.projectType, 'Activity');
    assert.equal(valid.data.pages.length, 3);
  }
});

test('sanitizeGeneratedHtmlPreview strips external scripts and window.top escapes', () => {
  const dirty =
    '<base href="https://evil.com"><script src="https://evil.com/x.js"></script><script>window.top.location="x";console.log("ok")</script><div>Hello</div>';
  const clean = sanitizeGeneratedHtmlPreview(dirty, 'Test App');
  assert.ok(!clean.includes('https://evil.com/x.js'));
  assert.ok(!clean.includes('<base'));
  assert.ok(!clean.includes('window.top'));
  assert.ok(clean.includes('<div>Hello</div>'));
  assert.ok(clean.includes('<!doctype html>'));
});

test('normalizeAiProjectResponse and validateAiChatPayload handle partial AI outputs safely', () => {
  const validInput = validateAiGeneratePayload({ topic: 'Pomodoro Focus' });
  assert.equal(validInput.ok, true);
  if (!validInput.ok) return;

  const project = normalizeAiProjectResponse(
    {
      name: 'FocusGlass',
      headline: 'FocusGlass — 25/5 Pomodoro Ilova',
      mvpFeatures: ['25/5 timer', 'XP counter'],
      htmlPreview: '<!doctype html><html><body><button>Start</button></body></html>',
    },
    validInput.data,
  );
  assert.equal(project.name, 'FocusGlass');
  assert.equal(project.aiGenerated, true);
  assert.ok(project.htmlPreview.includes('<button>Start</button>'));

  const chatCheck = validateAiChatPayload({ message: 'Dark theme qo‘shib ber' });
  assert.equal(chatCheck.ok, true);
});
