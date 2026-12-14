import { useId } from 'react';
import {
  clampBatteryLevel,
  getBatteryAccentColor,
  getBatteryFillWidth,
  getBatteryStatusVariant,
} from '../utils/sections';

interface StatusBatteryIconProps {
  level: number;
  isCharging: boolean;
  isLowPower: boolean;
}

export function StatusBatteryIcon({
  level,
  isCharging,
  isLowPower,
}: StatusBatteryIconProps) {
  const uid = useId();
  const shellClipId = `ios27-bat-shell-${uid}`;
  const fillClipId = `ios27-bat-fill-${uid}`;
  const unfilledClipId = `ios27-bat-unfilled-${uid}`;
  const gradId = `ios27-bat-grad-${uid}`;
  const shimmerGradId = `ios27-bat-shimmer-${uid}`;

  const normalizedLevel = clampBatteryLevel(level);
  const maxInnerWidth = 28;
  const fillWidth = getBatteryFillWidth(normalizedLevel, maxInnerWidth);
  const accent = getBatteryAccentColor({ isCharging, isLowPower });
  const variant = getBatteryStatusVariant(normalizedLevel, { isCharging, isLowPower });

  const gradColors: readonly [string, string] =
    variant === 'charging'
      ? ['#22c55e', '#4ade80']
      : variant === 'low-power'
        ? ['#f59e0b', '#fbbf24']
        : variant === 'critical'
          ? ['#ef4444', '#fb7185']
          : ['currentColor', 'currentColor'];

  const textLabel = `${normalizedLevel}`;
  const filledInkClass =
    variant === 'default'
      ? 'fill-white dark:fill-slate-950'
      : variant === 'critical'
        ? 'fill-white'
        : 'fill-slate-950';

  const isThreeDigits = normalizedLevel >= 100;
  const textX = isCharging ? (isThreeDigits ? '10.6' : '11.8') : '14.8';
  const textFontSize = isCharging && isThreeDigits ? '7.5' : '8.3';

  return (
    <span className="inline-flex items-center gap-1 shrink-0">
      <svg
        width="34"
        height="15"
        viewBox="0 0 34 15"
        fill="none"
        className={`shrink-0 transition-[filter] duration-300 ${
          isCharging ? 'drop-shadow-[0_0_6px_rgba(52,211,153,0.42)]' : ''
        }`}
        data-testid="ios-battery-svg"
        data-battery-accent={accent}
        data-battery-variant={variant}
      >
        <defs>
          <clipPath id={shellClipId}>
            <rect x="0.8" y="1" width={maxInnerWidth} height="13" rx="4.5" />
          </clipPath>
          <clipPath id={fillClipId}>
            <rect x="0.8" y="1" width={fillWidth} height="13" />
          </clipPath>
          <clipPath id={unfilledClipId}>
            <rect
              x={0.8 + fillWidth}
              y="1"
              width={Math.max(0, maxInnerWidth - fillWidth)}
              height="13"
            />
          </clipPath>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={gradColors[0]} />
            <stop offset="100%" stopColor={gradColors[1]} />
          </linearGradient>
          <linearGradient id={shimmerGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Translucent Liquid Glass Battery Casing */}
        <rect
          x="0.8"
          y="1"
          width={maxInnerWidth}
          height="13"
          rx="4.5"
          fill="currentColor"
          fillOpacity="0.22"
        />

        {/* Layer 1: High-contrast digits & bolt in the unfilled glass area */}
        <g clipPath={`url(#${shellClipId})`}>
          <g clipPath={`url(#${unfilledClipId})`}>
            <text
              x={textX}
              y="10.2"
              textAnchor="middle"
              fill="currentColor"
              fillOpacity="0.96"
              fontFamily="Plus Jakarta Sans, -apple-system, sans-serif"
              fontSize={textFontSize}
              fontWeight="800"
              letterSpacing="-0.04em"
            >
              {textLabel}
            </text>
            {isCharging && (
              <path
                d="M24.0 3.4L21.0 7.6H23.3L22.55 11.4L25.7 7.0H23.4L24.0 3.4Z"
                fill="currentColor"
                fillOpacity="0.96"
              />
            )}
          </g>
        </g>

        {/* Layer 2: Gradient charge fill with shimmer wave & contrasting digits */}
        <g clipPath={`url(#${shellClipId})`}>
          <g clipPath={`url(#${fillClipId})`}>
            <rect
              x="0.8"
              y="1"
              width={fillWidth}
              height="13"
              fill={variant === 'default' ? 'currentColor' : `url(#${gradId})`}
              fillOpacity={variant === 'default' ? 0.94 : 1}
            />
            <rect
              x="0.8"
              y="1"
              width="14"
              height="13"
              fill={`url(#${shimmerGradId})`}
              fillOpacity={isCharging ? 1 : 0.85}
              className="battery-charge-shimmer"
            />
            <text
              x={textX}
              y="10.2"
              textAnchor="middle"
              className={filledInkClass}
              fontFamily="Plus Jakarta Sans, -apple-system, sans-serif"
              fontSize={textFontSize}
              fontWeight="800"
              letterSpacing="-0.04em"
            >
              {textLabel}
            </text>
            {isCharging && (
              <path
                d="M24.0 3.4L21.0 7.6H23.3L22.55 11.4L25.7 7.0H23.4L24.0 3.4Z"
                className={`${filledInkClass} battery-bolt-pulse`}
              />
            )}
          </g>
        </g>

        {/* Specular Glass Rim */}
        <rect
          x="1.15"
          y="1.35"
          width="27.3"
          height="12.3"
          rx="4.15"
          stroke={isCharging ? '#4ade80' : isLowPower ? '#fbbf24' : 'currentColor'}
          strokeOpacity={isCharging || isLowPower ? '0.62' : '0.38'}
          strokeWidth="0.85"
        />

        {/* Curved Apple Terminal Cap */}
        <path
          d="M30.1 5.1C31.05 5.42 31.55 6.15 31.55 7.5C31.55 8.85 31.05 9.58 30.1 9.9V5.1Z"
          fill={isCharging ? '#4ade80' : 'currentColor'}
          fillOpacity={isCharging ? '0.85' : '0.52'}
        />
      </svg>
    </span>
  );
}
