import { Host } from '../types';

export interface TablespaceData {
  name: string;
  type: 'PERMANENT' | 'TEMPORARY' | 'UNDO';
  totalMb: number;
  usedMb: number;
  freeMb: number;
  usedPercent: number;
  autoextend: boolean;
  status: 'ONLINE' | 'OFFLINE' | 'READONLY';
  datafilesCount: number;
}

export interface SqlStatementData {
  sqlId: string;
  planHash: string;
  executions: number;
  elapsedSec: number;
  cpuSec: number;
  bufferGets: number;
  diskReads: number;
  rowsProcessed: number;
  module: string;
  optimizerCost: number;
  sqlText: string;
  planText: string[];
}

export interface ActiveSessionData {
  sidSerial: string;
  spid: string;
  username: string;
  machine: string;
  program: string;
  status: 'ACTIVE' | 'INACTIVE' | 'KILLED';
  waitEvent: string;
  waitClass: string;
  secondsInWait: number;
  sqlId?: string;
  blockingSid?: string;
  logonTime: string;
  instId?: number;
}

export interface BackupJobData {
  jobId: number;
  sessionKey: number;
  status: 'COMPLETED' | 'RUNNING' | 'FAILED' | 'WARNING';
  inputType: string;
  startTime: string;
  endTime: string;
  elapsedMinutes: number;
  outputSize: string;
  compressionRatio: string;
  pieceName: string;
}

export interface DbParameterData {
  name: string;
  value: string;
  isDefault: boolean;
  isDynamic: boolean;
  description: string;
}

export interface ClusterNodeData {
  nodeId: number;
  name: string;
  ip: string;
  status: 'ONLINE' | 'OFFLINE' | 'EVICTED' | 'DEGRADED';
  role: string;
  cpuUsage: number;
  ramUsage: number;
  interconnectLatencyMs: number;
  vip: string;
  scanIp?: string;
}

export interface ReplicationData {
  topology: string;
  primaryNode: string;
  standbyNode: string;
  role: string;
  protectionMode: string;
  transportLag: string;
  applyLag: string;
  mrpStatus: string;
  lastSequenceReceived: number;
  lastSequenceApplied: number;
  brokerStatus: string;
}

export interface UserSecurityData {
  username: string;
  accountStatus: 'OPEN' | 'LOCKED' | 'EXPIRED' | 'EXPIRED & LOCKED';
  profile: string;
  defaultTablespace: string;
  isSysdba: boolean;
  createdDate: string;
  expiryDate: string;
  lastLogin: string;
  roles?: string[];
}

export interface InvalidObjectData {
  owner: string;
  objectName: string;
  objectType: string;
  status: 'INVALID';
  created: string;
  lastDdl: string;
}

export interface LogEntryData {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
  facility: string;
  message: string;
}

export interface CdbPdbData {
  conId: number;
  name: string;
  openMode: 'READ WRITE' | 'READ ONLY' | 'MOUNTED' | 'RESTRICTED';
  restricted: 'YES' | 'NO';
  totalSizeGb: number;
  sizeGb?: string;
  recoveryStatus: string;
  vectorIndexCount?: number;
  vectorIndexesCount?: number;
}

export interface OracleInstanceData {
  instId: number;
  instanceName: string;
  hostName: string;
  version: string;
  status: 'OPEN' | 'MOUNTED' | 'STARTED' | 'SHUTDOWN';
  archiver: 'STARTED' | 'STOPPED';
  logins: 'ALLOWED' | 'RESTRICTED';
  startupTime: string;
  oracleHome: string;
}

export interface WaitClassData {
  waitClass: string;
  totalWaits: number;
  timeWaitedSec: number;
  avgWaitMs: number;
  pctDbTime: number;
}

export interface SystemEventData {
  event: string;
  waitClass: string;
  totalWaits: number;
  timeWaitedSec: number;
  avgWaitMs: number;
}

export interface ThroughputMetricData {
  metricName: string;
  value: number;
  unit: string;
  status: 'OPTIMAL' | 'HIGH' | 'ATTENTION';
}

export interface SgaPgaStatData {
  pool: string;
  name: string;
  sizeMb: number;
}

export interface AsmDiskgroupData {
  groupNumber: number;
  name: string;
  state: 'MOUNTED' | 'DISMOUNTED' | 'CONNECTED';
  redundancy: 'NORMAL' | 'HIGH' | 'EXTERN';
  totalGb: number;
  freeGb: number;
  usableGb: number;
  pctUsed: number;
  votingFiles: 'Y' | 'N';
}

export interface AuditRecordData {
  timestamp: string;
  dbUser: string;
  actionName: string;
  returnCode: number;
  objectSchema: string;
  objectName: string;
  clientProgram: string;
  policy: string;
}

export interface HealthScoreDomain {
  domain: string;
  score: number;
  status: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
  observations: string;
}

export interface AiVector23aiData {
  indexName: string;
  tableName: string;
  columnName: string;
  vectorDimension: number;
  distanceMetric: 'COSINE' | 'EUCLIDEAN' | 'DOT';
  indexType: 'HNSW' | 'IVF_FLAT';
  memoryMb: number;
  status: 'VALID' | 'BUILDING';
}

export interface PatchInventoryData {
  patchId: string;
  patchUid: string;
  patchType: string;
  action: 'APPLY' | 'ROLLBACK';
  status: 'SUCCESS' | 'WITH_ERRORS';
  actionTime: string;
  description: string;
}

export interface StaleStatsData {
  owner: string;
  tableName: string;
  partitionName?: string;
  numRows: number;
  lastAnalyzed: string;
  staleStats: 'YES' | 'NO';
}

export interface LongopsData {
  sid: number;
  serial: number;
  opname: string;
  target: string;
  sofar: number;
  totalwork: number;
  units: string;
  pctDone: number;
  elapsedSec: number;
  timeRemainingSec: number;
  message: string;
}

export interface DbGrowthTrendPoint {
  date: string;
  timestamp: string;
  totalSizeGb: number;
  dataSizeGb: number;
  indexSizeGb: number;
  tempUndoGb: number;
  redoWalGb: number;
  growthDeltaMb: number;
  forecastGb?: number;
}

export interface DbHistoricalLatencyPoint {
  time: string;
  timestamp: string;
  avgLatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  ioWaitMs: number;
  lockWaitMs: number;
  cpuWaitMs: number;
  tps: number;
  activeSessions: number;
  bufferHitRatio: number;
}

export interface StorageForecastSummary {
  currentSizeGb: number;
  usedSizeGb: number;
  freeAllocatedGb: number;
  avgGrowthRateGbMonth: number;
  daysUntilFull: number;
  recommendedDate: string;
  growthPctLast30d: number;
  slaTargetMs: number;
  p99SpikeCount: number;
}

// =========================================================================
// MOCK GENERATOR FUNCTIONS
// =========================================================================

export function getMockTablespaces(host: Host): TablespaceData[] {
  const isLarge = host.peso_db?.includes('TB');
  const factor = isLarge ? 500 : 50;

  if (host.motor === 'POSTGRESQL') {
    return [
      { name: 'pg_default', type: 'PERMANENT', totalMb: factor * 1024, usedMb: Math.round(factor * 1024 * 0.74), freeMb: Math.round(factor * 1024 * 0.26), usedPercent: 74.0, autoextend: true, status: 'ONLINE', datafilesCount: 8 },
      { name: 'pg_global', type: 'PERMANENT', totalMb: 16384, usedMb: 12400, freeMb: 3984, usedPercent: 75.7, autoextend: true, status: 'ONLINE', datafilesCount: 2 },
      { name: 'tbl_finance_data', type: 'PERMANENT', totalMb: factor * 1536, usedMb: Math.round(factor * 1536 * 0.88), freeMb: Math.round(factor * 1536 * 0.12), usedPercent: 88.0, autoextend: true, status: 'ONLINE', datafilesCount: 16 },
      { name: 'tbl_finance_idx', type: 'PERMANENT', totalMb: factor * 512, usedMb: Math.round(factor * 512 * 0.79), freeMb: Math.round(factor * 512 * 0.21), usedPercent: 79.0, autoextend: true, status: 'ONLINE', datafilesCount: 8 },
      { name: 'tbl_audit_logs', type: 'PERMANENT', totalMb: 64000, usedMb: 42000, freeMb: 22000, usedPercent: 65.6, autoextend: true, status: 'ONLINE', datafilesCount: 4 },
      { name: 'tbl_temp_work', type: 'TEMPORARY', totalMb: 48000, usedMb: 9600, freeMb: 38400, usedPercent: 20.0, autoextend: true, status: 'ONLINE', datafilesCount: 2 },
    ];
  }

  if (host.motor === 'MYSQL' || host.motor === 'MARIADB') {
    return [
      { name: 'innodb_system (ibdata1)', type: 'PERMANENT', totalMb: 32000, usedMb: 24500, freeMb: 7500, usedPercent: 76.5, autoextend: true, status: 'ONLINE', datafilesCount: 1 },
      { name: 'app_billing_innodb', type: 'PERMANENT', totalMb: factor * 1200, usedMb: Math.round(factor * 1200 * 0.82), freeMb: Math.round(factor * 1200 * 0.18), usedPercent: 82.0, autoextend: true, status: 'ONLINE', datafilesCount: 12 },
      { name: 'app_orders_innodb', type: 'PERMANENT', totalMb: factor * 800, usedMb: Math.round(factor * 800 * 0.71), freeMb: Math.round(factor * 800 * 0.29), usedPercent: 71.0, autoextend: true, status: 'ONLINE', datafilesCount: 8 },
      { name: 'app_customer_innodb', type: 'PERMANENT', totalMb: factor * 400, usedMb: Math.round(factor * 400 * 0.65), freeMb: Math.round(factor * 400 * 0.35), usedPercent: 65.0, autoextend: true, status: 'ONLINE', datafilesCount: 4 },
      { name: 'innodb_temporary (ibtmp1)', type: 'TEMPORARY', totalMb: 32000, usedMb: 4800, freeMb: 27200, usedPercent: 15.0, autoextend: true, status: 'ONLINE', datafilesCount: 1 },
      { name: 'innodb_undo (undo_001..002)', type: 'UNDO', totalMb: 16000, usedMb: 3200, freeMb: 12800, usedPercent: 20.0, autoextend: true, status: 'ONLINE', datafilesCount: 2 },
    ];
  }

  if (host.motor === 'MONGODB') {
    return [
      { name: 'billing_catalog (WiredTiger)', type: 'PERMANENT', totalMb: factor * 1100, usedMb: Math.round(factor * 1100 * 0.78), freeMb: Math.round(factor * 1100 * 0.22), usedPercent: 78.0, autoextend: true, status: 'ONLINE', datafilesCount: 10 },
      { name: 'orders_timeseries (WiredTiger)', type: 'PERMANENT', totalMb: factor * 900, usedMb: Math.round(factor * 900 * 0.85), freeMb: Math.round(factor * 900 * 0.15), usedPercent: 85.0, autoextend: true, status: 'ONLINE', datafilesCount: 8 },
      { name: 'customers_profiles', type: 'PERMANENT', totalMb: factor * 450, usedMb: Math.round(factor * 450 * 0.60), freeMb: Math.round(factor * 450 * 0.40), usedPercent: 60.0, autoextend: true, status: 'ONLINE', datafilesCount: 4 },
      { name: 'audit_events_capped', type: 'PERMANENT', totalMb: 64000, usedMb: 60000, freeMb: 4000, usedPercent: 93.8, autoextend: true, status: 'ONLINE', datafilesCount: 2 },
      { name: 'local.oplog.rs', type: 'UNDO', totalMb: 128000, usedMb: 96000, freeMb: 32000, usedPercent: 75.0, autoextend: true, status: 'ONLINE', datafilesCount: 1 },
    ];
  }

  if (host.motor === 'SQL SERVER') {
    return [
      { name: 'PRIMARY (master.mdf)', type: 'PERMANENT', totalMb: 16384, usedMb: 11200, freeMb: 5184, usedPercent: 68.4, autoextend: true, status: 'ONLINE', datafilesCount: 1 },
      { name: 'FG_DATA_PROD (data1..4.ndf)', type: 'PERMANENT', totalMb: factor * 1400, usedMb: Math.round(factor * 1400 * 0.84), freeMb: Math.round(factor * 1400 * 0.16), usedPercent: 84.0, autoextend: true, status: 'ONLINE', datafilesCount: 4 },
      { name: 'FG_INDEX_PROD (idx1..2.ndf)', type: 'PERMANENT', totalMb: factor * 600, usedMb: Math.round(factor * 600 * 0.77), freeMb: Math.round(factor * 600 * 0.23), usedPercent: 77.0, autoextend: true, status: 'ONLINE', datafilesCount: 2 },
      { name: 'tempdb (tempdev1..8.ndf)', type: 'TEMPORARY', totalMb: 64000, usedMb: 14200, freeMb: 49800, usedPercent: 22.2, autoextend: true, status: 'ONLINE', datafilesCount: 8 },
      { name: 'TRANSACTION_LOG (log.ldf)', type: 'UNDO', totalMb: 48000, usedMb: 12800, freeMb: 35200, usedPercent: 26.7, autoextend: true, status: 'ONLINE', datafilesCount: 1 },
    ];
  }

  return [
    {
      name: 'SYSTEM',
      type: 'PERMANENT',
      totalMb: 32000,
      usedMb: 28450,
      freeMb: 3550,
      usedPercent: 88.9,
      autoextend: true,
      status: 'ONLINE',
      datafilesCount: 2,
    },
    {
      name: 'SYSAUX',
      type: 'PERMANENT',
      totalMb: 45000,
      usedMb: 39120,
      freeMb: 5880,
      usedPercent: 86.9,
      autoextend: true,
      status: 'ONLINE',
      datafilesCount: 3,
    },
    {
      name: 'USERS_DATA',
      type: 'PERMANENT',
      totalMb: factor * 1024,
      usedMb: Math.round(factor * 1024 * 0.76),
      freeMb: Math.round(factor * 1024 * 0.24),
      usedPercent: 76.0,
      autoextend: true,
      status: 'ONLINE',
      datafilesCount: 16,
    },
    {
      name: 'USERS_INDX',
      type: 'PERMANENT',
      totalMb: Math.round(factor * 512),
      usedMb: Math.round(factor * 512 * 0.82),
      freeMb: Math.round(factor * 512 * 0.18),
      usedPercent: 82.0,
      autoextend: true,
      status: 'ONLINE',
      datafilesCount: 8,
    },
    {
      name: 'UNDOTBS1',
      type: 'UNDO',
      totalMb: 64000,
      usedMb: 22400,
      freeMb: 41600,
      usedPercent: 35.0,
      autoextend: true,
      status: 'ONLINE',
      datafilesCount: 4,
    },
    {
      name: 'TEMP',
      type: 'TEMPORARY',
      totalMb: 64000,
      usedMb: 12800,
      freeMb: 51200,
      usedPercent: 20.0,
      autoextend: true,
      status: 'ONLINE',
      datafilesCount: 4,
    },
    {
      name: 'APP_TRANSACTIONS',
      type: 'PERMANENT',
      totalMb: factor * 1536,
      usedMb: Math.round(factor * 1536 * 0.94),
      freeMb: Math.round(factor * 1536 * 0.06),
      usedPercent: 94.2,
      autoextend: true,
      status: 'ONLINE',
      datafilesCount: 24,
    },
    {
      name: 'APP_AUDIT_LOG',
      type: 'PERMANENT',
      totalMb: 128000,
      usedMb: 61440,
      freeMb: 66560,
      usedPercent: 48.0,
      autoextend: true,
      status: 'ONLINE',
      datafilesCount: 6,
    },
  ];
}

