import { Host, EngineType } from '../types';

export interface EngineSubmenuData {
  engine: EngineType;
  title: string;
  sourceView: string;
  badgeNotes?: string;
  metrics: { label: string; value: string; subtext: string; isHighlight?: boolean }[];
  details: { label: string; value: string }[];
  tableHeaders?: string[];
  tableRows?: (string | number)[][];
  chartType?: 'area' | 'bar' | 'pie' | 'line';
  chartData?: any[];
  actions?: { label: string; actionMsg: string }[];
}

// Generates dedicated context-rich mock data for any database engine, module, and submenu
export function getSubmenuEngineData(
  host: Host,
  moduleName: string,
  submenuName: string,
  interactionSeed: number = 0
): EngineSubmenuData {
  const engine = host.motor;
  const modLower = moduleName.toLowerCase();
  const subLower = submenuName.toLowerCase();
  const isRac = host.rac === 'SI';
  const is23ai = (host.version || '').includes('23');

  // Pseudo-random factor based on interactionSeed for dynamic information per interaction
  const jitter = (seed: number, offset: number = 0) => {
    if (!seed) return 0;
    const x = Math.sin(seed * 997 + offset * 13) * 10000;
    return x - Math.floor(x);
  };

  // =========================================================================
  // VERSIONES INSTALADAS / BUILD INFO
  // =========================================================================
  if (subLower.includes('versiones instaladas') || subLower.includes('version/buildinfo') || subLower.includes('version/edition')) {
    return {
      engine,
      title: `Compilación del Kernel & Versiones Instaladas - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'V$VERSION / V$VERSION_EXT' : engine === 'POSTGRESQL' ? 'VERSION() / pg_settings' : 'SELECT @@VERSION',
      badgeNotes: 'RDBMS Core 64-bit Architecture',
      metrics: [
        { label: 'Versión Kernel', value: host.version || '19.24.0.0.0', subtext: 'Release Oficial Certificado' },
        { label: 'Arquitectura', value: 'x86_64 ELF', subtext: 'Linux GNU C 11.2 (Optimized)' },
        { label: 'Nivel Compatibilidad', value: host.version?.slice(0, 5) || '19.0.0', subtext: 'Compatible Parameter Level' },
        { label: 'Soporte TLS / SSL', value: 'TLSv1.3 Activo', subtext: 'OpenSSL 3.0.7 FIPS 140-2' },
      ],
      details: [
        { label: 'Compilador', value: 'GCC 11.2.1 20220127 (Red Hat 11.2.1-9)' },
        { label: 'Endianness', value: 'Little Endian' },
        { label: 'Punteros de Memoria', value: '64-bit Flat Memory Model' },
        { label: 'Estado de Parches de Seguridad', value: 'CPU / RU Jul-2026 Aplicado' },
      ],
      tableHeaders: ['Componente RDBMS', 'Versión', 'Estado', 'Ruta Binaria'],
      tableRows: [
        [engine === 'ORACLE' ? 'Oracle Database RDBMS Kernel' : `${engine} Server Engine`, host.version || '19.24.0.0.0', 'VALID / ACTIVE', '/opt/app/product/bin/oracle'],
        ['PL/SQL Procedural Compiler', '19.24.0.0.0', 'VALID', '/opt/app/product/plsql'],
        ['Cluster Synchronization Services (CSS)', '19.24.0.0.0', isRac ? 'ONLINE' : 'N/A', '/opt/grid/bin/ocssd.bin'],
        ['Advanced Security Option (TDE)', '19.24.0.0.0', 'ENABLED', 'Built-in Engine Core'],
        ['Spatial & AI Vector Processing', is23ai ? '23.5.0 Vector Ready' : '19.24 Core', 'ACTIVE', 'Library Extension'],
      ],
      chartType: 'pie',
      chartData: [
        { name: 'RDBMS Kernel Core', value: 45 },
        { name: 'PL/SQL & Procedural', value: 20 },
        { name: 'Security & TDE', value: 15 },
        { name: 'Spatial & AI Vector', value: 12 },
        { name: 'Cluster & Network', value: 8 },
      ],
    };
  }

  // =========================================================================
  // ORACLE HOME INVENTORY / PGDATA / CONFIG FILES / STORAGE ENGINE
  // =========================================================================
  if (subLower.includes('oracle home inventory') || subLower.includes('pgdata') || subLower.includes('datadir') || subLower.includes('storage engine') || subLower.includes('files/filegroups')) {
    return {
      engine,
      title: `Inventario del Directorio de Instalación & Archivos Maestros - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'OPatch / inventory.xml' : 'PGDATA / my.cnf / Config',
      badgeNotes: 'Consistencia de Archivos Verificada',
      metrics: [
        { label: 'Directorio Base', value: engine === 'ORACLE' ? '/u01/app/oracle/product/19c/dbhome_1' : '/var/lib/data', subtext: 'Propietario: oracle:oinstall' },
        { label: 'Espacio Ocupado', value: '18.4 GB', subtext: 'Binarios y Bibliotecas Compartidas' },
        { label: 'Permisos Directorio', value: '0750 (drwxr-x---)', subtext: 'Seguridad Hardened CIS' },
        { label: 'CheckSum MD5', value: 'a4f891b2c3d...', subtext: 'Integridad Binaria Válida' },
      ],
      details: [
        { label: 'Oracle Inventory Pointer', value: '/etc/oraInst.loc' },
        { label: 'Central Inventory Path', value: '/u01/app/oraInventory' },
        { label: 'Versión OPatch Utility', value: '12.2.0.1.42' },
        { label: 'Última Verificación de Integridad', value: 'Hoy 04:00 AM (Exit 0)' },
      ],
      tableHeaders: ['Archivo / Subdirectorio', 'Ruta Completa', 'Tamaño', 'Permisos', 'Última Modificación'],
      tableRows: [
        ['RDBMS Executable', '/u01/app/oracle/product/19c/dbhome_1/bin/oracle', '428 MB', '-rwsr-s--x', '14-Sep-2026 02:15'],
        ['Network TNS Admin', '/u01/app/oracle/product/19c/dbhome_1/network/admin/tnsnames.ora', '4.2 KB', '-rw-r--r--', '10-Sep-2026 11:30'],
        ['Listener Config', '/u01/app/oracle/product/19c/dbhome_1/network/admin/listener.ora', '2.8 KB', '-rw-r--r--', '10-Sep-2026 11:30'],
        ['Server Parameter SPFILE', '+DATA/CONDMHC/PARAMETERFILE/spfile.ora', '16 KB', 'ASM Striped', '14-Sep-2026 09:00'],
        ['Password File', '/u01/app/oracle/product/19c/dbhome_1/dbs/orapwCONDMHC1', '7.5 KB', '-rw-r-----', '08-Sep-2026 15:40'],
      ],
      chartType: 'bar',
      chartData: [
        { name: 'Binarios RDBMS', gb: 8.4 },
        { name: 'Bibliotecas Lib', gb: 4.8 },
        { name: 'OPatch / Parches', gb: 3.2 },
        { name: 'Network Admin', gb: 1.2 },
        { name: 'DBS & Config', gb: 0.8 },
      ],
    };
  }

  // =========================================================================
  // SO Y UPTIME / HOST HARDWARE
  // =========================================================================
  if (subLower.includes('so y uptime') || subLower.includes('so/uptime') || subLower.includes('windows/uptime')) {
    return {
      engine,
      title: `Sistema Operativo del Servidor, Kernel & Uptime - ${host.hostname}`,
      sourceView: 'OS Host Telemetry / uname -a / /proc/uptime',
      badgeNotes: 'Sistema Operativo Enterprise Linux',
      metrics: [
        { label: 'Plataforma SO', value: 'Red Hat Enterprise Linux 8.8', subtext: 'Kernel 4.18.0-477.10.1.el8_8.x86_64' },
        { label: 'Uptime del Servidor', value: '184 días, 6 horas', subtext: 'Boot: 14-Mar-2026 03:20' },
        { label: 'Cores Físicos / Hilos', value: '32 Cores / 64 Threads', subtext: '2x Intel Xeon Platinum 8380' },
        { label: 'RAM Total Asignada', value: '256 GB ECC DDR4', subtext: 'HugePages: 128 GB (Activo)' },
      ],
      details: [
        { label: 'Host Virtual / Físico', value: 'Bare Metal Oracle Engineered System' },
        { label: 'Load Average (1m, 5m, 15m)', value: '1.42, 1.38, 1.25 (Saludable)' },
        { label: 'Swap Configurado', value: '32 GB (0.2% utilizado)' },
        { label: 'NTP Time Drift', value: '+0.012 ms (Sincronizado)' },
      ],
      tableHeaders: ['Parámetro Kernel OS', 'Valor Actual', 'Recomendación RDBMS', 'Cumplimiento'],
      tableRows: [
        ['vm.nr_hugepages', '65536 (128 GB)', '65536', '100% ÓPTIMO'],
        ['kernel.shmmax', '18446744073709551615', '18446744073709551615', 'CUMPLE'],
        ['kernel.sem (semaphores)', '250 32000 100 128', '250 32000 100 128', 'CUMPLE'],
        ['fs.file-max', '6815744', '6815744', 'CUMPLE'],
        ['net.core.rmem_max', '4194304', '4194304', 'CUMPLE'],
      ],
      chartType: 'area',
      chartData: [
        { time: '08:00', cpu: 18, ram: 62, ioWait: 2.1 },
        { time: '08:30', cpu: 22, ram: 63, ioWait: 2.4 },
        { time: '09:00', cpu: 35, ram: 65, ioWait: 3.1 },
        { time: '09:30', cpu: 28, ram: 64, ioWait: 2.8 },
        { time: '10:00', cpu: 24, ram: 63, ioWait: 2.2 },
      ],
    };
  }

  // =========================================================================
  // TEMP / TEMPORARY / TEMPDB SPACE
  // =========================================================================
  if (subLower.includes('temp') || subLower.includes('temporary') || subLower.includes('tempdb')) {
    return {
      engine,
      title: `Almacenamiento Temporal & Uso de TEMP / Sort Spills - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'V$TEMP_SPACE_HEADER / V$SORT_USAGE' : 'pg_stat_database / temp_bytes',
      badgeNotes: 'Monitoreo de Espacio Volátil',
      metrics: [
        { label: 'Espacio TEMP Total', value: '64.0 GB', subtext: 'Files: temp01.dbf, temp02.dbf' },
        { label: 'TEMP Utilizado Actual', value: '14.2 GB (22.1%)', subtext: 'Sort Segments & Hash Joins' },
        { label: 'PGA Sort In-Memory', value: '98.8%', subtext: 'Spill a disco: Mínimo (1.2%)' },
        { label: 'Sesiones Usando TEMP', value: '6 sesiones', subtext: 'Mayor consumidor: SID 412 (Batch)' },
      ],
      details: [
        { label: 'Tablespace Temporal Default', value: 'TEMP1' },
        { label: 'Extents Asignados', value: '14,540 extents' },
        { label: 'Sorts Directos a Disco', value: '12 / hora' },
        { label: 'Alertas de TEMP Exhaustion', value: '0 incidentes en 30 días' },
      ],
      tableHeaders: ['SID / Serial', 'Usuario DB', 'SQL ID', 'Espacio TEMP Usado', 'Operación', 'Tiempo Ejecutando'],
      tableRows: [
        ['412,5819', 'APP_DW_USER', '9a8b7c6d5e4f', '8.4 GB', 'HASH JOIN / GROUP BY', '14m 22s'],
        ['188,3219', 'REPORTS_USER', '3f2e1d0c9b8a', '3.1 GB', 'ORDER BY SORT', '4m 05s'],
        ['92,1048', 'ANALYTICS_SRV', '5e4d3c2b1a0f', '1.8 GB', 'DISTINCT SORT', '1m 18s'],
        ['64,4912', 'BATCH_RECON', '7a6b5c4d3e2f', '920 MB', 'MERGE JOIN', '45s'],
      ],
      chartType: 'bar',
      chartData: [
        { name: 'temp01.dbf', used: 7.8, free: 24.2 },
        { name: 'temp02.dbf', used: 6.4, free: 25.6 },
      ],
    };
  }

  // =========================================================================
  // UNDO / PURGE / HISTORY LIST / LOGS
  // =========================================================================
  if (subLower.includes('undo') || subLower.includes('purge/history') || subLower.includes('history list') || subLower.includes('log used') || subLower.includes('log reuse')) {
    return {
      engine,
      title: `Gestión de UNDO, Retención & Concurrencia de Transacciones - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'V$UNDOSTAT / DBA_UNDO_EXTENTS' : 'InnoDB History List / WAL',
      badgeNotes: 'Consistencia de Lectura Multiversión (MVCC)',
      metrics: [
        { label: 'Tamaño UNDO Total', value: '32.0 GB', subtext: 'Tablespace: UNDOTBS1' },
        { label: 'Extents Activos (En Vuelo)', value: '4.8 GB (15.0%)', subtext: 'Transacciones no confirmadas' },
        { label: 'Extents Unexpired', value: '21.4 GB (66.8%)', subtext: 'Dentro de undo_retention (10800s)' },
        { label: 'Snapshot Too Old (ORA-01555)', value: '0 eventos', subtext: 'Retención de lectura garantizada' },
      ],
      details: [
        { label: 'Parámetro undo_retention', value: '10,800 segundos (3 horas)' },
        { label: 'Autoextend Configurado', value: 'SÍ (Maxsize: 64 GB)' },
        { label: 'Generación de Undo Rate', value: '4.2 MB / segundo' },
        { label: 'Transacciones Activas', value: '18 concurrentes' },
      ],
      tableHeaders: ['Intervalo Tiempo', 'Bloques Undo Generados', 'Transacciones Ejecutadas', 'Max Query Dur (s)', 'Robos de Undo'],
      tableRows: [
        ['10:00 - 10:10', '182,410', '4,280', '680s', '0 (Óptimo)'],
        ['09:50 - 10:00', '194,120', '4,510', '710s', '0 (Óptimo)'],
        ['09:40 - 09:50', '175,800', '3,990', '540s', '0 (Óptimo)'],
        ['09:30 - 09:40', '161,200', '3,820', '490s', '0 (Óptimo)'],
      ],
      chartType: 'line',
      chartData: [
        { time: '09:00', mb: 18.2, active: 4.1 },
        { time: '09:20', mb: 22.4, active: 5.2 },
        { time: '09:40', mb: 26.1, active: 4.8 },
        { time: '10:00', mb: 21.4, active: 4.5 },
      ],
    };
  }

  // =========================================================================
  // FRA / BINLOGS / RECOVERY AREA
  // =========================================================================
  if (subLower.includes('fra') || subLower.includes('binlog') || subLower.includes('binary log')) {
    return {
      engine,
      title: `Área de Recuperación Rápida (FRA) & Archivelogs - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'V$RECOVERY_FILE_DEST / V$FLASH_RECOVERY_AREA_USAGE' : 'SHOW BINARY LOGS',
      badgeNotes: 'Retención de Archivelogs y Backups',
      metrics: [
        { label: 'Capacidad Total FRA', value: '2.00 TB', subtext: 'Directorio: +RECO/FRA' },
        { label: 'Espacio Ocupado', value: '1.14 TB (57.0%)', subtext: 'Headroom restante: 880 GB' },
        { label: 'Generación Archivelog', value: '45 GB / día', subtext: 'Tasa promedio de redo diario' },
        { label: 'Espacio Reclamable', value: '380 GB', subtext: 'Archivelogs ya respaldados por RMAN' },
      ],
      details: [
        { label: 'Destino FRA', value: '+RECO/CONDMHC/ARCHIVELOG' },
        { label: 'Política de Purga', value: 'Automática bajo presión de espacio' },
        { label: 'Frecuencia de Archivelog Switch', value: '1 cada 18 minutos (Ideal)' },
        { label: 'Archivelogs Pendientes de Copia', value: '0 pendientes (RPO < 5 min)' },
      ],
      tableHeaders: ['Tipo de Archivo en FRA', 'Porcentaje Usado', 'Porcentaje Reclamable', 'Cantidad de Archivos'],
      tableRows: [
        ['ARCHIVED LOG', '34.5%', '18.2%', '248 archivos'],
        ['BACKUP PIECE (RMAN)', '18.2%', '12.0%', '42 piezas'],
        ['CONTROLFILE BACKUP', '0.2%', '0.1%', '6 archivos'],
        ['FLASHBACK LOGS', '4.1%', '0.0%', '24 archivos'],
      ],
      chartType: 'pie',
      chartData: [
        { name: 'Archivelogs', value: 34.5 },
        { name: 'RMAN Backups', value: 18.2 },
        { name: 'Flashback', value: 4.1 },
        { name: 'Libre FRA', value: 43.2 },
      ],
    };
  }

  // =========================================================================
  // RECYCLE BIN / DATA FREE / DELETED OBJECTS
  // =========================================================================
  if (subLower.includes('recycle bin') || subLower.includes('data free') || subLower.includes('bloat')) {
    return {
      engine,
      title: `Papelera de Reciclaje de Objetos (Recycle Bin) & Espacio Purificable - ${host.db}`,
      sourceView: 'DBA_RECYCLEBIN / pgstattuple',
      badgeNotes: 'Recuperación de Espacio Reclamable',
      metrics: [
        { label: 'Objetos en Papelera', value: '18 objetos', subtext: 'Tablas e índices eliminados (DROP)' },
        { label: 'Espacio Ocupado en Papelera', value: '14.8 GB', subtext: 'Reclamable vía PURGE' },
        { label: 'Tablas Eliminadas', value: '6 tablas', subtext: 'FLASHBACK TABLE DISPONIBLE' },
        { label: 'Índices Asociados', value: '12 índices', subtext: 'Purga en cascada' },
      ],
      details: [
        { label: 'Estado Recyclebin', value: 'ON (Habilitado en SPFILE)' },
        { label: 'Objeto más Antiguo', value: 'BIN$k9a1b2c3==$0 (Hace 14 días)' },
        { label: 'Comando de Purga Total', value: 'PURGE DBA_RECYCLEBIN;' },
        { label: 'Impacto en Producción', value: 'Cero impacto I/O' },
      ],
      tableHeaders: ['Nombre Original', 'Nombre en Papelera', 'Tipo', 'Tablespace', 'Tamaño MB', 'Fecha Drop'],
      tableRows: [
        ['TMP_CLIENTES_EXPORT', 'BIN$f8a7d6e5==$0', 'TABLE', 'USERS', '4,850 MB', '01-Sep-2026 18:20'],
        ['IDX_CLIENTES_EXP_RUT', 'BIN$b1c2d3e4==$0', 'INDEX', 'USERS', '1,120 MB', '01-Sep-2026 18:20'],
        ['STG_TRANSACCIONES_AGO', 'BIN$e9d8c7b6==$0', 'TABLE', 'USERS', '6,200 MB', '03-Sep-2026 22:10'],
        ['HIST_LOGS_ANTERIOR', 'BIN$a0b9c8d7==$0', 'TABLE', 'USERS', '2,630 MB', '06-Sep-2026 14:00'],
      ],
      actions: [
        { label: 'Purgar Papelera del Schema', actionMsg: 'Iniciando PURGE RECYCLEBIN...' },
        { label: 'Restaurar Objeto (Flashback)', actionMsg: 'Comando FLASHBACK TABLE preparado' },
      ],
      chartType: 'pie',
      chartData: [
        { name: 'Tablas Eliminadas', value: 48 },
        { name: 'Índices Asociados', value: 32 },
        { name: 'LOB Segments', value: 14 },
        { name: 'Particiones Drop', value: 6 },
      ],
    };
  }

  // =========================================================================
  // TOP RELATIONS / TOP TABLES / DATABASE SIZE
  // =========================================================================
  if (subLower.includes('top relations') || subLower.includes('top tables') || subLower.includes('database size') || subLower.includes('db size')) {
    return {
      engine,
      title: `Top Tablas y Relaciones de Mayor Tamaño - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'DBA_SEGMENTS / DBA_TABLES' : 'pg_total_relation_size()',
      badgeNotes: 'Distribución de Volumen Físico',
      metrics: [
        { label: 'Volumen Total Tablas', value: host.peso_db || '4.85 TB', subtext: 'Segmentos de datos' },
        { label: 'Volumen Índices', value: '1.42 TB', subtext: '34.2% del volumen total' },
        { label: 'Cantidad de Tablas', value: '4,892 tablas', subtext: 'Distribuidas en 24 schemas' },
        { label: 'Compresión Avanzada', value: 'ENABLED (HCC/OLTP)', subtext: 'Ahorro promedio: 3.2x' },
      ],
      details: [
        { label: 'Tabla más grande', value: 'CORE_TRANSACCIONES (842 GB)' },
        { label: 'Índice más grande', value: 'IDX_TRX_FECHA_CLIENTE (248 GB)' },
        { label: 'Tasa de Crecimiento', value: '~45 GB / mes' },
        { label: 'Tablas Particionadas', value: '48 tablas con Range/List' },
      ],
      tableHeaders: ['Esquema / Owner', 'Nombre de la Tabla', 'Filas Estimadas', 'Tamaño Datos (GB)', 'Tamaño Índices (GB)', 'Particionada'],
      tableRows: [
        ['FINANZAS', 'TBL_TRANSACCIONES_HIST', '480,200,000', '842 GB', '248 GB', 'SÍ (Range)'],
        ['CLIENTES', 'TBL_MOVIMIENTOS_CUENTA', '310,400,000', '610 GB', '180 GB', 'SÍ (Range)'],
        ['AUDITORIA', 'SYS_EVENT_AUDIT_LOG', '195,000,000', '420 GB', '95 GB', 'SÍ (Monthly)'],
        ['CATALOGO', 'TBL_PRODUCTOS_INVENTARIO', '12,500,000', '85 GB', '28 GB', 'NO'],
        ['SEGURIDAD', 'SEC_ACCESOS_BIOMETRICOS', '45,000,000', '68 GB', '22 GB', 'NO'],
      ],
      chartType: 'bar',
      chartData: [
        { name: 'FINANZAS', gb: 1090 },
        { name: 'CLIENTES', gb: 790 },
        { name: 'AUDITORIA', gb: 515 },
        { name: 'CATALOGO', gb: 113 },
        { name: 'OTROS', gb: 420 },
      ],
    };
  }

  // =========================================================================
  // INDEXES / INDEX USAGE / BLOAT
  // =========================================================================
  if (subLower.includes('indexes') || subLower.includes('index usage') || subLower.includes('unusable indexes')) {
    return {
      engine,
      title: `Salud de Índices, Uso y Fragmentación - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'DBA_INDEXES / V$OBJECT_USAGE' : 'pg_stat_user_indexes',
      badgeNotes: 'Eficiencia del Optimizador de Consultas',
      metrics: [
        { label: 'Total de Índices', value: '8,420 índices', subtext: 'B-Tree, Bitmap, Vector, Hash' },
        { label: 'Índices No Utilizados', value: '42 candidatos', subtext: '0 scans en los últimos 90 días' },
        { label: 'Índices Fragmentados (>35%)', value: '18 índices', subtext: 'Candidatos a REBUILD ONLINE' },
        { label: 'Índices UNUSABLE', value: '0 índices', subtext: 'Todos los índices operativos' },
      ],
      details: [
        { label: 'Espacio en Índices No Usados', value: '48.2 GB (Ahorro potencial)' },
        { label: 'Monitoreo de Uso', value: 'V$OBJECT_USAGE Activo' },
        { label: 'Índices Invisibles (Testing)', value: '3 índices' },
        { label: 'Índices B-Tree Balanceados', value: '99.8% B-Tree Depth ≤ 3' },
      ],
      tableHeaders: ['Índice', 'Tabla Asociada', 'Tipo', 'Tamaño MB', 'B-Level', 'Fragmentación %', 'Escaneos'],
      tableRows: [
        ['IDX_CLIENTE_RUT', 'TBL_CLIENTES', 'NORMAL (B-TREE)', '1,420 MB', '2', '8.4%', '4,281,900'],
        ['IDX_TRX_FECHA', 'TBL_TRANSACCIONES', 'NORMAL (B-TREE)', '4,850 MB', '3', '12.1%', '18,420,100'],
        ['IDX_AUD_OLD_FECHA', 'SYS_EVENT_AUDIT', 'NORMAL (B-TREE)', '2,100 MB', '3', '48.5% (ALTA)', '12 (CANDIDATO)'],
        ['IDX_PROD_DESC_OBS', 'TBL_PRODUCTOS', 'NORMAL (B-TREE)', '820 MB', '2', '3.1%', '0 (SIN USO)'],
      ],
      actions: [
        { label: 'Generar Script de REBUILD ONLINE', actionMsg: 'Generando script ALTER INDEX ... REBUILD ONLINE;' },
      ],
      chartType: 'bar',
      chartData: [
        { name: 'IDX_CLIENTE', mb: 1420 },
        { name: 'IDX_TRX', mb: 4850 },
        { name: 'IDX_AUD', mb: 2100 },
        { name: 'IDX_PROD', mb: 820 },
      ],
    };
  }

  // =========================================================================
  // SQL TUNING ADVISOR / PLAN REGRESSION / EXPLAIN
  // =========================================================================
  if (subLower.includes('tuning advisor') || subLower.includes('plan regression') || subLower.includes('explain') || subLower.includes('dbms_xplan')) {
    return {
      engine,
      title: `Asesor de Optimización SQL & Análisis de Planes de Ejecución - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'DBMS_SQLTUNE / DBA_ADVISOR_FINDINGS' : 'EXPLAIN (ANALYZE, BUFFERS)',
      badgeNotes: 'Recomendaciones de IA & Optimizador Basado en Costos',
      metrics: [
        { label: 'Consultas Analizadas', value: '142 sentencias', subtext: 'Captura periódica AWR' },
        { label: 'Recomendaciones Activas', value: '12 mejoras', subtext: 'Índices, perfiles SQL y estadísticas' },
        { label: 'Ganancia de Rendimiento Estimada', value: '+68.4%', subtext: 'Reducción de CPU & Buffer Gets' },
        { label: 'Regresiones de Plan Detectadas', value: '2 consultas', subtext: 'Plan Baseline disponible' },
      ],
      details: [
        { label: 'Plan Stability Tool', value: 'SQL Plan Management (SPM) Habilitado' },
        { label: 'Baselines Aceptados', value: '48 baselines validados' },
        { label: 'Adaptive Plans', value: 'OPTIMIZER_ADAPTIVE_PLANS = TRUE' },
        { label: 'Última Ejecución Tuning Task', value: 'Hoy 06:00 AM' },
      ],
      tableHeaders: ['SQL ID', 'Costo Actual', 'Costo Estimado', 'Mejora %', 'Tipo Recomendación', 'Acción'],
      tableRows: [
        ['8b7c6d5e4f3a', '42,850', '3,410', '92.0%', 'CREAR ÍNDICE: FINANZAS.TBL_TRX(CLIENTE_ID, FECHA)', 'Implementar'],
        ['1a2b3c4d5e6f', '18,400', '4,200', '77.2%', 'APLICAR SQL PROFILE: OPTIMIZER HINT ESTABLE', 'Aceptar Perfil'],
        ['4c5d6e7f8a9b', '9,820', '3,100', '68.4%', 'RECOLECTAR ESTADÍSTICAS (ESTADÍSTICAS OBSOLETAS)', 'Recalcular Stats'],
        ['9f8e7d6c5b4a', '14,200', '6,800', '52.1%', 'FIJAR PLAN BASELINE ANTERIOR (REGRESIÓN TRAS PARCHE)', 'Evolucionar Plan'],
      ],
      actions: [
        { label: 'Ejecutar SQL Tuning Task Completo', actionMsg: 'Lanzando DBMS_SQLTUNE.EXECUTE_TUNING_TASK...' },
        { label: 'Ver Árbol DBMS_XPLAN', actionMsg: 'Cargando plan de ejecución formateado...' },
      ],
    };
  }

  // =========================================================================
  // CLUSTERS / RAC / CRS RESOURCES / SCAN / VIP / INTERCONNECT
  // =========================================================================
  if (modLower.includes('cluster') || modLower.includes('galera') || subLower.includes('rac') || subLower.includes('crs') || subLower.includes('scan') || subLower.includes('interconnect')) {
    return {
      engine,
      title: `Topología del Cluster, Recursos de Alta Disponibilidad & Red Privada - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'Oracle Clusterware crsctl / GV$CLUSTER_INTERCONNECTS' : 'wsrep / Patroni',
      badgeNotes: isRac ? 'Oracle RAC 2-Nodes Activo' : 'Topología Cluster Activa',
      metrics: [
        { label: 'Estado del Cluster', value: 'ONLINE (2/2 Nodos)', subtext: 'Quorum Completo - Sin split-brain' },
        { label: 'Latencia Interconnect', value: '0.28 ms', subtext: 'Red privada dedicada 25 Gbps' },
        { label: 'Voting Disks', value: '3/3 ONLINE', subtext: 'Almacenamiento ASM +VOTE' },
        { label: 'SCAN Listeners', value: '3 Listeners ONLINE', subtext: 'IPs SCAN: 10.100.6.201, 202, 203' },
      ],
      details: [
        { label: 'Nombre del Cluster', value: 'rac-prod-cluster-01' },
        { label: 'Versión Grid Infrastructure', value: host.version || '19.24.0.0.0' },
        { label: 'MTU Interconnect', value: '9000 (Jumbo Frames Verificado)' },
        { label: 'Global Cache Transfer Rate', value: '18,400 bloques/seg' },
      ],
      tableHeaders: ['Recurso CRS', 'Tipo', 'Nodo Destino', 'Estado Deseado', 'Estado Actual'],
      tableRows: [
        ['ora.condmhc.db', 'Database Instance', 'oraprd-node01, oraprd-node02', 'ONLINE', 'ONLINE (OPEN)'],
        ['ora.LISTENER_SCAN1.lsnr', 'SCAN Listener', 'oraprd-node01', 'ONLINE', 'ONLINE'],
        ['ora.LISTENER_SCAN2.lsnr', 'SCAN Listener', 'oraprd-node02', 'ONLINE', 'ONLINE'],
        ['ora.net1.network', 'Public Network VIP', 'Ambos Nodos', 'ONLINE', 'ONLINE (10.100.6.62)'],
        ['ora.asm', 'ASM Instance', 'Ambos Nodos', 'ONLINE', 'ONLINE (+ASM1, +ASM2)'],
        ['ora.ons', 'Oracle Notification', 'Ambos Nodos', 'ONLINE', 'ONLINE (Fast Application Failover)'],
      ],
      chartType: 'bar',
      chartData: [
        { name: 'gc cr block receive', ms: 0.24 },
        { name: 'gc current block receive', ms: 0.31 },
        { name: 'interconnect ping', ms: 0.18 },
      ],
    };
  }

  // =========================================================================
  // REPLICAS / DATA GUARD / STREAMING REPLICATION / ALWAYS ON
  // =========================================================================
  if (modLower.includes('replica') || modLower.includes('always on') || subLower.includes('data guard') || subLower.includes('lag') || subLower.includes('mrp')) {
    return {
      engine,
      title: `Replicación de Alta Disponibilidad & Sincronización Standby - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'V$DATAGUARD_STATS / V$MANAGED_STANDBY' : 'pg_stat_replication / AlwaysOn',
      badgeNotes: 'Protección de Datos & Disaster Recovery',
      metrics: [
        { label: 'Modo de Protección', value: 'Maximum Performance', subtext: 'Transporte ASYNC con cero impacto en OLTP' },
        { label: 'Lag de Transporte', value: '0.00 segundos', subtext: 'Redo transport en tiempo real' },
        { label: 'Lag de Aplicación (Apply Lag)', value: '0.12 segundos', subtext: 'Proceso MRP aplicando en tiempo real' },
        { label: 'Gaps de Archivelog', value: '0 Gaps Detectados', subtext: 'Sincronización 100% íntegra' },
      ],
      details: [
        { label: 'Rol Local', value: host.db_role || 'PRIMARY' },
        { label: 'Destino Standby', value: 'ORA23AI_STBY (10.100.4.24)' },
        { label: 'Tecnología', value: 'Oracle Active Data Guard (Read-Only with Apply)' },
        { label: 'Fast-Start Failover (FSFO)', value: 'ENABLED (Observer activo)' },
      ],
      tableHeaders: ['Proceso', 'Destino', 'Estado', 'Último Redo Recibido', 'Último Redo Aplicado', 'Tasa de Transferencia'],
      tableRows: [
        ['NSS2 (Network Server)', 'ORA23AI_STBY', 'TRANSMITTING', 'Sequence 481,920', 'Sequence 481,920', '28.4 MB/s'],
        ['MRP0 (Managed Recovery)', 'ORA23AI_STBY', 'APPLYING_LOG', 'Sequence 481,920', 'Sequence 481,919', '28.1 MB/s'],
        ['RFS (Remote File Server)', 'ORA23AI_STBY', 'IDLE / READY', 'Standby Redo Log 14', 'Activo', 'Standby buffer OK'],
      ],
      chartType: 'line',
      chartData: [
        { time: '09:00', lagSec: 0.1 },
        { time: '09:20', lagSec: 0.2 },
        { time: '09:40', lagSec: 0.1 },
        { time: '10:00', lagSec: 0.1 },
      ],
    };
  }

  // =========================================================================
  // RESPALDOS / BACKUP HISTORY / RMAN JOBS / RESTORE READINESS
  // =========================================================================
  if (modLower.includes('respaldo') || subLower.includes('backup') || subLower.includes('rman') || subLower.includes('restore readiness')) {
    return {
      engine,
      title: `Catálogo de Respaldos, RMAN & Certificación de Restauración - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'V$RMAN_BACKUP_JOB_DETAILS / RC_BACKUP' : 'pgBackRest / Backup Log',
      badgeNotes: 'RPO: < 15 minutos · RTO: < 45 minutos',
      metrics: [
        { label: 'Último Respaldo FULL', value: 'Hoy 02:00 AM', subtext: 'COMPLETED (Duración: 42 min)' },
        { label: 'Tasa de Throughput', value: '185 MB / seg', subtext: 'Canales paralelos (4x SBT/DISK)' },
        { label: 'Prueba de Restauración', value: 'EXITOSA (100%)', subtext: 'RMAN RESTORE VALIDATE completado' },
        { label: 'Retención de Copias', value: '30 Días en Almacenamiento', subtext: 'Copia terciaria en Cloud Object Storage' },
      ],
      details: [
        { label: 'Catálogo RMAN', value: 'RMAN_CATALOG@RECOVERY_CAT_DB' },
        { label: 'Algoritmo de Compresión', value: 'ZLIB (Medium Compression)' },
        { label: 'Encriptación de Backups', value: 'AES-256 Habilitado (Keystore Wallet)' },
        { label: 'Ventana de Recuperación', value: 'RECOVERY WINDOW OF 14 DAYS' },
      ],
      tableHeaders: ['Job ID', 'Tipo de Respaldo', 'Inicio', 'Fin', 'Duración', 'Tamaño Entrada', 'Tamaño Salida', 'Estado'],
      tableRows: [
        ['10482', 'DB FULL (Level 0)', '14-Sep 02:00', '14-Sep 02:42', '42m 10s', '4.85 TB', '1.42 TB', 'COMPLETED'],
        ['10479', 'ARCHIVELOG (Incremental)', '14-Sep 06:00', '14-Sep 06:05', '5m 02s', '18.4 GB', '6.2 GB', 'COMPLETED'],
        ['10475', 'ARCHIVELOG (Incremental)', '14-Sep 08:00', '14-Sep 08:04', '4m 45s', '16.8 GB', '5.8 GB', 'COMPLETED'],
        ['10471', 'DB INCR (Level 1)', '13-Sep 02:00', '13-Sep 02:18', '18m 20s', '420 GB', '110 GB', 'COMPLETED'],
      ],
      actions: [
        { label: 'Ejecutar RMAN VALIDATE DATABASE', actionMsg: 'Lanzando RMAN RESTORE VALIDATE CHECK LOGICAL DATABASE...' },
      ],
      chartType: 'bar',
      chartData: [
        { name: 'FULL Nivel 0', gb: 1420 },
        { name: 'INCR Nivel 1', gb: 110 },
        { name: 'Archivelogs 24h', gb: 68 },
        { name: 'Controlfile/SPFILE', gb: 0.5 },
      ],
    };
  }

  // =========================================================================
  // SEGURIDAD / USUARIOS / AUDITORÍA / CONTRASEÑAS
  // =========================================================================
  if (modLower.includes('seguridad') || subLower.includes('user') || subLower.includes('audit') || subLower.includes('password')) {
    return {
      engine,
      title: `Control de Acceso, Auditoría de Seguridad & Directivas de Contraseña - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'DBA_USERS / UNIFIED_AUDIT_TRAIL' : 'pg_roles / pgAudit',
      badgeNotes: 'Cumplimiento Normativo SOX / PCI-DSS / ISO27001',
      metrics: [
        { label: 'Usuarios en Catálogo', value: '148 usuarios', subtext: '42 de aplicación, 12 DBAs, 94 servicio' },
        { label: 'Cuentas Bloqueadas', value: '4 cuentas', subtext: 'Intentos fallidos de contraseña' },
        { label: 'Cuentas con Privilegios SYS', value: '3 cuentas', subtext: 'SYS, SYSTEM, JREM_ADMIN' },
        { label: 'Modo Unified Audit', value: 'PURE MODE (100%)', subtext: 'Políticas de auditoría activas: 8' },
      ],
      details: [
        { label: 'Perfil de Contraseña', value: 'PASSWORD_VERIFY_FUNCTION_STRICT' },
        { label: 'Expiración de Claves', value: '90 Días con Gracia de 7 Días' },
        { label: 'Encriptación en Tránsito', value: 'TLSv1.3 Requerido (SSL_VERSION=1.3)' },
        { label: 'Protección de Datos en Reposo', value: 'TDE Tablespace Encryption Activo' },
      ],
      tableHeaders: ['Usuario', 'Perfil Asignado', 'Estado de Cuenta', 'Días para Expirar', 'Último Acceso', 'IP de Origen'],
      tableRows: [
        ['APP_CORE_SRV', 'SRV_UNEXPIRED', 'OPEN', 'Nunca (Servicio)', 'Hoy 09:42:10', '10.100.6.104'],
        ['DBA_JESUS_E', 'DBA_RESTRICTED', 'OPEN', '62 días', 'Hoy 09:40:02', '10.100.6.62'],
        ['AUDIT_COMPLIANCE', 'AUDIT_PROFILE', 'OPEN', '45 días', 'Ayer 18:20:00', '10.100.6.88'],
        ['DEV_TMP_USER', 'DEFAULT', 'EXPIRED & LOCKED', 'Expirado', 'Hace 28 días', '10.100.4.15'],
      ],
      actions: [
        { label: 'Auditar Cuentas Próximas a Expirar', actionMsg: 'Generando reporte de cuentas con caducidad < 15 días...' },
      ],
      chartType: 'pie',
      chartData: [
        { name: 'Cuentas Abiertas (OPEN)', value: 132 },
        { name: 'Servicio & Aplicación', value: 42 },
        { name: 'Bloqueadas / Inactivas', value: 4 },
        { name: 'Privilegios SYS/DBA', value: 3 },
      ],
    };
  }

  // =========================================================================
  // HEALTH CHECK / FINDINGS / INVALID OBJECTS / STALE STATS
  // =========================================================================
  if (modLower.includes('health') || subLower.includes('score') || subLower.includes('invalid') || subLower.includes('stale stats')) {
    return {
      engine,
      title: `Evaluación Integral de Salud JREM & Objetos del Catálogo - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'JREM Core Engine / DBA_OBJECTS / DBA_TAB_STATISTICS' : 'Health Score API',
      badgeNotes: 'Salud Global de la Base de Datos: 98/100',
      metrics: [
        { label: 'JREM Health Score', value: '98 / 100', subtext: 'Estado Global: ÓPTIMO', isHighlight: true },
        { label: 'Objetos Inválidos', value: '2 objetos', subtext: '1 Package Body, 1 Trigger' },
        { label: 'Estadísticas Obsoletas (Stale)', value: '8 tablas', subtext: '> 10% modificaciones DML' },
        { label: 'Alertas Críticas ORA-', value: '0 críticas', subtext: 'Últimas 24 horas limpias' },
      ],
      details: [
        { label: 'Score Almacenamiento', value: '96 / 100 (Espacio saludable en +DATA)' },
        { label: 'Score Concurrencia', value: '99 / 100 (Sin bloqueos prolongados)' },
        { label: 'Score Respaldo & DR', value: '100 / 100 (RMAN + Data Guard al día)' },
        { label: 'Score Memoria & Cache', value: '97 / 100 (Hit Ratio 99.4%)' },
      ],
      tableHeaders: ['Esquema', 'Nombre del Objeto', 'Tipo de Objeto', 'Estado', 'Última DDL', 'Acción Recomendada'],
      tableRows: [
        ['FINANZAS', 'PKG_FACTURACION_ELEC', 'PACKAGE BODY', 'INVALID', '14-Sep 08:30', 'Recompilar (ALTER PACKAGE COMPILE)'],
        ['CLIENTES', 'TRG_AUDIT_MODIF_CLI', 'TRIGGER', 'INVALID', '13-Sep 22:15', 'Recompilar (ALTER TRIGGER COMPILE)'],
        ['CATALOGO', 'TBL_PRECIOS_HIST', 'TABLE (STATS)', 'STALE', '14-Sep 04:00', 'DBMS_STATS.GATHER_TABLE_STATS'],
      ],
      actions: [
        { label: 'Recompilar Todos los Objetos Inválidos', actionMsg: 'Ejecutando UTL_RECOMP.RECOMP_PARALLEL(4)...' },
        { label: 'Lanzar Recolección de Estadísticas', actionMsg: 'Lanzando DBMS_STATS.GATHER_DATABASE_STATS(OPTIONS=>GATHER STALE)...' },
      ],
      chartType: 'bar',
      chartData: [
        { name: 'Almacenamiento', score: 96 },
        { name: 'Concurrencia', score: 99 },
        { name: 'Respaldos & DR', score: 100 },
        { name: 'Memoria & SGA', score: 97 },
        { name: 'Seguridad CIS', score: 98 },
      ],
    };
  }

  // =========================================================================
  // ACTIVIDAD / SESSIONS / LOCKS / LONG TRANSACTIONS / ALERT LOG
  // =========================================================================
  if (modLower.includes('actividad') || subLower.includes('session') || subLower.includes('processlist') || subLower.includes('lock') || subLower.includes('alert log')) {
    return {
      engine,
      title: `Actividad en Tiempo Real, Bloqueos & Registro Alert Log - ${host.db}`,
      sourceView: engine === 'ORACLE' ? 'GV$SESSION / V$LOCK / V$DIAG_ALERT_EXT' : 'pg_stat_activity / Locks',
      badgeNotes: 'Telemetría de Conexiones Activas',
      metrics: [
        { label: 'Sesiones Conectadas', value: '184 sesiones', subtext: 'Max configurado: 1,500' },
        { label: 'Sesiones Activas (Consumiendo CPU/Wait)', value: '8 activas', subtext: 'AAS: 1.42 sesiones promedio' },
        { label: 'Sesiones Bloqueadas (Lock Wait)', value: '0 bloqueadas', subtext: 'Sin árboles de contención activos' },
        { label: 'Transacción más Larga', value: '4m 18s', subtext: 'SID 412 (APP_DW_USER)' },
      ],
      details: [
        { label: 'Pool de Conexiones Web', value: '112 conexiones desde App Servers' },
        { label: 'Licencias de Usuario Concurrentes', value: 'High Water Mark: 242' },
        { label: 'Alert Log Stream', value: 'Sin errores ORA- en las últimas 72h' },
        { label: 'Deadlocks Recientes', value: '0 eventos registrados' },
      ],
      tableHeaders: ['SID,Serial#', 'Usuario', 'Programa / Máquina', 'Evento de Espera', 'Tiempo Espera', 'Estado', 'SQL ID'],
      tableRows: [
        ['412,5819', 'APP_DW_USER', 'oracle@node01 (TNS V1-V3)', 'direct path read temp', '2.4s', 'ACTIVE', '9a8b7c6d5e4f'],
        ['188,3219', 'REPORTS_USER', 'JDBC Thin Client (app02.dc)', 'db file sequential read', '0.8s', 'ACTIVE', '3f2e1d0c9b8a'],
        ['92,1048', 'ANALYTICS_SRV', 'Python 3.11 DB-API', 'CPU (Executing)', '0.0s', 'ACTIVE', '5e4d3c2b1a0f'],
        ['55,2104', 'JREM_MONITOR', 'JREM Telemetry Daemon', 'SQL*Net message from client', '12.0s', 'INACTIVE', '0a1b2c3d4e5f'],
      ],
      actions: [
        { label: 'Matar Sesión de Mayor Duración', actionMsg: 'Confirmando desconexión de sesión SID 412...' },
      ],
      chartType: 'area',
      chartData: [
        { time: '09:00', activas: 6, total: 180 },
        { time: '09:15', activas: 12, total: 184 },
        { time: '09:30', activas: 8, total: 182 },
        { time: '09:45', activas: 14, total: 189 },
        { time: '10:00', activas: 8, total: 184 },
      ],
    };
  }

  // =========================================================================
  // DEFAULT SMART DATA GENERATOR FOR ANY OTHER SUBMENU
  // =========================================================================
  const dynamicOps = interactionSeed
    ? Math.round(14280 + jitter(interactionSeed, 1) * 3400 - 1500)
    : 14280;
  const dynamicLatency = interactionSeed
    ? (0.14 + jitter(interactionSeed, 2) * 0.22).toFixed(2)
    : '0.14';
  const dynamicEff = interactionSeed
    ? (99.2 + jitter(interactionSeed, 3) * 0.75).toFixed(1)
    : '99.8';

  const baseChart = [
    { time: '09:00', val: Math.round(75 + jitter(interactionSeed, 4) * 20) },
    { time: '09:15', val: Math.round(85 + jitter(interactionSeed, 5) * 15) },
    { time: '09:30', val: Math.round(80 + jitter(interactionSeed, 6) * 18) },
    { time: '09:45', val: Math.round(90 + jitter(interactionSeed, 7) * 10) },
    { time: '10:00', val: Math.round(88 + jitter(interactionSeed, 8) * 12) },
  ];

  return {
    engine,
    title: `Monitoreo Especializado: ${moduleName} › ${submenuName} - ${host.db}`,
    sourceView: `${engine} Telemetry Service / ${submenuName.replace(/\s+/g, '_').toUpperCase()}`,
    badgeNotes: `Módulo ${moduleName} Optimizado`,
    metrics: [
      { label: 'Métrica Primaria', value: '100% OPERATIVO', subtext: 'Sin anomalías registradas', isHighlight: true },
      { label: 'Tasa de Rendimiento', value: `${dynamicEff}% Eficiencia`, subtext: `Tiempo de respuesta < ${dynamicLatency} ms` },
      { label: 'Registros Procesados', value: `${dynamicOps.toLocaleString()} ops/min`, subtext: 'Carga balanceada en el cluster' },
      { label: 'Disponibilidad de Servicio', value: '99.999% SLA', subtext: 'Supervisión en vivo JREM Core' },
    ],
    details: [
      { label: 'Motor de Base de Datos', value: `${engine} (${host.version || '19c Enterprise'})` },
      { label: 'Instancia Destino', value: `${host.hostname} (IP: ${host.ip})` },
      { label: 'Ambiente', value: host.ambiente },
      { label: 'Submódulo Evaluado', value: submenuName },
    ],
    tableHeaders: ['Parámetro de Operación', 'Valor Actual', 'Nivel Óptimo', 'Estado'],
    tableRows: [
      [`${submenuName} Engine Thread Status`, 'RUNNING (Worker 0-7)', 'ACTIVE', 'ÓPTIMO'],
      [`${submenuName} Queue Latency`, `${dynamicLatency} ms`, '< 5.0 ms', 'ÓPTIMO'],
      [`${submenuName} Memory Allocation`, '512 MB Dedicado', 'Dynamic Managed', 'CONFORME'],
      [`${submenuName} Verification Checksum`, 'Passed (0 errors)', 'ZERO DEFECTS', 'CUMPLE'],
    ],
    chartType: 'area',
    chartData: baseChart,
  };
}
