import { Host, EngineType, AmbienteType } from '../types';

export interface FilesystemMetric {
  mount: string;
  device: string;
  totalGb: number;
  usedGb: number;
  freeGb: number;
  usedPct: number;
  status: 'ok' | 'warn' | 'crit';
}

export interface TablespaceMetric {
  name: string;
  type: string;
  totalGb: number;
  usedGb: number;
  freeGb: number;
  usedPct: number;
  autoextend: boolean;
  datafilesCount: number;
  status: 'ok' | 'warn' | 'crit';
}

export interface DiskgroupMetric {
  name: string;
  totalGb: number;
  usedGb: number;
  freeGb: number;
  usedPct: number;
  redundancy: 'HIGH' | 'NORMAL' | 'EXTERNAL';
  state: 'MOUNTED' | 'DISMOUNTED' | 'OFFLINE';
  offlineDisks: number;
  totalDisks: number;
}

export interface BlockingSessionDetail {
  blockingSid: string;
  blockedSid: string;
  blockingUser: string;
  blockedUser: string;
  lockType: string;
  waitDurationSec: number;
  blockedSql: string;
  objectName: string;
}

export interface NodeHardwareMetric {
  nodeName: string;
  ip: string;
  vCpus: number;
  cpuUsedPct: number;
  cpuFreePct: number;
  ramTotalGb: number;
  ramUsedPct: number;
  ramFreePct: number;
  loadAverage: string;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
}

export interface ArchivePerHour {
  hour: string;
  gb: number;
}

export interface NocFleetSummary {
  engine: EngineType;
  ambiente: AmbienteType;
  selectedDb: string; // 'ALL' or specific db
  totalDbs: number;
  onlineDbs: number;
  degradedDbs: number;
  offlineDbs: number;
  availabilityPct: number; // 0 - 100%
  
  // Health Composite Score (0 - 100%)
  globalHealthScore: number;
  healthGrade: 'OPTIMO' | 'ADVERTENCIA' | 'CRITICO';
  
  // SELECT Check verification details
  selectQueryUsed: string;
  selectQueryExecutionTimeMs: number;
  dbStatusList: Array<{
    id: number;
    db: string;
    hostname: string;
    ip: string;
    version: string;
    status: 'ONLINE' | 'WARNING' | 'ERROR';
    openMode: string;
    role: string;
    pingMs: number;
    uptime: string;
  }>;

  // Space & Storage
  filesystems: FilesystemMetric[];
  avgFilesystemUsedPct: number;
  avgFilesystemFreePct: number;
  
  tablespaces: TablespaceMetric[];
  atRiskTablespacesCount: number;
  
  diskgroups: DiskgroupMetric[];
  avgDiskgroupUsedPct: number;
  
  // Sessions & Locks
  sessionsActive: number;
  sessionsInactive: number;
  sessionsBlocking: number;
  totalSessions: number;
  blockingDetails: BlockingSessionDetail[];
  
  // FRA (Fast Recovery Area) / Archivelog
  fraTotalGb: number;
  fraUsedGb: number;
  fraFreeGb: number;
  fraUsedPct: number;
  archivelogMode: 'ENABLED' | 'DISABLED';
  archiveHourlyTrend: ArchivePerHour[];
  
  // Hardware: RAM & CPU Free
  nodes: NodeHardwareMetric[];
  avgCpuFreePct: number;
  avgCpuUsedPct: number;
  avgRamFreePct: number;
  avgRamUsedPct: number;

  // Clusters & Listeners
  clusterStatus: 'ONLINE' | 'DEGRADED' | 'STANDALONE';
  listenersActive: number;
  listenersTotal: number;
  listenersPct: number;

  // Alerts
  criticalAlerts: number;
  warningAlerts: number;
  okCount: number;
}