export function getMockTopSql(host: Host): SqlStatementData[] {
  const is23ai = host.version.includes('23');

  if (host.motor === 'POSTGRESQL') {
    return [
      {
        sqlId: 'pg_stmt_19481',
        planHash: 'hash_819284102',
        executions: 284102,
        elapsedSec: 218.4,
        cpuSec: 195.2,
        bufferGets: 4120980,
        diskReads: 840,
        rowsProcessed: 284102,
        module: 'pg_billing_worker',
        optimizerCost: 38,
        sqlText: `SELECT f.id, f.customer_id, f.amount, c.company_name\nFROM invoices f\nJOIN customers c ON f.customer_id = c.id\nWHERE f.status = 'PENDING' AND f.due_date <= CURRENT_DATE\nORDER BY f.created_at DESC LIMIT 50;`,
        planText: [
          'Limit  (cost=38.45..38.58 rows=50 width=84)',
          '  ->  Sort  (cost=38.45..39.12 rows=270 width=84)',
          '        Sort Key: f.created_at DESC',
          '        ->  Nested Loop  (cost=0.56..28.14 rows=270 width=84)',
          '              ->  Index Scan using idx_invoices_status on invoices f  (cost=0.28..12.45 rows=270 width=48)',
          '                    Index Cond: ((status)::text = \'PENDING\'::text)',
          '                    Filter: (due_date <= CURRENT_DATE)',
          '              ->  Index Scan using pk_customers on customers c  (cost=0.28..0.58 rows=1 width=36)',
          '                    Index Cond: (id = f.customer_id)',
        ],
      },
      {
        sqlId: 'pg_stmt_88491',
        planHash: 'hash_994810291',
        executions: 12040,
        elapsedSec: 890.1,
        cpuSec: 740.5,
        bufferGets: 18492000,
        diskReads: 92400,
        rowsProcessed: 12040,
        module: 'pg_account_api',
        optimizerCost: 142,
        sqlText: `UPDATE accounts\nSET balance = balance - $1, updated_at = NOW()\nWHERE id = $2 AND balance >= $1 RETURNING id, balance;`,
        planText: [
          'Update on accounts  (cost=0.42..8.44 rows=1 width=40)',
          '  ->  Index Scan using pk_accounts on accounts  (cost=0.42..8.44 rows=1 width=40)',
          '        Index Cond: (id = $2)',
          '        Filter: (balance >= $1)',
        ],
      },
      {
        sqlId: 'pg_stmt_31049',
        planHash: 'hash_449102847',
        executions: 320,
        elapsedSec: 1420.0,
        cpuSec: 1100.8,
        bufferGets: 49102000,
        diskReads: 840100,
        rowsProcessed: 94000,
        module: 'pg_analytics_etl',
        optimizerCost: 3120,
        sqlText: `INSERT INTO daily_sales_summary (store_id, product_id, sale_month, qty, total)\nSELECT store_id, product_id, date_trunc('month', sale_date), SUM(quantity), SUM(total_amount)\nFROM sales\nWHERE sale_date >= NOW() - INTERVAL '30 days'\nGROUP BY store_id, product_id, date_trunc('month', sale_date);`,
        planText: [
          'HashAggregate  (cost=3120.40..3450.80 rows=94000 width=48)',
          '  Group Key: store_id, product_id, date_trunc(\'month\'::text, sale_date)',
          '  ->  Seq Scan on sales  (cost=0.00..2480.00 rows=380000 width=32)',
          '        Filter: (sale_date >= (now() - \'30 days\'::interval))',
        ],
      },
    ];
  }

  if (host.motor === 'MYSQL' || host.motor === 'MARIADB') {
    return [
      {
        sqlId: 'my_digest_84920',
        planHash: 'plan_my_019482',
        executions: 310490,
        elapsedSec: 184.2,
        cpuSec: 160.1,
        bufferGets: 3840190,
        diskReads: 420,
        rowsProcessed: 310490,
        module: 'mysql-node-pool',
        optimizerCost: 28,
        sqlText: `SELECT o.order_id, o.created_at, o.total_amount, u.email, u.name\nFROM orders o\nINNER JOIN users u ON o.user_id = u.user_id\nWHERE o.status = 'PROCESSING'\nORDER BY o.order_id DESC LIMIT 25;`,
        planText: [
          '{ "query_block": { "select_id": 1, "cost_info": { "query_cost": "28.40" }, "nested_loop": [',
          '  { "table": { "table_name": "o", "access_type": "ref", "possible_keys": ["idx_status"], "key": "idx_status", "key_length": "34", "ref": ["const"], "rows_examined_per_scan": 25, "rows_produced_per_join": 25 } },',
          '  { "table": { "table_name": "u", "access_type": "eq_ref", "possible_keys": ["PRIMARY"], "key": "PRIMARY", "key_length": "4", "ref": ["db.o.user_id"], "rows_examined_per_scan": 1, "rows_produced_per_join": 25 } }',
          '] } }',
        ],
      },
      {
        sqlId: 'my_digest_41029',
        planHash: 'plan_my_948102',
        executions: 45000,
        elapsedSec: 410.5,
        cpuSec: 380.2,
        bufferGets: 9284000,
        diskReads: 1400,
        rowsProcessed: 45000,
        module: 'payment_gateway_svc',
        optimizerCost: 52,
        sqlText: `UPDATE customer_wallets\nSET balance = balance - 150.00, updated_at = NOW()\nWHERE wallet_id = 94810 AND balance >= 150.00;`,
        planText: [
          'Update on customer_wallets using unique index PRIMARY (wallet_id=94810), Rows examined: 1, Rows updated: 1 (Cost: 1.00)',
        ],
      },
    ];
  }

  if (host.motor === 'MONGODB') {
    return [
      {
        sqlId: 'mql_orders_agg_01',
        planHash: 'ixscan_orders_status_date',
        executions: 184900,
        elapsedSec: 142.1,
        cpuSec: 128.4,
        bufferGets: 2490100,
        diskReads: 310,
        rowsProcessed: 184900,
        module: 'express-mongoose-api',
        optimizerCost: 15,
        sqlText: `db.orders.aggregate([\n  { $match: { status: "PAID", createdAt: { $gte: ISODate("2026-08-01T00:00:00Z") } } },\n  { $group: { _id: "$customerId", totalSpent: { $sum: "$total" }, orderCount: { $sum: 1 } } },\n  { $sort: { totalSpent: -1 } },\n  { $limit: 20 }\n]);`,
        planText: [
          '{',
          '  "stage": "LIMIT",',
          '  "limitAmount": 20,',
          '  "inputStage": {',
          '    "stage": "SORT",',
          '    "inputStage": {',
          '      "stage": "FETCH",',
          '      "inputStage": { "stage": "IXSCAN", "keyPattern": { "status": 1, "createdAt": -1 }, "indexName": "idx_status_created" }',
          '    }',
          '  }',
          '}',
        ],
      },
    ];
  }

  if (host.motor === 'SQL SERVER') {
    return [
      {
        sqlId: 'tsql_0x481A982B',
        planHash: 'plan_tsql_928410294',
        executions: 240190,
        elapsedSec: 198.5,
        cpuSec: 175.2,
        bufferGets: 6840190,
        diskReads: 950,
        rowsProcessed: 240190,
        module: 'EnterpriseBillingService.exe',
        optimizerCost: 32,
        sqlText: `SELECT TOP (50) i.InvoiceID, i.InvoiceDate, i.TotalAmount, c.CustomerName, c.TaxCode\nFROM dbo.Invoices AS i WITH (NOLOCK)\nINNER JOIN dbo.Customers AS c ON i.CustomerID = c.CustomerID\nWHERE i.Status = N'PENDING' AND i.DueDate <= GETDATE()\nORDER BY i.InvoiceDate DESC;`,
        planText: [
          '  |--Top(TOP EXPRESSION:((50)))',
          '       |--Nested Loops(Inner Join, OUTER REFERENCES:([i].[CustomerID]))',
          '            |--Index Scan(OBJECT:([dbo].[Invoices].[IX_Invoices_Status_Date] AS [i]), ORDERED FORWARD)',
          '            |--Clustered Index Seek(OBJECT:([dbo].[Customers].[PK_Customers] AS [c]), SEEK:([c].[CustomerID]=[dbo].[Invoices].[CustomerID]))',
        ],
      },
    ];
  }

  const list: SqlStatementData[] = [
    {
      sqlId: '3f7k8q29m01b4',
      planHash: '2847192841',
      executions: 145209,
      elapsedSec: 412.8,
      cpuSec: 368.2,
      bufferGets: 8940120,
      diskReads: 14209,
      rowsProcessed: 145209,
      module: 'BILLING_BATCH_SVC',
      optimizerCost: 45,
      sqlText: `SELECT f.id_factura, f.fecha_emision, f.monto_total, c.razon_social, c.rfc\nFROM tbl_facturacion f\nINNER JOIN tbl_clientes c ON f.id_cliente = c.id_cliente\nWHERE f.estado = 'PENDIENTE' AND f.fecha_vencimiento <= SYSDATE\nORDER BY f.fecha_emision DESC`,
      planText: [
        'Plan hash value: 2847192841',
        '---------------------------------------------------------------------------------------------',
        '| Id  | Operation                     | Name            | Rows  | Bytes | Cost (%CPU)| Time     |',
        '---------------------------------------------------------------------------------------------',
        '|   0 | SELECT STATEMENT              |                 |   450 | 45000 |    45   (0)| 00:00:01 |',
        '|   1 |  SORT ORDER BY                |                 |   450 | 45000 |    45   (0)| 00:00:01 |',
        '|   2 |   NESTED LOOPS                |                 |   450 | 45000 |    44   (0)| 00:00:01 |',
        '|   3 |    TABLE ACCESS BY INDEX ROWID| TBL_FACTURACION |   450 | 31500 |    22   (0)| 00:00:01 |',
        '|*  4 |     INDEX RANGE SCAN          | IDX_FACT_ESTADO |   450 |       |     3   (0)| 00:00:01 |',
        '|   5 |    TABLE ACCESS BY INDEX ROWID| TBL_CLIENTES    |     1 |    30 |     1   (0)| 00:00:01 |',
        '|*  6 |     INDEX UNIQUE SCAN         | PK_CLIENTES     |     1 |       |     0   (0)| 00:00:01 |',
        '---------------------------------------------------------------------------------------------',
        'Predicate Information (identified by operation id):',
        '   4 - access("F"."ESTADO"=\'PENDIENTE\')',
        '   6 - access("F"."ID_CLIENTE"="C"."ID_CLIENTE")',
      ],
    },
    {
      sqlId: '9a2b5c8d1e4f7',
      planHash: '1948271049',
      executions: 9840,
      elapsedSec: 1240.5,
      cpuSec: 980.1,
      bufferGets: 45209800,
      diskReads: 384020,
      rowsProcessed: 8940,
      module: 'CORE_PAYMENT_API',
      optimizerCost: 1280,
      sqlText: `UPDATE tbl_cuentas_saldo\nSET saldo_disponible = saldo_disponible - :monto,\n    fecha_ultima_transaccion = SYSDATE\nWHERE id_cuenta = :id_cuenta AND saldo_disponible >= :monto`,
      planText: [
        'Plan hash value: 1948271049',
        '---------------------------------------------------------------------------------------------',
        '| Id  | Operation          | Name              | Rows  | Bytes | Cost (%CPU)| Time     |',
        '---------------------------------------------------------------------------------------------',
        '|   0 | UPDATE STATEMENT   |                   |     1 |    32 |     3   (0)| 00:00:01 |',
        '|   1 |  UPDATE            | TBL_CUENTAS_SALDO |       |       |            |          |',
        '|*  2 |   INDEX UNIQUE SCAN| PK_CUENTAS_SALDO  |     1 |    32 |     2   (0)| 00:00:01 |',
        '---------------------------------------------------------------------------------------------',
      ],
    },
    {
      sqlId: '7h1k4m9p2r5t8',
      planHash: '3948172938',
      executions: 450,
      elapsedSec: 2890.2,
      cpuSec: 2100.4,
      bufferGets: 92840100,
      diskReads: 1492000,
      rowsProcessed: 124000,
      module: 'DWH_ETL_EXTRACTION',
      optimizerCost: 4520,
      sqlText: `INSERT /*+ APPEND */ INTO dwh_resumen_ventas_mes\nSELECT p.id_sucursal, p.id_producto, TRUNC(v.fecha, 'MM'), SUM(v.cantidad), SUM(v.total)\nFROM tbl_ventas v\nJOIN tbl_productos p ON v.id_producto = p.id_producto\nWHERE v.fecha >= ADD_MONTHS(TRUNC(SYSDATE, 'MM'), -1)\nGROUP BY p.id_sucursal, p.id_producto, TRUNC(v.fecha, 'MM')`,
      planText: [
        'Plan hash value: 3948172938',
        '---------------------------------------------------------------------------------------------',
        '| Id  | Operation              | Name          | Rows  | Bytes | Cost (%CPU)| Time     |',
        '---------------------------------------------------------------------------------------------',
        '|   0 | INSERT STATEMENT       |               |  124K |  8.4M |  4520   (4)| 00:00:02 |',
        '|   1 |  LOAD AS SELECT        |               |       |       |            |          |',
        '|   2 |   HASH GROUP BY        |               |  124K |  8.4M |  4520   (4)| 00:00:02 |',
        '|*  3 |    HASH JOIN           |               |  580K |   24M |  3980   (3)| 00:00:02 |',
        '|   4 |     TABLE ACCESS FULL  | TBL_PRODUCTOS | 25000 |  500K |   120   (0)| 00:00:01 |',
        '|*  5 |     TABLE ACCESS FULL  | TBL_VENTAS    |  580K |   14M |  3850   (3)| 00:00:02 |',
        '---------------------------------------------------------------------------------------------',
      ],
    },
    {
      sqlId: '1z8y7x6w5v4u3',
      planHash: '4019284710',
      executions: 84900,
      elapsedSec: 98.4,
      cpuSec: 89.1,
      bufferGets: 1289400,
      diskReads: 320,
      rowsProcessed: 84900,
      module: 'AUTH_SERVICE',
      optimizerCost: 2,
      sqlText: `SELECT id_usuario, username, hash_password, salt, activo, intentos_fallidos\nFROM tbl_seguridad_usuarios\nWHERE username = UPPER(:usr_login) AND activo = 1`,
      planText: [
        'Plan hash value: 4019284710',
        '---------------------------------------------------------------------------------------------',
        '| Id  | Operation                   | Name               | Rows  | Bytes | Cost (%CPU)|',
        '---------------------------------------------------------------------------------------------',
        '|   0 | SELECT STATEMENT            |                    |     1 |    45 |     2   (0)|',
        '|   1 |  TABLE ACCESS BY INDEX ROWID| TBL_SEGURIDAD_USR  |     1 |    45 |     2   (0)|',
        '|*  2 |   INDEX UNIQUE SCAN         | UK_SEG_USERNAME    |     1 |       |     1   (0)|',
        '---------------------------------------------------------------------------------------------',
      ],
    },
  ];

  if (is23ai) {
    list.unshift({
      sqlId: '23ai_vec_search_01',
      planHash: '9840182741',
      executions: 24500,
      elapsedSec: 18.4,
      cpuSec: 16.1,
      bufferGets: 412000,
      diskReads: 120,
      rowsProcessed: 245000,
      module: 'AI_SEARCH_API',
      optimizerCost: 12,
      sqlText: `SELECT doc_id, title, VECTOR_DISTANCE(embedding_vector, :query_vec, COSINE) as score\nFROM kb_knowledge_vectors\nORDER BY score ASC FETCH FIRST 10 ROWS ONLY`,
      planText: [
        'Plan hash value: 9840182741',
        '---------------------------------------------------------------------------------------------',
        '| Id  | Operation                   | Name                 | Rows  | Bytes | Cost (%CPU)|',
        '---------------------------------------------------------------------------------------------',
        '|   0 | SELECT STATEMENT            |                      |    10 |  1200 |    12   (0)|',
        '|   1 |  VECTOR INDEX HNSW SEARCH   | VEC_IDX_KB_EMBEDDING |    10 |  1200 |    12   (0)|',
        '---------------------------------------------------------------------------------------------',
      ],
    });
  }

  return list;
}

