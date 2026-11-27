import React, { useState, useMemo } from 'react';
import { AppTheme, THEMES } from '../utils/themeConfig';
import { EngineType, UserRole } from '../types';
import { EngineLogo } from './EngineLogos';
import {
  MOCK_USER_HISTORICAL_EXECUTIONS,
  MOCK_ENGINE_HISTORICAL_CONNECTIONS,
  UserHistoricalExecution,
  EngineHistoricalConnection,
} from '../data/userTelemetryData';
import {
  X,
  Search,
  Filter,
  Download,
  Terminal,
  Activity,
  Server,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  Shield,
  Layers,
  Copy,
  Check,
  Calendar,
  Database,
  User,
  Zap,
} from 'lucide-react';

interface UserExecutionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: AppTheme;
  initialTarget?: {
    type: 'user' | 'engine';
    id: string;
    name: string;
    role?: UserRole;
    engine?: EngineType;
  };
}

export const UserExecutionHistoryModal: React.FC<UserExecutionHistoryModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  initialTarget,
}) => {
  const themeDef = THEMES[currentTheme] || THEMES.azul;
  const { colors } = themeDef;

  // Active Tab inside History: 'executions' (Sentencias SQL & Consultas) or 'connections' (Conexiones & Sesiones)
  const [activeTab, setActiveTab] = useState<'executions' | 'connections'>(
    initialTarget?.type === 'engine' ? 'connections' : 'executions'
  );

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [engineFilter, setEngineFilter] = useState<string>(initialTarget?.engine || 'ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [queryTypeFilter, setQueryTypeFilter] = useState<string>('ALL');
  const [selectedExecution, setSelectedExecution] = useState<UserHistoricalExecution | null>(null);
  const [copiedQueryId, setCopiedQueryId] = useState<string | null>(null);

  // Filtered Executions
  const filteredExecutions = useMemo(() => {
    return MOCK_USER_HISTORICAL_EXECUTIONS.filter((item) => {
      if (initialTarget?.type === 'user' && initialTarget.name && item.username !== initialTarget.name && item.userId !== initialTarget.id) {
        // match specific user if targeted
      }
      if (engineFilter !== 'ALL' && item.engine !== engineFilter) return false;
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (queryTypeFilter !== 'ALL' && item.queryType !== queryTypeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.sqlCommand.toLowerCase().includes(q) ||
          item.username.toLowerCase().includes(q) ||
          item.database.toLowerCase().includes(q) ||
          item.executionId.toLowerCase().includes(q) ||
          item.clientProgram.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [initialTarget, engineFilter, statusFilter, queryTypeFilter, searchQuery]);

  // Filtered Connections
  const filteredConnections = useMemo(() => {
    return MOCK_ENGINE_HISTORICAL_CONNECTIONS.filter((conn) => {
      if (initialTarget?.type === 'engine' && initialTarget.name && conn.engine !== initialTarget.name) {
        // match engine
      }
      if (engineFilter !== 'ALL' && conn.engine !== engineFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          conn.username.toLowerCase().includes(q) ||
          conn.clientMachine.toLowerCase().includes(q) ||
          conn.database.toLowerCase().includes(q) ||
          conn.connectionId.toLowerCase().includes(q) ||
          conn.clientProgram.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [initialTarget, engineFilter, searchQuery]);

  // Copy SQL snippet
  const handleCopySql = (sql: string, id: string) => {
    navigator.clipboard.writeText(sql);
    setCopiedQueryId(id);
    setTimeout(() => setCopiedQueryId(null), 2000);
  };

  // Export CSV
  const handleExportCsv = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    if (activeTab === 'executions') {
      csvContent += 'Execution ID,Timestamp,Username,Engine,Database,Query Type,Execution Time (ms),CPU Time (ms),Rows,Status,SQL Command\n';
      filteredExecutions.forEach((e) => {
        csvContent += `"${e.executionId}","${e.timestamp}","${e.username}","${e.engine}","${e.database}","${e.queryType}",${e.executionTimeMs},${e.cpuTimeMs},${e.rowsProcessed},"${e.status}","${e.sqlCommand.replace(/"/g, '""')}"\n`;
      });
    } else {
      csvContent += 'Connection ID,Engine,Database,Username,Role,Client Machine,Client IP,Connect Time,Disconnect Time,Duration,Transactions,Status\n';
      filteredConnections.forEach((c) => {
        csvContent += `"${c.connectionId}","${c.engine}","${c.database}","${c.username}","${c.role}","${c.clientMachine}","${c.clientIp}","${c.connectTime}","${c.disconnectTime}","${c.duration}",${c.totalTransactions},"${c.terminationStatus}"\n`;
      });
    }
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `jrem_historico_${activeTab}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <div
      id="user-execution-history-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs transition-opacity animate-in fade-in select-none"
    >
      <div
        id="user-execution-history-modal-container"
        className="w-full max-w-6xl max-h-[92vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        style={{
          backgroundColor: colors.superficie,
          borderColor: colors.borde,
          color: colors.texto,
        }}
      >
        {/* 1. Modal Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between flex-shrink-0"
          style={{ backgroundColor: colors.banner, borderColor: colors.borde }}
        >
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 rounded-xl border flex items-center justify-center shadow-xs"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.indicador,
              }}
            >
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-black tracking-tight" style={{ color: colors.texto }}>
                  HISTORIAL DETALLADO DE EJECUCIONES & CONEXIONES
                </h2>
                <span
                  className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full border font-mono"
                  style={{
                    backgroundColor: `${colors.indicador}18`,
                    borderColor: `${colors.indicador}40`,
                    color: colors.indicador,
                  }}
                >
                  {initialTarget?.type === 'engine'
                    ? `Motor: ${initialTarget.name}`
                    : `Usuario: ${initialTarget?.name || 'Todos'}`}
                </span>
              </div>
              <p className="text-[11px] font-medium opacity-75">
                Auditoría histórica de sentencias SQL ejecutadas, latencia, CPU, bloqueos y sesiones por motor
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer hover:opacity-90"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.texto,
              }}
              title="Exportar registros a CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg border transition-all cursor-pointer hover:opacity-80"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.texto,
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Tabs + Filter Toolbar */}
        <div
          className="px-5 py-3 border-b flex flex-col md:flex-row md:items-center md:justify-between gap-3 flex-shrink-0"
          style={{ backgroundColor: colors.fondo, borderColor: colors.borde }}
        >
          {/* Main Tab Switcher */}
          <div
            className="flex items-center p-1 rounded-xl border text-xs font-bold"
            style={{ backgroundColor: colors.banner, borderColor: colors.borde }}
          >
            <button
              onClick={() => setActiveTab('executions')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'executions' ? 'shadow-xs font-black' : 'opacity-70 hover:opacity-100'
              }`}
              style={{
                backgroundColor: activeTab === 'executions' ? colors.superficie : 'transparent',
                color: activeTab === 'executions' ? colors.indicador : colors.texto,
                border: activeTab === 'executions' ? `1px solid ${colors.borde}` : 'none',
              }}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Últimas Ejecuciones SQL ({filteredExecutions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('connections')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'connections' ? 'shadow-xs font-black' : 'opacity-70 hover:opacity-100'
              }`}
              style={{
                backgroundColor: activeTab === 'connections' ? colors.superficie : 'transparent',
                color: activeTab === 'connections' ? colors.indicador : colors.texto,
                border: activeTab === 'connections' ? `1px solid ${colors.borde}` : 'none',
              }}
            >
              <Server className="w-3.5 h-3.5" />
              <span>Conexiones por Motor ({filteredConnections.length})</span>
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar SQL, usuario, IP, SPID..."
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border focus:outline-none"
                style={{
                  backgroundColor: colors.superficie,
                  borderColor: colors.borde,
                  color: colors.texto,
                }}
              />
            </div>

            {/* Engine Select */}
            <select
              value={engineFilter}
              onChange={(e) => setEngineFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border font-bold focus:outline-none cursor-pointer"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.texto,
              }}
            >
              <option value="ALL">Todos los Motores</option>
              <option value="ORACLE">Oracle</option>
              <option value="SQL SERVER">SQL Server</option>
              <option value="POSTGRESQL">PostgreSQL</option>
              <option value="MYSQL">MySQL</option>
              <option value="MARIADB">MariaDB</option>
              <option value="MONGODB">MongoDB</option>
            </select>

            {/* Status Select */}
            {activeTab === 'executions' && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs px-2.5 py-1.5 rounded-lg border font-bold focus:outline-none cursor-pointer"
                style={{
                  backgroundColor: colors.superficie,
                  borderColor: colors.borde,
                  color: colors.texto,
                }}
              >
                <option value="ALL">Todos los Estados</option>
                <option value="SUCCESS">Exitoso (SUCCESS)</option>
                <option value="WARNING">Advertencia (WARNING)</option>
                <option value="ERROR">Error (ERROR)</option>
              </select>
            )}
          </div>
        </div>

        {/* 3. Table Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {activeTab === 'executions' ? (
            /* EXECUTIONS TABLE */
            <div className="space-y-3">
              {filteredExecutions.length === 0 ? (
                <div
                  className="p-8 text-center rounded-xl border opacity-70 space-y-2"
                  style={{ backgroundColor: colors.fondo, borderColor: colors.borde }}
                >
                  <AlertTriangle className="w-8 h-8 mx-auto text-amber-400" />
                  <p className="text-xs font-bold">No se encontraron ejecuciones con los filtros aplicados.</p>
                </div>
              ) : (
                filteredExecutions.map((exec) => {
                  const isSelected = selectedExecution?.executionId === exec.executionId;
                  return (
                    <div
                      key={exec.executionId}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isSelected ? 'ring-1' : 'hover:shadow-xs'
                      }`}
                      style={{
                        backgroundColor: colors.fondo,
                        borderColor: isSelected ? colors.indicador : colors.borde,
                      }}
                    >
                      {/* Top Header of the Execution Item */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <div
                            className="p-1 rounded border flex items-center justify-center"
                            style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
                          >
                            <EngineLogo engine={exec.engine} size="sm" showText={false} className="w-4 h-4" />
                          </div>

                          <span className="font-mono font-black" style={{ color: colors.indicador }}>
                            {exec.executionId}
                          </span>

                          <span className="font-bold opacity-80" style={{ color: colors.texto }}>
                            @{exec.username}
                          </span>

                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded border"
                            style={{
                              backgroundColor: colors.banner,
                              borderColor: colors.borde,
                              color: colors.texto,
                            }}
                          >
                            {exec.database}
                          </span>

                          <span
                            className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                              exec.queryType === 'SELECT'
                                ? 'bg-sky-500/15 border-sky-500/30 text-sky-400'
                                : exec.queryType === 'PL/SQL' || exec.queryType === 'DDL'
                                ? 'bg-purple-500/15 border-purple-500/30 text-purple-400'
                                : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                            }`}
                          >
                            {exec.queryType}
                          </span>
                        </div>

                        {/* Performance Metrics Pills */}
                        <div className="flex items-center gap-3 font-mono text-[11px]">
                          <div className="flex items-center gap-1" title="Tiempo total de ejecución">
                            <Clock className="w-3 h-3 opacity-60" />
                            <span
                              className={`font-bold ${
                                exec.executionTimeMs > 200
                                  ? 'text-amber-400 font-black'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {exec.executionTimeMs} ms
                            </span>
                          </div>

                          <div className="flex items-center gap-1 opacity-75" title="CPU time">
                            <Zap className="w-3 h-3 text-sky-400" />
                            <span>CPU: {exec.cpuTimeMs} ms</span>
                          </div>

                          <div className="flex items-center gap-1 opacity-75" title="Filas procesadas">
                            <span>Filas: {exec.rowsProcessed}</span>
                          </div>

                          <span
                            className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${
                              exec.status === 'SUCCESS'
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                            }`}
                          >
                            {exec.status}
                          </span>
                        </div>
                      </div>

                      {/* SQL Query Box */}
                      <div
                        className="p-2.5 rounded-lg border font-mono text-xs overflow-x-auto relative group"
                        style={{
                          backgroundColor: colors.superficie,
                          borderColor: colors.borde,
                          color: colors.texto,
                        }}
                      >
                        <pre className="whitespace-pre-wrap break-words leading-relaxed text-[11px]">
                          {exec.sqlCommand}
                        </pre>

                        <button
                          onClick={() => handleCopySql(exec.sqlCommand, exec.executionId)}
                          className="absolute right-2 top-2 p-1.5 rounded border opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-xs"
                          style={{
                            backgroundColor: colors.banner,
                            borderColor: colors.borde,
                            color: colors.indicador,
                          }}
                          title="Copiar SQL al portapapeles"
                        >
                          {copiedQueryId === exec.executionId ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {/* Error or Warning Message if any */}
                      {exec.errorMessage && (
                        <div className="mt-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-center gap-2">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>{exec.errorMessage}</span>
                        </div>
                      )}

                      {/* Execution Footer Metadata */}
                      <div
                        className="mt-2 pt-2 border-t flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono opacity-70"
                        style={{ borderColor: colors.borde }}
                      >
                        <span>Timestamp: {exec.timestamp}</span>
                        <span>Cliente: {exec.clientProgram} ({exec.clientIp})</span>
                        <span>Plan Hash: {exec.planHash}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            /* CONNECTIONS TABLE */
            <div className="space-y-3">
              {filteredConnections.length === 0 ? (
                <div
                  className="p-8 text-center rounded-xl border opacity-70 space-y-2"
                  style={{ backgroundColor: colors.fondo, borderColor: colors.borde }}
                >
                  <AlertTriangle className="w-8 h-8 mx-auto text-amber-400" />
                  <p className="text-xs font-bold">No se encontraron conexiones para este motor.</p>
                </div>
              ) : (
                filteredConnections.map((conn) => {
                  return (
                    <div
                      key={conn.connectionId}
                      className="p-3.5 rounded-xl border transition-all hover:shadow-xs"
                      style={{
                        backgroundColor: colors.fondo,
                        borderColor: colors.borde,
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <div
                            className="p-1 rounded border flex items-center justify-center"
                            style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
                          >
                            <EngineLogo engine={conn.engine} size="sm" showText={false} className="w-4 h-4" />
                          </div>
                          <span className="font-mono font-black" style={{ color: colors.indicador }}>
                            {conn.connectionId}
                          </span>
                          <span className="font-bold" style={{ color: colors.texto }}>
                            @{conn.username}
                          </span>
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded border"
                            style={{ backgroundColor: colors.banner, borderColor: colors.borde }}
                          >
                            {conn.database}
                          </span>
                        </div>

                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                            conn.terminationStatus === 'ACTIVE_NOW'
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 animate-pulse'
                              : 'bg-slate-500/15 border-slate-500/30 text-slate-400'
                          }`}
                        >
                          {conn.terminationStatus === 'ACTIVE_NOW' ? '🟢 Conexión Activa' : 'Desconectado'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono p-2.5 rounded-lg border" style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}>
                        <div>
                          <span className="block opacity-60 text-[10px]">Cliente Host</span>
                          <span className="font-bold">{conn.clientMachine}</span>
                        </div>
                        <div>
                          <span className="block opacity-60 text-[10px]">IP & App</span>
                          <span className="font-bold truncate block">{conn.clientProgram}</span>
                        </div>
                        <div>
                          <span className="block opacity-60 text-[10px]">Transacciones</span>
                          <span className="font-bold" style={{ color: colors.indicador }}>{conn.totalTransactions.toLocaleString()} TXs</span>
                        </div>
                        <div>
                          <span className="block opacity-60 text-[10px]">Duración</span>
                          <span className="font-bold">{conn.duration}</span>
                        </div>
                      </div>

                      <div className="mt-2 text-[10px] font-mono opacity-65 flex items-center justify-between">
                        <span>Conectado: {conn.connectTime}</span>
                        <span>I/O Transferido: {conn.ioVolumeMb} MB | Memoria: {conn.peakMemoryMb} MB</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* 4. Footer */}
        <div
          className="px-5 py-3 border-t flex items-center justify-between text-xs flex-shrink-0"
          style={{ backgroundColor: colors.banner, borderColor: colors.borde }}
        >
          <span className="opacity-75 flex items-center gap-1.5 text-[11px]">
            <CheckCircle2 className="w-3.5 h-3.5" style={{ color: colors.indicador }} />
            <span>Auditoría de sentencias y sesiones registrada en bóveda de seguridad JREM</span>
          </span>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer hover:opacity-90"
            style={{
              backgroundColor: colors.indicador,
              borderColor: colors.indicador,
              color: themeDef.isDark ? '#040b18' : '#ffffff',
            }}
          >
            Cerrar Ventana
          </button>
        </div>
      </div>
    </div>
  );
};
