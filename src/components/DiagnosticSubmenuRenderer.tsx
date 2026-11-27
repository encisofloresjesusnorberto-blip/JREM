import React, { useState } from 'react';
import { Host } from '../types';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import {
  TablespaceData,
  SqlStatementData,
  ActiveSessionData,
  BackupJobData,
  DbParameterData,
  ClusterNodeData,
  ReplicationData,
  WaitClassData,
  SystemEventData,
  SgaPgaStatData,
  AsmDiskgroupData,
  UserSecurityData,
  AuditRecordData,
  InvalidObjectData,
  CdbPdbData,
  OracleInstanceData,
  PatchInventoryData,
  LongopsData,
} from '../data/databaseDiagnosticsData';
import { PerformanceOverview } from './PerformanceOverview';
import { HistoricalMetricsTab } from './HistoricalMetricsTab';
import { EngineGenericSubmenuView } from './workspace/EngineGenericSubmenuView';
import { SubmenuTargetedQueriesPanel } from './workspace/SubmenuTargetedQueriesPanel';
import { getSubmenuTargetedQueries } from '../data/submenuTargetedQueries';
import { getWorkspaceChartTheme } from '../utils/workspaceTheme';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Activity,
  Cpu,
  Layers,
  Database,
  Server,
  Zap,
  HardDrive,
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Unlock,
  Terminal,
  Play,
  RotateCw,
  FileText,
  Sparkles,
  TrendingUp,
  Share2,
  Sliders,
  Check,
  X,
  ExternalLink,
} from 'lucide-react';

interface DiagnosticSubmenuRendererProps {
  host: Host;
  allHosts: Host[];
  activeModule: string;
  activeSubmenu: string;
  currentTheme?: AppTheme;
  tablespaces: TablespaceData[];
  topSqlList: SqlStatementData[];
  activeSessions: ActiveSessionData[];
  backupJobs: BackupJobData[];
  parameters: DbParameterData[];
  clusterNodes: ClusterNodeData[];
  replicationInfo: ReplicationData;
  waitClasses: WaitClassData[];
  systemEvents: SystemEventData[];
  sgaPgaStats: SgaPgaStatData[];
  asmDiskgroups: AsmDiskgroupData[];
  securityUsers: UserSecurityData[];
  auditRecords: AuditRecordData[];
  invalidObjects: InvalidObjectData[];
  pdbsList: CdbPdbData[];
  oracleInstances: OracleInstanceData[];
  patchInventory: PatchInventoryData[];
  longopsList: LongopsData[];
  onSelectSql: (sql: SqlStatementData) => void;
  onActionFeedback: (msg: string) => void;
  onSwitchHost: (h: Host) => void;
  onOpenSqlModal: (sql?: string, title?: string) => void;
}

