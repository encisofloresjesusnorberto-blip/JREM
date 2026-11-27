import { EngineType, Host } from '../types';

export interface TargetQueryItem {
  id: string;
  title: string;
  purpose: string;
  sourceView: string;
  cadence: string;
  sql: string;
  category?: string;
}

/**
 * Returns at least 4 specialized, targeted diagnostic queries for any database engine, module and submenu.
 */
export function getSubmenuTargetedQueries(
  engine: EngineType,
  moduleName: string,
  submenuName: string,
  host?: Host
): TargetQueryItem[] {
  const isRac = host?.rac === 'SI';
  const dbName = host?.db || 'ORCL';
  const subLower = submenuName.toLowerCase();
  const modLower = moduleName.toLowerCase();

  // =========================================================================
  // 1. CLUSTERS (ORACLE RAC / HIGH AVAILABILITY)
  // =========================================================================
  if (modLower.includes('cluster') || modLower.includes('galera')) {
    if (subLower.includes('rac instance') || subLower === 'rac instances') {
      return [
        {
          id: 'rac-inst-1',
          title: 'Q1: Censo de Instancias Activas & Estado en Cluster (GV$INSTANCE)',
          purpose: 'Verifica el estado de apertura, versión del kernel, host físico y modo de logins de todas las instancias del cluster.',
          sourceView: 'GV$INSTANCE',
          cadence: '5 segundos',
          sql: `SELECT 
    inst_id,
    instance_name,
    host_name,
    version,
    status,
    parallel AS is_rac,
    archiver,
    logins,
    startup_time,
    ROUND((SYSDATE - startup_time) * 24, 2) AS uptime_hours
FROM gv$instance
ORDER BY inst_id;`,
        },
        {
          id: 'rac-inst-2',
          title: 'Q2: Hilos de Redo (Redo Threads) Asignados por Instancia (V$THREAD)',
          purpose: 'Supervisa el estado de habilitación de cada hilo de redo, secuencia actual y tamaño de bloque por nodo.',
          sourceView: 'V$THREAD / GV$LOG',
          cadence: '15 segundos',
          sql: `SELECT 
    thread#,
    status,
    instance,
    sequence#,
    current_group#,
    enabled,
    check_point_change#
FROM v$thread
ORDER BY thread#;`,
        },
        {
          id: 'rac-inst-3',
          title: 'Q3: Direcciones IP y Latencia del Interconnect Privado (GV$CLUSTER_INTERCONNECTS)',
          purpose: 'Audita las interfaces de red dedicadas a Cache Fusion, validando si están en modo público o privado.',
          sourceView: 'GV$CLUSTER_INTERCONNECTS',
          cadence: '10 segundos',
          sql: `SELECT 
    inst_id,
    name AS interface_name,
    ip_address,
    is_public,
    source
FROM gv$cluster_interconnects
ORDER BY inst_id, name;`,
        },
        {
          id: 'rac-inst-4',
          title: 'Q4: Estado de Servicios Cluster Ready Services (CRS / CRSCTL)',
          purpose: 'Comando de verificación de Clusterware para validar recursos ora.database, ora.asm y ora.scan.',
          sourceView: 'CRSCTL / GV$ACTIVE_SERVICES',
          cadence: 'Bajo demanda / 30s',
          sql: `/* Ejecución en CLI de Grid Infrastructure */
crsctl stat res -t -w "TYPE = ora.database.type OR TYPE = ora.service.type"
-- O consulta SQL en base de datos:
SELECT inst_id, name AS service_name, network_name, creation_date, blocked 
FROM gv$active_services ORDER BY name, inst_id;`,
        },
      ];
    }

    if (subLower.includes('crs resource') || subLower.includes('cluster check')) {
      return [
        {
          id: 'crs-1',
          title: 'Q1: Estado Global de Recursos de Clusterware (CRSCTL STAT RES)',
          purpose: 'Evalúa el estado objetivo (Target) y actual (State) de todos los recursos gestionados por Grid Infrastructure.',
          sourceView: 'CRSCTL STAT RES -T',
          cadence: '10 segundos',
          sql: `crsctl stat res -t -w "TARGET != STATE"
-- Muestra exclusivamente recursos con discrepancias o fallas en el cluster`,
        },
        {
          id: 'crs-2',
          title: 'Q2: Validación de Discos de Votación y Quorum (V$VOTING_DISKS)',
          purpose: 'Verifica la disponibilidad de los voting disks para prevenir incidentes de split-brain en el cluster.',
          sourceView: 'V$VOTING_DISKS / CRSCTL',
          cadence: '30 segundos',
          sql: `SELECT 
    voting_file_num,
    status,
    group_number,
    disk_number
FROM v$voting_disks;
-- Verificación a nivel SO: crsctl query css votedisk`,
        },
        {
          id: 'crs-3',
          title: 'Q3: Salud e Integridad del Oracle Cluster Registry (OCRCHECK)',
          purpose: 'Comprueba los bloques corruptos, espacio libre y redundancia del archivo OCR.',
          sourceView: 'OCRCHECK / OCRDUMP',
          cadence: '60 segundos',
          sql: `ocrcheck
-- Valida integridad de bloques y mirrors primario y secundario de OCR`,
        },
        {
          id: 'crs-4',
          title: 'Q4: Verificación Integral del Cluster (Cluster Verification Utility - CLUVFY)',
          purpose: 'Diagnóstico holístico de comunicación entre nodos, interfaces VIP y servicios.',
          sourceView: 'CLUVFY COMP HEALTH',
          cadence: 'Bajo demanda',
          sql: `cluvfy comp health -xml -sort
-- Ejecuta validación completa de interoperabilidad RAC y almacenamiento ASM`,
        },
      ];
    }

    if (subLower.includes('service') || subLower.includes('scan') || subLower.includes('listener')) {
      return [
        {
          id: 'srv-1',
          title: 'Q1: Configuración de Servicios y Failover TAF/FAN (GV$SERVICES)',
          purpose: 'Monitorea las políticas de failover transparente de aplicaciones (TAF) y balanceo de conexiones.',
          sourceView: 'GV$SERVICES / GV$ACTIVE_SERVICES',
          cadence: '15 segundos',
          sql: `SELECT 
    name AS service_name,
    network_name,
    failover_method,
    failover_type,
    failover_retries,
    clb_goal,
    aq_ha_notifications
FROM gv$services
ORDER BY name;`,
        },
        {
          id: 'srv-2',
          title: 'Q2: Sesiones Conectadas por Servicio y por Nodo (GV$SESSION)',
          purpose: 'Verifica la distribución equilibrada de usuarios por cada servicio en los diferentes nodos.',
          sourceView: 'GV$SESSION',
          cadence: '5 segundos',
          sql: `SELECT 
    inst_id,
    service_name,
    COUNT(*) AS total_sessions,
    SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) AS active_sessions
FROM gv$session
WHERE service_name NOT LIKE 'SYS$%'
GROUP BY inst_id, service_name
ORDER BY service_name, inst_id;`,
        },
        {
          id: 'srv-3',
          title: 'Q3: Estado y Resolución de SCAN Listeners (SRVCTL STATUS SCAN)',
          purpose: 'Revisa las 3 direcciones IP asociadas al nombre SCAN y el estado de sus listeners remotos.',
          sourceView: 'SRVCTL / LSNRCTL',
          cadence: '30 segundos',
          sql: `srvctl status scan
srvctl status scan_listener
-- Comprueba los 3 endpoints SCAN para round-robin DNS`,
        },
        {
          id: 'srv-4',
          title: 'Q4: Endpoints Locales de Listener y Handlers de Red (GV$LISTENER_NETWORK)',
          purpose: 'Audita los puertos TCP (1521), interfaces VIP y handlers asignados a cada instancia.',
          sourceView: 'GV$LISTENER_NETWORK',
          cadence: '15 segundos',
          sql: `SELECT 
    inst_id,
    listener_name,
    port,
    protocol,
    ip_address,
    status
FROM gv$listener_network
ORDER BY inst_id, listener_name;`,
        },
      ];
    }

    // Default 4 queries for other Cluster submenus (Interconnect, Global Cache, etc.)
    return [
      {
        id: 'clu-gen-1',
        title: 'Q1: Latencia y Transferencia Cache Fusion (GV$SYSTEM_EVENT)',
        purpose: 'Monitorea los eventos de espera de bloques en memoria entre instancias (gc cr block, gc current block).',
        sourceView: 'GV$SYSTEM_EVENT (gc %)',
        cadence: '5 segundos',
        sql: `SELECT 
    inst_id,
    event,
    total_waits,
    ROUND(time_waited_micro / 1000000, 2) AS time_waited_sec,
    ROUND(average_wait, 2) AS avg_wait_ms
FROM gv$system_event
WHERE event LIKE 'gc %'
ORDER BY time_waited_micro DESC;`,
      },
      {
        id: 'clu-gen-2',
        title: 'Q2: Conversión de Bloques y Contención Interconnect (GV$CR_BLOCK_SERVER)',
        purpose: 'Audita la generación de bloques consistentes enviados por la red privada de cluster.',
        sourceView: 'GV$CR_BLOCK_SERVER',
        cadence: '10 segundos',
        sql: `SELECT 
    inst_id,
    cr_requests,
    cr_hits,
    pings,
    flushes,
    builds
FROM gv$cr_block_server
ORDER BY inst_id;`,
      },
      {
        id: 'clu-gen-3',
        title: 'Q3: Estado de Grupos de Discos ASM en Cluster (GV$ASM_DISKGROUP)',
        purpose: 'Verifica espacio disponible, estado de montaje en cada nodo y redundancia de diskgroups.',
        sourceView: 'GV$ASM_DISKGROUP',
        cadence: '30 segundos',
        sql: `SELECT 
    inst_id,
    name,
    state,
    type,
    total_mb,
    free_mb,
    ROUND((1 - (free_mb / NULLIF(total_mb, 0))) * 100, 2) AS pct_used
FROM gv$asm_diskgroup
ORDER BY name, inst_id;`,
      },
      {
        id: 'clu-gen-4',
        title: 'Q4: Métricas de Encolamiento Global Enqueue (GV$GES_ENQUEUE)',
        purpose: 'Evalúa la contención de cerraduras distribuidas gestionadas por el Global Enqueue Service (GES).',
        sourceView: 'GV$GES_ENQUEUE',
        cadence: '15 segundos',
        sql: `SELECT 
    inst_id,
    handle_address,
    resource_name1,
    grant_mode,
    request_mode,
    state
FROM gv$ges_enqueue
WHERE request_mode != 'NULL'
FETCH FIRST 20 ROWS ONLY;`,
      },
    ];
  }

  // =========================================================================
  // 2. REPLICAS (DATA GUARD / REPLICACIÓN)
  // =========================================================================
  if (modLower.includes('replica') || modLower.includes('always on')) {
    return [
      {
        id: 'dg-1',
        title: 'Q1: Métricas de Lag de Transporte y Aplicación (V$DATAGUARD_STATS)',
        purpose: 'Mide con precisión en milisegundos el transport lag y apply lag en la base de datos Standby.',
        sourceView: 'V$DATAGUARD_STATS',
        cadence: '3 segundos',
        sql: `SELECT 
    name,
    value,
    unit,
    time_computed,
    datum_time
FROM v$dataguard_stats
WHERE name IN ('transport lag', 'apply lag', 'finish time');`,
      },
      {
        id: 'dg-2',
        title: 'Q2: Estado del Proceso Managed Recovery (MRP0) y Procesos RFS (V$MANAGED_STANDBY)',
        purpose: 'Monitorea el proceso MRP en tiempo real, identificando la secuencia y bloque que se está aplicando.',
        sourceView: 'V$MANAGED_STANDBY',
        cadence: '5 segundos',
        sql: `SELECT 
    process,
    pid,
    status,
    client_process,
    thread#,
    sequence#,
    block#,
    blocks
FROM v$managed_standby
WHERE process IN ('MRP0', 'RFS', 'LNS', 'ARCH')
ORDER BY process, thread#;`,
      },
      {
        id: 'dg-3',
        title: 'Q3: Detección de Brechas de Archivelog y Gaps (V$ARCHIVE_GAP)',
        purpose: 'Identifica secuencias de Redo faltantes entre el primario y la réplica para prevenir desincronizaciones.',
        sourceView: 'V$ARCHIVE_GAP',
        cadence: '15 segundos',
        sql: `SELECT 
    thread#,
    low_sequence#,
    high_sequence#
FROM v$archive_gap;
-- Si no retorna filas, la réplica está 100% al día sin secuencias faltantes`,
      },
      {
        id: 'dg-4',
        title: 'Q4: Estado de Destinos de Archivo y Transporte de Redo (V$ARCHIVE_DEST_STATUS)',
        purpose: 'Verifica la conectividad de red con el destino standby, modo de protección y posibles errores de transmisión.',
        sourceView: 'V$ARCHIVE_DEST_STATUS',
        cadence: '10 segundos',
        sql: `SELECT 
    dest_id,
    destination,
    status,
    target,
    schedule,
    applied_seq#,
    error
FROM v$archive_dest_status
WHERE destination IS NOT NULL
ORDER BY dest_id;`,
      },
    ];
  }

  // =========================================================================
  // 3. SEGURIDAD (SECURITY)
  // =========================================================================
  if (modLower.includes('seguridad')) {
    return [
      {
        id: 'sec-1',
        title: 'Q1: Cuentas de Usuario, Estados de Bloqueo y Perfiles (DBA_USERS)',
        purpose: 'Audita el estado de cada cuenta (OPEN, LOCKED, EXPIRED), tablespace por defecto y perfil de seguridad.',
        sourceView: 'DBA_USERS',
        cadence: '60 segundos',
        sql: `SELECT 
    username,
    account_status,
    lock_date,
    expiry_date,
    default_tablespace,
    profile,
    created
FROM dba_users
ORDER BY username;`,
      },
      {
        id: 'sec-2',
        title: 'Q2: Usuarios con Privilegios Administrativos SYSDBA/SYSOPER (V$PWFILE_USERS)',
        purpose: 'Identifica las cuentas autorizadas en el archivo de contraseñas con privilegios de superadministrador.',
        sourceView: 'V$PWFILE_USERS / DBA_ROLE_PRIVS',
        cadence: '60 segundos',
        sql: `SELECT 
    username,
    sysdba,
    sysoper,
    sysasm,
    sysbackup,
    sysdg
FROM v$pwfile_users
ORDER BY username;`,
      },
      {
        id: 'sec-3',
        title: 'Q3: Días Restantes para Vencimiento de Contraseñas (DBA_USERS / DBA_PROFILES)',
        purpose: 'Calcula preventivamente los días antes del vencimiento según la política PASSWORD_LIFE_TIME.',
        sourceView: 'DBA_USERS / DBA_PROFILES',
        cadence: '60 segundos',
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
      },
      {
        id: 'sec-4',
        title: 'Q4: Parámetros del Kernel de Auditoría y Unified Audit (V$PARAMETER)',
        purpose: 'Verifica la configuración de auditoría del kernel (audit_trail, audit_sys_operations).',
        sourceView: 'V$PARAMETER',
        cadence: '300 segundos',
        sql: `SELECT 
    name,
    value,
    isdefault,
    description
FROM v$parameter
WHERE name LIKE '%audit%'
ORDER BY name;`,
      },
    ];
  }

  // =========================================================================
  // 4. HEALTH CHECK MODULE
  // =========================================================================
  if (modLower.includes('health')) {
    return [
      {
        id: 'hc-1',
        title: 'Q1: Objetos Inválidos en el Diccionario de Datos (DBA_OBJECTS)',
        purpose: 'Lista paquetes, triggers, vistas y funciones que requieren recompilación inmediata.',
        sourceView: 'DBA_OBJECTS',
        cadence: '30 segundos',
        sql: `SELECT 
    owner,
    object_name,
    object_type,
    status,
    last_ddl_time
FROM dba_objects
WHERE status = 'INVALID'
ORDER BY owner, object_type, object_name;`,
      },
      {
        id: 'hc-2',
        title: 'Q2: Índices y Particiones en Estado UNUSABLE (DBA_INDEXES)',
        purpose: 'Detecta índices inutilizables tras cargas masivas o truncados que degradan severamente el rendimiento.',
        sourceView: 'DBA_INDEXES / DBA_IND_PARTITIONS',
        cadence: '60 segundos',
        sql: `SELECT 
    owner,
    index_name,
    table_name,
    status
FROM dba_indexes
WHERE status = 'UNUSABLE'
UNION ALL
SELECT 
    index_owner,
    index_name,
    partition_name,
    status
FROM dba_ind_partitions
WHERE status = 'UNUSABLE';`,
      },
      {
        id: 'hc-3',
        title: 'Q3: Tablas con Estadísticas Obsoletas (DBA_TAB_STATISTICS)',
        purpose: 'Identifica tablas con más del 10% de cambios DML no actualizados en el optimizador CBO.',
        sourceView: 'DBA_TAB_STATISTICS',
        cadence: '60 segundos',
        sql: `SELECT 
    owner,
    table_name,
    last_analyzed,
    stale_stats,
    num_rows
FROM dba_tab_statistics
WHERE stale_stats = 'YES'
ORDER BY last_analyzed ASC NULLS FIRST;`,
      },
      {
        id: 'hc-4',
        title: 'Q4: Alertas Críticas Recientes en la Bitácora del Sistema (V$DIAG_ALERT_EXT)',
        purpose: 'Busca errores de severidad crítica (ORA-600, ORA-7445, ORA-1578) en las últimas 24 horas.',
        sourceView: 'V$DIAG_ALERT_EXT',
        cadence: '15 segundos',
        sql: `SELECT 
    originating_timestamp,
    message_text,
    message_level
FROM v$diag_alert_ext
WHERE originating_timestamp > SYSDATE - 1
  AND (message_text LIKE '%ORA-%' OR message_level < 3)
ORDER BY originating_timestamp DESC
FETCH FIRST 25 ROWS ONLY;`,
      },
    ];
  }

  // =========================================================================
  // 5. ACTIVIDAD (ACTIVITY)
  // =========================================================================
  if (modLower.includes('actividad')) {
    return [
      {
        id: 'act-1',
        title: 'Q1: Distribución de Sesiones Activas e Inactivas (GV$SESSION)',
        purpose: 'Censo de conexiones concurrentes desglosadas por estado y tipo de servidor (Dedicated/Shared).',
        sourceView: 'GV$SESSION',
        cadence: '3 segundos',
        sql: `SELECT 
    ${isRac ? 'inst_id,' : ''}
    status,
    type,
    server,
    COUNT(*) AS session_count
FROM ${isRac ? 'gv$session' : 'v$session'}
GROUP BY ${isRac ? 'inst_id,' : ''} status, type, server
ORDER BY session_count DESC;`,
      },
      {
        id: 'act-2',
        title: 'Q2: Top Sesiones Consumidoras de CPU y Tiempo en Espera (GV$SESSION)',
        purpose: 'Identifica el SID, usuario y programa con mayor tiempo transcurrido en ejecución o evento de espera.',
        sourceView: 'GV$SESSION / V$PROCESS',
        cadence: '3 segundos',
        sql: `SELECT 
    ${isRac ? 's.inst_id,' : ''}
    s.sid || ',' || s.serial# AS sid_serial,
    s.username,
    s.program,
    s.event,
    s.seconds_in_wait,
    s.sql_id
FROM ${isRac ? 'gv$session' : 'v$session'} s
WHERE s.type = 'USER' AND s.status = 'ACTIVE'
ORDER BY s.seconds_in_wait DESC
FETCH FIRST 10 ROWS ONLY;`,
      },
      {
        id: 'act-3',
        title: 'Q3: Árbol de Bloqueos y Sesiones Bloqueantes (GV$LOCK / DBA_BLOCKERS)',
        purpose: 'Detecta la sesión raíz causante de contención transaccional (enq: TX - row lock contention).',
        sourceView: 'GV$LOCK / DBA_BLOCKERS',
        cadence: '2 segundos',
        sql: `SELECT 
    holding_session AS blocker_sid,
    waiting_session AS waiter_sid,
    mode_held,
    mode_requested
FROM dba_waiters;`,
      },
      {
        id: 'act-4',
        title: 'Q4: Transacciones de Larga Duración y Generación de Undo (V$TRANSACTION)',
        purpose: 'Monitorea transacciones activas con alto consumo de bloques de undo y riesgo de snapshot too old.',
        sourceView: 'V$TRANSACTION / V$SESSION',
        cadence: '5 segundos',
        sql: `SELECT 
    s.sid,
    s.serial#,
    s.username,
    t.start_time,
    t.used_ublk AS undo_blocks_used,
    ROUND((SYSDATE - TO_DATE(t.start_time, 'MM/DD/YY HH24:MI:SS')) * 24 * 60, 2) AS duration_min
FROM v$transaction t
JOIN v$session s ON t.addr = s.taddr
ORDER BY duration_min DESC;`,
      },
    ];
  }

  // =========================================================================
  // 6. STORAGE (ALMACENAMIENTO)
  // =========================================================================
  if (modLower.includes('storage') || modLower.includes('almacenamiento')) {
    return [
      {
        id: 'sto-1',
        title: 'Q1: Utilización y Espacio Libre de Tablespaces (DBA_TABLESPACE_USAGE_METRICS)',
        purpose: 'Supervisa el porcentaje de uso actual y el tamaño máximo considerando autoextensión.',
        sourceView: 'DBA_TABLESPACE_USAGE_METRICS',
        cadence: '30 segundos',
        sql: `SELECT 
    tablespace_name,
    ROUND(used_space * 8192 / 1024 / 1024 / 1024, 2) AS used_gb,
    ROUND(tablespace_size * 8192 / 1024 / 1024 / 1024, 2) AS max_gb,
    ROUND(used_percent, 2) AS used_percent
FROM dba_tablespace_usage_metrics
ORDER BY used_percent DESC;`,
      },
      {
        id: 'sto-2',
        title: 'Q2: Estado y Espacio de Diskgroups ASM (V$ASM_DISKGROUP)',
        purpose: 'Audita el almacenamiento provisto por ASM, redundancia NORMAL/HIGH y espacio disponible.',
        sourceView: 'V$ASM_DISKGROUP',
        cadence: '30 segundos',
        sql: `SELECT 
    name,
    state,
    type,
    total_mb,
    free_mb,
    ROUND((1 - (free_mb / NULLIF(total_mb, 0))) * 100, 2) AS pct_used
FROM v$asm_diskgroup
ORDER BY pct_used DESC;`,
      },
      {
        id: 'sto-3',
        title: 'Q3: Consumo de Espacio Temporal en Tablespace TEMP (V$TEMPSEG_USAGE)',
        purpose: 'Identifica qué consultas SQL y sesiones están consumiendo segmentos de ordenamiento en TEMP.',
        sourceView: 'V$TEMPSEG_USAGE / V$SESSION',
        cadence: '10 segundos',
        sql: `SELECT 
    s.sid,
    s.username,
    u.tablespace,
    ROUND(u.blocks * 8192 / 1024 / 1024, 2) AS mb_used,
    u.segtype,
    s.sql_id
FROM v$tempseg_usage u
JOIN v$session s ON u.session_addr = s.saddr
ORDER BY mb_used DESC;`,
      },
      {
        id: 'sto-4',
        title: 'Q4: Ocupación de la Flash Recovery Area - FRA (V$FLASH_RECOVERY_AREA_USAGE)',
        purpose: 'Desglosa la cuota de almacenamiento de FRA por archivelogs, backups RMAN y flashback logs.',
        sourceView: 'V$FLASH_RECOVERY_AREA_USAGE',
        cadence: '60 segundos',
        sql: `SELECT 
    file_type,
    percent_space_used,
    percent_space_reclaimable,
    number_of_files
FROM v$flash_recovery_area_usage;`,
      },
    ];
  }

  // =========================================================================
  // 7. RESPALDOS (BACKUPS)
  // =========================================================================
  if (modLower.includes('respaldo')) {
    return [
      {
        id: 'bkp-1',
        title: 'Q1: Historial de Trabajos de Respaldo RMAN (V$RMAN_BACKUP_JOB_DETAILS)',
        purpose: 'Consulta el estado de ejecución, duración y tamaño de los respaldos completos e incrementales.',
        sourceView: 'V$RMAN_BACKUP_JOB_DETAILS',
        cadence: '30 segundos',
        sql: `SELECT 
    session_key,
    input_type,
    status,
    start_time,
    end_time,
    elapsed_seconds,
    output_bytes_display
FROM v$rman_backup_job_details
ORDER BY start_time DESC
FETCH FIRST 15 ROWS ONLY;`,
      },
      {
        id: 'bkp-2',
        title: 'Q2: Inventario de Piezas de Backup en Disco o Cinta (V$BACKUP_PIECE)',
        purpose: 'Verifica la integridad de los archivos de copia (.bkp) registrados en el catálogo RMAN.',
        sourceView: 'V$BACKUP_PIECE',
        cadence: '60 segundos',
        sql: `SELECT 
    piece#,
    handle,
    tag,
    status,
    bytes / 1024 / 1024 AS size_mb,
    start_time
FROM v$backup_piece
WHERE status = 'A'
ORDER BY start_time DESC
FETCH FIRST 20 ROWS ONLY;`,
      },
      {
        id: 'bkp-3',
        title: 'Q3: Archivelogs No Respaldados / Cobertura de Respaldo (V$ARCHIVED_LOG)',
        purpose: 'Audita si existen logs archivados sin copia de seguridad para garantizar RPO mínimo.',
        sourceView: 'V$ARCHIVED_LOG',
        cadence: '30 segundos',
        sql: `SELECT 
    thread#,
    sequence#,
    first_time,
    next_time,
    backup_count
FROM v$archived_log
WHERE backup_count = 0 AND deleted = 'NO'
ORDER BY sequence# DESC
FETCH FIRST 20 ROWS ONLY;`,
      },
      {
        id: 'bkp-4',
        title: 'Q4: Validación de Preparación para Restauración - RTO/RPO (RMAN REPORT)',
        purpose: 'Comando RMAN para validar la ventana de recuperación y archivos obsoletos.',
        sourceView: 'RMAN RECOVERY CATALOG',
        cadence: 'Bajo demanda',
        sql: `/* Comprobación de ventana de retención */
RMAN> REPORT NEED BACKUP RECOVERY WINDOW OF 7 DAYS;
RMAN> REPORT OBSOLETE;`,
      },
    ];
  }

  // =========================================================================
  // 8. GENERAL MODULE
  // =========================================================================
  return [
    {
      id: 'gen-1',
      title: `Q1: Resumen de Instancia y Parámetros Operativos (${submenuName})`,
      purpose: `Verifica el estado de apertura, rol de base de datos y versión para el submenú ${submenuName}.`,
      sourceView: isRac ? 'GV$INSTANCE / GV$DATABASE' : 'V$INSTANCE / V$DATABASE',
      cadence: '15 segundos',
      sql: `SELECT 
    ${isRac ? 'i.inst_id,' : ''}
    d.name AS db_name,
    d.open_mode,
    d.database_role,
    i.instance_name,
    i.host_name,
    i.status,
    i.version
FROM ${isRac ? 'gv$database d JOIN gv$instance i ON d.inst_id = i.inst_id' : 'v$database d, v$instance i'};`,
    },
    {
      id: 'gen-2',
      title: `Q2: Parámetros del Kernel Asociados (${submenuName})`,
      purpose: 'Inspecciona los parámetros de configuración activos en SPFILE / memoria para este contexto.',
      sourceView: 'V$PARAMETER',
      cadence: '60 segundos',
      sql: `SELECT 
    name,
    value,
    isdefault,
    ismodified,
    description
FROM v$parameter
WHERE name LIKE '%${submenuName.toLowerCase().replace(/[^a-z]/g, '')}%'
   OR name IN ('compatible', 'db_block_size', 'processes', 'sessions')
ORDER BY name;`,
    },
    {
      id: 'gen-3',
      title: `Q3: Métricas de Rendimiento y Espera Vinculadas (${submenuName})`,
      purpose: 'Supervisa eventos del sistema y estadísticas acumuladas relevantes al submenú.',
      sourceView: 'V$SYSSTAT / V$SYSTEM_EVENT',
      cadence: '5 segundos',
      sql: `SELECT 
    event,
    total_waits,
    ROUND(time_waited_micro / 1000000, 2) AS time_waited_sec
FROM v$system_event
WHERE wait_class != 'Idle'
ORDER BY time_waited_micro DESC
FETCH FIRST 10 ROWS ONLY;`,
    },
    {
      id: 'gen-4',
      title: `Q4: Verificación de Integridad y Telemetría de Kernel (${submenuName})`,
      purpose: 'Comprueba el tiempo de actividad acumulado y los procesos background del motor.',
      sourceView: 'V$PROCESS / V$BGPROCESS',
      cadence: '30 segundos',
      sql: `SELECT 
    name,
    description,
    paddr,
    error
FROM v$bgprocess
WHERE paddr != '00'
ORDER BY name;`,
    },
  ];
}
