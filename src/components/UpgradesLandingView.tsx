import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Clock,
  Layers,
  ArrowRight,
  Filter,
  AlertTriangle,
  Server,
  Zap,
  RotateCcw,
  Sparkles,
  Calendar,
  Wrench,
  FileText,
  Activity,
  Check,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { Host, EngineType, AmbienteType } from '../types';
import { ENGINES, ENGINE_CONFIGS } from '../data/databaseData';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { EngineLogo, isThemeDark } from './EngineLogos';

interface UpgradesLandingViewProps {
  hosts: Host[];
  currentTheme: AppTheme;
  activeAmbiente: AmbienteType;
  onSelectEngine: (engine: string) => void;
  onOpenGlobalUpgrades: () => void;
  onSelectUpgradeHost?: (host: Host) => void;
}

interface EngineUpgradeStats {
  totalHosts: number;
  pendingPatches: number;
  criticalPatches: number;
  upToDateHosts: number;
  avgVersion: string;
  precheckPassRate: number;
  nextMaintenanceWindow: string;
}

const ENGINE_UPGRADE_METADATA: Record<
  EngineType,
  {
    category: 'Relacional Enterprise' | 'Relacional Open-Source' | 'NoSQL / Documental';
    recommendedVersion: string;
    latestPatchCode: string;
    patchCycle: 'Trimestral (RU/PSU)' | 'LTS Semestral' | 'Mensual Cumulative (CU)';
    downtimeType: 'Zero-Downtime (Rolling)' | 'Mantenimiento Programado';
    description: string;
    releaseNotes: string[];
  }
> = {
  ORACLE: {
    category: 'Relacional Enterprise',
    recommendedVersion: '19.23 DBRU (Enterprise)',
    latestPatchCode: 'RU-2024-Q2-36233263',
    patchCycle: 'Trimestral (RU/PSU)',
    downtimeType: 'Zero-Downtime (Rolling)',
    description: 'Release Updates trimestrales, parches PSU y Data Guard standby rolling upgrades.',
    releaseNotes: ['Fix CVE-2024-21389 en RDBMS Core', 'Optimización OpatchAuto para RAC', 'Mejoras en Data Pump metadata compression'],
  },
  POSTGRESQL: {
    category: 'Relacional Open-Source',
    recommendedVersion: '16.3 (Major LTS)',
    latestPatchCode: 'PG-SEC-2024-05',
    patchCycle: 'LTS Semestral',
    downtimeType: 'Zero-Downtime (Rolling)',
    description: 'Actualizaciones menores de seguridad y migraciones pg_upgrade con zero downtime.',
    releaseNotes: ['Parche para CVE-2024-4317 en pg_crypto', 'Corrección en parallel sequential scans', 'Aceleración en autovacuum worker cleanup'],
  },
  MARIADB: {
    category: 'Relacional Open-Source',
    recommendedVersion: '10.11.8 LTS Galera',
    latestPatchCode: 'MARIA-SEC-2024-Q2',
    patchCycle: 'LTS Semestral',
    downtimeType: 'Zero-Downtime (Rolling)',
    description: 'Mantenimiento de Galera Cluster 4, replicación síncrona y parches CVE.',
    releaseNotes: ['Actualización protocolo wsrep v26', 'Mejora en InnoDB row locking concurrency', 'Aria storage engine corruption guard'],
  },
  MYSQL: {
    category: 'Relacional Open-Source',
    recommendedVersion: '8.4 LTS Enterprise',
    latestPatchCode: 'MYSQL-8.4.1-LTS',
    patchCycle: 'LTS Semestral',
    downtimeType: 'Zero-Downtime (Rolling)',
    description: 'Transición a series LTS 8.4 y parches de Group Replication / InnoDB.',
    releaseNotes: ['Nuevo optimizador Hypergraph default', 'Parches de estabilidad en InnoDB redo log', 'Deprecación de mysql_native_password'],
  },
  MONGODB: {
    category: 'NoSQL / Documental',
    recommendedVersion: '7.0.9 Enterprise WiredTiger',
    latestPatchCode: 'MONGO-7.0.9-PATCH',
    patchCycle: 'LTS Semestral',
    downtimeType: 'Zero-Downtime (Rolling)',
    description: 'Rolling upgrades de Replica Sets sin pérdida de quórum y optimizaciones en shards.',
    releaseNotes: ['WiredTiger cache eviction tuning', 'Optimización de Change Streams resharding', 'Security fix en autenticación SCRAM-SHA-256'],
  },
  'SQL SERVER': {
    category: 'Relacional Enterprise',
    recommendedVersion: 'SQL 2022 CU14 (KB5038325)',
    latestPatchCode: 'KB5038325-CU14',
    patchCycle: 'Mensual Cumulative (CU)',
    downtimeType: 'Zero-Downtime (Rolling)',
    description: 'Cumulative Updates (CU), GDR security fixes y Always On Availability Groups rolling patch.',
    releaseNotes: ['Security hotfix KB5038325 para Always On', 'Mejora en TempDB allocation contention', 'Optimización PolyBase query plans'],
  },
};

