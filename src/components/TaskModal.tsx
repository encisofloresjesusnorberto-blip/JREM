import React, { useState, useEffect } from 'react';
import {
  DatabaseTask,
  TaskCategory,
  TaskStatus,
  TaskPriority,
  TASK_CATEGORIES_META,
} from '../data/tasksData';
import { EngineType, AmbienteType, Host } from '../types';
import { AppTheme } from '../utils/themeConfig';
import { getTaskThemePalette } from '../utils/taskThemeConfig';
import {
  X,
  Plus,
  Save,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Database,
  Server,
  Activity,
  User,
  Clock,
  Calendar,
  Sparkles,
  Zap,
} from 'lucide-react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: DatabaseTask) => void;
  taskToEdit?: DatabaseTask | null;
  defaultEngine?: EngineType;
  defaultCategory?: TaskCategory;
  hosts?: Host[];
  currentTheme: AppTheme;
}

const ALL_ENGINES: EngineType[] = [
  'ORACLE',
  'SQL SERVER',
  'POSTGRESQL',
  'MYSQL',
  'MARIADB',
  'MONGODB',
];

const ALL_AMBIENTES: AmbienteType[] = [
  'PROD',
  'DESARROLLO',
  'QA',
  'GENERAL',
  'RÉPLICAS',
  'PRE-PRODUCCIÓN',
];

const ALL_CATEGORIES: TaskCategory[] = [
  'OPERACION',
  'PENDIENTES',
  'MANTENIMIENTOS',
  'INCIDENCIAS',
  'MEJORAS',
  'PROYECCION',
];

