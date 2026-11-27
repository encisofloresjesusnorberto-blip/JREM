import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  Filter,
  ArrowUpRight,
  Terminal,
  AlertTriangle,
  Play,
  RotateCcw,
  Calendar,
  Layers,
  HardDrive,
  FileCheck,
  Zap,
  ArrowLeft,
} from 'lucide-react';
import { Host, EngineType, AmbienteType } from '../types';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { DropdownPill } from './DropdownPill';
import { MobileSubmenuAccordion, MobileSubmenuItem } from './MobileSubmenuAccordion';
import { EngineLogo } from './EngineLogos';

interface UpgradesPatchesViewProps {
  hosts: Host[];
  currentTheme: AppTheme;
  activeAmbiente: AmbienteType;
  searchQuery?: string;
  initialEngine?: string;
  onBackToLanding?: () => void;
  onSelectHost?: (host: Host) => void;
  onOpenWorkspace?: (host: Host) => void;
  onSelectUpgradeHost?: (host: Host) => void;
}

interface PatchRecord {
  id: string;
  dbName: string;
  host: string;
  ip: string;
  motor: EngineType;
  ambiente: AmbienteType;
  currentVersion: string;
  targetVersion: string;
  patchCode: string;
  cveCount: number;
  criticality: 'CRÍTICA' | 'ALTA' | 'MEDIA' | 'AL DÍA';
  status: 'ACTUALIZADO' | 'PENDIENTE' | 'PROGRAMADO' | 'EN_PROCESO';
  scheduledDate?: string;
  downtimeEst: string;
  rollbackReady: boolean;
  notes: string;
}