export function getMockActiveSessions(host: Host): ActiveSessionData[] {
  const isRac = host.rac === 'SI';

  if (host.motor === 'POSTGRESQL') {
    return [
      { sidSerial: 'pid: 28491', spid: '28491', username: 'postgres_app', machine: 'srv-app-pg01.corp', program: 'node-pg-pool v8.11', status: 'ACTIVE', waitEvent: 'DataFileRead', waitClass: 'IO', secondsInWait: 1, sqlId: 'pg_stmt_19481', logonTime: '2026-08-29 07:12:00', instId: 1 },
      { sidSerial: 'pid: 30192', spid: '30192', username: 'payments_user', machine: 'srv-app-pay02.corp', program: 'Go / pgx v5.4', status: 'ACTIVE', waitEvent: 'transactionid (RowLock)', waitClass: 'Lock', secondsInWait: 8, sqlId: 'pg_stmt_88491', blockingSid: 'pid: 29810', logonTime: '2026-08-29 08:30:10', instId: 1 },
      { sidSerial: 'pid: 29810', spid: '29810', username: 'payments_user', machine: 'srv-app-pay01.corp', program: 'Go / pgx v5.4', status: 'ACTIVE', waitEvent: 'WalWrite', waitClass: 'IO', secondsInWait: 1, sqlId: 'pg_stmt_88491', logonTime: '2026-08-29 08:29:55', instId: 1 },
      { sidSerial: 'pid: 31049', spid: '31049', username: 'etl_worker', machine: 'etl-node01.dmz', program: 'Python / psycopg3', status: 'ACTIVE', waitEvent: 'HashJoin', waitClass: 'CPU', secondsInWait: 0, sqlId: 'pg_stmt_31049', logonTime: '2026-08-29 14:00:00', instId: 1 },
    ];
  }

  if (host.motor === 'MYSQL' || host.motor === 'MARIADB') {
    return [
      { sidSerial: 'id: 10482', spid: '10482', username: 'app_billing', machine: 'srv-web01.corp', program: 'mysql-connector-java 8.2', status: 'ACTIVE', waitEvent: 'Sending data', waitClass: 'Execution', secondsInWait: 2, sqlId: 'my_digest_84920', logonTime: '2026-08-29 06:14:22', instId: 1 },
      { sidSerial: 'id: 10483', spid: '10483', username: 'app_orders', machine: 'srv-web02.corp', program: 'Go-MySQL-Driver', status: 'ACTIVE', waitEvent: 'Waiting for table metadata lock', waitClass: 'Lock', secondsInWait: 5, sqlId: 'my_digest_41029', blockingSid: 'id: 10480', logonTime: '2026-08-29 08:30:00', instId: 1 },
      { sidSerial: 'id: 10480', spid: '10480', username: 'dba_admin', machine: host.hostname, program: 'mysql client CLI', status: 'ACTIVE', waitEvent: 'Updating', waitClass: 'InnoDB', secondsInWait: 1, sqlId: 'my_digest_41029', logonTime: '2026-08-29 08:20:00', instId: 1 },
    ];
  }

  if (host.motor === 'MONGODB') {
    return [
      { sidSerial: 'op: 98401', spid: '98401', username: 'mongo_app_user', machine: 'srv-k8s-node04.corp', program: 'MongoDB Node Driver v6.3', status: 'ACTIVE', waitEvent: 'WiredTiger cache read', waitClass: 'Storage', secondsInWait: 0, sqlId: 'mql_orders_agg_01', logonTime: '2026-08-29 04:00:00', instId: 1 },
      { sidSerial: 'op: 98402', spid: '98402', username: 'mongo_sync', machine: 'srv-k8s-node02.corp', program: 'MongoDB PyMongo', status: 'ACTIVE', waitEvent: 'Oplog fetch', waitClass: 'Replication', secondsInWait: 0, sqlId: 'mql_orders_agg_01', logonTime: '2026-08-29 04:00:00', instId: 2 },
    ];
  }

  if (host.motor === 'SQL SERVER') {
    return [
      { sidSerial: 'spid: 72', spid: '72', username: 'sa_billing', machine: 'srv-app-win01.corp', program: 'Microsoft.Data.SqlClient', status: 'ACTIVE', waitEvent: 'PAGEIOLATCH_SH', waitClass: 'Disk I/O', secondsInWait: 1, sqlId: 'tsql_0x481A982B', logonTime: '2026-08-29 06:14:22', instId: 1 },
      { sidSerial: 'spid: 88', spid: '88', username: 'sa_orders', machine: 'srv-app-win02.corp', program: '.NET SqlClient Data Provider', status: 'ACTIVE', waitEvent: 'LCK_M_X (Row Lock)', waitClass: 'Locks', secondsInWait: 11, sqlId: 'tsql_0x481A982B', blockingSid: 'spid: 64', logonTime: '2026-08-29 08:30:10', instId: 1 },
      { sidSerial: 'spid: 64', spid: '64', username: 'sa_orders', machine: 'srv-app-win01.corp', program: '.NET SqlClient Data Provider', status: 'ACTIVE', waitEvent: 'WRITELOG', waitClass: 'Log I/O', secondsInWait: 1, sqlId: 'tsql_0x481A982B', logonTime: '2026-08-29 08:29:55', instId: 1 },
    ];
  }

  const list: ActiveSessionData[] = [
    {
      sidSerial: '142,39481',
      spid: '28491',
      username: 'APP_BILLING',
      machine: 'srv-app-bill01.corp',
      program: 'JDBC Thin Client (BillingPool)',
      status: 'ACTIVE',
      waitEvent: 'db file sequential read',
      waitClass: 'User I/O',
      secondsInWait: 2,
      sqlId: '3f7k8q29m01b4',
      logonTime: '2026-08-29 06:14:22',
      instId: 1,
    },
    {
      sidSerial: '289,14920',
      spid: '30192',
      username: 'APP_PAYMENTS',
      machine: 'srv-app-pay02.corp',
      program: 'NodeJS microservice worker #4',
      status: 'ACTIVE',
      waitEvent: 'enq: TX - row lock contention',
      waitClass: 'Application',
      secondsInWait: 14,
      sqlId: '9a2b5c8d1e4f7',
      blockingSid: '412,28491',
      logonTime: '2026-08-29 08:30:10',
      instId: isRac ? 2 : 1,
    },
    {
      sidSerial: '412,28491',
      spid: '29810',
      username: 'APP_PAYMENTS',
      machine: 'srv-app-pay01.corp',
      program: 'NodeJS microservice worker #1',
      status: 'ACTIVE',
      waitEvent: 'log file sync',
      waitClass: 'Commit',
      secondsInWait: 1,
      sqlId: '9a2b5c8d1e4f7',
      logonTime: '2026-08-29 08:29:55',
      instId: 1,
    },
    {
      sidSerial: '56,40192',
      spid: '31049',
      username: 'ETL_ADMIN',
      machine: 'etl-worker-node3.dmz',
      program: 'Python / oracledb batch v2.1',
      status: 'ACTIVE',
      waitEvent: 'direct path write',
      waitClass: 'User I/O',
      secondsInWait: 0,
      sqlId: '7h1k4m9p2r5t8',
      logonTime: '2026-08-29 14:00:00',
      instId: isRac ? 2 : 1,
    },
    {
      sidSerial: '904,11829',
      spid: '32481',
      username: 'SYS',
      machine: host.hostname,
      program: 'sqlplus@' + host.hostname + ' (TNS V1-V3)',
      status: 'ACTIVE',
      waitEvent: 'SQL*Net message to client',
      waitClass: 'Network',
      secondsInWait: 0,
      sqlId: '1z8y7x6w5v4u3',
      logonTime: '2026-08-29 16:15:02',
      instId: 1,
    },
    {
      sidSerial: '33,29104',
      spid: '27102',
      username: 'MONITOR_JREM',
      machine: '10.100.8.93',
      program: 'JREM Enterprise Health Daemon',
      status: 'ACTIVE',
      waitEvent: 'CPU + Wait for CPU',
      waitClass: 'CPU',
      secondsInWait: 0,
      sqlId: '8p2k9m1b4v7x0',
      logonTime: '2026-08-29 00:00:01',
      instId: 1,
    },
  ];

  if (isRac) {
    list.push({
      sidSerial: '772,19842',
      spid: '34102',
      username: 'APP_ECOMMERCE',
      machine: 'srv-web-node04.corp',
      program: 'Spring Boot CartService',
      status: 'ACTIVE',
      waitEvent: 'gc cr block 2-way',
      waitClass: 'Cluster',
      secondsInWait: 1,
      sqlId: '3f7k8q29m01b4',
      logonTime: '2026-08-29 11:20:00',
      instId: 2,
    });
  }

  return list;
}

