import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Users,
  Layers,
  ArrowRight,
  Filter,
  Lock,
  Activity,
  Server,
  FileCheck,
  Eye,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  Zap,
  RefreshCw,
  SlidersHorizontal,
  Table as TableIcon,
  LayoutGrid,
  FileWarning,
  ExternalLink,
  Cpu,
  Key,
} from 'lucide-react';
import { Host, EngineType, AmbienteType } from '../types';
import { ENGINES, ENGINE_CONFIGS } from '../data/databaseData';
import { AppTheme, getThemeClasses, THEMES } from '../utils/themeConfig';
import { EngineLogo, isThemeDark } from './EngineLogos';

interface SecurityLandingViewProps {
  hosts: Host[];
  currentTheme: AppTheme;
  activeAmbiente: AmbienteType;
  onSelectEngine: (engine: string) => void;
  onOpenGlobalSecurity: () => void;
}

interface EngineSecurityStats {
  totalHosts: number;
  complianceScore: number;
  activeFindings: number;
  totalUsers: number;
  lockedUsers: number;
  auditEvents24h: number;
  tdeStatus: 'Habilitado' | 'Parcial' | 'No configurado';
  tlsStatus: 'TLS 1.3' | 'TLS 1.2' | 'Sin Cifrar';
  privilegedUsersCount: number;
}

interface SecurityFinding {
  id: string;
  engine: EngineType;
  severity: 'ALTA' | 'MEDIA' | 'BAJA';
  title: string;
  description: string;
  targetHost: string;
  timestamp: string;
  ruleId: string;
}

const ENGINE_SECURITY_SPECS: Record<
  EngineType,
  {
    standard: 'CIS Benchmark v2.0' | 'STIG Hardening' | 'PCI-DSS / SOX';
    auditMechanism: string;
    encryptionMethod: string;
    vaultType: string;
    description: string;
    securityControls: { name: string; status: 'ok' | 'warn' | 'crit' }[];
  }
