import React, { useState } from 'react';
import { EngineType, Host } from '../types';
import { ENGINES } from '../data/databaseData';
import { MENU_TREE } from '../data/menuTree';
import { EngineLogo, isThemeDark } from './EngineLogos';
import {
  Info,
  Circle,
  LayoutGrid,
} from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface EngineHomeProps {
  onSelectEngine: (engine: EngineType) => void;
  hosts?: Host[];
  currentTheme?: AppTheme;
  onOpenNocDashboard?: () => void;
  onViewInventory?: () => void;
  onOpenSqlQuery?: () => void;
  onOpenPerformanceOverview?: () => void;
  onOpenAudit?: () => void;
}

// Fluorescent glow settings per theme
interface GlowConfig {
  color: string;
  shadow: string;
  border: string;
  topLineGlow: string;
}

const THEME_FLUORESCENT_GLOWS: Record<AppTheme, GlowConfig> = {
  black: {
    color: '#ef4444',
    shadow: '0 10px 30px rgba(239, 68, 68, 0.40), inset 0 0 0 1.5px rgba(239, 68, 68, 0.50)',
    border: '#ef4444',
    topLineGlow: '0 0 16px #ef4444',
  },
  ice: {
    color: '#00f0ff',
    shadow: '0 10px 30px rgba(0, 240, 255, 0.35), inset 0 0 0 1.5px rgba(0, 240, 255, 0.45)',
    border: '#00f0ff',
    topLineGlow: '0 0 14px #00f0ff',
  },
  bizarro: {
    color: '#cbd5e1',
    shadow: '0 10px 30px rgba(203, 213, 225, 0.25), inset 0 0 0 1.5px rgba(203, 213, 225, 0.35)',
    border: '#cbd5e1',
    topLineGlow: '0 0 12px #cbd5e1',
  },
  verde: {
    color: '#065f46',
    shadow: '0 10px 28px rgba(6, 95, 70, 0.18), inset 0 0 0 1.5px rgba(6, 95, 70, 0.35)',
    border: '#065f46',
    topLineGlow: '0 0 12px #065f46',
  },
  azul: {
    color: '#0284c7',
    shadow: '0 10px 30px rgba(2, 132, 199, 0.28), inset 0 0 0 1.5px rgba(2, 132, 199, 0.45)',
    border: '#0284c7',
    topLineGlow: '0 0 14px #0284c7',
  },
  obscuro: {
    color: '#34d399',
    shadow: '0 0 28px rgba(52, 211, 153, 0.40), inset 0 0 14px rgba(52, 211, 153, 0.12)',
    border: '#34d399',
    topLineGlow: '0 0 12px #34d399',
  },
  claro: {
    color: '#0062ff',
    shadow: '0 10px 28px rgba(0, 98, 255, 0.26), inset 0 0 0 1.5px rgba(0, 98, 255, 0.35)',
    border: '#0062ff',
    topLineGlow: '0 0 12px #0062ff',
  },
  grafito: {
    color: '#e8940c',
    shadow: '0 10px 30px rgba(232, 148, 12, 0.35), inset 0 0 0 1.5px rgba(232, 148, 12, 0.45)',
    border: '#e8940c',
    topLineGlow: '0 0 14px #e8940c',
  },
  arena: {
    color: '#e8940c',
    shadow: '0 10px 28px rgba(232, 148, 12, 0.28), inset 0 0 0 1.5px rgba(232, 148, 12, 0.35)',
    border: '#e8940c',
    topLineGlow: '0 0 12px #e8940c',
  },
  fuego: {
    color: '#facc15',
    shadow: '0 10px 30px rgba(250, 204, 21, 0.32), inset 0 0 0 1.5px rgba(194, 65, 12, 0.65)',
    border: '#facc15',
    topLineGlow: '0 0 16px #facc15',
  },
  zafiro: {
    color: '#1d4ed8',
    shadow: '0 10px 28px rgba(29, 78, 216, 0.26), inset 0 0 0 1.5px rgba(29, 78, 216, 0.35)',
    border: '#1d4ed8',
    topLineGlow: '0 0 12px #1d4ed8',
  },
};

