import React from 'react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface FleetOverviewChartsProps {
  totalHosts: number;
  upCount: number;
  warnCount: number;
  critCount: number;
  avgCpu: number;
  avgRam: number;
  theme: AppTheme;
}

export const FleetOverviewCharts: React.FC<FleetOverviewChartsProps> = ({
  totalHosts,
  upCount,
  warnCount,
  critCount,
  avgCpu,
  avgRam,
  theme,
}) => {
  const t = getThemeClasses(theme);
  const total = Math.max(1, totalHosts);

  // Donut circumference (r = 52) -> 2 * PI * 52 = 326.726
  const circ = 326.73;
  const upDash = (upCount / total) * circ;
  const warnDash = (warnCount / total) * circ;
  const critDash = (critCount / total) * circ;

  const upOffset = 0;
  const warnOffset = -upDash;
  const critOffset = -(upDash + warnDash);

  // Arc Gauge arc length (r = 46, 180 deg) -> PI * 46 = 144.51
  const arcLen = 144.51;
  const cpuPct = Math.min(100, Math.max(0, avgCpu));
  const ramPct = Math.min(100, Math.max(0, avgRam));

  const cpuDash = (cpuPct / 100) * arcLen;
  const ramDash = (ramPct / 100) * arcLen;

  const getHealthColor = (val: number) => {
    if (val < 70) return '#2E9E44'; // Green
    if (val < 85) return '#C79A2B'; // Amber
    return '#D0463B';              // Red
  };

  const trackStroke = t.isDark ? '#2a3648' : '#e2e8f0';

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
      {/* 1. GRÁFICA DE PASTEL / DONUT ESTADO DE LA FLOTA */}
      <div className={`md:col-span-4 ${t.cardBg} rounded-lg p-3.5 flex flex-col items-center justify-between border ${t.tableBorder} shadow-xs`}>
        <div className="w-full flex items-center justify-between border-b border-inherit pb-2 mb-1">
          <span className={`text-xs font-mono font-bold ${t.pageText}`}>
            Reparto de Estado de Flota
          </span>
          <span className={`text-[10px] font-mono ${t.cardSubtext}`}>
            Últimas 24h
          </span>
        </div>

        {/* Clean SVG Donut with NO glow or neon drop-shadow */}
        <div className="relative my-1 flex items-center justify-center">
          <svg viewBox="0 0 140 140" width="130" height="130" role="img" aria-label="Reparto de bases">
            {/* Background ring */}
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="none"
              stroke={trackStroke}
              strokeWidth="18"
            />

            {/* UP Segment (Green) */}
            {upCount > 0 && (
              <circle
                cx="70"
                cy="70"
                r="52"
                fill="none"
                stroke="#2E9E44"
                strokeWidth="18"
                strokeLinecap="butt"
                strokeDasharray={`${upDash} ${circ}`}
                strokeDashoffset={upOffset}
                transform="rotate(-90 70 70)"
              />
            )}

            {/* Warning Segment (Amber) */}
            {warnCount > 0 && (
              <circle
                cx="70"
                cy="70"
                r="52"
                fill="none"
                stroke="#C79A2B"
                strokeWidth="18"
                strokeLinecap="butt"
                strokeDasharray={`${warnDash} ${circ}`}
                strokeDashoffset={warnOffset}
                transform="rotate(-90 70 70)"
              />
            )}

            {/* Critical Segment (Red) */}
            {critCount > 0 && (
              <circle
                cx="70"
                cy="70"
                r="52"
                fill="none"
                stroke="#D0463B"
                strokeWidth="18"
                strokeLinecap="butt"
                strokeDasharray={`${critDash} ${circ}`}
                strokeDashoffset={critOffset}
                transform="rotate(-90 70 70)"
              />
            )}

            {/* Center Readout */}
            <text
              x="70"
              y="66"
              textAnchor="middle"
              fontSize="28"
              fontWeight="800"
              fill={t.colors.texto}
              fontFamily="monospace"
            >
              {totalHosts}
            </text>
            <text
              x="70"
              y="84"
              textAnchor="middle"
              fontSize="9.5"
              letterSpacing="1.2"
              fontWeight="600"
              fill={t.isDark ? '#8a92a0' : '#64748b'}
              fontFamily="monospace"
            >
              BASES
            </text>
          </svg>
        </div>

        {/* Mini stacked proportion bar below the donut */}
        <div className="w-full space-y-1.5 mt-1">
          <div className="w-full h-2 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
            <div style={{ width: `${(upCount / total) * 100}%` }} className="bg-[#2E9E44] h-full" title={`UP: ${upCount}`} />
            <div style={{ width: `${(warnCount / total) * 100}%` }} className="bg-[#C79A2B] h-full" title={`Alerta: ${warnCount}`} />
            <div style={{ width: `${(critCount / total) * 100}%` }} className="bg-[#D0463B] h-full" title={`Crítico: ${critCount}`} />
          </div>

          <div className="flex items-center justify-center gap-2.5 text-[11px] font-mono font-semibold">
            <span className="text-[#2E9E44]">{upCount} UP</span>
            <span className="opacity-40">·</span>
            <span className="text-[#C79A2B]">{warnCount} Alerta</span>
            <span className="opacity-40">·</span>
            <span className="text-[#D0463B]">{critCount} Crítico</span>
          </div>
        </div>
      </div>

      {/* 2. DUAL GAUGES: CPU PROMEDIO & RAM PROMEDIO */}
      <div className={`md:col-span-5 ${t.cardBg} rounded-lg p-3.5 flex flex-col justify-between border ${t.tableBorder} shadow-xs`}>
        <div className="flex items-center justify-between border-b border-inherit pb-2 mb-1">
          <span className={`text-xs font-mono font-bold ${t.pageText}`}>
            Uso Promedio de Cómputo (Flota)
          </span>
          <span className={`text-[10px] font-mono ${t.cardSubtext}`}>
            Telemetría RAC
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 my-auto py-2">
          {/* CPU Arc Gauge */}
          <div className="flex flex-col items-center justify-center">
            <svg viewBox="0 0 120 74" width="124" height="76" className="overflow-visible">
              {/* Background Arc */}
              <path
                d="M 14 56 A 46 46 0 0 1 106 56"
                fill="none"
                stroke={trackStroke}
                strokeWidth="11"
                strokeLinecap="round"
              />

              {/* Warning tick mark (75%) */}
              <line
                x1="89.9"
                y1="34.3"
                x2="104.5"
                y2="23.7"
                stroke="#C79A2B"
                strokeWidth="1.8"
                opacity="0.8"
              />

              {/* Critical tick mark (90%) */}
              <line
                x1="95.2"
                y1="44.6"
                x2="112.3"
                y2="39.0"
                stroke="#D0463B"
                strokeWidth="1.8"
                opacity="0.8"
              />

              {/* Value Arc (no glow filter) */}
              <path
                d="M 14 56 A 46 46 0 0 1 106 56"
                fill="none"
                stroke={getHealthColor(cpuPct)}
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={`${cpuDash} ${arcLen}`}
                className="transition-all duration-700"
              />

              {/* Center Text */}
              <text
                x="60"
                y="52"
                textAnchor="middle"
                fontSize="24"
                fontWeight="800"
                fill={t.colors.texto}
                fontFamily="monospace"
              >
                {Math.round(cpuPct)}%
              </text>
              <text
                x="60"
                y="69"
                textAnchor="middle"
                fontSize="9.5"
                letterSpacing="0.8"
                fontWeight="700"
                fill={t.isDark ? '#8a92a0' : '#64748b'}
                fontFamily="monospace"
              >
                CPU PROMEDIO
              </text>
            </svg>
            <span className={`text-[10px] font-mono mt-1 ${cpuPct > 80 ? 'text-[#D0463B]' : 'text-[#2E9E44]'}`}>
              {cpuPct > 80 ? 'Alta Demanda' : 'Estable (<75%)'}
            </span>
          </div>

          {/* RAM Arc Gauge */}
          <div className="flex flex-col items-center justify-center">
            <svg viewBox="0 0 120 74" width="124" height="76" className="overflow-visible">
              {/* Background Arc */}
              <path
                d="M 14 56 A 46 46 0 0 1 106 56"
                fill="none"
                stroke={trackStroke}
                strokeWidth="11"
                strokeLinecap="round"
              />

              {/* Warning tick mark */}
              <line
                x1="89.9"
                y1="34.3"
                x2="104.5"
                y2="23.7"
                stroke="#C79A2B"
                strokeWidth="1.8"
                opacity="0.8"
              />

              {/* Critical tick mark */}
              <line
                x1="95.2"
                y1="44.6"
                x2="112.3"
                y2="39.0"
                stroke="#D0463B"
                strokeWidth="1.8"
                opacity="0.8"
              />

              {/* Value Arc (no glow filter) */}
              <path
                d="M 14 56 A 46 46 0 0 1 106 56"
                fill="none"
                stroke={getHealthColor(ramPct)}
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={`${ramDash} ${arcLen}`}
                className="transition-all duration-700"
              />

              {/* Center Text */}
              <text
                x="60"
                y="52"
                textAnchor="middle"
                fontSize="24"
                fontWeight="800"
                fill={t.colors.texto}
                fontFamily="monospace"
              >
                {Math.round(ramPct)}%
              </text>
              <text
                x="60"
                y="69"
                textAnchor="middle"
                fontSize="9.5"
                letterSpacing="0.8"
                fontWeight="700"
                fill={t.isDark ? '#8a92a0' : '#64748b'}
                fontFamily="monospace"
              >
                MEMORIA RAM
              </text>
            </svg>
            <span className={`text-[10px] font-mono mt-1 ${ramPct > 80 ? 'text-[#D0463B]' : 'text-[#2E9E44]'}`}>
              {ramPct > 80 ? 'Buffer Alto' : 'Nominal (<80%)'}
            </span>
          </div>
        </div>

        <div className={`pt-2 border-t border-inherit flex items-center justify-between text-[11px] font-mono ${t.cardSubtext}`}>
          <span>SGA/PGA Asignada: 128 GB</span>
          <span>Target Buffer: 99.2%</span>
        </div>
      </div>

      {/* 3. RESUMEN DE INCIDENCIAS & ACCESO RÁPIDO */}
      <div className={`md:col-span-3 ${t.cardBg} rounded-lg p-3.5 flex flex-col justify-between border ${t.tableBorder} shadow-xs`}>
        <div className="flex items-center justify-between border-b border-inherit pb-2 mb-2">
          <span className={`text-xs font-mono font-bold ${t.pageText}`}>
            Diagnóstico de Atención
          </span>
          <span className="w-2 h-2 rounded-full bg-[#2E9E44]" />
        </div>

        <div className="space-y-2.5 my-auto">
          <div className={`p-2 rounded-md ${t.cardInnerBg} flex items-center justify-between`}>
            <span className={`text-xs font-medium ${t.cardSubtext}`}>Bases en atención:</span>
            <span className="font-mono font-bold text-sm text-[#C79A2B]">
              {warnCount + critCount} <span className="text-[10px] font-normal text-inherit">de {totalHosts}</span>
            </span>
          </div>

          <div className={`p-2 rounded-md ${t.cardInnerBg} flex items-center justify-between`}>
            <span className={`text-xs font-medium ${t.cardSubtext}`}>Alertas Críticas:</span>
            <span className={`font-mono font-bold text-sm ${critCount > 0 ? 'text-[#D0463B]' : 'text-[#2E9E44]'}`}>
              {critCount}
            </span>
          </div>

          <div className={`p-2 rounded-md ${t.cardInnerBg} flex items-center justify-between`}>
            <span className={`text-xs font-medium ${t.cardSubtext}`}>Alertas Medias/Altas:</span>
            <span className="font-mono font-bold text-sm text-[#C79A2B]">
              {warnCount}
            </span>
          </div>
        </div>

        <div className={`pt-2 border-t border-inherit text-[10px] font-mono ${t.cardSubtext} flex items-center justify-between`}>
          <span>SLA Cumplido: 99.98%</span>
          <span>MTTR: 4.2m</span>
        </div>
      </div>
    </div>
  );
};
