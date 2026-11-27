import React, { useState, useMemo, useEffect } from 'react';
import { UserAccount, UserRole, EngineType, AmbienteType } from '../types';
import { AppTheme, THEMES } from '../utils/themeConfig';
import { EngineLogo, isThemeDark } from './EngineLogos';
import {
  INITIAL_CONNECTED_SESSIONS,
  ConnectedUserSession,
  generate30DayTelemetry,
  TelemetryDimension,
  EvaluatedTelemetryPoint,
} from '../data/userTelemetryData';
import { UserExecutionHistoryModal } from './UserExecutionHistoryModal';
import {
  ArrowLeft,
  Search,
  Activity,
  Sliders,
  Users,
  Server,
  Terminal,
  Download,
  RefreshCw,
  Clock,
  Shield,
  Layers,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  Zap,
  TrendingUp,
  Cpu,
  Database,
  BarChart2,
  Eye,
  Info,
  Globe,
  HardDrive,
  Cpu as CpuIcon,
} from 'lucide-react';

interface ConnectedUsersTelemetryViewProps {
  users: UserAccount[];
  currentUser: UserAccount;
  currentTheme: AppTheme;
  initialFilter?: {
    type: 'role' | 'engine' | 'ambiente' | 'all';
    value: string;
  };
  onBackToOverview: () => void;
  onNavigateToManage: () => void;
}

const ALL_ENGINES: EngineType[] = [
  'ORACLE',
  'SQL SERVER',
  'POSTGRESQL',
  'MYSQL',
  'MARIADB',
  'MONGODB',
];

const AMBIENTES_FILTERS: { id: string; label: string; short: string; icon: string; desc: string }[] = [
  { id: 'ALL', label: 'Todos los Ambientes', short: 'Todos', icon: '🌐', desc: 'Flota completa de servidores' },
  { id: 'PROD', label: 'Producción', short: 'PROD', icon: '🏢', desc: 'Sistemas transaccionales críticos' },
  { id: 'QA', label: 'Calidad / QA', short: 'QA', icon: '🧪', desc: 'Ambiente de pruebas y validación' },
  { id: 'DESARROLLO', label: 'Desarrollo', short: 'DEV', icon: '⚙️', desc: 'Entorno de construcción y DDL' },
  { id: 'PRE-PRODUCCIÓN', label: 'Pre-Prod / Staging', short: 'STG', icon: '🔄', desc: 'Espejo pre-despliegue' },
  { id: 'RÉPLICAS', label: 'Réplicas / DR', short: 'DR', icon: '🛡️', desc: 'Contingencia y Standby' },
];

