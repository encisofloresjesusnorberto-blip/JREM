import React from 'react';
import { AppTheme } from '../utils/themeConfig';

interface MenuWaveBackgroundProps {
  theme: AppTheme;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const MenuWaveBackground: React.FC<MenuWaveBackgroundProps> = ({
  theme,
  orientation = 'horizontal',
  className = '',
}) => {
  // Theme-specific colors and gradients for the waves
  const waveStyles = {
    black: {
      gradientFrom: '#000000',
      gradientVia: '#050507',
      gradientTo: '#000000',
      primaryStroke: '#3f3f46',
      secondaryStroke: '#27272a',
      accentStroke: '#18181b',
      glow: 'rgba(203, 213, 225, 0.05)',
    },
    ice: {
      gradientFrom: '#020712',
      gradientVia: '#06162a',
      gradientTo: '#01040a',
      primaryStroke: '#00f0ff',
      secondaryStroke: '#38bdf8',
      accentStroke: '#0284c7',
      glow: 'rgba(0, 240, 255, 0.40)',
    },
    bizarro: {
      gradientFrom: '#080a0d',
      gradientVia: '#12161d',
      gradientTo: '#050608',
      primaryStroke: '#cbd5e1',
      secondaryStroke: '#94a3b8',
      accentStroke: '#64748b',
      glow: 'rgba(203, 213, 225, 0.30)',
    },
    azul: {
      gradientFrom: '#02132b',
      gradientVia: '#052249',
      gradientTo: '#010a17',
      primaryStroke: '#38bdf8',
      secondaryStroke: '#60a5fa',
      accentStroke: '#0284c7',
      glow: 'rgba(56, 189, 248, 0.35)',
    },
    verde: {
      gradientFrom: '#022416',
      gradientVia: '#063a24',
      gradientTo: '#01150d',
      primaryStroke: '#10b981',
      secondaryStroke: '#34d399',
      accentStroke: '#059669',
      glow: 'rgba(16, 185, 129, 0.35)',
    },
    claro: {
      gradientFrom: orientation === 'vertical' ? '#f1f5f9' : '#ffffff',
      gradientVia: orientation === 'vertical' ? '#e2e8f0' : '#f8fafc',
      gradientTo: orientation === 'vertical' ? '#edf2f7' : '#ffffff',
      primaryStroke: orientation === 'vertical' ? '#64748b' : '#94a3b8',
      secondaryStroke: orientation === 'vertical' ? '#94a3b8' : '#cbd5e1',
      accentStroke: orientation === 'vertical' ? '#475569' : '#cbd5e1',
      glow: orientation === 'vertical' ? 'rgba(100, 116, 139, 0.25)' : 'rgba(226, 232, 240, 0.4)',
    },
    obscuro: {
      gradientFrom: '#070b10',
      gradientVia: '#0e141d',
      gradientTo: '#05070a',
      primaryStroke: '#0e7440',
      secondaryStroke: '#10b981',
      accentStroke: '#34d399',
      glow: 'rgba(16, 185, 129, 0.25)',
    },
    grafito: {
      gradientFrom: '#101215',
      gradientVia: '#17191d',
      gradientTo: '#0d0e11',
      primaryStroke: '#e8940c',
      secondaryStroke: '#b0700a',
      accentStroke: '#f59e0b',
      glow: 'rgba(232, 148, 12, 0.25)',
    },
    arena: {
      gradientFrom: orientation === 'vertical' ? '#ede5d5' : '#f0e8d8',
      gradientVia: orientation === 'vertical' ? '#e5dcc7' : '#ede5d5',
      gradientTo: orientation === 'vertical' ? '#ddd1bb' : '#e5dcc7',
      primaryStroke: '#b89467',
      secondaryStroke: '#8c6d46',
      accentStroke: '#e8940c',
      glow: 'rgba(184, 148, 103, 0.20)',
    },
    fuego: {
      gradientFrom: '#16181d',
      gradientVia: '#2f1f18',
      gradientTo: '#21242c',
      primaryStroke: '#c2410c',
      secondaryStroke: '#facc15',
      accentStroke: '#facc15',
      glow: 'rgba(250, 204, 21, 0.28)',
    },
    zafiro: {
      gradientFrom: orientation === 'vertical' ? '#e0edfd' : '#dbeafe',
      gradientVia: orientation === 'vertical' ? '#eef4fa' : '#eff6ff',
      gradientTo: orientation === 'vertical' ? '#dbeafe' : '#dbeafe',
      primaryStroke: '#1d4ed8',
      secondaryStroke: '#3b82f6',
      accentStroke: '#60a5fa',
      glow: 'rgba(29, 78, 216, 0.25)',
    },
  }[theme] || {
    gradientFrom: '#022416',
    gradientVia: '#063a24',
    gradientTo: '#01150d',
    primaryStroke: '#10b981',
    secondaryStroke: '#34d399',
    accentStroke: '#059669',
    glow: 'rgba(16, 185, 129, 0.35)',
  };

  if (orientation === 'vertical') {
    return (
      <div
        className={`absolute inset-0 pointer-events-none overflow-hidden select-none ${className}`}
        style={{
          background: `linear-gradient(180deg, ${waveStyles.gradientFrom} 0%, ${waveStyles.gradientVia} 48%, ${waveStyles.gradientTo} 100%)`,
        }}
      >
        {/* Glowing atmospheric halo */}
        <div
          className="absolute -right-16 top-1/3 w-48 h-64 rounded-full filter blur-2xl opacity-25"
          style={{ backgroundColor: waveStyles.primaryStroke }}
        />

        {/* Dynamic flowing ribbon lines down the vertical rail */}
        <svg
          className={`absolute inset-0 w-full h-full ${theme === 'claro' ? 'opacity-85' : 'opacity-60'}`}
          preserveAspectRatio="none"
          viewBox="0 0 160 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={`vertGrad1-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={waveStyles.primaryStroke} stopOpacity="0.8" />
              <stop offset="50%" stopColor={waveStyles.secondaryStroke} stopOpacity="0.4" />
              <stop offset="100%" stopColor={waveStyles.accentStroke} stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id={`vertGrad2-${theme}`} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={waveStyles.secondaryStroke} stopOpacity="0.7" />
              <stop offset="60%" stopColor={waveStyles.primaryStroke} stopOpacity="0.3" />
              <stop offset="100%" stopColor={waveStyles.accentStroke} stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Smooth bezier curves sheaf */}
          <path
            d="M -10 120 C 60 180, 140 260, 120 420 C 100 580, 10 660, 40 820"
            stroke={`url(#vertGrad1-${theme})`}
            strokeWidth="1.2"
          />
          <path
            d="M -15 140 C 70 200, 148 275, 128 435 C 108 595, 15 675, 45 835"
            stroke={`url(#vertGrad1-${theme})`}
            strokeWidth="1.2"
          />
          <path
            d="M -20 160 C 80 220, 156 290, 136 450 C 116 610, 20 690, 50 850"
            stroke={`url(#vertGrad1-${theme})`}
            strokeWidth="1.2"
          />
          <path
            d="M -25 180 C 90 240, 164 305, 144 465 C 124 625, 25 705, 55 865"
            stroke={`url(#vertGrad2-${theme})`}
            strokeWidth="1.2"
          />
          <path
            d="M -30 200 C 100 260, 172 320, 152 480 C 132 640, 30 720, 60 880"
            stroke={`url(#vertGrad2-${theme})`}
            strokeWidth="1.2"
          />
          <path
            d="M -35 220 C 110 280, 180 335, 160 495 C 140 655, 35 735, 65 895"
            stroke={`url(#vertGrad1-${theme})`}
            strokeWidth="1.2"
          />
          <path
            d="M -40 240 C 120 300, 188 350, 168 510 C 148 670, 40 750, 70 910"
            stroke={`url(#vertGrad2-${theme})`}
            strokeWidth="1.2"
          />

          {/* Secondary counter-wave ribbon */}
          <path
            d="M 120 -20 C 140 180, 20 280, 30 460 C 40 640, 150 710, 130 850"
            stroke={waveStyles.primaryStroke}
            strokeOpacity="0.25"
            strokeWidth="1.0"
          />
          <path
            d="M 130 0 C 150 200, 28 295, 38 475 C 48 655, 158 725, 138 865"
            stroke={waveStyles.secondaryStroke}
            strokeOpacity="0.20"
            strokeWidth="1.0"
          />
          <path
            d="M 140 20 C 160 220, 36 310, 46 490 C 56 670, 166 740, 146 880"
            stroke={waveStyles.accentStroke}
            strokeOpacity="0.15"
            strokeWidth="1.0"
          />
        </svg>
      </div>
    );
  }