> = {
  ORACLE: {
    standard: 'STIG Hardening',
    auditMechanism: 'Unified Auditing & FGA (Fine-Grained Auditing)',
    encryptionMethod: 'TDE (Tablespace Data Encryption / Keystore)',
    vaultType: 'Oracle Key Vault / Auto-login Wallet',
    description: 'Auditoría unificada a nivel de kernel, perfiles de contraseña con PASSWORD_VERIFY_FUNCTION y privilegios SYSDBA.',
    securityControls: [
      { name: 'Unified Audit Kernel Policies', status: 'ok' },
      { name: 'TDE Master Encryption Key', status: 'ok' },
      { name: 'Data Redaction & Privileged Roles', status: 'ok' },
      { name: 'Remote OS Authentication (Off)', status: 'ok' },
    ],
  },
  POSTGRESQL: {
    standard: 'CIS Benchmark v2.0',
    auditMechanism: 'pgaudit extension & log_statement=ddl',
    encryptionMethod: 'pgcrypto / SSL TLSv1.3 & Encrypted Volumes',
    vaultType: 'HashiCorp Vault / Native SSL Certs',
    description: 'Inspección de pg_hba.conf, roles sin LOGIN, control de superusuarios y auditoría pgaudit.',
    securityControls: [
      { name: 'Extensión pgaudit Habilitada', status: 'ok' },
      { name: 'pg_hba.conf Restricción de Subredes', status: 'ok' },
      { name: 'SSL/TLSv1.3 Requerido', status: 'ok' },
      { name: 'Superuser Remote Login Lockdown', status: 'warn' },
    ],
  },
  MARIADB: {
    standard: 'PCI-DSS / SOX',
    auditMechanism: 'MariaDB Audit Plugin (SERVER_AUDIT)',
    encryptionMethod: 'InnoDB Data-at-Rest Encryption (Key file)',
    vaultType: 'File-key Management Plugin',
    description: 'Plugin de auditoría nativo para eventos CONNECT/QUERY/TABLE, contraseñas hash ed25519 y permisos GRANT.',
    securityControls: [
      { name: 'SERVER_AUDIT Plugin Activo', status: 'ok' },
      { name: 'Cifrado de Tablas InnoDB', status: 'ok' },
      { name: 'Autenticación ed25519', status: 'ok' },
      { name: 'Strict SQL Mode & No Anonymous', status: 'ok' },
    ],
  },
  MYSQL: {
    standard: 'CIS Benchmark v2.0',
    auditMechanism: 'MySQL Enterprise Audit / General Log',
    encryptionMethod: 'InnoDB Tablespace Encryption & keyring_file',
    description: 'Validación de usuarios anónimos, plugin auth_socket / caching_sha2_password y auditoría de accesos root.',
    vaultType: 'keyring_file / AWS KMS Keyring',
    securityControls: [
      { name: 'keyring_file Master Key OK', status: 'ok' },
      { name: 'caching_sha2_password en Logins', status: 'ok' },
      { name: 'Validación Usuario Anónimo (0)', status: 'ok' },
      { name: 'General Audit Log Activo', status: 'warn' },
    ],
  },
  MONGODB: {
    standard: 'PCI-DSS / SOX',
    auditMechanism: 'MongoDB Enterprise Audit Log (JSON filter)',
    encryptionMethod: 'WiredTiger Encryption at Rest & TLS/SSL',
    vaultType: 'KMIP / AWS KMS Master Key',
    description: 'Control de acceso basado en roles (RBAC), autenticación SCRAM-SHA-256 / x.509 y bloqueo de bind_ip 0.0.0.0.',
    securityControls: [
      { name: 'WiredTiger Encryption at Rest', status: 'ok' },
      { name: 'SCRAM-SHA-256 / x.509 Activo', status: 'ok' },
      { name: 'bindIp Restringido a Red Privada', status: 'ok' },
      { name: 'JSON Audit Filters Configurados', status: 'ok' },
    ],
  },
  'SQL SERVER': {
    standard: 'STIG Hardening',
    auditMechanism: 'SQL Server Audit Specification & CDC',
    encryptionMethod: 'TDE (Transparent Data Encryption) & Always Encrypted',
    vaultType: 'Azure Key Vault / EKM Provider',
    description: 'Políticas de auditoría a nivel de servidor/base de datos, logins SQL deshabilitados y roles sysadmin.',
    securityControls: [
      { name: 'TDE Database Encryption Key (DEK)', status: 'ok' },
      { name: 'Always Encrypted Column Master Keys', status: 'ok' },
      { name: 'Audit Specification a Nivel Servidor', status: 'ok' },
      { name: 'Deshabilitación Login SA por defecto', status: 'warn' },
    ],
  },
};

const SAMPLE_FINDINGS: SecurityFinding[] = [
  {
    id: 'SEC-101',
    engine: 'ORACLE',
    severity: 'ALTA',
    title: 'Intento de Acceso con Privilegio SYSDBA sin MFA',
    description: 'Conexión detectada desde IP de administración no enrolada en bastion host.',
    targetHost: '10.100.8.93 (P_BIPDB)',
    timestamp: 'Hace 8 min',
    ruleId: 'STIG-ORA-00234',
  },
  {
    id: 'SEC-102',
    engine: 'POSTGRESQL',
    severity: 'MEDIA',
    title: 'Rol Postgres con Login Remoto Directo Permitido',
    description: 'pg_hba.conf permite autenticación md5 en lugar de scram-sha-256.',
    targetHost: '10.100.8.105 (P_PGCORE)',
    timestamp: 'Hace 24 min',
    ruleId: 'CIS-PG-1.4.2',
  },
  {
    id: 'SEC-103',
    engine: 'SQL SERVER',
    severity: 'MEDIA',
    title: 'Certificado de Cifrado TDE próximo a expirar (18 días)',
    description: 'Se requiere rotación de Master Key y certificado de respaldo en EKM.',
    targetHost: '10.100.8.140 (P_SQLPROD)',
    timestamp: 'Hace 1 hora',
    ruleId: 'STIG-SQL-00812',
  },
  {
    id: 'SEC-104',
    engine: 'MARIADB',
    severity: 'BAJA',
    title: 'Contraseña de Usuario de Aplicación sin rotar (>90 días)',
    description: 'Usuario app_billing_srv no cumple política de expiración trimestral.',
    targetHost: '10.100.8.118 (P_MARIAGAL)',
    timestamp: 'Hace 3 horas',
    ruleId: 'PCI-DSS-8.2.4',
  },
];

