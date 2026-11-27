import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal, Check, X } from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

export interface MobileSubmenuOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string;
  count?: number;
}

export interface MobileSubmenuItem {
  id: string;
  label: string; // e.g. "Motor", "Ambiente", "Sección"
  shortLabel?: string; // 1-word label
  value: string;
  displayValue?: string;
  icon?: React.ReactNode;
  options: MobileSubmenuOption[];
  onSelect: (selectedId: string) => void;
}

interface MobileSubmenuAccordionProps {
  items: MobileSubmenuItem[];
  theme?: AppTheme;
  title?: string;
  className?: string;
}

/**
 * Extracts a clean single-word label from any text or display value
 */
function toSingleWord(text: string): string {
  if (!text) return '';
  // Remove special prefixes and take only the first significant word
  const cleaned = text.replace(/^(DATABASE|MOTOR|AMBIENTE|SECCION|SECCIÓN):\s*/i, '').trim();
  const firstWord = cleaned.split(/[\s&/_-]+/)[0] || cleaned;
  // If first word is short or uppercase, keep it clean
  return firstWord.length > 12 ? firstWord.slice(0, 10) + '..' : firstWord;
}

export const MobileSubmenuAccordion: React.FC<MobileSubmenuAccordionProps> = ({
  items,
  theme = 'verde',
  title = 'Filtros',
  className = '',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeSubmenuId, setActiveSubmenuId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const t = getThemeClasses(theme);

  // Auto-retract when clicking or tapping outside
  useEffect(() => {
    const handleClickOutside = (event: Event) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
        setActiveSubmenuId(null);
      }
    };

    if (isExpanded || activeSubmenuId) {
      document.addEventListener('pointerdown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExpanded, activeSubmenuId]);

  // Build a concise 1-word summary of currently selected values for the collapsed viñeta
  const summaryWords = items
    .map((item) => {
      const activeOpt = item.options.find((o) => o.id === item.value);
      const val = item.displayValue || activeOpt?.label || item.value;
      return toSingleWord(val);
    })
    .filter(Boolean);

  const summaryText = summaryWords.length > 0 ? summaryWords.slice(0, 3).join(' · ') : title;

  return (
    <div
      ref={containerRef}
      className={`relative w-full select-none transition-all duration-200 ${className}`}
    >
      {/* 1. COLLAPSED STATE: Occupies strictly one single bar height leaving only a single viñeta/icono */}
      {!isExpanded ? (
        <div className="flex items-center justify-between w-full h-9 px-2.5 py-1">
          <button
            type="button"
            onClick={() => {
              setIsExpanded(true);
              setActiveSubmenuId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold cursor-pointer transition-all duration-150 shadow-2xs hover:scale-[1.02] active:scale-95 ${
              theme === 'fuego'
                ? 'bg-[#facc15] text-[#16181d] border-[#facc15] hover:bg-[#facc15]/90'
                : `${t.cardBg} ${t.pageText} ${t.tableBorder} hover:opacity-95`
            }`}
            title="Abrir menú de opciones (Acordeón)"
          >
            <SlidersHorizontal
              className={`w-3.5 h-3.5 shrink-0 ${theme === 'fuego' ? 'text-[#16181d]' : ''}`}
              style={{ color: theme === 'fuego' ? '#16181d' : t.colors.indicador }}
            />
            <span className="truncate max-w-[200px] text-[11px] uppercase tracking-wider font-extrabold">
              {summaryText}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 shrink-0 opacity-80 ${theme === 'fuego' ? 'text-[#16181d]' : ''}`}
            />
          </button>

          {/* Quick summary indicator or count */}
          <div className="flex items-center gap-1.5 text-[10px] font-mono opacity-65 pr-1">
            <span className="hidden xs:inline">opciones</span>
            <span
              className={`px-1.5 py-0.2 rounded-full font-bold text-[9px] border ${
                theme === 'fuego'
                  ? 'bg-[#2f1f18] text-[#facc15] border-[#c2410c]/60'
                  : `${t.cardInnerBg} ${t.tableBorder} opacity-90`
              }`}
            >
              {items.length}
            </span>
          </div>
        </div>
      ) : (
        /* 2. EXPANDED STATE (Acordeón Effect): Opens smoothly displaying each menu bar cut to 1 word or icon */
        <div
          className={`w-full rounded-lg border shadow-lg backdrop-blur-md transition-all duration-200 animate-in fade-in slide-in-from-top-2 p-1.5 ${
            t.cardBg
          } ${t.tableBorder}`}
        >
          {/* Header of the expanded accordion: quick title & retract button */}
          <div className="flex items-center justify-between pb-1.5 px-1 border-b border-white/10 mb-1">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal
                className="w-3.5 h-3.5"
                style={{ color: theme === 'fuego' ? '#facc15' : t.colors.indicador }}
              />
              <span className={`text-[10px] font-extrabold uppercase tracking-wider ${t.cardSubtext}`}>
                Submenú ({items.length} opciones)
              </span>
            </div>
            {/* Retract button to collapse accordion back to single viñeta */}
            <button
              type="button"
              onClick={() => {
                setIsExpanded(false);
                setActiveSubmenuId(null);
              }}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                theme === 'fuego'
                  ? 'bg-[#2f1f18] text-[#facc15] hover:bg-[#c2410c]/40 border border-[#c2410c]/50'
                  : 'hover:bg-white/10 opacity-75 hover:opacity-100'
              }`}
              title="Retraer menú a una sola viñeta"
            >
              <span>Cerrar</span>
              <ChevronUp className="w-3 h-3" />
            </button>
          </div>

          {/* Menu bars row: Each bar cut to a single word or icon, occupying strictly 1 bar height */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-0.5">
            {items.map((item) => {
              const activeOpt = item.options.find((o) => o.id === item.value);
              const rawVal = item.displayValue || activeOpt?.label || item.value;
              const singleWordVal = toSingleWord(rawVal);
              const singleWordLabel = item.shortLabel || toSingleWord(item.label);
              const isSubmenuOpen = activeSubmenuId === item.id;

              return (
                <div key={item.id} className="relative flex-shrink-0">
                  {/* Single Bar Button: 1-word or icon only */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSubmenuId(isSubmenuOpen ? null : item.id);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer transition-all shadow-2xs whitespace-nowrap ${
                      isSubmenuOpen
                        ? theme === 'fuego'
                          ? 'bg-[#facc15] text-[#16181d] font-bold border-[#facc15] ring-2 ring-[#facc15]/30'
                          : `${t.btnPrimary} font-bold ring-2 ring-cyan-500/30`
                        : `${t.cardInnerBg} ${t.pageText} ${t.tableBorder} hover:opacity-95`
                    }`}
                  >
                    {item.icon && <span className="shrink-0 opacity-90">{item.icon}</span>}
                    <span className="font-extrabold text-[11px]">{singleWordVal}</span>
                    <ChevronDown
                      className={`w-3 h-3 shrink-0 opacity-70 transition-transform duration-200 ${
                        isSubmenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Each bar generates its own popup submenu */}
                  {isSubmenuOpen && (
                    <div
                      className={`absolute left-0 mt-1 z-50 min-w-[160px] max-w-[260px] max-h-[280px] overflow-y-auto rounded-xl border shadow-2xl backdrop-blur-md p-1.5 animate-in fade-in zoom-in-95 duration-150 ${
                        t.cardBg
                      } ${t.tableBorder}`}
                      style={{
                        boxShadow: `0 12px 30px -5px rgba(0, 0, 0, 0.5), 0 0 12px ${t.colors.indicador}25`,
                      }}
                    >
                      <div className="px-2 py-1 mb-1 border-b border-white/10 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        {singleWordLabel}
                      </div>

                      <div className="space-y-0.5">
                        {item.options.map((opt) => {
                          const isSelected = opt.id === item.value;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                item.onSelect(opt.id);
                                // Dynamic requirement: "se retrae cada que dejas de usarlo o después de un click dejando solo una viñeta o icono"
                                setActiveSubmenuId(null);
                                setIsExpanded(false);
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer text-left ${
                                isSelected
                                  ? `${t.btnPrimary} shadow-2xs font-bold`
                                  : `${t.cardInnerBg} ${t.pageText} hover:bg-white/10`
                              }`}
                            >
                              <div className="flex items-center gap-1.5 truncate">
                                {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                                <span className="truncate">{opt.label}</span>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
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
            })}
          </div>
        </div>
      )}
    </div>
  );
};
