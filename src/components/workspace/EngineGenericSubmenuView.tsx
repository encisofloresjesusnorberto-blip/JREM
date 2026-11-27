import React, { useState } from 'react';
import { Host, AppTheme } from '../../types';
import { getThemeClasses } from '../../utils/themeConfig';
import { getWorkspaceChartTheme } from '../../utils/workspaceTheme';
import { getSubmenuEngineData } from '../../data/engineSubmenuMockData';
import { getSubmenuTargetedQueries } from '../../data/submenuTargetedQueries';
import { SubmenuTargetedQueriesPanel } from './SubmenuTargetedQueriesPanel';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Activity,
  Layers,
  Database,
  Cpu,
  HardDrive,
  Shield,
  Zap,
  CheckCircle,
  AlertCircle,
  Clock,
  Terminal,
  Server,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

interface EngineGenericSubmenuViewProps {
  host: Host;
  moduleName: string;
  submenuName: string;
  currentTheme: AppTheme;
  onActionFeedback?: (msg: string) => void;
  onOpenSqlModal?: (sql?: string, title?: string) => void;
}

export const EngineGenericSubmenuView: React.FC<EngineGenericSubmenuViewProps> = ({
  host,
  moduleName,
  submenuName,
  currentTheme,
  onActionFeedback,
  onOpenSqlModal,
}) => {
  const [interactionSeed, setInteractionSeed] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);
  const t = getThemeClasses(currentTheme);
  const chartTheme = getWorkspaceChartTheme(currentTheme);
  const data = getSubmenuEngineData(host, moduleName, submenuName, interactionSeed);

  const submenuQueries = React.useMemo(() => {
    return getSubmenuTargetedQueries(host.motor, moduleName, submenuName, host);
  }, [host.motor, moduleName, submenuName, host]);

  const handleRefreshData = () => {
    setIsUpdating(true);
    setInteractionSeed((s) => s + 1);
    setTimeout(() => {
      setIsUpdating(false);
      onActionFeedback?.(`Telemetría de ${submenuName} actualizada en vivo.`);
    }, 300);
  };

  const getMetricIcon = (idx: number) => {
    switch (idx % 4) {
      case 0:
        return <Activity className="w-3.5 h-3.5" style={{ color: chartTheme.primary }} />;
      case 1:
        return <Cpu className="w-3.5 h-3.5" style={{ color: chartTheme.secondary }} />;
      case 2:
        return <Layers className="w-3.5 h-3.5 text-amber-500" />;
      case 3:
      default:
        return <HardDrive className="w-3.5 h-3.5 text-emerald-500" />;
    }
  };

  const tooltipStyle = {
    backgroundColor: chartTheme.tooltipBg,
    borderColor: chartTheme.tooltipBorder,
    color: chartTheme.tooltipText,
    borderRadius: 8,
    fontSize: 11,
    boxShadow: currentTheme === 'claro' ? '0 4px 6px -1px rgba(0,0,0,0.1)' : undefined,
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* INTERACTIVE CONTROLS BAR: Dynamic updates on each interaction */}
      <div className={`flex items-center justify-between flex-wrap gap-2.5 p-2.5 rounded-lg ${t.cardBg} border ${t.tableBorder} shadow-2xs`}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: chartTheme.primary }} />
          <span className={`text-xs font-bold ${t.pageText}`}>Supervisión Dinámica del Submódulo</span>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${chartTheme.badgePrimary}`}>
            Muestreo #{interactionSeed > 0 ? interactionSeed : 'Inicial'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefreshData}
            disabled={isUpdating}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-all shadow-2xs ${
              currentTheme === 'claro'
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300'
                : 'bg-white/10 hover:bg-white/15 text-white border border-white/15'
            }`}
            title="Generar nueva muestra de datos en vivo para este submódulo"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isUpdating ? 'animate-spin' : ''}`} style={{ color: chartTheme.primary }} />
            <span>Actualizar Telemetría</span>
          </button>

          {onOpenSqlModal && (
            <button
              onClick={onOpenSqlModal}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-all shadow-2xs ${
                currentTheme === 'claro'
                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : 'bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 border border-emerald-700/50'
              }`}
              title="Inspeccionar la consulta SQL subyacente"
            >
              <Terminal className="w-3.5 h-3.5 text-emerald-500" />
              <span>Ver Query SQL</span>
            </button>
          )}
        </div>
      </div>

      {/* ROW 1: 4 SPECIALIZED KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {data.metrics.map((m, idx) => (
          <div
            key={idx}
            className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col justify-between transition-all`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold ${t.cardTitle} uppercase tracking-wider`}>
                {m.label}
              </span>
              {getMetricIcon(idx)}
            </div>
            <div
              className={`text-xl font-black font-mono mt-1 ${
                m.isHighlight
                  ? currentTheme === 'claro'
                    ? 'text-slate-950 font-extrabold'
                    : 'text-emerald-400 font-extrabold'
                  : t.cardMetric
              }`}
            >
              {m.value}
            </div>
            <div className={`text-[10px] ${t.cardSubtext} mt-0.5 truncate`}>{m.subtext}</div>
          </div>
        ))}
      </div>

      {/* ROW 2: ARCHITECTURE TELEMETRY + CHART CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Card: Host & Engine Specific Parameters */}
        <div className={`lg:col-span-2 ${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs flex flex-col justify-between`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4" style={{ color: chartTheme.primary }} />
                <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider`}>
                  Detalle Operativo del Submódulo ({host.motor} - {submenuName})
                </h3>
              </div>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${chartTheme.badgePrimary}`}>
                {data.sourceView}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mb-3">
              {data.details.map((det, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 ${t.cardInnerBg} rounded border ${t.tableBorder} flex items-center justify-between`}
                >
                  <span className={`${t.cardSubtext} text-[11px]`}>{det.label}:</span>
                  <span className={`font-mono font-bold text-[11px] ${t.pageText} text-right truncate max-w-[55%]`}>
                    {det.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action buttons if available */}
          {data.actions && data.actions.length > 0 && (
            <div className={`pt-2 border-t ${t.tableBorder} flex items-center gap-2 flex-wrap`}>
              {data.actions.map((act, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInteractionSeed((s) => s + 1);
                    onActionFeedback?.(act.actionMsg);
                  }}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded flex items-center gap-1.5 cursor-pointer transition-all shadow-xs ${
                    currentTheme === 'claro'
                      ? 'bg-slate-900 text-white hover:bg-slate-800'
                      : 'bg-emerald-600/90 text-white hover:bg-emerald-500'
                  }`}
                >
                  <Zap className="w-3 h-3 text-amber-300" />
                  <span>{act.label}</span>
                </button>
              ))}
              {onOpenSqlModal && (
                <button
                  onClick={onOpenSqlModal}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded flex items-center gap-1.5 cursor-pointer transition-all border ${t.tableBorder} ${t.btnSecondary}`}
                >
                  <Terminal className="w-3 h-3" />
                  <span>Ver Query SQL / Telemetría</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Card: Responsive Theme-Aware Mini Chart or Donut */}
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold ${t.pageText} uppercase tracking-wider`}>
              Métrica de Tendencia ({submenuName})
            </span>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: chartTheme.indicatorDot }} />
          </div>

          <div className="h-48 w-full">
            {data.chartType === 'bar' && data.chartData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 15 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: chartTheme.axisText }} interval={0} />
                  <YAxis tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey={Object.keys(data.chartData[0])[1]} fill={chartTheme.primary} radius={[4, 4, 0, 0]} />
                  {Object.keys(data.chartData[0])[2] && (
                    <Bar dataKey={Object.keys(data.chartData[0])[2]} fill={chartTheme.secondary} radius={[4, 4, 0, 0]} />
                  )}
                </BarChart>
              </ResponsiveContainer>
            ) : data.chartType === 'pie' && data.chartData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={58}
                    paddingAngle={3}
                  >
                    {data.chartData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          [
                            chartTheme.primary,
                            chartTheme.pieUtilizado,
                            chartTheme.pieLibre,
                            chartTheme.accent,
                            chartTheme.purple,
                          ][index % 5]
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : data.chartType === 'line' && data.chartData ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.chartData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                  <YAxis tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey={Object.keys(data.chartData[0])[1]} stroke={chartTheme.primary} strokeWidth={2} dot={{ r: 3 }} />
                  {Object.keys(data.chartData[0])[2] && (
                    <Line type="monotone" dataKey={Object.keys(data.chartData[0])[2]} stroke={chartTheme.secondary} strokeWidth={2} strokeDasharray="3 3" dot={{ r: 2 }} />
                  )}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              // Default Area Chart
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={
                    data.chartData || [
                      { time: '09:00', val: 65 },
                      { time: '09:20', val: 84 },
                      { time: '09:40', val: 78 },
                      { time: '10:00', val: 92 },
                    ]
                  }
                  margin={{ top: 10, right: 15, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                  <YAxis tick={{ fontSize: 10, fill: chartTheme.axisText }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey={data.chartData ? Object.keys(data.chartData[0])[1] : 'val'}
                    stroke={chartTheme.areaStroke}
                    fill={chartTheme.areaFill}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ROW 3: DETAILED TELEMETRY TABLE */}
      {data.tableHeaders && data.tableRows && (
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs overflow-hidden`}>
          <div className={`p-3.5 ${t.cardInnerBg} border-b ${t.tableBorder} flex items-center justify-between`}>
            <span className={`font-bold text-xs ${t.pageText} uppercase tracking-wider`}>
              Registros y Parámetros ({submenuName})
            </span>
            <span className={`text-[10px] font-mono ${t.cardSubtext}`}>
              Total Filas: {data.tableRows.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className={t.tableHeaderBg}>
                <tr>
                  {data.tableHeaders.map((hdr, idx) => (
                    <th key={idx} className="py-2.5 px-3 whitespace-nowrap">
                      {hdr}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={`divide-y ${t.tableDivider}`}>
                {data.tableRows.map((row, rIdx) => (
                  <tr key={rIdx} className={`hover:${t.tableRowHover}`}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`py-2 px-3 whitespace-nowrap ${
                          cIdx === 0
                            ? `font-bold ${t.pageText}`
                            : cIdx === 1
                            ? `font-mono ${t.cardMetric}`
                            : `${t.cardSubtext}`
                        }`}
                      >
                        {String(cell).includes('VALID') || String(cell).includes('ONLINE') || String(cell).includes('ÓPTIMO') || String(cell).includes('OPEN') ? (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${chartTheme.badgeSuccess}`}>
                            {cell}
                          </span>
                        ) : String(cell).includes('INVALID') || String(cell).includes('EXPIRED') || String(cell).includes('LOCKED') || String(cell).includes('ALTA') ? (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${chartTheme.badgeDanger}`}>
                            {cell}
                          </span>
                        ) : String(cell).includes('STALE') || String(cell).includes('CANDIDATO') ? (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${chartTheme.badgeWarning}`}>
                            {cell}
                          </span>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ROW 4: 4 TARGETED DIAGNOSTIC QUERIES FOR THIS SUBMENU */}
      <SubmenuTargetedQueriesPanel
        queries={submenuQueries}
        submenuName={submenuName}
        currentTheme={currentTheme}
        onActionFeedback={onActionFeedback}
        onOpenSqlModal={onOpenSqlModal}
      />
    </div>
  );
};
