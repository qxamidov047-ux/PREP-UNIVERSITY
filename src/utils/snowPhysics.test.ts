import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WIND_PRESETS,
  computeSparkleFactor,
  computeWindState,
  createSnowflakes,
  createWindStreaks,
  cycleWindStrength,
  stepSnowflake,
  stepWindStreak,
} from './snowPhysics';

test('createSnowflakes and createWindStreaks initialize requested particle counts cleanly', () => {
  const flakes = createSnowflakes(50, 1280, 800, () => 0.5);
  assert.equal(flakes.length, 50);
  assert.ok(flakes[0].radius > 1);
  assert.ok(flakes[0].vy > 0);
  assert.ok(typeof flakes[0].sparklePhase === 'number');

  const streaks = createWindStreaks(10, 1280, 800, () => 0.4);
  assert.equal(streaks.length, 10);
  assert.ok(streaks[0].length > 50);
  assert.ok(typeof streaks[0].curveAmp === 'number');
});

test('computeWindState and computeSparkleFactor scale velocity and crystalline glint smoothly', () => {
  const calm = computeWindState(2.5, 'calm');
  const gusty = computeWindState(2.5, 'gusty');
  const blizzard = computeWindState(2.5, 'blizzard');
  assert.ok(gusty.currentWindX > calm.currentWindX);
  assert.ok(blizzard.currentWindX > gusty.currentWindX);
  assert.ok(Number.isFinite(blizzard.turbulenceY));
  assert.ok(WIND_PRESETS.blizzard.streakCount > WIND_PRESETS.gusty.streakCount);

  const sparkle = computeSparkleFactor(1.2, 0.5);
  assert.ok(sparkle >= 0.65 && sparkle <= 1.25);

  assert.equal(cycleWindStrength('calm'), 'breeze');
  assert.equal(cycleWindStrength('breeze'), 'gusty');
  assert.equal(cycleWindStrength('gusty'), 'blizzard');
  assert.equal(cycleWindStrength('blizzard'), 'calm');
});

test('stepSnowflake and stepWindStreak advance positions and wrap around bounds', () => {
  const flake = {
    x: 1275,
    y: 810,
    radius: 2,
    depth: 1,
    vy: 5,
    vxOffset: 0,
    swayPhase: 0,
    swaySpeed: 1,
    sparklePhase: 0.4,
    opacity: 0.7,
  };
  stepSnowflake(flake, 30, 1, 1, 1280, 800, 1.5);
  // Wrapped vertically and horizontally
  assert.equal(flake.y, -12);
  assert.ok(flake.x >= -28 && flake.x <= 1280);

  const streak = {
    x: 1270,
    y: 100,
    length: 80,
    speed: 120,
    opacity: 0.1,
    thickness: 1,
    curveAmp: 8,
  };
  stepWindStreak(streak, 3, 0.8, 1, 1280, 800);
  assert.equal(streak.x, -80);
});
