import React, { useState, useEffect } from 'react';
import { EngineType, AmbienteType, UserAccount } from '../types';
import {
  Calendar,
  Clock,
  Layers,
  Wifi,
  LayoutGrid,
  Search,
  X,
  Settings,
  LogOut,
  User,
  Shield,
} from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { HighUpLogo } from './HighUpLogo';
import { AmbienteDropdown } from './AmbienteDropdown';
import { MenuWaveBackground } from './MenuWaveBackground';

interface TopNavProps {
  activeAmbiente: AmbienteType;
  onSelectAmbiente: (amb: AmbienteType) => void;
  activeEngine?: EngineType;
  onSelectEngine?: (engine: EngineType) => void;
  totalHostsCount?: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSqlQuery: () => void;
  onOpenPythonExporter: () => void;
  onOpenAssessment: () => void;
  onOpenPerformanceOverview?: () => void;
  onOpenDataModeling?: () => void;
  onOpenAudit?: () => void;
  onOpenConfiguration?: () => void;
  onOpenLoadDialog?: () => void;
  onOpenNocDashboard?: () => void;
  isNocActive?: boolean;
  isHomeView?: boolean;
  onGoHome?: () => void;
  onGoBack?: () => void;
  isConnected: boolean;
  onToggleConnection: () => void;
  currentUser?: UserAccount;
  onLogout?: () => void;
  currentTheme?: AppTheme;
  onSelectTheme?: (theme: AppTheme) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeAmbiente = 'GENERAL',
  onSelectAmbiente,
  totalHostsCount,
  searchQuery = '',
  onSearchChange,
  isHomeView = true,
  onGoHome,
  onGoBack,
  isConnected,
  onToggleConnection,
  currentUser,
  onLogout,
  currentTheme = 'azul',
  onSelectTheme,
  isNocActive = false,
  onOpenConfiguration,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const t = getThemeClasses(currentTheme);