export const EngineHome: React.FC<EngineHomeProps> = ({
  onSelectEngine,
  hosts = [],
  currentTheme = 'azul',
  onOpenNocDashboard,
  onOpenPerformanceOverview,
  onViewInventory,
}) => {
  const t = getThemeClasses(currentTheme);
  const isCardDark = isThemeDark(currentTheme);
  const glow = THEME_FLUORESCENT_GLOWS[currentTheme] || THEME_FLUORESCENT_GLOWS.azul;

  const [hoveredEngine, setHoveredEngine] = useState<EngineType | null>(null);

  return (
    <div
      className={`flex-1 flex flex-col justify-between ${t.pageBg} ${t.pageText} min-h-0 overflow-y-auto p-2.5 sm:p-6 pb-2 sm:pb-6 w-full box-border select-none`}
    >
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 flex-shrink-0 pb-2 sm:pb-3">
        <div>
          <h1 className={`text-lg sm:text-2xl font-bold ${t.pageText} tracking-tight`}>
            Selecciona un motor
          </h1>
          <p className={`text-[11px] sm:text-sm ${t.cardSubtext} mt-0.5 flex items-center gap-1.5`}>
            <span>Elige el motor de base de datos con el que deseas trabajar.</span>
            <Info className="w-3.5 h-3.5 opacity-60 inline-block" />
          </p>
        </div>

        {/* Right Header Controls */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {onViewInventory && (
            <button
              onClick={onViewInventory}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg border ${t.tableBorder} ${t.cardInnerBg} text-[11px] sm:text-xs font-semibold shadow-2xs cursor-pointer hover:opacity-90 transition-opacity`}
              title="Abrir el inventario completo de servidores y bases de datos"
            >
              <LayoutGrid className="w-3.5 h-3.5" style={{ color: t.colors.indicador }} />
              <span>Inventario</span>
            </button>
          )}

          <button
            onClick={onOpenNocDashboard}
            className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg border ${t.tableBorder} ${t.cardInnerBg} text-[11px] sm:text-xs font-semibold shadow-2xs cursor-pointer hover:opacity-90 transition-opacity`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="truncate">Ver estado de conexiones</span>
            <Circle className="w-1.5 h-1.5 fill-emerald-500 text-emerald-500" />
          </button>
        </div>
      </div>

      {/* 2. The 6 Engine Cards Grid: Responsive 2-cols on mobile to show at least 2 on screen */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5 flex-1 items-stretch min-h-0 my-auto py-1 sm:py-2">
        {ENGINES.map((engine) => {
          const modules = MENU_TREE[engine] || {};
          const moduleCount = Object.keys(modules).length;
          const isHovered = hoveredEngine === engine;

          return (
            <div
              key={engine}
              onClick={() => onSelectEngine(engine)}
              onMouseEnter={() => setHoveredEngine(engine)}
              onMouseLeave={() => setHoveredEngine(null)}
              className={`group relative rounded-xl border ${t.cardBg} transition-all duration-200 ease-out flex flex-col justify-center items-center overflow-hidden cursor-pointer shadow-xs p-2.5 sm:p-8 min-h-[105px] sm:min-h-[190px]`}
              style={{
                borderColor: isHovered ? glow.border : undefined,
                boxShadow: isHovered ? glow.shadow : undefined,
                transform: isHovered ? 'translateY(-2px)' : 'none',
              }}
            >
              {/* Barra superior de iluminación fosforescente al pasar el puntero */}
              <div
                className="absolute top-0 left-0 right-0 h-[3px] transition-all duration-300"
                style={{
                  backgroundColor: isHovered ? glow.color : 'transparent',
                  boxShadow: isHovered ? glow.topLineGlow : 'none',
                }}
              />

              {/* Card Body: Centered prominent logo & modules badge */}
              <div className="flex flex-col items-center justify-center text-center my-auto w-full py-0.5 sm:py-1">
                {/* Centered Proportional Engine Logo */}
                <div className="w-full min-h-[48px] sm:min-h-[95px] flex items-center justify-center px-1 sm:px-3 py-0.5 sm:py-1 transition-transform duration-200 group-hover:scale-105">
                  <EngineLogo
                    engine={engine}
                    size="card"
                    showText={true}
                    isDark={isCardDark}
                    className="h-7 sm:h-12 md:h-14 w-auto max-w-full"
                  />
                </div>

                {/* Modules count pill */}
                <div className="mt-1 sm:mt-2">
                  <span className={`text-[9.5px] sm:text-[12px] font-semibold px-2 sm:px-3 py-0.5 rounded-full ${t.cardInnerBg} ${t.cardSubtext} border ${t.tableBorder} group-hover:${t.pageText} transition-colors shadow-2xs`}>
                    {moduleCount} módulos
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Info Note */}
      <div className="pt-2 text-center text-xs opacity-50 flex-shrink-0 font-mono">
        JREM DBA Suite · {hosts.length} instancias registradas en catálogo central
      </div>
    </div>
  );
};
