import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

export interface DropdownPillOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string;
  count?: number;
}

interface DropdownPillProps {
  label: string;
  value: string;
  displayValue?: string;
  icon?: React.ReactNode;
  options: DropdownPillOption[];
  onSelect: (id: string) => void;
  theme?: AppTheme;
  className?: string;
  align?: 'left' | 'right';
  compact?: boolean;
  shortLabel?: string;
  iconOnly?: boolean;
}

export const DropdownPill: React.FC<DropdownPillProps> = ({
  label,
  value,
  displayValue,
  icon,
  options,
  onSelect,
  theme = 'verde',
  className = '',
  align = 'left',
  compact = false,
  shortLabel,
  iconOnly = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const t = getThemeClasses(theme);

  useEffect(() => {
    const handleClickOutside = (event: Event) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('pointerdown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const activeOption = options.find((opt) => opt.id === value);
  const rawText = displayValue || activeOption?.label || value;
  // Truncate to a single word for mobile compactness
  const singleWord = rawText.trim().split(/[\s&/_-]+/)[0] || rawText;
  const currentText = compact ? singleWord : rawText;

  return (
    <div ref={containerRef} className={`relative inline-block text-left select-none ${className}`}>
      {/* Pill Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full sm:rounded-lg border text-[11px] sm:text-xs font-medium cursor-pointer transition-all shadow-2xs ${
          isOpen
            ? `${t.cardBg} ${t.pageText} border-cyan-400 ring-2 ring-cyan-500/20`
            : `${t.cardInnerBg} ${t.pageText} ${t.tableBorder} hover:opacity-90`
        }`}
        title={`${label}: ${rawText}`}
      >
        {icon && <span className="shrink-0 opacity-85">{icon}</span>}
        {!compact && !iconOnly && (
          <span className={`text-[10px] font-bold ${t.cardSubtext} uppercase tracking-wider`}>
            {shortLabel || label}:
          </span>
        )}
        {!iconOnly && (
          <span className="font-bold truncate max-w-[110px] sm:max-w-[180px]">
            {currentText}
          </span>
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 opacity-70 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu Modal/Popover */}
      {isOpen && (
        <div
          className={`absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } mt-1.5 z-50 min-w-[170px] w-auto max-w-[calc(100vw-24px)] sm:max-w-[280px] max-h-[320px] overflow-y-auto rounded-xl border shadow-xl backdrop-blur-md p-1.5 animate-in fade-in zoom-in-95 duration-150 ${
            t.cardBg
          } ${t.tableBorder}`}
          style={{
            boxShadow: `0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 0 10px ${t.colors.indicador}20`,
          }}
        >
          <div className="px-2 py-1 mb-1 border-b border-white/10 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Seleccionar {label}
          </div>
          <div className="space-y-0.5">
            {options.map((opt) => {
              const isSelected = opt.id === value;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onSelect(opt.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer text-left ${
                    isSelected
                      ? `${t.btnPrimary} shadow-2xs font-bold`
                      : `${t.cardInnerBg} ${t.pageText} hover:bg-white/10`
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                    <span className="truncate">{opt.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {opt.badge && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded font-mono bg-black/20 border border-white/10">
                        {opt.badge}
                      </span>
                    )}
                    {opt.count !== undefined && (
                      <span className="text-[10px] font-mono opacity-70">
                        ({opt.count})
                      </span>
                    )}
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
