import React from 'react';
import { EngineType } from '../types';
import { ENGINE_CONFIGS } from '../data/databaseData';
import { MOD_ICO } from '../data/menuTree';
import { ChevronRight } from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface L1PanelProps {
  engine: EngineType;
  sections: string[];
  activeSection: string;
  onSelectSection: (sec: string) => void;
  currentTheme?: AppTheme;
}

export const L1Panel: React.FC<L1PanelProps> = ({
  engine,
  sections,
  activeSection,
  onSelectSection,
  currentTheme = 'verde',
}) => {
  const config = ENGINE_CONFIGS[engine];
  const t = getThemeClasses(currentTheme);

  return (
    <div className={`w-48 ${t.railBg} border-r ${t.tableBorder} flex flex-col select-none flex-shrink-0`}>
      {/* Header */}
      <div className={`h-8 ${t.railHeaderBg} border-b ${t.tableBorder} px-3 flex items-center justify-between flex-shrink-0`}>
        <span className="text-[10px] font-bold tracking-wider uppercase truncate">
          {config.label} MÓDULOS
        </span>
        <span className={`text-[9px] font-semibold ${t.badgeOk} px-1.5 py-0.5 rounded`}>
          {sections.length}
        </span>
      </div>

      {/* Sections List */}
      <div className="flex-1 overflow-y-auto p-1 space-y-0.5 scrollbar-thin">
        {sections.map((sec) => {
          const isActive = activeSection === sec;
          const ico = MOD_ICO[sec] || '○';

          return (
            <button
              key={sec}
              onClick={() => onSelectSection(sec)}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-all duration-150 text-left cursor-pointer group ${
                isActive
                  ? t.railItemActive
                  : t.railItemInactive
              }`}
            >
              <div className="flex items-center space-x-2 truncate">
                <span className="text-xs font-mono w-4 text-center">
                  {ico}
                </span>
                <span className="truncate">{sec}</span>
              </div>
              <ChevronRight
                className={`w-3.5 h-3.5 transition-transform ${
                  isActive
                    ? 'translate-x-0.5 opacity-100'
                    : 'opacity-40 group-hover:opacity-100'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className={`p-2 border-t ${t.tableBorder} ${t.railHeaderBg} text-[10px] ${t.cardSubtext} truncate`}>
        <span>{engine} v19c/2026</span>
      </div>
    </div>
  );
};
