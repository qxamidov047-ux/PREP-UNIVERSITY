import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMailtoReplyHref,
  buildTelegramUserUrl,
  countUnreadInboxMessages,
  isValidEmailAddress,
  normalizeTelegramHandle,
  type ContactInboxMessage,
} from './contactEngine.ts';

test('normalizeTelegramHandle and buildTelegramUserUrl sanitize and format cleanly', () => {
  assert.equal(normalizeTelegramHandle('https://t.me/khamidov_dev'), '@khamidov_dev');
  assert.equal(normalizeTelegramHandle('@@test_user'), '@test_user');
  assert.equal(normalizeTelegramHandle('javascript:alert(1)'), '@javascriptalert1');
  assert.equal(buildTelegramUserUrl('@khamidov_dev'), 'https://t.me/khamidov_dev');
  assert.equal(buildTelegramUserUrl('ab'), '');
});

test('isValidEmailAddress and buildMailtoReplyHref validate recipients and prevent injection', () => {
  assert.equal(isValidEmailAddress('qxamidov047@gmail.com'), true);
  assert.equal(isValidEmailAddress('bad-email'), false);
  const href = buildMailtoReplyHref('visitor@example.com', 'Re: Project Inquiry', 'Assalomu alaykum!');
  assert.ok(href.startsWith('mailto:visitor@example.com?'));
  assert.ok(href.includes('subject=Re%3A+Project+Inquiry'));
  assert.equal(buildMailtoReplyHref('javascript:alert(1)', 'Hi'), '');
});

test('countUnreadInboxMessages counts unread entries accurately', () => {
  const sample: ContactInboxMessage[] = [
    {
      id: 'MSG-1',
      name: 'Ali',
      email: 'ali@example.com',
      contactHandle: '@ali',
      subject: 'Hamkorlik',
      message: 'Loyiha haqida gaplashmoqchi edim.',
      status: 'unread',
      deliveredChannels: ['inbox'],
      createdAt: '2026-12-06T00:00:00Z',
      updatedAt: '2026-12-06T00:00:00Z',
    },
    {
      id: 'MSG-2',
      name: 'Vali',
      email: 'vali@example.com',
      contactHandle: '',
      subject: 'Savol',
      message: 'Narxlar qanday?',
      status: 'replied',
      deliveredChannels: ['inbox'],
      createdAt: '2026-12-06T00:01:00Z',
      updatedAt: '2026-12-06T00:02:00Z',
    },
  ];
  assert.equal(countUnreadInboxMessages(sample), 1);
});