export const ConnectedUsersTelemetryView: React.FC<ConnectedUsersTelemetryViewProps> = ({
  users,
  currentUser,
  currentTheme,
  initialFilter,
  onBackToOverview,
  onNavigateToManage,
}) => {
  const themeDef = THEMES[currentTheme] || THEMES.azul;
  const { colors } = themeDef;
  const isDarkBg = themeDef.isDark ?? isThemeDark(currentTheme);

  // Left Menu: Environment Filter (PROD, DEV, QA, STG, DR, ALL)
  const [selectedAmbiente, setSelectedAmbiente] = useState<string>(() => {
    if (initialFilter?.type === 'ambiente') return initialFilter.value;
    return 'ALL';
  });

  // Top Engine Filter: Only Engine Icons (Oracle, SQL Server, Postgres, MySQL, MariaDB, Mongo, ALL)
  const [selectedEngine, setSelectedEngine] = useState<string>(() => {
    if (initialFilter?.type === 'engine') return initialFilter.value;
    return 'ALL';
  });

  // Evaluated Telemetry Dimension: 'usuarios' | 'database' | 'ambiente'
  const [telemetryDimension, setTelemetryDimension] = useState<TelemetryDimension>('usuarios');

  // Search input in left column
  const [searchQuery, setSearchQuery] = useState('');

  // Selected session/entity for the Telemetry Graph on the right
  const [selectedSessionId, setSelectedSessionId] = useState<string>(() => {
    if (initialFilter?.type === 'engine') {
      const match = INITIAL_CONNECTED_SESSIONS.find((s) => s.engine === initialFilter.value);
      return match ? match.sessionId : INITIAL_CONNECTED_SESSIONS[0].sessionId;
    }
    if (initialFilter?.type === 'ambiente') {
      const match = INITIAL_CONNECTED_SESSIONS.find((s) => s.ambiente === initialFilter.value);
      return match ? match.sessionId : INITIAL_CONNECTED_SESSIONS[0].sessionId;
    }
    if (initialFilter?.type === 'role') {
      const match = INITIAL_CONNECTED_SESSIONS.find((s) => s.role === initialFilter.value);
      return match ? match.sessionId : INITIAL_CONNECTED_SESSIONS[0].sessionId;
    }
    return INITIAL_CONNECTED_SESSIONS[0].sessionId;
  });

  // Timeframe for the graph: '30d' (matching Image 2) | '7d' | '24h' | 'live'
  const [timeframe, setTimeframe] = useState<'30d' | '7d' | '24h' | 'live'>('30d');

  // Interactive Hover in SVG Graph
  const [hoveredDataPoint, setHoveredDataPoint] = useState<EvaluatedTelemetryPoint | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Modal for Historical Executions & Connections
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // Interactive series visibility toggles
  const [visibleSeries, setVisibleSeries] = useState({
    series1: true,
    series2: true,
    series3: true,
    series4: true,
    series5: true,
    throughput: true,
  });

  const toggleSeries = (key: keyof typeof visibleSeries) => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Live Auto-Refresh Tick
  const [refreshTick, setRefreshTick] = useState(0);
  const [isAutoRefreshing, setIsAutoRefreshing] = useState(true);

  useEffect(() => {
    if (!isAutoRefreshing) return;
    const timer = setInterval(() => {
      setRefreshTick((t) => t + 1);
    }, 4000);
    return () => clearInterval(timer);
  }, [isAutoRefreshing]);

  // Handle clicking a user card: updates selection and directly opens execution detail modal
  const handleSelectUser = (session: ConnectedUserSession) => {
    setSelectedSessionId(session.sessionId);
    setIsHistoryModalOpen(true);
  };

  // Filtered Sessions List on the Left Column (Filtered by Ambiente, Engine, and Search)
  const filteredSessions = useMemo(() => {
    return INITIAL_CONNECTED_SESSIONS.filter((sess) => {
      if (selectedAmbiente !== 'ALL' && sess.ambiente !== selectedAmbiente) {
        return false;
      }
      if (selectedEngine !== 'ALL' && sess.engine !== selectedEngine) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          sess.username.toLowerCase().includes(q) ||
          sess.fullName.toLowerCase().includes(q) ||
          sess.engine.toLowerCase().includes(q) ||
          sess.database.toLowerCase().includes(q) ||
          sess.ambiente.toLowerCase().includes(q) ||
          sess.clientIp.toLowerCase().includes(q) ||
          sess.sessionId.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedAmbiente, selectedEngine, searchQuery]);

  // Currently Selected Session
  const currentSelectedSession = useMemo(() => {
    return (
      INITIAL_CONNECTED_SESSIONS.find((s) => s.sessionId === selectedSessionId) ||
      filteredSessions[0] ||
      INITIAL_CONNECTED_SESSIONS[0]
    );
  }, [selectedSessionId, filteredSessions]);

  // Telemetry 30-Day Series Data dynamically evaluated according to selected dimension
  const telemetryPoints: EvaluatedTelemetryPoint[] = useMemo(() => {
    return generate30DayTelemetry(
      currentSelectedSession,
      telemetryDimension,
      selectedAmbiente === 'ALL' ? undefined : selectedAmbiente,
      selectedEngine === 'ALL' ? undefined : selectedEngine
    );
  }, [currentSelectedSession, telemetryDimension, selectedAmbiente, selectedEngine, refreshTick]);

  // SVG Chart Calculations & Coordinate Mapping
  const chartWidth = 900;
  const chartHeight = 320;
  const paddingLeft = 55;
  const paddingRight = 55;
  const paddingTop = 25;
  const paddingBottom = 40;

  const innerWidth = chartWidth - paddingLeft - paddingRight;
  const innerHeight = chartHeight - paddingTop - paddingBottom;

  // Scales
  const maxLatency = 67.4;
  const maxTps = 2487;

  const getX = (index: number) => {
    return paddingLeft + (index / (telemetryPoints.length - 1)) * innerWidth;
  };

  const getYLatency = (val: number) => {
    const clamped = Math.max(0, Math.min(maxLatency, val));
    return paddingTop + innerHeight - (clamped / maxLatency) * innerHeight;
  };

  const getYTps = (val: number) => {
    const clamped = Math.max(0, Math.min(maxTps, val));
    return paddingTop + innerHeight - (clamped / maxTps) * innerHeight;
  };

  // SVG Paths
  const pathSeries1 = useMemo(() => {
    return telemetryPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getYLatency(pt.ioWaitMs)}`).join(' ');
  }, [telemetryPoints]);

  const pathSeries2 = useMemo(() => {
    return telemetryPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getYLatency(pt.avgLatencyMs)}`).join(' ');
  }, [telemetryPoints]);

  const pathSeries3 = useMemo(() => {
    return telemetryPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getYLatency(pt.lockContentionMs)}`).join(' ');
  }, [telemetryPoints]);

  const pathSeries4 = useMemo(() => {
    return telemetryPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getYLatency(pt.p95LatencyMs)}`).join(' ');
  }, [telemetryPoints]);

  const pathSeries5 = useMemo(() => {
    return telemetryPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getYLatency(pt.p99SpikesMs)}`).join(' ');
  }, [telemetryPoints]);

  // Dimension Labels Config
  const dimensionConfig = useMemo(() => {
    if (telemetryDimension === 'database') {
      return {
        title: `Métricas Evaluadas por Base de Datos: ${currentSelectedSession.database}`,
        subtitle: `Instancia ${currentSelectedSession.database} (${currentSelectedSession.engine}) en ambiente ${currentSelectedSession.ambiente}`,
        s1: '🟠 I/O Wait en Disco BD',
        s2: '🟢 Latencia Consultas BD',
        s3: '🟣 Lock Contention en Tablas',
        s4: '🔵 Percentil 95 de BD',
        s5: '🔴 Picos de Carga en BD',
        bar: '📊 Transacciones en BD (TPS)',
        kpi1Label: `CONEXIONES ACTIVAS BD (${currentSelectedSession.database})`,
        kpi1Value: `${filteredSessions.filter((s) => s.database === currentSelectedSession.database).length * 3 + 2} Conexiones Pool`,
        kpi1Sub: `Base de datos activa en ${currentSelectedSession.engine}`,
        kpi2Label: `CUELLO DE BOTELLA EN BD`,
        kpi2Value: currentSelectedSession.mainBottleneck,
        kpi2Sub: `${currentSelectedSession.currentOps} ops/s transaccionales`,
        kpi3Label: `LATENCIA & LOCKS EN BD`,
        kpi3Value: `< ${currentSelectedSession.lockWaitMs} ms Lock Contention`,
        kpi3Sub: `Latencia promedio: ${currentSelectedSession.avgLatencyMs} ms`,
        kpi4Label: `DISPONIBILIDAD & SLA BD`,
        kpi4Value: `${currentSelectedSession.slaCompliancePct}% Uptime`,
        kpi4Sub: `Objetivo <= 25ms garantizado en producción`,
      };
    }
    if (telemetryDimension === 'ambiente') {
      return {
        title: `Métricas Evaluadas por Ambiente: ${selectedAmbiente === 'ALL' ? 'Todos los Entornos' : selectedAmbiente}`,
        subtitle: `Supervisión integral de usuarios, concurrencia y distribución en ${selectedAmbiente === 'ALL' ? 'toda la flota' : selectedAmbiente}`,
        s1: '🟠 Carga I/O en Ambiente',
        s2: '🟢 Latencia Media de Flota',
        s3: '🟣 Bloqueos en Entorno',
        s4: '🔵 Percentil 95 de Ambiente',
        s5: '🔴 Picos Críticos de Entorno',
        bar: '📊 Throughput del Ambiente (TPS)',
        kpi1Label: `USUARIOS EN AMBIENTE (${selectedAmbiente === 'ALL' ? 'TOTAL' : selectedAmbiente})`,
        kpi1Value: `${filteredSessions.length} Usuarios Conectados`,
        kpi1Sub: `${currentSelectedSession.p99SpikeEvents} eventos checkpoint registrados`,
        kpi2Label: `CUELLO DE BOTELLA EN AMBIENTE`,
        kpi2Value: currentSelectedSession.mainBottleneck,
        kpi2Sub: `${currentSelectedSession.currentOps} ops/s transaccionales`,
        kpi3Label: `TIEMPO DE BLOQUEOS EN AMBIENTE`,
        kpi3Value: `< ${currentSelectedSession.lockWaitMs} ms (Mínimo impacto)`,
        kpi3Sub: `Latencia promedio: ${currentSelectedSession.avgLatencyMs} ms`,
        kpi4Label: `CUMPLIMIENTO SLA DEL AMBIENTE`,
        kpi4Value: `${currentSelectedSession.slaCompliancePct}% dentro de SLA`,
        kpi4Sub: `Cumplimiento regulatorio e institucional`,
      };
    }
    // Default: 'usuarios'
    return {
      title: `Telemetría de Usuarios Conectados: ${currentSelectedSession.fullName}`,
      subtitle: `Usuario @${currentSelectedSession.username} conectado a ${currentSelectedSession.database} (${currentSelectedSession.engine})`,
      s1: '🟠 I/O Wait de Usuario',
      s2: '🟢 Latencia Promedio Usuario',
      s3: '🟣 Contención de Bloqueos (Lock)',
      s4: '🔵 Percentil 95 de Consultas',
      s5: '🔴 Picos P99 de Usuario',
      bar: '📊 Throughput Transaccional (TPS)',
      kpi1Label: `USUARIOS CONECTADOS ACTIVOS`,
      kpi1Value: `${filteredSessions.length} Usuarios Conectados`,
      kpi1Sub: `${currentSelectedSession.p99SpikeEvents} picos de latencia > 50ms`,
      kpi2Label: `SESIONES ACTIVAS DE USUARIO`,
      kpi2Value: currentSelectedSession.mainBottleneck,
      kpi2Sub: `${currentSelectedSession.currentOps} ops/s transaccionales`,
      kpi3Label: `TIEMPO EN BLOQUEOS DE USUARIO`,
      kpi3Value: `< ${currentSelectedSession.lockWaitMs} ms (Mínimo)`,
      kpi3Sub: `Latencia Promedio: ${currentSelectedSession.avgLatencyMs} ms`,
      kpi4Label: `RATIO CUMPLIMIENTO SLA USUARIO`,
      kpi4Value: `${currentSelectedSession.slaCompliancePct}% en SLA`,
      kpi4Sub: `Target <= 25ms garantizado en producción`,
    };
  }, [telemetryDimension, currentSelectedSession, filteredSessions, selectedAmbiente]);

  return (
    <div
      id="connected-users-telemetry-container"
      className="flex-1 flex flex-col h-full overflow-hidden select-none"
      style={{
        backgroundColor: colors.fondo,
        color: colors.texto,
      }}
    >
      {/* 1. Header Banner */}
      <header
        id="connected-users-telemetry-header"
        className="px-5 py-3 border-b flex-shrink-0 shadow-xs z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
        style={{
          backgroundColor: colors.banner,
          borderColor: colors.borde,
        }}
      >
        <div className="flex items-center gap-3">
          <button
            id="btn-telemetry-back-to-overview"
            onClick={onBackToOverview}
            className="p-2 rounded-xl border flex items-center justify-center transition-all cursor-pointer hover:opacity-80 shadow-2xs"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.borde,
              color: colors.indicador,
            }}
            title="Volver a la vista principal de Administrador"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base font-black tracking-tight" style={{ color: colors.texto }}>
                TELEMETRÍA DE USUARIOS CONECTADOS & ACTIVIDAD
              </h1>
              <span
                className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full border flex items-center gap-1 animate-pulse"
                style={{
                  backgroundColor: `${colors.indicador}18`,
                  borderColor: `${colors.indicador}40`,
                  color: colors.indicador,
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors.indicador }} />
                <span>Supervisión en Tiempo Real</span>
              </span>

              {selectedAmbiente !== 'ALL' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded border bg-sky-500/10 border-sky-500/30 text-sky-400">
                  Ambiente: {selectedAmbiente}
                </span>
              )}

              {selectedEngine !== 'ALL' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                  <EngineLogo engine={selectedEngine} size="xs" showText={false} isDark={isDarkBg} className="w-3 h-3" />
                  <span>{selectedEngine}</span>
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium opacity-75" style={{ color: colors.texto }}>
              Supervisión de sesiones activas, correlación de latencia (P95/P99), I/O wait y transacciones concurrentes (TPS)
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Historical Execution Ledger Button */}
          <button
            id="btn-open-historical-executions"
            onClick={() => setIsHistoryModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer shadow-xs hover:opacity-90"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.indicador,
              color: colors.indicador,
            }}
            title="Abrir historial completo de consultas SQL y conexiones del usuario/motor"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Ver Histórico de Ejecuciones</span>
          </button>

          {/* Manage Accounts Button */}
          <button
            id="btn-telemetry-go-to-manage"
            onClick={onNavigateToManage}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-black transition-all shadow-xs cursor-pointer border"
            style={{
              backgroundColor: colors.indicador,
              borderColor: colors.indicador,
              color: isDarkBg ? '#040b18' : '#ffffff',
            }}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Administrar RBAC</span>
          </button>
        </div>
      </header>

      {/* 2. Main 2-Column Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        {/* LEFT COLUMN: AMBIENTES MENU & CONNECTED USERS LIST (Left menu changed to Ambientes) */}
        <aside
          id="connected-users-left-sidebar"
          className="w-full lg:w-96 flex-shrink-0 flex flex-col border-r overflow-hidden"
          style={{
            backgroundColor: colors.superficie,
            borderColor: colors.borde,
          }}
        >
          {/* Header of Sidebar: AMBIENTES SELECTOR */}
          <div className="p-3.5 border-b space-y-2.5" style={{ borderColor: colors.borde }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Layers className="w-4 h-4" style={{ color: colors.indicador }} />
                <span className="text-xs font-black uppercase tracking-wider" style={{ color: colors.texto }}>
                  Ambientes Operacionales
                </span>
              </div>
              <span className="text-[10px] font-mono opacity-70">
                {filteredSessions.length} de {INITIAL_CONNECTED_SESSIONS.length} Conectados
              </span>
            </div>

            {/* Quick Environment Filter Pills */}
            <div className="grid grid-cols-3 gap-1 text-[11px] font-bold">
              {AMBIENTES_FILTERS.map((amb) => {
                const isActive = selectedAmbiente === amb.id;
                return (
                  <button
                    key={amb.id}
                    onClick={() => setSelectedAmbiente(amb.id)}
                    className={`py-1.5 px-2 rounded-lg border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      isActive ? 'shadow-xs font-black ring-1' : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: isActive ? colors.banner : colors.fondo,
                      borderColor: isActive ? colors.indicador : colors.borde,
                      color: isActive ? colors.indicador : colors.texto,
                    }}
                    title={amb.desc}
                  >
                    <span>{amb.icon}</span>
                    <span className="truncate">{amb.short}</span>
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar usuario, host, IP o BD..."
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border focus:outline-none"
                style={{
                  backgroundColor: colors.fondo,
                  borderColor: colors.borde,
                  color: colors.texto,
                }}
              />
            </div>
          </div>

          {/* Connected Sessions List */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
            {filteredSessions.length === 0 ? (
              <div className="p-6 text-center opacity-65 text-xs">
                No hay sesiones de usuarios conectadas en este ambiente.
              </div>
            ) : (
              filteredSessions.map((session) => {
                const isSelected = selectedSessionId === session.sessionId;
                return (
                  <div
                    key={session.sessionId}
                    onClick={() => handleSelectUser(session)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer group ${
                      isSelected ? 'shadow-md translate-x-1 ring-1' : 'opacity-90 hover:opacity-100 hover:shadow-xs'
                    }`}
                    style={{
                      backgroundColor: isSelected ? colors.banner : colors.fondo,
                      borderColor: isSelected ? colors.indicador : colors.borde,
                    }}
                    title={`Click para abrir el histórico y detalle de ejecución SQL de ${session.fullName}`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        {/* Engine Icon with Theme Support */}
                        <div
                          className="p-1 rounded-lg border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
                        >
                          <EngineLogo engine={session.engine} size="sm" showText={false} isDark={isDarkBg} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-xs truncate group-hover:underline" style={{ color: colors.texto }}>
                              {session.fullName}
                            </span>
                            <span
                              className={`text-[9px] font-black px-1.5 py-0.2 rounded uppercase border ${
                                session.role === 'ADMIN'
                                  ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                                  : session.role === 'DBA'
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                  : 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                              }`}
                            >
                              {session.role}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono opacity-75 truncate">
                            <span>@{session.username}</span>
                            <span>•</span>
                            <span className="font-bold" style={{ color: colors.indicador }}>{session.database}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-black font-mono block" style={{ color: colors.indicador }}>
                          {session.currentOps} ops/s
                        </span>
                        <span className="text-[9px] font-mono text-emerald-400">
                          {session.avgLatencyMs} ms
                        </span>
                      </div>
                    </div>

                    {/* Environment Pill + IP + SQL Detail button */}
                    <div className="mt-2 pt-2 border-t flex items-center justify-between text-[10px] font-mono opacity-80" style={{ borderColor: colors.borde }}>
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded border text-[9px] font-bold bg-sky-500/10 border-sky-500/30 text-sky-400">
                          {session.ambiente}
                        </span>
                        <span className="truncate max-w-[100px]">{session.clientIp}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          {session.sessionDuration}
                        </span>
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded border bg-sky-500/10 border-sky-500/30 text-sky-400 flex items-center gap-1">
                          <FileCode className="w-2.5 h-2.5" />
                          <span>Histórico</span>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT MAIN STAGE: Engine Selector (Icons only), Dimension Evaluator & SVG Telemetry Graph */}
        <main
          id="connected-telemetry-main-panel"
          className="flex-1 flex flex-col overflow-y-auto p-4 sm:p-5 space-y-3 sm:space-y-4"
          style={{ backgroundColor: colors.fondo }}
        >
          {/* TOP ENGINE SELECTOR: ONLY ICONS with Theme-aware contours */}
          <div
            className="p-3 sm:p-3.5 rounded-2xl border shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.borde,
            }}
          >
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4" style={{ color: colors.indicador }} />
              <span className="text-xs font-black uppercase tracking-wider" style={{ color: colors.texto }}>
                Motores de Base de Datos
              </span>
              <span className="text-[10px] font-mono opacity-70">
                (Filtro por Icono)
              </span>
            </div>

            {/* ENGINE ICONS BAR: NO TEXT NAMES, ONLY ICONS WITH THEME CONTOURS */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {/* Button 'ALL' */}
              <button
                onClick={() => setSelectedEngine('ALL')}
                className={`px-3 py-2 rounded-xl border flex items-center justify-center font-black text-xs transition-all cursor-pointer ${
                  selectedEngine === 'ALL' ? 'shadow-md ring-1' : 'opacity-70 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: selectedEngine === 'ALL' ? colors.banner : colors.fondo,
                  borderColor: selectedEngine === 'ALL' ? colors.indicador : colors.borde,
                  color: selectedEngine === 'ALL' ? colors.indicador : colors.texto,
                }}
                title="Mostrar todos los motores de base de datos"
              >
                🌐 Todos
              </button>

              {/* 6 Engine Icon Buttons */}
              {ALL_ENGINES.map((eng) => {
                const isActive = selectedEngine === eng || currentSelectedSession.engine === eng;
                return (
                  <button
                    key={eng}
                    onClick={() => {
                      setSelectedEngine(eng);
                      const match = INITIAL_CONNECTED_SESSIONS.find((s) => s.engine === eng);
                      if (match) setSelectedSessionId(match.sessionId);
                    }}
                    className={`p-2 rounded-xl border flex items-center justify-center transition-all cursor-pointer group ${
                      isActive ? 'shadow-md ring-2 scale-105' : 'opacity-80 hover:opacity-100 hover:scale-102'
                    }`}
                    style={{
                      backgroundColor: isActive ? colors.banner : colors.fondo,
                      borderColor: isActive ? colors.indicador : colors.borde,
                    }}
                    title={`Motor de Base de Datos: ${eng}`}
                  >
                    {/* Render EngineLogo with isDark prop for light/dark theme contrast */}
                    <EngineLogo
                      engine={eng}
                      size="sm"
                      showText={false}
                      isDark={isDarkBg}
                      className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3-WAY EVALUATION DIMENSION SELECTOR (Usuarios Conectados, BD a la que se conecta, Usuarios por Ambiente) */}
          <div
            className="p-3 sm:p-3.5 rounded-2xl border shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.borde,
            }}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black uppercase tracking-wider" style={{ color: colors.indicador }}>
                DIMENSIÓN EVALUADA:
              </span>

              {/* Dimension Switcher Buttons */}
              <div
                className="flex items-center p-0.5 rounded-xl border text-xs font-bold"
                style={{ backgroundColor: colors.banner, borderColor: colors.borde }}
              >
                <button
                  onClick={() => setTelemetryDimension('usuarios')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    telemetryDimension === 'usuarios' ? 'shadow-xs font-black' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: telemetryDimension === 'usuarios' ? colors.superficie : 'transparent',
                    color: telemetryDimension === 'usuarios' ? colors.indicador : colors.texto,
                    border: telemetryDimension === 'usuarios' ? `1px solid ${colors.borde}` : 'none',
                  }}
                  title="Evaluar usuarios conectados, latencia por sesión y concurrencia"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Usuarios Conectados</span>
                </button>

                <button
                  onClick={() => setTelemetryDimension('database')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    telemetryDimension === 'database' ? 'shadow-xs font-black' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: telemetryDimension === 'database' ? colors.superficie : 'transparent',
                    color: telemetryDimension === 'database' ? colors.indicador : colors.texto,
                    border: telemetryDimension === 'database' ? `1px solid ${colors.borde}` : 'none',
                  }}
                  title="Evaluar base de datos a la que se conecta, volumen de consultas y latencia BD"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>BD Conectada</span>
                </button>

                <button
                  onClick={() => setTelemetryDimension('ambiente')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    telemetryDimension === 'ambiente' ? 'shadow-xs font-black' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: telemetryDimension === 'ambiente' ? colors.superficie : 'transparent',
                    color: telemetryDimension === 'ambiente' ? colors.indicador : colors.texto,
                    border: telemetryDimension === 'ambiente' ? `1px solid ${colors.borde}` : 'none',
                  }}
                  title="Evaluar usuarios por ambiente (Producción, QA, Staging, Desarrollo, DR)"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Usuarios por Ambiente</span>
                </button>
              </div>
            </div>

            {/* Timeframe & Drill-down Button */}
            <div className="flex items-center gap-2 flex-wrap">
              <div
                className="flex items-center p-0.5 rounded-lg border text-[10px] font-bold"
                style={{ backgroundColor: colors.banner, borderColor: colors.borde }}
              >
                <button
                  onClick={() => setTimeframe('30d')}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    timeframe === '30d' ? 'shadow-xs font-black' : 'opacity-70'
                  }`}
                  style={{
                    backgroundColor: timeframe === '30d' ? colors.superficie : 'transparent',
                    color: timeframe === '30d' ? colors.indicador : colors.texto,
                  }}
                >
                  30 Días (1/9 - 30/9)
                </button>
                <button
                  onClick={() => setTimeframe('7d')}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    timeframe === '7d' ? 'shadow-xs font-black' : 'opacity-70'
                  }`}
                  style={{
                    backgroundColor: timeframe === '7d' ? colors.superficie : 'transparent',
                    color: timeframe === '7d' ? colors.indicador : colors.texto,
                  }}
                >
                  7 Días
                </button>
                <button
                  onClick={() => setTimeframe('24h')}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    timeframe === '24h' ? 'shadow-xs font-black' : 'opacity-70'
                  }`}
                  style={{
                    backgroundColor: timeframe === '24h' ? colors.superficie : 'transparent',
                    color: timeframe === '24h' ? colors.indicador : colors.texto,
                  }}
                >
                  24h
                </button>
              </div>

              <button
                id="btn-trigger-execution-detail"
                onClick={() => setIsHistoryModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer shadow-xs hover:opacity-90"
                style={{
                  backgroundColor: colors.indicador,
                  borderColor: colors.indicador,
                  color: isDarkBg ? '#040b18' : '#ffffff',
                }}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>Detalle de Ejecución SQL</span>
              </button>
            </div>
          </div>

          {/* MAIN DUAL-AXIS TELEMETRY GRAPH CARD (Image 2 Replica with Values Evaluated Accord to Selection) */}
          <div
            id="admin-telemetry-chart-card"
            className="p-4 sm:p-5 rounded-2xl border shadow-xs flex flex-col relative"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.borde,
            }}
          >
            {/* Graph Title & Dimension Context Subtitle */}
            <div className="flex items-center justify-between border-b pb-2.5 mb-2.5 text-xs flex-wrap gap-2" style={{ borderColor: colors.borde }}>
              <div className="flex items-center gap-2">
                <div
                  className="p-1.5 rounded-lg border flex items-center justify-center shrink-0"
                  style={{ backgroundColor: colors.banner, borderColor: colors.borde }}
                >
                  <EngineLogo engine={currentSelectedSession.engine} size="xs" showText={false} isDark={isDarkBg} className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-xs" style={{ color: colors.texto }}>
                    {dimensionConfig.title}
                  </h3>
                  <p className="text-[10px] opacity-75 font-mono">
                    {dimensionConfig.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 font-mono text-[10px]">
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Conexión Activa: {currentSelectedSession.sessionDuration}
                </span>
                <span className="opacity-70">
                  IP: {currentSelectedSession.clientIp}
                </span>
              </div>
            </div>

            {/* SVG Telemetry Canvas */}
            <div className="w-full overflow-x-auto relative">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-auto min-w-[750px] overflow-visible"
              >
                {/* Background Grid Lines */}
                {[0, 20, 40, 60, 67.4].map((latVal) => {
                  const y = getYLatency(latVal);
                  return (
                    <g key={latVal}>
                      <line
                        x1={paddingLeft}
                        y1={y}
                        x2={chartWidth - paddingRight}
                        y2={y}
                        stroke={colors.borde}
                        strokeWidth="1"
                        strokeDasharray={latVal === 0 ? 'none' : '3 3'}
                        strokeOpacity="0.7"
                      />
                      {/* Left Latency Axis Label */}
                      <text
                        x={paddingLeft - 8}
                        y={y + 3.5}
                        textAnchor="end"
                        fontSize="10"
                        fontFamily="monospace"
                        fill={colors.texto}
                        fillOpacity="0.75"
                      >
                        {latVal === 67.4 ? '67.4 ms' : `${latVal} ms`}
                      </text>
                    </g>
                  );
                })}

                {/* Right Throughput (TPS) Axis Labels */}
                {[0, 650, 1300, 1950, 2487].map((tpsVal) => {
                  const y = getYTps(tpsVal);
                  return (
                    <text
                      key={tpsVal}
                      x={chartWidth - paddingRight + 8}
                      y={y + 3.5}
                      textAnchor="start"
                      fontSize="10"
                      fontFamily="monospace"
                      fill="#94a3b8"
                    >
                      {tpsVal === 2487 ? '2487 tps' : `${tpsVal} tps`}
                    </text>
                  );
                })}

                {/* SLA Target Reference Line (25ms - Green Dashed) */}
                <line
                  x1={paddingLeft}
                  y1={getYLatency(25)}
                  x2={chartWidth - paddingRight}
                  y2={getYLatency(25)}
                  stroke="#10b981"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  strokeOpacity="0.85"
                />
                <text
                  x={chartWidth - paddingRight - 10}
                  y={getYLatency(25) + 12}
                  textAnchor="end"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="sans-serif"
                  fill="#10b981"
                >
                  SLA Target (25ms)
                </text>

                {/* Alert Reference Line (60ms - Red Dashed) */}
                <line
                  x1={paddingLeft}
                  y1={getYLatency(60)}
                  x2={chartWidth - paddingRight}
                  y2={getYLatency(60)}
                  stroke="#ef4444"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  strokeOpacity="0.85"
                />
                <text
                  x={chartWidth - paddingRight - 10}
                  y={getYLatency(60) - 5}
                  textAnchor="end"
                  fontSize="9"
                  fontWeight="bold"
                  fontFamily="sans-serif"
                  fill="#ef4444"
                >
                  Alerta Crítica (60ms)
                </text>

                {/* Vertical Throughput (TPS) Bars (Columns matching Image 2) */}
                {visibleSeries.throughput &&
                  telemetryPoints.map((pt, i) => {
                    const x = getX(i);
                    const barWidth = 10;
                    const barHeight = (pt.throughputTps / maxTps) * innerHeight;
                    const y = paddingTop + innerHeight - barHeight;

                    return (
                      <rect
                        key={`bar-${i}`}
                        x={x - barWidth / 2}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        rx="2"
                        fill="#64748b"
                        fillOpacity="0.38"
                        className="transition-all duration-300 hover:fill-opacity-70"
                      />
                    );
                  })}

                {/* Vertical Time Dotted Grid Lines */}
                {telemetryPoints.map((pt, i) => {
                  const x = getX(i);
                  return (
                    <line
                      key={`vline-${i}`}
                      x1={x}
                      y1={paddingTop}
                      x2={x}
                      y2={paddingTop + innerHeight}
                      stroke={colors.borde}
                      strokeWidth="1"
                      strokeDasharray="2 3"
                      strokeOpacity="0.4"
                    />
                  );
                })}

                {/* 1. Series 1: I/O Wait (Orange) */}
                {visibleSeries.series1 && (
                  <path
                    d={pathSeries1}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* 2. Series 2: Latencia Promedio (Green) */}
                {visibleSeries.series2 && (
                  <path
                    d={pathSeries2}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* 3. Series 3: Lock Contention (Purple) */}
                {visibleSeries.series3 && (
                  <path
                    d={pathSeries3}
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* 4. Series 4: Percentil 95 (Cyan / Sky Blue) */}
                {visibleSeries.series4 && (
                  <path
                    d={pathSeries4}
                    fill="none"
                    stroke="#0ea5e9"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* 5. Series 5: Picos P99 Spikes (Red Dashed) */}
                {visibleSeries.series5 && (
                  <path
                    d={pathSeries5}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Dots on Data Points */}
                {telemetryPoints.map((pt, i) => {
                  const x = getX(i);
                  const isHovered = hoverIndex === i;

                  return (
                    <g key={`dots-${i}`}>
                      {/* Orange Dot */}
                      {visibleSeries.series1 && (
                        <circle
                          cx={x}
                          cy={getYLatency(pt.ioWaitMs)}
                          r={isHovered ? 4.5 : 2.5}
                          fill="#f59e0b"
                        />
                      )}

                      {/* Green Dot */}
                      {visibleSeries.series2 && (
                        <circle
                          cx={x}
                          cy={getYLatency(pt.avgLatencyMs)}
                          r={isHovered ? 5 : 3}
                          fill="#10b981"
                        />
                      )}

                      {/* Purple Dot */}
                      {visibleSeries.series3 && (
                        <circle
                          cx={x}
                          cy={getYLatency(pt.lockContentionMs)}
                          r={isHovered ? 4.5 : 2.5}
                          fill="#a855f7"
                        />
                      )}

                      {/* Red P99 Spike Dot */}
                      {visibleSeries.series5 && (
                        <circle
                          cx={x}
                          cy={getYLatency(pt.p99SpikesMs)}
                          r={isHovered || pt.isSpike ? 5.5 : 3.5}
                          fill="#ef4444"
                        />
                      )}

                      {/* X-Axis Timeline Label */}
                      <text
                        x={x}
                        y={chartHeight - paddingBottom + 18}
                        textAnchor="middle"
                        fontSize="9"
                        fontFamily="monospace"
                        fill={colors.texto}
                        fillOpacity={isHovered ? 1 : 0.7}
                        fontWeight={isHovered ? 'bold' : 'normal'}
                      >
                        {pt.dateLabel}
                      </text>

                      {/* Interactive Transparent Hitbox */}
                      <rect
                        x={x - (innerWidth / telemetryPoints.length) / 2}
                        y={paddingTop}
                        width={innerWidth / telemetryPoints.length}
                        height={innerHeight}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => {
                          setHoveredDataPoint(pt);
                          setHoverIndex(i);
                        }}
                        onMouseLeave={() => {
                          setHoveredDataPoint(null);
                          setHoverIndex(null);
                        }}
                      />
                    </g>
                  );
                })}

                {/* Crosshair Cursor on Hover */}
                {hoverIndex !== null && (
                  <line
                    x1={getX(hoverIndex)}
                    y1={paddingTop}
                    x2={getX(hoverIndex)}
                    y2={paddingTop + innerHeight}
                    stroke="#cbd5e1"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                    className="pointer-events-none animate-in fade-in"
                  />
                )}
              </svg>

              {/* Hover Tooltip Card */}
              {hoveredDataPoint && hoverIndex !== null && (
                <div
                  className="absolute z-30 p-3 rounded-xl border shadow-xl text-xs pointer-events-none backdrop-blur-md animate-in fade-in zoom-in-95 duration-150"
                  style={{
                    backgroundColor: `${colors.superficie}fa`,
                    borderColor: colors.indicador,
                    top: '20px',
                    left: `${Math.min(75, Math.max(15, (hoverIndex / (telemetryPoints.length - 1)) * 100))}%`,
                    transform: 'translateX(-50%)',
                  }}
                >
                  <div className="flex items-center justify-between gap-4 border-b pb-1.5 mb-1.5 font-mono text-[11px]">
                    <span className="font-black" style={{ color: colors.texto }}>
                      Fecha: {hoveredDataPoint.dateLabel} ({currentSelectedSession.username} / {currentSelectedSession.database})
                    </span>
                    <span className="text-sky-400 font-bold">
                      {hoveredDataPoint.throughputTps} TPS
                    </span>
                  </div>

                  <div className="space-y-1 font-mono text-[10px]">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-red-400 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        {dimensionConfig.s5}:
                      </span>
                      <span className="font-bold text-red-400">{hoveredDataPoint.p99SpikesMs} ms</span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sky-400 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-sky-400" />
                        {dimensionConfig.s4}:
                      </span>
                      <span className="font-bold">{hoveredDataPoint.p95LatencyMs} ms</span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        {dimensionConfig.s2}:
                      </span>
                      <span className="font-bold text-emerald-400">{hoveredDataPoint.avgLatencyMs} ms</span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <span className="text-amber-400 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        {dimensionConfig.s1}:
                      </span>
                      <span className="font-bold text-amber-400">{hoveredDataPoint.ioWaitMs} ms</span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <span className="text-purple-400 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-purple-500" />
                        {dimensionConfig.s3}:
                      </span>
                      <span className="font-bold text-purple-400">{hoveredDataPoint.lockContentionMs} ms</span>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-1 border-t" style={{ borderColor: `${colors.borde}80` }}>
                      <span className="opacity-75 flex items-center gap-1">
                        <Users className="w-2.5 h-2.5" />
                        Conexiones Activas:
                      </span>
                      <span className="font-bold">{currentSelectedSession.currentOps} ops/s</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* CHART LEGEND WITH DYNAMIC ADAPTIVE INDICATOR NAMES ACCORDING TO EVALUATED DIMENSION */}
            <div
              className="mt-3 pt-3 border-t flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs font-semibold"
              style={{ borderColor: colors.borde }}
            >
              <button
                onClick={() => toggleSeries('series1')}
                className={`flex items-center gap-1.5 cursor-pointer px-2.5 py-1 rounded-lg transition-all ${
                  visibleSeries.series1 ? 'text-amber-400 bg-amber-500/10 border border-amber-500/30' : 'opacity-40 line-through border border-transparent'
                }`}
                title="Alternar serie de tiempo I/O"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                <span className="text-[11px]">{dimensionConfig.s1}</span>
              </button>

              <button
                onClick={() => toggleSeries('series2')}
                className={`flex items-center gap-1.5 cursor-pointer px-2.5 py-1 rounded-lg transition-all ${
                  visibleSeries.series2 ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/30' : 'opacity-40 line-through border border-transparent'
                }`}
                title="Alternar serie de latencia media"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                <span className="text-[11px]">{dimensionConfig.s2}</span>
              </button>

              <button
                onClick={() => toggleSeries('series3')}
                className={`flex items-center gap-1.5 cursor-pointer px-2.5 py-1 rounded-lg transition-all ${
                  visibleSeries.series3 ? 'text-purple-400 bg-purple-500/10 border border-purple-500/30' : 'opacity-40 line-through border border-transparent'
                }`}
                title="Alternar serie de contención de locks"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
                <span className="text-[11px]">{dimensionConfig.s3}</span>
              </button>

              <button
                onClick={() => toggleSeries('series4')}
                className={`flex items-center gap-1.5 cursor-pointer px-2.5 py-1 rounded-lg transition-all ${
                  visibleSeries.series4 ? 'text-sky-400 bg-sky-500/10 border border-sky-500/30' : 'opacity-40 line-through border border-transparent'
                }`}
                title="Alternar serie percentil 95"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
                <span className="text-[11px]">{dimensionConfig.s4}</span>
              </button>

              <button
                onClick={() => toggleSeries('series5')}
                className={`flex items-center gap-1.5 cursor-pointer px-2.5 py-1 rounded-lg transition-all ${
                  visibleSeries.series5 ? 'text-red-400 bg-red-500/10 border border-red-500/30' : 'opacity-40 line-through border border-transparent'
                }`}
                title="Alternar serie de picos P99"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
                <span className="text-[11px]">{dimensionConfig.s5}</span>
              </button>

              <button
                onClick={() => toggleSeries('throughput')}
                className={`flex items-center gap-1.5 cursor-pointer px-2.5 py-1 rounded-lg transition-all ${
                  visibleSeries.throughput ? 'text-slate-300 bg-slate-500/20 border border-slate-500/30' : 'opacity-40 line-through border border-transparent'
                }`}
                title="Alternar throughput transaccional TPS"
              >
                <span className="w-3 h-3 bg-slate-500/50 rounded-xs inline-block" />
                <span className="text-[11px]">{dimensionConfig.bar}</span>
              </button>
            </div>
          </div>

          {/* 4 BOTTOM KPI SUMMARY CARDS DYNAMICALLY ADAPTED ACCORDING TO EVALUATED VALUES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Card 1: USUARIOS / CONEXIONES */}
            <div
              className="p-3.5 rounded-xl border flex flex-col justify-between shadow-xs transition-all hover:shadow-md"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
              }}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                {dimensionConfig.kpi1Label}
              </span>
              <div className="mt-2">
                <span className="text-base sm:text-lg font-black font-mono block leading-tight" style={{ color: colors.indicador }}>
                  {dimensionConfig.kpi1Value}
                </span>
                <span className="text-[10px] opacity-65 mt-0.5 block font-mono">
                  {dimensionConfig.kpi1Sub}
                </span>
              </div>
            </div>

            {/* Card 2: SESIONES / CUELLO DE BOTELLA */}
            <div
              className="p-3.5 rounded-xl border flex flex-col justify-between shadow-xs transition-all hover:shadow-md"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
              }}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                {dimensionConfig.kpi2Label}
              </span>
              <div className="mt-2">
                <span className="text-sm sm:text-base font-black font-mono text-amber-500 block leading-tight truncate">
                  {dimensionConfig.kpi2Value}
                </span>
                <span className="text-[10px] opacity-65 mt-0.5 block font-mono">
                  {dimensionConfig.kpi2Sub}
                </span>
              </div>
            </div>

            {/* Card 3: BLOQUEOS DE USUARIO */}
            <div
              className="p-3.5 rounded-xl border flex flex-col justify-between shadow-xs transition-all hover:shadow-md"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
              }}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                {dimensionConfig.kpi3Label}
              </span>
              <div className="mt-2">
                <span className="text-base sm:text-lg font-black font-mono text-emerald-400 block leading-tight">
                  {dimensionConfig.kpi3Value}
                </span>
                <span className="text-[10px] opacity-65 mt-0.5 block font-mono">
                  {dimensionConfig.kpi3Sub}
                </span>
              </div>
            </div>

            {/* Card 4: RATIO DE CUMPLIMIENTO SLA */}
            <div
              className="p-3.5 rounded-xl border flex flex-col justify-between shadow-xs transition-all hover:shadow-md"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
              }}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                {dimensionConfig.kpi4Label}
              </span>
              <div className="mt-2">
                <span className="text-base sm:text-lg font-black font-mono text-emerald-400 block leading-tight">
                  {dimensionConfig.kpi4Value}
                </span>
                <span className="text-[10px] opacity-65 mt-0.5 block font-mono">
                  {dimensionConfig.kpi4Sub}
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Historical Execution Ledger Modal */}
      <UserExecutionHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        currentTheme={currentTheme}
        initialTarget={{
          type: 'user',
          id: currentSelectedSession.userId,
          name: currentSelectedSession.username,
          role: currentSelectedSession.role,
          engine: currentSelectedSession.engine,
        }}
      />
    </div>
  );
};
