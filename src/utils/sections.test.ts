import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SECTION_ID,
  SECTIONS,
  clampBatteryLevel,
  clampPercent,
  formatStatusDate,
  formatStatusSeconds,
  formatStatusTime,
  getAdjacentSectionId,
  getBatteryAccentColor,
  getBatteryFillWidth,
  getBatteryStatusVariant,
  getSectionById,
  isValidSectionId,
  resolveSectionFromHash,
} from './sections';

test('SECTIONS contains 32 unique sections starting with asosiy', () => {
  assert.equal(SECTIONS.length, 32);
  assert.equal(SECTIONS[0].id, 'asosiy');
  assert.equal(SECTIONS[SECTIONS.length - 1].id, 'admin-panel');
  const uniqueIds = new Set(SECTIONS.map((s) => s.id));
  assert.equal(uniqueIds.size, SECTIONS.length);
});

test('isValidSectionId validates known section IDs and rejects unknown ones', () => {
  assert.equal(isValidSectionId('asosiy'), true);
  assert.equal(isValidSectionId('galereya'), true);
  assert.equal(isValidSectionId('ielts'), true);
  assert.equal(isValidSectionId('languages'), true);
  assert.equal(isValidSectionId('upgrade'), true);
  assert.equal(isValidSectionId('admin-panel'), true);
  assert.equal(isValidSectionId('unknown'), false);
  assert.equal(isValidSectionId(''), false);
});

test('getAdjacentSectionId wraps cleanly on next and prev navigation', () => {
  assert.equal(getAdjacentSectionId('asosiy', 'next'), 'about');
  assert.equal(getAdjacentSectionId('admin-panel', 'next'), 'asosiy');
  assert.equal(getAdjacentSectionId('asosiy', 'prev'), 'admin-panel');
  assert.equal(getAdjacentSectionId('loyihalar', 'prev'), 'experiences');
  assert.equal(getAdjacentSectionId('galereya', 'first'), 'asosiy');
  assert.equal(getAdjacentSectionId('asosiy', 'last'), 'admin-panel');
});

test('resolveSectionFromHash safely falls back to default section', () => {
  assert.equal(resolveSectionFromHash('#loyihalar'), 'loyihalar');
  assert.equal(resolveSectionFromHash('#GALEREYA'), 'galereya');
  assert.equal(resolveSectionFromHash('#ielts'), 'ielts');
  assert.equal(resolveSectionFromHash('#invalid'), DEFAULT_SECTION_ID);
  assert.equal(resolveSectionFromHash(''), DEFAULT_SECTION_ID);
});

test('getSectionById returns matching section definition', () => {
  const section = getSectionById('aloqa');
  assert.equal(section.label, 'Aloqa');
});

test('formatStatusTime formats 24h HH:MM with zero padding', () => {
  const sample = new Date(2026, 0, 1, 9, 4, 0);
  assert.equal(formatStatusTime(sample), '09:04');
  const afternoon = new Date(2026, 0, 1, 18, 45, 0);
  assert.equal(formatStatusTime(afternoon), '18:45');
  assert.equal(formatStatusSeconds(new Date(2026, 0, 1, 9, 4, 7)), '07');
});

test('clampBatteryLevel and getBatteryFillWidth compute accurate bounds', () => {
  assert.equal(clampBatteryLevel(120), 100);
  assert.equal(clampBatteryLevel(1), 5);
  assert.equal(clampBatteryLevel(96), 96);
  assert.equal(getBatteryFillWidth(100, 23), 23);
  assert.equal(getBatteryFillWidth(50, 20), 10);
});

test('formatStatusDate localizes weekday and month cleanly', () => {
  const dec5 = new Date(2026, 11, 5, 18, 26, 0); // Saturday, Dec 5 2026
  assert.equal(formatStatusDate(dec5, 'uz'), 'Shan, 5 Dek');
  assert.equal(formatStatusDate(dec5, 'en'), 'Sat, Dec 5');
  assert.equal(formatStatusDate(dec5, 'ru'), 'Сб, 5 дек');
});

test('getBatteryAccentColor and getBatteryStatusVariant prioritize charging, low-power, and critical states', () => {
  assert.equal(getBatteryAccentColor({ isCharging: true, isLowPower: true }), 'green');
  assert.equal(getBatteryAccentColor({ isCharging: false, isLowPower: true }), 'amber');
  assert.equal(getBatteryAccentColor({ isCharging: false, isLowPower: false }), 'default');
  assert.equal(getBatteryStatusVariant(15, { isCharging: true, isLowPower: false }), 'charging');
  assert.equal(getBatteryStatusVariant(15, { isCharging: false, isLowPower: true }), 'low-power');
  assert.equal(getBatteryStatusVariant(18, { isCharging: false, isLowPower: false }), 'critical');
  assert.equal(getBatteryStatusVariant(85, { isCharging: false, isLowPower: false }), 'default');
});

test('clampPercent clamps numeric slider values cleanly', () => {
  assert.equal(clampPercent(150), 100);
  assert.equal(clampPercent(-5), 0);
  assert.equal(clampPercent(30, 45, 100), 45);
  assert.equal(clampPercent(74.6), 75);
});
