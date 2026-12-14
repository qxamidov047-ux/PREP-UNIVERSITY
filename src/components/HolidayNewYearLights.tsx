import { Sparkles } from 'lucide-react';
import type { GlassTheme } from '../utils/sections';
import {
  HOLIDAY_GARLAND_THEMES,
  type HolidayGarlandTheme,
} from '../utils/topBarTelemetry';

interface HolidayNewYearLightsProps {
  theme: GlassTheme;
  garlandTheme: HolidayGarlandTheme;
  isPopoverOpen: boolean;
  onTogglePopover: () => void;
}

export function HolidayNewYearLights({
  theme,
  garlandTheme,
  isPopoverOpen,
  onTogglePopover,
}: HolidayNewYearLightsProps) {
  const activePreset =
    HOLIDAY_GARLAND_THEMES.find((t) => t.id === garlandTheme) ?? HOLIDAY_GARLAND_THEMES[0];

  return (
    <button
      type="button"
      onClick={onTogglePopover}
      data-testid="holiday-new-year-lights"
      data-holiday-mode={garlandTheme}
      aria-expanded={isPopoverOpen}
      aria-label="Happy New Year 2027"
      style={{
        borderColor: isPopoverOpen ? activePreset.swatches[0] : activePreset.pillGlowColor,
        boxShadow: isPopoverOpen
          ? `0 6px 24px ${activePreset.pillGlowColor}, inset 0 1px 0.5px rgba(255,255,255,0.4)`
          : undefined,
      }}
      className={`topbar-live-bar holiday-pill-glow group relative inline-flex items-center gap-2 h-[30px] px-3 sm:px-3.5 rounded-full backdrop-blur-2xl select-none shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 ${
        isPopoverOpen
          ? theme === 'dark'
            ? 'bg-white/[0.16] text-white border'
            : 'bg-white text-slate-900 border'
          : theme === 'dark'
            ? 'bg-white/[0.08] hover:bg-white/[0.13] border hover:border-white/35'
            : 'bg-white/75 hover:bg-white/90 border hover:border-slate-400/45'
      }`}
    >
      {/* Left understated pearl bokeh pinpoints with sequential festive wave */}
      <span aria-hidden="true" className="relative z-10 inline-flex items-center gap-1.5 shrink-0">
        <Sparkles
          className="holiday-led-bulb-sparkle w-3.5 h-3.5"
          style={{ color: theme === 'dark' ? activePreset.swatches[0] : '#b45309' }}
        />
        <span className="inline-flex items-center gap-1.5">
          {activePreset.swatches.map((hex, idx) => (
            <span
              key={`l-${idx}`}
              className="holiday-led-bulb inline-block w-[5.5px] h-[5.5px] rounded-full"
              style={{
                backgroundColor: hex,
                boxShadow: `0 0 8px ${hex}`,
                animationDelay: `${idx * 260}ms`,
              }}
            />
          ))}
        </span>
      </span>

      {/* Refined Editorial Typography: Happy New Year */}
      <span
        className={`relative z-10 text-[11.5px] sm:text-[12px] font-semibold tracking-[0.02em] leading-none whitespace-nowrap holiday-champagne-text bg-gradient-to-r bg-clip-text text-transparent ${
          theme === 'dark' ? activePreset.textGradientDark : activePreset.textGradientLight
        }`}
      >
        Happy New Year
      </span>

      {/* Engraved 2027 */}
      <span aria-hidden="true" className="relative z-10 inline-flex items-center gap-1.5 shrink-0">
        <span
          className={`h-2.5 w-[1px] ${
            theme === 'dark' ? 'bg-white/18' : 'bg-slate-900/15'
          }`}
        />
        <span
          data-testid="holiday-year-label"
          className="holiday-led-char text-[10.5px] font-bold tracking-[0.12em] tabular-nums leading-none"
          style={{ color: theme === 'dark' ? activePreset.swatches[0] : '#92400e' }}
        >
          2027
        </span>
      </span>
    </button>
  );
}