  // Default: Horizontal orientation for TopNav & WorkspaceTopNav
  return (
    <div
      className={`absolute inset-0 pointer-events-none overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(90deg, ${waveStyles.gradientFrom} 0%, ${waveStyles.gradientVia} 52%, ${waveStyles.gradientTo} 100%)`,
      }}
    >
      {/* Soft atmospheric ambient glow */}
      <div
        className="absolute left-1/4 -top-12 w-96 h-28 rounded-full filter blur-2xl opacity-20"
        style={{ backgroundColor: waveStyles.primaryStroke }}
      />
      <div
        className="absolute right-10 -bottom-8 w-72 h-20 rounded-full filter blur-xl opacity-20"
        style={{ backgroundColor: waveStyles.secondaryStroke }}
      />

      {/* Horizontal flowing ribbon lines across the top menu */}
      <svg
        className="absolute inset-0 w-full h-full opacity-65"
        preserveAspectRatio="none"
        viewBox="0 0 1200 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`horizGrad1-${theme}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={waveStyles.primaryStroke} stopOpacity="0.1" />
            <stop offset="35%" stopColor={waveStyles.primaryStroke} stopOpacity="0.75" />
            <stop offset="70%" stopColor={waveStyles.secondaryStroke} stopOpacity="0.5" />
            <stop offset="100%" stopColor={waveStyles.accentStroke} stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id={`horizGrad2-${theme}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={waveStyles.secondaryStroke} stopOpacity="0.05" />
            <stop offset="40%" stopColor={waveStyles.secondaryStroke} stopOpacity="0.65" />
            <stop offset="75%" stopColor={waveStyles.primaryStroke} stopOpacity="0.35" />
            <stop offset="100%" stopColor={waveStyles.accentStroke} stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Ribbon Sheaf - Multiple parallel sinusoids with smooth variation */}
        <path
          d="M 0 32 C 180 8, 320 54, 520 28 C 720 2, 890 56, 1080 20 C 1140 10, 1180 24, 1200 26"
          stroke={`url(#horizGrad1-${theme})`}
          strokeWidth="1.2"
        />
        <path
          d="M 0 35 C 185 11, 325 57, 525 31 C 725 5, 895 59, 1085 23 C 1145 13, 1185 27, 1200 29"
          stroke={`url(#horizGrad1-${theme})`}
          strokeWidth="1.2"
        />
        <path
          d="M 0 38 C 190 14, 330 60, 530 34 C 730 8, 900 62, 1090 26 C 1150 16, 1190 30, 1200 32"
          stroke={`url(#horizGrad1-${theme})`}
          strokeWidth="1.2"
        />
        <path
          d="M 0 41 C 195 17, 335 63, 535 37 C 735 11, 905 65, 1095 29 C 1155 19, 1195 33, 1200 35"
          stroke={`url(#horizGrad2-${theme})`}
          strokeWidth="1.2"
        />
        <path
          d="M 0 44 C 200 20, 340 66, 540 40 C 740 14, 910 68, 1100 32 C 1160 22, 1200 36, 1200 38"
          stroke={`url(#horizGrad2-${theme})`}
          strokeWidth="1.2"
        />
        <path
          d="M 0 47 C 205 23, 345 69, 545 43 C 745 17, 915 71, 1105 35 C 1165 25, 1200 39, 1200 41"
          stroke={`url(#horizGrad1-${theme})`}
          strokeWidth="1.2"
        />
        <path
          d="M 0 50 C 210 26, 350 72, 550 46 C 750 20, 920 74, 1110 38 C 1170 28, 1200 42, 1200 44"
          stroke={`url(#horizGrad2-${theme})`}
          strokeWidth="1.2"
        />

        {/* Counter-wave accent lines */}
        <path
          d="M 0 14 C 220 54, 440 8, 660 48 C 880 12, 1040 50, 1200 18"
          stroke={waveStyles.primaryStroke}
          strokeOpacity="0.25"
          strokeWidth="1.0"
        />
        <path
          d="M 0 18 C 225 57, 445 11, 665 51 C 885 15, 1045 53, 1200 21"
          stroke={waveStyles.secondaryStroke}
          strokeOpacity="0.18"
          strokeWidth="1.0"
        />
      </svg>
    </div>
  );
};
