import React, { useState, useMemo, useEffect } from 'react';
import { EngineType, AmbienteType, Host, UserAccount } from './types';
import { INITIAL_HOSTS, ENGINE_CONFIGS } from './data/databaseData';
import { MENU_TREE } from './data/menuTree';
import { INITIAL_USER_ACCOUNTS, getStoredAuthSession, setStoredAuthSession } from './data/userAccountsData';
import { TopNav } from './components/TopNav';
import { EngineHome } from './components/EngineHome';
import { IconRail } from './components/IconRail';
import { HostTable } from './components/HostTable';
import { DetailPanel } from './components/DetailPanel';
import { DatabaseWorkspace } from './components/DatabaseWorkspace';
import { WorkspaceTopNav } from './components/WorkspaceTopNav';
import { SqlQueryModal } from './components/SqlQueryModal';
import { PythonExporterModal } from './components/PythonExporterModal';
import { AssessmentModal } from './components/AssessmentModal';
import { LoadDialog } from './components/LoadDialog';
import { PerformanceOverviewModal } from './components/PerformanceOverviewModal';
import { ConfigurationHub } from './components/ConfigurationHub';
import { DataModelingHub } from './components/DataModelingHub';
import { AuditHub } from './components/AuditHub';
import { EngineLogo } from './components/EngineLogos';
import { NocGlobalDashboard } from './components/NocGlobalDashboard';
import { UpgradesPatchesView } from './components/UpgradesPatchesView';
import { UpgradesLandingView } from './components/UpgradesLandingView';
import { DatabaseUpgradeRunbookView } from './components/DatabaseUpgradeRunbookView';
import { StorageAdminView } from './components/StorageAdminView';
import { StorageLandingView } from './components/StorageLandingView';
import { SecurityAuditView } from './components/SecurityAuditView';
import { SecurityLandingView } from './components/SecurityLandingView';
import { ReportsHubView } from './components/ReportsHubView';
import { UserAdminView } from './components/UserAdminView';
import { TasksHubView } from './components/TasksHubView';
import { LoginScreen } from './components/LoginScreen';
import { Play, RotateCcw, Database, ShieldAlert, FileDown, CheckCircle2, Terminal, TrendingUp, Layers, Sliders, Shield, Activity, Server } from 'lucide-react';
import { AppTheme, THEMES, getThemeClasses } from './utils/themeConfig';

