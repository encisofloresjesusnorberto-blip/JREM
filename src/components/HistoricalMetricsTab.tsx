import React, { useState, useMemo } from 'react';
import { Host } from '../types';
import { generateHistoricalMetricsForHost, MonthlyMetricPoint } from '../data/historicalMetricsData';
import { generateDatabaseDiagnosticPdf } from '../utils/pdfReportGenerator';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import {
  TrendingUp,
  Calendar,
  Database,
  Activity,
  HardDrive,
  Clock,
  Zap,
  Sliders,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Download,
  Info,
  Layers,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';

interface HistoricalMetricsTabProps {
  host: Host;
  onExportPdf?: () => void;
  currentTheme?: AppTheme;
}

export const HistoricalMetricsTab: React.FC<HistoricalMetricsTabProps> = ({
  host,
  onExportPdf,
  currentTheme = 'verde',
}) => {
  const t = getThemeClasses(currentTheme);
  const [timeRange, setTimeRange] = useState<'6m' | '12m' | '24m' | 'proj'>('12m');
  const [activeMetricView, setActiveMetricView] = useState<'storage' | 'latency' | 'throughput' | 'capacity'>('storage');
  const [growthMultiplier, setGrowthMultiplier] = useState<number>(1.0); // 1.0 = normal, 1.25 = +25%, etc.
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);

  // Generate metrics based on current host
  const rawData = useMemo(() => {
    return generateHistoricalMetricsForHost(host);
  }, [host]);

  // Adjust metrics based on time range and interactive simulator
  const displayData = useMemo(() => {
    let sliced = [...rawData.history];
    if (timeRange === '6m') {
      sliced = sliced.slice(6, 12);
    } else if (timeRange === '12m') {
      sliced = sliced.slice(0, 12);
    } else if (timeRange === '24m') {
      sliced = sliced.slice(0, 16);
    } else if (timeRange === 'proj') {
      sliced = sliced.slice(0, 20);
    }

    if (growthMultiplier === 1.0) return sliced;

    // Apply simulation scaling
    return sliced.map((pt, idx) => {
      const scale = pt.isProjected ? 1 + ((growthMultiplier - 1) * 1.5) : 1;
      const totalSize = Math.round(pt.totalSizeGB * scale * 10) / 10;
      const dataSize = Math.round(pt.dataSizeGB * scale * 10) / 10;
      const indexSize = Math.round(pt.indexSizeGB * scale * 10) / 10;
      const latScale = pt.isProjected ? 1 + ((growthMultiplier - 1) * 0.4) : 1;
      return {
        ...pt,
        totalSizeGB: totalSize,
        dataSizeGB: dataSize,
        indexSizeGB: indexSize,
        avgLatencyMs: Math.round(pt.avgLatencyMs * latScale * 10) / 10,
        p95LatencyMs: Math.round(pt.p95LatencyMs * latScale * 10) / 10,
        tps: Math.round(pt.tps * (pt.isProjected ? 1 + ((growthMultiplier - 1) * 0.8) : 1)),
      };
    });
  }, [rawData, timeRange, growthMultiplier]);

  // Adjusted Capacity Calculations based on simulator
  const adjustedPlan = useMemo(() => {
    const basePlan = rawData.capacityPlan;
    const effGrowth = Math.round(basePlan.avgMonthlyGrowthGB * growthMultiplier * 10) / 10;
    const dailyGrowth = effGrowth / 30.4;
    const remainingTo85 = Math.max(0, (basePlan.allocatedCapacityGB * 0.85) - basePlan.currentTotalGB);
    const daysTo85 = dailyGrowth > 0 ? Math.round(remainingTo85 / dailyGrowth) : 999;
    const daysToFull = dailyGrowth > 0 ? Math.round(basePlan.freeSpaceGB / dailyGrowth) : 999;

    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + daysToFull);
    const exhaustionDateStr = targetDate.toLocaleDateString('es-ES', {
      month: 'long',
      year: 'numeric',
    });

    return {
      ...basePlan,
      avgMonthlyGrowthGB: effGrowth,
      daysTo85Pct: daysTo85,
      daysToFull,
      exhaustionDateStr,
    };
  }, [rawData, growthMultiplier]);

  const handleTriggerExportPdf = () => {
    setIsExportingPdf(true);
    try {
      if (onExportPdf) {
        onExportPdf();
      } else {
        const file = generateDatabaseDiagnosticPdf(host);
        setExportSuccessMsg(`Reporte PDF generado exitosamente: ${file}`);
        setTimeout(() => setExportSuccessMsg(null), 4000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportCsv = () => {
    const headers = 'Mes,Total_GB,Datos_GB,Indices_GB,TempUndo_GB,Crecimiento_Pct,Latencia_Media_ms,Latencia_P95_ms,TPS,CacheHit_Pct,Proyeccion\n';
    const rows = displayData
      .map(
        (d) =>
          `${d.month},${d.totalSizeGB},${d.dataSizeGB},${d.indexSizeGB},${d.tempUndoSizesGB},${d.growthRatePct},${d.avgLatencyMs},${d.p95LatencyMs},${d.tps},${d.cacheHitRatio},${d.isProjected ? 'SI' : 'NO'}`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Metricas_Historicas_${host.db}_${Date.now()}.csv`;
    a.click();
  };

  const donutColors = ['#157a36', '#2563eb', '#d97706', '#7c3aed', '#dc2626'];

  return (
    <div className="space-y-4">
      {/* Toast Notification */}
      {exportSuccessMsg && (
        <div className={`text-white px-4 py-2.5 rounded-lg shadow-lg flex items-center justify-between text-xs font-semibold ${t.btnPrimary} animate-fadeIn`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{exportSuccessMsg}</span>
          </div>
          <button onClick={() => setExportSuccessMsg(null)} className="text-gray-300 hover:text-white cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* HEADER CONTROLS & EXECUTIVE CAPACITY SUMMARY */}
      <div className={`${t.cardBg} border ${t.tableBorder} rounded-xl p-4 shadow-xs`}>
        <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b ${t.tableBorder}`}>
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-lg ${t.btnPrimary} flex items-center justify-center text-white font-bold shadow-xs`}>
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`font-bold text-base ${t.pageText}`}>
                  Historical Metrics & Capacity Planning
                </h2>
                <span className={`text-[11px] font-mono px-2 py-0.5 rounded font-bold ${t.badgeOk}`}>
                  {host.db} ({host.motor})
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${t.cardInnerBg} ${t.cardSubtext} border ${t.tableBorder}`}>
                  {host.ambiente}
                </span>
              </div>
              <p className={`text-xs ${t.cardSubtext}`}>
                Análisis predictivo de crecimiento mensual, patrones de latencia histórica y planificación de almacenamiento a largo plazo.
              </p>
            </div>
          </div>

          {/* Action Buttons: Export to PDF & CSV */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleTriggerExportPdf}
              disabled={isExportingPdf}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 ${t.btnPrimary} text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer transition-all disabled:opacity-50`}
              title="Generar y descargar informe de diagnóstico integral en PDF"
            >
              <FileText className="w-4 h-4 text-white" />
              <span>{isExportingPdf ? 'Generando PDF...' : 'Exportar a PDF'}</span>
            </button>

            <button
              onClick={handleExportCsv}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 ${t.btnSecondary} text-xs font-bold rounded-lg border ${t.tableBorder} cursor-pointer transition-colors`}
              title="Descargar métricas históricas en CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </button>
          </div>
        </div>

        {/* 4 Capacity Runway Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3.5">
          {/* Card 1: Storage Capacity Used */}
          <div className={`${t.cardInnerBg} border ${t.tableBorder} rounded-lg p-3`}>
            <div className={`flex items-center justify-between text-xs ${t.cardSubtext}`}>
              <span className="font-semibold flex items-center gap-1">
                <HardDrive className={`w-3.5 h-3.5 ${currentTheme === 'verde' ? 'text-[#236b42]' : 'text-cyan-400'}`} />
                Ocupación Actual
              </span>
              <span className={`font-mono font-bold ${t.cardMetric}`}>
                {adjustedPlan.usedPct}%
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className={`text-xl font-bold font-mono ${t.pageText}`}>
                {adjustedPlan.currentTotalGB} GB
              </span>
              <span className={`text-xs ${t.cardSubtext}`}>
                de {adjustedPlan.allocatedCapacityGB} GB
              </span>
            </div>
            {/* Progress Bar */}
            <div className={`mt-2 w-full ${t.cardBg} border ${t.tableBorder} rounded-full h-2 overflow-hidden`}>
              <div
                className={`h-full rounded-full transition-all ${
                  adjustedPlan.usedPct > 85 ? 'bg-red-500' : adjustedPlan.usedPct > 70 ? 'bg-amber-500' : currentTheme === 'verde' ? 'bg-[#157a36]' : 'bg-cyan-500'
                }`}
                style={{ width: `${Math.min(100, adjustedPlan.usedPct)}%` }}
              />
            </div>
          </div>

          {/* Card 2: Average Monthly Growth */}
          <div className={`${t.cardInnerBg} border ${t.tableBorder} rounded-lg p-3`}>
            <div className={`flex items-center justify-between text-xs ${t.cardSubtext}`}>
              <span className="font-semibold flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
                Crecimiento Mensual
              </span>
              <span className={`text-[10px] font-bold ${t.badgeInfo} px-1.5 py-0.5 rounded`}>
                +{adjustedPlan.cagrPct}% CAGR
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className={`text-xl font-bold font-mono ${t.pageText}`}>
                +{adjustedPlan.avgMonthlyGrowthGB} GB
              </span>
              <span className={`text-xs ${t.cardSubtext}`}>/ mes</span>
            </div>
            <div className={`mt-2 text-[11px] ${t.cardSubtext} flex items-center gap-1`}>
              <ArrowUpRight className="w-3 h-3 text-blue-500" />
              <span>Tasa promedio anual calculada</span>
            </div>
          </div>

          {/* Card 3: Days to 85% Warning Threshold */}
          <div className={`${t.cardInnerBg} border ${t.tableBorder} rounded-lg p-3`}>
            <div className={`flex items-center justify-between text-xs ${t.cardSubtext}`}>
              <span className="font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                Runway al 85% (Límite)
              </span>
              <span className={`text-[10px] font-mono font-bold ${t.badgeWarn} px-1.5 py-0.5 rounded`}>
                Alerta
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className={`text-xl font-bold font-mono ${t.pageText}`}>
                {adjustedPlan.daysTo85Pct} Días
              </span>
              <span className={`text-xs ${t.cardSubtext}`}>
                (~{Math.round(adjustedPlan.daysTo85Pct / 30.4)} meses)
              </span>
            </div>
            <div className={`mt-2 text-[11px] ${t.cardSubtext}`}>
              Límite proyectado para aprovisionamiento
            </div>
          </div>

          {/* Card 4: Estimated Exhaustion Date */}
          <div className={`${t.cardInnerBg} border ${t.tableBorder} rounded-lg p-3`}>
            <div className={`flex items-center justify-between text-xs ${t.cardSubtext}`}>
              <span className="font-semibold flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                Agotamiento Total (100%)
              </span>
              <span className={`text-[10px] font-mono font-bold ${t.badgeCrit} px-1.5 py-0.5 rounded`}>
                {adjustedPlan.daysToFull} Días
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-lg font-bold font-mono text-red-500 capitalize">
                {adjustedPlan.exhaustionDateStr}
              </span>
            </div>
            <div className={`mt-2 text-[11px] ${t.cardSubtext}`}>
              Fecha estimada de disco lleno (sin purga)
            </div>
          </div>
        </div>

        {/* Capacity Recommendation Banner */}
        <div className={`mt-3 ${t.cardInnerBg} border ${t.tableBorder} rounded-lg p-2.5 flex items-center justify-between gap-3 text-xs ${t.pageText}`}>
          <div className="flex items-center gap-2">
            <Info className={`w-4 h-4 ${currentTheme === 'verde' ? 'text-[#157a36]' : 'text-cyan-400'} flex-shrink-0`} />
            <span>
              <strong>Diagnóstico de Capacidad:</strong> {adjustedPlan.recommendedAction}
            </span>
          </div>
          {growthMultiplier !== 1.0 && (
            <span className="font-bold text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded font-mono">
              Simulador Activo: x{growthMultiplier}
            </span>
          )}
        </div>
      </div>

      {/* FILTER & SIMULATOR TOOLBAR */}
      <div className={`${t.cardBg} border ${t.tableBorder} rounded-xl p-3 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3`}>
        {/* Metric View Tabs */}
        <div className={`flex items-center space-x-1 ${t.cardInnerBg} p-1 rounded-lg border ${t.tableBorder} overflow-x-auto`}>
          <button
            onClick={() => setActiveMetricView('storage')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeMetricView === 'storage'
                ? `${t.btnPrimary} text-white shadow-xs`
                : `${t.cardSubtext} hover:${t.pageText}`
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>Crecimiento de Almacenamiento</span>
          </button>

          <button
            onClick={() => setActiveMetricView('latency')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeMetricView === 'latency'
                ? `${t.btnPrimary} text-white shadow-xs`
                : `${t.cardSubtext} hover:${t.pageText}`
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Latencia & SLA (P95/P99)</span>
          </button>

          <button
            onClick={() => setActiveMetricView('throughput')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeMetricView === 'throughput'
                ? `${t.btnPrimary} text-white shadow-xs`
                : `${t.cardSubtext} hover:${t.pageText}`
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Throughput & Carga (TPS/IOPS)</span>
          </button>
        </div>

        {/* Right: Time Range & Growth Simulator */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Time Range Selector */}
          <div className={`flex items-center space-x-1 ${t.cardInnerBg} p-1 rounded-lg border ${t.tableBorder}`}>
            <button
              onClick={() => setTimeRange('6m')}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                timeRange === '6m' ? `${t.btnPrimary} text-white` : `${t.cardSubtext} hover:${t.pageText}`
              }`}
            >
              6 Meses
            </button>
            <button
              onClick={() => setTimeRange('12m')}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                timeRange === '12m' ? `${t.btnPrimary} text-white` : `${t.cardSubtext} hover:${t.pageText}`
              }`}
            >
              12 Meses (1A)
            </button>
            <button
              onClick={() => setTimeRange('24m')}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                timeRange === '24m' ? `${t.btnPrimary} text-white` : `${t.cardSubtext} hover:${t.pageText}`
              }`}
            >
              2 Años
            </button>
            <button
              onClick={() => setTimeRange('proj')}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                timeRange === 'proj' ? `${t.badgeInfo} font-bold` : `${t.cardSubtext} hover:${t.pageText}`
              }`}
            >
              Proyección 3 Años 🔮
            </button>
          </div>

          {/* Growth Simulator Dropdown */}
          <div className={`flex items-center gap-1.5 ${t.cardInnerBg} border ${t.tableBorder} rounded-lg px-2.5 py-1 text-xs`}>
            <Sliders className={`w-3.5 h-3.5 ${currentTheme === 'verde' ? 'text-[#2d8a56]' : 'text-cyan-400'}`} />
            <span className={`text-[11px] ${t.cardSubtext}`}>Simulador:</span>
            <select
              value={growthMultiplier}
              onChange={(e) => setGrowthMultiplier(Number(e.target.value))}
              className={`bg-transparent text-xs font-bold ${t.pageText} outline-none cursor-pointer`}
            >
              <option value={1.0}>Crecimiento Normal (1x)</option>
              <option value={1.25}>+25% Carga Anual</option>
              <option value={1.5}>+50% Expansión Negocio</option>
              <option value={2.0}>+100% Crecimiento Agresivo</option>
            </select>
          </div>
        </div>
      </div>

      {/* MAIN RECHARTS VISUALIZATION CONTAINER */}
      <div className={`${t.cardBg} border ${t.tableBorder} rounded-xl p-4 shadow-xs`}>
        {/* CHART 1: Storage Growth Trend */}
        {activeMetricView === 'storage' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className={`text-sm font-bold ${t.pageText} flex items-center gap-2`}>
                  <span>Tendencia Histórica de Crecimiento & Desglose por Segmento</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${t.badgeOk}`}>
                    GB Acumulado Mensual
                  </span>
                </h3>
                <p className={`text-xs ${t.cardSubtext}`}>
                  Desglose de datos reales, índices, tablespaces temporales/UNDO y línea de umbral de capacidad.
                </p>
              </div>
              <div className={`flex items-center gap-3 text-xs ${t.cardSubtext}`}>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#157a36]" />
                  <span>Datos</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#2563eb]" />
                  <span>Índices</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#d97706]" />
                  <span>Temp/Undo</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#dc2626]" />
                  <span>Límite 85%</span>
                </div>
              </div>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={displayData} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                  <defs>
                    <linearGradient id="colorData" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#157a36" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#157a36" stopOpacity={0.1} />
                    </linearGradient>
                    <linearGradient id="colorIndex" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.1} />
                    </linearGradient>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d97706" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#d97706" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2ede4" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#52795d', fontSize: 11 }}
                    axisLine={{ stroke: '#aed0b4' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#52795d', fontSize: 11 }}
                    axisLine={{ stroke: '#aed0b4' }}
                    tickLine={false}
                    unit=" GB"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1a3a2a',
                      borderRadius: '8px',
                      border: '1px solid #2e5c3a',
                      color: '#ffffff',
                      fontSize: '12px',
                    }}
                    formatter={(value: any, name: any) => [`${value} GB`, name]}
                  />
                  <ReferenceLine
                    y={Math.round(adjustedPlan.allocatedCapacityGB * 0.85)}
                    stroke="#dc2626"
                    strokeDasharray="4 4"
                    label={{
                      value: `Límite 85% (${Math.round(adjustedPlan.allocatedCapacityGB * 0.85)} GB)`,
                      fill: '#dc2626',
                      fontSize: 10,
                      position: 'top',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="dataSizeGB"
                    name="Datos (Tablespaces)"
                    stackId="1"
                    stroke="#157a36"
                    fill="url(#colorData)"
                  />
                  <Area
                    type="monotone"
                    dataKey="indexSizeGB"
                    name="Índices"
                    stackId="1"
                    stroke="#2563eb"
                    fill="url(#colorIndex)"
                  />
                  <Area
                    type="monotone"
                    dataKey="tempUndoSizesGB"
                    name="Temp & Undo / Logs"
                    stackId="1"
                    stroke="#d97706"
                    fill="url(#colorTemp)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* CHART 2: Historical Latency & SLA Trends */}
        {activeMetricView === 'latency' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className={`text-sm font-bold ${t.pageText} flex items-center gap-2`}>
                  <span>Métricas Históricas de Latencia & SLA (Promedio vs P95 / P99)</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${t.badgeInfo}`}>
                    Milisegundos (ms)
                  </span>
                </h3>
                <p className={`text-xs ${t.cardSubtext}`}>
                  Comportamiento de los tiempos de respuesta de consulta SQL y verificación de cumplimiento de SLA (&lt; 15 ms).
                </p>
              </div>
              <div className={`flex items-center gap-3 text-xs ${t.cardSubtext}`}>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#157a36]" />
                  <span>Latencia Media</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#2563eb]" />
                  <span>Latencia P95</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#7c3aed]" />
                  <span>Latencia P99</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#dc2626]" />
                  <span>SLA Max (15ms)</span>
                </div>
              </div>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={displayData} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={currentTheme === 'claro' ? '#e2e8f0' : currentTheme === 'verde' ? '#e2ede4' : '#1e293b'} vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: currentTheme === 'claro' ? '#64748b' : currentTheme === 'verde' ? '#52795d' : '#94a3b8', fontSize: 11 }}
                    axisLine={{ stroke: currentTheme === 'claro' ? '#cbd5e1' : currentTheme === 'verde' ? '#aed0b4' : '#334155' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: currentTheme === 'claro' ? '#64748b' : currentTheme === 'verde' ? '#52795d' : '#94a3b8', fontSize: 11 }}
                    axisLine={{ stroke: currentTheme === 'claro' ? '#cbd5e1' : currentTheme === 'verde' ? '#aed0b4' : '#334155' }}
                    tickLine={false}
                    unit=" ms"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: currentTheme === 'claro' || currentTheme === 'verde' ? '#ffffff' : '#1a3a2a',
                      borderRadius: '8px',
                      border: currentTheme === 'claro' ? '1px solid #cbd5e1' : currentTheme === 'verde' ? '1px solid #bbf7d0' : '1px solid #2e5c3a',
                      color: currentTheme === 'claro' ? '#0f172a' : currentTheme === 'verde' ? '#064e3b' : '#ffffff',
                      fontSize: '12px',
                    }}
                    formatter={(value: any, name: any) => [`${value} ms`, name]}
                  />
                  <ReferenceLine
                    y={15}
                    stroke="#dc2626"
                    strokeDasharray="4 4"
                    label={{
                      value: 'Objetivo SLA Max (15 ms)',
                      fill: '#dc2626',
                      fontSize: 10,
                      position: 'top',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="avgLatencyMs"
                    name="Latencia Media"
                    stroke="#157a36"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#157a36' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="p95LatencyMs"
                    name="Percentil 95 (P95)"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#2563eb' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="p99LatencyMs"
                    name="Percentil 99 (P99)"
                    stroke="#7c3aed"
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                    dot={{ r: 2, fill: '#7c3aed' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* CHART 3: Throughput & Transaction Load */}
        {activeMetricView === 'throughput' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className={`text-sm font-bold ${t.pageText} flex items-center gap-2`}>
                  <span>Throughput Histórico: Transacciones por Segundo (TPS) & Cache Hit Ratio</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${t.badgeOk}`}>
                    Carga Operativa
                  </span>
                </h3>
                <p className={`text-xs ${t.cardSubtext}`}>
                  Volumen de transacciones mensuales ejecutadas y consistencia del ratio de aciertos en memoria SGA / Buffer Cache.
                </p>
              </div>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={displayData} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={currentTheme === 'claro' ? '#e2e8f0' : currentTheme === 'verde' ? '#e2ede4' : '#1e293b'} vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: currentTheme === 'claro' ? '#64748b' : currentTheme === 'verde' ? '#52795d' : '#94a3b8', fontSize: 11 }}
                    axisLine={{ stroke: currentTheme === 'claro' ? '#cbd5e1' : currentTheme === 'verde' ? '#aed0b4' : '#334155' }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fill: currentTheme === 'claro' ? '#64748b' : currentTheme === 'verde' ? '#52795d' : '#94a3b8', fontSize: 11 }}
                    axisLine={{ stroke: currentTheme === 'claro' ? '#cbd5e1' : currentTheme === 'verde' ? '#aed0b4' : '#334155' }}
                    tickLine={false}
                    unit=" TPS"
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[90, 100]}
                    tick={{ fill: '#2563eb', fontSize: 11 }}
                    axisLine={{ stroke: '#93c5fd' }}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: currentTheme === 'claro' || currentTheme === 'verde' ? '#ffffff' : '#1a3a2a',
                      borderRadius: '8px',
                      border: currentTheme === 'claro' ? '1px solid #cbd5e1' : currentTheme === 'verde' ? '1px solid #bbf7d0' : '1px solid #2e5c3a',
                      color: currentTheme === 'claro' ? '#0f172a' : currentTheme === 'verde' ? '#064e3b' : '#ffffff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="tps"
                    name="Transacciones/Seg (TPS)"
                    fill="#157a36"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="cacheHitRatio"
                    name="Cache Hit Ratio (%)"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#2563eb' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* DETAILED MONTHLY PLANNING DATA TABLE & TOP GROWING SEGMENTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Cols: Monthly Historical Records Table */}
        <div className={`lg:col-span-2 ${t.cardBg} border ${t.tableBorder} rounded-xl p-4 shadow-xs`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider flex items-center gap-1.5`}>
              <Calendar className={`w-3.5 h-3.5 ${currentTheme === 'verde' ? 'text-[#236b42]' : 'text-cyan-400'}`} />
              <span>Registro Mensual de Métricas & Proyecciones</span>
            </h3>
            <span className={`text-[11px] ${t.cardSubtext}`}>
              {displayData.length} registros cargados
            </span>
          </div>

          <div className={`overflow-x-auto max-h-72 border ${t.tableBorder} rounded-lg`}>
            <table className="w-full text-left text-xs border-collapse">
              <thead className={`${t.tableHeaderBg} text-[11px] font-bold sticky top-0 z-10`}>
                <tr>
                  <th className="py-2 px-3">Mes</th>
                  <th className="py-2 px-3 text-right">Tamaño Total</th>
                  <th className="py-2 px-3 text-right">Crecimiento</th>
                  <th className="py-2 px-3 text-right">Latencia Med</th>
                  <th className="py-2 px-3 text-right">Latencia P95</th>
                  <th className="py-2 px-3 text-right">TPS</th>
                  <th className="py-2 px-3 text-right">Cache Hit</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${t.tableDivider} ${t.pageText}`}>
                {displayData.map((row, i) => (
                  <tr
                    key={row.month}
                    className={`transition-colors ${
                      row.isProjected ? `${t.cardInnerBg} italic` : i % 2 === 0 ? t.tableRowEven : t.tableRowOdd
                    }`}
                  >
                    <td className="py-1.5 px-3 font-mono font-medium flex items-center gap-1.5">
                      <span>{row.month}</span>
                      {row.isProjected && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-amber-500/20 text-amber-600 font-sans not-italic font-bold">
                          PROY
                        </span>
                      )}
                    </td>
                    <td className={`py-1.5 px-3 text-right font-mono font-bold ${t.cardMetric}`}>
                      {row.totalSizeGB} GB
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono text-emerald-500 font-semibold">
                      {row.growthRatePct > 0 ? `+${row.growthRatePct}%` : `${row.growthRatePct}%`}
                    </td>
                    <td className={`py-1.5 px-3 text-right font-mono ${t.cardSubtext}`}>
                      {row.avgLatencyMs} ms
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono font-bold text-blue-500">
                      {row.p95LatencyMs} ms
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono">
                      {row.tps.toLocaleString()}
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono text-purple-500 font-semibold">
                      {row.cacheHitRatio}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Top Growing Tables & Storage Allocation */}
        <div className={`${t.cardBg} border ${t.tableBorder} rounded-xl p-4 shadow-xs flex flex-col justify-between`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-xs font-bold ${t.pageText} uppercase tracking-wider flex items-center gap-1.5`}>
                <Layers className={`w-3.5 h-3.5 ${currentTheme === 'verde' ? 'text-[#236b42]' : 'text-cyan-400'}`} />
                <span>Segmentos con Mayor Crecimiento</span>
              </h3>
            </div>
            <p className={`text-[11px] ${t.cardSubtext} mb-3`}>
              Tablas y esquemas responsables del 80% de la tasa de expansión mensual de almacenamiento.
            </p>

            <div className="space-y-3">
              {adjustedPlan.topGrowingTables.map((tItem) => (
                <div key={tItem.table} className={`p-2.5 rounded-lg ${t.cardInnerBg} border ${t.tableBorder}`}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className={`font-bold font-mono ${t.pageText} truncate`}>
                      {tItem.schema}.{tItem.table}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-emerald-500">
                      +{tItem.growthMonthlyGB} GB/m
                    </span>
                  </div>
                  <div className={`flex items-center justify-between text-[11px] ${t.cardSubtext}`}>
                    <span>Tamaño: {tItem.sizeGB} GB</span>
                    <span>
                      {Math.round((tItem.growthMonthlyGB / adjustedPlan.avgMonthlyGrowthGB) * 100)}% del total
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className={`mt-1.5 w-full ${t.cardBg} border ${t.tableBorder} rounded-full h-1.5 overflow-hidden`}>
                    <div
                      className={`h-full rounded-full ${currentTheme === 'verde' ? 'bg-[#236b42]' : 'bg-cyan-500'}`}
                      style={{
                        width: `${Math.min(100, (tItem.growthMonthlyGB / adjustedPlan.avgMonthlyGrowthGB) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`mt-4 pt-3 border-t ${t.tableBorder} flex items-center justify-between`}>
            <button
              onClick={handleTriggerExportPdf}
              className={`w-full py-2 px-3 rounded-lg ${t.btnPrimary} font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Generar Informe de Capacidad PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
