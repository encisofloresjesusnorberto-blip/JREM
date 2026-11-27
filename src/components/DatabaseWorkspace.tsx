import React, { useState, useEffect, useRef } from 'react';
import { Host, EngineType } from '../types';
import { MENU_TREE, MOD_ICO } from '../data/menuTree';
import { ENGINE_CONFIGS } from '../data/databaseData';
import {
  getMockTablespaces,
  getMockTopSql,
  getMockActiveSessions,
  getMockBackupJobs,
  getMockParameters,
  getMockClusterNodes,
  getMockReplication,
  getMockSecurityUsers,
  getMockInvalidObjects,
  getMockAlertLogs,
  getMockPdbList,
  getMockOracleInstances,
  getMockWaitClasses,
  getMockSystemEvents,
  getMockThroughput,
  getMockSgaPgaStats,
  getMockAsmDiskgroups,
  getMockUnifiedAudit,
  getMockHealthScores,
  getMockAiVectorData,
  getMockPatches,
  getMockStaleStats,
  getMockLongops,
  TablespaceData,
  SqlStatementData,
  ActiveSessionData,
} from '../data/databaseDiagnosticsData';
import { getDiagnosticQueryForSubmenu } from '../data/diagnosticQueriesMap';
import { PerformanceOverview } from './PerformanceOverview';
import { HistoricalMetricsTab } from './HistoricalMetricsTab';
import { EngineLogo, isThemeDark } from './EngineLogos';
import { DiagnosticSubmenuRenderer } from './DiagnosticSubmenuRenderer';
import { generateDatabaseDiagnosticPdf } from '../utils/pdfReportGenerator';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { loginAudio } from '../utils/audioSynth';
import { DropdownPill } from './DropdownPill';
import { MobileSubmenuAccordion, MobileSubmenuItem } from './MobileSubmenuAccordion';
import {
  ArrowLeft,
  RefreshCw,
  Code2,
  Database,
  Server,
  Activity,
  HardDrive,
  Shield,
  Clock,
  Cpu,
  Layers,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  Download,
  Terminal,
  Zap,
  Play,
  FileText,
  ChevronRight,
  ChevronLeft,
  Home,
  LayoutGrid,
  Sliders,
  Radio,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Lock,
  Flame,
  BarChart3,
  Box,
  Binary,
} from 'lucide-react';

interface DatabaseWorkspaceProps {
  host: Host;
  allHosts: Host[];
  searchQuery?: string;
  onBackToInventory: () => void;
  onBackToHome?: () => void;
  onSwitchHost: (host: Host) => void;
  onOpenConfiguration?: () => void;
  onOpenSqlQuery?: () => void;
  currentTheme?: AppTheme;
}

