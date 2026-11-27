export type AppTheme = 'verde' | 'azul' | 'obscuro' | 'claro' | 'grafito' | 'arena' | 'black' | 'ice' | 'bizarro' | 'fuego' | 'zafiro';

export interface ThemeStandardColors {
  fondo: string;       // 1. Color de Fondo (Canvas de la app)
  superficie: string;  // 2. Color de Superficie (Tarjetas, Paneles, Modales)
  banner: string;      // 3. Color de Banner (TopNav, Subnav, Table Headers)
  borde: string;       // 4. Color de Borde / Separador
  texto: string;       // 5. Color de Texto Único (Todas las tipografías)
  indicador: string;   // 6. Color de Indicador / Acento Único (Todos los badges, dots y botones activos)
}

export interface ThemeDefinition {
  id: AppTheme;
  name: string;
  badge: string;
  description: string;
  colors: ThemeStandardColors;
  palette: {
    bg: string;
    bgNav: string;
    borderNav: string;
    panel: string;
    panel2: string;
    border: string;
    borderSoft: string;
    text: string;
    textDim: string;
    textFaint: string;
    accent: string;
    accentSoft: string;
    accentGradient: string;
    ok: string;
    warn: string;
    crit: string;
  };
  swatches: string[];
  isDark: boolean;
}

export const THEMES: Record<AppTheme, ThemeDefinition> = {
  black: {
    id: 'black',
    name: 'Red / Matte Crimson',
    badge: 'Rojo Mate / Crimson Slate',
    description: 'Estilo negro mate con banners en negro puro (#000000), fondo negro (#000000), paneles sobrios grafito (#0A0A0C) y botones negro mate con tipografía plata mate (#CBD5E1).',
    colors: {
      fondo: '#000000',
      superficie: '#0a0a0c',
      banner: '#000000',
      borde: '#222226',
      texto: '#e2e8f0',
      indicador: '#cbd5e1',
    },
    palette: {
      bg: '#000000',
      bgNav: '#000000',
      borderNav: '#222226',
      panel: '#0a0a0c',
      panel2: '#141417',
      border: '#222226',
      borderSoft: '#18181b',
      text: '#f8fafc',
      textDim: '#cbd5e1',
      textFaint: '#94a3b8',
      accent: '#cbd5e1',
      accentSoft: '#cbd5e118',
      accentGradient: 'linear-gradient(135deg, #18181b 0%, #0d0d0f 100%)',
      ok: '#cbd5e1',
      warn: '#d97706',
      crit: '#dc2626',
    },
    swatches: ['#000000', '#000000', '#0a0a0c', '#222226', '#e2e8f0', '#cbd5e1'],
    isDark: true,
  },
  ice: {
    id: 'ice',
    name: 'Ice',
    badge: 'Ice / Cryo Glacial',
    description: 'Estilo glacial ártico con negro hielo (#030712), cian criogénico (#00F0FF), paneles gélidos y texto en gris platino.',
    colors: {
      fondo: '#030712',
      superficie: '#081326',
      banner: '#02050e',
      borde: '#132f54',
      texto: '#f1f5f9',
      indicador: '#00f0ff',
    },
    palette: {
      bg: '#030712',
      bgNav: '#02050e',
      borderNav: '#132f54',
      panel: '#081326',
      panel2: '#0d1f3d',
      border: '#132f54',
      borderSoft: '#0b203d',
      text: '#f1f5f9',
      textDim: '#94a3b8',
      textFaint: '#64748b',
      accent: '#00f0ff',
      accentSoft: '#00f0ff22',
      accentGradient: 'linear-gradient(135deg, #00f0ff 0%, #0284c7 100%)',
      ok: '#00f0ff',
      warn: '#38bdf8',
      crit: '#f43f5e',
    },
    swatches: ['#02050e', '#030712', '#081326', '#132f54', '#f1f5f9', '#00f0ff'],
    isDark: true,
  },
  bizarro: {
    id: 'bizarro',
    name: 'Bizarro',
    badge: 'Titanio / Plata Mate',
    description: 'Estilo industrial gunmetal mate con negro grafito (#0A0C10), placas de acero (#141822), plata cepillada y texto en blanco.',
    colors: {
      fondo: '#0a0c10',
      superficie: '#141822',
      banner: '#07080c',
      borde: '#2d3748',
      texto: '#f8fafc',
      indicador: '#cbd5e1',
    },
    palette: {
      bg: '#0a0c10',
      bgNav: '#07080c',
      borderNav: '#2d3748',
      panel: '#141822',
      panel2: '#1c2230',
      border: '#2d3748',
      borderSoft: '#1e2533',
      text: '#f8fafc',
      textDim: '#cbd5e1',
      textFaint: '#94a3b8',
      accent: '#cbd5e1',
      accentSoft: '#cbd5e120',
      accentGradient: 'linear-gradient(135deg, #cbd5e1 0%, #64748b 100%)',
      ok: '#94a3b8',
      warn: '#cbd5e1',
      crit: '#ef4444',
    },
    swatches: ['#07080c', '#0a0c10', '#141822', '#2d3748', '#f8fafc', '#cbd5e1'],
    isDark: true,
  },
  obscuro: {
    id: 'obscuro',
    name: 'Obscuro',
    badge: 'Obsidiana Cyber Indigo',
    description: 'Menú carbón obsidiana (#0B0F19) con paneles mate (#141C2C), acentos periwinkle/índigo (#6C8CFF) y texto estelar (#EDF2F7).',
    colors: {
      fondo: '#0b0f19',
      superficie: '#141c2c',
      banner: '#080b12',
      borde: '#243044',
      texto: '#edf2f7',
      indicador: '#6c8cff',
    },
    palette: {
      bg: '#0b0f19',
      bgNav: '#080b12',
      borderNav: '#243044',
      panel: '#141c2c',
      panel2: '#1c273d',
      border: '#243044',
      borderSoft: '#1a2232',
      text: '#edf2f7',
      textDim: '#b2bece',
      textFaint: '#78889e',
      accent: '#6c8cff',
      accentSoft: '#6c8cff22',
      accentGradient: 'linear-gradient(135deg, #6c8cff 0%, #4f46e5 100%)',
      ok: '#6c8cff',
      warn: '#818cf8',
      crit: '#f43f5e',
    },
    swatches: ['#080b12', '#0b0f19', '#141c2c', '#243044', '#edf2f7', '#6c8cff'],
    isDark: true,
  },
  azul: {
    id: 'azul',
    name: 'Azul',
    badge: 'NOC Command Center',
    description: 'Centro de comando naval profundo (#040B18) con paneles zafiro (#0A162E), ondas azul eléctrico (#00A6FB) y banner central blanco.',
    colors: {
      fondo: '#040b18',
      superficie: '#0a162e',
      banner: '#ffffff',
      borde: '#13284f',
      texto: '#f0f8ff',
      indicador: '#00a6fb',
    },
    palette: {
      bg: '#040b18',
      bgNav: '#020610',
      borderNav: '#13284f',
      panel: '#0a162e',
      panel2: '#0f2042',
      border: '#13284f',
      borderSoft: '#0b1d3d',
      text: '#f0f8ff',
      textDim: '#93c5fd',
      textFaint: '#60a5fa',
      accent: '#00a6fb',
      accentSoft: '#00a6fb22',
      accentGradient: 'linear-gradient(135deg, #00a6fb 0%, #0284c7 100%)',
      ok: '#00a6fb',
      warn: '#38bdf8',
      crit: '#ef4444',
    },
    swatches: ['#020610', '#040b18', '#0a162e', '#13284f', '#f0f8ff', '#00a6fb'],
    isDark: true,
  },
  verde: {
    id: 'verde',
    name: 'Verde',
    badge: 'Verde DBA Emerald',
    description: 'Interfaces limpias de alto contraste con fondo menta (#F0FDF4), tarjetas blancas, bordes esmeralda (#BBF7D0), textos bosque profundo (#064E3B) y botones (#065F46).',
    colors: {
      fondo: '#f0fdf4',
      superficie: '#ffffff',
      banner: '#ffffff',
      borde: '#bbf7d0',
      texto: '#064e3b',
      indicador: '#065f46',
    },
    palette: {
      bg: '#f0fdf4',
      bgNav: '#020e08',
      borderNav: '#0f3d27',
      panel: '#ffffff',
      panel2: '#dcfce7',
      border: '#bbf7d0',
      borderSoft: '#e2ede4',
      text: '#064e3b',
      textDim: '#047857',
      textFaint: '#10b981',
      accent: '#065f46',
      accentSoft: '#dcfce7',
      accentGradient: 'linear-gradient(135deg, #065f46 0%, #047857 100%)',
      ok: '#059669',
      warn: '#d97706',
      crit: '#dc2626',
    },
    swatches: ['#020e08', '#f0fdf4', '#ffffff', '#bbf7d0', '#064e3b', '#065f46'],
    isDark: false,
  },
  grafito: {
    id: 'grafito',
    name: 'Grafito',
    badge: 'Grafito Carbon Pro',
    description: 'Paleta técnica carbón mate (#121418) con chasis grafito (#1A1E26), bordes tungsteno (#2E3542) y acentos ámbar dorado (#F59E0B).',
    colors: {
      fondo: '#121418',
      superficie: '#1a1e26',
      banner: '#0e1014',
      borde: '#2e3542',
      texto: '#eef0f4',
      indicador: '#f59e0b',
    },
    palette: {
      bg: '#121418',
      bgNav: '#0e1014',
      borderNav: '#2e3542',
      panel: '#1a1e26',
      panel2: '#242a35',
      border: '#2e3542',
      borderSoft: '#222731',
      text: '#eef0f4',
      textDim: '#bcc2cc',
      textFaint: '#8a92a0',
      accent: '#f59e0b',
      accentSoft: '#f59e0b20',
      accentGradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      ok: '#10b981',
      warn: '#f59e0b',
      crit: '#ef4444',
    },
    swatches: ['#0e1014', '#121418', '#1a1e26', '#2e3542', '#eef0f4', '#f59e0b'],
    isDark: true,
  },
  arena: {
    id: 'arena',
    name: 'Arena',
    badge: 'Arena Cálido Editorial',
    description: 'Paleta cálida desierto (#F4EDE2) con paneles marfil porcelana (#FDFBF7), bordes tierra (#DDD0BA) y acento ocre profesional (#D97706).',
    colors: {
      fondo: '#f4ede2',
      superficie: '#fdfbf7',
      banner: '#ebe2d3',
      borde: '#ddd0ba',
      texto: '#292117',
      indicador: '#d97706',
    },
    palette: {
      bg: '#f4ede2',
      bgNav: '#ebe2d3',
      borderNav: '#ddd0ba',
      panel: '#fdfbf7',
      panel2: '#ebe2d3',
      border: '#ddd0ba',
      borderSoft: '#e4d8c3',
      text: '#292117',
      textDim: '#6b5843',
      textFaint: '#8c765e',
      accent: '#d97706',
      accentSoft: '#d9770618',
      accentGradient: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
      ok: '#16a34a',
      warn: '#d97706',
      crit: '#dc2626',
    },
    swatches: ['#ebe2d3', '#f4ede2', '#fdfbf7', '#ddd0ba', '#292117', '#d97706'],
    isDark: false,
  },
  claro: {
    id: 'claro',
    name: 'Claro',
    badge: 'Executive Slate / Atalait',
    description: 'Diseño ejecutivo corporativo con fondo pizarra suave (#F3F6FB), paneles cerámica blanca (#FFFFFF), azul marino (#002661) y texto ónix (#0F172A).',
    colors: {
      fondo: '#f3f6fb',
      superficie: '#ffffff',
      banner: '#ffffff',
      borde: '#cbd5e1',
      texto: '#0f172a',
      indicador: '#002661',
    },
    palette: {
      bg: '#f3f6fb',
      bgNav: '#ffffff',
      borderNav: '#cbd5e1',
      panel: '#ffffff',
      panel2: '#f1f5f9',
      border: '#cbd5e1',
      borderSoft: '#e2e8f0',
      text: '#0f172a',
      textDim: '#475569',
      textFaint: '#64748b',
      accent: '#002661',
      accentSoft: '#00266112',
      accentGradient: 'linear-gradient(135deg, #002661 0%, #1e3a8a 100%)',
      ok: '#16a34a',
      warn: '#ca8a04',
      crit: '#dc2626',
    },
    swatches: ['#002661', '#f3f6fb', '#ffffff', '#cbd5e1', '#0f172a', '#002661'],
    isDark: false,
  },
  fuego: {
    id: 'fuego',
    name: 'Naranja Fuego',
    badge: 'Naranja Fuego / Solar Ember',
    description: 'Paleta ejecutiva de 6 colores con fondo obsidiana grafito (#16181D), superficies carbón (#21242C), encabezados forja oscura (#2F1F18), bordes naranja fuego (#C2410C), texto marfil cálido (#FEFCE8) y acentos en amarillo solar (#FACC15).',
    colors: {
      fondo: '#16181d',      // 1. Fondo obsidiana grafito
      superficie: '#21242c', // 2. Superficie carbón ahumado
      banner: '#2f1f18',     // 3. Banner forja brasa oscura
      borde: '#c2410c',      // 4. Borde y acento naranja fuego corporativo
      texto: '#fefce8',      // 5. Texto marfil cálido
      indicador: '#facc15',  // 6. Indicador y acción amarillo solar
    },
    palette: {
      bg: '#16181d',
      bgNav: '#2f1f18',
      borderNav: '#c2410c',
      panel: '#21242c',
      panel2: '#2f1f18',
      border: '#c2410c',
      borderSoft: '#c2410c80',
      text: '#fefce8',
      textDim: '#fefce8cc',
      textFaint: '#fefce899',
      accent: '#facc15',
      accentSoft: '#facc1522',
      accentGradient: 'linear-gradient(135deg, #facc15 0%, #c2410c 100%)',
      ok: '#facc15',
      warn: '#facc15',
      crit: '#c2410c',
    },
    swatches: ['#16181d', '#21242c', '#2f1f18', '#c2410c', '#fefce8', '#facc15'],
    isDark: true,
  },
  zafiro: {
    id: 'zafiro',
    name: 'Clara Zafiro',
    badge: 'Clara Zafiro / Crystal Sapphire',
    description: 'Paleta ejecutiva luminosa con fondo gélido zafiro (#EEF4FA), paneles cerámica blanca (#FFFFFF), bordes zafiro (#BFDBFE), tipografía naval (#0F2757) y acento azul real (#1D4ED8).',
    colors: {
      fondo: '#eef4fa',
      superficie: '#ffffff',
      banner: '#dbeafe',
      borde: '#bfdbfe',
      texto: '#0f2757',
      indicador: '#1d4ed8',
    },
    palette: {
      bg: '#eef4fa',
      bgNav: '#dbeafe',
      borderNav: '#bfdbfe',
      panel: '#ffffff',
      panel2: '#e0edfd',
      border: '#bfdbfe',
      borderSoft: '#dbeafe',
      text: '#0f2757',
      textDim: '#1e40af',
      textFaint: '#3b82f6',
      accent: '#1d4ed8',
      accentSoft: '#1d4ed818',
      accentGradient: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)',
      ok: '#16a34a',
      warn: '#d97706',
      crit: '#dc2626',
    },
    swatches: ['#dbeafe', '#eef4fa', '#ffffff', '#bfdbfe', '#0f2757', '#1d4ed8'],
    isDark: false,
  },
};

