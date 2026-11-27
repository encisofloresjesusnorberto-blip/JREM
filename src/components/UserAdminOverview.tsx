import React, { useState, useEffect, useMemo } from 'react';
import { UserAccount, UserRole, UserAccountStatus, EngineType, AmbienteType } from '../types';
import { ROLE_DEFINITIONS } from '../data/userAccountsData';
import { AppTheme, THEMES } from '../utils/themeConfig';
import { EngineLogo, isThemeDark } from './EngineLogos';
import {
  Users,
  Shield,
  Activity,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Server,
  Layers,
  ArrowRight,
  TrendingUp,
  UserCheck,
  UserX,
  Lock,
  Sparkles,
  PieChart as PieIcon,
  BarChart3,
  RefreshCw,
  Clock,
  ExternalLink,
} from 'lucide-react';

interface UserAdminOverviewProps {
  users: UserAccount[];
  currentUser: UserAccount;
  currentTheme: AppTheme;
  onNavigateToManage: () => void;
  onNavigateToNewsTips?: () => void;
  onFilterByRole?: (role: string) => void;
  onFilterByEngine?: (engine: EngineType) => void;
  onOpenCreateUserModal: () => void;
  onOpenConnectedTelemetry?: (filter: { type: 'role' | 'engine' | 'ambiente'; value: string }) => void;
}

const ENGINES_LIST: EngineType[] = [
  'ORACLE',
  'SQL SERVER',
  'POSTGRESQL',
  'MYSQL',
  'MARIADB',
  'MONGODB',
];

const AMBIENTES_LIST: { id: AmbienteType; label: string; desc: string; securityLevel: string }[] = [
  { id: 'PROD', label: 'PRODUCCIÓN', desc: 'Sistemas Críticos & Transaccionales', securityLevel: 'Máxima Restricción' },
  { id: 'QA', label: 'CALIDAD / QA', desc: 'Pruebas Integrales & Staging', securityLevel: 'Controlado' },
  { id: 'DESARROLLO', label: 'DESARROLLO', desc: 'Entorno de Construcción & DDL', securityLevel: 'Acceso DBA' },
  { id: 'PRE-PRODUCCIÓN', label: 'PRE-PRODUCCIÓN', desc: 'Espejo Pre-Despliegue', securityLevel: 'Supervisado' },
  { id: 'RÉPLICAS', label: 'RÉPLICAS / DR', desc: 'Standby & Contingencia Data Guard', securityLevel: 'Solo Lectura/DR' },
  { id: 'GENERAL', label: 'GENERAL', desc: 'Consolidado de Flota Completa', securityLevel: 'Estándar' },
];

