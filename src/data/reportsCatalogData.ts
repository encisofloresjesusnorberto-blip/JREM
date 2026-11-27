import { EngineType } from '../types';

export type ReportCategory =
  | 'GENERAL'
  | 'MANTENIMIENTO'
  | 'INCIDENT'
  | 'ASSESSMENT'
  | 'HEALTHCHECK'
  | 'PERFORMANCE'
  | 'UPGRADE'
  | 'AUDITORIA'
  | 'DBSAT'
  | 'RDA'
  | 'AHF'
  | 'STORAGE';

export type AhfSubType = 'ORACHK' | 'EXACHK' | 'TFA';
export type StorageSubType = 'PROYECCION_CRECIMIENTO' | 'VOLUMETRIA';

export interface ArchitectureOption {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  recommendedEngines: EngineType[];
  nodeCountEstimate: number;
  features: string[];
}

export const ARCHITECTURE_CATALOG: Record<EngineType, ArchitectureOption[]> = {
  ORACLE: [
    {
      id: 'ORACLE_STANDALONE',
      name: 'Single Instance (Standalone)',
      shortLabel: 'Standalone',
      description: 'Instancia única de Oracle Database en servidor físico o virtual dedicado.',
      recommendedEngines: ['ORACLE'],
      nodeCountEstimate: 1,
      features: ['SGA/PGA local', 'Filesystem / ASM básico', 'Archivelog estándar'],
    },
    {
      id: 'ORACLE_RAC',
      name: 'Oracle Real Application Clusters (RAC)',
      shortLabel: 'RAC 2-4 Nodos',
      description: 'Cluster activo-activo compartido con Oracle Grid Infrastructure y almacenamiento ASM.',
      recommendedEngines: ['ORACLE'],
      nodeCountEstimate: 2,
      features: ['Cache Fusion', 'SCAN VIPs', 'Redundant Interconnect', 'CRS Resources'],
    },
    {
      id: 'ORACLE_RAC_ONE',
      name: 'Oracle RAC One Node',
      shortLabel: 'RAC One Node',
      description: 'Instancia única con tolerancia a fallos mediante failover automático y Grid Infrastructure.',
      recommendedEngines: ['ORACLE'],
      nodeCountEstimate: 2,
      features: ['Omotion Online Relocation', 'Shared SAN/ASM', 'Alta disponibilidad'],
    },
    {
      id: 'ORACLE_DATAGUARD',
      name: 'Oracle Active Data Guard (DRP)',
      shortLabel: 'Data Guard (Primaria + Standby)',
      description: 'Replicación física continua de transacciones a sitio alterno o nube.',
      recommendedEngines: ['ORACLE'],
      nodeCountEstimate: 2,
      features: ['Redo Transport SYNC/ASYNC', 'Real-Time Apply (MRP)', 'Fast-Start Failover (FSFO)'],
    },
    {
      id: 'ORACLE_EXADATA',
      name: 'Oracle Exadata Database Machine',
      shortLabel: 'Engineered Exadata',
      description: 'Plataforma de hardware optimizada con celdas de almacenamiento inteligente Smart Scan.',
      recommendedEngines: ['ORACLE'],
      nodeCountEstimate: 4,
      features: ['Smart Scan / Offloading', 'Hybrid Columnar Compression (HCC)', 'RoCE Interconnect', 'Flash Cache'],
    },
    {
      id: 'ORACLE_ODA',
      name: 'Oracle Database Appliance (ODA)',
      shortLabel: 'ODA Appliance',
      description: 'Sistema integrado y preconfigurado de computación y almacenamiento para bases de datos.',
      recommendedEngines: ['ORACLE'],
      nodeCountEstimate: 2,
      features: ['ODACLI Automation', 'Capacity-on-Demand', 'Integrated Shared Disks'],
    },
    {
      id: 'ORACLE_MULTITENANT',
      name: 'Oracle Multitenant (CDB / PDB Architecture)',
      shortLabel: 'CDB / PDBs',
      description: 'Consolidación de múltiples bases de datos pluggable (PDB) sobre una Container Database común.',
      recommendedEngines: ['ORACLE'],
      nodeCountEstimate: 1,
      features: ['Resource Manager PDB', 'Common vs Local Users', 'Clonación en caliente', 'Unplug/Plug'],
    },
  ],
  POSTGRESQL: [
    {
      id: 'PG_STANDALONE',
      name: 'PostgreSQL Standalone',
      shortLabel: 'Standalone',
      description: 'Servidor PostgreSQL individual con almacenamiento local o SAN.',
      recommendedEngines: ['POSTGRESQL'],
      nodeCountEstimate: 1,
      features: ['Buffer Pool Compartido', 'Procesos de Fondo', 'WAL Archiving'],
    },
    {
      id: 'PG_STREAMING_REP',
      name: 'PostgreSQL Streaming Replication (Hot Standby)',
      shortLabel: 'Primary + Read Replica',
      description: 'Replicación física binaria asíncrona/síncrona con slots de replicación.',
      recommendedEngines: ['POSTGRESQL'],
      nodeCountEstimate: 2,
      features: ['WAL Streaming', 'Replication Slots', 'Hot Standby Queries', 'pg_receivewal'],
    },
    {
      id: 'PG_PATRONI_HA',
      name: 'Patroni High Availability Cluster (DCS / etcd)',
      shortLabel: 'Patroni HA + etcd',
      description: 'Cluster de alta disponibilidad con failover automático orquestado por etcd/Consul.',
      recommendedEngines: ['POSTGRESQL'],
      nodeCountEstimate: 3,
      features: ['Automatic Leader Election', 'Fencing / Split-Brain Protection', 'REST API Watchdog'],
    },
    {
      id: 'PG_CITUS',
      name: 'Citus Distributed PostgreSQL',
      shortLabel: 'Citus Sharded',
      description: 'Extensión para particionamiento horizontal y procesamiento paralelo distribuido.',
      recommendedEngines: ['POSTGRESQL'],
      nodeCountEstimate: 4,
      features: ['Distributed Tables', 'Worker Nodes', 'Coordinated Query Execution'],
    },
    {
      id: 'PG_PGBOUNCER',
      name: 'PostgreSQL con PgBouncer Connection Pool',
      shortLabel: 'PgBouncer Pool',
      description: 'Capa de pooling de conexiones de alta concurrencia transaccional.',
      recommendedEngines: ['POSTGRESQL'],
      nodeCountEstimate: 2,
      features: ['Transaction Pooling', 'Session Multiplexing', 'Low Connection Overhead'],
    },
  ],
  MARIADB: [
    {
      id: 'MARIADB_STANDALONE',
      name: 'MariaDB Standalone Server',
      shortLabel: 'Standalone',
      description: 'Instancia MariaDB estándar con motores InnoDB/Aria.',
      recommendedEngines: ['MARIADB'],
      nodeCountEstimate: 1,
      features: ['InnoDB Buffer Pool', 'Binlog Row/Statement', 'Thread Pool'],
    },
    {
      id: 'MARIADB_GALERA',
      name: 'MariaDB Galera Multi-Master Cluster',
      shortLabel: 'Galera Multi-Master',
      description: 'Cluster sincrónico multi-nodo con replicación sin pérdida de datos.',
      recommendedEngines: ['MARIADB'],
      nodeCountEstimate: 3,
      features: ['Synchronous Replication', 'Active-Active Multi-Master', 'Automatic Node Join (SST/IST)'],
    },
    {
      id: 'MARIADB_MASTER_SLAVE',
      name: 'MariaDB Primary-Replica GTID Replication',
      shortLabel: 'Primary + GTID Replica',
      description: 'Replicación asíncrona basada en Global Transaction Identifiers.',
      recommendedEngines: ['MARIADB'],
      nodeCountEstimate: 2,
      features: ['GTID Positioning', 'Parallel Replication', 'Semi-Sync Replication'],
    },
  ],
  MYSQL: [
    {
      id: 'MYSQL_STANDALONE',
      name: 'MySQL Server Standalone',
      shortLabel: 'Standalone',
      description: 'Servidor MySQL Community/Enterprise individual.',
      recommendedEngines: ['MYSQL'],
      nodeCountEstimate: 1,
      features: ['InnoDB Engine', 'Redo/Undo Logs', 'Performance Schema'],
    },
    {
      id: 'MYSQL_INNODB_CLUSTER',
      name: 'MySQL InnoDB Cluster (Group Replication + Router)',
      shortLabel: 'InnoDB Cluster',
      description: 'Cluster nativo con tolerancia a fallos y enrutamiento inteligente MySQL Router.',
      recommendedEngines: ['MYSQL'],
      nodeCountEstimate: 3,
      features: ['Group Replication Paxos', 'Automatic Failover', 'MySQL Router Load Balancing'],
    },
    {
      id: 'MYSQL_REPLICA',
      name: 'MySQL Source / Replica Topology',
      shortLabel: 'Source + Replicas',
      description: 'Topología con un nodo de escritura y múltiples réplicas de sólo lectura.',
      recommendedEngines: ['MYSQL'],
      nodeCountEstimate: 3,
      features: ['Binlog GTID', 'Multithreaded Slave', 'Read Scale-Out'],
    },
  ],
  'SQL SERVER': [
    {
      id: 'MSSQL_STANDALONE',
      name: 'SQL Server Standalone Instance',
      shortLabel: 'Standalone',
      description: 'Instancia tradicional de Microsoft SQL Server en Windows o Linux.',
      recommendedEngines: ['SQL SERVER'],
      nodeCountEstimate: 1,
      features: ['Buffer Pool', 'TempDB Optimization', 'SQL Server Agent'],
    },
    {
      id: 'MSSQL_ALWAYSON',
      name: 'SQL Server Always On Availability Groups (AG)',
      shortLabel: 'AlwaysOn AG',
      description: 'Solución de alta disponibilidad y recuperación ante desastres a nivel de grupo de bases de datos.',
      recommendedEngines: ['SQL SERVER'],
      nodeCountEstimate: 3,
      features: ['AG Listener', 'Synchronous-Commit / Asynchronous', 'Readable Secondary Replicas'],
    },
    {
      id: 'MSSQL_FCI',
      name: 'SQL Server Failover Cluster Instance (FCI)',
      shortLabel: 'FCI (WSFC Shared Disk)',
      description: 'Cluster de conmutación por error a nivel de instancia completa sobre WSFC.',
      recommendedEngines: ['SQL SERVER'],
      nodeCountEstimate: 2,
      features: ['Shared Storage SAN/SMB', 'Single Virtual Network Name', 'Automatic Node Failover'],
    },
    {
      id: 'MSSQL_LOG_SHIPPING',
      name: 'SQL Server Log Shipping',
      shortLabel: 'Log Shipping DR',
      description: 'Envío periódico automatizado de copias de seguridad de registro de transacciones.',
      recommendedEngines: ['SQL SERVER'],
      nodeCountEstimate: 2,
      features: ['Backup/Copy/Restore Jobs', 'Standby Delay Offset', 'Disaster Recovery Warm Standby'],
    },
  ],
  MONGODB: [
    {
      id: 'MONGO_STANDALONE',
      name: 'MongoDB Standalone Mongod',
      shortLabel: 'Standalone',
      description: 'Proceso mongod único para desarrollo o cargas no críticas.',
      recommendedEngines: ['MONGODB'],
      nodeCountEstimate: 1,
      features: ['WiredTiger Storage', 'Journaling', 'In-memory cache'],
    },
    {
      id: 'MONGO_REPLICA_SET',
      name: 'MongoDB Replica Set (Primary - Secondary - Arbiter)',
      shortLabel: 'Replica Set 3-Nodos',
      description: 'Conjunto de réplicas con elección automática y sincronización mediante oplog.',
      recommendedEngines: ['MONGODB'],
      nodeCountEstimate: 3,
      features: ['Oplog Streaming', 'Raft-based Elections', 'Read Preferences', 'Write Concerns'],
    },
    {
      id: 'MONGO_SHARDED',
      name: 'MongoDB Sharded Cluster',
      shortLabel: 'Sharded Cluster',
      description: 'Particionado horizontal distribuido con routers mongos y servidores de configuración.',
      recommendedEngines: ['MONGODB'],
      nodeCountEstimate: 6,
      features: ['Mongos Query Routers', 'Config Database ReplicaSet', 'Shard Key Data Distribution', 'Chunk Balancer'],
    },
  ],
};