export function getMockBackupJobs(host: Host): BackupJobData[] {
  if (host.motor === 'POSTGRESQL') {
    return [
      { jobId: 201, sessionKey: 92841, status: 'COMPLETED', inputType: 'pgBackRest Full Backup', startTime: '2026-08-29 01:00:15', endTime: '2026-08-29 01:45:30', elapsedMinutes: 45.2, outputSize: '410.5 GB', compressionRatio: '2.8x (zstd)', pieceName: `20260829-010015F_pgbackrest` },
      { jobId: 200, sessionKey: 92810, status: 'COMPLETED', inputType: 'pgBackRest Diff Backup', startTime: '2026-08-29 14:00:00', endTime: '2026-08-29 14:08:20', elapsedMinutes: 8.3, outputSize: '24.1 GB', compressionRatio: '3.1x (zstd)', pieceName: `20260829-140000D_pgbackrest` },
    ];
  }
  if (host.motor === 'MYSQL' || host.motor === 'MARIADB') {
    return [
      { jobId: 301, sessionKey: 92841, status: 'COMPLETED', inputType: 'Mariabackup / MEB Full', startTime: '2026-08-29 01:00:00', endTime: '2026-08-29 01:38:00', elapsedMinutes: 38.0, outputSize: '320.0 GB', compressionRatio: '2.4x (lz4)', pieceName: `full_backup_20260829.xbstream` },
      { jobId: 300, sessionKey: 92810, status: 'COMPLETED', inputType: 'Binary Log Flush & Archive', startTime: '2026-08-29 15:00:00', endTime: '2026-08-29 15:01:10', elapsedMinutes: 1.1, outputSize: '4.8 GB', compressionRatio: '1.0x', pieceName: `binlog.000492.gz` },
    ];
  }
  if (host.motor === 'MONGODB') {
    return [
      { jobId: 401, sessionKey: 92841, status: 'COMPLETED', inputType: 'OpsManager Snapshot + Oplog', startTime: '2026-08-29 02:00:00', endTime: '2026-08-29 02:25:00', elapsedMinutes: 25.0, outputSize: '510.0 GB', compressionRatio: '3.2x (snappy)', pieceName: `mongodb_snap_20260829_0200` },
    ];
  }
  if (host.motor === 'SQL SERVER') {
    return [
      { jobId: 501, sessionKey: 92841, status: 'COMPLETED', inputType: 'BACKUP DATABASE FULL (Checksum)', startTime: '2026-08-29 01:30:00', endTime: '2026-08-29 02:15:00', elapsedMinutes: 45.0, outputSize: '620.0 GB', compressionRatio: '3.6x (Native)', pieceName: `${host.db}_FULL_20260829.bak` },
      { jobId: 500, sessionKey: 92810, status: 'COMPLETED', inputType: 'BACKUP LOG (15m cycle)', startTime: '2026-08-29 15:45:00', endTime: '2026-08-29 15:46:10', elapsedMinutes: 1.1, outputSize: '1.8 GB', compressionRatio: '4.0x', pieceName: `${host.db}_LOG_20260829_1545.trn` },
    ];
  }

  return [
    {
      jobId: 10482,
      sessionKey: 92841,
      status: 'COMPLETED',
      inputType: 'DB FULL + ARCHIVELOG',
      startTime: '2026-08-29 01:00:15',
      endTime: '2026-08-29 02:42:30',
      elapsedMinutes: 102,
      outputSize: '840.5 GB',
      compressionRatio: '3.4x (HIGH)',
      pieceName: `FULL_${host.db}_20260829_s92841_p1`,
    },
    {
      jobId: 10481,
      sessionKey: 92810,
      status: 'COMPLETED',
      inputType: 'ARCHIVELOG (15m cycle)',
      startTime: '2026-08-29 15:45:00',
      endTime: '2026-08-29 15:47:12',
      elapsedMinutes: 2.2,
      outputSize: '14.2 GB',
      compressionRatio: '4.1x',
      pieceName: `ARCH_${host.db}_20260829_s92810_p1`,
    },
    {
      jobId: 10480,
      sessionKey: 92790,
      status: 'COMPLETED',
      inputType: 'ARCHIVELOG (15m cycle)',
      startTime: '2026-08-29 15:30:00',
      endTime: '2026-08-29 15:32:05',
      elapsedMinutes: 2.1,
      outputSize: '12.8 GB',
      compressionRatio: '4.0x',
      pieceName: `ARCH_${host.db}_20260829_s92790_p1`,
    },
    {
      jobId: 10479,
      sessionKey: 92750,
      status: 'COMPLETED',
      inputType: 'INCR LEVEL 1 CUMULATIVE',
      startTime: '2026-08-28 22:00:00',
      endTime: '2026-08-28 22:45:10',
      elapsedMinutes: 45.1,
      outputSize: '142.0 GB',
      compressionRatio: '3.8x',
      pieceName: `INCR_${host.db}_20260828_s92750_p1`,
    },
    {
      jobId: 10478,
      sessionKey: 92710,
      status: 'COMPLETED',
      inputType: 'CONTROLFILE & SPFILE AUTOBACKUP',
      startTime: '2026-08-28 22:46:00',
      endTime: '2026-08-28 22:46:25',
      elapsedMinutes: 0.4,
      outputSize: '48.5 MB',
      compressionRatio: '1.0x',
      pieceName: 'c-384910294-20260828-01',
    },
  ];
}

export function getMockParameters(host: Host): DbParameterData[] {
  if (host.motor === 'POSTGRESQL') {
    return [
      { name: 'shared_buffers', value: '16GB', isDefault: false, isDynamic: false, description: 'Memory allocated for shared memory buffers' },
      { name: 'work_mem', value: '64MB', isDefault: false, isDynamic: true, description: 'Memory used by internal sort operations and hash tables' },
      { name: 'maintenance_work_mem', value: '2GB', isDefault: false, isDynamic: true, description: 'Memory for maintenance tasks (VACUUM, CREATE INDEX)' },
      { name: 'effective_cache_size', value: '48GB', isDefault: false, isDynamic: true, description: 'Planner estimate of memory available for disk caching' },
      { name: 'max_connections', value: '1500', isDefault: false, isDynamic: false, description: 'Maximum number of concurrent client connections' },
      { name: 'wal_level', value: 'replica', isDefault: false, isDynamic: false, description: 'WAL logging detail level for archiving and streaming replication' },
      { name: 'checkpoint_completion_target', value: '0.9', isDefault: false, isDynamic: true, description: 'Target duration of checkpoint as fraction of interval' },
      { name: 'autovacuum', value: 'on', isDefault: true, isDynamic: true, description: 'Automatic vacuum background daemon status' },
      { name: 'autovacuum_max_workers', value: '5', isDefault: false, isDynamic: false, description: 'Maximum concurrent autovacuum worker processes' },
      { name: 'synchronous_commit', value: 'on', isDefault: true, isDynamic: true, description: 'Current transaction synchronization level with disk/replica' },
      { name: 'random_page_cost', value: '1.1', isDefault: false, isDynamic: true, description: 'Planner cost of a non-sequentially fetched disk page (SSD optimized)' },
      { name: 'log_min_duration_statement', value: '1000', isDefault: false, isDynamic: true, description: 'Log statement if execution exceeds duration in milliseconds' },
    ];
  }

  if (host.motor === 'MYSQL') {
    return [
      { name: 'innodb_buffer_pool_size', value: '32G', isDefault: false, isDynamic: true, description: 'Memory buffer pool size for InnoDB table & index data' },
      { name: 'innodb_buffer_pool_instances', value: '8', isDefault: false, isDynamic: false, description: 'Number of buffer pool memory partitions' },
      { name: 'max_connections', value: '1200', isDefault: false, isDynamic: true, description: 'Maximum permitted number of simultaneous client connections' },
      { name: 'innodb_log_file_size', value: '2G', isDefault: false, isDynamic: false, description: 'Redo log size per log group file' },
      { name: 'innodb_flush_log_at_trx_commit', value: '1', isDefault: true, isDynamic: true, description: 'ACID compliance flush behavior on commit' },
      { name: 'binlog_format', value: 'ROW', isDefault: false, isDynamic: true, description: 'Binary logging replication record format' },
      { name: 'gtid_mode', value: 'ON', isDefault: false, isDynamic: true, description: 'Global Transaction Identifiers enforcement' },
      { name: 'enforce_gtid_consistency', value: 'ON', isDefault: false, isDynamic: true, description: 'Prevents execution of non-GTID safe statements' },
      { name: 'slow_query_log', value: 'ON', isDefault: false, isDynamic: true, description: 'Logs slow queries exceeding threshold' },
      { name: 'long_query_time', value: '1.000000', isDefault: false, isDynamic: true, description: 'Threshold in seconds for slow query log' },
    ];
  }

  if (host.motor === 'MARIADB') {
    return [
      { name: 'innodb_buffer_pool_size', value: '24G', isDefault: false, isDynamic: true, description: 'InnoDB memory buffer pool' },
      { name: 'wsrep_on', value: 'ON', isDefault: false, isDynamic: false, description: 'Galera Cluster replication engine active' },
      { name: 'wsrep_cluster_name', value: 'galera_prod_cluster', isDefault: false, isDynamic: false, description: 'Galera cluster identifier' },
      { name: 'wsrep_sst_method', value: 'mariabackup', isDefault: false, isDynamic: false, description: 'State Snapshot Transfer provisioning method' },
      { name: 'aria_pagecache_buffer_size', value: '4G', isDefault: false, isDynamic: false, description: 'Aria storage engine cache buffer' },
      { name: 'max_connections', value: '1000', isDefault: false, isDynamic: true, description: 'Max client connections' },
      { name: 'log_bin', value: 'ON', isDefault: false, isDynamic: false, description: 'Binary log enabled' },
    ];
  }

  if (host.motor === 'MONGODB') {
    return [
      { name: 'wiredTiger.engineConfig.cacheSizeGB', value: '32', isDefault: false, isDynamic: true, description: 'Maximum memory allocated to WiredTiger internal cache' },
      { name: 'net.maxIncomingConnections', value: '20000', isDefault: false, isDynamic: false, description: 'Maximum concurrent incoming network connections' },
      { name: 'operationProfiling.mode', value: 'slowOp', isDefault: false, isDynamic: true, description: 'Profiler captures slow queries' },
      { name: 'operationProfiling.slowOpThresholdMs', value: '100', isDefault: false, isDynamic: true, description: 'Threshold in ms to flag an operation as slow' },
      { name: 'replication.replSetName', value: 'rs0', isDefault: false, isDynamic: false, description: 'Replica Set cluster name' },
      { name: 'security.authorization', value: 'enabled', isDefault: false, isDynamic: false, description: 'Role-Based Access Control (RBAC)' },
      { name: 'storage.wiredTiger.collectionConfig.blockCompressor', value: 'snappy', isDefault: true, isDynamic: false, description: 'Default block compression algorithm' },
    ];
  }

  if (host.motor === 'SQL SERVER') {
    return [
      { name: 'max server memory (MB)', value: '65536', isDefault: false, isDynamic: true, description: 'Buffer pool upper memory limit in megabytes' },
      { name: 'min server memory (MB)', value: '8192', isDefault: false, isDynamic: true, description: 'Buffer pool minimum reserved memory' },
      { name: 'cost threshold for parallelism', value: '50', isDefault: false, isDynamic: true, description: 'Query cost threshold to spawn parallel threads' },
      { name: 'max degree of parallelism (MAXDOP)', value: '8', isDefault: false, isDynamic: true, description: 'Maximum worker threads per query execution' },
      { name: 'optimize for ad hoc workloads', value: '1', isDefault: false, isDynamic: true, description: 'Plan cache efficiency for single-use queries' },
      { name: 'backup compression default', value: '1', isDefault: false, isDynamic: true, description: 'Compress native backups by default' },
      { name: 'remote admin connections (DAC)', value: '1', isDefault: false, isDynamic: true, description: 'Dedicated Administrator Connection enabled' },
    ];
  }

  const is23ai = host.version.includes('23');
  const is11g = host.version.startsWith('11');

  const base: DbParameterData[] = [
    { name: 'db_name', value: host.db, isDefault: false, isDynamic: false, description: 'Database identifier string' },
    { name: 'sga_target', value: '48G', isDefault: false, isDynamic: true, description: 'Target size of the System Global Area' },
    { name: 'pga_aggregate_target', value: '16G', isDefault: false, isDynamic: true, description: 'Target aggregate PGA memory limit' },
    { name: 'memory_max_target', value: '0', isDefault: true, isDynamic: false, description: 'AMM limit (disabled for ASMM)' },
    { name: 'processes', value: '1500', isDefault: false, isDynamic: false, description: 'Maximum operating system user processes' },
    { name: 'sessions', value: '2304', isDefault: false, isDynamic: false, description: 'Derived total concurrent database sessions' },
    { name: 'open_cursors', value: '2000', isDefault: false, isDynamic: true, description: 'Maximum open cursors per session' },
    { name: 'undo_management', value: 'AUTO', isDefault: true, isDynamic: false, description: 'Automatic undo tablespace retention mode' },
    { name: 'undo_retention', value: '86400', isDefault: false, isDynamic: true, description: 'Undo retention minimum seconds (24h)' },
    { name: 'audit_trail', value: is11g ? 'DB, EXTENDED' : 'NONE (Unified Auditing Enabled)', isDefault: false, isDynamic: false, description: 'Database audit records generation destination' },
    { name: 'optimizer_mode', value: 'ALL_ROWS', isDefault: true, isDynamic: true, description: 'Cost-based optimizer goal' },
    { name: 'log_buffer', value: '268435456', isDefault: false, isDynamic: false, description: 'Redo log buffer memory size in bytes (256MB)' },
    { name: 'db_block_size', value: '8192', isDefault: true, isDynamic: false, description: 'Standard database block size in bytes (8KB)' },
    { name: 'cluster_database', value: host.rac === 'SI' ? 'TRUE' : 'FALSE', isDefault: false, isDynamic: false, description: 'Enable Oracle Real Application Clusters mode' },
    { name: 'db_create_file_dest', value: '+DATA', isDefault: false, isDynamic: true, description: 'Oracle Managed Files default ASM diskgroup' },
    { name: 'db_recovery_file_dest', value: '+RECO', isDefault: false, isDynamic: true, description: 'Fast Recovery Area default destination' },
    { name: 'db_recovery_file_dest_size', value: '500G', isDefault: false, isDynamic: true, description: 'FRA max allocation threshold' },
    { name: 'dg_broker_start', value: host.ha.includes('Data Guard') ? 'TRUE' : 'FALSE', isDefault: false, isDynamic: true, description: 'Data Guard Broker background daemon process' },
  ];

  if (is23ai) {
    base.push(
      { name: 'vector_memory_size', value: '8G', isDefault: false, isDynamic: true, description: 'Oracle 23ai AI Vector memory pool for HNSW index caching' },
      { name: 'inmemory_size', value: '16G', isDefault: false, isDynamic: true, description: 'Dual-format In-Memory Column Store' }
    );
  }

  return base;
}

