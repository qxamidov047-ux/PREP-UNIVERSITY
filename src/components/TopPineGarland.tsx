import type { GlassTheme } from '../utils/sections';
import type { HolidayGarlandTheme } from '../utils/topBarTelemetry';

interface TopPineGarlandProps {
  theme: GlassTheme;
  garlandTheme?: HolidayGarlandTheme;
}

const ORNAMENT_PALETTES: Record<
  HolidayGarlandTheme,
  { primary: string; secondary: string; fairy: string; needleA: string; needleB: string; twig: string }
> = {
  champagne: {
    primary: '#f3d08b',
    secondary: '#fde68a',
    fairy: '#fef3c7',
    needleA: '#2e6f56',
    needleB: '#469072',
    twig: '#735741',
  },
  frost: {
    primary: '#bae6fd',
    secondary: '#e0f2fe',
    fairy: '#f0f9ff',
    needleA: '#2c6475',
    needleB: '#4b8ea1',
    twig: '#64748b',
  },
  pine: {
    primary: '#6ee7b7',
    secondary: '#fde68a',
    fairy: '#d1fae5',
    needleA: '#257054',
    needleB: '#3ba37b',
    twig: '#735741',
  },
  starlight: {
    primary: '#e9d5ff',
    secondary: '#fde68a',
    fairy: '#f5f3ff',
    needleA: '#315472',
    needleB: '#4f7ea6',
    twig: '#6d5b7b',
  },
};

function PineSpray({
  flip = false,
  palette,
  frostOpacity,
}: {
  flip?: boolean;
  palette: (typeof ORNAMENT_PALETTES)['champagne'];
  frostOpacity: number;
}) {
  return (
    <svg
      width="360"
      height="72"
      viewBox="0 0 360 72"
      fill="none"
      aria-hidden="true"
      className={`pine-branch-sway h-[52px] sm:h-[66px] w-auto ${flip ? '-scale-x-100' : ''}`}
    >
      {/* Main curved woody spruce branch + secondary fork */}
      <path
        d="M-8 4 C 58 20, 146 26, 240 16 C 288 11, 326 6, 354 2"
        stroke={palette.twig}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M22 14 C 54 32, 102 44, 152 38"
        stroke={palette.twig}
        strokeWidth="1.65"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Rich layered spruce needles along branches */}
      <g stroke={palette.needleA} strokeLinecap="round">
        <path d="M10 6 L2 24 M18 8 L10 28 M26 11 L18 31 M34 13 L27 33 M44 15 L38 35 M54 17 L48 36" strokeWidth="1.5" />
        <path d="M64 19 L59 38 M74 20 L70 40 M86 21 L82 41 M98 22 L95 41 M112 22 L109 40 M126 22 L124 39" strokeWidth="1.5" />
        <path d="M142 21 L140 37 M158 20 L157 36 M174 19 L174 34 M192 18 L193 32 M210 16 L212 30 M228 15 L231 28" strokeWidth="1.4" />
        <path d="M248 13 L252 24 M268 10 L272 21 M288 8 L292 18 M310 5 L314 15 M332 3 L336 12" strokeWidth="1.25" />
      </g>
      <g stroke={palette.needleB} strokeLinecap="round" opacity="0.92">
        <path d="M14 5 L23 22 M25 8 L35 24 M37 11 L48 27 M50 14 L61 29 M63 16 L75 30 M77 18 L89 31" strokeWidth="1.35" />
        <path d="M92 20 L104 32 M108 20 L120 32 M124 20 L136 31 M140 19 L152 30 M158 18 L169 29 M176 17 L186 27" strokeWidth="1.3" />
        <path d="M44 26 L33 44 M59 32 L50 49 M75 36 L68 52 M92 38 L88 53 M110 38 L108 51 M128 37 L128 49" strokeWidth="1.35" />
      </g>

      {/* Delicate frost tips on winter needles */}
      <g stroke="#e2f1ff" strokeWidth="1.1" strokeLinecap="round" opacity={frostOpacity}>
        <path d="M12 24 L10 28 M30 28 L27 33 M62 33 L59 38 M97 36 L95 41 M157 31 L157 36 M212 25 L212 30 M272 17 L272 21" />
        <path d="M52 44 L50 49 M90 48 L88 53" />
      </g>

      {/* Mini pine cones tucked into the spruce */}
      <g opacity="0.84">
        <ellipse cx="38" cy="24" rx="3.4" ry="5.1" transform="rotate(14 38 24)" fill={palette.twig} />
        <ellipse cx="37.4" cy="23.2" rx="1.6" ry="2.6" transform="rotate(14 37.4 23.2)" fill="#a88463" opacity="0.55" />
        <ellipse cx="152" cy="30" rx="3" ry="4.4" transform="rotate(-10 152 30)" fill={palette.twig} />
        <ellipse cx="151.6" cy="29.4" rx="1.4" ry="2.2" transform="rotate(-10 151.6 29.4)" fill="#a88463" opacity="0.52" />
      </g>

      {/* Subtle golden & satin micro-baubles */}
      <g>
        <line x1="60" y1="18" x2="60" y2="29" stroke={palette.primary} strokeWidth="0.7" opacity="0.8" />
        <circle cx="60" cy="33.5" r="4.5" fill={palette.primary} opacity="0.92" />
        <circle cx="58.7" cy="32" r="1.25" fill="#ffffff" opacity="0.78" />

        <line x1="126" y1="22" x2="126" y2="35" stroke={palette.secondary} strokeWidth="0.7" opacity="0.78" />
        <circle cx="126" cy="39" r="3.9" fill={palette.secondary} opacity="0.9" />
        <circle cx="125" cy="37.7" r="1.05" fill="#ffffff" opacity="0.75" />

        <line x1="202" y1="17" x2="202" y2="27" stroke={palette.primary} strokeWidth="0.7" opacity="0.74" />
        <circle cx="202" cy="30.5" r="3.4" fill={palette.primary} opacity="0.88" />
        <circle cx="201" cy="29.4" r="0.9" fill="#ffffff" opacity="0.72" />

        <line x1="274" y1="10" x2="274" y2="19" stroke={palette.secondary} strokeWidth="0.65" opacity="0.72" />
        <circle cx="274" cy="22" r="2.9" fill={palette.secondary} opacity="0.84" />
      </g>

      {/* Soft twinkling fairy-light pinpoints */}
      <g className="pine-fairy-twinkle">
        <circle cx="30" cy="18" r="1.9" fill={palette.fairy} />
        <circle cx="92" cy="29" r="2.2" fill={palette.fairy} />
        <circle cx="164" cy="24" r="2" fill={palette.fairy} />
        <circle cx="238" cy="16" r="1.8" fill={palette.fairy} />
        <circle cx="308" cy="9" r="1.6" fill={palette.fairy} />
      </g>
    </svg>
  );
}