export const DiagnosticSubmenuRenderer: React.FC<DiagnosticSubmenuRendererProps> = ({
  host,
  allHosts,
  activeModule,
  activeSubmenu,
  currentTheme = 'verde',
  tablespaces,
  topSqlList,
  activeSessions,
  backupJobs,
  parameters,
  clusterNodes,
  replicationInfo,
  waitClasses,
  systemEvents,
  sgaPgaStats,
  asmDiskgroups,
  securityUsers,
  auditRecords,
  invalidObjects,
  pdbsList,
  oracleInstances,
  patchInventory,
  longopsList,
  onSelectSql,
  onActionFeedback,
  onSwitchHost,
  onOpenSqlModal,
}) => {
  const t = getThemeClasses(currentTheme);
  const isRac = host.rac === 'SI';
  const is23ai = (host.version || '').startsWith('23') || (host.version || '').includes('23ai');

  const currentSubmenuQueries = React.useMemo(() => {
    return getSubmenuTargetedQueries(host.motor, activeModule, activeSubmenu, host);
  }, [host.motor, activeModule, activeSubmenu, host]);

  // Search filter for parameters table
  const [paramSearch, setParamSearch] = useState('');
  // AWR selector simulation
  const [awrSnapBegin, setAwrSnapBegin] = useState('48190');
  const [awrSnapEnd, setAwrSnapEnd] = useState('48192');

  const subLower = (activeSubmenu || '').toLowerCase();
  const modLower = (activeModule || '').toLowerCase();

  const chartTheme = getWorkspaceChartTheme(currentTheme);

  // Color palette for charts matching theme
  const chartColors = {
    primary: chartTheme.primary,
    secondary: chartTheme.secondaryLight || chartTheme.secondary,
    accent: chartTheme.accent,
    danger: chartTheme.danger,
    purple: chartTheme.purple,
    cyan: chartTheme.cyan,
  };

  const tooltipStyle = {
    backgroundColor: chartTheme.tooltipBg,
    borderColor: chartTheme.tooltipBorder,
    color: chartTheme.tooltipText,
    borderRadius: 8,
    fontSize: 11,
    boxShadow: currentTheme === 'claro' ? '0 4px 6px -1px rgba(0,0,0,0.1)' : undefined,
  };

  // =========================================================================
  // 1. GENERAL MODULE
  // =========================================================================
  if (modLower === 'general') {
    if (subLower.includes('cdb') || subLower.includes('pdb') || subLower.includes('database')) {
      const pdbChartData = pdbsList.map((p) => {
        const sizeNum = typeof p.totalSizeGb === 'number'
          ? p.totalSizeGb
          : parseFloat(String(p.sizeGb || p.totalSizeGb || '0').replace(' GB', '')) || 0;
        return {
          name: p.name,
          gb: sizeNum,
        };
      });

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className={`lg:col-span-2 ${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
              <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} flex items-center justify-between`}>
                <span className={`font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
                  Contenedores Pluggable Databases (V$PDBS)
                </span>
                <span className={`text-[11px] ${t.badgeInfo} px-2 py-0.5 rounded font-bold`}>{pdbsList.length} PDBs</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className={t.tableHeaderBg}>
                    <tr>
                      <th className="py-2.5 px-3">CON_ID</th>
                      <th className="py-2.5 px-3">Nombre PDB</th>
                      <th className="py-2.5 px-3">Apertura</th>
                      <th className="py-2.5 px-3 text-right">Tamaño Asignado</th>
                      {is23ai && <th className="py-2.5 px-3 text-center">AI Vector Search</th>}
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.tableDivider}`}>
                    {pdbsList.map((pdb) => (
                      <tr key={pdb.conId} className={`hover:${t.tableRowHover}`}>
                        <td className={`py-2.5 px-3 font-bold ${t.cardMetric}`}>{pdb.conId}</td>
                        <td className={`py-2.5 px-3 font-bold ${t.pageText} font-sans flex items-center gap-1.5`}>
                          <Database className="w-3.5 h-3.5 text-emerald-500" />
                          {pdb.name}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.badgeOk}`}>
                            {pdb.openMode}
                          </span>
                        </td>
                        <td className={`py-2.5 px-3 text-right font-bold ${t.cardMetric}`}>
                          {pdb.sizeGb || (pdb.totalSizeGb ? `${pdb.totalSizeGb} GB` : '0 GB')}
                        </td>
                        {is23ai && (
                          <td className="py-2.5 px-3 text-center">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              {pdb.vectorIndexesCount ?? pdb.vectorIndexCount ?? 0} índices
                            </span>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col`}>
              <div className={`text-xs font-bold ${t.pageText} uppercase tracking-wider mb-2`}>
                Distribución de Tamaño por PDB (GB)
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pdbChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: chartTheme.axisText }} interval={0} angle={-25} textAnchor="end" />
                    <YAxis tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="gb" fill={chartColors.primary} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    if (subLower === 'resumen general' || subLower === 'resumen') {
      const storageSummary = [
        { name: 'Utilizado', value: tablespaces.reduce((acc, t) => acc + t.usedMb, 0) / 1024, fill: chartTheme.pieUtilizado },
        { name: 'Libre', value: tablespaces.reduce((acc, t) => acc + t.freeMb, 0) / 1024, fill: chartTheme.pieLibre },
      ];

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs`}>
              <div className={`text-[11px] font-bold ${t.cardTitle} uppercase`}>Base de Datos / DBID</div>
              <div className={`text-xl font-black font-mono ${t.cardMetric} mt-1`}>{host.db}</div>
              <div className={`text-[10px] ${t.cardSubtext} mt-0.5`}>DBID: 3948192841</div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs`}>
              <div className={`text-[11px] font-bold ${t.cardTitle} uppercase`}>Versión del Motor</div>
              <div className={`text-lg font-black font-mono ${t.pageText} mt-1`}>{(host.version || '19c').split(' ')[0]}</div>
              <div className={`text-[10px] ${t.cardSubtext} font-semibold mt-0.5`}>{host.version || '19c'}</div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs`}>
              <div className={`text-[11px] font-bold ${t.cardTitle} uppercase`}>Modo & Rol</div>
              <div className={`text-lg font-black font-mono ${t.pageText} mt-1`}>{host.open_mode || 'READ WRITE'}</div>
              <div className={`text-[10px] ${t.cardSubtext} mt-0.5`}>Rol: {host.db_role || 'PRIMARY'} | Archivelog: {host.archive_log}</div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs`}>
              <div className={`text-[11px] font-bold ${t.cardTitle} uppercase`}>Capacidad / Almacenamiento</div>
              <div className={`text-xl font-black font-mono ${t.cardMetric} mt-1`}>{host.peso_db}</div>
              <div className={`text-[10px] ${t.cardSubtext} mt-0.5`}>ASM Redundancy: NORMAL (+DATA)</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className={`lg:col-span-2 ${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs`}>
              <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider mb-3`}>
                Estado y Arquitectura de la Instancia ({host.hostname})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className={`p-3 ${t.cardInnerBg} rounded border ${t.tableBorder} space-y-1.5`}>
                  <div className="flex justify-between">
                    <span className={t.cardSubtext}>Cluster RAC:</span>
                    <span className={`font-mono font-bold ${isRac ? 'text-emerald-500' : t.pageText}`}>{host.rac}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.cardSubtext}>Alta Disponibilidad (HA):</span>
                    <span className="font-mono font-bold text-amber-500">{host.ha}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.cardSubtext}>Logins Permitidos:</span>
                    <span className="font-mono font-bold text-emerald-500">ALLOWED (READ WRITE)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.cardSubtext}>Uptime de Instancia:</span>
                    <span className={`font-mono ${t.pageText}`}>84 días, 14 horas</span>
                  </div>
                </div>

                <div className={`p-3 ${t.cardInnerBg} rounded border ${t.tableBorder} space-y-1.5`}>
                  <div className="flex justify-between">
                    <span className={t.cardSubtext}>Plataforma SO:</span>
                    <span className={`font-mono ${t.pageText}`}>Linux x86_64 (RHEL 8.8)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.cardSubtext}>SGA Asignada:</span>
                    <span className={`font-mono font-bold ${t.cardMetric}`}>128 GB (sga_target)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.cardSubtext}>PGA Asignada:</span>
                    <span className={`font-mono font-bold ${t.cardMetric}`}>32 GB (pga_aggregate_target)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={t.cardSubtext}>JREM Health Score:</span>
                    <span className="font-mono font-bold text-emerald-500">98 / 100 (Óptimo)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col`}>
              <div className={`text-xs font-bold ${t.pageText} uppercase tracking-wider mb-2`}>
                Capacidad de Tablespaces (GB)
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={storageSummary} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={4}>
                      {storageSummary.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    // All other general submenus (instancias, parámetros, parches, versiones, so/uptime)
    return (
      <EngineGenericSubmenuView
        host={host}
        moduleName={activeModule}
        submenuName={activeSubmenu}
        currentTheme={currentTheme}
        onActionFeedback={onActionFeedback}
        onOpenSqlModal={onOpenSqlModal}
      />
    );
  }

  // =========================================================================
  // 2. PERFORMANCE MODULE
  // =========================================================================
  if (modLower === 'performance') {
    if (subLower.includes('hub') || subLower.includes('compare') || subLower.includes('period') || subLower.includes('overview')) {
      return (
        <PerformanceOverview
          host={host}
          allHosts={allHosts}
          onSelectHost={onSwitchHost}
          currentTheme={currentTheme}
        />
      );
    }

    if (subLower.includes('db time') || subLower.includes('db cpu') || subLower.includes('throughput') || subLower.includes('tps')) {
      const dbTimeTrend = [
        { time: '10:00', cpu: 0.35, userIo: 0.82, sysIo: 0.15, other: 0.1 },
        { time: '10:15', cpu: 0.42, userIo: 0.95, sysIo: 0.18, other: 0.12 },
        { time: '10:30', cpu: 0.55, userIo: 1.15, sysIo: 0.22, other: 0.15 },
        { time: '10:45', cpu: 0.88, userIo: 1.65, sysIo: 0.31, other: 0.2 },
        { time: '11:00', cpu: 0.72, userIo: 1.35, sysIo: 0.25, other: 0.18 },
        { time: '11:15', cpu: 0.45, userIo: 0.88, sysIo: 0.16, other: 0.11 },
        { time: '11:30', cpu: 0.38, userIo: 0.75, sysIo: 0.14, other: 0.09 },
      ];

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs`}>
              <div className={`text-[11px] font-bold ${t.cardTitle} uppercase`}>DB Time por Segundo</div>
              <div className={`text-2xl font-black font-mono ${t.cardMetric} mt-1`}>1.42 s/s</div>
              <div className={`text-[10px] ${t.cardSubtext} mt-0.5`}>AAS (Average Active Sessions): 1.42</div>
            </div>
            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs`}>
              <div className={`text-[11px] font-bold ${t.cardTitle} uppercase`}>DB CPU Rate</div>
              <div className="text-2xl font-black font-mono text-emerald-500 mt-1">0.38 s/s</div>
              <div className={`text-[10px] ${t.cardSubtext} mt-0.5`}>26.7% del DB Time total</div>
            </div>
            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs`}>
              <div className={`text-[11px] font-bold ${t.cardTitle} uppercase`}>Throughput Ejecuciones</div>
              <div className={`text-2xl font-black font-mono ${t.pageText} mt-1`}>3,420 exec/s</div>
              <div className={`text-[10px] ${t.cardSubtext} mt-0.5`}>248.5 commits/sec</div>
            </div>
            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs`}>
              <div className={`text-[11px] font-bold ${t.cardTitle} uppercase`}>Physical I/O Rate</div>
              <div className="text-2xl font-black font-mono text-amber-500 mt-1">1,840 IOPS</div>
              <div className={`text-[10px] ${t.cardSubtext} mt-0.5`}>Read: 1,220 | Write: 620 IOPS</div>
            </div>
          </div>

          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider`}>
                Evolución de DB Time vs DB CPU (Average Active Sessions - ASH)
              </h3>
              <span className={`text-[11px] ${t.cardSubtext} font-mono`}>V$SYSMETRIC_HISTORY</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dbTimeTrend} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, fontSize: 11 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="cpu" name="DB CPU" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
                  <Area type="monotone" dataKey="userIo" name="User I/O" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
                  <Area type="monotone" dataKey="sysIo" name="System I/O" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.4} />
                  <Area type="monotone" dataKey="other" name="Other Waits" stackId="1" stroke="#a855f7" fill="#a855f7" fillOpacity={0.4} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    if (subLower.includes('wait class') || subLower.includes('wait')) {
      const waitChartData = waitClasses.map((w) => ({
        name: w.waitClass,
        pct: w.pctDbTime,
        seconds: w.timeWaitedSec,
        avgMs: w.avgWaitMs,
      }));

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs`}>
              <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider mb-3`}>
                Porcentaje de DB Time por Clase de Espera (%)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={waitChartData} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, fontSize: 11 }} />
                    <Bar dataKey="pct" fill={chartColors.primary} radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
              <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
                Detalle V$SYSTEM_WAIT_CLASS
              </div>
              <table className="w-full text-left text-xs font-mono">
                <thead className={t.tableHeaderBg}>
                  <tr>
                    <th className="py-2.5 px-3">Wait Class</th>
                    <th className="py-2.5 px-3 text-right">Total Esperas</th>
                    <th className="py-2.5 px-3 text-right">Tiempo (s)</th>
                    <th className="py-2.5 px-3 text-right">Avg (ms)</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.tableDivider}`}>
                  {waitClasses.map((w, idx) => (
                    <tr key={idx} className={`hover:${t.tableRowHover}`}>
                      <td className={`py-2 px-3 font-bold ${t.pageText}`}>{w.waitClass}</td>
                      <td className={`py-2 px-3 text-right ${t.cardSubtext}`}>{w.totalWaits.toLocaleString()}</td>
                      <td className="py-2 px-3 text-right font-bold text-amber-500">{w.timeWaitedSec}s</td>
                      <td className={`py-2 px-3 text-right ${t.cardMetric}`}>{w.avgWaitMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    if (subLower.includes('system event') || subLower.includes('event')) {
      return (
        <div className="space-y-4">
          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
            <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} flex items-center justify-between`}>
              <span className={`font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
                Top Eventos de Espera del Sistema (V$SYSTEM_EVENT)
              </span>
              <span className={`text-[11px] ${t.badgeInfo} px-2 py-0.5 rounded font-bold`}>Ordenado por Tiempo Total Esperado</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className={t.tableHeaderBg}>
                  <tr>
                    <th className="py-2.5 px-3">Evento de Espera</th>
                    <th className="py-2.5 px-3">Clase</th>
                    <th className="py-2.5 px-3 text-right">Total Esperas</th>
                    <th className="py-2.5 px-3 text-right">Tiempo Total (s)</th>
                    <th className="py-2.5 px-3 text-right">Promedio (ms)</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.tableDivider}`}>
                  {systemEvents.map((ev, idx) => (
                    <tr key={idx} className={`hover:${t.tableRowHover}`}>
                      <td className={`py-2.5 px-3 font-bold ${t.pageText}`}>{ev.event}</td>
                      <td className={`py-2.5 px-3 font-sans ${t.cardSubtext}`}>{ev.waitClass}</td>
                      <td className={`py-2.5 px-3 text-right ${t.cardSubtext}`}>{ev.totalWaits.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-amber-500">{ev.timeWaitedSec}s</td>
                      <td className={`py-2.5 px-3 text-right font-bold ${t.cardMetric}`}>{ev.avgWaitMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    if (subLower.includes('cpu') || subLower.includes('ram') || subLower.includes('nodo')) {
      const nodeData = [
        { node: 'Nodo 1 (rac01)', cpu: 28.4, ram: 64.2, load: 1.8 },
        { node: 'Nodo 2 (rac02)', cpu: 34.1, ram: 71.0, load: 2.3 },
      ];

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs`}>
              <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider mb-3`}>
                Utilización de CPU y Memoria por Nodo del Cluster
              </h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={nodeData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="node" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="cpu" name="% CPU Utilizado" fill={chartColors.primary} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="ram" name="% RAM Utilizada" fill={chartColors.secondary} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs space-y-3`}>
              <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider`}>
                Métricas Host OS (Load Average & Run Queue)
              </h3>
              {nodeData.map((nd) => (
                <div key={nd.node} className={`p-3 ${t.cardInnerBg} rounded border ${t.tableBorder}`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className={`font-bold text-xs ${t.pageText}`}>{nd.node}</span>
                    <span className="text-xs font-mono font-bold text-emerald-500">Load Avg: {nd.load}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Cores Físicos: 32 · RAM Total: 256 GB · Interconnect Latency: 0.32 ms
                  </div>
                </div>
              ))}
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    if (subLower.includes('sga') || subLower.includes('pga') || subLower.includes('memoria')) {
      const sgaPie = sgaPgaStats.map((s, idx) => ({
        name: s.name,
        value: s.sizeMb,
        fill: [chartColors.primary, chartColors.secondary, chartColors.accent, chartColors.purple, chartColors.cyan][idx % 5],
      }));

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs flex flex-col`}>
              <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider mb-2`}>
                Distribución de Memoria SGA / PGA (MB)
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={sgaPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}>
                      {sgaPie.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
              <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
                Asignación de Memoria SGA & PGA
              </div>
              <table className="w-full text-left text-xs font-mono">
                <thead className={t.tableHeaderBg}>
                  <tr>
                    <th className="py-2.5 px-3">Estructura</th>
                    <th className="py-2.5 px-3">Componente / Pool</th>
                    <th className="py-2.5 px-3 text-right">Tamaño Asignado</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.tableDivider}`}>
                  {sgaPgaStats.map((s, idx) => (
                    <tr key={idx} className={`hover:${t.tableRowHover}`}>
                      <td className={`py-2 px-3 font-bold ${t.cardMetric}`}>{s.pool}</td>
                      <td className={`py-2 px-3 font-sans ${t.pageText}`}>{s.name}</td>
                      <td className={`py-2 px-3 text-right font-bold ${t.cardMetric}`}>
                        {s.sizeMb > 1024 ? `${(s.sizeMb / 1024).toFixed(1)} GB` : `${s.sizeMb} MB`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    return (
      <EngineGenericSubmenuView
        host={host}
        moduleName={activeModule}
        submenuName={activeSubmenu}
        currentTheme={currentTheme}
        onActionFeedback={onActionFeedback}
        onOpenSqlModal={onOpenSqlModal}
      />
    );
  }

  // =========================================================================
  // 3. SQL MODULE
  // =========================================================================
  if (modLower === 'sql') {
    if (subLower.includes('long') || subLower.includes('running')) {
      return (
        <div className="space-y-4">
          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs`}>
            <div className={`text-xs font-bold ${t.pageText} uppercase tracking-wider mb-2`}>
              Operaciones de Larga Duración en Progreso (V$SESSION_LONGOPS)
            </div>
            <div className="space-y-3">
              {longopsList.map((op) => (
                <div key={op.sid} className={`p-3 ${t.cardInnerBg} rounded border ${t.tableBorder}`}>
                  <div className={`flex justify-between text-xs font-semibold ${t.pageText} mb-1.5`}>
                    <span className="font-bold">{op.opname} ({op.target}) - SID: {op.sid}</span>
                    <span className={`font-mono ${t.cardMetric} font-bold`}>
                      {op.pctDone}% - Restante: ~{op.timeRemainingSec}s
                    </span>
                  </div>
                  <div className={`w-full ${t.cardBg} h-2.5 rounded-full overflow-hidden border ${t.tableBorder}`}>
                    <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${op.pctDone}%` }} />
                  </div>
                  <div className={`text-[10px] ${t.cardSubtext} mt-1.5 font-mono`}>{op.message}</div>
                </div>
              ))}
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    if (subLower.includes('advisor') || subLower.includes('tuning')) {
      const tuningRecommendations = [
        {
          id: 'TUN-01',
          sqlId: '9a7x2bq41pz99',
          finding: 'La consulta realiza escaneo completo de tabla (FTS) en CLIENTES_FACTURACION.',
          recommendation: 'Crear índice B-tree: CREATE INDEX idx_cli_fechas ON CLIENTES_FACTURACION(FECHA_ALTA, COD_PAIS);',
          benefit: '+68% Reducción de I/O',
        },
        {
          id: 'TUN-02',
          sqlId: '3m9k11az900x1',
          finding: 'Estadísticas del optimizador desactualizadas para tabla VENTAS_ANUALES.',
          recommendation: 'Ejecutar DBMS_STATS.GATHER_TABLE_STATS(ownname => \'PROD\', tabname => \'VENTAS_ANUALES\');',
          benefit: '+42% Reducción de CPU',
        },
      ];

      return (
        <div className="space-y-4">
          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
            <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} flex items-center justify-between`}>
              <span className={`font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
                Recomendaciones del SQL Tuning Advisor (DBMS_SQLTUNE)
              </span>
              <span className={`text-[11px] ${t.badgeOk} px-2 py-0.5 rounded font-bold`}>2 Recomendaciones Disponibles</span>
            </div>
            <div className="p-3 space-y-3">
              {tuningRecommendations.map((tun) => (
                <div key={tun.id} className={`p-3 rounded-lg border ${t.tableBorder} ${t.cardInnerBg}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono font-bold text-amber-500 text-xs">SQL_ID: {tun.sqlId}</span>
                    <span className="text-[11px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      Beneficio Estimado: {tun.benefit}
                    </span>
                  </div>
                  <p className={`text-xs ${t.pageText} mb-2`}>{tun.finding}</p>
                  <div className="p-2 rounded bg-slate-900/60 font-mono text-[11px] text-sky-300 border border-slate-700/50 mb-2">
                    {tun.recommendation}
                  </div>
                  <button
                    onClick={() => onActionFeedback(`Recomendación ${tun.id} enviada para validación y compilación`)}
                    className={`px-3 py-1 rounded text-xs font-bold text-white ${t.btnPrimary} cursor-pointer transition-colors`}
                  >
                    Validar e Implementar
                  </button>
                </div>
              ))}
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    if (subLower.includes('plan') || subLower.includes('xplan')) {
      const topSql = topSqlList[0];
      return (
        <div className="space-y-4">
          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
                Plan de Ejecución del Optimizador (DBMS_XPLAN.DISPLAY_CURSOR) - SQL_ID: {topSql?.sqlId}
              </span>
              <span className={`text-[11px] ${t.badgeInfo} px-2 py-0.5 rounded font-bold font-mono`}>
                Cost: {topSql?.optimizerCost} | Plan Hash: {topSql?.planHash}
              </span>
            </div>
            <div className="p-3 rounded bg-slate-950 font-mono text-xs text-slate-200 border border-slate-800 overflow-x-auto space-y-1">
              {topSql?.planText.map((line, idx) => (
                <div key={idx} className="whitespace-pre">{line}</div>
              ))}
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    // Default Top SQL
    const topSqlChart = topSqlList.slice(0, 6).map((s) => ({
      sqlId: s.sqlId,
      cpu: s.cpuSec,
      elapsed: s.elapsedSec,
    }));

    if (
      subLower.includes('full') ||
      subLower.includes('scan') ||
      subLower.includes('index') ||
      subLower.includes('no-index') ||
      subLower.includes('history') ||
      subLower.includes('collscan') ||
      subLower.includes('profiler') ||
      subLower.includes('digest') ||
      subLower.includes('cache')
    ) {
      return (
        <EngineGenericSubmenuView
          host={host}
          moduleName={activeModule}
          submenuName={activeSubmenu}
          currentTheme={currentTheme}
          onActionFeedback={onActionFeedback}
          onOpenSqlModal={onOpenSqlModal}
        />
      );
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className={`lg:col-span-2 ${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
            <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} flex items-center justify-between`}>
              <div className={`font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
                Top Consultas SQL Más Consumidoras ({activeSubmenu})
              </div>
              <span className={`text-[11px] ${t.cardSubtext}`}>
                Haz clic en una fila para ver el Plan y Métricas
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className={t.tableHeaderBg}>
                  <tr>
                    <th className="py-2.5 px-3">SQL ID</th>
                    <th className="py-2.5 px-3">Módulo</th>
                    <th className="py-2.5 px-3 text-right">Ejecuciones</th>
                    <th className="py-2.5 px-3 text-right">Tiempo Total</th>
                    <th className="py-2.5 px-3 text-right">CPU (s)</th>
                    <th className="py-2.5 px-3 text-right">Buffer Gets</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.tableDivider}`}>
                  {topSqlList.map((sql, idx) => (
                    <tr
                      key={idx}
                      onClick={() => onSelectSql(sql)}
                      className={`hover:${t.tableRowHover} cursor-pointer transition-colors`}
                    >
                      <td className="py-2.5 px-3 font-bold text-amber-500">{sql.sqlId}</td>
                      <td className={`py-2.5 px-3 font-sans ${t.pageText}`}>{sql.module}</td>
                      <td className={`py-2.5 px-3 text-right ${t.cardSubtext}`}>{sql.executions.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-amber-500">{sql.elapsedSec}s</td>
                      <td className={`py-2.5 px-3 text-right font-bold ${t.cardMetric}`}>{sql.cpuSec}s</td>
                      <td className={`py-2.5 px-3 text-right ${t.cardSubtext}`}>{sql.bufferGets.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col`}>
            <div className={`text-xs font-bold ${t.pageText} uppercase tracking-wider mb-2`}>
              Tiempo CPU por SQL_ID (s)
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topSqlChart} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                  <YAxis type="category" dataKey="sqlId" tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="cpu" name="CPU (s)" fill={chartColors.primary} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <SubmenuTargetedQueriesPanel
          queries={currentSubmenuQueries}
          submenuName={activeSubmenu}
          currentTheme={currentTheme}
          onActionFeedback={onActionFeedback}
          onOpenSqlModal={onOpenSqlModal}
        />
      </div>
    );
  }

  // =========================================================================
  // 4. STORAGE MODULE
  // =========================================================================
  if (modLower === 'storage') {
    if (subLower.includes('asm')) {
      return (
        <div className="space-y-4">
          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
            <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} flex items-center justify-between`}>
              <span className={`font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
                Diskgroups de Automatic Storage Management (ASM)
              </span>
              <span className={`text-[11px] ${t.badgeOk} px-2 py-0.5 rounded font-bold`}>✓ Cluster ASM Operativo</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className={t.tableHeaderBg}>
                  <tr>
                    <th className="py-2.5 px-3">Diskgroup</th>
                    <th className="py-2.5 px-3">Redundancia</th>
                    <th className="py-2.5 px-3 text-right">Tamaño Total</th>
                    <th className="py-2.5 px-3 text-right">Libre</th>
                    <th className="py-2.5 px-3 text-right">Utilizado</th>
                    <th className="py-2.5 px-3 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.tableDivider}`}>
                  {asmDiskgroups.map((dg) => (
                    <tr key={dg.name} className={`hover:${t.tableRowHover}`}>
                      <td className="py-2.5 px-3 font-bold text-amber-500">+{dg.name}</td>
                      <td className={`py-2.5 px-3 ${t.cardSubtext}`}>{dg.redundancy}</td>
                      <td className={`py-2.5 px-3 text-right font-bold ${t.pageText}`}>{dg.totalGb} GB</td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-500">{dg.freeGb} GB</td>
                      <td className={`py-2.5 px-3 text-right font-bold ${t.cardMetric}`}>{dg.usedPercent}%</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.badgeOk}`}>{dg.state}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    if (subLower.includes('size') || subLower.includes('crecimiento') || subLower.includes('historial')) {
      const growthTrend = [
        { mes: 'Ene', sizeGb: 480, usedGb: 390 },
        { mes: 'Feb', sizeGb: 500, usedGb: 412 },
        { mes: 'Mar', sizeGb: 500, usedGb: 435 },
        { mes: 'Abr', sizeGb: 540, usedGb: 460 },
        { mes: 'May', sizeGb: 560, usedGb: 488 },
        { mes: 'Jun', sizeGb: 600, usedGb: 520 },
      ];

      return (
        <div className="space-y-4">
          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider`}>
                Crecimiento Histórico de Base de Datos (Últimos 6 Meses)
              </h3>
              <span className={`text-[11px] ${t.badgeOk} px-2 py-0.5 rounded font-bold`}>
                Tasa de Crecimiento: +22 GB / Mes
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthTrend} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                  <XAxis dataKey="mes" tick={{ fontSize: 11, fill: chartTheme.axisText }} />
                  <YAxis tick={{ fontSize: 11, fill: chartTheme.axisText }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="sizeGb" name="Capacidad Asignada (GB)" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="usedGb" name="Espacio Ocupado (GB)" stroke={chartColors.primary} fill={chartColors.primary} fillOpacity={0.4} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    if (
      subLower.includes('temp') ||
      subLower.includes('undo') ||
      subLower.includes('fra') ||
      subLower.includes('recycle') ||
      subLower.includes('relation') ||
      subLower.includes('top tables') ||
      subLower.includes('indexes') ||
      subLower.includes('database size') ||
      subLower.includes('db size') ||
      subLower.includes('temporary') ||
      subLower.includes('filesystem') ||
      subLower.includes('checksum') ||
      subLower.includes('datadir') ||
      subLower.includes('binlog') ||
      subLower.includes('bloat') ||
      subLower.includes('vacuum') ||
      subLower.includes('data free')
    ) {
      return (
        <EngineGenericSubmenuView
          host={host}
          moduleName={activeModule}
          submenuName={activeSubmenu}
          currentTheme={currentTheme}
          onActionFeedback={onActionFeedback}
          onOpenSqlModal={onOpenSqlModal}
        />
      );
    }

    // Default Tablespaces
    const tbChartData = tablespaces.slice(0, 6).map((tb) => ({
      name: tb.name,
      usedGb: Number((tb.usedMb / 1024).toFixed(1)),
      freeGb: Number((tb.freeMb / 1024).toFixed(1)),
    }));

    return (
      <div className="space-y-4">
        {/* Gráfica de Capacidad Tablespaces */}
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider`}>
              Distribución de Espacio en Tablespaces Principales (GB)
            </h3>
            <span className={`text-[11px] ${t.badgeOk} px-2 py-0.5 rounded font-bold`}>
              Almacenamiento Autoextensible
            </span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tbChartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                <YAxis tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="usedGb" name="Usado (GB)" fill={chartColors.primary} radius={[4, 4, 0, 0]} />
                <Bar dataKey="freeGb" name="Libre (GB)" fill={chartColors.secondary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
          <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} flex items-center justify-between`}>
            <span className={`font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
              Estado y Ocupación de Tablespaces ({tablespaces.length})
            </span>
            <span className={`text-[11px] ${t.badgeOk} px-2 py-0.5 rounded font-bold`}>Autoextend Habilitado</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className={t.tableHeaderBg}>
                <tr>
                  <th className="py-2.5 px-3">Tablespace</th>
                  <th className="py-2.5 px-3">Tipo</th>
                  <th className="py-2.5 px-3 text-right">Tamaño Total</th>
                  <th className="py-2.5 px-3 text-right">Usado</th>
                  <th className="py-2.5 px-3 text-right">Libre</th>
                  <th className="py-2.5 px-3" style={{ width: '180px' }}>% Ocupación</th>
                  <th className="py-2.5 px-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${t.tableDivider}`}>
                {tablespaces.map((tb) => (
                  <tr key={tb.name} className={`hover:${t.tableRowHover}`}>
                    <td className="py-2.5 px-3 font-bold text-amber-500">{tb.name}</td>
                    <td className={`py-2.5 px-3 ${t.cardSubtext}`}>{tb.type}</td>
                    <td className={`py-2.5 px-3 text-right font-bold ${t.pageText}`}>
                      {tb.totalMb > 1024 ? `${(tb.totalMb / 1024).toFixed(1)} GB` : `${tb.totalMb} MB`}
                    </td>
                    <td className={`py-2.5 px-3 text-right font-bold ${t.cardMetric}`}>
                      {tb.usedMb > 1024 ? `${(tb.usedMb / 1024).toFixed(1)} GB` : `${tb.usedMb} MB`}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-500">
                      {tb.freeMb > 1024 ? `${(tb.freeMb / 1024).toFixed(1)} GB` : `${tb.freeMb} MB`}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className={`flex-1 ${t.cardInnerBg} h-2 rounded-full overflow-hidden border ${t.tableBorder}`}>
                          <div
                            className={`h-full rounded-full ${
                              tb.usedPercent > 90 ? 'bg-rose-500' : tb.usedPercent > 75 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(tb.usedPercent, 100)}%` }}
                          />
                        </div>
                        <span className={`font-mono text-[11px] font-bold ${tb.usedPercent > 90 ? 'text-rose-500' : t.pageText}`}>
                          {tb.usedPercent}%
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.badgeOk}`}>{tb.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <SubmenuTargetedQueriesPanel
          queries={currentSubmenuQueries}
          submenuName={activeSubmenu}
          currentTheme={currentTheme}
          onActionFeedback={onActionFeedback}
          onOpenSqlModal={onOpenSqlModal}
        />
      </div>
    );
  }

  // =========================================================================
  // 5. RESPALDOS MODULE
  // =========================================================================
  if (modLower === 'respaldos') {
    if (
      subLower.includes('piece') ||
      subLower.includes('archive') ||
      subLower.includes('coverage') ||
      subLower.includes('readiness') ||
      subLower.includes('verify') ||
      subLower.includes('barman') ||
      subLower.includes('pgbackrest') ||
      subLower.includes('dump') ||
      subLower.includes('clone') ||
      subLower.includes('media')
    ) {
      return (
        <EngineGenericSubmenuView
          host={host}
          moduleName={activeModule}
          submenuName={activeSubmenu}
          currentTheme={currentTheme}
          onActionFeedback={onActionFeedback}
          onOpenSqlModal={onOpenSqlModal}
        />
      );
    }

    const backupChart = backupJobs.map((b) => ({
      key: b.sessionKey.toString(),
      duration: b.elapsedMinutes,
      status: b.status,
    }));

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className={`lg:col-span-2 ${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
            <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} flex items-center justify-between`}>
              <span className={`font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
                Historial de Trabajos RMAN / Backups ({backupJobs.length})
              </span>
              <span className={`text-[11px] ${t.badgeOk} px-2 py-0.5 rounded font-bold`}>
                RPO &lt; 15 min · SLA Cumplido
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className={t.tableHeaderBg}>
                  <tr>
                    <th className="py-2.5 px-3">Session Key</th>
                    <th className="py-2.5 px-3 font-sans">Tipo</th>
                    <th className="py-2.5 px-3">Inicio</th>
                    <th className="py-2.5 px-3 text-right">Duración</th>
                    <th className="py-2.5 px-3 text-right">Tamaño</th>
                    <th className="py-2.5 px-3 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.tableDivider}`}>
                  {backupJobs.map((b) => (
                    <tr key={b.sessionKey} className={`hover:${t.tableRowHover}`}>
                      <td className={`py-2.5 px-3 font-bold ${t.cardMetric}`}>{b.sessionKey}</td>
                      <td className={`py-2.5 px-3 font-sans font-bold ${t.pageText}`}>{b.inputType}</td>
                      <td className={`py-2.5 px-3 ${t.cardSubtext}`}>{b.startTime}</td>
                      <td className={`py-2.5 px-3 text-right font-bold ${t.pageText}`}>{b.elapsedMinutes} min</td>
                      <td className={`py-2.5 px-3 text-right font-bold ${t.cardMetric}`}>{b.outputSize}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.badgeOk}`}>{b.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col`}>
            <div className={`text-xs font-bold ${t.pageText} uppercase tracking-wider mb-2`}>
              Duración de Backups (Minutos)
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={backupChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                  <XAxis dataKey="key" tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                  <YAxis tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="duration" name="Minutos" fill={chartColors.primary} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <SubmenuTargetedQueriesPanel
          queries={currentSubmenuQueries}
          submenuName={activeSubmenu}
          currentTheme={currentTheme}
          onActionFeedback={onActionFeedback}
          onOpenSqlModal={onOpenSqlModal}
        />
      </div>
    );
  }

  // =========================================================================
  // 6. REPLICAS MODULE (Rich Telemetry, Topology Graphic & 4 Submenu Queries)
  // =========================================================================
  if (modLower.includes('replica') || modLower.includes('always on')) {
    return (
      <EngineGenericSubmenuView
        host={host}
        moduleName={activeModule}
        submenuName={activeSubmenu}
        currentTheme={currentTheme}
        onActionFeedback={onActionFeedback}
        onOpenSqlModal={onOpenSqlModal}
      />
    );
  }

  // =========================================================================
  // 7. CLUSTERS MODULE (Clusterware Nodes, Interconnect & 4 Submenu Queries)
  // =========================================================================
  if (modLower.includes('cluster') || modLower.includes('galera')) {
    return (
      <EngineGenericSubmenuView
        host={host}
        moduleName={activeModule}
        submenuName={activeSubmenu}
        currentTheme={currentTheme}
        onActionFeedback={onActionFeedback}
        onOpenSqlModal={onOpenSqlModal}
      />
    );
  }

  // =========================================================================
  // 8. SEGURIDAD MODULE (Audit, Users, Roles & 4 Submenu Queries)
  // =========================================================================
  if (modLower.includes('seguridad')) {
    return (
      <EngineGenericSubmenuView
        host={host}
        moduleName={activeModule}
        submenuName={activeSubmenu}
        currentTheme={currentTheme}
        onActionFeedback={onActionFeedback}
        onOpenSqlModal={onOpenSqlModal}
      />
    );
  }

  // =========================================================================
  // 9. HEALTH CHECK MODULE (Database Scores, Integrity, Alerts & 4 Queries)
  // =========================================================================
  if (modLower.includes('health')) {
    return (
      <EngineGenericSubmenuView
        host={host}
        moduleName={activeModule}
        submenuName={activeSubmenu}
        currentTheme={currentTheme}
        onActionFeedback={onActionFeedback}
        onOpenSqlModal={onOpenSqlModal}
      />
    );
  }

  // =========================================================================
  // 10. ACTIVIDAD MODULE
  // =========================================================================
  if (modLower.includes('actividad')) {
    if (subLower === 'top sessions' || subLower === 'sesiones activas') {
      const waitEventsSummary = [
        { event: 'SQL*Net message from client', count: 12 },
        { event: 'db file sequential read', count: 5 },
        { event: 'enq: TX - row lock contention', count: 2 },
        { event: 'log file sync', count: 1 },
      ];

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className={`lg:col-span-2 ${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
              <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} flex items-center justify-between`}>
                <span className={`font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
                  Sesiones Activas y Monitoreo de Conexiones ({activeSessions.length} Sesiones)
                </span>
                <span className={`text-[11px] ${t.badgeOk} px-2 py-0.5 rounded font-bold`}>V$SESSION / V$PROCESS</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className={t.tableHeaderBg}>
                    <tr>
                      <th className="py-2.5 px-3">SID, Serial#</th>
                      <th className="py-2.5 px-3">Usuario</th>
                      <th className="py-2.5 px-3">Programa / Máquina</th>
                      <th className="py-2.5 px-3">Evento de Espera</th>
                      <th className="py-2.5 px-3 text-right">Tiempo Espera</th>
                      <th className="py-2.5 px-3 text-center">Estado</th>
                      <th className="py-2.5 px-3 text-center">Acción</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.tableDivider}`}>
                    {activeSessions.map((s) => (
                      <tr key={`${s.sid}-${s.serial}`} className={`hover:${t.tableRowHover}`}>
                        <td className="py-2.5 px-3 font-bold text-amber-500">
                          {s.sid},{s.serial}
                        </td>
                        <td className={`py-2.5 px-3 font-bold ${t.pageText}`}>{s.username}</td>
                        <td className={`py-2.5 px-3 ${t.cardSubtext}`}>{s.program}</td>
                        <td className={`py-2.5 px-3 ${t.cardMetric}`}>{s.event}</td>
                        <td className={`py-2.5 px-3 text-right font-bold ${t.pageText}`}>{s.secondsInWait}s</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.badgeWarn}`}>{s.status}</span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            onClick={() => onActionFeedback(`Comando ALTER SYSTEM KILL SESSION '${s.sid},${s.serial}' ejecutado`)}
                            className="px-2 py-1 bg-red-600/80 hover:bg-red-500 text-white rounded text-[10px] font-bold cursor-pointer transition-colors shadow-2xs"
                          >
                            Kill Session
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col`}>
              <div className={`text-xs font-bold ${t.pageText} uppercase tracking-wider mb-2`}>
                Eventos de Espera por Conexión
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={waitEventsSummary} layout="vertical" margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                    <XAxis type="number" tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                    <YAxis type="category" dataKey="event" tick={{ fontSize: 9, fill: chartTheme.axisText }} width={90} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="count" name="Sesiones" fill={chartColors.accent} radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    return (
      <EngineGenericSubmenuView
        host={host}
        moduleName={activeModule}
        submenuName={activeSubmenu}
        currentTheme={currentTheme}
        onActionFeedback={onActionFeedback}
        onOpenSqlModal={onOpenSqlModal}
      />
    );
  }

  // =========================================================================
  // 11. REPORTES MODULE
  // =========================================================================
  if (modLower.includes('reportes')) {
    if (subLower.includes('capacidad') || subLower.includes('crecimiento')) {
      return <HistoricalMetricsTab host={host} currentTheme={currentTheme} />;
    }

    if (subLower.includes('awr') || subLower.includes('addm')) {
      return (
        <div className="space-y-4">
          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider`}>
                Generador de Reportes Automáticos AWR & ADDM ({activeSubmenu})
              </h3>
              <span className={`text-[11px] ${t.badgeOk} px-2 py-0.5 rounded font-bold`}>
                AWR Repository Activo (Intervalo: 60 min)
              </span>
            </div>

            <div className={`p-4 rounded-lg border ${t.tableBorder} ${t.cardInnerBg} space-y-4`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className={`block font-bold mb-1 ${t.pageText}`}>Snapshot Inicial (Begin):</label>
                  <input
                    type="text"
                    value={awrSnapBegin}
                    onChange={(e) => setAwrSnapBegin(e.target.value)}
                    className={`w-full px-3 py-1.5 rounded font-mono ${t.cardBg} border ${t.tableBorder} ${t.pageText}`}
                  />
                </div>
                <div>
                  <label className={`block font-bold mb-1 ${t.pageText}`}>Snapshot Final (End):</label>
                  <input
                    type="text"
                    value={awrSnapEnd}
                    onChange={(e) => setAwrSnapEnd(e.target.value)}
                    className={`w-full px-3 py-1.5 rounded font-mono ${t.cardBg} border ${t.tableBorder} ${t.pageText}`}
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => onActionFeedback(`Generando Reporte AWR para Snapshots ${awrSnapBegin} a ${awrSnapEnd}...`)}
                    className={`w-full py-2 px-4 rounded text-xs font-bold text-white ${t.btnPrimary} cursor-pointer transition-colors shadow-xs flex items-center justify-center gap-1.5`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Generar Reporte AWR HTML</span>
                  </button>
                </div>
              </div>

              <div className="text-[11px] text-slate-400">
                * El reporte ADDM se genera automáticamente sobre el intervalo especificado utilizando el motor de inferencia de Oracle Diagnostic Pack.
              </div>
            </div>
          </div>

          <SubmenuTargetedQueriesPanel
            queries={currentSubmenuQueries}
            submenuName={activeSubmenu}
            currentTheme={currentTheme}
            onActionFeedback={onActionFeedback}
            onOpenSqlModal={onOpenSqlModal}
          />
        </div>
      );
    }

    return (
      <EngineGenericSubmenuView
        host={host}
        moduleName={activeModule}
        submenuName={activeSubmenu}
        currentTheme={currentTheme}
        onActionFeedback={onActionFeedback}
        onOpenSqlModal={onOpenSqlModal}
      />
    );
  }

  // Fallback if none matched - Render specialized engine submenu telemetry!
  return (
    <EngineGenericSubmenuView
      host={host}
      moduleName={activeModule}
      submenuName={activeSubmenu}
      currentTheme={currentTheme}
      onActionFeedback={onActionFeedback}
      onOpenSqlModal={onOpenSqlModal}
    />
  );
};
