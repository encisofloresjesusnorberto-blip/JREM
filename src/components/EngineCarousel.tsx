import React from 'react';
import { EngineType } from '../types';
import { ENGINES, ENGINE_CONFIGS } from '../data/databaseData';
import { EngineLogo, isThemeDark } from './EngineLogos';
import { LayoutGrid } from 'lucide-react';
import { AppTheme } from '../utils/themeConfig';

interface EngineCarouselProps {
  activeEngine: EngineType;
  onSelectEngine: (engine: EngineType) => void;
  onGoHome: () => void;
  isHomeView: boolean;
  currentTheme?: AppTheme;
}

export const EngineCarousel: React.FC<EngineCarouselProps> = ({
  activeEngine,
  onSelectEngine,
  onGoHome,
  isHomeView,
  currentTheme = 'verde',
}) => {
  const getCarouselBg = () => {
    switch (currentTheme) {
      case 'azul':
        return 'bg-gradient-to-r from-[#070b14] via-[#0d172e] to-[#080f1e] border-b border-[#1e293b]';
      case 'obscuro':
        return 'bg-gradient-to-r from-[#0A0E14] via-[#10161F] to-[#0A0E14] border-b border-[#212B38]';
      case 'claro':
        return 'bg-gradient-to-r from-slate-50 via-white to-slate-50 border-b border-slate-200';
      case 'verde':
        return 'bg-[#f0fdf4] border-b border-[#bbf7d0]';
      default:
        return 'bg-gradient-to-r from-[#07150f] via-[#0f2c1f] to-[#081811] border-b border-[#1b432e]';
    }
  };

  const getBorderColor = () => {
    switch (currentTheme) {
      case 'azul':
        return 'border-[#1e293b]';
      case 'obscuro':
        return 'border-[#212B38]';
      case 'claro':
        return 'border-slate-200';
      case 'verde':
        return 'border-[#bbf7d0]';
      default:
        return 'border-[#2e5c3a]/70';
    }
  };

  const getHomeBtnStyle = () => {
    if (isHomeView) {
      switch (currentTheme) {
        case 'azul':
          return 'bg-cyan-600 text-white border-cyan-400 shadow-sm';
        case 'obscuro':
          return 'bg-[#6C8CFF] text-white border-[#6C8CFF] shadow-sm';
        case 'claro':
          return 'bg-[#002661] text-white border-[#002661] shadow-sm';
        case 'verde':
          return 'bg-[#065f46] text-white border-[#065f46] shadow-sm';
        default:
          return 'bg-[#2d8a56] text-white border-[#3daa6e] shadow-sm';
      }
    }
    switch (currentTheme) {
      case 'azul':
        return 'bg-[#111c33] text-cyan-300 border-[#1e293b] hover:bg-[#1a2b4f]';
      case 'obscuro':
        return 'bg-[#151C27] text-[#E7EDF5] border-[#212B38] hover:bg-[#1A2333]';
      case 'claro':
        return 'bg-white text-[#002661] border-slate-300 hover:bg-slate-100';
      case 'verde':
        return 'bg-white text-[#064e3b] border-[#bbf7d0] hover:bg-[#dcfce7]';
      default:
        return 'bg-[#ffffff] text-[#1e5032] border-[#aed0b4] hover:bg-[#d4e8d6]';
    }
  };

  return (
    <div className={`${getCarouselBg()} px-4 py-2 select-none flex-shrink-0 shadow-xs transition-colors duration-150`}>
      <div className="flex items-center space-x-3">
        {/* Left Label & Home Button (Only shown when not on home view) */}
        {!isHomeView && (
          <div className={`flex flex-col items-start justify-center pr-3 border-r ${getBorderColor()} w-24 flex-shrink-0`}>
            <span className={`text-[10px] font-bold tracking-wider uppercase mb-1 ${
              currentTheme === 'claro' ? 'text-slate-500' : currentTheme === 'obscuro' ? 'text-[#8A97A8]' : currentTheme === 'azul' ? 'text-cyan-400' : currentTheme === 'verde' ? 'text-[#064e3b]' : 'text-[#98c8a8]'
            }`}>
              MOTOR BD
            </span>
            <button
              onClick={onGoHome}
              title="Volver a la pantalla inicial de selección de motores"
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold border transition-all cursor-pointer ${getHomeBtnStyle()}`}
            >
              <LayoutGrid className="w-3 h-3" />
              <span>Inicio</span>
            </button>
          </div>
        )}

        {/* Engine Cards Carousel */}
        <div className="flex items-center space-x-2 overflow-x-auto scrollbar-none py-0.5 flex-1">
          {ENGINES.map((engine) => {
            const config = ENGINE_CONFIGS[engine];
            const isActive = activeEngine === engine && !isHomeView;

            return (
              <div
                key={engine}
                onClick={() => onSelectEngine(engine)}
                title={`${config.label} (${config.runner})`}
                className={`relative flex-shrink-0 w-28 sm:w-32 h-11 rounded-md border-2 transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between ${
                  isActive
                    ? currentTheme === 'claro'
                      ? 'bg-sky-50 shadow-xs ring-1 ring-[#002661]/20'
                      : currentTheme === 'obscuro'
                      ? 'bg-[#151C27] shadow-sm ring-1 ring-[#6C8CFF]/30'
                      : currentTheme === 'azul'
                      ? 'bg-[#111c33] shadow-sm ring-1 ring-cyan-400/40'
                      : currentTheme === 'verde'
                      ? 'bg-[#dcfce7] shadow-sm ring-1 ring-[#065f46]/30'
                      : 'bg-[#e8f7ed] shadow-sm'
                    : currentTheme === 'claro'
                    ? 'bg-white hover:bg-slate-50 hover:border-slate-300'
                    : currentTheme === 'obscuro'
                    ? 'bg-[#0E131A] hover:bg-[#151C27] hover:border-[#212B38]'
                    : currentTheme === 'azul'
                    ? 'bg-[#0b1324] hover:bg-[#111c33]'
                    : currentTheme === 'verde'
                    ? 'bg-white hover:bg-[#dcfce7] hover:border-[#065f46]'
                    : 'bg-[#ffffff] hover:bg-[#e8f7ed]/80 hover:border-[#aed0b4]'
                }`}
                style={{
                  borderColor: isActive
                    ? config.color
                    : currentTheme === 'obscuro'
                    ? '#212B38'
                    : currentTheme === 'azul'
                    ? '#1e293b'
                    : currentTheme === 'claro'
                    ? '#e2e8f0'
                    : currentTheme === 'verde'
                    ? '#bbf7d0'
                    : '#aed0b4',
                }}
              >
                {/* Top Accent Color Bar */}
                <div
                  className="h-1 w-full flex-shrink-0"
                  style={{ backgroundColor: isActive ? config.color : currentTheme === 'verde' ? '#bbf7d0' : '#aed0b4' }}
                />

                {/* Card Content with Centered Engine Logo Only */}
                <div className="flex-1 flex items-center justify-center px-2 py-1 min-w-0">
                  <EngineLogo
                    engine={engine}
                    size="sm"
                    showText={false}
                    isDark={isThemeDark(currentTheme)}
                    className="h-6 w-auto max-h-6 max-w-full object-contain"
                  />
                </div>

                {/* Active Indicator dot */}
                {isActive && (
                  <span
                    className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-1.5 ring-white"
                    style={{ backgroundColor: config.color }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
