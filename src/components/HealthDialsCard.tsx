import React from 'react';
import { AppTheme, getThemeClasses, getThemeChartPalette } from '../utils/themeConfig';

interface HealthDialsCardProps {
  engineName?: string;
  engineLabel?: string;
  onlineDbs?: number;
  totalDbs?: number;
  degradedDbs?: number;
  healthPercent?: number;
  theme?: AppTheme;
  // Legacy / fallback props
  dbName?: string;
  status?: string;
  cpuPercent?: number;
  ramPercent?: number;
}

export const HealthDialsCard: React.FC<HealthDialsCardProps> = ({
  engineName = 'ORACLE',
  engineLabel = 'Oracle Database',
  onlineDbs = 11,
  totalDbs = 15,
  degradedDbs = 0,
  healthPercent,
  theme = 'azul',
  status: statusProp,
}) => {
  const t = getThemeClasses(theme);
  const chartPalette = getThemeChartPalette(theme);
  const isDark = chartPalette.isDark;

  // Calculate actual fleet status percentage:
  // e.g. 100 Oracle with 90 up -> 90% (10% degradation)
  const calculatedPercent =
    healthPercent !== undefined
      ? healthPercent
      : totalDbs > 0
      ? Math.round((onlineDbs / totalDbs) * 100)
      : 100;

  const effectivePercent = Math.max(0, Math.min(100, calculatedPercent));

  // Determine overall status label
  const status =
    statusProp ||
    (effectivePercent >= 92 && degradedDbs === 0
      ? 'ÓPTIMO'
      : effectivePercent >= 75
      ? 'ADVERTENCIA'
      : 'CRÍTICO');

  // Status badge colors
  const getStatusBadgeStyle = () => {
    if (status === 'ÓPTIMO') {
      return isDark
        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
        : 'bg-emerald-50 text-emerald-800 border-emerald-400 font-bold';
    }
    if (status === 'ADVERTENCIA') {
      return isDark
        ? 'bg-amber-500/20 text-amber-400 border-amber-500/50'
        : 'bg-amber-50 text-amber-900 border-amber-400 font-bold';
    }
    return isDark
      ? 'bg-rose-500/25 text-rose-300 border-rose-500/60'
      : 'bg-rose-50 text-rose-900 border-rose-400 font-bold';
  };

  // SVG Arc Math for single wide semi-circle gauge (180 degree sweep from 180° to 0°)
  // Center: (150, 130), Radius: 100, StrokeWidth: 16
  const cx = 150;
  const cy = 130;
  const r = 100;
  const strokeWidth = 16;

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY - radius * Math.sin(angleInRadians),
    };
  };

  const valueToAngle = (val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    return 180 - (clamped / 100) * 180;
  };

  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, radius, startAngle);
    const end = polarToCartesian(x, y, radius, endAngle);
    const arcSweep = startAngle - endAngle <= 180 ? '0' : '1';
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${arcSweep} 1 ${end.x} ${end.y}`;
  };

  const baseTrackPath = describeArc(cx, cy, r, 180, 0);

  // Threshold tick marks:
  // Yellow at 72%
  // Red at 88%
  const getTickCoords = (val: number) => {
    const angle = valueToAngle(val);
    const inner = polarToCartesian(cx, cy, r - strokeWidth / 2 - 3, angle);
    const outer = polarToCartesian(cx, cy, r + strokeWidth / 2 + 3, angle);
    return { inner, outer };
  };

  const yellowTick = getTickCoords(72);
  const redTick = getTickCoords(88);

  // Fleet health progress arc & tip
  const healthAngle = valueToAngle(effectivePercent);
  const healthArcPath = effectivePercent > 0 ? describeArc(cx, cy, r, 180, healthAngle) : '';
  const healthTip = polarToCartesian(cx, cy, r, healthAngle);

  // Progress arc color matching theme or health state
  const indicatorColor = chartPalette.indicator;
  const arcColor =
    effectivePercent >= 85
      ? indicatorColor
      : effectivePercent >= 70
      ? chartPalette.alertWarn
      : chartPalette.alertCrit;

  // Background track color with high-contrast theme border/gaugeTrack
  const trackStroke = chartPalette.trackStroke;

  // Unique SVG IDs for gradients/filters
  const glowFilterId = `fleetGlow-${theme}`;
  const sparklineGradId = `fleetSparklineGrad-${theme}`;

  return (
    <div
      className={`rounded-2xl p-5 flex flex-col justify-between shadow-md border select-none transition-colors duration-200 ${t.cardBg}`}
      style={{
        backgroundColor: chartPalette.cardBg,
        borderColor: chartPalette.colors.borde,
        color: chartPalette.text,
      }}
    >
      {/* 1. Header: Fleet Title (General status, not single DB) and Status Pill */}
      <div className="flex items-center justify-between gap-2.5 mb-2 pb-1 border-b" style={{ borderColor: chartPalette.colors.borde }}>
        <div className="flex items-baseline gap-2">
          <h2 className="text-lg sm:text-xl font-black tracking-tight font-sans uppercase" style={{ color: chartPalette.text }}>
            FLOTA {engineName}
          </h2>
          <span className="text-[11px] font-semibold uppercase tracking-wider font-sans opacity-75" style={{ color: chartPalette.text }}>
            {engineLabel}
          </span>
        </div>

        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider border shadow-xs ${getStatusBadgeStyle()}`}
        >
          {status}
        </span>
      </div>

      {/* 2. Single Big Semicircular Gauge (Fleet Availability / Status) */}
      <div className="relative flex flex-col items-center justify-center my-2">
        <svg viewBox="0 0 300 175" className="w-full max-w-[260px] overflow-visible">
          <defs>
            <filter id={glowFilterId} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="4"
                floodColor={arcColor}
                floodOpacity={isDark ? '0.85' : '0.35'}
              />
            </filter>
          </defs>

          {/* Semicircle background track */}
          <path
            d={baseTrackPath}
            fill="none"
            stroke={trackStroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Yellow Threshold Tick (72%) */}
          <line
            x1={yellowTick.inner.x}
            y1={yellowTick.inner.y}
            x2={yellowTick.outer.x}
            y2={yellowTick.outer.y}
            stroke={chartPalette.alertWarn}
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Red Threshold Tick (88%) */}
          <line
            x1={redTick.inner.x}
            y1={redTick.inner.y}
            x2={redTick.outer.x}
            y2={redTick.outer.y}
            stroke={chartPalette.alertCrit}
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Colored Progress Arc */}
          {effectivePercent > 0 && (
            <path
              d={healthArcPath}
              fill="none"
              stroke={arcColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          )}

          {/* Glowing Bulb / Cap at Tip of Arc */}
          {effectivePercent > 0 && (
            <circle
              cx={healthTip.x}
              cy={healthTip.y}
              r={strokeWidth / 2}
              fill={arcColor}
              stroke={chartPalette.cardBg}
              strokeWidth="2"
              filter={`url(#${glowFilterId})`}
            />
          )}
        </svg>

        {/* Central Metric Value & Label inside the semicircle */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-3 pointer-events-none">
          <span className="text-4xl sm:text-5xl font-black font-sans tracking-tight" style={{ color: chartPalette.text }}>
            {effectivePercent.toFixed(0)}%
          </span>
          <span className="text-[11px] font-bold uppercase tracking-widest mt-0.5 opacity-80" style={{ color: chartPalette.text }}>
            ESTADO GENERAL FLOTA
          </span>
          <div className="flex items-center gap-2 mt-1 text-[10px] font-mono">
            <span className="font-bold" style={{ color: chartPalette.indicator }}>
              {onlineDbs}/{totalDbs} Instancias UP
            </span>
            {degradedDbs > 0 && (
              <span className="font-bold" style={{ color: chartPalette.alertWarn }}>
                ({degradedDbs} degradadas)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 3. Real-Time Monitor Waveform ("Disponibilidad · periodo") */}
      {/* Adapted to current theme colors */}
      <div className="mt-2 pt-2 border-t" style={{ borderColor: chartPalette.colors.borde }}>
        <div className="text-xs font-semibold mb-1 flex items-center justify-between font-sans opacity-85" style={{ color: chartPalette.text }}>
          <div className="flex items-center gap-1.5">
            <span>Disponibilidad</span>
            <span className="opacity-50">·</span>
            <span>periodo</span>
          </div>
          <span className="font-mono text-[10.5px] font-bold" style={{ color: chartPalette.indicator }}>
            {effectivePercent}% ponderado
          </span>
        </div>

        <div className="relative w-full h-11">
          <svg viewBox="0 0 320 44" className="w-full h-full overflow-visible" preserveAspectRatio="none">
            <defs>
              <linearGradient id={sparklineGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={indicatorColor} stopOpacity={isDark ? '0.45' : '0.22'} />
                <stop offset="100%" stopColor={indicatorColor} stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Subtle horizontal grid lines */}
            <line
              x1="0"
              y1="14"
              x2="320"
              y2="14"
              stroke={chartPalette.gridStroke}
              strokeWidth="1"
              strokeDasharray="3 3"
              strokeOpacity={isDark ? '0.65' : '0.85'}
            />

            {/* Subtle dashed horizontal baseline */}
            <line
              x1="0"
              y1="32"
              x2="320"
              y2="32"
              stroke={chartPalette.gridStroke}
              strokeWidth="1.5"
              strokeDasharray="4 4"
              strokeOpacity={isDark ? '0.75' : '0.9'}
            />

            {/* Shaded Area Under Peak */}
            <path
              d="M 0,32 L 20,32 Q 30,32 34,18 L 38,8 Q 40,4 44,4 L 46,4 Q 50,4 52,14 L 56,28 Q 60,32 70,32 L 74,29 Q 78,26 84,29 L 90,32 L 130,32 L 150,32 L 170,32 L 190,31 Q 200,28 208,31 L 218,32 L 250,32 L 280,32 L 314,32 L 314,32 L 0,32 Z"
              fill={`url(#${sparklineGradId})`}
            />

            {/* Theme-Adaptive Waveform Line */}
            <path
              d="M 0,32 L 20,32 Q 30,32 34,18 L 38,8 Q 40,4 44,4 L 46,4 Q 50,4 52,14 L 56,28 Q 60,32 70,32 L 74,29 Q 78,26 84,29 L 90,32 L 130,32 L 150,32 L 170,32 L 190,31 Q 200,28 208,31 L 218,32 L 250,32 L 280,32 L 314,32"
              fill="none"
              stroke={indicatorColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Trailing Terminal Dot in theme indicator color with card-bg border */}
            <circle cx="314" cy="32" r="3.5" fill={indicatorColor} stroke={chartPalette.cardBg} strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      {/* 4. Footer Narrative Description */}
      <div className="mt-2 pt-2 text-[12px] leading-relaxed font-sans border-t opacity-90" style={{ borderColor: chartPalette.colors.borde, color: chartPalette.text }}>
        {degradedDbs > 0 ? (
          <>
            <strong className="font-bold" style={{ color: chartPalette.alertWarn }}>
              {degradedDbs} instancia(s) en advertencia
            </strong>{' '}
            por latencia o conectividad. Las {onlineDbs - degradedDbs} restantes operan en condiciones nominales.
          </>
        ) : (
          <>
            Sin alertas críticas de motor ·{' '}
            <strong className="font-bold" style={{ color: chartPalette.indicator }}>
              {onlineDbs} de {totalDbs} instancias en servicio activo
            </strong>
            , bajo supervisión continua de clusterware, listeners y almacenamiento.
          </>
        )}
      </div>
    </div>
  );
};

