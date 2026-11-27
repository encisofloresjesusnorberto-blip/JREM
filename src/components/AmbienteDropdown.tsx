import React, { useState, useRef, useEffect } from 'react';
import { AmbienteType } from '../types';
import { AppTheme } from '../utils/themeConfig';
import {
  ChevronDown,
  Server,
  Layers,
  Check,
} from 'lucide-react';

// Custom icons requested by the user:
// 1. PROD: Cluster de 3 nodos (3 connected nodes / servers)
export const ProdClusterIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Top center node */}
    <circle cx="12" cy="5" r="3" fill="currentColor" fillOpacity="0.2" />
    {/* Bottom left node */}
    <circle cx="5" cy="18" r="3" fill="currentColor" fillOpacity="0.2" />
    {/* Bottom right node */}
    <circle cx="19" cy="18" r="3" fill="currentColor" fillOpacity="0.2" />
    {/* Cluster interconnection lines */}
    <line x1="12" y1="8" x2="6.8" y2="15.5" strokeWidth="1.75" />
    <line x1="12" y1="8" x2="17.2" y2="15.5" strokeWidth="1.75" />
    <line x1="8" y1="18" x2="16" y2="18" strokeWidth="1.75" />
  </svg>
);

// 2. QA: Martillo (Hammer)
export const QaHammerIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Cabeza del martillo */}
    <path d="M15 3l4 4-2.5 2.5L14 7l-7.5 7.5a2 2 0 0 1-2.8 0l-.7-.7a2 2 0 0 1 0-2.8L10.5 3.5 13 6l2-3z" />
    {/* Mango */}
    <path d="M6.5 14.5L2 19a1.5 1.5 0 0 0 2 2l4.5-4.5" />
    {/* Cabeza metálica */}
    <rect x="14" y="2" width="6" height="4" rx="1" transform="rotate(45 17 4)" fill="currentColor" fillOpacity="0.25" />
  </svg>
);

// 3. DESARROLLO (DEV): Pico de minero / herramienta (Pickaxe)
export const DevPickaxeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Mango de madera inclinado */}
    <path d="M14.5 9.5L4 20" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M3 21l2-2" strokeWidth="2.5" />
    {/* Cabeza curvada del pico */}
    <path d="M7 6.5C9.5 4 14.5 3 20 4c1 5.5 0 10.5-2.5 13l-3-3" strokeWidth="2" fill="currentColor" fillOpacity="0.2" />
    <circle cx="14" cy="10" r="1.25" fill="currentColor" />
  </svg>
);

// 4. RÉPLICAS: 2 BDs sincronizadas (Two databases with sync arrow)
export const ReplicasDbIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* BD Primaria (Izquierda) */}
    <ellipse cx="7" cy="5" rx="4.5" ry="2" fill="currentColor" fillOpacity="0.2" />
    <path d="M2.5 5v5c0 1.1 2 2 4.5 2s4.5-.9 4.5-2V5" />
    <path d="M2.5 10v5c0 1.1 2 2 4.5 2s4.5-.9 4.5-2v-5" />

    {/* BD Réplica (Derecha) */}
    <ellipse cx="17" cy="9" rx="4.5" ry="2" fill="currentColor" fillOpacity="0.2" />
    <path d="M12.5 9v5c0 1.1 2 2 4.5 2s4.5-.9 4.5-2V9" />
    <path d="M12.5 14v5c0 1.1 2 2 4.5 2s4.5-.9 4.5-2v-5" />

    {/* Flecha de sincronización / replicación entre ambas */}
    <path d="M9 7.5h3.5m0 0l-1.5-1.5m1.5 1.5l-1.5 1.5" strokeWidth="1.8" />
  </svg>
);

// 5. PRE-PRODUCCIÓN: Escudo con servidor / Stage
export const PreprodStageIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 2l8 4v6c0 5.25-3.5 10-8 11-4.5-1-8-5.75-8-11V6l8-4z" fill="currentColor" fillOpacity="0.15" />
    <rect x="8" y="8" width="8" height="3" rx="0.75" />
    <rect x="8" y="13" width="8" height="3" rx="0.75" />
    <circle cx="10" cy="9.5" r="0.5" fill="currentColor" />
    <circle cx="10" cy="14.5" r="0.5" fill="currentColor" />
  </svg>
);

