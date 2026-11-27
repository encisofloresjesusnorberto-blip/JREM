import React, { useState, useMemo, useEffect } from 'react';
import {
  DatabaseTask,
  TaskCategory,
  TaskStatus,
  INITIAL_TASKS,
  TASK_CATEGORIES_META,
} from '../data/tasksData';
import { EngineType, AmbienteType, Host } from '../types';
import { AppTheme } from '../utils/themeConfig';
import { getTaskThemePalette } from '../utils/taskThemeConfig';
import { loginAudio } from '../utils/audioSynth';
import { EngineLogo, EngineIcon } from './EngineLogos';
import { TaskCardBanner } from './TaskCardBanner';
import { TaskModal } from './TaskModal';
import { DropdownPill } from './DropdownPill';
import { MobileSubmenuAccordion, MobileSubmenuItem } from './MobileSubmenuAccordion';
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  ArrowLeft,
  Activity,
  Clock,
  Wrench,
  AlertTriangle,
  TrendingUp,
  Layers,
  ChevronRight,
  Database,
  Server,
  Sparkles,
  CheckCircle2,
  BarChart3,
  SlidersHorizontal,
  Flame,
  Zap,
} from 'lucide-react';

interface TasksHubViewProps {
  hosts: Host[];
  currentTheme: AppTheme;
  activeAmbiente?: AmbienteType;
  initialEngine?: EngineType;
  searchQuery?: string;
  onSelectHost?: (host: Host) => void;
  onOpenWorkspace?: (host: Host) => void;
}

const ALL_ENGINES: { type: EngineType; title: string; subtitle: string; iconKey: string }[] = [
  {
    type: 'ORACLE',
    title: 'Oracle Database Enterprise',
    subtitle: 'RAC, Data Guard, Multitenant & ASM Diskgroups',
    iconKey: 'oracle',
  },
  {
    type: 'SQL SERVER',
    title: 'Microsoft SQL Server',
    subtitle: 'AlwaysOn AG, Transaction Log & Index Maintenance',
    iconKey: 'sqlserver',
  },
  {
    type: 'POSTGRESQL',
    title: 'PostgreSQL Enterprise',
    subtitle: 'Patroni High Availability, WAL & Autovacuum Tuning',
    iconKey: 'postgresql',
  },
  {
    type: 'MYSQL',
    title: 'MySQL Enterprise',
    subtitle: 'InnoDB Buffer Pool, Group Replication & Thread Pool',
    iconKey: 'mysql',
  },
  {
    type: 'MARIADB',
    title: 'MariaDB Galera',
    subtitle: 'Galera Multi-Master Cluster & SST Sync',
    iconKey: 'mariadb',
  },
  {
    type: 'MONGODB',
    title: 'MongoDB Sharded Cluster',
    subtitle: 'Replica Sets, WiredTiger Cache & Chunk Balancing',
    iconKey: 'mongodb',
  },
];

const CATEGORY_KEYS: TaskCategory[] = [
  'OPERACION',
  'PENDIENTES',
  'MANTENIMIENTOS',
  'INCIDENCIAS',
  'MEJORAS',
  'PROYECCION',
];

