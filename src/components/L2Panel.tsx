import React from 'react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface L2PanelProps {
  section: string;
  options: string[];
  activeOption: string;
  onSelectOption: (opt: string) => void;
  currentTheme?: AppTheme;
}

export const L2Panel: React.FC<L2PanelProps> = ({
  section,
  options,
  activeOption,
  onSelectOption,
  currentTheme = 'verde',
}) => {
  const t = getThemeClasses(currentTheme);

  return (
    <div className={`w-52 ${t.cardBg} border-r ${t.tableBorder} flex flex-col select-none flex-shrink-0`}>
      {/* Header */}
      <div className={`h-8 ${t.railHeaderBg} border-b ${t.tableBorder} px-3 flex items-center justify-between flex-shrink-0`}>
        <span className="text-[10px] font-bold tracking-wider uppercase truncate">
          {section}
        </span>
        <span className={`text-[9px] font-mono font-bold ${t.badgeOk} px-1.5 py-0.5 rounded`}>
          {options.length}
        </span>
      </div>

      {/* Options List */}
      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5 scrollbar-thin">
        {options.map((opt) => {
          const isActive = activeOption === opt;

          return (
            <button
              key={opt}
              onClick={() => onSelectOption(opt)}
              className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded text-xs transition-all duration-150 text-left cursor-pointer group ${
                isActive
                  ? t.railItemActive
                  : t.railItemInactive
              }`}
            >
              <span
                className={`text-sm leading-none ${
                  isActive ? (currentTheme === 'claro' ? 'text-[#002661] font-bold' : currentTheme === 'verde' ? 'text-[#55c484] font-bold' : 'text-cyan-400 font-bold') : 'opacity-40 group-hover:opacity-100'
                }`}
              >
                •
              </span>
              <span className="truncate flex-1">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

