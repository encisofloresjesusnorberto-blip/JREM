import React, { useState, useMemo, useEffect } from 'react';
import { Host, EngineType, AmbienteType } from '../types';
import { ENGINE_CONFIGS, AMBIENTES } from '../data/databaseData';
import { generateNocFleetSummary, NocFleetSummary } from '../data/nocDashboardData';
import { HealthDialsCard } from './HealthDialsCard';
import { EngineLogo, EngineIcon, isThemeDark } from './EngineLogos';
import { AmbienteDropdown } from './AmbienteDropdown';
import { DropdownPill } from './DropdownPill';
import { MobileSubmenuAccordion, MobileSubmenuItem } from './MobileSubmenuAccordion';
import {
  Activity,
  Server,
  HardDrive,
  Database,
  Cpu,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
  Play,
  ArrowRight,
  Clock,
  Radio,
  Sliders,
  AlertTriangle,
  Lock,
  Flame,
  Terminal,
  Copy,
  ExternalLink,
  Layers,
  FileDown,
  Info,
  Check,
  Search,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  LineChart,
  Line,
  CartesianGrid,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

import { AppTheme, THEMES, getThemeClasses, getThemeChartPalette } from '../utils/themeConfig';

interface NocGlobalDashboardProps {
  hosts: Host[];
  engine: EngineType;
  ambiente: AmbienteType;
  onSelectHost?: (host: Host) => void;
  onOpenWorkspace?: (host: Host) => void;
  onViewInventory?: () => void;
  onSelectAmbiente?: (ambiente: AmbienteType) => void;
  onSelectEngine?: (engine: EngineType) => void;
  onOpenLoadDialog?: () => void;
  theme?: AppTheme;
}

export const NocGlobalDashboard: React.FC<NocGlobalDashboardProps> = ({
  hosts,
  engine,
  ambiente,
  onSelectHost,
  onOpenWorkspace,
  onViewInventory,
  onSelectAmbiente,
  onSelectEngine,
  onOpenLoadDialog,
  theme = 'verde',
}) => {
  const [selectedDb, setSelectedDb] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'RESUMEN' | 'INSTANCIAS' | 'STORAGE' | 'PERFORMANCE' | 'LOGS'>('RESUMEN');
  const [isPinging, setIsPinging] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>(() => new Date().toLocaleTimeString());
  const [lastCheckTime, setLastCheckTime] = useState<string>(() => new Date().toLocaleTimeString());
  const [pingSuccessMessage, setPingSuccessMessage] = useState<string | null>(null);
  const [copiedIp, setCopiedIp] = useState<string | null>(null);
  const [instanceSearch, setInstanceSearch] = useState<string>('');
  const [logFilterLevel, setLogFilterLevel] = useState<'ALL' | 'ERROR' | 'CHECKPOINT' | 'AUDIT'>('ALL');
  const [logSearchQuery, setLogSearchQuery] = useState<string>('');

  // Performance Telemetry Series Visibility Toggles (6 metrics)
  const [perfSeriesVisible, setPerfSeriesVisible] = useState({
    latency: true,
    tps: true,
    cpu: true,
    ioWait: true,
    sessions: true,
    locks: true,
  });

  const togglePerfSeries = (key: keyof typeof perfSeriesVisible) => {
    setPerfSeriesVisible((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const t = getThemeClasses(theme);
  const chartPalette = getThemeChartPalette(theme);
  const config = ENGINE_CONFIGS[engine];

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // List of hosts for the active engine and selected ambiente
  const engineHosts = useMemo(() => {
    const byEngine = hosts.filter((h) => h.motor === engine);
    return ambiente === 'GENERAL' ? byEngine : byEngine.filter((h) => h.ambiente === ambiente);
  }, [hosts, engine, ambiente]);

  const uniqueDbNames = useMemo(() => {
    return Array.from(new Set(engineHosts.map((h) => h.db)));
  }, [engineHosts]);

  // Generate fleet telemetry metrics
  const data: NocFleetSummary = useMemo(() => {
    return generateNocFleetSummary(hosts, engine, ambiente, selectedDb);
  }, [hosts, engine, ambiente, selectedDb]);

  const totalStorageGb = useMemo(() => {
    return data.filesystems.reduce((acc, f) => acc + f.totalGb, 0);
  }, [data.filesystems]);

  const usedStorageGb = useMemo(() => {
    return data.filesystems.reduce((acc, f) => acc + f.usedGb, 0);
  }, [data.filesystems]);

  const topQueries = useMemo(() => {
    if (data.blockingDetails && data.blockingDetails.length > 0) {
      return data.blockingDetails.slice(0, 5).map((b, idx) => {
        const cleanSid = String(b.blockingSid || '').replace(/[^0-9]/g, '').slice(0, 5) || `${idx}`;
        const cleanBlocked = b.blockedSid ? String(b.blockedSid).replace(/[^0-9]/g, '').slice(0, 4) : `${idx}`;
        const pseudoSqlId = `sql_tx_${cleanSid}_${cleanBlocked}_${idx}`;
        return {
          id: `top-sql-${idx}-${pseudoSqlId}`,
          sqlId: pseudoSqlId,
          displaySid: b.blockingSid,
          blockedSid: b.blockedSid,
          queryType: b.lockType || 'DML TX Enqueue',
          dbName: b.objectName || (selectedDb === 'ALL' ? 'P_BIPDB' : selectedDb),
          cpuTimeMs: Math.round(180 + idx * 60),
          waitEvent: `enq: TX - row lock contention (${b.waitDurationSec}s)`,
          executionsPerHour: 3400 - idx * 400,
        };
      });
    }
    const currentDbName = selectedDb === 'ALL' ? 'P_BIPDB' : selectedDb;
    return [
      { id: 'top-sql-0', sqlId: '8h3f9d2k1m0p', queryType: 'SELECT /*+ INDEX */', dbName: currentDbName, cpuTimeMs: 420, waitEvent: 'db file sequential read', executionsPerHour: 18450 },
      { id: 'top-sql-1', sqlId: '4k2m9p8h3f9d', queryType: 'INSERT BATCH LOGS', dbName: currentDbName, cpuTimeMs: 290, waitEvent: 'log file sync', executionsPerHour: 9200 },
      { id: 'top-sql-2', sqlId: '1m0p8h3f9d2k', queryType: 'UPDATE ESTADO_SESION', dbName: currentDbName, cpuTimeMs: 210, waitEvent: 'read by other session', executionsPerHour: 6100 },
      { id: 'top-sql-3', sqlId: '9d2k1m0p8h3f', queryType: 'CHECKPOINT SYNC', dbName: currentDbName, cpuTimeMs: 140, waitEvent: 'control file sequential read', executionsPerHour: 3600 },
      { id: 'top-sql-4', sqlId: '3f9d2k1m0p8h', queryType: 'AUDIT LOG FLUSH', dbName: currentDbName, cpuTimeMs: 95, waitEvent: 'direct path write', executionsPerHour: 1200 },
    ];
  }, [data.blockingDetails, selectedDb]);

  // Copy IP helper
  const handleCopyIp = (ip: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(ip);
    setCopiedIp(ip);
    setTimeout(() => setCopiedIp(null), 2000);
  };

  // Availability check simulation
  const handleExecuteSelectCheck = () => {
    setIsPinging(true);
    setPingSuccessMessage(null);
    setTimeout(() => {
      setIsPinging(false);
      const now = new Date().toLocaleTimeString();
      setLastCheckTime(now);
      setPingSuccessMessage(
        `SELECT ejecutado con éxito en ${data.totalDbs} instancia(s) (${data.selectQueryExecutionTimeMs}ms). Respuesta de salud: 100% OK.`
      );
      setTimeout(() => setPingSuccessMessage(null), 5000);
    }, 600);
  };

  // Filtered hosts for the INSTANCIAS tab
  const filteredEngineHosts = useMemo(() => {
    if (!instanceSearch.trim()) return engineHosts;
    const q = instanceSearch.toLowerCase();
    return engineHosts.filter(
      (h) =>
        (h.db || '').toLowerCase().includes(q) ||
        (h.hostname || '').toLowerCase().includes(q) ||
        (h.ip || '').toLowerCase().includes(q) ||
        (h.ip_servidor && h.ip_servidor.toLowerCase().includes(q)) ||
        (h.so && h.so.toLowerCase().includes(q)) ||
        (h.rac && h.rac.toLowerCase().includes(q))
    );
  }, [engineHosts, instanceSearch]);

  // Dynamic log entries for LOGS tab
  const alertLogEntries = useMemo(() => {
    const rawLogs = [
      { id: '1', time: currentTime, level: 'CHECKPOINT', message: '[CHECKPOINT_OK] Instancias sincronizadas. RFS transmitiendo archivelogs sin retraso.' },
      { id: '2', time: currentTime, level: 'INFO', message: '[INFO] ASM Diskgroups +DATA y +RECO montados en modo CLUSTER RAC.' },
      { id: '3', time: lastCheckTime, level: 'INFO', message: `[HEALTH] Disponibilidad de ${data.totalDbs} instancias evaluada al ${data.globalHealthScore.toFixed(0)}%.` },
      { id: '4', time: currentTime, level: 'NET', message: '[NET] Pool de conexiones JDBC en 10.100.8.93:1521/P_BIPDB disponible.' },
      { id: '5', time: currentTime, level: 'AUDIT', message: '[AUDIT] Monitoreo SOX / PCI activo en esquemas críticos.' },
      { id: '6', time: currentTime, level: 'CHECKPOINT', message: '[LGWR] Redo log switch completado exitosamente en secuencia #41029.' },
      { id: '7', time: currentTime, level: 'ERROR', message: data.sessionsBlocking > 0 ? `[ORA-00060] Deadlock temporal o contención TX detectada en SID ${topQueries[0]?.blockedSid || '418'}.` : '[INFO] Cero deadlocks o anomalías ORA- reportadas en el catálogo.' },
      { id: '8', time: currentTime, level: 'NET', message: '[TNSLSNR] Escuchador de Oracle activo para servicios BI, CRM y ERP.' },
    ];

    return rawLogs.filter((entry) => {
      if (logFilterLevel !== 'ALL' && entry.level !== logFilterLevel) return false;
      if (logSearchQuery.trim()) {
        const q = logSearchQuery.toLowerCase();
        return entry.message.toLowerCase().includes(q) || entry.level.toLowerCase().includes(q);
      }
      return true;
    });
  }, [currentTime, lastCheckTime, data, logFilterLevel, logSearchQuery, topQueries]);

  // 12-interval Fleet Telemetry History for Performance Chart
  const telemetryHistory = useMemo(() => {
    const times = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
    const baseCpu = data.avgCpuUsedPct || 35;
    const baseLatency = 9.8;
    const baseTps = 2400;
    const baseIo = 4.2;
    const baseSessions = data.sessionsActive || 18;
    const baseLock = data.sessionsBlocking || 0;

    return times.map((time, idx) => {
      const factor = 0.82 + Math.sin(idx / 1.7) * 0.28;
      const spike = idx === 5 || idx === 8;
      const latencyVal = Number((baseLatency * factor * (spike ? 1.55 : 1.0)).toFixed(1));
      const cpuVal = Math.min(100, Math.round(baseCpu * factor * (spike ? 1.3 : 1.0)));
      const ioVal = Number((baseIo * factor * (spike ? 1.6 : 1.0)).toFixed(1));
      const tpsVal = Math.round(baseTps * factor);
      const sessVal = Math.round(baseSessions * factor * (spike ? 1.35 : 1.0));
      const lockVal = Number((baseLock + (spike ? 1.8 : 0.2)).toFixed(1));

      return {
        time,
        latencyMs: latencyVal,
        cpuPct: cpuVal,
        ioWaitMs: ioVal,
        tps: tpsVal,
        sessions: sessVal,
        lockWaitMs: lockVal,
      };
    });
  }, [data]);

  // Storage chart data for ASM & Mount points
  const storageChartData = useMemo(() => {
    return data.filesystems.map((fs) => ({
      name: fs.mount,
      usedGb: fs.usedGb,
      freeGb: fs.freeGb,
      totalGb: fs.totalGb,
      usedPct: fs.usedPct,
    }));
  }, [data.filesystems]);

  // Recharts custom theme-aware tooltip adhering strictly to the 6-color system
  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="p-3 rounded-lg border shadow-xl text-xs font-mono"
          style={{
            backgroundColor: chartPalette.cardBg,
            borderColor: chartPalette.colors.borde,
            color: chartPalette.text,
          }}
        >
          <div
            className="font-bold mb-1.5 pb-1 border-b text-xs flex items-center justify-between gap-4"
            style={{ borderColor: chartPalette.colors.borde }}
          >
            <span style={{ color: chartPalette.indicator }}>{label}</span>
            <span className="text-[10px] opacity-75 font-normal">Almacenamiento ASM</span>
          </div>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={`item-${index}`} className="flex items-center justify-between gap-4 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                  <span className="opacity-90">{entry.name}:</span>
                </span>
                <span className="font-bold font-mono" style={{ color: entry.color }}>
                  {entry.value} GB
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  // Recharts custom telemetry tooltip adhering strictly to the 6-color system
  const CustomTelemetryTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="p-3 rounded-lg border shadow-xl text-xs font-mono"
          style={{
            backgroundColor: chartPalette.cardBg,
            borderColor: chartPalette.colors.borde,
            color: chartPalette.text,
          }}
        >
          <div
            className="font-bold mb-1.5 pb-1 border-b text-xs flex items-center justify-between gap-4"
            style={{ borderColor: chartPalette.colors.borde }}
          >
            <span style={{ color: chartPalette.indicator }}>Hora: {label}</span>
            <span className="text-[10px] opacity-75 font-normal">Telemetría NOC</span>
          </div>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={`perf-${index}`} className="flex items-center justify-between gap-4 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                  <span className="opacity-90">{entry.name}:</span>
                </span>
                <span className="font-bold font-mono" style={{ color: entry.color }}>
                  {entry.value} {entry.dataKey === 'latencyMs' || entry.dataKey === 'ioWaitMs' || entry.dataKey === 'lockWaitMs' ? 'ms' : entry.dataKey === 'cpuPct' ? '%' : entry.dataKey === 'tps' ? 'tps' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  // Theme-tailored styles for the horizontal navigation bar and tabs
  const getTabsBarContainerStyle = () => {
    switch (theme) {
      case 'black':
      case 'red':
        return 'bg-[#000000] border-b border-[#222226]';
      case 'ice':
        return 'bg-[#030810] border-b border-[#132a47]';
      case 'bizarro':
        return 'bg-[#08090c] border-b border-[#2a313d]';
      case 'verde':
        return 'bg-[#f0fdf4] border-b border-[#bbf7d0]';
      case 'azul':
        return 'bg-[#031838] border-b border-[#0b2a59]';
      case 'obscuro':
        return 'bg-[#070b10] border-b border-[#1e293b]';
      case 'grafito':
        return 'bg-[#14161a] border-b border-[#353a43]';
      case 'arena':
        return 'bg-[#f0e8d8] border-b border-[#cbbe9e]';
      case 'fuego':
        return 'bg-[#2f1f18] border-b border-[#c2410c]/55';
      case 'claro':
      default:
        return 'bg-white border-b border-[#d6deea]';
    }
  };

  const getGlowCardStyle = () => {
    switch (theme) {
      case 'black':
      case 'red':
        return 'border-[#222226] hover:border-[#52525b] hover:shadow-[0_0_8px_rgba(203,213,225,0.15)] transition-all';
      case 'ice':
        return 'border-[#132a47] hover:border-[#00f0ff]/60 hover:shadow-[0_0_16px_rgba(0,240,255,0.35)] transition-all';
      case 'bizarro':
        return 'border-[#2a313d] hover:border-[#cbd5e1]/60 hover:shadow-[0_0_14px_rgba(203,213,225,0.25)] transition-all';
      case 'verde':
        return 'border-[#bbf7d0] hover:border-[#065f46] hover:shadow-xs transition-all';
      case 'azul':
        return 'border-[#0b2a59] hover:border-[#38bdf8] hover:shadow-[0_0_16px_rgba(56,189,248,0.45)] transition-all';
      case 'obscuro':
        return 'border-[#1e293b] hover:border-[#34d399] hover:shadow-[0_0_20px_rgba(52,211,153,0.55)] transition-all';
      case 'grafito':
        return 'border-[#353a43] hover:border-[#e8940c] hover:shadow-[0_0_16px_rgba(232,148,12,0.4)] transition-all';
      case 'arena':
        return 'border-[#cbbe9e] hover:border-[#b46d0a] hover:shadow-[0_0_14px_rgba(180,109,10,0.30)] transition-all';
      case 'fuego':
        return 'border-[#c2410c]/45 hover:border-[#facc15] hover:shadow-[0_0_16px_rgba(250,204,21,0.32)] transition-all';
      case 'zafiro':
        return 'border-[#bfdbfe] hover:border-[#1d4ed8] hover:shadow-[0_0_14px_rgba(29,78,216,0.25)] transition-all';
      case 'claro':
      default:
        return 'border-slate-200 hover:border-slate-400 hover:shadow-md transition-all';
    }
  };

  const getTabButtonStyle = (isActive: boolean) => {
    switch (theme) {
      case 'black':
      case 'red':
        return isActive
          ? 'border-[#cbd5e1] text-[#f8fafc] bg-[#18181b] font-bold shadow-xs'
          : 'border-transparent text-[#94a3b8] hover:text-[#e2e8f0] hover:bg-[#18181b]/50 font-medium';
      case 'ice':
        return isActive
          ? 'border-[#00f0ff] text-white bg-[#0a1a30] font-bold shadow-[0_0_14px_rgba(0,240,255,0.4)]'
          : 'border-transparent text-[#94a3b8] hover:text-white hover:bg-white/5 font-medium';
      case 'bizarro':
        return isActive
          ? 'border-[#cbd5e1] text-white bg-[#1a202c] font-bold shadow-xs'
          : 'border-transparent text-[#94a3b8] hover:text-white hover:bg-white/5 font-medium';
      case 'verde':
        return isActive
          ? 'border-[#065f46] text-white bg-[#065f46] font-bold shadow-xs'
          : 'border-transparent text-[#064e3b] hover:text-[#064e3b] hover:bg-[#dcfce7] font-semibold';
      case 'azul':
        return isActive
          ? 'border-[#38bdf8] text-white bg-[#0284c7] font-bold shadow-[0_0_18px_rgba(56,189,248,0.75)]'
          : 'border-transparent text-[#e0f2fe]/80 hover:text-white hover:bg-white/10 font-medium hover:shadow-[0_0_10px_rgba(56,189,248,0.25)]';
      case 'obscuro':
        return isActive
          ? 'border-[#34d399] text-[#34d399] bg-[#0d3b2f] font-black shadow-[0_0_20px_rgba(52,211,153,0.85)]'
          : 'border-transparent text-[#94a3b8] hover:text-[#e7edf5] hover:bg-white/5 font-medium hover:text-[#34d399]';
      case 'grafito':
        return isActive
          ? 'border-[#e8940c] text-slate-950 bg-[#e8940c] font-bold shadow-[0_0_16px_rgba(232,148,12,0.5)]'
          : 'border-transparent text-[#bcc2cc] hover:text-white hover:bg-white/10 font-medium hover:shadow-[0_0_10px_rgba(232,148,12,0.25)]';
      case 'arena':
        return isActive
          ? 'border-[#b46d0a] text-white bg-[#b46d0a] font-bold shadow-[0_0_14px_rgba(180,109,10,0.35)]'
          : 'border-transparent text-[#7a6a55] hover:text-[#3a2f22] hover:bg-[#fcf8f0]/70 font-semibold';
      case 'fuego':
        return isActive
          ? 'border-[#facc15] text-[#16181d] bg-[#facc15] font-bold shadow-[0_0_14px_rgba(250,204,21,0.35)]'
          : 'border-transparent text-[#fefce8]/80 hover:text-[#facc15] hover:bg-[#21242c] font-medium';
      case 'zafiro':
        return isActive
          ? 'border-[#1d4ed8] text-[#0f2757] bg-white font-bold shadow-xs'
          : 'border-transparent text-[#1e40af] hover:text-[#0f2757] hover:bg-white/60 font-semibold';
      case 'claro':
      default:
        return isActive
          ? 'border-slate-900 text-slate-900 bg-white font-bold shadow-xs'
          : 'border-transparent text-slate-600 hover:text-slate-950 hover:bg-white/70 font-semibold';
    }
  };

  const getTabIconStyle = (isActive: boolean) => {
    switch (theme) {
      case 'black':
      case 'red':
        return isActive ? 'text-[#cbd5e1]' : 'text-[#64748b] group-hover:text-[#94a3b8]';
      case 'ice':
        return isActive ? 'text-[#00f0ff]' : 'text-[#64748b] group-hover:text-[#94a3b8]';
      case 'bizarro':
        return isActive ? 'text-[#cbd5e1]' : 'text-[#64748b] group-hover:text-[#cbd5e1]';
      case 'verde':
        return isActive ? 'text-white' : 'text-[#065f46] group-hover:text-[#047857]';
      case 'azul':
        return isActive ? 'text-[#38bdf8]' : 'text-[#bae6fd] group-hover:text-white';
      case 'obscuro':
        return isActive ? 'text-[#34d399]' : 'text-[#64748b] group-hover:text-[#e7edf5]';
      case 'grafito':
        return isActive ? 'text-slate-950' : 'text-[#e8940c] group-hover:text-white';
      case 'arena':
        return isActive ? 'text-white' : 'text-[#b46d0a] group-hover:text-[#3a2f22]';
      case 'fuego':
        return isActive ? 'text-[#16181d]' : 'text-[#facc15] group-hover:text-[#fefce8]';
      case 'zafiro':
        return isActive ? 'text-[#1d4ed8]' : 'text-[#3b82f6] group-hover:text-[#1d4ed8]';
      case 'claro':
      default:
        return isActive ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-950';
    }
  };

  const getEngineLogoContainerStyle = () => {
    switch (theme) {
      case 'black':
      case 'red':
        return 'bg-[#0a0a0c] border border-[#222226] shadow-xs';
      case 'ice':
        return 'bg-[#081326] border border-[#132a47] shadow-sm';
      case 'bizarro':
        return 'bg-[#141822] border border-[#2a313d] shadow-xs';
      case 'verde':
        return 'bg-white border border-[#bbf7d0] shadow-xs';
      case 'azul':
        return 'bg-[#042048] border border-[#0d3670] shadow-sm';
      case 'obscuro':
        return 'bg-[#101622] border border-[#1e293b] shadow-sm';
      case 'grafito':
        return 'bg-[#1b1e24] border border-[#353a43] shadow-sm';
      case 'arena':
        return 'bg-[#fcf8f0] border border-[#cbbe9e] shadow-xs';
      case 'fuego':
        return 'bg-[#16181d] border border-[#c2410c]/55 shadow-sm';
      case 'zafiro':
        return 'bg-white border border-[#bfdbfe] shadow-xs';
      case 'claro':
      default:
        return 'bg-white border border-slate-200 shadow-xs';
    }
  };

  const nonEngineIconColor = theme === 'fuego' ? '#facc15' : t.colors.indicador;

  const engineOptions = [
    { id: 'ORACLE', label: 'Oracle Database', icon: <EngineIcon engine="ORACLE" className="w-4 h-4" /> },
    { id: 'POSTGRESQL', label: 'PostgreSQL', icon: <EngineIcon engine="POSTGRESQL" className="w-4 h-4" /> },
    { id: 'MYSQL', label: 'MySQL', icon: <EngineIcon engine="MYSQL" className="w-4 h-4" /> },
    { id: 'MARIADB', label: 'MariaDB', icon: <EngineIcon engine="MARIADB" className="w-4 h-4" /> },
    { id: 'SQL SERVER', label: 'Microsoft SQL Server', icon: <EngineIcon engine="SQL SERVER" className="w-4 h-4" /> },
    { id: 'MONGODB', label: 'MongoDB', icon: <EngineIcon engine="MONGODB" className="w-4 h-4" /> },
  ];

  const ambienteOptions = [
    { id: 'GENERAL', label: 'General (Todos)', badge: 'ALL' },
    { id: 'PROD', label: 'Producción', badge: 'PRD' },
    { id: 'QA', label: 'QA / Testing', badge: 'QA' },
    { id: 'DEV', label: 'Desarrollo', badge: 'DEV' },
    { id: 'UAT', label: 'UAT / Staging', badge: 'UAT' },
  ];

  const nocTabOptions = [
    { id: 'RESUMEN', label: 'Resumen Ejecutivo NOC', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'INSTANCIAS', label: `Instancias & IPs (${data.onlineDbs}/${data.totalDbs} UP)`, icon: <Server className="w-3.5 h-3.5" /> },
    { id: 'STORAGE', label: 'Espacio, Filesystem & ASM', icon: <HardDrive className="w-3.5 h-3.5" /> },
    { id: 'PERFORMANCE', label: 'CPU, RAM & Sesiones Bloqueantes', icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'LOGS', label: 'Fast Recovery & Alert Logs', icon: <Flame className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className={`flex-1 flex flex-col ${t.pageBg} ${t.pageText} min-h-0 overflow-y-auto select-none font-sans scrollbar-thin`}>
      {/* Top Submenu Bar with Dropdown Pills (Desktop) / MobileSubmenuAccordion (Mobile) */}
      <div className={`${getTabsBarContainerStyle()} px-2 sm:px-4 py-1 flex items-center justify-between gap-2 flex-shrink-0 shadow-xs border-b ${t.tableBorder}`}>
        {/* Mobile View: Dynamic retractable accordion taking strictly 1 bar height */}
        <div className="md:hidden w-full">
          <MobileSubmenuAccordion
            items={[
              ...(onSelectEngine
                ? [
                    {
                      id: 'motor',
                      label: 'Motor',
                      shortLabel: 'Motor',
                      value: engine,
                      displayValue: engine,
                      icon: <EngineIcon engine={engine} className="w-3.5 h-3.5" />,
                      options: engineOptions,
                      onSelect: (engId: string) => onSelectEngine(engId as EngineType),
                    },
                  ]
                : []),
              ...(onSelectAmbiente
                ? [
                    {
                      id: 'ambiente',
                      label: 'Ambiente',
                      shortLabel: 'Ambiente',
                      value: ambiente,
                      displayValue: ambiente,
                      icon: <Layers className="w-3.5 h-3.5" />,
                      options: ambienteOptions,
                      onSelect: (ambId: string) => onSelectAmbiente(ambId as AmbienteType),
                    },
                  ]
                : []),
              {
                id: 'seccion',
                label: 'Sección',
                shortLabel: 'Sección',
                value: activeTab,
                displayValue: nocTabOptions.find((t) => t.id === activeTab)?.label || activeTab,
                icon: <Sliders className="w-3.5 h-3.5" />,
                options: nocTabOptions,
                onSelect: (tabId: string) => setActiveTab(tabId as any),
              },
            ]}
            theme={theme}
            title="NOC"
          />
        </div>

        {/* Desktop View: Persistent Pills and Tabs */}
        <div className="hidden md:flex items-center gap-1.5 sm:gap-2">
          {/* 1. Viñeta desplegable de Motor */}
          {onSelectEngine && (
            <DropdownPill
              label="Motor"
              value={engine}
              options={engineOptions}
              onSelect={(engId) => onSelectEngine(engId as EngineType)}
              theme={theme}
              icon={<EngineIcon engine={engine} className="w-3.5 h-3.5" />}
            />
          )}

          {/* 2. Viñeta desplegable de Ambiente */}
          {onSelectAmbiente && (
            <DropdownPill
              label="Ambiente"
              value={ambiente}
              options={ambienteOptions}
              onSelect={(ambId) => onSelectAmbiente(ambId as AmbienteType)}
              theme={theme}
              icon={<Layers className="w-3.5 h-3.5" />}
            />
          )}
        </div>

        {/* Desktop Navigation Tabs */}
        <div className="hidden md:flex items-center space-x-1.5 overflow-x-auto scrollbar-none py-0.5">
          {nocTabOptions.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`group px-3 py-1 text-xs transition-all duration-150 border-b-2 flex items-center gap-1.5 whitespace-nowrap cursor-pointer rounded-t-md ${getTabButtonStyle(
                  isActive
                )}`}
              >
                <span className={getTabIconStyle(isActive)}>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Main Dashboard Body - Occupies the entire view */}
      <div className="p-4 space-y-4 w-full flex-1">
        {/* ROW 1: Sleek KPI Strip (5 Shifted Cards + Enlarged Engine Logo on Top Right) */}
        {/* Placed at top level of dashboard so it remains in the same position across submenus and motor changes */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Card 1: Instancias Online */}
          <div className={`${t.cardBg} rounded-lg p-3 flex flex-col justify-between shadow-sm border ${getGlowCardStyle()}`}>
            <div className={`flex items-center justify-between ${t.cardTitle} text-[10px] font-bold uppercase tracking-wider`}>
              <span>Instancias Activas</span>
              <Server className="w-3.5 h-3.5" style={{ color: nonEngineIconColor }} />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className={`text-2xl font-black font-mono ${t.cardMetric}`}>
                {data.onlineDbs}/{data.totalDbs}
              </span>
              <span className={`text-[10px] font-semibold ${t.badgeOk} px-1.5 py-0.5 rounded border`}>
                {((data.onlineDbs / Math.max(1, data.totalDbs)) * 100).toFixed(0)}% UP
              </span>
            </div>
            <div className={`text-[10px] ${t.cardSubtext} font-mono mt-1`}>
              {data.degradedDbs > 0 ? `${data.degradedDbs} degradadas` : 'Sin degradación'}
            </div>
          </div>

          {/* Card 2: CPU & Load Avg */}
          <div className={`${t.cardBg} rounded-lg p-3 flex flex-col justify-between shadow-sm border ${getGlowCardStyle()}`}>
            <div className={`flex items-center justify-between ${t.cardTitle} text-[10px] font-bold uppercase tracking-wider`}>
              <span>CPU Promedio</span>
              <Cpu className="w-3.5 h-3.5" style={{ color: nonEngineIconColor }} />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className={`text-2xl font-black font-mono ${t.cardMetric}`}>
                {data.avgCpuUsedPct.toFixed(0)}%
              </span>
              <span className={`text-[10px] font-semibold ${t.badgeOk} px-1.5 py-0.5 rounded border font-mono`}>
                Load: 1.42
              </span>
            </div>
            <div className={`text-[10px] ${t.cardSubtext} font-mono mt-1`}>RAM Libre: {data.avgRamFreePct.toFixed(0)}%</div>
          </div>

          {/* Card 3: Redundancia & Cluster */}
          <div className={`${t.cardBg} rounded-lg p-3 flex flex-col justify-between shadow-sm border ${getGlowCardStyle()}`}>
            <div className={`flex items-center justify-between ${t.cardTitle} text-[10px] font-bold uppercase tracking-wider`}>
              <span>Redundancia</span>
              <Layers className="w-3.5 h-3.5" style={{ color: nonEngineIconColor }} />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className={`text-2xl font-black font-mono ${t.cardMetric}`}>
                RAC 2-Nodes
              </span>
              <span className={`text-[10px] font-semibold ${t.badgeOk} px-1.5 py-0.5 rounded border`}>
                ALTA
              </span>
            </div>
            <div className={`text-[10px] ${t.cardSubtext} font-mono mt-1`}>Data Guard Sync: OK</div>
          </div>

          {/* Card 4: Sesiones & Bloqueos */}
          <div className={`${t.cardBg} rounded-lg p-3 flex flex-col justify-between shadow-sm border ${getGlowCardStyle()}`}>
            <div className={`flex items-center justify-between ${t.cardTitle} text-[10px] font-bold uppercase tracking-wider`}>
              <span>Bloqueos Activos</span>
              <Lock className="w-3.5 h-3.5" style={{ color: nonEngineIconColor }} />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className={`text-2xl font-black font-mono ${t.cardMetric}`}>
                {data.sessionsBlocking}
              </span>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border font-mono ${t.badgeOk}`}
              >
                {data.sessionsBlocking > 0 ? 'ATENCIÓN' : 'LIMPIO'}
              </span>
            </div>
            <div className={`text-[10px] ${t.cardSubtext} font-mono mt-1`}>
              {data.sessionsActive} / {data.totalSessions} sesiones
            </div>
          </div>

          {/* Card 5: Almacenamiento & Tablespaces */}
          <div className={`${t.cardBg} rounded-lg p-3 flex flex-col justify-between shadow-sm border ${getGlowCardStyle()}`}>
            <div className={`flex items-center justify-between ${t.cardTitle} text-[10px] font-bold uppercase tracking-wider`}>
              <span>Tablespaces & ASM</span>
              <HardDrive className="w-3.5 h-3.5" style={{ color: nonEngineIconColor }} />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className={`text-2xl font-black font-mono ${t.cardMetric}`}>
                {data.avgFilesystemUsedPct.toFixed(0)}%
              </span>
              <span className={`text-[10px] font-semibold ${t.badgeOk} px-1.5 py-0.5 rounded border`}>
                {Math.round(totalStorageGb - usedStorageGb).toLocaleString()} GB lib
              </span>
            </div>
            <div className={`text-[10px] ${t.cardSubtext} font-mono mt-1`}>
              {data.atRiskTablespacesCount > 0
                ? `⚠ ${data.atRiskTablespacesCount} al >85%`
                : 'Capacidad nominal'}
            </div>
          </div>

          {/* Card 6: Motor Activo - Aumentado +35% a todos los motores y +50% a SQL Server en interfaz Monitoreo */}
          <div className={`${t.cardBg} rounded-lg p-2.5 sm:p-3 flex flex-col justify-between shadow-sm border ${getGlowCardStyle()} h-full min-h-[105px] sm:min-h-[115px]`}>
            <div className="flex items-center justify-end">
              <Database className="w-3.5 h-3.5 opacity-80" style={{ color: nonEngineIconColor }} />
            </div>
            <div className="my-auto flex items-center justify-center py-1 px-1 w-full overflow-visible">
              <EngineLogo
                engine={engine}
                size="noc"
                showText={true}
                customScale={String(engine).toUpperCase().includes('SQL') ? 'scale-[1.50]' : 'scale-[1.35]'}
                isDark={isThemeDark(theme)}
                className={`${String(engine).toUpperCase().includes('SQL') ? 'h-12 sm:h-14 md:h-15' : 'h-10 sm:h-11 md:h-12'} w-auto max-w-full transition-transform`}
              />
            </div>
            <div className="h-0.5" />
          </div>
        </div>

        {/* TAB 1: RESUMEN EJECUTIVO NOC */}
        {activeTab === 'RESUMEN' && (
          <div className="space-y-4">
        {/* ROW 2: 3-COLUMN MISSION CONTROL GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* COLUMN 1: Health Dials Gauge Card (Exact match to Image 3) (4 cols) */}
          <div className="lg:col-span-4 flex flex-col">
            <HealthDialsCard
              engineName={engine}
              engineLabel={config.label}
              onlineDbs={data.onlineDbs}
              totalDbs={data.totalDbs}
              degradedDbs={data.degradedDbs}
              healthPercent={data.globalHealthScore}
              theme={theme}
            />
          </div>

          {/* COLUMN 2: Cluster Nodes / Instancias with PROMINENT IP ADDRESSES (5 cols) */}
          <div className={`lg:col-span-5 ${t.cardBg} rounded-lg p-4 flex flex-col justify-between shadow-sm border ${t.tableBorder}`}>
            <div className={`flex items-center justify-between border-b ${t.tableBorder} pb-2.5`}>
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4" style={{ color: nonEngineIconColor }} />
                <h2 className={`font-bold text-sm ${t.pageText}`}>
                  Instancias, Nodos RAC & Direcciones IP ({engineHosts.length})
                </h2>
              </div>
              <button
                onClick={onViewInventory}
                className={`text-xs font-bold ${t.tableLink} flex items-center gap-1 transition-colors cursor-pointer`}
              >
                <span>Ver tabla completa</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* List of Instance / Node Cards */}
            <div className="my-3 space-y-2.5 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
              {engineHosts.map((host) => {
                const isOnline = host.status.toLowerCase() === 'online';
                const isCopied = copiedIp === host.ip;

                return (
                  <div
                    key={host.id}
                    onClick={() => onSelectHost && onSelectHost(host)}
                    className={`p-3 ${t.cardInnerBg} border ${t.tableBorder} hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-all cursor-pointer flex flex-col gap-2 group shadow-2xs`}
                  >
                    {/* Top Row: DB, Hostname & Status */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`font-bold text-sm truncate ${t.pageText}`}>{host.db}</span>
                        <span className={`text-[10px] font-mono ${t.cardSubtext} truncate`}>({host.hostname})</span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 font-mono ${t.badgeOk}`}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: isOnline ? t.colors.indicador : '#ef4444' }}
                          />
                          <span>{host.status.toUpperCase()}</span>
                        </span>

                        {host.rac && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${t.badgeOk} font-mono`}>
                            {host.rac}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Middle Row: Prominent IP Badges */}
                    <div className={`flex items-center justify-between ${t.cardBg} border ${t.tableBorder} px-2.5 py-1.5 rounded`}>
                      <div className="flex items-center gap-2 font-mono text-xs">
                        <span className={`${t.cardSubtext} text-[10px] uppercase font-bold`}>IP:</span>
                        <span className={`font-bold tracking-wide ${t.cardMetric}`}>{host.ip}</span>
                        {host.ip_servidor && host.ip_servidor !== host.ip && (
                          <span className={`${t.cardSubtext} text-[11px] hidden sm:inline`}>
                            (SRV: {host.ip_servidor})
                          </span>
                        )}
                        <span className={t.cardSubtext}>:{host.puerto}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => handleCopyIp(host.ip, e)}
                          title="Copiar dirección IP"
                          className={`p-1 rounded ${t.cardSubtext} hover:opacity-100 transition-colors cursor-pointer`}
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5" style={{ color: t.colors.indicador }} /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {/* Bottom Row: Metrics & Action Buttons */}
                    <div className={`flex items-center justify-between text-[11px] font-mono ${t.cardSubtext} pt-1 border-t ${t.tableBorder}`}>
                      <div className="flex items-center gap-3">
                        <span>SO: <strong className={t.isDark ? 'text-slate-300' : 'text-slate-700'}>{host.so}</strong></span>
                        <span>Ver: <strong className={t.isDark ? 'text-slate-300' : 'text-slate-700'}>{host.version}</strong></span>
                        <span>Amb: <strong style={{ color: t.colors.indicador }}>{host.ambiente}</strong></span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onSelectHost) onSelectHost(host);
                          }}
                          className={`px-2 py-0.5 rounded ${t.btnSecondary} text-[10px] font-bold transition-colors cursor-pointer`}
                        >
                          Ver en Tabla
                        </button>
                        {onOpenWorkspace && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenWorkspace(host);
                            }}
                            className={`px-2 py-0.5 rounded ${t.btnPrimary} text-[10px] font-bold transition-colors cursor-pointer`}
                          >
                            Consola
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom summary note */}
            <div className={`text-[11px] font-mono ${t.cardSubtext} pt-2 border-t ${t.tableBorder} flex items-center justify-between`}>
              <span>{engineHosts.length} servidores configurados</span>
              <span className="font-bold" style={{ color: t.colors.indicador }}>100% alcanzables por ping/SSH</span>
            </div>
          </div>

          {/* COLUMN 3: Filesystem & Storage Diskgroups ASM (3 cols) */}
          <div className={`lg:col-span-3 ${t.cardBg} rounded-lg p-4 flex flex-col justify-between shadow-sm border ${t.tableBorder}`}>
            <div className={`flex items-center justify-between border-b ${t.tableBorder} pb-2.5`}>
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4" style={{ color: nonEngineIconColor }} />
                <h2 className={`font-bold text-sm ${t.pageText}`}>Filesystem & ASM</h2>
              </div>
              <span className="text-[10px] font-mono font-bold" style={{ color: t.colors.indicador }}>Total: {totalStorageGb} GB</span>
            </div>

            {/* Storage Progress Bars */}
            <div className="my-3 space-y-3.5">
              {data.filesystems.map((fs, fsIdx) => {
                const usedPct = fs.usedPct;
                const isHigh = usedPct >= 85;
                const isWarning = usedPct >= 75 && usedPct < 85;

                return (
                  <div key={`${fs.mount}-${fsIdx}`} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span
                        className={`font-bold truncate max-w-[140px] ${t.isDark ? 'text-slate-200' : 'text-slate-800'}`}
                        title={fs.mount}
                      >
                        {fs.mount}
                      </span>
                      <span
                        className={`font-bold px-1.5 py-0.5 rounded text-[11px] font-mono ${
                          isHigh
                            ? 'text-rose-600 bg-rose-50 border border-rose-200'
                            : isWarning
                            ? 'text-amber-600 bg-amber-50 border border-amber-200'
                            : t.badgeOk
                        }`}
                      >
                        {usedPct}%
                      </span>
                    </div>

                    <div
                      className="w-full h-2 rounded-full overflow-hidden border"
                      style={{
                        backgroundColor: chartPalette.trackStroke,
                        borderColor: chartPalette.colors.borde,
                      }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${usedPct}%`,
                          backgroundColor: isHigh ? chartPalette.alertCrit : isWarning ? chartPalette.alertWarn : chartPalette.indicator,
                        }}
                      />
                    </div>

                    <div className={`text-[10px] font-mono ${t.cardSubtext} flex items-center justify-between`}>
                      <span>{fs.usedGb} / {fs.totalGb} GB</span>
                      <span>Libre: <strong className={t.isDark ? 'text-slate-200' : 'text-slate-800'}>{fs.freeGb} GB</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Fast Recovery Area (FRA) Widget */}
            <div className={`border-t ${t.subnavBorder} pt-3`}>
              <div className={`${t.cardInnerBg} p-2.5 rounded-lg flex items-center justify-between`}>
                <div>
                  <div className="text-xs font-bold text-amber-500 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span>Área FRA (Fast Recovery)</span>
                  </div>
                  <div className={`text-[10px] font-mono ${t.cardSubtext} mt-0.5`}>
                    {data.fraUsedGb} de {data.fraTotalGb} GB ({data.fraUsedPct}%)
                  </div>
                </div>

                <span className="text-xs font-mono font-bold text-amber-500 bg-amber-950/20 px-2 py-1 rounded border border-amber-500/40">
                  {data.archivelogMode === 'ENABLED' ? 'Archivelog OK' : 'No Archive'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 2.5: MISSION CONTROL FLEET TELEMETRY CHART (CPU & LATENCIA EN TIEMPO REAL) */}
        <div className={`${t.cardBg} rounded-lg p-3.5 border ${t.tableBorder} shadow-sm space-y-2`}>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-inherit">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4" style={{ color: nonEngineIconColor }} />
              <h2 className={`font-bold text-xs sm:text-sm ${t.pageText}`}>
                Tendencia de Telemetría Operativa (CPU Flota & Latencia de Consultas - 24h)
              </h2>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${t.badgeOk}`}>
                12 Intervalos de Muestreo
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: chartPalette.series[0] }} />
                <span className={t.cardSubtext}>CPU Flota (%)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: chartPalette.series[1] }} />
                <span className={t.cardSubtext}>Latencia (ms)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-0.5 border-t-2 border-dashed" style={{ borderColor: chartPalette.slaTarget }} />
                <span style={{ color: chartPalette.slaTarget }} className="font-bold">SLA (15ms)</span>
              </div>
            </div>
          </div>

          <div className="w-full h-36 sm:h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={telemetryHistory} margin={{ top: 8, right: 15, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id={`gradResumenCpu-${theme}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartPalette.series[0]} stopOpacity={chartPalette.isDark ? 0.45 : 0.25} />
                    <stop offset="95%" stopColor={chartPalette.series[0]} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id={`gradResumenLat-${theme}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartPalette.series[1]} stopOpacity={chartPalette.isDark ? 0.45 : 0.25} />
                    <stop offset="95%" stopColor={chartPalette.series[1]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={chartPalette.gridStroke}
                  opacity={chartPalette.isDark ? 0.65 : 0.85}
                  vertical={false}
                />
                <XAxis
                  dataKey="time"
                  stroke={chartPalette.textSub}
                  tick={{ fill: chartPalette.textSub, fontSize: 10, fontFamily: 'monospace' }}
                  tickLine={{ stroke: chartPalette.gridStroke }}
                />
                <YAxis
                  stroke={chartPalette.textSub}
                  tick={{ fill: chartPalette.textSub, fontSize: 10, fontFamily: 'monospace' }}
                  tickLine={{ stroke: chartPalette.gridStroke }}
                />
                <Tooltip content={<CustomTelemetryTooltip />} />
                <ReferenceLine
                  y={15}
                  stroke={chartPalette.slaTarget}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: 'SLA 15ms',
                    fill: chartPalette.slaTarget,
                    fontSize: 10,
                    position: 'insideTopRight',
                    fontFamily: 'monospace',
                    fontWeight: 700,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="cpuPct"
                  name="CPU Utilizado"
                  stroke={chartPalette.series[0]}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill={`url(#gradResumenCpu-${theme})`}
                />
                <Area
                  type="monotone"
                  dataKey="latencyMs"
                  name="Latencia Consultas"
                  stroke={chartPalette.series[1]}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill={`url(#gradResumenLat-${theme})`}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ROW 3: SESSIONS, TOP SQL & REAL-TIME LOGS (2 COLUMNS) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Top SQL Wait Events & Active Sessions (6 cols) */}
          <div className={`lg:col-span-6 ${t.cardBg} rounded-lg p-4 shadow-sm border ${t.tableBorder} flex flex-col justify-between`}>
            <div className={`flex items-center justify-between border-b ${t.tableBorder} pb-2.5`}>
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4" style={{ color: nonEngineIconColor }} />
                <h2 className={`font-bold text-sm ${t.pageText}`}>Top 5 Esperas & Consultas SQL de Mayor Impacto</h2>
              </div>
              <span className={`text-[10px] font-mono ${t.cardSubtext}`}>AWR Snapshot</span>
            </div>

            {/* Top SQL List */}
            <div className="my-3 space-y-2.5">
              {topQueries.map((sql, idx) => {
                const barColor = chartPalette.series[idx % chartPalette.series.length];

                return (
                  <div key={sql.id || `${sql.sqlId}-${idx}`} className={`${t.cardInnerBg} p-2.5 rounded space-y-1 border ${t.tableBorder}`}>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold ${t.cardMetric}`}>{sql.sqlId}</span>
                        {sql.blockedSid && (
                          <span className="text-[10px] opacity-80 font-mono" style={{ color: t.colors.indicador }}>
                            (Bloq: {sql.blockedSid})
                          </span>
                        )}
                        <span className="font-semibold">{sql.queryType}</span>
                        <span className={`text-[10px] ${t.cardSubtext}`}>({sql.dbName})</span>
                      </div>
                      <span className="font-bold" style={{ color: barColor }}>{sql.cpuTimeMs} ms CPU</span>
                    </div>

                    <div
                      className="w-full border h-1.5 rounded-full overflow-hidden"
                      style={{
                        backgroundColor: chartPalette.trackStroke,
                        borderColor: chartPalette.colors.borde,
                      }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, (sql.cpuTimeMs / 600) * 100)}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>

                    <div className={`flex items-center justify-between text-[10px] font-mono ${t.cardSubtext}`}>
                      <span>Evento de espera: <strong className={t.isDark ? 'text-slate-300' : 'text-slate-700'}>{sql.waitEvent}</strong></span>
                      <span>Ejecuciones: {sql.executionsPerHour}/h</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={`border-t ${t.tableBorder} pt-2 text-[11px] font-mono ${t.cardSubtext} flex items-center justify-between`}>
              <span>Sesiones activas: {data.sessionsActive} / {data.totalSessions}</span>
              <span className="font-bold" style={{ color: t.colors.indicador }}>0 deadlock detectados</span>
            </div>
          </div>

          {/* Right: Real-time Alert Log & NOC Event Stream (6 cols) */}
          <div className={`lg:col-span-6 ${t.cardBg} rounded-lg p-4 shadow-sm border ${t.tableBorder} flex flex-col justify-between`}>
            <div className={`flex items-center justify-between border-b ${t.tableBorder} pb-2.5`}>
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4" style={{ color: nonEngineIconColor }} />
                <h2 className={`font-bold text-sm ${t.pageText}`}>Alert Log & Eventos del Catálogo en Vivo</h2>
              </div>
              <span className="text-[10px] font-mono flex items-center gap-1 font-bold" style={{ color: t.colors.indicador }}>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: t.colors.indicador }} />
                <span>STREAM ACTIVO</span>
              </span>
            </div>

            {/* Terminal Feed */}
            <div className={`my-3 ${t.cardInnerBg} border ${t.tableBorder} ${t.pageText} rounded p-3 font-mono text-xs space-y-1.5 max-h-[240px] overflow-y-auto scrollbar-thin`}>
              <div className="opacity-50 text-[11px]">
                --- Catálogo INVENTARIODB.BASES_DE_DATOS @ 10.100.8.93 ---
              </div>
              <div className="flex items-center gap-2">
                <span className="opacity-50">[{currentTime}]</span>
                <span>[CHECKPOINT_OK] Instancias sincronizadas. RFS transmitiendo archivelogs sin retraso.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="opacity-50">[{currentTime}]</span>
                <span>[INFO] ASM Diskgroups +DATA y +RECO montados en modo CLUSTER RAC.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="opacity-50">[{lastCheckTime}]</span>
                <span>[HEALTH] Disponibilidad de {data.totalDbs} instancias evaluada al {data.globalHealthScore.toFixed(0)}%.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="opacity-50">[{currentTime}]</span>
                <span>[NET] Pool de conexiones JDBC en 10.100.8.93:1521/P_BIPDB disponible.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="opacity-50">[{currentTime}]</span>
                <span>[AUDIT] Monitoreo SOX / PCI activo en esquemas críticos.</span>
              </div>
            </div>

            {/* Quick Actions Footer */}
            <div className={`border-t ${t.tableBorder} pt-2 flex items-center justify-between`}>
              <span className={`text-[11px] font-mono ${t.cardSubtext}`}>
                Último refresco: {currentTime}
              </span>
              <button
                onClick={onViewInventory}
                className={`px-3 py-1 ${t.btnSecondary} rounded text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer`}
              >
                <span>Ir al Inventario de Servidores & IPs</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
        )}

        {/* TAB 2: INSTANCIAS & IPs */}
        {activeTab === 'INSTANCIAS' && (
          <div className="space-y-4">
            {/* Search and Summary Control Bar */}
            <div className={`${t.cardBg} rounded-lg p-3 shadow-sm border ${t.tableBorder} flex flex-wrap items-center justify-between gap-3`}>
              <div className="flex items-center gap-2 flex-1 min-w-[280px]">
                <div className={`flex items-center gap-2 flex-1 ${t.cardInnerBg} border ${t.tableBorder} rounded-md px-3 py-1.5 text-xs`}>
                  <Search className="w-3.5 h-3.5 opacity-60" />
                  <input
                    type="text"
                    value={instanceSearch}
                    onChange={(e) => setInstanceSearch(e.target.value)}
                    placeholder="Filtrar por Base de Datos, IP, Hostname, OS o RAC..."
                    className="bg-transparent border-none outline-none w-full font-mono text-xs placeholder:opacity-50"
                  />
                  {instanceSearch && (
                    <button
                      onClick={() => setInstanceSearch('')}
                      className="text-[10px] opacity-60 hover:opacity-100 font-bold"
                    >
                      Limpiar
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono">
                <span className={t.cardSubtext}>
                  Mostrando: <strong className={t.cardMetric}>{filteredEngineHosts.length}</strong> de {engineHosts.length}
                </span>
                <span className={`px-2 py-0.5 rounded font-bold ${t.badgeOk}`}>
                  {data.onlineDbs} ONLINE
                </span>
                {data.degradedDbs > 0 && (
                  <span className="px-2 py-0.5 rounded font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    {data.degradedDbs} ALERTA
                  </span>
                )}
              </div>
            </div>

            {/* Grid of Instance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredEngineHosts.map((host) => {
                const isOnline = host.status.toLowerCase() === 'online';
                const isCopied = copiedIp === host.ip;

                return (
                  <div
                    key={host.id}
                    onClick={() => onSelectHost && onSelectHost(host)}
                    className={`${t.cardBg} rounded-lg p-4 shadow-sm border ${t.tableBorder} hover:border-slate-400 dark:hover:border-slate-500 transition-all cursor-pointer flex flex-col justify-between gap-3`}
                  >
                    <div>
                      {/* Top Row: DB, Host, Status */}
                      <div className="flex items-center justify-between">
                        <div className="min-w-0">
                          <span className={`font-black text-base ${t.pageText} truncate block`}>{host.db}</span>
                          <span className={`text-[11px] font-mono ${t.cardSubtext} truncate block`}>{host.hostname}</span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1.5 font-mono ${
                            isOnline ? t.badgeOk : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                          }`}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: isOnline ? t.colors.indicador : '#ef4444' }}
                          />
                          <span>{host.status.toUpperCase()}</span>
                        </span>
                      </div>

                      {/* IP Banner */}
                      <div className={`mt-3 ${t.cardInnerBg} border ${t.tableBorder} p-2.5 rounded-md flex items-center justify-between`}>
                        <div className="font-mono text-xs">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase opacity-60">IP:</span>
                            <span className={`font-bold tracking-wide ${t.cardMetric}`}>{host.ip}</span>
                            <span className={t.cardSubtext}>:{host.puerto}</span>
                          </div>
                          {host.ip_servidor && host.ip_servidor !== host.ip && (
                            <div className={`text-[10px] ${t.cardSubtext} mt-0.5`}>
                              SRV: {host.ip_servidor}
                            </div>
                          )}
                        </div>

                        <button
                          onClick={(e) => handleCopyIp(host.ip, e)}
                          title="Copiar IP"
                          className={`p-1.5 rounded ${t.btnSecondary} transition-colors cursor-pointer text-xs font-mono flex items-center gap-1`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" style={{ color: t.colors.indicador }} />
                              <span className="text-[10px]">Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span className="text-[10px]">Copiar</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Metadata Specs */}
                      <div className={`mt-3 grid grid-cols-2 gap-2 text-xs font-mono ${t.cardSubtext}`}>
                        <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                          <span className="text-[10px] opacity-75 block">SISTEMA OP.</span>
                          <strong className={t.isDark ? 'text-slate-200' : 'text-slate-800'}>{host.so}</strong>
                        </div>
                        <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                          <span className="text-[10px] opacity-75 block">VERSIÓN BD</span>
                          <strong className={t.isDark ? 'text-slate-200' : 'text-slate-800'}>{host.version}</strong>
                        </div>
                        <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                          <span className="text-[10px] opacity-75 block">CLUSTER / RAC</span>
                          <strong style={{ color: t.colors.indicador }}>{host.rac || 'Standalone'}</strong>
                        </div>
                        <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                          <span className="text-[10px] opacity-75 block">AMBIENTE</span>
                          <strong style={{ color: t.colors.indicador }}>{host.ambiente}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Footer */}
                    <div className={`pt-3 border-t ${t.tableBorder} flex items-center justify-between`}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectHost) onSelectHost(host);
                        }}
                        className={`px-3 py-1 rounded ${t.btnSecondary} text-xs font-bold transition-colors cursor-pointer`}
                      >
                        Ver en Tabla
                      </button>
                      {onOpenWorkspace && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenWorkspace(host);
                          }}
                          className={`px-3 py-1 rounded ${t.btnPrimary} text-xs font-bold transition-colors cursor-pointer`}
                        >
                          Abrir Consola
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: ESPACIO, FILESYSTEM & ASM */}
        {activeTab === 'STORAGE' && (
          <div className="space-y-4">
            {/* Storage Summary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className={`${t.cardBg} rounded-lg p-3 border ${t.tableBorder}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${t.cardTitle}`}>Capacidad Total ASM</span>
                <div className={`text-2xl font-black font-mono mt-1 ${t.cardMetric}`}>{totalStorageGb.toLocaleString()} GB</div>
                <span className={`text-[10px] font-mono ${t.cardSubtext}`}>Consolidado catálogo</span>
              </div>
              <div className={`${t.cardBg} rounded-lg p-3 border ${t.tableBorder}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${t.cardTitle}`}>Espacio Utilizado</span>
                <div className={`text-2xl font-black font-mono mt-1 ${t.cardMetric}`}>{usedStorageGb.toLocaleString()} GB</div>
                <span className={`text-[10px] font-mono font-bold ${t.badgeOk} px-1.5 py-0.5 rounded`}>
                  {data.avgFilesystemUsedPct.toFixed(1)}% utilizado
                </span>
              </div>
              <div className={`${t.cardBg} rounded-lg p-3 border ${t.tableBorder}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${t.cardTitle}`}>Espacio Disponible</span>
                <div className={`text-2xl font-black font-mono mt-1 ${t.cardMetric}`}>
                  {Math.round(totalStorageGb - usedStorageGb).toLocaleString()} GB
                </div>
                <span className={`text-[10px] font-mono ${t.cardSubtext}`}>Margen operativo nominal</span>
              </div>
              <div className={`${t.cardBg} rounded-lg p-3 border ${t.tableBorder}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${t.cardTitle}`}>Área FRA (Fast Recovery)</span>
                <div className={`text-2xl font-black font-mono mt-1 ${t.cardMetric}`}>{data.fraUsedPct}%</div>
                <span className={`text-[10px] font-mono ${t.cardSubtext}`}>{data.fraUsedGb} de {data.fraTotalGb} GB</span>
              </div>
            </div>

            {/* Diskgroups & Filesystems Detail Matrix */}
            <div className={`${t.cardBg} rounded-lg p-4 border ${t.tableBorder} shadow-sm space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-inherit">
                <div className="flex items-center gap-2">
                  <HardDrive className="w-4 h-4" style={{ color: nonEngineIconColor }} />
                  <h2 className={`font-bold text-sm ${t.pageText}`}>
                    Capacidad & Distribución de Almacenamiento ASM (GB Asignados vs Disponibles)
                  </h2>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: chartPalette.series[0] }} />
                    <span className={t.cardSubtext}>Espacio Utilizado</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: chartPalette.series[1] }} />
                    <span className={t.cardSubtext}>Espacio Libre</span>
                  </span>
                </div>
              </div>

              {/* High-Readability Storage Bar Chart */}
              <div className="w-full h-56 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={storageChartData}
                    margin={{ top: 10, right: 15, left: -10, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={chartPalette.gridStroke}
                      opacity={chartPalette.isDark ? 0.65 : 0.85}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      stroke={chartPalette.textSub}
                      tick={{ fill: chartPalette.text, fontSize: 11, fontFamily: 'monospace', fontWeight: 600 }}
                      tickLine={{ stroke: chartPalette.gridStroke }}
                    />
                    <YAxis
                      stroke={chartPalette.textSub}
                      tick={{ fill: chartPalette.textSub, fontSize: 10, fontFamily: 'monospace' }}
                      tickLine={{ stroke: chartPalette.gridStroke }}
                      unit=" GB"
                    />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Bar
                      dataKey="usedGb"
                      name="Espacio Utilizado"
                      fill={chartPalette.series[0]}
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="freeGb"
                      name="Espacio Libre"
                      fill={chartPalette.series[1]}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="pt-2 border-t border-inherit">
                <h3 className={`text-xs font-bold uppercase tracking-wider mb-2 ${t.cardSubtext}`}>
                  Desglose Detallado de Puntos de Montaje & Diskgroups
                </h3>

                <div className="space-y-3">
                  {data.filesystems.map((fs, idx) => {
                    const usedPct = fs.usedPct;
                    const isHigh = usedPct >= 85;
                    const isWarning = usedPct >= 75 && usedPct < 85;
                    const barFillColor = isHigh
                      ? chartPalette.alertCrit
                      : isWarning
                      ? chartPalette.alertWarn
                      : chartPalette.series[0];

                    return (
                      <div key={`${fs.mount}-${idx}`} className={`${t.cardInnerBg} p-3 rounded-lg border ${t.tableBorder} space-y-2`}>
                        <div className="flex items-center justify-between text-xs font-mono">
                          <div className="flex items-center gap-2">
                            <span className={`font-bold ${t.isDark ? 'text-slate-200' : 'text-slate-800'}`}>{fs.mount}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded ${t.cardBg} border ${t.tableBorder} ${t.cardSubtext}`}>
                              {fs.mount.startsWith('+') ? 'ASM Diskgroup' : 'Filesystem OS'}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={t.cardSubtext}>{fs.usedGb} de {fs.totalGb} GB</span>
                            <span
                              className={`font-bold px-2 py-0.5 rounded text-xs ${
                                isHigh
                                  ? 'text-rose-500 bg-rose-500/10 border border-rose-500/30'
                                  : isWarning
                                  ? 'text-amber-500 bg-amber-500/10 border border-amber-500/30'
                                  : t.badgeOk
                              }`}
                            >
                              {usedPct}%
                            </span>
                          </div>
                        </div>

                        <div
                          className="w-full border h-2 rounded-full overflow-hidden"
                          style={{
                            backgroundColor: chartPalette.trackStroke,
                            borderColor: chartPalette.colors.borde,
                          }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${usedPct}%`,
                              backgroundColor: barFillColor,
                            }}
                          />
                        </div>

                        <div className={`flex items-center justify-between text-[11px] font-mono ${t.cardSubtext}`}>
                          <span>Libre: <strong className={t.isDark ? 'text-slate-200' : 'text-slate-800'}>{fs.freeGb} GB</strong></span>
                          <span>Estado: <strong className="text-emerald-500 font-bold">ONLINE (Mount: Read/Write)</strong></span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: RENDIMIENTO & SESIONES */}
        {activeTab === 'PERFORMANCE' && (
          <div className="space-y-4">
            {/* Performance KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className={`${t.cardBg} rounded-lg p-3 border ${t.tableBorder}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${t.cardTitle}`}>CPU Promedio</span>
                <div className={`text-2xl font-black font-mono mt-1 ${t.cardMetric}`}>{data.avgCpuUsedPct.toFixed(0)}%</div>
                <span className={`text-[10px] font-mono ${t.cardSubtext}`}>Load Avg: 1.42</span>
              </div>
              <div className={`${t.cardBg} rounded-lg p-3 border ${t.tableBorder}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${t.cardTitle}`}>RAM Libre</span>
                <div className={`text-2xl font-black font-mono mt-1 ${t.cardMetric}`}>{data.avgRamFreePct.toFixed(0)}%</div>
                <span className={`text-[10px] font-mono ${t.cardSubtext}`}>Buffers & Cache OK</span>
              </div>
              <div className={`${t.cardBg} rounded-lg p-3 border ${t.tableBorder}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${t.cardTitle}`}>Sesiones Activas</span>
                <div className={`text-2xl font-black font-mono mt-1 ${t.cardMetric}`}>{data.sessionsActive} / {data.totalSessions}</div>
                <span className={`text-[10px] font-mono ${t.cardSubtext}`}>Pool conexiones estable</span>
              </div>
              <div className={`${t.cardBg} rounded-lg p-3 border ${t.tableBorder}`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${t.cardTitle}`}>Bloqueos Concurrentes</span>
                <div className={`text-2xl font-black font-mono mt-1 ${t.cardMetric}`}>{data.sessionsBlocking}</div>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border font-mono ${t.badgeOk}`}>
                  {data.sessionsBlocking > 0 ? 'ATENCIÓN' : 'LIMPIO'}
                </span>
              </div>
            </div>

            {/* Interactive Performance Multi-Line Telemetry Chart */}
            <div className={`${t.cardBg} rounded-lg p-4 border ${t.tableBorder} shadow-sm space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-inherit">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4" style={{ color: nonEngineIconColor }} />
                  <div>
                    <h2 className={`font-bold text-sm ${t.pageText}`}>
                      Telemetría de Rendimiento en Tiempo Real (Flota 24 Horas)
                    </h2>
                    <p className={`text-[11px] font-mono ${t.cardSubtext}`}>
                      Medición continua de CPU, latencia, I/O wait, concurrencia de sesiones y throughput
                    </p>
                  </div>
                </div>

                {/* Metric Toggles adhering to the theme's 6 colors */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {chartPalette.metricSeries.map((ms) => {
                    const isVisible = perfSeriesVisible[ms.key as keyof typeof perfSeriesVisible];
                    return (
                      <button
                        key={ms.key}
                        onClick={() => togglePerfSeries(ms.key as any)}
                        className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                          isVisible
                            ? 'shadow-xs'
                            : 'opacity-40 hover:opacity-75'
                        }`}
                        style={{
                          backgroundColor: isVisible ? `${ms.color}18` : 'transparent',
                          borderColor: isVisible ? ms.color : chartPalette.colors.borde,
                          color: isVisible ? (chartPalette.isDark ? '#f8fafc' : chartPalette.text) : chartPalette.textSub,
                        }}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{
                            backgroundColor: isVisible ? ms.color : 'transparent',
                            border: `1.5px solid ${ms.color}`,
                          }}
                        />
                        <span>{ms.badge}</span>
                        <span className="hidden sm:inline text-[10px] font-normal opacity-85">({ms.unit})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Chart Container */}
              <div className="w-full h-72 sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={telemetryHistory}
                    margin={{ top: 15, right: 25, left: -10, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={chartPalette.gridStroke}
                      opacity={chartPalette.isDark ? 0.65 : 0.85}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="time"
                      stroke={chartPalette.textSub}
                      tick={{ fill: chartPalette.textSub, fontSize: 11, fontFamily: 'monospace' }}
                      tickLine={{ stroke: chartPalette.gridStroke }}
                    />
                    <YAxis
                      yAxisId="left"
                      stroke={chartPalette.textSub}
                      tick={{ fill: chartPalette.textSub, fontSize: 10, fontFamily: 'monospace' }}
                      tickLine={{ stroke: chartPalette.gridStroke }}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke={chartPalette.textSub}
                      tick={{ fill: chartPalette.textSub, fontSize: 10, fontFamily: 'monospace' }}
                      tickLine={{ stroke: chartPalette.gridStroke }}
                    />
                    <Tooltip content={<CustomTelemetryTooltip />} />

                    {/* SLA and Warning Reference Lines */}
                    <ReferenceLine
                      yAxisId="left"
                      y={15}
                      stroke={chartPalette.slaTarget}
                      strokeDasharray="4 4"
                      strokeWidth={1.5}
                      label={{
                        value: 'SLA Latencia 15ms',
                        fill: chartPalette.slaTarget,
                        fontSize: 10,
                        position: 'insideTopRight',
                        fontFamily: 'monospace',
                        fontWeight: 700,
                      }}
                    />

                    {/* Render visible measurement lines with 6 theme colors */}
                    {perfSeriesVisible.cpu && (
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="cpuPct"
                        name="CPU Utilizado"
                        stroke={chartPalette.series[0]}
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: chartPalette.series[0], stroke: chartPalette.cardBg, strokeWidth: 1.5 }}
                        activeDot={{ r: 5, stroke: chartPalette.text, strokeWidth: 2 }}
                      />
                    )}
                    {perfSeriesVisible.latency && (
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="latencyMs"
                        name="Latencia Consultas"
                        stroke={chartPalette.series[1]}
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: chartPalette.series[1], stroke: chartPalette.cardBg, strokeWidth: 1.5 }}
                        activeDot={{ r: 5, stroke: chartPalette.text, strokeWidth: 2 }}
                      />
                    )}
                    {perfSeriesVisible.ioWait && (
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="ioWaitMs"
                        name="Espera I/O Disco"
                        stroke={chartPalette.series[2]}
                        strokeWidth={2}
                        dot={{ r: 3, fill: chartPalette.series[2], stroke: chartPalette.cardBg, strokeWidth: 1.5 }}
                        activeDot={{ r: 5, stroke: chartPalette.text, strokeWidth: 2 }}
                      />
                    )}
                    {perfSeriesVisible.tps && (
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="tps"
                        name="Throughput TPS"
                        stroke={chartPalette.series[3]}
                        strokeWidth={2}
                        dot={{ r: 3, fill: chartPalette.series[3], stroke: chartPalette.cardBg, strokeWidth: 1.5 }}
                        activeDot={{ r: 5, stroke: chartPalette.text, strokeWidth: 2 }}
                      />
                    )}
                    {perfSeriesVisible.sessions && (
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="sessions"
                        name="Sesiones Activas"
                        stroke={chartPalette.series[4]}
                        strokeWidth={2}
                        dot={{ r: 3, fill: chartPalette.series[4], stroke: chartPalette.cardBg, strokeWidth: 1.5 }}
                        activeDot={{ r: 5, stroke: chartPalette.text, strokeWidth: 2 }}
                      />
                    )}
                    {perfSeriesVisible.locks && (
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="lockWaitMs"
                        name="Contención de Bloqueos"
                        stroke={chartPalette.series[5]}
                        strokeWidth={2}
                        strokeDasharray="4 2"
                        dot={{ r: 3, fill: chartPalette.series[5], stroke: chartPalette.cardBg, strokeWidth: 1.5 }}
                        activeDot={{ r: 5, stroke: chartPalette.text, strokeWidth: 2 }}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Quick Telemetry Footnotes & Measurement Badges */}
              <div className={`pt-2 border-t ${t.tableBorder} grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono`}>
                <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                  <span className="text-[10px] opacity-75 block">P95 LATENCIA</span>
                  <strong style={{ color: chartPalette.series[1] }}>14.8 ms (Cumple SLA)</strong>
                </div>
                <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                  <span className="text-[10px] opacity-75 block">PICO CPU FLOTA</span>
                  <strong style={{ color: chartPalette.series[0] }}>62% (Estable)</strong>
                </div>
                <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                  <span className="text-[10px] opacity-75 block">THROUGHPUT PICO</span>
                  <strong style={{ color: chartPalette.series[3] }}>3,120 TPS</strong>
                </div>
                <div className={`${t.cardInnerBg} p-2 rounded border ${t.tableBorder}`}>
                  <span className="text-[10px] opacity-75 block">DEADLOCKS / BLOQUEOS</span>
                  <strong style={{ color: chartPalette.slaTarget }}>0 críticos detectados</strong>
                </div>
              </div>
            </div>

            {/* Top Wait Events & Queries */}
            <div className={`${t.cardBg} rounded-lg p-4 border ${t.tableBorder}`}>
              <h2 className={`font-bold text-sm ${t.pageText} mb-3 flex items-center gap-2`}>
                <Cpu className="w-4 h-4" style={{ color: nonEngineIconColor }} />
                <span>Top Consultas y Eventos de Espera de Mayor Impacto</span>
              </h2>

              <div className="space-y-3">
                {topQueries.map((sql, idx) => {
                  const barColor = chartPalette.series[idx % chartPalette.series.length];
                  return (
                    <div key={sql.id || idx} className={`${t.cardInnerBg} p-3 rounded-lg border ${t.tableBorder} space-y-2`}>
                      <div className="flex items-center justify-between text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${t.cardMetric}`}>{sql.sqlId}</span>
                          <span className="font-semibold">{sql.queryType}</span>
                          <span className={`text-[10px] ${t.cardSubtext}`}>({sql.dbName})</span>
                        </div>
                        <span className="font-bold" style={{ color: barColor }}>{sql.cpuTimeMs} ms CPU</span>
                      </div>

                      <div
                        className="w-full border h-1.5 rounded-full overflow-hidden"
                        style={{
                          backgroundColor: chartPalette.trackStroke,
                          borderColor: chartPalette.colors.borde,
                        }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, (sql.cpuTimeMs / 600) * 100)}%`,
                            backgroundColor: barColor,
                          }}
                        />
                      </div>

                      <div className={`flex items-center justify-between text-[11px] font-mono ${t.cardSubtext}`}>
                        <span>Evento: <strong className={t.isDark ? 'text-slate-300' : 'text-slate-700'}>{sql.waitEvent}</strong></span>
                        <span>{sql.executionsPerHour.toLocaleString()} ejecuciones/h</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ALERT LOGS & RECUPERACIÓN */}
        {activeTab === 'LOGS' && (
          <div className="space-y-4">
            {/* Filter and Control Bar */}
            <div className={`${t.cardBg} rounded-lg p-3 shadow-sm border ${t.tableBorder} flex flex-wrap items-center justify-between gap-3`}>
              <div className="flex items-center gap-2 flex-wrap">
                {(['ALL', 'ERROR', 'CHECKPOINT', 'AUDIT'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setLogFilterLevel(lvl)}
                    className={`px-3 py-1 rounded text-xs font-mono font-bold transition-all cursor-pointer ${
                      logFilterLevel === lvl ? t.btnPrimary : t.btnSecondary
                    }`}
                  >
                    {lvl === 'ALL' ? 'TODOS' : lvl === 'ERROR' ? 'ERRORES (ORA-)' : lvl === 'CHECKPOINT' ? 'CHECKPOINTS' : 'AUDITORÍA'}
                  </button>
                ))}
              </div>

              <div className={`flex items-center gap-2 ${t.cardInnerBg} border ${t.tableBorder} rounded-md px-3 py-1 text-xs w-full sm:w-auto`}>
                <Search className="w-3.5 h-3.5 opacity-60" />
                <input
                  type="text"
                  value={logSearchQuery}
                  onChange={(e) => setLogSearchQuery(e.target.value)}
                  placeholder="Buscar en logs..."
                  className="bg-transparent border-none outline-none font-mono text-xs placeholder:opacity-50"
                />
              </div>
            </div>

            {/* Full Screen Alert Log Terminal */}
            <div className={`${t.cardBg} rounded-lg p-4 border ${t.tableBorder} space-y-3 shadow-sm`}>
              <div className="flex items-center justify-between border-b ${t.tableBorder} pb-2.5">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4" style={{ color: nonEngineIconColor }} />
                  <h2 className={`font-bold text-sm ${t.pageText}`}>Oracle Alert Log Feed en Tiempo Real</h2>
                </div>
                <span className="text-[10px] font-mono flex items-center gap-1 font-bold" style={{ color: t.colors.indicador }}>
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: t.colors.indicador }} />
                  <span>TAIL -F ACTIVO</span>
                </span>
              </div>

              <div className={`${t.cardInnerBg} border ${t.tableBorder} ${t.pageText} rounded-lg p-4 font-mono text-xs space-y-2 max-h-[420px] overflow-y-auto scrollbar-thin`}>
                <div className="opacity-50 text-[11px] pb-1 border-b ${t.tableBorder}">
                  # oracle_alert_log: /u01/app/oracle/diag/rdbms/cat/trace/alert_P_BIPDB.log
                </div>
                {alertLogEntries.map((log) => (
                  <div key={log.id} className="flex items-start gap-2.5">
                    <span className="opacity-50 flex-shrink-0">[{log.time}]</span>
                    <span
                      className={`font-semibold ${
                        log.level === 'ERROR'
                          ? 'text-rose-500'
                          : log.level === 'CHECKPOINT'
                          ? 'text-amber-500'
                          : log.level === 'AUDIT'
                          ? 'text-purple-400'
                          : ''
                      }`}
                    >
                      {log.message}
                    </span>
                  </div>
                ))}
              </div>

              <div className={`pt-2 border-t ${t.tableBorder} flex items-center justify-between text-xs font-mono ${t.cardSubtext}`}>
                <span>Mostrando {alertLogEntries.length} entradas</span>
                <span>Último sync: {currentTime}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. Persistent Mission-Control Telemetry Info Banner */}
      <div
        className={`px-4 py-2 border-t ${t.tableBorder} flex-shrink-0 flex flex-wrap items-center justify-between gap-3 text-xs font-mono select-none ${
          theme === 'verde'
            ? 'bg-[#f0fdf4] border-t-[#bbf7d0]'
            : theme === 'azul'
            ? 'bg-[#02132b] border-t-[#0b2a59]'
            : theme === 'obscuro'
            ? 'bg-[#080d14] border-t-[#1e293b]'
            : theme === 'grafito'
            ? 'bg-[#14161a] border-t-[#2b2f37]'
            : theme === 'arena'
            ? 'bg-[#ede5d5] border-t-[#ddd1bb]'
            : 'bg-slate-100 border-t-slate-200'
        }`}
      >
        {/* Left: Engine Status & Connection Indicator */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{
                backgroundColor: t.colors.indicador,
              }}
            />
            <span className="font-bold tracking-wider" style={{ color: t.colors.indicador }}>
              NOC TELEMETRÍA EN VIVO
            </span>
          </div>

          <span className="opacity-40">|</span>

          <div className="flex items-center gap-2 text-[11px]">
            <span className={t.cardSubtext}>Motor Activo:</span>
            <span className={`font-bold px-1.5 py-0.5 rounded border ${t.tableBorder} ${t.cardInnerBg}`}>
              {config.label} ({ambiente})
            </span>
          </div>

          <span className="opacity-40 hidden sm:inline">|</span>

          <div className="hidden sm:flex items-center gap-2 text-[11px]">
            <span className={t.cardSubtext}>Nodo Primario:</span>
            <span className={`font-mono font-bold ${t.cardMetric}`}>10.100.8.93:1521</span>
            <span className="text-emerald-500 font-bold">RAC-NODE-01</span>
          </div>
        </div>

        {/* Center: Live Metrics Ticker with Phosphorescent glow badges */}
        <div className="flex items-center gap-3 flex-wrap text-[11px]">
          <div className={`px-2 py-0.5 rounded border ${t.tableBorder} ${t.cardInnerBg} flex items-center gap-1.5`}>
            <span className={t.cardSubtext}>TPS:</span>
            <span className="font-bold text-amber-400">4,820</span>
          </div>

          <div className={`px-2 py-0.5 rounded border ${t.tableBorder} ${t.cardInnerBg} flex items-center gap-1.5`}>
            <span className={t.cardSubtext}>Throughput:</span>
            <span className="font-bold text-cyan-400">194.2 MB/s</span>
          </div>

          <div className={`px-2 py-0.5 rounded border ${t.tableBorder} ${t.cardInnerBg} flex items-center gap-1.5`}>
            <span className={t.cardSubtext}>Cache Hit:</span>
            <span className="font-bold" style={{ color: t.colors.indicador }}>99.8%</span>
          </div>

          <div className={`px-2 py-0.5 rounded border ${t.tableBorder} ${t.cardInnerBg} flex items-center gap-1.5`}>
            <span className={t.cardSubtext}>Data Guard:</span>
            <span className="font-bold text-emerald-400">SYNC OK (0s lag)</span>
          </div>
        </div>

        {/* Right: Clock & Action Ping Button */}
        <div className="flex items-center gap-2.5">
          <div className={`text-[11px] ${t.cardSubtext} hidden md:inline`}>
            Sync: <strong className={t.pageText}>{currentTime}</strong>
          </div>

          <button
            onClick={() => {
              setIsPinging(true);
              setPingSuccessMessage('Ping Flota OK: Todos los nodos alcanzables');
              setTimeout(() => {
                setIsPinging(false);
                setTimeout(() => setPingSuccessMessage(null), 3000);
              }, 600);
            }}
            disabled={isPinging}
            className={`h-7 px-2.5 rounded-md text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              theme === 'verde'
                ? 'bg-[#065f46] hover:bg-[#047857] text-white border border-[#065f46] shadow-xs active:scale-[0.98]'
                : theme === 'azul'
                ? 'bg-[#03346e] hover:bg-[#0284c7] text-cyan-100 border border-[#38bdf8]/40 hover:shadow-[0_0_12px_rgba(56,189,248,0.5)] active:shadow-[0_0_14px_rgba(56,189,248,0.7)]'
                : theme === 'obscuro'
                ? 'bg-[#0d3b2f] hover:bg-[#135443] text-emerald-200 border border-[#34d399]/50 hover:shadow-[0_0_14px_rgba(52,211,153,0.6)] active:shadow-[0_0_16px_rgba(52,211,153,0.8)]'
                : theme === 'grafito'
                ? 'bg-[#e8940c] hover:bg-[#c77a06] text-slate-950 border border-[#e8940c] hover:shadow-[0_0_12px_rgba(232,148,12,0.5)] active:shadow-[0_0_14px_rgba(232,148,12,0.7)]'
                : theme === 'arena'
                ? 'bg-[#e8940c] hover:bg-[#c77a06] text-white border border-[#e8940c] hover:shadow-[0_0_12px_rgba(232,148,12,0.4)] active:shadow-[0_0_14px_rgba(232,148,12,0.6)]'
                : 'bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 hover:shadow-xs'
            }`}
          >
            <RefreshCw className={`w-3 h-3 ${isPinging ? 'animate-spin' : ''}`} />
            <span>{isPinging ? 'Comprobando...' : 'Ping Flota'}</span>
          </button>
        </div>
      </div>

      {pingSuccessMessage && (
        <div
          className={`fixed bottom-12 right-6 z-50 px-4 py-2 rounded-lg font-mono text-xs font-bold shadow-2xl border flex items-center gap-2 animate-bounce ${
            theme === 'verde'
              ? 'bg-[#065f46] text-white border-[#065f46]'
              : theme === 'azul'
              ? 'bg-[#032048] text-cyan-200 border-[#38bdf8]'
              : theme === 'obscuro'
              ? 'bg-[#0d3b2f] text-emerald-200 border-[#34d399]'
              : theme === 'grafito'
              ? 'bg-[#202329] text-amber-300 border-[#e8940c]'
              : theme === 'arena'
              ? 'bg-[#fcf8f0] text-amber-900 border-[#e8940c]'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{pingSuccessMessage}</span>
        </div>
      )}
    </div>
  );
};
