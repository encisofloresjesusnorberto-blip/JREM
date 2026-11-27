import React, { useState, useMemo, useEffect } from 'react';
import { Host } from '../types';
import {
  DbGrowthTrendPoint,
  DbHistoricalLatencyPoint,
  StorageForecastSummary,
  getMockGrowthTrends,
  getMockHistoricalLatency,
  getStorageForecastSummary,
  parseDbSizeGb,
} from '../data/databaseDiagnosticsData';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ComposedChart,
} from 'recharts';
import {
  TrendingUp,
  Activity,
  HardDrive,
  Clock,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Filter,
  RefreshCw,
  Cpu,
  Database,
  BarChart2,
} from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface PerformanceOverviewProps {
  host: Host;
  allHosts?: Host[];
  onSelectHost?: (h: Host) => void;
  currentTheme?: AppTheme;
}

type TimeRange = '24H' | '7D' | '30D' | '90D' | '1Y';
type ViewMode = 'all' | 'growth' | 'latency' | 'comparison';

export const PerformanceOverview: React.FC<PerformanceOverviewProps> = ({
  host,
  allHosts = [],
  onSelectHost,
  currentTheme = 'verde',
}) => {
  const t = getThemeClasses(currentTheme);
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [showForecast, setShowForecast] = useState<boolean>(true);
  const [showWaitBreakdown, setShowWaitBreakdown] = useState<boolean>(true);
  const [selectedMetric, setSelectedMetric] = useState<'total' | 'components'>('total');
  const [isLiveSimulating, setIsLiveSimulating] = useState<boolean>(false);
  const [liveLatencyOffset, setLiveLatencyOffset] = useState<number>(0);

  // Generate historical data
  const rawGrowthData = useMemo(() => {
    return getMockGrowthTrends(host, timeRange);
  }, [host, timeRange]);

  const rawLatencyData = useMemo(() => {
    return getMockHistoricalLatency(host, timeRange);
  }, [host, timeRange]);

  const forecastSummary: StorageForecastSummary = useMemo(() => {
    return getStorageForecastSummary(host);
  }, [host]);

  // Live simulation effect
  useEffect(() => {
    if (!isLiveSimulating) return;
    const interval = setInterval(() => {
      setLiveLatencyOffset((prev) => (prev + (Math.random() - 0.5) * 2));
    }, 1500);
    return () => clearInterval(interval);
  }, [isLiveSimulating]);

  // Apply live offset to latency
  const latencyData = useMemo(() => {
    if (liveLatencyOffset === 0) return rawLatencyData;
    return rawLatencyData.map((d, i) => {
      if (i >= rawLatencyData.length - 4) {
        const delta = Math.round(liveLatencyOffset * 10) / 10;
        return {
          ...d,
          avgLatencyMs: Math.max(2, Math.round((d.avgLatencyMs + delta) * 10) / 10),
          p95LatencyMs: Math.max(4, Math.round((d.p95LatencyMs + delta * 1.5) * 10) / 10),
          p99LatencyMs: Math.max(8, Math.round((d.p99LatencyMs + delta * 2.2) * 10) / 10),
        };
      }
      return d;
    });
  }, [rawLatencyData, liveLatencyOffset]);

  // Filter growth data if forecast is disabled
  const growthData = useMemo(() => {
    if (showForecast) return rawGrowthData;
    return rawGrowthData.filter((d) => d.date && !d.date.includes('(proj)'));
  }, [rawGrowthData, showForecast]);

  // Multi-host comparison data for current engine
  const multiHostData = useMemo(() => {
    const relevantHosts = allHosts.filter((h) => h.motor === host.motor).slice(0, 8);
    return relevantHosts.map((h) => {
      const sizeGb = parseDbSizeGb(h.peso_db);
      const isSelected = h.id === host.id;
      return {
        name: h.db || h.hostname,
        fullName: `${h.db} (${h.ambiente})`,
        sizeGb,
        usedGb: Math.round(sizeGb * 0.78),
        freeGb: Math.round(sizeGb * 0.22),
        host: h,
        isSelected,
        growthRate: h.ambiente === 'PROD' ? 4.8 : 2.1,
      };
    });
  }, [allHosts, host]);

  // Calculations for current statistics
  const currentGrowthPoint = growthData[growthData.length - (showForecast && (timeRange === '30D' || timeRange === '90D' || timeRange === '1Y') ? 6 : 1)] || growthData[growthData.length - 1];
  const currentLatencyPoint = latencyData[latencyData.length - 1] || { avgLatencyMs: 14, p95LatencyMs: 28, p99LatencyMs: 65, tps: 3400, bufferHitRatio: 99.2 };

  // Export CSV summary
  const handleExportData = () => {
    const headers = 'FECHA,TOTAL_GB,DATOS_GB,INDICES_GB,TEMP_UNDO_GB,REDO_WAL_GB,DELTA_MB,LATENCIA_AVG_MS,LATENCIA_P95_MS,LATENCIA_P99_MS,TPS\n';
    const rows = growthData.map((g, idx) => {
      const lat = latencyData[idx % latencyData.length] || currentLatencyPoint;
      return `"${g.date}",${g.totalSizeGb},${g.dataSizeGb},${g.indexSizeGb},${g.tempUndoGb},${g.redoWalGb},${g.growthDeltaMb},${lat.avgLatencyMs},${lat.p95LatencyMs},${lat.p99LatencyMs},${lat.tps}`;
    }).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `metricas_${host.db.toLowerCase()}_${timeRange.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Custom Chart Tooltips
  const CustomGrowthTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const isProjected = label && label.includes('(proj)');
      return (
        <div className="bg-[#112416] text-white p-3 rounded-lg shadow-xl border border-[#2d6a4f] text-xs font-mono min-w-[200px]">
          <div className="flex items-center justify-between border-b border-[#2d6a4f]/60 pb-1.5 mb-2">
            <span className="font-bold text-[#a7f3d0] flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {label}
            </span>
            {isProjected && (
              <span className="text-[9px] bg-[#047857] text-[#ecfdf5] px-1.5 py-0.5 rounded font-bold">
                PROYECCIÓN
              </span>
            )}
          </div>
          <div className="space-y-1">
            {payload.map((item: any) => (
              <div key={item.name} className="flex justify-between items-center text-[11px]">
                <span className="flex items-center gap-1.5 text-gray-300">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}:
                </span>
                <span className="font-bold text-white">
                  {typeof item.value === 'number' ? `${item.value.toLocaleString()} GB` : item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomLatencyTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0f1f14] text-white p-3 rounded-lg shadow-xl border border-[#2d6a4f] text-xs font-mono min-w-[220px]">
          <div className="flex items-center justify-between border-b border-[#2d6a4f]/60 pb-1.5 mb-2">
            <span className="font-bold text-[#86efac] flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {label}
            </span>
            <span className="text-[10px] text-gray-400">Tiempos de Respuesta</span>
          </div>
          <div className="space-y-1">
            {payload.map((item: any) => {
              const isTps = (item.name || '').includes('TPS') || (item.name || '').includes('Transacciones');
              return (
                <div key={item.name} className="flex justify-between items-center text-[11px]">
                  <span className="flex items-center gap-1.5 text-gray-300">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}:
                  </span>
                  <span className="font-bold text-white">
                    {isTps
                      ? `${item.value.toLocaleString()} tps`
                      : `${typeof item.value === 'number' ? item.value.toFixed(1) : item.value} ms`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* 1. Header & Controls Bar */}
      <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex items-center justify-between flex-wrap gap-3`}>
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} flex items-center justify-center ${t.cardMetric} font-bold shadow-xs`}>
            <TrendingUp className="w-5 h-5 text-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className={`text-sm font-bold ${t.pageText}`}>Performance Overview & Análisis de Tendencias</h2>
              <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder}`}>
                {host.db} ({host.motor})
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${t.badgeOk}`}>
                {host.ambiente}
              </span>
            </div>
            <p className={`text-xs ${t.cardSubtext} mt-0.5`}>
              Monitoreo histórico de crecimiento de datos, proyección de capacidad y latencia transaccional en tiempo real.
            </p>
          </div>
        </div>

        {/* Action and Filter Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Time Range Selector */}
          <div className={`${t.cardInnerBg} p-1 rounded-md border ${t.tableBorder} flex items-center space-x-1`}>
            {(['24H', '7D', '30D', '90D', '1Y'] as TimeRange[]).map((tr) => (
              <button
                key={tr}
                onClick={() => setTimeRange(tr)}
                className={`px-2.5 py-1 text-xs font-bold rounded transition-all cursor-pointer ${
                  timeRange === tr
                    ? `${t.btnPrimary} text-white shadow-xs`
                    : `${t.cardSubtext} hover:${t.pageText} hover:bg-black/5`
                }`}
              >
                {tr}
              </button>
            ))}
          </div>

          {/* View Mode Tabs */}
          <div className={`${t.cardInnerBg} p-1 rounded-md border ${t.tableBorder} flex items-center space-x-1`}>
            <button
              onClick={() => setViewMode('all')}
              className={`px-2.5 py-1 text-xs font-bold rounded transition-all cursor-pointer ${
                viewMode === 'all'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardSubtext} hover:${t.pageText}`
              }`}
            >
              General
            </button>
            <button
              onClick={() => setViewMode('growth')}
              className={`px-2.5 py-1 text-xs font-bold rounded transition-all cursor-pointer ${
                viewMode === 'growth'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardSubtext} hover:${t.pageText}`
              }`}
            >
              Crecimiento
            </button>
            <button
              onClick={() => setViewMode('latency')}
              className={`px-2.5 py-1 text-xs font-bold rounded transition-all cursor-pointer ${
                viewMode === 'latency'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardSubtext} hover:${t.pageText}`
              }`}
            >
              Latencia
            </button>
            <button
              onClick={() => setViewMode('comparison')}
              className={`px-2.5 py-1 text-xs font-bold rounded transition-all cursor-pointer ${
                viewMode === 'comparison'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardSubtext} hover:${t.pageText}`
              }`}
            >
              Comparativa
            </button>
          </div>

          {/* Live Simulation Toggle */}
          <button
            onClick={() => setIsLiveSimulating(!isLiveSimulating)}
            className={`px-2.5 py-1.5 rounded-md border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              isLiveSimulating
                ? 'bg-emerald-600 border-emerald-700 text-white animate-pulse'
                : `${t.cardBg} border ${t.tableBorder} ${t.pageText} hover:${t.cardInnerBg}`
            }`}
            title="Simular flujo de transacciones en vivo"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{isLiveSimulating ? 'Simulación En Vivo' : 'Pausado'}</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportData}
            className={`px-2.5 py-1.5 rounded-md ${t.cardBg} hover:${t.cardInnerBg} border ${t.tableBorder} text-xs font-bold ${t.pageText} flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Top Metric KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Metric 1: Database Total Size & Growth Delta */}
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold ${t.cardSubtext} uppercase tracking-wider`}>
              Tamaño Total & Crecimiento
            </span>
            <HardDrive className={`w-4 h-4 ${t.cardMetric}`} />
          </div>
          <div className="mt-2">
            <div className={`text-2xl font-black font-mono ${t.pageText}`}>
              {currentGrowthPoint ? `${currentGrowthPoint.totalSizeGb.toLocaleString()} GB` : host.peso_db}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className={`text-xs font-bold text-emerald-600 flex items-center ${t.cardInnerBg} px-1.5 py-0.5 rounded border ${t.tableBorder}`}>
                <ArrowUpRight className="w-3 h-3 mr-0.5" />
                +{forecastSummary.growthPctLast30d}% / mes
              </span>
              <span className={`text-[11px] ${t.cardSubtext}`}>
                (+{forecastSummary.avgGrowthRateGbMonth} GB/mes)
              </span>
            </div>
          </div>
          <div className={`text-[10px] ${t.cardSubtext} border-t ${t.tableBorder} pt-2 mt-2 flex justify-between`}>
            <span>Datos: {currentGrowthPoint?.dataSizeGb} GB</span>
            <span>Índices: {currentGrowthPoint?.indexSizeGb} GB</span>
          </div>
        </div>

        {/* Metric 2: Latency P95 & Average */}
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold ${t.cardSubtext} uppercase tracking-wider`}>
              Latencia Transaccional
            </span>
            <Clock className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono text-sky-500">
                {currentLatencyPoint.avgLatencyMs.toFixed(1)} ms
              </span>
              <span className={`text-xs font-mono ${t.cardSubtext}`}>
                (P95: {currentLatencyPoint.p95LatencyMs.toFixed(1)} ms)
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className={`text-xs font-bold px-1.5 py-0.5 rounded flex items-center ${
                  currentLatencyPoint.avgLatencyMs < 25
                    ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                }`}
              >
                {currentLatencyPoint.avgLatencyMs < 25 ? (
                  <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-500" />
                ) : (
                  <AlertTriangle className="w-3 h-3 mr-1 text-amber-500" />
                )}
                SLA: {currentLatencyPoint.avgLatencyMs < 25 ? 'Cumple (<25ms)' : 'Atención'}
              </span>
              <span className={`text-[11px] ${t.cardSubtext}`}>P99: {currentLatencyPoint.p99LatencyMs.toFixed(1)}ms</span>
            </div>
          </div>
          <div className={`text-[10px] ${t.cardSubtext} border-t ${t.tableBorder} pt-2 mt-2 flex justify-between`}>
            <span>I/O Wait: {currentLatencyPoint.ioWaitMs}ms</span>
            <span>Lock Wait: {currentLatencyPoint.lockWaitMs}ms</span>
          </div>
        </div>

        {/* Metric 3: Active Throughput TPS */}
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold ${t.cardSubtext} uppercase tracking-wider`}>
              Throughput Transaccional
            </span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2">
            <div className={`text-2xl font-black font-mono ${t.pageText}`}>
              {currentLatencyPoint.tps.toLocaleString()} TPS
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className={`text-xs font-bold text-emerald-500 ${t.cardInnerBg} border ${t.tableBorder} px-1.5 py-0.5 rounded`}>
                Buffer Hit: {currentLatencyPoint.bufferHitRatio}%
              </span>
              <span className={`text-[11px] ${t.cardSubtext}`}>
                {currentLatencyPoint.activeSessions} sesiones activas
              </span>
            </div>
          </div>
          <div className={`text-[10px] ${t.cardSubtext} border-t ${t.tableBorder} pt-2 mt-2 flex justify-between`}>
            <span>Pico: ~{(currentLatencyPoint.tps * 1.35).toFixed(0)} TPS</span>
            <span>RAC Interconnect: Óptimo</span>
          </div>
        </div>

        {/* Metric 4: Capacity Run-out ETA & Recommendation */}
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-3.5 shadow-xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold ${t.cardSubtext} uppercase tracking-wider`}>
              Proyección de Capacidad
            </span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-amber-500">
              {forecastSummary.daysUntilFull} días
            </div>
            <div className={`flex items-center gap-1 mt-1 text-xs ${t.cardSubtext}`}>
              <span>Capacidad libre:</span>
              <strong className={`${t.pageText} font-mono`}>{forecastSummary.freeAllocatedGb} GB</strong>
            </div>
          </div>
          <div className={`text-[10px] ${t.cardSubtext} border-t ${t.tableBorder} pt-2 mt-2 flex justify-between truncate`}>
            <span>Expansión sugerida:</span>
            <strong className={t.cardMetric}>{forecastSummary.recommendedDate}</strong>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. CHARTS CONTAINER */}
      {/* ========================================================================= */}

      {/* A. GROWTH TRENDS CHART */}
      {(viewMode === 'all' || viewMode === 'growth') && (
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs`}>
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className={`font-bold text-xs ${t.cardMetric} uppercase tracking-wider flex items-center gap-1.5`}>
                  <Database className="w-3.5 h-3.5 text-current" />
                  Tendencia de Crecimiento de Almacenamiento ({timeRange})
                </h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${t.badgeOk}`}>
                  GB por período
                </span>
              </div>
              <p className={`text-[11px] ${t.cardSubtext} mt-0.5`}>
                Volumen acumulado de datos, índices, temp/undo y proyección futura de agotamiento de tablespaces/ASM.
              </p>
            </div>

            {/* Toggle Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedMetric(selectedMetric === 'total' ? 'components' : 'total')}
                className={`px-2.5 py-1 text-xs font-semibold rounded ${t.cardInnerBg} border ${t.tableBorder} ${t.pageText} hover:opacity-80 cursor-pointer`}
              >
                {selectedMetric === 'total' ? 'Desglosar Componentes' : 'Ver Total Consolidado'}
              </button>

              <button
                onClick={() => setShowForecast(!showForecast)}
                className={`px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer transition-colors ${
                  showForecast
                    ? `${t.cardInnerBg} border ${t.tableBorder} ${t.cardMetric} font-bold`
                    : `${t.cardBg} border ${t.tableBorder} ${t.cardSubtext}`
                }`}
              >
                {showForecast ? '✓ Proyección ON' : '+ Activar Proyección'}
              </button>
            </div>
          </div>

          {/* Recharts Area Chart for Storage Growth */}
          <div className="h-72 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              {selectedMetric === 'total' ? (
                <AreaChart data={growthData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="totalSizeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#236b42" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#236b42" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2ede4" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#52795d' }} stroke="#aed0b4" />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#52795d' }}
                    stroke="#aed0b4"
                    unit=" GB"
                    domain={['dataMin - 50', 'dataMax + 50']}
                  />
                  <Tooltip content={<CustomGrowthTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                  <Area
                    type="monotone"
                    dataKey="totalSizeGb"
                    name="Tamaño Total (GB)"
                    stroke="#236b42"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#totalSizeGrad)"
                  />
                  {showForecast && (
                    <Line
                      type="monotone"
                      dataKey="forecastGb"
                      name="Tendencia & Proyección (GB)"
                      stroke="#0284c7"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={false}
                    />
                  )}
                </AreaChart>
              ) : (
                <AreaChart data={growthData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dataGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1e5032" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#1e5032" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="indexGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d97706" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#d97706" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="redoGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#dc2626" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#dc2626" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2ede4" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#52795d' }} stroke="#aed0b4" />
                  <YAxis tick={{ fontSize: 11, fill: '#52795d' }} stroke="#aed0b4" unit=" GB" />
                  <Tooltip content={<CustomGrowthTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                  <Area
                    type="monotone"
                    dataKey="dataSizeGb"
                    name="Tablas / Segmentos Datos (GB)"
                    stackId="1"
                    stroke="#1e5032"
                    fill="url(#dataGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="indexSizeGb"
                    name="Índices (GB)"
                    stackId="1"
                    stroke="#2563eb"
                    fill="url(#indexGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="tempUndoGb"
                    name="UNDO / TEMPORARY (GB)"
                    stackId="1"
                    stroke="#d97706"
                    fill="url(#tempGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="redoWalGb"
                    name="Redo Log / WAL (GB)"
                    stackId="1"
                    stroke="#dc2626"
                    fill="url(#redoGrad)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Growth velocity indicators */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 pt-3 border-t border-[#e2ede4] text-xs">
            <div className="p-2 bg-[#f4faf5] rounded border border-[#aed0b4]/50">
              <span className="text-[10px] text-[#52795d] uppercase font-bold block">Delta Diario Promedio</span>
              <strong className="text-sm font-mono text-[#1e5032]">
                +{((forecastSummary.avgGrowthRateGbMonth / 30) * 1024).toFixed(0)} MB / día
              </strong>
            </div>
            <div className="p-2 bg-[#f4faf5] rounded border border-[#aed0b4]/50">
              <span className="text-[10px] text-[#52795d] uppercase font-bold block">Tasa Mensual Acumulada</span>
              <strong className="text-sm font-mono text-[#157a36]">
                +{forecastSummary.avgGrowthRateGbMonth} GB / mes
              </strong>
            </div>
            <div className="p-2 bg-[#f4faf5] rounded border border-[#aed0b4]/50">
              <span className="text-[10px] text-[#52795d] uppercase font-bold block">Espacio Disponible en ASM/FS</span>
              <strong className="text-sm font-mono text-[#1a6eb5]">
                {forecastSummary.freeAllocatedGb} GB libres (22%)
              </strong>
            </div>
            <div className="p-2 bg-[#f4faf5] rounded border border-[#aed0b4]/50">
              <span className="text-[10px] text-[#52795d] uppercase font-bold block">Estado de Fragmentación</span>
              <strong className="text-sm font-mono text-[#157a36]">
                4.2% (Óptimo / Compactado)
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* B. HISTORICAL LATENCY & RESPONSE TIME CHART */}
      {(viewMode === 'all' || viewMode === 'latency') && (
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs`}>
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className={`font-bold text-xs ${t.cardMetric} uppercase tracking-wider flex items-center gap-1.5`}>
                  <Activity className="w-3.5 h-3.5 text-sky-500" />
                  Latencia Histórica & Tiempos de Respuesta ({timeRange})
                </h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${t.badgeOk}`}>
                  Milisegundos (ms) / TPS
                </span>
              </div>
              <p className={`text-[11px] ${t.cardSubtext} mt-0.5`}>
                Evolución de latencia promedio, percentiles P95/P99 y correlación con carga transaccional (TPS).
              </p>
            </div>

            {/* Toggle Wait Breakdown */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowWaitBreakdown(!showWaitBreakdown)}
                className={`px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer transition-colors ${
                  showWaitBreakdown
                    ? `${t.cardInnerBg} border ${t.tableBorder} ${t.cardMetric} font-bold`
                    : `${t.cardBg} border ${t.tableBorder} ${t.cardSubtext}`
                }`}
              >
                {showWaitBreakdown ? '✓ Ver Clases de Espera (I/O, Locks)' : '+ Clases de Espera'}
              </button>
            </div>
          </div>

          {/* Recharts Composed Chart for Latency + TPS */}
          <div className="h-72 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={latencyData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2ede4" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#52795d' }} stroke="#aed0b4" />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: '#52795d' }}
                  stroke="#aed0b4"
                  unit=" ms"
                  domain={[0, 'dataMax + 15']}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#52795d' }}
                  stroke="#aed0b4"
                  unit=" tps"
                  domain={[0, 'dataMax + 1000']}
                />
                <Tooltip content={<CustomLatencyTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />

                {/* SLA Reference Line */}
                <ReferenceLine
                  yAxisId="left"
                  y={25}
                  label={{ value: 'SLA Target (25ms)', fill: '#157a36', fontSize: 10, position: 'insideTopRight' }}
                  stroke="#157a36"
                  strokeDasharray="3 3"
                />
                <ReferenceLine
                  yAxisId="left"
                  y={60}
                  label={{ value: 'Alerta (60ms)', fill: '#dc2626', fontSize: 10, position: 'insideTopRight' }}
                  stroke="#dc2626"
                  strokeDasharray="3 3"
                />

                {/* Bar for Throughput */}
                <Bar
                  yAxisId="right"
                  dataKey="tps"
                  name="Throughput (TPS)"
                  fill="#cfe8d2"
                  opacity={0.65}
                  barSize={12}
                  radius={[3, 3, 0, 0]}
                />

                {/* Lines for Latency */}
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="avgLatencyMs"
                  name="Latencia Promedio (ms)"
                  stroke="#1e5032"
                  strokeWidth={2.5}
                  dot={{ r: 2.5, fill: '#1e5032' }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="p95LatencyMs"
                  name="Percentil 95 (ms)"
                  stroke="#0284c7"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="p99LatencyMs"
                  name="Pico P99 Spikes (ms)"
                  stroke="#dc2626"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#dc2626' }}
                />

                {/* Breakdown Wait Types if enabled */}
                {showWaitBreakdown && (
                  <>
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="ioWaitMs"
                      name="I/O Read/Write Wait (ms)"
                      stroke="#d97706"
                      strokeWidth={1.5}
                      dot={false}
                    />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="lockWaitMs"
                      name="Lock/Latch Contention (ms)"
                      stroke="#7c3aed"
                      strokeWidth={1.5}
                      dot={false}
                    />
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Latency insights row */}
          <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 pt-3 border-t ${t.tableBorder} text-xs`}>
            <div className={`p-2 ${t.cardInnerBg} rounded border ${t.tableBorder}`}>
              <span className={`text-[10px] ${t.cardSubtext} uppercase font-bold block`}>Picos de Latencia P99</span>
              <strong className="text-sm font-mono text-red-500">
                {forecastSummary.p99SpikeCount} eventos detectados
              </strong>
            </div>
            <div className={`p-2 ${t.cardInnerBg} rounded border ${t.tableBorder}`}>
              <span className={`text-[10px] ${t.cardSubtext} uppercase font-bold block`}>Cuello de Botella Principal</span>
              <strong className="text-sm font-mono text-amber-500">
                User I/O (Sequential Reads)
              </strong>
            </div>
            <div className={`p-2 ${t.cardInnerBg} rounded border ${t.tableBorder}`}>
              <span className={`text-[10px] ${t.cardSubtext} uppercase font-bold block`}>Tiempo en Bloqueos de Fila</span>
              <strong className="text-sm font-mono text-emerald-500">
                &lt; 2.1 ms (Mínimo impacto)
              </strong>
            </div>
            <div className={`p-2 ${t.cardInnerBg} rounded border ${t.tableBorder}`}>
              <span className={`text-[10px] ${t.cardSubtext} uppercase font-bold block`}>Ratio de Cumplimiento SLA</span>
              <strong className="text-sm font-mono text-emerald-500">
                99.82% dentro de SLA
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* C. MULTI-DATABASE COMPARISON */}
      {(viewMode === 'all' || viewMode === 'comparison') && multiHostData.length > 1 && (
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 shadow-xs`}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className={`font-bold text-xs ${t.cardMetric} uppercase tracking-wider flex items-center gap-1.5`}>
                <BarChart2 className="w-3.5 h-3.5 text-current" />
                Comparativa de Almacenamiento & Crecimiento en Catálogo ({host.motor})
              </h3>
              <p className={`text-[11px] ${t.cardSubtext} mt-0.5`}>
                Comparación de tamaño y velocidad de crecimiento entre bases de datos del mismo motor.
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={multiHostData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.isDark ? '#334155' : '#e2ede4'} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: t.isDark ? '#94a3b8' : '#1a2e1f' }} stroke={t.isDark ? '#475569' : '#aed0b4'} />
                <YAxis tick={{ fontSize: 11, fill: t.isDark ? '#94a3b8' : '#52795d' }} stroke={t.isDark ? '#475569' : '#aed0b4'} unit=" GB" />
                <Tooltip
                  formatter={(val: any, name: string) => [`${val.toLocaleString()} GB`, name]}
                  labelFormatter={(lbl) => `Base de Datos: ${lbl}`}
                  contentStyle={{ backgroundColor: t.isDark ? '#1e293b' : '#ffffff', borderColor: t.isDark ? '#334155' : '#aed0b4' }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                <Bar dataKey="usedGb" name="Espacio Usado (GB)" stackId="a" fill={t.isDark ? '#38bdf8' : '#236b42'} radius={[0, 0, 0, 0]} />
                <Bar dataKey="freeGb" name="Espacio Libre (GB)" stackId="a" fill={t.isDark ? '#64748b' : '#aed0b4'} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