export function TopPineGarland({ theme, garlandTheme = 'champagne' }: TopPineGarlandProps) {
  const palette = ORNAMENT_PALETTES[garlandTheme] ?? ORNAMENT_PALETTES.champagne;
  const frostOpacity = theme === 'dark' ? 0.65 : 0.48;

  return (
    <div
      aria-hidden="true"
      data-testid="top-pine-garland"
      data-garland-theme={garlandTheme}
      className={`pointer-events-none select-none absolute top-0 left-0 right-0 z-[2] flex items-start justify-between overflow-hidden h-[62px] sm:h-[72px] transition-opacity duration-500 ${
        theme === 'dark' ? 'opacity-[0.46]' : 'opacity-[0.36]'
      }`}
    >
      <PineSpray palette={palette} frostOpacity={frostOpacity} />

      {/* Center ultra-faint decorated connecting spruce bough */}
      <svg
        width="340"
        height="42"
        viewBox="0 0 340 42"
        fill="none"
        className="hidden md:block h-[34px] w-auto opacity-85 pine-branch-sway"
      >
        <path
          d="M0 3 Q 170 16 340 3"
          stroke={palette.twig}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.68"
        />
        <g stroke={palette.needleA} strokeWidth="1.15" strokeLinecap="round" opacity="0.88">
          <path d="M26 5 L18 16 M52 8 L45 19 M80 10 L75 21 M110 12 L106 23 M140 13 L138 24 M170 13 L170 25 M200 13 L202 24 M230 12 L234 23 M260 10 L265 21 M288 8 L295 19 M314 5 L322 16" />
        </g>
        <g stroke={palette.needleB} strokeWidth="1.05" strokeLinecap="round" opacity="0.82">
          <path d="M38 6 L44 17 M66 9 L72 20 M96 11 L101 22 M126 13 L130 23 M154 13 L157 24 M186 13 L183 24 M214 13 L210 23 M244 11 L239 22 M274 9 L268 20 M302 6 L296 17" />
        </g>
        <g>
          <line x1="170" y1="14" x2="170" y2="23" stroke={palette.primary} strokeWidth="0.65" opacity="0.75" />
          <circle cx="170" cy="26.5" r="3.4" fill={palette.primary} opacity="0.9" />
          <circle cx="169" cy="25.4" r="0.9" fill="#ffffff" opacity="0.75" />
        </g>
        <g className="pine-fairy-twinkle">
          <circle cx="62" cy="13" r="1.5" fill={palette.fairy} />
          <circle cx="118" cy="16" r="1.6" fill={palette.secondary} />
          <circle cx="222" cy="16" r="1.6" fill={palette.secondary} />
          <circle cx="278" cy="13" r="1.5" fill={palette.fairy} />
        </g>
      </svg>

      <PineSpray flip palette={palette} frostOpacity={frostOpacity} />
    </div>
  );
}
