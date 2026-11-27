import React, { useState, useMemo } from 'react';
import {
  HardDrive,
  Database,
  Layers,
  ArrowRight,
  Filter,
  AlertTriangle,
  Server,
  PieChart,
  TrendingUp,
  Flame,
  CheckCircle2,
  Cpu,
  BarChart3,
  SlidersHorizontal,
  RefreshCw,
} from 'lucide-react';
import { Host, EngineType, AmbienteType } from '../types';
import { ENGINES, ENGINE_CONFIGS } from '../data/databaseData';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { EngineLogo, isThemeDark } from './EngineLogos';

interface StorageLandingViewProps {
  hosts: Host[];
  currentTheme: AppTheme;
  activeAmbiente: AmbienteType;
  onSelectEngine: (engine: string) => void;
  onOpenGlobalStorage: () => void;
}

interface EngineStorageStats {
  totalHosts: number;
  totalGb: number;
  usedGb: number;
  freeGb: number;
  usedPct: number;
  criticalTablespaces: number;
  totalTablespaces: number;
  growthPerMonthGb: number;
  daysToFull: number;
}

const ENGINE_STORAGE_METADATA: Record<
  EngineType,
  {
    type: 'Enterprise ASM / SAN' | 'Filesystem Nativo';
    storageStructure: string;
    thresholdAlert: string;
    autoextendMode: string;
    description: string;
  }
> = {
  ORACLE: {
    type: 'Enterprise ASM / SAN',
    storageStructure: 'ASM Diskgroups (+DATA, +FRA, +RECO)',
    thresholdAlert: 'Alerta al 85% / Autoextend ON',
    autoextendMode: 'Bigfile Tablespaces (Hasta 32TB)',
    description: 'Gestión avanzada de ASM, datafiles OMF, Bigfile tablespaces y Fast Recovery Area.',
  },
  POSTGRESQL: {
    type: 'Filesystem Nativo',
    storageStructure: 'PGDATA (/var/lib/pgsql/16/data) & Tablespaces',
    thresholdAlert: 'Alerta al 80% / Prevención WAL lock',
    autoextendMode: 'Crecimiento dinámico de OS files',
    description: 'Supervisión de directorios de tablespace, WAL archive log space y autovacuum bloat.',
  },
  MARIADB: {
    type: 'Filesystem Nativo',
    storageStructure: 'InnoDB File-Per-Table (.ibd) & Aria logs',
    thresholdAlert: 'Alerta al 80% en /var/lib/mysql',
    autoextendMode: 'Autoextend incremental 64MB',
    description: 'Gestión de tablespaces por tabla (.ibd), binary logs y buffer pool sizing.',
  },
  MYSQL: {
    type: 'Filesystem Nativo',
    storageStructure: 'InnoDB System, General & Undo Tablespaces',
    thresholdAlert: 'Alerta al 80% de ocupación en NVMe',
    autoextendMode: 'innodb_autoextend_increment',
    description: 'Monitoreo de particiones InnoDB, redo logs circulares y undo tablespaces.',
  },
  MONGODB: {
    type: 'Filesystem Nativo',
    storageStructure: 'WiredTiger Storage Engine (/data/db)',
    thresholdAlert: 'Alerta al 75% para compactación',
    autoextendMode: 'Asignación dinámica con Snappy',
    description: 'Compresión snappy/zlib, WiredTiger cache sizing y preasignación de journaling.',
  },
  'SQL SERVER': {
    type: 'Enterprise ASM / SAN',
    storageStructure: 'Filegroups Primarios (.mdf), Secundarios (.ndf) & Logs (.ldf)',
    thresholdAlert: 'Alerta al 85% en LUNs SAN',
    autoextendMode: 'Autogrowth en MB / Instant File Init',
    description: 'Administración de Filegroups primarios y secundarios, TempDB en NVMe y log truncation.',
  },
};

