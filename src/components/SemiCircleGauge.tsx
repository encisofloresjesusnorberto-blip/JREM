import React from 'react';

interface ColorZone {
  from: number;
  to: number;
  color: string;
}

interface SemiCircleGaugeProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  sublabel?: string;
  unit?: string;
  size?: 'sm' | 'md' | 'lg';
  colorZones?: ColorZone[];
  needleColor?: string;
  trackColor?: string;
  tickColor?: string;
  tickTextColor?: string;
  pivotColor?: string;
  className?: string;
}

export const SemiCircleGauge: React.FC<SemiCircleGaugeProps> = ({
  value,
  min = 0,
  max = 100,
  label,
  sublabel,
  unit = '%',
  size = 'md',
  colorZones = [
    { from: 0, to: 50, color: '#ef4444' },    // Red critical
    { from: 50, to: 75, color: '#f59e0b' },   // Amber warning
    { from: 75, to: 90, color: '#10b981' },   // Emerald normal
    { from: 90, to: 100, color: '#06b6d4' },  // Cyan optimal
  ],
  needleColor = '#38bdf8',
  trackColor = '#1e293b',
  tickColor = '#475569',
  tickTextColor = '#94a3b8',
  pivotColor = '#0284c7',
  className = '',
}) => {
  const clampedVal = Math.min(max, Math.max(min, value));
  const pct = (clampedVal - min) / (max - min); // 0 to 1

  // Dimensions based on size
  const width = size === 'sm' ? 180 : size === 'lg' ? 320 : 240;
  const height = size === 'sm' ? 105 : size === 'lg' ? 180 : 135;
  const strokeWidth = size === 'sm' ? 12 : size === 'lg' ? 22 : 16;
  const cx = width / 2;
  const cy = height - 12;
  const radius = cx - strokeWidth - 8;

  // Arc angle from PI (180 deg, left) to 0 (0 deg, right)
  const needleAngleRad = Math.PI - pct * Math.PI;
  const needleLength = radius - (size === 'sm' ? 6 : 10);
  const needleX = cx + needleLength * Math.cos(needleAngleRad);
  const needleY = cy - needleLength * Math.sin(needleAngleRad);

  // Helper to convert pct (0..1) to SVG arc coordinates
  const getArcCoords = (valPct: number) => {
    const angle = Math.PI - valPct * Math.PI;
    const x = cx + radius * Math.cos(angle);
    const y = cy - radius * Math.sin(angle);
    return { x, y };
  };

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      {label && (
        <span className="text-[11px] font-bold tracking-wider text-slate-300 uppercase mb-1">
          {label}
        </span>
      )}

      <div className="relative" style={{ width, height }}>
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="overflow-visible"
        >
          {/* Background Arc Track */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Colored Segments */}
          {colorZones.map((zone, idx) => {
            const startPct = Math.min(1, Math.max(0, (zone.from - min) / (max - min)));
            const endPct = Math.min(1, Math.max(0, (zone.to - min) / (max - min)));
            if (startPct >= endPct) return null;

            const startCoords = getArcCoords(startPct);
            const endCoords = getArcCoords(endPct);

            return (
              <path
                key={idx}
                d={`M ${startCoords.x} ${startCoords.y} A ${radius} ${radius} 0 0 1 ${endCoords.x} ${endCoords.y}`}
                fill="none"
                stroke={zone.color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                className="transition-all duration-500 opacity-90"
              />
            );
          })}

          {/* Ticks and Markings */}
          {[0, 0.25, 0.5, 0.75, 1].map((tickPct) => {
            const angle = Math.PI - tickPct * Math.PI;
            const innerR = radius - strokeWidth / 2 - 4;
            const outerR = radius + strokeWidth / 2 + 4;
            const x1 = cx + innerR * Math.cos(angle);
            const y1 = cy - innerR * Math.sin(angle);
            const x2 = cx + outerR * Math.cos(angle);
            const y2 = cy - outerR * Math.sin(angle);
            const labelX = cx + (radius - strokeWidth - 10) * Math.cos(angle);
            const labelY = cy - (radius - strokeWidth - 10) * Math.sin(angle);
            const tickVal = Math.round(min + tickPct * (max - min));

            return (
              <g key={tickPct}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={tickColor}
                  strokeWidth="1.5"
                />
                {size !== 'sm' && (
                  <text
                    x={labelX}
                    y={labelY + 3}
                    textAnchor="middle"
                    fontSize="9"
                    fill={tickTextColor}
                    fontFamily="monospace"
                  >
                    {tickVal}
                  </text>
                )}
              </g>
            );
          })}

          {/* Needle Line without glow */}
          <line
            x1={cx}
            y1={cy}
            x2={needleX}
            y2={needleY}
            stroke={needleColor}
            strokeWidth={size === 'sm' ? '2.5' : '3.5'}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />

          {/* Center Pivot Circle */}
          <circle
            cx={cx}
            cy={cy}
            r={size === 'sm' ? 5 : 7}
            fill="#0f172a"
            stroke={pivotColor}
            strokeWidth="2.5"
          />
          <circle
            cx={cx}
            cy={cy}
            r={size === 'sm' ? 2 : 3}
            fill={pivotColor}
          />
        </svg>
      </div>

      {/* Clean Digital Readout (Directly below arc pivot, no overlapping) */}
      <div className="flex flex-col items-center justify-center -mt-1 select-none">
        <div className="flex items-baseline gap-1">
          <span
            className={`font-mono font-black tracking-tight ${
              size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-3xl sm:text-4xl' : 'text-2xl'
            }`}
            style={{
              color:
                clampedVal >= 90
                  ? '#0284c7'
                  : clampedVal >= 75
                  ? '#16a34a'
                  : clampedVal >= 50
                  ? '#d97706'
                  : '#dc2626',
            }}
          >
            {clampedVal.toFixed(1)}
          </span>
          <span className="text-xs font-bold font-mono opacity-70">{unit}</span>
        </div>
        {sublabel && (
          <span className="text-[11px] font-mono opacity-70 mt-1 text-center font-medium max-w-[280px]">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};
