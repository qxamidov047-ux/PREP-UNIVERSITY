import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HOLIDAY_GARLAND_THEMES,
  WORLD_CLOCK_CITIES,
  computeBatteryTelemetry,
  computeCountdownTo2027,
  convertTemp,
  formatClockDisplay,
  getExtendedWeatherMetrics,
  getNetworkTelemetry,
} from './topBarTelemetry';

test('convertTemp converts Celsius to Fahrenheit accurately', () => {
  assert.equal(convertTemp(0, 'C'), 0);
  assert.equal(convertTemp(0, 'F'), 32);
  assert.equal(convertTemp(20, 'F'), 68);
  assert.equal(convertTemp(18, 'C'), 18);
});

test('computeCountdownTo2027 calculates remaining time accurately before 2027 and stops at 2027', () => {
  const dec2026 = new Date(2026, 11, 30, 22, 30, 15);
  const res = computeCountdownTo2027(dec2026);
  assert.equal(res.isNewYearReached, false);
  assert.equal(res.days, 1);
  assert.equal(res.hours, 1);
  assert.equal(res.minutes, 29);
  assert.equal(res.seconds, 45);
  assert.ok(res.progressPct > 99 && res.progressPct <= 100);

  const jan2027 = new Date(2027, 0, 1, 0, 0, 1);
  const reached = computeCountdownTo2027(jan2027);
  assert.equal(reached.isNewYearReached, true);
  assert.equal(reached.days, 0);
  assert.equal(reached.progressPct, 100);
});

test('getExtendedWeatherMetrics returns 5-day forecast and valid atmospheric telemetry', () => {
  const m = getExtendedWeatherMetrics('tashkent');
  assert.equal(m.dailyForecast.length, 5);
  assert.ok(m.pressureHpa > 980);
  assert.ok(m.uvIndex >= 1);
});

test('formatClockDisplay formats 24h and 12h displays cleanly', () => {
  const afternoon = new Date(2026, 11, 9, 14, 5, 0);
  assert.deepEqual(formatClockDisplay(afternoon, true), { main: '14:05', suffix: '' });
  assert.deepEqual(formatClockDisplay(afternoon, false), { main: '2:05', suffix: 'PM' });
  assert.equal(WORLD_CLOCK_CITIES.length, 4);
  assert.equal(HOLIDAY_GARLAND_THEMES.length, 4);
});

test('computeBatteryTelemetry and getNetworkTelemetry reflect power & connectivity modes', () => {
  const eco = computeBatteryTelemetry(80, false, 'eco');
  const turbo = computeBatteryTelemetry(80, false, 'turbo');
  const charging = computeBatteryTelemetry(60, true, 'balanced');
  assert.equal(charging.wattageLabel, '+20W PD');
  assert.ok(eco.moduleDraw.length === 3);
  assert.notEqual(eco.wattageLabel, turbo.wattageLabel);

  const wifi = getNetworkTelemetry(true, true, '5G', false);
  const offline = getNetworkTelemetry(false, false, '5G', false);
  assert.ok(wifi.downMbps > 100);
  assert.equal(offline.downMbps, 0);
  assert.equal(offline.bandLabel, 'Offline');
});
