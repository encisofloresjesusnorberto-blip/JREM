import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  Key,
  UserX,
  AlertOctagon,
  Search,
  Filter,
  CheckCircle2,
  Terminal,
  Activity,
  UserCheck,
  Eye,
  RefreshCw,
  FileText,
  AlertTriangle,
  Fingerprint,
  ArrowLeft,
} from 'lucide-react';
import { Host, EngineType, AmbienteType } from '../types';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { DropdownPill } from './DropdownPill';
import { MobileSubmenuAccordion, MobileSubmenuItem } from './MobileSubmenuAccordion';
import { EngineLogo } from './EngineLogos';

interface SecurityAuditViewProps {
  hosts: Host[];
  currentTheme: AppTheme;
  activeAmbiente: AmbienteType;
  searchQuery?: string;
  initialEngine?: string;
  onBackToLanding?: () => void;
  onSelectHost?: (host: Host) => void;
  onOpenWorkspace?: (host: Host) => void;
}

interface AuditEvent {
  id: string;
  timestamp: string;
  dbName: string;
  host: string;
  user: string;
  clientIp: string;
  action: string;
  severity: 'CRITICAL' | 'WARN' | 'INFO';
  policy: 'SOX' | 'PCI-DSS' | 'CIS' | 'INTERNAL';
  details: string;
}

interface UserSecurityRecord {
  id: string;
  dbName: string;
  username: string;
  accountStatus: 'OPEN' | 'LOCKED' | 'EXPIRED';
  privileges: string;
  profile: string;
  createdDate: string;
  expiryDays: number;
  isDefaultPassword: boolean;
  tdeEncrypted: boolean;
}

