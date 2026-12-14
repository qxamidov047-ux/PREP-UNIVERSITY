import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIO_TRACKS,
  INITIAL_NOTIFICATIONS,
  WEATHER_PRESETS,
  buildYouTubeEmbedUrl,
  buildYouTubeTrack,
  clampAudioSeek,
  countUnreadNotifications,
  filterIslandSearch,
  formatDurationMMSS,
  getAdjacentTrackIndex,
  getWeatherById,
  parseYouTubeVideoId,
  resolveIslandActivityState,
  stepCountdown,
} from './island';
import { SECTION_LABELS, t } from './i18n';

test('getAdjacentTrackIndex wraps forwards and backwards', () => {
  assert.equal(getAdjacentTrackIndex(0, 'next'), 1);
  assert.equal(getAdjacentTrackIndex(AUDIO_TRACKS.length - 1, 'next'), 0);
  assert.equal(getAdjacentTrackIndex(0, 'prev'), AUDIO_TRACKS.length - 1);
});

test('formatDurationMMSS formats zero-padded minutes and seconds', () => {
  assert.equal(formatDurationMMSS(0), '00:00');
  assert.equal(formatDurationMMSS(65), '01:05');
  assert.equal(formatDurationMMSS(1500), '25:00');
});

test('stepCountdown decrements and signals finish at zero', () => {
  assert.deepEqual(stepCountdown(10), { nextSec: 9, finished: false });
  assert.deepEqual(stepCountdown(1), { nextSec: 0, finished: true });
  assert.deepEqual(stepCountdown(0), { nextSec: 0, finished: true });
});

test('countUnreadNotifications counts unread entries accurately', () => {
  assert.equal(countUnreadNotifications(INITIAL_NOTIFICATIONS), 2);
  const readAll = INITIAL_NOTIFICATIONS.map((n) => ({ ...n, unread: false }));
  assert.equal(countUnreadNotifications(readAll), 0);
});

test('filterIslandSearch returns sections by default and matches localized queries', () => {
  const defaultUz = filterIslandSearch('', 'uz');
  assert.equal(defaultUz.length, 6);
  assert.equal(defaultUz[0].kind, 'section');

  const timerMatches = filterIslandSearch('taymer', 'uz');
  assert.ok(timerMatches.some((item) => item.targetIslandTab === 'timer'));

  const galleryEn = filterIslandSearch('gallery', 'en');
  assert.ok(galleryEn.some((item) => item.targetSectionId === 'galereya'));

  const ieltsMatch = filterIslandSearch('ielts', 'uz');
  assert.ok(ieltsMatch.some((item) => item.targetSectionId === 'ielts'));
});

test('i18n t() resolves localized section labels', () => {
  assert.equal(t(SECTION_LABELS.asosiy, 'uz'), 'Asosiy');
  assert.equal(t(SECTION_LABELS.asosiy, 'en'), 'Home');
  assert.equal(t(SECTION_LABELS.asosiy, 'ru'), 'Главная');
});

test('getWeatherById, clampAudioSeek, and resolveIslandActivityState work accurately', () => {
  assert.equal(WEATHER_PRESETS.length, 4);
  assert.equal(getWeatherById('london').city.en, 'London');
  assert.equal(clampAudioSeek(-10, 180), 0);
  assert.equal(clampAudioSeek(72.4, 180), 72);
  assert.equal(clampAudioSeek(999, 180), 180);

  const dual = resolveIslandActivityState({
    isScreenRecording: false,
    isVoiceMemoActive: false,
    isTimerRunning: true,
    isPlaying: true,
  });
  assert.equal(dual.primary, 'timer');
  assert.equal(dual.split, 'audio');
  assert.equal(dual.splitTab, 'audio');

  const idle = resolveIslandActivityState({
    isScreenRecording: false,
    isVoiceMemoActive: false,
    isTimerRunning: false,
    isPlaying: false,
  });
  assert.equal(idle.primary, 'section');
  assert.equal(idle.split, null);
});