  // Live real-time clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format date: "09 Sep 2026"
  const formattedDate = currentDate.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  // Format time: "08:15:05"
  const formattedTime = currentDate.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const pillClass = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#141416] hover:bg-[#1f1f23] border border-[#27272a] hover:border-[#52525b] hover:shadow-[0_0_8px_rgba(203,213,225,0.15)] text-[#e2e8f0]';
      case 'ice':
        return 'bg-[#071322]/85 hover:bg-[#0c2038] border border-[#132a47] hover:border-[#00f0ff]/60 hover:shadow-[0_0_10px_rgba(0,240,255,0.35)] text-[#e2e8f0]';
      case 'bizarro':
        return 'bg-[#161a22]/85 hover:bg-[#202631] border border-[#2a313d] hover:border-[#cbd5e1]/60 hover:shadow-[0_0_10px_rgba(203,213,225,0.30)] text-[#f8fafc]';
      case 'azul':
        return 'bg-[#042048]/85 hover:bg-[#072c63] border border-[#0d3670] hover:border-[#38bdf8]/60 hover:shadow-[0_0_10px_rgba(56,189,248,0.35)] text-white';
      case 'verde':
        return 'bg-[#063321]/85 hover:bg-[#09472e] border border-[#0d4f34] hover:border-[#34d399]/60 hover:shadow-[0_0_10px_rgba(52,211,153,0.3)] text-white';
      case 'claro':
        return 'bg-slate-100 hover:bg-slate-200 border border-slate-300 hover:border-sky-500 text-slate-900 shadow-2xs font-semibold';
      case 'obscuro':
        return 'bg-[#101622] hover:bg-[#1a2332] border border-[#2a3648] hover:border-[#34d399]/60 hover:shadow-[0_0_12px_rgba(52,211,153,0.35)] text-[#edf1f8]';
      case 'grafito':
        return 'bg-[#202329] hover:bg-[#282c34] border border-[#353a43] hover:border-[#e8940c]/70 hover:shadow-[0_0_12px_rgba(232,148,12,0.35)] text-[#eef0f4]';
      case 'arena':
        return 'bg-[#fcf8f0] hover:bg-[#f5efe4] border border-[#ddd1bb] hover:border-[#e8940c]/70 hover:shadow-[0_0_12px_rgba(232,148,12,0.35)] text-[#3a2f22] font-semibold';
      case 'fuego':
        return 'bg-[#21242c] hover:bg-[#2f1f18] border border-[#c2410c]/55 hover:border-[#facc15] hover:shadow-[0_0_12px_rgba(250,204,21,0.28)] text-[#fefce8]';
      case 'zafiro':
        return 'bg-white hover:bg-[#f0f6fc] border border-[#bfdbfe] hover:border-[#1d4ed8] text-[#0f2757] shadow-2xs font-semibold';
      default:
        return 'bg-[#042048]/85 hover:bg-[#072c63] border border-[#0d3670] text-white';
    }
  };

  const borderBottomClass = () => {
    switch (currentTheme) {
      case 'black':
        return 'border-[#222226] bg-[#000000]';
      case 'ice':
        return 'border-[#132a47] bg-[#030810]';
      case 'bizarro':
        return 'border-[#2a313d] bg-[#08090c]';
      case 'azul':
        return 'border-[#0b2a59]';
      case 'verde':
        return 'border-[#0a3d28]';
      case 'claro':
        return 'border-[#d6deea] bg-white';
      case 'obscuro':
        return 'border-[#2a3648] bg-[#0f1520]';
      case 'grafito':
        return 'border-[#2b2f37] bg-[#14161a]';
      case 'arena':
        return 'border-[#ddd1bb] bg-[#f0e8d8]';
      case 'fuego':
        return 'border-[#c2410c]/55 bg-[#2f1f18]';
      case 'zafiro':
        return 'border-[#bfdbfe] bg-[#dbeafe]';
      default:
        return 'border-[#0b2a59]';
    }
  };

  const THEME_OPTIONS: { id: AppTheme; label: string }[] = [
    { id: 'black', label: 'Black' },
    { id: 'ice', label: 'Ice' },
    { id: 'bizarro', label: 'Bizarro' },
    { id: 'verde', label: 'Verde' },
    { id: 'azul', label: 'Azul' },
    { id: 'obscuro', label: 'Oscuro' },
    { id: 'claro', label: 'Claro' },
    { id: 'grafito', label: 'Grafito' },
    { id: 'arena', label: 'Arena' },
    { id: 'fuego', label: 'Naranja Fuego' },
    { id: 'zafiro', label: 'Clara Zafiro' },
  ];

  const isNocDashboardActive = !isHomeView && isNocActive;

  const getSearchButtonStyle = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#18181b] hover:bg-[#27272a] text-[#e2e8f0] border border-[#3f3f46] hover:border-[#71717a] hover:shadow-[0_0_10px_rgba(203,213,225,0.2)] active:shadow-[0_0_12px_rgba(203,213,225,0.3)] font-bold';
      case 'ice':
        return 'bg-[#0284c7] hover:bg-[#0369a1] text-white border border-[#00f0ff] hover:shadow-[0_0_12px_rgba(0,240,255,0.6)] active:shadow-[0_0_14px_rgba(0,240,255,0.8)]';
      case 'bizarro':
        return 'bg-[#475569] hover:bg-[#334155] text-white border border-[#cbd5e1] hover:shadow-[0_0_12px_rgba(203,213,225,0.4)] active:shadow-[0_0_14px_rgba(203,213,225,0.6)]';
      case 'verde':
        return 'bg-[#0e7440] hover:bg-[#15803d] text-white border border-[#0e7440] hover:shadow-[0_0_12px_rgba(52,211,153,0.5)] active:shadow-[0_0_14px_rgba(52,211,153,0.7)]';
      case 'azul':
        return 'bg-[#0284c7] hover:bg-[#0369a1] text-white border border-[#0284c7] hover:shadow-[0_0_12px_rgba(56,189,248,0.5)] active:shadow-[0_0_14px_rgba(56,189,248,0.7)]';
      case 'obscuro':
        return 'bg-[#0e7440] hover:bg-[#15803d] text-white border border-[#34d399]/40 hover:shadow-[0_0_14px_rgba(52,211,153,0.6)] active:shadow-[0_0_16px_rgba(52,211,153,0.8)]';
      case 'claro':
        return 'bg-[#002661] hover:bg-slate-900 text-white border border-slate-700 hover:shadow-xs';
      case 'grafito':
        return 'bg-[#e8940c] hover:bg-[#c77a06] text-slate-950 border border-[#e8940c] hover:shadow-[0_0_12px_rgba(232,148,12,0.5)] active:shadow-[0_0_14px_rgba(232,148,12,0.7)]';
      case 'arena':
        return 'bg-[#e8940c] hover:bg-[#c77a06] text-white border border-[#e8940c] hover:shadow-[0_0_12px_rgba(232,148,12,0.4)] active:shadow-[0_0_14px_rgba(232,148,12,0.6)]';
      case 'fuego':
        return 'bg-[#facc15] hover:bg-[#facc15]/90 text-[#16181d] border border-[#facc15] hover:shadow-[0_0_12px_rgba(250,204,21,0.45)] font-bold';
      case 'zafiro':
        return 'bg-[#1d4ed8] hover:bg-[#1e40af] text-white border border-[#1d4ed8] hover:shadow-xs font-bold';
      default:
        return 'bg-[#0284c7] hover:bg-[#0369a1] text-white';
    }
  };

  const getSearchInputContainerStyle = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#070709] border-[#222226] focus-within:border-[#52525b] text-[#e2e8f0]';
      case 'ice':
        return 'bg-[#071322]/90 border-[#132a47] focus-within:border-[#00f0ff] text-[#e2e8f0]';
      case 'bizarro':
        return 'bg-[#161a22]/90 border-[#2a313d] focus-within:border-[#cbd5e1] text-[#f8fafc]';
      case 'verde':
        return 'bg-[#063321]/90 border-[#0d4f34] focus-within:border-[#0e7440] text-white';
      case 'azul':
        return 'bg-[#042048]/90 border-[#0d3670] focus-within:border-[#0284c7] text-white';
      case 'obscuro':
        return 'bg-[#101622] border-[#2a3648] focus-within:border-[#34d399] text-[#edf1f8]';
      case 'claro':
        return 'bg-white border-slate-300 focus-within:border-[#002661] text-black shadow-2xs';
      case 'grafito':
        return 'bg-[#202329] border-[#353a43] focus-within:border-[#e8940c] text-[#eef0f4]';
      case 'arena':
        return 'bg-[#fcf8f0] border-[#ddd1bb] focus-within:border-[#e8940c] text-[#3a2f22] shadow-2xs';
      case 'fuego':
        return 'bg-[#16181d] border-[#c2410c]/55 focus-within:border-[#facc15] text-[#fefce8]';
      case 'zafiro':
        return 'bg-white border-[#bfdbfe] focus-within:border-[#1d4ed8] text-[#0f2757] shadow-2xs';
      default:
        return 'bg-black/30 border-white/20 text-white';
    }
  };

  const getTopNavBg = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#000000] text-[#e2e8f0]';
      case 'ice':
        return 'bg-[#030810] text-[#e2e8f0]';
      case 'bizarro':
        return 'bg-[#08090c] text-[#f8fafc]';
      case 'verde':
        return 'bg-[#042819] text-white';
      case 'azul':
        return 'bg-[#031838] text-white';
      case 'claro':
        return 'bg-white text-slate-900';
      case 'obscuro':
        return 'bg-[#070b10] text-[#e7edf5]';
      case 'grafito':
        return 'bg-[#14161a] text-[#eef0f4]';
      case 'arena':
        return 'bg-[#f0e8d8] text-[#3a2f22]';
      case 'fuego':
        return 'bg-[#2f1f18] text-[#fefce8]';
      case 'zafiro':
        return 'bg-[#dbeafe] text-[#0f2757]';
      default:
        return 'bg-[#031838] text-white';
    }
  };

  return (
    <header
      className={`relative border-b ${borderBottomClass()} ${getTopNavBg()} select-none flex-shrink-0 shadow-md z-50 transition-colors duration-200 h-13 sm:h-14`}
    >
      {/* Dynamic Themed Background Waves */}
      <MenuWaveBackground theme={currentTheme} orientation="horizontal" />

      {/* Bar Content */}
      <div className="relative z-10 flex items-center justify-between px-2 sm:px-4 h-full gap-1.5 sm:gap-2">
        {/* LEFT: JREM Brand Logo (Home trigger with dedicated clear space) */}
        <div className="flex items-center flex-shrink-0">
          <button
            onClick={onGoHome}
            className="cursor-pointer focus:outline-none transition-transform hover:scale-105 active:scale-95 flex items-center p-0.5 rounded-lg"
            title="Inicio: Catálogo Central de Motores"
          >
            {/* Mobile compact logo, standard on sm+ */}
            <div className="block sm:hidden">
              <HighUpLogo height={28} showText={true} isDark={currentTheme !== 'claro'} theme={currentTheme} />
            </div>
            <div className="hidden sm:block">
              <HighUpLogo height={40} showText={true} isDark={currentTheme !== 'claro'} theme={currentTheme} />
            </div>
          </button>
        </div>

        {/* CENTER: Search Bar by IP or DB Name Replacing Title across all interfaces */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 max-w-md mx-1 sm:mx-3 min-w-0">
          <div
            className={`flex items-center gap-1.5 sm:gap-2 flex-1 border rounded-lg px-2 sm:px-2.5 py-1 text-xs transition-colors min-w-0 ${getSearchInputContainerStyle()}`}
          >
            <Search
              className={`w-3.5 h-3.5 flex-shrink-0 ${
                currentTheme === 'claro' ? 'text-black' : currentTheme === 'arena' ? 'text-[#3a2f22]' : 'opacity-60'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              placeholder="Buscar por IP o nombre..."
              className={`bg-transparent border-none outline-none w-full font-mono text-xs min-w-0 ${
                currentTheme === 'claro'
                  ? 'text-black placeholder:text-slate-500 font-semibold'
                  : currentTheme === 'arena'
                  ? 'text-[#3a2f22] placeholder:text-amber-900/50 font-semibold'
                  : 'text-white placeholder:text-slate-400'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange && onSearchChange('')}
                className="p-0.5 rounded hover:bg-white/20 text-xs opacity-70 hover:opacity-100 cursor-pointer flex-shrink-0"
                title="Limpiar búsqueda"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <button
            type="button"
            className={`hidden sm:flex h-7 px-2.5 sm:px-3 rounded-md text-xs font-mono font-bold transition-all items-center gap-1 cursor-pointer flex-shrink-0 ${getSearchButtonStyle()}`}
            title="Buscar por IP o nombre de base de datos"
          >
            <Search className="w-3 h-3" />
            <span className="hidden md:inline">Buscar</span>
          </button>
        </div>

        {/* In Monitoreo (NOC) when NOT in Home, Environment Info & Ambiente Dropdown */}
        {isNocDashboardActive && (
          <div className="hidden md:flex items-center gap-2 flex-shrink-0">
            <AmbienteDropdown
              activeAmbiente={activeAmbiente}
              onSelectAmbiente={onSelectAmbiente}
              theme={currentTheme}
              totalHostsCount={totalHostsCount}
            />
          </div>
        )}

        {/* RIGHT: Status Pills & Settings Button (Configuration on desktop; on mobile accessed via bottom nav) */}
        <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0 text-xs">
          {onOpenConfiguration && (
            <button
              onClick={onOpenConfiguration}
              title="Configuración de Sistema & Temas"
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-all flex-shrink-0 ${pillClass()}`}
            >
              <Settings className="w-3.5 h-3.5 flex-shrink-0 opacity-80" />
              <span>Configuración</span>
            </button>
          )}

          {/* 1. Date Pill (hidden on mobile and tablet) */}
          <div className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium ${pillClass()}`}>
            <Calendar className="w-3.5 h-3.5 flex-shrink-0 opacity-75" />
            <span className="capitalize">{formattedDate}</span>
          </div>

          {/* 2. Time Pill (hidden on mobile) */}
          <div className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium ${pillClass()}`}>
            <Clock className="w-3.5 h-3.5 flex-shrink-0 opacity-75" />
            <span>{formattedTime}</span>
          </div>

          {/* 3. TTL Pill (displayed on wide screens when not in Monitoreo) */}
          {!isNocDashboardActive && (
            <div className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium ${pillClass()}`}>
              <Layers className="w-3.5 h-3.5 flex-shrink-0 opacity-75" />
              <span>TTL: 10:00</span>
            </div>
          )}

          {/* 4. IP & Connection Status Pill (hidden on mobile, visible on sm+) */}
          {!isNocDashboardActive && (
            <button
              onClick={onToggleConnection}
              title="Estado de conexión del catálogo"
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-colors cursor-pointer ${pillClass()}`}
            >
              <Wifi className="w-3.5 h-3.5 flex-shrink-0 text-emerald-400" />
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{isConnected ? '10.100.8.93' : 'Desconectado'}</span>
            </button>
          )}

          {/* 5. User Profile Pill & Logout Button (Hidden exclusively on dashboard interface per user request) */}
          {currentUser && !isNocDashboardActive && (
            <div className="flex items-center gap-1.5 pl-1">
              <div
                title={`Usuario activo: ${currentUser.fullName} (${currentUser.role})`}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium ${pillClass()}`}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black text-white ${
                    currentUser.role === 'ADMIN'
                      ? 'bg-purple-600'
                      : currentUser.role === 'DBA'
                      ? 'bg-emerald-600'
                      : currentUser.role === 'OPERADOR'
                      ? 'bg-sky-600'
                      : 'bg-amber-600'
                  }`}
                >
                  {currentUser.username.slice(0, 2).toUpperCase()}
                </div>
                <span className="font-bold max-w-[100px] truncate hidden md:inline">
                  {currentUser.username}
                </span>
                <span
                  className={`text-[9px] font-black px-1.5 py-0.2 rounded uppercase ${
                    currentUser.role === 'ADMIN'
                      ? 'bg-purple-500/30 text-purple-200'
                      : currentUser.role === 'DBA'
                      ? 'bg-emerald-500/30 text-emerald-200'
                      : currentUser.role === 'OPERADOR'
                      ? 'bg-sky-500/30 text-sky-200'
                      : 'bg-amber-500/30 text-amber-200'
                  }`}
                >
                  {currentUser.role}
                </span>
              </div>

              {onLogout && (
                <button
                  onClick={onLogout}
                  title="Cerrar Sesión (Logout)"
                  className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-700/50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