export interface ReportDefinition {
  id: string;
  category: ReportCategory;
  subType?: AhfSubType | StorageSubType;
  title: string;
  oracleName: string;
  oracleAcronym: string;
  engineEquivalents: Record<EngineType, { name: string; toolOrCommand: string; description: string }>;
  description: string;
  businessImpact: string;
  defaultFrequency: 'Por Demanda / Diagnóstico' | 'Diario' | 'Semanal' | 'Mensual' | 'Previo a Cambios / Release' | 'Post-Incidente';
  estimatedDuration: string;
  resourceImpact: 'Bajo (< 2% CPU)' | 'Medio (2-5% CPU)' | 'Programar fuera de pico (> 5% CPU)';
  supportedArchitectures: string[];
  cliCommandSample: string;
  sampleKeyMetrics: { label: string; value: string; status: 'ok' | 'warn' | 'crit' }[];
  sampleFindings: {
    id: string;
    severity: 'CRITICAL' | 'WARNING' | 'INFO' | 'PASSED';
    title: string;
    recommendation: string;
    ruleId: string;
  }[];
}

export const REPORT_TAXONOMY_TREE: ReportDefinition[] = [
  // 1. GENERAL
  {
    id: 'rep_general',
    category: 'GENERAL',
    title: 'Ficha Técnica & Arquitectura General',
    oracleName: 'Oracle Global Instance & OPatch Baseline Report',
    oracleAcronym: 'GENERAL',
    engineEquivalents: {
      ORACLE: {
        name: 'Reporte General de Instancia, CDB/PDB y OPatch',
        toolOrCommand: 'SELECT * FROM v$instance, v$database; opatch lsinventory',
        description: 'Detalle de uptime, versión, release update, memoria SGA/PGA, arquitectura CDB/PDB y SO.',
      },
      POSTGRESQL: {
        name: 'PostgreSQL Cluster Summary & Settings Baseline',
        toolOrCommand: 'pg_controldata, SELECT version(), pg_settings',
        description: 'Resumen de versión, extensiones activas, configuración GUC y tamaño de clusters.',
      },
      MARIADB: {
        name: 'MariaDB Global Engine & Server Status',
        toolOrCommand: 'SHOW GLOBAL STATUS, SHOW GLOBAL VARIABLES',
        description: 'Configuración general de memoria, motores de almacenamiento Aria/InnoDB y sockets.',
      },
      MYSQL: {
        name: 'MySQL Server Specification & Variables Baseline',
        toolOrCommand: 'mysqladmin variables, SELECT @@version',
        description: 'Variables globales, asignación de buffer pool e inventario de plugins.',
      },
      'SQL SERVER': {
        name: 'Microsoft SQL Server Instance & Configuration Baseline',
        toolOrCommand: "SELECT @@VERSION, SERVERPROPERTY('Edition'), sp_configure",
        description: 'Edición, Service Pack/CU, Max Server Memory, collation y servicios activos.',
      },
      MONGODB: {
        name: 'MongoDB Server Status & Topology Map',
        toolOrCommand: 'db.serverStatus(), rs.status()',
        description: 'Versión binaria, topología de nodos, configuración de WiredTiger y puertos.',
      },
    },
    description: 'Diagnóstico integral de la configuración base del servidor, sistema operativo, parámetros del motor y arquitectura desplegada.',
    businessImpact: 'Asegura visibilidad total sobre la infraestructura, licenciamiento y trazabilidad de versiones instaladas.',
    defaultFrequency: 'Mensual',
    estimatedDuration: '15 - 30 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'ORACLE_DATAGUARD', 'ORACLE_EXADATA', 'PG_STANDALONE', 'PG_PATRONI_HA', 'MYSQL_INNODB_CLUSTER', 'MSSQL_ALWAYSON', 'MONGO_REPLICA_SET'],
    cliCommandSample: 'jrem-cli report generate --type=GENERAL --host=10.100.8.93 --format=pdf',
    sampleKeyMetrics: [
      { label: 'Uptime', value: '142 días, 06:12:44', status: 'ok' },
      { label: 'Memoria Asignada', value: '64.0 GB (SGA 48GB / PGA 16GB)', status: 'ok' },
      { label: 'Versión / Release', value: '19.23.0.0.0 (RU Abril 2026)', status: 'ok' },
      { label: 'Arquitectura', value: 'Multitenant (1 CDB, 6 PDBs)', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-GEN-01',
        severity: 'PASSED',
        title: 'Versión de Release Update Homologada',
        recommendation: 'El motor cuenta con el Release Update vigente conforme a la matriz corporativa.',
        ruleId: 'SEC-VER-19.23',
      },
      {
        id: 'F-GEN-02',
        severity: 'INFO',
        title: '6 Bases de Datos Conectables (PDB) Operativas',
        recommendation: 'Verificar cuotas de memoria PGA por PDB mediante Resource Manager.',
        ruleId: 'ARCH-PDB-MGR',
      },
    ],
  },

  // 2. MANTENIMIENTO
  {
    id: 'rep_mantenimiento',
    category: 'MANTENIMIENTO',
    title: 'Reporte de Tareas de Mantenimiento & Ventana de Servicio',
    oracleName: 'Oracle Auto Maintenance Tasks & Optimizer Stats Runbook',
    oracleAcronym: 'MANTENIMIENTO',
    engineEquivalents: {
      ORACLE: {
        name: 'Ventana de Mantenimiento y Estadísticas del Optimizador',
        toolOrCommand: 'DBMS_STATS.GATHER_DATABASE_STATS, DBA_AUTOTASK_CLIENT',
        description: 'Estado de recolección de estadísticas, Space Advisor y SQL Tuning Advisor automático.',
      },
      POSTGRESQL: {
        name: 'PostgreSQL Vacuum, Bloat & Reindex Maintenance Report',
        toolOrCommand: 'pg_stat_user_tables, pg_repack, VACUUM (VERBOSE, ANALYZE)',
        description: 'Métricas de dead tuples, ejecución de autovacuum, índice bloat y análisis de tablas.',
      },
      MARIADB: {
        name: 'MariaDB Table Defrag & Binary Log Purge',
        toolOrCommand: 'OPTIMIZE TABLE, PURGE BINARY LOGS TO',
        description: 'Mantenimiento de fragmentación de tablas InnoDB y rotación de binary logs.',
      },
      MYSQL: {
        name: 'MySQL Maintenance & Table Optimization Runbook',
        toolOrCommand: 'mysqlcheck --optimize, ANALYZE TABLE',
        description: 'Inspección de integridad de tablas, estadísticas de índices y optimización de espacio.',
      },
      'SQL SERVER': {
        name: 'SQL Server Maintenance Plan & Index Defrag Report',
        toolOrCommand: 'DBCC CHECKDB, sys.dm_db_index_physical_stats, Ola Hallengren Maintenance',
        description: 'Comprobación de consistencia de base de datos, reorganización y reconstrucción de índices.',
      },
      MONGODB: {
        name: 'MongoDB Collection Compaction & Index Validation',
        toolOrCommand: 'db.runCommand({ compact: "collection" }), db.collection.validate()',
        description: 'Compactación de almacenamiento WiredTiger, reindexación y chequeo BSON.',
      },
    },
    description: 'Auditoría y ejecución de rutinas preventivas: estadísticas de costo, defragmentación, purga de logs y verificación de integridad.',
    businessImpact: 'Previene regresión en planes de ejecución y degrado del almacenamiento físico.',
    defaultFrequency: 'Semanal',
    estimatedDuration: '1 - 2 minutos',
    resourceImpact: 'Medio (2-5% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'PG_STANDALONE', 'PG_PATRONI_HA', 'MYSQL_INNODB_CLUSTER', 'MSSQL_ALWAYSON'],
    cliCommandSample: 'jrem-cli report generate --type=MANTENIMIENTO --db=P_BIPDB --include-stats',
    sampleKeyMetrics: [
      { label: 'Tablas con Stats Obsoletas', value: '4 tablas (0.2%)', status: 'ok' },
      { label: 'Última Ventana Ejecutada', value: 'Hoy 02:00 AM (Exitosa)', status: 'ok' },
      { label: 'Índices Fragmentados (>30%)', value: '2 índices candidatos', status: 'warn' },
      { label: 'Purga de Trace & Audit', value: 'Liberados 8.4 GB', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-MNT-01',
        severity: 'WARNING',
        title: '2 Índices con fragmentación superior al 35%',
        recommendation: 'Ejecutar ALTER INDEX ... REBUILD ONLINE en la ventana de mantenimiento del fin de semana.',
        ruleId: 'IDX-FRAG-30',
      },
      {
        id: 'F-MNT-02',
        severity: 'PASSED',
        title: 'Estadísticas del diccionario y catálogo al día',
        recommendation: 'GATHER_DICTIONARY_STATS ejecutado en los últimos 7 días.',
        ruleId: 'STATS-DICT-OK',
      },
    ],
  },

  // 3. INCIDENT
  {
    id: 'rep_incident',
    category: 'INCIDENT',
    title: 'Reporte Forense de Incidentes & Fallas (Incident Package)',
    oracleName: 'Oracle Incident Packaging Service (IPS) & ADRCI Incident Analyzer',
    oracleAcronym: 'INCIDENT',
    engineEquivalents: {
      ORACLE: {
        name: 'Paquete de Incidencias ADRCI & ORA-Errors Dump',
        toolOrCommand: 'adrci> show incident; ips create package incident <id>',
        description: 'Extracción forense de errores ORA-00600, ORA-07445, ORA-04031, call stacks y core dumps.',
      },
      POSTGRESQL: {
        name: 'PostgreSQL Fatal/Panic Logs & Crash Dump Diagnostic',
        toolOrCommand: 'pg_log parser, core_pattern gdb analysis, pg_stat_activity blocking',
        description: 'Análisis de errores FATAL/PANIC, deadlocks en cola y dumps de memoria post-mortem.',
      },
      MARIADB: {
        name: 'MariaDB Crash Recovery & Deadlock Incident Log',
        toolOrCommand: 'SHOW ENGINE INNODB STATUS, mariadb-admin debug',
        description: 'Captura de deadlocks transaccionales, assertions y causas de reinicio imprevisto.',
      },
      MYSQL: {
        name: 'MySQL Server Error Log & Core Dump Packaging',
        toolOrCommand: 'SHOW ENGINE INNODB MUTEX, perror, mysql-utilities dump',
        description: 'Trazabilidad de anomalías de motor InnoDB, bloqueos de hilos y errores críticos.',
      },
      'SQL SERVER': {
        name: 'SQL Server Severity 17-25 Incident & Minidump Diagnostic',
        toolOrCommand: 'xp_readerrorlog, sys.dm_server_ring_buffers, SQLDIAG mini-dump',
        description: 'Volcado de excepciones de alta severidad, dump de memoria de scheduler y corrupciones.',
      },
      MONGODB: {
        name: 'MongoDB Crash & StepDown Incident Diagnostic',
        toolOrCommand: 'db.adminCommand({ getLog: "global" }), mongod crash-stack analyzer',
        description: 'Trazabilidad de fallas de memoria WiredTiger, step-downs no planeados y reelecciones.',
      },
    },
    description: 'Generación de paquete forense automatizado ante contingencias, caídas de servicio, deadlocks o errores internos de motor.',
    businessImpact: 'Acelera el tiempo medio de resolución (MTTR) y facilita escalamiento a soporte Tier 3 o fabricante.',
    defaultFrequency: 'Post-Incidente',
    estimatedDuration: '45 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'ORACLE_EXADATA', 'PG_PATRONI_HA', 'MSSQL_ALWAYSON'],
    cliCommandSample: 'jrem-cli report incident --incident-id=INC-2026-0919 --collect-traces',
    sampleKeyMetrics: [
      { label: 'Eventos Críticos Últimas 24h', value: '0 Eventos Fatal', status: 'ok' },
      { label: 'Deadlocks Detectados', value: '1 Resuelto Automático', status: 'warn' },
      { label: 'Archivos Trace Empaquetados', value: '3 archivos (4.2 MB)', status: 'ok' },
      { label: 'Estado de ADR', value: 'Saludable (0 corrupción)', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-INC-01',
        severity: 'WARNING',
        title: 'Deadlock transaccional en tabla FACTURAS_DETALLE',
        recommendation: 'El motor resolvió el deadlock cancelando la transacción menor. Se recomienda ordenar los UPDATEs por PK.',
        ruleId: 'ORA-00060',
      },
    ],
  },

  // 4. ASSESSMENT
  {
    id: 'rep_assessment',
    category: 'ASSESSMENT',
    title: 'Evaluación Integral de Madurez & Arquitectura (Assessment)',
    oracleName: 'Oracle Architecture, Sizing & HA Maturity Assessment',
    oracleAcronym: 'ASSESSMENT',
    engineEquivalents: {
      ORACLE: {
        name: 'Evaluación Integral de Arquitectura, HA y Mejores Prácticas Oracle',
        toolOrCommand: 'JREM Assessment Engine v4.0 (38 Reglas de Arquitectura)',
        description: 'Scorecard de resiliencia, RPO/RTO, gobernanza, balanceo RAC y estrategia de contingencia.',
      },
      POSTGRESQL: {
        name: 'PostgreSQL Enterprise Maturity & Resiliency Assessment',
        toolOrCommand: 'JREM PG Assessment Analyzer (WAL, Patroni, Memory Tuning)',
        description: 'Evaluación de capacidad de crecimiento, configuración de conexión, WAL e índices.',
      },
      MARIADB: {
        name: 'MariaDB Scalability & Cluster Assessment',
        toolOrCommand: 'JREM MariaDB Maturity Engine',
        description: 'Auditoría de cluster Galera, motores de storage y políticas de concurrencia.',
      },
      MYSQL: {
        name: 'MySQL Enterprise High-Availability Assessment',
        toolOrCommand: 'JREM MySQL HA & Topology Assessment',
        description: 'Evaluación de topología, consistencia GTID y estrategia de respaldos.',
      },
      'SQL SERVER': {
        name: 'SQL Server Best Practice Analyzer & Workload Assessment',
        toolOrCommand: 'Microsoft SQL Vulnerability & Best Practice API',
        description: 'Calificación de adherencia a estándares Microsoft, virtualización y memoria.',
      },
      MONGODB: {
        name: 'MongoDB Production Readiness & Security Assessment',
        toolOrCommand: 'MongoDB Production Notes Checklist Analyzer',
        description: 'Validación de checklist de producción, balanceo de chunks y límites de kernel Linux.',
      },
    },
    description: 'Diagnóstico holístico de madurez operativa, arquitectura de alta disponibilidad, seguridad y resiliencia.',
    businessImpact: 'Proporciona a la dirección un mapa de ruta técnico para mitigar riesgos operacionales y asegurar SLA 99.99%.',
    defaultFrequency: 'Mensual',
    estimatedDuration: '40 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'ORACLE_DATAGUARD', 'ORACLE_EXADATA', 'PG_PATRONI_HA', 'MSSQL_ALWAYSON', 'MONGO_REPLICA_SET'],
    cliCommandSample: 'jrem-cli assessment run --target=10.100.8.93 --export=pdf',
    sampleKeyMetrics: [
      { label: 'Score General de Madurez', value: '94 / 100 (Excelente)', status: 'ok' },
      { label: 'Resiliencia HA (RAC + DG)', value: '100% Conforme', status: 'ok' },
      { label: 'Estrategia de Backup (RMAN)', value: 'Cumple RPO 15m / RTO 2h', status: 'ok' },
      { label: 'Seguridad y Parches', value: '90% (1 recomendación)', status: 'warn' },
    ],
    sampleFindings: [
      {
        id: 'F-ASM-01',
        severity: 'PASSED',
        title: 'Arquitectura RAC 2-Nodos con balanceo SCAN óptimo',
        recommendation: 'La distribución de sesiones entre nodos 1 y 2 mantiene una desviación estándar < 4%.',
        ruleId: 'RAC-BAL-01',
      },
      {
        id: 'F-ASM-02',
        severity: 'WARNING',
        title: 'Validación periódica de RESTORE RMAN requiere automatización mensual',
        recommendation: 'Programar RESTORE VALIDATE DATABASE automatizado en entorno de pruebas.',
        ruleId: 'RMAN-VAL-AUTO',
      },
    ],
  },

  // 5. HEALTHCHECK
  {
    id: 'rep_healthcheck',
    category: 'HEALTHCHECK',
    title: 'Reporte de Salud Operativa & Semáforo de Riesgo (HealthCheck)',
    oracleName: 'Oracle Daily HealthCheck & Critical Indicators Scorecard',
    oracleAcronym: 'HEALTHCHECK',
    engineEquivalents: {
      ORACLE: {
        name: 'Reporte de Salud Diaria de Instancia y Objetos Inválidos',
        toolOrCommand: 'JREM HealthCheck Engine + DBA_OBJECTS + V$SYSTEM_EVENT',
        description: 'Salud de tablespaces, objetos inválidos, sesiones bloqueadas, eventos de espera y jobs RMAN.',
      },
      POSTGRESQL: {
        name: 'PostgreSQL Daily Health & Connection Saturation Scorecard',
        toolOrCommand: 'pgmetrics + pg_stat_database + xid_wraparound_check',
        description: 'Monitoreo de hit-ratio de cache, saturación de max_connections y edad de transacciones.',
      },
      MARIADB: {
        name: 'MariaDB Health Diagnostic & Replication Sync Status',
        toolOrCommand: 'pt-heartbeat, SHOW SLAVE STATUS, check_mariadb_health',
        description: 'Lag de replicación, contención de threads y salud de storage engines.',
      },
      MYSQL: {
        name: 'MySQL Health & Performance Scorecard',
        toolOrCommand: 'pt-summary, mysql-stress-check, SHOW PROCESSLIST',
        description: 'Estado de hilos de replicación, bloqueos de metadata (MDL) y buffer pool hit ratio.',
      },
      'SQL SERVER': {
        name: 'SQL Server Health & TempDB Contention Check',
        toolOrCommand: 'sp_Blitz, sys.dm_os_wait_stats, DBCC SQLPERF(LOGSPACE)',
        description: 'Detección de esperas PAGEIOLATCH, saturación de TempDB y espacio de log de transacciones.',
      },
      MONGODB: {
        name: 'MongoDB Health Diagnostic & Oplog Window Status',
        toolOrCommand: 'rs.printReplicationInfo(), db.serverStatus().mem',
        description: 'Ventana horaria de Oplog, fragmentación de memoria y conteo de conexiones abiertas.',
      },
    },
    description: 'Diagnóstico diario preventivo de salud del motor: recursos de CPU/RAM, cuellos de botella de I/O, objetos dañados y disponibilidad.',
    businessImpact: 'Detección temprana de anomalías antes de que afecten la experiencia del usuario final.',
    defaultFrequency: 'Diario',
    estimatedDuration: '20 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'PG_STANDALONE', 'MYSQL_INNODB_CLUSTER', 'MSSQL_ALWAYSON', 'MONGO_REPLICA_SET'],
    cliCommandSample: 'jrem-cli healthcheck --host=10.100.8.93 --notify=slack',
    sampleKeyMetrics: [
      { label: 'JREM Health Score', value: '98 / 100', status: 'ok' },
      { label: 'Objetos Inválidos', value: '0 objetos', status: 'ok' },
      { label: 'Índices Unusable', value: '0 índices', status: 'ok' },
      { label: 'Hit Ratio de Buffer Cache', value: '99.4%', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-HLT-01',
        severity: 'PASSED',
        title: 'Cero objetos inválidos en esquemas productivos',
        recommendation: 'No se requiere recompilación manual utlrp.sql.',
        ruleId: 'OBJ-INV-0',
      },
      {
        id: 'F-HLT-02',
        severity: 'PASSED',
        title: 'Buffer Cache Hit Ratio superior al 99%',
        recommendation: 'El dimensionamiento de la SGA (48GB) satisface la demanda del working set.',
        ruleId: 'SGA-HIT-99',
      },
    ],
  },

  // 6. PERFORMANCE
  {
    id: 'rep_performance',
    category: 'PERFORMANCE',
    title: 'Reporte Avanzado de Rendimiento (AWR / ASH / ADDM)',
    oracleName: 'Oracle Performance Hub Report (AWR / ASH / ADDM / SQL Monitor)',
    oracleAcronym: 'PERFORMANCE',
    engineEquivalents: {
      ORACLE: {
        name: 'Reporte AWR (Automatic Workload Repository) & ADDM Advisor',
        toolOrCommand: 'DBMS_WORKLOAD_REPOSITORY.AWR_REPORT_HTML, DBMS_ADVISOR.QUICK_TUNE',
        description: 'Top SQL por CPU/I/O, eventos de espera, desglose de DB Time, SGA/PGA y comparativa de periodos.',
      },
      POSTGRESQL: {
        name: 'pg_stat_statements Workload & pgBadger Query Profiler',
        toolOrCommand: 'pg_stat_statements_reset(), pgBadger log analyzer, EXPLAIN (BUFFERS, ANALYZE)',
        description: 'Consultas con mayor consumo de tiempo, buffers leídos/sucios y análisis de esperas lock.',
      },
      MARIADB: {
        name: 'MariaDB Performance Schema & Slow Query Digest',
        toolOrCommand: 'pt-query-digest /var/log/mariadb/slow.log, sys.schema_table_statistics',
        description: 'Histograma de tiempos de respuesta, tablas con mayor I/O y bloqueo de hilos.',
      },
      MYSQL: {
        name: 'MySQL Sys Schema & Query Performance Profile',
        toolOrCommand: 'sys.statement_analysis, pt-query-digest, Performance Schema',
        description: 'Top statements por 95th percentile latency, queries sin índices y contención de mutex.',
      },
      'SQL SERVER': {
        name: 'SQL Server Query Store & Wait Statistics Deep Dive',
        toolOrCommand: 'sys.query_store_runtime_stats, sp_BlitzFirst, sys.dm_os_wait_stats',
        description: 'Consultas con planes regresionados, esperas predominantes (CXPACKET, ASYNC_NETWORK_IO) y CPU.',
      },
      MONGODB: {
        name: 'MongoDB Database Profiler & Slow Operations Heatmap',
        toolOrCommand: 'db.setProfilingLevel(1, 100), db.system.profile.find().sort({ millis: -1 })',
        description: 'Operaciones COLLSCAN de alto costo, contención en locks de colección y latencia de escritura.',
      },
    },
    description: 'Análisis exhaustivo del consumo de DB Time, esperas críticas en disco y red, profiling de sentencias SQL y planes de ejecución.',
    businessImpact: 'Identifica la causa raíz de lentitud en aplicaciones y previene cuellos de botella transaccionales.',
    defaultFrequency: 'Semanal',
    estimatedDuration: '30 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'ORACLE_EXADATA', 'PG_STANDALONE', 'MSSQL_ALWAYSON'],
    cliCommandSample: 'jrem-cli report awr --begin-snap=4120 --end-snap=4124 --db=P_BIPDB',
    sampleKeyMetrics: [
      { label: 'DB Time vs Elapsed Time', value: '1.42 (Carga Saludable)', status: 'ok' },
      { label: 'Top Wait Event', value: 'db file sequential read (14%)', status: 'ok' },
      { label: 'Top SQL Consumo CPU', value: 'sql_id: 8f92amk (7.8%)', status: 'ok' },
      { label: 'Ejecuciones / Segundo', value: '1,420 exec/s', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-PRF-01',
        severity: 'INFO',
        title: 'SQL 8f92amk: Consulta con 120,000 ejecuciones/hora',
        recommendation: 'Implementar bind variables o cache de resultados en capa aplicativa para reducir parseos.',
        ruleId: 'SQL-FREQ-PARSE',
      },
    ],
  },

  // 7. UPGRADE
  {
    id: 'rep_upgrade',
    category: 'UPGRADE',
    title: 'Reporte de Compatibilidad & Readiness para Actualización (Upgrade)',
    oracleName: 'Oracle Pre-Upgrade Information Tool (preupgrade.jar / dbupgdiag.sql)',
    oracleAcronym: 'UPGRADE',
    engineEquivalents: {
      ORACLE: {
        name: 'Pre-Upgrade Information Tool & AutoUpgrade Runbook Check',
        toolOrCommand: 'java -jar preupgrade.jar FILE TEXT; autoupgrade.jar -config cfg.cfg -mode analyze',
        description: 'Chequeo de parámetros obsoletos, componentes requeridos, espacio en SYSTEM/SYSAUX y timezone.',
      },
      POSTGRESQL: {
        name: 'PostgreSQL pg_upgrade Compatibility & Deprecation Matrix',
        toolOrCommand: 'pg_upgrade --check -b /usr/pgsql-15/bin -B /usr/pgsql-16/bin ...',
        description: 'Verificación binaria en seco de compatibilidad de extensiones, tipos de datos y OIDs.',
      },
      MARIADB: {
        name: 'MariaDB Major Version Upgrade Checker',
        toolOrCommand: 'mariadb-check --check-upgrade --all-databases',
        description: 'Validación de tipos de columnas, palabras reservadas y motores de storage heredados.',
      },
      MYSQL: {
        name: 'MySQL Shell Upgrade Checker Utility (util.checkForServerUpgrade)',
        toolOrCommand: 'util.checkForServerUpgrade("root@10.100.8.93:3306")',
        description: 'Inspección de 5.7/8.0 a 8.4/9.0: palabras reservadas, tipos geométricos y autenticación.',
      },
      'SQL SERVER': {
        name: 'Data Migration Assistant (DMA) & SQL Upgrade Advisor',
        toolOrCommand: 'DMA.exe /Action=Assessment /SourcePlatform=SqlServer',
        description: 'Detección de sintaxis T-SQL deprecada, cambios de compatibility level y breaking changes.',
      },
      MONGODB: {
        name: 'MongoDB Feature Compatibility Version (FCV) Upgrade Check',
        toolOrCommand: 'db.adminCommand({ getParameter: 1, featureCompatibilityVersion: 1 })',
        description: 'Validación de versión de compatibilidad de características y deprecación de operadores.',
      },
    },
    description: 'Análisis de pre-factibilidad y matriz de riesgos previo a la actualización de versión mayor o aplicación de Release Updates.',
    businessImpact: 'Minimiza la ventana de indisponibilidad y elimina riesgos de incompatibilidad en entornos productivos.',
    defaultFrequency: 'Previo a Cambios / Release',
    estimatedDuration: '45 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'PG_STANDALONE', 'MYSQL_INNODB_CLUSTER', 'MSSQL_ALWAYSON'],
    cliCommandSample: 'jrem-cli upgrade check --target-version=19.23 --source=19.18 --db=P_BIPDB',
    sampleKeyMetrics: [
      { label: 'Readiness para Upgrade', value: '100% READY', status: 'ok' },
      { label: 'Espacio Adicional en SYSTEM', value: 'Requiere 1.2 GB (Disponible: 8.4 GB)', status: 'ok' },
      { label: 'Timezone Version', value: 'DST v32 (Compatible)', status: 'ok' },
      { label: 'Parámetros Obsoletos', value: '0 Parámetros Bloqueantes', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-UPG-01',
        severity: 'PASSED',
        title: 'SYSTEM y SYSAUX cuentan con espacio suficiente para parches',
        recommendation: 'Margen de holgura > 5 GB en tablespaces de sistema.',
        ruleId: 'UPG-SPACE-OK',
      },
    ],
  },

  // 8. AUDITORIA
  {
    id: 'rep_auditoria',
    category: 'AUDITORIA',
    title: 'Reporte de Auditoría de Accesos, Privilegios & Cumplimiento',
    oracleName: 'Oracle Unified Auditing & Privileged User Access Report',
    oracleAcronym: 'AUDITORIA',
    engineEquivalents: {
      ORACLE: {
        name: 'Reporte de Unified Audit, Accesos SYSDBA y Políticas de Contraseña',
        toolOrCommand: 'SELECT * FROM UNIFIED_AUDIT_TRAIL, DBA_SYS_PRIVS, DBA_PROFILES',
        description: 'Bitácora de conexiones privilegiadas, comandos DDL sensitivos, intentos fallidos y roles DBA.',
      },
      POSTGRESQL: {
        name: 'pgAudit Compliance & Superuser Role Access Log',
        toolOrCommand: 'SELECT * FROM pg_audit_log, pg_roles WHERE rolsuper = true',
        description: 'Trazabilidad de ejecuciones por superusuarios, auditoría de lecturas en tablas de nómina/PII.',
      },
      MARIADB: {
        name: 'MariaDB Audit Plugin & User Grants Inspection',
        toolOrCommand: 'SELECT * FROM mysql.audit_log, information_schema.user_privileges',
        description: 'Registros de login, comandos DDL ejecutados y usuarios con privilegios globales ALL PRIVILEGES.',
      },
      MYSQL: {
        name: 'MySQL Enterprise Audit & Privilege Matrix',
        toolOrCommand: 'SELECT * FROM mysql.general_log, mysql.user WHERE Super_priv="Y"',
        description: 'Auditoría de conexiones, cambios en esquemas de seguridad y rotación de contraseñas.',
      },
      'SQL SERVER': {
        name: 'SQL Server Audit Specification & Privileged Access Log',
        toolOrCommand: 'sys.fn_get_audit_file, sys.server_principals WHERE is_disabled = 0',
        description: 'Auditoría de eventos de servidor C2/Common Criteria, cambios de roles sysadmin y fallos de login.',
      },
      MONGODB: {
        name: 'MongoDB Enterprise Audit Log & RBAC Privileges Matrix',
        toolOrCommand: 'db.getUsers({ showPrivileges: true }), auditLog extraction',
        description: 'Bitácora de accesos autenticados, roles custom y acciones sobre colecciones restringidas.',
      },
    },
    description: 'Inspección de cumplimiento regulatorio (SOX, PCI-DSS, ISO 27001), cuentas privilegiadas, políticas de contraseñas y accesos no autorizados.',
    businessImpact: 'Cumplimiento normativo y detección temprana de anomalías de seguridad o fugas de información.',
    defaultFrequency: 'Mensual',
    estimatedDuration: '25 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'PG_STANDALONE', 'MYSQL_INNODB_CLUSTER', 'MSSQL_ALWAYSON', 'MONGO_REPLICA_SET'],
    cliCommandSample: 'jrem-cli audit generate --standard=SOX --days=30 --export=pdf',
    sampleKeyMetrics: [
      { label: 'Usuarios con Rol DBA/Superuser', value: '4 usuarios autorizados', status: 'ok' },
      { label: 'Intentos Fallidos de Conexión', value: '12 intentos (Bloqueados)', status: 'ok' },
      { label: 'Unified Auditing', value: 'ENABLED (Pure Mode)', status: 'ok' },
      { label: 'Cuentas con Password por Defecto', value: '0 detectadas', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-AUD-01',
        severity: 'PASSED',
        title: 'Unified Auditing configurado en modo puro (Pure Mode)',
        recommendation: 'Registros centralizados en SYSAUX con política de retención a 90 días.',
        ruleId: 'SEC-UNIF-AUD',
      },
    ],
  },

  // 9. DBSAT
  {
    id: 'rep_dbsat',
    category: 'DBSAT',
    title: 'Reporte de Seguridad DBSAT (Database Security Assessment Tool)',
    oracleName: 'Oracle Database Security Assessment Tool (DBSAT 3.1+)',
    oracleAcronym: 'DBSAT',
    engineEquivalents: {
      ORACLE: {
        name: 'Oracle DBSAT (Collector, Reporter, Extract, Discoverer)',
        toolOrCommand: 'dbsat collect <db>; dbsat report <db>_collect.json',
        description: 'Evaluación exhaustiva de 250+ reglas de seguridad, cifrado TDE, privilegios y datos sensibles.',
      },
      POSTGRESQL: {
        name: 'CIS PostgreSQL Benchmark Scanner & Security Hardening Report',
        toolOrCommand: 'cis-cat-pg / pg_audit_security_scanner',
        description: 'Escaneo de conformidad CIS Benchmark PostgreSQL, cifrado SSL, permisos de archivos en PGDATA.',
      },
      MARIADB: {
        name: 'MariaDB Security Benchmark & Hardening Audit',
        toolOrCommand: 'mariadb-secure-installation check, CIS MariaDB Benchmark',
        description: 'Auditoría de parámetros de seguridad, permisos de red y plugins de autenticación ed25519.',
      },
      MYSQL: {
        name: 'MySQL CIS Security Benchmark & Vulnerability Scanner',
        toolOrCommand: 'mysql-cis-scanner, pt-show-grants',
        description: 'Revisión automatizada de 150 controles de seguridad CIS Benchmark MySQL.',
      },
      'SQL SERVER': {
        name: 'SQL Server Vulnerability Assessment & CIS Hardening Report',
        toolOrCommand: 'Invoke-SqlVulnerabilityAssessment, Defender for SQL',
        description: 'Escaneo de vulnerabilidades nativo, superficie de ataque y protección de datos sensibles.',
      },
      MONGODB: {
        name: 'MongoDB Security Checklist & CIS Benchmark Scanner',
        toolOrCommand: 'mongo-cis-scanner, db.runCommand({ connectionStatus: 1 })',
        description: 'Auditoría de cifrado en tránsito TLS 1.3, autenticación SCRAM-SHA-256 y roles least-privilege.',
      },
    },
    description: 'Diagnóstico profundo de seguridad técnica, configuración de base de datos, privilegios excesivos, cifrado y descubrimiento de datos sensibles.',
    businessImpact: 'Blindaje contra amenazas internas/externas y alineación con estándares internacionales CIS y GDPR.',
    defaultFrequency: 'Mensual',
    estimatedDuration: '1 - 2 minutos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'ORACLE_EXADATA', 'PG_STANDALONE', 'MSSQL_ALWAYSON'],
    cliCommandSample: 'dbsat collect dba_user@P_BIPDB && dbsat report -a P_BIPDB_collect',
    sampleKeyMetrics: [
      { label: 'DBSAT Security Score', value: '88% (Riesgo Bajo)', status: 'ok' },
      { label: 'Hallazgos High Risk', value: '0 Críticos', status: 'ok' },
      { label: 'Hallazgos Medium Risk', value: '2 Hallazgos', status: 'warn' },
      { label: 'Cifrado TDE Tablespaces', value: '100% Cifrado (AES-256)', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-SAT-01',
        severity: 'WARNING',
        title: 'Parámetro REMOTE_OS_AUTHENT activado en FALSE pero requiere verificación en listener',
        recommendation: 'Asegurar que sec_case_sensitive_logon esté en TRUE y REMOTE_OS_AUTHENT=FALSE.',
        ruleId: 'DBSAT-SEC-04',
      },
    ],
  },

  // 10. RDA
  {
    id: 'rep_rda',
    category: 'RDA',
    title: 'Reporte RDA (Remote Diagnostic Agent & System Diagnostic Bundle)',
    oracleName: 'Oracle Remote Diagnostic Agent (RDA 20.x)',
    oracleAcronym: 'RDA',
    engineEquivalents: {
      ORACLE: {
        name: 'Oracle Remote Diagnostic Agent (RDA) Complete Collection',
        toolOrCommand: 'rda.pl -v -p DB19c',
        description: 'Recolección masiva de configuración de hardware, red, SO, kernel, RDBMS, ASM y logs para My Oracle Support.',
      },
      POSTGRESQL: {
        name: 'pg_gather / SOSReport PostgreSQL Diagnostic Archive',
        toolOrCommand: 'python3 pg_gather.py -f out.html; sosreport --only=postgresql',
        description: 'Colección de metadatos del cluster, memoria del kernel, sysctl y tablas estadísticas.',
      },
      MARIADB: {
        name: 'MariaDB Diagnostic Support Bundle (pt-summary / mariadb-report)',
        toolOrCommand: 'pt-summary > pt-summary.txt; pt-mysql-summary',
        description: 'Paquete de soporte de sistema operativo, variables globales, buffers y latencia.',
      },
      MYSQL: {
        name: 'MySQL Diagnostic Collector & SOSReport Package',
        toolOrCommand: 'pt-stalk --iterations=1 --collect; sosreport --only=mysql',
        description: 'Captura periódica de diagnósticos de I/O, locks, buffers y configuración de red.',
      },
      'SQL SERVER': {
        name: 'Microsoft PSSDIAG / SQL Assessment API Diagnostic Bundle',
        toolOrCommand: 'PSSDIAG.exe /E /C SQL2022_Config.xml',
        description: 'Herramienta oficial de Microsoft para recolección de trazas, contadores PerfMon y DMV snapshots.',
      },
      MONGODB: {
        name: 'MongoDB Ops Manager Diagnostic Collector & FTDC Archive',
        toolOrCommand: 'diagnostic.data extraction (FTDC), mongodump --repair',
        description: 'Paquete de telemetría continua Full-Time Diagnostic Capture de MongoDB.',
      },
    },
    description: 'Paquete completo de diagnóstico profundo que recolecta parámetros del kernel, hardware, red, configuración de motor y binarios para soporte técnico de nivel 3.',
    businessImpact: 'Suministra la evidencia exacta requerida para apertura de tickets con fabricantes y auditorías de infraestructura.',
    defaultFrequency: 'Por Demanda / Diagnóstico',
    estimatedDuration: '2 - 3 minutos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'ORACLE_EXADATA', 'PG_PATRONI_HA', 'MSSQL_ALWAYSON'],
    cliCommandSample: 'rda.pl -v -p DB19c -e "DB,RMAN,RAC,OS"',
    sampleKeyMetrics: [
      { label: 'Módulos RDA Ejecutados', value: '18 módulos (OS, DB, NET, ASM)', status: 'ok' },
      { label: 'Tamaño del Paquete Diagnostic', value: '14.8 MB (Comprimido ZIP)', status: 'ok' },
      { label: 'Compatibilidad Kernel / OS', value: 'RHEL 8.8 / Kernel 4.18 (Validado)', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-RDA-01',
        severity: 'PASSED',
        title: 'Parámetros de kernel Linux (sem, shmmax, hugepages) conformes',
        recommendation: 'HugePages configuradas en 24,576 páginas (48GB) cubriendo el 100% de la SGA.',
        ruleId: 'OS-HUGEPAGE-OK',
      },
    ],
  },

  // 11. AHF (Oracle Autonomous Health Framework)
  {
    id: 'rep_ahf',
    category: 'AHF',
    title: 'Oracle Autonomous Health Framework (AHF Suite Completa)',
    oracleName: 'Oracle Autonomous Health Framework (AHF)',
    oracleAcronym: 'AHF',
    engineEquivalents: {
      ORACLE: {
        name: 'Oracle Autonomous Health Framework (AHF)',
        toolOrCommand: 'ahfctl status; tfactl run orachk',
        description: 'Suite integral de IA y automatización para diagnósticos proactivos, análisis de logs y mitigación de riesgos.',
      },
      POSTGRESQL: {
        name: 'PostgreSQL Autonomous Diagnostics & Log Intelligence Suite',
        toolOrCommand: 'pg_gather + pgBadger + pg_auto_failover health',
        description: 'Suite combinada de auditoría proactiva, análisis de bitácoras y salud del cluster.',
      },
      MARIADB: {
        name: 'MariaDB Autonomous Diagnostic & Risk Intelligence',
        toolOrCommand: 'Percona PMM Advisor + pt-stalk automated analysis',
        description: 'Asesor inteligente de riesgos y detector de anomalías transaccionales.',
      },
      MYSQL: {
        name: 'MySQL Proactive Health & Automated Diagnostics Suite',
        toolOrCommand: 'Percona Toolkit Health & Error Analysis Suite',
        description: 'Monitoreo proactivo con reglas de mejores prácticas de la comunidad.',
      },
      'SQL SERVER': {
        name: 'SQL Server Autonomous Health & Proactive Risk Advisor',
        toolOrCommand: 'Azure Arc SQL Best Practice Assessment / sp_Blitz Suite',
        description: 'Evaluación proactiva continua de rendimiento, seguridad y alta disponibilidad.',
      },
      MONGODB: {
        name: 'MongoDB Ops Manager Proactive Health & FTDC Intelligence',
        toolOrCommand: 'Ops Manager Health Advisor + FTDC Analyzer',
        description: 'Monitoreo proactivo de anomalías y sugerencias automáticas de índices.',
      },
    },
    description: 'Suite inteligente de Oracle para la detección proactiva de riesgos, empaquetado automático de incidentes y validación de sistemas de ingeniería.',
    businessImpact: 'Previene caídas no planeadas resolviendo riesgos antes de que causen afectación operativa.',
    defaultFrequency: 'Semanal',
    estimatedDuration: '1 - 2 minutos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'ORACLE_EXADATA', 'ORACLE_ODA'],
    cliCommandSample: 'ahfctl run orachk -profile critical_checks',
    sampleKeyMetrics: [
      { label: 'AHF Daemon Status', value: 'ONLINE (v24.2)', status: 'ok' },
      { label: 'Riesgos Críticos Activos', value: '0 Críticos', status: 'ok' },
      { label: 'Incidentes Auto-Diagnosticados', value: '100% Analizados', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-AHF-01',
        severity: 'PASSED',
        title: 'TFA Daemon activo con monitoreo de alert logs en tiempo real',
        recommendation: 'Patrones de error supervisados continuamente.',
        ruleId: 'AHF-TFA-RUNNING',
      },
    ],
  },

  // 11.1 AHF -> ORAchk
  {
    id: 'rep_ahf_orachk',
    category: 'AHF',
    subType: 'ORACHK',
    title: 'AHF › ORAchk (Proactive Health & Best Practices Check)',
    oracleName: 'Oracle ORAchk Proactive Risk Assessment',
    oracleAcronym: 'ORAchk',
    engineEquivalents: {
      ORACLE: {
        name: 'ORAchk - Chequeo Proactivo de Mejores Prácticas y Riesgos',
        toolOrCommand: 'orachk -a / tfactl run orachk',
        description: 'Evaluación de miles de reglas conocidas sobre SO, Grid Infrastructure, RAC, DB, Seguridad y Storage.',
      },
      POSTGRESQL: {
        name: 'pg_gather / EDB Postgres Best Practices Verifier',
        toolOrCommand: 'python3 pg_gather.py; check_postgres.pl',
        description: 'Verificación proactiva de parámetros de memoria, índices duplicados y riesgos de WAL.',
      },
      MARIADB: {
        name: 'MariaDB Best Practice & Security Verifier',
        toolOrCommand: 'pt-duplicate-key-checker, mariadb-advisor',
        description: 'Detección proactiva de configuraciones subóptimas y llaves duplicadas.',
      },
      MYSQL: {
        name: 'MySQL Server Best Practice Advisor (pt-healthcheck)',
        toolOrCommand: 'pt-healthcheck, mysql-advisor',
        description: 'Auditoría proactiva de arquitectura, replicación y parámetros InnoDB.',
      },
      'SQL SERVER': {
        name: 'SQL Server Best Practice Analyzer (BPA) & sp_Blitz',
        toolOrCommand: 'EXEC sp_Blitz @CheckUserDatabase = 1, @CheckServerInfo = 1',
        description: 'Revisión exhaustiva de configuraciones peligrosas, memoria y respaldos faltantes.',
      },
      MONGODB: {
        name: 'MongoDB Production Readiness & Security Checklist',
        toolOrCommand: 'mongo-healthcheck --strict',
        description: 'Comprobación de límites de descriptores de archivos, ulimit y parámetros de journaling.',
      },
    },
    description: 'Herramienta insignia de AHF que escanea la pila completa (SO, Grid, RAC, RDBMS) identificando problemas conocidos y riesgos antes de que ocurran.',
    businessImpact: 'Alinea el entorno con las directrices oficiales de Oracle reduciendo fallas imprevistas en un 80%.',
    defaultFrequency: 'Semanal',
    estimatedDuration: '1 - 2 minutos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'ORACLE_DATAGUARD', 'ORACLE_EXADATA', 'ORACLE_ODA'],
    cliCommandSample: 'orachk -p -o html -v',
    sampleKeyMetrics: [
      { label: 'Score ORAchk', value: '96 / 100', status: 'ok' },
      { label: 'Chequeos Superados', value: '412 Pasados', status: 'ok' },
      { label: 'Advertencias (Warning)', value: '6 Advertencias', status: 'warn' },
      { label: 'Fallos Críticos', value: '0 Críticos', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-ORA-01',
        severity: 'WARNING',
        title: 'Verificar parámetro OS max user processes (nproc >= 16384)',
        recommendation: 'Aumentar nproc en /etc/security/limits.d/oracle-database-preinstall-19c.conf a 16384.',
        ruleId: 'ORA-CHK-OS-024',
      },
      {
        id: 'F-ORA-02',
        severity: 'PASSED',
        title: 'Oracle Clusterware voting disks y OCR redundantes en ASM',
        recommendation: 'Configuración de quorum verificada.',
        ruleId: 'ORA-CHK-RAC-002',
      },
    ],
  },

  // 11.2 AHF -> EXAchk
  {
    id: 'rep_ahf_exachk',
    category: 'AHF',
    subType: 'EXACHK',
    title: 'AHF › EXAchk (Exadata & Engineered Systems Health)',
    oracleName: 'Oracle EXAchk Engineered Systems Diagnostic',
    oracleAcronym: 'EXAchk',
    engineEquivalents: {
      ORACLE: {
        name: 'EXAchk - Diagnóstico de Sistemas de Ingeniería Exadata / SuperCluster / ZDLRA',
        toolOrCommand: 'exachk -a / tfactl run exachk',
        description: 'Validación de switches RoCE/InfiniBand, celdas Storage Cell, firmware ILOM, Smart Scan y Grid.',
      },
      POSTGRESQL: {
        name: 'Hardware Appliance & NVMe Distributed Storage Check',
        toolOrCommand: 'sosreport --only=storage,nvme,infiniband',
        description: 'Auditoría de arreglos de almacenamiento NVMe de alto rendimiento y switches de red.',
      },
      MARIADB: {
        name: 'High-Performance Bare Metal & NVMe Storage Check',
        toolOrCommand: 'fio, nvme-cli smart-log',
        description: 'Pruebas de latencia en almacenamiento flash y firmware de controladoras.',
      },
      MYSQL: {
        name: 'Engineered Appliance & High-IOPS Subsystem Validator',
        toolOrCommand: 'iostat -xz 1 5, smartctl',
        description: 'Validación de hardware de alto desempeño y rendimiento de red.',
      },
      'SQL SERVER': {
        name: 'SQL Server Appliance & Storage Spaces Direct (S2D) Check',
        toolOrCommand: 'Test-Cluster -StorageSpacesDirect, Get-PhysicalDisk',
        description: 'Diagnóstico de clusters hiperconvergentes y subsistemas de almacenamiento PCIe/NVMe.',
      },
      MONGODB: {
        name: 'MongoDB Bare-Metal & NVMe Storage Health Validator',
        toolOrCommand: 'mongoperf, tuned-adm active',
        description: 'Chequeo de perfiles de kernel para ultra-baja latencia y rendimiento de disco.',
      },
    },
    description: 'Diagnóstico especializado para arquitecturas Engineered Systems (Oracle Exadata, Zero Data Loss Recovery Appliance, SuperCluster).',
    businessImpact: 'Garantiza la máxima velocidad de Smart Scan, consistencia de firmware en celdas de almacenamiento y redundancia de red.',
    defaultFrequency: 'Mensual',
    estimatedDuration: '2 minutos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_EXADATA', 'ORACLE_ODA'],
    cliCommandSample: 'exachk -s -o html -v',
    sampleKeyMetrics: [
      { label: 'Exadata Cell Storage Status', value: '14/14 Celdas ONLINE', status: 'ok' },
      { label: 'InfiniBand / RoCE Fabric', value: 'Redundante (0 drops)', status: 'ok' },
      { label: 'Smart Scan Offloading Ratio', value: '88.4% Reducción de I/O', status: 'ok' },
      { label: 'Flash Cache Hit Ratio', value: '96.2%', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-EXA-01',
        severity: 'PASSED',
        title: 'Firmware de celdas de almacenamiento homologado (Image 23.1.8)',
        recommendation: 'Todas las celdas se encuentran en el release target.',
        ruleId: 'EXA-CELL-FW',
      },
    ],
  },

  // 11.3 AHF -> TFA (Trace File Analyzer)
  {
    id: 'rep_ahf_tfa',
    category: 'AHF',
    subType: 'TFA',
    title: 'AHF › Trace File Analyzer (TFA & Smart Log Intelligence)',
    oracleName: 'Oracle Autonomous Trace File Analyzer (TFA)',
    oracleAcronym: 'TFA',
    engineEquivalents: {
      ORACLE: {
        name: 'Oracle Trace File Analyzer (TFA) Log Summarizer & Pattern Matcher',
        toolOrCommand: 'tfactl summary; tfactl analyze -search "ORA-" -last 24h',
        description: 'Consolidación inteligente de alert logs, trace files de background processes, listeners y CRS.',
      },
      POSTGRESQL: {
        name: 'pgBadger Log Aggregator & Trace Analyzer',
        toolOrCommand: 'pgbadger /var/log/postgresql/*.log -o report.html',
        description: 'Parseo y agregación estadística de bitácoras de servidor PostgreSQL.',
      },
      MARIADB: {
        name: 'MariaDB Error Log Analyzer & Pattern Classifier',
        toolOrCommand: 'mariadb-log-analyzer /var/log/mariadb/error.log',
        description: 'Detección automática de errores en bitácoras de eventos MariaDB.',
      },
      MYSQL: {
        name: 'MySQL Error Log Summarizer (pt-log-player / grep patterns)',
        toolOrCommand: 'pt-log-player, mysql-error-parser',
        description: 'Análisis de frecuencias de errores y advertencias en el registro general.',
      },
      'SQL SERVER': {
        name: 'SQL Server ErrorLog & System Health Ring Buffer Analyzer',
        toolOrCommand: 'EXEC sp_readerrorlog; sys.dm_xe_session_targets (system_health)',
        description: 'Inspección de eventos del ring buffer de salud y bitácoras históricas.',
      },
      MONGODB: {
        name: 'MongoDB Log Analyzer & FTDC Event Classifier',
        toolOrCommand: 'mlaunch / mlogfilter / mongologl',
        description: 'Herramientas de filtrado mtools (mlogfilter) para detección de anomalías.',
      },
    },
    description: 'Análisis automatizado de logs con filtros inteligentes que eliminan ruido y extraen exactamente las trazas relevantes asociadas a eventos anómalos.',
    businessImpact: 'Reduce horas de revisión manual de logs de gigabytes a un resumen ejecutivo en segundos.',
    defaultFrequency: 'Diario',
    estimatedDuration: '25 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'ORACLE_DATAGUARD', 'ORACLE_EXADATA', 'PG_STANDALONE', 'MSSQL_ALWAYSON'],
    cliCommandSample: 'tfactl analyze -search "ORA-00600|ORA-04031|ORA-01555" -last 7d',
    sampleKeyMetrics: [
      { label: 'Alert Logs Analizados', value: '100% Sin corrupción', status: 'ok' },
      { label: 'Eventos ORA- Detectados', value: '0 Eventos Severos', status: 'ok' },
      { label: 'Advertencias de Memoria / Swapping', value: '0 detectadas', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-TFA-01',
        severity: 'PASSED',
        title: 'Bitácora alert.log limpia sin incidentes de checkpoint o redo starvation',
        recommendation: 'Los redo logs de 4GB permiten un tiempo medio de switch de 22 minutos.',
        ruleId: 'TFA-LOG-CLEAN',
      },
    ],
  },

  // 12. STORAGE
  {
    id: 'rep_storage',
    category: 'STORAGE',
    title: 'Reporte Integral de Almacenamiento & Capacidad',
    oracleName: 'Oracle Storage Capacity & Diskgroups Full Report',
    oracleAcronym: 'STORAGE',
    engineEquivalents: {
      ORACLE: {
        name: 'Reporte General de Tablespaces, ASM y Filesystems',
        toolOrCommand: 'DBA_TABLESPACES, DBA_DATA_FILES, V$ASM_DISKGROUP',
        description: 'Espacio asignado vs utilizado, fragmentación, cuotas y uso de Fast Recovery Area.',
      },
      POSTGRESQL: {
        name: 'PostgreSQL Database & Tablespace Storage Map',
        toolOrCommand: 'pg_database_size(), pg_relation_size(), df -h PGDATA',
        description: 'Tamaño de bases de datos, índices, tablas TOAST y espacio disponible en disco.',
      },
      MARIADB: {
        name: 'MariaDB Tablespace & Ibdata Storage Consumption',
        toolOrCommand: 'information_schema.innodb_sys_tablespaces, df -h',
        description: 'Almacenamiento por base de datos, crecimiento de ibdata y logs binarios.',
      },
      MYSQL: {
        name: 'MySQL Disk Space & Tablespace Allocation Map',
        toolOrCommand: 'information_schema.tables, sys.schema_table_statistics',
        description: 'Distribución de espacio en tablas, índices y archivos temporales.',
      },
      'SQL SERVER': {
        name: 'SQL Server Database Files & Filegroups Space Usage',
        toolOrCommand: 'sys.database_files, sp_spaceused, sys.dm_db_file_space_usage',
        description: 'Espacio de archivos MDF/LDF/NDF, asignación en Filegroups y TempDB.',
      },
      MONGODB: {
        name: 'MongoDB Database Stats & WiredTiger Physical Footprint',
        toolOrCommand: 'db.stats(), db.collection.totalSize()',
        description: 'Tamaño de datos BSON vs tamaño asignado en disco con compresión snappy.',
      },
    },
    description: 'Diagnóstico completo del estado del almacenamiento físico y lógico de las bases de datos.',
    businessImpact: 'Evita caídas por saturación de disco o cuotas de tablespace agotadas.',
    defaultFrequency: 'Semanal',
    estimatedDuration: '20 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'PG_STANDALONE', 'MYSQL_INNODB_CLUSTER', 'MSSQL_ALWAYSON', 'MONGO_REPLICA_SET'],
    cliCommandSample: 'jrem-cli storage report --all-diskgroups --format=pdf',
    sampleKeyMetrics: [
      { label: 'Espacio Total Asignado', value: '4.2 TB', status: 'ok' },
      { label: 'Espacio en Uso Real', value: '2.7 TB (64.2%)', status: 'ok' },
      { label: 'Tablespace con Mayor Uso', value: 'TS_DATOS (78.4%)', status: 'ok' },
      { label: 'FRA (Recovery Area)', value: '42.1% en uso', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-STO-01',
        severity: 'PASSED',
        title: 'Todos los tablespaces con AUTOEXTEND habilitado y holgura > 20%',
        recommendation: 'Capacidad operativa asegurada para los próximos 6 meses.',
        ruleId: 'STO-AUTOEXT-OK',
      },
    ],
  },

  // 12.1 STORAGE -> PROYECCION DE CRECIMIENTO
  {
    id: 'rep_storage_proyeccion',
    category: 'STORAGE',
    subType: 'PROYECCION_CRECIMIENTO',
    title: 'Storage › Proyección de Crecimiento (Capacity Planning)',
    oracleName: 'Oracle Tablespace Growth Forecast & Days-Until-Full Modeling',
    oracleAcronym: 'PROYECCIÓN DE CRECIMIENTO',
    engineEquivalents: {
      ORACLE: {
        name: 'Proyección de Crecimiento & Días Hasta Saturación (Days Until Full)',
        toolOrCommand: 'DBMS_WORKLOAD_REPOSITORY AWR Space History + JREM Capacity Forecaster',
        description: 'Modelo de regresión lineal y polinomial a 30, 90, 180 y 365 días sobre crecimiento histórico.',
      },
      POSTGRESQL: {
        name: 'PostgreSQL Storage Growth Trend & Capacity Projection',
        toolOrCommand: 'Historical DB Size Catalog + Linear Trend Model',
        description: 'Proyección de ingesta de datos mensual y cálculo de fecha de agotamiento de volumen.',
      },
      MARIADB: {
        name: 'MariaDB Growth Rate & Capacity Forecast',
        toolOrCommand: 'JREM Capacity Modeling Engine',
        description: 'Tasa de crecimiento diario en GB y predicción de necesidad de expansión de storage.',
      },
      MYSQL: {
        name: 'MySQL Data Intake Forecasting & Capacity Plan',
        toolOrCommand: 'JREM MySQL Space Intake Forecaster',
        description: 'Modelado predictivo de crecimiento de esquemas transaccionales.',
      },
      'SQL SERVER': {
        name: 'SQL Server Growth Trend & Days-Until-Full Calculator',
        toolOrCommand: 'msdb.dbo.backupset history + Filegroup growth trend',
        description: 'Estimación de crecimiento basada en tamaño histórico de respaldos y archivos.',
      },
      MONGODB: {
        name: 'MongoDB Collection Ingestion Rate & Shard Capacity Forecast',
        toolOrCommand: 'WiredTiger Data Ingest Modeling',
        description: 'Cálculo de tasa de inserción de documentos y tiempo estimado para balanceo de shards.',
      },
    },
    description: 'Modelado predictivo de capacidad basado en histórico de consumo que calcula la fecha estimada en que se requerirá ampliación de almacenamiento.',
    businessImpact: 'Permite planeación presupuestal y aprovisionamiento oportuno sin compras de pánico.',
    defaultFrequency: 'Mensual',
    estimatedDuration: '25 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'ORACLE_EXADATA', 'PG_STANDALONE', 'MSSQL_ALWAYSON', 'MONGO_SHARDED'],
    cliCommandSample: 'jrem-cli capacity forecast --months=12 --target=P_BIPDB',
    sampleKeyMetrics: [
      { label: 'Tasa Mensual de Ingesta', value: '+45.2 GB / mes', status: 'ok' },
      { label: 'Días Hasta Saturación (>85%)', value: '418 días restantes', status: 'ok' },
      { label: 'Fecha Estimada Requerimiento Expansión', value: 'Noviembre 2027', status: 'ok' },
      { label: 'Confianza Estadística del Modelo', value: 'R² = 0.984 (Alta)', status: 'ok' },
    ],
    sampleFindings: [
      {
        id: 'F-CAP-01',
        severity: 'PASSED',
        title: 'El ritmo de crecimiento actual otorga más de 12 meses de autonomía de disco',
        recommendation: 'Revisar la proyección trimestralmente.',
        ruleId: 'CAP-TIME-12M',
      },
    ],
  },

  // 12.2 STORAGE -> VOLUMETRIA
  {
    id: 'rep_storage_volumetria',
    category: 'STORAGE',
    subType: 'VOLUMETRIA',
    title: 'Storage › Volumetría & Desglose Físico de Objetos',
    oracleName: 'Oracle Segment Volumetry, LOBs, Indexes & Table Space Distribution',
    oracleAcronym: 'VOLUMETRÍA',
    engineEquivalents: {
      ORACLE: {
        name: 'Volumetría Detallada por Segmento, Tablas, Índices, Particiones y LOBs',
        toolOrCommand: 'SELECT * FROM DBA_SEGMENTS, DBA_LOBS, DBA_TAB_PARTITIONS',
        description: 'Top 50 segmentos con mayor peso, proporción Datos vs Índices, LOBs desbordados y espacio recuperable.',
      },
      POSTGRESQL: {
        name: 'PostgreSQL Table, Index & TOAST Volumetry Breakdown',
        toolOrCommand: 'SELECT relname, pg_size_pretty(pg_total_relation_size(c.oid)) FROM pg_class c',
        description: 'Desglose de peso de tablas principales, índices B-Tree y almacenamiento TOAST fuera de línea.',
      },
      MARIADB: {
        name: 'MariaDB Table & Index Physical Footprint Breakdown',
        toolOrCommand: 'SELECT table_name, data_length, index_length FROM information_schema.tables',
        description: 'Mapeo de volumen de datos, índices y espacio libre en datafiles.',
      },
      MYSQL: {
        name: 'MySQL Schema & Table Volumetry Distribution',
        toolOrCommand: 'SELECT table_schema, sum(data_length+index_length) FROM information_schema.tables',
        description: 'Inventario físico por esquema, motor y ratio de índices sobre datos.',
      },
      'SQL SERVER': {
        name: 'SQL Server Table, Index & LOB Volumetry Inspector',
        toolOrCommand: 'sp_spaceused, sys.allocation_units, sys.partitions',
        description: 'Volumen asignado a datos regulares (IN_ROW_DATA), LOB_DATA y ROW_OVERFLOW_DATA.',
      },
      MONGODB: {
        name: 'MongoDB Collection & Index Storage Volumetry',
        toolOrCommand: 'db.collection.stats({ scale: 1024*1024*1024 })',
        description: 'Mapeo de tamaño BSON sin comprimir vs comprimido en WiredTiger y tamaño de índices.',
      },
    },
    description: 'Radiografía profunda del espacio físico ocupado por tablas, índices, particiones, campos LOB/JSON y espacio potencialmente recuperable.',
    businessImpact: 'Permite identificar tablas gigantes huérfanas, índices sobredimensionados y candidatos a archivado histórico.',
    defaultFrequency: 'Mensual',
    estimatedDuration: '30 segundos',
    resourceImpact: 'Bajo (< 2% CPU)',
    supportedArchitectures: ['ORACLE_STANDALONE', 'ORACLE_RAC', 'PG_STANDALONE', 'MYSQL_INNODB_CLUSTER', 'MSSQL_ALWAYSON', 'MONGO_REPLICA_SET'],
    cliCommandSample: 'jrem-cli volumetry analyze --top=50 --include-lobs --db=P_BIPDB',
    sampleKeyMetrics: [
      { label: 'Total Segmentos Evaluados', value: '4,120 objetos', status: 'ok' },
      { label: 'Top 1 Tabla Más Pesada', value: 'AUDIT_LOG_HIST (420 GB)', status: 'ok' },
      { label: 'Ratio Datos vs Índices', value: '62% Datos / 38% Índices', status: 'ok' },
      { label: 'Espacio Recuperable Estimado', value: '84 GB (Vía Reorganización)', status: 'warn' },
    ],
    sampleFindings: [
      {
        id: 'F-VOL-01',
        severity: 'WARNING',
        title: 'Tabla AUDIT_LOG_HIST representa el 15.5% del almacenamiento total',
        recommendation: 'Evaluar política de particionamiento por rango de fecha (Range Partitioning) y compresión HCC/Advanced Row.',
        ruleId: 'VOL-BIG-TAB-15P',
      },
      {
        id: 'F-VOL-02',
        severity: 'PASSED',
        title: 'Ratio Datos/Índices dentro de rangos saludables (< 50% índices)',
        recommendation: 'No se detecta sobre-indexación sistémica.',
        ruleId: 'VOL-RATIO-OK',
      },
    ],
  },
];