// 6. GENERAL: Globo / Flota completa (todas las instancias y ambientes)
export const GeneralFleetIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.15" />
    <line x1="2.5" y1="12" x2="21.5" y2="12" />
    <path d="M12 2.5a14 14 0 0 1 0 19" />
    <path d="M12 2.5a14 14 0 0 0 0 19" />
  </svg>
);

export interface AmbienteOption {
  id: AmbienteType;
  label: string;
  sublabel: string;
  badge: string;
  icon: React.FC<{ className?: string }>;
  accentColor: string;
}

export const AMBIENTE_OPTIONS: AmbienteOption[] = [
  {
    id: 'GENERAL',
    label: 'GENERAL',
    sublabel: 'Toda la Flota (Multi-Ambiente)',
    badge: 'ALL',
    icon: GeneralFleetIcon,
    accentColor: '#38bdf8',
  },
  {
    id: 'PROD',
    label: 'PROD',
    sublabel: 'Cluster de 3 Nodos RAC / Alta Disponibilidad',
    badge: 'PROD',
    icon: ProdClusterIcon,
    accentColor: '#22c55e',
  },
  {
    id: 'QA',
    label: 'QA',
    sublabel: 'Ambiente Certificación & Testing de Cargas',
    badge: 'QA',
    icon: QaHammerIcon,
    accentColor: '#eab308',
  },
  {
    id: 'DESARROLLO',
    label: 'DEV',
    sublabel: 'Desarrollo Activo, DDLs y Migraciones',
    badge: 'DEV',
    icon: DevPickaxeIcon,
    accentColor: '#a855f7',
  },
  {
    id: 'RÉPLICAS',
    label: 'RÉPLICAS',
    sublabel: 'Standby / Data Guard / Replicación en Espejo',
    badge: 'REP',
    icon: ReplicasDbIcon,
    accentColor: '#06b6d4',
  },
  {
    id: 'PRE-PRODUCCIÓN',
    label: 'PRE-PROD',
    sublabel: 'Staging Espejo y Verificación Final Pre-Release',
    badge: 'STAGE',
    icon: PreprodStageIcon,
    accentColor: '#f97316',
  },
];

interface AmbienteDropdownProps {
  activeAmbiente: AmbienteType;
  onSelectAmbiente: (ambiente: AmbienteType) => void;
  theme?: AppTheme;
  totalHostsCount?: number;
}

