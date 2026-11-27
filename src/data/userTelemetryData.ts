import { UserAccount, UserRole, EngineType, AmbienteType } from '../types';

export interface ConnectedUserSession {
  sessionId: string;
  spid: number;
  userId: string;
  username: string;
  fullName: string;
  role: UserRole;
  engine: EngineType;
  database: string;
  ambiente: AmbienteType;
  hostname: string;
  clientIp: string;
  clientProgram: string;
  connectedSince: string;
  sessionDuration: string;
  status: 'ACTIVE' | 'IDLE' | 'EXECUTING' | 'WAITING_LOCK';
  currentOps: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  ioWaitMs: number;
  lockWaitMs: number;
  tps: number;
  slaCompliancePct: number;
  p99SpikeEvents: number;
  mainBottleneck: string;
  currentSql?: string;
  cpuPct: number;
  memoryMb: number;
}

export interface TelemetryTimeSeriesPoint {
  dateLabel: string; // '1/9', '2/9', ... '30/9'
  timestamp: string;
  ioWaitMs: number; // Orange line
  avgLatencyMs: number; // Green line
  lockContentionMs: number; // Purple line
  p95LatencyMs: number; // Cyan / Sky blue line
  p99SpikesMs: number; // Red dashed line
  throughputTps: number; // Vertical column bars (0 - 2487 TPS)
  isSpike?: boolean;
}

export interface UserHistoricalExecution {
  executionId: string;
  userId: string;
  username: string;
  engine: EngineType;
  database: string;
  sqlCommand: string;
  queryType: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'PL/SQL' | 'DDL' | 'BACKUP';
  timestamp: string;
  executionTimeMs: number;
  cpuTimeMs: number;
  ioReadWaitMs: number;
  rowsProcessed: number;
  lockWaitMs: number;
  status: 'SUCCESS' | 'ERROR' | 'WARNING' | 'TIMEOUT';
  clientIp: string;
  clientProgram: string;
  planHash: string;
  errorMessage?: string;
}

export interface EngineHistoricalConnection {
  connectionId: string;
  engine: EngineType;
  database: string;
  username: string;
  role: UserRole;
  clientMachine: string;
  clientIp: string;
  clientProgram: string;
  connectTime: string;
  disconnectTime: string;
  duration: string;
  totalTransactions: number;
  ioVolumeMb: number;
  peakMemoryMb: number;
  terminationStatus: 'CLEAN_DISCONNECT' | 'IDLE_TIMEOUT' | 'KILLED_BY_DBA' | 'ACTIVE_NOW' | 'CONNECTION_ERROR';
}

