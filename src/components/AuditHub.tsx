import React, { useState, useMemo } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Filter, 
  Download, 
  FileText, 
  RefreshCw, 
  Lock, 
  UserCheck, 
  Key, 
  Database, 
  Eye, 
  X, 
  Clock, 
  Calendar, 
  Sliders, 
  Check, 
  Terminal,
  Activity
} from 'lucide-react';
import { EngineType, Host } from '../types';
import { EngineLogo } from './EngineLogos';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

export interface AuditEvent {
  id: string;
  timestamp: string;
  user: string;
  clientIp: string;
  eventType: 'DDL_ALTER' | 'FAILED_LOGIN' | 'PRIVILEGE_GRANT' | 'DIRECT_DML' | 'PASSWORD_RESET' | 'POLICY_CHANGE';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'INFO';
  targetObject: string;
  sqlStatement: string;
  status: 'SUCCESS' | 'DENIED' | 'FLAGGED';
  instance: string;
}

const SAMPLE_AUDIT_EVENTS: AuditEvent[] = [
  {
    id: 'AUD-9021',
    timestamp: '2026-08-30 19:12:44',
    user: 'sys as sysdba',
    clientIp: '10.100.8.44',
    eventType: 'PRIVILEGE_GRANT',
    severity: 'CRITICAL',
    targetObject: 'DBA_ROLES.DBA',
    sqlStatement: 'GRANT DBA, ALTER SYSTEM TO jsmith_dev WITH ADMIN OPTION;',
    status: 'FLAGGED',
    instance: 'P_BIPDB',
  },
  {
    id: 'AUD-9020',
    timestamp: '2026-08-30 19:10:15',
    user: 'unknown_root',
    clientIp: '192.168.1.105',
    eventType: 'FAILED_LOGIN',
    severity: 'HIGH',
    targetObject: 'AUTHENTICATION_GATEWAY',
    sqlStatement: 'CONNECT system/invalid_hash@10.100.8.93:1521 (Attempt #4)',
    status: 'DENIED',
    instance: 'INVENTARIODB',
  },
  {
    id: 'AUD-9019',
    timestamp: '2026-08-30 18:55:02',
    user: 'dba_admin',
    clientIp: '10.100.8.22',
    eventType: 'DDL_ALTER',
    severity: 'MEDIUM',
    targetObject: 'FACTURACION.CLIENTES',
    sqlStatement: 'ALTER TABLE FACTURACION.CLIENTES ADD (SCORE_CREDITO NUMBER(4));',
    status: 'SUCCESS',
    instance: 'P_BIPDB',
  },
  {
    id: 'AUD-9018',
    timestamp: '2026-08-30 18:42:19',
    user: 'app_billing_srv',
    clientIp: '10.100.8.93',
    eventType: 'DIRECT_DML',
    severity: 'INFO',
    targetObject: 'FACTURACION.FACTURAS',
    sqlStatement: 'UPDATE FACTURACION.FACTURAS SET ESTADO_PAGO = \'PAGADO\' WHERE ID_FACTURA = 382910;',
    status: 'SUCCESS',
    instance: 'P_BIPDB',
  },
  {
    id: 'AUD-9017',
    timestamp: '2026-08-30 18:30:00',
    user: 'security_auditor',
    clientIp: '10.100.8.12',
    eventType: 'POLICY_CHANGE',
    severity: 'HIGH',
    targetObject: 'UNIFIED_AUDIT_TRAIL',
    sqlStatement: 'AUDIT POLICY ORA_SECURECONFIG BY ACCESS;',
    status: 'SUCCESS',
    instance: 'P_BIPDB',
  },
  {
    id: 'AUD-9016',
    timestamp: '2026-08-30 18:15:33',
    user: 'operator_maint',
    clientIp: '10.100.8.88',
    eventType: 'PASSWORD_RESET',
    severity: 'HIGH',
    targetObject: 'SYS.USER$',
    sqlStatement: 'ALTER USER svc_exporter IDENTIFIED BY VALUES \'S:2C8B...\' REPLACE;',
    status: 'SUCCESS',
    instance: 'QA_BIPDB',
  },
  {
    id: 'AUD-9015',
    timestamp: '2026-08-30 17:40:11',
    user: 'unknown_scanner',
    clientIp: '172.16.4.99',
    eventType: 'FAILED_LOGIN',
    severity: 'HIGH',
    targetObject: 'POSTGRES_AUTH',
    sqlStatement: 'FATAL: password authentication failed for user "postgres"',
    status: 'DENIED',
    instance: 'PG_PROD_01',
  },
];

