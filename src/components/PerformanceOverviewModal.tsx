import React from 'react';
import { Host } from '../types';
import { PerformanceOverview } from './PerformanceOverview';
import { EngineLogo } from './EngineLogos';
import { X, TrendingUp, Database, ExternalLink } from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface PerformanceOverviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  host: Host | null;
  allHosts: Host[];
  onOpenWorkspace?: (host: Host) => void;
  currentTheme?: AppTheme;
}

export const PerformanceOverviewModal: React.FC<PerformanceOverviewModalProps> = ({
  isOpen,
  onClose,
  host,
  allHosts,
  onOpenWorkspace,
  currentTheme = 'verde',
}) => {
  if (!isOpen || !host) return null;
  const t = getThemeClasses(currentTheme);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-2 sm:p-4 animate-fadeIn select-none">
      <div className={`${t.pageBg} border ${t.tableBorder} rounded-xl shadow-2xl w-full max-w-7xl h-[92vh] max-h-[860px] flex flex-col overflow-hidden`}>
        {/* Modal Top Header Banner */}
        <div className={`${t.subnavBg} ${t.pageText} px-5 py-3 flex items-center justify-between border-b ${t.tableBorder} flex-shrink-0`}>
          <div className="flex items-center space-x-3">
            <div className={`pr-3 border-r ${t.tableBorder} flex items-center shrink-0`}>
              <EngineLogo engine={host.motor} size="md" showText={false} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className={`font-bold text-sm ${t.isDark ? 'text-white' : 'text-[#002244]'}`}>
                  Performance Overview & Tendencias Históricas
                </h3>
                <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder}`}>
                  {host.db} ({host.motor})
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${t.badgeOk}`}>
                  {host.ambiente}
                </span>
              </div>
              <p className={`text-[11px] ${t.cardSubtext}`}>
                Host: <span className={`font-mono font-bold ${t.pageText}`}>{host.hostname}</span> ({host.ip}) · Tamaño: <span className={`font-bold ${t.pageText}`}>{host.peso_db}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {onOpenWorkspace && (
              <button
                onClick={() => {
                  onClose();
                  onOpenWorkspace(host);
                }}
                className={`px-3 py-1.5 rounded-md ${t.btnPrimary} text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>Abrir en Consola Completa</span>
              </button>
            )}

            <button
              onClick={onClose}
              className={`p-1.5 rounded-md hover:bg-black/10 text-current opacity-70 hover:opacity-100 transition-colors cursor-pointer`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className={`flex-1 overflow-y-auto p-5 ${t.pageBg}`}>
          <PerformanceOverview
            host={host}
            allHosts={allHosts}
            currentTheme={currentTheme}
            onSelectHost={(h) => {
              if (onOpenWorkspace) {
                onClose();
                onOpenWorkspace(h);
              }
            }}
          />
        </div>

        {/* Modal Bottom Status Bar */}
        <div className={`${t.cardInnerBg} border-t ${t.tableBorder} px-5 py-2.5 flex items-center justify-between text-xs ${t.cardSubtext} flex-shrink-0`}>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Métricas sincronizadas con motor D3 & Recharts Analytics</span>
          </div>
          <button
            onClick={onClose}
            className={`px-4 py-1.5 ${t.cardBg} hover:opacity-80 border ${t.tableBorder} ${t.pageText} font-bold rounded-md cursor-pointer transition-colors`}
          >
            Cerrar Vista
          </button>
        </div>
      </div>
    </div>
  );
};

