import React, { useId } from 'react';
import { AppTheme } from '../utils/themeConfig';

interface HighUpLogoProps {
  className?: string;
  height?: number | string;
  showText?: boolean;
  isDark?: boolean;
  theme?: AppTheme | string;
  variant?: 'solid' | 'outline' | 'auto';
  currentTheme?: AppTheme | string;
}

export const HighUpLogo: React.FC<HighUpLogoProps> = ({
  className = '',
  height = 38,
  showText = true,
  isDark = true,
  theme,
  variant = 'auto',
  currentTheme: propTheme,
}) => {
  // Brand Neon Chartreuse from LogoJremOF.png
  const neonLime = '#bef82a';
  const rawId = useId();
  const idPrefix = rawId.replace(/[^a-zA-Z0-9]/g, '');

  // Determine active theme
  const effectiveTheme = (propTheme || theme || (isDark ? 'obscuro' : 'claro')) as string;
  const isLight = effectiveTheme === 'claro' || effectiveTheme === 'arena' || effectiveTheme === 'zafiro' || effectiveTheme === 'clara_zafiro';
  const isVerde = effectiveTheme === 'verde';
  const isBlack = effectiveTheme === 'black';
  const isIce = effectiveTheme === 'ice';
  const isBizarro = effectiveTheme === 'bizarro';
  const isFuego = effectiveTheme === 'fuego' || effectiveTheme === 'naranja';

  // Letter styling for 'REM' based on theme and reference images:
  // LogoJremOF_T.png shows outlined / transparent typography
  // LogoJremOF.png shows solid black / white typography
  const getRemStyle = () => {
    if (isLight) {
      // Solid dark navy/black for light backgrounds
      return {
        fill: effectiveTheme === 'zafiro' || effectiveTheme === 'clara_zafiro' ? '#0f2757' : '#05070c',
        stroke: 'none',
        strokeWidth: 0,
      };
    }
    if (isVerde) {
      // Outlined neon / white from LogoJremOF_T.png for verde
      return variant === 'solid'
        ? { fill: '#ffffff', stroke: 'none', strokeWidth: 0 }
        : { fill: 'none', stroke: neonLime, strokeWidth: 2.2 };
    }
    if (isBlack) {
      return { fill: '#ffffff', stroke: '#991b1b', strokeWidth: 0.6 };
    }
    if (isIce) {
      return { fill: '#ffffff', stroke: '#00f0ff', strokeWidth: 0.6 };
    }
    if (isBizarro) {
      return { fill: '#e2e8f0', stroke: '#94a3b8', strokeWidth: 0.5 };
    }
    if (isFuego) {
      return { fill: '#fefce8', stroke: '#c2410c', strokeWidth: 0.5 };
    }
    // Default dark themes (obscuro, azul, grafito)
    return { fill: '#ffffff', stroke: 'none', strokeWidth: 0 };
  };

  const remStyle = getRemStyle();

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <svg
        height={height}
        viewBox={showText ? '0 0 340 96' : '0 0 96 96'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0 transition-all duration-200"
      >
        <defs>
          {/* Neon Halo Glow Filter */}
          <filter id={`${idPrefix}-glow`} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation={isLight ? '2.5' : '4'}
              floodColor={isBlack ? '#dc2626' : isIce ? '#00f0ff' : isFuego ? '#facc15' : isLight ? '#1d4ed8' : neonLime}
              floodOpacity={isLight ? '0.45' : '0.8'}
            />
          </filter>

          {/* Gradient for the J */}
          <linearGradient id={`${idPrefix}-jGrad`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d8ff3a" />
            <stop offset="100%" stopColor="#9de000" />
          </linearGradient>

          {/* Icon Inner Symbol Gradient */}
          <linearGradient id={`${idPrefix}-iconGrad`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d8ff3a" />
            <stop offset="100%" stopColor="#9de000" />
          </linearGradient>
        </defs>

        {/* 1. SQUIRCLE EMBLEM ICON */}
        <g filter={`url(#${idPrefix}-glow)`}>
          {/* Outer Squircle Container */}
          <rect
            x="6"
            y="6"
            width="84"
            height="84"
            rx="26"
            ry="26"
            fill="#06080e"
            stroke={isBlack ? '#ef4444' : isIce ? '#00f0ff' : neonLime}
            strokeWidth="4"
          />

          {/* Top-Right Square Dot with softened corners */}
          <rect
            x="54"
            y="23"
            width="15"
            height="15"
            rx="3.5"
            fill={isBlack ? '#ef4444' : isIce ? '#00f0ff' : `url(#${idPrefix}-iconGrad)`}
          />

          {/* Left Upper Horizontal Pill / Hook Shoulder */}
          <path
            d="M 27 46.5 H 48.5 C 51.5 46.5 54 49 54 52 C 54 55 51.5 57.5 48.5 57.5 H 27 C 24 57.5 21.5 55 21.5 52 C 21.5 49 24 46.5 27 46.5 Z"
            fill={isBlack ? '#ef4444' : isIce ? '#00f0ff' : `url(#${idPrefix}-iconGrad)`}
          />

          {/* Lower J-Curvature Hook */}
          <path
            d="M 54 52 V 62 C 54 71.5 47 77.5 38.5 77.5 C 30 77.5 23 71.5 23 62 H 34 C 34 66.2 36.5 68.5 38.5 68.5 C 41.5 68.5 44 66 44 62 V 52 H 54 Z"
            fill={isBlack ? '#ef4444' : isIce ? '#00f0ff' : `url(#${idPrefix}-iconGrad)`}
          />
        </g>

        {/* 2. "JREM" WORDMARK */}
        {showText && (
          <g transform="translate(10, 0)">
            {/* Letter 'J' with Left-Extending Roof & Gradient Fill */}
            <path
              d="M 108 43 H 144 V 62 C 144 72 136.5 78.5 126.5 78.5 C 116.5 78.5 108 72 108 62 H 119.5 C 119.5 66.2 122.5 69 126.5 69 C 130.5 69 133 66.2 133 62 V 52 H 108 V 43 Z"
              fill={isBlack ? '#ef4444' : isIce ? '#00f0ff' : `url(#${idPrefix}-jGrad)`}
              stroke="#040608"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />

            {/* Letter 'R' - Futuristic Geometric Cut */}
            <path
              d="M 156 43 H 185 C 193.5 43 199 48 199 55.2 C 199 60.8 194.5 64.8 188.5 66.2 L 201 78.5 H 188 L 178 67.5 H 168 V 78.5 H 156 V 43 Z M 168 51.5 V 59.5 H 183.5 C 187 59.5 189 58 189 55.2 C 189 52.5 187 51.5 183.5 51.5 H 168 Z"
              fillRule="evenodd"
              fill={remStyle.fill}
              stroke={remStyle.stroke}
              strokeWidth={remStyle.strokeWidth}
              strokeLinejoin="round"
            />

            {/* Letter 'E' - Modern Sharp Techno Bars */}
            <path
              d="M 210 43 H 246 V 51.5 H 222 V 56.5 H 242 V 64.5 H 222 V 70.5 H 246 V 78.5 H 210 V 43 Z"
              fill={remStyle.fill}
              stroke={remStyle.stroke}
              strokeWidth={remStyle.strokeWidth}
              strokeLinejoin="round"
            />

            {/* Letter 'M' - Clean Angled Tech M */}
            <path
              d="M 256 43 H 268.5 L 281.5 64 L 294.5 43 H 307 V 78.5 H 296 V 56 L 285.5 73.5 H 277.5 L 267 56 V 78.5 H 256 V 43 Z"
              fill={remStyle.fill}
              stroke={remStyle.stroke}
              strokeWidth={remStyle.strokeWidth}
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
};

// Also export as JremLogo alias
export const JremLogo = HighUpLogo;