export const StorageLandingView: React.FC<StorageLandingViewProps> = ({
  hosts,
  currentTheme,
  activeAmbiente,
  onSelectEngine,
  onOpenGlobalStorage,
}) => {
  const t = getThemeClasses(currentTheme);
  const [architectureFilter, setArchitectureFilter] = useState<'TODOS' | 'ENTERPRISE' | 'NATIVO' | 'ALERTA'>('TODOS');

  // Filter hosts by active ambiente
  const ambienteHosts = useMemo(() => {
    if (activeAmbiente === 'GENERAL') return hosts;
    return hosts.filter((h) => h.ambiente === activeAmbiente);
  }, [hosts, activeAmbiente]);

  // Compute storage statistics per engine
  const engineStorageStats = useMemo(() => {
    const stats: Record<EngineType, EngineStorageStats> = {
      ORACLE: { totalHosts: 0, totalGb: 0, usedGb: 0, freeGb: 0, usedPct: 0, criticalTablespaces: 0, totalTablespaces: 0, growthPerMonthGb: 45, daysToFull: 120 },
      POSTGRESQL: { totalHosts: 0, totalGb: 0, usedGb: 0, freeGb: 0, usedPct: 0, criticalTablespaces: 0, totalTablespaces: 0, growthPerMonthGb: 28, daysToFull: 210 },
      MARIADB: { totalHosts: 0, totalGb: 0, usedGb: 0, freeGb: 0, usedPct: 0, criticalTablespaces: 0, totalTablespaces: 0, growthPerMonthGb: 16, daysToFull: 180 },
      MYSQL: { totalHosts: 0, totalGb: 0, usedGb: 0, freeGb: 0, usedPct: 0, criticalTablespaces: 0, totalTablespaces: 0, growthPerMonthGb: 22, daysToFull: 340 },
      MONGODB: { totalHosts: 0, totalGb: 0, usedGb: 0, freeGb: 0, usedPct: 0, criticalTablespaces: 0, totalTablespaces: 0, growthPerMonthGb: 60, daysToFull: 95 },
      'SQL SERVER': { totalHosts: 0, totalGb: 0, usedGb: 0, freeGb: 0, usedPct: 0, criticalTablespaces: 0, totalTablespaces: 0, growthPerMonthGb: 35, daysToFull: 150 },
    };

    ENGINES.forEach((eng, i) => {
      const engHosts = ambienteHosts.filter((h) => h.motor === eng);
      const totalHosts = engHosts.length;

      let baseTotal = (i + 1) * 920 + totalHosts * 450;
      let usedPct = 55 + ((i * 8) % 30);
      if (eng === 'ORACLE') usedPct = 81;
      if (eng === 'SQL SERVER') usedPct = 76;
      if (totalHosts === 0) {
        baseTotal = 0;
        usedPct = 0;
      }

      const usedGb = Math.round((baseTotal * usedPct) / 100);
      const freeGb = baseTotal - usedGb;
      const totalTs = totalHosts * 6 + (totalHosts > 0 ? 4 : 0);
      const critTs = usedPct >= 80 ? Math.max(1, Math.round(totalTs * 0.2)) : 0;

      stats[eng] = {
        totalHosts,
        totalGb: baseTotal,
        usedGb,
        freeGb,
        usedPct,
        criticalTablespaces: critTs,
        totalTablespaces: totalTs,
        growthPerMonthGb: stats[eng].growthPerMonthGb,
        daysToFull: stats[eng].daysToFull,
      };
    });

    return stats;
  }, [ambienteHosts]);

  // Global storage summary
  const globalStorageSummary = useMemo(() => {
    let totalCapGb = 0;
    let totalUsedGb = 0;
    let criticalTsTotal = 0;

    ENGINES.forEach((eng) => {
      const s = engineStorageStats[eng];
      totalCapGb += s.totalGb;
      totalUsedGb += s.usedGb;
      criticalTsTotal += s.criticalTablespaces;
    });

    const usedPctAvg = totalCapGb > 0 ? Math.round((totalUsedGb / totalCapGb) * 100) : 0;
    const freeCapGb = totalCapGb - totalUsedGb;

    return {
      totalCapGb,
      totalUsedGb,
      freeCapGb,
      usedPctAvg,
      criticalTsTotal,
    };
  }, [engineStorageStats]);

  // Filtered engines
  const filteredEngines = useMemo(() => {
    return ENGINES.filter((eng) => {
      const meta = ENGINE_STORAGE_METADATA[eng];
      const stats = engineStorageStats[eng];
      if (architectureFilter === 'TODOS') return true;
      if (architectureFilter === 'ALERTA') return stats.criticalTablespaces > 0 || stats.usedPct >= 80;
      if (architectureFilter === 'ENTERPRISE') return meta.type.includes('Enterprise');
      if (architectureFilter === 'NATIVO') return meta.type.includes('Nativo');
      return true;
    });
  }, [architectureFilter, engineStorageStats]);

  return (
    <div className={`flex-1 flex flex-col ${t.pageBg} ${t.pageText} overflow-y-auto p-4 sm:p-6 select-none`}>
      {/* 1. Header Banner */}
      <div className={`p-4 sm:p-5 rounded-2xl ${currentTheme === 'azul' ? 'bg-white border border-slate-200 text-[#0f172a]' : `${t.cardBg} border ${t.tableBorder}`} shadow-xs mb-4`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="p-2.5 rounded-xl border flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${t.colors.indicador}18`,
                borderColor: `${t.colors.indicador}40`,
                color: t.colors.indicador,
              }}
            >
              <HardDrive className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className={`text-xl sm:text-2xl font-extrabold ${currentTheme === 'azul' ? 'text-slate-900' : t.cardTitle} tracking-tight`}>
                  Consola de Administración de Storage & Tablespaces
                </h1>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    currentTheme === 'azul' ? 'bg-slate-100 border border-slate-300 text-slate-800' : `${t.cardInnerBg} border ${t.tableBorder}`
                  }`}
                  style={{ color: currentTheme === 'azul' ? undefined : t.colors.indicador }}
                >
                  {activeAmbiente}
                </span>
              </div>
              <p className={`text-xs sm:text-sm ${currentTheme === 'azul' ? 'text-slate-600' : t.cardSubtext} mt-0.5`}>
                Supervisión de Diskgroups ASM, tablespaces, autoextend, cuotas de almacenamiento y proyección de capacidad en la flota.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={onOpenGlobalStorage}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${t.btnPrimary} text-xs font-bold shadow-md cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]`}
            >
              <Layers className="w-4 h-4" />
              <span>Consola Global de Storage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Storage KPI Ribbon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Capacidad Total ({activeAmbiente})</span>
            <Database className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black ${t.cardTitle}`}>
              {(globalStorageSummary.totalCapGb / 1024).toFixed(2)} TB
            </span>
            <span className={`text-[11px] ${t.cardSubtext}`}>
              ({globalStorageSummary.totalCapGb.toLocaleString()} GB)
            </span>
          </div>
        </div>

        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Ocupación Promedio</span>
            <PieChart className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black" style={{ color: t.colors.indicador }}>
              {globalStorageSummary.usedPctAvg}%
            </span>
            <span className={`text-[11px] ${t.cardSubtext}`}>
              ({(globalStorageSummary.totalUsedGb / 1024).toFixed(2)} TB usados)
            </span>
          </div>
        </div>

        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Espacio Disponible</span>
            <CheckCircle2 className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black ${t.cardTitle}`}>
              {(globalStorageSummary.freeCapGb / 1024).toFixed(2)} TB
            </span>
            <span className={`text-[11px] ${t.cardSubtext}`}>libre en storage</span>
          </div>
        </div>

        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Tablespaces en Alerta (&gt;80%)</span>
            <AlertTriangle className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black" style={{ color: globalStorageSummary.criticalTsTotal > 0 ? t.colors.indicador : undefined }}>
              {globalStorageSummary.criticalTsTotal}
            </span>
            <span className={`text-[11px] ${t.cardSubtext}`}>requieren autoextend</span>
          </div>
        </div>
      </div>

      {/* 3. Subtoolbar Filter */}
      <div className={`${t.cardBg} p-3 rounded-xl border ${t.tableBorder} flex items-center justify-between gap-2 shadow-xs mb-4`}>
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          <span className={`text-[11px] font-bold ${t.cardSubtext} uppercase tracking-wider mr-1 flex items-center gap-1`}>
            <Filter className="w-3.5 h-3.5" />
            Almacenamiento:
          </span>
          {[
            { id: 'TODOS', label: `Todos los Motores (${ENGINES.length})` },
            { id: 'ENTERPRISE', label: 'ASM / Diskgroups Enterprise' },
            { id: 'NATIVO', label: 'Filesystems Locales' },
            { id: 'ALERTA', label: 'En Advertencia >80%' },
          ].map((chip) => {
            const isSelected = architectureFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setArchitectureFilter(chip.id as any)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? `${t.btnPrimary} shadow-xs`
                    : `${t.cardInnerBg} border ${t.tableBorder} ${t.cardSubtext} hover:${t.pageText}`
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Engine Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 flex-1 min-h-0">
        {filteredEngines.map((engine) => {
          const meta = ENGINE_STORAGE_METADATA[engine];
          const stats = engineStorageStats[engine];
          const engineLabel = ENGINE_CONFIGS[engine]?.label || engine;

          return (
            <div
              key={engine}
              className={`flex flex-col justify-between p-4 rounded-xl ${t.cardBg} border ${t.tableBorder} shadow-xs transition-all hover:border-opacity-100 group`}
            >
              <div>
                {/* Engine Card Header */}
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b" style={{ borderColor: `${t.colors.borde}60` }}>
                  <span
                    className="text-[10px] font-extrabold px-2 py-0.5 rounded border uppercase tracking-wide"
                    style={{
                      backgroundColor: `${t.colors.indicador}15`,
                      borderColor: `${t.colors.indicador}30`,
                      color: t.colors.indicador,
                    }}
                  >
                    {meta.type}
                  </span>

                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full border ${t.cardInnerBg} ${t.tableBorder}`}
                    style={{ color: stats.criticalTablespaces > 0 ? t.colors.indicador : undefined }}
                  >
                    {stats.criticalTablespaces > 0 ? `${stats.criticalTablespaces} Alerta(s)` : 'Capacidad OK'}
                  </span>
                </div>

                {/* Engine Logo & Description */}
                <div className="py-3 flex items-center justify-between gap-3">
                  <div className="h-12 w-28 flex items-center justify-center">
                    <EngineLogo
                      engine={engine}
                      size="card"
                      showText={true}
                      isDark={isThemeDark(currentTheme)}
                    />
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black" style={{ color: t.colors.indicador }}>
                      {stats.usedPct}% Usado
                    </div>
                    <div className={`text-[10px] ${t.cardSubtext}`}>
                      {stats.usedGb} / {stats.totalGb} GB
                    </div>
                  </div>
                </div>

                {/* Storage Capacity Gauge Bar */}
                <div className="space-y-1.5 mb-3">
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: `${t.colors.borde}60` }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, stats.usedPct)}%`,
                        backgroundColor: t.colors.indicador,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px]" style={{ color: t.colors.texto }}>
                    <span className={t.cardSubtext}>Libre: {stats.freeGb} GB</span>
                    <span className={t.cardSubtext}>Proyección: ~{stats.daysToFull} días</span>
                  </div>
                </div>

                {/* Storage Structure Details */}
                <div className={`p-2.5 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} space-y-1.5 text-xs`}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={t.cardSubtext}>Estructura Storage:</span>
                    <span className={`font-semibold truncate max-w-[170px] ${t.cardTitle}`} title={meta.storageStructure}>
                      {meta.storageStructure}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className={t.cardSubtext}>Modo Extensión:</span>
                    <span className={`font-mono text-[10px] truncate max-w-[170px] ${t.cardSubtext}`} title={meta.autoextendMode}>
                      {meta.autoextendMode}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className={t.cardSubtext}>Crecimiento Est.:</span>
                    <span className="font-bold text-[11px]" style={{ color: t.colors.indicador }}>
                      +{stats.growthPerMonthGb} GB / mes
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-2">
                <button
                  onClick={() => onSelectEngine(engine)}
                  className={`w-full py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${t.btnPrimary} shadow-xs hover:scale-[1.01]`}
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>Administrar Storage ({engineLabel})</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-auto transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
