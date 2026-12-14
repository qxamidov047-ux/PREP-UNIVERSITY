import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTACT_FAQS,
  CONTACT_TOPIC_TRACKS,
  INITIAL_CONTACT_INQUIRIES,
  buildContactChannels,
  cycleInquiryStatus,
  resolveContactDirection,
  validateInquirySubmission,
} from './contactHubEngine';
import {
  buildGoogleCalendarQuickUrl,
  buildIcsCalendarFile,
  createWorkspaceBackupPayload,
  isSafeWebhookUrl,
  maskSecretValue,
  resolveAiStatus,
  resolveTelegramStatus,
  resolveWebhookStatus,
  validateAndParseWorkspaceBackup,
} from './integrationsHubEngine';
import {
  DEFAULT_ECOSYSTEM_TARGETS,
  aggregateEcosystemProgress,
  getCefrTargetOptions,
} from './ecosystemProgressEngine';
import {
  DEFAULT_IOS27_SETTINGS,
  SETTINGS_30_CATALOG,
  applyFocusPreset,
  computeGlassCssVars,
  filterSettingsCatalog,
  getLanguageScriptPreview,
  resolveEffectiveTheme,
  summarizeStorageEntries,
  validateSettingsImportJson,
} from './iosSettingsEngine';
import {
  INITIAL_ADMIN_OPERATIONS_STATE,
  countModerationStatuses,
  detectAutoFlagReasons,
  exportAdminContentsToCsv,
  filterModerationQueue,
  resolveAdminDirection,
  runModerationAutoFlagPass,
  validateAdminOperationsImport,
} from './adminModerationEngine';