// Initial Connected Sessions Mock Data
export const INITIAL_CONNECTED_SESSIONS: ConnectedUserSession[] = [
  {
    sessionId: 'SESS-ORA-8012',
    spid: 34120,
    userId: 'usr-001',
    username: 'admin',
    fullName: 'Jesús Enciso (Super Admin)',
    role: 'ADMIN',
    engine: 'ORACLE',
    database: 'PROD_ERP',
    ambiente: 'PROD',
    hostname: 'oracle-prod-01.atalait.net',
    clientIp: '10.100.8.93',
    clientProgram: 'JREM Administration Suite v7.2',
    connectedSince: '06:05:34',
    sessionDuration: '1h 42m',
    status: 'EXECUTING',
    currentOps: 364,
    avgLatencyMs: 10.4,
    p95LatencyMs: 23.8,
    p99LatencyMs: 44.2,
    ioWaitMs: 5.8,
    lockWaitMs: 1.2,
    tps: 1840,
    slaCompliancePct: 99.82,
    p99SpikeEvents: 2,
    mainBottleneck: 'User I/O (Sequential Reads)',
    currentSql: 'SELECT o.order_id, c.customer_name, SUM(oi.subtotal) FROM orders o JOIN customers c ON o.cust_id = c.id GROUP BY o.order_id, c.customer_name',
    cpuPct: 34.2,
    memoryMb: 412,
  },
  {
    sessionId: 'SESS-ORA-8015',
    spid: 34128,
    userId: 'usr-002',
    username: 'dba.oracle',
    fullName: 'Carlos Mendoza Ramos',
    role: 'DBA',
    engine: 'ORACLE',
    database: 'PROD_FINANZAS',
    ambiente: 'PROD',
    hostname: 'oracle-prod-01.atalait.net',
    clientIp: '10.100.8.115',
    clientProgram: 'Oracle SQL*Developer 23.4',
    connectedSince: '07:15:10',
    sessionDuration: '48m',
    status: 'ACTIVE',
    currentOps: 290,
    avgLatencyMs: 11.2,
    p95LatencyMs: 24.5,
    p99LatencyMs: 46.1,
    ioWaitMs: 6.2,
    lockWaitMs: 1.6,
    tps: 1420,
    slaCompliancePct: 99.75,
    p99SpikeEvents: 1,
    mainBottleneck: 'Buffer Cache Latch Contention',
    currentSql: 'ALTER SYSTEM FLUSH BUFFER_CACHE CHECKPOINT PARALLEL 4',
    cpuPct: 28.5,
    memoryMb: 520,
  },
  {
    sessionId: 'SESS-SQL-4401',
    spid: 7812,
    userId: 'usr-000',
    username: 'demo',
    fullName: 'Usuario Demo Corporativo',
    role: 'ADMIN',
    engine: 'SQL SERVER',
    database: 'ERP_BILLING_2026',
    ambiente: 'QA',
    hostname: 'sql-cluster-node01.atalait.net',
    clientIp: '10.100.8.44',
    clientProgram: 'Microsoft SSMS 20.1',
    connectedSince: '06:30:12',
    sessionDuration: '1h 18m',
    status: 'ACTIVE',
    currentOps: 276,
    avgLatencyMs: 9.8,
    p95LatencyMs: 21.4,
    p99LatencyMs: 38.6,
    ioWaitMs: 4.6,
    lockWaitMs: 1.1,
    tps: 1680,
    slaCompliancePct: 99.91,
    p99SpikeEvents: 1,
    mainBottleneck: 'PAGEIOLATCH_SH (Tempdb Spills)',
    currentSql: 'SELECT TOP 100 * FROM Invoices WITH (NOLOCK) WHERE Status = \'PENDING\' ORDER BY CreatedDate DESC',
    cpuPct: 22.1,
    memoryMb: 340,
  },
  {
    sessionId: 'SESS-PG-9120',
    spid: 19482,
    userId: 'usr-005',
    username: 'dba.postgres',
    fullName: 'Alejandro Gutiérrez',
    role: 'DBA',
    engine: 'POSTGRESQL',
    database: 'analytics_dw',
    ambiente: 'PROD',
    hostname: 'pg-patroni-prod01.atalait.net',
    clientIp: '10.100.8.188',
    clientProgram: 'pgAdmin 4 / DBeaver Pro',
    connectedSince: '05:45:00',
    sessionDuration: '2h 05m',
    status: 'EXECUTING',
    currentOps: 318,
    avgLatencyMs: 8.6,
    p95LatencyMs: 19.8,
    p99LatencyMs: 36.2,
    ioWaitMs: 4.1,
    lockWaitMs: 0.9,
    tps: 1980,
    slaCompliancePct: 99.88,
    p99SpikeEvents: 0,
    mainBottleneck: 'Shared Buffer Read / WAL Sync',
    currentSql: 'VACUUM (VERBOSE, ANALYZE) customer_events_partition_2026_09',
    cpuPct: 41.0,
    memoryMb: 610,
  },
  {
    sessionId: 'SESS-MYS-3310',
    spid: 11029,
    userId: 'usr-003',
    username: 'operador.noc',
    fullName: 'Laura Ramírez Silva',
    role: 'OPERADOR',
    engine: 'MYSQL',
    database: 'ecommerce_store',
    ambiente: 'DESARROLLO',
    hostname: 'mysql-cluster-primary.atalait.net',
    clientIp: '10.100.8.67',
    clientProgram: 'MySQL Workbench 8.0',
    connectedSince: '07:40:22',
    sessionDuration: '23m',
    status: 'IDLE',
    currentOps: 190,
    avgLatencyMs: 7.2,
    p95LatencyMs: 16.5,
    p99LatencyMs: 31.0,
    ioWaitMs: 3.5,
    lockWaitMs: 0.8,
    tps: 1250,
    slaCompliancePct: 99.95,
    p99SpikeEvents: 0,
    mainBottleneck: 'InnoDB Buffer Pool Read Ahead',
    currentSql: 'SHOW GLOBAL STATUS LIKE \'Threads_running\'',
    cpuPct: 14.8,
    memoryMb: 190,
  },
  {
    sessionId: 'SESS-MAR-2290',
    spid: 8871,
    userId: 'usr-003',
    username: 'operador.noc',
    fullName: 'Laura Ramírez Silva',
    role: 'OPERADOR',
    engine: 'MARIADB',
    database: 'crm_tickets',
    ambiente: 'PRE-PRODUCCIÓN',
    hostname: 'mariadb-galera-01.atalait.net',
    clientIp: '10.100.8.67',
    clientProgram: 'Prometheus Exporter / Grafana Agent',
    connectedSince: '04:00:10',
    sessionDuration: '3h 50m',
    status: 'ACTIVE',
    currentOps: 132,
    avgLatencyMs: 6.9,
    p95LatencyMs: 15.2,
    p99LatencyMs: 29.5,
    ioWaitMs: 3.2,
    lockWaitMs: 0.6,
    tps: 920,
    slaCompliancePct: 99.96,
    p99SpikeEvents: 0,
    mainBottleneck: 'Galera wsrep replication latency',
    currentSql: 'SELECT count(1) FROM support_tickets WHERE status = \'OPEN\'',
    cpuPct: 12.0,
    memoryMb: 145,
  },
  {
    sessionId: 'SESS-MGO-7744',
    spid: 45012,
    userId: 'usr-004',
    username: 'auditor.consulta',
    fullName: 'Mariana Solís Vega',
    role: 'LECTURA',
    engine: 'MONGODB',
    database: 'audit_logs_cluster',
    ambiente: 'RÉPLICAS',
    hostname: 'mongo-replica-set01.atalait.net',
    clientIp: '10.100.8.204',
    clientProgram: 'MongoDB Compass / JREM Audit Bridge',
    connectedSince: '07:00:00',
    sessionDuration: '1h 03m',
    status: 'ACTIVE',
    currentOps: 204,
    avgLatencyMs: 5.8,
    p95LatencyMs: 14.2,
    p99LatencyMs: 28.0,
    ioWaitMs: 2.8,
    lockWaitMs: 0.4,
    tps: 1340,
    slaCompliancePct: 99.98,
    p99SpikeEvents: 0,
    mainBottleneck: 'WiredTiger Cache Eviction',
    currentSql: 'db.security_events.find({ severity: "HIGH" }).limit(50).sort({ timestamp: -1 })',
    cpuPct: 16.5,
    memoryMb: 280,
  },
];

