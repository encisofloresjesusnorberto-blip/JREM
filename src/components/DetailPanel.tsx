import React from 'react';
import { Host, EngineType } from '../types';
import {
  Server,
  Database,
  TrendingUp,
  Cpu,
  Activity,
  HardDrive,
  Layers,
  Clock,
  ShieldCheck,
  ChevronRight,
  BarChart2,
} from 'lucide-react';
import { getHostWorkloadTelemetry } from '../data/workloadTelemetry';
import { HeatmapBadge } from './HeatmapBadge';
import { EngineLogo } from './EngineLogos';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface DetailPanelProps {
  host: Host | null;
  engine: EngineType;
  section: string;
  option: string;
  onExecuteQuery?: (host: Host, section: string, option: string) => void;
  onOpenWorkspace?: (host: Host) => void;
  onOpenPerformanceOverview?: (host: Host) => void;
  logs?: string[];
  isExecuting?: boolean;
  onClearLogs?: () => void;
  currentTheme?: AppTheme;
}

export const DetailPanel: React.FC<DetailPanelProps> = ({
  host,
  engine,
  section,
  option,
  onOpenWorkspace,
  onOpenPerformanceOverview,
  currentTheme = 'azul',
}) => {
  const telemetry = host ? getHostWorkloadTelemetry(host) : null;
  const t = getThemeClasses(currentTheme);

  return (
    <div className={`w-full md:w-72 lg:w-80 xl:w-84 ${t.cardBg} border-t md:border-t-0 md:border-l ${t.tableBorder} flex flex-col select-none flex-shrink-0 min-h-0 h-auto md:h-full overflow-hidden shadow-xs rounded-lg md:rounded-none`}>
      {/* 1. Header Bar */}
      <div className={`h-9 ${t.railHeaderBg} border-b ${t.tableBorder} px-3 flex items-center justify-between flex-shrink-0`}>
        <div className="flex items-center gap-1.5 min-w-0">
          <Database className="w-3.5 h-3.5 flex-shrink-0" style={{ color: t.colors.indicador }} />
          <span className="text-[10.5px] font-bold tracking-wider uppercase truncate">
            DETALLES BD & TELEMETRÍA
          </span>
        </div>
        {host && (
          <span className={`text-[10px] font-mono font-bold ${t.badgeOk} px-1.5 py-0.5 rounded flex-shrink-0`}>
            ID #{host.id}
          </span>
        )}
      </div>

      {/* 2. Full-Height DB Details & Telemetry Content (occupies 100% of vertical space) */}
      <div className={`flex-1 p-3 ${t.pageBg} space-y-3 overflow-y-auto scrollbar-thin min-h-0`}>
        {host ? (
          <>
            {/* Host Identity & Status Card */}
            <div className={`p-2.5 ${t.cardInnerBg} rounded-lg border ${t.tableBorder} shadow-2xs`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-1.5 bg-white rounded-md border border-slate-200/80 shadow-2xs flex items-center justify-center flex-shrink-0">
                    <EngineLogo engine={host.motor} size="sm" showText={false} className="h-5 w-auto" />
                  </div>
                  <div className="min-w-0">
                    <div className={`font-mono font-extrabold text-xs sm:text-sm ${t.pageText} truncate`}>
                      {host.ip}
                    </div>
                    <div className={`text-[10px] ${t.cardSubtext} truncate font-medium`}>
                      {host.hostname}
                    </div>
                  </div>
                </div>

                <span
                  className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5 shrink-0 ${
                    host.status === 'ok' ? t.badgeOk : t.badgeWarn
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                  <span>{host.status.toUpperCase()}</span>
                </span>
              </div>
            </div>

            {/* Database & Application Card */}
            <div className={`p-2.5 ${t.cardInnerBg} rounded-lg border ${t.tableBorder} shadow-2xs space-y-2`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs sm:text-sm font-black ${t.cardMetric} font-mono tracking-tight truncate`}>
                  {host.db}
                </span>
                <span className={`text-[10px] font-bold ${t.badgeOk} px-2 py-0.5 rounded font-mono shrink-0`}>
                  {host.motor} {host.version || 'v19c'}
                </span>
              </div>

              <div className={`text-[11px] ${t.pageText} border-t ${t.tableBorder} pt-1.5 leading-snug`}>
                <span className={`font-semibold ${t.cardSubtext}`}>Aplicativo: </span>
                <span className="font-medium">{host.aplicativo}</span>
              </div>
            </div>

            {/* Environment & Network Specifications */}
            <div className={`p-2.5 ${t.cardInnerBg} rounded-lg border ${t.tableBorder} shadow-2xs`}>
              <div className="flex items-center gap-1.5 pb-1.5 mb-1.5 border-b border-slate-200/60 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <Layers className="w-3 h-3" />
                <span>Especificaciones de Conexión</span>
              </div>

              <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[10.5px]">
                <div className="flex flex-col">
                  <span className={`text-[9.5px] ${t.cardSubtext}`}>Ambiente</span>
                  <span className={`font-bold ${t.pageText}`}>{host.ambiente}</span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[9.5px] ${t.cardSubtext}`}>Puerto</span>
                  <span className={`font-mono font-bold ${t.pageText}`}>{host.puerto}</span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[9.5px] ${t.cardSubtext}`}>HA / RAC</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 truncate">
                    {host.ha || host.rac}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[9.5px] ${t.cardSubtext}`}>Rol Base de Datos</span>
                  <span className={`font-bold ${t.pageText}`}>{host.db_role || 'PRIMARY'}</span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[9.5px] ${t.cardSubtext}`}>Usuario</span>
                  <span className={`font-mono font-semibold ${t.pageText}`}>{host.user}</span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[9.5px] ${t.cardSubtext}`}>Sistema Operativo</span>
                  <span className={`font-semibold ${t.pageText} truncate`} title={host.so}>
                    {host.so}
                  </span>
                </div>
              </div>
            </div>

            {/* Storage & Archivelog Card */}
            {host.peso_db && (
              <div className={`p-2.5 ${t.cardInnerBg} rounded-lg border ${t.tableBorder} shadow-2xs flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <HardDrive className="w-4 h-4 opacity-70" style={{ color: t.colors.indicador }} />
                  <div>
                    <div className={`text-[9.5px] ${t.cardSubtext}`}>Tamaño BD / Storage</div>
                    <div className="text-xs font-mono font-bold" style={{ color: t.colors.indicador }}>
                      {host.peso_db}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-[9.5px] ${t.cardSubtext}`}>Modo Log</div>
                  <div className="text-[10px] font-mono font-semibold text-slate-700 dark:text-slate-300">
                    {host.archive_log}
                  </div>
                </div>
              </div>
            )}

            {/* Telemetry & Workload Metrics Card */}
            {telemetry && (
              <div className={`p-2.5 ${t.cardInnerBg} rounded-lg border ${t.tableBorder} shadow-2xs space-y-2`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <Activity className="w-3 h-3 text-emerald-500" />
                    <span>Carga en Tiempo Real</span>
                  </div>
                  <HeatmapBadge telemetry={telemetry} compact />
                </div>

                {/* CPU Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className={`font-medium ${t.cardSubtext}`}>CPU Host:</span>
                    <span className="font-mono font-bold">{telemetry.cpuUsagePct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(telemetry.cpuUsagePct, 100)}%`,
                        backgroundColor:
                          telemetry.cpuUsagePct > 80
                            ? '#ef4444'
                            : telemetry.cpuUsagePct > 60
                            ? '#f59e0b'
                            : '#10b981',
                      }}
                    />
                  </div>
                </div>

                {/* RAM Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className={`font-medium ${t.cardSubtext}`}>Memoria RAM:</span>
                    <span className="font-mono font-bold">{telemetry.ramUsagePct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(telemetry.ramUsagePct, 100)}%`,
                        backgroundColor:
                          telemetry.ramUsagePct > 85
                            ? '#ef4444'
                            : telemetry.ramUsagePct > 70
                            ? '#f59e0b'
                            : '#0ea5e9',
                      }}
                    />
                  </div>
                </div>

                {/* Key Telemetry Metrics Grid */}
                <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px] border-t border-slate-200/60">
                  <div className="flex items-center justify-between p-1 bg-white/70 dark:bg-black/20 rounded border border-slate-200/50">
                    <span className={t.cardSubtext}>TPS:</span>
                    <span className="font-mono font-bold">{telemetry.tps}</span>
                  </div>
                  <div className="flex items-center justify-between p-1 bg-white/70 dark:bg-black/20 rounded border border-slate-200/50">
                    <span className={t.cardSubtext}>Sesiones:</span>
                    <span className="font-mono font-bold">{telemetry.activeSessions}</span>
                  </div>
                  <div className="flex items-center justify-between p-1 bg-white/70 dark:bg-black/20 rounded border border-slate-200/50">
                    <span className={t.cardSubtext}>Latencia P95:</span>
                    <span className="font-mono font-bold">{telemetry.p95LatencyMs} ms</span>
                  </div>
                  <div className="flex items-center justify-between p-1 bg-white/70 dark:bg-black/20 rounded border border-slate-200/50">
                    <span className={t.cardSubtext}>Cuello:</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400 truncate">
                      {telemetry.primaryBottleneck || 'Normal'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-1 grid grid-cols-2 gap-2">
              {onOpenPerformanceOverview && (
                <button
                  onClick={() => onOpenPerformanceOverview(host)}
                  className={`py-2 px-2.5 rounded-lg ${t.btnSecondary} font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer text-center hover:scale-[1.01] active:scale-[0.99]`}
                  title="Abrir métricas históricas y telemetría D3"
                >
                  <TrendingUp className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">Rendimiento (D3)</span>
                </button>
              )}

              {onOpenWorkspace && (
                <button
                  onClick={() => onOpenWorkspace(host)}
                  className={`py-2 px-2.5 rounded-lg ${t.btnPrimary} font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer text-center hover:scale-[1.01] active:scale-[0.99]`}
                  title="Abrir consola de diagnóstico y administración de base de datos"
                >
                  <Database className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">Consola Motor BD</span>
                </button>
              )}
            </div>
          </>
        ) : (
          /* Empty state when no host is selected */
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className={`p-4 rounded-full ${t.cardInnerBg} border ${t.tableBorder} shadow-2xs`}>
              <Server className="w-8 h-8 opacity-40 text-slate-500" />
            </div>
            <div className="space-y-1">
              <h4 className={`text-xs font-bold uppercase tracking-wider ${t.pageText}`}>
                Ningún host seleccionado
              </h4>
              <p className={`text-[11px] ${t.cardSubtext} leading-relaxed max-w-[220px]`}>
                Haz clic en cualquier servidor de la tabla para inspeccionar su telemetría, almacenamiento y lanzar diagnósticos.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
