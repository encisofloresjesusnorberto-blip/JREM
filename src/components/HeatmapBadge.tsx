import React, { useState } from 'react';
import { HostWorkloadTelemetry } from '../data/workloadTelemetry';
import { Flame, Activity, Zap, TrendingUp, TrendingDown, Minus, AlertCircle } from 'lucide-react';

interface HeatmapBadgeProps {
  telemetry: HostWorkloadTelemetry;
  compact?: boolean;
}

export const HeatmapBadge: React.FC<HeatmapBadgeProps> = ({ telemetry, compact = false }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const {
    avgLatencyMs,
    p95LatencyMs,
    cpuUsagePct,
    ramUsagePct,
    activeSessions,
    tps,
    heatLevel,
    heatScore,
    colorTheme,
    primaryBottleneck,
    latencyTrend,
  } = telemetry;

  const getHeatIcon = () => {
    switch (heatLevel) {
      case 'critical':
        return <Flame className="w-3 h-3 text-[#dc2626] shrink-0" />;
      case 'elevated':
        return <Flame className="w-3 h-3 text-[#ea580c] shrink-0" />;
      case 'moderate':
        return <Activity className="w-3 h-3 text-[#ca8a04] shrink-0" />;
      default:
        return <Zap className="w-3 h-3 text-[#16a34a] shrink-0" />;
    }
  };

  const getTrendIcon = () => {
    switch (latencyTrend) {
      case 'up':
        return <TrendingUp className="w-2.5 h-2.5 text-[#dc2626] shrink-0" />;
      case 'down':
        return <TrendingDown className="w-2.5 h-2.5 text-[#16a34a] shrink-0" />;
      default:
        return <Minus className="w-2.5 h-2.5 text-gray-400 shrink-0" />;
    }
  };

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* Sleek, neat badge container */}
      <div
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] font-mono select-none ${colorTheme.bgBadge} ${colorTheme.badgeBorder} transition-colors cursor-help whitespace-nowrap`}
      >
        {getHeatIcon()}

        <span className={`font-bold ${colorTheme.text}`}>
          {avgLatencyMs}
          <span className="text-[9px] font-sans font-normal text-gray-600 ml-0.5">ms</span>
        </span>

        {/* Visual mini bar */}
        <div className="w-6 h-1 bg-black/10 rounded-full overflow-hidden hidden sm:flex">
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.min(100, Math.max(20, heatScore))}%`,
              backgroundColor: colorTheme.barColor,
            }}
          />
        </div>

        {getTrendIcon()}
      </div>

      {/* Floating Detailed Hover Tooltip */}
      {showTooltip && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-[#0f241a] text-white p-2.5 rounded-md shadow-xl border border-[#3daa6e]/50 text-left pointer-events-none animate-in fade-in duration-100">
          <div className="flex items-center justify-between border-b border-[#235839] pb-1 mb-1.5">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${colorTheme.dotColor}`} />
              <span className="font-bold text-[10px] text-white uppercase tracking-wider">
                {telemetry.statusLabel}
              </span>
            </div>
            <span className="text-[9px] font-mono text-[#a0f0d0] bg-[#1a3a2a] px-1.5 py-0.2 rounded border border-[#3daa6e]/40">
              Score: {heatScore}/100
            </span>
          </div>

          <div className="space-y-1 text-[9.5px] font-sans">
            <div className="flex justify-between items-center">
              <span className="text-gray-300">Latencia Media:</span>
              <span className="font-mono font-bold text-white">{avgLatencyMs} ms</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">Latencia P95:</span>
              <span className="font-mono font-bold text-[#fef08a]">{p95LatencyMs} ms</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">Carga CPU:</span>
              <span className="font-mono font-semibold text-[#38bdf8]">{cpuUsagePct}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">RAM / TPS:</span>
              <span className="font-mono text-white">{ramUsagePct}% · {tps} TPS</span>
            </div>
          </div>

          <div className="mt-1.5 pt-1 border-t border-[#235839] text-[9px] text-[#a0f0d0] flex items-center gap-1">
            <AlertCircle className="w-2.5 h-2.5 text-[#fde047] shrink-0" />
            <span className="truncate">{primaryBottleneck}</span>
          </div>

          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-[#0f241a]" />
        </div>
      )}
    </div>
  );
};