export const UserAdminOverview: React.FC<UserAdminOverviewProps> = ({
  users,
  currentUser,
  currentTheme,
  onNavigateToManage,
  onNavigateToNewsTips,
  onOpenCreateUserModal,
  onOpenConnectedTelemetry,
}) => {
  const themeDef = THEMES[currentTheme] || THEMES.azul;
  const { colors } = themeDef;

  // Mode for the pie chart: by role or by status
  const [pieChartMode, setPieChartMode] = useState<'role' | 'status'>('role');
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [activityTimeTick, setActivityTimeTick] = useState<number>(0);

  // Live activity simulation tick (purely visual updates for live sessions)
  useEffect(() => {
    const timer = setInterval(() => {
      setActivityTimeTick((t) => t + 1);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Compute stats
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === 'ACTIVO').length;
  const inactiveUsers = users.filter((u) => u.status === 'INACTIVO').length;
  const blockedUsers = users.filter((u) => u.status === 'BLOQUEADO').length;

  const roleCounts: Record<UserRole, number> = useMemo(() => {
    return {
      ADMIN: users.filter((u) => u.role === 'ADMIN' && u.status === 'ACTIVO').length,
      DBA: users.filter((u) => u.role === 'DBA' && u.status === 'ACTIVO').length,
      OPERADOR: users.filter((u) => u.role === 'OPERADOR' && u.status === 'ACTIVO').length,
      LECTURA: users.filter((u) => u.role === 'LECTURA' && u.status === 'ACTIVO').length,
    };
  }, [users]);

  const statusCounts: Record<UserAccountStatus, number> = useMemo(() => {
    return {
      ACTIVO: activeUsers,
      INACTIVO: inactiveUsers,
      BLOQUEADO: blockedUsers,
    };
  }, [activeUsers, inactiveUsers, blockedUsers]);

  // Pie chart segments data
  const pieData = useMemo(() => {
    if (pieChartMode === 'role') {
      const activeTotal = Math.max(1, activeUsers);
      const roles: { key: UserRole; label: string; count: number; color: string }[] = [
        { key: 'ADMIN', label: 'Administradores', count: roleCounts.ADMIN, color: colors.indicador },
        { key: 'DBA', label: 'DBAs / Ingenieros', count: roleCounts.DBA, color: currentTheme === 'verde' ? '#10b981' : currentTheme === 'azul' ? '#38bdf8' : colors.indicador },
        { key: 'OPERADOR', label: 'Operadores NOC', count: roleCounts.OPERADOR, color: currentTheme === 'arena' ? '#b45309' : colors.texto },
        { key: 'LECTURA', label: 'Solo Lectura', count: roleCounts.LECTURA, color: colors.borde },
      ];
      return roles.map((r) => ({
        id: r.key,
        label: r.label,
        count: r.count,
        percentage: ((r.count / activeTotal) * 100).toFixed(1),
        color: r.color,
      }));
    } else {
      const allTotal = Math.max(1, totalUsers);
      const statuses: { key: UserAccountStatus; label: string; count: number; color: string }[] = [
        { key: 'ACTIVO', label: 'Activos', count: statusCounts.ACTIVO, color: colors.indicador },
        { key: 'INACTIVO', label: 'Inactivos', count: statusCounts.INACTIVO, color: colors.borde },
        { key: 'BLOQUEADO', label: 'Bloqueados', count: statusCounts.BLOQUEADO, color: colors.texto },
      ];
      return statuses.map((s) => ({
        id: s.key,
        label: s.label,
        count: s.count,
        percentage: ((s.count / allTotal) * 100).toFixed(1),
        color: s.color,
      }));
    }
  }, [pieChartMode, activeUsers, totalUsers, roleCounts, statusCounts, colors, currentTheme]);

  // Engine metrics & activity calculation
  const engineActivityData = useMemo(() => {
    const seed = [
      { engine: 'ORACLE' as EngineType, baseOps: 340, baseSessions: 18, qps: 1240 },
      { engine: 'SQL SERVER' as EngineType, baseOps: 260, baseSessions: 14, qps: 890 },
      { engine: 'POSTGRESQL' as EngineType, baseOps: 310, baseSessions: 16, qps: 1120 },
      { engine: 'MYSQL' as EngineType, baseOps: 190, baseSessions: 10, qps: 640 },
      { engine: 'MARIADB' as EngineType, baseOps: 140, baseSessions: 8, qps: 480 },
      { engine: 'MONGODB' as EngineType, baseOps: 220, baseSessions: 12, qps: 760 },
    ];

    return seed.map((item, idx) => {
      // Calculate how many users are authorized for this engine
      const authorizedUsers = users.filter((u) => u.assignedEngines.includes(item.engine));
      const activeAuthUsers = authorizedUsers.filter((u) => u.status === 'ACTIVO');

      // Variation based on tick
      const noise = ((activityTimeTick * 7 + idx * 13) % 15) - 7;
      const currentOps = Math.max(20, item.baseOps + noise * 4);
      const currentSessions = Math.max(2, item.baseSessions + (noise % 3));
      const activityPct = Math.min(100, Math.round((currentOps / 400) * 100));

      return {
        engine: item.engine,
        authorizedCount: authorizedUsers.length,
        activeAuthCount: activeAuthUsers.length,
        opsPerSec: currentOps,
        activeSessions: currentSessions,
        qps: item.qps + noise * 12,
        activityPct,
        health: 'OPTIMAL',
      };
    });
  }, [users, activityTimeTick]);

  // Environment distribution calculation
  const ambienteData = useMemo(() => {
    return AMBIENTES_LIST.map((amb, idx) => {
      // PROD has all active admins and DBAs, others have specific proportions
      let authCount = users.length;
      let activeCount = activeUsers;
      if (amb.id === 'PROD') {
        authCount = users.filter((u) => u.role === 'ADMIN' || u.role === 'DBA').length;
        activeCount = users.filter((u) => (u.role === 'ADMIN' || u.role === 'DBA') && u.status === 'ACTIVO').length;
      } else if (amb.id === 'DESARROLLO') {
        authCount = users.filter((u) => u.role !== 'LECTURA').length;
        activeCount = users.filter((u) => u.role !== 'LECTURA' && u.status === 'ACTIVO').length;
      } else if (amb.id === 'QA') {
        authCount = users.length;
        activeCount = activeUsers;
      }
      const trafficPct = Math.max(15, Math.min(95, 90 - idx * 12 + ((activityTimeTick + idx) % 5)));

      return {
        ...amb,
        authCount,
        activeCount,
        trafficPct,
      };
    });
  }, [users, activeUsers, activityTimeTick]);

  // SVG Pie chart math
  const pieCoordinates = useMemo(() => {
    const totalCount = pieData.reduce((acc, curr) => acc + curr.count, 0) || 1;
    let accumulatedAngle = -90; // Start at 12 o'clock

    return pieData.map((slice) => {
      const sliceAngle = (slice.count / totalCount) * 360;
      const startAngle = accumulatedAngle;
      const endAngle = accumulatedAngle + sliceAngle;
      accumulatedAngle += sliceAngle;

      // Inner and outer radii
      const cx = 110;
      const cy = 110;
      const rOuter = 85;
      const rInner = 52;

      const toRad = (deg: number) => (deg * Math.PI) / 180;

      const x1 = cx + rOuter * Math.cos(toRad(startAngle));
      const y1 = cy + rOuter * Math.sin(toRad(startAngle));
      const x2 = cx + rOuter * Math.cos(toRad(endAngle));
      const y2 = cy + rOuter * Math.sin(toRad(endAngle));

      const x3 = cx + rInner * Math.cos(toRad(endAngle));
      const y3 = cy + rInner * Math.sin(toRad(endAngle));
      const x4 = cx + rInner * Math.cos(toRad(startAngle));
      const y4 = cy + rInner * Math.sin(toRad(startAngle));

      const largeArc = sliceAngle > 180 ? 1 : 0;

      const pathData = slice.count === 0
        ? ''
        : sliceAngle >= 359.9
        ? `M ${cx} ${cy - rOuter} A ${rOuter} ${rOuter} 0 1 1 ${cx - 0.01} ${cy - rOuter} L ${cx - 0.01} ${cy - rInner} A ${rInner} ${rInner} 0 1 0 ${cx} ${cy - rInner} Z`
        : `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${largeArc} 0 ${x4} ${y4} Z`;

      return {
        ...slice,
        pathData,
      };
    });
  }, [pieData]);

  return (
    <div
      id="user-admin-overview-container"
      className="flex-1 flex flex-col h-full overflow-y-auto select-none"
      style={{
        backgroundColor: colors.fondo,
        color: colors.texto,
      }}
    >
      {/* 1. Header Banner */}
      <header
        id="user-admin-overview-header"
        className="px-5 py-3.5 border-b flex-shrink-0 shadow-xs z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
        style={{
          backgroundColor: colors.banner,
          borderColor: colors.borde,
        }}
      >
        <div className="flex items-center gap-3.5">
          <div
            className="p-2.5 rounded-xl border flex items-center justify-center shadow-xs"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.borde,
              color: colors.indicador,
            }}
          >
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black tracking-tight" style={{ color: colors.texto }}>
                TELEMETRÍA & CONTROL DE ACCESO DE USUARIOS
              </h1>
              <span
                className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full border"
                style={{
                  backgroundColor: `${colors.indicador}18`,
                  borderColor: `${colors.indicador}40`,
                  color: colors.indicador,
                }}
              >
                Mando Central RBAC
              </span>
            </div>
            <p className="text-[11px] font-medium opacity-75" style={{ color: colors.texto }}>
              Supervisión en vivo de usuarios activos por rol, estado, actividad por motor y políticas por ambiente
            </p>
          </div>
        </div>

        {/* Action Buttons: Button to Navigate to the Existing Full Management Interface, News Tips & New User */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {onNavigateToNewsTips && (
            <button
              id="btn-admin-open-news-tips"
              onClick={onNavigateToNewsTips}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer border hover:opacity-90"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.indicador,
                color: colors.indicador,
              }}
              title="Administrar las noticias, tips técnicos y certificaciones que rotan en la pantalla de Login"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Noticias & Tips BD (Login)</span>
            </button>
          )}

          <button
            id="btn-admin-open-create-user"
            onClick={onOpenCreateUserModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer border"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.borde,
              color: colors.texto,
            }}
          >
            <Users className="w-3.5 h-3.5 opacity-80" />
            <span>Nuevo Usuario</span>
          </button>

          {/* MAIN 'ADMINISTRAR' BUTTON REQUIRED BY THE USER */}
          <button
            id="btn-admin-navigate-to-manage"
            onClick={onNavigateToManage}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all shadow-md active:scale-98 cursor-pointer border"
            style={{
              backgroundColor: colors.indicador,
              borderColor: colors.indicador,
              color: themeDef.isDark ? (currentTheme === 'arena' || currentTheme === 'claro' ? '#ffffff' : '#040b18') : '#ffffff',
            }}
          >
            <Sliders className="w-4 h-4" />
            <span>Administrar Cuentas & Permisos</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="p-4 sm:p-5 space-y-4 sm:space-y-5 flex-1">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          <div
            className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
            style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">Total Cuentas</span>
            <span className="text-base font-black font-mono mt-1" style={{ color: colors.texto }}>
              {totalUsers}
            </span>
          </div>

          <div
            className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
            style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">Activos</span>
            <span className="text-base font-black font-mono mt-1" style={{ color: colors.indicador }}>
              {activeUsers} <span className="text-[10px] font-normal opacity-80">({((activeUsers / Math.max(1, totalUsers)) * 100).toFixed(0)}%)</span>
            </span>
          </div>

          <div
            className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
            style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">Inactivos / Bloq.</span>
            <span className="text-base font-black font-mono mt-1 opacity-80" style={{ color: colors.texto }}>
              {inactiveUsers + blockedUsers}
            </span>
          </div>

          <div
            className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
            style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-80" style={{ color: colors.indicador }}>
              Admins
            </span>
            <span className="text-base font-black font-mono mt-1" style={{ color: colors.indicador }}>
              {roleCounts.ADMIN}
            </span>
          </div>

          <div
            className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
            style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">DBAs</span>
            <span className="text-base font-black font-mono mt-1" style={{ color: colors.texto }}>
              {roleCounts.DBA}
            </span>
          </div>

          <div
            className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
            style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">Operadores</span>
            <span className="text-base font-black font-mono mt-1" style={{ color: colors.texto }}>
              {roleCounts.OPERADOR}
            </span>
          </div>

          <div
            className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
            style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">Solo Lectura</span>
            <span className="text-base font-black font-mono mt-1" style={{ color: colors.texto }}>
              {roleCounts.LECTURA}
            </span>
          </div>
        </div>

        {/* 2. CHARTS ROW: PIE CHART (PORCENTAJE DE USUARIOS ACTIVOS) & LIVE ACTIVITY CHART BY ENGINE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* A. PIE CHART CARD: Porcentaje de Usuarios Activos por Tipo de Usuario y Estado */}
          <div
            id="admin-pie-chart-card"
            className="lg:col-span-5 p-4 sm:p-5 rounded-2xl border shadow-xs flex flex-col justify-between"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.borde,
            }}
          >
            <div>
              {/* Header with Switch for Role / Status */}
              <div className="flex items-center justify-between gap-2 border-b pb-3 mb-3" style={{ borderColor: colors.borde }}>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg border" style={{ backgroundColor: colors.banner, borderColor: colors.borde, color: colors.indicador }}>
                    <PieIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xs font-black uppercase tracking-wide" style={{ color: colors.texto }}>
                      Distribución de Usuarios Activos
                    </h2>
                    <p className="text-[10px] opacity-75">
                      {pieChartMode === 'role' ? 'Ordenados por tipo de rol asignado' : 'Ordenados por estado de cuenta'}
                    </p>
                  </div>
                </div>

                {/* Switch Pills */}
                <div
                  className="flex items-center p-0.5 rounded-lg border text-[10px] font-bold"
                  style={{ backgroundColor: colors.banner, borderColor: colors.borde }}
                >
                  <button
                    onClick={() => setPieChartMode('role')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      pieChartMode === 'role' ? 'shadow-xs font-black' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: pieChartMode === 'role' ? colors.superficie : 'transparent',
                      color: pieChartMode === 'role' ? colors.indicador : colors.texto,
                      border: pieChartMode === 'role' ? `1px solid ${colors.borde}` : 'none',
                    }}
                  >
                    Por Tipo
                  </button>
                  <button
                    onClick={() => setPieChartMode('status')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      pieChartMode === 'status' ? 'shadow-xs font-black' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: pieChartMode === 'status' ? colors.superficie : 'transparent',
                      color: pieChartMode === 'status' ? colors.indicador : colors.texto,
                      border: pieChartMode === 'status' ? `1px solid ${colors.borde}` : 'none',
                    }}
                  >
                    Por Estado
                  </button>
                </div>
              </div>

              {/* Pie SVG + Center Stats & Breakdown */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5 py-2">
                {/* Donut Chart SVG */}
                <div className="relative flex items-center justify-center flex-shrink-0">
                  <svg width="220" height="220" viewBox="0 0 220 220" className="overflow-visible">
                    {/* Shadow Filter */}
                    <defs>
                      <filter id="pie-glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.4" />
                      </filter>
                    </defs>

                    {/* Donut Slices */}
                    {pieCoordinates.map((slice, idx) => {
                      const isHovered = hoveredSlice === slice.id;
                      const opacity = isHovered ? 1 : 0.9;
                      return (
                        <path
                          key={slice.id}
                          d={slice.pathData}
                          fill={slice.color}
                          fillOpacity={opacity}
                          stroke={colors.superficie}
                          strokeWidth="2.5"
                          className="transition-all duration-200 cursor-pointer hover:opacity-100"
                          style={{
                            transform: isHovered ? 'scale(1.03)' : 'scale(1)',
                            transformOrigin: '110px 110px',
                          }}
                          onMouseEnter={() => setHoveredSlice(slice.id)}
                          onMouseLeave={() => setHoveredSlice(null)}
                        >
                          <title>{`${slice.label}: ${slice.count} (${slice.percentage}%)`}</title>
                        </path>
                      );
                    })}

                    {/* Inner Circle Border */}
                    <circle
                      cx="110"
                      cy="110"
                      r="50"
                      fill="transparent"
                      stroke={colors.borde}
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  </svg>

                  {/* Center Text inside Donut */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-black font-mono leading-none" style={{ color: colors.texto }}>
                      {pieChartMode === 'role'
                        ? `${((activeUsers / Math.max(1, totalUsers)) * 100).toFixed(0)}%`
                        : `${activeUsers}/${totalUsers}`}
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-wider mt-1 opacity-75" style={{ color: colors.texto }}>
                      {pieChartMode === 'role' ? 'Usuarios Activos' : 'En Operación'}
                    </span>
                  </div>
                </div>

                {/* Legend & Breakdown List (Clickable to open connected telemetry) */}
                <div className="w-full sm:w-auto flex-1 space-y-2">
                  {pieData.map((item) => {
                    const isHovered = hoveredSlice === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          if (onOpenConnectedTelemetry) {
                            onOpenConnectedTelemetry({
                              type: pieChartMode === 'role' ? 'role' : 'role',
                              value: item.id,
                            });
                          }
                        }}
                        onMouseEnter={() => setHoveredSlice(item.id)}
                        onMouseLeave={() => setHoveredSlice(null)}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer group ${
                          isHovered ? 'shadow-md translate-x-1 ring-1' : 'opacity-90 hover:opacity-100 hover:shadow-xs'
                        }`}
                        style={{
                          backgroundColor: isHovered ? colors.banner : colors.fondo,
                          borderColor: isHovered ? colors.indicador : colors.borde,
                        }}
                        title={`Click para abrir telemetría y usuarios conectados con rol ${item.label}`}
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="font-bold text-[11px] group-hover:underline" style={{ color: colors.texto }}>
                              {item.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-black text-xs" style={{ color: colors.texto }}>
                              {item.count} <span className="text-[10px] font-medium opacity-60">({item.percentage}%)</span>
                            </span>
                            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: colors.indicador }} />
                          </div>
                        </div>

                        {/* Visual Progress Bar */}
                        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: `${colors.borde}80` }}>
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${item.percentage}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Card Footer Summary */}
            <div
              className="mt-3 pt-2.5 border-t flex items-center justify-between text-[10px] font-medium opacity-75"
              style={{ borderColor: colors.borde }}
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" style={{ color: colors.indicador }} />
                <span>Políticas de expiración de sesiones: 8 hrs</span>
              </span>
              <span className="font-mono">Total {totalUsers} Registros</span>
            </div>
          </div>

          {/* B. LIVE USER ACTIVITY BY ENGINE (ACTIVIDAD DE LOS USUARIOS EN VIVO POR MOTOR) */}
          <div
            id="admin-live-activity-by-engine-card"
            className="lg:col-span-7 p-4 sm:p-5 rounded-2xl border shadow-xs flex flex-col justify-between"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.borde,
            }}
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between gap-2 border-b pb-3 mb-3" style={{ borderColor: colors.borde }}>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg border" style={{ backgroundColor: colors.banner, borderColor: colors.borde, color: colors.indicador }}>
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xs font-black uppercase tracking-wide" style={{ color: colors.texto }}>
                        Actividad de Usuarios en Vivo por Motor
                      </h2>
                      <span
                        className="flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full animate-pulse border"
                        style={{
                          backgroundColor: `${colors.indicador}20`,
                          borderColor: `${colors.indicador}50`,
                          color: colors.indicador,
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors.indicador }} />
                        En Vivo
                      </span>
                    </div>
                    <p className="text-[10px] opacity-75">
                      Transacciones activas, consultas concurrentes y sesiones conectadas por motor de BD
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] font-mono opacity-75">
                  <Clock className="w-3 h-3" />
                  <span>Muestreo: 4s</span>
                </div>
              </div>

              {/* Engine Activity Bars Grid (Clickable to open connected telemetry) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {engineActivityData.map((item) => {
                  return (
                    <div
                      key={item.engine}
                      onClick={() => {
                        if (onOpenConnectedTelemetry) {
                          onOpenConnectedTelemetry({
                            type: 'engine',
                            value: item.engine,
                          });
                        }
                      }}
                      className="p-3 rounded-xl border flex flex-col justify-between gap-2 transition-all hover:scale-[1.01] hover:shadow-md cursor-pointer group"
                      style={{
                        backgroundColor: colors.fondo,
                        borderColor: colors.borde,
                      }}
                      title={`Click para abrir telemetría de usuarios conectados en ${item.engine}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-1 rounded border flex items-center justify-center group-hover:scale-105 transition-transform" style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}>
                            <EngineLogo engine={item.engine} size="sm" showText={false} isDark={isThemeDark(currentTheme)} className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black group-hover:underline" style={{ color: colors.texto }}>
                                {item.engine}
                              </span>
                              <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: colors.indicador }} />
                            </div>
                            <div className="text-[10px] opacity-70">
                              {item.activeAuthCount} usuarios activos ({item.authorizedCount} asignados)
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-black font-mono" style={{ color: colors.indicador }}>
                            {item.opsPerSec} ops/s
                          </span>
                          <span className="block text-[9px] font-mono opacity-60">
                            {item.activeSessions} sesiones
                          </span>
                        </div>
                      </div>

                      {/* Activity Bar */}
                      <div>
                        <div className="flex items-center justify-between text-[9px] font-mono mb-1 opacity-70">
                          <span>Carga operativa</span>
                          <span>{item.activityPct}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: `${colors.borde}80` }}>
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${item.activityPct}%`,
                              backgroundColor: colors.indicador,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer Summary Strip */}
            <div
              className="mt-3 pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-[10px] font-medium opacity-75"
              style={{ borderColor: colors.borde }}
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.indicador }} />
                <span>Monitoreo de conexiones activas en tiempo real</span>
              </div>
              <button
                onClick={onNavigateToManage}
                className="flex items-center gap-1 font-bold transition-all hover:underline cursor-pointer"
                style={{ color: colors.indicador }}
              >
                <span>Ver permisos por motor</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* 3. BANNER DE MOTORES (ENGINES BANNER) */}
        <div
          id="admin-engines-banner-container"
          className="p-4 sm:p-5 rounded-2xl border shadow-xs"
          style={{
            backgroundColor: colors.superficie,
            borderColor: colors.borde,
          }}
        >
          <div className="flex items-center justify-between gap-2 border-b pb-3 mb-3.5" style={{ borderColor: colors.borde }}>
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg border" style={{ backgroundColor: colors.banner, borderColor: colors.borde, color: colors.indicador }}>
                <Server className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-black uppercase tracking-wide" style={{ color: colors.texto }}>
                  Banner de Motores de Base de Datos
                </h2>
                <p className="text-[10px] opacity-75">
                  Resumen de motores soportados, privilegios habilitados y volumen de usuarios autorizados
                </p>
              </div>
            </div>

            <span
              className="text-[10px] font-bold px-2.5 py-1 rounded-md border font-mono"
              style={{ backgroundColor: colors.banner, borderColor: colors.borde, color: colors.texto }}
            >
              6 Motores Integrados
            </span>
          </div>

          {/* 6 Engine Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {ENGINES_LIST.map((engine) => {
              const assigned = users.filter((u) => u.assignedEngines.includes(engine));
              const activeCount = assigned.filter((u) => u.status === 'ACTIVO').length;

              return (
                <div
                  key={engine}
                  onClick={() => {
                    if (onOpenConnectedTelemetry) {
                      onOpenConnectedTelemetry({
                        type: 'engine',
                        value: engine,
                      });
                    }
                  }}
                  className="p-3.5 rounded-xl border flex flex-col justify-between gap-3 transition-all hover:shadow-md hover:scale-[1.02] cursor-pointer group"
                  style={{
                    backgroundColor: colors.fondo,
                    borderColor: colors.borde,
                  }}
                  title={`Click para ver telemetría de ${engine}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="p-1.5 rounded-lg border group-hover:scale-105 transition-transform" style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}>
                      <EngineLogo engine={engine} size="sm" showText={false} isDark={isThemeDark(currentTheme)} className="w-5 h-5" />
                    </div>
                    <span
                      className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded border"
                      style={{
                        backgroundColor: `${colors.indicador}15`,
                        borderColor: `${colors.indicador}30`,
                        color: colors.indicador,
                      }}
                    >
                      ACTIVO
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-black tracking-tight group-hover:underline" style={{ color: colors.texto }}>
                        {engine}
                      </h3>
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: colors.indicador }} />
                    </div>
                    <div className="flex items-baseline justify-between mt-1 text-[11px]">
                      <span className="opacity-70">Usuarios:</span>
                      <span className="font-mono font-black" style={{ color: colors.texto }}>
                        {assigned.length}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between text-[11px] opacity-75">
                      <span>Operando:</span>
                      <span className="font-mono font-bold" style={{ color: colors.indicador }}>
                        {activeCount}
                      </span>
                    </div>
                  </div>

                  <div className="w-full pt-2 border-t" style={{ borderColor: colors.borde }}>
                    <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: `${colors.borde}80` }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(assigned.length / Math.max(1, totalUsers)) * 100}%`,
                          backgroundColor: colors.indicador,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. BANNER DE AMBIENTES (ENVIRONMENTS BANNER) */}
        <div
          id="admin-ambientes-banner-container"
          className="p-4 sm:p-5 rounded-2xl border shadow-xs"
          style={{
            backgroundColor: colors.superficie,
            borderColor: colors.borde,
          }}
        >
          <div className="flex items-center justify-between gap-2 border-b pb-3 mb-3.5" style={{ borderColor: colors.borde }}>
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg border" style={{ backgroundColor: colors.banner, borderColor: colors.borde, color: colors.indicador }}>
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-black uppercase tracking-wide" style={{ color: colors.texto }}>
                  Banner de Ambientes Operacionales
                </h2>
                <p className="text-[10px] opacity-75">
                  Control de aislamiento, políticas de seguridad y cobertura de usuarios por entorno
                </p>
              </div>
            </div>

            <span
              className="text-[10px] font-bold px-2.5 py-1 rounded-md border font-mono"
              style={{ backgroundColor: colors.banner, borderColor: colors.borde, color: colors.texto }}
            >
              6 Ambientes Definidos
            </span>
          </div>

          {/* Ambientes Grid (Clickable to open connected telemetry) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ambienteData.map((amb) => {
              return (
                <div
                  key={amb.id}
                  onClick={() => {
                    if (onOpenConnectedTelemetry) {
                      onOpenConnectedTelemetry({
                        type: 'ambiente',
                        value: amb.id,
                      });
                    }
                  }}
                  className="p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 transition-all hover:shadow-md hover:scale-[1.01] cursor-pointer group"
                  style={{
                    backgroundColor: colors.fondo,
                    borderColor: colors.borde,
                  }}
                  title={`Click para ver usuarios conectados en ambiente ${amb.label}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: colors.indicador }}
                      />
                      <h3 className="text-xs font-black tracking-tight group-hover:underline" style={{ color: colors.texto }}>
                        {amb.label}
                      </h3>
                    </div>
                    <span
                      className="text-[9px] font-bold px-2 py-0.5 rounded border"
                      style={{
                        backgroundColor: colors.banner,
                        borderColor: colors.borde,
                        color: colors.texto,
                      }}
                    >
                      {amb.securityLevel}
                    </span>
                  </div>

                  <p className="text-[10px] opacity-70 line-clamp-1">
                    {amb.desc}
                  </p>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t text-center text-[10px]" style={{ borderColor: colors.borde }}>
                    <div>
                      <span className="block opacity-60">Asignados</span>
                      <span className="font-mono font-black text-xs" style={{ color: colors.texto }}>
                        {amb.authCount}
                      </span>
                    </div>
                    <div>
                      <span className="block opacity-60">Activos</span>
                      <span className="font-mono font-black text-xs" style={{ color: colors.indicador }}>
                        {amb.activeCount}
                      </span>
                    </div>
                    <div>
                      <span className="block opacity-60">Tráfico</span>
                      <span className="font-mono font-black text-xs" style={{ color: colors.texto }}>
                        {amb.trafficPct}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. QUICK SHORTCUT BAR TO MANAGE */}
        <div
          className="p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs"
          style={{
            backgroundColor: colors.banner,
            borderColor: colors.borde,
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="p-2 rounded-lg border"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.indicador,
              }}
            >
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-black" style={{ color: colors.texto }}>
                ¿Deseas gestionar usuarios, editar permisos o dar de alta una nueva cuenta?
              </h3>
              <p className="text-[11px] opacity-75">
                Accede a la tabla completa de administración de usuarios, edición de roles, bloqueo de acceso y gestión RBAC.
              </p>
            </div>
          </div>

          <button
            onClick={onNavigateToManage}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black transition-all shadow-md active:scale-98 cursor-pointer border"
            style={{
              backgroundColor: colors.indicador,
              borderColor: colors.indicador,
              color: themeDef.isDark ? (currentTheme === 'arena' || currentTheme === 'claro' ? '#ffffff' : '#040b18') : '#ffffff',
            }}
          >
            <span>Ir a Gestión de Usuarios</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
