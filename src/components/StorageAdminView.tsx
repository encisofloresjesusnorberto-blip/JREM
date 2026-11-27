import React, { useState, useMemo } from 'react';
import {
  HardDrive,
  Database,
  Layers,
  TrendingUp,
  AlertTriangle,
  PlusCircle,
  Search,
  Filter,
  Sliders,
  CheckCircle2,
  PieChart,
  Server,
  FileCode,
  ArrowDownUp,
  Flame,
  ArrowLeft,
} from 'lucide-react';
import { Host, EngineType, AmbienteType } from '../types';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { DropdownPill } from './DropdownPill';
import { MobileSubmenuAccordion, MobileSubmenuItem } from './MobileSubmenuAccordion';
import { EngineLogo } from './EngineLogos';

interface StorageAdminViewProps {
  hosts: Host[];
  currentTheme: AppTheme;
  activeAmbiente: AmbienteType;
  searchQuery?: string;
  initialEngine?: string;
  onBackToLanding?: () => void;
  onSelectHost?: (host: Host) => void;
}

interface TablespaceRecord {
  id: string;
  dbName: string;
  tablespaceName: string;
  totalMb: number;
  usedMb: number;
  freeMb: number;
  usedPct: number;
  autoextend: boolean;
  status: 'ONLINE' | 'READ ONLY' | 'OFFLINE';
  datafilesCount: number;
  segmentType: 'DATA' | 'INDEX' | 'UNDO' | 'TEMP' | 'SYSTEM';
  runoutDays: number;
}

interface AsmDiskgroupRecord {
  name: string;
  type: 'NORMAL' | 'HIGH' | 'EXTERN';
  totalGb: number;
  freeGb: number;
  usedGb: number;
  usedPct: number;
  disksCount: number;
  votingFiles: boolean;
}