export function getMockClusterNodes(host: Host): ClusterNodeData[] {
  const hostIp = host.ip || '192.168.1.10';
  const nextIp = (offset: number) => hostIp.replace(/(\d+)$/, (m) => String(Number(m) + offset));

  if (host.motor === 'POSTGRESQL') {
    return [
      { nodeId: 1, name: host.hostname + '-pg01', ip: hostIp, status: 'ONLINE', role: 'PATRONI LEADER', cpuUsage: 26.2, ramUsage: 62.1, interconnectLatencyMs: 0.20, vip: hostIp },
      { nodeId: 2, name: host.hostname + '-pg02', ip: nextIp(1), status: 'ONLINE', role: 'SYNC REPLICA (Streaming)', cpuUsage: 18.4, ramUsage: 54.0, interconnectLatencyMs: 0.22, vip: hostIp },
      { nodeId: 3, name: host.hostname + '-pg03', ip: nextIp(2), status: 'ONLINE', role: 'ASYNC REPLICA (Streaming)', cpuUsage: 14.1, ramUsage: 50.2, interconnectLatencyMs: 0.25, vip: hostIp },
    ];
  }

  if (host.motor === 'MARIADB') {
    return [
      { nodeId: 1, name: host.hostname + '-node01', ip: hostIp, status: 'ONLINE', role: 'GALERA PRIMARY (Synced)', cpuUsage: 31.0, ramUsage: 59.2, interconnectLatencyMs: 0.18, vip: hostIp },
      { nodeId: 2, name: host.hostname + '-node02', ip: nextIp(1), status: 'ONLINE', role: 'GALERA PEER (Synced)', cpuUsage: 29.5, ramUsage: 58.1, interconnectLatencyMs: 0.19, vip: hostIp },
      { nodeId: 3, name: host.hostname + '-node03', ip: nextIp(2), status: 'ONLINE', role: 'GALERA PEER (Synced)', cpuUsage: 27.8, ramUsage: 56.4, interconnectLatencyMs: 0.21, vip: hostIp },
    ];
  }

  if (host.motor === 'MYSQL') {
    return [
      { nodeId: 1, name: host.hostname + '-node01', ip: hostIp, status: 'ONLINE', role: 'GROUP REPLICATION PRIMARY', cpuUsage: 28.0, ramUsage: 61.2, interconnectLatencyMs: 0.15, vip: hostIp },
      { nodeId: 2, name: host.hostname + '-node02', ip: nextIp(1), status: 'ONLINE', role: 'GROUP REPLICATION SECONDARY', cpuUsage: 22.1, ramUsage: 55.4, interconnectLatencyMs: 0.16, vip: hostIp },
      { nodeId: 3, name: host.hostname + '-node03', ip: nextIp(2), status: 'ONLINE', role: 'GROUP REPLICATION SECONDARY', cpuUsage: 20.4, ramUsage: 53.0, interconnectLatencyMs: 0.18, vip: hostIp },
    ];
  }

  if (host.motor === 'MONGODB') {
    return [
      { nodeId: 1, name: host.hostname + ':27017', ip: hostIp, status: 'ONLINE', role: 'PRIMARY (Election Term 4)', cpuUsage: 33.5, ramUsage: 68.2, interconnectLatencyMs: 0.12, vip: hostIp },
      { nodeId: 2, name: host.hostname + '-sec01:27017', ip: nextIp(1), status: 'ONLINE', role: 'SECONDARY (Priority 1)', cpuUsage: 24.1, ramUsage: 60.1, interconnectLatencyMs: 0.15, vip: hostIp },
      { nodeId: 3, name: host.hostname + '-sec02:27017', ip: nextIp(2), status: 'ONLINE', role: 'SECONDARY (Priority 1)', cpuUsage: 21.0, ramUsage: 58.0, interconnectLatencyMs: 0.17, vip: hostIp },
    ];
  }

  if (host.motor === 'SQL SERVER') {
    return [
      { nodeId: 1, name: host.hostname + '\\SQL01', ip: hostIp, status: 'ONLINE', role: 'ALWAYS ON PRIMARY (Sync Commit)', cpuUsage: 30.2, ramUsage: 65.4, interconnectLatencyMs: 0.11, vip: hostIp },
      { nodeId: 2, name: host.hostname + '\\SQL02', ip: nextIp(1), status: 'ONLINE', role: 'ALWAYS ON SECONDARY (Sync Commit)', cpuUsage: 21.4, ramUsage: 59.0, interconnectLatencyMs: 0.14, vip: hostIp },
    ];
  }

  if (host.rac === 'SI') {
    return [
      {
        nodeId: 1,
        name: host.hostname + '-node01',
        ip: hostIp,
        status: 'ONLINE',
        role: 'ACTIVE MASTER (CRS Master)',
        cpuUsage: 28.4,
        ramUsage: 64.2,
        interconnectLatencyMs: 0.12,
        vip: '10.100.9.100',
        scanIp: '10.100.9.200 (SCAN-VIP1)',
      },
      {
        nodeId: 2,
        name: host.hostname + '-node02',
        ip: nextIp(1),
        status: 'ONLINE',
        role: 'ACTIVE PEER',
        cpuUsage: 31.8,
        ramUsage: 61.5,
        interconnectLatencyMs: 0.14,
        vip: '10.100.9.101',
        scanIp: '10.100.9.201 (SCAN-VIP2)',
      },
    ];
  }

  return [
    {
      nodeId: 1,
      name: host.hostname,
      ip: host.ip,
      status: 'ONLINE',
      role: 'STANDALONE (Single Instance)',
      cpuUsage: 34.5,
      ramUsage: 58.0,
      interconnectLatencyMs: 0.0,
      vip: host.ip,
    },
  ];
}

export function getMockReplication(host: Host): ReplicationData {
  if (host.motor === 'POSTGRESQL') {
    return {
      topology: 'PostgreSQL Streaming Replication (Physical WAL Slots)',
      primaryNode: host.hostname,
      standbyNode: host.hostname + '-stby01',
      role: host.db_role || 'PRIMARY',
      protectionMode: 'SYNCHRONOUS_COMMIT = ON',
      transportLag: '0 bytes (Real-time WAL sender)',
      applyLag: '0 ms',
      mrpStatus: 'STREAMING (LSN 0/1A94B20, Slot: stby_sub_slot01)',
      lastSequenceReceived: 104928,
      lastSequenceApplied: 104928,
      brokerStatus: 'HEALTHY (Patroni DCS etcd cluster active)',
    };
  }

  if (host.motor === 'MYSQL') {
    return {
      topology: 'MySQL GTID Group Replication',
      primaryNode: host.hostname,
      standbyNode: host.hostname + '-repl01',
      role: host.db_role || 'PRIMARY',
      protectionMode: 'AFTER_SYNC (Semi-Sync GTID)',
      transportLag: '0 seconds',
      applyLag: '0 seconds',
      mrpStatus: 'APPLYING (Executed_Gtid_Set: 3E11FA47-71CA-11E1-9E33:1-491024)',
      lastSequenceReceived: 491024,
      lastSequenceApplied: 491024,
      brokerStatus: 'ONLINE (InnoDB Cluster metadata synchronized)',
    };
  }

  if (host.motor === 'MARIADB') {
    return {
      topology: 'MariaDB Galera Synchronous Multi-Master Cluster',
      primaryNode: host.hostname + '-node01',
      standbyNode: host.hostname + '-node02',
      role: 'PRIMARY (Synced)',
      protectionMode: 'GALERA WSREP CERTIFICATION',
      transportLag: '0 ms (wsrep_local_recv_queue = 0)',
      applyLag: '0 ms',
      mrpStatus: 'SYNCED (wsrep_last_committed = 8940120)',
      lastSequenceReceived: 8940120,
      lastSequenceApplied: 8940120,
      brokerStatus: 'PRIMARY COMPONENT (wsrep_cluster_size = 3, Quorum OK)',
    };
  }

  if (host.motor === 'MONGODB') {
    return {
      topology: 'MongoDB Replica Set (rs0) Multi-Node',
      primaryNode: host.hostname + ':27017 (PRIMARY)',
      standbyNode: host.hostname + '-sec01:27017 (SECONDARY)',
      role: 'PRIMARY',
      protectionMode: 'MAJORITY WRITE CONCERN (w: "majority")',
      transportLag: '0 seconds (Oplog buffer lag 0ms)',
      applyLag: '0 seconds',
      mrpStatus: 'REPLICATING (Oplog optime: 2026-08-29 16:20:00, term: 4)',
      lastSequenceReceived: 984012,
      lastSequenceApplied: 984012,
      brokerStatus: 'HEALTHY (Heartbeat ping < 1ms across all 3 members)',
    };
  }

  if (host.motor === 'SQL SERVER') {
    return {
      topology: 'SQL Server Always On Availability Groups (AG_PROD)',
      primaryNode: host.hostname + '\\SQL01 (PRIMARY)',
      standbyNode: host.hostname + '\\SQL02 (SECONDARY)',
      role: 'PRIMARY_NORMAL',
      protectionMode: 'SYNCHRONOUS_COMMIT (Automatic Failover)',
      transportLag: '0 KB (Log Send Queue = 0 KB)',
      applyLag: '0 KB (Redo Queue = 0 KB)',
      mrpStatus: 'SYNCHRONIZED (Redo LSN 491024:1840:1)',
      lastSequenceReceived: 491024,
      lastSequenceApplied: 491024,
      brokerStatus: 'SYNCHRONIZED (AlwaysOn AG Listener: AG_LISTENER_PROD:1433)',
    };
  }

  const isAdg =
    host.ha.includes('Data Guard') ||
    host.ha.includes('Standby') ||
    host.db_role === 'PHYSICAL STANDBY' ||
    host.open_mode?.includes('READ ONLY WITH APPLY');

  return {
    topology: isAdg
      ? 'Oracle Active Data Guard (Real-Time Apply)'
      : 'Oracle Single-Instance Standalone',
    primaryNode: host.db_role === 'PHYSICAL STANDBY' ? 'cnvprbdclco-0003' : host.hostname,
    standbyNode: host.db_role === 'PHYSICAL STANDBY' ? host.hostname : host.hostname + '-stby01',
    role: host.db_role || 'PRIMARY',
    protectionMode: 'MAXIMUM AVAILABILITY',
    transportLag: '0 seconds (Real-time Redo Apply)',
    applyLag: '0 seconds',
    mrpStatus: 'APPLYING_LOG (Thread 1 Sequence 491024, Block 1840)',
    lastSequenceReceived: 491024,
    lastSequenceApplied: 491024,
    brokerStatus: 'SUCCESS (Data Guard Broker DGMGRL synchronized)',
  };
}