export default function App() {
  // Authentication & Session State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    return getStoredAuthSession();
  });

  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    setStoredAuthSession(user);
    if (user.role === 'LECTURA') {
      setIsHomeView(false);
      setViewMode('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setStoredAuthSession(null);
  };

  // Theme State: For new users, default is 'claro'. For returning users, use their last session theme.
  const [currentTheme, setCurrentTheme] = useState<AppTheme>(() => {
    const saved = localStorage.getItem('jrem_app_theme');
    const validThemes: AppTheme[] = ['verde', 'azul', 'obscuro', 'claro', 'grafito', 'arena', 'black', 'ice', 'bizarro', 'fuego', 'zafiro'];
    return saved && validThemes.includes(saved as AppTheme)
      ? (saved as AppTheme)
      : 'claro';
  });

  const t = getThemeClasses(currentTheme);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', currentTheme);
      const isDark = !['claro', 'verde', 'arena', 'zafiro'].some((light) => currentTheme.toLowerCase().includes(light));
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [currentTheme]);

  const handleSelectTheme = (theme: AppTheme) => {
    setCurrentTheme(theme);
    localStorage.setItem('jrem_app_theme', theme);
  };

  // Navigation & Filter States
  const [hosts, setHosts] = useState<Host[]>(INITIAL_HOSTS);
  const [activeEngine, setActiveEngine] = useState<EngineType>('ORACLE');
  const [activeAmbiente, setActiveAmbiente] = useState<AmbienteType>('GENERAL');
  const [viewMode, setViewMode] = useState<'dashboard' | 'inventory' | 'upgrades' | 'storage' | 'security' | 'reports' | 'admin' | 'tasks'>('dashboard');
  const [activeGroupIndex, setActiveGroupIndex] = useState<number>(0);
  const [activeSection, setActiveSection] = useState<string>('General');
  const [activeOption, setActiveOption] = useState<string>('Resumen general');
  const [selectedHost, setSelectedHost] = useState<Host | null>(INITIAL_HOSTS[0]);
  const [activeWorkspaceHost, setActiveWorkspaceHost] = useState<Host | null>(null);
  const [activeUpgradeHost, setActiveUpgradeHost] = useState<Host | null>(null);
  const [upgradesSelectedEngine, setUpgradesSelectedEngine] = useState<string | null>(null);
  const [storageSelectedEngine, setStorageSelectedEngine] = useState<string | null>(null);
  const [securitySelectedEngine, setSecuritySelectedEngine] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isHomeView, setIsHomeView] = useState<boolean>(true);

  // History tracking for back navigation (especially in Monitoreo dashboard)
  const [previousView, setPreviousView] = useState<{
    isHomeView: boolean;
    viewMode: 'dashboard' | 'inventory' | 'upgrades' | 'storage' | 'security' | 'reports' | 'admin' | 'tasks';
    engine: EngineType;
    section: string;
    option: string;
    workspaceHost: Host | null;
  }>({
    isHomeView: true,
    viewMode: 'inventory',
    engine: 'ORACLE',
    section: 'General',
    option: 'Resumen general',
    workspaceHost: null,
  });

  const handleOpenNocDashboard = () => {
    if (viewMode !== 'dashboard' || isHomeView) {
      setPreviousView({
        isHomeView,
        viewMode,
        engine: activeEngine,
        section: activeSection,
        option: activeOption,
        workspaceHost: activeWorkspaceHost,
      });
    }
    setIsHomeView(false);
    setViewMode('dashboard');
    setStatusMessage(`Monitoreo Global NOC - Motor: ${ENGINE_CONFIGS[activeEngine]?.label || activeEngine}`);
  };

  const handleGoBack = () => {
    // If in workspace, go back to inventory/dashboard
    if (activeWorkspaceHost) {
      setActiveWorkspaceHost(null);
      return;
    }

    // In Monitoreo dashboard, return to the state where the user was previously
    if (!previousView.isHomeView) {
      setIsHomeView(false);
      setViewMode(previousView.viewMode);
      setActiveEngine(previousView.engine);
      setActiveSection(previousView.section);
      setActiveOption(previousView.option);
      setActiveWorkspaceHost(previousView.workspaceHost);
      const modeLabel = previousView.viewMode === 'inventory' ? 'Inventario' : previousView.viewMode;
      setStatusMessage(`Regresando a ${modeLabel} de ${ENGINE_CONFIGS[previousView.engine]?.label || previousView.engine}`);
    } else {
      // Return to home view
      setIsHomeView(true);
      setStatusMessage('Catálogo principal de Motores de Base de Datos');
    }
  };

  // Connection & Execution States
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Conectado al servidor maestro 10.100.8.93 (P_BIPDB / INVENTARIODB)'
  );
  const [logs, setLogs] = useState<string[]>([
    '--- Sesión SQL*Plus conectada en 10.100.8.93 ---',
    'SQL> ALTER SESSION SET CONTAINER=P_BIPDB;',
    'Session altered.',
    'SQL> SET LINESIZE 32767 PAGES 500;',
    'Catálogo cargado: 22 bases de datos registradas en INVENTARIODB.',
    'Listo para ejecutar diagnósticos y consultas por motor.',
  ]);

  // Modal Dialog States
  const [isSqlQueryModalOpen, setIsSqlQueryModalOpen] = useState<boolean>(false);
  const [isPythonExporterOpen, setIsPythonExporterOpen] = useState<boolean>(false);
  const [isAssessmentOpen, setIsAssessmentOpen] = useState<boolean>(false);
  const [isLoadDialogOpen, setIsLoadDialogOpen] = useState<boolean>(false);
  const [isPerformanceOverviewModalOpen, setIsPerformanceOverviewModalOpen] = useState<boolean>(false);
  const [isConfigurationHubOpen, setIsConfigurationHubOpen] = useState<boolean>(false);
  const [isDataModelingHubOpen, setIsDataModelingHubOpen] = useState<boolean>(false);
  const [isAuditHubOpen, setIsAuditHubOpen] = useState<boolean>(false);

  // Available sections and options for active engine
  const sections = useMemo(() => {
    return Object.keys(MENU_TREE[activeEngine] || {});
  }, [activeEngine]);

  const options = useMemo(() => {
    return (MENU_TREE[activeEngine] && MENU_TREE[activeEngine][activeSection]) || [];
  }, [activeEngine, activeSection]);

  // Filtered Hosts based on Engine, Environment, and Search Query
  const filteredHosts = useMemo(() => {
    return hosts.filter((h) => {
      // Motor filter
      if (h.motor !== activeEngine) return false;

      // Ambiente filter
      if (activeAmbiente !== 'GENERAL' && h.ambiente !== activeAmbiente) return false;

      // Search query filter (IP, DB, Hostname, Aplicativo, S.O.)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchIp = (h.ip || '').toLowerCase().includes(q);
        const matchDb = (h.db || '').toLowerCase().includes(q);
        const matchHost = (h.hostname || '').toLowerCase().includes(q);
        const matchApp = (h.aplicativo || '').toLowerCase().includes(q);
        const matchSo = (h.so || '').toLowerCase().includes(q);
        return matchIp || matchDb || matchHost || matchApp || matchSo;
      }

      return true;
    });
  }, [hosts, activeEngine, activeAmbiente, searchQuery]);

  // Calculated Stats for active filtered view
  const stats = useMemo(() => {
    const total = filteredHosts.length;
    const uniqueIps = new Set(filteredHosts.map((h) => h.ip)).size;
    const totalOk = filteredHosts.filter((h) => h.status === 'ok').length;
    const totalAlerts = filteredHosts.filter((h) => h.status === 'warn' || h.status === 'error').length;
    const racOrHaCount = filteredHosts.filter(
      (h) => ['SI', 'SÍ', 'YES', 'RAC'].includes((h.rac || '').toUpperCase().trim()) || Boolean(h.ha && h.ha !== 'NO')
    ).length;

    return { total, uniqueIps, totalOk, totalAlerts, racOrHaCount };
  }, [filteredHosts]);

  // Handlers
  const handleSelectEngine = (engine: EngineType) => {
    // Save current point before switching
    setPreviousView({
      isHomeView,
      viewMode,
      engine: activeEngine,
      section: activeSection,
      option: activeOption,
      workspaceHost: activeWorkspaceHost,
    });
    setActiveEngine(engine);
    setIsHomeView(false);
    setActiveWorkspaceHost(null);
    setViewMode('dashboard');
    const engSections = Object.keys(MENU_TREE[engine] || {});
    if (engSections.length > 0) {
      setActiveSection(engSections[0]);
      const engOpts = MENU_TREE[engine][engSections[0]] || [];
      setActiveOption(engOpts.length > 0 ? engOpts[0] : '');
    }
    setStatusMessage(`Motor activo: ${ENGINE_CONFIGS[engine].label} (${filteredHosts.length} hosts)`);
  };

  const handleSelectSection = (section: string) => {
    setActiveSection(section);
    const engOpts = (MENU_TREE[activeEngine] && MENU_TREE[activeEngine][section]) || [];
    setActiveOption(engOpts.length > 0 ? engOpts[0] : '');
    setStatusMessage(`${ENGINE_CONFIGS[activeEngine].label} › ${section}`);

    if (section === 'General') {
      setViewMode('dashboard');
    } else {
      setViewMode('inventory');
    }

    if (section === 'Modelado de BD') {
      setIsDataModelingHubOpen(true);
    } else if (section === 'Auditoría') {
      setIsAuditHubOpen(true);
    } else if (section === 'Configuración') {
      setIsConfigurationHubOpen(true);
    } else if (section === 'Performance') {
      setIsPerformanceOverviewModalOpen(true);
    }
  };

  const handleSelectOption = (option: string) => {
    setActiveOption(option);
    setStatusMessage(`${ENGINE_CONFIGS[activeEngine].label} › ${activeSection} › ${option}`);

    const optStr = option || '';
    if (optStr.includes('ERD') || optStr.includes('DDL') || optStr.includes('Modelado')) {
      setIsDataModelingHubOpen(true);
    } else if (optStr.includes('Audit') || optStr.includes('Auditoría') || optStr.includes('SOX') || optStr.includes('PCI')) {
      setIsAuditHubOpen(true);
    } else if (optStr.includes('Cadena de Conexión') || optStr.includes('Bóveda') || optStr.includes('Pool')) {
      setIsConfigurationHubOpen(true);
    }
  };

  const handleOpenInventory = () => {
    setIsHomeView(false);
    setViewMode('inventory');
    setActiveWorkspaceHost(null);
    setActiveGroupIndex(0);
    setIsSqlQueryModalOpen(false);
    setIsPythonExporterOpen(false);
    setIsAssessmentOpen(false);
    setIsLoadDialogOpen(false);
    setIsPerformanceOverviewModalOpen(false);
    setIsConfigurationHubOpen(false);
    setIsDataModelingHubOpen(false);
    setIsAuditHubOpen(false);
    setStatusMessage(`Inventario global de servidores y bases de datos (${hosts.length} servidores registrados).`);
  };

  const handleSelectGroup = (idx: number) => {
    setActiveGroupIndex(idx);
    if (idx === 0) {
      handleOpenInventory();
    } else if (idx === 1) {
      setIsDataModelingHubOpen(true);
    } else if (idx === 2) {
      setIsAuditHubOpen(true);
    } else if (idx === 3) {
      setIsPerformanceOverviewModalOpen(true);
    } else if (idx === 4) {
      setIsSqlQueryModalOpen(true);
    } else if (idx === 5) {
      setIsAssessmentOpen(true);
    }
  };

  const handleExecuteQuery = (host: Host, section: string, option: string) => {
    setIsExecuting(true);
    const timestamp = new Date().toLocaleTimeString();

    setLogs((prev) => [
      ...prev,
      `\n----------------------------------------`,
      `[${timestamp}] EJECUTANDO EN ${host.ip} (${host.hostname})`,
      `Módulo: ${activeEngine} › ${section} › ${option}`,
      `Conectando a ${host.user}@${host.ip}:${host.puerto}...`,
      `Autenticando credenciales en catálogo...`,
      `ALTER SESSION SET CONTAINER=P_BIPDB;`,
    ]);

    setTimeout(() => {
      setLogs((prev) => [
        ...prev,
        `Consulta en tabla INVENTARIODB.BASES_DE_DATOS para DB '${host.db}'...`,
        `[OK] Estado de Instancia: ${host.status.toUpperCase()} | Role: ${host.db_role || 'PRIMARY'}`,
        `[OK] Alta Disponibilidad: ${host.ha} | RAC: ${host.rac}`,
        `[${new Date().toLocaleTimeString()}] Completado exitosamente ✓ (0.14s)`,
      ]);
      setIsExecuting(false);
    }, 600);
  };

  const handleCancelFilters = () => {
    setSearchQuery('');
    setActiveAmbiente('GENERAL');
    setStatusMessage('Filtros restablecidos a GENERAL.');
  };

  const handleExportCsv = () => {
    const headers = 'ID,IP,IP_SERVIDOR,HOSTNAME,NOMBRE_BD,APLICATIVO,AMBIENTE,S_O,MOTOR,VERSION,PUERTO,RAC,ALTA_DISPONIBILIDAD,ESTATUS\n';
    const rows = filteredHosts
      .map((h) =>
        [
          h.id,
          `"${h.ip}"`,
          `"${h.ip_servidor || h.ip}"`,
          `"${h.hostname}"`,
          `"${h.db}"`,
          `"${h.aplicativo}"`,
          `"${h.ambiente}"`,
          `"${h.so}"`,
          `"${h.motor}"`,
          `"${h.version}"`,
          h.puerto,
          `"${h.rac}"`,
          `"${h.ha}"`,
          `"${h.status}"`,
        ].join(',')
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inventario_${activeEngine.toLowerCase()}_${activeAmbiente.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setStatusMessage(`Exportados ${filteredHosts.length} registros a formato CSV.`);
  };

  const handleInventoryLoaded = (
    loadedHosts: Host[],
    engine: EngineType,
    ambiente: AmbienteType,
    catalog: string,
    mode: string
  ) => {
    setHosts(loadedHosts);
    setActiveEngine(engine);
    setActiveAmbiente(ambiente);
    setIsConnected(true);
    setViewMode('inventory');
    setIsHomeView(false);
    setStatusMessage(`Catálogo sincronizado desde ${catalog} vía ${mode} (${loadedHosts.length} servidores cargados). Mostrando inventario de IPs.`);
  };

  const getRootBg = () => {
    switch (currentTheme) {
      case 'azul':
        return 'bg-white text-[#0f172a]';
      case 'verde':
        return 'bg-white text-[#0f291e]';
      case 'claro':
        return 'bg-white text-[#0f172a]';
      case 'grafito':
        return 'bg-[#17191d] text-[#eef0f4]';
      case 'arena':
        return 'bg-[#f3ede1] text-[#3a2f22]';
      case 'fuego':
        return 'bg-[#16181d] text-[#fefce8]';
      case 'obscuro':
      default:
        return 'bg-[#090d14] text-[#e7edf5]';
    }
  };

  if (!currentUser) {
    return (
      <LoginScreen
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div
      data-app-theme={currentTheme}
      className={`h-screen h-[100dvh] w-screen flex flex-col ${getRootBg()} theme-${currentTheme} font-sans antialiased overflow-hidden select-none transition-colors duration-150`}
    >
      {activeWorkspaceHost ? (
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">
          {/* Hilera superior unificada en la 2da interfaz: Logo, Botón de Inicio, Barra de Búsqueda y Fecha */}
          <WorkspaceTopNav
            host={activeWorkspaceHost}
            allHosts={hosts}
            onGoHome={() => {
              setActiveWorkspaceHost(null);
              setIsHomeView(true);
            }}
            onOpenInventory={() => {
              setActiveWorkspaceHost(null);
              setIsHomeView(false);
              setViewMode('inventory');
              setStatusMessage(`Inventario de servidores (${hosts.length} servidores registrados).`);
            }}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSwitchHost={(newHost) => {
              setActiveWorkspaceHost(newHost);
              setSelectedHost(newHost);
              setActiveEngine(newHost.motor);
            }}
            currentTheme={currentTheme}
          />

          {/* Contenido Completo del Workspace / Diagnóstico BD */}
          <div className="flex-1 flex flex-col overflow-hidden min-h-0">
            <DatabaseWorkspace
              host={activeWorkspaceHost}
              allHosts={hosts}
              searchQuery={searchQuery}
              onBackToInventory={() => {
                setActiveWorkspaceHost(null);
                setIsHomeView(false);
                setViewMode('inventory');
                setStatusMessage(`Inventario de servidores (${hosts.length} servidores registrados).`);
              }}
              onBackToHome={() => {
                setActiveWorkspaceHost(null);
                setIsHomeView(true);
              }}
              onSwitchHost={(newHost) => {
                setActiveWorkspaceHost(newHost);
                setSelectedHost(newHost);
                setActiveEngine(newHost.motor);
              }}
              onOpenConfiguration={() => setIsConfigurationHubOpen(true)}
              onOpenSqlQuery={() => setIsSqlQueryModalOpen(true)}
              currentTheme={currentTheme}
            />
          </div>

          {/* Menú inferior móvil siempre visible en el Workspace */}
          <div className="flex md:hidden flex-shrink-0">
            <IconRail
              activeGroupIndex={activeGroupIndex}
              onSelectGroup={(idx) => {
                setActiveWorkspaceHost(null);
                handleSelectGroup(idx);
              }}
              onOpenInventory={() => {
                setActiveWorkspaceHost(null);
                handleOpenInventory();
              }}
              isInventoryActive={false}
              onOpenDataModeling={() => {
                setActiveWorkspaceHost(null);
                setIsDataModelingHubOpen(true);
              }}
              onOpenAudit={() => {
                setActiveWorkspaceHost(null);
                setIsAuditHubOpen(true);
              }}
              onOpenHistoricalMetrics={() => {
                setActiveWorkspaceHost(null);
                setIsPerformanceOverviewModalOpen(true);
              }}
              onOpenSettings={() => setIsConfigurationHubOpen(true)}
              onOpenSqlQuery={() => setIsSqlQueryModalOpen(true)}
              onOpenAssessment={() => {
                setActiveWorkspaceHost(null);
                setIsAssessmentOpen(true);
              }}
              onOpenNocDashboard={() => {
                setActiveWorkspaceHost(null);
                handleOpenNocDashboard();
              }}
              isNocActive={false}
              onGoBack={() => setActiveWorkspaceHost(null)}
              onOpenUpgrades={() => {
                setActiveWorkspaceHost(null);
                setIsHomeView(false);
                setActiveUpgradeHost(null);
                setUpgradesSelectedEngine(null);
                setViewMode('upgrades');
              }}
              isUpgradesActive={false}
              onOpenStorageAdmin={() => {
                setActiveWorkspaceHost(null);
                setIsHomeView(false);
                setStorageSelectedEngine(null);
                setViewMode('storage');
              }}
              isStorageAdminActive={false}
              onOpenSecurityAudit={() => {
                setActiveWorkspaceHost(null);
                setIsHomeView(false);
                setSecuritySelectedEngine(null);
                setViewMode('security');
              }}
              isSecurityAuditActive={false}
              onOpenReports={() => {
                setActiveWorkspaceHost(null);
                setIsHomeView(false);
                setViewMode('reports');
              }}
              isReportsActive={false}
              onOpenUserAdmin={() => {
                setActiveWorkspaceHost(null);
                setIsHomeView(false);
                setViewMode('admin');
              }}
              isUserAdminActive={false}
              onOpenTasks={() => {
                setActiveWorkspaceHost(null);
                setIsHomeView(false);
                setViewMode('tasks');
              }}
              isTasksActive={false}
              currentUser={currentUser}
              isHomeActive={false}
              onGoHome={() => {
                setActiveWorkspaceHost(null);
                setIsHomeView(true);
              }}
              currentTheme={currentTheme}
              activeEngine={activeEngine}
              onSelectEngine={(eng) => {
                setActiveWorkspaceHost(null);
                handleSelectEngine(eng);
              }}
            />
          </div>
        </div>
      ) : (
        <>
          {/* 1. Top Navigation Bar with Contextual Display, Engine Switcher & Search */}
          <TopNav
            activeAmbiente={activeAmbiente}
            onSelectAmbiente={setActiveAmbiente}
            activeEngine={activeEngine}
            onSelectEngine={handleSelectEngine}
            totalHostsCount={filteredHosts.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenSqlQuery={() => setIsSqlQueryModalOpen(true)}
            onOpenPythonExporter={() => setIsPythonExporterOpen(true)}
            onOpenAssessment={() => setIsAssessmentOpen(true)}
            onOpenPerformanceOverview={() => setIsPerformanceOverviewModalOpen(true)}
            onOpenDataModeling={() => setIsDataModelingHubOpen(true)}
            onOpenAudit={() => setIsAuditHubOpen(true)}
            onOpenConfiguration={() => setIsConfigurationHubOpen(true)}
            onOpenLoadDialog={() => setIsLoadDialogOpen(true)}
            onOpenNocDashboard={handleOpenNocDashboard}
            isNocActive={!isHomeView && viewMode === 'dashboard'}
            isHomeView={isHomeView}
            onGoHome={() => setIsHomeView(true)}
            onGoBack={handleGoBack}
            isConnected={isConnected}
            onToggleConnection={() => setIsConnected(!isConnected)}
            currentUser={currentUser}
            onLogout={handleLogout}
            currentTheme={currentTheme}
            onSelectTheme={handleSelectTheme}
          />

          {/* 3. Main Workspace Area with Left Vertical Menu on desktop, Bottom Nav on mobile */}
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
            {/* Left Vertical Menu Rail */}
            <IconRail
              activeGroupIndex={activeGroupIndex}
              onSelectGroup={handleSelectGroup}
              onOpenInventory={handleOpenInventory}
              isInventoryActive={!isHomeView && viewMode === 'inventory'}
              onOpenDataModeling={() => setIsDataModelingHubOpen(true)}
              onOpenAudit={() => setIsAuditHubOpen(true)}
              onOpenHistoricalMetrics={() => setIsPerformanceOverviewModalOpen(true)}
              onOpenSettings={() => setIsConfigurationHubOpen(true)}
              onOpenSqlQuery={() => setIsSqlQueryModalOpen(true)}
              onOpenAssessment={() => setIsAssessmentOpen(true)}
              onOpenNocDashboard={handleOpenNocDashboard}
              isNocActive={!isHomeView && viewMode === 'dashboard'}
              onGoBack={handleGoBack}
              onOpenUpgrades={() => {
                setIsHomeView(false);
                setActiveUpgradeHost(null);
                setUpgradesSelectedEngine(null);
                setViewMode('upgrades');
              }}
              isUpgradesActive={!isHomeView && viewMode === 'upgrades'}
              onOpenStorageAdmin={() => {
                setIsHomeView(false);
                setStorageSelectedEngine(null);
                setViewMode('storage');
              }}
              isStorageAdminActive={!isHomeView && viewMode === 'storage'}
              onOpenSecurityAudit={() => {
                setIsHomeView(false);
                setSecuritySelectedEngine(null);
                setViewMode('security');
              }}
              isSecurityAuditActive={!isHomeView && viewMode === 'security'}
              onOpenReports={() => {
                setIsHomeView(false);
                setViewMode('reports');
              }}
              isReportsActive={!isHomeView && viewMode === 'reports'}
              onOpenUserAdmin={() => {
                setIsHomeView(false);
                setViewMode('admin');
              }}
              isUserAdminActive={!isHomeView && viewMode === 'admin'}
              onOpenTasks={() => {
                setIsHomeView(false);
                setViewMode('tasks');
              }}
              isTasksActive={!isHomeView && viewMode === 'tasks'}
              currentUser={currentUser}
              isHomeActive={isHomeView}
              onGoHome={() => setIsHomeView(true)}
              currentTheme={currentTheme}
              activeEngine={activeEngine}
              onSelectEngine={handleSelectEngine}
            />

            {isHomeView ? (
              <EngineHome
                onSelectEngine={handleSelectEngine}
                hosts={hosts}
                currentTheme={currentTheme}
                onOpenNocDashboard={handleOpenNocDashboard}
                onViewInventory={handleOpenInventory}
                onOpenSqlQuery={() => setIsSqlQueryModalOpen(true)}
                onOpenPerformanceOverview={() => setIsPerformanceOverviewModalOpen(true)}
                onOpenAudit={() => setIsAuditHubOpen(true)}
              />
            ) : viewMode === 'admin' ? (
              <UserAdminView
                currentUser={currentUser}
                currentTheme={currentTheme}
                onUpdateCurrentUser={(u) => {
                  setCurrentUser(u);
                  setStoredAuthSession(u);
                }}
              />
            ) : viewMode === 'dashboard' ? (
                <NocGlobalDashboard
                  hosts={hosts}
                  engine={activeEngine}
                  ambiente={activeAmbiente}
                  onSelectHost={(h) => {
                    setSelectedHost(h);
                    setViewMode('inventory');
                  }}
                  onOpenWorkspace={(h) => setActiveWorkspaceHost(h)}
                  onViewInventory={() => setViewMode('inventory')}
                  onSelectAmbiente={(amb) => setActiveAmbiente(amb)}
                  onSelectEngine={handleSelectEngine}
                  onOpenLoadDialog={() => setIsLoadDialogOpen(true)}
                  theme={currentTheme}
                />
              ) : viewMode === 'reports' ? (
                <ReportsHubView
                  hosts={hosts}
                  currentTheme={currentTheme}
                  activeAmbiente={activeAmbiente}
                  initialEngine={activeEngine}
                  onOpenWorkspace={(h) => setActiveWorkspaceHost(h)}
                  onSelectHost={(h) => {
                    setSelectedHost(h);
                    setViewMode('inventory');
                  }}
                />
              ) : viewMode === 'upgrades' ? (
                activeUpgradeHost ? (
                  <DatabaseUpgradeRunbookView
                    host={activeUpgradeHost}
                    currentTheme={currentTheme}
                    onBack={() => setActiveUpgradeHost(null)}
                    onOpenWorkspace={(h) => setActiveWorkspaceHost(h)}
                  />
                ) : upgradesSelectedEngine === null ? (
                  <UpgradesLandingView
                    hosts={hosts}
                    currentTheme={currentTheme}
                    activeAmbiente={activeAmbiente}
                    onSelectEngine={(eng) => setUpgradesSelectedEngine(eng)}
                    onOpenGlobalUpgrades={() => setUpgradesSelectedEngine('TODOS')}
                    onSelectUpgradeHost={(h) => setActiveUpgradeHost(h)}
                  />
                ) : (
                  <UpgradesPatchesView
                    hosts={hosts}
                    currentTheme={currentTheme}
                    activeAmbiente={activeAmbiente}
                    searchQuery={searchQuery}
                    initialEngine={upgradesSelectedEngine}
                    onBackToLanding={() => setUpgradesSelectedEngine(null)}
                    onSelectHost={(h) => {
                      setSelectedHost(h);
                      setViewMode('inventory');
                    }}
                    onOpenWorkspace={(h) => setActiveWorkspaceHost(h)}
                    onSelectUpgradeHost={(h) => setActiveUpgradeHost(h)}
                  />
                )
              ) : viewMode === 'storage' ? (
                storageSelectedEngine === null ? (
                  <StorageLandingView
                    hosts={hosts}
                    currentTheme={currentTheme}
                    activeAmbiente={activeAmbiente}
                    onSelectEngine={(eng) => setStorageSelectedEngine(eng)}
                    onOpenGlobalStorage={() => setStorageSelectedEngine('TODOS')}
                  />
                ) : (
                  <StorageAdminView
                    hosts={hosts}
                    currentTheme={currentTheme}
                    activeAmbiente={activeAmbiente}
                    searchQuery={searchQuery}
                    initialEngine={storageSelectedEngine}
                    onBackToLanding={() => setStorageSelectedEngine(null)}
                    onSelectHost={(h) => {
                      setSelectedHost(h);
                      setViewMode('inventory');
                    }}
                  />
                )
              ) : viewMode === 'security' ? (
                securitySelectedEngine === null ? (
                  <SecurityLandingView
                    hosts={hosts}
                    currentTheme={currentTheme}
                    activeAmbiente={activeAmbiente}
                    onSelectEngine={(eng) => setSecuritySelectedEngine(eng)}
                    onOpenGlobalSecurity={() => setSecuritySelectedEngine('TODOS')}
                  />
                ) : (
                  <SecurityAuditView
                    hosts={hosts}
                    currentTheme={currentTheme}
                    activeAmbiente={activeAmbiente}
                    searchQuery={searchQuery}
                    initialEngine={securitySelectedEngine}
                    onBackToLanding={() => setSecuritySelectedEngine(null)}
                    onSelectHost={(h) => {
                      setSelectedHost(h);
                      setViewMode('inventory');
                    }}
                    onOpenWorkspace={(h) => setActiveWorkspaceHost(h)}
                  />
                )
              ) : viewMode === 'tasks' ? (
                <TasksHubView
                  hosts={hosts}
                  currentTheme={currentTheme}
                  activeAmbiente={activeAmbiente}
                  initialEngine={activeEngine}
                  searchQuery={searchQuery}
                  onSelectHost={(h) => {
                    setSelectedHost(h);
                    setViewMode('inventory');
                  }}
                  onOpenWorkspace={(h) => setActiveWorkspaceHost(h)}
                />
              ) : (
                <>
                  {/* Center Main Dashboard Area */}
                  <main className={`flex-1 flex flex-col overflow-hidden ${t.pageBg} min-w-0`}>
                {/* Unified General Summary & Metric Banner */}
                <div className={`${t.cardBg} border-b ${t.tableBorder} px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5 flex-shrink-0 shadow-xs`}>
                  {/* Left: Engine Logo & Path Breadcrumb (only the logo, no duplicate text) */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`flex items-center justify-center p-1.5 ${t.cardInnerBg} border ${t.tableBorder} rounded-md flex-shrink-0`}>
                      <EngineLogo engine={activeEngine} size="sm" showText={false} className="h-6 w-auto" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-semibold ${t.pageText} ${t.cardInnerBg} px-2 py-0.5 rounded border ${t.tableBorder}`}>
                          {activeAmbiente}
                        </span>
                      </div>
                      <div className={`text-[11px] ${t.cardSubtext} font-medium truncate mt-0.5`}>
                        {activeSection} › {activeOption}
                      </div>
                    </div>
                  </div>

                  {/* Center: The 4 Compact & Presentable Metric Rectangles */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* SERVIDORES */}
                    <div className={`${t.cardInnerBg} border ${t.tableBorder} rounded-md px-2.5 py-1 flex items-center gap-2 shadow-2xs transition-colors`}>
                      <div className="flex flex-col">
                        <span className={`text-[9px] font-bold ${t.cardSubtext} uppercase tracking-wider leading-none`}>
                          SERVIDORES
                        </span>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <span className={`text-sm font-black font-mono leading-none ${t.pageText}`}>{stats.total}</span>
                          <span className={`text-[9px] ${t.cardSubtext} leading-none`}>filtrados</span>
                        </div>
                      </div>
                      <span className="text-xs font-bold" style={{ color: t.colors.indicador }}>⊞</span>
                    </div>

                    {/* IPS ÚNICAS */}
                    <div className={`${t.cardInnerBg} border ${t.tableBorder} rounded-md px-2.5 py-1 flex items-center gap-2 shadow-2xs transition-colors`}>
                      <div className="flex flex-col">
                        <span className={`text-[9px] font-bold ${t.cardSubtext} uppercase tracking-wider leading-none`}>
                          IPS ÚNICAS
                        </span>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <span className={`text-sm font-black font-mono leading-none ${t.pageText}`}>{stats.uniqueIps}</span>
                          <span className={`text-[9px] ${t.cardSubtext} leading-none`}>en catálogo</span>
                        </div>
                      </div>
                      <span className="text-xs font-bold" style={{ color: t.colors.indicador }}>◎</span>
                    </div>

                    {/* CONECTADOS (OK) */}
                    <div className={`${t.cardInnerBg} border ${t.tableBorder} rounded-md px-2.5 py-1 flex items-center gap-2 shadow-2xs transition-colors`}>
                      <div className="flex flex-col">
                        <span className={`text-[9px] font-bold ${t.cardSubtext} uppercase tracking-wider leading-none`}>
                          CONECTADOS (OK)
                        </span>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <span className={`text-sm font-black font-mono leading-none ${t.pageText}`}>{stats.totalOk}</span>
                          <span className={`text-[9px] font-medium leading-none`} style={{ color: t.colors.indicador }}>100% operativos</span>
                        </div>
                      </div>
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.colors.indicador }} />
                    </div>

                    {/* RAC / DATA GUARD */}
                    <div className={`${t.cardInnerBg} border ${t.tableBorder} rounded-md px-2.5 py-1 flex items-center gap-2 shadow-2xs transition-colors`}>
                      <div className="flex flex-col">
                        <span className={`text-[9px] font-bold ${t.cardSubtext} uppercase tracking-wider leading-none`}>
                          RAC / DATA GUARD
                        </span>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <span
                            className={`text-sm font-black font-mono leading-none ${t.pageText}`}
                          >
                            {stats.racOrHaCount}
                          </span>
                          <span className={`text-[9px] ${t.cardSubtext} leading-none`}>
                            {stats.totalAlerts > 0 ? `${stats.totalAlerts} alertas` : 'sin alertas'}
                          </span>
                        </div>
                      </div>
                      <span
                        className="text-xs font-bold"
                        style={{ color: t.colors.indicador }}
                      >
                        ◈
                      </span>
                    </div>
                  </div>

                  {/* View Mode Switcher */}
                  <div className={`flex items-center ${t.cardInnerBg} p-0.5 rounded-md border ${t.tableBorder} flex-shrink-0`}>
                    <button
                      onClick={() => setViewMode('dashboard')}
                      className={`px-2.5 py-1 rounded text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        viewMode === 'dashboard'
                          ? `${t.btnPrimary} text-white shadow-2xs`
                          : `${t.cardSubtext} hover:${t.pageText}`
                      }`}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Dashboard NOC</span>
                    </button>
                    <button
                      onClick={() => setViewMode('inventory')}
                      className={`px-2.5 py-1 rounded text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        viewMode === 'inventory'
                          ? `${t.btnPrimary} text-white shadow-2xs`
                          : `${t.cardSubtext} hover:${t.pageText}`
                      }`}
                    >
                      <Server className="w-3.5 h-3.5" />
                      <span>Inventario ({stats.total})</span>
                    </button>
                  </div>
                </div>

                {/* Main Content: Host Table + Detail Panel */}
                <div className="flex-1 p-2 sm:p-3 pt-1.5 sm:pt-2 flex flex-col md:flex-row gap-2.5 sm:gap-3 min-h-0 overflow-y-auto md:overflow-hidden">
                  {/* Main Host Table */}
                  <div className="flex-1 min-h-[350px] md:min-h-0 flex flex-col overflow-hidden">
                    <HostTable
                      hosts={filteredHosts}
                      selectedHost={selectedHost}
                      onSelectHost={setSelectedHost}
                      onOpenWorkspace={(h) => setActiveWorkspaceHost(h)}
                      onExportCsv={handleExportCsv}
                      currentTheme={currentTheme}
                      activeAmbiente={activeAmbiente}
                      onSelectAmbiente={setActiveAmbiente}
                    />
                  </div>

                  {/* Right Detail & Live Terminal Panel */}
                  <DetailPanel
                    host={selectedHost}
                    engine={activeEngine}
                    section={activeSection}
                    option={activeOption}
                    onExecuteQuery={handleExecuteQuery}
                    onOpenWorkspace={(h) => setActiveWorkspaceHost(h)}
                    onOpenPerformanceOverview={(h) => {
                      setSelectedHost(h);
                      setIsPerformanceOverviewModalOpen(true);
                    }}
                    logs={logs}
                    isExecuting={isExecuting}
                    onClearLogs={() => setLogs([])}
                    currentTheme={currentTheme}
                  />
                </div>
              </main>
            </>
          )}
        </div>
        </>
      )}

      {/* Modals & Dialogs */}
      <SqlQueryModal
        isOpen={isSqlQueryModalOpen}
        onClose={() => setIsSqlQueryModalOpen(false)}
        hosts={hosts}
        currentTheme={currentTheme}
      />

      <PythonExporterModal
        isOpen={isPythonExporterOpen}
        onClose={() => setIsPythonExporterOpen(false)}
        currentTheme={currentTheme}
      />

      <AssessmentModal
        isOpen={isAssessmentOpen}
        onClose={() => setIsAssessmentOpen(false)}
        engine={activeEngine}
        hosts={hosts}
        currentTheme={currentTheme}
      />

      <LoadDialog
        isOpen={isLoadDialogOpen}
        onClose={() => setIsLoadDialogOpen(false)}
        currentEngine={activeEngine}
        currentAmbiente={activeAmbiente}
        onLoaded={handleInventoryLoaded}
        currentTheme={currentTheme}
      />

      <PerformanceOverviewModal
        isOpen={isPerformanceOverviewModalOpen}
        onClose={() => setIsPerformanceOverviewModalOpen(false)}
        host={selectedHost || filteredHosts[0] || hosts[0]}
        allHosts={hosts}
        onOpenWorkspace={(h) => setActiveWorkspaceHost(h)}
        currentTheme={currentTheme}
      />

      <ConfigurationHub
        isOpen={isConfigurationHubOpen}
        onClose={() => setIsConfigurationHubOpen(false)}
        engine={activeEngine}
        host={selectedHost || filteredHosts[0] || hosts[0]}
        currentTheme={currentTheme}
        onSelectTheme={handleSelectTheme}
      />

      <DataModelingHub
        isOpen={isDataModelingHubOpen}
        onClose={() => setIsDataModelingHubOpen(false)}
        engine={activeEngine}
        host={selectedHost || filteredHosts[0] || hosts[0]}
        currentTheme={currentTheme}
      />

      <AuditHub
        isOpen={isAuditHubOpen}
        onClose={() => setIsAuditHubOpen(false)}
        engine={activeEngine}
        host={selectedHost || filteredHosts[0] || hosts[0]}
        currentTheme={currentTheme}
      />
    </div>
  );
}
