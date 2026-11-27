import { EngineType, AmbienteType } from '../types';

export type TaskCategory =
  | 'OPERACION'
  | 'PENDIENTES'
  | 'MANTENIMIENTOS'
  | 'INCIDENCIAS'
  | 'MEJORAS'
  | 'PROYECCION';

export type TaskStatus =
  | 'CRITICO'
  | 'EN_PROGRESO'
  | 'PENDIENTE'
  | 'PLANIFICADO'
  | 'COMPLETADO'
  | 'EN_REVISION';

export type TaskPriority = 'CRITICA' | 'ALTA' | 'MEDIA' | 'BAJA';

export interface DatabaseTask {
  id: string;
  title: string;
  motor: EngineType;
  dbName: string;
  ip: string;
  hostname: string;
  ambiente: AmbienteType;
  category: TaskCategory;
  status: TaskStatus;
  statusHeadline: string; // e.g. "CRÍTICO", "EN PROGRESO", "PLANIFICADO", "COMPLETADO"
  timeInStatus: string; // e.g. "en este estado desde hace 1 d 8 h", "hace 4 h 12 min"
  progressPercent: number; // 0 - 100
  priority: TaskPriority;
  assignedDba: string;
  lastUpdate: string;
  metrics: {
    activeSessions: string | number; // e.g. "0.2", "2.7", "0.9" (AAS)
    cpu: string; // e.g. "2%", "1%", "14%"
    transactionsPerSec: string | number; // e.g. "1", "10", "22"
    blockedSessions: number; // e.g. 0
    incidentOpenTime: string; // e.g. "—", "1 d 3 h", "45 min"
    lastBackup: string; // e.g. "20 h 1 min", "14 h 45 min", "17 h 13 min"
    alertsLastHour: string | number; // e.g. "n/d", "0", "3"
  };
  activityWaitClass?: {
    label: string;
    samplePercent: number; // e.g. 100
    count: number; // e.g. 3, 1
  };
  whatChanged: string; // "Sin cambios de estado desde que se publica." / "Se aplicó reindexación..."
  description: string; // Descripción detallada con el avance de la tarea
  dueDate?: string;
  createdAt: string;
}

export const TASK_CATEGORIES_META: Record<
  TaskCategory,
  { label: string; shortLabel: string; description: string; icon: string; defaultColor: string }
> = {
  OPERACION: {
    label: 'Operación',
    shortLabel: 'Operación',
    description: 'Monitoreo de rutinas diarias, backups RMAN, rotación de logs y disponibilidad 24/7',
    icon: 'Activity',
    defaultColor: '#0284c7',
  },
  PENDIENTES: {
    label: 'Pendientes',
    shortLabel: 'Pendientes',
    description: 'Solicitudes de cambio pendientes de ventana, validaciones de esquema y aprobaciones',
    icon: 'Clock',
    defaultColor: '#f59e0b',
  },
  MANTENIMIENTOS: {
    label: 'Mantenimientos',
    shortLabel: 'Mantenimientos',
    description: 'Reorganización de tablespaces, rebuild de índices, parches RU/PSU y vacuum preventivo',
    icon: 'Wrench',
    defaultColor: '#8b5cf6',
  },
  INCIDENCIAS: {
    label: 'Incidencias',
    shortLabel: 'Incidencias',
    description: 'Tickets de contención, alertas críticas de CPU/I/O, deadlocks y mitigación inmediata',
    icon: 'AlertTriangle',
    defaultColor: '#ef4444',
  },
  MEJORAS: {
    label: 'Mejoras',
    shortLabel: 'Mejoras',
    description: 'Tuning de SQL, optimización de memoria SGA/PGA, particionamiento y reducción de latencia',
    icon: 'TrendingUp',
    defaultColor: '#10b981',
  },
  PROYECCION: {
    label: 'Proyección de Crecimiento',
    shortLabel: 'Proyección',
    description: 'Modelado de capacidad de storage a 3/6/12 meses, throughput de transacciones y sizing',
    icon: 'Layers',
    defaultColor: '#06b6d4',
  },
};

