import React, { useState, useMemo } from 'react';
import { EngineType, Host, AmbienteType } from '../types';
import {
  REPORT_TAXONOMY_TREE,
  ARCHITECTURE_CATALOG,
  ReportDefinition,
  ReportCategory,
  AhfSubType,
  StorageSubType,
  ArchitectureOption,
} from '../data/reportsCatalogData';
import { ENGINE_CONFIGS } from '../data/databaseData';
import { EngineLogo, EngineIcon } from './EngineLogos';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { DropdownPill } from './DropdownPill';
import { MobileSubmenuAccordion, MobileSubmenuItem } from './MobileSubmenuAccordion';
import {
  FileText,
  Layers,
  Server,
  Database,
  Cpu,
  Shield,
  Activity,
  HardDrive,
  Download,
  Play,
  Copy,
  Check,
  ChevronRight,
  ChevronDown,
  Clock,
  Sparkles,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Info,
  XCircle,
  ExternalLink,
  Code2,
  Calendar,
  Zap,
  TrendingUp,
  PieChart as PieChartIcon,
  BarChart3,
  RefreshCw,
  FolderTree,
  Send,
  HelpCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ReportsHubViewProps {
  hosts: Host[];
  currentTheme?: AppTheme;
  activeAmbiente?: AmbienteType;
  initialEngine?: EngineType;
  onOpenWorkspace?: (host: Host) => void;
  onSelectHost?: (host: Host) => void;
}

export const ReportsHubView: React.FC<ReportsHubViewProps> = ({
  hosts,
  currentTheme = 'verde',
  activeAmbiente = 'GENERAL',
  initialEngine = 'ORACLE',
  onOpenWorkspace,
  onSelectHost,
}) => {
  const t = getThemeClasses(currentTheme);

  // Engine selection
  const [selectedEngine, setSelectedEngine] = useState<EngineType>(initialEngine);

  // Architecture selection
  const architectureList = useMemo(() => {
    return ARCHITECTURE_CATALOG[selectedEngine] || ARCHITECTURE_CATALOG['ORACLE'];
  }, [selectedEngine]);

  const [selectedArchId, setSelectedArchId] = useState<string>(() => {
    return architectureList[0]?.id || 'ORACLE_STANDALONE';
  });

  // When engine changes, sync default architecture
  const handleSelectEngine = (engine: EngineType) => {
    setSelectedEngine(engine);
    const newArchs = ARCHITECTURE_CATALOG[engine] || ARCHITECTURE_CATALOG['ORACLE'];
    if (newArchs.length > 0) {
      setSelectedArchId(newArchs[0].id);
    }
  };

  const currentArch: ArchitectureOption = useMemo(() => {
    return (
      architectureList.find((a) => a.id === selectedArchId) ||
      architectureList[0] || {
        id: 'DEFAULT',
        name: 'Arquitectura Estándar',
        shortLabel: 'Estándar',
        description: 'Configuración de servidor por defecto.',
        recommendedEngines: [selectedEngine],
        nodeCountEstimate: 1,
        features: [],
      }
    );
  }, [architectureList, selectedArchId]);

  // Host selection for the chosen engine
  const matchingHosts = useMemo(() => {
    const list = hosts.filter((h) => h.motor === selectedEngine);
    if (activeAmbiente !== 'GENERAL') {
      const filtered = list.filter((h) => h.ambiente === activeAmbiente);
      return filtered.length > 0 ? filtered : list;
    }
    return list;
  }, [hosts, selectedEngine, activeAmbiente]);

  const [selectedHostId, setSelectedHostId] = useState<number>(() => {
    return matchingHosts[0]?.id || (hosts[0]?.id ?? 1);
  });

  const selectedHost: Host = useMemo(() => {
    return hosts.find((h) => h.id === selectedHostId) || matchingHosts[0] || hosts[0];
  }, [hosts, selectedHostId, matchingHosts]);

  // Active Report Selection
  const [selectedReportId, setSelectedReportId] = useState<string>('rep_general');
  const [activeTab, setActiveTab] = useState<'preview' | 'findings' | 'visualizer' | 'script'>('preview');

  // Report Tree Filters & Search
  const [reportSearchQuery, setReportSearchQuery] = useState<string>('');
  const [ahfExpanded, setAhfExpanded] = useState<boolean>(true);
  const [storageExpanded, setStorageExpanded] = useState<boolean>(true);

  // Timeframe and Report Scope
  const [timeframe, setTimeframe] = useState<'24h' | '7d' | '30d' | 'custom'>('7d');
  const [reportScope, setReportScope] = useState<'ejecutivo' | 'dba_tecnico' | 'auditoria_completa'>('dba_tecnico');

  // Execution simulation state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [lastGeneratedAt, setLastGeneratedAt] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [scheduleEmail, setScheduleEmail] = useState<string>('dba.team@atalait.com');
  const [scheduleSuccessMsg, setScheduleSuccessMsg] = useState<string | null>(null);

  // Active report definition
  const activeReport: ReportDefinition = useMemo(() => {
    return REPORT_TAXONOMY_TREE.find((r) => r.id === selectedReportId) || REPORT_TAXONOMY_TREE[0];
  }, [selectedReportId]);

  // Active equivalent info for current engine
  const currentEquivalent = useMemo(() => {
    return (
      activeReport.engineEquivalents[selectedEngine] ||
      activeReport.engineEquivalents['ORACLE'] || {
        name: activeReport.title,
        toolOrCommand: activeReport.cliCommandSample,
        description: activeReport.description,
      }
    );
  }, [activeReport, selectedEngine]);

  // Handle live report generation simulation
  const handleGenerateLiveReport = () => {
    setIsGenerating(true);
    setGenerationProgress(10);
    const interval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          setTimeout(() => {
            setIsGenerating(false);
            setLastGeneratedAt(new Date().toLocaleTimeString('es-ES'));
          }, 300);
          return 100;
        }
        return prev + 25;
      });
    }, 180);
  };

  // Generate Tailored PDF Report
  const handleDownloadPdf = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Primary Branding Color
    const isThemeDark = currentTheme === 'obscuro' || currentTheme === 'grafito';
    const primaryRgb: [number, number, number] =
      currentTheme === 'verde' ? [14, 116, 64] : currentTheme === 'azul' ? [2, 132, 199] : [30, 41, 59];

    // Header Background
    doc.setFillColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    doc.rect(0, 0, pageWidth, 26, 'F');

    // Header Text
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('JREM DBA ENTERPRISE v4.0 · CENTRO DE REPORTES ESPECIALIZADOS', 14, 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(
      `Motor: ${selectedEngine} · Arquitectura: ${currentArch.name} · Host: ${selectedHost.hostname} (${selectedHost.ip})`,
      14,
      18
    );
    doc.text(`Fecha: ${new Date().toLocaleString('es-ES')}`, pageWidth - 14, 18, { align: 'right' });

    // Section 1: Title and Category
    doc.setTextColor(20, 30, 45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(activeReport.title.toUpperCase(), 14, 36);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Taxonomía: REPORTES › ${activeReport.category}${activeReport.subType ? ` › ${activeReport.subType}` : ''}`, 14, 42);

    // Section 2: Engine & Architecture Comparison Box
    doc.setFillColor(245, 247, 250);
    doc.roundedRect(14, 46, pageWidth - 28, 28, 2, 2, 'F');
    doc.setDrawColor(220, 226, 235);
    doc.roundedRect(14, 46, pageWidth - 28, 28, 2, 2, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(`Herramienta Nativa Oracle: ${activeReport.oracleName} [${activeReport.oracleAcronym}]`, 18, 53);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
    doc.text(`Equivalente en ${selectedEngine}: ${currentEquivalent.name}`, 18, 60);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(70, 80, 95);
    doc.text(`Comando / Driver: ${currentEquivalent.toolOrCommand}`, 18, 66);
    doc.text(`Arquitectura Evaluada: ${currentArch.name} (${currentArch.description})`, 18, 71);

    // Section 3: Key Metrics Table
    const metricsData = activeReport.sampleKeyMetrics.map((m) => [m.label, m.value, m.status.toUpperCase()]);

    autoTable(doc, {
      startY: 78,
      head: [['Métrica / Indicador Clave', 'Valor Registrado', 'Estatus']],
      body: metricsData,
      theme: 'grid',
      headStyles: {
        fillColor: primaryRgb,
        textColor: [255, 255, 255],
        fontSize: 8.5,
        fontStyle: 'bold',
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [30, 41, 59],
      },
      margin: { left: 14, right: 14 },
    });

    const finalYAfterMetrics = (doc as any).lastAutoTable.finalY + 8;

    // Section 4: Findings & Recommendations Table
    const findingsData = activeReport.sampleFindings.map((f) => [
      f.id,
      f.severity,
      f.title,
      f.recommendation,
      f.ruleId,
    ]);

    autoTable(doc, {
      startY: finalYAfterMetrics,
      head: [['ID', 'Severidad', 'Hallazgo / Regla Detectada', 'Recomendación Técnica DBA', 'Código']],
      body: findingsData,
      theme: 'grid',
      headStyles: {
        fillColor: [40, 50, 70],
        textColor: [255, 255, 255],
        fontSize: 8.5,
        fontStyle: 'bold',
      },
      bodyStyles: {
        fontSize: 7.5,
        textColor: [30, 41, 59],
      },
      columnStyles: {
        0: { cellWidth: 18 },
        1: { cellWidth: 20 },
        2: { cellWidth: 50 },
        3: { cellWidth: 70 },
        4: { cellWidth: 24 },
      },
      margin: { left: 14, right: 14 },
    });

    // Footer
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setDrawColor(200, 210, 220);
      doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(120, 130, 145);
      doc.text(
        `JREM DBA Diagnostic Engine · Documento Oficial de Reportes · Página ${i} de ${totalPages}`,
        14,
        pageHeight - 7
      );
      doc.text('CONFIDENCIAL - USO INTERNO', pageWidth - 14, pageHeight - 7, { align: 'right' });
    }

    const safeFilename = `reporte_${activeReport.id}_${selectedEngine.toLowerCase()}_${selectedHost.hostname}_${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(safeFilename);
  };

  // Copy CLI command
  const handleCopyScript = () => {
    navigator.clipboard.writeText(activeReport.cliCommandSample || currentEquivalent.toolOrCommand);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  // Mock chart data for Storage Projection
  const storageProjectionData = useMemo(() => {
    return [
      { mes: 'Ene', realGB: 2150, proyectadoGB: 2150, limiteGB: 3500 },
      { mes: 'Feb', realGB: 2210, proyectadoGB: 2210, limiteGB: 3500 },
      { mes: 'Mar', realGB: 2280, proyectadoGB: 2280, limiteGB: 3500 },
      { mes: 'Abr', realGB: 2340, proyectadoGB: 2340, limiteGB: 3500 },
      { mes: 'May', realGB: 2420, proyectadoGB: 2420, limiteGB: 3500 },
      { mes: 'Jun', realGB: 2490, proyectadoGB: 2490, limiteGB: 3500 },
      { mes: 'Jul', realGB: 2560, proyectadoGB: 2560, limiteGB: 3500 },
      { mes: 'Ago', realGB: 2640, proyectadoGB: 2640, limiteGB: 3500 },
      { mes: 'Sep', realGB: 2710, proyectadoGB: 2710, limiteGB: 3500 },
      { mes: 'Oct (Est.)', proyectadoGB: 2775, limiteGB: 3500 },
      { mes: 'Nov (Est.)', proyectadoGB: 2840, limiteGB: 3500 },
      { mes: 'Dic (Est.)', proyectadoGB: 2910, limiteGB: 3500 },
      { mes: 'Ene+1 (Est.)', proyectadoGB: 2980, limiteGB: 3500 },
      { mes: 'Feb+1 (Est.)', proyectadoGB: 3050, limiteGB: 3500 },
      { mes: 'Mar+1 (Est.)', proyectadoGB: 3120, limiteGB: 3500 },
    ];
  }, []);

  // Mock chart data for Volumetry distribution
  const volumetryData = useMemo(() => {
    return [
      { name: 'Datos Tablas (Datafiles)', value: 1680, color: '#0e7440' },
      { name: 'Índices B-Tree / GIN', value: 690, color: '#0284c7' },
      { name: 'Campos LOB / JSON / Blobs', value: 240, color: '#f59e0b' },
      { name: 'Archivos UNDO / TEMP', value: 160, color: '#8b5cf6' },
      { name: 'Espacio Libre Recuperable', value: 140, color: '#64748b' },
    ];
  }, []);

  // Mock chart data for Performance AWR / Wait Classes
  const waitClassData = useMemo(() => {
    return [
      { name: 'User I/O (Sequential)', value: 42, color: '#0284c7' },
      { name: 'CPU Time (Execute)', value: 34, color: '#10b981' },
      { name: 'Concurrency (Locks)', value: 11, color: '#f59e0b' },
      { name: 'System I/O (Redo/Log)', value: 8, color: '#6366f1' },
      { name: 'Network / Other', value: 5, color: '#94a3b8' },
    ];
  }, []);

  const ENGINES_LIST: EngineType[] = ['ORACLE', 'POSTGRESQL', 'MARIADB', 'MYSQL', 'SQL SERVER', 'MONGODB'];

  // Filtered reports for sidebar tree search
  const filteredReports = useMemo(() => {
    if (!reportSearchQuery.trim()) return REPORT_TAXONOMY_TREE;
    const q = reportSearchQuery.toLowerCase();
    return REPORT_TAXONOMY_TREE.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.oracleName.toLowerCase().includes(q) ||
        r.oracleAcronym.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        (r.engineEquivalents[selectedEngine]?.name || '').toLowerCase().includes(q)
    );
  }, [reportSearchQuery, selectedEngine]);

  return (
    <div className={`flex-1 flex flex-col h-full overflow-hidden ${t.pageBg} select-none`}>
      {/* 1. TOP DEDICATED HEADER: Engine Selector + Architecture Picker + Host Switcher */}
      <header className={`${t.cardBg} border-b ${t.tableBorder} px-4 py-2.5 flex-shrink-0 shadow-xs z-20 transition-colors`}>
        <div className="flex flex-col gap-2.5">
          {/* Top Line: Brand Title & Host/Architecture Selectors */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* LEFT: Title */}
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${t.cardInnerBg} border ${t.tableBorder} shadow-2xs`}>
                <FileText className="w-5 h-5" style={{ color: t.colors.indicador }} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className={`text-base font-black tracking-tight ${t.pageText}`}>
                    CENTRO DE REPORTES & TAXONOMÍA
                  </h1>
                  <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${t.cardInnerBg} border ${t.tableBorder} ${t.cardSubtext}`}>
                    v4.0 Enterprise
                  </span>
                </div>
                <p className={`text-[11px] ${t.cardSubtext} font-medium`}>
                  Generador dinámico de reportes técnicos Oracle y equivalentes por motor
                </p>
              </div>
            </div>

            {/* RIGHT: Architecture Selector & Target Host Selector (Desktop only) */}
            <div className="hidden lg:flex items-center gap-3 flex-wrap">
              {/* Architecture Selector */}
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${t.tableBorder} ${t.cardInnerBg} shadow-2xs`}>
                <Layers className="w-4 h-4 shrink-0" style={{ color: t.colors.indicador }} />
                <span className={`text-[11px] font-bold ${t.cardSubtext} whitespace-nowrap`}>
                  Arquitectura:
                </span>
                <select
                  id="report-architecture-select"
                  value={selectedArchId}
                  onChange={(e) => setSelectedArchId(e.target.value)}
                  className={`text-xs font-bold bg-transparent ${t.pageText} focus:outline-none cursor-pointer`}
                >
                  {architectureList.map((arch) => (
                    <option key={arch.id} value={arch.id} className={t.isDark ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>
                      {arch.name} ({arch.shortLabel})
                    </option>
                  ))}
                </select>
              </div>

              {/* Host Selector */}
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${t.tableBorder} ${t.cardInnerBg} shadow-2xs`}>
                <Server className="w-4 h-4 shrink-0" style={{ color: t.colors.indicador }} />
                <span className={`text-[11px] font-bold ${t.cardSubtext} whitespace-nowrap`}>
                  Host / BD:
                </span>
                <select
                  id="report-host-select"
                  value={selectedHostId}
                  onChange={(e) => setSelectedHostId(Number(e.target.value))}
                  className={`text-xs font-bold bg-transparent ${t.pageText} focus:outline-none cursor-pointer max-w-[200px] truncate`}
                >
                  {matchingHosts.map((h) => (
                    <option key={h.id} value={h.id} className={t.isDark ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>
                      {h.hostname} - {h.db} ({h.ambiente})
                    </option>
                  ))}
                </select>
                {onOpenWorkspace && (
                  <button
                    id="report-open-workspace-btn"
                    onClick={() => onOpenWorkspace(selectedHost)}
                    title="Abrir Diagnóstico en Vivo en Workspace"
                    className="p-1 rounded-md hover:bg-white/10 text-emerald-400 cursor-pointer transition-transform hover:scale-110 ml-0.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Line: Desktop Engine Selector Buttons with Clean Icons & Labels */}
          <div className="hidden lg:flex items-center justify-between gap-2 pt-1 border-t border-slate-200/50 dark:border-slate-800/60">
            <div className={`flex items-center gap-1.5 p-1 rounded-xl ${t.cardInnerBg} border ${t.tableBorder} shadow-2xs overflow-x-auto no-scrollbar`}>
              {ENGINES_LIST.map((eng) => {
                const isEngActive = eng === selectedEngine;
                return (
                  <button
                    key={eng}
                    id={`report-engine-btn-${eng.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => handleSelectEngine(eng)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap select-none ${
                      isEngActive
                        ? currentTheme === 'fuego'
                          ? 'bg-[#facc15] text-[#16181d] font-black shadow-xs border border-[#facc15]'
                          : `${t.btnPrimary} shadow-xs scale-[1.02]`
                        : `${t.cardInnerBg} ${t.pageText} opacity-80 hover:opacity-100 border ${t.tableBorder} hover:bg-white/10`
                    }`}
                  >
                    <EngineIcon engine={eng} className="w-4 h-4 object-contain shrink-0" />
                    <span>{ENGINE_CONFIGS[eng]?.label || eng}</span>
                  </button>
                );
              })}
            </div>

            <span className={`text-[11px] font-mono ${t.cardSubtext} px-2.5 py-1 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} hidden xl:inline-block`}>
              Motor Activo: <strong className={t.pageText}>{ENGINE_CONFIGS[selectedEngine]?.label || selectedEngine}</strong>
            </span>
          </div>

          {/* Mobile Dynamic Retractable Accordion Submenu */}
          <div className="flex lg:hidden w-full">
            <MobileSubmenuAccordion
              items={[
                {
                  id: 'motor',
                  label: 'Motor',
                  shortLabel: 'Motor',
                  value: selectedEngine,
                  displayValue: selectedEngine,
                  icon: <EngineIcon engine={selectedEngine} className="w-3.5 h-3.5" />,
                  options: ENGINES_LIST.map((eng) => ({
                    id: eng,
                    label: ENGINE_CONFIGS[eng]?.label || eng,
                    icon: <EngineIcon engine={eng} className="w-3.5 h-3.5" />,
                  })),
                  onSelect: (eng) => handleSelectEngine(eng as EngineType),
                },
                {
                  id: 'arquitectura',
                  label: 'Arquitectura',
                  shortLabel: 'Arq',
                  value: selectedArchId,
                  displayValue: architectureList.find((a) => a.id === selectedArchId)?.shortLabel || selectedArchId,
                  icon: <Layers className="w-3.5 h-3.5 text-sky-500" />,
                  options: architectureList.map((arch) => ({
                    id: arch.id,
                    label: `${arch.name} (${arch.shortLabel})`,
                  })),
                  onSelect: (archId) => setSelectedArchId(archId),
                },
                {
                  id: 'host',
                  label: 'Host',
                  shortLabel: 'Host',
                  value: String(selectedHostId),
                  displayValue: matchingHosts.find((h) => h.id === selectedHostId)?.hostname || String(selectedHostId),
                  icon: <Server className="w-3.5 h-3.5 text-emerald-500" />,
                  options: matchingHosts.map((h) => ({
                    id: String(h.id),
                    label: `${h.hostname} (${h.db})`,
                  })),
                  onSelect: (hId) => setSelectedHostId(Number(hId)),
                },
                {
                  id: 'pestana',
                  label: 'Pestaña',
                  shortLabel: 'Vista',
                  value: activeTab,
                  displayValue:
                    activeTab === 'preview'
                      ? 'Preview'
                      : activeTab === 'findings'
                      ? 'Hallazgos'
                      : activeTab === 'visualizer'
                      ? 'Métricas'
                      : 'Script',
                  options: [
                    { id: 'preview', label: 'Vista Previa Informe' },
                    { id: 'findings', label: `Hallazgos (${activeReport.sampleFindings.length})` },
                    { id: 'visualizer', label: 'Métricas Gráficas' },
                    { id: 'script', label: 'Script SQL / CLI' },
                  ],
                  onSelect: (tab) => setActiveTab(tab as any),
                },
              ]}
              theme={currentTheme}
              title="Reportes"
            />
          </div>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE: Left Tree Column + Right Detailed Report Engine */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
        {/* LEFT COLUMN: Hierarchical Report Tree Navigator */}
        <aside
          className={`w-full md:w-80 lg:w-96 flex-shrink-0 flex flex-col border-r ${t.tableBorder} ${t.cardBg} overflow-hidden`}
        >
          {/* Tree Header with Search & Badge */}
          <div className={`p-3 border-b ${t.tableBorder} space-y-2`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <FolderTree className="w-4 h-4 text-emerald-500" />
                <span className={`text-xs font-black uppercase tracking-wider ${t.pageText}`}>
                  Taxonomía de Reportes
                </span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${t.cardInnerBg} border ${t.tableBorder} ${t.cardSubtext}`}>
                {filteredReports.length} Tipos
              </span>
            </div>

            {/* Search filter in tree */}
            <div className="relative">
              <Search className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 ${t.cardSubtext}`} />
              <input
                type="text"
                id="report-search-tree-input"
                value={reportSearchQuery}
                onChange={(e) => setReportSearchQuery(e.target.value)}
                placeholder="Buscar reporte, AHF, ORAchk, DBSAT..."
                className={`w-full text-xs pl-8 pr-3 py-1.5 rounded-md border ${t.tableBorder} ${t.cardInnerBg} ${t.pageText} placeholder:${t.cardSubtext} focus:outline-none focus:ring-1 focus:ring-emerald-500`}
              />
            </div>
          </div>

          {/* Tree Node List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {/* Top Root Node: REPORTES */}
            <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-extrabold text-emerald-500">
              <FileText className="w-3.5 h-3.5" />
              <span>├── REPORTES</span>
            </div>

            {/* Level 1: Standard Single-level reports */}
            {filteredReports
              .filter((r) => r.category !== 'AHF' && r.category !== 'STORAGE')
              .map((rep) => {
                const isSelected = rep.id === selectedReportId;
                const eq = rep.engineEquivalents[selectedEngine];
                return (
                  <button
                    key={rep.id}
                    id={`report-tree-node-${rep.id}`}
                    onClick={() => setSelectedReportId(rep.id)}
                    className={`w-full text-left flex items-start gap-2 px-3 py-2 rounded-lg transition-all border ${
                      isSelected
                        ? `${t.cardInnerBg} ${t.tableBorder} border-l-4 border-l-emerald-500 shadow-xs`
                        : `border-transparent hover:${t.cardInnerBg}`
                    }`}
                  >
                    <span className="text-emerald-500/70 font-mono text-xs select-none">│ ├──</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-xs font-bold truncate ${
                            isSelected ? `${t.pageText} font-black text-emerald-400` : t.pageText
                          }`}
                        >
                          {rep.oracleAcronym}
                        </span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded ${t.cardInnerBg} border ${t.tableBorder} ${t.cardSubtext}`}>
                          {rep.defaultFrequency}
                        </span>
                      </div>
                      <p className={`text-[11px] ${t.cardSubtext} truncate mt-0.5`}>
                        {selectedEngine === 'ORACLE' ? rep.title : eq?.name || rep.title}
                      </p>
                    </div>
                  </button>
                );
              })}

            {/* Level 1 Branch: AHF (Oracle Autonomous Health Framework) */}
            <div className="pt-2">
              <button
                onClick={() => setAhfExpanded(!ahfExpanded)}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs font-bold ${t.cardInnerBg} border ${t.tableBorder} ${t.pageText} hover:bg-emerald-600/10 transition-colors`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-emerald-500 font-mono">├──</span>
                  <Activity className="w-3.5 h-3.5 text-purple-400" />
                  <span>AHF (Autonomous Health Framework)</span>
                </div>
                {ahfExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>

              {ahfExpanded && (
                <div className="pl-4 pt-1 space-y-1 border-l border-emerald-500/30 ml-4">
                  {/* Main AHF Overview */}
                  <button
                    onClick={() => setSelectedReportId('rep_ahf')}
                    className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                      selectedReportId === 'rep_ahf'
                        ? `${t.cardInnerBg} border border-purple-500/50 text-purple-400 font-bold`
                        : `${t.cardSubtext} hover:${t.pageText}`
                    }`}
                  >
                    <span className="font-mono text-purple-400">│ ├──</span>
                    <span>AHF Suite Completa</span>
                  </button>

                  {/* AHF Sub 1: ORAchk */}
                  <button
                    onClick={() => setSelectedReportId('rep_ahf_orachk')}
                    className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                      selectedReportId === 'rep_ahf_orachk'
                        ? `${t.cardInnerBg} border border-emerald-500/50 text-emerald-400 font-bold`
                        : `${t.cardSubtext} hover:${t.pageText}`
                    }`}
                  >
                    <span className="font-mono text-emerald-400">│ ├──</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">ORAchk</span>
                        <span className="text-[9px] font-mono text-emerald-500">Proactivo</span>
                      </div>
                      <p className={`text-[10px] ${t.cardSubtext} truncate`}>Mejores Prácticas & Riesgos</p>
                    </div>
                  </button>

                  {/* AHF Sub 2: EXAchk */}
                  <button
                    onClick={() => setSelectedReportId('rep_ahf_exachk')}
                    className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                      selectedReportId === 'rep_ahf_exachk'
                        ? `${t.cardInnerBg} border border-blue-500/50 text-blue-400 font-bold`
                        : `${t.cardSubtext} hover:${t.pageText}`
                    }`}
                  >
                    <span className="font-mono text-blue-400">│ ├──</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">EXAchk</span>
                        <span className="text-[9px] font-mono text-blue-500">Exadata/Engineered</span>
                      </div>
                      <p className={`text-[10px] ${t.cardSubtext} truncate`}>Smart Scan & Celdas Storage</p>
                    </div>
                  </button>

                  {/* AHF Sub 3: Trace File Analyzer */}
                  <button
                    onClick={() => setSelectedReportId('rep_ahf_tfa')}
                    className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                      selectedReportId === 'rep_ahf_tfa'
                        ? `${t.cardInnerBg} border border-amber-500/50 text-amber-400 font-bold`
                        : `${t.cardSubtext} hover:${t.pageText}`
                    }`}
                  >
                    <span className="font-mono text-amber-400">│ └──</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">Trace File Analyzer (TFA)</span>
                        <span className="text-[9px] font-mono text-amber-500">Logs AI</span>
                      </div>
                      <p className={`text-[10px] ${t.cardSubtext} truncate`}>Alert Logs & Tracing</p>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Level 1 Branch: STORAGE */}
            <div className="pt-2">
              <button
                onClick={() => setStorageExpanded(!storageExpanded)}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs font-bold ${t.cardInnerBg} border ${t.tableBorder} ${t.pageText} hover:bg-emerald-600/10 transition-colors`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-emerald-500 font-mono">├──</span>
                  <HardDrive className="w-3.5 h-3.5 text-amber-500" />
                  <span>STORAGE & CAPACIDAD</span>
                </div>
                {storageExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>

              {storageExpanded && (
                <div className="pl-4 pt-1 space-y-1 border-l border-emerald-500/30 ml-4">
                  {/* Storage Main */}
                  <button
                    onClick={() => setSelectedReportId('rep_storage')}
                    className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                      selectedReportId === 'rep_storage'
                        ? `${t.cardInnerBg} border border-amber-500/50 text-amber-400 font-bold`
                        : `${t.cardSubtext} hover:${t.pageText}`
                    }`}
                  >
                    <span className="font-mono text-amber-400">│ ├──</span>
                    <span>Resumen Storage Tablespaces/ASM</span>
                  </button>

                  {/* Storage Sub 1: PROYECCIÓN DE CRECIMIENTO */}
                  <button
                    onClick={() => setSelectedReportId('rep_storage_proyeccion')}
                    className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                      selectedReportId === 'rep_storage_proyeccion'
                        ? `${t.cardInnerBg} border border-emerald-500/50 text-emerald-400 font-bold`
                        : `${t.cardSubtext} hover:${t.pageText}`
                    }`}
                  >
                    <span className="font-mono text-emerald-400">│ ├──</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">PROYECCIÓN DE CRECIMIENTO</span>
                        <span className="text-[9px] font-mono text-emerald-400">Predictivo</span>
                      </div>
                      <p className={`text-[10px] ${t.cardSubtext} truncate`}>Capacity Planning & Days-Until-Full</p>
                    </div>
                  </button>

                  {/* Storage Sub 2: VOLUMETRÍA */}
                  <button
                    onClick={() => setSelectedReportId('rep_storage_volumetria')}
                    className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                      selectedReportId === 'rep_storage_volumetria'
                        ? `${t.cardInnerBg} border border-blue-500/50 text-blue-400 font-bold`
                        : `${t.cardSubtext} hover:${t.pageText}`
                    }`}
                  >
                    <span className="font-mono text-blue-400">│ └──</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">VOLUMETRÍA</span>
                        <span className="text-[9px] font-mono text-blue-400">Físico</span>
                      </div>
                      <p className={`text-[10px] ${t.cardSubtext} truncate`}>Tablas, Índices, Particiones y LOBs</p>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT MAIN PANEL: Active Report Detail & Generation Engine */}
        <main className={`flex-1 flex flex-col overflow-hidden ${t.pageBg} min-w-0`}>
          {/* Main Panel Sub-Header & Controls */}
          <div className={`${t.cardBg} border-b ${t.tableBorder} px-4 py-3 flex-shrink-0 shadow-xs`}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              {/* Left: Report Title & Equivalency banner */}
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-[11px] font-black px-2 py-0.5 rounded ${t.cardInnerBg} border ${t.tableBorder} text-emerald-400`}>
                    {activeReport.category}
                  </span>
                  <h2 className={`text-base font-black ${t.pageText} truncate`}>
                    {activeReport.title}
                  </h2>
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs flex-wrap">
                  <span className={`${t.cardSubtext} font-medium`}>
                    Base Oracle: <strong className={t.pageText}>{activeReport.oracleName}</strong>
                  </span>
                  <span className="text-slate-500">•</span>
                  <span className="text-sky-400 font-semibold">
                    Equivalente en {selectedEngine}: {currentEquivalent.name}
                  </span>
                </div>
              </div>

              {/* Right: Generation Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Generate Live Button */}
                <button
                  id="report-generate-live-btn"
                  onClick={handleGenerateLiveReport}
                  disabled={isGenerating}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer ${
                    isGenerating
                      ? 'bg-slate-700 text-slate-300 cursor-wait opacity-80'
                      : currentTheme === 'fuego'
                      ? 'bg-[#facc15] hover:bg-[#facc15]/90 text-[#16181d] font-black active:scale-98'
                      : `${t.btnPrimary} active:scale-98`
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Extrayendo ({generationProgress}%)...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Generar en Vivo</span>
                    </>
                  )}
                </button>

                {/* PDF Export Button */}
                <button
                  id="report-export-pdf-btn"
                  onClick={handleDownloadPdf}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all shadow-xs cursor-pointer ${
                    currentTheme === 'fuego'
                      ? 'bg-[#2f1f18] hover:bg-[#c2410c]/35 text-[#fefce8] border-[#c2410c]/65'
                      : currentTheme === 'azul'
                      ? 'bg-sky-50 hover:bg-sky-100 text-sky-700 border-sky-200'
                      : `${t.cardInnerBg} ${t.pageText} border ${t.tableBorder} hover:bg-white/10`
                  } active:scale-98`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar PDF</span>
                </button>

                {/* Schedule Modal Trigger */}
                <button
                  id="report-schedule-modal-trigger"
                  onClick={() => setShowScheduleModal(true)}
                  className={`p-2 rounded-lg border ${t.tableBorder} ${t.cardInnerBg} ${t.cardSubtext} hover:${t.pageText} transition-all cursor-pointer hover:border-amber-400/50`}
                  title="Programar Envío Recurrente"
                >
                  <Calendar className="w-4 h-4 text-amber-400" />
                </button>
              </div>
            </div>

            {/* Parameter & Timeframe Strip */}
            <div className={`flex items-center justify-between mt-3 pt-2.5 border-t ${t.tableBorder} text-xs flex-wrap gap-2`}>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`text-[11px] font-bold ${t.cardSubtext} mr-1`}>Periodo:</span>
                {(['24h', '7d', '30d', 'custom'] as const).map((tf) => {
                  const isActive = timeframe === tf;
                  return (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                        isActive
                          ? currentTheme === 'fuego'
                            ? 'bg-[#facc15] text-[#16181d] shadow-xs'
                            : `${t.btnPrimary} shadow-xs`
                          : `${t.cardInnerBg} ${t.cardSubtext} hover:${t.pageText} border ${t.tableBorder}`
                      }`}
                    >
                      {tf === '24h' ? 'Últimas 24h' : tf === '7d' ? 'Últimos 7 días' : tf === '30d' ? 'Últimos 30 días' : 'Personalizado'}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`text-[11px] font-bold ${t.cardSubtext} mr-1`}>Nivel:</span>
                {(['ejecutivo', 'dba_tecnico', 'auditoria_completa'] as const).map((lvl) => {
                  const isActive = reportScope === lvl;
                  return (
                    <button
                      key={lvl}
                      onClick={() => setReportScope(lvl)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                        isActive
                          ? currentTheme === 'fuego'
                            ? 'bg-[#facc15] text-[#16181d] shadow-xs'
                            : currentTheme === 'azul'
                            ? 'bg-sky-600 text-white shadow-xs'
                            : `${t.btnPrimary} shadow-xs`
                          : `${t.cardInnerBg} ${t.cardSubtext} hover:${t.pageText} border ${t.tableBorder}`
                      }`}
                    >
                      {lvl === 'ejecutivo' ? 'Ejecutivo' : lvl === 'dba_tecnico' ? 'Técnico DBA' : 'Auditoría Completa'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation Tabs (Preview, Findings, Visualizer, Script) */}
            <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
              {[
                { id: 'preview', label: 'Resumen & Ficha Técnica', icon: FileText },
                { id: 'findings', label: 'Hallazgos & Recomendaciones', icon: CheckCircle2 },
                { id: 'visualizer', label: 'Visualizador Gráfico & Tendencias', icon: BarChart3 },
                { id: 'script', label: 'Script de Extracción & CLI', icon: Code2 },
              ].map((tab) => {
                const isTabActive = activeTab === tab.id;
                const IconComp = tab.icon;
                return (
                  <button
                    key={tab.id}
                    id={`report-tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
                      isTabActive
                        ? `${t.cardInnerBg} ${t.pageText} border ${t.tableBorder} shadow-xs ring-1 ring-emerald-500/30`
                        : `border-transparent ${t.cardSubtext} hover:${t.pageText} hover:bg-white/5`
                    }`}
                  >
                    <IconComp className={`w-3.5 h-3.5 ${isTabActive ? 'text-emerald-400' : 'opacity-70'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Report Tab Content Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Progress Bar when Generating */}
            {isGenerating && (
              <div className={`p-3 rounded-lg ${t.cardBg} border ${t.tableBorder} shadow-sm animate-pulse`}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className={`font-bold ${t.pageText} flex items-center gap-2`}>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                    Conectando a {selectedHost.hostname} ({selectedHost.ip}) vía {currentEquivalent.toolOrCommand.slice(0, 30)}...
                  </span>
                  <span className="font-mono text-emerald-400 font-bold">{generationProgress}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-sky-500 h-2 transition-all duration-200"
                    style={{ width: `${generationProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* TAB 1: PREVIEW & TECHNICAL SUMMARY */}
            {activeTab === 'preview' && (
              <div className="space-y-4">
                {/* Executive Summary Card */}
                <div className={`p-4 rounded-xl ${t.cardBg} border ${t.tableBorder} shadow-sm space-y-3`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className={`text-sm font-black ${t.pageText}`}>
                        Propósito & Valor del Diagnóstico
                      </h3>
                      <p className={`text-xs ${t.cardSubtext} mt-1 leading-relaxed`}>
                        {activeReport.description}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${t.cardInnerBg} border ${t.tableBorder} text-emerald-400`}>
                        Impacto: {activeReport.resourceImpact}
                      </span>
                    </div>
                  </div>

                  {/* Equivalency & Architecture Mapping Banner */}
                  <div className={`p-3 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} space-y-2`}>
                    <div className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" />
                      <span>Mapeo Técnico Multi-Motor:</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className={`text-[10px] font-bold ${t.cardSubtext} uppercase tracking-wider block`}>
                          Herramienta Nativa Oracle
                        </span>
                        <p className={`font-semibold ${t.pageText}`}>
                          {activeReport.oracleName} ({activeReport.oracleAcronym})
                        </p>
                      </div>
                      <div>
                        <span className={`text-[10px] font-bold ${t.cardSubtext} uppercase tracking-wider block`}>
                          Equivalente en {selectedEngine} ({currentArch.name})
                        </span>
                        <p className="font-semibold text-emerald-400">
                          {currentEquivalent.name}
                        </p>
                        <code className={`text-[10px] font-mono ${t.cardSubtext} block mt-0.5`}>
                          {currentEquivalent.toolOrCommand}
                        </code>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {activeReport.sampleKeyMetrics.map((metric, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl ${t.cardBg} border ${t.tableBorder} shadow-2xs flex flex-col justify-between`}
                    >
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${t.cardSubtext}`}>
                        {metric.label}
                      </span>
                      <div className="flex items-baseline justify-between mt-2">
                        <span className={`text-sm font-black font-mono ${t.pageText}`}>
                          {metric.value}
                        </span>
                        {metric.status === 'ok' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : metric.status === 'warn' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Technical Architecture Specs */}
                <div className={`p-4 rounded-xl ${t.cardBg} border ${t.tableBorder} shadow-sm space-y-3`}>
                  <h4 className={`text-xs font-black uppercase tracking-wider ${t.pageText} flex items-center gap-1.5`}>
                    <Layers className="w-3.5 h-3.5 text-emerald-400" />
                    Parámetros de la Arquitectura Seleccionada ({currentArch.name})
                  </h4>
                  <p className={`text-xs ${t.cardSubtext}`}>
                    {currentArch.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {currentArch.features.map((feat, i) => (
                      <span
                        key={i}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-md ${t.cardInnerBg} border ${t.tableBorder} ${t.pageText}`}
                      >
                        ✓ {feat}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: FINDINGS & RECOMMENDATIONS */}
            {activeTab === 'findings' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className={`text-xs font-black uppercase tracking-wider ${t.pageText}`}>
                    Hallazgos de Diagnóstico ({activeReport.sampleFindings.length} Evaluados)
                  </h3>
                  <span className={`text-xs ${t.cardSubtext}`}>
                    Host: {selectedHost.hostname} ({selectedHost.ip})
                  </span>
                </div>

                <div className="space-y-2">
                  {activeReport.sampleFindings.map((finding) => {
                    const isPassed = finding.severity === 'PASSED';
                    const isWarn = finding.severity === 'WARNING';
                    const isCrit = finding.severity === 'CRITICAL';
                    return (
                      <div
                        key={finding.id}
                        className={`p-3.5 rounded-xl ${t.cardBg} border ${
                          isCrit
                            ? 'border-rose-500/50 bg-rose-500/5'
                            : isWarn
                            ? 'border-amber-500/50 bg-amber-500/5'
                            : `${t.tableBorder}`
                        } shadow-xs space-y-2`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {isPassed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            ) : isWarn ? (
                              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                            ) : isCrit ? (
                              <XCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                            ) : (
                              <Info className="w-4 h-4 text-sky-500 flex-shrink-0" />
                            )}
                            <span className={`text-xs font-black ${t.pageText}`}>
                              {finding.title}
                            </span>
                          </div>
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded uppercase font-mono ${
                              isPassed
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : isWarn
                                ? 'bg-amber-500/20 text-amber-400'
                                : isCrit
                                ? 'bg-rose-500/20 text-rose-400'
                                : 'bg-sky-500/20 text-sky-400'
                            }`}
                          >
                            {finding.severity}
                          </span>
                        </div>

                        <div className={`p-2.5 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} text-xs leading-relaxed space-y-1`}>
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                            <span>Regla: {finding.ruleId}</span>
                            <span>ID: {finding.id}</span>
                          </div>
                          <p className={t.cardSubtext}>
                            <strong className={t.pageText}>Acción Recomendada:</strong> {finding.recommendation}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: VISUALIZER & CHARTS */}
            {activeTab === 'visualizer' && (
              <div className="space-y-4">
                {/* Specific Visualizer for Capacity / Storage Growth */}
                {activeReport.id === 'rep_storage_proyeccion' ? (
                  <div className={`p-4 rounded-xl ${t.cardBg} border ${t.tableBorder} shadow-sm space-y-3`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className={`text-sm font-black ${t.pageText}`}>
                          Proyección de Crecimiento & Curva de Capacidad (15 Meses)
                        </h3>
                        <p className={`text-xs ${t.cardSubtext}`}>
                          Modelado predictivo de ingesta de datos en GB vs Límite de Almacenamiento Asignado (3.5 TB)
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-400 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20">
                        Autonomía: 418 Días Restantes
                      </span>
                    </div>

                    <div className="h-64 w-full pt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={storageProjectionData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                          <XAxis dataKey="mes" stroke="#94a3b8" fontSize={11} />
                          <YAxis stroke="#94a3b8" fontSize={11} unit=" GB" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#0f172a',
                              borderColor: '#334155',
                              borderRadius: '8px',
                              fontSize: '12px',
                            }}
                          />
                          <Area type="monotone" dataKey="realGB" stroke="#10b981" fill="#10b981" fillOpacity={0.3} name="Consumo Real (GB)" />
                          <Area type="monotone" dataKey="proyectadoGB" stroke="#38bdf8" strokeDasharray="4 4" fill="#38bdf8" fillOpacity={0.15} name="Proyección (GB)" />
                          <Area type="monotone" dataKey="limiteGB" stroke="#ef4444" fill="none" name="Límite Físico (3.5 TB)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ) : activeReport.id === 'rep_storage_volumetria' || activeReport.id === 'rep_storage' ? (
                  /* Specific Visualizer for Storage Volumetry */
                  <div className={`p-4 rounded-xl ${t.cardBg} border ${t.tableBorder} shadow-sm space-y-3`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className={`text-sm font-black ${t.pageText}`}>
                          Distribución Física del Espacio Asignado (2.9 TB Total)
                        </h3>
                        <p className={`text-xs ${t.cardSubtext}`}>
                          Desglose por tablas, índices B-Tree, LOBs y datafiles temporales
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <div className="h-60 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={volumetryData}
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={85}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {volumetryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#0f172a',
                                borderColor: '#334155',
                                borderRadius: '8px',
                                fontSize: '12px',
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="space-y-2">
                        {volumetryData.map((item, i) => (
                          <div key={i} className={`p-2 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} flex items-center justify-between text-xs`}>
                            <div className="flex items-center gap-2">
                              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                              <span className={`font-semibold ${t.pageText}`}>{item.name}</span>
                            </div>
                            <span className="font-mono font-bold text-slate-300">{item.value} GB</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Default Performance Wait Classes / Health Distribution */
                  <div className={`p-4 rounded-xl ${t.cardBg} border ${t.tableBorder} shadow-sm space-y-3`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className={`text-sm font-black ${t.pageText}`}>
                          Desglose de Eventos de Espera & Consumo de DB Time
                        </h3>
                        <p className={`text-xs ${t.cardSubtext}`}>
                          Mapeo AWR/ASH de clases de espera dominantes en {selectedHost.hostname}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <div className="h-60 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={waitClassData}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={80}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {waitClassData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#0f172a',
                                borderColor: '#334155',
                                borderRadius: '8px',
                                fontSize: '12px',
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="space-y-2">
                        {waitClassData.map((item, i) => (
                          <div key={i} className={`p-2 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} flex items-center justify-between text-xs`}>
                            <div className="flex items-center gap-2">
                              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                              <span className={`font-semibold ${t.pageText}`}>{item.name}</span>
                            </div>
                            <span className="font-mono font-bold text-emerald-400">{item.value}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: EXTRACTION SCRIPT & CLI COMMANDS */}
            {activeTab === 'script' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className={`text-xs font-black uppercase tracking-wider ${t.pageText}`}>
                    Comando de Extracción CLI / Script de Automatización
                  </h3>
                  <button
                    onClick={handleCopyScript}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold ${t.cardInnerBg} border ${t.tableBorder} ${t.pageText} hover:bg-emerald-600/20 transition-colors`}
                  >
                    {copiedScript ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedScript ? 'Copiado' : 'Copiar Comando'}</span>
                  </button>
                </div>

                {/* Shell / CLI Block */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-400 overflow-x-auto space-y-2">
                  <div className="text-slate-500 text-[11px]">
                    # Comando de extracción oficial para {activeReport.title} en {selectedEngine}
                  </div>
                  <div className="text-slate-200">
                    $ <span className="text-emerald-400">{activeReport.cliCommandSample}</span>
                  </div>
                  <div className="pt-2 text-slate-500 text-[11px]">
                    # Sentencia de diagnóstico interna / query de motor:
                  </div>
                  <div className="text-sky-300">
                    {currentEquivalent.toolOrCommand}
                  </div>
                </div>

                <div className={`p-3 rounded-lg ${t.cardInnerBg} border ${t.tableBorder} text-xs ${t.cardSubtext} flex items-center gap-2`}>
                  <Info className="w-4 h-4 text-sky-400 flex-shrink-0" />
                  <span>
                    Este comando puede ser ejecutado directamente en el servidor remoto a través del Agente Python JREM o mediante pipelines CI/CD de infraestructura.
                  </span>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* 3. SCHEDULE MODAL (Programar Envío Recurrente) */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className={`w-full max-w-md p-5 rounded-2xl ${t.cardBg} border ${t.tableBorder} shadow-2xl space-y-4`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-400" />
                <h3 className={`text-base font-black ${t.pageText}`}>
                  Programar Reporte Recurrente
                </h3>
              </div>
              <button
                onClick={() => setShowScheduleModal(false)}
                className={`p-1 rounded-md ${t.cardInnerBg} ${t.cardSubtext} hover:${t.pageText}`}
              >
                ✕
              </button>
            </div>

            <p className={`text-xs ${t.cardSubtext}`}>
              Configura el envío automático del reporte <strong>{activeReport.title}</strong> para el host{' '}
              <strong>{selectedHost.hostname}</strong>.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className={`block font-bold ${t.pageText} mb-1`}>Frecuencia de Envío</label>
                <select className={`w-full px-3 py-2 rounded-lg border ${t.tableBorder} ${t.cardInnerBg} ${t.pageText}`}>
                  <option value="daily">Diario (06:00 AM)</option>
                  <option value="weekly">Semanal (Lunes 07:00 AM)</option>
                  <option value="monthly">Mensual (1° de cada mes)</option>
                </select>
              </div>

              <div>
                <label className={`block font-bold ${t.pageText} mb-1`}>Destinatarios (Email / Webhook)</label>
                <input
                  type="email"
                  value={scheduleEmail}
                  onChange={(e) => setScheduleEmail(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border ${t.tableBorder} ${t.cardInnerBg} ${t.pageText}`}
                  placeholder="dba.team@atalait.com"
                />
              </div>

              <div>
                <label className={`block font-bold ${t.pageText} mb-1`}>Formato Adjunto</label>
                <div className="flex gap-2">
                  <span className={`px-2.5 py-1 rounded border ${t.tableBorder} ${t.cardInnerBg} font-bold text-emerald-400`}>
                    PDF Ejecutivo
                  </span>
                  <span className={`px-2.5 py-1 rounded border ${t.tableBorder} ${t.cardInnerBg} font-bold ${t.cardSubtext}`}>
                    JSON
                  </span>
                  <span className={`px-2.5 py-1 rounded border ${t.tableBorder} ${t.cardInnerBg} font-bold ${t.cardSubtext}`}>
                    CSV
                  </span>
                </div>
              </div>
            </div>

            {scheduleSuccessMsg && (
              <div className="p-2.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{scheduleSuccessMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowScheduleModal(false)}
                className={`px-3 py-1.5 rounded-lg border ${t.tableBorder} ${t.cardSubtext} hover:${t.pageText} text-xs font-bold`}
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  setScheduleSuccessMsg('Tarea programada exitosamente en el cron JREM.');
                  setTimeout(() => {
                    setShowScheduleModal(false);
                    setScheduleSuccessMsg(null);
                  }, 1500);
                }}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs"
              >
                Guardar Programación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