export const SecurityLandingView: React.FC<SecurityLandingViewProps> = ({
  hosts,
  currentTheme,
  activeAmbiente,
  onSelectEngine,
  onOpenGlobalSecurity,
}) => {
  const t = getThemeClasses(currentTheme);
  const [standardFilter, setStandardFilter] = useState<'TODOS' | 'CIS' | 'STIG' | 'PCI' | 'HALLAZGOS'>('TODOS');
  const [viewMode, setViewMode] = useState<'CARDS' | 'MATRIX'>('CARDS');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [selectedFinding, setSelectedFinding] = useState<SecurityFinding | null>(null);

  // Filter hosts by active ambiente
  const ambienteHosts = useMemo(() => {
    if (activeAmbiente === 'GENERAL') return hosts;
    return hosts.filter((h) => h.ambiente === activeAmbiente);
  }, [hosts, activeAmbiente]);

  // Compute security statistics per engine
  const engineSecurityStats = useMemo(() => {
    const stats: Record<EngineType, EngineSecurityStats> = {
      ORACLE: { totalHosts: 0, complianceScore: 98, activeFindings: 1, totalUsers: 34, lockedUsers: 3, auditEvents24h: 21650, tdeStatus: 'Habilitado', tlsStatus: 'TLS 1.3', privilegedUsersCount: 4 },
      POSTGRESQL: { totalHosts: 0, complianceScore: 91, activeFindings: 2, totalUsers: 22, lockedUsers: 2, auditEvents24h: 6030, tdeStatus: 'Habilitado', tlsStatus: 'TLS 1.3', privilegedUsersCount: 2 },
      MARIADB: { totalHosts: 0, complianceScore: 88, activeFindings: 1, totalUsers: 18, lockedUsers: 1, auditEvents24h: 3190, tdeStatus: 'Habilitado', tlsStatus: 'TLS 1.2', privilegedUsersCount: 2 },
      MYSQL: { totalHosts: 0, complianceScore: 94, activeFindings: 0, totalUsers: 15, lockedUsers: 1, auditEvents24h: 4890, tdeStatus: 'Habilitado', tlsStatus: 'TLS 1.3', privilegedUsersCount: 1 },
      MONGODB: { totalHosts: 0, complianceScore: 96, activeFindings: 0, totalUsers: 12, lockedUsers: 0, auditEvents24h: 2420, tdeStatus: 'Habilitado', tlsStatus: 'TLS 1.3', privilegedUsersCount: 2 },
      'SQL SERVER': { totalHosts: 0, complianceScore: 92, activeFindings: 1, totalUsers: 28, lockedUsers: 4, auditEvents24h: 8940, tdeStatus: 'Habilitado', tlsStatus: 'TLS 1.3', privilegedUsersCount: 3 },
    };

    ENGINES.forEach((eng) => {
      const engHosts = ambienteHosts.filter((h) => h.motor === eng);
      const totalHosts = engHosts.length;
      if (totalHosts === 0) {
        stats[eng].totalHosts = 0;
        stats[eng].complianceScore = 100;
        stats[eng].activeFindings = 0;
      } else {
        stats[eng].totalHosts = totalHosts;
      }
    });

    return stats;
  }, [ambienteHosts]);

  // Global security KPI totals
  const globalSecuritySummary = useMemo(() => {
    let totalScoreSum = 0;
    let activeEnginesCount = 0;
    let totalFindings = 0;
    let totalUsersCount = 0;
    let totalLockedUsersCount = 0;
    let totalEvents24h = 0;
    let totalPrivileged = 0;

    ENGINES.forEach((eng) => {
      const s = engineSecurityStats[eng];
      if (s.totalHosts > 0) {
        totalScoreSum += s.complianceScore;
        activeEnginesCount += 1;
      }
      totalFindings += s.activeFindings;
      totalUsersCount += s.totalUsers;
      totalLockedUsersCount += s.lockedUsers;
      totalEvents24h += s.auditEvents24h;
      totalPrivileged += s.privilegedUsersCount;
    });

    const avgCompliance = activeEnginesCount > 0 ? Math.round(totalScoreSum / activeEnginesCount) : 94;

    return {
      avgCompliance,
      totalFindings,
      totalUsersCount,
      totalLockedUsersCount,
      totalEvents24h,
      totalPrivileged,
    };
  }, [engineSecurityStats]);

  // Filtered engines list
  const filteredEngines = useMemo(() => {
    return ENGINES.filter((eng) => {
      const meta = ENGINE_SECURITY_SPECS[eng];
      const stats = engineSecurityStats[eng];
      if (standardFilter === 'TODOS') return true;
      if (standardFilter === 'HALLAZGOS') return stats.activeFindings > 0;
      if (standardFilter === 'CIS') return meta.standard.includes('CIS');
      if (standardFilter === 'STIG') return meta.standard.includes('STIG');
      if (standardFilter === 'PCI') return meta.standard.includes('PCI');
      return true;
    });
  }, [standardFilter, engineSecurityStats]);

  const handleRunSecurityScan = () => {
    setIsScanning(true);
    setScanMessage('Iniciando escaneo de políticas CIS / STIG en la flota...');
    setTimeout(() => {
      setScanMessage('Verificando llaves de cifrado TDE y certificados TLS...');
    }, 900);
    setTimeout(() => {
      setScanMessage('Auditoría de privilegios completada. 0 vulnerabilidades críticas nuevas.');
    }, 1800);
    setTimeout(() => {
      setIsScanning(false);
      setScanMessage(null);
    }, 3200);
  };

  return (
    <div className={`flex-1 flex flex-col ${t.pageBg} ${t.pageText} overflow-y-auto p-4 sm:p-6 select-none`}>
      {/* 1. Header Section - Dedicated SOC / Compliance Command Center */}
      <div className={`p-4 sm:p-5 rounded-2xl ${currentTheme === 'azul' ? 'bg-white border border-slate-200 text-[#0f172a]' : `${t.cardBg} border ${t.tableBorder}`} shadow-xs mb-4`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span
                className="p-2 rounded-xl border flex items-center justify-center"
                style={{
                  backgroundColor: `${t.colors.indicador}18`,
                  borderColor: `${t.colors.indicador}40`,
                  color: t.colors.indicador,
                }}
              >
                <ShieldCheck className="w-6 h-6" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className={`text-xl sm:text-2xl font-extrabold ${currentTheme === 'azul' ? 'text-slate-900' : t.cardTitle} tracking-tight`}>
                    Centro de Seguridad & Auditoría de Bases de Datos
                  </h1>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      currentTheme === 'azul' ? 'bg-slate-100 border border-slate-300 text-slate-800' : `${t.cardInnerBg} border ${t.tableBorder}`
                    }`}
                    style={{ color: currentTheme === 'azul' ? undefined : t.colors.indicador }}
                  >
                    {activeAmbiente}
                  </span>
                </div>
                <p className={`text-xs sm:text-sm ${currentTheme === 'azul' ? 'text-slate-600' : t.cardSubtext} mt-0.5`}>
                  Supervisión de postura de seguridad (CSPM/DSPM), auditoría unificada de kernel, cifrado en reposo y cumplimiento normativo.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleRunSecurityScan}
              disabled={isScanning}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg ${t.btnSecondary} text-xs font-bold cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} style={{ color: t.colors.indicador }} />
              <span>{isScanning ? 'Escaneando Flota...' : 'Ejecutar Escaneo CIS/STIG'}</span>
            </button>

            <button
              onClick={onOpenGlobalSecurity}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${t.btnPrimary} text-xs font-bold shadow-md cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]`}
            >
              <Layers className="w-4 h-4" />
              <span>Consola Global de Auditoría</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Dynamic Scan Banner */}
        {scanMessage && (
          <div
            className={`mt-3 p-2.5 rounded-lg border text-xs font-bold flex items-center gap-2 animate-pulse`}
            style={{
              backgroundColor: `${t.colors.indicador}12`,
              borderColor: `${t.colors.indicador}35`,
              color: t.colors.indicador,
            }}
          >
            <Activity className="w-4 h-4 animate-spin" />
            <span>{scanMessage}</span>
          </div>
        )}
      </div>

      {/* 2. Security KPI Ribbon (Adaptive Theme Palette) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-4">
        {/* KPI 1: Score de Cumplimiento Global */}
        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Score Cumplimiento</span>
            <FileCheck className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black" style={{ color: t.colors.indicador }}>
              {globalSecuritySummary.avgCompliance}%
            </span>
            <span className={`text-[11px] ${t.cardSubtext}`}>Enterprise Posture</span>
          </div>
        </div>

        {/* KPI 2: Hallazgos de Seguridad */}
        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Desviaciones Activas</span>
            <ShieldAlert className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black ${t.cardTitle}`}>
              {globalSecuritySummary.totalFindings}
            </span>
            <span className={`text-[11px] ${t.cardSubtext}`}>en {filteredEngines.length} motores</span>
          </div>
        </div>

        {/* KPI 3: Cuentas Privilegiadas (DBA/Root) */}
        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Cuentas Privilegiadas</span>
            <Key className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black ${t.cardTitle}`}>
              {globalSecuritySummary.totalPrivileged}
            </span>
            <span className={`text-[11px] ${t.cardSubtext}`}>roles SYSDBA/root</span>
          </div>
        </div>

        {/* KPI 4: Usuarios Bloqueados / Inactivos */}
        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Cuentas Bloqueadas</span>
            <Lock className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black ${t.cardTitle}`}>
              {globalSecuritySummary.totalLockedUsersCount}
            </span>
            <span className={`text-[11px] ${t.cardSubtext}`}>de {globalSecuritySummary.totalUsersCount} usuarios</span>
          </div>
        </div>

        {/* KPI 5: Eventos de Auditoría (24h) */}
        <div className={`${t.cardBg} p-3.5 rounded-xl border ${t.tableBorder} shadow-2xs flex flex-col justify-between col-span-2 sm:col-span-1`}>
          <div className="flex items-center justify-between text-xs">
            <span className={t.cardSubtext}>Eventos Auditados</span>
            <Activity className="w-4 h-4" style={{ color: t.colors.indicador }} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black tracking-tight ${t.cardTitle}`}>
              {globalSecuritySummary.totalEvents24h.toLocaleString()}
            </span>
            <span className={`text-[11px] ${t.cardSubtext}`}>parseados 24h</span>
          </div>
        </div>
      </div>

      {/* 3. Main Operational Security View: 2/3 Matrix/Cards + 1/3 SOC Realtime Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* Left Column (8 of 12) - Engine Security Command Grid */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          {/* Sub-toolbar: Framework Filters & View Mode Switcher */}
          <div className={`${t.cardBg} p-3 rounded-xl border ${t.tableBorder} flex flex-wrap items-center justify-between gap-2 shadow-xs`}>
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
              <span className={`text-[11px] font-bold ${t.cardSubtext} uppercase tracking-wider mr-1 flex items-center gap-1`}>
                <Filter className="w-3.5 h-3.5" />
                Estándar:
              </span>
              {[
                { id: 'TODOS', label: 'Todos los Motores' },
                { id: 'CIS', label: 'CIS Benchmark' },
                { id: 'STIG', label: 'DoD STIG' },
                { id: 'PCI', label: 'PCI-DSS / SOX' },
                { id: 'HALLAZGOS', label: 'Con Desviaciones' },
              ].map((chip) => {
                const isSelected = standardFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    onClick={() => setStandardFilter(chip.id as any)}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? `${t.btnPrimary} shadow-xs`
                        : `${t.cardInnerBg} border ${t.tableBorder} ${t.cardSubtext} hover:${t.pageText}`
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* View Mode Toggle: Cards vs Tabular Matrix */}
            <div className={`flex items-center p-0.5 rounded-lg ${t.cardInnerBg} border ${t.tableBorder}`}>
              <button
                onClick={() => setViewMode('CARDS')}
                className={`p-1.5 rounded text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                  viewMode === 'CARDS'
                    ? `${t.btnPrimary} shadow-xs`
                    : `${t.cardSubtext} hover:${t.pageText}`
                }`}
                title="Vista Paneles de Seguridad"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tarjetas</span>
              </button>
              <button
                onClick={() => setViewMode('MATRIX')}
                className={`p-1.5 rounded text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                  viewMode === 'MATRIX'
                    ? `${t.btnPrimary} shadow-xs`
                    : `${t.cardSubtext} hover:${t.pageText}`
                }`}
                title="Vista Matriz de Conformidad"
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Matriz Técnica</span>
              </button>
            </div>
          </div>

          {/* View Mode 1: Cards View with Engine Security Profiles */}
          {viewMode === 'CARDS' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredEngines.map((engine) => {
                const spec = ENGINE_SECURITY_SPECS[engine];
                const stats = engineSecurityStats[engine];
                const engineLabel = ENGINE_CONFIGS[engine]?.label || engine;

                return (
                  <div
                    key={engine}
                    className={`flex flex-col justify-between p-4 rounded-xl ${t.cardBg} border ${t.tableBorder} hover:border-opacity-100 transition-all shadow-xs group`}
                  >
                    <div>
                      {/* Top Engine Header & Security Compliance Badge */}
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b" style={{ borderColor: `${t.colors.borde}60` }}>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded border uppercase tracking-wide`}
                            style={{
                              backgroundColor: `${t.colors.indicador}15`,
                              borderColor: `${t.colors.indicador}30`,
                              color: t.colors.indicador,
                            }}
                          >
                            {spec.standard}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-xs font-black px-2 py-0.5 rounded-full border"
                            style={{
                              backgroundColor: stats.complianceScore >= 95 ? `${t.colors.indicador}18` : undefined,
                              borderColor: stats.complianceScore >= 95 ? `${t.colors.indicador}40` : undefined,
                              color: stats.complianceScore >= 95 ? t.colors.indicador : undefined,
                            }}
                          >
                            {stats.complianceScore}% Score
                          </span>
                        </div>
                      </div>

                      {/* Engine Identity & Audit Profile */}
                      <div className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-24 flex items-center justify-center">
                            <EngineLogo
                              engine={engine}
                              size="sm"
                              showText={true}
                              isDark={isThemeDark(currentTheme)}
                            />
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-[11px] font-bold" style={{ color: t.colors.indicador }}>
                            {stats.auditEvents24h.toLocaleString()} evts/24h
                          </div>
                          <div className={`text-[10px] ${t.cardSubtext}`}>
                            {stats.totalUsers} usuarios ({stats.privilegedUsersCount} DBA)
                          </div>
                        </div>
                      </div>

                      {/* Security Controls Checklist */}
                      <div className={`p-2.5 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} space-y-1.5 text-xs`}>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className={t.cardSubtext}>Mecanismo Auditoría:</span>
                          <span className={`font-semibold truncate max-w-[180px] ${t.cardTitle}`} title={spec.auditMechanism}>
                            {spec.auditMechanism}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className={t.cardSubtext}>Cifrado en Reposo:</span>
                          <span className={`font-semibold truncate max-w-[180px] ${t.cardTitle}`} title={spec.encryptionMethod}>
                            {spec.encryptionMethod}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className={t.cardSubtext}>Bóveda de Llaves:</span>
                          <span className={`font-mono text-[10px] truncate max-w-[180px] ${t.cardSubtext}`}>
                            {spec.vaultType}
                          </span>
                        </div>
                      </div>

                      {/* Security Controls Mini Badges */}
                      <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                        {spec.securityControls.map((ctrl, idx) => (
                          <div
                            key={idx}
                            className={`px-2 py-1 rounded text-[10px] font-medium flex items-center gap-1.5 border truncate ${
                              ctrl.status === 'ok'
                                ? `${t.cardInnerBg} ${t.tableBorder}`
                                : 'bg-amber-500/10 border-amber-500/30 text-amber-500'
                            }`}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: ctrl.status === 'ok' ? t.colors.indicador : '#f59e0b' }}
                            />
                            <span className="truncate">{ctrl.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="mt-4 pt-2">
                      <button
                        onClick={() => onSelectEngine(engine)}
                        className={`w-full py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${t.btnPrimary} shadow-xs hover:scale-[1.01]`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Auditar Políticas ({engineLabel})</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-auto transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* View Mode 2: Security & Hardening Matrix Table */
            <div className={`rounded-xl ${t.cardBg} border ${t.tableBorder} overflow-hidden shadow-xs`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className={`${t.tableHeaderBg} border-b ${t.tableBorder}`}>
                      <th className="py-2.5 px-3 font-bold">Motor</th>
                      <th className="py-2.5 px-3 font-bold">Estándar</th>
                      <th className="py-2.5 px-3 font-bold">Score</th>
                      <th className="py-2.5 px-3 font-bold">Auditoría Kernel</th>
                      <th className="py-2.5 px-3 font-bold">Cifrado TDE</th>
                      <th className="py-2.5 px-3 font-bold">Cuentas DBA</th>
                      <th className="py-2.5 px-3 font-bold text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className={t.tableDivider}>
                    {filteredEngines.map((engine, i) => {
                      const spec = ENGINE_SECURITY_SPECS[engine];
                      const stats = engineSecurityStats[engine];
                      const rowBg = i % 2 === 0 ? t.tableRowEven : t.tableRowOdd;

                      return (
                        <tr key={engine} className={`${rowBg} transition-colors border-b ${t.tableBorder}`}>
                          <td className="py-2.5 px-3 font-bold">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: t.colors.indicador }}
                              />
                              <span>{engine}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${t.cardInnerBg} border ${t.tableBorder}`}>
                              {spec.standard}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-extrabold" style={{ color: t.colors.indicador }}>
                            {stats.complianceScore}%
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] truncate max-w-[150px]">
                            {spec.auditMechanism}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] truncate max-w-[140px]">
                            {spec.encryptionMethod}
                          </td>
                          <td className="py-2.5 px-3 font-semibold">
                            {stats.privilegedUsersCount} roles SYSDBA
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              onClick={() => onSelectEngine(engine)}
                              className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${t.btnPrimary}`}
                            >
                              Auditar
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Column (4 of 12) - SOC Realtime Feed & Compliance Matrix */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {/* Panel 1: Hallazgos & Desviaciones en Tiempo Real */}
          <div className={`${t.cardBg} p-4 rounded-xl border ${t.tableBorder} shadow-xs`}>
            <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: `${t.colors.borde}50` }}>
              <div className="flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" style={{ color: t.colors.indicador }} />
                <h3 className={`text-xs font-bold uppercase tracking-wider ${t.cardTitle}`}>
                  Hallazgos & Desviaciones Activas
                </h3>
              </div>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${t.cardInnerBg} border ${t.tableBorder}`}>
                {SAMPLE_FINDINGS.length} alertas
              </span>
            </div>

            <div className="space-y-2.5 mt-3">
              {SAMPLE_FINDINGS.map((finding) => {
                return (
                  <div
                    key={finding.id}
                    onClick={() => setSelectedFinding(finding)}
                    className={`p-2.5 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} hover:border-opacity-100 transition-all cursor-pointer`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-bold mb-1">
                      <span className="flex items-center gap-1" style={{ color: t.colors.indicador }}>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        {finding.engine} ({finding.targetHost})
                      </span>
                      <span className={t.cardSubtext}>{finding.timestamp}</span>
                    </div>

                    <div className={`text-xs font-bold ${t.cardTitle} line-clamp-1`}>
                      {finding.title}
                    </div>

                    <div className={`text-[11px] ${t.cardSubtext} line-clamp-2 mt-0.5`}>
                      {finding.description}
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-1 border-t" style={{ borderColor: `${t.colors.borde}40` }}>
                      <span className={`font-mono text-[9px] ${t.cardSubtext}`}>
                        Regla: {finding.ruleId}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectEngine(finding.engine);
                        }}
                        className="text-[10px] font-bold flex items-center gap-1 hover:underline"
                        style={{ color: t.colors.indicador }}
                      >
                        Inspeccionar
                        <ExternalLink className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Panel 2: Desglose por Estándar Normativo */}
          <div className={`${t.cardBg} p-4 rounded-xl border ${t.tableBorder} shadow-xs`}>
            <div className="flex items-center gap-1.5 pb-2 border-b" style={{ borderColor: `${t.colors.borde}50` }}>
              <FileCheck className="w-4 h-4" style={{ color: t.colors.indicador }} />
              <h3 className={`text-xs font-bold uppercase tracking-wider ${t.cardTitle}`}>
                Postura por Marco Normativo
              </h3>
            </div>

            <div className="space-y-3 mt-3 text-xs">
              {/* CIS Benchmark */}
              <div>
                <div className="flex justify-between items-center text-[11px] font-semibold mb-1">
                  <span>CIS Benchmark v2.0 (PostgreSQL, MySQL)</span>
                  <span className="font-bold" style={{ color: t.colors.indicador }}>93%</span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: `${t.colors.borde}50` }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: '93%', backgroundColor: t.colors.indicador }}
                  />
                </div>
              </div>

              {/* DoD STIG */}
              <div>
                <div className="flex justify-between items-center text-[11px] font-semibold mb-1">
                  <span>DoD STIG Hardening (Oracle, SQL Server)</span>
                  <span className="font-bold" style={{ color: t.colors.indicador }}>95%</span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: `${t.colors.borde}50` }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: '95%', backgroundColor: t.colors.indicador }}
                  />
                </div>
              </div>

              {/* PCI-DSS / SOX */}
              <div>
                <div className="flex justify-between items-center text-[11px] font-semibold mb-1">
                  <span>PCI-DSS & SOX Audit (MariaDB, MongoDB)</span>
                  <span className="font-bold" style={{ color: t.colors.indicador }}>92%</span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: `${t.colors.borde}50` }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: '92%', backgroundColor: t.colors.indicador }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Panel 3: Certificados TLS & Rotación de Llaves TDE */}
          <div className={`${t.cardBg} p-4 rounded-xl border ${t.tableBorder} shadow-xs`}>
            <div className="flex items-center gap-1.5 pb-2 border-b" style={{ borderColor: `${t.colors.borde}50` }}>
              <KeyRound className="w-4 h-4" style={{ color: t.colors.indicador }} />
              <h3 className={`text-xs font-bold uppercase tracking-wider ${t.cardTitle}`}>
                Bóveda de Cifrado & Certificados
              </h3>
            </div>

            <div className="space-y-2 mt-3 text-xs">
              <div className={`p-2 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.colors.indicador }} />
                  <div>
                    <div className="font-bold text-[11px]">Certificados SSL / TLS 1.3</div>
                    <div className={`text-[10px] ${t.cardSubtext}`}>Válidos (Próx. vencimiento: 18 días)</div>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${t.cardInnerBg} border ${t.tableBorder}`}>
                  6/6 Activos
                </span>
              </div>

              <div className={`p-2 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.colors.indicador }} />
                  <div>
                    <div className="font-bold text-[11px]">Master Keys TDE / Keystore</div>
                    <div className={`text-[10px] ${t.cardSubtext}`}>Rotación programada Q3-2026</div>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${t.cardInnerBg} border ${t.tableBorder}`}>
                  100% OK
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