export const StorageAdminView: React.FC<StorageAdminViewProps> = ({
  hosts,
  currentTheme,
  activeAmbiente,
  searchQuery = '',
  initialEngine = 'TODOS',
  onBackToLanding,
  onSelectHost,
}) => {
  const t = getThemeClasses(currentTheme);
  const [activeTab, setActiveTab] = useState<'TABLESPACES' | 'ASM' | 'FILESYSTEMS'>('TABLESPACES');
  const [selectedEngine, setSelectedEngine] = useState<string>(initialEngine);
  const [activeResizeModal, setActiveResizeModal] = useState<TablespaceRecord | null>(null);
  const [resizeAdditionMb, setResizeAdditionMb] = useState<number>(10240); // 10 GB default
  const [generatedDdl, setGeneratedDdl] = useState<string>('');

  // Engine filter luminosity effect per theme (glow ONLY when selected or hovered)
  const getEngineFilterStyle = (isSelected: boolean) => {
    if (!isSelected) {
      switch (currentTheme) {
        case 'black':
          return 'bg-[#0d0d0f] border border-[#222226] text-[#94a3b8] hover:text-[#f8fafc] hover:border-[#52525b]';
        case 'ice':
          return 'bg-[#081326]/80 border border-[#132a47] text-[#94a3b8] hover:text-white hover:border-[#00f0ff]/60 hover:shadow-[0_0_8px_rgba(0,240,255,0.25)]';
        case 'bizarro':
          return 'bg-[#141822]/80 border border-[#2a313d] text-[#94a3b8] hover:text-white hover:border-[#cbd5e1]/60 hover:shadow-[0_0_8px_rgba(203,213,225,0.2)]';
        case 'verde':
          return 'bg-white border border-[#bbf7d0] text-[#064e3b] hover:bg-[#dcfce7] hover:border-[#065f46] font-semibold';
        case 'azul':
          return 'bg-[#042048]/60 border border-[#0d3670] text-cyan-200 hover:border-[#38bdf8] hover:shadow-[0_0_10px_rgba(56,189,248,0.35)]';
        case 'obscuro':
          return 'bg-[#141c28] border border-[#2a3648] text-[#94a3b8] hover:text-white hover:border-[#34d399] hover:shadow-[0_0_10px_rgba(52,211,153,0.35)]';
        case 'claro':
          return 'bg-white border border-[#cbd5e1] text-slate-800 hover:border-[#002661] font-semibold';
        case 'grafito':
          return 'bg-[#202329] border border-[#353a43] text-[#bcc2cc] hover:text-white hover:border-[#e8940c] hover:shadow-[0_0_10px_rgba(232,148,12,0.35)]';
        case 'arena':
          return 'bg-[#fcf8f0] border border-[#cbbe9e] text-[#3a2f22] hover:border-[#b46d0a] font-semibold';
        case 'fuego':
          return 'bg-[#21242c] border border-[#c2410c]/55 text-[#fefce8]/80 hover:text-[#facc15] hover:border-[#facc15] font-semibold';
        default:
          return 'bg-white border border-slate-300 text-slate-800 font-semibold';
      }
    }

    switch (currentTheme) {
      case 'black':
        return 'bg-[#18181b] text-[#f8fafc] border border-[#3f3f46] shadow-xs font-bold';
      case 'ice':
        return 'bg-[#0284c7] text-white border border-[#00f0ff]/60 shadow-[0_0_12px_rgba(0,240,255,0.45)] font-bold';
      case 'bizarro':
        return 'bg-[#334155] text-white border border-[#cbd5e1]/50 shadow-[0_0_10px_rgba(203,213,225,0.3)] font-bold';
      case 'verde':
        return 'bg-[#065f46] text-white border border-[#065f46] shadow-xs font-bold';
      case 'azul':
        return 'bg-[#0284c7] text-white border border-[#38bdf8] shadow-[0_0_12px_rgba(56,189,248,0.45)] font-bold';
      case 'obscuro':
        return 'bg-[#0e7440] text-white border border-[#34d399] shadow-[0_0_12px_rgba(52,211,153,0.45)] font-bold';
      case 'claro':
        return 'bg-[#002661] text-white border border-[#002661] font-bold';
      case 'grafito':
        return 'bg-[#e8940c] text-slate-950 border border-[#e8940c] shadow-[0_0_12px_rgba(232,148,12,0.45)] font-bold';
      case 'arena':
        return 'bg-[#b46d0a] text-white border border-[#b46d0a] shadow-[0_0_12px_rgba(180,109,10,0.35)] font-bold';
      case 'fuego':
        return 'bg-[#facc15] text-[#16181d] border border-[#facc15] shadow-[0_0_12px_rgba(250,204,21,0.35)] font-bold';
      default:
        return 'bg-slate-900 text-white font-bold';
    }
  };

  // Primary action button style per theme (glow ONLY on hover or active)
  const getSearchButtonStyle = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#18181b] hover:bg-[#27272a] text-[#e2e8f0] font-bold border border-[#3f3f46] hover:border-[#71717a] hover:shadow-[0_0_8px_rgba(203,213,225,0.15)] active:scale-98';
      case 'ice':
        return 'bg-[#0284c7] hover:bg-[#0369a1] text-white border border-[#00f0ff]/50 hover:shadow-[0_0_12px_rgba(0,240,255,0.45)] active:scale-98';
      case 'bizarro':
        return 'bg-[#334155] hover:bg-[#475569] text-white border border-[#cbd5e1]/40 hover:shadow-[0_0_10px_rgba(203,213,225,0.25)] active:scale-98';
      case 'verde':
        return 'bg-[#065f46] hover:bg-[#047857] text-white font-bold border border-[#065f46] shadow-xs active:scale-[0.98]';
      case 'azul':
        return 'bg-[#0284c7] hover:bg-[#0369a1] text-white border border-[#0284c7] hover:border-[#38bdf8] hover:shadow-[0_0_12px_rgba(56,189,248,0.45)] active:shadow-[0_0_14px_rgba(56,189,248,0.6)]';
      case 'obscuro':
        return 'bg-[#0e7440] hover:bg-[#15803d] text-white border border-[#0e7440] hover:border-[#34d399] hover:shadow-[0_0_12px_rgba(52,211,153,0.45)] active:shadow-[0_0_14px_rgba(52,211,153,0.6)]';
      case 'claro':
        return 'bg-[#002661] hover:bg-[#001c47] text-white border border-[#002661] hover:border-[#002661] hover:shadow-[0_0_10px_rgba(0,38,97,0.3)] active:scale-[0.98]';
      case 'grafito':
        return 'bg-[#e8940c] hover:bg-[#c77a06] text-slate-950 font-bold border border-[#e8940c] hover:border-[#f59e0b] hover:shadow-[0_0_12px_rgba(232,148,12,0.45)] active:shadow-[0_0_14px_rgba(232,148,12,0.6)]';
      case 'arena':
        return 'bg-[#b46d0a] hover:bg-[#925407] text-white font-bold border border-[#b46d0a] hover:border-[#d97706] hover:shadow-[0_0_12px_rgba(180,109,10,0.35)] active:shadow-[0_0_14px_rgba(180,109,10,0.5)]';
      case 'fuego':
        return 'bg-[#facc15] hover:bg-[#facc15]/90 text-[#16181d] font-bold border border-[#facc15] hover:shadow-[0_0_12px_rgba(250,204,21,0.4)] active:scale-[0.98]';
      default:
        return 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-900';
    }
  };

  // Tab button style per theme (glow ONLY when active or on hover)
  const getTabButtonStyle = (isActive: boolean) => {
    if (!isActive) {
      switch (currentTheme) {
        case 'black':
          return 'bg-[#0d0d0f] hover:bg-[#141416] text-[#94a3b8] hover:text-[#f8fafc] border border-[#222226] hover:border-[#52525b]';
        case 'ice':
          return 'bg-[#081326]/80 hover:bg-[#0c1f3d] text-[#94a3b8] hover:text-white border border-[#132a47] hover:border-[#00f0ff]/50';
        case 'bizarro':
          return 'bg-[#141822]/80 hover:bg-[#1e2533] text-[#94a3b8] hover:text-white border border-[#2a313d] hover:border-[#cbd5e1]/40';
        case 'verde':
          return 'bg-white hover:bg-[#dcfce7] text-[#064e3b] border border-[#bbf7d0] hover:border-[#065f46] font-semibold';
        case 'azul':
          return 'bg-[#042048]/60 hover:bg-[#072c63] text-cyan-200 border border-[#0d3670] hover:border-[#38bdf8] hover:shadow-[0_0_10px_rgba(56,189,248,0.35)]';
        case 'obscuro':
          return 'bg-[#141c28] hover:bg-[#1a2332] text-[#94a3b8] hover:text-white border border-[#2a3648] hover:border-[#34d399] hover:shadow-[0_0_10px_rgba(52,211,153,0.35)]';
        case 'claro':
          return 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 hover:border-[#002661] font-semibold';
        case 'grafito':
          return 'bg-[#202329] hover:bg-[#282c34] text-[#bcc2cc] hover:text-white border border-[#353a43] hover:border-[#e8940c] hover:shadow-[0_0_10px_rgba(232,148,12,0.35)]';
        case 'arena':
          return 'bg-[#fcf8f0] hover:bg-[#f5efe4] text-[#3a2f22] border border-[#cbbe9e] hover:border-[#b46d0a] font-semibold';
        case 'fuego':
          return 'bg-[#21242c] hover:bg-[#2f1f18] text-[#fefce8]/80 hover:text-[#facc15] border border-[#c2410c]/55 hover:border-[#facc15] font-semibold';
        default:
          return 'bg-white hover:bg-slate-100 text-black border border-slate-300';
      }
    }

    switch (currentTheme) {
      case 'black':
        return 'bg-[#18181b] text-[#f8fafc] border border-[#3f3f46] shadow-xs font-bold';
      case 'ice':
        return 'bg-[#0284c7] text-white border border-[#00f0ff]/60 shadow-[0_0_12px_rgba(0,240,255,0.45)] font-bold';
      case 'bizarro':
        return 'bg-[#334155] text-white border border-[#cbd5e1]/50 shadow-[0_0_10px_rgba(203,213,225,0.3)] font-bold';
      case 'verde':
        return 'bg-[#065f46] text-white border border-[#065f46] shadow-xs font-bold';
      case 'azul':
        return 'bg-[#0284c7] text-white border border-[#38bdf8] shadow-[0_0_12px_rgba(56,189,248,0.45)] font-bold';
      case 'obscuro':
        return 'bg-[#0e7440] text-white border border-[#34d399] shadow-[0_0_12px_rgba(52,211,153,0.45)] font-bold';
      case 'claro':
        return 'bg-[#002661] text-white border border-[#002661] font-bold';
      case 'grafito':
        return 'bg-[#e8940c] text-slate-950 border border-[#e8940c] shadow-[0_0_12px_rgba(232,148,12,0.45)] font-bold';
      case 'arena':
        return 'bg-[#b46d0a] text-white border border-[#b46d0a] shadow-[0_0_12px_rgba(180,109,10,0.35)] font-bold';
      case 'fuego':
        return 'bg-[#facc15] text-[#16181d] border border-[#facc15] shadow-[0_0_12px_rgba(250,204,21,0.35)] font-bold';
      default:
        return 'bg-slate-900 text-white font-bold';
    }
  };

  const getGlowCardStyle = () => {
    switch (currentTheme) {
      case 'black':
        return 'border-[#222226] hover:border-[#52525b] hover:shadow-[0_0_8px_rgba(203,213,225,0.15)]';
      case 'ice':
        return 'border-[#132a47] hover:border-[#00f0ff]/60 hover:shadow-[0_0_12px_rgba(0,240,255,0.35)]';
      case 'bizarro':
        return 'border-[#2a313d] hover:border-[#cbd5e1]/60 hover:shadow-[0_0_10px_rgba(203,213,225,0.25)]';
      case 'verde':
        return 'border-[#bbf7d0] hover:border-[#065f46] hover:shadow-xs';
      case 'azul':
        return 'border-[#0b2a59] hover:border-[#38bdf8] hover:shadow-[0_0_12px_rgba(56,189,248,0.35)]';
      case 'obscuro':
        return 'border-[#1e293b] hover:border-[#34d399] hover:shadow-[0_0_12px_rgba(52,211,153,0.35)]';
      case 'claro':
        return 'border-slate-200 hover:border-[#002661] hover:shadow-[0_0_10px_rgba(0,38,97,0.2)]';
      case 'grafito':
        return 'border-[#353a43] hover:border-[#e8940c] hover:shadow-[0_0_12px_rgba(232,148,12,0.35)]';
      case 'arena':
        return 'border-[#cbbe9e] hover:border-[#b46d0a] hover:shadow-[0_0_12px_rgba(180,109,10,0.3)]';
      case 'fuego':
        return 'border-[#c2410c]/45 hover:border-[#facc15] hover:shadow-[0_0_12px_rgba(250,204,21,0.3)]';
      default:
        return 'border-slate-200 hover:border-slate-400';
    }
  };

  // Mocked rich tablespace inventory generated dynamically based on catalog hosts
  const tablespaces: TablespaceRecord[] = useMemo(() => {
    const list: TablespaceRecord[] = [];
    hosts.forEach((h, hIdx) => {
      // Create representative tablespaces for each DB
      const dbBaseMb = 150000 + (hIdx * 25000);
      list.push(
        {
          id: `ts-${h.id}-users`,
          dbName: h.db,
          tablespaceName: 'USERS_DATA_01',
          totalMb: dbBaseMb,
          usedMb: Math.round(dbBaseMb * (0.65 + ((hIdx % 4) * 0.08))),
          freeMb: Math.round(dbBaseMb * (1 - (0.65 + ((hIdx % 4) * 0.08)))),
          usedPct: Math.min(96, Math.round((0.65 + ((hIdx % 4) * 0.08)) * 100)),
          autoextend: true,
          status: 'ONLINE',
          datafilesCount: 4,
          segmentType: 'DATA',
          runoutDays: 45 - (hIdx % 5) * 5,
        },
        {
          id: `ts-${h.id}-idx`,
          dbName: h.db,
          tablespaceName: 'INDX_LARGE_01',
          totalMb: Math.round(dbBaseMb * 0.5),
          usedMb: Math.round(dbBaseMb * 0.5 * 0.72),
          freeMb: Math.round(dbBaseMb * 0.5 * 0.28),
          usedPct: 72,
          autoextend: true,
          status: 'ONLINE',
          datafilesCount: 2,
          segmentType: 'INDEX',
          runoutDays: 120,
        },
        {
          id: `ts-${h.id}-undo`,
          dbName: h.db,
          tablespaceName: 'UNDOTBS1',
          totalMb: 32768,
          usedMb: 14200,
          freeMb: 18568,
          usedPct: 43,
          autoextend: false,
          status: 'ONLINE',
          datafilesCount: 1,
          segmentType: 'UNDO',
          runoutDays: 365,
        },
        {
          id: `ts-${h.id}-sys`,
          dbName: h.db,
          tablespaceName: 'SYSTEM',
          totalMb: 20480,
          usedMb: 16800,
          freeMb: 3680,
          usedPct: 82,
          autoextend: true,
          status: 'ONLINE',
          datafilesCount: 1,
          segmentType: 'SYSTEM',
          runoutDays: 200,
        }
      );
    });
    return list;
  }, [hosts]);

  const asmDiskgroups: AsmDiskgroupRecord[] = [
    { name: '+DATA_DG01', type: 'NORMAL', totalGb: 4800, usedGb: 3450, freeGb: 1350, usedPct: 72, disksCount: 16, votingFiles: false },
    { name: '+RECO_DG01', type: 'NORMAL', totalGb: 2400, usedGb: 1180, freeGb: 1220, usedPct: 49, disksCount: 8, votingFiles: false },
    { name: '+CRS_VOTE', type: 'HIGH', totalGb: 120, usedGb: 18, freeGb: 102, usedPct: 15, disksCount: 5, votingFiles: true },
    { name: '+ARCH_DG01', type: 'EXTERN', totalGb: 1600, usedGb: 980, freeGb: 620, usedPct: 61, disksCount: 4, votingFiles: false },
  ];

  const filteredTablespaces = useMemo(() => {
    return tablespaces.filter((ts) => {
      const matchDb = hosts.find((h) => h.db === ts.dbName);
      if (selectedEngine !== 'TODOS' && matchDb && matchDb.motor !== selectedEngine) return false;
      if (activeAmbiente !== 'GENERAL' && matchDb && matchDb.ambiente !== activeAmbiente) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ts.dbName.toLowerCase().includes(q) ||
          ts.tablespaceName.toLowerCase().includes(q) ||
          ts.segmentType.toLowerCase().includes(q) ||
          (matchDb && matchDb.ip.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [tablespaces, selectedEngine, activeAmbiente, searchQuery, hosts]);

  const stats = useMemo(() => {
    const totalMb = filteredTablespaces.reduce((acc, ts) => acc + ts.totalMb, 0);
    const usedMb = filteredTablespaces.reduce((acc, ts) => acc + ts.usedMb, 0);
    const freeMb = totalMb - usedMb;
    const criticalCount = filteredTablespaces.filter((ts) => ts.usedPct >= 85).length;
    return {
      totalGb: Math.round(totalMb / 1024),
      usedGb: Math.round(usedMb / 1024),
      freeGb: Math.round(freeMb / 1024),
      usedPct: totalMb > 0 ? Math.round((usedMb / totalMb) * 100) : 0,
      criticalCount,
    };
  }, [filteredTablespaces]);

  const handleOpenResizeModal = (ts: TablespaceRecord) => {
    setActiveResizeModal(ts);
    setResizeAdditionMb(10240);
    generateScript(ts, 10240);
  };

  const generateScript = (ts: TablespaceRecord, addMb: number) => {
    const newTotalMb = ts.totalMb + addMb;
    const script = `-- Generación automática DDL para ${ts.dbName} (${ts.tablespaceName})
-- Espacio actual: ${(ts.totalMb / 1024).toFixed(1)} GB -> Nuevo tamaño: ${(newTotalMb / 1024).toFixed(1)} GB
ALTER TABLESPACE ${ts.tablespaceName} 
ADD DATAFILE '+DATA_DG01' 
SIZE ${Math.round(addMb / 1024)}G 
AUTOEXTEND ON NEXT 512M MAXSIZE UNLIMITED;

-- Verificación de diccionario de datos posterior:
SELECT TABLESPACE_NAME, BYTES/1024/1024/1024 AS GB_ALLOCATED, AUTOEXTENSIBLE 
FROM DBA_DATA_FILES 
WHERE TABLESPACE_NAME = '${ts.tablespaceName}';`;
    setGeneratedDdl(script);
  };

  return (
    <div className={`flex-1 flex flex-col ${t.pageBg} ${t.pageText} min-h-0 overflow-y-auto font-sans select-none scrollbar-thin`}>
      <div className="p-4 space-y-4 flex-1">
        {/* Controls Toolbar: Engine Selector and Storage Tabs */}
        <div className={`${t.cardBg} rounded-xl p-3 border ${t.tableBorder} flex flex-wrap items-center justify-between gap-3 shadow-xs`}>
          {/* Mobile Dynamic Retractable Accordion Submenu */}
          <div className="flex md:hidden items-center gap-2 w-full">
            {onBackToLanding && (
              <button
                onClick={onBackToLanding}
                className={`h-8 px-2.5 rounded-md text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 ${
                  currentTheme === 'fuego'
                    ? 'bg-[#facc15] text-[#16181d] border border-[#facc15]'
                    : `${t.cardInnerBg} border ${t.tableBorder} ${t.pageText}`
                } hover:opacity-85 transition-opacity`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver</span>
              </button>
            )}

            <div className="flex-1 min-w-0">
              <MobileSubmenuAccordion
                items={[
                  {
                    id: 'motor',
                    label: 'Motor',
                    shortLabel: 'Motor',
                    value: selectedEngine,
                    displayValue: selectedEngine,
                    options: [
                      { id: 'TODOS', label: 'Todos' },
                      { id: 'ORACLE', label: 'Oracle' },
                      { id: 'POSTGRESQL', label: 'PostgreSQL' },
                      { id: 'MYSQL', label: 'MySQL' },
                      { id: 'MARIADB', label: 'MariaDB' },
                      { id: 'SQL SERVER', label: 'SQL Server' },
                      { id: 'MONGODB', label: 'MongoDB' },
                    ],
                    onSelect: (eng) => setSelectedEngine(eng),
                  },
                  {
                    id: 'seccion',
                    label: 'Sección',
                    shortLabel: 'Secc',
                    value: activeTab,
                    displayValue: activeTab === 'TABLESPACES' ? 'Tablespaces' : 'ASM',
                    options: [
                      { id: 'TABLESPACES', label: `Tablespaces (${filteredTablespaces.length})` },
                      { id: 'ASM', label: `ASM (${asmDiskgroups.length})` },
                    ],
                    onSelect: (tab) => setActiveTab(tab as any),
                  },
                ]}
                theme={currentTheme}
                title="Storage"
              />
            </div>
          </div>

          {/* Desktop Engine Selector with Theme Luminosity Effect */}
          <div className="hidden md:flex items-center gap-1.5 overflow-x-auto py-0.5">
            {onBackToLanding && (
              <button
                onClick={onBackToLanding}
                className={`h-8 px-2.5 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer ${t.cardInnerBg} border ${t.tableBorder} ${t.pageText} hover:opacity-85 transition-opacity mr-1`}
                title="Volver a la selección de motores de Storage"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Motores</span>
              </button>
            )}
            {['TODOS', 'ORACLE', 'POSTGRESQL', 'MYSQL', 'MARIADB', 'SQL SERVER', 'MONGODB'].map((eng) => (
              <button
                key={eng}
                onClick={() => setSelectedEngine(eng)}
                className={`h-8 px-2.5 rounded-md text-[11px] font-mono transition-all cursor-pointer flex items-center ${getEngineFilterStyle(
                  selectedEngine === eng
                )}`}
              >
                {eng}
              </button>
            ))}
          </div>

          {/* Desktop Tab Controls */}
          <div className="hidden md:flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('TABLESPACES')}
              className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${getTabButtonStyle(
                activeTab === 'TABLESPACES'
              )}`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Tablespaces ({filteredTablespaces.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('ASM')}
              className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${getTabButtonStyle(
                activeTab === 'ASM'
              )}`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>ASM Diskgroups ({asmDiskgroups.length})</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Tablespaces */}
        {activeTab === 'TABLESPACES' && (
          <div className="space-y-4">

            {/* Tablespace Table */}
            <div className={`${t.cardBg} rounded-xl border ${t.tableBorder} overflow-hidden shadow-xs`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono border-collapse">
                  <thead>
                    <tr className={`${t.tableHeaderBg}`}>
                      <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Base de Datos</th>
                      <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Nombre Tablespace</th>
                      <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Tipo</th>
                      <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Capacidad / Uso</th>
                      <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Uso %</th>
                      <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Autoextend</th>
                      <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Run-Out Est.</th>
                      <th className={`py-2.5 px-3 font-bold text-right ${t.tableHeaderText}`}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.tableDivider}`}>
                    {filteredTablespaces.map((ts, idx) => {
                      const isAlert = ts.usedPct >= 85;
                      const isWarn = ts.usedPct >= 75 && ts.usedPct < 85;
                      return (
                        <tr
                          key={ts.id}
                          className={`${idx % 2 === 0 ? t.tableRowEven : t.tableRowOdd} ${t.tableRowHover} transition-colors`}
                        >
                          <td className="py-2.5 px-3">
                            <span className={`font-bold ${t.tableRowText}`}>{ts.dbName}</span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`font-black block ${t.tableRowText}`}>{ts.tablespaceName}</span>
                            <span className={`text-[11px] font-semibold block ${t.cardSubtext}`}>{ts.datafilesCount} datafile(s)</span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder}`}>
                              {ts.segmentType}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="space-y-1 min-w-[140px]">
                              <div className={`flex justify-between text-[11px] font-bold ${t.tableRowText}`}>
                                <span>{(ts.usedMb / 1024).toFixed(1)} GB</span>
                                <span>de {(ts.totalMb / 1024).toFixed(1)} GB</span>
                              </div>
                              <div className={`w-full ${t.cardInnerBg} border ${t.tableBorder} h-2 rounded-full overflow-hidden`}>
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${ts.usedPct}%`,
                                    backgroundColor: isAlert ? '#dc2626' : isWarn ? '#f59e0b' : '#15803d',
                                  }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                isAlert
                                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                                  : isWarn
                                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                              }`}
                            >
                              {ts.usedPct}%
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            {ts.autoextend ? (
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>ON</span>
                              </span>
                            ) : (
                              <span className="text-amber-600 dark:text-amber-400 font-bold">OFF (Fijo)</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`font-bold ${ts.runoutDays < 30 ? 'text-rose-600 dark:text-rose-400' : t.tableRowText}`}>
                              ~{ts.runoutDays} días
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              onClick={() => handleOpenResizeModal(ts)}
                              className={`h-7 px-2.5 rounded-md text-xs font-mono font-bold ${getSearchButtonStyle()} flex items-center justify-center gap-1 ml-auto cursor-pointer`}
                              title="Generar DDL de Ampliación de Tablespace"
                            >
                              <PlusCircle className="w-3 h-3" />
                              <span>Ampliación</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: ASM Diskgroups */}
        {activeTab === 'ASM' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {asmDiskgroups.map((dg) => (
              <div
                key={dg.name}
                className={`${t.cardBg} rounded-xl p-4 border transition-all ${getGlowCardStyle()} space-y-3`}
              >
                <div className={`flex items-center justify-between border-b ${t.tableBorder} pb-2`}>
                  <div className="flex items-center gap-2">
                    <HardDrive className={`w-4 h-4 ${t.badgeOk}`} />
                    <span className={`font-black text-sm ${t.pageText}`}>{dg.name}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder}`}>
                    Redundancia {dg.type}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                  <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                    <span className={`text-[10px] font-semibold block ${t.cardSubtext}`}>TOTAL</span>
                    <strong className={`text-sm ${t.pageText}`}>{dg.totalGb} GB</strong>
                  </div>
                  <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                    <span className={`text-[10px] font-semibold block ${t.cardSubtext}`}>USADO</span>
                    <strong className={`text-sm ${t.badgeOk}`}>{dg.usedGb} GB</strong>
                  </div>
                  <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                    <span className={`text-[10px] font-semibold block ${t.cardSubtext}`}>LIBRE</span>
                    <strong className={`text-sm ${t.badgeOk}`}>{dg.freeGb} GB</strong>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className={`flex justify-between text-xs font-mono ${t.pageText}`}>
                    <span className="font-semibold">Ocupación de Disco</span>
                    <strong className="font-bold">{dg.usedPct}%</strong>
                  </div>
                  <div className={`w-full ${t.cardInnerBg} border ${t.tableBorder} h-2 rounded-full overflow-hidden`}>
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${dg.usedPct}%`,
                        backgroundColor: dg.usedPct >= 80 ? '#f59e0b' : '#15803d',
                      }}
                    />
                  </div>
                </div>

                <div className={`flex items-center justify-between text-[11px] font-mono font-semibold pt-1 ${t.cardSubtext}`}>
                  <span>{dg.disksCount} discos físicos LUN asignados</span>
                  {dg.votingFiles && <span className="text-amber-500 font-bold">CRS Voting Disks Activos</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal: Resize / Add Datafile DDL */}
        {activeResizeModal && (
          <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} shadow-2xl space-y-3`}>
            <div className={`flex items-center justify-between border-b ${t.tableBorder} pb-2.5`}>
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-sm">
                  Generador DDL de Ampliación: {activeResizeModal.dbName} › {activeResizeModal.tablespaceName}
                </h3>
              </div>
              <button
                onClick={() => setActiveResizeModal(null)}
                className="text-xs font-bold opacity-75 hover:opacity-100 cursor-pointer"
              >
                ✕ Cerrar
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-mono">Agregar Capacidad:</span>
              {[5120, 10240, 20480, 51200].map((mb) => (
                <button
                  key={mb}
                  onClick={() => {
                    setResizeAdditionMb(mb);
                    generateScript(activeResizeModal, mb);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-bold cursor-pointer ${
                    resizeAdditionMb === mb ? `${t.btnPrimary} text-white` : `${t.cardInnerBg} border ${t.tableBorder}`
                  }`}
                >
                  +{mb / 1024} GB
                </button>
              ))}
            </div>

            <pre className={`${t.cardInnerBg} p-3 rounded-lg font-mono text-xs overflow-x-auto border ${t.tableBorder} text-emerald-300`}>
              {generatedDdl}
            </pre>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generatedDdl);
                  alert('Script SQL copiado al portapapeles.');
                }}
                className={`px-3 py-1.5 rounded text-xs font-bold ${t.btnSecondary} cursor-pointer`}
              >
                Copiar DDL
              </button>
              <button
                onClick={() => {
                  alert(`DDL ejecutado exitosamente en ${activeResizeModal.dbName}. Tablespace ampliado.`);
                  setActiveResizeModal(null);
                }}
                className={`px-3 py-1.5 rounded text-xs font-bold ${t.btnPrimary} cursor-pointer`}
              >
                Ejecutar Ampliación Inmediata
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
