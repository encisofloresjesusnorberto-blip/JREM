import React from 'react';
import {
  LayoutGrid,
  Activity,
  FileText,
  Bell,
  CheckSquare,
  Settings,
  HelpCircle,
  RefreshCw,
  HardDrive,
  ShieldCheck,
  Users,
  ArrowLeft,
} from 'lucide-react';
import { EngineType, UserAccount } from '../types';
import { AppTheme } from '../utils/themeConfig';
import { MenuWaveBackground } from './MenuWaveBackground';
import { ENGINES, ENGINE_CONFIGS } from '../data/databaseData';
import { EngineIcon } from './EngineLogos';

interface IconRailProps {
  activeGroupIndex: number;
  onSelectGroup: (idx: number) => void;
  onOpenInventory?: () => void;
  isInventoryActive?: boolean;
  onOpenDataModeling: () => void;
  onOpenAudit: () => void;
  onOpenHistoricalMetrics: () => void;
  onOpenSettings: () => void;
  onOpenSqlQuery: () => void;
  onOpenAssessment: () => void;
  onOpenNocDashboard?: () => void;
  isNocActive?: boolean;
  isHomeActive?: boolean;
  onGoHome?: () => void;
  onGoBack?: () => void;
  onOpenUpgrades?: () => void;
  isUpgradesActive?: boolean;
  onOpenStorageAdmin?: () => void;
  isStorageAdminActive?: boolean;
  onOpenSecurityAudit?: () => void;
  isSecurityAuditActive?: boolean;
  onOpenReports?: () => void;
  isReportsActive?: boolean;
  onOpenUserAdmin?: () => void;
  isUserAdminActive?: boolean;
  onOpenTasks?: () => void;
  isTasksActive?: boolean;
  currentUser?: UserAccount;
  currentTheme?: AppTheme;
  activeEngine?: EngineType;
  onSelectEngine?: (engine: EngineType) => void;
}