export const AmbienteDropdown: React.FC<AmbienteDropdownProps> = ({
  activeAmbiente,
  onSelectAmbiente,
  theme = 'azul',
  totalHostsCount,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeOption =
    AMBIENTE_OPTIONS.find((opt) => opt.id === activeAmbiente) || AMBIENTE_OPTIONS[0];
  const ActiveIcon = activeOption.icon;

  // Unified color across all icons and badges per theme
  const getUnifiedAccentColor = () => {
    switch (theme) {
      case 'black':
        return '#cbd5e1';
      case 'ice':
        return '#38bdf8';
      case 'bizarro':
        return '#cbd5e1';
      case 'azul':
        return '#38bdf8';
      case 'verde':
        return '#34d399';
      case 'obscuro':
        return '#34d399';
      case 'claro':
        return '#0284c7';
      case 'grafito':
        return '#e8940c';
      case 'arena':
        return '#b45309';
      case 'fuego':
        return '#facc15';
      default:
        return '#38bdf8';
    }
  };

  const unifiedAccent = getUnifiedAccentColor();

  // Neon glow style generators matching theme
  const getButtonNeonStyle = () => {
    switch (theme) {
      case 'black':
        return isOpen
          ? 'border-[#52525b] text-[#f8fafc] bg-[#18181b] shadow-[0_0_10px_rgba(203,213,225,0.15)]'
          : 'border-[#27272a] text-[#cbd5e1] bg-[#0d0d0f] hover:border-[#52525b] hover:text-white hover:bg-[#18181b] hover:shadow-[0_0_8px_rgba(203,213,225,0.1)]';
      case 'ice':
        return isOpen
          ? 'border-cyan-300 text-cyan-100 bg-cyan-950/80 shadow-[0_0_20px_rgba(56,189,248,0.8),inset_0_0_12px_rgba(14,165,233,0.4)]'
          : 'border-cyan-500/40 text-cyan-200 bg-cyan-950/40 hover:border-cyan-300 hover:text-white hover:bg-cyan-900/60 hover:shadow-[0_0_16px_rgba(56,189,248,0.7)]';
      case 'bizarro':
        return isOpen
          ? 'border-slate-400 text-slate-100 bg-slate-800/90 shadow-[0_0_18px_rgba(203,213,225,0.6)]'
          : 'border-slate-600 text-slate-200 bg-slate-900/60 hover:border-slate-400 hover:text-white hover:shadow-[0_0_14px_rgba(203,213,225,0.5)]';
      case 'azul':
        return isOpen
          ? 'border-cyan-400 text-cyan-200 bg-cyan-950/70 shadow-[0_0_18px_rgba(34,211,238,0.7),inset_0_0_10px_rgba(6,182,212,0.35)]'
          : 'border-cyan-500/40 text-cyan-100 bg-cyan-950/40 hover:border-cyan-400 hover:text-white hover:bg-cyan-900/50 hover:shadow-[0_0_16px_rgba(34,211,238,0.65),inset_0_0_8px_rgba(6,182,212,0.25)]';
      case 'verde':
        return isOpen
          ? 'border-emerald-400 text-emerald-200 bg-emerald-950/70 shadow-[0_0_18px_rgba(52,211,153,0.7),inset_0_0_10px_rgba(16,185,129,0.35)]'
          : 'border-emerald-500/40 text-emerald-100 bg-emerald-950/40 hover:border-emerald-400 hover:text-white hover:bg-emerald-900/50 hover:shadow-[0_0_16px_rgba(52,211,153,0.65),inset_0_0_8px_rgba(16,185,129,0.25)]';
      case 'obscuro':
        return isOpen
          ? 'border-emerald-400 text-emerald-300 bg-emerald-950/80 shadow-[0_0_20px_rgba(16,185,129,0.8),inset_0_0_12px_rgba(5,150,105,0.4)]'
          : 'border-slate-700 text-slate-200 bg-slate-900/80 hover:border-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/50 hover:shadow-[0_0_18px_rgba(16,185,129,0.7),inset_0_0_10px_rgba(5,150,105,0.3)]';
      case 'grafito':
        return isOpen
          ? 'border-[#e8940c] text-[#e8940c] bg-[#202329] shadow-[0_0_18px_rgba(232,148,12,0.6)]'
          : 'border-[#353a43] text-[#eef0f4] bg-[#1c2027]/90 hover:border-[#e8940c] hover:text-[#fcd34d] hover:shadow-[0_0_14px_rgba(232,148,12,0.45)]';
      case 'arena':
        return isOpen
          ? 'border-[#b45309] text-[#3a2f22] bg-[#fcf8f0] shadow-md'
          : 'border-[#ddd1bb] text-[#3a2f22] bg-[#fcf8f0]/90 hover:border-[#b45309] hover:bg-[#f5efe4]';
      case 'claro':
        return isOpen
          ? 'border-slate-900 text-slate-950 bg-slate-100 shadow-[0_0_12px_rgba(15,23,42,0.3)]'
          : 'border-slate-300 text-slate-800 bg-white hover:border-slate-900 hover:text-slate-950 hover:shadow-[0_0_14px_rgba(15,23,42,0.25)]';
      case 'fuego':
        return isOpen
          ? 'border-[#facc15] text-[#facc15] bg-[#2f1f18] shadow-[0_0_16px_rgba(250,204,21,0.4)]'
          : 'border-[#c2410c]/60 text-[#fefce8] bg-[#21242c] hover:border-[#facc15] hover:text-[#facc15] hover:shadow-[0_0_12px_rgba(250,204,21,0.3)]';
      default:
        return 'border-cyan-400 text-cyan-200 bg-cyan-950/60 shadow-[0_0_16px_rgba(34,211,238,0.6)]';
    }
  };

  const getMenuContainerStyle = () => {
    switch (theme) {
      case 'black':
        return 'bg-[#0d0d0f]/98 border-[#27272a] shadow-[0_12px_32px_rgba(0,0,0,0.9),0_0_12px_rgba(255,255,255,0.05)] text-[#e2e8f0]';
      case 'ice':
        return 'bg-[#031525]/98 border-cyan-400/60 shadow-[0_12px_32px_rgba(0,0,0,0.85),0_0_24px_rgba(56,189,248,0.45)] text-cyan-100';
      case 'bizarro':
        return 'bg-[#12161f]/98 border-slate-500/50 shadow-[0_12px_32px_rgba(0,0,0,0.85),0_0_20px_rgba(203,213,225,0.3)] text-slate-100';
      case 'azul':
        return 'bg-[#031525]/98 border-cyan-500/50 shadow-[0_12px_32px_rgba(0,0,0,0.8),0_0_24px_rgba(34,211,238,0.4)] text-cyan-100';
      case 'verde':
        return 'bg-[#021f18]/98 border-emerald-500/50 shadow-[0_12px_32px_rgba(0,0,0,0.8),0_0_24px_rgba(52,211,153,0.4)] text-emerald-100';
      case 'obscuro':
        return 'bg-[#050b14]/98 border-emerald-500/40 shadow-[0_12px_36px_rgba(0,0,0,0.9),0_0_28px_rgba(16,185,129,0.5)] text-slate-200';
      case 'grafito':
        return 'bg-[#14161a]/98 border-[#353a43] shadow-[0_12px_32px_rgba(0,0,0,0.85),0_0_20px_rgba(232,148,12,0.25)] text-[#eef0f4]';
      case 'arena':
        return 'bg-[#fcf8f0]/98 border-[#ddd1bb] shadow-[0_12px_32px_rgba(0,0,0,0.15)] text-[#3a2f22]';
      case 'claro':
        return 'bg-white border-slate-300 shadow-[0_12px_32px_rgba(0,0,0,0.15),0_0_16px_rgba(15,23,42,0.15)] text-slate-800';
      case 'fuego':
        return 'bg-[#16181d]/98 border-[#c2410c]/65 shadow-[0_12px_32px_rgba(0,0,0,0.85),0_0_20px_rgba(250,204,21,0.20)] text-[#fefce8]';
      default:
        return 'bg-[#031525]/98 border-cyan-500/50 shadow-2xl text-white';
    }
  };

  const getItemHoverStyle = (isSelected: boolean) => {
    if (isSelected) {
      switch (theme) {
        case 'black':
          return 'bg-[#18181b] text-[#f8fafc] font-bold border-l-3 border-[#71717a] shadow-[inset_0_0_8px_rgba(255,255,255,0.05)]';
        case 'ice':
          return 'bg-cyan-500/25 text-cyan-100 font-bold border-l-3 border-cyan-400 shadow-[inset_0_0_12px_rgba(56,189,248,0.3)]';
        case 'bizarro':
          return 'bg-slate-700/50 text-white font-bold border-l-3 border-slate-300 shadow-[inset_0_0_12px_rgba(203,213,225,0.2)]';
        case 'azul':
          return 'bg-cyan-500/25 text-cyan-100 font-bold border-l-3 border-cyan-400 shadow-[inset_0_0_12px_rgba(6,182,212,0.3)]';
        case 'verde':
          return 'bg-emerald-500/25 text-emerald-100 font-bold border-l-3 border-emerald-400 shadow-[inset_0_0_12px_rgba(16,185,129,0.3)]';
        case 'obscuro':
          return 'bg-emerald-950/70 text-emerald-200 font-bold border-l-3 border-emerald-400 shadow-[inset_0_0_14px_rgba(5,150,105,0.4)]';
        case 'grafito':
          return 'bg-[#e8940c]/20 text-[#fcd34d] font-bold border-l-3 border-[#e8940c] shadow-[inset_0_0_12px_rgba(232,148,12,0.25)]';
        case 'arena':
          return 'bg-[#e8940c]/20 text-[#b45309] font-bold border-l-3 border-[#b45309]';
        case 'claro':
          return 'bg-slate-100 text-slate-950 font-bold border-l-3 border-slate-900';
        case 'fuego':
          return 'bg-[#facc15]/20 text-[#facc15] font-bold border-l-3 border-[#facc15]';
        default:
          return 'bg-cyan-500/20 text-cyan-100 font-bold border-l-3 border-cyan-400';
      }
    }
    switch (theme) {
      case 'black':
        return 'hover:bg-[#141416] hover:text-[#f8fafc] hover:border-l-3 hover:border-[#52525b]';
      case 'ice':
        return 'hover:bg-cyan-500/20 hover:text-white hover:border-l-3 hover:border-cyan-300/70';
      case 'bizarro':
        return 'hover:bg-slate-700/40 hover:text-white hover:border-l-3 hover:border-slate-300/70';
      case 'azul':
        return 'hover:bg-cyan-500/15 hover:text-white hover:border-l-3 hover:border-cyan-400/60 hover:shadow-[0_0_14px_rgba(34,211,238,0.4)]';
      case 'verde':
        return 'hover:bg-emerald-500/15 hover:text-white hover:border-l-3 hover:border-emerald-400/60 hover:shadow-[0_0_14px_rgba(52,211,153,0.4)]';
      case 'obscuro':
        return 'hover:bg-emerald-950/40 hover:text-emerald-200 hover:border-l-3 hover:border-emerald-400/60 hover:shadow-[0_0_16px_rgba(16,185,129,0.5)]';
      case 'grafito':
        return 'hover:bg-white/10 hover:text-white hover:border-l-3 hover:border-[#e8940c]/60';
      case 'arena':
        return 'hover:bg-white/60 hover:text-[#3a2f22] hover:border-l-3 hover:border-[#b45309]/60';
      case 'claro':
        return 'hover:bg-slate-50 hover:text-slate-950 hover:border-l-3 hover:border-slate-500';
      case 'fuego':
        return 'hover:bg-[#2f1f18] hover:text-[#facc15] hover:border-l-3 hover:border-[#c2410c]';
      default:
        return 'hover:bg-cyan-500/15 hover:text-white';
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Trigger Button with Neon Glow */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="true"
        aria-expanded={isOpen}
        title="Cambiar Ambiente de Monitoreo"
        className={`group flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 border cursor-pointer ${getButtonNeonStyle()}`}
      >
        <div className="flex items-center gap-1.5">
          <ActiveIcon className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 drop-shadow-[0_0_6px_rgba(255,255,255,0.4)]" />
          <span className="text-[10.5px] uppercase tracking-wider opacity-80 font-mono">Ambiente:</span>
          <span className="font-extrabold font-mono tracking-wide">{activeOption.label}</span>
        </div>

        {totalHostsCount !== undefined && (
          <span className="text-[10px] font-mono opacity-75 px-1.5 py-0.2 rounded bg-black/20">
            ({totalHostsCount})
          </span>
        )}

        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 opacity-80 ${
            isOpen ? 'rotate-180 text-white' : 'group-hover:translate-y-0.5'
          }`}
        />
      </button>

      {/* Floating Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute right-0 sm:left-0 sm:right-auto mt-2 w-72 sm:w-80 rounded-xl backdrop-blur-md border p-1.5 z-[100] animate-in fade-in zoom-in-95 duration-150 ${getMenuContainerStyle()}`}
          role="menu"
        >
          {/* Header Title inside Dropdown */}
          <div className="px-3 py-1.5 border-b border-white/10 flex items-center justify-between">
            <span className={`text-[10px] font-bold tracking-wider uppercase opacity-75 font-mono ${theme === 'claro' ? 'text-slate-700' : 'text-slate-200'}`}>
              Seleccionar Ambiente
            </span>
            <span className={`text-[9.5px] font-mono opacity-60 ${theme === 'claro' ? 'text-slate-500' : 'text-slate-400'}`}>
              Filtro de Telemetría
            </span>
          </div>

          <div className="py-1 space-y-0.5 max-h-80 overflow-y-auto scrollbar-thin">
            {AMBIENTE_OPTIONS.map((option) => {
              const IconComp = option.icon;
              const isSelected = option.id === activeAmbiente;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    onSelectAmbiente(option.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-xs transition-all duration-150 cursor-pointer border-l-3 border-transparent ${getItemHoverStyle(
                    isSelected
                  )}`}
                  role="menuitem"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Standardized single uniform color for all icons */}
                    <div
                      className="p-1.5 rounded-md flex-shrink-0 flex items-center justify-center bg-black/20 border border-white/10"
                      style={{ color: unifiedAccent }}
                    >
                      <IconComp className="w-4 h-4 drop-shadow-[0_0_6px_currentColor]" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {/* Standardized single font color for labels */}
                        <span className={`font-bold tracking-wide font-mono ${theme === 'claro' ? 'text-slate-900' : 'text-white'}`}>
                          {option.label}
                        </span>
                        {/* Standardized single color for badges */}
                        <span
                          className="text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: `${unifiedAccent}25`,
                            color: unifiedAccent,
                            border: `1px solid ${unifiedAccent}50`,
                          }}
                        >
                          {option.badge}
                        </span>
                      </div>
                      <div className={`text-[10.5px] truncate font-sans ${theme === 'claro' ? 'text-slate-600' : 'text-slate-300 opacity-75'}`}>
                        {option.sublabel}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="w-4 h-4 flex-shrink-0" style={{ color: unifiedAccent }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