export function getMockSecurityUsers(host: Host): UserSecurityData[] {
  if (host.motor === 'POSTGRESQL') {
    return [
      { username: 'postgres', accountStatus: 'OPEN', profile: 'SUPERUSER', defaultTablespace: 'pg_default', isSysdba: true, createdDate: '2022-01-10', expiryDate: 'UNLIMITED', lastLogin: '2026-08-29 16:15:00' },
      { username: 'app_billing_user', accountStatus: 'OPEN', profile: 'APP_SERVICE_ROLE', defaultTablespace: 'tbl_finance_data', isSysdba: false, createdDate: '2023-04-10', expiryDate: '2027-04-10', lastLogin: '2026-08-29 16:20:11' },
      { username: 'etl_admin', accountStatus: 'OPEN', profile: 'ETL_ROLE', defaultTablespace: 'tbl_finance_data', isSysdba: false, createdDate: '2023-05-20', expiryDate: '2027-05-20', lastLogin: '2026-08-29 14:00:00' },
      { username: 'dba_monitor', accountStatus: 'OPEN', profile: 'pg_monitor', defaultTablespace: 'pg_default', isSysdba: false, createdDate: '2024-01-01', expiryDate: 'UNLIMITED', lastLogin: '2026-08-29 16:22:00' },
      { username: 'dev_temp_user', accountStatus: 'LOCKED', profile: 'DEV_ROLE', defaultTablespace: 'tbl_finance_data', isSysdba: false, createdDate: '2024-06-11', expiryDate: 'EXPIRED', lastLogin: '2025-11-04 12:00:00' },
    ];
  }

  if (host.motor === 'MYSQL' || host.motor === 'MARIADB') {
    return [
      { username: 'root@localhost', accountStatus: 'OPEN', profile: 'ALL PRIVILEGES', defaultTablespace: 'mysql', isSysdba: true, createdDate: '2022-01-10', expiryDate: 'UNLIMITED', lastLogin: '2026-08-29 16:15:00' },
      { username: 'app_billing@%', accountStatus: 'OPEN', profile: 'APP_CRUD', defaultTablespace: 'app_billing_innodb', isSysdba: false, createdDate: '2023-04-10', expiryDate: '2027-04-10', lastLogin: '2026-08-29 16:20:11' },
      { username: 'dba_monitor@10.%', accountStatus: 'OPEN', profile: 'PROCESS, REPLICATION CLIENT', defaultTablespace: 'mysql', isSysdba: false, createdDate: '2024-01-01', expiryDate: 'UNLIMITED', lastLogin: '2026-08-29 16:22:00' },
      { username: 'dev_test@%', accountStatus: 'LOCKED', profile: 'SELECT_ONLY', defaultTablespace: 'app_billing_innodb', isSysdba: false, createdDate: '2024-06-11', expiryDate: 'EXPIRED', lastLogin: '2025-11-04 12:00:00' },
    ];
  }

  if (host.motor === 'MONGODB') {
    return [
      { username: 'rootAdmin', accountStatus: 'OPEN', profile: 'root / userAdminAnyDatabase', defaultTablespace: 'admin', isSysdba: true, createdDate: '2022-01-10', expiryDate: 'UNLIMITED', lastLogin: '2026-08-29 16:15:00' },
      { username: 'appBillingSvc', accountStatus: 'OPEN', profile: 'readWrite (billing_catalog)', defaultTablespace: 'billing_catalog', isSysdba: false, createdDate: '2023-04-10', expiryDate: '2027-04-10', lastLogin: '2026-08-29 16:20:11' },
      { username: 'mongoMonitor', accountStatus: 'OPEN', profile: 'clusterMonitor (admin)', defaultTablespace: 'admin', isSysdba: false, createdDate: '2024-01-01', expiryDate: 'UNLIMITED', lastLogin: '2026-08-29 16:22:00' },
    ];
  }

  if (host.motor === 'SQL SERVER') {
    return [
      { username: 'sa', accountStatus: 'OPEN', profile: 'sysadmin', defaultTablespace: 'master', isSysdba: true, createdDate: '2022-01-10', expiryDate: 'UNLIMITED', lastLogin: '2026-08-29 16:15:00' },
      { username: 'app_billing_user', accountStatus: 'OPEN', profile: 'db_datareader, db_datawriter', defaultTablespace: 'FG_DATA_PROD', isSysdba: false, createdDate: '2023-04-10', expiryDate: '2027-04-10', lastLogin: '2026-08-29 16:20:11' },
      { username: 'dba_jrem_monitor', accountStatus: 'OPEN', profile: 'VIEW SERVER STATE', defaultTablespace: 'master', isSysdba: false, createdDate: '2024-01-01', expiryDate: 'UNLIMITED', lastLogin: '2026-08-29 16:22:00' },
      { username: 'dev_temp_user', accountStatus: 'LOCKED', profile: 'db_datareader', defaultTablespace: 'FG_DATA_PROD', isSysdba: false, createdDate: '2024-06-11', expiryDate: 'EXPIRED', lastLogin: '2025-11-04 12:00:00' },
    ];
  }

  return [
    {
      username: 'SYS',
      accountStatus: 'OPEN',
      profile: 'DEFAULT_ADMIN_PROF',
      defaultTablespace: 'SYSTEM',
      isSysdba: true,
      createdDate: '2022-01-15',
      expiryDate: 'NUNCA (PASSWORD_LIFE_TIME=UNLIMITED)',
      lastLogin: '2026-08-29 16:15:00',
    },
    {
      username: 'SYSTEM',
      accountStatus: 'OPEN',
      profile: 'DEFAULT_ADMIN_PROF',
      defaultTablespace: 'SYSTEM',
      isSysdba: false,
      createdDate: '2022-01-15',
      expiryDate: '2026-12-31',
      lastLogin: '2026-08-28 09:12:44',
    },
    {
      username: 'APP_BILLING_USER',
      accountStatus: 'OPEN',
      profile: 'APP_SERVICE_PROFILE',
      defaultTablespace: 'USERS_DATA',
      isSysdba: false,
      createdDate: '2023-04-10',
      expiryDate: '2027-04-10',
      lastLogin: '2026-08-29 16:20:11',
    },
    {
      username: 'ETL_ADMIN',
      accountStatus: 'OPEN',
      profile: 'APP_SERVICE_PROFILE',
      defaultTablespace: 'USERS_DATA',
      isSysdba: false,
      createdDate: '2023-05-20',
      expiryDate: '2027-05-20',
      lastLogin: '2026-08-29 14:00:00',
    },
    {
      username: 'DBA_JREM_MONITOR',
      accountStatus: 'OPEN',
      profile: 'MONITORING_PROFILE',
      defaultTablespace: 'SYSAUX',
      isSysdba: false,
      createdDate: '2024-01-01',
      expiryDate: 'UNLIMITED',
      lastLogin: '2026-08-29 16:22:00',
    },
    {
      username: 'DEV_TEST_USER',
      accountStatus: 'LOCKED',
      profile: 'DEFAULT',
      defaultTablespace: 'USERS_DATA',
      isSysdba: false,
      createdDate: '2024-06-11',
      expiryDate: 'EXPIRED',
      lastLogin: '2025-11-04 12:00:00',
    },
  ];
}

export function getMockInvalidObjects(): InvalidObjectData[] {
  return [
    {
      owner: 'APP_BILLING',
      objectName: 'PKG_CALCULO_IMPUESTOS_V2',
      objectType: 'PACKAGE BODY',
      status: 'INVALID',
      created: '2026-08-10 14:22:00',
      lastDdl: '2026-08-28 23:15:00',
    },
    {
      owner: 'APP_BILLING',
      objectName: 'VW_RESUMEN_FISCAL_SAT',
      objectType: 'VIEW',
      status: 'INVALID',
      created: '2026-07-01 08:00:00',
      lastDdl: '2026-08-28 23:15:00',
    },
    {
      owner: 'DWH_ADMIN',
      objectName: 'TRG_AUDIT_TRANSACTIONS',
      objectType: 'TRIGGER',
      status: 'INVALID',
      created: '2026-05-12 11:30:00',
      lastDdl: '2026-08-29 01:20:00',
    },
  ];
}

export function getMockAlertLogs(host: Host): LogEntryData[] {
  return [
    {
      timestamp: '2026-08-29 16:20:14',
      level: 'INFO',
      facility: 'ORACLE_INSTANCE',
      message: 'Thread 1 advanced to log sequence 491025 (LGWR switch completed in 0.04s)',
    },
    {
      timestamp: '2026-08-29 16:00:00',
      level: 'INFO',
      facility: 'ARCHIVELOG',
      message: `Archived Log entry 491024 added to +RECO/${host.db.toLowerCase()}/archivelog/2026_08_29/thread_1_seq_491024.dbf`,
    },
    {
      timestamp: '2026-08-29 15:45:00',
      level: 'INFO',
      facility: 'RMAN_BACKUP',
      message: `RMAN backup piece FULL_${host.db}_20260829_s92841_p1 verified successfully against catalog`,
    },
    {
      timestamp: '2026-08-29 14:12:05',
      level: 'WARN',
      facility: 'STORAGE',
      message: 'Tablespace APP_TRANSACTIONS usage reached 94.2% threshold. Autoextend active (Maxsize 32G per datafile).',
    },
    {
      timestamp: '2026-08-29 08:30:10',
      level: 'WARN',
      facility: 'CONCURRENCY',
      message: 'Session SID 289 experienced enq: TX row lock contention on table TBL_CUENTAS_SALDO for 14 seconds.',
    },
  ];
}

export function getMockPdbList(host: Host): CdbPdbData[] {
  const is11g = (host.version || '').startsWith('11');
  if (is11g) {
    return [];
  }

  const is23ai = (host.version || '').includes('23');
  const prodSize = host.peso_db?.includes('TB') ? 1420.0 : 280.0;
  return [
    {
      conId: 1,
      name: 'CDB$ROOT',
      openMode: 'READ WRITE',
      restricted: 'NO',
      totalSizeGb: 48.5,
      sizeGb: '48.5 GB',
      recoveryStatus: 'ENABLED',
    },
    {
      conId: 2,
      name: 'PDB$SEED',
      openMode: 'READ ONLY',
      restricted: 'NO',
      totalSizeGb: 4.2,
      sizeGb: '4.2 GB',
      recoveryStatus: 'ENABLED',
    },
    {
      conId: 3,
      name: host.db || 'PDB_PROD',
      openMode: host.open_mode?.includes('READ ONLY') ? 'READ ONLY' : 'READ WRITE',
      restricted: 'NO',
      totalSizeGb: prodSize,
      sizeGb: `${prodSize} GB`,
      recoveryStatus: 'ENABLED',
      vectorIndexCount: is23ai ? 8 : undefined,
      vectorIndexesCount: is23ai ? 8 : undefined,
    },
    {
      conId: 4,
      name: 'PDB_ANALYTICS',
      openMode: 'READ WRITE',
      restricted: 'NO',
      totalSizeGb: 350.0,
      sizeGb: '350 GB',
      recoveryStatus: 'ENABLED',
      vectorIndexCount: is23ai ? 4 : undefined,
      vectorIndexesCount: is23ai ? 4 : undefined,
    },
  ];
}