/**
 * Returns structured classes for each theme to ensure strict visual consistency
 * across all interfaces (NOC Dashboard, Inventory, Workspace, Modals).
 * Strictly complies with:
 * - Exactly 6 colors per theme
 * - Menus with their respective colors
 * - Standardized buttons and inputs per theme
 */
export const getThemeClasses = (theme: AppTheme | string = 'azul') => {
  switch (theme) {
    case 'black':
    case 'red':
      return {
        colors: THEMES.black.colors,
        pageBg: 'bg-[#000000]',
        pageText: 'text-[#e2e8f0]',
        bannerBg: 'bg-[#000000] text-[#e2e8f0]',
        subnavBg: 'bg-[#000000] text-[#e2e8f0] border-b border-[#222226]',
        subnavBorder: 'border-[#222226]',
        subnavPillContainer: 'bg-[#0d0d0f] border border-[#222226]',
        subnavPillActive: 'bg-[#18181b] text-[#e2e8f0] font-bold shadow-xs border border-[#3f3f46]',
        subnavPillInactive: 'text-[#94a3b8] hover:text-[#f8fafc] hover:bg-[#18181b]',
        tabsBg: 'bg-[#000000] border-b border-[#222226]',
        tabActive: 'border-b-2 border-[#cbd5e1] text-[#f8fafc] bg-[#141416] font-bold shadow-xs',
        tabInactive: 'border-transparent text-[#94a3b8] hover:text-[#e2e8f0] hover:bg-[#141416]/50',
        tabIconActive: 'text-[#cbd5e1]',
        tabIconInactive: 'text-[#64748b]',
        cardBg: 'bg-[#0a0a0c] border border-[#222226] text-[#e2e8f0] shadow-xs',
        cardInnerBg: 'bg-[#141417] border border-[#222226]',
        cardTitle: 'text-[#f8fafc] font-bold',
        cardMetric: 'text-[#f8fafc] font-extrabold',
        cardSubtext: 'text-[#94a3b8] font-medium',
        badgeOk: 'text-[#cbd5e1] bg-[#18181b] border border-[#3f3f46] font-semibold',
        badgeInfo: 'text-[#94a3b8] bg-[#18181b] border border-[#3f3f46] font-semibold',
        badgeWarn: 'text-[#fbbf24] bg-[#fbbf24]/15 border border-[#fbbf24]/30 font-semibold',
        badgeCrit: 'text-[#f87171] bg-[#7f1d1d]/30 border border-[#b91c1c]/50 font-semibold',
        tableHeaderBg: 'bg-[#000000] text-[#e2e8f0] border-b border-[#222226] font-bold',
        tableHeaderText: 'text-[#e2e8f0]',
        tableRowText: 'text-[#e2e8f0]',
        tableRowEven: 'bg-[#0a0a0c] hover:bg-[#141418]',
        tableRowOdd: 'bg-[#050507] hover:bg-[#141418]',
        tableRowHover: 'hover:bg-[#141418]',
        tableRowSelected: 'bg-[#18181c] text-[#ffffff] font-bold border-l-4 border-l-[#cbd5e1]',
        tableBorder: 'border-[#222226]',
        tableDivider: 'divide-[#222226]',
        topBarBg: 'bg-[#000000]',
        topBarText: 'text-[#e2e8f0]',
        railBg: 'bg-[#000000] border-r border-[#222226] text-[#e2e8f0]',
        railBorder: 'border-[#222226]',
        railHeaderBg: 'bg-[#000000] border-b border-[#222226] text-[#e2e8f0] font-bold',
        railItemActive: 'bg-[#18181b] text-[#e2e8f0] border border-[#3f3f46] font-bold shadow-sm',
        railItemInactive: 'text-[#94a3b8] hover:text-[#f8fafc] hover:bg-[#18181b]/50',
        btnPrimary: 'bg-[#18181b] hover:bg-[#27272a] text-[#e2e8f0] font-bold shadow-xs border border-[#3f3f46]',
        btnSecondary: 'bg-[#0d0d0f] hover:bg-[#18181b] text-[#cbd5e1] hover:text-[#f8fafc] border border-[#222226] font-semibold',
        inputBg: 'bg-[#070709] border border-[#222226] text-[#f8fafc] placeholder-[#64748b] focus:border-[#71717a]',
        gaugeTrack: '#222226',
        gaugeFill: '#cbd5e1',
        accentText: 'text-[#cbd5e1]',
        accentSub: 'text-[#94a3b8]',
        tableLink: 'text-[#cbd5e1] hover:underline font-bold',
        indicatorColor: '#cbd5e1',
        isDark: true,
      };

    case 'ice':
      return {
        colors: THEMES.ice.colors,
        pageBg: 'bg-[#040a14]',
        pageText: 'text-[#e2e8f0]',
        bannerBg: 'bg-[#030810] text-[#e2e8f0]',
        subnavBg: 'bg-[#030810] text-[#e2e8f0] border-b border-[#132a47]',
        subnavBorder: 'border-[#132a47]',
        subnavPillContainer: 'bg-[#071322]/90 border border-[#132a47]',
        subnavPillActive: 'bg-[#0284c7] text-white font-bold shadow-xs border border-[#00f0ff]/60',
        subnavPillInactive: 'text-[#94a3b8] hover:text-white hover:bg-white/5',
        tabsBg: 'bg-[#030810] border-b border-[#132a47]',
        tabActive: 'border-b-2 border-[#00f0ff] text-white bg-[#091526] font-bold shadow-xs',
        tabInactive: 'border-transparent text-[#94a3b8] hover:text-white hover:bg-[#091526]/50',
        tabIconActive: 'text-[#00f0ff]',
        tabIconInactive: 'text-[#64748b]',
        cardBg: 'bg-[#091526] border border-[#132a47] text-[#e2e8f0] shadow-xs',
        cardInnerBg: 'bg-[#0e2038] border border-[#132a47]',
        cardTitle: 'text-[#e2e8f0] font-bold',
        cardMetric: 'text-[#e2e8f0] font-extrabold',
        cardSubtext: 'text-[#94a3b8] font-medium',
        badgeOk: 'text-[#00f0ff] bg-[#00f0ff]/15 border border-[#00f0ff]/40 font-semibold',
        badgeInfo: 'text-[#00f0ff] bg-[#00f0ff]/15 border border-[#00f0ff]/40 font-semibold',
        badgeWarn: 'text-[#38bdf8] bg-[#38bdf8]/15 border border-[#38bdf8]/40 font-semibold',
        badgeCrit: 'text-[#f43f5e] bg-[#f43f5e]/20 border border-[#f43f5e]/50 font-semibold',
        tableHeaderBg: 'bg-[#061120] text-[#e2e8f0] border-b border-[#132a47] font-bold',
        tableHeaderText: 'text-[#e2e8f0]',
        tableRowText: 'text-[#e2e8f0]',
        tableRowEven: 'bg-[#091526] hover:bg-[#0e2038]',
        tableRowOdd: 'bg-[#06101e] hover:bg-[#0e2038]',
        tableRowHover: 'hover:bg-[#0e2038]',
        tableRowSelected: 'bg-[#0f2440] text-[#e2e8f0] font-bold border-l-4 border-l-[#00f0ff]',
        tableBorder: 'border-[#132a47]',
        tableDivider: 'divide-[#132a47]',
        topBarBg: 'bg-[#030810]',
        topBarText: 'text-[#e2e8f0]',
        railBg: 'bg-[#030810] border-r border-[#132a47] text-[#e2e8f0]',
        railBorder: 'border-[#132a47]',
        railHeaderBg: 'bg-[#030810] border-b border-[#132a47] text-[#e2e8f0] font-bold',
        railItemActive: 'bg-[#0284c7] text-white border border-[#00f0ff]/50 font-bold shadow-sm',
        railItemInactive: 'text-[#94a3b8] hover:text-white hover:bg-white/5',
        btnPrimary: 'bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold shadow-xs border border-[#00f0ff]/40',
        btnSecondary: 'bg-[#091526] hover:bg-[#0e2038] text-[#e2e8f0] border border-[#132a47] font-semibold',
        inputBg: 'bg-[#050d1a] border border-[#132a47] text-[#e2e8f0] placeholder-[#64748b] focus:border-[#00f0ff]',
        gaugeTrack: '#132a47',
        gaugeFill: '#00f0ff',
        accentText: 'text-[#00f0ff]',
        accentSub: 'text-[#00f0ff]',
        tableLink: 'text-[#00f0ff] hover:underline',
        indicatorColor: '#00f0ff',
        isDark: true,
      };

    case 'bizarro':
      return {
        colors: THEMES.bizarro.colors,
        pageBg: 'bg-[#0b0d10]',
        pageText: 'text-[#f8fafc]',
        bannerBg: 'bg-[#08090c] text-[#f8fafc]',
        subnavBg: 'bg-[#08090c] text-[#f8fafc] border-b border-[#2a313d]',
        subnavBorder: 'border-[#2a313d]',
        subnavPillContainer: 'bg-[#12151b]/90 border border-[#2a313d]',
        subnavPillActive: 'bg-[#475569] text-white font-bold shadow-xs border border-[#cbd5e1]/40',
        subnavPillInactive: 'text-[#94a3b8] hover:text-white hover:bg-white/5',
        tabsBg: 'bg-[#08090c] border-b border-[#2a313d]',
        tabActive: 'border-b-2 border-[#cbd5e1] text-white bg-[#161a22] font-bold shadow-xs',
        tabInactive: 'border-transparent text-[#94a3b8] hover:text-white hover:bg-[#161a22]/50',
        tabIconActive: 'text-[#cbd5e1]',
        tabIconInactive: 'text-[#64748b]',
        cardBg: 'bg-[#161a22] border border-[#2a313d] text-[#f8fafc] shadow-xs',
        cardInnerBg: 'bg-[#202631] border border-[#2a313d]',
        cardTitle: 'text-[#f8fafc] font-bold',
        cardMetric: 'text-[#f8fafc] font-extrabold',
        cardSubtext: 'text-[#94a3b8] font-medium',
        badgeOk: 'text-[#cbd5e1] bg-[#cbd5e1]/15 border border-[#cbd5e1]/40 font-semibold',
        badgeInfo: 'text-[#cbd5e1] bg-[#cbd5e1]/15 border border-[#cbd5e1]/40 font-semibold',
        badgeWarn: 'text-[#f59e0b] bg-[#f59e0b]/15 border border-[#f59e0b]/40 font-semibold',
        badgeCrit: 'text-[#ef4444] bg-[#ef4444]/20 border border-[#ef4444]/50 font-semibold',
        tableHeaderBg: 'bg-[#0f1217] text-[#f8fafc] border-b border-[#2a313d] font-bold',
        tableHeaderText: 'text-[#f8fafc]',
        tableRowText: 'text-[#f8fafc]',
        tableRowEven: 'bg-[#161a22] hover:bg-[#202631]',
        tableRowOdd: 'bg-[#11141a] hover:bg-[#202631]',
        tableRowHover: 'hover:bg-[#202631]',
        tableRowSelected: 'bg-[#222834] text-[#f8fafc] font-bold border-l-4 border-l-[#cbd5e1]',
        tableBorder: 'border-[#2a313d]',
        tableDivider: 'divide-[#2a313d]',
        topBarBg: 'bg-[#08090c]',
        topBarText: 'text-[#f8fafc]',
        railBg: 'bg-[#08090c] border-r border-[#2a313d] text-[#f8fafc]',
        railBorder: 'border-[#2a313d]',
        railHeaderBg: 'bg-[#08090c] border-b border-[#2a313d] text-[#f8fafc] font-bold',
        railItemActive: 'bg-[#334155] text-white border border-[#cbd5e1]/50 font-bold shadow-sm',
        railItemInactive: 'text-[#94a3b8] hover:text-white hover:bg-white/5',
        btnPrimary: 'bg-[#475569] hover:bg-[#334155] text-white font-bold shadow-xs border border-[#cbd5e1]/40',
        btnSecondary: 'bg-[#161a22] hover:bg-[#202631] text-[#f8fafc] border border-[#2a313d] font-semibold',
        inputBg: 'bg-[#0c0e12] border border-[#2a313d] text-[#f8fafc] placeholder-[#64748b] focus:border-[#cbd5e1]',
        gaugeTrack: '#2a313d',
        gaugeFill: '#cbd5e1',
        accentText: 'text-[#cbd5e1]',
        accentSub: 'text-[#cbd5e1]',
        tableLink: 'text-[#cbd5e1] hover:underline',
        indicatorColor: '#cbd5e1',
        isDark: true,
      };

    case 'verde':
      return {
        colors: THEMES.verde.colors,
        pageBg: 'bg-[#f0fdf4]',
        pageText: 'text-[#064e3b]',
        bannerBg: 'bg-white text-[#064e3b] border-b border-[#bbf7d0]',
        subnavBg: 'bg-[#f0fdf4] text-[#064e3b] border-b border-[#bbf7d0]',
        subnavBorder: 'border-[#bbf7d0]',
        subnavPillContainer: 'bg-white border border-[#bbf7d0]',
        subnavPillActive: 'bg-[#065f46] text-white font-bold shadow-xs border border-[#065f46]',
        subnavPillInactive: 'text-[#047857] hover:text-[#064e3b] hover:bg-[#dcfce7] font-semibold',
        tabsBg: 'bg-[#f0fdf4] border-b border-[#bbf7d0]',
        tabActive: 'border-b-2 border-[#065f46] text-[#064e3b] bg-white font-bold shadow-xs',
        tabInactive: 'border-transparent text-[#047857] hover:text-[#064e3b] hover:bg-[#dcfce7] font-semibold',
        tabIconActive: 'text-[#065f46]',
        tabIconInactive: 'text-[#047857]',
        cardBg: 'bg-white border border-[#bbf7d0] text-[#064e3b] shadow-xs',
        cardInnerBg: 'bg-[#f0fdf4] border border-[#bbf7d0]',
        cardTitle: 'text-[#064e3b] font-bold',
        cardMetric: 'text-[#064e3b] font-extrabold',
        cardSubtext: 'text-[#047857] font-medium',
        badgeOk: 'text-[#065f46] bg-[#dcfce7] border border-[#86efac] font-bold',
        badgeInfo: 'text-[#065f46] bg-[#dcfce7] border border-[#86efac] font-bold',
        badgeWarn: 'text-amber-800 bg-amber-50 border border-amber-300 font-bold',
        badgeCrit: 'text-rose-800 bg-rose-50 border border-rose-300 font-bold',
        tableHeaderBg: 'bg-[#dcfce7] text-[#064e3b] border-b border-[#bbf7d0] font-bold',
        tableHeaderText: 'text-[#064e3b]',
        tableRowText: 'text-[#064e3b]',
        tableRowEven: 'bg-white hover:bg-[#f0fdf4]',
        tableRowOdd: 'bg-[#f9fdfa] hover:bg-[#f0fdf4]',
        tableRowHover: 'hover:bg-[#dcfce7]',
        tableRowSelected: 'bg-[#dcfce7] text-[#064e3b] font-bold border-l-4 border-l-[#065f46]',
        tableBorder: 'border-[#bbf7d0]',
        tableDivider: 'divide-[#bbf7d0]',
        topBarBg: 'bg-[#020e08]',
        topBarText: 'text-[#ecfdf5]',
        railBg: 'bg-[#020e08] border-r border-[#0f3d27] text-[#ecfdf5]',
        railBorder: 'border-[#0f3d27]',
        railHeaderBg: 'bg-[#020e08] border-b border-[#0f3d27] text-[#ecfdf5] font-bold',
        railItemActive: 'bg-[#059669] text-white font-bold shadow-sm border border-[#10b981]/50',
        railItemInactive: 'text-[#6ee7b7] hover:text-white hover:bg-white/5 font-medium',
        btnPrimary: 'bg-[#065f46] hover:bg-[#047857] text-white font-bold shadow-xs border border-[#065f46]',
        btnSecondary: 'bg-white hover:bg-[#dcfce7] text-[#064e3b] border border-[#bbf7d0] hover:border-[#065f46] font-semibold',
        inputBg: 'bg-white border border-[#bbf7d0] text-[#064e3b] placeholder-[#047857]/60 focus:border-[#065f46]',
        gaugeTrack: '#bbf7d0',
        gaugeFill: '#065f46',
        accentText: 'text-[#065f46]',
        accentSub: 'text-[#047857]',
        tableLink: 'text-[#065f46] hover:underline font-bold',
        indicatorColor: '#065f46',
        isDark: false,
      };

    case 'claro':
      return {
        colors: THEMES.claro.colors,
        pageBg: 'bg-[#f3f6fb]',
        pageText: 'text-[#0f172a]',
        bannerBg: 'bg-white text-[#0f172a] border-b border-[#cbd5e1]',
        subnavBg: 'bg-[#ffffff] text-[#0f172a] border-b border-[#cbd5e1]',
        subnavBorder: 'border-[#cbd5e1]',
        subnavPillContainer: 'bg-[#f1f5f9] border border-[#cbd5e1]',
        subnavPillActive: 'bg-[#002661] text-white font-bold shadow-xs border border-[#002661]',
        subnavPillInactive: 'text-[#475569] hover:text-[#0f172a] hover:bg-white font-semibold',
        tabsBg: 'bg-[#f8fafc] border-b border-[#cbd5e1]',
        tabActive: 'border-b-2 border-[#002661] text-[#002661] bg-white font-bold shadow-2xs',
        tabInactive: 'border-transparent text-[#64748b] hover:text-[#0f172a] hover:bg-white/70 font-semibold',
        tabIconActive: 'text-[#002661]',
        tabIconInactive: 'text-[#64748b]',
        cardBg: 'bg-white border border-[#cbd5e1] text-[#0f172a] shadow-xs',
        cardInnerBg: 'bg-[#f8fafc] border border-[#cbd5e1]',
        cardTitle: 'text-[#0f172a] font-bold',
        cardMetric: 'text-[#0f172a] font-extrabold',
        cardSubtext: 'text-[#64748b] font-medium',
        badgeOk: 'text-emerald-800 bg-emerald-50 border border-emerald-300 font-bold',
        badgeInfo: 'text-[#002661] bg-blue-50 border border-blue-200 font-bold',
        badgeWarn: 'text-amber-800 bg-amber-50 border border-amber-300 font-bold',
        badgeCrit: 'text-red-800 bg-red-50 border border-red-300 font-bold',
        tableHeaderBg: 'bg-[#f1f5f9] text-[#0f172a] border-b border-[#cbd5e1] font-bold',
        tableHeaderText: 'text-[#0f172a]',
        tableRowText: 'text-[#0f172a]',
        tableRowEven: 'bg-white hover:bg-slate-50',
        tableRowOdd: 'bg-[#f8fafc] hover:bg-slate-50',
        tableRowHover: 'hover:bg-slate-50',
        tableRowSelected: 'bg-blue-50 text-[#0f172a] font-bold border-l-4 border-l-[#002661]',
        tableBorder: 'border-[#cbd5e1]',
        tableDivider: 'divide-[#cbd5e1]',
        topBarBg: 'bg-white',
        topBarText: 'text-[#0f172a]',
        railBg: 'bg-[#f8fafc] border-r border-[#cbd5e1] text-[#0f172a]',
        railBorder: 'border-[#cbd5e1]',
        railHeaderBg: 'bg-[#f1f5f9] border-b border-[#cbd5e1] text-[#0f172a] font-bold',
        railItemActive: 'bg-[#002661] text-white font-bold shadow-sm',
        railItemInactive: 'text-[#475569] hover:text-[#0f172a] hover:bg-white font-medium',
        btnPrimary: 'bg-[#002661] hover:bg-[#001c47] text-white font-bold shadow-xs border border-[#002661]',
        btnSecondary: 'bg-white hover:bg-slate-50 text-[#0f172a] border border-[#cbd5e1] font-semibold',
        inputBg: 'bg-white border border-[#cbd5e1] text-[#0f172a] placeholder-[#94a3b8] focus:border-[#002661]',
        gaugeTrack: '#cbd5e1',
        gaugeFill: '#002661',
        accentText: 'text-[#002661]',
        accentSub: 'text-[#1e3a8a]',
        tableLink: 'text-[#002661] hover:underline font-bold',
        indicatorColor: '#002661',
        isDark: false,
      };

    case 'obscuro':
      return {
        colors: THEMES.obscuro.colors,
        pageBg: 'bg-[#0b0f19]',
        pageText: 'text-[#edf2f7]',
        bannerBg: 'bg-[#080b12] text-[#edf2f7]',
        subnavBg: 'bg-[#080b12] text-[#edf2f7] border-b border-[#243044]',
        subnavBorder: 'border-[#243044]',
        subnavPillContainer: 'bg-[#141c2c]/90 border border-[#243044]',
        subnavPillActive: 'bg-[#4f46e5] text-white font-bold shadow-xs border border-[#6c8cff]/50',
        subnavPillInactive: 'text-[#b2bece] hover:text-white hover:bg-white/5',
        tabsBg: 'bg-[#080b12] border-b border-[#243044]',
        tabActive: 'border-b-2 border-[#6c8cff] text-white bg-[#141c2c] font-bold shadow-xs',
        tabInactive: 'border-transparent text-[#b2bece] hover:text-white hover:bg-[#141c2c]/50',
        tabIconActive: 'text-[#6c8cff]',
        tabIconInactive: 'text-[#78889e]',
        cardBg: 'bg-[#141c2c] border border-[#243044] text-[#edf2f7] shadow-xs',
        cardInnerBg: 'bg-[#1c273d] border border-[#243044]',
        cardTitle: 'text-[#edf2f7] font-bold',
        cardMetric: 'text-[#edf2f7] font-extrabold',
        cardSubtext: 'text-[#b2bece] font-medium',
        badgeOk: 'text-[#6c8cff] bg-[#6c8cff]/15 border border-[#6c8cff]/40 font-semibold',
        badgeInfo: 'text-[#6c8cff] bg-[#6c8cff]/15 border border-[#6c8cff]/40 font-semibold',
        badgeWarn: 'text-[#818cf8] bg-[#818cf8]/15 border border-[#818cf8]/40 font-semibold',
        badgeCrit: 'text-[#f43f5e] bg-[#f43f5e]/20 border border-[#f43f5e]/50 font-semibold',
        tableHeaderBg: 'bg-[#0e1420] text-[#edf2f7] border-b border-[#243044] font-bold',
        tableHeaderText: 'text-[#edf2f7]',
        tableRowText: 'text-[#edf2f7]',
        tableRowEven: 'bg-[#141c2c] hover:bg-[#1c273d]',
        tableRowOdd: 'bg-[#0f1624] hover:bg-[#1c273d]',
        tableRowHover: 'hover:bg-[#1c273d]',
        tableRowSelected: 'bg-[#1f2b44] text-[#edf2f7] font-bold border-l-4 border-l-[#6c8cff]',
        tableBorder: 'border-[#243044]',
        tableDivider: 'divide-[#243044]',
        topBarBg: 'bg-[#080b12]',
        topBarText: 'text-[#edf2f7]',
        railBg: 'bg-[#080b12] border-r border-[#243044] text-[#edf2f7]',
        railBorder: 'border-[#243044]',
        railHeaderBg: 'bg-[#080b12] border-b border-[#243044] text-[#edf2f7] font-bold',
        railItemActive: 'bg-[#4f46e5] text-white border border-[#6c8cff]/50 font-bold shadow-sm',
        railItemInactive: 'text-[#b2bece] hover:text-white hover:bg-white/5',
        btnPrimary: 'bg-[#4f46e5] hover:bg-[#4338ca] text-white font-bold shadow-xs border border-[#6c8cff]/40',
        btnSecondary: 'bg-[#141c2c] hover:bg-[#1c273d] text-[#edf2f7] border border-[#243044] font-semibold',
        inputBg: 'bg-[#0d131f] border border-[#243044] text-[#edf2f7] placeholder-[#78889e] focus:border-[#6c8cff]',
        gaugeTrack: '#243044',
        gaugeFill: '#6c8cff',
        accentText: 'text-[#6c8cff]',
        accentSub: 'text-[#818cf8]',
        tableLink: 'text-[#6c8cff] hover:underline',
        indicatorColor: '#6c8cff',
        isDark: true,
      };

    case 'grafito':
      return {
        colors: THEMES.grafito.colors,
        pageBg: 'bg-[#121418]',
        pageText: 'text-[#eef0f4]',
        bannerBg: 'bg-[#0e1014] text-[#eef0f4]',
        subnavBg: 'bg-[#0e1014] text-[#eef0f4] border-b border-[#2e3542]',
        subnavBorder: 'border-[#2e3542]',
        subnavPillContainer: 'bg-[#16191f] border border-[#2e3542]',
        subnavPillActive: 'bg-[#f59e0b] text-slate-950 font-bold shadow-xs',
        subnavPillInactive: 'text-[#bcc2cc] hover:text-[#eef0f4] hover:bg-white/5 font-medium',
        tabsBg: 'bg-[#0e1014] border-b border-[#2e3542]',
        tabActive: 'border-b-2 border-[#f59e0b] text-white bg-[#1a1e26] font-bold shadow-xs',
        tabInactive: 'border-transparent text-[#bcc2cc] hover:text-white hover:bg-white/5 font-medium',
        tabIconActive: 'text-[#f59e0b]',
        tabIconInactive: 'text-[#8a92a0]',
        cardBg: 'bg-[#1a1e26] border border-[#2e3542] text-[#eef0f4] shadow-xs',
        cardInnerBg: 'bg-[#242a35] border border-[#2e3542]',
        cardTitle: 'text-[#eef0f4] font-bold',
        cardMetric: 'text-[#eef0f4] font-extrabold',
        cardSubtext: 'text-[#bcc2cc] font-medium',
        badgeOk: 'text-emerald-400 bg-emerald-950/40 border border-emerald-500/40 font-bold',
        badgeInfo: 'text-[#f59e0b] bg-[#f59e0b]/15 border border-[#f59e0b]/40 font-bold',
        badgeWarn: 'text-amber-400 bg-amber-950/40 border border-amber-500/40 font-bold',
        badgeCrit: 'text-rose-400 bg-rose-950/40 border border-rose-500/40 font-bold',
        tableHeaderBg: 'bg-[#14171d] text-[#eef0f4] border-b border-[#2e3542] font-bold',
        tableHeaderText: 'text-[#eef0f4]',
        tableRowText: 'text-[#eef0f4]',
        tableRowEven: 'bg-[#1a1e26] hover:bg-[#242a35]',
        tableRowOdd: 'bg-[#15171d] hover:bg-[#242a35]',
        tableRowHover: 'hover:bg-[#242a35]',
        tableRowSelected: 'bg-[#282e3a] text-[#eef0f4] font-bold border-l-4 border-l-[#f59e0b]',
        tableBorder: 'border-[#2e3542]',
        tableDivider: 'divide-[#2e3542]',
        topBarBg: 'bg-[#0e1014]',
        topBarText: 'text-[#eef0f4]',
        railBg: 'bg-[#0e1014] border-r border-[#2e3542] text-[#eef0f4]',
        railBorder: 'border-[#2e3542]',
        railHeaderBg: 'bg-[#14171d] border-b border-[#2e3542] text-[#eef0f4] font-bold',
        railItemActive: 'bg-[#242a35] text-[#f59e0b] font-bold shadow-sm border border-[#f59e0b]/40',
        railItemInactive: 'text-[#bcc2cc] hover:text-[#eef0f4] hover:bg-white/5 font-medium',
        btnPrimary: 'bg-[#f59e0b] hover:bg-[#d97706] text-slate-950 font-bold shadow-xs border border-[#f59e0b]',
        btnSecondary: 'bg-[#1a1e26] hover:bg-[#242a35] text-[#eef0f4] border border-[#2e3542] font-semibold',
        inputBg: 'bg-[#121418] border border-[#2e3542] text-[#eef0f4] placeholder-[#8a92a0] focus:border-[#f59e0b]',
        gaugeTrack: '#2e3542',
        gaugeFill: '#f59e0b',
        accentText: 'text-[#f59e0b]',
        accentSub: 'text-[#f59e0b]',
        tableLink: 'text-[#f59e0b] hover:underline font-semibold',
        indicatorColor: '#f59e0b',
        isDark: true,
      };

    case 'arena':
      return {
        colors: THEMES.arena.colors,
        pageBg: 'bg-[#f4ede2]',
        pageText: 'text-[#292117]',
        bannerBg: 'bg-[#ebe2d3] text-[#292117] border-b border-[#ddd0ba]',
        subnavBg: 'bg-[#ebe2d3] text-[#292117] border-b border-[#ddd0ba]',
        subnavBorder: 'border-[#ddd0ba]',
        subnavPillContainer: 'bg-[#fdfbf7] border border-[#ddd0ba]',
        subnavPillActive: 'bg-[#d97706] text-white font-bold shadow-xs',
        subnavPillInactive: 'text-[#6b5843] hover:text-[#292117] hover:bg-[#e4d8c3]',
        tabsBg: 'bg-[#eae0cf] border-b border-[#ddd0ba]',
        tabActive: 'border-b-2 border-[#d97706] text-[#292117] bg-[#fdfbf7] font-bold shadow-2xs',
        tabInactive: 'border-transparent text-[#6b5843] hover:text-[#292117] hover:bg-[#fdfbf7]/60 font-semibold',
        tabIconActive: 'text-[#d97706]',
        tabIconInactive: 'text-[#6b5843]',
        cardBg: 'bg-[#fdfbf7] border border-[#ddd0ba] text-[#292117] shadow-xs',
        cardInnerBg: 'bg-[#f7f1e6] border border-[#ddd0ba]',
        cardTitle: 'text-[#292117] font-bold',
        cardMetric: 'text-[#292117] font-extrabold',
        cardSubtext: 'text-[#6b5843] font-medium',
        badgeOk: 'text-emerald-800 bg-emerald-100/60 border border-emerald-300 font-bold',
        badgeInfo: 'text-[#292117] bg-[#e4d8c3] border border-[#c4b59b] font-bold',
        badgeWarn: 'text-amber-800 bg-amber-100/60 border border-amber-300 font-bold',
        badgeCrit: 'text-red-800 bg-red-100/60 border border-red-300 font-bold',
        tableHeaderBg: 'bg-[#eae0cf] text-[#292117] border-b border-[#ddd0ba] font-bold',
        tableHeaderText: 'text-[#292117]',
        tableRowText: 'text-[#292117]',
        tableRowEven: 'bg-[#fdfbf7] hover:bg-[#f7f1e6]',
        tableRowOdd: 'bg-[#f7f1e6] hover:bg-[#f0e7d7]',
        tableRowHover: 'hover:bg-[#f7f1e6]',
        tableRowSelected: 'bg-[#edd9be] text-[#292117] font-bold border-l-4 border-l-[#d97706]',
        tableBorder: 'border-[#ddd0ba]',
        tableDivider: 'divide-[#ddd0ba]',
        topBarBg: 'bg-[#ebe2d3]',
        topBarText: 'text-[#292117]',
        railBg: 'bg-[#eae0cf] border-r border-[#ddd0ba] text-[#292117]',
        railBorder: 'border-[#ddd0ba]',
        railHeaderBg: 'bg-[#eae0cf] border-b border-[#ddd0ba] text-[#292117] font-bold',
        railItemActive: 'bg-[#fdfbf7] text-[#292117] font-bold shadow-sm border border-[#ddd0ba]',
        railItemInactive: 'text-[#6b5843] hover:text-[#292117] hover:bg-[#fdfbf7]/60 font-medium',
        btnPrimary: 'bg-[#d97706] hover:bg-[#b45309] text-white font-bold shadow-xs border border-[#d97706]',
        btnSecondary: 'bg-[#fdfbf7] hover:bg-[#f7f1e6] text-[#292117] border border-[#ddd0ba] font-semibold',
        inputBg: 'bg-[#fdfbf7] border border-[#ddd0ba] text-[#292117] placeholder-[#8c765e] focus:border-[#d97706]',
        gaugeTrack: '#ddd0ba',
        gaugeFill: '#d97706',
        accentText: 'text-[#d97706]',
        accentSub: 'text-[#b45309]',
        tableLink: 'text-[#d97706] hover:underline font-bold',
        indicatorColor: '#d97706',
        isDark: false,
      };

    case 'fuego':
    case 'naranja':
      return {
        colors: THEMES.fuego.colors,
        pageBg: 'bg-[#16181d]',
        pageText: 'text-[#fefce8]',
        bannerBg: 'bg-[#2f1f18] text-[#fefce8] border-b border-[#c2410c]/55',
        subnavBg: 'bg-[#2f1f18] text-[#fefce8] border-b border-[#c2410c]/55',
        subnavBorder: 'border-[#c2410c]/55',
        subnavPillContainer: 'bg-[#21242c] border border-[#c2410c]/55',
        subnavPillActive: 'bg-[#facc15] text-[#16181d] font-bold shadow-xs border border-[#facc15]',
        subnavPillInactive: 'text-[#fefce8]/75 hover:text-[#fefce8] hover:bg-[#2f1f18] font-medium',
        tabsBg: 'bg-[#2f1f18] border-b border-[#c2410c]/55',
        tabActive: 'border-b-2 border-[#facc15] text-[#16181d] bg-[#facc15] font-bold shadow-xs',
        tabInactive: 'border-transparent text-[#fefce8]/75 hover:text-[#fefce8] hover:bg-[#21242c]/70 font-medium',
        tabIconActive: 'text-[#16181d]',
        tabIconInactive: 'text-[#facc15]',
        cardBg: 'bg-[#21242c] border border-[#c2410c]/45 text-[#fefce8] shadow-xs',
        cardInnerBg: 'bg-[#2f1f18] border border-[#c2410c]/45',
        cardTitle: 'text-[#fefce8] font-bold',
        cardMetric: 'text-[#facc15] font-extrabold',
        cardSubtext: 'text-[#fefce8]/75 font-medium',
        badgeOk: 'text-[#facc15] bg-[#facc15]/12 border border-[#facc15]/45 font-semibold',
        badgeInfo: 'text-[#fefce8] bg-[#2f1f18] border border-[#c2410c]/60 font-semibold',
        badgeWarn: 'text-[#facc15] bg-[#facc15]/20 border border-[#facc15]/60 font-semibold',
        badgeCrit: 'text-[#fefce8] bg-[#c2410c]/35 border border-[#c2410c] font-semibold',
        tableHeaderBg: 'bg-[#2f1f18] text-[#facc15] border-b border-[#c2410c]/55 font-bold',
        tableHeaderText: 'text-[#facc15]',
        tableRowText: 'text-[#fefce8]',
        tableRowEven: 'bg-[#21242c] hover:bg-[#2f1f18]',
        tableRowOdd: 'bg-[#16181d] hover:bg-[#2f1f18]',
        tableRowHover: 'hover:bg-[#2f1f18]',
        tableRowSelected: 'bg-[#2f1f18] text-[#fefce8] font-bold border-l-4 border-l-[#facc15]',
        tableBorder: 'border-[#c2410c]/45',
        tableDivider: 'divide-[#c2410c]/30',
        topBarBg: 'bg-[#2f1f18]',
        topBarText: 'text-[#fefce8]',
        railBg: 'bg-[#2f1f18] border-r border-[#c2410c]/55 text-[#fefce8]',
        railBorder: 'border-[#c2410c]/55',
        railHeaderBg: 'bg-[#2f1f18] border-b border-[#c2410c]/55 text-[#fefce8] font-bold',
        railItemActive: 'bg-[#facc15] text-[#16181d] font-bold shadow-sm border border-[#facc15]',
        railItemInactive: 'text-[#fefce8]/80 hover:text-[#facc15] hover:bg-[#21242c] font-medium',
        btnPrimary: 'bg-[#facc15] hover:bg-[#facc15]/90 text-[#16181d] font-bold shadow-xs border border-[#facc15]',
        btnSecondary: 'bg-[#2f1f18] hover:bg-[#c2410c]/30 text-[#fefce8] border border-[#c2410c]/65 font-semibold',
        inputBg: 'bg-[#16181d] border border-[#c2410c]/55 text-[#fefce8] placeholder-[#fefce8]/50 focus:border-[#facc15]',
        gaugeTrack: '#2f1f18',
        gaugeFill: '#facc15',
        accentText: 'text-[#facc15]',
        accentSub: 'text-[#fefce8]/75',
        tableLink: 'text-[#facc15] hover:text-[#fefce8] hover:underline font-bold',
        indicatorColor: '#facc15',
        isDark: true,
      };

    case 'zafiro':
    case 'clara_zafiro':
      return {
        colors: THEMES.zafiro.colors,
        pageBg: 'bg-[#eef4fa]',
        pageText: 'text-[#0f2757]',
        bannerBg: 'bg-[#dbeafe] text-[#0f2757] border-b border-[#bfdbfe]',
        subnavBg: 'bg-[#ffffff] text-[#0f2757] border-b border-[#bfdbfe]',
        subnavBorder: 'border-[#bfdbfe]',
        subnavPillContainer: 'bg-[#eef4fa] border border-[#bfdbfe]',
        subnavPillActive: 'bg-[#1d4ed8] text-white font-bold shadow-xs border border-[#1d4ed8]',
        subnavPillInactive: 'text-[#1e40af] hover:text-[#0f2757] hover:bg-[#dbeafe] font-semibold',
        tabsBg: 'bg-[#e0edfd] border-b border-[#bfdbfe]',
        tabActive: 'border-b-2 border-[#1d4ed8] text-[#0f2757] bg-white font-bold shadow-2xs',
        tabInactive: 'border-transparent text-[#1e40af] hover:text-[#0f2757] hover:bg-white/70 font-semibold',
        tabIconActive: 'text-[#1d4ed8]',
        tabIconInactive: 'text-[#3b82f6]',
        cardBg: 'bg-white border border-[#bfdbfe] text-[#0f2757] shadow-xs',
        cardInnerBg: 'bg-[#f0f6fc] border border-[#bfdbfe]',
        cardTitle: 'text-[#0f2757] font-bold',
        cardMetric: 'text-[#0f2757] font-extrabold',
        cardSubtext: 'text-[#1e40af] font-medium',
        badgeOk: 'text-emerald-800 bg-emerald-50 border border-emerald-300 font-bold',
        badgeInfo: 'text-[#1d4ed8] bg-blue-100/60 border border-blue-300 font-bold',
        badgeWarn: 'text-amber-800 bg-amber-50 border border-amber-300 font-bold',
        badgeCrit: 'text-rose-800 bg-rose-50 border border-red-300 font-bold',
        tableHeaderBg: 'bg-[#dbeafe] text-[#0f2757] border-b border-[#bfdbfe] font-bold',
        tableHeaderText: 'text-[#0f2757]',
        tableRowText: 'text-[#0f2757]',
        tableRowEven: 'bg-white hover:bg-[#f0f6fc]',
        tableRowOdd: 'bg-[#f8fafc] hover:bg-[#f0f6fc]',
        tableRowHover: 'hover:bg-[#f0f6fc]',
        tableRowSelected: 'bg-[#dbeafe] text-[#0f2757] font-bold border-l-4 border-l-[#1d4ed8]',
        tableBorder: 'border-[#bfdbfe]',
        tableDivider: 'divide-[#bfdbfe]',
        topBarBg: 'bg-[#dbeafe]',
        topBarText: 'text-[#0f2757]',
        railBg: 'bg-[#ffffff] border-r border-[#bfdbfe] text-[#0f2757]',
        railBorder: 'border-[#bfdbfe]',
        railHeaderBg: 'bg-[#dbeafe] border-b border-[#bfdbfe] text-[#0f2757] font-bold',
        railItemActive: 'bg-[#1d4ed8] text-white font-bold shadow-sm',
        railItemInactive: 'text-[#1e40af] hover:text-[#0f2757] hover:bg-[#f0f6fc] font-medium',
        btnPrimary: 'bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold shadow-xs border border-[#1d4ed8]',
        btnSecondary: 'bg-white hover:bg-[#f0f6fc] text-[#0f2757] border border-[#bfdbfe] font-semibold',
        inputBg: 'bg-white border border-[#bfdbfe] text-[#0f2757] placeholder-[#3b82f6]/60 focus:border-[#1d4ed8]',
        gaugeTrack: '#bfdbfe',
        gaugeFill: '#1d4ed8',
        accentText: 'text-[#1d4ed8]',
        accentSub: 'text-[#2563eb]',
        tableLink: 'text-[#1d4ed8] hover:underline font-bold',
        indicatorColor: '#1d4ed8',
        isDark: false,
      };

    case 'azul':
    default:
      return {
        colors: THEMES.azul.colors,
        pageBg: 'bg-[#040b18]',
        pageText: 'text-[#f0f8ff]',
        bannerBg: 'bg-white text-[#0f172a] border-b border-[#cbd5e1]',
        subnavBg: 'bg-[#020610] text-[#f0f8ff] border-b border-[#13284f]',
        subnavBorder: 'border-[#13284f]',
        subnavPillContainer: 'bg-[#08152e]/90 border border-[#13284f]',
        subnavPillActive: 'bg-[#00a6fb] text-slate-950 font-bold shadow-xs border border-[#38bdf8]/50',
        subnavPillInactive: 'text-[#93c5fd] hover:text-white hover:bg-white/5 font-medium',
        tabsBg: 'bg-[#020610] border-b border-[#13284f]',
        tabActive: 'border-b-2 border-[#00a6fb] text-white bg-[#0a162e] font-bold shadow-xs',
        tabInactive: 'border-transparent text-[#93c5fd] hover:text-white hover:bg-[#0a162e]/50 font-medium',
        tabIconActive: 'text-[#00a6fb]',
        tabIconInactive: 'text-[#60a5fa]',
        cardBg: 'bg-[#0a162e] border border-[#13284f] text-[#f0f8ff] shadow-xs',
        cardInnerBg: 'bg-[#0f2042] border border-[#13284f]',
        cardTitle: 'text-[#f0f8ff] font-bold',
        cardMetric: 'text-[#f0f8ff] font-extrabold',
        cardSubtext: 'text-[#93c5fd] font-medium',
        badgeOk: 'text-[#00a6fb] bg-[#00a6fb]/15 border border-[#00a6fb]/40 font-semibold',
        badgeInfo: 'text-[#00a6fb] bg-[#00a6fb]/15 border border-[#00a6fb]/40 font-semibold',
        badgeWarn: 'text-[#38bdf8] bg-[#38bdf8]/15 border border-[#38bdf8]/40 font-semibold',
        badgeCrit: 'text-[#ef4444] bg-[#ef4444]/20 border border-[#ef4444]/50 font-semibold',
        tableHeaderBg: 'bg-[#061226] text-[#f0f8ff] border-b border-[#13284f] font-bold',
        tableHeaderText: 'text-[#f0f8ff]',
        tableRowText: 'text-[#f0f8ff]',
        tableRowEven: 'bg-[#0a162e] hover:bg-[#0f2042]',
        tableRowOdd: 'bg-[#071329] hover:bg-[#0f2042]',
        tableRowHover: 'hover:bg-[#0f2042]',
        tableRowSelected: 'bg-[#112954] text-[#f0f8ff] font-bold border-l-4 border-l-[#00a6fb]',
        tableBorder: 'border-[#13284f]',
        tableDivider: 'divide-[#13284f]',
        topBarBg: 'bg-[#020610]',
        topBarText: 'text-[#f0f8ff]',
        railBg: 'bg-[#020610] border-r border-[#13284f] text-[#f0f8ff]',
        railBorder: 'border-[#13284f]',
        railHeaderBg: 'bg-[#020610] border-b border-[#13284f] text-[#f0f8ff] font-bold',
        railItemActive: 'bg-[#00a6fb] text-slate-950 font-bold shadow-sm border border-[#38bdf8]/50',
        railItemInactive: 'text-[#93c5fd] hover:text-white hover:bg-white/5 font-medium',
        btnPrimary: 'bg-[#00a6fb] hover:bg-[#0284c7] text-slate-950 font-bold shadow-xs border border-[#00a6fb]',
        btnSecondary: 'bg-[#0a162e] hover:bg-[#0f2042] text-[#f0f8ff] border border-[#13284f] font-semibold',
        inputBg: 'bg-[#061226] border border-[#13284f] text-[#f0f8ff] placeholder-[#60a5fa]/60 focus:border-[#00a6fb]',
        gaugeTrack: '#13284f',
        gaugeFill: '#00a6fb',
        accentText: 'text-[#00a6fb]',
        accentSub: 'text-[#38bdf8]',
        tableLink: 'text-[#00a6fb] hover:underline',
        indicatorColor: '#00a6fb',
        isDark: true,
      };
  }
};