test('YouTube URL parser, track builder, and playlist defaults work accurately', () => {
  assert.ok(AUDIO_TRACKS.some((tr) => tr.youtubeId === '3wFYe_H6oUE'));
  assert.ok(AUDIO_TRACKS.some((tr) => tr.youtubeId === 'Ty__RLk7WYI'));
  assert.ok(AUDIO_TRACKS.some((tr) => tr.youtubeId === 'VqMautzzoxk'));
  assert.ok(AUDIO_TRACKS.some((tr) => tr.youtubeId === '4pkOoKf_e8U'));

  assert.equal(
    parseYouTubeVideoId('https://youtu.be/3wFYe_H6oUE?si=ehbJcw0zD2YbZtng'),
    '3wFYe_H6oUE',
  );
  assert.equal(
    parseYouTubeVideoId('https://youtu.be/Ty__RLk7WYI?si=i1Hiz15jglqr1Ezq'),
    'Ty__RLk7WYI',
  );
  assert.equal(
    parseYouTubeVideoId('https://youtu.be/VqMautzzoxk?si=qJf9cKOrRx_YoNQ3'),
    'VqMautzzoxk',
  );
  assert.equal(
    parseYouTubeVideoId('https://youtu.be/4pkOoKf_e8U?si=tL1R5MsW6N7HIjZc'),
    '4pkOoKf_e8U',
  );
  assert.equal(
    parseYouTubeVideoId('https://www.youtube.com/watch?v=VqMautzzoxk&t=12s'),
    'VqMautzzoxk',
  );
  assert.equal(
    parseYouTubeVideoId('https://youtube.com/shorts/3wFYe_H6oUE'),
    '3wFYe_H6oUE',
  );
  assert.equal(parseYouTubeVideoId('https://example.com/video'), null);
  assert.equal(parseYouTubeVideoId('invalid'), null);

  const custom = buildYouTubeTrack('4pkOoKf_e8U', 'Imagine Dragons Mix');
  assert.equal(custom.youtubeId, '4pkOoKf_e8U');
  assert.equal(custom.title, 'Imagine Dragons Mix');
  assert.ok(buildYouTubeEmbedUrl('4pkOoKf_e8U', true).includes('autoplay=1'));
});

import {
  HOLIDAY_LED_PALETTE,
  TIMER_PRESETS_SEC,
  adjustTimerSeconds,
  buildHolidayLedNodes,
  computeFeelsLikeC,
  createStopwatchLap,
  cycleHolidayLightMode,
  getBoxBreathPhase,
} from './island';

test('adjustTimerSeconds clamps safely and TIMER_PRESETS_SEC includes Pomodoro & 45m', () => {
  assert.equal(TIMER_PRESETS_SEC.includes(1500), true);
  assert.equal(TIMER_PRESETS_SEC.includes(2700), true);
  assert.equal(adjustTimerSeconds(300, 60), 360);
  assert.equal(adjustTimerSeconds(90, -60), 60);
  assert.equal(adjustTimerSeconds(5380, 120), 5400);
});

test('buildHolidayLedNodes cycles through multiple Christmas diode colors for Happy New Year', () => {
  const nodes = buildHolidayLedNodes('Happy New Year');
  assert.equal(nodes.length, 'Happy New Year'.length);
  const nonSpaceTones = new Set(nodes.filter((n) => n.char !== ' ').map((n) => n.tone.id));
  assert.equal(nonSpaceTones.size, HOLIDAY_LED_PALETTE.length);
  assert.equal(cycleHolidayLightMode('wave'), 'sparkle');
  assert.equal(cycleHolidayLightMode('sparkle'), 'champagne');
  assert.equal(cycleHolidayLightMode('champagne'), 'wave');
});

test('computeFeelsLikeC adjusts cool breezy weather realistically', () => {
  assert.equal(computeFeelsLikeC(18, 12), 17);
  assert.equal(computeFeelsLikeC(11, 20), 8);
  assert.equal(computeFeelsLikeC(24, 15), 24);
});

test('createStopwatchLap records splits, getBoxBreathPhase cycles 4-4-4-4, and resolveIslandActivityState handles stopwatch', () => {
  let laps = createStopwatchLap([], 14);
  assert.equal(laps.length, 1);
  assert.equal(laps[0].splitSec, 14);
  assert.equal(laps[0].totalSec, 14);

  laps = createStopwatchLap(laps, 29);
  assert.equal(laps.length, 2);
  assert.equal(laps[0].index, 2);
  assert.equal(laps[0].splitSec, 15);

  assert.equal(getBoxBreathPhase(0).phase, 'inhale');
  assert.equal(getBoxBreathPhase(4).phase, 'hold1');
  assert.equal(getBoxBreathPhase(8).phase, 'exhale');
  assert.equal(getBoxBreathPhase(12).phase, 'hold2');

  const sw = resolveIslandActivityState({
    isScreenRecording: false,
    isVoiceMemoActive: false,
    isTimerRunning: false,
    isStopwatchRunning: true,
    isPlaying: true,
  });
  assert.equal(sw.primary, 'stopwatch');
  assert.equal(sw.split, 'audio');
  assert.equal(sw.splitTab, 'audio');
});

