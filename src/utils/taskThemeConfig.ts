import type React from 'react';
import { AppTheme, THEMES } from './themeConfig';

export interface TaskThemePalette {
  theme: AppTheme;
  // The 6 strict colors
  fondo: string;        // 1. Fondo de la vista
  superficie: string;   // 2. Fondo de tarjetas y paneles
  banner: string;       // 3. Banner superior, headers, tiles internas e inputs
  borde: string;        // 4. Bordes y divisores
  texto: string;        // 5. Tipografías, títulos, números y etiquetas
  indicador: string;    // 6. Botones, iconos, emotes, gráficos sparkline, barras de avance e indicadores

  // Derivative Tailwind & inline helpers for pristine rendering
  isDark: boolean;
  pageContainerStyle: React.CSSProperties;
  cardStyle: React.CSSProperties;
  innerTileStyle: React.CSSProperties;
  bannerHeaderStyle: React.CSSProperties;
  inputStyle: React.CSSProperties;
  borderStyle: React.CSSProperties;
  
  // Text styles
  titleStyle: React.CSSProperties;
  subtextStyle: React.CSSProperties;
  mutedTextStyle: React.CSSProperties;

  // Indicator / Action / Graphic styles
  primaryButtonStyle: React.CSSProperties;
  secondaryButtonStyle: React.CSSProperties;
  iconStyle: React.CSSProperties;
  activeBadgeStyle: React.CSSProperties;
  inactiveBadgeStyle: React.CSSProperties;
  progressTrackStyle: React.CSSProperties;
  progressBarFillStyle: React.CSSProperties;
  sparklineColor: string;
}

export function getTaskThemePalette(theme: AppTheme): TaskThemePalette {
  const base = THEMES[theme] || THEMES.azul;
  const isDark = base.isDark;

  // 6 strict colors mapped from theme
  let fondo = base.colors.fondo;
  let superficie = base.colors.superficie;
  let banner = base.palette.panel2 || base.colors.banner;
  let borde = base.colors.borde;
  let texto = base.colors.texto;
  let indicador = base.colors.indicador;

  // Ensure high-contrast fine tuning for light vs dark themes
  if (theme === 'azul') {
    fondo = '#040b18';
    superficie = '#0a162e';
    banner = '#0f2042';
    borde = '#13284f';
    texto = '#f0f8ff';
    indicador = '#00a6fb';
  } else if (theme === 'verde') {
    fondo = '#f0fdf4';
    superficie = '#ffffff';
    banner = '#dcfce7';
    borde = '#bbf7d0';
    texto = '#064e3b';
    indicador = '#065f46';
  } else if (theme === 'arena') {
    fondo = '#f4ede2';
    superficie = '#fdfbf7';
    banner = '#ebe2d3';
    borde = '#ddd0ba';
    texto = '#292117';
    indicador = '#d97706';
  } else if (theme === 'claro') {
    fondo = '#f3f6fb';
    superficie = '#ffffff';
    banner = '#f1f5f9';
    borde = '#cbd5e1';
    texto = '#0f172a';
    indicador = '#002661';
  } else if (theme === 'black') {
    fondo = '#000000';
    superficie = '#0a0a0c';
    banner = '#141417';
    borde = '#222226';
    texto = '#f8fafc';
    indicador = '#cbd5e1';
  } else if (theme === 'ice') {
    fondo = '#030712';
    superficie = '#081326';
    banner = '#0d1f3d';
    borde = '#132f54';
    texto = '#f1f5f9';
    indicador = '#00f0ff';
  } else if (theme === 'bizarro') {
    fondo = '#0a0c10';
    superficie = '#141822';
    banner = '#1c2230';
    borde = '#2d3748';
    texto = '#f8fafc';
    indicador = '#cbd5e1';
  } else if (theme === 'obscuro') {
    fondo = '#0b0f19';
    superficie = '#141c2c';
    banner = '#1c273d';
    borde = '#243044';
    texto = '#edf2f7';
    indicador = '#6c8cff';
  } else if (theme === 'grafito') {
    fondo = '#121418';
    superficie = '#1a1e26';
    banner = '#242a35';
    borde = '#2e3542';
    texto = '#eef0f4';
    indicador = '#f59e0b';
  } else if (theme === 'fuego') {
    fondo = '#16181d';
    superficie = '#21242c';
    banner = '#2f1f18';
    borde = '#c2410c';
    texto = '#fefce8';
    indicador = '#facc15';
  } else if (theme === 'zafiro') {
    fondo = '#eef4fa';
    superficie = '#ffffff';
    banner = '#dbeafe';
    borde = '#bfdbfe';
    texto = '#0f2757';
    indicador = '#1d4ed8';
  }

  return {
    theme,
    fondo,
    superficie,
    banner,
    borde,
    texto,
    indicador,
    isDark,

    // Layout Containers
    pageContainerStyle: {
      backgroundColor: fondo,
      color: texto,
    },
    cardStyle: {
      backgroundColor: superficie,
      borderColor: borde,
      color: texto,
    },
    innerTileStyle: {
      backgroundColor: banner,
      borderColor: borde,
      color: texto,
    },
    bannerHeaderStyle: {
      backgroundColor: banner,
      borderColor: borde,
      color: texto,
    },
    inputStyle: {
      backgroundColor: banner,
      borderColor: borde,
      color: texto,
    },
    borderStyle: {
      borderColor: borde,
    },

    // Typography
    titleStyle: {
      color: texto,
    },
    subtextStyle: {
      color: texto,
      opacity: 0.72,
    },
    mutedTextStyle: {
      color: texto,
      opacity: 0.52,
    },

    // Indicators / Buttons / Visuals
    primaryButtonStyle: {
      backgroundColor: theme === 'fuego' ? '#facc15' : indicador,
      borderColor: theme === 'fuego' ? '#facc15' : indicador,
      color: theme === 'fuego' ? '#16181d' : (isDark ? (theme === 'black' || theme === 'bizarro' ? '#000000' : '#ffffff') : '#ffffff'),
    },
    secondaryButtonStyle: {
      backgroundColor: theme === 'fuego' ? '#2f1f18' : banner,
      borderColor: theme === 'fuego' ? '#c2410c' : borde,
      color: theme === 'fuego' ? '#fefce8' : texto,
    },
    iconStyle: {
      color: indicador,
    },
    activeBadgeStyle: {
      backgroundColor: `${indicador}22`,
      borderColor: `${indicador}66`,
      color: isDark ? texto : indicador,
    },
    inactiveBadgeStyle: {
      backgroundColor: banner,
      borderColor: borde,
      color: texto,
      opacity: 0.75,
    },
    progressTrackStyle: {
      backgroundColor: `${borde}80`,
    },
    progressBarFillStyle: {
      backgroundColor: indicador,
    },
    sparklineColor: indicador,
  };
}