// Baseline Data Points generator for 30 Days (1/9 to 30/9) dynamically evaluated by dimension
export type TelemetryDimension = 'usuarios' | 'database' | 'ambiente';

export interface EvaluatedTelemetryPoint extends TelemetryTimeSeriesPoint {
  connectedUsersCount?: number;
  dbConnectionsCount?: number;
  environmentLoadPct?: number;
  metricLabel1?: string;
  metricLabel2?: string;
  metricLabel3?: string;
  metricLabel4?: string;
  metricLabel5?: string;
  barMetricLabel?: string;
}

export function generate30DayTelemetry(
  session: ConnectedUserSession,
  dimension: TelemetryDimension = 'usuarios',
  ambienteFilter?: string,
  engineFilter?: string
): EvaluatedTelemetryPoint[] {
  // Baseline curves based on evaluated user session, target DB and environment
  const targetAvg = session.avgLatencyMs || 10.0;
  const targetP95 = session.p95LatencyMs || 22.0;
  const targetP99 = session.p99LatencyMs || 42.0;
  const targetIo = session.ioWaitMs || 5.0;
  const targetLock = session.lockWaitMs || 1.2;
  const targetTps = session.tps || 1500;

  // Environment multiplier
  let ambMult = 1.0;
  if (ambienteFilter === 'PROD' || session.ambiente === 'PROD') ambMult = 1.05;
  if (ambienteFilter === 'QA' || session.ambiente === 'QA') ambMult = 0.88;
  if (ambienteFilter === 'DESARROLLO' || session.ambiente === 'DESARROLLO') ambMult = 0.76;
  if (ambienteFilter === 'PRE-PRODUCCIÓN' || session.ambiente === 'PRE-PRODUCCIÓN') ambMult = 0.82;
  if (ambienteFilter === 'RÉPLICAS' || session.ambiente === 'RÉPLICAS') ambMult = 0.68;

  // Engine specific adjustments
  let engineMult = 1.0;
  const eng = (engineFilter || session.engine).toUpperCase();
  if (eng === 'ORACLE') engineMult = 1.1;
  else if (eng === 'SQL SERVER') engineMult = 1.02;
  else if (eng === 'POSTGRESQL') engineMult = 0.92;
  else if (eng === 'MYSQL') engineMult = 0.85;
  else if (eng === 'MARIADB') engineMult = 0.80;
  else if (eng === 'MONGODB') engineMult = 0.72;

  // 30 Days seeds
  const dayPatterns = [
    { day: 1, latFactor: 0.90, tpsFactor: 0.75, spike: false, userDelta: 5 },
    { day: 2, latFactor: 1.02, tpsFactor: 0.85, spike: false, userDelta: 6 },
    { day: 3, latFactor: 1.08, tpsFactor: 1.10, spike: false, userDelta: 8 },
    { day: 4, latFactor: 1.05, tpsFactor: 0.88, spike: false, userDelta: 7 },
    { day: 5, latFactor: 0.86, tpsFactor: 0.78, spike: false, userDelta: 4 },
    { day: 6, latFactor: 1.12, tpsFactor: 1.25, spike: false, userDelta: 9 },
    { day: 7, latFactor: 0.94, tpsFactor: 1.22, spike: false, userDelta: 8 },
    { day: 8, latFactor: 0.98, tpsFactor: 0.84, spike: false, userDelta: 6 },
    { day: 9, latFactor: 1.07, tpsFactor: 0.98, spike: false, userDelta: 7 },
    { day: 10, latFactor: 0.96, tpsFactor: 0.80, spike: false, userDelta: 5 },
    { day: 11, latFactor: 1.15, tpsFactor: 1.05, spike: false, userDelta: 8 },
    { day: 12, latFactor: 1.10, tpsFactor: 0.95, spike: false, userDelta: 7 },
    { day: 13, latFactor: 1.04, tpsFactor: 1.14, spike: false, userDelta: 8 },
    { day: 14, latFactor: 1.00, tpsFactor: 1.20, spike: false, userDelta: 9 },
    { day: 15, latFactor: 1.13, tpsFactor: 1.02, spike: false, userDelta: 7 },
    { day: 16, latFactor: 0.91, tpsFactor: 0.70, spike: false, userDelta: 4 },
    { day: 17, latFactor: 0.85, tpsFactor: 1.12, spike: false, userDelta: 8 },
    { day: 18, latFactor: 0.90, tpsFactor: 0.65, spike: false, userDelta: 4 },
    { day: 19, latFactor: 0.96, tpsFactor: 0.82, spike: false, userDelta: 6 },
    { day: 20, latFactor: 0.88, tpsFactor: 1.20, spike: false, userDelta: 9 },
    { day: 21, latFactor: 0.84, tpsFactor: 0.76, spike: false, userDelta: 5 },
    { day: 22, latFactor: 0.86, tpsFactor: 0.85, spike: false, userDelta: 6 },
    { day: 23, latFactor: 1.14, tpsFactor: 1.18, spike: false, userDelta: 9 },
    { day: 24, latFactor: 1.01, tpsFactor: 0.90, spike: false, userDelta: 7 },
    { day: 25, latFactor: 1.16, tpsFactor: 1.15, spike: false, userDelta: 8 },
    { day: 26, latFactor: 1.08, tpsFactor: 1.00, spike: false, userDelta: 7 },
    { day: 27, latFactor: 1.18, tpsFactor: 1.26, spike: true, userDelta: 12 }, // Peak spike
    { day: 28, latFactor: 1.17, tpsFactor: 0.79, spike: false, userDelta: 5 },
    { day: 29, latFactor: 0.87, tpsFactor: 0.94, spike: false, userDelta: 6 },
    { day: 30, latFactor: 1.03, tpsFactor: 0.96, spike: false, userDelta: 7 },
  ];

  return dayPatterns.map((pt) => {
    let avg = Number((targetAvg * pt.latFactor * ambMult * engineMult).toFixed(1));
    let io = Number((targetIo * pt.latFactor * ambMult * engineMult).toFixed(1));
    let lock = Number((targetLock * (pt.spike ? 2.1 : pt.latFactor) * ambMult * engineMult).toFixed(1));
    let p95 = Number((targetP95 * pt.latFactor * ambMult * engineMult).toFixed(1));
    let p99 = Number(((pt.spike ? targetP99 * 1.3 : targetP99 * pt.latFactor) * ambMult * engineMult).toFixed(1));
    let tps = Math.round(targetTps * pt.tpsFactor * ambMult * engineMult);

    if (dimension === 'database') {
      // In database dimension, metrics emphasize DB latency, buffer cache hit & DB transactions
      avg = Number((avg * 1.08).toFixed(1));
      io = Number((io * 1.15).toFixed(1));
      lock = Number((lock * 1.2).toFixed(1));
      p95 = Number((p95 * 1.05).toFixed(1));
      p99 = Number((p99 * 1.1).toFixed(1));
      tps = Math.round(tps * 1.12);
    } else if (dimension === 'ambiente') {
      // In environment dimension, metrics reflect aggregated environment fleet concurrency
      if (session.ambiente === 'PROD' || ambienteFilter === 'PROD') {
        avg = Number((avg * 1.15).toFixed(1));
        p95 = Number((p95 * 1.2).toFixed(1));
        tps = Math.round(tps * 1.3);
      } else if (session.ambiente === 'QA' || ambienteFilter === 'QA') {
        avg = Number((avg * 0.85).toFixed(1));
        tps = Math.round(tps * 0.75);
      }
    }

    return {
      dateLabel: `${pt.day}/9`,
      timestamp: `2026-09-${String(pt.day).padStart(2, '0')} 00:00:00`,
      ioWaitMs: io,
      avgLatencyMs: avg,
      lockContentionMs: lock,
      p95LatencyMs: p95,
      p99SpikesMs: p99,
      throughputTps: tps,
      isSpike: pt.spike || p99 > 50,
      connectedUsersCount: pt.userDelta,
      dbConnectionsCount: Math.round(pt.userDelta * 2.4),
      environmentLoadPct: Math.min(100, Math.round(pt.latFactor * 78)),
    };
  });
}

