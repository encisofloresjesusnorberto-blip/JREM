import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  color: string;
  icon?: string;
  subtext?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  color,
  icon,
  subtext,
}) => {
  return (
    <div className="bg-white rounded-lg border border-[#aed0b4] shadow-xs flex flex-col justify-between overflow-hidden relative">
      <div className="px-3 py-2">
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-[10px] font-semibold text-[#678a70] uppercase tracking-wider">
            {label}
          </span>
          {icon && (
            <span className="text-xs font-mono font-bold" style={{ color }}>
              {icon}
            </span>
          )}
        </div>

        <div className="flex items-baseline space-x-1.5">
          <span className="text-xl font-bold tracking-tight" style={{ color }}>
            {value}
          </span>
          {subtext && (
            <span className="text-[10px] text-[#678a70] truncate">{subtext}</span>
          )}
        </div>
      </div>

      {/* Bottom Color Indicator Bar */}
      <div className="h-[2.5px] w-full" style={{ backgroundColor: color }} />
    </div>
  );
};