export const DatabaseWorkspace: React.FC<DatabaseWorkspaceProps> = ({
  host,
  allHosts,
  searchQuery = '',
  onBackToInventory,
  onBackToHome,
  onSwitchHost,
  onOpenConfiguration,
  onOpenSqlQuery,
  currentTheme = 'verde',
}) => {
  const t = getThemeClasses(currentTheme);
  const motor = host.motor;
  const engineConfig = ENGINE_CONFIGS[motor] || ENGINE_CONFIGS['ORACLE'];
  const menuTreeForEngine = MENU_TREE[motor] || MENU_TREE['ORACLE'];
  const moduleKeys = Object.keys(menuTreeForEngine);

  // Active module & submenu state
  const [activeModule, setActiveModule] = useState<string>(moduleKeys[0] || 'General');
  const [activeSubmenu, setActiveSubmenu] = useState<string>(
    menuTreeForEngine[moduleKeys[0]]?.[0] || 'Resumen general'
  );

  // SQL Query modal state
  const [showSqlModal, setShowSqlModal] = useState<boolean>(false);
  const [copiedSql, setCopiedSql] = useState<boolean>(false);

  // Selected SQL for deep inspection
  const [selectedSqlDetail, setSelectedSqlDetail] = useState<SqlStatementData | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // Parameter search filter
  const [paramSearch, setParamSearch] = useState<string>('');

  // Horizontal module tabs scroll controller
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false);

  const checkScroll = () => {
    if (tabsContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tabsContainerRef.current;
      setCanScrollLeft(scrollLeft > 4);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
    }
  };

  useEffect(() => {
    checkScroll();
    const handleResize = () => checkScroll();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [moduleKeys]);

  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabsContainerRef.current) {
      tabsContainerRef.current.scrollBy({
        left: direction === 'left' ? -220 : 220,
        behavior: 'smooth',
      });
      setTimeout(checkScroll, 280);
    }
  };

  // Sync searchQuery prop with local search states
  useEffect(() => {
    if (searchQuery) {
      setParamSearch(searchQuery);
    }
  }, [searchQuery]);

  // Sync submenus when module or engine changes
  useEffect(() => {
    if (!menuTreeForEngine[activeModule]) {
      const firstMod = moduleKeys[0] || 'General';
      setActiveModule(firstMod);
      const sub = menuTreeForEngine[firstMod] || [];
      setActiveSubmenu(sub[0] || 'Resumen general');
    } else {
      const submenus = menuTreeForEngine[activeModule] || [];
      if (submenus.length > 0 && !submenus.includes(activeSubmenu)) {
        setActiveSubmenu(submenus[0]);
      }
    }
  }, [activeModule, motor]);

  const handleSelectModule = (mod: string) => {
    setActiveModule(mod);
    const submenus = menuTreeForEngine[mod] || [];
    if (submenus.length > 0) {
      setActiveSubmenu(submenus[0]);
    }
  };

  const showNotification = (msg: string) => {
    loginAudio.playSuccessNotificationSound();
    setActionSuccessMsg(msg);
    setTimeout(() => {
      setActionSuccessMsg(null);
    }, 3000);
  };

  // Data sets for the active host
  const tablespaces = getMockTablespaces(host);
  const topSqlList = getMockTopSql(host);
  const activeSessions = getMockActiveSessions(host);
  const backupJobs = getMockBackupJobs(host);
  const parameters = getMockParameters(host);
  const clusterNodes = getMockClusterNodes(host);
  const replicationInfo = getMockReplication(host);
  const securityUsers = getMockSecurityUsers(host);
  const invalidObjects = getMockInvalidObjects();
  const alertLogs = getMockAlertLogs(host);
  const pdbsList = getMockPdbList(host);
  const oracleInstances = getMockOracleInstances(host);
  const waitClasses = getMockWaitClasses(host);
  const systemEvents = getMockSystemEvents(host);
  const throughputMetrics = getMockThroughput(host);
  const sgaPgaStats = getMockSgaPgaStats(host);
  const asmDiskgroups = getMockAsmDiskgroups(host);
  const unifiedAudit = getMockUnifiedAudit(host);
  const healthScores = getMockHealthScores(host);
  const aiVectorData = getMockAiVectorData(host);
  const patchInventory = getMockPatches(host);
  const staleStats = getMockStaleStats();
  const longopsList = getMockLongops();

  // Version flags
  const is11g = (host.version || '').startsWith('11');
  const is12c = (host.version || '').startsWith('12');
  const is19c = (host.version || '').startsWith('19');
  const is21c = (host.version || '').startsWith('21');
  const is23ai = (host.version || '').startsWith('23') || (host.version || '').includes('23ai');
  const isRac = host.rac === 'SI';
  const isAdg =
    (host.ha || '').includes('Data Guard') ||
    (host.ha || '').includes('Standby') ||
    host.db_role === 'PHYSICAL STANDBY' ||
    Boolean(host.open_mode?.includes('READ ONLY WITH APPLY'));

  // Diagnostic Query for current selection (passing full host context)
  const queryInfo = getDiagnosticQueryForSubmenu(
    motor,
    activeModule,
    activeSubmenu,
    host.db,
    host
  );

  const handleCopySql = () => {
    navigator.clipboard.writeText(queryInfo.sql);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

  const handleExportPdf = () => {
    setIsGeneratingPdf(true);
    try {
      const fileName = generateDatabaseDiagnosticPdf(host);
      showNotification(`Reporte PDF generado exitosamente: ${fileName}`);
    } catch (err) {
      console.error(err);
      showNotification('Error al generar el reporte PDF.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(
      {
        host: host.hostname,
        ip: host.ip,
        db: host.db,
        motor: host.motor,
        version: host.version,
        rac: host.rac,
        ha: host.ha,
        modulo: activeModule,
        submodulo: activeSubmenu,
        timestamp: new Date().toISOString(),
        queryEjecutado: queryInfo.sql,
      },
      null,
      2
    );
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagnostico_${host.db}_${activeModule}_${Date.now()}.json`;
    a.click();
    showNotification('Reporte de diagnóstico exportado en formato JSON.');
  };

  // Filtered parameters for General module
  const filteredParams = parameters.filter(
    (p) =>
      (p.name || '').toLowerCase().includes(paramSearch.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(paramSearch.toLowerCase()) ||
      (p.value || '').toLowerCase().includes(paramSearch.toLowerCase())
  );

  return (
    <div className={`flex-1 flex ${t.pageBg} h-full overflow-hidden`}>
      {/* Toast Notification */}
      {actionSuccessMsg && (
        <div className="absolute top-4 right-4 z-50 bg-[#1e5032] text-white px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 text-xs font-semibold border border-[#2d8a56] animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-[#86efac]" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* LEFT VERTICAL MENU: FULL HEIGHT (Desktop only)           */}
      {/* ======================================================== */}
      <aside className={`hidden md:flex relative w-48 sm:w-[200px] ${t.railBg} flex-col flex-shrink-0 border-r ${t.tableBorder} h-full select-none z-10 overflow-hidden`}>
        {/* Submenu List (clean, compact, scrollable) */}
        <div className="relative z-10 flex-1 overflow-y-auto p-2 space-y-1">
          {(menuTreeForEngine[activeModule] || []).map((sub) => {
            const isSelected = activeSubmenu === sub;
            return (
              <button
                key={sub}
                onClick={() => setActiveSubmenu(sub)}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-between cursor-pointer transition-all border ${
                  isSelected
                    ? `${t.railItemActive} border-transparent shadow-xs`
                    : currentTheme === 'claro'
                    ? 'bg-white hover:bg-slate-50 text-slate-800 hover:text-black border-slate-200 shadow-2xs'
                    : currentTheme === 'verde'
                    ? 'bg-black/25 hover:bg-white/10 text-emerald-100 hover:text-white border-white/5'
                    : currentTheme === 'azul'
                    ? 'bg-black/25 hover:bg-white/10 text-sky-100 hover:text-white border-white/5'
                    : currentTheme === 'grafito'
                    ? 'bg-[#1c2027]/70 hover:bg-[#252a33] text-[#bcc2cc] hover:text-[#eef0f4] border-[#353a43]/40'
                    : currentTheme === 'arena'
                    ? 'bg-[#fcf8f0]/80 hover:bg-[#f5efe4] text-[#7a6a55] hover:text-[#3a2f22] border-[#ddd1bb]/60'
                    : 'bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border-white/5'
                }`}
              >
                <span className="truncate">{sub}</span>
                {isSelected && <ChevronRight className="w-3.5 h-3.5 text-current flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Actions at bottom of vertical menu: Ejecutar Query ABOVE Configuración */}
        <div className={`relative z-10 p-2 border-t ${t.tableBorder} flex flex-col gap-1.5 shrink-0`}>
          {/* 1. Botón Ejecutar Query (above Configuración) */}
          <button
            onClick={() => {
              if (onOpenSqlQuery) {
                onOpenSqlQuery();
              } else {
                setShowSqlModal(true);
              }
            }}
            className={`w-full flex items-center justify-center gap-2 px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-xs ${t.btnPrimary}`}
            title="Ver o ejecutar la sentencia SQL del diagnóstico actual"
          >
            <Code2 className="w-4 h-4 shrink-0" />
            <span className="truncate">Ejecutar Query</span>
          </button>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* RIGHT COLUMN: WORKSPACE HEADERS & MAIN DIAGNOSTIC VIEW   */}
      {/* ======================================================== */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* ROW 1: Unified Executive Command Bar */}
        <div className={`${currentTheme === 'azul' ? 'bg-white text-[#0f172a] border-slate-200' : t.cardBg} border-b ${t.tableBorder} px-4 py-2 flex flex-col gap-2 flex-shrink-0 shadow-xs`}>
          {/* Top Line: Navigation / DB Info / Engine Logo Banner */}
          <div className="flex items-center justify-between flex-wrap gap-2.5">
            {/* Left: Inventory Return button */}
            <div className="flex items-center gap-2 text-xs select-none">
              <button
                onClick={onBackToInventory}
                className={`flex items-center gap-1.5 font-bold hover:underline cursor-pointer transition-colors px-3 py-1.5 rounded-lg ${
                  currentTheme === 'azul'
                    ? 'bg-slate-100 border border-slate-300 text-slate-800 hover:bg-slate-200'
                    : `${t.cardInnerBg} border ${t.tableBorder} ${t.pageText}`
                } shadow-2xs`}
                title="Volver a la tabla del inventario global"
              >
                <ArrowLeft className="w-3.5 h-3.5" style={{ color: t.colors.indicador }} />
                <span>Inventario</span>
              </button>
            </div>

            {/* Right: Engine Logo occupying the rectangular container, scaled 30% and centered */}
            <div className="flex items-center justify-center shrink-0">
              <div
                className={`flex items-center justify-center h-14 sm:h-16 w-44 sm:w-56 md:w-64 px-3 py-1 rounded-xl border ${
                  currentTheme === 'azul' ? 'border-slate-200 bg-white' : t.tableBorder
                } ${
                  currentTheme === 'claro' || currentTheme === 'azul'
                    ? 'bg-white shadow-2xs'
                    : currentTheme === 'verde'
                    ? 'bg-[#f0fdf4] shadow-2xs'
                    : currentTheme === 'arena'
                    ? 'bg-[#fdfbf7] shadow-2xs'
                    : t.cardInnerBg
                } overflow-hidden`}
              >
                <div className="flex items-center justify-center w-full h-full scale-[1.30] transition-transform">
                  <EngineLogo
                    engine={host.motor}
                    size="banner"
                    showText={true}
                    isDark={currentTheme === 'azul' ? false : isThemeDark(currentTheme)}
                    className="max-h-9 sm:max-h-10 w-auto object-contain"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Line: Host Telemetry Badges */}
          <div className="flex items-center gap-2 flex-wrap text-xs pt-1 border-t border-dashed border-slate-300/40 dark:border-slate-700/40">
            <div className={`flex items-center gap-1.5 font-mono px-2.5 py-0.5 rounded border ${
              currentTheme === 'azul' ? 'border-slate-300 bg-slate-100 text-slate-800' : `${t.tableBorder} ${t.cardInnerBg}`
            }`}>
              <Server className="w-3 h-3" style={{ color: t.colors.indicador }} />
              <span className={`font-bold ${currentTheme === 'azul' ? 'text-slate-900' : t.pageText}`}>{host.hostname}</span>
              <span className={`text-[11px] ${currentTheme === 'azul' ? 'text-slate-600' : t.cardSubtext}`}>({host.ip})</span>
            </div>
          </div>
        </div>

        {/* ROW 2: Horizontal Module Navigation Tabs with Sleek Smooth Arrows (Desktop only) */}
        <div
          className={`relative hidden md:flex items-center border-b ${t.tableBorder} flex-shrink-0 shadow-xs z-10`}
          style={{
            background:
              currentTheme === 'verde'
                ? '#f0fdf4'
                : currentTheme === 'azul'
                ? 'linear-gradient(90deg, #031838 0%, #052654 50%, #031838 100%)'
                : currentTheme === 'grafito'
                ? 'linear-gradient(90deg, #14161a 0%, #1c2027 50%, #14161a 100%)'
                : currentTheme === 'arena'
                ? 'linear-gradient(90deg, #f0e8d8 0%, #ede5d5 50%, #f0e8d8 100%)'
                : currentTheme === 'claro'
                ? '#ffffff'
                : 'linear-gradient(90deg, #070b10 0%, #0e141d 50%, #070b10 100%)',
          }}
        >
          {/* Left scroll chevron */}
          {canScrollLeft && (
            <button
              onClick={() => scrollTabs('left')}
              className="absolute left-1 z-20 p-1.5 rounded-full bg-black/50 hover:bg-black/70 text-white backdrop-blur-xs shadow-md cursor-pointer transition-all"
              title="Desplazar a la izquierda"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {/* Module Tabs Container */}
          <div
            ref={tabsContainerRef}
            onScroll={checkScroll}
            className="flex-1 flex items-center px-2 overflow-x-auto no-scrollbar scroll-smooth"
          >
            {moduleKeys.map((mod) => {
              const isCurrent = activeModule === mod;
              const iconColor = isCurrent
                ? t.colors.indicador
                : currentTheme === 'verde'
                ? '#065f46'
                : currentTheme === 'azul'
                ? '#38bdf8'
                : currentTheme === 'claro'
                ? '#0284c7'
                : currentTheme === 'grafito'
                ? '#e8940c'
                : currentTheme === 'arena'
                ? '#b45309'
                : '#94a3b8';

              return (
                <button
                  key={mod}
                  onClick={() => handleSelectModule(mod)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-2.5 text-xs cursor-pointer transition-all whitespace-nowrap group shrink-0 ${
                    isCurrent
                      ? currentTheme === 'claro' || currentTheme === 'verde'
                        ? 'text-[#064e3b] font-extrabold bg-white shadow-xs border-b-2 border-[#065f46]'
                        : currentTheme === 'arena'
                        ? 'text-[#3a2f22] font-extrabold bg-white/70 shadow-xs'
                        : 'text-white font-extrabold bg-white/10'
                      : currentTheme === 'claro'
                      ? 'text-slate-700 hover:text-slate-950 hover:bg-white/60 font-semibold'
                      : currentTheme === 'verde'
                      ? 'text-[#047857] hover:text-[#064e3b] hover:bg-[#dcfce7] font-semibold'
                      : currentTheme === 'arena'
                      ? 'text-[#7a6a55] hover:text-[#3a2f22] hover:bg-white/40 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
                  }`}
                  style={{
                    boxShadow: isCurrent && currentTheme !== 'claro' && currentTheme !== 'verde'
                      ? `inset 0 -2px 0 ${t.colors.indicador}, 0 2px 10px ${t.colors.indicador}40`
                      : undefined,
                  }}
                >
                  {/* Icon 30% larger with vivid visible themed color */}
                  <span
                    className="text-base leading-none inline-block font-sans transform scale-125 transition-transform group-hover:scale-135"
                    style={{ color: iconColor }}
                  >
                    {MOD_ICO[mod] || '📊'}
                  </span>
                  <span className="relative z-10 tracking-wide">{mod}</span>
                </button>
              );
            })}
          </div>

          {/* Right scroll chevron */}
          {canScrollRight && (
            <button
              onClick={() => scrollTabs('right')}
              className="absolute right-1 z-20 p-1.5 rounded-full bg-black/50 hover:bg-black/70 text-white backdrop-blur-xs shadow-md cursor-pointer transition-all"
              title="Desplazar a la derecha"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* ROW 3 (MOBILE ONLY): Dynamic Retractable Accordion Submenu */}
        <div className={`flex md:hidden border-b ${t.tableBorder} ${t.cardInnerBg} shrink-0 select-none shadow-2xs`}>
          <MobileSubmenuAccordion
            items={[
              {
                id: 'modulo',
                label: 'Módulo',
                shortLabel: 'Módulo',
                value: activeModule,
                displayValue: activeModule,
                icon: <span>{MOD_ICO[activeModule] || '📂'}</span>,
                options: moduleKeys.map((mod) => ({
                  id: mod,
                  label: mod,
                  icon: <span>{MOD_ICO[mod] || '📂'}</span>,
                })),
                onSelect: (mod) => handleSelectModule(mod),
              },
              {
                id: 'submodulo',
                label: 'Submódulo',
                shortLabel: 'Submódulo',
                value: activeSubmenu,
                displayValue: activeSubmenu,
                options: (menuTreeForEngine[activeModule] || []).map((sub) => ({
                  id: sub,
                  label: sub,
                })),
                onSelect: (sub) => setActiveSubmenu(sub),
              },
            ]}
            theme={currentTheme}
            title="Módulos"
          />
        </div>

        {/* ROW 4: MAIN DIAGNOSTIC WORKSPACE CONTAINER */}
        <div className="flex-1 overflow-y-auto p-2.5 sm:p-4 space-y-3 sm:space-y-4">
          {/* Query Header Info Banner */}
          <div className={`${currentTheme === 'azul' ? 'bg-white border border-slate-200 text-[#0f172a]' : `${t.cardBg} border ${t.tableBorder}`} rounded-lg p-3.5 shadow-xs flex items-center justify-between flex-wrap gap-4`}>
            <div className="flex-1 min-w-[280px]">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className={`text-sm font-bold ${currentTheme === 'azul' ? 'text-slate-900' : t.pageText}`}>
                  {activeModule === 'General' && activeSubmenu === 'Resumen general'
                    ? `Resumen General de la Base de Datos - ${host.db}`
                    : queryInfo.title.includes(host.db)
                    ? queryInfo.title
                    : `${queryInfo.title} - ${host.db}`}
                </h2>
              </div>
              <p className={`text-xs ${currentTheme === 'azul' ? 'text-slate-600' : t.cardSubtext} mt-1`}>{queryInfo.description}</p>
            </div>

            <button
              onClick={() => setShowSqlModal(true)}
              className={`flex items-center gap-1.5 text-xs font-bold ${t.btnSecondary} border ${t.tableBorder} px-3.5 py-1.5 rounded-md cursor-pointer transition-colors shadow-xs`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Ver Sentencia SQL</span>
            </button>
          </div>

          {/* Diagnostic Submenu Renderer (Renders distinct specialized graphs, KPIs & tables for every selected module & submenu) */}
          <DiagnosticSubmenuRenderer
            host={host}
            allHosts={allHosts}
            activeModule={activeModule}
            activeSubmenu={activeSubmenu}
            currentTheme={currentTheme}
            tablespaces={tablespaces}
            topSqlList={topSqlList}
            activeSessions={activeSessions}
            backupJobs={backupJobs}
            parameters={parameters}
            clusterNodes={clusterNodes}
            replicationInfo={replicationInfo}
            waitClasses={waitClasses}
            systemEvents={systemEvents}
            sgaPgaStats={sgaPgaStats}
            asmDiskgroups={asmDiskgroups}
            securityUsers={securityUsers}
            auditRecords={unifiedAudit}
            invalidObjects={invalidObjects}
            pdbsList={pdbsList}
            oracleInstances={oracleInstances}
            patchInventory={patchInventory}
            longopsList={longopsList}
            onSelectSql={(sql) => setSelectedSqlDetail(sql)}
            onActionFeedback={(msg) => showNotification(msg)}
            onSwitchHost={(h) => onSwitchHost(h)}
            onOpenSqlModal={() => setShowSqlModal(true)}
          />
        </div>
      </div>

      {/* SQL QUERY VIEW MODAL */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`${t.cardBg} rounded-xl shadow-2xl border ${t.tableBorder} w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh]`}>
            {/* Modal Header */}
            <div className={`${t.topBarBg} ${t.topBarText} px-4 py-3 flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <Code2 className="w-5 h-5 text-current opacity-80" />
                <div>
                  <h3 className="text-sm font-bold">{queryInfo.title}</h3>
                  <p className="text-[11px] opacity-75">{queryInfo.category}</p>
                </div>
              </div>
              <button
                onClick={() => setShowSqlModal(false)}
                className="opacity-80 hover:opacity-100 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${t.cardSubtext}`}>
                  Sentencia SQL / Comando de Extracción en Vivo:
                </span>
                <button
                  onClick={handleCopySql}
                  className={`flex items-center gap-1 text-xs font-bold ${t.cardMetric} hover:opacity-80 ${t.cardInnerBg} px-2.5 py-1 rounded cursor-pointer border ${t.tableBorder}`}
                >
                  {copiedSql ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copiado al portapapeles</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar Consulta SQL</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="bg-[#121b14] text-[#86efac] p-3.5 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed border border-emerald-800/40">
                {queryInfo.sql}
              </pre>

              <div className={`p-2.5 rounded ${t.cardInnerBg} border ${t.tableBorder} text-xs ${t.cardSubtext} flex items-center justify-between flex-wrap gap-2`}>
                <span>Motor: <strong className={t.pageText}>{host.motor} ({host.version})</strong></span>
                <span>Arquitectura: <strong className={t.pageText}>{isRac ? 'RAC' : 'Standalone'} | {isAdg ? 'Active Data Guard' : 'Primary'}</strong></span>
                <span>Intervalo: <strong className={t.pageText}>{queryInfo.refreshIntervalSec}s</strong></span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className={`p-3 ${t.cardInnerBg} border-t ${t.tableBorder} flex justify-end gap-2`}>
              <button
                onClick={() => setShowSqlModal(false)}
                className={`px-4 py-1.5 text-xs font-bold ${t.cardBg} ${t.cardSubtext} border ${t.tableBorder} rounded-md cursor-pointer hover:opacity-80`}
              >
                Cerrar
              </button>
              <button
                onClick={() => {
                  handleCopySql();
                  showNotification('Consulta SQL copiada con éxito.');
                  setShowSqlModal(false);
                }}
                className={`px-4 py-1.5 text-xs font-bold ${t.btnPrimary} rounded-md cursor-pointer`}
              >
                Copiar y Usar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