// Mock Historical Executions for any User
export const MOCK_USER_HISTORICAL_EXECUTIONS: UserHistoricalExecution[] = [
  {
    executionId: 'EXEC-20260930-9901',
    userId: 'usr-001',
    username: 'admin',
    engine: 'ORACLE',
    database: 'PROD_ERP',
    queryType: 'SELECT',
    sqlCommand: 'SELECT /*+ INDEX(o IDX_ORDERS_CUST_DATE) */ o.order_id, o.order_date, c.company_name, SUM(oi.amount) as total FROM orders o JOIN customers c ON o.customer_id = c.customer_id JOIN order_items oi ON o.order_id = oi.order_id WHERE o.order_date >= TRUNC(SYSDATE - 30) GROUP BY o.order_id, o.order_date, c.company_name HAVING SUM(oi.amount) > 10000 ORDER BY total DESC',
    timestamp: '2026-09-30 06:12:44',
    executionTimeMs: 14.2,
    cpuTimeMs: 9.8,
    ioReadWaitMs: 3.4,
    rowsProcessed: 1420,
    lockWaitMs: 0.2,
    status: 'SUCCESS',
    clientIp: '10.100.8.93',
    clientProgram: 'JREM Suite / Analytics Dashboard',
    planHash: '2981740192',
  },
  {
    executionId: 'EXEC-20260930-9902',
    userId: 'usr-001',
    username: 'admin',
    engine: 'ORACLE',
    database: 'PROD_ERP',
    queryType: 'PL/SQL',
    sqlCommand: 'BEGIN DBMS_STATS.GATHER_TABLE_STATS(ownname => \'APP_ERP\', tabname => \'ORDERS\', estimate_percent => DBMS_STATS.AUTO_SAMPLE_SIZE, cascade => TRUE, degree => 4); END;',
    timestamp: '2026-09-30 05:40:18',
    executionTimeMs: 420.5,
    cpuTimeMs: 310.2,
    ioReadWaitMs: 98.4,
    rowsProcessed: 1,
    lockWaitMs: 0.0,
    status: 'SUCCESS',
    clientIp: '10.100.8.93',
    clientProgram: 'JREM DBA Maintenance Scheduler',
    planHash: 'PLSQL_BLOCK_STATS',
  },
  {
    executionId: 'EXEC-20260930-9903',
    userId: 'usr-001',
    username: 'admin',
    engine: 'POSTGRESQL',
    database: 'analytics_dw',
    queryType: 'SELECT',
    sqlCommand: 'EXPLAIN (ANALYZE, BUFFERS) SELECT date_trunc(\'hour\', event_time) AS hr, count(*) AS total_hits, sum(payload_bytes) / 1048576.0 AS mb_transferred FROM access_logs WHERE event_time >= NOW() - INTERVAL \'24 hours\' GROUP BY 1 ORDER BY 1 DESC;',
    timestamp: '2026-09-30 04:55:02',
    executionTimeMs: 28.6,
    cpuTimeMs: 18.2,
    ioReadWaitMs: 9.1,
    rowsProcessed: 24,
    lockWaitMs: 0.1,
    status: 'SUCCESS',
    clientIp: '10.100.8.93',
    clientProgram: 'DBeaver Enterprise 24.1',
    planHash: 'PG_PLAN_10928374',
  },
  {
    executionId: 'EXEC-20260930-9904',
    userId: 'usr-001',
    username: 'admin',
    engine: 'SQL SERVER',
    database: 'ERP_BILLING_2026',
    queryType: 'UPDATE',
    sqlCommand: 'UPDATE Invoices SET FiscalStatus = \'PROCESSED\', BatchId = 9482 WHERE FiscalStatus = \'PENDING\' AND DueDate <= GETDATE()',
    timestamp: '2026-09-30 03:30:11',
    executionTimeMs: 58.4,
    cpuTimeMs: 32.0,
    ioReadWaitMs: 18.6,
    rowsProcessed: 320,
    lockWaitMs: 4.8,
    status: 'SUCCESS',
    clientIp: '10.100.8.93',
    clientProgram: 'SSMS Batch Executor',
    planHash: 'SQLS_PLAN_8839201',
  },
  {
    executionId: 'EXEC-20260930-9905',
    userId: 'usr-002',
    username: 'dba.oracle',
    engine: 'ORACLE',
    database: 'PROD_FINANZAS',
    queryType: 'SELECT',
    sqlCommand: 'SELECT sid, serial#, username, status, sql_id, event, wait_class, seconds_in_wait FROM v$session WHERE type != \'BACKGROUND\' AND status = \'ACTIVE\' ORDER BY seconds_in_wait DESC',
    timestamp: '2026-09-30 07:18:22',
    executionTimeMs: 4.8,
    cpuTimeMs: 4.2,
    ioReadWaitMs: 0.0,
    rowsProcessed: 18,
    lockWaitMs: 0.0,
    status: 'SUCCESS',
    clientIp: '10.100.8.115',
    clientProgram: 'Oracle SQL*Developer',
    planHash: 'SYS_VSESSION_HASH',
  },
  {
    executionId: 'EXEC-20260930-9906',
    userId: 'usr-005',
    username: 'dba.postgres',
    engine: 'POSTGRESQL',
    database: 'analytics_dw',
    queryType: 'DDL',
    sqlCommand: 'CREATE INDEX CONCURRENTLY idx_customer_events_created_at ON customer_events USING btree (created_at DESC);',
    timestamp: '2026-09-30 05:12:00',
    executionTimeMs: 1240.0,
    cpuTimeMs: 820.0,
    ioReadWaitMs: 380.0,
    rowsProcessed: 0,
    lockWaitMs: 0.8,
    status: 'SUCCESS',
    clientIp: '10.100.8.188',
    clientProgram: 'pgAdmin 4',
    planHash: 'DDL_CREATE_INDEX',
  },
  {
    executionId: 'EXEC-20260930-9907',
    userId: 'usr-003',
    username: 'operador.noc',
    engine: 'MYSQL',
    database: 'ecommerce_store',
    queryType: 'SELECT',
    sqlCommand: 'SELECT product_id, stock_qty, reserved_qty FROM inventory_items WHERE warehouse_id = 4 AND stock_qty < 10 FOR UPDATE',
    timestamp: '2026-09-30 07:22:15',
    executionTimeMs: 94.2,
    cpuTimeMs: 12.0,
    ioReadWaitMs: 6.2,
    rowsProcessed: 14,
    lockWaitMs: 72.0,
    status: 'WARNING',
    clientIp: '10.100.8.67',
    clientProgram: 'MySQL Workbench',
    planHash: 'MYS_LOCK_ROW_SCAN',
    errorMessage: 'Lock wait timeout 72ms superó umbral advertencia (esperando lock fila ID 40291)',
  },
];