export const UpgradesLandingView: React.FC<UpgradesLandingViewProps> = ({
  hosts,
  currentTheme,
  activeAmbiente,
  onSelectEngine,
  onOpenGlobalUpgrades,
}) => {
  const t = getThemeClasses(currentTheme);
  const [filterType, setFilterType] = useState<'TODOS' | 'PENDIENTES' | 'ENTERPRISE' | 'OPENSOURCE'>('TODOS');
  const [selectedReleaseNoteEngine, setSelectedReleaseNoteEngine] = useState<EngineType | null>(null);

  // Filter hosts by active ambiente
  const ambienteHosts = useMemo(() => {
    if (activeAmbiente === 'GENERAL') return hosts;
    return hosts.filter((h) => h.ambiente === activeAmbiente);
  }, [hosts, activeAmbiente]);

  // Compute metrics per engine
  const engineStats = useMemo(() => {
    const stats: Record<EngineType, EngineUpgradeStats> = {
      ORACLE: { totalHosts: 0, pendingPatches: 0, criticalPatches: 0, upToDateHosts: 0, avgVersion: '19.23 DBRU', precheckPassRate: 100, nextMaintenanceWindow: 'Sábado 22:00' },
      POSTGRESQL: { totalHosts: 0, pendingPatches: 0, criticalPatches: 0, upToDateHosts: 0, avgVersion: '16.3 LTS', precheckPassRate: 100, nextMaintenanceWindow: 'Domingo 01:00' },
      MARIADB: { totalHosts: 0, pendingPatches: 0, criticalPatches: 0, upToDateHosts: 0, avgVersion: '10.11.8', precheckPassRate: 95, nextMaintenanceWindow: 'Domingo 03:00' },
      MYSQL: { totalHosts: 0, pendingPatches: 0, criticalPatches: 0, upToDateHosts: 0, avgVersion: '8.4.1 LTS', precheckPassRate: 100, nextMaintenanceWindow: 'Sábado 23:30' },
      MONGODB: { totalHosts: 0, pendingPatches: 0, criticalPatches: 0, upToDateHosts: 0, avgVersion: '7.0.9 Ent', precheckPassRate: 100, nextMaintenanceWindow: 'Viernes 23:00' },
      'SQL SERVER': { totalHosts: 0, pendingPatches: 0, criticalPatches: 0, upToDateHosts: 0, avgVersion: '2022 CU14', precheckPassRate: 98, nextMaintenanceWindow: 'Domingo 02:00' },
    };

    ENGINES.forEach((eng) => {
      const engHosts = ambienteHosts.filter((h) => h.motor === eng);
      const total = engHosts.length;
      let pending = 0;
      let critical = 0;
      let upToDate = 0;

      engHosts.forEach((h, idx) => {
        if (h.estado === 'CRÍTICO' || (idx % 2 === 1 && total > 1)) {
          pending += 1;
          if (h.estado === 'CRÍTICO' || idx === 1) critical += 1;
        } else {
          upToDate += 1;
        }
      });

      stats[eng] = {
        totalHosts: total,
        pendingPatches: total === 0 ? 0 : pending,
        criticalPatches: total === 0 ? 0 : critical,
        upToDateHosts: total === 0 ? 0 : upToDate,
        avgVersion: engHosts[0]?.version || stats[eng].avgVersion,
        precheckPassRate: total === 0 ? 100 : (pending > 0 ? 92 : 100),
        nextMaintenanceWindow: stats[eng].nextMaintenanceWindow,
      };
    });

    return stats;
  }, [ambienteHosts]);

  // Global totals
  const globalSummary = useMemo(() => {
    let totalInstances = ambienteHosts.length;
    let totalPending = 0;
    let totalCritical = 0;
    let totalUpToDate = 0;

    ENGINES.forEach((eng) => {
      const s = engineStats[eng];
      totalPending += s.pendingPatches;
      totalCritical += s.criticalPatches;
      totalUpToDate += s.upToDateHosts;
    });

    const complianceRate = totalInstances > 0 ? Math.round((totalUpToDate / totalInstances) * 100) : 100;

    return {
      totalInstances,
      totalPending,
      totalCritical,
      totalUpToDate,
      complianceRate,
    };
  }, [ambienteHosts, engineStats]);

  // Filtered engines
  const filteredEngines = useMemo(() => {
    return ENGINES.filter((eng) => {
      const meta = ENGINE_UPGRADE_METADATA[eng];
      const stats = engineStats[eng];
      if (filterType === 'TODOS') return true;
      if (filterType === 'PENDIENTES') return stats.pendingPatches > 0;
      if (filterType === 'ENTERPRISE') return meta.category.includes('Enterprise');
      if (filterType === 'OPENSOURCE') return meta.category.includes('Open-Source');
      return true;
    });
  }, [filterType, engineStats]);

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
              <Zap className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className={`text-xl sm:text-2xl font-extrabold ${currentTheme === 'azul' ? 'text-slate-900' : t.cardTitle} tracking-tight`}>
                  Gestión de Upgrades & Parches de Versión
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
                Orquestación de parches PSU/Release Updates, validación de pre-requisitos (Pre-checks) y ventanas de mantenimiento con Zero Downtime.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={onOpenGlobalUpgrades}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${t.btnPrimary} text-xs font-bold shadow-md cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]`}
            >
              <Layers className="w-4 h-4" />
              <span>Consola Global de Parches</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. KPI Summary Strip (100% Theme Palette Compliant) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Flota en {activeAmbiente}</span>
            <Server className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black ${t.cardTitle}`}>{globalSummary.totalInstances}</span>
            <span className={`text-[11px] ${t.cardSubtext}`}>instancias activas</span>
          </div>
        </div>

        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Parches Pendientes</span>
            <Clock className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black" style={{ color: globalSummary.totalPending > 0 ? t.colors.indicador : undefined }}>
              {globalSummary.totalPending}
            </span>
            <span className={`text-[11px] ${t.cardSubtext}`}>en cola de aplicación</span>
          </div>
        </div>

        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>CVEs Críticos Mitigados</span>
            <ShieldAlert className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black ${t.cardTitle}`}>{globalSummary.totalCritical}</span>
            <span className={`text-[11px] ${t.cardSubtext}`}>parches de seguridad</span>
          </div>
        </div>

        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Cumplimiento de Versión</span>
            <CheckCircle2 className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black" style={{ color: t.colors.indicador }}>{globalSummary.complianceRate}%</span>
            <span className={`text-[11px] ${t.cardSubtext}`}>al día ({globalSummary.totalUpToDate} hosts)</span>
          </div>
        </div>
      </div>

      {/* 3. Filter Chips Subtoolbar */}
      <div className={`${t.cardBg} p-3 rounded-xl border ${t.tableBorder} flex items-center justify-between gap-2 shadow-xs mb-4`}>
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          <span className={`text-[11px] font-bold ${t.cardSubtext} uppercase tracking-wider mr-1 flex items-center gap-1`}>
            <Filter className="w-3.5 h-3.5" />
            Filtro:
          </span>
          {[
            { id: 'TODOS', label: `Todos los Motores (${ENGINES.length})` },
            { id: 'PENDIENTES', label: 'Con Parches Pendientes' },
            { id: 'ENTERPRISE', label: 'Edición Enterprise' },
            { id: 'OPENSOURCE', label: 'Open-Source Community' },
          ].map((chip) => {
            const isSelected = filterType === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setFilterType(chip.id as any)}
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
          const meta = ENGINE_UPGRADE_METADATA[engine];
          const stats = engineStats[engine];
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
                    {meta.category}
                  </span>

                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full border ${t.cardInnerBg} ${t.tableBorder}`}
                    style={{ color: stats.pendingPatches > 0 ? t.colors.indicador : undefined }}
                  >
                    {stats.pendingPatches > 0 ? `${stats.pendingPatches} Pendiente(s)` : 'Al día'}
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
                    <div className="text-[11px] font-bold" style={{ color: t.colors.indicador }}>
                      {meta.downtimeType}
                    </div>
                    <div className={`text-[10px] ${t.cardSubtext}`}>
                      {stats.totalHosts} hosts en {activeAmbiente}
                    </div>
                  </div>
                </div>

                {/* Patch Target Details Panel */}
                <div className={`p-2.5 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} space-y-1.5 text-xs`}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={t.cardSubtext}>Versión Recomendada:</span>
                    <span className="font-bold truncate max-w-[170px]" style={{ color: t.colors.indicador }}>
                      {meta.recommendedVersion}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className={t.cardSubtext}>Código de Parche:</span>
                    <span className={`font-mono text-[10px] truncate max-w-[170px] ${t.cardTitle}`}>
                      {meta.latestPatchCode}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className={t.cardSubtext}>Ventana Mantenimiento:</span>
                    <span className={`font-medium text-[11px] ${t.cardSubtext}`}>
                      {stats.nextMaintenanceWindow}
                    </span>
                  </div>
                </div>

                {/* Key Release Notes Bullets */}
                <div className="mt-2.5 space-y-1">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${t.cardSubtext}`}>
                    Mejoras del Parche:
                  </span>
                  {meta.releaseNotes.map((note, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-[11px]">
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: t.colors.indicador }} />
                      <span className={`truncate ${t.cardSubtext}`}>{note}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-2">
                <button
                  onClick={() => onSelectEngine(engine)}
                  className={`w-full py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${t.btnPrimary} shadow-xs hover:scale-[1.01]`}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Gestionar Parches ({engineLabel})</span>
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
