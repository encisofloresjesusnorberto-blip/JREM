import React, { useState } from 'react';
import { SQL_QUERIES } from '../data/sqlQueries';
import { SqlQueryDef, Host } from '../types';
import { X, Copy, Check, Play, Database, Table, Code, Terminal, Sparkles } from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface SqlQueryModalProps {
  isOpen: boolean;
  onClose: () => void;
  hosts: Host[];
  onApplyFilterFromQuery?: (filteredHosts: Host[]) => void;
  currentTheme?: AppTheme;
}

export const SqlQueryModal: React.FC<SqlQueryModalProps> = ({
  isOpen,
  onClose,
  hosts,
  onApplyFilterFromQuery,
  currentTheme = 'verde',
}) => {
  const t = getThemeClasses(currentTheme);
  const [selectedQueryId, setSelectedQueryId] = useState<number>(1);
  const [copied, setCopied] = useState(false);
  const [paramInput, setParamInput] = useState('ORACLE');
  const [queryOutput, setQueryOutput] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  if (!isOpen) return null;

  const currentQuery = SQL_QUERIES.find((q) => q.id === selectedQueryId) || SQL_QUERIES[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentQuery.sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunSimulatedQuery = () => {
    setIsExecuting(true);
    setQueryOutput(null);

    setTimeout(() => {
      let outputText = '';
      const now = new Date().toLocaleTimeString();

      switch (currentQuery.id) {
        case 1: // Maestro
          outputText = `SQL*Plus: Release 19.0.0.0.0 - Production on Sat Aug 29 2026\nConnected to: Oracle Database 19c Enterprise Edition\nSQL> ALTER SESSION SET CONTAINER=P_BIPDB;\nSession altered.\n\n` +
            `IP              HOSTNAME                  DB                MOTOR      AMBIENTE    VERSION                   RAC   HA                  ESTATUS\n` +
            `----------------------------------------------------------------------------------------------------------------------------------------------\n` +
            hosts.map(h => `${h.ip.padEnd(16)}${h.hostname.padEnd(26)}${h.db.padEnd(18)}${h.motor.padEnd(11)}${h.ambiente.padEnd(12)}${h.version.padEnd(26)}${h.rac.padEnd(6)}${h.ha.padEnd(20)}${h.status}`).join('\n') +
            `\n\n${hosts.length} rows selected.`;
          break;

        case 2: // IP
          const ipVal = paramInput || '10.100.8.93';
          const filteredByIp = hosts.filter(h => (h.ip && h.ip.includes(ipVal)) || (h.ip_servidor && h.ip_servidor.includes(ipVal)));
          outputText = `SQL> SELECT ... WHERE s.ip_acceso = '${ipVal}'\n\n` +
            `IP              HOSTNAME                  DB                MOTOR      AMBIENTE    VERSION        RAC    HA\n` +
            `------------------------------------------------------------------------------------------------------------------\n` +
            filteredByIp.map(h => `${(h.ip || '').padEnd(16)}${(h.hostname || '').padEnd(26)}${(h.db || '').padEnd(18)}${(h.motor || '').padEnd(11)}${(h.ambiente || '').padEnd(12)}${(h.version || '').padEnd(15)}${(h.rac || '').padEnd(7)}${h.ha || ''}`).join('\n') +
            `\n\n${filteredByIp.length} rows selected.`;
          break;

        case 3: // DB
          const dbVal = paramInput || 'PROD';
          const filteredByDb = hosts.filter(h => h.db && h.db.toUpperCase().includes(dbVal.toUpperCase()));
          outputText = `SQL> SELECT ... WHERE UPPER(b.db) LIKE '%${dbVal.toUpperCase()}%'\n\n` +
            `DB                IP              HOSTNAME                  MOTOR      AMBIENTE    ESTATUS\n` +
            `-------------------------------------------------------------------------------------------------\n` +
            filteredByDb.map(h => `${(h.db || '').padEnd(18)}${(h.ip || '').padEnd(16)}${(h.hostname || '').padEnd(26)}${(h.motor || '').padEnd(11)}${(h.ambiente || '').padEnd(12)}${h.status || ''}`).join('\n') +
            `\n\n${filteredByDb.length} rows selected.`;
          break;

        case 4: // Motor
          const motorVal = paramInput || 'ORACLE';
          const filteredByMotor = hosts.filter(h => h.motor && h.motor.toUpperCase() === motorVal.toUpperCase());
          outputText = `SQL> SELECT ... WHERE UPPER(m.nombre) = '${motorVal.toUpperCase()}'\n\n` +
            `IP              HOSTNAME                  DB                MOTOR      AMBIENTE    HA\n` +
            `---------------------------------------------------------------------------------------------------\n` +
            filteredByMotor.map(h => `${(h.ip || '').padEnd(16)}${(h.hostname || '').padEnd(26)}${(h.db || '').padEnd(18)}${(h.motor || '').padEnd(11)}${(h.ambiente || '').padEnd(12)}${h.ha || ''}`).join('\n') +
            `\n\n${filteredByMotor.length} rows selected.`;
          break;

        case 5: // Ambiente
          const ambVal = paramInput || 'PROD';
          const filteredByAmb = hosts.filter(h => h.ambiente && h.ambiente.toUpperCase() === ambVal.toUpperCase());
          outputText = `SQL> SELECT ... WHERE UPPER(a.nombre) = '${ambVal.toUpperCase()}'\n\n` +
            `IP              HOSTNAME                  DB                MOTOR      AMBIENTE    ESTATUS\n` +
            `---------------------------------------------------------------------------------------------------\n` +
            filteredByAmb.map(h => `${(h.ip || '').padEnd(16)}${(h.hostname || '').padEnd(26)}${(h.db || '').padEnd(18)}${(h.motor || '').padEnd(11)}${(h.ambiente || '').padEnd(12)}${h.status || ''}`).join('\n') +
            `\n\n${filteredByAmb.length} rows selected.`;
          break;

        case 6: // RAC
          const filteredRac = hosts.filter(h => h.rac && ['SI', 'SÍ', 'YES', 'RAC'].includes(h.rac.toUpperCase().trim()));
          outputText = `SQL> SELECT ... WHERE UPPER(TRIM(b.rac)) IN ('SI','SÍ','YES','Y','RAC')\n\n` +
            `IP              HOSTNAME                  DB                MOTOR      AMBIENTE    RAC   HA\n` +
            `-----------------------------------------------------------------------------------------------------\n` +
            filteredRac.map(h => `${(h.ip || '').padEnd(16)}${(h.hostname || '').padEnd(26)}${(h.db || '').padEnd(18)}${(h.motor || '').padEnd(11)}${(h.ambiente || '').padEnd(12)}${(h.rac || '').padEnd(6)}${h.ha || ''}`).join('\n') +
            `\n\n${filteredRac.length} bases de datos en clúster RAC.`;
          break;

        case 7: // HA
          const filteredHa = hosts.filter(h => h.ha && !['NO', 'N/A', 'NA', 'NINGUNA', 'STANDALONE'].includes(h.ha.toUpperCase().trim()));
          outputText = `SQL> SELECT ... WHERE b.alta_disponibilidad IS NOT NULL AND ...\n\n` +
            `IP              HOSTNAME                  DB                MOTOR      ALTA DISPONIBILIDAD\n` +
            `----------------------------------------------------------------------------------------------------\n` +
            filteredHa.map(h => `${h.ip.padEnd(16)}${h.hostname.padEnd(26)}${h.db.padEnd(18)}${h.motor.padEnd(11)}${h.ha}`).join('\n') +
            `\n\n${filteredHa.length} bases de datos con esquemas de Alta Disponibilidad / Data Guard.`;
          break;

        case 8: // Universal
          outputText = `SQL> WITH parametros AS (SELECT 'ORACLE' as motor, 'PROD' as ambiente, 'SI' as rac FROM dual) ...\n\n` +
            `IP              HOSTNAME                  DB                MOTOR      AMBIENTE    RAC   HA\n` +
            `-----------------------------------------------------------------------------------------------------\n` +
            hosts.filter(h => h.motor === 'ORACLE' && h.ambiente === 'PROD' && h.rac === 'SI')
              .map(h => `${h.ip.padEnd(16)}${h.hostname.padEnd(26)}${h.db.padEnd(18)}${h.motor.padEnd(11)}${h.ambiente.padEnd(12)}${h.rac.padEnd(6)}${h.ha}`)
              .join('\n') +
            `\n\nFiltro Universal ejecutado con éxito.`;
          break;

        case 9: // Count Motor
          const motorCounts: Record<string, number> = {};
          hosts.forEach(h => {
            motorCounts[h.motor] = (motorCounts[h.motor] || 0) + 1;
          });
          outputText = `SQL> SELECT m.nombre AS motor, COUNT(DISTINCT b.id_db) AS total_bds ...\n\n` +
            `MOTOR                TOTAL_BDS\n` +
            `------------------------------\n` +
            Object.entries(motorCounts).sort((a, b) => b[1] - a[1]).map(([m, c]) => `${m.padEnd(21)}${c}`).join('\n');
          break;

        case 10: // Count Ambiente
          const ambCounts: Record<string, number> = {};
          hosts.forEach(h => {
            ambCounts[h.ambiente] = (ambCounts[h.ambiente] || 0) + 1;
          });
          outputText = `SQL> SELECT a.nombre AS ambiente, COUNT(DISTINCT b.id_db) AS total_bds ...\n\n` +
            `AMBIENTE             TOTAL_BDS\n` +
            `------------------------------\n` +
            Object.entries(ambCounts).sort((a, b) => b[1] - a[1]).map(([a, c]) => `${a.padEnd(21)}${c}`).join('\n');
          break;

        case 11: // Motor + Ambiente
          const matrix: Record<string, number> = {};
          hosts.forEach(h => {
            const key = `${h.ambiente.padEnd(15)}${h.motor.padEnd(15)}`;
            matrix[key] = (matrix[key] || 0) + 1;
          });
          outputText = `SQL> SELECT a.nombre AS ambiente, m.nombre AS motor, COUNT(DISTINCT b.id_db) AS total_bds ...\n\n` +
            `AMBIENTE       MOTOR          TOTAL_BDS\n` +
            `-----------------------------------------\n` +
            Object.entries(matrix).sort().map(([k, c]) => `${k}${c}`).join('\n');
          break;

        case 12: // Servidores Reales
          const realStats: Record<string, { bds: Set<string>; servs: Set<string>; ips: Set<string> }> = {};
          hosts.forEach(h => {
            const key = `${h.ambiente.padEnd(15)}${h.motor.padEnd(15)}`;
            if (!realStats[key]) {
              realStats[key] = { bds: new Set(), servs: new Set(), ips: new Set() };
            }
            realStats[key].bds.add(h.db);
            realStats[key].servs.add(h.hostname);
            realStats[key].ips.add(h.ip);
          });
          outputText = `SQL> SELECT a.nombre AS ambiente, m.nombre AS motor, COUNT(DISTINCT b.id_db) AS bds, COUNT(DISTINCT s.id_servidor) AS servidores, COUNT(DISTINCT s.ip_acceso) AS ips_unicas ...\n\n` +
            `AMBIENTE       MOTOR          BDS   SERVIDORES   IPS_UNICAS\n` +
            `------------------------------------------------------------\n` +
            Object.entries(realStats).map(([k, v]) => `${k}${String(v.bds.size).padEnd(6)}${String(v.servs.size).padEnd(13)}${v.ips.size}`).join('\n');
          break;

        default:
          outputText = `Consulta ejecutada exitosamente. Total registros: ${hosts.length}`;
      }

      setIsExecuting(false);
      setQueryOutput(outputText);
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className={`${t.pageBg} border ${t.tableBorder} rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150`}>
        {/* Banner Header */}
        <div className={`${t.subnavBg} ${t.pageText} px-5 py-3 flex items-center justify-between border-b ${t.tableBorder} flex-shrink-0`}>
          <div className="flex items-center space-x-3">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`font-bold text-sm ${t.isDark ? 'text-white' : 'text-[#002244]'} flex items-center gap-2`}>
                <span>Catálogo de Consultas SQL (INVENTARIODB · P_BIPDB)</span>
                <span className={`text-[10px] px-2 py-0.5 rounded ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder} font-mono`}>
                  12 Consultas
                </span>
              </h2>
              <p className={`text-[11px] ${t.cardSubtext}`}>
                Selecciona y ejecuta los SELECTs maestros para filtrar motores, ambientes y alta disponibilidad
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-current opacity-70 hover:opacity-100 hover:bg-black/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Split View */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left Query Selector List */}
          <div className={`w-full md:w-80 ${t.pageBg} border-r ${t.tableBorder} flex flex-col overflow-y-auto p-2 space-y-1 scrollbar-thin flex-shrink-0`}>
            <div className={`text-[10px] font-bold ${t.cardMetric} uppercase px-2 py-1 tracking-wider`}>
              CONSULTAS DISPONIBLES
            </div>

            {SQL_QUERIES.map((q) => {
              const isSelected = selectedQueryId === q.id;
              return (
                <button
                  key={q.id}
                  onClick={() => {
                    setSelectedQueryId(q.id);
                    setQueryOutput(null);
                    if (q.filterParam) setParamInput(q.filterParam);
                  }}
                  className={`w-full text-left p-2 rounded-lg text-xs transition-all flex flex-col cursor-pointer ${
                    isSelected
                      ? `${t.btnPrimary} text-white shadow-xs font-semibold`
                      : `${t.pageText} hover:${t.cardInnerBg} ${t.cardBg} border ${t.tableBorder}`
                  }`}
                >
                  <div className="font-bold truncate">{q.title}</div>
                  <div
                    className={`text-[10px] truncate ${
                      isSelected ? 'text-white/80' : t.cardSubtext
                    }`}
                  >
                    {q.category}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Editor & Console Runner */}
          <div className={`flex-1 flex flex-col ${t.cardBg} overflow-hidden p-4 space-y-3`}>
            {/* Query Info & Actions */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className={`font-bold text-sm ${t.pageText}`}>
                  {currentQuery.title}
                </h3>
                <p className={`text-xs ${t.cardSubtext} mt-0.5`}>
                  {currentQuery.description}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCopy}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder} hover:opacity-80 transition-colors cursor-pointer`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500">Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar SQL</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleRunSimulatedQuery}
                  disabled={isExecuting}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-bold ${t.btnPrimary} text-white shadow-xs transition-all cursor-pointer`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{isExecuting ? 'Ejecutando...' : 'Ejecutar Query'}</span>
                </button>
              </div>
            </div>

            {/* Optional Parameter input */}
            {[2, 3, 4, 5].includes(currentQuery.id) && (
              <div className={`flex items-center gap-2 ${t.cardInnerBg} p-2 rounded border ${t.tableBorder} text-xs`}>
                <span className={`font-bold ${t.cardMetric}`}>Parámetro de búsqueda:</span>
                <input
                  type="text"
                  value={paramInput}
                  onChange={(e) => setParamInput(e.target.value)}
                  placeholder="Valor del filtro..."
                  className={`${t.cardBg} border ${t.tableBorder} rounded px-2 py-1 text-xs ${t.pageText} font-mono focus:outline-none`}
                />
              </div>
            )}

            {/* SQL Code Block */}
            <div className="bg-[#0a2016] text-[#a0f0d0] rounded-lg p-3 font-mono text-[11px] overflow-auto max-h-48 border border-[#2e5c3a] shadow-inner scrollbar-thin">
              <pre className="whitespace-pre">{currentQuery.sql}</pre>
            </div>

            {/* Simulated SQL*Plus Output */}
            <div className="flex-1 flex flex-col min-h-0">
              <div className={`text-[10px] font-bold ${t.cardMetric} uppercase tracking-wider mb-1 flex items-center gap-1.5`}>
                <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                <span>RESULTADO DE EJECUCIÓN (SQL*Plus Output)</span>
              </div>

              <div className="flex-1 bg-[#122a1e] text-[#e6f4ea] rounded-lg p-3 font-mono text-[11px] overflow-auto border border-[#2e5c3a] shadow-inner scrollbar-thin">
                {queryOutput ? (
                  <pre className="whitespace-pre text-[#c5efd4]">{queryOutput}</pre>
                ) : (
                  <div className="text-gray-400 italic text-xs py-4 text-center">
                    Presiona "Ejecutar Query" para simular la consulta en el catálogo INVENTARIODB.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={`${t.cardInnerBg} border-t ${t.tableBorder} px-5 py-2.5 flex items-center justify-between text-xs ${t.cardSubtext}`}>
          <span className="font-mono">
            Host: 10.100.8.93 | Contenedor: P_BIPDB | Schema: INVENTARIODB
          </span>
          <button
            onClick={onClose}
            className={`px-4 py-1 rounded ${t.cardBg} hover:opacity-80 border ${t.tableBorder} font-semibold ${t.pageText} transition-colors cursor-pointer`}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