export const IconRail: React.FC<IconRailProps> = ({
  activeGroupIndex,
  onSelectGroup,
  onOpenInventory,
  isInventoryActive,
  onOpenDataModeling,
  onOpenAudit,
  onOpenHistoricalMetrics,
  onOpenSettings,
  onOpenSqlQuery,
  onOpenAssessment,
  onOpenNocDashboard,
  isNocActive = false,
  isHomeActive = false,
  onGoHome,
  onGoBack,
  onOpenUpgrades,
  isUpgradesActive = false,
  onOpenStorageAdmin,
  isStorageAdminActive = false,
  onOpenSecurityAudit,
  isSecurityAuditActive = false,
  onOpenReports,
  isReportsActive = false,
  onOpenUserAdmin,
  isUserAdminActive = false,
  onOpenTasks,
  isTasksActive = false,
  currentUser,
  currentTheme = 'azul',
  activeEngine = 'ORACLE',
  onSelectEngine,
}) => {
  // Navigation menu items without Inicio (Logo handles home navigation)
  const allMenuItems = [
    {
      id: 'inventario',
      label: 'Inventario',
      icon: LayoutGrid,
      onClick: () => {
        if (onOpenInventory) {
          onOpenInventory();
        } else {
          onSelectGroup(0);
        }
      },
      isActive: isInventoryActive !== undefined
        ? isInventoryActive
        : (!isHomeActive && !isNocActive && !isUpgradesActive && !isStorageAdminActive && !isSecurityAuditActive && !isReportsActive && !isUserAdminActive && !isTasksActive && activeGroupIndex === 0),
      title: 'Inventario de Servidores & Bases de Datos',
      roles: ['ADMIN', 'DBA', 'OPERADOR'],
    },
    {
      id: 'monitoreo',
      label: 'Monitoreo',
      icon: Activity,
      onClick: onOpenNocDashboard || (() => {}),
      isActive: isNocActive,
      title: 'Monitoreo Global NOC & Salud Flota',
      roles: ['ADMIN', 'DBA', 'OPERADOR', 'LECTURA'],
    },
    {
      id: 'upgrades',
      label: 'Upgrades & Parches',
      icon: RefreshCw,
      onClick: onOpenUpgrades || (() => {}),
      isActive: isUpgradesActive,
      title: 'Upgrades de Versión, Parches RU/PSU y Mitigación CVE',
      roles: ['ADMIN', 'DBA'],
    },
    {
      id: 'storage',
      label: 'Adm. Storage',
      icon: HardDrive,
      onClick: onOpenStorageAdmin || (() => {}),
      isActive: isStorageAdminActive,
      title: 'Administración de Tablespaces, ASM Diskgroups y Filesystems',
      roles: ['ADMIN', 'DBA'],
    },
    {
      id: 'seguridad',
      label: 'Auditoría & Seg.',
      icon: ShieldCheck,
      onClick: onOpenSecurityAudit || (() => {}),
      isActive: isSecurityAuditActive,
      title: 'Auditoría de Accesos, Seguridad SOX/PCI y Cifrado TDE',
      roles: ['ADMIN', 'DBA'],
    },
    {
      id: 'reportes',
      label: 'Reportes',
      icon: FileText,
      onClick: onOpenReports || onOpenAssessment,
      isActive: isReportsActive || (!isHomeActive && activeGroupIndex === 5),
      title: 'Reportes Especializados, AHF, DBSAT, RDA, Storage & Taxonomía Oracle / Multi-Motor',
      roles: ['ADMIN'], // Only visible to ADMIN per specs
    },
    {
      id: 'admin',
      label: 'Administrador',
      icon: Users,
      onClick: onOpenUserAdmin || (() => {}),
      isActive: isUserAdminActive,
      title: 'Administración de Usuarios, Roles RBAC, Altas/Bajas y Permisos',
      roles: ['ADMIN'], // Only visible to ADMIN per specs
    },
    {
      id: 'alertas',
      label: 'Alertas',
      icon: Bell,
      onClick: onOpenAudit,
      isActive: !isHomeActive && !isUserAdminActive && activeGroupIndex === 2,
      title: 'Alertas, Auditoría & Eventos de Seguridad',
      roles: ['ADMIN', 'DBA', 'OPERADOR'],
    },
    {
      id: 'tareas',
      label: 'Tareas',
      icon: CheckSquare,
      onClick: onOpenTasks || onOpenDataModeling,
      isActive: isTasksActive !== undefined ? isTasksActive : (!isHomeActive && !isUserAdminActive && activeGroupIndex === 1),
      title: 'Gestión Integral de Tareas, Operación y Mantenimientos por Motor',
      roles: ['ADMIN', 'DBA', 'OPERADOR'],
    },
  ];

  // Filter items according to the logged in user's role
  const standardMenuItems = allMenuItems.filter((item) => {
    if (!currentUser) return true;
    return item.roles.includes(currentUser.role);
  });

  // Standard solid background when not in NOC Dashboard
  const getAsideBackground = () => {
    if (isNocActive) {
      return 'overflow-hidden';
    }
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
        return 'bg-[#f8fafc] text-slate-800';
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

  // Item styling: Dashboard has vibrant highlight, other interfaces have clean standard styling
  const getItemStyle = (isActive: boolean) => {
    if (!isNocActive) {
      // Standard uniform menu style for all other interfaces
      switch (currentTheme) {
        case 'black':
          return isActive
            ? 'bg-[#18181b] text-[#f8fafc] font-bold shadow-xs border border-[#3f3f46]'
            : 'text-[#94a3b8] hover:text-[#f8fafc] hover:bg-[#18181b] font-medium';
        case 'ice':
          return isActive
            ? 'bg-[#0284c7] text-white font-bold shadow-xs border border-[#00f0ff]/50'
            : 'text-[#94a3b8] hover:text-white hover:bg-white/10 font-medium';
        case 'bizarro':
          return isActive
            ? 'bg-[#334155] text-white font-bold shadow-xs border border-[#cbd5e1]/40'
            : 'text-[#94a3b8] hover:text-white hover:bg-white/10 font-medium';
        case 'verde':
          return isActive
            ? 'bg-[#0e7440] text-white font-bold shadow-xs'
            : 'text-[#d1fae5] hover:text-white hover:bg-white/10 font-medium';
        case 'azul':
          return isActive
            ? 'bg-[#0284c7] text-white font-bold shadow-xs'
            : 'text-[#e0f2fe] hover:text-white hover:bg-white/10 font-medium';
        case 'claro':
          return isActive
            ? 'bg-white text-slate-950 font-bold border border-slate-300 shadow-xs'
            : 'text-slate-700 hover:text-slate-950 hover:bg-white/60 font-medium';
        case 'obscuro':
          return isActive
            ? 'bg-[#0e7440] text-white font-bold shadow-xs'
            : 'text-[#94a3b8] hover:text-white hover:bg-white/5 font-medium';
        case 'grafito':
          return isActive
            ? 'bg-[#e8940c] text-slate-950 font-bold shadow-xs'
            : 'text-[#bcc2cc] hover:text-white hover:bg-white/10 font-medium';
        case 'arena':
          return isActive
            ? 'bg-[#b46d0a] text-white font-bold shadow-xs'
            : 'text-[#7a6a55] hover:text-[#3a2f22] hover:bg-[#fcf8f0]/80 font-medium';
        case 'fuego':
          return isActive
            ? 'bg-[#facc15] text-[#16181d] font-bold shadow-xs border border-[#facc15]'
            : 'text-[#fefce8]/80 hover:text-[#facc15] hover:bg-[#21242c] font-medium';
        case 'zafiro':
          return isActive
            ? 'bg-[#1d4ed8] text-white font-bold shadow-xs'
            : 'text-[#1e3a8a] hover:text-black hover:bg-white/60 font-medium';
        default:
          return isActive
            ? 'bg-[#0284c7] text-white font-bold shadow-xs'
            : 'text-[#e0f2fe] hover:text-white hover:bg-white/10 font-medium';
      }
    }

    // Dashboard-specific styling
    switch (currentTheme) {
      case 'black':
        return isActive
          ? 'bg-[#18181b] text-[#f8fafc] shadow-xs font-bold border border-[#3f3f46]'
          : 'text-[#94a3b8] hover:text-[#f8fafc] hover:bg-[#18181b]';
      case 'ice':
        return isActive
          ? 'bg-[#0284c7] text-white shadow-[0_0_16px_rgba(0,240,255,0.6)] font-bold border border-[#00f0ff]/60'
          : 'text-[#94a3b8] hover:text-white hover:bg-white/10 hover:shadow-[0_0_10px_rgba(0,240,255,0.25)]';
      case 'bizarro':
        return isActive
          ? 'bg-[#334155] text-white shadow-[0_0_12px_rgba(203,213,225,0.35)] font-bold border border-[#cbd5e1]/50'
          : 'text-[#94a3b8] hover:text-white hover:bg-white/10 hover:shadow-[0_0_8px_rgba(203,213,225,0.20)]';
      case 'azul':
        return isActive
          ? 'bg-[#0284c7] text-white shadow-[0_0_16px_rgba(56,189,248,0.7)] font-bold border border-cyan-400/60'
          : 'text-[#e0f2fe]/85 hover:text-white hover:bg-white/10 hover:shadow-[0_0_10px_rgba(56,189,248,0.25)]';
      case 'verde':
        return isActive
          ? 'bg-[#0e7440] text-white shadow-[0_0_16px_rgba(52,211,153,0.7)] font-bold border border-emerald-400/60'
          : 'text-[#d1fae5]/85 hover:text-white hover:bg-white/10 hover:shadow-[0_0_10px_rgba(52,211,153,0.25)]';
      case 'claro':
        return isActive
          ? 'bg-white text-slate-900 shadow-sm font-bold border border-slate-300'
          : 'text-slate-700 hover:text-slate-950 hover:bg-white/60 font-medium';
      case 'obscuro':
        return isActive
          ? 'bg-[#0d3b2f] text-[#34d399] border border-[#34d399] shadow-[0_0_18px_rgba(52,211,153,0.8)] font-black'
          : 'text-[#94a3b8] hover:text-white hover:bg-white/5 hover:text-[#34d399]';
      case 'grafito':
        return isActive
          ? 'bg-[#e8940c] text-slate-950 shadow-[0_0_14px_rgba(232,148,12,0.4)] font-bold border border-[#f59e0b]'
          : 'text-[#bcc2cc] hover:text-white hover:bg-white/10 hover:shadow-[0_0_10px_rgba(232,148,12,0.25)]';
      case 'arena':
        return isActive
          ? 'bg-[#b46d0a] text-white shadow-[0_0_12px_rgba(180,109,10,0.35)] font-bold border border-[#d97706]'
          : 'text-[#7a6a55] hover:text-[#3a2f22] hover:bg-[#fcf8f0]/70 font-medium';
      case 'fuego':
        return isActive
          ? 'bg-[#facc15] text-[#16181d] shadow-[0_0_14px_rgba(250,204,21,0.40)] font-bold border border-[#facc15]'
          : 'text-[#fefce8]/80 hover:text-[#facc15] hover:bg-[#21242c] hover:shadow-[0_0_8px_rgba(194,65,12,0.3)]';
      case 'zafiro':
        return isActive
          ? 'bg-[#1d4ed8] text-white shadow-[0_0_14px_rgba(29,78,216,0.4)] font-bold border border-blue-400'
          : 'text-[#1e3a8a] hover:text-black hover:bg-white/60 font-medium';
      default:
        return isActive
          ? 'bg-[#0284c7] text-white shadow-[0_0_16px_rgba(56,189,248,0.7)] font-bold border border-cyan-400/60'
          : 'text-[#e0f2fe]/85 hover:text-white hover:bg-white/10';
    }
  };

  const borderClass = () => {
    switch (currentTheme) {
      case 'black':
        return 'border-[#222226]';
      case 'ice':
        return 'border-[#132a47]';
      case 'bizarro':
        return 'border-[#2a313d]';
      case 'azul':
        return 'border-[#0b2a59]';
      case 'verde':
        return 'border-[#0a3d28]';
      case 'claro':
        return 'border-slate-200';
      case 'obscuro':
        return 'border-[#1e293b]';
      case 'grafito':
        return 'border-[#2b2f37]';
      case 'arena':
        return 'border-[#cbbe9e]';
      case 'fuego':
        return 'border-[#c2410c]/55';
      case 'zafiro':
        return 'border-[#bfdbfe]';
      default:
        return 'border-[#0b2a59]';
    }
  };

  const footerTextClass = () => {
    switch (currentTheme) {
      case 'black':
        return 'text-[#94a3b8]';
      case 'ice':
        return 'text-[#94a3b8]';
      case 'bizarro':
        return 'text-[#94a3b8]';
      case 'claro':
        return 'text-slate-800';
      case 'obscuro':
        return 'text-[#94a3b8]';
      case 'verde':
        return 'text-[#d1fae5]';
      case 'grafito':
        return 'text-[#bcc2cc]';
      case 'arena':
        return 'text-[#7a6a55]';
      case 'fuego':
        return 'text-[#fefce8]/75';
      case 'zafiro':
        return 'text-[#1e40af]';
      case 'azul':
      default:
        return 'text-[#e0f2fe]';
    }
  };

  // Full set of mobile navigation items
  const allMobileItems = [
    ...standardMenuItems,
    {
      id: 'configuracion',
      label: 'Configuración',
      shortLabel: 'Config.',
      icon: Settings,
      onClick: onOpenSettings,
      isActive: false,
      title: 'Configuración de Catálogo & Temas',
    },
    {
      id: 'ayuda',
      label: 'Ayuda',
      shortLabel: 'Ayuda',
      icon: HelpCircle,
      onClick: onOpenSqlQuery,
      isActive: !isHomeActive && activeGroupIndex === 4,
      title: 'Ayuda & Consola SQL Maestro',
    },
  ];

  const getBackButtonThemeStyle = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#18181b] hover:bg-[#27272a] text-[#f8fafc] border border-[#3f3f46] shadow-xs font-bold';
      case 'ice':
        return 'bg-[#0369a1]/85 hover:bg-[#0284c7] text-white border border-[#00f0ff]/50 shadow-[0_0_12px_rgba(0,240,255,0.3)] font-bold';
      case 'bizarro':
        return 'bg-[#1e293b] hover:bg-[#334155] text-white border border-[#cbd5e1]/40 shadow-xs font-bold';
      case 'verde':
        return 'bg-[#064e3b] hover:bg-[#047857] text-white border border-emerald-400/50 shadow-[0_0_12px_rgba(52,211,153,0.3)] font-bold';
      case 'azul':
        return 'bg-[#075985] hover:bg-[#0284c7] text-white border border-cyan-400/50 shadow-[0_0_12px_rgba(56,189,248,0.3)] font-bold';
      case 'claro':
        return 'bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 shadow-xs font-bold';
      case 'obscuro':
        return 'bg-[#064e3b] hover:bg-[#0d3b2f] text-[#34d399] border border-[#34d399]/60 shadow-[0_0_12px_rgba(52,211,153,0.4)] font-black';
      case 'grafito':
        return 'bg-[#262626] hover:bg-[#404040] text-[#f59e0b] border border-[#f59e0b]/50 shadow-xs font-bold';
      case 'arena':
        return 'bg-[#fcf8f0] hover:bg-[#eae0cb] text-[#3a2f22] border border-[#cbbe9e] shadow-xs font-bold';
      case 'fuego':
        return 'bg-[#facc15] hover:bg-[#facc15]/90 text-[#16181d] border border-[#facc15] shadow-xs font-bold';
      case 'zafiro':
        return 'bg-[#1d4ed8] hover:bg-[#1e40af] text-white border border-[#1d4ed8] shadow-xs font-bold';
      default:
        return 'bg-[#075985] hover:bg-[#0284c7] text-white border border-cyan-400/50 shadow-xs font-bold';
    }
  };

  return (
    <>
      {/* 1. Desktop Vertical Menu Rail (visible on md screens and up) */}
      <aside
        className={`hidden md:flex relative w-48 sm:w-52 flex-col justify-between select-none flex-shrink-0 z-20 shadow-md border-r ${borderClass()} ${getAsideBackground()} transition-colors duration-200 overflow-hidden md:order-first`}
      >
        {/* Background with Theme Gradient and Flowing Ribbon Waves - ALWAYS ACTIVE */}
        <MenuWaveBackground theme={currentTheme} orientation="vertical" />

        {/* Top Menu Items: Conditional based on Monitoreo vs Standard views */}
        {isNocActive ? (
          /* MONITOREO SPECIAL VERTICAL MENU: Regresar button + Database Engines List */
          <div className="relative z-10 flex flex-col w-full p-2 sm:p-2.5 space-y-1 pt-8 sm:pt-10">
            {/* Regresar Button */}
            <button
              onClick={() => {
                if (onGoBack) {
                  onGoBack();
                } else if (onOpenInventory) {
                  onOpenInventory();
                }
              }}
              title="Regresar a la interfaz anterior"
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all duration-150 cursor-pointer ${getBackButtonThemeStyle()}`}
            >
              <ArrowLeft className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">Regresar</span>
            </button>

            {/* Subtle Section Divider & Title */}
            <div className="px-2 pt-2.5 pb-1 flex items-center justify-between">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${footerTextClass()} opacity-80`}>
                Motores de BD
              </span>
              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 ${footerTextClass()} opacity-90`}>
                {ENGINES.length}
              </span>
            </div>

            {/* List of Database Engines */}
            {ENGINES.map((engine) => {
              const isEngineActive = activeEngine === engine;
              return (
                <button
                  key={engine}
                  onClick={() => onSelectEngine && onSelectEngine(engine)}
                  title={`Monitoreo de ${ENGINE_CONFIGS[engine]?.label || engine}`}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs transition-all duration-150 cursor-pointer ${getItemStyle(
                    isEngineActive
                  )}`}
                >
                  <EngineIcon engine={engine} className="w-7 h-7 flex-shrink-0" />
                  <span className="truncate flex-1 text-left font-medium">
                    {ENGINE_CONFIGS[engine]?.label || engine}
                  </span>
                  {isEngineActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0 shadow-[0_0_6px_#34d399]" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          /* STANDARD VERTICAL MENU: Inventario, Monitoreo, Upgrades, Storage, etc. */
          <div className="relative z-10 flex flex-col w-full p-2 sm:p-2.5 space-y-1 pt-10 sm:pt-12">
            {standardMenuItems.map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={item.onClick}
                  title={item.title}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all duration-150 cursor-pointer ${getItemStyle(
                    item.isActive
                  )}`}
                >
                  <IconComp className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Bottom Section: Configuración and Ayuda + Version Banner */}
        <div className="relative z-10 flex flex-col w-full p-2 sm:p-2.5 space-y-1 mt-auto">
          <button
            onClick={onOpenSettings}
            title="Configuración de Catálogo & Temas"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all duration-150 cursor-pointer ${getItemStyle(
              false
            )}`}
          >
            <Settings className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Configuración</span>
          </button>

          <button
            onClick={onOpenSqlQuery}
            title="Ayuda & Consola SQL Maestro"
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs transition-all duration-150 cursor-pointer ${getItemStyle(
              !isHomeActive && activeGroupIndex === 4
            )}`}
          >
            <HelpCircle className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Ayuda</span>
          </button>

          {/* Bottom Version Banner */}
          <div className={`pt-2 mt-1 border-t ${borderClass()} text-center select-none ${footerTextClass()}`}>
            <div className="text-[11px] font-bold tracking-wider opacity-90">JREM DBA</div>
            <div className="text-[9.5px] font-mono opacity-65">v7.2 PATCH25</div>
          </div>
        </div>
      </aside>

      {/* 2. Mobile Bottom Navigation Bar (visible below md breakpoint) */}
      <nav
        className={`flex md:hidden relative w-full flex-shrink-0 z-40 shadow-lg border-t ${borderClass()} ${getAsideBackground()} transition-colors duration-200 overflow-hidden order-last pb-[max(0.375rem,env(safe-area-inset-bottom,0px))]`}
      >
        {/* Animated Theme Ribbon Waves Background in Horizontal Orientation */}
        <MenuWaveBackground theme={currentTheme} orientation="horizontal" />

        {/* Scrollable Horizontal Menu Options - Permanently visible across all interfaces */}
        <div className="relative z-10 flex items-center overflow-x-auto no-scrollbar py-1.5 px-2 gap-1.5 w-full min-h-[50px]">
          {allMobileItems.map((item) => {
            const IconComp = item.icon;
            return (
              <button
                key={item.id}
                onClick={item.onClick}
                title={item.title}
                className={`flex flex-col items-center justify-center flex-shrink-0 min-w-[56px] px-2 py-1 rounded-lg text-[10px] transition-all duration-150 cursor-pointer ${
                  item.isActive
                    ? 'font-bold shadow-xs'
                    : 'opacity-75 hover:opacity-100'
                } ${getItemStyle(item.isActive)}`}
              >
                <IconComp className="w-4 h-4 mb-0.5 flex-shrink-0" />
                <span className="truncate whitespace-nowrap max-w-[62px] text-center leading-tight">
                  {'shortLabel' in item && item.shortLabel ? item.shortLabel : item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
