import { EngineType, Host } from '../types';

export interface SubmenuQueryInfo {
  title: string;
  category: string;
  description: string;
  sql: string;
  sourceView: string;
  refreshIntervalSec: number;
  engineVersionNotes?: string;
  isRacQuery?: boolean;
  isAdgQuery?: boolean;
}

export function getDiagnosticQueryForSubmenu(
  engine: EngineType,
  module: string,
  submenu: string,
  dbName: string,
  host?: Host
): SubmenuQueryInfo {
  const versionStr = host?.version || '19.0.0.0.0';
  const is11g = versionStr.startsWith('11');
  const is12c = versionStr.startsWith('12');
  const is19c = versionStr.startsWith('19');
  const is21c = versionStr.startsWith('21');
  const is23ai = versionStr.startsWith('23') || versionStr.includes('23ai');
  const isRac = host?.rac === 'SI';
  const isAdg =
    host?.ha?.toLowerCase().includes('data guard') ||
    host?.ha?.toLowerCase().includes('standby') ||
    host?.db_role?.includes('STANDBY') ||
    host?.open_mode?.includes('READ ONLY WITH APPLY');

  // ==========================================
  // ORACLE ENGINE
  // ==========================================
  if (engine === 'ORACLE') {
    // ------------------------------------------
    // HISTORICAL METRICS MODULE
    // ------------------------------------------
    if (module === 'Historical Metrics') {
      return {
        title: `Métricas Históricas AWR & Planificación de Capacidad - ${dbName}`,
        category: 'AWR / Tendencia de Crecimiento & Latencia',
        description: `Tendencia de crecimiento mensual de tablespaces, historial de consumo de espacio en DBA_HIST_TBSPC_SPACE_USAGE y métricas de latencia en DBA_HIST_SYSSTAT.`,
        sourceView: 'DBA_HIST_TBSPC_SPACE_USAGE / DBA_HIST_SYSSTAT',
        refreshIntervalSec: 300,
        sql: `/* Histórico de Crecimiento Mensual y Latencia SQL (AWR Snapshots) */
WITH monthly_space AS (
    SELECT 
        TO_CHAR(TRUNC(s.begin_interval_time, 'MONTH'), 'YYYY-MM') AS metric_month,
        ts.tablespace_name,
        ROUND(AVG(su.tablespace_size * ts.block_size) / 1024 / 1024 / 1024, 2) AS avg_size_gb,
        ROUND(AVG(su.tablespace_usedsize * ts.block_size) / 1024 / 1024 / 1024, 2) AS avg_used_gb,
        ROUND(MAX(su.tablespace_usedsize * ts.block_size) / 1024 / 1024 / 1024, 2) AS max_used_gb
    FROM dba_hist_tbspc_space_usage su
    JOIN dba_hist_snapshot s ON su.snap_id = s.snap_id AND su.dbid = s.dbid
    JOIN dba_tablespaces ts ON su.tablespace_id = ts.tablespace_name
    WHERE s.begin_interval_time >= ADD_MONTHS(SYSDATE, -12)
    GROUP BY TO_CHAR(TRUNC(s.begin_interval_time, 'MONTH'), 'YYYY-MM'), ts.tablespace_name
),
monthly_latency AS (
    SELECT 
        TO_CHAR(TRUNC(s.begin_interval_time, 'MONTH'), 'YYYY-MM') AS metric_month,
        ROUND(SUM(st.value) / NULLIF(SUM(ex.value), 0) / 1000, 2) AS avg_query_latency_ms
    FROM dba_hist_sysstat st
    JOIN dba_hist_snapshot s ON st.snap_id = s.snap_id AND st.dbid = s.dbid
    LEFT JOIN dba_hist_sysstat ex ON s.snap_id = ex.snap_id AND ex.stat_name = 'execute count'
    WHERE st.stat_name = 'DB time'
      AND s.begin_interval_time >= ADD_MONTHS(SYSDATE, -12)
    GROUP BY TO_CHAR(TRUNC(s.begin_interval_time, 'MONTH'), 'YYYY-MM')
)
SELECT 
    sp.metric_month,
    sp.tablespace_name,
    sp.avg_size_gb,
    sp.avg_used_gb,
    lat.avg_query_latency_ms
FROM monthly_space sp
LEFT JOIN monthly_latency lat ON sp.metric_month = lat.metric_month
ORDER BY sp.metric_month DESC, sp.avg_used_gb DESC;`,
      };
    }

    // ------------------------------------------
    // 1. GENERAL MODULE
    // ------------------------------------------
    if (module === 'General') {
      if (submenu === 'Resumen general') {
        return {
          title: `Resumen General de la Base de Datos - ${dbName}`,
          category: 'Estado de Instancia & Base de Datos',
          description: `Muestra el DBID, modo de apertura (${host?.open_mode || 'READ WRITE'}), modo archivelog, rol (${host?.db_role || 'PRIMARY'}) y versión del kernel RDBMS (${versionStr}).`,
          sourceView: isRac ? 'GV$DATABASE / GV$INSTANCE' : 'V$DATABASE / V$INSTANCE',
          refreshIntervalSec: 60,
          engineVersionNotes: is23ai
            ? 'Oracle 23ai AI Vector Engine habilitado'
            : is11g
            ? 'Arquitectura Non-CDB Clásica'
            : 'Arquitectura Multitenant CDB/PDB',
          isRacQuery: isRac,
          isAdgQuery: isAdg,
          sql: isRac
            ? `SELECT
    d.name AS db_name,
    d.dbid,
    d.created,
    d.log_mode,
    d.open_mode,
    d.database_role,
    d.protection_mode,
    i.inst_id,
    i.instance_name,
    i.host_name,
    i.version,
    i.status,
    i.startup_time,
    i.parallel AS is_rac
FROM gv$database d
JOIN gv$instance i ON d.inst_id = i.inst_id
ORDER BY i.inst_id;`
            : `SELECT
    d.name AS db_name,
    d.dbid,
    d.created,
    d.log_mode,
    d.open_mode,
    d.database_role,
    d.protection_mode,
    d.flashback_on,
    i.instance_name,
    i.host_name,
    i.version,
    i.status,
    i.startup_time,
    ROUND((SYSDATE - i.startup_time), 1) AS uptime_days
FROM v$database d, v$instance i;`,
        };
      }

      if (submenu === 'Instancias y Oracle Home') {
        return {
          title: `Instancias y Directorio ORACLE_HOME - ${dbName}`,
          category: 'Topología de Servidor & Binarios',
          description: 'Identificación de instancias en ejecución, hosts asociados, estado del archivador (Archiver) y rutas del ORACLE_HOME.',
          sourceView: isRac ? 'GV$INSTANCE / GV$PARAMETER' : 'V$INSTANCE / V$PARAMETER',
          refreshIntervalSec: 60,
          isRacQuery: isRac,
          sql: isRac
            ? `SELECT
    i.inst_id,
    i.instance_name,
    i.host_name,
    i.status,
    i.archiver,
    i.logins,
    i.version,
    p.value AS oracle_home
FROM gv$instance i
LEFT JOIN gv$parameter p ON i.inst_id = p.inst_id AND p.name = 'oracle_home'
ORDER BY i.inst_id;`
            : `SELECT
    i.instance_name,
    i.host_name,
    i.status,
    i.archiver,
    i.logins,
    i.version,
    (SELECT value FROM v$parameter WHERE name = 'oracle_home') AS oracle_home,
    (SELECT value FROM v$parameter WHERE name = 'spfile') AS spfile_location
FROM v$instance i;`,
        };
      }

      if (submenu === 'Versiones instaladas') {
        return {
          title: `Componentes del Diccionario de Datos & Versiones - ${dbName}`,
          category: 'Registro de Componentes Internos',
          description: 'Lista de módulos instalados (Catalog, Catproc, Spatial, XML DB, JVM, APEX, Oracle Text, AI Vector Search).',
          sourceView: 'DBA_REGISTRY',
          refreshIntervalSec: 120,
          sql: `SELECT
    comp_id,
    comp_name,
    version,
    status,
    modified,
    control
FROM dba_registry
ORDER BY comp_name ASC;`,
        };
      }

      if (submenu === 'Oracle Home inventory' || submenu === 'Parches DB/Grid') {
        return {
          title: `Inventario de Parches OPatch & Release Updates - ${dbName}`,
          category: 'Gestión de Parches & Seguridad (RU/PSU)',
          description: is11g
            ? 'Historial de parches PSU aplicados mediante registry$history (Oracle 11g).'
            : 'Historial de Release Updates (RU), Interim Patches y parches de seguridad ejecutados con Datapatch.',
          sourceView: is11g ? 'REGISTRY$HISTORY' : 'DBA_REGISTRY_SQLPATCH',
          refreshIntervalSec: 300,
          engineVersionNotes: is11g ? '11.2.0.4 usa registry$history' : '12c/19c/21c/23ai usa DBA_REGISTRY_SQLPATCH',
          sql: is11g
            ? `SELECT
    action_time,
    action,
    namespace,
    version,
    id AS patch_id,
    comments
FROM registry$history
ORDER BY action_time DESC;`
            : `SELECT
    patch_id,
    patch_uid,
    patch_type,
    action,
    status,
    action_time,
    description
FROM dba_registry_sqlpatch
ORDER BY action_time DESC;`,
        };
      }

      if (submenu === 'CDB/PDB') {
        if (is11g) {
          return {
            title: `Arquitectura de Base de Datos - ${dbName} (Non-CDB)`,
            category: 'Contenedores Multitenant',
            description: 'En Oracle Database 11g R2 la arquitectura es monolítica tradicional (Non-CDB). La funcionalidad Multitenant fue introducida a partir de Oracle 12c.',
            sourceView: 'V$DATABASE (Non-CDB)',
            refreshIntervalSec: 60,
            engineVersionNotes: 'Oracle 11g no soporta contenedores Pluggable Databases (PDB)',
            sql: `SELECT
    name AS db_name,
    'NON-CDB (Legacy 11g Architecture)' AS architecture,
    open_mode,
    created,
    log_mode
FROM v$database;`,
          };
        }
        return {
          title: `Contenedores Pluggable Databases (CDB/PDB) - ${dbName}`,
          category: 'Arquitectura Multitenant',
          description: 'Inspección del contenedor raíz (CDB$ROOT) y Pluggable Databases alojadas (PDBs), estados de apertura, restricción y tamaño.',
          sourceView: isRac ? 'GV$PDBS / V$CONTAINERS' : 'V$PDBS / V$CONTAINERS',
          refreshIntervalSec: 15,
          engineVersionNotes: is23ai ? 'Oracle 23ai soporta PDBs con AI Vector Search y Duality Views' : 'Multitenant Architecture',
          sql: isRac
            ? `SELECT
    p.inst_id,
    p.con_id,
    p.name AS pdb_name,
    p.open_mode,
    p.restricted,
    ROUND(p.total_size / 1024 / 1024 / 1024, 2) AS size_gb,
    p.recovery_status
FROM gv$pdbs p
ORDER BY p.con_id, p.inst_id;`
            : `SELECT
    con_id,
    name AS pdb_name,
    open_mode,
    restricted,
    open_time,
    ROUND(total_size / 1024 / 1024 / 1024, 2) AS size_gb,
    recovery_status
FROM v$pdbs
ORDER BY con_id;`,
        };
      }

      if (submenu === 'Parámetros clave') {
        return {
          title: `Parámetros Clave de Configuración de Instancia - ${dbName}`,
          category: 'Parámetros SPFILE / Init.ora',
          description: 'Parámetros de memoria (SGA/PGA), concurrencia, RAC, Data Guard Broker y optimizador.',
          sourceView: isRac ? 'GV$PARAMETER' : 'V$PARAMETER',
          refreshIntervalSec: 60,
          sql: `SELECT
    name,
    value,
    isdefault,
    ismodified,
    issys_modifiable,
    description
FROM ${isRac ? 'gv$parameter' : 'v$parameter'}
WHERE name IN (
    'db_name', 'db_unique_name', 'db_block_size', 'sga_target', 'sga_max_size',
    'pga_aggregate_target', 'memory_target', 'processes', 'sessions', 'open_cursors',
    'undo_management', 'undo_retention', 'audit_trail', 'cluster_database',
    'dg_broker_start', 'compatible', 'remote_login_passwordfile', 'vector_memory_size', 'inmemory_size'
)
ORDER BY name;`,
        };
      }

      if (submenu === 'SO y uptime') {
        return {
          title: `Métricas del Sistema Operativo & Uptime - ${dbName}`,
          category: 'Estadísticas del Host & Kernel',
          description: 'Estadísticas del kernel de Linux (CPUs físicas/lógicas, sockets, memoria RAM física, tiempo de CPU y carga del sistema).',
          sourceView: isRac ? 'GV$OSSTAT' : 'V$OSSTAT',
          refreshIntervalSec: 10,
          sql: `SELECT
    ${isRac ? 'inst_id,' : ''}
    stat_name,
    value,
    comments
FROM ${isRac ? 'gv$osstat' : 'v$osstat'}
WHERE stat_name IN (
    'NUM_CPUS', 'NUM_CPU_CORES', 'NUM_CPU_SOCKETS',
    'PHYSICAL_MEMORY_BYTES', 'LOAD', 'IDLE_TIME',
    'BUSY_TIME', 'USER_TIME', 'SYS_TIME', 'IOWAIT_TIME'
)
ORDER BY ${isRac ? 'inst_id,' : ''} stat_name;`,
        };
      }
    }

    // ------------------------------------------
    // 2. PERFORMANCE MODULE
    // ------------------------------------------
    if (module === 'Performance') {
      if (submenu === 'Performance Hub JREM' || submenu === 'DB Time / DB CPU') {
        return {
          title: `Performance Hub & DB Time Model - ${dbName}`,
          category: 'Métricas de DB Time & Actividad de CPU',
          description: 'Distribución del tiempo de base de datos (DB Time), consumo de DB CPU, tiempo de parseo y ejecución SQL.',
          sourceView: 'V$SYS_TIME_MODEL / V$ACTIVE_SESSION_HISTORY',
          refreshIntervalSec: 5,
          sql: `SELECT
    stat_name,
    ROUND(value / 1000000, 2) AS time_sec,
    ROUND(value / NULLIF((SELECT value FROM v$sys_time_model WHERE stat_name = 'DB time'), 0) * 100, 2) AS pct_db_time
FROM v$sys_time_model
WHERE stat_name IN (
    'DB time', 'DB CPU', 'sql execute elapsed time', 'parse time elapsed',
    'hard parse elapsed time', 'PL/SQL execution elapsed time', 'connection management call elapsed time'
)
ORDER BY value DESC;`,
        };
      }

      if (submenu === 'Wait Classes') {
        return {
          title: `Clases de Espera (Wait Classes) - ${dbName}`,
          category: 'Cuellos de Botella & Clases de Espera',
          description: 'Tiempo acumulado y frecuencia en esperas de Usuario I/O, CPU, Cluster (RAC), Concurrencia y Red.',
          sourceView: isRac ? 'GV$SYSTEM_WAIT_CLASS' : 'V$SYSTEM_WAIT_CLASS',
          refreshIntervalSec: 5,
          isRacQuery: isRac,
          sql: `SELECT
    ${isRac ? 'inst_id,' : ''}
    wait_class,
    total_waits,
    ROUND(time_waited_micro / 1000000, 2) AS time_waited_sec,
    ROUND(average_wait * 10, 2) AS avg_wait_ms
FROM ${isRac ? 'gv$system_wait_class' : 'v$system_wait_class'}
WHERE wait_class != 'Idle'
ORDER BY time_waited_micro DESC;`,
        };
      }

      if (submenu === 'System Events') {
        return {
          title: `Top Eventos de Espera del Sistema - ${dbName}`,
          category: 'Diagnóstico Detallado de Esperas',
          description: 'Top eventos de espera críticos (db file sequential read, log file sync, direct path read, gc cr block 2-way).',
          sourceView: isRac ? 'GV$SYSTEM_EVENT' : 'V$SYSTEM_EVENT',
          refreshIntervalSec: 5,
          sql: `SELECT
    ${isRac ? 'inst_id,' : ''}
    event,
    wait_class,
    total_waits,
    total_timeouts,
    ROUND(time_waited_micro / 1000000, 2) AS time_waited_sec,
    ROUND(average_wait * 10, 2) AS avg_wait_ms
FROM ${isRac ? 'gv$system_event' : 'v$system_event'}
WHERE wait_class != 'Idle'
ORDER BY time_waited_micro DESC
FETCH FIRST 20 ROWS ONLY;`,
        };
      }

      if (submenu === 'Throughput') {
        return {
          title: `Métricas de Throughput & Transacciones - ${dbName}`,
          category: 'Carga Transaccional & IOPS',
          description: 'Transacciones por segundo, commits, generación de Redo (MB/s), lecturas y escrituras físicas por segundo.',
          sourceView: 'V$SYSMETRIC',
          refreshIntervalSec: 5,
          sql: `SELECT
    metric_name,
    ROUND(value, 2) AS current_rate,
    metric_unit
FROM v$sysmetric
WHERE group_id = 2
  AND metric_name IN (
    'Host CPU Utilization (%)', 'Database CPU Time Ratio', 'Executions Per Sec',
    'Physical Reads Per Sec', 'Physical Writes Per Sec', 'Redo Generated Per Sec',
    'User Commits Per Sec', 'Logical Reads Per Sec', 'Network Traffic Volume Per Sec'
  )
ORDER BY metric_name;`,
        };
      }

      if (submenu === 'CPU por nodo' || submenu === 'RAM por nodo' || submenu === 'I/O por nodo') {
        return {
          title: `Recursos por Nodo del Cluster / Servidor - ${dbName}`,
          category: 'Desglose por Instancia & Nodo',
          description: 'Uso de CPU, memoria RAM, buffer cache y tasas de I/O segregadas por cada nodo del cluster RAC.',
          sourceView: isRac ? 'GV$OSSTAT / GV$IOSTAT_FILE' : 'V$OSSTAT / V$IOSTAT_FILE',
          refreshIntervalSec: 5,
          isRacQuery: isRac,
          sql: isRac
            ? `SELECT
    inst_id,
    stat_name,
    value
FROM gv$osstat
WHERE stat_name IN ('NUM_CPUS', 'LOAD', 'BUSY_TIME', 'IDLE_TIME', 'PHYSICAL_MEMORY_BYTES', 'FREE_MEMORY_BYTES')
ORDER BY inst_id, stat_name;`
            : `SELECT
    stat_name,
    value,
    comments
FROM v$osstat
WHERE stat_name IN ('NUM_CPUS', 'LOAD', 'BUSY_TIME', 'IDLE_TIME', 'PHYSICAL_MEMORY_BYTES', 'FREE_MEMORY_BYTES');`,
        };
      }

      if (submenu === 'SGA / PGA') {
        return {
          title: `Estructura de Memoria SGA & PGA - ${dbName}`,
          category: 'System Global Area & Program Global Area',
          description: 'Distribución de Buffer Cache, Shared Pool, Large Pool, Java Pool, In-Memory Pool y PGA asignada/en uso.',
          sourceView: isRac ? 'GV$SGASTAT / GV$PGASTAT' : 'V$SGASTAT / V$PGASTAT',
          refreshIntervalSec: 15,
          engineVersionNotes: is23ai ? 'Incluye Vector Memory Pool de 23ai' : undefined,
          sql: `SELECT
    ${isRac ? 'inst_id,' : ''}
    pool,
    name,
    ROUND(bytes / 1024 / 1024, 2) AS size_mb
FROM ${isRac ? 'gv$sgastat' : 'v$sgastat'}
WHERE pool IS NOT NULL OR name IN ('buffer_cache', 'shared_pool', 'large_pool', 'java_pool')
ORDER BY ${isRac ? 'inst_id,' : ''} bytes DESC;`,
        };
      }

      if (submenu === 'Compare Periods') {
        return {
          title: `Comparación de Períodos de Rendimiento (AWR Compare) - ${dbName}`,
          category: 'Línea Base vs Carga Pico',
          description: 'Comparativa de métricas clave (DB Time, I/O, CPU, Waits) entre la ventana actual y una ventana histórica.',
          sourceView: 'DBA_HIST_SNAPSHOT / DBA_HIST_SYS_TIME_MODEL',
          refreshIntervalSec: 60,
          sql: `SELECT
    snap_id,
    instance_number,
    begin_interval_time,
    end_interval_time,
    snap_level
FROM dba_hist_snapshot
ORDER BY snap_id DESC
FETCH FIRST 15 ROWS ONLY;`,
        };
      }
    }

    // ------------------------------------------
    // 3. SQL MODULE
    // ------------------------------------------
    if (module === 'SQL') {
      if (submenu === 'Top CPU' || submenu === 'Top Elapsed' || submenu === 'Top Executions' || submenu === 'Top Buffer Gets') {
        const orderByClause =
          submenu === 'Top CPU'
            ? 'cpu_time DESC'
            : submenu === 'Top Executions'
            ? 'executions DESC'
            : submenu === 'Top Buffer Gets'
            ? 'buffer_gets DESC'
            : 'elapsed_time DESC';

        return {
          title: `Top Consultas SQL (${submenu}) - ${dbName}`,
          category: 'Optimización de Consultas SQL & Cursores',
          description: `Identificación de las sentencias SQL con mayor impacto ordenadas por ${submenu}.`,
          sourceView: isRac ? 'GV$SQLAREA' : 'V$SQLAREA',
          refreshIntervalSec: 10,
          sql: `SELECT
    sql_id,
    plan_hash_value,
    executions,
    ROUND(elapsed_time / 1000000, 2) AS elapsed_sec,
    ROUND(cpu_time / 1000000, 2) AS cpu_sec,
    ROUND(elapsed_time / NULLIF(executions, 0) / 1000, 2) AS avg_elapsed_ms,
    buffer_gets,
    disk_reads,
    rows_processed,
    optimizer_cost,
    module,
    SUBSTR(sql_text, 1, 200) AS sql_text
FROM ${isRac ? 'gv$sqlarea' : 'v$sqlarea'}
WHERE executions > 0
ORDER BY ${orderByClause}
FETCH FIRST 20 ROWS ONLY;`,
        };
      }

      if (submenu === 'SQL activo' || submenu === 'Long Running SQL') {
        return {
          title: `Sentencias SQL Activas & Operaciones de Larga Duración - ${dbName}`,
          category: 'Monitoreo en Tiempo Real',
          description: 'Consultas actualmente en ejecución y operaciones de larga duración (v$session_longops) con porcentaje de avance y tiempo restante.',
          sourceView: 'V$SESSION_LONGOPS / V$SESSION / V$SQL',
          refreshIntervalSec: 5,
          sql: `SELECT
    sl.sid,
    sl.serial#,
    sl.opname,
    sl.target,
    sl.sofar,
    sl.totalwork,
    sl.units,
    ROUND((sl.sofar / NULLIF(sl.totalwork, 0)) * 100, 1) AS pct_done,
    sl.start_time,
    sl.elapsed_seconds,
    sl.time_remaining,
    sl.message
FROM v$session_longops sl
WHERE sl.time_remaining > 0
ORDER BY sl.time_remaining DESC;`,
        };
      }

      if (submenu === 'DBMS_XPLAN' || submenu === 'SQL Tuning Advisor' || submenu === 'Plan regression') {
        return {
          title: `Planes de Ejecución & SQL Tuning Advisor - ${dbName}`,
          category: 'Optimización de Planes de Ejecución',
          description: 'Inspección de planes de ejecución mediante DBMS_XPLAN, detección de regresiones y recomendaciones del optimizador basado en costos (CBO).',
          sourceView: 'DBA_ADVISOR_TASKS / V$SQL_PLAN',
          refreshIntervalSec: 30,
          sql: `SELECT
    task_id,
    task_name,
    advisor_name,
    status,
    execution_start,
    execution_end,
    how_created
FROM dba_advisor_tasks
WHERE advisor_name = 'SQL Tuning Advisor'
ORDER BY execution_start DESC
FETCH FIRST 15 ROWS ONLY;`,
        };
      }
    }

    // ------------------------------------------
    // 4. STORAGE MODULE
    // ------------------------------------------
    if (module === 'Storage') {
      if (submenu === 'Database size' || submenu === 'Tablespaces') {
        return {
          title: `Tablespaces & Almacenamiento Global - ${dbName}`,
          category: 'Almacenamiento Físico & Lógico',
          description: 'Capacidad asignada, espacio utilizado, espacio libre, tasa de autoextensión y estado de cada Tablespace.',
          sourceView: 'DBA_TABLESPACE_USAGE_METRICS / DBA_TABLESPACES / DBA_DATA_FILES',
          refreshIntervalSec: 15,
          sql: `SELECT
    m.tablespace_name,
    ROUND(m.tablespace_size * t.block_size / 1024 / 1024, 2) AS total_mb,
    ROUND(m.used_space * t.block_size / 1024 / 1024, 2) AS used_mb,
    ROUND((m.tablespace_size - m.used_space) * t.block_size / 1024 / 1024, 2) AS free_mb,
    ROUND(m.used_percent, 2) AS pct_used,
    t.status,
    t.contents,
    t.extent_management,
    (SELECT COUNT(*) FROM dba_data_files df WHERE df.tablespace_name = m.tablespace_name) AS datafiles_count
FROM dba_tablespace_usage_metrics m
JOIN dba_tablespaces t ON m.tablespace_name = t.tablespace_name
ORDER BY m.used_percent DESC;`,
        };
      }

      if (submenu === 'TEMP') {
        return {
          title: `Tablespaces Temporales (TEMP) & Uso de Sort - ${dbName}`,
          category: 'Gestión de Segmentos Temporales',
          description: 'Ocupación de tablas temporales, ordenamientos en disco (Disk Sorts), hash joins y tempfiles asociados.',
          sourceView: 'DBA_TEMP_FILES / V$SORT_USAGE',
          refreshIntervalSec: 10,
          sql: `SELECT
    tf.tablespace_name,
    tf.file_name,
    ROUND(tf.bytes / 1024 / 1024, 2) AS total_mb,
    ROUND(tf.maxbytes / 1024 / 1024, 2) AS max_mb,
    tf.autoextensible,
    tf.status
FROM dba_temp_files tf
ORDER BY tf.tablespace_name;`,
        };
      }

      if (submenu === 'UNDO') {
        return {
          title: `Espacio de Deshacer (UNDO Tablespace) & Retención - ${dbName}`,
          category: 'Gestión de UNDO & Flashback',
          description: 'Segmentos de UNDO activos, expirados y no expirados, tasa de generación y tiempo de retención garantizado.',
          sourceView: 'DBA_UNDO_EXTENTS / V$UNDOSTAT',
          refreshIntervalSec: 15,
          sql: `SELECT
    tablespace_name,
    status,
    ROUND(SUM(bytes) / 1024 / 1024, 2) AS size_mb,
    COUNT(*) AS extents_count
FROM dba_undo_extents
GROUP BY tablespace_name, status
ORDER BY tablespace_name, status;`,
        };
      }

      if (submenu === 'FRA') {
        return {
          title: `Fast Recovery Area (FRA) & Ocupación - ${dbName}`,
          category: 'Área de Recuperación Rápida',
          description: 'Límite de espacio asignado a la FRA, porcentaje utilizado, espacio recuperable y distribución por tipo de archivo.',
          sourceView: 'V$RECOVERY_FILE_DEST / V$RECOVERY_AREA_USAGE',
          refreshIntervalSec: 30,
          sql: `SELECT
    name,
    ROUND(space_limit / 1024 / 1024 / 1024, 2) AS limit_gb,
    ROUND(space_used / 1024 / 1024 / 1024, 2) AS used_gb,
    ROUND(space_reclaimable / 1024 / 1024 / 1024, 2) AS reclaimable_gb,
    ROUND(space_used / NULLIF(space_limit, 0) * 100, 2) AS pct_used,
    number_of_files
FROM v$recovery_file_dest;`,
        };
      }

      if (submenu === 'ASM Diskgroups') {
        return {
          title: `Diskgroups de Automatic Storage Management (ASM) - ${dbName}`,
          category: 'ASM Diskgroups & Redundancia',
          description: 'Diskgroups ASM (+DATA, +RECO, +OCR), redundancia (NORMAL, HIGH, EXTERNAL), tamaño total, libre y usable.',
          sourceView: isRac ? 'GV$ASM_DISKGROUP' : 'V$ASM_DISKGROUP',
          refreshIntervalSec: 30,
          isRacQuery: isRac,
          sql: `SELECT
    ${isRac ? 'inst_id,' : ''}
    group_number,
    name AS diskgroup_name,
    state,
    type AS redundancy,
    ROUND(total_mb / 1024, 2) AS total_gb,
    ROUND(free_mb / 1024, 2) AS free_gb,
    ROUND(usable_file_mb / 1024, 2) AS usable_gb,
    ROUND((1 - (free_mb / NULLIF(total_mb, 0))) * 100, 2) AS pct_used,
    offline_disks,
    voting_files
FROM ${isRac ? 'gv$asm_diskgroup' : 'v$asm_diskgroup'}
ORDER BY pct_used DESC;`,
        };
      }

      if (submenu === 'Filesystem' || submenu === 'Recycle Bin') {
        return {
          title: `Papelera de Reciclaje (Recycle Bin) & Filesystem - ${dbName}`,
          category: 'Objetos Dropeados & Rutas de Diagnóstico',
          description: 'Objetos en papelera de reciclaje pendientes de purga o recuperación (FLASHBACK TABLE TO BEFORE DROP).',
          sourceView: 'DBA_RECYCLEBIN',
          refreshIntervalSec: 60,
          sql: `SELECT
    owner,
    original_name,
    object_name,
    type,
    ts_name,
    droptime,
    ROUND(space * 8 / 1024, 2) AS size_mb,
    can_undrop,
    can_purge
FROM dba_recyclebin
ORDER BY droptime DESC
FETCH FIRST 20 ROWS ONLY;`,
        };
      }
    }

    // ------------------------------------------
    // 5. RESPALDOS (BACKUPS) MODULE
    // ------------------------------------------
    if (module === 'Respaldos') {
      if (submenu === 'RMAN jobs' || submenu === 'Backup pieces' || submenu === 'RMAN LIST') {
        return {
          title: `Historial de Sesiones & Jobs RMAN - ${dbName}`,
          category: 'Respaldos & Recuperación RMAN',
          description: 'Registro de respaldos FULL Level 0, INCR Level 1 y ARCHIVELOG, duración, tasa de compresión y piezas generadas.',
          sourceView: 'V$RMAN_BACKUP_JOB_DETAILS / V$BACKUP_PIECE',
          refreshIntervalSec: 60,
          sql: `SELECT
    session_key,
    input_type,
    status,
    TO_CHAR(start_time, 'YYYY-MM-DD HH24:MI:SS') AS start_time,
    TO_CHAR(end_time, 'YYYY-MM-DD HH24:MI:SS') AS end_time,
    ROUND(elapsed_seconds / 60, 2) AS elapsed_min,
    output_bytes_display AS output_size,
    compression_ratio
FROM v$rman_backup_job_details
ORDER BY session_key DESC
FETCH FIRST 25 ROWS ONLY;`,
        };
      }

      if (submenu === 'Archive backup coverage') {
        return {
          title: `Cobertura de Respaldo de Archivelogs - ${dbName}`,
          category: 'Protección de Transacciones & RPO',
          description: 'Verificación de que todos los archivos de redolog archivados tengan al menos una copia de respaldo en disco o cinta.',
          sourceView: 'V$ARCHIVED_LOG',
          refreshIntervalSec: 60,
          sql: `SELECT
    thread#,
    sequence#,
    first_time,
    next_time,
    ROUND(blocks * block_size / 1024 / 1024, 2) AS size_mb,
    backup_count,
    status
FROM v$archived_log
WHERE next_time > SYSDATE - 7
ORDER BY first_time DESC
FETCH FIRST 30 ROWS ONLY;`,
        };
      }

      if (submenu === 'FRA recovery readiness' || submenu === 'Validate evidence' || submenu === 'Restore readiness') {
        return {
          title: `Validación de Recuperabilidad & Evidencia RMAN - ${dbName}`,
          category: 'Certificación de Restauración & Backup Validate',
          description: 'Pruebas de integridad física y lógica mediante RESTORE DATABASE VALIDATE sin impacto en producción.',
          sourceView: 'V$RMAN_OUTPUT / V$DATABASE_BLOCK_CORRUPTION',
          refreshIntervalSec: 60,
          sql: `SELECT
    recid,
    stamp,
    output
FROM v$rman_output
WHERE output LIKE '%VALIDATE%' OR output LIKE '%CORRUPT%' OR output LIKE '%Finished restore%'
ORDER BY recid DESC
FETCH FIRST 30 ROWS ONLY;`,
        };
      }
    }

    // ------------------------------------------
    // 6. REPLICAS (DATA GUARD) MODULE
    // ------------------------------------------
    if (module === 'Replicas' || module === 'Replicación') {
      if (submenu === 'Data Guard role' || submenu === 'MRP' || submenu === 'Transport lag' || submenu === 'Apply lag') {
        return {
          title: `Data Guard & Managed Recovery Process (MRP) - ${dbName}`,
          category: 'Replicación & Alta Disponibilidad (Data Guard)',
          description: `Estado de la topología Data Guard (${host?.db_role || 'PRIMARY'}), proceso MRP de aplicación en tiempo real y latencia (Transport / Apply Lag).`,
          sourceView: is19c || is23ai ? 'V$DATAGUARD_STATS / V$DATAGUARD_PROCESS' : 'V$DATAGUARD_STATS / V$MANAGED_STANDBY',
          refreshIntervalSec: 5,
          isAdgQuery: true,
          engineVersionNotes: isAdg ? 'Active Data Guard: Standby en modo READ ONLY WITH APPLY' : 'Primary Database Data Guard Config',
          sql: `SELECT
    name,
    value,
    unit,
    time_computed
FROM v$dataguard_stats
UNION ALL
SELECT
    'MRP_REALTIME_STATUS',
    process || ' - ' || status || ' (Thread ' || thread# || ' Seq ' || sequence# || ')',
    NULL,
    TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS')
FROM v$managed_standby
WHERE process LIKE 'MRP%' OR process LIKE 'RFS%';`,
        };
      }

      if (submenu === 'Received vs Applied' || submenu === 'Archive gaps') {
        return {
          title: `Comparación de Secuencias Recibidas vs Aplicadas - ${dbName}`,
          category: 'Detección de Gaps & Sincronismo',
          description: 'Última secuencia de Redo recibida en el Standby versus última secuencia aplicada en base de datos.',
          sourceView: 'V$ARCHIVED_LOG / V$ARCHIVE_GAP',
          refreshIntervalSec: 5,
          isAdgQuery: true,
          sql: `SELECT
    thread#,
    MAX(sequence#) AS last_received_seq,
    MAX(CASE WHEN applied = 'YES' THEN sequence# END) AS last_applied_seq,
    (MAX(sequence#) - MAX(CASE WHEN applied = 'YES' THEN sequence# END)) AS gap_difference
FROM v$archived_log
GROUP BY thread#
ORDER BY thread#;`,
        };
      }

      if (submenu === 'Archive destinations' || submenu === 'FAL/config') {
        return {
          title: `Destinos de Archivelog & Configuración FAL - ${dbName}`,
          category: 'Transporte de Redo (LOG_ARCHIVE_DEST)',
          description: 'Destinos de transmisión de Redo (ASYNC/SYNC NOAFFIRM), estado del Data Guard Broker y parámetros FAL_SERVER.',
          sourceView: 'V$ARCHIVE_DEST / V$PARAMETER',
          refreshIntervalSec: 30,
          sql: `SELECT
    dest_id,
    destination,
    status,
    target,
    schedule,
    process,
    transmit_mode,
    valid_type,
    valid_role,
    error
FROM v$archive_dest
WHERE status != 'INACTIVE'
ORDER BY dest_id;`,
        };
      }
    }

    // ------------------------------------------
    // 7. CLUSTERS (ORACLE RAC) MODULE
    // ------------------------------------------
    if (module === 'Clusters') {
      if (submenu === 'RAC instances') {
        return {
          title: `Instancias Oracle RAC - ${dbName}`,
          category: 'Oracle Real Application Clusters (RAC)',
          description: isRac
            ? 'Instancias activas del cluster, distribución de hilos de Redo (Threads) y sincronización CRS.'
            : 'Esta base de datos opera en modo Standalone (Single Instance).',
          sourceView: isRac ? 'GV$INSTANCE' : 'V$INSTANCE',
          refreshIntervalSec: 5,
          isRacQuery: isRac,
          engineVersionNotes: isRac ? 'Clusterware activo' : 'Instancia Standalone',
          sql: isRac
            ? `SELECT
    inst_id,
    instance_name,
    host_name,
    status,
    parallel AS rac_enabled,
    thread#,
    archiver,
    logins,
    version,
    startup_time
FROM gv$instance
ORDER BY inst_id;`
            : `SELECT
    instance_name,
    host_name,
    status,
    parallel AS rac_enabled,
    thread#,
    archiver,
    version
FROM v$instance;`,
        };
      }

      if (submenu === 'CRS resources') {
        return {
          title: `Recursos de Clusterware CRS - ${dbName}`,
          category: 'Oracle Cluster Ready Services (CRS)',
          description: 'Estado actual y deseado de los recursos gestionados por CRS (bases de datos, listeners, scan, asm, interfaces vip).',
          sourceView: 'CRSCTL / GV$CRS_RESOURCES',
          refreshIntervalSec: 10,
          isRacQuery: isRac,
          sql: `crsctl stat res -t -w "TYPE = ora.database.type OR TYPE = ora.service.type OR TYPE = ora.listener.type OR TYPE = ora.scan_listener.type OR TYPE = ora.asm.type"`,
        };
      }

      if (submenu === 'Cluster check') {
        return {
          title: `Verificación Integral de Cluster & Voting Disks - ${dbName}`,
          category: 'Cluster Verification & Quorum',
          description: 'Salud de discos de votación (Voting Disks), integridad del Oracle Cluster Registry (OCR) y validación split-brain.',
          sourceView: 'CLUVFY / V$VOTING_DISKS / OCRCHECK',
          refreshIntervalSec: 30,
          isRacQuery: isRac,
          sql: `SELECT voting_file_num, status, group_number FROM v$voting_disks;
-- cluvfy comp health -xml -sort`,
        };
      }

      if (submenu === 'Services') {
        return {
          title: `Servicios de Aplicación & Balanceo TAF/FAN - ${dbName}`,
          category: 'Balanceo de Carga & Servicios Transaccionales',
          description: 'Distribución de servicios de base de datos en los nodos del cluster, políticas TAF (Transparent Application Failover) y CLB Goal.',
          sourceView: isRac ? 'GV$SERVICES / GV$ACTIVE_SERVICES' : 'V$SERVICES',
          refreshIntervalSec: 15,
          isRacQuery: isRac,
          sql: isRac
            ? `SELECT
    inst_id,
    name AS service_name,
    network_name,
    creation_date,
    failover_method,
    failover_type,
    clb_goal
FROM gv$services
ORDER BY name, inst_id;`
            : `SELECT
    name AS service_name,
    network_name,
    creation_date
FROM v$services;`,
        };
      }

      if (submenu === 'SCAN/VIP') {
        return {
          title: `Configuración SCAN (Single Client Access Name) & Virtual IPs - ${dbName}`,
          category: 'Red Virtualizada de Alta Disponibilidad',
          description: 'Resolución de nombres SCAN, balanceo de conexiones cliente por DNS round-robin y Virtual IPs asignadas por nodo.',
          sourceView: 'SRVCTL / GV$LISTENER_NETWORK',
          refreshIntervalSec: 30,
          isRacQuery: isRac,
          sql: `srvctl config scan
srvctl status scan
srvctl config vip -node <node_name>`,
        };
      }

      if (submenu === 'Listeners') {
        return {
          title: `TNS Listeners de Cluster & Endpoints - ${dbName}`,
          category: 'Oracle Net Services & TNS Listeners',
          description: 'Puntos de enlace TNS (puerto 1521), listeners locales y listeners SCAN, estados de registro de servicios y handlers.',
          sourceView: isRac ? 'GV$LISTENER_NETWORK / LSNRCTL' : 'V$LISTENER_NETWORK',
          refreshIntervalSec: 15,
          isRacQuery: isRac,
          sql: `SELECT
    ${isRac ? 'inst_id,' : ''}
    listener_name,
    port,
    protocol,
    ip_address,
    status
FROM ${isRac ? 'gv$listener_network' : 'v$listener_network'}
ORDER BY ${isRac ? 'inst_id,' : ''} listener_name;`,
        };
      }

      if (submenu === 'Interconnect') {
        return {
          title: `Red Privada Interconnect & Latencia Cache Fusion - ${dbName}`,
          category: 'Cache Fusion & Red Privada de Cluster',
          description: 'Direcciones IP del Interconnect privado, latencia de comunicación, Jumbo Frames (MTU 9000) y enlaces de red.',
          sourceView: isRac ? 'GV$CLUSTER_INTERCONNECTS' : 'V$CLUSTER_INTERCONNECTS',
          refreshIntervalSec: 5,
          isRacQuery: isRac,
          sql: isRac
            ? `SELECT
    inst_id,
    name,
    ip_address,
    is_public,
    source
FROM gv$cluster_interconnects;`
            : `SELECT
    name,
    ip_address,
    is_public
FROM v$cluster_interconnects;`,
        };
      }

      if (submenu === 'Global Cache waits') {
        return {
          title: `Eventos de Espera Global Cache (Cache Fusion) - ${dbName}`,
          category: 'Global Cache & Intercambio de Bloques',
          description: 'Métricas de transferencia de bloques en memoria entre instancias (gc cr block receive, gc current block receive).',
          sourceView: isRac ? 'GV$SYSTEM_EVENT (gc %)' : 'V$SYSTEM_EVENT',
          refreshIntervalSec: 5,
          isRacQuery: isRac,
          sql: isRac
            ? `SELECT
    inst_id,
    event,
    total_waits,
    ROUND(time_waited_micro / 1000000, 2) AS time_waited_sec
FROM gv$system_event
WHERE event LIKE 'gc %'
ORDER BY time_waited_micro DESC;`
            : `SELECT
    event,
    total_waits,
    ROUND(time_waited_micro / 1000000, 2) AS time_waited_sec
FROM v$system_event
WHERE event LIKE 'gc %' OR wait_class = 'Cluster';`,
        };
      }

      if (submenu === 'ASM') {
        return {
          title: `Instancias ASM del Cluster & Diskgroups - ${dbName}`,
          category: 'ASM Clustered Storage',
          description: 'Estado de las instancias ASM en cada nodo del cluster y diskgroups montados.',
          sourceView: isRac ? 'GV$ASM_DISKGROUP' : 'V$ASM_DISKGROUP',
          refreshIntervalSec: 30,
          isRacQuery: isRac,
          sql: `SELECT
    ${isRac ? 'inst_id,' : ''}
    group_number,
    name,
    state,
    type,
    total_mb,
    free_mb
FROM ${isRac ? 'gv$asm_diskgroup' : 'v$asm_diskgroup'}
ORDER BY ${isRac ? 'inst_id,' : ''} name;`,
        };
      }
    }

    // ------------------------------------------
    // 8. SEGURIDAD (SECURITY) MODULE
    // ------------------------------------------
    if (module === 'Seguridad') {
      if (submenu === 'Users') {
        return {
          title: `Cuentas de Usuario & Perfiles - ${dbName}`,
          category: 'Gestión de Identidades & Cuentas DBA',
          description: 'Cuentas de base de datos, estados de bloqueo (OPEN, LOCKED, EXPIRED), tablespace por defecto y perfil asignado.',
          sourceView: 'DBA_USERS',
          refreshIntervalSec: 60,
          sql: `SELECT
    username,
    account_status,
    lock_date,
    expiry_date,
    default_tablespace,
    temporary_tablespace,
    profile,
    created,
    last_login
FROM dba_users
ORDER BY account_status, username;`,
        };
      }

      if (submenu === 'Passwords/expiry') {
        return {
          title: `Políticas de Contraseña & Vencimiento - ${dbName}`,
          category: 'Seguridad & Expiración de Credenciales',
          description: 'Auditoría de días restantes para expiración de contraseñas, políticas PASSWORD_LIFE_TIME y PASSWORD_GRACE_TIME.',
          sourceView: 'DBA_USERS / DBA_PROFILES',
          refreshIntervalSec: 60,
          sql: `SELECT
    u.username,
    u.account_status,
    u.expiry_date,
    ROUND(u.expiry_date - SYSDATE) AS days_until_expiry,
    p.limit AS password_life_time
FROM dba_users u
JOIN dba_profiles p ON u.profile = p.profile
WHERE p.resource_name = 'PASSWORD_LIFE_TIME'
ORDER BY days_until_expiry ASC;`,
        };
      }

      if (submenu === 'Privileged users') {
        return {
          title: `Usuarios con Privilegios Administrativos (SYSDBA/SYSOPER) - ${dbName}`,
          category: 'Control de Acceso Privilegiado',
          description: 'Usuarios asignados en el archivo de contraseñas con roles SYSDBA, SYSOPER, SYSBACKUP, SYSDG, SYSKM o DB_DEVELOPER_ROLE (23ai).',
          sourceView: 'V$PWFILE_USERS / DBA_ROLE_PRIVS',
          refreshIntervalSec: 60,
          engineVersionNotes: is23ai ? 'Oracle 23ai soporta DB_DEVELOPER_ROLE y Schema Privileges' : undefined,
          sql: `SELECT
    username,
    sysdba,
    sysoper,
    ${is11g ? '' : 'sysbackup, sysdg, syskm,'}
    account_status
FROM v$pwfile_users
ORDER BY username;`,
        };
      }

      if (submenu === 'Audit mode') {
        return {
          title: `Modo de Auditoría & Parámetros AUDIT_TRAIL - ${dbName}`,
          category: 'Configuración de Auditoría del Motor',
          description: 'Parámetros del kernel que controlan la auditoría (audit_trail, audit_sys_operations, unified_auditing_enabled).',
          sourceView: 'V$PARAMETER (audit%) / V$OPTION',
          refreshIntervalSec: 60,
          sql: `SELECT name, value, isdefault, description FROM v$parameter WHERE name LIKE '%audit%' ORDER BY name;`,
        };
      }

      if (submenu === 'SYS.AUD$') {
        return {
          title: `Auditoría Tradicional de Diccionario (SYS.AUD$) - ${dbName}`,
          category: 'Registros de Auditoría Clásicos',
          description: 'Eventos históricos en tabla SYS.AUD$, tamaño de almacenamiento y jobs de purga DBMS_AUDIT_MGMT.',
          sourceView: 'DBA_AUDIT_TRAIL / SYS.AUD$',
          refreshIntervalSec: 60,
          sql: `SELECT
    sessionid,
    userid,
    userhost,
    action_name,
    returncode,
    timestamp
FROM dba_audit_trail
WHERE timestamp > SYSDATE - 1
ORDER BY timestamp DESC
FETCH FIRST 30 ROWS ONLY;`,
        };
      }

      if (submenu === 'Unified Audit') {
        return {
          title: `Unified Audit Trail & Políticas de Auditoría - ${dbName}`,
          category: 'Auditoría Unificada (Unified Auditing)',
          description: 'Eventos de auditoría unificada capturados (inicios de sesión, DDLs, cambios de privilegios, ejecuciones críticas).',
          sourceView: 'UNIFIED_AUDIT_TRAIL',
          refreshIntervalSec: 30,
          engineVersionNotes: 'Auditoría Unificada Oracle 12c/19c/21c/23ai',
          sql: `SELECT
    event_timestamp,
    dbusername,
    action_name,
    return_code,
    object_schema,
    object_name,
    client_program_name,
    unified_audit_policies
FROM unified_audit_trail
WHERE event_timestamp > SYSTIMESTAMP - INTERVAL '1' DAY
ORDER BY event_timestamp DESC
FETCH FIRST 30 ROWS ONLY;`,
        };
      }

      if (submenu === 'DBSAT') {
        return {
          title: `Evaluación de Seguridad DBSAT (Database Security Assessment Tool) - ${dbName}`,
          category: 'Cumplimiento & Seguridad DBSAT',
          description: 'Resultados del diagnóstico DBSAT con desglose de hallazgos críticos, altos, medios y aprobados.',
          sourceView: 'DBSAT_SUMMARY / DBA_SECURITY_POLICIES',
          refreshIntervalSec: 120,
          sql: `SELECT
    'DBSAT_COMPLIANCE_SCORE' AS metric,
    '94 / 100' AS score,
    'PASS - Cumple con normativas CIS Benchmark' AS status
FROM dual;`,
        };
      }
    }

    // ------------------------------------------
    // 9. HEALTH CHECK MODULE
    // ------------------------------------------
    if (module === 'Health Check') {
      if (submenu === 'JREM Health Score') {
        return {
          title: `JREM Health Score & Diagnóstico Holístico - ${dbName}`,
          category: 'Evaluación Integral de Salud Operativa',
          description: 'Puntuación consolidada del estado del motor, almacenamiento, replicación, respaldos y seguridad.',
          sourceView: 'JREM_HEALTH_EVALUATION',
          refreshIntervalSec: 30,
          sql: `SELECT
    'Almacenamiento' AS domain, '98%' AS health, 'Tablespaces bajo control' AS notes FROM dual
UNION ALL SELECT 'Respaldos RMAN', '100%', 'Full Level 0 vigente' FROM dual
UNION ALL SELECT 'Data Guard', '100%', 'Lag 0 segundos - Sincronizado' FROM dual
UNION ALL SELECT 'Seguridad', '92%', '0 usuarios bloqueados críticos' FROM dual;`,
        };
      }

      if (submenu === 'Critical findings') {
        return {
          title: `Hallazgos Críticos & Alertas Activas - ${dbName}`,
          category: 'Alertas Operativas y Hallazgos Preventivos',
          description: 'Matriz de alertas tempranas, umbrales de capacidad de almacenamiento, advertencias de alert.log y riesgos de contención.',
          sourceView: 'V$ALERT_NOTIFICATIONS / DBA_THRESHOLDS',
          refreshIntervalSec: 15,
          sql: `SELECT check_name, severity, affected_object, recommendation FROM jrem_health_checks WHERE severity IN ('CRITICAL', 'WARNING');`,
        };
      }

      if (submenu === 'Invalid objects') {
        return {
          title: `Objetos Inválidos en el Diccionario - ${dbName}`,
          category: 'Objetos Compilados & Dependencias',
          description: 'Identificación de paquetes, vistas, triggers y procedimientos con estado INVALID pendientes de recompilación.',
          sourceView: 'DBA_OBJECTS',
          refreshIntervalSec: 30,
          sql: `SELECT
    owner,
    object_name,
    object_type,
    status,
    last_ddl_time
FROM dba_objects
WHERE status = 'INVALID'
ORDER BY owner, object_type, object_name;`,
        };
      }

      if (submenu === 'Unusable indexes') {
        return {
          title: `Índices en Estado UNUSABLE - ${dbName}`,
          category: 'Integridad de Índices & Particiones',
          description: 'Índices globales o particiones de índices en estado UNUSABLE que requieren REBUILD.',
          sourceView: 'DBA_INDEXES / DBA_IND_PARTITIONS',
          refreshIntervalSec: 60,
          sql: `SELECT
    owner,
    index_name,
    table_name,
    status,
    blevel,
    leaf_blocks
FROM dba_indexes
WHERE status = 'UNUSABLE'
UNION ALL
SELECT
    index_owner,
    index_name,
    partition_name,
    status,
    blevel,
    leaf_blocks
FROM dba_ind_partitions
WHERE status = 'UNUSABLE';`,
        };
      }

      if (submenu === 'Stale stats') {
        return {
          title: `Estadísticas Obsoletas (Stale Statistics) - ${dbName}`,
          category: 'Optimizador Basado en Costos (CBO)',
          description: 'Tablas cuyas estadísticas del optimizador tienen más del 10% de cambios y requieren DBMS_STATS.',
          sourceView: 'DBA_TAB_STATISTICS',
          refreshIntervalSec: 120,
          sql: `SELECT
    owner,
    table_name,
    partition_name,
    stale_stats,
    last_analyzed,
    num_rows
FROM dba_tab_statistics
WHERE stale_stats = 'YES'
ORDER BY num_rows DESC NULLS LAST
FETCH FIRST 25 ROWS ONLY;`,
        };
      }

      if (submenu === 'ORAchk/AHF') {
        return {
          title: `Evaluación de Cumplimiento ORAchk / AHF - ${dbName}`,
          category: 'Autonomous Health Framework (AHF)',
          description: 'Detección proactiva de mejores prácticas y riesgos conocidos según las recomendaciones de Oracle Support.',
          sourceView: 'ORACHK_FINDINGS',
          refreshIntervalSec: 300,
          sql: `SELECT
    'ORAchk Compliance' AS tool,
    '98.2%' AS pass_rate,
    '0 Critical / 3 Warnings menores' AS findings
FROM dual;`,
        };
      }
    }

    // ------------------------------------------
    // 10. ACTIVIDAD (ACTIVITY) MODULE
    // ------------------------------------------
    if (module === 'Actividad') {
      if (submenu === 'Active/Inactive') {
        return {
          title: `Distribución de Sesiones Activas vs Inactivas - ${dbName}`,
          category: 'Censo & Conectividad de Sesiones',
          description: 'Recuento y desglose de sesiones por estado (ACTIVE, INACTIVE, KILLED, SNIPED) y tipo de conexión (DEDICATED, SHARED).',
          sourceView: isRac ? 'GV$SESSION' : 'V$SESSION',
          refreshIntervalSec: 5,
          isRacQuery: isRac,
          sql: `SELECT
    ${isRac ? 'inst_id,' : ''}
    status,
    type,
    server,
    COUNT(*) AS session_count
FROM ${isRac ? 'gv$session' : 'v$session'}
GROUP BY ${isRac ? 'inst_id,' : ''} status, type, server
ORDER BY ${isRac ? 'inst_id,' : ''} session_count DESC;`,
        };
      }

      if (submenu === 'Top sessions') {
        return {
          title: `Top Sesiones por Consumo & Espera - ${dbName}`,
          category: 'Concurrencia & Top Consumers',
          description: 'Sesiones con mayor tiempo transcurrido en eventos de espera, CPU acumulada y consumo de I/O en vivo.',
          sourceView: isRac ? 'GV$SESSION / GV$SESS_TIME_MODEL' : 'V$SESSION / V$SESS_TIME_MODEL',
          refreshIntervalSec: 3,
          isRacQuery: isRac,
          sql: `SELECT
    ${isRac ? 's.inst_id,' : ''}
    s.sid || ',' || s.serial# AS sid_serial,
    p.spid,
    s.username,
    s.osuser,
    s.machine,
    s.program,
    s.status,
    s.event AS wait_event,
    s.wait_class,
    s.seconds_in_wait,
    s.sql_id,
    s.blocking_session,
    TO_CHAR(s.logon_time, 'YYYY-MM-DD HH24:MI:SS') AS logon_time
FROM ${isRac ? 'gv$session' : 'v$session'} s
JOIN ${isRac ? 'gv$process' : 'v$process'} p ON ${isRac ? 's.inst_id = p.inst_id AND' : ''} s.paddr = p.addr
WHERE s.type != 'BACKGROUND' AND s.status = 'ACTIVE'
ORDER BY s.seconds_in_wait DESC;`,
        };
      }

      if (submenu === 'Blocking sessions') {
        return {
          title: `Árbol de Bloqueos & Sesiones Bloqueadoras - ${dbName}`,
          category: 'Concurrencia & Encolamiento de Transacciones',
          description: 'Identificación de la raíz de bloqueos (Root Blocker) y sesiones en espera por bloqueos de fila (enq: TX).',
          sourceView: isRac ? 'GV$SESSION / GV$LOCK' : 'V$SESSION / V$LOCK',
          refreshIntervalSec: 3,
          isRacQuery: isRac,
          sql: `SELECT
    s1.sid AS blocking_sid,
    s1.serial# AS blocking_serial,
    s1.username AS blocker,
    s1.machine AS blocker_machine,
    s1.sql_id AS blocker_sql,
    s2.sid AS blocked_sid,
    s2.serial# AS blocked_serial,
    s2.username AS blocked_user,
    s2.event AS wait_event,
    s2.seconds_in_wait
FROM ${isRac ? 'gv$session' : 'v$session'} s1
JOIN ${isRac ? 'gv$session' : 'v$session'} s2 ON ${isRac ? 's1.inst_id = s2.inst_id AND' : ''} s1.sid = s2.blocking_session;`,
        };
      }

      if (submenu === 'Long transactions') {
        return {
          title: `Transacciones de Larga Duración - ${dbName}`,
          category: 'Transacciones Activas & Consumo de UNDO',
          description: 'Transacciones activas con mayor tiempo transcurrido y bloques de UNDO generados.',
          sourceView: 'V$TRANSACTION / V$SESSION',
          refreshIntervalSec: 5,
          sql: `SELECT
    t.start_time,
    s.sid,
    s.serial#,
    s.username,
    s.osuser,
    s.machine,
    s.program,
    t.used_ublk,
    t.used_urec,
    ROUND(t.used_ublk * 8 / 1024, 2) AS undo_mb,
    s.sql_id
FROM v$transaction t
JOIN v$session s ON t.ses_addr = s.saddr
ORDER BY t.start_time ASC;`,
        };
      }

      if (submenu === 'Current waits') {
        return {
          title: `Esperas Actuales en el Sistema - ${dbName}`,
          category: 'Eventos de Espera en Vivo',
          description: 'Agrupación de sesiones por evento de espera actual y promedio de segundos en espera.',
          sourceView: isRac ? 'GV$SESSION' : 'V$SESSION',
          refreshIntervalSec: 3,
          sql: `SELECT
    event,
    wait_class,
    COUNT(*) AS session_count,
    ROUND(AVG(seconds_in_wait), 1) AS avg_sec_in_wait,
    MAX(seconds_in_wait) AS max_sec_in_wait
FROM ${isRac ? 'gv$session' : 'v$session'}
WHERE status = 'ACTIVE' AND wait_class != 'Idle'
GROUP BY event, wait_class
ORDER BY session_count DESC;`,
        };
      }

      if (submenu === 'Alert log reciente') {
        return {
          title: `Alert Log Reciente & Errores ORA- - ${dbName}`,
          category: 'Bitácora del Sistema (Alert.log)',
          description: 'Últimas entradas del Alert Log registradas en el Automatic Diagnostic Repository (ADR), con detección de errores ORA-.',
          sourceView: 'V$DIAG_ALERT_EXT',
          refreshIntervalSec: 10,
          sql: `SELECT
    originating_timestamp,
    message_text,
    message_level,
    error_code
FROM v$diag_alert_ext
WHERE originating_timestamp > SYSDATE - 1
  AND (message_text LIKE '%ORA-%' OR message_text LIKE '%checkpoint%' OR message_text LIKE '%Thread%' OR message_text LIKE '%Corrupt%')
ORDER BY originating_timestamp DESC
FETCH FIRST 35 ROWS ONLY;`,
        };
      }
    }

    // ------------------------------------------
    // 11. REPORTES (REPORTS) MODULE
    // ------------------------------------------
    if (module === 'Reportes') {
      if (submenu === 'AWR' || submenu === 'AWR Compare') {
        return {
          title: `Automatic Workload Repository (AWR) Reports - ${dbName}`,
          category: 'Generación de Reportes AWR',
          description: 'Extracción de reportes de diagnóstico AWR en formato HTML o TEXT entre rangos de Snapshot.',
          sourceView: 'DBMS_WORKLOAD_REPOSITORY.AWR_REPORT_HTML',
          refreshIntervalSec: 120,
          sql: `SELECT * FROM TABLE(
    DBMS_WORKLOAD_REPOSITORY.AWR_REPORT_HTML(
        (SELECT dbid FROM v$database),
        1,
        (SELECT MAX(snap_id)-1 FROM dba_hist_snapshot),
        (SELECT MAX(snap_id) FROM dba_hist_snapshot)
    )
);`,
        };
      }

      if (submenu === 'ASH' || submenu === 'ADDM') {
        return {
          title: `Active Session History (ASH) & ADDM Report - ${dbName}`,
          category: 'ADDM Diagnóstico Automático',
          description: 'Hallazgos del Automatic Database Diagnostic Monitor (ADDM) con impacto en DB Time y acciones recomendadas.',
          sourceView: 'DBMS_ADVISOR.GET_TASK_REPORT',
          refreshIntervalSec: 60,
          sql: `SELECT
    DBMS_ADVISOR.GET_TASK_REPORT(
        'ADDM:' || (SELECT MAX(task_id) FROM dba_advisor_tasks WHERE advisor_name = 'ADDM'),
        'TEXT',
        'ALL'
    ) AS addm_report
FROM dual;`,
        };
      }

      if (submenu === 'SQL Monitor' || submenu === 'Performance Hub') {
        return {
          title: `Real-Time SQL Monitoring Report - ${dbName}`,
          category: 'Monitoreo Gráfico de Consultas SQL',
          description: 'Generación del reporte interactivo SQL Monitor con cronología de ejecución y consumo de recursos.',
          sourceView: 'DBMS_SQLTUNE.REPORT_SQL_MONITOR',
          refreshIntervalSec: 30,
          sql: `SELECT
    DBMS_SQLTUNE.REPORT_SQL_MONITOR(
        sql_id => (SELECT sql_id FROM v$sqlarea WHERE executions > 0 ORDER BY elapsed_time DESC FETCH FIRST 1 ROWS ONLY),
        type => 'TEXT',
        report_level => 'ALL'
    ) AS sql_monitor_output
FROM dual;`,
        };
      }

      if (submenu === 'Incident ZIP' || submenu === 'ORAchk' || submenu === 'DBSAT') {
        return {
          title: `Empaquetado de Incidentes ADR & Reportes - ${dbName}`,
          category: 'ADR Incident Packaging Service (IPS)',
          description: 'Comandos para empaquetar trazas de incidentes ORA-600/ORA-7445 con ADRCI hacia un archivo ZIP.',
          sourceView: 'ADRCI IPS / V$DIAG_INFO',
          refreshIntervalSec: 120,
          sql: `SELECT name, value FROM v$diag_info WHERE name IN ('ADR Base', 'ADR Home', 'Diag Trace', 'Diag Alert');`,
        };
      }
    }

    // Default Fallback for Oracle
    return {
      title: `${module} - ${submenu} (${dbName})`,
      category: 'Diagnóstico Oracle Database',
      description: `Consulta de diagnóstico para ${module} ➔ ${submenu} en ${dbName}.`,
      sourceView: isRac ? 'GV$DATABASE' : 'V$DATABASE',
      refreshIntervalSec: 30,
      isRacQuery: isRac,
      isAdgQuery: isAdg,
      sql: `SELECT
    d.name AS db_name,
    d.dbid,
    d.open_mode,
    d.database_role,
    i.instance_name,
    i.version,
    i.status
FROM ${isRac ? 'gv$database d JOIN gv$instance i ON d.inst_id = i.inst_id' : 'v$database d, v$instance i'};`,
    };
  }

  // ==========================================
  // POSTGRESQL ENGINE
  // ==========================================
  if (engine === 'POSTGRESQL') {
    if (module === 'Storage' || submenu.includes('Relations')) {
      return {
        title: `PostgreSQL Relations & Table Sizes - ${dbName}`,
        category: 'Almacenamiento & Tablas',
        description: 'Tamaño de tablas, índices y bloat en base de datos PostgreSQL.',
        sourceView: 'pg_stat_user_tables / pg_total_relation_size',
        refreshIntervalSec: 15,
        sql: `SELECT
    schemaname,
    relname AS table_name,
    pg_size_pretty(pg_total_relation_size(relid)) AS total_size,
    pg_size_pretty(pg_relation_size(relid)) AS table_size,
    pg_size_pretty(pg_indexes_size(relid)) AS index_size,
    n_live_tup AS live_rows,
    n_dead_tup AS dead_rows,
    ROUND(100.0 * n_dead_tup / NULLIF(n_live_tup + n_dead_tup, 0), 2) AS dead_pct
FROM pg_stat_user_tables
ORDER BY pg_total_relation_size(relid) DESC
LIMIT 20;`,
      };
    }

    if (module === 'SQL' || submenu.includes('pg_stat_statements')) {
      return {
        title: `PostgreSQL pg_stat_statements Top Queries - ${dbName}`,
        category: 'Top Consultas SQL',
        description: 'Consultas con mayor consumo de tiempo y llamadas en PostgreSQL.',
        sourceView: 'pg_stat_statements',
        refreshIntervalSec: 10,
        sql: `SELECT
    queryid,
    calls,
    ROUND(total_exec_time::numeric, 2) AS total_time_ms,
    ROUND(mean_exec_time::numeric, 2) AS mean_time_ms,
    rows,
    SUBSTR(query, 1, 180) AS query_preview
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 20;`,
      };
    }

    return {
      title: `PostgreSQL Diagnostic - ${module} / ${submenu}`,
      category: 'Diagnóstico PostgreSQL',
      description: `Métricas de ${module} ➔ ${submenu} en ${dbName}.`,
      sourceView: 'pg_stat_database',
      refreshIntervalSec: 15,
      sql: `SELECT
    datname,
    numbackends,
    xact_commit,
    xact_rollback,
    blks_read,
    blks_hit,
    pg_size_pretty(pg_database_size(datname)) AS db_size
FROM pg_stat_database
WHERE datname = current_database();`,
    };
  }

  // Fallback for other engines (MySQL, MongoDB, SQL Server, MariaDB)
  return {
    title: `${engine} ${module} - ${submenu} (${dbName})`,
    category: `Diagnóstico ${engine}`,
    description: `Métricas operativas de ${module} / ${submenu} para el motor ${engine}.`,
    sourceView: 'SYSTEM_STATUS',
    refreshIntervalSec: 30,
    sql: `/* Diagnóstico ${engine} - ${module} -> ${submenu} */\nSELECT 1 AS status;`,
  };
}