const ALL_STATUSES: { id: TaskStatus; label: string; headline: string }[] = [
  { id: 'CRITICO', label: 'Crítico', headline: 'CRÍTICO' },
  { id: 'EN_PROGRESO', label: 'En Progreso', headline: 'EN PROGRESO' },
  { id: 'PENDIENTE', label: 'Pendiente', headline: 'PENDIENTE' },
  { id: 'PLANIFICADO', label: 'Planificado', headline: 'PLANIFICADO' },
  { id: 'COMPLETADO', label: 'Completado', headline: 'COMPLETADO' },
  { id: 'EN_REVISION', label: 'En Revisión', headline: 'EN REVISIÓN' },
];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  taskToEdit,
  defaultEngine = 'ORACLE',
  defaultCategory = 'OPERACION',
  hosts = [],
  currentTheme,
}) => {
  const palette = getTaskThemePalette(currentTheme);

  // Form State
  const [title, setTitle] = useState<string>('');
  const [motor, setMotor] = useState<EngineType>(defaultEngine);
  const [dbName, setDbName] = useState<string>('');
  const [ip, setIp] = useState<string>('');
  const [hostname, setHostname] = useState<string>('');
  const [ambiente, setAmbiente] = useState<AmbienteType>('PROD');
  const [category, setCategory] = useState<TaskCategory>(defaultCategory);
  const [status, setStatus] = useState<TaskStatus>('EN_PROGRESO');
  const [statusHeadline, setStatusHeadline] = useState<string>('EN PROGRESO');
  const [timeInStatus, setTimeInStatus] = useState<string>('en este estado desde hace 2 h');
  const [progressPercent, setProgressPercent] = useState<number>(50);
  const [priority, setPriority] = useState<TaskPriority>('ALTA');
  const [assignedDba, setAssignedDba] = useState<string>('Carlos Mendoza (DBA Lead)');
  const [dueDate, setDueDate] = useState<string>('');

  // Metrics
  const [activeSessions, setActiveSessions] = useState<string>('1.5');
  const [cpu, setCpu] = useState<string>('4%');
  const [transactionsPerSec, setTransactionsPerSec] = useState<string>('45');
  const [blockedSessions, setBlockedSessions] = useState<number>(0);
  const [incidentOpenTime, setIncidentOpenTime] = useState<string>('—');
  const [lastBackup, setLastBackup] = useState<string>('8 h 10 min');
  const [alertsLastHour, setAlertsLastHour] = useState<string>('0');

  // Narrative
  const [whatChanged, setWhatChanged] = useState<string>('Sin cambios de estado desde que se publica.');
  const [description, setDescription] = useState<string>('');
  const [activityWaitLabel, setActivityWaitLabel] = useState<string>('Other');
  const [activityWaitCount, setActivityWaitCount] = useState<number>(2);

  // Load taskToEdit on open or change
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setMotor(taskToEdit.motor);
      setDbName(taskToEdit.dbName);
      setIp(taskToEdit.ip);
      setHostname(taskToEdit.hostname);
      setAmbiente(taskToEdit.ambiente);
      setCategory(taskToEdit.category);
      setStatus(taskToEdit.status);
      setStatusHeadline(taskToEdit.statusHeadline || taskToEdit.status);
      setTimeInStatus(taskToEdit.timeInStatus);
      setProgressPercent(taskToEdit.progressPercent);
      setPriority(taskToEdit.priority);
      setAssignedDba(taskToEdit.assignedDba);
      setDueDate(taskToEdit.dueDate || '');
      setActiveSessions(String(taskToEdit.metrics.activeSessions || '1.0'));
      setCpu(taskToEdit.metrics.cpu || '3%');
      setTransactionsPerSec(String(taskToEdit.metrics.transactionsPerSec || '30'));
      setBlockedSessions(taskToEdit.metrics.blockedSessions || 0);
      setIncidentOpenTime(taskToEdit.metrics.incidentOpenTime || '—');
      setLastBackup(taskToEdit.metrics.lastBackup || '12 h');
      setAlertsLastHour(String(taskToEdit.metrics.alertsLastHour ?? '0'));
      setWhatChanged(taskToEdit.whatChanged || 'Sin cambios de estado desde que se publica.');
      setDescription(taskToEdit.description || '');
      setActivityWaitLabel(taskToEdit.activityWaitClass?.label || 'Other');
      setActivityWaitCount(taskToEdit.activityWaitClass?.count ?? 2);
    } else {
      // Default reset for new task
      setTitle('');
      setMotor(defaultEngine);
      setDbName('');
      setIp('');
      setHostname('');
      setAmbiente('PROD');
      setCategory(defaultCategory);
      setStatus('EN_PROGRESO');
      setStatusHeadline('EN PROGRESO');
      setTimeInStatus('iniciada recientemente');
      setProgressPercent(25);
      setPriority('ALTA');
      setAssignedDba('Carlos Mendoza (DBA Lead)');
      setDueDate(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
      setActiveSessions('1.2');
      setCpu('3%');
      setTransactionsPerSec('35');
      setBlockedSessions(0);
      setIncidentOpenTime('—');
      setLastBackup('6 h 30 min');
      setAlertsLastHour('0');
      setWhatChanged('Sin cambios de estado desde que se publica.');
      setDescription('');
      setActivityWaitLabel('Other');
      setActivityWaitCount(1);
    }
  }, [taskToEdit, defaultEngine, defaultCategory, isOpen]);

  // Autocomplete IP and Hostname when selecting a known DB from hosts list
  const handleDbSelect = (chosenDb: string) => {
    setDbName(chosenDb);
    const matchedHost = hosts.find((h) => h.db.toLowerCase() === chosenDb.toLowerCase());
    if (matchedHost) {
      setIp(matchedHost.ip);
      setHostname(matchedHost.hostname);
      setMotor(matchedHost.motor);
      setAmbiente(matchedHost.ambiente);
    }
  };

  const handleStatusChange = (newStatus: TaskStatus) => {
    setStatus(newStatus);
    const found = ALL_STATUSES.find((s) => s.id === newStatus);
    if (found) {
      setStatusHeadline(found.headline);
    }
    if (newStatus === 'COMPLETADO') {
      setProgressPercent(100);
      setTimeInStatus('completado recientemente');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dbName.trim()) return;

    const finalTask: DatabaseTask = {
      id: taskToEdit ? taskToEdit.id : `TSK-${motor.slice(0, 3)}-${Date.now().toString().slice(-4)}`,
      title: title.trim(),
      motor,
      dbName: dbName.trim().toUpperCase(),
      ip: ip.trim() || '10.100.8.93',
      hostname: hostname.trim() || `${dbName.toLowerCase()}-srv.highup.local`,
      ambiente,
      category,
      status,
      statusHeadline: statusHeadline.trim() || status,
      timeInStatus: timeInStatus.trim() || 'actualizado recientemente',
      progressPercent,
      priority,
      assignedDba: assignedDba.trim() || 'Equipo DBA',
      lastUpdate: 'Ahora mismo',
      dueDate: dueDate || undefined,
      metrics: {
        activeSessions,
        cpu: cpu.includes('%') ? cpu : `${cpu}%`,
        transactionsPerSec,
        blockedSessions: Number(blockedSessions) || 0,
        incidentOpenTime,
        lastBackup,
        alertsLastHour,
      },
      activityWaitClass: {
        label: activityWaitLabel || 'Other',
        samplePercent: 100,
        count: activityWaitCount || 1,
      },
      whatChanged: whatChanged.trim() || 'Sin cambios de estado desde que se publica.',
      description: description.trim() || 'Tarea en proceso de administración y seguimiento en JREM Suite.',
      createdAt: taskToEdit ? taskToEdit.createdAt : new Date().toISOString().split('T')[0],
    };

    onSave(finalTask);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div
        style={palette.cardStyle}
        className="w-full max-w-4xl rounded-3xl border shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col text-left transition-colors duration-300"
      >
        {/* Header */}
        <div
          style={{
            backgroundColor: palette.banner,
            borderColor: palette.borde,
            color: palette.texto,
          }}
          className="px-6 py-4 border-b flex items-center justify-between flex-shrink-0"
        >
          <div className="flex items-center gap-3">
            <div
              style={{
                backgroundColor: `${palette.indicador}20`,
                borderColor: `${palette.indicador}40`,
                color: palette.indicador,
              }}
              className="p-2 rounded-2xl border"
            >
              {taskToEdit ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">
                {taskToEdit ? 'Modificar Tarea de Base de Datos' : 'Registrar Nueva Tarea en el Catálogo'}
              </h2>
              <p style={palette.subtextStyle} className="text-xs">
                Configura los parámetros, motor, IP, estatus y avance de la tarea en el banner.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ color: palette.texto }}
            className="p-2 rounded-xl hover:opacity-75 transition-opacity cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Section 1: General Info */}
          <div className="space-y-4">
            <h3 style={{ color: palette.indicador }} className="text-xs font-black uppercase tracking-wider">
              1. Identificación y Ubicación de la Tarea
            </h3>

            <div>
              <label className="block font-bold mb-1.5">Título de la Tarea *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ej. Reorganización de Índices Fragmentados y Análisis de Bloqueos"
                required
                style={palette.inputStyle}
                className="w-full px-3.5 py-2.5 rounded-xl border focus:outline-none transition-all placeholder:opacity-50"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Motor */}
              <div>
                <label className="block font-bold mb-1.5">Motor de Base de Datos</label>
                <select
                  value={motor}
                  onChange={(e) => setMotor(e.target.value as EngineType)}
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border font-semibold focus:outline-none"
                >
                  {ALL_ENGINES.map((eng) => (
                    <option key={eng} value={eng} style={{ backgroundColor: palette.superficie, color: palette.texto }}>
                      {eng}
                    </option>
                  ))}
                </select>
              </div>

              {/* DB Name with host suggestions */}
              <div>
                <label className="block font-bold mb-1.5">Nombre de la Base de Datos *</label>
                <input
                  type="text"
                  value={dbName}
                  onChange={(e) => handleDbSelect(e.target.value)}
                  list="db-host-list"
                  placeholder="ej. ACSELX, GENTEC, INTG"
                  required
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border font-mono uppercase focus:outline-none placeholder:opacity-50"
                />
                <datalist id="db-host-list">
                  {hosts.map((h) => (
                    <option key={h.id} value={h.db}>
                      {h.db} ({h.motor} - {h.ip})
                    </option>
                  ))}
                </datalist>
              </div>

              {/* Ambiente */}
              <div>
                <label className="block font-bold mb-1.5">Ambiente</label>
                <select
                  value={ambiente}
                  onChange={(e) => setAmbiente(e.target.value as AmbienteType)}
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border focus:outline-none font-semibold"
                >
                  {ALL_AMBIENTES.map((amb) => (
                    <option key={amb} value={amb} style={{ backgroundColor: palette.superficie, color: palette.texto }}>
                      {amb}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* IP */}
              <div>
                <label className="block font-bold mb-1.5">Dirección IP del Servidor</label>
                <input
                  type="text"
                  value={ip}
                  onChange={(e) => setIp(e.target.value)}
                  placeholder="ej. 10.100.8.93"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border font-mono focus:outline-none placeholder:opacity-50"
                />
              </div>

              {/* Hostname */}
              <div>
                <label className="block font-bold mb-1.5">Hostname del Servidor</label>
                <input
                  type="text"
                  value={hostname}
                  onChange={(e) => setHostname(e.target.value)}
                  placeholder="ej. srv-oracore-01.atalait.local"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border font-mono focus:outline-none placeholder:opacity-50"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Category & Status */}
          <div style={{ borderColor: palette.borde }} className="space-y-4 pt-4 border-t">
            <h3 style={{ color: palette.indicador }} className="text-xs font-black uppercase tracking-wider">
              2. Clasificación, Estatus y Progreso
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Category (6 categories) */}
              <div>
                <label className="block font-bold mb-1.5">Categoría (6 Módulos)</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TaskCategory)}
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border font-bold focus:outline-none"
                >
                  {ALL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} style={{ backgroundColor: palette.superficie, color: palette.texto }}>
                      {TASK_CATEGORIES_META[cat].label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block font-bold mb-1.5">Estatus de Tarea</label>
                <select
                  value={status}
                  onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border font-bold focus:outline-none"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st.id} value={st.id} style={{ backgroundColor: palette.superficie, color: palette.texto }}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="block font-bold mb-1.5">Prioridad</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border font-bold focus:outline-none"
                >
                  <option value="CRITICA" style={{ backgroundColor: palette.superficie, color: palette.texto }}>CRÍTICA</option>
                  <option value="ALTA" style={{ backgroundColor: palette.superficie, color: palette.texto }}>ALTA</option>
                  <option value="MEDIA" style={{ backgroundColor: palette.superficie, color: palette.texto }}>MEDIA</option>
                  <option value="BAJA" style={{ backgroundColor: palette.superficie, color: palette.texto }}>BAJA</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Titular en Banner */}
              <div>
                <label className="block font-bold mb-1.5">Texto Titular del Banner</label>
                <input
                  type="text"
                  value={statusHeadline}
                  onChange={(e) => setStatusHeadline(e.target.value)}
                  placeholder="ej. CRÍTICO, EN PROGRESO"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border font-bold uppercase focus:outline-none placeholder:opacity-50"
                />
              </div>

              {/* Tiempo en Estado */}
              <div>
                <label className="block font-bold mb-1.5">Subtítulo de Tiempo Transcurrido</label>
                <input
                  type="text"
                  value={timeInStatus}
                  onChange={(e) => setTimeInStatus(e.target.value)}
                  placeholder="ej. en este estado desde hace 1 d 8 h"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border focus:outline-none placeholder:opacity-50"
                />
              </div>

              {/* Progress Slider */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold">Avance de la Tarea: {progressPercent}%</label>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progressPercent}
                  onChange={(e) => setProgressPercent(Number(e.target.value))}
                  style={{ accentColor: palette.indicador }}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Detailed Metrics inside the Banner Tiles */}
          <div style={{ borderColor: palette.borde }} className="space-y-4 pt-4 border-t">
            <h3 style={{ color: palette.indicador }} className="text-xs font-black uppercase tracking-wider">
              3. Métricas en Tiempo Real (Recuadros del Banner)
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-bold mb-1">Sesiones Activas (AAS)</label>
                <input
                  type="text"
                  value={activeSessions}
                  onChange={(e) => setActiveSessions(e.target.value)}
                  placeholder="0.2"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2 rounded-xl border font-mono placeholder:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Consumo CPU</label>
                <input
                  type="text"
                  value={cpu}
                  onChange={(e) => setCpu(e.target.value)}
                  placeholder="2%"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2 rounded-xl border font-mono placeholder:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Transacciones / S</label>
                <input
                  type="text"
                  value={transactionsPerSec}
                  onChange={(e) => setTransactionsPerSec(e.target.value)}
                  placeholder="1"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2 rounded-xl border font-mono placeholder:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Sesiones Bloqueadas</label>
                <input
                  type="number"
                  value={blockedSessions}
                  onChange={(e) => setBlockedSessions(Number(e.target.value))}
                  placeholder="0"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2 rounded-xl border font-mono placeholder:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Incidente Abierto Hace</label>
                <input
                  type="text"
                  value={incidentOpenTime}
                  onChange={(e) => setIncidentOpenTime(e.target.value)}
                  placeholder="— o 1 d 3 h"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2 rounded-xl border font-mono placeholder:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Último Respaldo Hace</label>
                <input
                  type="text"
                  value={lastBackup}
                  onChange={(e) => setLastBackup(e.target.value)}
                  placeholder="20 h 1 min"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2 rounded-xl border font-mono placeholder:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Alertas Última Hora</label>
                <input
                  type="text"
                  value={alertsLastHour}
                  onChange={(e) => setAlertsLastHour(e.target.value)}
                  placeholder="n/d o 0"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2 rounded-xl border font-mono placeholder:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Clase de Espera</label>
                <input
                  type="text"
                  value={activityWaitLabel}
                  onChange={(e) => setActivityWaitLabel(e.target.value)}
                  placeholder="Other, CPU, I/O"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2 rounded-xl border placeholder:opacity-50"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Narrative Description, What Changed & DBA */}
          <div style={{ borderColor: palette.borde }} className="space-y-4 pt-4 border-t">
            <h3 style={{ color: palette.indicador }} className="text-xs font-black uppercase tracking-wider">
              4. Descripción del Avance y Registro de Cambios
            </h3>

            <div>
              <label className="block font-bold mb-1.5">
                Lo Que Cambió (Novedades recientes en el estado)
              </label>
              <input
                type="text"
                value={whatChanged}
                onChange={(e) => setWhatChanged(e.target.value)}
                placeholder="ej. Sin cambios de estado desde que se publica."
                style={palette.inputStyle}
                className="w-full px-3.5 py-2.5 rounded-xl border focus:outline-none placeholder:opacity-50"
              />
            </div>

            <div>
              <label className="block font-bold mb-1.5">
                Descripción Detallada con el Avance de la Tarea *
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe las acciones ejecutadas, el diagnóstico actual, el avance porcentual y los siguientes hitos programados..."
                required
                style={palette.inputStyle}
                className="w-full px-3.5 py-2.5 rounded-xl border focus:outline-none leading-relaxed placeholder:opacity-50"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1.5">DBA Asignado / Responsable</label>
                <input
                  type="text"
                  value={assignedDba}
                  onChange={(e) => setAssignedDba(e.target.value)}
                  placeholder="ej. Carlos Mendoza (DBA Lead)"
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border focus:outline-none placeholder:opacity-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1.5">Fecha Compromiso / Límite</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  style={palette.inputStyle}
                  className="w-full px-3 py-2.5 rounded-xl border focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div style={{ borderColor: palette.borde }} className="pt-4 border-t flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              style={{
                backgroundColor: palette.banner,
                borderColor: palette.borde,
                color: palette.texto,
              }}
              className="px-4 py-2.5 rounded-xl border font-bold transition-opacity cursor-pointer hover:opacity-80"
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={palette.primaryButtonStyle}
              className="px-6 py-2.5 rounded-xl font-bold shadow-lg flex items-center gap-2 transition-all cursor-pointer active:scale-95 hover:opacity-90"
            >
              <Save className="w-4 h-4" />
              <span>{taskToEdit ? 'Guardar Cambios' : 'Crear Tarea en Catálogo'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