export const SecurityAuditView: React.FC<SecurityAuditViewProps> = ({
  hosts,
  currentTheme,
  activeAmbiente,
  searchQuery = '',
  initialEngine = 'TODOS',
  onBackToLanding,
  onSelectHost,
  onOpenWorkspace,
}) => {
  const t = getThemeClasses(currentTheme);
  const [activeTab, setActiveTab] = useState<'EVENTS' | 'USERS' | 'COMPLIANCE'>('EVENTS');
  const [severityFilter, setSeverityFilter] = useState<string>('TODOS');
  const [selectedEngine, setSelectedEngine] = useState<string>(initialEngine);
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [auditMessage, setAuditMessage] = useState<string | null>(null);

  // Engine filter luminosity effect per theme (glow ONLY when selected or hovered)
  const getEngineFilterStyle = (isSelected: boolean) => {
    if (!isSelected) {
      switch (currentTheme) {
        case 'black':
          return 'bg-[#0d0d0f] border border-[#222226] text-[#94a3b8] hover:text-[#f8fafc] hover:border-[#52525b]';
        case 'ice':
          return 'bg-[#081326]/80 border border-[#132a47] text-[#94a3b8] hover:text-white hover:border-[#00f0ff]/60 hover:shadow-[0_0_8px_rgba(0,240,255,0.25)]';
        case 'bizarro':
          return 'bg-[#141822]/80 border border-[#2a313d] text-[#94a3b8] hover:text-white hover:border-[#cbd5e1]/60 hover:shadow-[0_0_8px_rgba(203,213,225,0.2)]';
        case 'verde':
          return 'bg-white border border-[#bbf7d0] text-[#064e3b] hover:bg-[#dcfce7] hover:border-[#065f46] font-semibold';
        case 'azul':
          return 'bg-[#042048]/60 border border-[#0d3670] text-cyan-200 hover:text-white hover:border-[#38bdf8]';
        case 'obscuro':
          return 'bg-[#141c28] border border-[#2a3648] text-slate-300 hover:text-white hover:border-[#34d399]';
        case 'claro':
          return 'bg-white border border-slate-300 text-slate-800 hover:border-[#002661]';
        case 'grafito':
          return 'bg-[#202329] border border-[#353a43] text-slate-300 hover:text-white hover:border-[#e8940c]';
        case 'arena':
          return 'bg-[#fcf8f0] border border-[#cbbe9e] text-[#3a2f22] hover:border-[#b46d0a]';
        case 'fuego':
          return 'bg-[#21242c] border border-[#c2410c]/55 text-[#fefce8]/80 hover:text-[#facc15] hover:border-[#facc15]';
        default:
          return 'bg-white border border-slate-300 text-slate-800';
      }
    }

    switch (currentTheme) {
      case 'black':
        return 'bg-[#18181b] text-[#f8fafc] border border-[#3f3f46] shadow-xs font-bold';
      case 'ice':
        return 'bg-[#0284c7] text-white border border-[#00f0ff]/60 shadow-[0_0_12px_rgba(0,240,255,0.45)] font-bold';
      case 'bizarro':
        return 'bg-[#334155] text-white border border-[#cbd5e1]/50 shadow-[0_0_10px_rgba(203,213,225,0.3)] font-bold';
      case 'verde':
        return 'bg-[#065f46] text-white border border-[#065f46] shadow-xs font-bold';
      case 'azul':
        return 'bg-[#0284c7] text-white border border-[#38bdf8] shadow-[0_0_12px_rgba(56,189,248,0.45)] font-bold';
      case 'obscuro':
        return 'bg-[#0e7440] text-white border border-[#34d399] shadow-[0_0_12px_rgba(52,211,153,0.45)] font-bold';
      case 'claro':
        return 'bg-[#002661] text-white border border-[#002661] font-bold';
      case 'grafito':
        return 'bg-[#e8940c] text-slate-950 border border-[#e8940c] shadow-[0_0_12px_rgba(232,148,12,0.45)] font-bold';
      case 'arena':
        return 'bg-[#b46d0a] text-white border border-[#b46d0a] shadow-[0_0_12px_rgba(180,109,10,0.35)] font-bold';
      case 'fuego':
        return 'bg-[#facc15] text-[#16181d] border border-[#facc15] shadow-[0_0_12px_rgba(250,204,21,0.35)] font-bold';
      default:
        return 'bg-slate-900 text-white font-bold';
    }
  };

  // Primary action button style per theme (glow ONLY on hover or active)
  const getSearchButtonStyle = () => {
    switch (currentTheme) {
      case 'black':
        return 'bg-[#18181b] hover:bg-[#27272a] text-[#e2e8f0] font-bold border border-[#3f3f46] hover:border-[#71717a] hover:shadow-[0_0_8px_rgba(203,213,225,0.15)] active:scale-98';
      case 'ice':
        return 'bg-[#0284c7] hover:bg-[#0369a1] text-white border border-[#00f0ff]/50 hover:shadow-[0_0_12px_rgba(0,240,255,0.45)] active:scale-98';
      case 'bizarro':
        return 'bg-[#334155] hover:bg-[#475569] text-white border border-[#cbd5e1]/40 hover:shadow-[0_0_10px_rgba(203,213,225,0.25)] active:scale-98';
      case 'verde':
        return 'bg-[#065f46] hover:bg-[#047857] text-white font-bold border border-[#065f46] shadow-xs active:scale-[0.98]';
      case 'azul':
        return 'bg-[#0284c7] hover:bg-[#0369a1] text-white border border-[#0284c7] hover:border-[#38bdf8] hover:shadow-[0_0_12px_rgba(56,189,248,0.45)] active:shadow-[0_0_14px_rgba(56,189,248,0.6)]';
      case 'obscuro':
        return 'bg-[#0e7440] hover:bg-[#15803d] text-white border border-[#0e7440] hover:border-[#34d399] hover:shadow-[0_0_12px_rgba(52,211,153,0.45)] active:shadow-[0_0_14px_rgba(52,211,153,0.6)]';
      case 'claro':
        return 'bg-[#002661] hover:bg-[#001c47] text-white border border-[#002661] hover:border-[#002661] hover:shadow-[0_0_10px_rgba(0,38,97,0.3)] active:scale-[0.98]';
      case 'grafito':
        return 'bg-[#e8940c] hover:bg-[#c77a06] text-slate-950 font-bold border border-[#e8940c] hover:border-[#f59e0b] hover:shadow-[0_0_12px_rgba(232,148,12,0.45)] active:shadow-[0_0_14px_rgba(232,148,12,0.6)]';
      case 'arena':
        return 'bg-[#b46d0a] hover:bg-[#925407] text-white font-bold border border-[#b46d0a] hover:border-[#d97706] hover:shadow-[0_0_12px_rgba(180,109,10,0.35)] active:shadow-[0_0_14px_rgba(180,109,10,0.5)]';
      case 'fuego':
        return 'bg-[#facc15] hover:bg-[#facc15]/90 text-[#16181d] font-bold border border-[#facc15] hover:shadow-[0_0_12px_rgba(250,204,21,0.4)] active:scale-[0.98]';
      default:
        return 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-900';
    }
  };

  // Tab button style per theme (glow ONLY when active or on hover)
  const getTabButtonStyle = (isActive: boolean) => {
    if (!isActive) {
      switch (currentTheme) {
        case 'black':
          return 'bg-[#0d0d0f] hover:bg-[#141416] text-[#94a3b8] hover:text-[#f8fafc] border border-[#222226] hover:border-[#52525b]';
        case 'ice':
          return 'bg-[#081326]/80 hover:bg-[#0c1f3d] text-[#94a3b8] hover:text-white border border-[#132a47] hover:border-[#00f0ff]/50';
        case 'bizarro':
          return 'bg-[#141822]/80 hover:bg-[#1e2533] text-[#94a3b8] hover:text-white border border-[#2a313d] hover:border-[#cbd5e1]/40';
        case 'verde':
          return 'bg-white hover:bg-[#dcfce7] text-[#064e3b] border border-[#bbf7d0] hover:border-[#065f46] font-semibold';
        case 'azul':
          return 'bg-[#042048]/60 border border-[#0d3670] text-slate-300 hover:text-white hover:border-[#38bdf8]';
        case 'obscuro':
          return 'bg-[#141c28] border border-[#2a3648] text-slate-300 hover:text-white hover:border-[#34d399]';
        case 'claro':
          return 'bg-white border border-slate-300 text-slate-800 hover:border-[#002661]';
        case 'grafito':
          return 'bg-[#202329] border border-[#353a43] text-slate-300 hover:text-white hover:border-[#e8940c]';
        case 'arena':
          return 'bg-[#fcf8f0] border border-[#cbbe9e] text-[#3a2f22] hover:border-[#b46d0a]';
        case 'fuego':
          return 'bg-[#21242c] hover:bg-[#2f1f18] border border-[#c2410c]/55 text-[#fefce8]/80 hover:text-[#facc15] hover:border-[#facc15]';
        default:
          return 'bg-white border border-slate-300 text-slate-800';
      }
    }

    switch (currentTheme) {
      case 'black':
        return 'bg-[#18181b] text-[#f8fafc] border border-[#3f3f46] shadow-xs font-bold';
      case 'ice':
        return 'bg-[#0284c7] text-white border border-[#00f0ff]/60 shadow-[0_0_12px_rgba(0,240,255,0.45)] font-bold';
      case 'bizarro':
        return 'bg-[#334155] text-white border border-[#cbd5e1]/50 shadow-[0_0_10px_rgba(203,213,225,0.3)] font-bold';
      case 'verde':
        return 'bg-[#065f46] text-white border border-[#065f46] shadow-xs font-bold';
      case 'azul':
        return 'bg-[#0284c7] text-white border border-[#38bdf8] shadow-[0_0_12px_rgba(56,189,248,0.45)] font-bold';
      case 'obscuro':
        return 'bg-[#0e7440] text-white border border-[#34d399] shadow-[0_0_12px_rgba(52,211,153,0.45)] font-bold';
      case 'claro':
        return 'bg-[#002661] text-white border border-[#002661] font-bold';
      case 'grafito':
        return 'bg-[#e8940c] text-slate-950 border border-[#e8940c] shadow-[0_0_12px_rgba(232,148,12,0.45)] font-bold';
      case 'arena':
        return 'bg-[#b46d0a] text-white border border-[#b46d0a] shadow-[0_0_12px_rgba(180,109,10,0.35)] font-bold';
      case 'fuego':
        return 'bg-[#facc15] text-[#16181d] border border-[#facc15] shadow-[0_0_12px_rgba(250,204,21,0.35)] font-bold';
      default:
        return 'bg-slate-900 text-white font-bold';
    }
  };

  const getGlowCardStyle = () => {
    switch (currentTheme) {
      case 'black':
        return 'border-[#222226] hover:border-[#52525b] hover:shadow-[0_0_8px_rgba(203,213,225,0.15)]';
      case 'ice':
        return 'border-[#132a47] hover:border-[#00f0ff]/60 hover:shadow-[0_0_12px_rgba(0,240,255,0.35)]';
      case 'bizarro':
        return 'border-[#2a313d] hover:border-[#cbd5e1]/60 hover:shadow-[0_0_10px_rgba(203,213,225,0.25)]';
      case 'verde':
        return 'border-[#bbf7d0] hover:border-[#065f46] hover:shadow-xs';
      case 'azul':
        return 'border-[#0b2a59] hover:border-[#38bdf8] hover:shadow-[0_0_12px_rgba(56,189,248,0.35)]';
      case 'obscuro':
        return 'border-[#1e293b] hover:border-[#34d399] hover:shadow-[0_0_12px_rgba(52,211,153,0.35)]';
      case 'claro':
        return 'border-slate-200 hover:border-[#002661] hover:shadow-[0_0_10px_rgba(0,38,97,0.2)]';
      case 'grafito':
        return 'border-[#353a43] hover:border-[#e8940c] hover:shadow-[0_0_12px_rgba(232,148,12,0.35)]';
      case 'arena':
        return 'border-[#cbbe9e] hover:border-[#b46d0a] hover:shadow-[0_0_12px_rgba(180,109,10,0.35)]';
      case 'fuego':
        return 'border-[#c2410c]/45 hover:border-[#facc15] hover:shadow-[0_0_12px_rgba(250,204,21,0.3)]';
      default:
        return 'border-slate-200';
    }
  };

  // Mocked audit events dynamically tied to hosts
  const auditEvents: AuditEvent[] = useMemo(() => {
    const events: AuditEvent[] = [];
    const now = new Date();
    hosts.forEach((h, idx) => {
      const timeStr = new Date(now.getTime() - idx * 120000).toLocaleTimeString();
      events.push(
        {
          id: `ev-${h.id}-1`,
          timestamp: timeStr,
          dbName: h.db,
          host: h.hostname,
          user: idx % 3 === 0 ? 'SYSTEM / SYSDBA' : 'APP_BACKOFFICE',
          clientIp: idx % 4 === 0 ? '192.168.1.144' : h.ip,
          action: idx % 4 === 0 ? 'FAILED_LOGIN (ORA-01017)' : 'PRIVILEGED_SELECT_CREDENTIALS',
          severity: idx % 4 === 0 ? 'CRITICAL' : idx % 2 === 0 ? 'WARN' : 'INFO',
          policy: idx % 2 === 0 ? 'SOX' : 'PCI-DSS',
          details: idx % 4 === 0 ? '5 intentos fallidos consecutivos en menos de 60s' : 'Acceso a tabla sensible CLIENTES_HASH_PAN',
        },
        {
          id: `ev-${h.id}-2`,
          timestamp: new Date(now.getTime() - (idx * 120000 + 45000)).toLocaleTimeString(),
          dbName: h.db,
          host: h.hostname,
          user: 'MONITORING_AGENT',
          clientIp: '10.100.8.93',
          action: 'HEALTH_CHECK_AUDIT_OK',
          severity: 'INFO',
          policy: 'CIS',
          details: 'Inspección periódica de integridad y tablespaces completada con éxito',
        }
      );
    });
    return events;
  }, [hosts]);

  const userSecurityRecords: UserSecurityRecord[] = useMemo(() => {
    return hosts.map((h, idx) => ({
      id: `usr-${h.id}`,
      dbName: h.db,
      username: idx % 2 === 0 ? 'ADMIN_JREM' : 'APP_USER_01',
      accountStatus: idx % 5 === 0 ? 'EXPIRED' : 'OPEN',
      privileges: idx % 2 === 0 ? 'DBA, SELECT_CATALOG_ROLE' : 'CONNECT, RESOURCE',
      profile: 'DEFAULT_SECURITY_PROFILE',
      createdDate: '2024-01-10',
      expiryDays: idx % 5 === 0 ? 0 : 45 + (idx % 10) * 12,
      isDefaultPassword: idx === 3,
      tdeEncrypted: true,
    }));
  }, [hosts]);

  const filteredEvents = useMemo(() => {
    return auditEvents.filter((ev) => {
      const matchHost = hosts.find((h) => h.db === ev.dbName);
      if (selectedEngine !== 'TODOS' && matchHost && matchHost.motor !== selectedEngine) return false;
      if (activeAmbiente !== 'GENERAL' && matchHost && matchHost.ambiente !== activeAmbiente) return false;
      if (severityFilter !== 'TODOS' && ev.severity !== severityFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ev.dbName.toLowerCase().includes(q) ||
          ev.user.toLowerCase().includes(q) ||
          ev.action.toLowerCase().includes(q) ||
          ev.clientIp.includes(q)
        );
      }
      return true;
    });
  }, [auditEvents, selectedEngine, activeAmbiente, severityFilter, searchQuery, hosts]);

  const stats = useMemo(() => {
    const total = filteredEvents.length;
    const critical = filteredEvents.filter((e) => e.severity === 'CRITICAL').length;
    const warns = filteredEvents.filter((e) => e.severity === 'WARN').length;
    const soxCount = filteredEvents.filter((e) => e.policy === 'SOX').length;
    return { total, critical, warns, soxCount };
  }, [filteredEvents]);

  const handleRunAuditScan = () => {
    setIsAuditing(true);
    setAuditMessage(null);
    setTimeout(() => {
      setIsAuditing(false);
      setAuditMessage('Auditoría SOX/PCI completada en 27 bases de datos: 0 privilegios no autorizados.');
      setTimeout(() => setAuditMessage(null), 5000);
    }, 1200);
  };

  return (
    <div className={`flex-1 flex flex-col ${t.pageBg} ${t.pageText} min-h-0 overflow-y-auto font-sans select-none scrollbar-thin`}>
      <div className="p-4 space-y-4 flex-1">
        {/* Controls Toolbar: Engine Selector, Audit Scanner and Tab Controls */}
        <div className={`${t.cardBg} rounded-xl p-3 border ${t.tableBorder} flex flex-wrap items-center justify-between gap-3 shadow-xs`}>
          {/* Mobile Dynamic Retractable Accordion Submenu */}
          <div className="flex md:hidden items-center gap-1.5 w-full">
            {onBackToLanding && (
              <button
                onClick={onBackToLanding}
                className={`h-8 px-2 rounded-md text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 ${
                  currentTheme === 'fuego'
                    ? 'bg-[#facc15] text-[#16181d] border border-[#facc15]'
                    : `${t.cardInnerBg} border ${t.tableBorder} ${t.pageText}`
                } hover:opacity-85 transition-opacity`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver</span>
              </button>
            )}

            <div className="flex-1 min-w-0">
              <MobileSubmenuAccordion
                items={[
                  {
                    id: 'motor',
                    label: 'Motor',
                    shortLabel: 'Motor',
                    value: selectedEngine,
                    displayValue: selectedEngine,
                    options: [
                      { id: 'TODOS', label: 'Todos' },
                      { id: 'ORACLE', label: 'Oracle' },
                      { id: 'POSTGRESQL', label: 'PostgreSQL' },
                      { id: 'MYSQL', label: 'MySQL' },
                      { id: 'MARIADB', label: 'MariaDB' },
                      { id: 'SQL SERVER', label: 'SQL Server' },
                      { id: 'MONGODB', label: 'MongoDB' },
                    ],
                    onSelect: (eng) => setSelectedEngine(eng),
                  },
                  {
                    id: 'seccion',
                    label: 'Sección',
                    shortLabel: 'Secc',
                    value: activeTab,
                    displayValue: activeTab === 'EVENTS' ? 'Eventos' : 'Usuarios',
                    options: [
                      { id: 'EVENTS', label: 'Eventos' },
                      { id: 'USERS', label: `Usuarios (${userSecurityRecords.length})` },
                    ],
                    onSelect: (tab) => setActiveTab(tab as any),
                  },
                  ...(activeTab === 'EVENTS'
                    ? [
                        {
                          id: 'severidad',
                          label: 'Severidad',
                          shortLabel: 'Sev',
                          value: severityFilter,
                          displayValue:
                            severityFilter === 'TODOS'
                              ? 'Todas'
                              : severityFilter === 'CRITICAL'
                              ? 'Crítico'
                              : severityFilter === 'WARN'
                              ? 'Alerta'
                              : 'Info',
                          options: [
                            { id: 'TODOS', label: 'Todas' },
                            { id: 'CRITICAL', label: 'Crítico' },
                            { id: 'WARN', label: 'Alerta' },
                            { id: 'INFO', label: 'Info' },
                          ],
                          onSelect: (sev: string) => setSeverityFilter(sev),
                        },
                      ]
                    : []),
                ]}
                theme={currentTheme}
                title="Seguridad"
              />
            </div>

            <button
              onClick={handleRunAuditScan}
              disabled={isAuditing}
              className={`h-8 px-2 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0 ${getSearchButtonStyle()}`}
              title="Escanear Auditoría"
            >
              <RefreshCw className={`w-3 h-3 ${isAuditing ? 'animate-spin' : ''}`} />
              <span className="hidden xs:inline">{isAuditing ? '...' : 'Scan'}</span>
            </button>
          </div>

          {/* Desktop Engine Selector with Theme Luminosity Effect */}
          <div className="hidden md:flex items-center gap-1.5 overflow-x-auto py-0.5">
            {onBackToLanding && (
              <button
                onClick={onBackToLanding}
                className={`h-8 px-2.5 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer ${t.cardInnerBg} border ${t.tableBorder} ${t.pageText} hover:opacity-85 transition-opacity mr-1`}
                title="Volver a la selección de motores de Auditoría"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Motores</span>
              </button>
            )}
            {['TODOS', 'ORACLE', 'POSTGRESQL', 'MYSQL', 'MARIADB', 'SQL SERVER', 'MONGODB'].map((eng) => (
              <button
                key={eng}
                onClick={() => setSelectedEngine(eng)}
                className={`h-8 px-2.5 rounded-md text-[11px] font-mono transition-all cursor-pointer flex items-center ${getEngineFilterStyle(
                  selectedEngine === eng
                )}`}
              >
                {eng}
              </button>
            ))}
          </div>

          {/* Desktop Action & Tab Controls */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={handleRunAuditScan}
              disabled={isAuditing}
              className={`h-8 px-3.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer flex-shrink-0 ${getSearchButtonStyle()}`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isAuditing ? 'animate-spin' : ''}`} />
              <span>{isAuditing ? 'Escaneando...' : 'Escanear'}</span>
            </button>

            <button
              onClick={() => setActiveTab('EVENTS')}
              className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${getTabButtonStyle(
                activeTab === 'EVENTS'
              )}`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Eventos en Tiempo Real</span>
            </button>
            <button
              onClick={() => setActiveTab('USERS')}
              className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${getTabButtonStyle(
                activeTab === 'USERS'
              )}`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Usuarios ({userSecurityRecords.length})</span>
            </button>

            {/* Severity Filter in Tab Row */}
            {activeTab === 'EVENTS' && (
              <div className={`flex items-center gap-1 pl-2 border-l ${t.tableBorder}`}>
                {['TODOS', 'CRITICAL', 'WARN', 'INFO'].map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setSeverityFilter(sev)}
                    className={`h-8 px-2 rounded text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center ${
                      severityFilter === sev
                        ? getTabButtonStyle(true)
                        : getTabButtonStyle(false)
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {auditMessage && (
          <div className="bg-emerald-500/15 border border-emerald-500/30 px-4 py-2 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2 rounded-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{auditMessage}</span>
          </div>
        )}

        {/* Tab 1: Realtime Events */}
        {activeTab === 'EVENTS' && (
          <div className={`${t.cardBg} rounded-xl border ${t.tableBorder} overflow-hidden shadow-xs`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className={`${t.tableHeaderBg}`}>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Hora</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Base de Datos</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Usuario</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>IP Cliente</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Acción Realizada</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Política</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Severidad</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Detalles</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.tableDivider}`}>
                  {filteredEvents.map((ev, idx) => (
                    <tr
                      key={ev.id}
                      className={`${idx % 2 === 0 ? t.tableRowEven : t.tableRowOdd} ${t.tableRowHover} transition-colors`}
                    >
                      <td className={`py-2.5 px-3 font-semibold ${t.tableRowText}`}>{ev.timestamp}</td>
                      <td className={`py-2.5 px-3 font-bold ${t.tableRowText}`}>{ev.dbName}</td>
                      <td className="py-2.5 px-3">
                        <span className={`font-bold ${t.tableRowText}`}>{ev.user}</span>
                      </td>
                      <td className={`py-2.5 px-3 font-semibold ${t.tableRowText}`}>{ev.clientIp}</td>
                      <td className={`py-2.5 px-3 font-bold ${t.tableRowText}`}>{ev.action}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder}`}>
                          {ev.policy}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        {ev.severity === 'CRITICAL' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                            CRÍTICO
                          </span>
                        )}
                        {ev.severity === 'WARN' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                            ALERTA
                          </span>
                        )}
                        {ev.severity === 'INFO' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                            INFO
                          </span>
                        )}
                      </td>
                      <td className={`py-2.5 px-3 text-[11px] font-medium ${t.cardSubtext}`}>{ev.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Users and Privileges */}
        {activeTab === 'USERS' && (
          <div className={`${t.cardBg} rounded-xl border ${t.tableBorder} overflow-hidden shadow-xs`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className={`${t.tableHeaderBg}`}>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Base de Datos</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Nombre de Usuario</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Estado Cuenta</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Roles / Privilegios</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Perfil Seguridad</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Expira en</th>
                    <th className={`py-2.5 px-3 font-bold ${t.tableHeaderText}`}>Cifrado TDE</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.tableDivider}`}>
                  {userSecurityRecords.map((u, idx) => (
                    <tr
                      key={u.id}
                      className={`${idx % 2 === 0 ? t.tableRowEven : t.tableRowOdd} ${t.tableRowHover} transition-colors`}
                    >
                      <td className={`py-2.5 px-3 font-bold ${t.tableRowText}`}>{u.dbName}</td>
                      <td className={`py-2.5 px-3 font-black ${t.tableRowText}`}>{u.username}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.accountStatus === 'OPEN'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {u.accountStatus}
                        </span>
                      </td>
                      <td className={`py-2.5 px-3 font-semibold ${t.tableRowText}`}>{u.privileges}</td>
                      <td className={`py-2.5 px-3 font-medium ${t.cardSubtext}`}>{u.profile}</td>
                      <td className="py-2.5 px-3">
                        {u.expiryDays === 0 ? (
                          <span className="text-rose-600 dark:text-rose-400 font-bold">EXPIRADA</span>
                        ) : (
                          <span className={`font-semibold ${t.tableRowText}`}>{u.expiryDays} días</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>AES-256</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