export function getMockOracleInstances(host: Host): OracleInstanceData[] {
  const isRac = host.rac === 'SI';
  const ver = (host.version || '19c').split(' ')[0];
  const homePath = isRac
    ? `/u01/app/oracle/product/${ver}/dbhome_1`
    : `/u02/app/oracle/product/${ver}/dbhome1`;

  if (isRac) {
    return [
      {
        instId: 1,
        instanceName: `${host.db}1`,
        hostName: `${host.hostname}-01`,
        version: ver,
        status: 'OPEN',
        archiver: 'STARTED',
        logins: 'ALLOWED',
        startupTime: '2026-08-01 04:00:00 (Uptime: 28d 12h)',
        oracleHome: homePath,
      },
      {
        instId: 2,
        instanceName: `${host.db}2`,
        hostName: `${host.hostname}-02`,
        version: ver,
        status: 'OPEN',
        archiver: 'STARTED',
        logins: 'ALLOWED',
        startupTime: '2026-08-01 04:02:15 (Uptime: 28d 12h)',
        oracleHome: homePath,
      },
    ];
  }

  return [
    {
      instId: 1,
      instanceName: host.db,
      hostName: host.hostname,
      version: ver,
      status: 'OPEN',
      archiver: host.archive_log === 'ENABLED' ? 'STARTED' : 'STOPPED',
      logins: 'ALLOWED',
      startupTime: '2026-08-10 08:30:00 (Uptime: 19d 08h)',
      oracleHome: homePath,
    },
  ];
}

export function getMockWaitClasses(host: Host): WaitClassData[] {
  const isRac = host.rac === 'SI';
  const list: WaitClassData[] = [
    { waitClass: 'User I/O', totalWaits: 1420984, timeWaitedSec: 849.2, avgWaitMs: 0.59, pctDbTime: 44.2 },
    { waitClass: 'CPU', totalWaits: 0, timeWaitedSec: 512.4, avgWaitMs: 0.0, pctDbTime: 26.7 },
    { waitClass: 'Commit', totalWaits: 84920, timeWaitedSec: 184.1, avgWaitMs: 2.16, pctDbTime: 9.6 },
    { waitClass: 'Application', totalWaits: 12040, timeWaitedSec: 142.0, avgWaitMs: 11.79, pctDbTime: 7.4 },
    { waitClass: 'Concurrency', totalWaits: 48900, timeWaitedSec: 110.5, avgWaitMs: 2.25, pctDbTime: 5.8 },
    { waitClass: 'System I/O', totalWaits: 98402, timeWaitedSec: 82.0, avgWaitMs: 0.83, pctDbTime: 4.3 },
    { waitClass: 'Network', totalWaits: 642010, timeWaitedSec: 39.8, avgWaitMs: 0.06, pctDbTime: 2.0 },
  ];

  if (isRac) {
    list.splice(2, 0, {
      waitClass: 'Cluster',
      totalWaits: 284910,
      timeWaitedSec: 215.3,
      avgWaitMs: 0.75,
      pctDbTime: 11.2,
    });
  }

  return list;
}

export function getMockSystemEvents(host: Host): SystemEventData[] {
  const isRac = host.rac === 'SI';
  const list: SystemEventData[] = [
    { event: 'db file sequential read', waitClass: 'User I/O', totalWaits: 984020, timeWaitedSec: 512.3, avgWaitMs: 0.52 },
    { event: 'db file scattered read', waitClass: 'User I/O', totalWaits: 210490, timeWaitedSec: 245.8, avgWaitMs: 1.16 },
    { event: 'log file sync', waitClass: 'Commit', totalWaits: 84920, timeWaitedSec: 184.1, avgWaitMs: 2.16 },
    { event: 'direct path read', waitClass: 'User I/O', totalWaits: 142090, timeWaitedSec: 91.1, avgWaitMs: 0.64 },
    { event: 'enq: TX - row lock contention', waitClass: 'Application', totalWaits: 1240, timeWaitedSec: 84.5, avgWaitMs: 68.14 },
    { event: 'SQL*Net message from client', waitClass: 'Idle', totalWaits: 4910240, timeWaitedSec: 18402.0, avgWaitMs: 3.74 },
  ];

  if (isRac) {
    list.splice(3, 0, {
      event: 'gc cr block 2-way',
      waitClass: 'Cluster',
      totalWaits: 149200,
      timeWaitedSec: 112.4,
      avgWaitMs: 0.75,
    });
    list.splice(4, 0, {
      event: 'gc buffer busy acquire',
      waitClass: 'Cluster',
      totalWaits: 18400,
      timeWaitedSec: 64.2,
      avgWaitMs: 3.48,
    });
  }

  return list;
}

export function getMockThroughput(host: Host): ThroughputMetricData[] {
  return [
    { metricName: 'User Commits / sec', value: 248.5, unit: 'commits/s', status: 'OPTIMAL' },
    { metricName: 'Executions / sec', value: 3420.0, unit: 'exec/s', status: 'OPTIMAL' },
    { metricName: 'Logical Reads / sec', value: 89400.0, unit: 'blocks/s', status: 'OPTIMAL' },
    { metricName: 'Physical Reads / sec', value: 1420.0, unit: 'blocks/s', status: 'OPTIMAL' },
    { metricName: 'Physical Writes / sec', value: 380.0, unit: 'blocks/s', status: 'OPTIMAL' },
    { metricName: 'Redo Generated / sec', value: 4.8, unit: 'MB/s', status: 'OPTIMAL' },
    { metricName: 'Host CPU Utilization', value: 32.4, unit: '%', status: 'OPTIMAL' },
    { metricName: 'Database CPU Time Ratio', value: 92.1, unit: '%', status: 'OPTIMAL' },
  ];
}

export function getMockSgaPgaStats(host: Host): SgaPgaStatData[] {
  const is23ai = (host.version || '').includes('23');
  const list: SgaPgaStatData[] = [
    { pool: 'SGA', name: 'Buffer Cache (Default 8K)', sizeMb: 32768 },
    { pool: 'SGA', name: 'Shared Pool', sizeMb: 12288 },
    { pool: 'SGA', name: 'Large Pool', sizeMb: 2048 },
    { pool: 'SGA', name: 'Java Pool', sizeMb: 512 },
    { pool: 'SGA', name: 'Streams Pool', sizeMb: 512 },
    { pool: 'PGA', name: 'PGA Aggregate Target', sizeMb: 16384 },
    { pool: 'PGA', name: 'PGA In-Use (Active Workareas)', sizeMb: 9420 },
    { pool: 'PGA', name: 'PGA Freeable Memory', sizeMb: 2140 },
  ];

  if (is23ai) {
    list.splice(4, 0, { pool: 'SGA', name: 'Vector Memory Pool (AI HNSW Cache)', sizeMb: 8192 });
    list.splice(5, 0, { pool: 'SGA', name: 'In-Memory Column Store', sizeMb: 16384 });
  }

  return list;
}

export function getMockAsmDiskgroups(host: Host): AsmDiskgroupData[] {
  const isLarge = host.peso_db?.includes('TB');
  const mult = isLarge ? 4 : 1;

  return [
    {
      groupNumber: 1,
      name: 'DATA',
      state: 'MOUNTED',
      redundancy: 'NORMAL',
      totalGb: 3000 * mult,
      freeGb: Math.round(3000 * mult * 0.28),
      usableGb: Math.round(3000 * mult * 0.14),
      pctUsed: 72.0,
      votingFiles: 'N',
    },
    {
      groupNumber: 2,
      name: 'RECO',
      state: 'MOUNTED',
      redundancy: 'NORMAL',
      totalGb: 1500 * mult,
      freeGb: Math.round(1500 * mult * 0.42),
      usableGb: Math.round(1500 * mult * 0.21),
      pctUsed: 58.0,
      votingFiles: 'N',
    },
    {
      groupNumber: 3,
      name: 'OCR',
      state: 'MOUNTED',
      redundancy: 'HIGH',
      totalGb: 150,
      freeGb: 120,
      usableGb: 40,
      pctUsed: 20.0,
      votingFiles: 'Y',
    },
  ];
}

export function getMockUnifiedAudit(host: Host): AuditRecordData[] {
  return [
    {
      timestamp: '2026-08-29 16:15:00',
      dbUser: 'SYS',
      actionName: 'LOGON',
      returnCode: 0,
      objectSchema: 'SYS',
      objectName: 'USER_LOGON',
      clientProgram: 'sqlplus@' + host.hostname,
      policy: 'ORA_LOGON_FAILURES_AND_SUCCESS',
    },
    {
      timestamp: '2026-08-29 15:30:12',
      dbUser: 'APP_BILLING_USER',
      actionName: 'EXECUTE',
      returnCode: 0,
      objectSchema: 'APP_BILLING',
      objectName: 'PKG_FACTURACION_ELECTRONICA',
      clientProgram: 'JDBC Thin Client',
      policy: 'APP_CRITICAL_EXECUTIONS',
    },
    {
      timestamp: '2026-08-29 14:10:04',
      dbUser: 'DEV_UNAUTHORIZED',
      actionName: 'SELECT',
      returnCode: 942, // Table does not exist
      objectSchema: 'HR',
      objectName: 'EMPLOYEES_SALARY',
      clientProgram: 'DBeaver 24.1',
      policy: 'ORA_SECURE_SCHEMA_AUDIT',
    },
    {
      timestamp: '2026-08-29 11:00:22',
      dbUser: 'SYSTEM',
      actionName: 'ALTER USER',
      returnCode: 0,
      objectSchema: 'APP_BILLING_USER',
      objectName: 'USER_MODIFICATION',
      clientProgram: 'Oracle SQL Developer',
      policy: 'ORA_ACCOUNT_MGMT',
    },
  ];
}

export function getMockHealthScores(host: Host): HealthScoreDomain[] {
  const isWarn = host.status === 'warn';
  return [
    {
      domain: 'Arquitectura & Disponibilidad',
      score: host.rac === 'SI' ? 100 : 90,
      status: 'OPTIMAL',
      observations: host.rac === 'SI' ? 'Cluster RAC 100% operativo en todos los nodos' : 'Instancia Standalone saludable',
    },
    {
      domain: 'Espacio & Tablespaces',
      score: isWarn ? 78 : 95,
      status: isWarn ? 'WARNING' : 'OPTIMAL',
      observations: isWarn ? 'Tablespace APP_TRANSACTIONS al 94.2% de capacidad' : 'Todos los tablespaces con margen > 15%',
    },
    {
      domain: 'Respaldos RMAN & RPO',
      score: 100,
      status: 'OPTIMAL',
      observations: 'Full Level 0 completado sin errores en las últimas 24h',
    },
    {
      domain: 'Replicación Active Data Guard',
      score: host.ha?.includes('Data Guard') ? 100 : 90,
      status: 'OPTIMAL',
      observations: 'Transport & Apply Lag en 0 segundos (Real-time Apply)',
    },
    {
      domain: 'Seguridad & DBSAT',
      score: 94,
      status: 'OPTIMAL',
      observations: '0 cuentas con contraseñas por defecto. Unified Audit activo',
    },
  ];
}

export function getMockAiVectorData(host: Host): AiVector23aiData[] {
  return [
    {
      indexName: 'VEC_IDX_KB_EMBEDDINGS',
      tableName: 'KB_KNOWLEDGE_VECTORS',
      columnName: 'EMBEDDING_VECTOR',
      vectorDimension: 1536,
      distanceMetric: 'COSINE',
      indexType: 'HNSW',
      memoryMb: 1240,
      status: 'VALID',
    },
    {
      indexName: 'VEC_IDX_PRODUCT_CATALOG',
      tableName: 'CATALOG_IMAGE_VECTORS',
      columnName: 'IMAGE_VECTOR_768',
      vectorDimension: 768,
      distanceMetric: 'EUCLIDEAN',
      indexType: 'HNSW',
      memoryMb: 850,
      status: 'VALID',
    },
    {
      indexName: 'VEC_IDX_CUSTOMER_INSIGHTS',
      tableName: 'CRM_CUSTOMER_EMBEDDINGS',
      columnName: 'BEHAVIOR_VECTOR',
      vectorDimension: 512,
      distanceMetric: 'DOT',
      indexType: 'IVF_FLAT',
      memoryMb: 420,
      status: 'VALID',
    },
  ];
}

export function getMockPatches(host: Host): PatchInventoryData[] {
  const ver = host.version;
  if (ver.startsWith('23')) {
    return [
      {
        patchId: '36589921',
        patchUid: '98401928',
        patchType: 'RU',
        action: 'APPLY',
        status: 'SUCCESS',
        actionTime: '2026-07-20 02:30:15',
        description: 'Database Release Update 23.5.0.24.07 (Patch 36589921)',
      },
      {
        patchId: '36410294',
        patchUid: '98102948',
        patchType: 'INTERIM',
        action: 'APPLY',
        status: 'SUCCESS',
        actionTime: '2026-07-21 03:10:00',
        description: 'One-Off BugFix 36410294: Vector memory pool HNSW lock improvement',
      },
    ];
  }

  if (ver.startsWith('19')) {
    return [
      {
        patchId: '36582781',
        patchUid: '95840120',
        patchType: 'RU',
        action: 'APPLY',
        status: 'SUCCESS',
        actionTime: '2026-07-16 01:45:00',
        description: 'Database Release Update 19.24.0.0.240716 (Patch 36582781)',
      },
      {
        patchId: '36582782',
        patchUid: '95840121',
        patchType: 'RU_OCW',
        action: 'APPLY',
        status: 'SUCCESS',
        actionTime: '2026-07-16 02:15:00',
        description: 'Oracle Clusterware Release Update 19.24.0.0.240716 (Patch 36582782)',
      },
    ];
  }

  if (ver.startsWith('11')) {
    return [
      {
        patchId: '31537677',
        patchUid: '81029384',
        patchType: 'PSU',
        action: 'APPLY',
        status: 'SUCCESS',
        actionTime: '2020-10-20 23:00:00',
        description: 'Database Patch Set Update 11.2.0.4.201020 (Patch 31537677)',
      },
    ];
  }

  return [
    {
      patchId: '32001928',
      patchUid: '89102948',
      patchType: 'RU',
      action: 'APPLY',
      status: 'SUCCESS',
      actionTime: '2025-10-15 00:00:00',
      description: `Release Update for ${ver}`,
    },
  ];
}