// Mock Historical Connections for any Engine
export const MOCK_ENGINE_HISTORICAL_CONNECTIONS: EngineHistoricalConnection[] = [
  {
    connectionId: 'CONN-ORA-1001',
    engine: 'ORACLE',
    database: 'PROD_ERP',
    username: 'admin',
    role: 'ADMIN',
    clientMachine: 'SVR-ADM-JREM-01',
    clientIp: '10.100.8.93',
    clientProgram: 'JREM Suite v7.2',
    connectTime: '2026-09-30 06:05:34',
    disconnectTime: 'En Conexión Activa',
    duration: '1h 42m',
    totalTransactions: 3410,
    ioVolumeMb: 420.5,
    peakMemoryMb: 412,
    terminationStatus: 'ACTIVE_NOW',
  },
  {
    connectionId: 'CONN-ORA-1002',
    engine: 'ORACLE',
    database: 'PROD_FINANZAS',
    username: 'dba.oracle',
    role: 'DBA',
    clientMachine: 'WS-DBA-CARLOS',
    clientIp: '10.100.8.115',
    clientProgram: 'Oracle SQL*Developer',
    connectTime: '2026-09-30 07:15:10',
    disconnectTime: 'En Conexión Activa',
    duration: '48m',
    totalTransactions: 890,
    ioVolumeMb: 190.2,
    peakMemoryMb: 520,
    terminationStatus: 'ACTIVE_NOW',
  },
  {
    connectionId: 'CONN-ORA-1003',
    engine: 'ORACLE',
    database: 'PROD_ERP',
    username: 'app_backend_service',
    role: 'ADMIN',
    clientMachine: 'K8S-POD-ERP-API-99',
    clientIp: '10.244.12.45',
    clientProgram: 'NodeJS Pool Connection (HikariCP / OracleDB)',
    connectTime: '2026-09-30 00:00:10',
    disconnectTime: '2026-09-30 06:00:00',
    duration: '6h 00m',
    totalTransactions: 148200,
    ioVolumeMb: 8920.0,
    peakMemoryMb: 780,
    terminationStatus: 'CLEAN_DISCONNECT',
  },
  {
    connectionId: 'CONN-SQL-2001',
    engine: 'SQL SERVER',
    database: 'ERP_BILLING_2026',
    username: 'demo',
    role: 'ADMIN',
    clientMachine: 'WS-DEMO-LAB',
    clientIp: '10.100.8.44',
    clientProgram: 'Microsoft SSMS 20.1',
    connectTime: '2026-09-30 06:30:12',
    disconnectTime: 'En Conexión Activa',
    duration: '1h 18m',
    totalTransactions: 1140,
    ioVolumeMb: 310.8,
    peakMemoryMb: 340,
    terminationStatus: 'ACTIVE_NOW',
  },
  {
    connectionId: 'CONN-PG-3001',
    engine: 'POSTGRESQL',
    database: 'analytics_dw',
    username: 'dba.postgres',
    role: 'DBA',
    clientMachine: 'WS-DBA-ALEX',
    clientIp: '10.100.8.188',
    clientProgram: 'DBeaver Pro / pgAdmin',
    connectTime: '2026-09-30 05:45:00',
    disconnectTime: 'En Conexión Activa',
    duration: '2h 05m',
    totalTransactions: 2890,
    ioVolumeMb: 640.1,
    peakMemoryMb: 610,
    terminationStatus: 'ACTIVE_NOW',
  },
  {
    connectionId: 'CONN-MYS-4001',
    engine: 'MYSQL',
    database: 'ecommerce_store',
    username: 'operador.noc',
    role: 'OPERADOR',
    clientMachine: 'NOC-MONITOR-03',
    clientIp: '10.100.8.67',
    clientProgram: 'MySQL Workbench',
    connectTime: '2026-09-30 07:40:22',
    disconnectTime: 'En Conexión Activa',
    duration: '23m',
    totalTransactions: 420,
    ioVolumeMb: 98.4,
    peakMemoryMb: 190,
    terminationStatus: 'ACTIVE_NOW',
  },
  {
    connectionId: 'CONN-MGO-5001',
    engine: 'MONGODB',
    database: 'audit_logs_cluster',
    username: 'auditor.consulta',
    role: 'LECTURA',
    clientMachine: 'AUDIT-SURFACE-SEC',
    clientIp: '10.100.8.204',
    clientProgram: 'MongoDB Compass',
    connectTime: '2026-09-30 07:00:00',
    disconnectTime: 'En Conexión Activa',
    duration: '1h 03m',
    totalTransactions: 810,
    ioVolumeMb: 210.0,
    peakMemoryMb: 280,
    terminationStatus: 'ACTIVE_NOW',
  },
];