interface AuditHubProps {
  isOpen: boolean;
  onClose: () => void;
  engine?: EngineType;
  host?: Host | null;
  currentTheme?: AppTheme;
}

export const AuditHub: React.FC<AuditHubProps> = ({
  isOpen,
  onClose,
  engine = 'ORACLE',
  host,
  currentTheme = 'verde',
}) => {
  const t = getThemeClasses(currentTheme);
  const [events, setEvents] = useState<AuditEvent[]>(SAMPLE_AUDIT_EVENTS);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'events' | 'policies' | 'compliance'>('events');
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(SAMPLE_AUDIT_EVENTS[0]);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [exportedToast, setExportedToast] = useState<boolean>(false);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (selectedSeverity !== 'ALL' && ev.severity !== selectedSeverity) return false;
      if (selectedType !== 'ALL' && ev.eventType !== selectedType) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchUser = (ev.user || '').toLowerCase().includes(q);
        const matchSql = (ev.sqlStatement || '').toLowerCase().includes(q);
        const matchObj = (ev.targetObject || '').toLowerCase().includes(q);
        const matchIp = (ev.clientIp || '').toLowerCase().includes(q);
        return matchUser || matchSql || matchObj || matchIp;
      }
      return true;
    });
  }, [events, selectedSeverity, selectedType, searchQuery]);

  const stats = useMemo(() => {
    const total = events.length;
    const critical = events.filter((e) => e.severity === 'CRITICAL').length;
    const failedLogins = events.filter((e) => e.eventType === 'FAILED_LOGIN').length;
    const ddlChanges = events.filter((e) => e.eventType === 'DDL_ALTER').length;
    return { total, critical, failedLogins, ddlChanges };
  }, [events]);

  if (!isOpen) return null;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  const handleExportCsv = () => {
    const header = 'ID,TIMESTAMP,USER,CLIENT_IP,EVENT_TYPE,SEVERITY,TARGET_OBJECT,STATUS,SQL_STATEMENT\n';
    const rows = filteredEvents
      .map((e) =>
        [
          e.id,
          `"${e.timestamp}"`,
          `"${e.user}"`,
          `"${e.clientIp}"`,
          `"${e.eventType}"`,
          `"${e.severity}"`,
          `"${e.targetObject}"`,
          `"${e.status}"`,
          `"${(e.sqlStatement || '').replace(/"/g, '""')}"`,
        ].join(',')
      )
      .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `auditoria_db_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportedToast(true);
    setTimeout(() => setExportedToast(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 select-none animate-in fade-in duration-150">
      <div className={`${t.pageBg} border ${t.tableBorder} rounded-xl shadow-2xl w-full max-w-7xl h-[92vh] max-h-[860px] flex flex-col overflow-hidden`}>
        {/* Banner Header */}
        <div className={`${t.subnavBg} ${t.pageText} px-5 py-3 flex items-center justify-between border-b ${t.tableBorder} flex-shrink-0`}>
          <div className="flex items-center gap-3">
            <div className={`pr-3 border-r ${t.tableBorder} flex items-center shrink-0`}>
              <EngineLogo engine={host?.motor || 'ORACLE'} size="md" showText={false} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`font-bold text-sm ${t.isDark ? 'text-white' : 'text-[#002244]'}`}>
                  Consola de Auditoría, Seguridad & Cumplimiento (SOX / PCI-DSS)
                </h2>
                <span className={`text-[10px] ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder} px-2 py-0.5 rounded font-mono font-bold`}>
                  {host ? `${host.db} (${host.motor})` : 'UNIFIED AUDIT TRAIL'}
                </span>
              </div>
              <p className={`text-[11px] ${t.cardSubtext}`}>
                Trazabilidad integral de accesos privilegiados, modificaciones DDL y alertas de intrusión
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              className={`p-1.5 rounded ${t.cardBg} hover:opacity-80 ${t.pageText} border ${t.tableBorder} transition-colors cursor-pointer`}
              title="Refrescar eventos de auditoría"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded text-current opacity-70 hover:opacity-100 hover:bg-black/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className={`${t.cardInnerBg} border-b ${t.tableBorder} px-4 py-2.5 grid grid-cols-2 sm:grid-cols-4 gap-3 flex-shrink-0`}>
          <div className={`${t.cardBg} p-2.5 rounded-lg border ${t.tableBorder} flex items-center justify-between shadow-xs`}>
            <div>
              <span className={`text-[10px] font-bold ${t.cardSubtext} uppercase block`}>Total Eventos Hoy</span>
              <span className={`text-lg font-bold ${t.cardMetric}`}>{stats.total}</span>
            </div>
            <Activity className="w-5 h-5 text-emerald-500" />
          </div>

          <div className={`${t.cardBg} p-2.5 rounded-lg border ${t.tableBorder} flex items-center justify-between shadow-xs`}>
            <div>
              <span className="text-[10px] font-bold text-red-500 uppercase block">Alertas Críticas</span>
              <span className="text-lg font-bold text-red-500">{stats.critical}</span>
            </div>
            <ShieldAlert className="w-5 h-5 text-red-500" />
          </div>

          <div className={`${t.cardBg} p-2.5 rounded-lg border ${t.tableBorder} flex items-center justify-between shadow-xs`}>
            <div>
              <span className="text-[10px] font-bold text-amber-500 uppercase block">Logins Fallidos</span>
              <span className="text-lg font-bold text-amber-500">{stats.failedLogins}</span>
            </div>
            <Lock className="w-5 h-5 text-amber-500" />
          </div>

          <div className={`${t.cardBg} p-2.5 rounded-lg border ${t.tableBorder} flex items-center justify-between shadow-xs`}>
            <div>
              <span className="text-[10px] font-bold text-sky-500 uppercase block">Alteraciones DDL</span>
              <span className="text-lg font-bold text-sky-500">{stats.ddlChanges}</span>
            </div>
            <Terminal className="w-5 h-5 text-sky-500" />
          </div>
        </div>

        {/* Tab & Filter Bar */}
        <div className={`${t.pageBg} border-b ${t.tableBorder} px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs flex-shrink-0`}>
          <div className={`flex items-center gap-1 ${t.cardBg} p-1 rounded-lg border ${t.tableBorder}`}>
            <button
              onClick={() => setActiveTab('events')}
              className={`px-3 py-1 rounded font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'events'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardSubtext} hover:${t.cardInnerBg}`
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Bitácora de Eventos ({filteredEvents.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('policies')}
              className={`px-3 py-1 rounded font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'policies'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardSubtext} hover:${t.cardInnerBg}`
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Políticas de Auditoría</span>
            </button>

            <button
              onClick={() => setActiveTab('compliance')}
              className={`px-3 py-1 rounded font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'compliance'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardSubtext} hover:${t.cardInnerBg}`
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Reporte de Cumplimiento (PCI/SOX)</span>
            </button>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className={`flex items-center gap-1 ${t.cardBg} border ${t.tableBorder} px-2 py-1 rounded`}>
              <span className={`text-[10px] font-bold ${t.cardMetric}`}>Severidad:</span>
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className={`bg-transparent text-xs font-bold ${t.pageText} focus:outline-none cursor-pointer`}
              >
                <option value="ALL">Todas</option>
                <option value="CRITICAL">Crítica</option>
                <option value="HIGH">Alta</option>
                <option value="MEDIUM">Media</option>
                <option value="INFO">Info</option>
              </select>
            </div>

            <div className={`flex items-center gap-1 ${t.cardBg} border ${t.tableBorder} px-2 py-1 rounded`}>
              <span className={`text-[10px] font-bold ${t.cardMetric}`}>Tipo Evento:</span>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className={`bg-transparent text-xs font-bold ${t.pageText} focus:outline-none cursor-pointer`}
              >
                <option value="ALL">Todos los tipos</option>
                <option value="PRIVILEGE_GRANT">Privilegios DBA</option>
                <option value="FAILED_LOGIN">Logins Fallidos</option>
                <option value="DDL_ALTER">Cambios DDL</option>
                <option value="DIRECT_DML">DML Directo</option>
                <option value="PASSWORD_RESET">Reset Contraseña</option>
              </select>
            </div>

            <div className="relative">
              <Search className={`w-3.5 h-3.5 ${t.cardSubtext} absolute left-2.5 top-1/2 -translate-y-1/2`} />
              <input
                type="text"
                placeholder="Filtrar por SQL, IP o usuario..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`${t.cardBg} border ${t.tableBorder} rounded pl-8 pr-3 py-1 text-xs ${t.pageText} w-48 focus:outline-none`}
              />
            </div>

            <button
              onClick={handleExportCsv}
              className={`px-2.5 py-1 ${t.btnPrimary} text-white font-bold rounded flex items-center gap-1 cursor-pointer transition-all shadow-xs`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden min-h-0">
          {/* TAB 1: AUDIT EVENTS LIST & INSPECTOR */}
          {activeTab === 'events' && (
            <div className={`flex-1 flex flex-col md:flex-row overflow-hidden min-h-0 ${t.cardBg}`}>
              {/* Event Table */}
              <div className={`flex-1 overflow-auto border-r ${t.tableBorder}`}>
                <table className="w-full border-collapse text-xs">
                  <thead className={`sticky top-0 ${t.subnavBg} border-b ${t.tableBorder} ${t.pageText} text-left z-10`}>
                    <tr>
                      <th className="p-2.5">ID</th>
                      <th className="p-2.5">Fecha / Hora</th>
                      <th className="p-2.5">Usuario</th>
                      <th className="p-2.5">IP Origen</th>
                      <th className="p-2.5">Tipo Evento</th>
                      <th className="p-2.5">Objeto</th>
                      <th className="p-2.5">Severidad</th>
                      <th className="p-2.5">Estado</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.tableBorder}`}>
                    {filteredEvents.map((ev) => {
                      const isSelected = selectedEvent?.id === ev.id;
                      return (
                        <tr
                          key={ev.id}
                          onClick={() => setSelectedEvent(ev)}
                          className={`hover:${t.cardInnerBg} cursor-pointer transition-colors ${
                            isSelected ? `${t.cardInnerBg} font-semibold` : ''
                          }`}
                        >
                          <td className={`p-2.5 font-mono ${t.cardSubtext}`}>{ev.id}</td>
                          <td className={`p-2.5 font-mono whitespace-nowrap ${t.pageText}`}>{ev.timestamp}</td>
                          <td className={`p-2.5 font-bold ${t.cardMetric}`}>{ev.user}</td>
                          <td className={`p-2.5 font-mono ${t.cardSubtext}`}>{ev.clientIp}</td>
                          <td className="p-2.5">
                            <span className={`${t.cardBg} ${t.pageText} border ${t.tableBorder} px-1.5 py-0.5 rounded font-mono text-[10px]`}>
                              {ev.eventType}
                            </span>
                          </td>
                          <td className="p-2.5 font-mono text-xs">{ev.targetObject}</td>
                          <td className="p-2.5">
                            <span
                              className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                ev.severity === 'CRITICAL'
                                  ? 'bg-red-500/10 text-red-500 border border-red-500/30'
                                  : ev.severity === 'HIGH'
                                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30'
                                  : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/30'
                              }`}
                            >
                              {ev.severity}
                            </span>
                          </td>
                          <td className="p-2.5 font-bold text-[10px]">
                            {ev.status === 'SUCCESS' && <span className="text-emerald-500">ÉXITO</span>}
                            {ev.status === 'DENIED' && <span className="text-red-500">DENEGADO</span>}
                            {ev.status === 'FLAGGED' && <span className="text-amber-500">ALERTA</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Right Event Inspector Panel */}
              {selectedEvent && (
                <div className={`w-full md:w-96 ${t.pageBg} border-l ${t.tableBorder} flex flex-col overflow-hidden select-none flex-shrink-0`}>
                  <div className={`${t.cardInnerBg} border-b ${t.tableBorder} px-4 py-2.5 flex items-center justify-between flex-shrink-0`}>
                    <div>
                      <span className={`text-[10px] font-bold ${t.cardMetric} uppercase tracking-wider block`}>
                        DETALLE DEL EVENTO DE AUDITORÍA
                      </span>
                      <span className={`font-bold text-xs font-mono ${t.pageText}`}>
                        {selectedEvent.id} ({selectedEvent.instance})
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        selectedEvent.severity === 'CRITICAL'
                          ? 'bg-red-500 text-white'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      {selectedEvent.severity}
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {/* Metadata Summary */}
                    <div className={`${t.cardBg} p-3 rounded-lg border ${t.tableBorder} space-y-2 text-xs`}>
                      <div className="flex justify-between">
                        <span className={t.cardSubtext}>Timestamp:</span>
                        <strong className={`font-mono ${t.pageText}`}>{selectedEvent.timestamp}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className={t.cardSubtext}>Usuario Principal:</span>
                        <strong className={`${t.cardMetric} font-mono`}>{selectedEvent.user}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className={t.cardSubtext}>IP Origen:</span>
                        <strong className={`font-mono ${t.pageText}`}>{selectedEvent.clientIp}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className={t.cardSubtext}>Objeto Afectado:</span>
                        <strong className={`font-mono ${t.cardMetric}`}>{selectedEvent.targetObject}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className={t.cardSubtext}>Estado de Ejecución:</span>
                        <strong className="font-mono">{selectedEvent.status}</strong>
                      </div>
                    </div>

                    {/* SQL Statement Box */}
                    <div>
                      <label className={`block text-xs font-bold ${t.cardMetric} mb-1 flex items-center gap-1`}>
                        <Terminal className="w-3.5 h-3.5" />
                        Sentencia SQL / Comando Registrado:
                      </label>
                      <div className="bg-[#0f241a] p-3 rounded-lg border border-[#2e5c3a] font-mono text-xs text-[#a0f0d0] leading-relaxed break-all">
                        {selectedEvent.sqlStatement}
                      </div>
                    </div>

                    {/* Security Action Recommendation */}
                    <div className={`${t.cardInnerBg} border ${t.tableBorder} p-3 rounded-lg space-y-1 text-xs ${t.pageText}`}>
                      <span className={`font-bold block flex items-center gap-1 ${t.cardMetric}`}>
                        <ShieldAlert className="w-3.5 h-3.5" /> Recomendación de Seguridad
                      </span>
                      <p className={`text-[11px] leading-relaxed ${t.cardSubtext}`}>
                        Si este cambio de privilegios no fue solicitado mediante un ticket de cambio (RFC), revoque el permiso inmediatamente y rote las credenciales de administración.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: AUDIT POLICIES */}
          {activeTab === 'policies' && (
            <div className={`flex-1 overflow-auto p-5 ${t.cardBg} space-y-4`}>
              <div className={`flex items-center justify-between border-b ${t.tableBorder} pb-3`}>
                <div>
                  <h3 className={`font-bold text-sm ${t.pageText}`}>Políticas de Auditoría Unificada Activas</h3>
                  <p className={`text-xs ${t.cardSubtext}`}>
                    Configuración de políticas del motor para trazabilidad de comandos DDL, DML y accesos
                  </p>
                </div>
                <span className={`text-xs ${t.cardInnerBg} ${t.cardMetric} font-bold px-3 py-1 rounded border ${t.tableBorder}`}>
                  MOTOR: {engine}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`${t.pageBg} p-4 rounded-lg border ${t.tableBorder} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-bold text-xs ${t.cardMetric}`}>ORA_SECURECONFIG</span>
                    <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 px-2 py-0.5 rounded font-bold text-[10px]">ACTIVA</span>
                  </div>
                  <p className={`text-xs ${t.cardSubtext}`}>
                    Monitorea creación de usuarios, asignación de roles DBA, cambio de contraseñas y alteraciones de parámetros del sistema.
                  </p>
                </div>

                <div className={`${t.pageBg} p-4 rounded-lg border ${t.tableBorder} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-bold text-xs ${t.cardMetric}`}>ORA_LOGON_FAILURES</span>
                    <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 px-2 py-0.5 rounded font-bold text-[10px]">ACTIVA</span>
                  </div>
                  <p className={`text-xs ${t.cardSubtext}`}>
                    Registra cualquier intento fallido de autenticación (ORA-01017) para detección temprana de ataques de fuerza bruta.
                  </p>
                </div>

                <div className={`${t.pageBg} p-4 rounded-lg border ${t.tableBorder} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-bold text-xs ${t.cardMetric}`}>AUDIT_DDL_CHANGES</span>
                    <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 px-2 py-0.5 rounded font-bold text-[10px]">ACTIVA</span>
                  </div>
                  <p className={`text-xs ${t.cardSubtext}`}>
                    Auditoría estricta de DROP TABLE, ALTER TABLE, TRUNCATE y CREATE INDEX en esquemas de producción.
                  </p>
                </div>

                <div className={`${t.pageBg} p-4 rounded-lg border ${t.tableBorder} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-bold text-xs ${t.cardMetric}`}>pgaudit / MySQL Audit Plugin</span>
                    <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 px-2 py-0.5 rounded font-bold text-[10px]">CONFIGURADO</span>
                  </div>
                  <p className={`text-xs ${t.cardSubtext}`}>
                    Extensión nativa de auditoría para logging detallado de consultas sensibles y cambios de catálogo.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: COMPLIANCE REPORT */}
          {activeTab === 'compliance' && (
            <div className={`flex-1 overflow-auto p-5 ${t.cardBg} space-y-4`}>
              <div className={`border-b ${t.tableBorder} pb-3 flex items-center justify-between`}>
                <div>
                  <h3 className={`font-bold text-sm ${t.pageText}`}>Certificación de Cumplimiento Normativo</h3>
                  <p className={`text-xs ${t.cardSubtext}`}>
                    Evaluación de controles de seguridad según estándares internacionales
                  </p>
                </div>
                <span className="text-xs bg-emerald-500/10 text-emerald-500 font-bold px-3 py-1 rounded border border-emerald-500/30">
                  94.2% CUMPLIMIENTO GLOBAL
                </span>
              </div>

              <div className="space-y-3">
                <div className={`p-3.5 rounded-lg border ${t.tableBorder} ${t.pageBg} flex items-center justify-between`}>
                  <div className="space-y-1">
                    <span className={`font-bold text-xs ${t.cardMetric}`}>SOX Section 404 (Control Interno Financiero)</span>
                    <p className={`text-xs ${t.cardSubtext}`}>Trazabilidad de cambios sobre tablas contables y esquemas financieros.</p>
                  </div>
                  <span className="bg-emerald-500/10 text-emerald-500 font-bold px-2 py-0.5 rounded text-xs flex items-center gap-1 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% OK
                  </span>
                </div>

                <div className={`p-3.5 rounded-lg border ${t.tableBorder} ${t.pageBg} flex items-center justify-between`}>
                  <div className="space-y-1">
                    <span className={`font-bold text-xs ${t.cardMetric}`}>PCI-DSS v4.0 (Seguridad de Datos de Pago)</span>
                    <p className={`text-xs ${t.cardSubtext}`}>Cifrado TDE en reposo, mTLS en tránsito y bitácoras inmutables.</p>
                  </div>
                  <span className="bg-emerald-500/10 text-emerald-500 font-bold px-2 py-0.5 rounded text-xs flex items-center gap-1 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 96% OK
                  </span>
                </div>

                <div className={`p-3.5 rounded-lg border ${t.tableBorder} ${t.pageBg} flex items-center justify-between`}>
                  <div className="space-y-1">
                    <span className={`font-bold text-xs ${t.cardMetric}`}>ISO/IEC 27001 (Gestión de Seguridad de la Información)</span>
                    <p className={`text-xs ${t.cardSubtext}`}>Políticas de contraseñas, rotación de bóveda de credenciales y segregación de funciones.</p>
                  </div>
                  <span className="bg-emerald-500/10 text-emerald-500 font-bold px-2 py-0.5 rounded text-xs flex items-center gap-1 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 92% OK
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
