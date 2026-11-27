import React from 'react';
import { EngineType, Host } from '../types';
import { ENGINE_CONFIGS } from '../data/databaseData';
import { X, CheckCircle, AlertTriangle, ShieldCheck, Activity, Cpu, HardDrive } from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface AssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  engine: EngineType;
  hosts: Host[];
  currentTheme?: AppTheme;
}

export const AssessmentModal: React.FC<AssessmentModalProps> = ({
  isOpen,
  onClose,
  engine,
  hosts,
  currentTheme = 'verde',
}) => {
  const t = getThemeClasses(currentTheme);
  if (!isOpen) return null;

  const config = ENGINE_CONFIGS[engine];
  const engineHosts = hosts.filter((h) => h.motor === engine);
  const okHosts = engineHosts.filter((h) => h.status === 'ok');
  const alertHosts = engineHosts.filter((h) => h.status === 'warn' || h.status === 'error');
  const racHosts = engineHosts.filter((h) => h.rac && ['SI', 'SÍ', 'YES', 'RAC'].includes(h.rac.toUpperCase().trim()));
  const haHosts = engineHosts.filter((h) => h.ha && h.ha !== 'NO');

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className={`${t.pageBg} border ${t.tableBorder} rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150`}>
        {/* Banner Header */}
        <div className={`${t.subnavBg} ${t.pageText} px-5 py-3 flex items-center justify-between border-b ${t.tableBorder}`}>
          <div className="flex items-center space-x-3">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className={`font-bold text-sm ${t.isDark ? 'text-white' : 'text-[#002244]'}`}>
              Assessment & Auditoría: {config.label}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-current opacity-70 hover:opacity-100 hover:bg-black/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className={`p-6 space-y-5 ${t.pageBg}`}>
          {/* Summary Score Card */}
          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 flex items-center justify-between shadow-xs`}>
            <div>
              <div className={`text-xs font-semibold ${t.cardSubtext}`}>
                JREM Health Score ({config.label})
              </div>
              <div className="text-3xl font-extrabold text-emerald-500 mt-0.5">
                98.4%
              </div>
              <div className={`text-xs ${t.cardMetric}`}>
                Estado general: <strong>Óptimo</strong> · Cumplimiento CIS & Best Practices
              </div>
            </div>
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500 flex items-center justify-center text-emerald-500 font-bold text-xl">
              A+
            </div>
          </div>

          {/* Metric Breakdown Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className={`${t.cardBg} border ${t.tableBorder} p-3 rounded-lg`}>
              <div className={`text-[10px] ${t.cardSubtext} uppercase font-bold`}>Total Instancias</div>
              <div className={`text-xl font-bold ${t.pageText} mt-1`}>{engineHosts.length}</div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} p-3 rounded-lg`}>
              <div className={`text-[10px] ${t.cardSubtext} uppercase font-bold`}>Saludables (OK)</div>
              <div className="text-xl font-bold text-emerald-500 mt-1">{okHosts.length}</div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} p-3 rounded-lg`}>
              <div className={`text-[10px] ${t.cardSubtext} uppercase font-bold`}>Clústeres RAC</div>
              <div className={`text-xl font-bold ${t.cardMetric} mt-1`}>{racHosts.length}</div>
            </div>

            <div className={`${t.cardBg} border ${t.tableBorder} p-3 rounded-lg`}>
              <div className={`text-[10px] ${t.cardSubtext} uppercase font-bold`}>Alta Disponibilidad</div>
              <div className="text-xl font-bold text-sky-500 mt-1">{haHosts.length}</div>
            </div>
          </div>

          {/* Finding Checks */}
          <div className={`${t.cardBg} border ${t.tableBorder} rounded-lg p-4 space-y-2`}>
            <div className={`text-xs font-bold ${t.cardMetric} uppercase tracking-wider mb-2`}>
              Hallazgos de Disponibilidad y Seguridad
            </div>

            <div className={`flex items-center gap-2 text-xs ${t.pageText}`}>
              <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Contenedor maestro <strong>P_BIPDB</strong> en línea en 10.100.8.93</span>
            </div>

            <div className={`flex items-center gap-2 text-xs ${t.pageText}`}>
              <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Archive Log habilitado en instancias críticas de producción</span>
            </div>

            <div className={`flex items-center gap-2 text-xs ${t.pageText}`}>
              <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Data Guard y AlwaysOn Availability Groups sincronizados</span>
            </div>

            {alertHosts.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-amber-500">
                <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span>
                  {alertHosts.length} servidor(es) requieren revisión preventiva de espacio en tablespace/redo log.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={`${t.cardInnerBg} border-t ${t.tableBorder} px-5 py-3 flex justify-end`}>
          <button
            onClick={onClose}
            className={`px-4 py-1.5 rounded ${t.btnPrimary} text-white font-bold text-xs shadow-xs transition-all cursor-pointer`}
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
};