test('contactHubEngine handles 7 languages RTL, channels, validation & status cycling', () => {
  assert.equal(resolveContactDirection('SA'), 'rtl');
  assert.equal(resolveContactDirection('UZ'), 'ltr');
  assert.equal(CONTACT_TOPIC_TRACKS.length, 7);
  assert.ok(CONTACT_FAQS.length >= 4);
  assert.ok(INITIAL_CONTACT_INQUIRIES.some((i) => i.languageCode === 'SA'));

  const channels = buildContactChannels({
    email: 'owner@example.com',
    telegramUsername: '@owner_bot',
  });
  assert.equal(channels.length, 4);
  assert.equal(channels[0].value, 'owner@example.com');

  const invalid = validateInquirySubmission({ name: 'A', contactHandle: '', message: 'hi' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name && invalid.errors.contactHandle && invalid.errors.message);

  const valid = validateInquirySubmission({
    name: 'Madina',
    contactHandle: '@madina',
    message: 'Need Digital SAT practice tips',
  });
  assert.equal(valid.valid, true);

  assert.equal(cycleInquiryStatus('New'), 'In Review');
  assert.equal(cycleInquiryStatus('In Review'), 'Resolved');
  assert.equal(cycleInquiryStatus('Resolved'), 'New');
});

test('integrationsHubEngine validates URLs, masks secrets, generates .ics and validates JSON backup', () => {
  assert.equal(isSafeWebhookUrl('https://hooks.example.com/ingest'), true);
  assert.equal(isSafeWebhookUrl('javascript:alert(1)'), false);
  assert.equal(maskSecretValue('1234567890abcdef'), '1234••••cdef');

  assert.equal(
    resolveTelegramStatus({
      botToken: '123456:ABC-DEF1234',
      chatId: '998877',
      enabled: true,
      forwardContact: true,
      forwardEvents: true,
      forwardMilestones: true,
      lastTestedAt: '',
      lastTestResult: '',
    }),
    'Connected',
  );
  assert.equal(
    resolveAiStatus({
      providerName: 'Gemini',
      endpointUrl: 'https://generativelanguage.googleapis.com',
      apiKey: '',
      enabled: true,
      useFallbackWhenEmpty: true,
      lastCheckedAt: '',
      lastStatus: '',
    }),
    'Ready',
  );
  assert.equal(
    resolveWebhookStatus({
      webhookUrl: 'https://example.com',
      secretHeader: '',
      enabled: false,
      lastPingAt: '',
      lastPingStatus: '',
    }),
    'Disabled',
  );

  const ics = buildIcsCalendarFile([
    {
      uid: 'trip-1',
      title: 'STEM Summit',
      dateIso: '2026-12-22',
      description: 'Campus exchange visit',
      location: 'Tashkent',
    },
  ]);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('SUMMARY:STEM Summit'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20261222'));

  const gcalUrl = buildGoogleCalendarQuickUrl({
    uid: 'trip-1',
    title: 'STEM Summit',
    dateIso: '2026-12-22',
    description: 'Campus visit',
  });
  assert.ok(gcalUrl.startsWith('https://calendar.google.com/calendar/render?'));

  const backup = createWorkspaceBackupPayload({
    ios27_xp_bonus_v1: '250',
    unrelated_key: 'skip_me',
  });
  assert.equal(Object.keys(backup.entries).length, 1);
  const parsedOk = validateAndParseWorkspaceBackup(JSON.stringify(backup));
  assert.equal(parsedOk.ok, true);
  if (parsedOk.ok) {
    assert.equal(parsedOk.restoredKeysCount, 1);
    assert.equal(parsedOk.payload.entries.ios27_xp_bonus_v1, '250');
  }

  const parsedBad = validateAndParseWorkspaceBackup('{"app":"other","entries":{}}');
  assert.equal(parsedBad.ok, false);
});

test('ecosystemProgressEngine aggregates all 6 exam tracks and 7 languages with RTL metadata', () => {
  const snapshot = aggregateEcosystemProgress(DEFAULT_ECOSYSTEM_TARGETS, () => null);
  assert.equal(snapshot.tracks.length, 6);
  assert.equal(snapshot.languages.length, 7);
  assert.ok(snapshot.totalCompletedMocks >= 6);
  assert.ok(snapshot.overallAccuracyPercent > 0);
  assert.equal(snapshot.trendPoints.length, 6);
  assert.equal(snapshot.languages.find((l) => l.code === 'SA')?.dir, 'rtl');
  assert.ok(getCefrTargetOptions().includes('C2'));

  // Custom localStorage attempt overrides latest score
  const mockStore: Record<string, string> = {
    ios27_sat_attempts_v1: JSON.stringify([
      {
        id: 'sat-custom-1',
        mockId: 'sat-mock-0099',
        mockCode: '#0099',
        mockTitle: 'SAT #0099',
        mode: 'exam',
        dateIso: '2026-12-13',
        totalScore: 1580,
        rwScore: 790,
        mathScore: 790,
        rwRouting: 'Harder (Adaptive Boost)',
        mathRouting: 'Harder (Adaptive Boost)',
        correctCount: 8,
        totalQuestions: 8,
        xpEarned: 130,
      },
    ]),
  };
  const customSnap = aggregateEcosystemProgress(DEFAULT_ECOSYSTEM_TARGETS, (k) => mockStore[k] ?? null);
  const satTrack = customSnap.tracks.find((t) => t.id === 'sat')!;
  assert.equal(satTrack.currentDisplay, '1580 / 1600');
  assert.equal(satTrack.gapDisplay, 'Target Reached');
  assert.equal(satTrack.readinessPercent, 100);
});

test('iosSettingsEngine exposes 30 catalog items, focus presets, RTL/Pinyin preview, storage stats & JSON validation', () => {
  assert.equal(SETTINGS_30_CATALOG.length, 30);
  assert.ok(filterSettingsCatalog('pinyin').length >= 1);
  assert.equal(filterSettingsCatalog('hanzi').length, 1);
  assert.equal(filterSettingsCatalog('').length, 30);

  const examPreset = applyFocusPreset(DEFAULT_IOS27_SETTINGS, 'exam-guard');
  assert.equal(examPreset.defaultStudyMode, 'exam');
  assert.equal(examPreset.showStatusBarXpPill, false);
  assert.equal(examPreset.springMotionCurve, 'snappy');

  const cssVars = computeGlassCssVars({ ...DEFAULT_IOS27_SETTINGS, glassBlurPx: 44, specularStrength: 80 });
  assert.equal(cssVars['--ios27-glass-blur'], '44px');
  assert.equal(cssVars['--ios27-specular-alpha'], '0.80');

  assert.equal(resolveEffectiveTheme('system', true), 'dark');
  assert.equal(resolveEffectiveTheme('system', false), 'light');
  assert.equal(resolveEffectiveTheme('light', true), 'light');

  const saPreview = getLanguageScriptPreview('SA', { arabicRtlBehavior: 'auto', showPinyin: true });
  assert.equal(saPreview.dir, 'rtl');
  const zhPreview = getLanguageScriptPreview('ZH', { arabicRtlBehavior: 'auto', showPinyin: true });
  assert.ok(Boolean(zhPreview.pinyinLine));
  const zhNoPinyin = getLanguageScriptPreview('ZH', { arabicRtlBehavior: 'auto', showPinyin: false });
  assert.equal(zhNoPinyin.pinyinLine, undefined);

  const storageSummary = summarizeStorageEntries({
    ios27_system_settings_v1: '{"glassBlurPx":36}',
    unrelated_other_key: 'skip',
  });
  assert.equal(storageSummary.items.length, 1);
  assert.ok(storageSummary.totalKb > 0);

  const validImport = validateSettingsImportJson(
    JSON.stringify({ app: 'ios27-settings', settings: { glassBlurPx: 99, primaryTrack: 'IELTS' } }),
  );
  assert.equal(validImport.ok, true);
  if (validImport.ok) {
    assert.equal(validImport.settings.glassBlurPx, 48); // clamped safely
    assert.equal(validImport.settings.primaryTrack, 'IELTS');
  }
  const invalidImport = validateSettingsImportJson('not-json');
  assert.equal(invalidImport.ok, false);
});

test('adminModerationEngine handles auto-flagging, multi-filters, RTL, CSV export & JSON validation', () => {
  assert.equal(resolveAdminDirection('SA'), 'rtl');
  assert.equal(resolveAdminDirection('UZ'), 'ltr');

  const { updated, newlyFlaggedCount } = runModerationAutoFlagPass(
    INITIAL_ADMIN_OPERATIONS_STATE.moderationQueue,
  );
  assert.ok(newlyFlaggedCount >= 1);
  const spamItem = updated.find((i) => i.id === 'mod-103');
  assert.equal(spamItem?.status, 'Flagged');
  assert.ok((spamItem?.flagReasons.length ?? 0) >= 1);

  const dupReasons = detectAutoFlagReasons(
    { title: 'Dup test', content: 'Short' },
    [{ id: 'other', content: 'Short' }],
    'new-id',
  );
  assert.ok(dupReasons.length >= 2);

  const flaggedOnly = filterModerationQueue(updated, {
    status: 'Flagged',
    category: 'All',
    query: '',
  });
  assert.ok(flaggedOnly.length >= 1);

  const counts = countModerationStatuses(updated);
  assert.ok(counts.Flagged >= 1);
  assert.ok(counts.Approved >= 1);

  const csv = exportAdminContentsToCsv(INITIAL_ADMIN_OPERATIONS_STATE.contents);
  assert.ok(csv.includes('id,type,title'));
  assert.ok(csv.includes('adm-c1'));

  const validAdmin = validateAdminOperationsImport(
    JSON.stringify({ contents: INITIAL_ADMIN_OPERATIONS_STATE.contents }),
  );
  assert.equal(validAdmin.ok, true);
  const invalidAdmin = validateAdminOperationsImport('[]');
  assert.equal(invalidAdmin.ok, false);
});