export const UpgradesPatchesView: React.FC<UpgradesPatchesViewProps> = ({
  hosts,
  currentTheme,
  activeAmbiente,
  searchQuery = '',
  initialEngine = 'TODOS',
  onBackToLanding,
  onSelectHost,
  onOpenWorkspace,
  onSelectUpgradeHost,
}) => {
  const t = getThemeClasses(currentTheme);
  const [selectedEngine, setSelectedEngine] = useState<string>(initialEngine);
  const [statusFilter, setStatusFilter] = useState<string>('TODOS');
  const [activePrecheckHost, setActivePrecheckHost] = useState<PatchRecord | null>(null);
  const [isPrechecking, setIsPrechecking] = useState<boolean>(false);
  const [precheckLogs, setPrecheckLogs] = useState<string[]>([]);
  const [precheckSuccess, setPrecheckSuccess] = useState<boolean | null>(null);

  // Glow classes per theme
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
        return 'border-[#0b2a59] hover:border-[#0284c7] hover:shadow-[0_0_12px_rgba(2,132,199,0.35)]';
      case 'obscuro':
        return 'border-[#2a3648] hover:border-[#34d399] hover:shadow-[0_0_12px_rgba(52,211,153,0.35)]';
      case 'claro':
        return 'border-[#d6deea] hover:border-[#002661] hover:shadow-[0_0_10px_rgba(0,38,97,0.25)]';
      case 'grafito':
        return 'border-[#353a43] hover:border-[#e8940c] hover:shadow-[0_0_12px_rgba(232,148,12,0.35)]';
      case 'arena':
        return 'border-[#cbbe9e] hover:border-[#b46d0a] hover:shadow-[0_0_12px_rgba(180,109,10,0.3)]';
      case 'fuego':
        return 'border-[#c2410c]/45 hover:border-[#facc15] hover:shadow-[0_0_12px_rgba(250,204,21,0.3)]';
      default:
        return 'border-slate-200 hover:border-[#0284c7]';
    }
  };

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

  // Status filter button style per theme (glow ONLY when selected)
  const getStatusFilterStyle = (isSelected: boolean) => {
    if (!isSelected) {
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
          return 'bg-[#042048]/60 border border-[#0d3670] text-slate-300 hover:text-white hover:border-[#38bdf8]';
        case 'obscuro':
          return 'bg-[#141c28] border border-[#2a3648] text-slate-300 hover:text-white hover:border-[#34d399]';
        case 'claro':
          return 'bg-white border border-slate-300 text-slate-800 hover:border-[#002661] font-semibold';
        case 'grafito':
          return 'bg-[#202329] border border-[#353a43] text-slate-300 hover:text-white hover:border-[#e8940c]';
        case 'arena':
          return 'bg-[#fcf8f0] border border-[#cbbe9e] text-[#3a2f22] hover:border-[#b46d0a] font-semibold';
        case 'fuego':
          return 'bg-[#21242c] hover:bg-[#2f1f18] border border-[#c2410c]/55 text-[#fefce8]/80 hover:text-[#facc15] hover:border-[#facc15] font-semibold';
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
        return 'bg-[#0284c7] text-white border border-[#38bdf8] shadow-[0_0_10px_rgba(56,189,248,0.4)] font-bold';
      case 'obscuro':
        return 'bg-[#0e7440] text-white border border-[#34d399] shadow-[0_0_10px_rgba(52,211,153,0.4)] font-bold';
      case 'claro':
        return 'bg-[#002661] text-white border border-[#002661] font-bold';
      case 'grafito':
        return 'bg-[#e8940c] text-slate-950 border border-[#e8940c] shadow-[0_0_10px_rgba(232,148,12,0.4)] font-bold';
      case 'arena':
        return 'bg-[#b46d0a] text-white border border-[#b46d0a] shadow-[0_0_10px_rgba(180,109,10,0.35)] font-bold';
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

  // Secondary action button style for row actions (glow ONLY on hover or active)
  const getSecondaryButtonStyle = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#0d0d0f] hover:bg-[#18181b] text-[#cbd5e1] hover:text-[#f8fafc] border border-[#222226] hover:border-[#3f3f46]';
      case 'ice':
        return 'bg-[#081326]/80 hover:bg-[#0c1f3d] text-[#94a3b8] hover:text-white border border-[#132a47] hover:border-[#00f0ff]/50';
      case 'bizarro':
        return 'bg-[#141822]/80 hover:bg-[#1e2533] text-[#94a3b8] hover:text-white border border-[#2a313d] hover:border-[#cbd5e1]/40';
      case 'verde':
        return 'bg-white hover:bg-[#dcfce7] text-[#064e3b] border border-[#bbf7d0] hover:border-[#065f46] font-semibold';
      case 'azul':
        return 'bg-[#042048] hover:bg-[#072c63] text-white border border-[#0d3670] hover:border-[#38bdf8] hover:shadow-[0_0_10px_rgba(56,189,248,0.35)]';
      case 'obscuro':
        return 'bg-[#141c28] hover:bg-[#1a2332] text-[#edf1f8] border border-[#2a3648] hover:border-[#34d399] hover:shadow-[0_0_10px_rgba(52,211,153,0.35)]';
      case 'claro':
        return 'bg-white hover:bg-slate-100 text-black border border-slate-300 hover:border-[#002661] font-semibold';
      case 'grafito':
        return 'bg-[#202329] hover:bg-[#2b2f37] text-[#eef0f4] border border-[#353a43] hover:border-[#e8940c] hover:shadow-[0_0_10px_rgba(232,148,12,0.35)]';
      case 'arena':
        return 'bg-[#fcf8f0] hover:bg-[#f5efe4] text-[#3a2f22] border border-[#cbbe9e] hover:border-[#b46d0a] font-semibold';
      case 'fuego':
        return 'bg-[#2f1f18] hover:bg-[#c2410c]/30 text-[#fefce8] border border-[#c2410c]/60 hover:border-[#facc15] font-semibold';
      default:
        return 'bg-white hover:bg-slate-100 text-black border border-slate-300';
    }
  };

  const patchInventory: PatchRecord[] = useMemo(() => {
    return hosts.map((h, idx) => {
      let currentVer = h.version || '19c';
      let targetVer = '19.22 RU';
      let patchCode = 'PATCH-2024-Q1';
      let cveCount = 0;
      let criticality: 'CRÍTICA' | 'ALTA' | 'MEDIA' | 'AL DÍA' = 'AL DÍA';
      let status: 'ACTUALIZADO' | 'PENDIENTE' | 'PROGRAMADO' | 'EN_PROCESO' = 'ACTUALIZADO';
      let scheduledDate = undefined;
      let downtimeEst = '15 min (Rolling RAC)';
      let rollbackReady = true;

      if (h.motor === 'ORACLE') {
        if (h.version.includes('11') || h.version.includes('12')) {
          targetVer = '19c RU 19.22';
          patchCode = 'ORACLE-RU-36104443';
          cveCount = 4;
          criticality = 'CRÍTICA';
          status = 'PENDIENTE';
          downtimeEst = '45 min';
          rollbackReady = true;
        } else {
          targetVer = '19.22.0.0.240116';
          patchCode = 'RU-19.22-SEC';
          cveCount = idx % 2 === 0 ? 0 : 2;
          criticality = cveCount > 0 ? 'ALTA' : 'AL DÍA';
          status = cveCount > 0 ? (idx % 3 === 0 ? 'PROGRAMADO' : 'PENDIENTE') : 'ACTUALIZADO';
          scheduledDate = status === 'PROGRAMADO' ? '2026-09-22 02:00' : undefined;
        }
      } else if (h.motor === 'POSTGRESQL') {
        targetVer = '16.2-1 (Debian/RHEL)';
        patchCode = 'PG-CVE-2024-1094';
        cveCount = idx % 3 === 0 ? 1 : 0;
        criticality = cveCount > 0 ? 'MEDIA' : 'AL DÍA';
        status = cveCount > 0 ? 'PENDIENTE' : 'ACTUALIZADO';
        downtimeEst = '2 min (Failover Patroni)';
      } else if (h.motor === 'MYSQL' || h.motor === 'MARIADB') {
        targetVer = h.motor === 'MYSQL' ? '8.0.36 MRG' : '10.11.7 LTS';
        patchCode = 'SEC-PATCH-24Q1';
        cveCount = idx % 2 === 0 ? 1 : 0;
        criticality = cveCount > 0 ? 'MEDIA' : 'AL DÍA';
        status = cveCount > 0 ? 'PENDIENTE' : 'ACTUALIZADO';
        downtimeEst = '10 min';
      } else if (h.motor === 'SQL SERVER') {
        targetVer = 'SQL2022-CU11-GDR';
        patchCode = 'KB5032962';
        cveCount = 2;
        criticality = 'ALTA';
        status = 'PROGRAMADO';
        scheduledDate = '2026-09-25 23:00';
        downtimeEst = '20 min (AlwaysOn)';
      } else {
        targetVer = '7.0.6 Enterprise';
        patchCode = 'MDB-7.0.6-RU';
        cveCount = 0;
        criticality = 'AL DÍA';
        status = 'ACTUALIZADO';
        downtimeEst = '5 min (Rolling Replica)';
      }

      return {
        id: `patch-${h.id}`,
        dbName: h.db,
        host: h.hostname,
        ip: h.ip,
        motor: h.motor,
        ambiente: h.ambiente,
        currentVersion: currentVer,
        targetVersion: targetVer,
        patchCode,
        cveCount,
        criticality,
        status,
        scheduledDate,
        downtimeEst,
        rollbackReady,
        notes: `Validación con catálogo maestro 10.100.8.93`,
      };
    });
  }, [hosts]);

  const filteredPatches = useMemo(() => {
    return patchInventory.filter((p) => {
      if (selectedEngine !== 'TODOS' && p.motor !== selectedEngine) return false;
      if (activeAmbiente !== 'GENERAL' && p.ambiente !== activeAmbiente) return false;
      if (statusFilter !== 'TODOS' && p.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.dbName.toLowerCase().includes(q) ||
          p.host.toLowerCase().includes(q) ||
          p.ip.toLowerCase().includes(q) ||
          p.patchCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [patchInventory, selectedEngine, activeAmbiente, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = filteredPatches.length;
    const pending = filteredPatches.filter((p) => p.status === 'PENDIENTE').length;
    const scheduled = filteredPatches.filter((p) => p.status === 'PROGRAMADO').length;
    const updated = filteredPatches.filter((p) => p.status === 'ACTUALIZADO').length;
    const criticalCves = filteredPatches.reduce((acc, p) => acc + p.cveCount, 0);
    return { total, pending, scheduled, updated, criticalCves };
  }, [filteredPatches]);

  const handleRunPrecheck = (record: PatchRecord) => {
    setActivePrecheckHost(record);
    setIsPrechecking(true);
    setPrecheckSuccess(null);
    setPrecheckLogs([
      `[${new Date().toLocaleTimeString()}] Iniciando Check de Parcheo en ${record.dbName} (${record.ip})...`,
      `[INFO] Conectando a listener maestro de ${record.motor}... OK`,
      `[INFO] Verificando espacio disponible en /u01/app/oracle o /var/lib... OK (28.4 GB libres)`,
      `[INFO] Comprobando conflictos de inventario con ${record.patchCode}... Ninguno detectado.`,
      `[INFO] Validando estado de replicación / RAC nodes... Todos los nodos sincronizados.`,
    ]);

    setTimeout(() => {
      setPrecheckLogs((prev) => [
        ...prev,
        `[SUCCESS] Snapshot de Rollback verificado en almacenamiento SAN.`,
        `[READY] Instancia lista para aplicar ${record.targetVersion} sin riesgo de corrupción.`,
      ]);
      setIsPrechecking(false);
      setPrecheckSuccess(true);
    }, 1200);
  };

  return (
    <div className={`flex-1 flex flex-col ${t.pageBg} ${t.pageText} min-h-0 overflow-y-auto font-sans select-none scrollbar-thin`}>
      <div className="p-4 space-y-4 flex-1">
        {/* Controls Toolbar: Engine Selector, Status Filter and Mass Check */}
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
                    id: 'estado',
                    label: 'Estado',
                    shortLabel: 'Estado',
                    value: statusFilter,
                    displayValue:
                      statusFilter === 'TODOS'
                        ? 'Todos'
                        : statusFilter === 'PENDIENTE'
                        ? 'Pendiente'
                        : statusFilter === 'PROGRAMADO'
                        ? 'Programado'
                        : 'Actualizado',
                    options: [
                      { id: 'TODOS', label: 'Todos los estados' },
                      { id: 'PENDIENTE', label: 'Pendiente' },
                      { id: 'PROGRAMADO', label: 'Programado' },
                      { id: 'ACTUALIZADO', label: 'Actualizado' },
                    ],
                    onSelect: (st) => setStatusFilter(st),
                  },
                ]}
                theme={currentTheme}
                title="Parches"
              />
            </div>
          </div>

          {/* Desktop Engine Filter with Phosphorescent Luminosity of Theme */}
          <div className="hidden md:flex items-center gap-1.5 overflow-x-auto py-0.5">
            {onBackToLanding && (
              <button
                onClick={onBackToLanding}
                className={`h-8 px-2.5 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer ${t.cardInnerBg} border ${t.tableBorder} ${t.pageText} hover:opacity-85 transition-opacity mr-1`}
                title="Volver a la selección de motores de Upgrades"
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

          {/* Desktop Status Filter */}
          <div className="hidden md:flex items-center gap-1">
            {['TODOS', 'PENDIENTE', 'PROGRAMADO', 'ACTUALIZADO'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`h-8 px-2.5 rounded text-[10px] font-mono transition-all cursor-pointer flex items-center ${getStatusFilterStyle(
                  statusFilter === st
                )}`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Mass Check Action */}
          <button
            onClick={() => {
              if (filteredPatches.length > 0) handleRunPrecheck(filteredPatches[0]);
            }}
            className={`h-9 px-3.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer flex-shrink-0 ${getSearchButtonStyle()}`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Check Masivo</span>
          </button>
        </div>

        {/* Patch Matrix Table with Standardized Solid Black Typography */}
        <div className={`${t.cardBg} rounded-xl border ${t.tableBorder} overflow-hidden shadow-xs`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className={`${t.tableHeaderBg}`}>
                  <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Motor & Base de Datos</th>
                  <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Hostname / IP</th>
                  <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Versión Actual</th>
                  <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Versión / Parche Objetivo</th>
                  <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Downtime Est.</th>
                  <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Estado Parche</th>
                  <th className={`py-2.5 px-3 font-bold text-right ${t.tableHeaderText} w-44`}>Acciones</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${t.tableDivider}`}>
                {filteredPatches.map((p, idx) => {
                  const matchedHost = hosts.find((h) => h.ip === p.ip || h.db === p.dbName);

                  return (
                    <tr
                      key={p.id}
                      className={`${idx % 2 === 0 ? t.tableRowEven : t.tableRowOdd} ${t.tableRowHover} transition-colors`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <EngineLogo engine={p.motor} size="sm" showText={false} className="h-5 w-auto flex-shrink-0" />
                          <div>
                            <span className={`font-black text-sm block ${t.tableRowText}`}>{p.dbName}</span>
                            <span className={`text-[11px] font-semibold ${t.cardSubtext}`}>{p.motor} • {p.ambiente}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div>
                          <span className={`font-bold block ${t.tableRowText}`}>{p.host}</span>
                          <span className={`text-[11px] font-semibold block ${t.cardSubtext}`}>{p.ip}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`font-bold ${t.tableRowText}`}>{p.currentVersion}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div>
                          <span className={`font-bold block ${t.tableRowText}`}>{p.targetVersion}</span>
                          <span className={`text-[11px] font-bold block ${t.badgeOk}`}>{p.patchCode}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`font-medium ${t.tableRowText}`}>{p.downtimeEst}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        {p.status === 'ACTUALIZADO' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                            AL DÍA
                          </span>
                        )}
                        {p.status === 'PENDIENTE' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                            PENDIENTE
                          </span>
                        )}
                        {p.status === 'PROGRAMADO' && (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder}`}>
                            {p.scheduledDate || 'PROGRAMADO'}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleRunPrecheck(p)}
                            className={`h-7 px-2.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${getSecondaryButtonStyle()}`}
                            title={`Ejecutar Check de Prerequisitos para ${p.dbName}`}
                          >
                            <Play className="w-3 h-3" />
                            <span>Check</span>
                          </button>

                          {/* Plan Button wired directly to the specific DB upgrade workflow */}
                          <button
                            onClick={() => {
                              if (matchedHost && onSelectUpgradeHost) {
                                onSelectUpgradeHost(matchedHost);
                              } else if (matchedHost && onOpenWorkspace) {
                                onOpenWorkspace(matchedHost);
                              }
                            }}
                            className={`h-7 px-2.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${getSearchButtonStyle()}`}
                            title={`Abrir Plan Interactivo de Migración & Upgrade para ${p.dbName}`}
                          >
                            <Terminal className="w-3 h-3" />
                            <span>Plan</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Check Drawer / Modal */}
        {activePrecheckHost && (
          <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} shadow-lg space-y-3`}>
            <div className={`flex items-center justify-between border-b ${t.tableBorder} pb-2.5`}>
              <div className="flex items-center gap-2">
                <Terminal className={`w-4 h-4 ${t.badgeOk}`} />
                <h3 className={`font-bold text-sm ${t.pageText}`}>
                  Consola de Check: {activePrecheckHost.dbName} ({activePrecheckHost.targetVersion})
                </h3>
              </div>
              <button
                onClick={() => setActivePrecheckHost(null)}
                className={`text-xs font-bold cursor-pointer ${t.cardSubtext} hover:opacity-100`}
              >
                ✕ Cerrar
              </button>
            </div>

            <div className={`${t.cardInnerBg} p-3 rounded-lg font-mono text-xs space-y-1 max-h-[160px] overflow-y-auto border ${t.tableBorder}`}>
              {precheckLogs.map((log, lIdx) => (
                <div
                  key={lIdx}
                  className={
                    log.includes('SUCCESS') || log.includes('READY')
                      ? 'text-emerald-500 font-bold'
                      : `${t.pageText} opacity-90 font-medium`
                  }
                >
                  {log}
                </div>
              ))}
              {isPrechecking && (
                <div className="text-emerald-500 flex items-center gap-2 animate-pulse font-semibold">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Validando inventario con servidor central...</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-1 text-xs">
              <span className={`font-semibold ${t.cardSubtext}`}>
                Ventana recomendada: Sábados 02:00 - 04:00 AM (Sin impacto transaccional)
              </span>
              <button
                onClick={() => {
                  setActivePrecheckHost(null);
                }}
                className={`px-3 py-1.5 rounded text-xs font-bold ${getSearchButtonStyle()} cursor-pointer`}
              >
                Confirmar Ventana en Calendario
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