export const INITIAL_TASKS: DatabaseTask[] = [
  // ===================== ORACLE TASKS =====================
  {
    id: 'TSK-ORA-001',
    title: 'Análisis de Bloqueos en Lote Nocturno y Reorganización de Índices Críticos',
    motor: 'ORACLE',
    dbName: 'ACSELX',
    ip: '10.100.8.93',
    hostname: 'srv-oracore-01.atalait.local',
    ambiente: 'PROD',
    category: 'INCIDENCIAS',
    status: 'CRITICO',
    statusHeadline: 'CRÍTICO',
    timeInStatus: 'en este estado desde hace 1 d 8 h',
    progressPercent: 35,
    priority: 'CRITICA',
    assignedDba: 'Carlos Mendoza (DBA Lead)',
    lastUpdate: 'Hace 25 min',
    metrics: {
      activeSessions: '0.2',
      cpu: '2%',
      transactionsPerSec: '1',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '20 h 1 min',
      alertsLastHour: 'n/d',
    },
    activityWaitClass: {
      label: 'Other',
      samplePercent: 100,
      count: 3,
    },
    whatChanged: 'Sin cambios de estado desde que se publica.',
    description: 'Diagnóstico en curso sobre contención de latch en el paquete PKG_COBRANZA_BATCH. Se generó informe AWR y se aisló plan de ejecución con degradación de hash join.',
    dueDate: '2026-09-22',
    createdAt: '2026-09-19',
  },
  {
    id: 'TSK-ORA-002',
    title: 'Revisión y Ajuste de Memoria SGA/PGA por Crecimiento de Conexiones JDBC',
    motor: 'ORACLE',
    dbName: 'GENTEC',
    ip: '10.100.8.94',
    hostname: 'srv-oracore-02.atalait.local',
    ambiente: 'PROD',
    category: 'OPERACION',
    status: 'CRITICO',
    statusHeadline: 'CRÍTICO',
    timeInStatus: 'en este estado desde hace 1 d 3 h',
    progressPercent: 60,
    priority: 'ALTA',
    assignedDba: 'Elena Rostova (DBA Senior)',
    lastUpdate: 'Hace 1 hora',
    metrics: {
      activeSessions: '2.7',
      cpu: '2%',
      transactionsPerSec: '10',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '14 h 45 min',
      alertsLastHour: 'n/d',
    },
    activityWaitClass: {
      label: 'Other',
      samplePercent: 100,
      count: 1,
    },
    whatChanged: 'Sin cambios de estado desde que se publica.',
    description: 'Ajuste de MEMORY_TARGET a 48 GB aprobado en CAB. Se programó reinicio de instancia en ventana nocturna de 02:00 a 03:00 hrs.',
    dueDate: '2026-09-23',
    createdAt: '2026-09-19',
  },
  {
    id: 'TSK-ORA-003',
    title: 'Migración y Saneamiento de Tablespaces ASM con Fragmentación Alta',
    motor: 'ORACLE',
    dbName: 'INTG',
    ip: '10.100.8.97',
    hostname: 'srv-oracore-05.atalait.local',
    ambiente: 'PROD',
    category: 'MANTENIMIENTOS',
    status: 'CRITICO',
    statusHeadline: 'CRÍTICO',
    timeInStatus: 'en este estado desde hace 1 d 3 h',
    progressPercent: 45,
    priority: 'ALTA',
    assignedDba: 'Roberto Gómez (DBA)',
    lastUpdate: 'Hace 3 horas',
    metrics: {
      activeSessions: '0.9',
      cpu: '1%',
      transactionsPerSec: '22',
      blockedSessions: 0,
      incidentOpenTime: '1 d 3 h',
      lastBackup: '17 h 13 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'Other',
      samplePercent: 100,
      count: 3,
    },
    whatChanged: 'Sin cambios de estado desde que se publica.',
    description: 'Ejecución del script de coalescing y movimiento de segmentos LOB en tablespace TBS_INTG_DATA hacia diskgroup +DATA_FLASH.',
    dueDate: '2026-09-24',
    createdAt: '2026-09-19',
  },
  {
    id: 'TSK-ORA-004',
    title: 'Proyección de Almacenamiento a 12 Meses para Data Warehouse P_BIPDB',
    motor: 'ORACLE',
    dbName: 'P_BIPDB',
    ip: '10.100.8.93',
    hostname: 'srv-oracore-01.atalait.local',
    ambiente: 'PROD',
    category: 'PROYECCION',
    status: 'EN_PROGRESO',
    statusHeadline: 'EN PROGRESO',
    timeInStatus: 'en este estado desde hace 6 h 40 min',
    progressPercent: 78,
    priority: 'MEDIA',
    assignedDba: 'Carlos Mendoza (DBA Lead)',
    lastUpdate: 'Hace 45 min',
    metrics: {
      activeSessions: '3.4',
      cpu: '8%',
      transactionsPerSec: '85',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '3 h 20 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'Direct Path Read',
      samplePercent: 82,
      count: 14,
    },
    whatChanged: 'Modelado estadístico al 78% con tasa histórica mensual de +180 GB.',
    description: 'Se calculó un requerimiento de +2.8 TB en almacenamiento NVMe para el cierre del Q4. Se envió informe ejecutivo a Dirección TI.',
    dueDate: '2026-09-30',
    createdAt: '2026-09-18',
  },
  {
    id: 'TSK-ORA-005',
    title: 'Validación de Políticas de Retención de RMAN y Cifrado TDE',
    motor: 'ORACLE',
    dbName: 'PROD_VENTAS',
    ip: '10.100.8.95',
    hostname: 'srv-oracore-03.atalait.local',
    ambiente: 'PROD',
    category: 'PENDIENTES',
    status: 'PENDIENTE',
    statusHeadline: 'PENDIENTE',
    timeInStatus: 'en este estado desde hace 2 d 5 h',
    progressPercent: 15,
    priority: 'MEDIA',
    assignedDba: 'Elena Rostova (DBA Senior)',
    lastUpdate: 'Ayer',
    metrics: {
      activeSessions: '1.2',
      cpu: '4%',
      transactionsPerSec: '40',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '6 h 12 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'CPU + Wait',
      samplePercent: 95,
      count: 2,
    },
    whatChanged: 'Pendiente de confirmación de ventana por el equipo de Seguridad.',
    description: 'Revisión de llaves maestras en Oracle Key Vault (OKV) y verificación de respaldos cruzados en Data Guard Standby.',
    dueDate: '2026-09-28',
    createdAt: '2026-09-17',
  },
  {
    id: 'TSK-ORA-006',
    title: 'Optimización de Consultas SQL con Full Table Scan en Módulo de Facturación',
    motor: 'ORACLE',
    dbName: 'SIGA_FIN',
    ip: '10.100.8.96',
    hostname: 'srv-oracore-04.atalait.local',
    ambiente: 'PROD',
    category: 'MEJORAS',
    status: 'COMPLETADO',
    statusHeadline: 'COMPLETADO',
    timeInStatus: 'completado hace 18 h',
    progressPercent: 100,
    priority: 'ALTA',
    assignedDba: 'Roberto Gómez (DBA)',
    lastUpdate: 'Hace 18 horas',
    metrics: {
      activeSessions: '0.4',
      cpu: '1%',
      transactionsPerSec: '55',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '11 h 30 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'Idle',
      samplePercent: 100,
      count: 0,
    },
    whatChanged: 'Se creó índice bitmap en COL_STATUS_EMISION reduciendo tiempo de 45s a 0.2s.',
    description: 'Optimización validada en ambiente QA y desplegada en Producción con éxito. Consumo de CPU reducido en un 32%.',
    dueDate: '2026-09-20',
    createdAt: '2026-09-16',
  },

  // ===================== SQL SERVER TASKS =====================
  {
    id: 'TSK-MSQ-001',
    title: 'Monitoreo de Latencia de Réplica AlwaysOn Availability Group',
    motor: 'SQL SERVER',
    dbName: 'ERP_ENTERPRISE',
    ip: '10.200.4.12',
    hostname: 'srv-sql-cl01a.atalait.local',
    ambiente: 'PROD',
    category: 'OPERACION',
    status: 'EN_PROGRESO',
    statusHeadline: 'EN PROGRESO',
    timeInStatus: 'en este estado desde hace 5 h 10 min',
    progressPercent: 80,
    priority: 'ALTA',
    assignedDba: 'Fernando Silva (DBA SQL Server)',
    lastUpdate: 'Hace 30 min',
    metrics: {
      activeSessions: '4.8',
      cpu: '12%',
      transactionsPerSec: '120',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '1 h 15 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'HADR_SYNC_COMMIT',
      samplePercent: 94,
      count: 5,
    },
    whatChanged: 'Sincronización síncrona restablecida. Latencia de red reducida a <2ms.',
    description: 'Monitoreo en tiempo real del log send queue y redo rate entre nodo primario y secundario.',
    dueDate: '2026-09-21',
    createdAt: '2026-09-20',
  },
  {
    id: 'TSK-MSQ-002',
    title: 'Reorganización y Reconstrucción de Índices Fragmentados (>30%)',
    motor: 'SQL SERVER',
    dbName: 'CRM_CORE',
    ip: '10.200.4.15',
    hostname: 'srv-sql-crm.atalait.local',
    ambiente: 'PROD',
    category: 'MANTENIMIENTOS',
    status: 'PLANIFICADO',
    statusHeadline: 'PLANIFICADO',
    timeInStatus: 'planificado para hoy a las 23:00',
    progressPercent: 0,
    priority: 'MEDIA',
    assignedDba: 'Fernando Silva (DBA SQL Server)',
    lastUpdate: 'Hace 2 horas',
    metrics: {
      activeSessions: '1.5',
      cpu: '5%',
      transactionsPerSec: '34',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '8 h 40 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'PAGEIOLATCH_SH',
      samplePercent: 88,
      count: 2,
    },
    whatChanged: 'Plan de mantenimiento Ola Hallengren programado con maxdop=4.',
    description: 'Mantenimiento automatizado de índices y actualización de estadísticas con FULLSCAN.',
    dueDate: '2026-09-21',
    createdAt: '2026-09-19',
  },
  {
    id: 'TSK-MSQ-003',
    title: 'Modelado de Capacidad de Almacenamiento en Archivos MDF/LDF',
    motor: 'SQL SERVER',
    dbName: 'DATA_WAREHOUSE_SQL',
    ip: '10.200.4.20',
    hostname: 'srv-sql-bi.atalait.local',
    ambiente: 'PROD',
    category: 'PROYECCION',
    status: 'EN_PROGRESO',
    statusHeadline: 'EN PROGRESO',
    timeInStatus: 'en este estado desde hace 1 d 4 h',
    progressPercent: 65,
    priority: 'MEDIA',
    assignedDba: 'Fernando Silva (DBA SQL Server)',
    lastUpdate: 'Hace 4 horas',
    metrics: {
      activeSessions: '2.1',
      cpu: '6%',
      transactionsPerSec: '45',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '5 h 00 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'ASYNC_NETWORK_IO',
      samplePercent: 75,
      count: 4,
    },
    whatChanged: 'Crecimiento de LDF normalizado con truncado de log cada 15 min.',
    description: 'Proyección de crecimiento estimada en 95 GB por trimestre. Filegroups secundarios distribuidos en SSD dedicados.',
    dueDate: '2026-09-25',
    createdAt: '2026-09-18',
  },

  // ===================== POSTGRESQL TASKS =====================
  {
    id: 'TSK-PG-001',
    title: 'Autovacuum Tuning y Reducción de Table Bloat en Tablas Transaccionales',
    motor: 'POSTGRESQL',
    dbName: 'ORDERS_PG_PROD',
    ip: '10.300.2.10',
    hostname: 'srv-pg-orders-01.atalait.local',
    ambiente: 'PROD',
    category: 'MEJORAS',
    status: 'EN_PROGRESO',
    statusHeadline: 'EN PROGRESO',
    timeInStatus: 'en este estado desde hace 8 h',
    progressPercent: 70,
    priority: 'ALTA',
    assignedDba: 'Lucía Morales (DBA Cloud & OpenSource)',
    lastUpdate: 'Hace 15 min',
    metrics: {
      activeSessions: '5.2',
      cpu: '14%',
      transactionsPerSec: '340',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '2 h 30 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'IO:DataFileRead',
      samplePercent: 91,
      count: 8,
    },
    whatChanged: 'Se ajustó autovacuum_vacuum_scale_factor a 0.05 en tabla orders.',
    description: 'Reducción estimada del 28% en el tamaño de las tablas con dead tuples frecuentes. pg_stat_activity monitoreado.',
    dueDate: '2026-09-22',
    createdAt: '2026-09-19',
  },
  {
    id: 'TSK-PG-002',
    title: 'Validación de Streaming Replication y Promoción Patroni en Failover',
    motor: 'POSTGRESQL',
    dbName: 'AUTH_SERVICE_DB',
    ip: '10.300.2.12',
    hostname: 'srv-pg-auth-cl.atalait.local',
    ambiente: 'PROD',
    category: 'OPERACION',
    status: 'COMPLETADO',
    statusHeadline: 'COMPLETADO',
    timeInStatus: 'completado hoy a las 07:00',
    progressPercent: 100,
    priority: 'CRITICA',
    assignedDba: 'Lucía Morales (DBA Cloud & OpenSource)',
    lastUpdate: 'Hace 2 horas',
    metrics: {
      activeSessions: '1.1',
      cpu: '3%',
      transactionsPerSec: '210',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '4 h 15 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'Lock:relation',
      samplePercent: 100,
      count: 0,
    },
    whatChanged: 'Simulación de failover completada en 1.8 segundos con 0 pérdida de datos.',
    description: 'Prueba de desastre recovery aprobada. Cluster Patroni con etcd sincronizado.',
    dueDate: '2026-09-20',
    createdAt: '2026-09-18',
  },

  // ===================== MYSQL TASKS =====================
  {
    id: 'TSK-MY-001',
    title: 'Ajuste de Buffer Pool InnoDB y Thread Pool Concurrente',
    motor: 'MYSQL',
    dbName: 'ECOMMERCE_CATALOG',
    ip: '10.400.1.18',
    hostname: 'srv-my-ecom.atalait.local',
    ambiente: 'PROD',
    category: 'MEJORAS',
    status: 'EN_PROGRESO',
    statusHeadline: 'EN PROGRESO',
    timeInStatus: 'en este estado desde hace 3 h 45 min',
    progressPercent: 55,
    priority: 'MEDIA',
    assignedDba: 'Lucía Morales (DBA Cloud & OpenSource)',
    lastUpdate: 'Hace 50 min',
    metrics: {
      activeSessions: '3.6',
      cpu: '9%',
      transactionsPerSec: '180',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '7 h 20 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'wait/io/file/innodb/innodb_data_file',
      samplePercent: 86,
      count: 6,
    },
    whatChanged: 'innodb_buffer_pool_size ampliado a 32 GB en caliente.',
    description: 'Hit ratio del Buffer Pool incrementado de 88.4% a 99.1%. Latencia P95 bajó 40ms.',
    dueDate: '2026-09-23',
    createdAt: '2026-09-19',
  },

  // ===================== MONGODB TASKS =====================
  {
    id: 'TSK-MGO-001',
    title: 'Balanceo de Chunks en Sharded Cluster y Monitoreo WiredTiger Cache',
    motor: 'MONGODB',
    dbName: 'IOT_TELEMETRY',
    ip: '10.500.6.30',
    hostname: 'srv-mgo-sh01.atalait.local',
    ambiente: 'PROD',
    category: 'MANTENIMIENTOS',
    status: 'EN_PROGRESO',
    statusHeadline: 'EN PROGRESO',
    timeInStatus: 'en este estado desde hace 12 h',
    progressPercent: 62,
    priority: 'ALTA',
    assignedDba: 'Roberto Gómez (DBA)',
    lastUpdate: 'Hace 1 hora',
    metrics: {
      activeSessions: '8.4',
      cpu: '18%',
      transactionsPerSec: '620',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '1 h 50 min',
      alertsLastHour: 1,
    },
    activityWaitClass: {
      label: 'WT Cache Eviction',
      samplePercent: 79,
      count: 12,
    },
    whatChanged: 'Auto-balancer reubicó 45 chunks entre Shard01 y Shard03 sin degradación.',
    description: 'Se configuró ventana de balanceo nocturno entre 01:00 y 05:00. Tamaño promedio de documento optimizado con BSON compression zstd.',
    dueDate: '2026-09-22',
    createdAt: '2026-09-18',
  },

  // ===================== MARIADB TASKS =====================
  {
    id: 'TSK-MAR-001',
    title: 'Migración Galera Cluster Multi-Master a Versión 10.11 LTS',
    motor: 'MARIADB',
    dbName: 'PORTAL_CLIENTES',
    ip: '10.400.3.50',
    hostname: 'srv-mar-galera01.atalait.local',
    ambiente: 'QA',
    category: 'PENDIENTES',
    status: 'PLANIFICADO',
    statusHeadline: 'PLANIFICADO',
    timeInStatus: 'en cola de ejecución QA',
    progressPercent: 20,
    priority: 'MEDIA',
    assignedDba: 'Lucía Morales (DBA Cloud & OpenSource)',
    lastUpdate: 'Hace 3 horas',
    metrics: {
      activeSessions: '0.8',
      cpu: '2%',
      transactionsPerSec: '25',
      blockedSessions: 0,
      incidentOpenTime: '—',
      lastBackup: '13 h 10 min',
      alertsLastHour: 0,
    },
    activityWaitClass: {
      label: 'wsrep_ready',
      samplePercent: 100,
      count: 0,
    },
    whatChanged: 'Scripts de migración validados en sandbox. Listo para pase a QA.',
    description: 'Upgrade escalonado nodo por nodo manteniendo quorum y servicio continuo.',
    dueDate: '2026-09-27',
    createdAt: '2026-09-17',
  },
];