export function getMockStaleStats(): StaleStatsData[] {
  return [
    {
      owner: 'APP_BILLING',
      tableName: 'TBL_FACTURACION_DETALLE',
      partitionName: 'P_2026_08',
      numRows: 14500290,
      lastAnalyzed: '2026-08-20 01:00:00',
      staleStats: 'YES',
    },
    {
      owner: 'APP_PAYMENTS',
      tableName: 'TBL_TRANSACCIONES_LOG',
      partitionName: 'P_2026_W34',
      numRows: 8940120,
      lastAnalyzed: '2026-08-22 02:30:00',
      staleStats: 'YES',
    },
    {
      owner: 'DWH_ADMIN',
      tableName: 'DWH_FACT_VENTAS_DIARIAS',
      numRows: 24890000,
      lastAnalyzed: '2026-08-15 04:00:00',
      staleStats: 'YES',
    },
  ];
}

export function getMockLongops(): LongopsData[] {
  return [
    {
      sid: 56,
      serial: 40192,
      opname: 'Table Scan / Data Load',
      target: 'DWH_ADMIN.DWH_FACT_VENTAS_DIARIAS',
      sofar: 18450000,
      totalwork: 24890000,
      units: 'Blocks',
      pctDone: 74.1,
      elapsedSec: 1420,
      timeRemainingSec: 495,
      message: 'Table Scan: DWH_FACT_VENTAS_DIARIAS: 18450000 out of 24890000 Blocks done (74%)',
    },
    {
      sid: 104,
      serial: 29104,
      opname: 'RMAN Backup Datafile',
      target: 'DATAFILE +DATA/bipdb/datafile/app_data.314',
      sofar: 480,
      totalwork: 500,
      units: 'Gigabytes',
      pctDone: 96.0,
      elapsedSec: 2840,
      timeRemainingSec: 118,
      message: 'RMAN Backup: 480 out of 500 GB done (96%)',
    },
  ];
}

// Helper to parse host size string (e.g. "1.4 TB", "850 GB", "450 GB") into GB number
export function parseDbSizeGb(pesoDb?: string): number {
  if (!pesoDb) return 500;
  const cleaned = pesoDb.trim().toUpperCase();
  const numMatch = cleaned.match(/([\d.]+)/);
  if (!numMatch) return 500;
  const num = parseFloat(numMatch[1]);
  if (cleaned.includes('TB')) return Math.round(num * 1024);
  return Math.round(num);
}

export function getMockGrowthTrends(
  host: Host,
  timeRange: '24H' | '7D' | '30D' | '90D' | '1Y' = '30D'
): DbGrowthTrendPoint[] {
  const currentTotalGb = parseDbSizeGb(host.peso_db);
  const isProd = host.ambiente === 'PROD' || host.ambiente === 'GENERAL';
  const growthFactorPerDay = isProd ? currentTotalGb * 0.0018 : currentTotalGb * 0.0006; // e.g. 2.5 GB/day for 1.4 TB

  const points: DbGrowthTrendPoint[] = [];
  const now = new Date();

  let count = 30;
  let intervalHours = 24;

  if (timeRange === '24H') {
    count = 24;
    intervalHours = 1;
  } else if (timeRange === '7D') {
    count = 14;
    intervalHours = 12;
  } else if (timeRange === '30D') {
    count = 30;
    intervalHours = 24;
  } else if (timeRange === '90D') {
    count = 30;
    intervalHours = 72; // 3 days
  } else if (timeRange === '1Y') {
    count = 12;
    intervalHours = 730; // ~1 month
  }

  // Calculate starting historical size
  const totalDays = (count * intervalHours) / 24;
  const startSizeGb = Math.max(currentTotalGb * 0.75, currentTotalGb - (totalDays * growthFactorPerDay));

  for (let i = count - 1; i >= 0; i--) {
    const pointDate = new Date(now.getTime() - i * intervalHours * 3600 * 1000);
    const progress = (count - 1 - i) / (count - 1 || 1);
    
    // Add realistic noise and small monthly/weekly batch jumps
    const cyclicalJump = (i % 7 === 0) ? growthFactorPerDay * 2.2 : 0;
    const baseGrowth = (currentTotalGb - startSizeGb) * progress;
    const currentPointGb = Math.round((startSizeGb + baseGrowth + cyclicalJump) * 10) / 10;
    
    const dataSize = Math.round(currentPointGb * 0.62 * 10) / 10;
    const indexSize = Math.round(currentPointGb * 0.23 * 10) / 10;
    const tempUndo = Math.round(currentPointGb * 0.09 * 10) / 10;
    const redoWal = Math.round(currentPointGb * 0.06 * 10) / 10;
    const deltaMb = Math.round((growthFactorPerDay * 1024) * (0.8 + Math.random() * 0.4));

    let label = '';
    if (timeRange === '24H') {
      label = pointDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (timeRange === '1Y') {
      label = pointDate.toLocaleDateString([], { month: 'short', year: '2-digit' });
    } else {
      label = `${pointDate.getDate()}/${pointDate.getMonth() + 1}`;
    }

    points.push({
      date: label,
      timestamp: pointDate.toISOString(),
      totalSizeGb: currentPointGb,
      dataSizeGb: dataSize,
      indexSizeGb: indexSize,
      tempUndoGb: tempUndo,
      redoWalGb: redoWal,
      growthDeltaMb: deltaMb,
      forecastGb: currentPointGb,
    });
  }

  // Add 5 forward projected forecast points for future capacity planning
  if (timeRange === '30D' || timeRange === '90D' || timeRange === '1Y') {
    const lastPoint = points[points.length - 1];
    const lastDate = new Date(now.getTime());
    for (let f = 1; f <= 5; f++) {
      const forecastDate = new Date(lastDate.getTime() + f * intervalHours * 3600 * 1000);
      const projectedGb = Math.round((lastPoint.totalSizeGb + f * (growthFactorPerDay * (intervalHours / 24))) * 10) / 10;
      
      let fLabel = '';
      if (timeRange === '1Y') {
        fLabel = forecastDate.toLocaleDateString([], { month: 'short', year: '2-digit' }) + ' (proj)';
      } else {
        fLabel = `+${f * (intervalHours >= 24 ? Math.round(intervalHours / 24) : intervalHours)}d (proj)`;
      }

      points.push({
        date: fLabel,
        timestamp: forecastDate.toISOString(),
        totalSizeGb: projectedGb,
        dataSizeGb: Math.round(projectedGb * 0.62 * 10) / 10,
        indexSizeGb: Math.round(projectedGb * 0.23 * 10) / 10,
        tempUndoGb: Math.round(projectedGb * 0.09 * 10) / 10,
        redoWalGb: Math.round(projectedGb * 0.06 * 10) / 10,
        growthDeltaMb: Math.round(growthFactorPerDay * 1024),
        forecastGb: projectedGb,
      });
    }
  }

  return points;
}

export function getMockHistoricalLatency(
  host: Host,
  timeRange: '24H' | '7D' | '30D' | '90D' | '1Y' = '24H'
): DbHistoricalLatencyPoint[] {
  const points: DbHistoricalLatencyPoint[] = [];
  const now = new Date();

  let count = 24;
  let intervalHours = 1;

  if (timeRange === '24H') {
    count = 24;
    intervalHours = 1;
  } else if (timeRange === '7D') {
    count = 28;
    intervalHours = 6;
  } else if (timeRange === '30D') {
    count = 30;
    intervalHours = 24;
  } else if (timeRange === '90D') {
    count = 30;
    intervalHours = 72;
  } else if (timeRange === '1Y') {
    count = 24;
    intervalHours = 365;
  }

  // Base latency tuned by engine and status
  const isAlert = host.status === 'warn' || host.status === 'error';
  const baseLatency = host.motor === 'ORACLE' ? 12 : host.motor === 'POSTGRESQL' ? 9 : host.motor === 'MONGODB' ? 6 : 14;
  const isRac = host.rac === 'SI';

  for (let i = count - 1; i >= 0; i--) {
    const pointDate = new Date(now.getTime() - i * intervalHours * 3600 * 1000);
    const hour = pointDate.getHours();

    // Business peak hours (10:00 to 18:00) and Nightly ETL batch hours (02:00 to 04:00)
    const isPeakBusiness = hour >= 9 && hour <= 18;
    const isNightBatch = hour >= 2 && hour <= 4;

    let multiplier = 1.0;
    if (isPeakBusiness) multiplier = 1.6 + Math.random() * 0.5;
    else if (isNightBatch) multiplier = 2.4 + Math.random() * 0.9;
    else multiplier = 0.7 + Math.random() * 0.3;

    if (isAlert && i % 5 === 0) {
      multiplier *= 2.2; // Simulated contention spike
    }

    const avgLat = Math.round((baseLatency * multiplier) * 10) / 10;
    const p95Lat = Math.round((avgLat * 1.85 + Math.random() * 6) * 10) / 10;
    const p99Lat = Math.round((avgLat * 3.4 + Math.random() * 15) * 10) / 10;

    const ioWait = Math.round(avgLat * 0.55 * 10) / 10;
    const lockWait = isNightBatch || (isAlert && i % 5 === 0) ? Math.round(avgLat * 0.35 * 10) / 10 : Math.round(avgLat * 0.12 * 10) / 10;
    const cpuWait = Math.round(Math.max(0.5, avgLat - ioWait - lockWait) * 10) / 10;

    const baseTps = isPeakBusiness ? 3800 : isNightBatch ? 5400 : 1200;
    const tps = Math.round(baseTps + (Math.random() - 0.5) * 600);
    const activeSess = Math.round(isPeakBusiness ? 45 + Math.random() * 25 : isNightBatch ? 60 + Math.random() * 30 : 15 + Math.random() * 10);
    const bufferHit = Math.round((99.2 - (isNightBatch ? 1.4 : 0) + (Math.random() * 0.4)) * 10) / 10;

    let timeLabel = '';
    if (timeRange === '24H') {
      timeLabel = pointDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (timeRange === '7D') {
      timeLabel = `${pointDate.getDate()}/${pointDate.getMonth() + 1} ${pointDate.getHours()}:00`;
    } else if (timeRange === '1Y') {
      timeLabel = pointDate.toLocaleDateString([], { month: 'short' });
    } else {
      timeLabel = `${pointDate.getDate()}/${pointDate.getMonth() + 1}`;
    }

    points.push({
      time: timeLabel,
      timestamp: pointDate.toISOString(),
      avgLatencyMs: avgLat,
      p95LatencyMs: p95Lat,
      p99LatencyMs: p99Lat,
      ioWaitMs: ioWait,
      lockWaitMs: lockWait,
      cpuWaitMs: cpuWait,
      tps,
      activeSessions: activeSess,
      bufferHitRatio: bufferHit,
    });
  }

  return points;
}

export function getStorageForecastSummary(host: Host): StorageForecastSummary {
  const currentSizeGb = parseDbSizeGb(host.peso_db);
  const usedSizeGb = Math.round(currentSizeGb * 0.78);
  const freeAllocatedGb = currentSizeGb - usedSizeGb;
  
  // Growth rate ~ 3.5% to 6.2% per month depending on environment
  const isProd = host.ambiente === 'PROD' || host.ambiente === 'GENERAL';
  const monthlyRatePct = isProd ? 0.048 : 0.022;
  const avgGrowthRateGbMonth = Math.round(currentSizeGb * monthlyRatePct * 10) / 10;
  
  const dailyGrowthGb = avgGrowthRateGbMonth / 30;
  const daysUntilFull = dailyGrowthGb > 0 ? Math.round(freeAllocatedGb / dailyGrowthGb) : 999;
  
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + Math.max(15, daysUntilFull - 30));
  const recommendedDate = targetDate.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

  return {
    currentSizeGb,
    usedSizeGb,
    freeAllocatedGb,
    avgGrowthRateGbMonth,
    daysUntilFull,
    recommendedDate,
    growthPctLast30d: Math.round(monthlyRatePct * 100 * 10) / 10,
    slaTargetMs: 25.0,
    p99SpikeCount: host.status === 'warn' || host.status === 'error' ? 8 : 2,
  };
}
