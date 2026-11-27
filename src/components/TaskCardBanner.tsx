import React from 'react';
import { DatabaseTask, TASK_CATEGORIES_META } from '../data/tasksData';
import { AppTheme } from '../utils/themeConfig';
import { getTaskThemePalette } from '../utils/taskThemeConfig';
import {
  Edit3,
  Trash2,
  User,
  Activity,
  ChevronRight,
} from 'lucide-react';

interface TaskCardBannerProps {
  task: DatabaseTask;
  currentTheme: AppTheme;
  onEdit: (task: DatabaseTask) => void;
  onDelete: (taskId: string) => void;
  onQuickStatusChange?: (taskId: string, newStatus: DatabaseTask['status']) => void;
}

export const TaskCardBanner: React.FC<TaskCardBannerProps> = ({
  task,
  currentTheme,
  onEdit,
  onDelete,
}) => {
  const palette = getTaskThemePalette(currentTheme);
  const categoryMeta = TASK_CATEGORIES_META[task.category] || TASK_CATEGORIES_META.OPERACION;

  return (
    <div
      id={`task-banner-${task.id}`}
      style={palette.cardStyle}
      className="rounded-3xl p-5 sm:p-6 border transition-all duration-200 flex flex-col justify-between relative group hover:shadow-xl text-left"
    >
      {/* 1. Header: DB Name + Engine + Quick Action Buttons */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="font-extrabold text-lg sm:text-xl tracking-tight uppercase font-sans">
              {task.dbName}
            </span>
            <span style={palette.subtextStyle} className="text-xs font-semibold uppercase tracking-wider">
              {task.motor}
            </span>
            <span
              style={{
                backgroundColor: `${palette.indicador}18`,
                borderColor: `${palette.indicador}40`,
                color: palette.indicador,
              }}
              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border"
            >
              {task.ambiente}
            </span>
            <span
              style={{
                backgroundColor: palette.banner,
                borderColor: palette.borde,
                color: palette.texto,
              }}
              className="text-[10px] font-medium px-2 py-0.5 rounded-md border opacity-80"
            >
              {categoryMeta.shortLabel}
            </span>
          </div>

          {/* Quick Actions (Modify / Edit, Delete) */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              type="button"
              onClick={() => onEdit(task)}
              title="Modificar o Editar Tarea"
              style={{ color: palette.indicador }}
              className="p-1.5 rounded-xl hover:opacity-80 transition-opacity cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              title="Eliminar Tarea"
              style={{ color: palette.indicador }}
              className="p-1.5 rounded-xl hover:opacity-80 transition-opacity cursor-pointer opacity-70 hover:opacity-100"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Status Big Headline & Elapsed Time */}
        <div className="mb-4">
          <h3
            style={{ color: palette.indicador }}
            className="text-3xl sm:text-4xl font-black tracking-tight uppercase leading-none"
          >
            {task.statusHeadline || task.status}
          </h3>
          <p style={palette.subtextStyle} className="text-xs font-medium mt-1.5">
            {task.timeInStatus}
          </p>
        </div>

        {/* 3. Inner Grid of Key Metric Tiles */}
        <div className="grid grid-cols-2 gap-2.5 mb-4 text-left">
          {/* Tile 1: Sesiones Activas (AAS) */}
          <div style={palette.innerTileStyle} className="p-2.5 sm:p-3 rounded-2xl border flex flex-col justify-between">
            <span style={palette.subtextStyle} className="text-[10px] font-bold uppercase tracking-wider">
              SESIONES ACTIVAS (AAS)
            </span>
            <span className="text-xl sm:text-2xl font-black mt-1 font-mono">
              {task.metrics.activeSessions}
            </span>
          </div>

          {/* Tile 2: CPU */}
          <div style={palette.innerTileStyle} className="p-2.5 sm:p-3 rounded-2xl border flex flex-col justify-between">
            <span style={palette.subtextStyle} className="text-[10px] font-bold uppercase tracking-wider">
              CPU
            </span>
            <span className="text-xl sm:text-2xl font-black mt-1 font-mono">
              {task.metrics.cpu}
            </span>
          </div>

          {/* Tile 3: Transacciones / S */}
          <div style={palette.innerTileStyle} className="p-2.5 sm:p-3 rounded-2xl border flex flex-col justify-between">
            <span style={palette.subtextStyle} className="text-[10px] font-bold uppercase tracking-wider">
              TRANSACCIONES / S
            </span>
            <span className="text-xl sm:text-2xl font-black mt-1 font-mono">
              {task.metrics.transactionsPerSec}
            </span>
          </div>

          {/* Tile 4: Sesiones Bloqueadas */}
          <div style={palette.innerTileStyle} className="p-2.5 sm:p-3 rounded-2xl border flex flex-col justify-between">
            <span style={palette.subtextStyle} className="text-[10px] font-bold uppercase tracking-wider">
              SESIONES BLOQUEADAS
            </span>
            <span
              style={{ color: task.metrics.blockedSessions === 0 ? palette.texto : palette.indicador }}
              className="text-xl sm:text-2xl font-black mt-1 font-mono"
            >
              {task.metrics.blockedSessions}
            </span>
          </div>

          {/* Tile 5: Incidente Abierto Hace */}
          <div style={palette.innerTileStyle} className="p-2.5 sm:p-3 rounded-2xl border flex flex-col justify-between">
            <span style={palette.subtextStyle} className="text-[10px] font-bold uppercase tracking-wider">
              INCIDENTE ABIERTO HACE
            </span>
            <span className="text-base sm:text-lg font-black mt-1 font-mono truncate">
              {task.metrics.incidentOpenTime}
            </span>
          </div>

          {/* Tile 6: Último Respaldo Hace */}
          <div style={palette.innerTileStyle} className="p-2.5 sm:p-3 rounded-2xl border flex flex-col justify-between">
            <span style={palette.subtextStyle} className="text-[10px] font-bold uppercase tracking-wider">
              ÚLTIMO RESPALDO HACE
            </span>
            <span className="text-base sm:text-lg font-black mt-1 font-mono truncate">
              {task.metrics.lastBackup}
            </span>
          </div>

          {/* Tile 7: Alertas Nacidas en la Última Hora */}
          <div style={palette.innerTileStyle} className="col-span-2 sm:col-span-1 p-2.5 sm:p-3 rounded-2xl border flex flex-col justify-between">
            <span style={palette.subtextStyle} className="text-[10px] font-bold uppercase tracking-wider leading-tight">
              ALERTAS NACIDAS EN LA ÚLTIMA HORA
            </span>
            <span className="text-xl sm:text-2xl font-black mt-1 font-mono">
              {task.metrics.alertsLastHour}
            </span>
          </div>

          {/* Tile 8: IP & Hostname del Servidor */}
          <div style={palette.innerTileStyle} className="col-span-2 sm:col-span-1 p-2.5 sm:p-3 rounded-2xl border flex flex-col justify-between">
            <span style={palette.subtextStyle} className="text-[10px] font-bold uppercase tracking-wider leading-tight">
              IP DEL SERVIDOR
            </span>
            <div className="mt-1">
              <span className="text-sm font-black font-mono block truncate">
                {task.ip}
              </span>
              <span style={palette.mutedTextStyle} className="text-[10px] truncate block">
                {task.hostname}
              </span>
            </div>
          </div>
        </div>

        {/* 4. Section: ACTIVIDAD POR CLASE DE ESPERA / AVANCE */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider mb-1.5">
            <span className="text-xs font-black">ACTIVIDAD POR CLASE DE ESPERA</span>
            <div style={palette.subtextStyle} className="flex items-center gap-1.5 text-[10px] font-mono">
              <span>última muestra {task.activityWaitClass?.samplePercent || 100}%</span>
              <span style={{ color: palette.indicador }} className="font-bold text-xs">
                {task.activityWaitClass?.count ?? 3}
              </span>
            </div>
          </div>

          {/* Horizontal progress bar */}
          <div style={palette.progressTrackStyle} className="w-full h-2 rounded-full overflow-hidden">
            <div
              style={{
                width: `${task.activityWaitClass?.samplePercent || 100}%`,
                backgroundColor: palette.indicador,
              }}
              className="h-full rounded-full transition-all duration-500"
            />
          </div>

          {/* Legend */}
          <div className="flex items-center justify-between text-[11px] mt-1.5">
            <div className="flex items-center gap-2">
              <div style={{ backgroundColor: palette.indicador }} className="w-3 h-3 rounded-xs" />
              <span style={palette.subtextStyle} className="text-xs font-semibold">
                {task.activityWaitClass?.label || 'Other'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span style={palette.subtextStyle} className="text-[10px] font-mono">
                Avance de Tarea:
              </span>
              <span style={{ color: palette.indicador }} className="text-xs font-black font-mono">
                {task.progressPercent}%
              </span>
            </div>
          </div>
        </div>

        {/* 5. Section: LO QUE CAMBIÓ */}
        <div className="mb-3">
          <h4 className="text-xs font-black uppercase tracking-wider mb-1">
            LO QUE CAMBIÓ
          </h4>
          <p style={palette.subtextStyle} className="text-xs leading-relaxed font-medium">
            {task.whatChanged || 'Sin cambios de estado desde que se publica.'}
          </p>
        </div>

        {/* 6. Section: TÍTULO Y DESCRIPCIÓN CON EL AVANCE DE LA TAREA */}
        <div style={palette.innerTileStyle} className="p-3 rounded-2xl border mb-3">
          <div className="flex items-center gap-1.5 mb-1">
            <span style={{ color: palette.indicador }} className="text-[10px] font-black uppercase tracking-wider">
              {task.id} · TÍTULO:
            </span>
          </div>
          <h5 className="text-xs font-bold leading-tight mb-2">
            {task.title}
          </h5>

          <div style={palette.subtextStyle} className="text-[10px] font-black uppercase tracking-wider mb-1">
            DESCRIPCIÓN Y AVANCE:
          </div>
          <p style={palette.subtextStyle} className="text-xs leading-relaxed">
            {task.description}
          </p>

          {/* Progress Bar for Task */}
          <div style={{ borderColor: palette.borde }} className="mt-2.5 pt-2 border-t flex items-center gap-2">
            <span style={palette.subtextStyle} className="text-[10px] font-mono font-bold">
              Progreso:
            </span>
            <div style={palette.progressTrackStyle} className="flex-1 h-1.5 rounded-full overflow-hidden">
              <div
                style={{
                  width: `${task.progressPercent}%`,
                  backgroundColor: palette.indicador,
                }}
                className="h-full rounded-full transition-all duration-500"
              />
            </div>
            <span style={{ color: palette.indicador }} className="text-[10px] font-mono font-bold">
              {task.progressPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* 7. Footer: DBA Responsable + Botón Modificar / Actualizar */}
      <div
        style={{ borderColor: palette.borde }}
        className="pt-3 border-t flex items-center justify-between flex-wrap gap-2 text-xs"
      >
        <div className="flex items-center gap-1.5">
          <User style={{ color: palette.indicador }} className="w-3.5 h-3.5" />
          <span style={palette.subtextStyle} className="text-[11px] font-medium">
            {task.assignedDba}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onEdit(task)}
          style={{
            backgroundColor: palette.banner,
            borderColor: palette.borde,
            color: palette.indicador,
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs transition-all cursor-pointer active:scale-95 hover:opacity-90"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Modificar Tarea</span>
        </button>
      </div>
    </div>
  );
};
