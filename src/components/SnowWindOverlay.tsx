import { useEffect, useRef } from 'react';
import type { GlassTheme } from '../utils/sections';
import {
  WIND_PRESETS,
  computeSparkleFactor,
  computeWindState,
  createSnowflakes,
  createWindStreaks,
  stepSnowflake,
  stepWindStreak,
  type WindStrength,
} from '../utils/snowPhysics';

interface SnowWindOverlayProps {
  enabled: boolean;
  windStrength: WindStrength;
  theme: GlassTheme;
}

export function SnowWindOverlay({ enabled, windStrength, theme }: SnowWindOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const windStrengthRef = useRef<WindStrength>(windStrength);
  const themeRef = useRef<GlassTheme>(theme);
  const pointerBiasRef = useRef(0);

  useEffect(() => {
    windStrengthRef.current = windStrength;
  }, [windStrength]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const baseFlakeCount = reducedMotion ? 28 : width < 640 ? 68 : 124;
    const getTargetFlakes = (strength: WindStrength) => {
      if (reducedMotion) return 28;
      const mult = (WIND_PRESETS[strength] ?? WIND_PRESETS.blizzard).densityMultiplier;
      return Math.round(baseFlakeCount * mult);
    };

    const flakes = createSnowflakes(getTargetFlakes(windStrengthRef.current), width, height);
    const streaks = createWindStreaks(
      reducedMotion ? 0 : (WIND_PRESETS[windStrengthRef.current] ?? WIND_PRESETS.blizzard).streakCount,
      width,
      height,
    );

    const makeGlowSprite = (darkMode: boolean) => {
      const sprite = document.createElement('canvas');
      sprite.width = 32;
      sprite.height = 32;
      const sctx = sprite.getContext('2d');
      if (sctx) {
        const g = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        if (darkMode) {
          g.addColorStop(0, 'rgba(255, 255, 255, 1)');
          g.addColorStop(0.5, 'rgba(218, 240, 255, 0.58)');
          g.addColorStop(1, 'rgba(218, 240, 255, 0)');
        } else {
          g.addColorStop(0, 'rgba(255, 255, 255, 1)');
          g.addColorStop(0.55, 'rgba(148, 195, 245, 0.62)');
          g.addColorStop(1, 'rgba(148, 195, 245, 0)');
        }
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 32, 32);
      }
      return sprite;
    };

    const glowSpriteDark = makeGlowSprite(true);
    const glowSpriteLight = makeGlowSprite(false);

    const onPointerMove = (e: PointerEvent) => {
      const normalizedX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointerBiasRef.current = normalizedX * 1.25;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const renderFrame = (now: number) => {
      const dtMs = Math.min(48, Math.max(4, now - lastTime));
      lastTime = now;
      const dtScale = reducedMotion ? 0.25 : dtMs / 16.667;
      const elapsedSec = (now - startTime) / 1000;

      const activeStrength = windStrengthRef.current;
      const preset = WIND_PRESETS[activeStrength] ?? WIND_PRESETS.blizzard;
      const wind = computeWindState(elapsedSec, activeStrength);
      const effectiveWindX = wind.currentWindX + pointerBiasRef.current;
      const isDark = themeRef.current === 'dark';
      const glowSprite = isDark ? glowSpriteDark : glowSpriteLight;

      // Sync pool counts smoothly when user switches wind intensity
      const targetFlakes = getTargetFlakes(activeStrength);
      if (flakes.length < targetFlakes) {
        flakes.push(...createSnowflakes(targetFlakes - flakes.length, width, height));
      } else if (flakes.length > targetFlakes) {
        flakes.length = targetFlakes;
      }

      const targetStreaks = reducedMotion ? 0 : preset.streakCount;
      if (streaks.length < targetStreaks) {
        streaks.push(...createWindStreaks(targetStreaks - streaks.length, width, height));
      } else if (streaks.length > targetStreaks) {
        streaks.length = targetStreaks;
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Draw silky feathered air-current ribbons (tapered alpha at both ends so nothing looks harsh)
      if (streaks.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        const rgb = isDark ? '220, 240, 255' : '90, 145, 210';
        const dir = effectiveWindX >= 0 ? 1 : -1;
        const tiltY = Math.max(6, Math.abs(effectiveWindX) * 7.2);
        for (let i = 0; i < streaks.length; i += 1) {
          const s = streaks[i];
          stepWindStreak(s, effectiveWindX, wind.gustIntensity, dtScale, width, height);

          const peakAlpha = Math.min(0.22, s.opacity * (0.58 + wind.gustIntensity * 0.85));
          const endX = s.x + s.length * dir;
          const endY = s.y + tiltY;
          const ctrlX = s.x + s.length * 0.5 * dir;
          const ctrlY = s.y + tiltY * 0.5 + s.curveAmp * Math.sin(elapsedSec * 1.45 + i);

          const grad = ctx.createLinearGradient(s.x, s.y, endX, endY);
          grad.addColorStop(0, `rgba(${rgb}, 0)`);
          grad.addColorStop(0.45, `rgba(${rgb}, ${peakAlpha.toFixed(3)})`);
          grad.addColorStop(0.7, `rgba(${rgb}, ${(peakAlpha * 0.72).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(0.55, s.thickness * 0.75);
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Draw dense multi-depth snowflakes, tapered blizzard trails & crystalline bokeh
      const isStorming = Math.abs(effectiveWindX) >= 2.8;
      ctx.lineCap = 'round';
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        stepSnowflake(
          f,
          effectiveWindX,
          elapsedSec,
          dtScale,
          width,
          height,
          preset.speedMultiplier,
        );

        const sparkle = f.depth > 0.68 ? computeSparkleFactor(elapsedSec, f.sparklePhase) : 1;
        const alpha = Math.min(1, (isDark ? f.opacity : f.opacity * 0.94) * sparkle);

        if (isStorming && f.depth > 0.56) {
          const tailX = -effectiveWindX * f.depth * 1.05;
          const tailY = -f.vy * preset.speedMultiplier * 0.85;
          const tailGrad = ctx.createLinearGradient(f.x, f.y, f.x + tailX, f.y + tailY);
          const tailRgb = isDark ? '240, 249, 255' : '255, 255, 255';
          tailGrad.addColorStop(0, `rgba(${tailRgb}, ${(alpha * 0.34).toFixed(3)})`);
          tailGrad.addColorStop(1, `rgba(${tailRgb}, 0)`);
          ctx.strokeStyle = tailGrad;
          ctx.lineWidth = Math.max(0.7, f.radius * 0.62);
          ctx.beginPath();
          ctx.moveTo(f.x, f.y);
          ctx.lineTo(f.x + tailX, f.y + tailY);
          ctx.stroke();
        }

        if (f.depth > 0.78) {
          const glowRadius = f.radius * (2.05 + (sparkle - 1) * 0.55);
          ctx.globalAlpha = alpha * 0.88;
          ctx.drawImage(
            glowSprite,
            f.x - glowRadius,
            f.y - glowRadius,
            glowRadius * 2,
            glowRadius * 2,
          );
          ctx.globalAlpha = 1;
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 0.95).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, Math.max(1.05, f.radius * 0.52), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = isDark
            ? `rgba(244, 249, 255, ${alpha.toFixed(3)})`
            : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="snow-wind-canvas"
      data-wind-strength={windStrength}
      className="fixed inset-0 pointer-events-none z-[35]"
    />
  );
}