/**
 * Universal Theme Chart Palette & Contrast Helper.
 * Strictly adheres to the 6-color system defined for each theme (fondo, superficie, banner, borde, texto, indicador).
 * Ensures WCAG AA contrast and maximum readability of measurement lines, grid lines, and telemetry markers
 * in both light (white/porcelain/mint backgrounds) and dark (obsidian/navy/black/carbon backgrounds) themes.
 */
export interface ThemeChartMetricSeries {
  key: string;
  label: string;
  unit: string;
  color: string;
  yAxisId: 'left' | 'right';
  badge: string;
}

export interface ThemeChartPalette {
  theme: AppTheme;
  isDark: boolean;
  colors: ThemeStandardColors;
  bg: string;
  cardBg: string;
  gridStroke: string;
  trackStroke: string;
  text: string;
  textSub: string;
  indicator: string;
  series: [string, string, string, string, string, string];
  metricSeries: [
    ThemeChartMetricSeries,
    ThemeChartMetricSeries,
    ThemeChartMetricSeries,
    ThemeChartMetricSeries,
    ThemeChartMetricSeries,
    ThemeChartMetricSeries,
  ];
  slaTarget: string;
  alertCrit: string;
  alertWarn: string;
}

export const getThemeChartPalette = (theme: AppTheme | string = 'azul'): ThemeChartPalette => {
  const normTheme = (theme || 'azul') as AppTheme;
  const def = THEMES[normTheme] || THEMES.azul;
  const t = getThemeClasses(normTheme);
  const isDark = def.isDark;
  const c = def.colors;

  // Measurement series tailored to theme with strict contrast compliance
  let series: [string, string, string, string, string, string];
  let gridStroke = c.borde;
  let trackStroke = t.gaugeTrack || c.borde;
  let textSub = t.isDark ? '#94a3b8' : '#475569';

  switch (normTheme) {
    case 'verde':
      series = ['#065f46', '#0d9488', '#047857', '#15803d', '#0891b2', '#b45309'];
      gridStroke = '#86efac';
      trackStroke = '#bbf7d0';
      textSub = '#047857';
      break;

    case 'claro':
      series = ['#002661', '#0284c7', '#4338ca', '#0d9488', '#6d28d9', '#b45309'];
      gridStroke = '#cbd5e1';
      trackStroke = '#cbd5e1';
      textSub = '#475569';
      break;

    case 'arena':
      series = ['#d97706', '#b45309', '#78350f', '#0f766e', '#9a3412', '#451a03'];
      gridStroke = '#cbbe9e';
      trackStroke = '#ddd0ba';
      textSub = '#6b5843';
      break;

    case 'zafiro':
      series = ['#1d4ed8', '#0284c7', '#0f2757', '#0d9488', '#6366f1', '#d97706'];
      gridStroke = '#93c5fd';
      trackStroke = '#bfdbfe';
      textSub = '#1e40af';
      break;

    case 'black':
      series = ['#f8fafc', '#cbd5e1', '#ef4444', '#38bdf8', '#a1a1aa', '#fbbf24'];
      gridStroke = '#27272a';
      trackStroke = '#222226';
      textSub = '#94a3b8';
      break;

    case 'ice':
      series = ['#00f0ff', '#38bdf8', '#a5f3fc', '#818cf8', '#2dd4bf', '#f43f5e'];
      gridStroke = '#1e3a5f';
      trackStroke = '#132f54';
      textSub = '#94a3b8';
      break;

    case 'bizarro':
      series = ['#f8fafc', '#cbd5e1', '#94a3b8', '#38bdf8', '#34d399', '#fbbf24'];
      gridStroke = '#374151';
      trackStroke = '#2d3748';
      textSub = '#94a3b8';
      break;

    case 'obscuro':
      series = ['#6c8cff', '#38bdf8', '#a78bfa', '#34d399', '#f472b6', '#fbbf24'];
      gridStroke = '#2e3d55';
      trackStroke = '#243044';
      textSub = '#b2bece';
      break;

    case 'grafito':
      series = ['#f59e0b', '#fbbf24', '#38bdf8', '#34d399', '#eef0f4', '#f87171'];
      gridStroke = '#374151';
      trackStroke = '#2e3542';
      textSub = '#bcc2cc';
      break;

    case 'fuego':
      series = ['#facc15', '#c2410c', '#fefce8', '#facc15', '#c2410c', '#fefce8'];
      gridStroke = 'rgba(194, 65, 12, 0.35)';
      trackStroke = '#2f1f18';
      textSub = 'rgba(254, 252, 232, 0.72)';
      break;

    case 'azul':
    default:
      series = ['#00a6fb', '#38bdf8', '#818cf8', '#2dd4bf', '#a78bfa', '#fbbf24'];
      gridStroke = '#1b3a6b';
      trackStroke = '#13284f';
      textSub = '#93c5fd';
      break;
  }

  const metricSeries: [
    ThemeChartMetricSeries,
    ThemeChartMetricSeries,
    ThemeChartMetricSeries,
    ThemeChartMetricSeries,
    ThemeChartMetricSeries,
    ThemeChartMetricSeries,
  ] = [
    { key: 'cpu', label: 'CPU Utilizado', unit: '%', color: series[0], yAxisId: 'left', badge: 'CPU' },
    { key: 'latency', label: 'Latencia Consultas', unit: 'ms', color: series[1], yAxisId: 'left', badge: 'LAT' },
    { key: 'ioWait', label: 'Espera I/O Disco', unit: 'ms', color: series[2], yAxisId: 'left', badge: 'I/O' },
    { key: 'tps', label: 'Throughput Transaccional', unit: 'tps', color: series[3], yAxisId: 'right', badge: 'TPS' },
    { key: 'sessions', label: 'Sesiones Activas', unit: 'ses', color: series[4], yAxisId: 'right', badge: 'SES' },
    { key: 'locks', label: 'Contención de Bloqueos', unit: 'ms', color: series[5], yAxisId: 'left', badge: 'LCK' },
  ];

  return {
    theme: normTheme,
    isDark,
    colors: c,
    bg: c.superficie,
    cardBg: c.superficie,
    gridStroke,
    trackStroke,
    text: c.texto,
    textSub,
    indicator: c.indicador,
    series,
    metricSeries,
    slaTarget: isDark ? '#10b981' : '#059669',
    alertCrit: isDark ? '#ef4444' : '#dc2626',
    alertWarn: isDark ? '#f59e0b' : '#d97706',
  };
};

