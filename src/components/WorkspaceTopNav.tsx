import React, { useState, useEffect, useRef } from 'react';
import { Host } from '../types';
import {
  Search,
  Calendar,
  Clock,
  Play,
  Database,
  ChevronDown,
  Server,
} from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { HighUpLogo } from './HighUpLogo';
import { MenuWaveBackground } from './MenuWaveBackground';
import { ENGINE_CONFIGS } from '../data/databaseData';

interface WorkspaceTopNavProps {
  host: Host;
  allHosts?: Host[];
  onGoHome: () => void;
  onOpenInventory?: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSwitchHost?: (h: Host) => void;
  currentTheme?: AppTheme;
}

export const WorkspaceTopNav: React.FC<WorkspaceTopNavProps> = ({
  host,
  allHosts = [],
  onGoHome,
  searchQuery,
  onSearchChange,
  onSwitchHost,
  currentTheme = 'azul',
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [dbDropdownOpen, setDbDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const t = getThemeClasses(currentTheme);

  // Live real-time clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Close DB dropdown when clicking or tapping outside
  useEffect(() => {
    const handleClickOutside = (event: Event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDbDropdownOpen(false);
      }
    };
    if (dbDropdownOpen) {
      document.addEventListener('pointerdown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dbDropdownOpen]);

  // Format date in Spanish: "21 Sept 2026"
  const formattedDate = currentDate.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = currentDate.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const borderBottomClass = () => {
    switch (currentTheme) {
      case 'black':
        return 'border-[#222226]';
      case 'ice':
        return 'border-[#132f54]';
      case 'bizarro':
        return 'border-[#2d3748]';
      case 'azul':
        return 'border-[#13284f]';
      case 'verde':
        return 'border-[#bbf7d0]';
      case 'claro':
        return 'border-slate-200 bg-white';
      case 'obscuro':
        return 'border-[#243044]';
      case 'grafito':
        return 'border-[#2e3542]';
      case 'arena':
        return 'border-[#ddd0ba]';
      case 'fuego':
        return 'border-[#c2410c]/55';
      case 'zafiro':
        return 'border-[#bfdbfe]';
      default:
        return 'border-[#13284f]';
    }
  };

  const getTopNavBg = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#000000] text-[#f8fafc]';
      case 'ice':
        return 'bg-[#02050e] text-[#f1f5f9]';
      case 'bizarro':
        return 'bg-[#07080c] text-[#f8fafc]';
      case 'verde':
        return 'bg-[#ffffff] text-[#064e3b]';
      case 'azul':
        return 'bg-[#020610] text-[#f0f8ff]';
      case 'claro':
        return 'bg-white text-slate-900';
      case 'obscuro':
        return 'bg-[#080b12] text-[#edf2f7]';
      case 'grafito':
        return 'bg-[#0e1014] text-[#eef0f4]';
      case 'arena':
        return 'bg-[#ebe2d3] text-[#292117]';
      case 'fuego':
        return 'bg-[#2f1f18] text-[#fefce8]';
      case 'zafiro':
        return 'bg-[#dbeafe] text-[#0f2757]';
      default:
        return 'bg-[#020610] text-[#f0f8ff]';
    }
  };

  // Themed container for the top-right tools cluster
  const getRightClusterContainerClass = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#0a0a0c]/90 border-[#222226] text-[#cbd5e1] shadow-[0_0_12px_rgba(0,0,0,0.6)]';
      case 'ice':
        return 'bg-[#081326]/90 border-[#132f54] text-[#f1f5f9] shadow-[0_0_14px_rgba(0,240,255,0.12)]';
      case 'bizarro':
        return 'bg-[#141822]/90 border-[#2d3748] text-[#f8fafc] shadow-[0_0_12px_rgba(0,0,0,0.5)]';
      case 'obscuro':
        return 'bg-[#141c2c]/90 border-[#243044] text-[#edf2f7] shadow-[0_0_14px_rgba(108,140,255,0.10)]';
      case 'azul':
        return 'bg-[#0a162e]/90 border-[#13284f] text-[#f0f8ff] shadow-[0_0_14px_rgba(0,166,251,0.14)]';
      case 'verde':
        return 'bg-[#f0fdf4] border-[#bbf7d0] text-[#064e3b] shadow-2xs';
      case 'grafito':
        return 'bg-[#1a1e26]/90 border-[#2e3542] text-[#eef0f4] shadow-[0_0_14px_rgba(245,158,11,0.12)]';
      case 'arena':
        return 'bg-[#fdfbf7] border-[#ddd0ba] text-[#292117] shadow-2xs';
      case 'claro':
        return 'bg-[#f8fafc] border-[#cbd5e1] text-[#0f172a] shadow-2xs';
      case 'fuego':
        return 'bg-[#21242c]/95 border-[#c2410c]/55 text-[#fefce8] shadow-[0_0_14px_rgba(250,204,21,0.14)]';
      case 'zafiro':
        return 'bg-white border-[#bfdbfe] text-[#0f2757] shadow-2xs';
      default:
        return 'bg-[#0a162e]/90 border-[#13284f] text-[#f0f8ff] shadow-md';
    }
  };

  const pillClass = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#141417] hover:bg-[#1c1c21] border-[#222226] text-[#f8fafc]';
      case 'ice':
        return 'bg-[#0b203d]/80 hover:bg-[#0f2c54] border-[#132f54] text-[#f1f5f9] focus-within:border-[#00f0ff]';
      case 'bizarro':
        return 'bg-[#1c2230]/80 hover:bg-[#252d3f] border-[#2d3748] text-[#f8fafc]';
      case 'azul':
        return 'bg-[#0f2042]/80 hover:bg-[#162e5c] border-[#13284f] text-[#f0f8ff] focus-within:border-[#00a6fb]';
      case 'verde':
        return 'bg-white hover:bg-[#f0fdf4] border-[#bbf7d0] text-[#064e3b] focus-within:border-[#065f46]';
      case 'claro':
        return 'bg-white hover:bg-slate-100 border-slate-300 text-slate-900 shadow-2xs font-semibold focus-within:border-[#002661]';
      case 'obscuro':
        return 'bg-[#1c273d]/80 hover:bg-[#253450] border-[#243044] text-[#edf2f7] focus-within:border-[#6c8cff]';
      case 'grafito':
        return 'bg-[#242a35]/90 hover:bg-[#2e3543] border-[#2e3542] text-[#eef0f4] focus-within:border-[#f59e0b]';
      case 'arena':
        return 'bg-[#fdfbf7] hover:bg-[#f4ede2] border-[#ddd0ba] text-[#292117] focus-within:border-[#d97706]';
      case 'fuego':
        return 'bg-[#21242c] hover:bg-[#2f1f18] border-[#c2410c]/55 text-[#fefce8] focus-within:border-[#facc15]';
      case 'zafiro':
        return 'bg-white hover:bg-[#f0f6fc] border-[#bfdbfe] text-[#0f2757] shadow-2xs font-semibold focus-within:border-[#1d4ed8]';
      default:
        return 'bg-[#0f2042]/80 hover:bg-[#162e5c] border-[#13284f] text-white';
    }
  };

  const executeBtnClass = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#222226] hover:bg-[#2e2e34] text-[#f8fafc] border border-[#383840] shadow-xs';
      case 'ice':
        return 'bg-[#00f0ff] hover:bg-[#38bdf8] text-[#02050e] font-black border border-[#00f0ff] shadow-[0_0_10px_rgba(0,240,255,0.4)]';
      case 'bizarro':
        return 'bg-[#cbd5e1] hover:bg-white text-[#0a0c10] font-black border border-[#cbd5e1] shadow-xs';
      case 'azul':
        return 'bg-[#00a6fb] hover:bg-[#38bdf8] text-white font-bold border border-[#00a6fb] shadow-[0_0_10px_rgba(0,166,251,0.35)]';
      case 'verde':
        return 'bg-[#065f46] hover:bg-[#047857] text-white font-bold border border-[#065f46] shadow-xs';
      case 'claro':
        return 'bg-[#002661] hover:bg-[#1e3a8a] text-white font-bold border border-[#002661] shadow-xs';
      case 'obscuro':
        return 'bg-[#6c8cff] hover:bg-[#818cf8] text-white font-bold border border-[#6c8cff] shadow-[0_0_10px_rgba(108,140,255,0.35)]';
      case 'grafito':
        return 'bg-[#f59e0b] hover:bg-[#d97706] text-slate-950 font-extrabold border border-[#f59e0b] shadow-[0_0_10px_rgba(245,158,11,0.35)]';
      case 'arena':
        return 'bg-[#d97706] hover:bg-[#b45309] text-white font-bold border border-[#d97706] shadow-xs';
      case 'fuego':
        return 'bg-[#facc15] hover:bg-[#facc15]/90 text-[#16181d] font-extrabold border border-[#facc15] shadow-[0_0_10px_rgba(250,204,21,0.35)]';
      case 'zafiro':
        return 'bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-bold border border-[#1d4ed8] shadow-xs';
      default:
        return 'bg-[#00a6fb] hover:bg-[#38bdf8] text-white shadow-xs';
    }
  };

  // Execution of IP search / switch
  const handleExecuteSearchOrIp = () => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    // Check if query matches an IP or Hostname in allHosts
    const matched = allHosts.find(
      (h) =>
        h.ip.toLowerCase() === q ||
        h.ip.startsWith(q) ||
        h.hostname.toLowerCase() === q ||
        h.db.toLowerCase() === q
    );

    if (matched && onSwitchHost) {
      onSwitchHost(matched);
    }
  };

  return (
    <header className={`relative px-3 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between flex-shrink-0 select-none shadow-md z-30 min-h-[52px] border-b ${borderBottomClass()} ${getTopNavBg()} overflow-visible`}>
      {/* Dynamic Themed Background Waves */}
      <MenuWaveBackground theme={currentTheme} orientation="horizontal" />

      {/* LEFT: Logo JREM with wordmark */}
      <div className="relative z-10 flex items-center space-x-1.5 sm:space-x-3 shrink-0">
        <button
          onClick={onGoHome}
          className="flex items-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95 focus:outline-none"
          title="Ir al Inicio / Catálogo de Motores"
        >
          <div className="block sm:hidden">
            <HighUpLogo height={28} showText={true} isDark={currentTheme !== 'claro'} theme={currentTheme} />
          </div>
          <div className="hidden sm:block">
            <HighUpLogo height={38} showText={true} isDark={currentTheme !== 'claro'} theme={currentTheme} />
          </div>
        </button>
      </div>

      {/* CENTER: Repositioned Host/DB Switcher Dropdown */}
      <div ref={dropdownRef} className="relative z-20 flex items-center justify-center select-none px-1 sm:px-2">
        <div className="relative">
          <button
            onClick={() => setDbDropdownOpen(!dbDropdownOpen)}
            className={`flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border transition-all cursor-pointer shadow-xs ${pillClass()}`}
            title="Cambiar Base de Datos / Instancia en la consola"
          >
            <Database className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" style={{ color: t.colors.indicador }} />
            <span className="text-xs sm:text-sm font-mono font-black tracking-wider uppercase truncate max-w-[90px] xs:max-w-[130px] sm:max-w-none">
              {host.db}
            </span>
            <span
              className="text-[9px] sm:text-[10px] font-mono font-extrabold px-1 sm:px-1.5 py-0.2 sm:py-0.5 rounded border tracking-wider shrink-0"
              style={{
                backgroundColor: `${t.colors.indicador}22`,
                borderColor: `${t.colors.indicador}55`,
                color: t.colors.indicador,
              }}
            >
              {host.ambiente || 'PROD'}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${dbDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Database Switcher Dropdown Menu */}
          {dbDropdownOpen && (
            <div
              className={`absolute top-full left-1/2 -translate-x-1/2 mt-1.5 w-[calc(100vw-32px)] max-w-[300px] sm:w-80 max-h-84 overflow-y-auto ${t.cardBg} border ${t.tableBorder} rounded-xl shadow-2xl z-50 divide-y ${t.tableDivider}`}
            >
              <div className={`p-2.5 ${t.cardInnerBg} text-[11px] font-bold uppercase tracking-wider flex items-center justify-between`}>
                <span className={t.pageText}>Bases de Datos ({allHosts.length})</span>
                <span className={`text-[10px] ${t.cardSubtext} font-normal`}>Cambio Rápido</span>
              </div>
              {allHosts.map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    if (onSwitchHost) {
                      onSwitchHost(h);
                    }
                    setDbDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs hover:${t.tableRowOdd} cursor-pointer flex items-center justify-between transition-colors ${
                    h.id === host.id ? t.tableRowSelected : ''
                  }`}
                >
                  <div>
                    <div className={`font-mono ${t.pageText} font-bold flex items-center gap-1.5`}>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor:
                            ENGINE_CONFIGS[h.motor]?.color || t.colors.indicador,
                        }}
                      />
                      {h.db}
                      <span className={`text-[10px] font-normal ${t.cardSubtext} font-sans`}>
                        ({(h.version || '').split(' ')[0]})
                      </span>
                    </div>
                    <div className={`text-[10px] ${t.cardSubtext} flex items-center gap-1 mt-0.5`}>
                      <Server className="w-2.5 h-2.5" />
                      {h.hostname} ({h.ip}) - {h.ha}
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${t.badgeInfo} font-semibold shrink-0`}>
                    {h.ambiente}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Optimized Toolbar Container matching the active theme */}
      <div className={`relative z-10 flex items-center gap-1 sm:gap-2 p-1 sm:p-1.5 rounded-xl border transition-all ${getRightClusterContainerClass()}`}>
        {/* Search bar with Play / Execute button */}
        <div className="flex items-center gap-1">
          <div className="relative w-24 xs:w-32 sm:w-44 md:w-52">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleExecuteSearchOrIp();
                }
              }}
              placeholder="Buscar..."
              className={`w-full rounded-lg pl-6 sm:pl-7 pr-5 sm:pr-6 py-1 text-[11px] sm:text-xs font-mono border transition-all outline-none ${pillClass()}`}
            />
            <Search className="w-3 h-3 opacity-60 absolute left-2 sm:left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-xs cursor-pointer p-0.5"
              >
                ✕
              </button>
            )}
          </div>

          {/* Execute Button */}
          <button
            onClick={handleExecuteSearchOrIp}
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] ${executeBtnClass()} cursor-pointer active:scale-95 transition-all shadow-xs shrink-0`}
            title="Ejecutar búsqueda o salto a IP ingresada"
          >
            <Play className="w-3 h-3 fill-current" />
            <span className="hidden sm:inline">Ejecutar</span>
          </button>
        </div>

        {/* Real-time Date and Clock */}
        <div className={`hidden md:flex items-center gap-2 px-2.5 py-1 rounded-lg text-xs font-mono border shadow-2xs ${pillClass()}`}>
          <Calendar className="w-3 h-3 opacity-75" />
          <span className="capitalize">{formattedDate}</span>
          <span className="opacity-30">|</span>
          <Clock className="w-3 h-3 opacity-75" />
          <span className="font-bold">{formattedTime}</span>
        </div>

        {/* IP Badge */}
        <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono border shadow-2xs ${pillClass()}`}>
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: t.colors.indicador }} />
          <span>{host.ip}</span>
        </div>
      </div>
    </header>
  );
};