/**
 * Deterministic hash generator for stable metrics based on engine and environment
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function generateNocFleetSummary(
  hosts: Host[],
  engine: EngineType,
  ambiente: AmbienteType,
  selectedDb: string = 'ALL'
): NocFleetSummary {
  // Filter hosts by engine and ambiente
  const engineHosts = hosts.filter((h) => h.motor === engine);
  const filteredHosts = ambiente === 'GENERAL' 
    ? engineHosts 
    : engineHosts.filter((h) => h.ambiente === ambiente);

  const targetHosts = selectedDb === 'ALL'
    ? filteredHosts
    : filteredHosts.filter((h) => h.db === selectedDb);

  const fallbackHosts = targetHosts.length > 0 ? targetHosts : filteredHosts;

  const totalDbs = fallbackHosts.length;
  const onlineDbs = fallbackHosts.filter((h) => h.status === 'ok').length;
  const degradedDbs = fallbackHosts.filter((h) => h.status === 'warn').length;
  const offlineDbs = fallbackHosts.filter((h) => h.status === 'error').length;
  const availabilityPct = totalDbs > 0 ? Math.round((onlineDbs / totalDbs) * 1000) / 10 : 100;

  const hashKey = `${engine}_${ambiente}_${selectedDb}_${totalDbs}`;
  const seed = hashString(hashKey);

  // Engine query for availability verification
  let selectQueryUsed = 'SELECT instance_name, host_name, status, version, open_mode FROM gv$instance;';
  if (engine === 'POSTGRESQL') {
    selectQueryUsed = 'SELECT datname, pg_is_in_recovery(), numbackends, pg_postmaster_start_time() FROM pg_database;';
  } else if (engine === 'MYSQL' || engine === 'MARIADB') {
    selectQueryUsed = 'SELECT @@hostname, @@version, @@read_only, @@uptime, (SELECT COUNT(*) FROM information_schema.processlist);';
  } else if (engine === 'MONGODB') {
    selectQueryUsed = 'db.runCommand({ ping: 1, isMaster: 1, serverStatus: 1 });';
  } else if (engine === 'SQL SERVER') {
    selectQueryUsed = "SELECT @@SERVERNAME, SERVERPROPERTY('ProductVersion'), state_desc, collation_name FROM sys.databases;";
  }

  // DB Status list
  const dbStatusList = fallbackHosts.map((h, i) => {
    const isOk = h.status === 'ok';
    const isWarn = h.status === 'warn';
    const pingMs = Math.round((1.8 + ((seed + i * 17) % 35) / 10) * 10) / 10;
    const uptimeDays = 14 + ((seed + i * 23) % 180);
    const uptime = `${uptimeDays} días, ${((seed + i) % 24)}h`;
    
    return {
      id: h.id,
      db: h.db,
      hostname: h.hostname,
      ip: h.ip,
      version: h.version,
      status: isOk ? ('ONLINE' as const) : isWarn ? ('WARNING' as const) : ('ERROR' as const),
      openMode: h.open_mode || 'READ WRITE',
      role: h.db_role || 'PRIMARY',
      pingMs,
      uptime,
    };
  });

  // Filesystems
  const fsBase = engine === 'SQL SERVER' 
    ? [
        { mount: 'C:\\OS_System', device: 'Volume0', totalGb: 250, usedPct: 58 },
        { mount: 'D:\\SQLData', device: 'Volume1', totalGb: 1200, usedPct: 74 },
        { mount: 'E:\\SQLLogs', device: 'Volume2', totalGb: 450, usedPct: 42 },
        { mount: 'F:\\SQLBackup', device: 'Volume3', totalGb: 2000, usedPct: 83 },
        { mount: 'T:\\TempDB', device: 'Volume4', totalGb: 300, usedPct: 35 },
      ]
    : [
        { mount: '/u01/app/oracle', device: '/dev/mapper/vg_sys-lv_u01', totalGb: 180, usedPct: 62 },
        { mount: '/u02/oradata', device: '/dev/mapper/vg_data-lv_u02', totalGb: 1850, usedPct: 76 },
        { mount: '/u03/fast_recovery_area', device: '/dev/mapper/vg_fra-lv_u03', totalGb: 850, usedPct: 34 },
        { mount: '/backup/rman', device: '/dev/mapper/vg_bkp-lv_backup', totalGb: 3200, usedPct: 81 },
        { mount: '/var/log', device: '/dev/mapper/vg_sys-lv_log', totalGb: 90, usedPct: 45 },
      ];

  const filesystems: FilesystemMetric[] = fsBase.map((fs, idx) => {
    const jitter = ((seed + idx * 31) % 15) - 7;
    const finalPct = Math.min(96, Math.max(25, fs.usedPct + jitter));
    const usedGb = Math.round((fs.totalGb * (finalPct / 100)) * 10) / 10;
    const freeGb = Math.round((fs.totalGb - usedGb) * 10) / 10;
    const status = finalPct > 88 ? 'crit' : finalPct > 78 ? 'warn' : 'ok';
    return {
      mount: fs.mount,
      device: fs.device,
      totalGb: fs.totalGb,
      usedGb,
      freeGb,
      usedPct: finalPct,
      status,
    };
  });

  const avgFilesystemUsedPct = Math.round(
    filesystems.reduce((acc, f) => acc + f.usedPct, 0) / filesystems.length
  );
  const avgFilesystemFreePct = 100 - avgFilesystemUsedPct;

  // Tablespaces
  const tsNames = engine === 'POSTGRESQL'
    ? ['pg_default', 'pg_global', 'ts_audit_data', 'ts_analytics', 'ts_indexes']
    : engine === 'SQL SERVER'
    ? ['PRIMARY', 'FG_DATA_2026', 'FG_INDEXES', 'FG_ARCHIVE', 'TEMPDB_DATA']
    : engine === 'MONGODB'
    ? ['db_collection_data', 'db_oplog', 'db_indexes', 'db_journal', 'db_gridfs']
    : ['SYSTEM', 'SYSAUX', 'USERS', 'DATA_TBS_01', 'INDX_TBS_01', 'AUDIT_TBS', 'TEMP'];

  const tablespaces: TablespaceMetric[] = tsNames.map((ts, idx) => {
    const totalGb = 40 + ((seed + idx * 47) % 280);
    const usedPct = Math.min(96, 45 + ((seed + idx * 29) % 48));
    const usedGb = Math.round((totalGb * (usedPct / 100)) * 10) / 10;
    const freeGb = Math.round((totalGb - usedGb) * 10) / 10;
    const autoextend = idx % 2 === 0 || idx === 0;
    const status = usedPct > 88 ? 'crit' : usedPct > 80 ? 'warn' : 'ok';
    return {
      name: ts,
      type: ts.includes('TEMP') ? 'TEMPORARY' : ts.includes('UNDO') ? 'UNDO' : 'PERMANENT',
      totalGb,
      usedGb,
      freeGb,
      usedPct,
      autoextend,
      datafilesCount: 1 + (idx % 6),
      status,
    };
  });

  const atRiskTablespacesCount = tablespaces.filter(
    (t) => t.status === 'crit' || (!t.autoextend && t.usedPct > 78)
  ).length;

  // Diskgroups / Storage pools
  const dgNames = engine === 'ORACLE'
    ? [
        { name: '+DATA', totalGb: 4800, usedPct: 73, redundancy: 'HIGH' as const },
        { name: '+RECO', totalGb: 2400, usedPct: 48, redundancy: 'NORMAL' as const },
        { name: '+FRA', totalGb: 1600, usedPct: 38, redundancy: 'NORMAL' as const },
        { name: '+SYSTEM', totalGb: 800, usedPct: 56, redundancy: 'HIGH' as const },
      ]
    : [
        { name: 'POOL_DATA_SAN', totalGb: 6000, usedPct: 69, redundancy: 'HIGH' as const },
        { name: 'POOL_LOGS_NVME', totalGb: 1500, usedPct: 41, redundancy: 'HIGH' as const },
        { name: 'POOL_BACKUP_S3', totalGb: 8000, usedPct: 55, redundancy: 'NORMAL' as const },
      ];

  const diskgroups: DiskgroupMetric[] = dgNames.map((dg) => {
    const usedGb = Math.round((dg.totalGb * (dg.usedPct / 100)) * 10) / 10;
    const freeGb = Math.round((dg.totalGb - usedGb) * 10) / 10;
    return {
      name: dg.name,
      totalGb: dg.totalGb,
      usedGb,
      freeGb,
      usedPct: dg.usedPct,
      redundancy: dg.redundancy,
      state: 'MOUNTED',
      offlineDisks: 0,
      totalDisks: 8 + ((seed % 4) * 2),
    };
  });

  const avgDiskgroupUsedPct = Math.round(
    diskgroups.reduce((acc, d) => acc + d.usedPct, 0) / diskgroups.length
  );

  // Sessions & Locks
  const baseActive = 12 + ((seed % 35));
  const baseInactive = 140 + ((seed % 190));
  const hasBlocking = (seed % 5 === 0) || degradedDbs > 0;
  const sessionsBlocking = hasBlocking ? 2 : 0;
  const totalSessions = baseActive + baseInactive + sessionsBlocking;

  const blockingDetails: BlockingSessionDetail[] = sessionsBlocking > 0
    ? [
        {
          blockingSid: 'SID #412, Serial #19802',
          blockedSid: 'SID #781, Serial #4410',
          blockingUser: 'APP_BILLING_USER',
          blockedUser: 'FINANCE_REPORT_SVC',
          lockType: 'TX (Exclusive Row Lock)',
          waitDurationSec: 142,
          blockedSql: 'UPDATE FACTURACION_ITEMS SET STATUS = ? WHERE INVOICE_ID = ?',
          objectName: 'INVENTARIODB.FACTURACION_ITEMS',
        },
        {
          blockingSid: 'SID #412, Serial #19802',
          blockedSid: 'SID #829, Serial #9104',
          blockingUser: 'APP_BILLING_USER',
          blockedUser: 'SYNC_STOCK_ETL',
          lockType: 'TM (Table Share Sub-Exclusive)',
          waitDurationSec: 86,
          blockedSql: 'SELECT * FROM FACTURACION_ITEMS WHERE ESTADO = ? FOR UPDATE',
          objectName: 'INVENTARIODB.FACTURACION_ITEMS',
        },
      ]
    : [];

  // FRA (Fast Recovery Area) / Archivelog
  const fraTotalGb = 160;
  const fraUsedPct = Math.min(94, 18.4 + ((seed % 30)));
  const fraUsedGb = Math.round((fraTotalGb * (fraUsedPct / 100)) * 10) / 10;
  const fraFreeGb = Math.round((fraTotalGb - fraUsedGb) * 10) / 10;

  const archiveHourlyTrend: ArchivePerHour[] = [
    { hour: '00:00', gb: 0.12 },
    { hour: '02:00', gb: 0.08 },
    { hour: '04:00', gb: 0.15 },
    { hour: '06:00', gb: 0.42 },
    { hour: '08:00', gb: 1.15 },
    { hour: '10:00', gb: 1.84 },
    { hour: '12:00', gb: 1.62 },
    { hour: '14:00', gb: 2.10 },
    { hour: '16:00', gb: 1.95 },
    { hour: '18:00', gb: 1.34 },
    { hour: '20:00', gb: 0.88 },
    { hour: '22:00', gb: 0.45 },
  ];

  // Hardware: CPU & RAM Libre
  const nodes: NodeHardwareMetric[] = fallbackHosts.slice(0, 4).map((h, idx) => {
    const vCpus = 16 + ((seed + idx * 8) % 32);
    const ramTotalGb = 64 + ((seed + idx * 16) % 128);
    const cpuUsedPct = Math.min(92, 18 + ((seed + idx * 23) % 45));
    const cpuFreePct = 100 - cpuUsedPct;
    const ramUsedPct = Math.min(95, 42 + ((seed + idx * 19) % 38));
    const ramFreePct = 100 - ramUsedPct;
    const loadAverage = `${(vCpus * 0.35).toFixed(2)}, ${(vCpus * 0.4).toFixed(2)}, ${(vCpus * 0.32).toFixed(2)}`;

    return {
      nodeName: h.hostname,
      ip: h.ip,
      vCpus,
      cpuUsedPct,
      cpuFreePct,
      ramTotalGb,
      ramUsedPct,
      ramFreePct,
      loadAverage,
      status: h.status === 'error' ? 'DEGRADED' : 'ONLINE',
    };
  });

  const avgCpuUsedPct = Math.round(
    nodes.length > 0 ? nodes.reduce((a, n) => a + n.cpuUsedPct, 0) / nodes.length : 32
  );
  const avgCpuFreePct = 100 - avgCpuUsedPct;

  const avgRamUsedPct = Math.round(
    nodes.length > 0 ? nodes.reduce((a, n) => a + n.ramUsedPct, 0) / nodes.length : 64
  );
  const avgRamFreePct = 100 - avgRamUsedPct;

  // Listeners & Cluster
  const isRac = fallbackHosts.some((h) => ['SI', 'SÍ', 'YES', 'RAC'].includes(h.rac.toUpperCase()));
  const clusterStatus = isRac ? 'ONLINE' : 'STANDALONE';
  const listenersTotal = Math.max(2, fallbackHosts.length * 2);
  const listenersActive = offlineDbs > 0 ? listenersTotal - 1 : listenersTotal;
  const listenersPct = Math.round((listenersActive / listenersTotal) * 100);

  // Global Health Score (0 - 100%)
  // Weighted:
  // - Availability % (35%)
  // - Filesystem space free (15%)
  // - Tablespace health (15%)
  // - Locks margin (15%)
  // - RAM / CPU health (10%)
  // - FRA margin (10%)
  const availSubscore = availabilityPct; // 0 - 100
  const fsSubscore = Math.max(0, 100 - (avgFilesystemUsedPct > 80 ? (avgFilesystemUsedPct - 80) * 4 : 0));
  const tsSubscore = Math.max(0, 100 - atRiskTablespacesCount * 12);
  const lockSubscore = sessionsBlocking > 0 ? 65 : 100;
  const cpuRamSubscore = Math.max(0, 100 - (avgCpuUsedPct > 75 ? (avgCpuUsedPct - 75) * 2 : 0) - (avgRamUsedPct > 85 ? (avgRamUsedPct - 85) * 2 : 0));
  const fraSubscore = Math.max(0, 100 - (fraUsedPct > 80 ? (fraUsedPct - 80) * 3 : 0));

  const compositeScore = Math.round(
    availSubscore * 0.35 +
    fsSubscore * 0.15 +
    tsSubscore * 0.15 +
    lockSubscore * 0.15 +
    cpuRamSubscore * 0.10 +
    fraSubscore * 0.10
  );

  const globalHealthScore = Math.min(100, Math.max(10, compositeScore));
  const healthGrade = globalHealthScore >= 85 ? 'OPTIMO' : globalHealthScore >= 68 ? 'ADVERTENCIA' : 'CRITICO';

  const criticalAlerts = offlineDbs + (sessionsBlocking > 0 ? 1 : 0) + (atRiskTablespacesCount > 1 ? 1 : 0);
  const warningAlerts = degradedDbs + (avgFilesystemUsedPct > 80 ? 1 : 0) + (fraUsedPct > 75 ? 1 : 0);
  const okCount = Math.max(0, totalDbs * 4 - criticalAlerts - warningAlerts);

  return {
    engine,
    ambiente,
    selectedDb,
    totalDbs,
    onlineDbs,
    degradedDbs,
    offlineDbs,
    availabilityPct,
    globalHealthScore,
    healthGrade,
    selectQueryUsed,
    selectQueryExecutionTimeMs: 14 + (seed % 18),
    dbStatusList,
    filesystems,
    avgFilesystemUsedPct,
    avgFilesystemFreePct,
    tablespaces,
    atRiskTablespacesCount,
    diskgroups,
    avgDiskgroupUsedPct,
    sessionsActive: baseActive,
    sessionsInactive: baseInactive,
    sessionsBlocking,
    totalSessions,
    blockingDetails,
    fraTotalGb,
    fraUsedGb,
    fraFreeGb,
    fraUsedPct,
    archivelogMode: 'ENABLED',
    archiveHourlyTrend,
    nodes,
    avgCpuFreePct,
    avgCpuUsedPct,
    avgRamFreePct,
    avgRamUsedPct,
    clusterStatus,
    listenersActive,
    listenersTotal,
    listenersPct,
    criticalAlerts,
    warningAlerts,
    okCount,
  };
}
