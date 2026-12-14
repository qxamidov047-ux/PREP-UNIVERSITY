import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_WELCOME_TEMPLATE,
  buildWelcomeEmailContent,
  detectAccountProvider,
  formatProviderLabel,
  summarizeWelcomeDeliveries,
  type MemberJoinRecord,
} from './memberWelcomeEngine.ts';

test('detectAccountProvider identifies Gmail and Apple iCloud accounts accurately', () => {
  assert.equal(detectAccountProvider('ali@gmail.com'), 'gmail');
  assert.equal(detectAccountProvider('USER@googlemail.com'), 'gmail');
  assert.equal(detectAccountProvider('madina@icloud.com'), 'apple');
  assert.equal(detectAccountProvider('john@me.com'), 'apple');
  assert.equal(detectAccountProvider('sarah@mac.com'), 'apple');
  assert.equal(detectAccountProvider('hidden@privaterelay.appleid.com'), 'apple');
  assert.equal(detectAccountProvider('dev@company.uz'), 'email');
  assert.equal(formatProviderLabel('apple'), 'Apple Account (iCloud)');
});

test('buildWelcomeEmailContent interpolates placeholders and escapes unsafe HTML', () => {
  const result = buildWelcomeEmailContent(
    '<script>alert(1)</script> Aziz',
    'apple',
    DEFAULT_WELCOME_TEMPLATE,
    'https://example.com',
  );
  assert.ok(result.subject.includes('Aziz'));
  assert.ok(result.text.includes('Apple Account (iCloud)'));
  assert.ok(!result.html.includes('<script>'));
  assert.ok(result.html.includes('&lt;script&gt;'));
  assert.ok(result.html.includes('https://example.com'));
});

test('summarizeWelcomeDeliveries counts Gmail, Apple, sent, and queued records', () => {
  const sample: MemberJoinRecord[] = [
    {
      id: 'MEM-1',
      fullName: 'Ali',
      email: 'ali@gmail.com',
      provider: 'gmail',
      deliveryStatus: 'sent',
      deliveryChannel: 'smtp',
      deliveryNote: 'Delivered',
      welcomeSubject: 'Welcome',
      welcomeBodyText: 'Body',
      joinedAt: '2026-01-01T00:00:00Z',
    },
    {
      id: 'MEM-2',
      fullName: 'Laylo',
      email: 'laylo@icloud.com',
      provider: 'apple',
      deliveryStatus: 'queued_missing_config',
      deliveryChannel: 'none',
      deliveryNote: 'Queued',
      welcomeSubject: 'Welcome',
      welcomeBodyText: 'Body',
      joinedAt: '2026-01-02T00:00:00Z',
    },
  ];
  assert.deepEqual(summarizeWelcomeDeliveries(sample), {
    totalCount: 2,
    gmailCount: 1,
    appleCount: 1,
    sentCount: 1,
    queuedCount: 1,
  });
});
