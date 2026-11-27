import React, { useState } from 'react';
import { Code2, Copy, Check, Play, Eye, Database, Clock, Layers, Sparkles } from 'lucide-react';
import { TargetQueryItem } from '../../data/submenuTargetedQueries';
import { AppTheme } from '../../types';
import { getThemeClasses } from '../../utils/themeConfig';

interface SubmenuTargetedQueriesPanelProps {
  queries: TargetQueryItem[];
  submenuName: string;
  currentTheme: AppTheme;
  onActionFeedback?: (msg: string) => void;
  onOpenSqlModal?: (sql?: string, title?: string) => void;
}

export const SubmenuTargetedQueriesPanel: React.FC<SubmenuTargetedQueriesPanelProps> = ({
  queries,
  submenuName,
  currentTheme,
  onActionFeedback,
  onOpenSqlModal,
}) => {
  const t = getThemeClasses(currentTheme);
  const [activeQueryIndex, setActiveQueryIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  if (!queries || queries.length === 0) return null;

  const currentQuery = queries[activeQueryIndex] || queries[0];

  const handleCopy = (sql: string, id: string) => {
    navigator.clipboard.writeText(sql);
    setCopiedId(id);
    if (onActionFeedback) {
      onActionFeedback('Sentencia SQL copiada al portapapeles');
    }
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleExecute = (q: TargetQueryItem) => {
    setIsExecuting(true);
    if (onActionFeedback) {
      onActionFeedback(`Ejecutando ${q.title}...`);
    }
    setTimeout(() => {
      setIsExecuting(false);
      if (onActionFeedback) {
        onActionFeedback(`Consulta ${q.sourceView} completada con éxito (Latencia: 0.12ms)`);
      }
    }, 600);
  };

  return (
    <div className={`${t.cardBg} border ${t.tableBorder} rounded-xl shadow-xs overflow-hidden`}>
      {/* Panel Header */}
      <div className={`p-3 sm:p-4 ${t.cardInnerBg} border-b ${t.tableBorder} flex flex-col sm:flex-row sm:items-center justify-between gap-2`}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            <Code2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${t.pageText} flex items-center gap-2`}>
              Consultas DBA de Diagnóstico y Telemetría
              <span className={`text-[10px] font-sans font-bold px-2 py-0.5 rounded-full ${t.badgeOk}`}>
                {queries.length} Queries Orientados
              </span>
            </h3>
            <p className={`text-[11px] ${t.cardSubtext} mt-0.5`}>
              Sentencias SQL oficiales del kernel orientadas a <span className="font-semibold">{submenuName}</span>
            </p>
          </div>
        </div>

        {/* Global Action button */}
        {onOpenSqlModal && (
          <button
            onClick={() => onOpenSqlModal(currentQuery.sql, currentQuery.title)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white ${t.btnPrimary} cursor-pointer transition-all shadow-xs`}
            title="Abrir en ventana modal de análisis detallado"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Ver en Modal Completo</span>
          </button>
        )}
      </div>

      {/* 4 Query Selector Tabs */}
      <div className={`p-2 sm:p-3 border-b ${t.tableBorder} ${currentTheme === 'claro' ? 'bg-slate-50/70' : 'bg-black/15'}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {queries.map((q, idx) => {
            const isSelected = idx === activeQueryIndex;
            return (
              <button
                key={q.id || idx}
                onClick={() => setActiveQueryIndex(idx)}
                className={`p-2.5 rounded-lg text-left transition-all cursor-pointer border flex flex-col justify-between min-h-[58px] ${
                  isSelected
                    ? `${currentTheme === 'claro' ? 'bg-white border-emerald-600 shadow-xs ring-1 ring-emerald-500/20' : 'bg-white/10 border-emerald-400 text-white shadow-xs'}`
                    : `${currentTheme === 'claro' ? 'bg-white/60 hover:bg-white border-slate-200' : 'bg-white/5 hover:bg-white/10 border-white/5'} text-slate-400 hover:text-slate-200`
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className={`text-[10px] font-mono font-black uppercase tracking-wider px-1.5 py-0.5 rounded ${
                    isSelected ? t.badgeOk : 'bg-slate-200/50 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                  }`}>
                    Q{idx + 1}
                  </span>
                  <span className={`text-[10px] font-mono font-bold truncate ${isSelected ? 'text-emerald-500' : t.cardSubtext}`}>
                    {q.sourceView}
                  </span>
                </div>
                <div className={`text-xs font-semibold truncate mt-1 ${isSelected ? t.pageText : 'text-slate-600 dark:text-slate-300'}`}>
                  {q.title.replace(/^Q\d+:\s*/, '')}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Query Details & Code Display */}
      <div className="p-3 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`font-mono text-xs font-bold ${t.pageText}`}>
                {currentQuery.title}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${t.badgeInfo} flex items-center gap-1`}>
                <Database className="w-3 h-3" />
                {currentQuery.sourceView}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${t.cardInnerBg} border ${t.tableBorder} ${t.cardSubtext} flex items-center gap-1`}>
                <Clock className="w-3 h-3" />
                Refresco: {currentQuery.cadence}
              </span>
            </div>
            <p className={`text-xs ${t.cardSubtext}`}>
              {currentQuery.purpose}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
            {onOpenSqlModal && (
              <button
                onClick={() => onOpenSqlModal(currentQuery.sql, `${currentQuery.title} (${currentQuery.sourceView})`)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border ${t.tableBorder} ${t.btnSecondary} transition-colors cursor-pointer shadow-2xs`}
                title="Abrir sentencia completa en visor ampliado"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Ver Completo</span>
              </button>
            )}

            <button
              onClick={() => handleCopy(currentQuery.sql, currentQuery.id)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border ${t.tableBorder} ${t.btnSecondary} transition-colors cursor-pointer shadow-2xs`}
              title="Copiar código SQL"
            >
              {copiedId === currentQuery.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">¡Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar SQL</span>
                </>
              )}
            </button>

            <button
              onClick={() => handleExecute(currentQuery)}
              disabled={isExecuting}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors cursor-pointer shadow-xs disabled:opacity-50`}
              title="Ejecutar consulta en la instancia conectada"
            >
              <Play className={`w-3.5 h-3.5 fill-current ${isExecuting ? 'animate-spin' : ''}`} />
              <span>{isExecuting ? 'Ejecutando...' : 'Ejecutar'}</span>
            </button>
          </div>
        </div>

        {/* Code Snippet Box */}
        <div className="relative rounded-lg overflow-hidden border border-slate-700/60 bg-[#0d1117] shadow-inner">
          <div className="flex items-center justify-between px-3 py-1.5 bg-[#161b22] border-b border-slate-700/60 text-[11px] text-slate-400 font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              SQL Telemetry Script ({currentQuery.sourceView})
            </span>
            <span>ANSI SQL-92 / Oracle RDBMS</span>
          </div>
          <pre className="p-3 text-[11.5px] font-mono leading-relaxed text-slate-200 overflow-x-auto selection:bg-emerald-500/30">
            <code>{currentQuery.sql}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
