import { useState, type ReactNode } from 'react';
import {
  getWallpaperUrl,
  type GlassClarity,
  type GlassTheme,
  type WallpaperId,
} from '../utils/sections';
import type { WindStrength } from '../utils/snowPhysics';
import type { HolidayGarlandTheme } from '../utils/topBarTelemetry';
import { SnowWindOverlay } from './SnowWindOverlay';
import { TopPineGarland } from './TopPineGarland';

export type PortalLayoutMode = 'web' | 'device';

interface IPhoneFrameProps {
  theme: GlassTheme;
  glassClarity: GlassClarity;
  brightness: number;
  wallpaperId: WallpaperId;
  isFlashlightOn: boolean;
  snowEnabled?: boolean;
  windStrength?: WindStrength;
  garlandTheme?: HolidayGarlandTheme;
  layoutMode?: PortalLayoutMode;
  pointerGlassReflex?: boolean;
  children: ReactNode;
}

export function IPhoneFrame({
  theme,
  glassClarity,
  brightness,
  wallpaperId,
  isFlashlightOn,
  snowEnabled = true,
  windStrength = 'breeze',
  garlandTheme = 'champagne',
  layoutMode = 'web',
  pointerGlassReflex = true,
  children,
}: IPhoneFrameProps) {
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const wallpaperUrl = getWallpaperUrl(wallpaperId, theme);
  const shellBgClass =
    glassClarity === 'clear'
      ? 'bg-white/26 dark:bg-slate-950/28'
      : 'bg-white/54 dark:bg-slate-950/56';
  const normalizedBrightness = Math.max(45, Math.min(100, brightness)) / 100;
  const isDeviceMode = layoutMode === 'device';

  return (
    <div
      data-layout-mode={layoutMode}
      className={`relative min-h-screen w-full overflow-x-hidden flex justify-center transition-colors duration-300 ${
        isDeviceMode
          ? 'items-center p-2.5 sm:p-5 lg:p-8'
          : 'items-stretch p-2 sm:p-4 lg:p-6'
      } ${
        theme === 'dark'
          ? 'bg-slate-950 text-white'
          : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Atmospheric Liquid Glass Wallpaper Canvas with CSS Fallback Gradient */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 pointer-events-none transition-colors duration-500 ${
          theme === 'dark'
            ? 'bg-gradient-to-br from-[#070b14] via-[#0d172a] to-[#05070d]'
            : 'bg-gradient-to-br from-[#eef4fb] via-[#dceaf8] to-[#f5f8fc]'
        }`}
      >
        <img
          src={wallpaperUrl}
          alt=""
          referrerPolicy="no-referrer"
          style={{ opacity: 0.9 * normalizedBrightness }}
          className="w-full h-full object-cover transition-opacity duration-300"
        />
        <div
          className={`absolute inset-0 ${
            theme === 'dark' ? 'bg-slate-950/24' : 'bg-white/12'
          }`}
        />
        <div
          className={`absolute -top-24 -left-16 w-[46vw] h-[46vw] max-w-[540px] max-h-[540px] rounded-full ${
            theme === 'dark'
              ? 'bg-[radial-gradient(circle,rgba(56,189,248,0.22)_0%,rgba(56,189,248,0)_68%)]'
              : 'bg-[radial-gradient(circle,rgba(125,211,252,0.3)_0%,rgba(125,211,252,0)_68%)]'
          }`}
        />
        <div
          className={`absolute bottom-[-10%] right-[-8%] w-[50vw] h-[50vw] max-w-[580px] max-h-[580px] rounded-full ${
            theme === 'dark'
              ? 'bg-[radial-gradient(circle,rgba(99,102,241,0.2)_0%,rgba(99,102,241,0)_68%)]'
              : 'bg-[radial-gradient(circle,rgba(34,211,238,0.26)_0%,rgba(34,211,238,0)_68%)]'
          }`}
        />
      </div>

      {/* Flashlight Ambient Optical Glow */}
      {isFlashlightOn && (
        <div
          aria-hidden="true"
          data-testid="flashlight-ambient-glow"
          className="fixed inset-0 pointer-events-none z-[5] bg-[radial-gradient(circle_at_50%_18%,rgba(255,250,235,0.34)_0%,rgba(255,246,214,0.12)_38%,transparent_72%)] transition-opacity duration-300"
        />
      )}

      {/* Atmospheric Snowfall & Wind Gusts Overlay */}
      <SnowWindOverlay enabled={snowEnabled} windStrength={windStrength} theme={theme} />

      {/* Main Website Shell (Default) or Optional iPhone Chassis */}
      <div
        className={`relative z-10 w-full flex items-stretch ${
          isDeviceMode ? 'max-w-[1060px]' : 'max-w-[1260px]'
        }`}
      >
        {isDeviceMode && (
          <>
            {/* Decorative iPhone Hardware Side Buttons (Left: Action & Volume) */}
            <div
              aria-hidden="true"
              className="hidden lg:flex flex-col gap-3 absolute -left-[4px] top-28 z-0 pointer-events-none"
            >
              <span className="w-[4px] h-7 rounded-l-sm bg-gradient-to-b from-slate-300 to-slate-500 dark:from-zinc-400 dark:to-zinc-600 opacity-80" />
              <span className="w-[4px] h-12 rounded-l-sm bg-gradient-to-b from-slate-300 to-slate-500 dark:from-zinc-400 dark:to-zinc-600 opacity-80 mt-2" />
              <span className="w-[4px] h-12 rounded-l-sm bg-gradient-to-b from-slate-300 to-slate-500 dark:from-zinc-400 dark:to-zinc-600 opacity-80" />
            </div>

            {/* Decorative iPhone Hardware Side Button (Right: Power) */}
            <div
              aria-hidden="true"
              className="hidden lg:flex flex-col absolute -right-[4px] top-40 z-0 pointer-events-none"
            >
              <span className="w-[4px] h-16 rounded-r-sm bg-gradient-to-b from-slate-300 to-slate-500 dark:from-zinc-400 dark:to-zinc-600 opacity-80" />
            </div>
          </>
        )}

        {/* Outer Ring / Web Elevation Surface */}
        <div
          className={`w-full flex transition-shadow duration-300 ${
            isDeviceMode
              ? `min-h-[calc(100vh-1.25rem)] sm:min-h-[calc(100vh-2.5rem)] lg:min-h-[min(860px,calc(100vh-4rem))] rounded-[38px] sm:rounded-[48px] p-[2px] bg-gradient-to-b from-white/80 via-slate-300/55 to-slate-400/65 dark:from-zinc-400/55 dark:via-zinc-600/35 dark:to-zinc-800/65 ${
                  isFlashlightOn
                    ? 'shadow-[0_0_80px_10px_rgba(255,248,225,0.42)]'
                    : 'shadow-[0_32px_90px_-20px_rgba(0,0,0,0.55)]'
                }`
              : `min-h-[calc(100vh-1rem)] sm:min-h-[calc(100vh-2rem)] rounded-[28px] sm:rounded-[34px] p-[1px] bg-gradient-to-b from-white/65 via-white/30 to-slate-400/35 dark:from-white/20 dark:via-white/8 dark:to-white/12 ${
                  isFlashlightOn
                    ? 'shadow-[0_0_80px_10px_rgba(255,248,225,0.38)]'
                    : 'shadow-[0_24px_70px_-22px_rgba(0,0,0,0.45)]'
                }`
          }`}
        >
          {/* Inner Liquid Glass Display Screen */}
          <div
            onPointerMove={(e) => {
              if (!pointerGlassReflex) return;
              const rect = e.currentTarget.getBoundingClientRect();
              setPointerPos({
                x: Math.round(e.clientX - rect.left),
                y: Math.round(e.clientY - rect.top),
              });
            }}
            onPointerLeave={() => setPointerPos(null)}
            className={`liquid-glass-shell relative w-full flex-1 border border-white/55 dark:border-white/14 flex flex-col justify-between gap-4 sm:gap-5 transition-colors duration-300 overflow-hidden ${
              isDeviceMode
                ? 'rounded-[36px] sm:rounded-[46px] px-4 py-4 sm:px-7 sm:py-5'
                : 'rounded-[27px] sm:rounded-[33px] px-4 py-4 sm:px-8 sm:py-6'
            } ${shellBgClass}`}
          >
            {pointerGlassReflex && pointerPos && (
              <div
                aria-hidden="true"
                data-testid="pointer-glass-reflex-layer"
                className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
                style={{
                  background: `radial-gradient(420px circle at ${pointerPos.x}px ${pointerPos.y}px, rgba(255,255,255,calc(0.2 * var(--ios27-specular-alpha, 0.62))), rgba(125,211,252,calc(0.08 * var(--ios27-specular-alpha, 0.62))) 42%, transparent 72%)`,
                }}
              />
            )}
            <TopPineGarland theme={theme} garlandTheme={garlandTheme} />
            {children}

            {isDeviceMode && (
              <div aria-hidden="true" className="pt-1 pb-0.5 flex justify-center">
                <span className="w-32 sm:w-36 h-[5px] rounded-full bg-slate-900/25 dark:bg-white/30" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