export const TasksHubView: React.FC<TasksHubViewProps> = ({
  hosts,
  currentTheme,
  activeAmbiente = 'GENERAL',
  initialEngine = 'ORACLE',
  searchQuery = '',
  onSelectHost,
  onOpenWorkspace,
}) => {
  const palette = getTaskThemePalette(currentTheme);

  // Persistent tasks storage
  const [tasks, setTasks] = useState<DatabaseTask[]>(() => {
    try {
      const stored = localStorage.getItem('jrem_tasks_catalog_v2');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error loading stored tasks:', e);
    }
    return INITIAL_TASKS;
  });

  // Save to localStorage when tasks change
  useEffect(() => {
    try {
      localStorage.setItem('jrem_tasks_catalog_v2', JSON.stringify(tasks));
    } catch (e) {
      console.error('Error saving tasks to localStorage:', e);
    }
  }, [tasks]);

  // Screen View Mode: 'overview' (6-category cards per engine) or 'engine_detail' (banner cards)
  const [viewState, setViewState] = useState<'overview' | 'engine_detail'>('overview');
  const [selectedEngine, setSelectedEngine] = useState<EngineType>(initialEngine);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('TODAS');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('TODOS');
  const [internalSearch, setInternalSearch] = useState<string>(searchQuery);

  // Modal State for Adding / Modifying Tasks
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [taskToEdit, setTaskToEdit] = useState<DatabaseTask | null>(null);
  const [modalDefaultCategory, setModalDefaultCategory] = useState<TaskCategory>('OPERACION');

  // Filter tasks based on search, engine, category, and status
  const filteredTasks = useMemo(() => {
    return tasks.filter((tsk) => {
      // If in detail mode, filter by selected engine
      if (viewState === 'engine_detail' && tsk.motor !== selectedEngine) {
        return false;
      }

      // Filter by category
      if (selectedCategoryFilter !== 'TODAS' && tsk.category !== selectedCategoryFilter) {
        return false;
      }

      // Filter by status
      if (selectedStatusFilter !== 'TODOS' && tsk.status !== selectedStatusFilter) {
        return false;
      }

      // Filter by search query
      const query = (internalSearch || searchQuery).trim().toLowerCase();
      if (query) {
        const matchTitle = tsk.title.toLowerCase().includes(query);
        const matchDb = tsk.dbName.toLowerCase().includes(query);
        const matchIp = tsk.ip.toLowerCase().includes(query);
        const matchHost = tsk.hostname.toLowerCase().includes(query);
        const matchDba = tsk.assignedDba.toLowerCase().includes(query);
        const matchDesc = tsk.description.toLowerCase().includes(query);
        const matchStatus = (tsk.statusHeadline || tsk.status).toLowerCase().includes(query);
        return matchTitle || matchDb || matchIp || matchHost || matchDba || matchDesc || matchStatus;
      }

      return true;
    });
  }, [tasks, viewState, selectedEngine, selectedCategoryFilter, selectedStatusFilter, internalSearch, searchQuery]);

  // Calculate statistics per engine and category for the initial Overview screen
  const engineStatsMap = useMemo(() => {
    const stats: Record<
      EngineType,
      {
        totalTasks: number;
        criticalCount: number;
        inProgressCount: number;
        completedCount: number;
        categories: Record<
          TaskCategory,
          {
            count: number;
            progressAvg: number;
            criticalCount: number;
            latestStatus: string;
          }
        >;
      }
    > = {} as any;

    ALL_ENGINES.forEach((eng) => {
      const engTasks = tasks.filter((t) => t.motor === eng.type);
      const catStats: any = {};

      CATEGORY_KEYS.forEach((cat) => {
        const catTasks = engTasks.filter((t) => t.category === cat);
        const count = catTasks.length;
        const progressSum = catTasks.reduce((acc, curr) => acc + curr.progressPercent, 0);
        const progressAvg = count > 0 ? Math.round(progressSum / count) : 0;
        const criticalCount = catTasks.filter((t) => t.status === 'CRITICO').length;
        const latestStatus = count > 0 ? catTasks[0].statusHeadline || catTasks[0].status : 'Al día';

        catStats[cat] = {
          count,
          progressAvg,
          criticalCount,
          latestStatus,
        };
      });

      stats[eng.type] = {
        totalTasks: engTasks.length,
        criticalCount: engTasks.filter((t) => t.status === 'CRITICO').length,
        inProgressCount: engTasks.filter((t) => t.status === 'EN_PROGRESO').length,
        completedCount: engTasks.filter((t) => t.status === 'COMPLETADO').length,
        categories: catStats,
      };
    });

    return stats;
  }, [tasks]);

  // Overall Global KPIs
  const globalKpis = useMemo(() => {
    const total = tasks.length;
    const critical = tasks.filter((t) => t.status === 'CRITICO').length;
    const inProgress = tasks.filter((t) => t.status === 'EN_PROGRESO').length;
    const completed = tasks.filter((t) => t.status === 'COMPLETADO').length;
    const pending = tasks.filter((t) => t.status === 'PENDIENTE' || t.status === 'PLANIFICADO').length;
    const avgProgress = total > 0 ? Math.round(tasks.reduce((a, b) => a + b.progressPercent, 0) / total) : 100;

    return {
      total,
      critical,
      inProgress,
      completed,
      pending,
      avgProgress,
    };
  }, [tasks]);

  // Handlers
  const handleOpenCreateModal = (category?: TaskCategory) => {
    setTaskToEdit(null);
    if (category) setModalDefaultCategory(category);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: DatabaseTask) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleDeleteTask = (taskId: string) => {
    if (window.confirm('¿Deseas eliminar esta tarea del catálogo de bases de datos?')) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    }
  };

  const handleSaveTask = (savedTask: DatabaseTask) => {
    if (savedTask.status === 'COMPLETADO') {
      loginAudio.playSuccessNotificationSound();
    }
    setTasks((prev) => {
      const exists = prev.some((t) => t.id === savedTask.id);
      if (exists) {
        return prev.map((t) => (t.id === savedTask.id ? savedTask : t));
      } else {
        return [savedTask, ...prev];
      }
    });
  };

  const handleSelectEngineFromOverview = (engine: EngineType, category?: TaskCategory) => {
    setSelectedEngine(engine);
    if (category) {
      setSelectedCategoryFilter(category);
    } else {
      setSelectedCategoryFilter('TODAS');
    }
    setViewState('engine_detail');
  };

  // Sparkline generator helper
  const renderSparkline = (percent: number) => {
    const height = 18;
    const width = 48;
    const p1 = Math.max(2, Math.min(16, 18 - (percent * 0.14)));
    const p2 = Math.max(2, Math.min(16, 18 - (percent * 0.16)));
    const p3 = Math.max(2, Math.min(16, 18 - (percent * 0.18)));
    return (
      <svg width={width} height={height} className="overflow-visible flex-shrink-0">
        <path
          d={`M 0 14 Q 12 ${p1}, 24 ${p2} T 48 ${p3}`}
          fill="none"
          stroke={palette.indicador}
          strokeWidth="2.2"
        />
        <circle cx="48" cy={p3} r="2.5" fill={palette.indicador} />
      </svg>
    );
  };

  // Category Icon Resolver
  const renderCategoryIcon = (cat: TaskCategory, className = 'w-4 h-4') => {
    switch (cat) {
      case 'OPERACION':
        return <Activity className={className} />;
      case 'PENDIENTES':
        return <Clock className={className} />;
      case 'MANTENIMIENTOS':
        return <Wrench className={className} />;
      case 'INCIDENCIAS':
        return <AlertTriangle className={className} />;
      case 'MEJORAS':
        return <TrendingUp className={className} />;
      case 'PROYECCION':
        return <Layers className={className} />;
      default:
        return <CheckSquare className={className} />;
    }
  };

  return (
    <div
      style={palette.pageContainerStyle}
      className="flex-1 flex flex-col overflow-hidden min-w-0 text-left transition-colors duration-300"
    >
      {/* Top Header Bar with Navigation, Title, Quick Actions & Search */}
      <div
        style={{
          backgroundColor: palette.superficie,
          borderColor: palette.borde,
          color: palette.texto,
        }}
        className="border-b px-4 py-3 flex flex-wrap items-center justify-between gap-3 flex-shrink-0 shadow-xs transition-colors duration-300"
      >
        {/* Left: Title & Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          {viewState === 'engine_detail' && (
            <button
              type="button"
              onClick={() => setViewState('overview')}
              style={{
                backgroundColor: palette.banner,
                borderColor: palette.borde,
                color: palette.indicador,
              }}
              className="p-2 rounded-xl border hover:opacity-80 transition-all cursor-pointer flex items-center gap-1 text-xs font-bold"
              title="Volver a la vista general de motores"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Motores</span>
            </button>
          )}

          <div
            style={{
              backgroundColor: `${palette.indicador}20`,
              borderColor: `${palette.indicador}40`,
              color: palette.indicador,
            }}
            className="p-2 rounded-2xl border flex-shrink-0"
          >
            <CheckSquare className="w-5 h-5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base font-black tracking-tight flex items-center gap-2">
                <span>Gestión de Tareas por Motor</span>
                {viewState === 'engine_detail' && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                    <span style={{ color: palette.indicador }} className="font-extrabold uppercase">
                      {selectedEngine}
                    </span>
                  </>
                )}
              </h1>
              <span
                style={{
                  backgroundColor: `${palette.indicador}18`,
                  borderColor: `${palette.indicador}40`,
                  color: palette.indicador,
                }}
                className="text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold border"
              >
                {tasks.length} Tareas Activas
              </span>
            </div>
            <p style={palette.subtextStyle} className="text-[11px] truncate hidden sm:block mt-0.5">
              {viewState === 'overview'
                ? 'Panel consolidado de Operación, Pendientes, Mantenimientos, Incidencias, Mejoras y Proyección por cada motor'
                : `Banners de tareas, instancias, sesiones activas, IP y avance operacional para ${selectedEngine}`}
            </p>
          </div>
        </div>

        {/* Right: Search, Switchers & Add Task Button */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Search bar */}
          <div className="relative">
            <Search style={{ color: palette.indicador }} className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-70" />
            <input
              type="text"
              value={internalSearch}
              onChange={(e) => setInternalSearch(e.target.value)}
              placeholder="Buscar tarea, BD, IP..."
              style={palette.inputStyle}
              className="w-36 sm:w-56 pl-8 pr-3 py-1.5 rounded-xl text-xs border focus:outline-none transition-all placeholder:opacity-50"
            />
          </div>

          {/* "+ Nueva Tarea" Button */}
          <button
            type="button"
            id="btn-add-new-task"
            onClick={() => handleOpenCreateModal()}
            style={palette.primaryButtonStyle}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95 hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Tarea</span>
          </button>
        </div>
      </div>

      {/* Global Summary KPI Bar */}
      <div
        style={{
          backgroundColor: palette.banner,
          borderColor: palette.borde,
          color: palette.texto,
        }}
        className="px-4 py-2.5 border-b flex-shrink-0 overflow-x-auto transition-colors duration-300"
      >
        <div className="flex items-center justify-between gap-4 min-w-[700px] text-xs">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span style={palette.subtextStyle} className="text-[11px] font-bold">TOTAL TAREAS:</span>
              <span className="font-mono font-black text-sm">{globalKpis.total}</span>
            </div>
            <div className="flex items-center gap-2">
              <div style={{ backgroundColor: palette.indicador }} className="w-2 h-2 rounded-full animate-pulse" />
              <span style={palette.subtextStyle} className="text-[11px] font-bold">INCIDENCIAS / CRÍTICAS:</span>
              <span style={{ color: palette.indicador }} className="font-mono font-black text-sm">
                {globalKpis.critical}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div style={{ backgroundColor: palette.indicador }} className="w-2 h-2 rounded-full" />
              <span style={palette.subtextStyle} className="text-[11px] font-bold">EN PROGRESO:</span>
              <span style={{ color: palette.indicador }} className="font-mono font-black text-sm">
                {globalKpis.inProgress}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div style={{ backgroundColor: palette.indicador }} className="w-2 h-2 rounded-full opacity-70" />
              <span style={palette.subtextStyle} className="text-[11px] font-bold">MANTENIMIENTOS:</span>
              <span style={{ color: palette.indicador }} className="font-mono font-black text-sm">
                {globalKpis.pending}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div style={{ backgroundColor: palette.indicador }} className="w-2 h-2 rounded-full" />
              <span style={palette.subtextStyle} className="text-[11px] font-bold">COMPLETADAS:</span>
              <span style={{ color: palette.indicador }} className="font-mono font-black text-sm">
                {globalKpis.completed}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span style={palette.subtextStyle} className="text-[11px] font-bold">CUMPLIMIENTO PROMEDIO:</span>
            <div style={palette.progressTrackStyle} className="w-28 h-2 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${globalKpis.avgProgress}%`, backgroundColor: palette.indicador }}
              />
            </div>
            <span style={{ color: palette.indicador }} className="font-mono font-black text-xs">
              {globalKpis.avgProgress}%
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {/* ========================================================================= */}
        {/* VIEW 1: INITIAL OVERVIEW WITH 6 RECUADROS PER DATABASE ENGINE              */}
        {/* ========================================================================= */}
        {viewState === 'overview' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-lg font-black tracking-tight">
                  Catálogo de Tareas y Operaciones por Motor
                </h2>
                <p style={palette.subtextStyle} className="text-xs mt-0.5">
                  Selecciona un motor o una categoría específica para desplegar los banners detallados de seguimiento de tareas.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span style={palette.subtextStyle} className="text-xs font-bold">Total Registrados:</span>
                <span
                  style={{
                    backgroundColor: `${palette.indicador}18`,
                    borderColor: `${palette.indicador}40`,
                    color: palette.indicador,
                  }}
                  className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-md border"
                >
                  {ALL_ENGINES.length} Motores
                </span>
              </div>
            </div>

            {/* Grid of Engine Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {ALL_ENGINES.map((eng) => {
                const stat = engineStatsMap[eng.type];
                const engHosts = hosts.filter((h) => h.motor === eng.type);

                return (
                  <div
                    key={eng.type}
                    id={`engine-card-${eng.type.toLowerCase().replace(/\s+/g, '-')}`}
                    style={palette.cardStyle}
                    className="rounded-3xl border p-5 sm:p-6 shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between"
                  >
                    {/* Engine Header */}
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3">
                          <div
                            style={{
                              backgroundColor: palette.banner,
                              borderColor: palette.borde,
                            }}
                            className="p-2.5 rounded-2xl border flex items-center justify-center shadow-xs"
                          >
                            <EngineLogo engine={eng.type} size="md" showText={false} className="h-8 w-8" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-extrabold tracking-tight">
                                {eng.title}
                              </h3>
                              {stat.criticalCount > 0 && (
                                <span
                                  style={{
                                    backgroundColor: `${palette.indicador}20`,
                                    borderColor: `${palette.indicador}50`,
                                    color: palette.indicador,
                                  }}
                                  className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border animate-pulse"
                                >
                                  {stat.criticalCount} Críticas
                                </span>
                              )}
                            </div>
                            <p style={palette.subtextStyle} className="text-xs mt-0.5">
                              {eng.subtitle}
                            </p>
                          </div>
                        </div>

                        {/* Button to open detail */}
                        <button
                          type="button"
                          onClick={() => handleSelectEngineFromOverview(eng.type)}
                          style={{
                            backgroundColor: `${palette.indicador}18`,
                            color: palette.indicador,
                            borderColor: `${palette.indicador}40`,
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs transition-all cursor-pointer active:scale-95 flex-shrink-0 hover:opacity-90"
                        >
                          <span>Ver Tareas ({stat.totalTasks})</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* 6 Structured Category Boxes (Operación, Pendientes, Mantenimientos, Incidencias, Mejoras, Proyección) */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4">
                        {CATEGORY_KEYS.map((catKey) => {
                          const catMeta = TASK_CATEGORIES_META[catKey];
                          const catStat = stat.categories[catKey];

                          return (
                            <div
                              key={catKey}
                              onClick={() => handleSelectEngineFromOverview(eng.type, catKey)}
                              style={{
                                backgroundColor: palette.banner,
                                borderColor: palette.borde,
                                color: palette.texto,
                              }}
                              className="p-3 rounded-2xl border hover:border-current hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                            >
                              {/* Category Header */}
                              <div>
                                <div className="flex items-center justify-between gap-1 mb-1.5">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <div
                                      className="p-1 rounded-lg"
                                      style={{
                                        backgroundColor: `${palette.indicador}20`,
                                        color: palette.indicador,
                                      }}
                                    >
                                      {renderCategoryIcon(catKey, 'w-3.5 h-3.5')}
                                    </div>
                                    <span
                                      className="text-xs font-bold truncate transition-colors"
                                      style={{ color: palette.texto }}
                                    >
                                      {catMeta.shortLabel}
                                    </span>
                                  </div>
                                  <span className="text-xs font-mono font-black" style={{ color: palette.texto }}>
                                    {catStat.count}
                                  </span>
                                </div>

                                <p style={palette.subtextStyle} className="text-[10px] line-clamp-1">
                                  {catStat.latestStatus}
                                </p>
                              </div>

                              {/* Progress / Micro Sparkline & Indicator */}
                              <div
                                style={{ borderColor: `${palette.borde}60` }}
                                className="mt-3 pt-2 border-t flex items-center justify-between"
                              >
                                <div className="flex items-center gap-1.5">
                                  <span style={palette.subtextStyle} className="text-[10px] font-mono font-bold">
                                    Avance:
                                  </span>
                                  <span className="text-xs font-mono font-black" style={{ color: palette.indicador }}>
                                    {catStat.progressAvg}%
                                  </span>
                                </div>

                                {/* Mini SVG sparkline with exact palette indicator */}
                                {renderSparkline(catStat.progressAvg || 50)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Footer Info */}
                    <div
                      style={{ borderColor: palette.borde, color: palette.texto }}
                      className="pt-3 border-t flex items-center justify-between text-[11px] opacity-75"
                    >
                      <div className="flex items-center gap-2">
                        <Database className="w-3.5 h-3.5" style={{ color: palette.indicador }} />
                        <span>{engHosts.length} Servidores en Inventario</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{stat.inProgressCount} en curso · {stat.completedCount} completadas</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: DETAILED ENGINE VIEW WITH IMAGE.PNG BANNER CARDS                  */}
        {/* ========================================================================= */}
        {viewState === 'engine_detail' && (
          <div className="space-y-6 max-w-7xl mx-auto">
            {/* Filter and Engine Switcher Bar */}
            <div
              style={palette.cardStyle}
              className="p-4 rounded-3xl border space-y-4 shadow-sm transition-colors duration-300"
            >
              {/* Mobile Dynamic Retractable Accordion Submenu */}
              <div className="flex md:hidden items-center gap-2 pb-2 border-b w-full" style={{ borderColor: palette.borde }}>
                <div className="flex-1 min-w-0">
                  <MobileSubmenuAccordion
                    items={[
                      {
                        id: 'motor',
                        label: 'Motor',
                        shortLabel: 'Motor',
                        value: selectedEngine,
                        displayValue: selectedEngine,
                        icon: <EngineIcon engine={selectedEngine} className="w-3.5 h-3.5" />,
                        options: ALL_ENGINES.map((eng) => ({
                          id: eng.type,
                          label: eng.type,
                          icon: <EngineIcon engine={eng.type} className="w-3.5 h-3.5" />,
                        })),
                        onSelect: (eng) => setSelectedEngine(eng as EngineType),
                      },
                      {
                        id: 'categoria',
                        label: 'Categoría',
                        shortLabel: 'Cat',
                        value: selectedCategoryFilter,
                        displayValue:
                          selectedCategoryFilter === 'TODAS'
                            ? 'Todas'
                            : TASK_CATEGORIES_META[selectedCategoryFilter]?.label || selectedCategoryFilter,
                        options: [
                          { id: 'TODAS', label: `Todas (${tasks.filter((t) => t.motor === selectedEngine).length})` },
                          ...CATEGORY_KEYS.map((catKey) => ({
                            id: catKey,
                            label: `${TASK_CATEGORIES_META[catKey]?.label || catKey} (${tasks.filter((t) => t.motor === selectedEngine && t.categoria === catKey).length})`,
                          })),
                        ],
                        onSelect: (cat) => setSelectedCategoryFilter(cat as any),
                      },
                    ]}
                    theme={currentTheme}
                    title="Tareas"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setViewState('overview')}
                  style={{
                    backgroundColor: currentTheme === 'fuego' ? '#facc15' : palette.banner,
                    borderColor: currentTheme === 'fuego' ? '#facc15' : palette.borde,
                    color: currentTheme === 'fuego' ? '#16181d' : palette.texto,
                  }}
                  className="px-2.5 py-1 rounded-xl border text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 shrink-0 shadow-2xs"
                  title="Volver a la vista general de motores"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Todos</span>
                </button>
              </div>

              {/* Desktop Engine Switcher Pills */}
              <div className="hidden md:flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span style={palette.subtextStyle} className="text-xs font-bold mr-1">Motor:</span>
                  {ALL_ENGINES.map((eng) => {
                    const isSelected = eng.type === selectedEngine;
                    return (
                      <button
                        key={eng.type}
                        onClick={() => setSelectedEngine(eng.type)}
                        style={
                          isSelected
                            ? palette.primaryButtonStyle
                            : {
                                backgroundColor: palette.banner,
                                borderColor: palette.borde,
                                color: palette.texto,
                              }
                        }
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border hover:opacity-90"
                      >
                        <EngineLogo engine={eng.type} size="sm" showText={false} className="h-4 w-4" />
                        <span>{eng.type}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Back button */}
                <button
                  type="button"
                  onClick={() => setViewState('overview')}
                  style={{
                    backgroundColor: palette.banner,
                    borderColor: palette.borde,
                    color: palette.texto,
                  }}
                  className="px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 hover:opacity-80"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Ver Todos los Motores</span>
                </button>
              </div>

              {/* Category Filter Chips (Desktop only) */}
              <div
                style={{ borderColor: palette.borde }}
                className="hidden md:flex items-center justify-between flex-wrap gap-2 pt-2 border-t"
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span style={palette.subtextStyle} className="text-xs font-bold mr-1">Categoría:</span>
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryFilter('TODAS')}
                    style={
                      selectedCategoryFilter === 'TODAS'
                        ? palette.primaryButtonStyle
                        : {
                            backgroundColor: palette.banner,
                            borderColor: palette.borde,
                            color: palette.texto,
                          }
                    }
                    className="px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border"
                  >
                    Todas ({tasks.filter((t) => t.motor === selectedEngine).length})
                  </button>
                  {CATEGORY_KEYS.map((catKey) => {
                    const meta = TASK_CATEGORIES_META[catKey];
                    const count = tasks.filter((t) => t.motor === selectedEngine && t.category === catKey).length;
                    const isSel = selectedCategoryFilter === catKey;

                    return (
                      <button
                        key={catKey}
                        onClick={() => setSelectedCategoryFilter(catKey)}
                        style={
                          isSel
                            ? palette.primaryButtonStyle
                            : {
                                backgroundColor: palette.banner,
                                borderColor: palette.borde,
                                color: palette.texto,
                              }
                        }
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border"
                      >
                        {renderCategoryIcon(catKey, 'w-3 h-3')}
                        <span>{meta.shortLabel}</span>
                        <span className="font-mono text-[10px] opacity-75">({count})</span>
                      </button>
                    );
                  })}
                </div>

                {/* Status Filter */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span style={palette.subtextStyle} className="text-xs font-bold mr-1">Estatus:</span>
                  {['TODOS', 'CRITICO', 'EN_PROGRESO', 'PENDIENTE', 'PLANIFICADO', 'COMPLETADO'].map((st) => {
                    const isSel = selectedStatusFilter === st;
                    return (
                      <button
                        key={st}
                        onClick={() => setSelectedStatusFilter(st)}
                        style={
                          isSel
                            ? palette.primaryButtonStyle
                            : {
                                backgroundColor: palette.banner,
                                borderColor: palette.borde,
                                color: palette.texto,
                                opacity: 0.8,
                              }
                        }
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border"
                      >
                        {st === 'TODOS' ? 'Todos' : st.replace('_', ' ')}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Results Count Banner */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-black">
                  Banners de Tareas para {selectedEngine}
                </span>
                <span style={palette.subtextStyle} className="text-xs">
                  ({filteredTasks.length} de {tasks.filter((t) => t.motor === selectedEngine).length} tareas mostradas)
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleOpenCreateModal(selectedCategoryFilter !== 'TODAS' ? (selectedCategoryFilter as TaskCategory) : 'OPERACION')}
                style={{ color: palette.indicador }}
                className="flex items-center gap-1 text-xs font-bold hover:underline transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar Tarea a {selectedEngine}</span>
              </button>
            </div>

            {/* Main Grid of Task Banners */}
            {filteredTasks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredTasks.map((task) => (
                  <TaskCardBanner
                    key={task.id}
                    task={task}
                    currentTheme={currentTheme}
                    onEdit={handleEditTask}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            ) : (
              <div
                style={palette.cardStyle}
                className="p-12 rounded-3xl border text-center space-y-3"
              >
                <CheckSquare style={{ color: palette.indicador }} className="w-12 h-12 mx-auto opacity-50" />
                <h3 className="text-base font-bold">No hay tareas que coincidan con los filtros seleccionados</h3>
                <p style={palette.subtextStyle} className="text-xs max-w-md mx-auto">
                  No se encontraron tareas para el motor {selectedEngine} con la categoría o estatus actual.
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenCreateModal(selectedCategoryFilter !== 'TODAS' ? (selectedCategoryFilter as TaskCategory) : 'OPERACION')}
                  style={palette.primaryButtonStyle}
                  className="px-4 py-2 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Crear la primera tarea</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal for Adding and Modifying Tasks */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
        defaultEngine={selectedEngine}
        defaultCategory={modalDefaultCategory}
        hosts={hosts}
        currentTheme={currentTheme}
      />
    </div>
  );
};
