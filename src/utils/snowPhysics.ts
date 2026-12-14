export type WindStrength = 'calm' | 'breeze' | 'gusty' | 'blizzard';

export const WIND_STRENGTH_ORDER: readonly WindStrength[] = [
  'calm',
  'breeze',
  'gusty',
  'blizzard',
];

export function cycleWindStrength(current: WindStrength): WindStrength {
  const idx = WIND_STRENGTH_ORDER.indexOf(current);
  return WIND_STRENGTH_ORDER[(idx + 1) % WIND_STRENGTH_ORDER.length];
}

export interface SnowflakeParticle {
  x: number;
  y: number;
  radius: number;
  depth: number; // 0.35 (far) .. 1.0 (near)
  vy: number;
  vxOffset: number;
  swayPhase: number;
  swaySpeed: number;
  sparklePhase: number;
  opacity: number;
}

export interface WindStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  opacity: number;
  thickness: number;
  curveAmp: number;
}

export interface WindState {
  currentWindX: number;
  gustIntensity: number; // 0..1
  turbulenceY: number;
}

export const WIND_PRESETS: Record<
  WindStrength,
  {
    baseWind: number;
    gustAmplitude: number;
    labelUz: string;
    streakCount: number;
    speedMultiplier: number;
    densityMultiplier: number;
  }
> = {
  calm: {
    baseWind: 0.55,
    gustAmplitude: 0.7,
    labelUz: 'Yengil shabada',
    streakCount: 7,
    speedMultiplier: 1.05,
    densityMultiplier: 0.85,
  },
  breeze: {
    baseWind: 1.65,
    gustAmplitude: 2.1,
    labelUz: 'O‘rtacha shamol',
    streakCount: 18,
    speedMultiplier: 1.35,
    densityMultiplier: 1.2,
  },
  gusty: {
    baseWind: 3.3,
    gustAmplitude: 4.1,
    labelUz: 'Kuchli shamol',
    streakCount: 34,
    speedMultiplier: 1.8,
    densityMultiplier: 1.65,
  },
  blizzard: {
    baseWind: 5.8,
    gustAmplitude: 7.4,
    labelUz: 'Bo‘ron',
    streakCount: 60,
    speedMultiplier: 2.45,
    densityMultiplier: 2.35,
  },
};

export function computeWindState(elapsedSec: number, strength: WindStrength): WindState {
  const preset = WIND_PRESETS[strength] ?? WIND_PRESETS.blizzard;
  // Combine multi-harmonic storm waves for surging blizzard gusts and swirling updrafts
  const primaryWave = Math.sin(elapsedSec * 0.58);
  const stormRipple = Math.sin(elapsedSec * 1.42 + 0.4) * 0.34;
  const gustPulse = Math.max(
    0,
    Math.sin(elapsedSec * 0.32 + 0.8) * Math.sin(elapsedSec * 0.88) + 0.25,
  );
  const gustIntensity = Math.min(1, Math.max(0.2, 0.34 + gustPulse * 0.66));
  const currentWindX =
    preset.baseWind +
    (primaryWave + stormRipple) * (preset.gustAmplitude * 0.48) +
    gustPulse * preset.gustAmplitude;
  const turbulenceY = Math.sin(elapsedSec * 1.15) * (0.25 + gustIntensity * 0.55);
  return { currentWindX, gustIntensity, turbulenceY };
}

export function computeSparkleFactor(elapsedSec: number, sparklePhase: number): number {
  const wave = Math.sin(elapsedSec * 4.4 + sparklePhase);
  return 0.65 + Math.max(0, wave) * 0.55;
}

export function createSnowflakes(
  count: number,
  width: number,
  height: number,
  rng: () => number = Math.random,
): SnowflakeParticle[] {
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  const flakes: SnowflakeParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    const depth = 0.35 + rng() * 0.65;
    flakes.push({
      x: rng() * safeW,
      y: rng() * safeH,
      radius: 1.15 + depth * 2.95,
      depth,
      vy: 0.8 + depth * 1.85,
      vxOffset: (rng() - 0.5) * 0.72,
      swayPhase: rng() * Math.PI * 2,
      swaySpeed: 1.15 + rng() * 1.9,
      sparklePhase: rng() * Math.PI * 2,
      opacity: 0.36 + depth * 0.6,
    });
  }
  return flakes;
}

export function createWindStreaks(
  count: number,
  width: number,
  height: number,
  rng: () => number = Math.random,
): WindStreak[] {
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  const streaks: WindStreak[] = [];
  for (let i = 0; i < count; i += 1) {
    streaks.push({
      x: rng() * safeW,
      y: rng() * safeH,
      length: 80 + rng() * 165,
      speed: 10.5 + rng() * 13.5,
      opacity: 0.1 + rng() * 0.18,
      thickness: 0.95 + rng() * 1.3,
      curveAmp: (rng() - 0.5) * 18,
    });
  }
  return streaks;
}

export function stepSnowflake(
  flake: SnowflakeParticle,
  windX: number,
  elapsedSec: number,
  dtScale: number,
  width: number,
  height: number,
  verticalBoost = 1,
): void {
  const sway = Math.sin(elapsedSec * flake.swaySpeed + flake.swayPhase) * (0.62 * flake.depth);
  const swirlLift = Math.cos(elapsedSec * (flake.swaySpeed * 0.8) + flake.swayPhase) * (0.22 * flake.depth);
  flake.x += (windX * flake.depth + flake.vxOffset + sway) * dtScale;
  flake.y += Math.max(0.28, flake.vy * verticalBoost + swirlLift) * dtScale;

  // Wrap around viewport edges cleanly
  if (flake.y > height + 12) {
    flake.y = -12;
    flake.x = Math.random() * width;
  }
  if (flake.x > width + 28) {
    flake.x = -20;
  } else if (flake.x < -28) {
    flake.x = width + 20;
  }
}

export function stepWindStreak(
  streak: WindStreak,
  windX: number,
  gustIntensity: number,
  dtScale: number,
  width: number,
  height: number,
): void {
  const dir = windX >= 0 ? 1 : -1;
  streak.x += (streak.speed * (0.85 + gustIntensity * 1.15) * dir + windX * 2.35) * dtScale;
  streak.y += (0.95 + gustIntensity * 1.55) * dtScale;

  if (streak.x > width + streak.length) {
    streak.x = -streak.length;
    streak.y = Math.random() * height;
  } else if (streak.x < -streak.length) {
    streak.x = width + streak.length;
    streak.y = Math.random() * height;
  }
  if (streak.y > height + 20) {
    streak.y = -20;
  }
}
