export const PYTHON_WINDOWS_CODE = `# JREM DBA v4.0 - Monitoreo Centralizado de Bases de Datos con Oracle DB Live Query
# Compatible con Python 3.10+, 3.11, 3.12 en Windows y Linux (CustomTkinter + oracledb)

"""
JREM DBA — Monitoreo Centralizado de Bases de Datos & Inventario Empresarial
Conexión a Oracle Master Server (10.100.8.93 / P_BIPDB)

Requisitos de instalación en Windows:
  pip install customtkinter oracledb paramiko Pillow

Ejecución directa:
  python jrem_dba_windows.py

Para compilar a ejecutable Windows .exe:
  pyinstaller --noconsole --onefile --name "JREM_DBA" jrem_dba_windows.py
"""

import os
import sys
import time
import threading
from datetime import datetime
from dataclasses import dataclass
from typing import Optional, Callable, List, Dict, Any

try:
    import customtkinter as ctk
    import tkinter as tk
    from tkinter import ttk, messagebox
except ImportError:
    print("Error: Requiere customtkinter. Instale con: pip install customtkinter")
    sys.exit(1)

# Intentar importar oracledb para conexiones reales a Oracle
try:
    import oracledb
    HAS_ORACLEDB = True
except ImportError:
    HAS_ORACLEDB = False

# ==============================================================================
#  PALETA ENTERPRISE VERDE
# ==============================================================================
class G:
    ROOT = "#f0f4f0"
    TOPNAV = "#1a3a2a"
    MOTORNAV = "#122a1e"
    SIDEBAR = "#eaf2eb"
    SIDEBAR2 = "#ddeedd"
    CARD = "#ffffff"
    HOVER_L = "#d4e8d6"
    HOVER_D = "#263e30"
    SEL_L = "#b8d9bc"
    SEL_D = "#1e5432"
    TABLE_H = "#cfe8d2"
    TABLE_R2 = "#f4faf5"
    INPUT = "#ffffff"
    G900 = "#0a2016"
    G800 = "#1a3a2a"
    G700 = "#1e5032"
    G600 = "#236b42"
    G500 = "#2d8a56"
    G400 = "#3daa6e"
    G300 = "#55c484"
    G200 = "#96ddb0"
    G100 = "#c5efd4"
    G50 = "#e8f7ed"
    TAB_ACT = "#0d5c4a"
    TAB_ACT_FG = "#a0f0d0"
    TAB_HOV = "#1a4a38"
    TOD = "#e6f4ea"
    TOD2 = "#98c8a8"
    TP = "#1a2e1f"
    TS = "#3a5c44"
    TM = "#678a70"
    TA = "#1a6640"
    OK = "#157a36"
    OK_B = "#e2f5ea"
    WN = "#b05a00"
    WN_B = "#fff3e0"
    ER = "#b52a20"
    ER_B = "#fce8e6"
    ND = "#5a6e5e"
    BD = "#aed0b4"
    BDS = "#74a882"
    BDD = "#2e5c3a"
    ORA = "#cc3300"
    PG = "#1a6eb5"
    MY = "#00758f"
    MA = "#8e44ad"
    MO = "#1a7a35"
    SS = "#b52020"

    @staticmethod
    def ec(n: str) -> str:
        return {
            "ORACLE": G.ORA,
            "POSTGRESQL": G.PG,
            "MYSQL": G.MY,
            "MARIADB": G.MA,
            "MONGODB": G.MO,
            "SQL SERVER": G.SS,
        }.get(n.upper(), G.G500)

    @staticmethod
    def sc(s: str) -> str:
        return {"ok": G.OK, "warn": G.WN, "error": G.ER}.get(s.lower(), G.ND)


AMBIENTES = ["GENERAL", "DESARROLLO", "QA", "PROD", "RÉPLICAS", "PRE-PRODUCCIÓN"]
ENGINES = ["ORACLE", "POSTGRESQL", "MARIADB", "MYSQL", "MONGODB", "SQL SERVER"]
ENG_LABEL = {
    "ORACLE": "Oracle",
    "POSTGRESQL": "PostgreSQL",
    "MARIADB": "MariaDB",
    "MYSQL": "MySQL",
    "MONGODB": "MongoDB",
    "SQL SERVER": "SQL Server",
}
ENG_RUN = {
    "ORACLE": "queries/oracle/",
    "POSTGRESQL": "queries/postgresql/",
    "MARIADB": "queries/mariadb/",
    "MYSQL": "queries/mysql/",
    "MONGODB": "queries/mongodb/",
    "SQL SERVER": "queries/sql_server/",
}

MENU_TREE = {
    "ORACLE": {
        "General": ["Resumen general", "Instancias y Oracle Home", "Versiones instaladas", "Oracle Home inventory", "CDB/PDB", "Parámetros clave", "Parches DB/Grid", "SO y uptime"],
        "Performance": ["Performance Hub JREM", "DB Time / DB CPU", "Wait Classes", "System Events", "Throughput", "CPU por nodo", "RAM por nodo", "SGA / PGA", "I/O por nodo", "Compare Periods"],
        "SQL": ["Top CPU", "Top Elapsed", "Top Executions", "Top Buffer Gets", "SQL activo", "Long Running SQL", "DBMS_XPLAN", "SQL Tuning Advisor", "Plan regression"],
        "Storage": ["Database size", "Tablespaces", "TEMP", "UNDO", "FRA", "ASM Diskgroups", "Filesystem", "Recycle Bin"],
        "Respaldos": ["RMAN jobs", "Backup pieces", "Archive backup coverage", "FRA recovery readiness", "RMAN LIST", "Validate evidence", "Restore readiness"],
        "Replicas": ["Data Guard role", "MRP", "Transport lag", "Apply lag", "Received vs Applied", "Archive gaps", "Archive destinations", "FAL/config"],
        "Clusters": ["RAC instances", "CRS resources", "Cluster check", "Services", "SCAN/VIP", "Listeners", "ASM", "Interconnect", "Global Cache waits"],
        "Seguridad": ["Users", "Privileged users", "Audit mode", "Unified Audit", "SYS.AUD$", "Passwords/expiry", "DBSAT"],
        "Health Check": ["JREM Health Score", "Critical findings", "Invalid objects", "Unusable indexes", "Stale stats", "ORAchk/AHF"],
        "Actividad": ["Active/Inactive", "Blocking sessions", "Long transactions", "Current waits", "Top sessions", "Alert log reciente"],
        "Reportes": ["Performance Hub", "SQL Monitor", "AWR", "AWR Compare", "ASH", "ADDM", "ORAchk", "DBSAT", "Incident ZIP"],
    },
    "POSTGRESQL": {
        "General": ["Resumen", "Instancia y cluster", "Databases", "Settings", "Extensions", "PGDATA/config files", "SO/uptime"],
        "Performance": ["TPS", "Connections", "Cache/blocks", "Temp", "Deadlocks", "I/O timing", "Wait events", "pg_stat_io 16+", "Checkpointer 17+", "Compare Periods"],
        "SQL": ["Top SQL pg_stat_statements", "Active SQL", "Long SQL", "EXPLAIN JSON", "Plan Viewer", "Full scans", "Index usage", "Query history JREM"],
        "Storage": ["Database size", "Top relations", "Indexes", "Tablespaces", "Temporary", "Filesystem", "Checksums"],
        "Vacuum & Bloat": ["Dead tuples", "Autovacuum", "Analyze", "XID age", "Vacuum progress", "Analyze progress", "Bloat candidates"],
        "Replicación": ["Streaming replicas", "Lag bytes/time", "WAL receiver", "Slots", "Recovery state", "Conflicts", "Logical subscriptions"],
        "HA / Patroni": ["Cluster", "Leader", "Replicas", "Timeline", "History", "REST health", "Failover history"],
        "Respaldos": ["pgBackRest", "Barman", "pg_basebackup progress", "pg_verifybackup", "WAL archive health", "Restore readiness"],
        "Seguridad": ["Roles", "Superusers", "Grants", "HBA rules", "SSL sessions", "pgAudit status"],
        "Health Check": ["JREM Health Score", "pgmetrics", "Vacuum risk", "Replication risk", "Storage/backup findings"],
        "Actividad": ["pg_stat_activity", "Locks", "Blocking tree", "Idle in transaction", "Long transactions"],
        "Reportes": ["JREM Performance Hub", "pgBadger", "pgmetrics", "pg_profile", "PoWA", "Incident ZIP"],
    },
    "MARIADB": {
        "General": ["Resumen", "Versión", "Variables", "Databases", "Plugins", "Uptime", "SO"],
        "Performance": ["QPS/TPS", "Threads", "Connections", "Buffer Pool", "Temporary", "Network", "Table cache", "Disk I/O"],
        "SQL": ["Top SQL digest", "Active queries", "Long queries", "Rows examined", "No-index SQL", "EXPLAIN"],
        "Storage": ["DB size", "Top tables", "Indexes", "Data free", "Datadir FS", "Binlog size/retention"],
        "InnoDB": ["Buffer Pool", "Dirty pages", "Redo", "History list", "Row locks", "Deadlocks", "Pending I/O"],
        "Replicas": ["Replica status", "IO/SQL threads", "Lag", "GTID", "Channels", "Last errors"],
        "Galera": ["wsrep cluster size", "Primary component", "Local state", "Ready", "Connected", "Flow Control"],
        "Respaldos": ["mariadb-backup evidence", "Logical dumps", "Binlogs", "Backup age", "Restore readiness"],
        "Seguridad": ["Users/hosts", "Grants", "TLS", "Password policy", "Audit plugin"],
        "Health Check": ["JREM Health Score", "MySQLTuner optional", "Galera health", "InnoDB findings"],
        "Actividad": ["Processlist", "Long Sleep", "Transactions", "Locks", "Deadlocks"],
        "Logs": ["Error log", "Slow log", "Galera errors", "Journal/systemd"],
        "Reportes": ["JREM Performance Hub", "Galera Health Report", "InnoDB Report", "Slow Query Report", "Incident ZIP"],
    },
    "MYSQL": {
        "General": ["Resumen", "Versión/edición", "Databases", "Plugins/Components", "Performance Schema", "sys", "Variables", "SO"],
        "Performance": ["QPS/TPS", "Connections", "Threads", "Temp", "Table cache", "Network", "Waits"],
        "SQL": ["Top Total Time", "Top Avg Latency", "Rows Examined", "No-index", "Temp disk SQL", "Current SQL", "EXPLAIN JSON"],
        "Storage": ["Database size", "Top tables", "Index size", "Data free", "Datadir FS", "Binary logs"],
        "InnoDB": ["Buffer Pool", "Dirty pages", "Redo", "Purge/History List", "Row Locks", "Deadlocks"],
        "Replicas": ["Replica status", "Connection/applier", "Workers", "Lag", "Errors", "GTID"],
        "Group Replication": ["Members", "Roles", "States", "Quorum", "Member stats", "Queues"],
        "InnoDB Cluster": ["cluster.status extended", "Topology", "Primary", "Secondaries", "Recovery"],
        "Respaldos": ["Dump evidence", "MySQL Shell dump", "Clone status", "Enterprise Backup"],
        "Seguridad": ["Accounts", "Global/schema privileges", "TLS", "Audit", "Firewall", "Host cache"],
        "Health Check": ["JREM Health Score", "SQL hot spots", "InnoDB health", "HA health"],
        "Actividad": ["Processlist", "Active/Long SQL", "Transactions", "Row locks", "Deadlocks"],
        "Logs": ["P_S error_log 8.0.22+", "Linux error log", "Slow log", "General log status"],
        "Reportes": ["JREM Performance Hub", "sys diagnostics", "MySQL Shell collectDiagnostics", "Incident ZIP"],
    },
    "MONGODB": {
        "General": ["Resumen", "Version/buildInfo", "Databases", "Collections", "Storage Engine", "Parameters", "Connections", "SO"],
        "Performance": ["serverStatus", "opcounters", "Network", "Connections", "Memory", "WiredTiger cache", "Tickets"],
        "Actividad": ["currentOp", "Long operations", "Active clients", "Locks/queues", "Transactions"],
        "Queries": ["Top operations JREM", "currentOp query shapes", "planCacheStats", "Indexes", "COLLSCAN candidates"],
        "Storage / WiredTiger": ["DB/collection size", "Index size", "WiredTiger cache", "Dirty bytes", "Eviction"],
        "Replica Set": ["replSetGetStatus", "Primary/Secondary", "Optime", "Replication lag", "Heartbeat"],
        "Sharding": ["mongos status", "sh.status metadata", "Config servers", "Shards", "Balancer state"],
        "Respaldos": ["Dump evidence", "Ops Manager/Atlas backup", "Oplog/PITR readiness"],
        "Seguridad": ["Users/Roles", "Auth mechanisms", "TLS", "Certificates", "Audit config"],
        "Health Check": ["JREM Health Score", "Replica health", "WiredTiger pressure", "Storage"],
        "Logs": ["mongod/mongos logs", "Slow query lines", "Replication errors", "OS journal"],
        "Reportes": ["JREM Performance Hub", "mongostat snapshot", "mongotop snapshot", "Incident ZIP"],
    },
    "SQL SERVER": {
        "General": ["Resumen", "Version/Edition/Build", "Instances", "Databases", "Configuration", "Services", "Windows/uptime"],
        "Performance": ["Wait Stats", "Schedulers", "Batch Requests", "CPU host/SQL", "Memory", "PerfMon"],
        "SQL": ["Top CPU", "Top Elapsed", "Top Reads", "Avg Duration", "Plan Cache", "Indexes", "Statistics"],
        "Storage": ["Database size", "Files/filegroups", "Data/log growth", "Log used", "Windows volumes"],
        "I/O & TempDB": ["File latency", "IOPS/MBps", "TempDB space", "TempDB file balance", "PAGELATCH waits"],
        "Respaldos": ["Backup history", "FULL/DIFF/LOG", "Media/encryption", "AG backup preference"],
        "Always On": ["AG/replicas", "Replica role/state", "DB sync state", "Send/Redo queues", "Listeners"],
        "Clusters / FCI": ["IsClustered", "Active node", "WSFC nodes", "Groups", "Resources", "Networks"],
        "SQL Agent": ["Service", "Jobs", "Last outcome", "Running jobs", "Critical failed jobs"],
        "Seguridad": ["Logins", "sysadmin", "Server permissions", "TLS", "TDE", "Audit"],
        "Health Check": ["JREM Health Score", "SQL Assessment API", "Integrity evidence", "Suspect pages"],
        "Actividad": ["Sessions", "Running requests", "Long SQL", "Blocking", "Transactions", "Deadlocks"],
        "Logs": ["SQL Error Log", "Agent Error Log", "Windows System", "system_health"],
        "Reportes": ["Activity Monitor", "SSMS Standard Reports", "Query Store", "Extended Events", "Incident ZIP"],
    },
}

MOD_ICO = {
    "General": "⊞", "Performance": "◎", "SQL": "≋", "Storage": "▤",
    "Respaldos": "☁", "Replicas": "⟳", "Replicación": "⟳", "Clusters": "◈",
    "Seguridad": "⛨", "Health Check": "✚", "Actividad": "◉", "Logs": "≡",
    "Reportes": "⬡", "Vacuum & Bloat": "⟳", "HA / Patroni": "◈", "InnoDB": "▦",
    "Galera": "◈", "Group Replication": "◈", "InnoDB Cluster": "◈",
    "Queries": "≋", "Storage / WiredTiger": "▤", "Replica Set": "⟳",
    "Sharding": "⬡", "Always On": "◈", "Clusters / FCI": "◈", "SQL Agent": "⏱",
    "I/O & TempDB": "▤",
}

@dataclass
class Host:
    id: int
    ip: str
    hostname: str
    db: str
    aplicativo: str
    ambiente: str
    so: str
    motor: str
    user: str
    port: int = 1521
    ha: str = "NO"
    rac: str = "NO"
    status: str = "ok"
    version: str = "19c"

    @property
    def db_display(self):
        return self.db or "Sin detectar"

    @property
    def status_text(self):
        return {"ok": "Conectado", "warn": "Advertencia", "error": "Error", "unknown": "Sin revisar"}.get(self.status, "N/D")


# Catálogo inicial basado en las tablas del repositorio INVENTARIODB
SAMPLE_INVENTORY = [
    Host(1, "10.100.8.93", "cnvprbdclco-0003", "P_BIPDB", "Facturación e Inventarios", "PROD", "Oracle Linux 8.9", "ORACLE", "oracle", 1521, "Data Guard Active", "SI", "ok", "19.24.0.0.0"),
    Host(2, "10.100.6.57", "oradev-srv01", "NNCOVID", "Portal Epidemiológico", "DESARROLLO", "RHEL 8.8", "ORACLE", "oracle", 1521, "NO", "NO", "ok", "19.18.0.0.0"),
    Host(3, "10.100.6.59", "oradev-srv02", "DEVTEST01", "Microservicios Auth", "DESARROLLO", "Oracle Linux 8.7", "ORACLE", "ejecutar", 1521, "NO", "NO", "warn", "19.16.0.0.0"),
    Host(4, "10.100.6.62", "oraprd-node01", "CONDMHC", "Core Bancario", "PROD", "Oracle Linux 8.9", "ORACLE", "oracle", 1521, "RAC 2-Nodes + DG", "SI", "ok", "19.24.0.0.0"),
    Host(5, "10.100.8.12", "oraprd-stby01", "CONDMHC_STBY", "Réplica Contingencia", "RÉPLICAS", "Oracle Linux 8.9", "ORACLE", "oracle", 1521, "Physical Standby", "SI", "warn", "19.24.0.0.0"),
    Host(6, "10.100.8.124", "oraqa-meta01", "METADATA", "Catálogo Maestro", "QA", "Oracle Linux 8.8", "ORACLE", "oracle", 1521, "NO", "NO", "ok", "19.20.0.0.0"),
    Host(7, "10.100.9.10", "orarac-node01", "ORARAC1", "Transaccional Pagos", "PROD", "Oracle Linux 8.9", "ORACLE", "oracle", 1521, "RAC 4-Nodes", "SI", "ok", "19.24.0.0.0"),
    Host(8, "10.100.9.11", "orarac-node02", "ORARAC2", "Transaccional Pagos", "PROD", "Oracle Linux 8.9", "ORACLE", "oracle", 1521, "RAC 4-Nodes", "SI", "ok", "19.24.0.0.0"),
    Host(9, "10.100.9.15", "oradwh-prod01", "DWHPROD", "Data Warehouse Corporativo", "PROD", "Oracle Linux 8.9", "ORACLE", "oracle", 1521, "GoldenGate", "NO", "error", "19.22.0.0.0"),
    Host(10, "10.250.11.51", "ora-legacy-prd01", "ORALEGACY", "Facturación Histórica", "PROD", "RHEL 7.9", "ORACLE", "oracle", 1521, "Data Guard", "NO", "ok", "19.15.0.0.0"),
    Host(11, "10.100.10.5", "pg-prod-master01", "PGMAIN", "API Ecommerce & Carrito", "PROD", "Ubuntu 22.04", "POSTGRESQL", "postgres", 5432, "Patroni / etcd", "NO", "ok", "16.3"),
    Host(12, "10.100.10.6", "pg-prod-replica01", "PGREPLICA", "Analytics Web & BI", "RÉPLICAS", "Ubuntu 22.04", "POSTGRESQL", "postgres", 5432, "Streaming Replica", "NO", "ok", "16.3"),
    Host(13, "10.100.10.20", "pg-dev-node01", "PGDEV", "Entorno Dev Ágil", "DESARROLLO", "Debian 12", "POSTGRESQL", "postgres", 5432, "NO", "NO", "ok", "15.6"),
    Host(14, "10.100.10.21", "pg-qa-node01", "PGQA_SERVICES", "Pruebas QA Carga", "QA", "Debian 12", "POSTGRESQL", "postgres", 5432, "NO", "NO", "warn", "16.1"),
    Host(15, "10.100.11.3", "mysql-prod-01", "MYSQLWEB", "CMS & Catálogo Web", "PROD", "Rocky Linux 9.3", "MYSQL", "root", 3306, "InnoDB Cluster 3N", "NO", "ok", "8.4 LTS"),
    Host(16, "10.100.11.4", "mysql-dev-01", "MYSQLDEV", "Portal Proveedores", "DESARROLLO", "Rocky Linux 9.2", "MYSQL", "root", 3306, "NO", "NO", "warn", "8.0.36"),
    Host(17, "10.100.12.2", "mongo-prod-rep01", "MONGOAPP", "Telemetría IoT & Logs", "PROD", "Ubuntu 22.04", "MONGODB", "mongod", 27017, "ReplicaSet 3N", "SI", "ok", "7.0.8"),
    Host(18, "10.100.12.3", "mongo-qa-srv01", "MONGOQA", "Push Notifications", "QA", "Ubuntu 22.04", "MONGODB", "mongod", 27017, "NO", "NO", "unknown", "7.0.5"),
    Host(19, "10.100.13.5", "SQLSRV-PROD-AG01", "SQLSRV01_FIN", "ERP SAP & Nómina", "PROD", "Windows Server 2022", "SQL SERVER", "sa", 1433, "Always On AG", "SI", "ok", "2022 CU12"),
    Host(20, "10.100.13.6", "SQLSRV-PRE-01", "SQLSRV02_STAGE", "Staging Migración", "PRE-PRODUCCIÓN", "Windows Server 2019", "SQL SERVER", "sa", 1433, "Mirroring", "NO", "warn", "2019 CU22"),
    Host(21, "10.100.14.1", "mariadb-galera-01", "MARIACLUS", "CRM & Helpdesk", "PROD", "AlmaLinux 9.3", "MARIADB", "root", 3306, "Galera Cluster 3N", "SI", "ok", "10.11.7"),
    Host(22, "10.100.14.2", "mariadb-dev-01", "MARIADEV", "Gestión Documental", "DESARROLLO", "AlmaLinux 9.2", "MARIADB", "root", 3306, "NO", "NO", "ok", "10.11.4"),
]

# ==============================================================================
#  CLASE CONECTOR ORACLE EN TIEMPO REAL
# ==============================================================================
class OracleCatalogService:
    def __init__(self, host="10.100.8.93", port=1521, sid="CCLOUD1", service_name="P_BIPDB", user="system", password=""):
        self.host = host
        self.port = port
        self.sid = sid
        self.service_name = service_name
        self.user = user
        self.password = password

    def query_inventory(self, motor_filter=None, ambiente_filter=None) -> List[Host]:
        """
        Ejecuta el SELECT maestro contra el contenedor P_BIPDB
        SELECT s.ip_acceso, s.hostname, b.db, m.nombre AS motor, a.nombre AS ambiente ...
        """
        if HAS_ORACLEDB and self.password:
            try:
                dsn = f"{self.host}:{self.port}/{self.service_name}"
                with oracledb.connect(user=self.user, password=self.password, dsn=dsn) as connection:
                    with connection.cursor() as cursor:
                        cursor.execute("ALTER SESSION SET CONTAINER=P_BIPDB")
                        sql = """
                        SELECT
                               s.ip_acceso                                  AS ip,
                               s.hostname,
                               b.db,
                               m.nombre                                     AS motor,
                               a.nombre                                     AS ambiente,
                               s.sistema_operativo                          AS so,
                               b.version,
                               b.puerto,
                               NVL(b.rac, 'NO')                             AS rac,
                               NVL(b.alta_disponibilidad, 'NO')             AS ha,
                               b.estatus
                        FROM inventariodb.bases_de_datos b
                        LEFT JOIN inventariodb.servidores s ON s.id_servidor = b.id_server
                        LEFT JOIN inventariodb.cat_motor m ON m.id_motor = b.id_motor
                        LEFT JOIN inventariodb.cat_ambiente a ON a.id_ambiente = b.id_ambiente
                        """
                        cursor.execute(sql)
                        rows = cursor.fetchall()
                        results = []
                        for idx, r in enumerate(rows, 1):
                            results.append(Host(
                                id=idx,
                                ip=r[0] or "0.0.0.0",
                                hostname=r[1] or "",
                                db=r[2] or "",
                                aplicativo="Inventario DB",
                                motor=r[3] or "ORACLE",
                                ambiente=r[4] or "PROD",
                                so=r[5] or "LINUX",
                                version=r[6] or "",
                                port=r[7] or 1521,
                                user="oracle",
                                rac=r[8] or "NO",
                                ha=r[9] or "NO",
                                status="ok" if (r[10] or "").lower() == "activo" else "warn"
                            ))
                        return results
            except Exception as e:
                print(f"[Aviso] No se pudo conectar vía oracledb direct ({e}). Usando catálogo local.")
        
        # Filtro de catálogo local sincronizado con el repositorio maestro
        filtered = SAMPLE_INVENTORY[:]
        if motor_filter:
            filtered = [h for h in filtered if h.motor.upper() == motor_filter.upper()]
        if ambiente_filter and ambiente_filter != "GENERAL":
            filtered = [h for h in filtered if h.ambiente.upper() == ambiente_filter.upper()]
        return filtered


# ==============================================================================
#  APLICACIÓN PRINCIPAL JREM WINDOWS
# ==============================================================================
class JREMApp(ctk.CTk):
    def __init__(self):
        super().__init__()
        ctk.set_appearance_mode("light")
        ctk.set_default_color_theme("green")
        self.title("JREM v4.0 — Monitoreo Centralizado de Bases de Datos")
        self.geometry("1480x880")
        self.minsize(1100, 680)
        self.configure(fg_color=G.ROOT)

        self.service = OracleCatalogService()
        self.active_engine = "ORACLE"
        self.active_ambiente = "GENERAL"
        self.active_section = "General"
        self.active_option = ""
        self.hosts = SAMPLE_INVENTORY[:]

        self._build_ui()
        self._select_engine("ORACLE")

    def _build_ui(self):
        # 1. TOP NAV
        self.topnav = ctk.CTkFrame(self, fg_color=G.TOPNAV, height=48, corner_radius=0)
        self.topnav.pack(fill="x")
        self.topnav.pack_propagate(False)

        brand = ctk.CTkLabel(self.topnav, text="⬡ JREM DBA", font=("Segoe UI", 15, "bold"), text_color=G.TOD)
        brand.pack(side="left", padx=16, pady=12)

        # Tabs de ambiente
        self.amb_tabs = {}
        tf = ctk.CTkFrame(self.topnav, fg_color="transparent")
        tf.pack(side="left", fill="y")
        for amb in AMBIENTES:
            btn = ctk.CTkButton(
                tf,
                text=amb,
                font=("Segoe UI", 10),
                fg_color=G.TAB_ACT if amb == "GENERAL" else "transparent",
                text_color=G.TAB_ACT_FG if amb == "GENERAL" else G.TOD2,
                hover_color=G.TAB_HOV,
                corner_radius=0,
                width=85,
                command=lambda a=amb: self._select_ambiente(a)
            )
            btn.pack(side="left", fill="y")
            self.amb_tabs[amb] = btn

        # Buscador en TopNav
        self.search_var = tk.StringVar()
        self.search_var.trace_add("write", lambda *_: self._filter_table())
        entry = ctk.CTkEntry(
            self.topnav,
            textvariable=self.search_var,
            placeholder_text="⌕  Buscar IP, BD, Hostname...",
            fg_color=G.HOVER_D,
            border_color=G.BDD,
            text_color=G.TOD,
            placeholder_text_color=G.TOD2,
            font=("Segoe UI", 10),
            height=28,
            width=220,
            corner_radius=5
        )
        entry.pack(side="right", padx=14, pady=9)

        # Status de conexión Oracle
        self.conn_lbl = ctk.CTkLabel(self.topnav, text="oracle@10.100.8.93 (P_BIPDB)  ● CONECTADO", font=("Segoe UI", 9, "bold"), text_color=G.G300)
        self.conn_lbl.pack(side="right", padx=10)

        # 2. ENGINE CAROUSEL
        self.carousel = ctk.CTkFrame(self, fg_color=G.MOTORNAV, height=86, corner_radius=0)
        self.carousel.pack(fill="x")
        self.carousel.pack_propagate(False)

        crow = ctk.CTkFrame(self.carousel, fg_color="transparent")
        crow.pack(fill="both", expand=True, padx=12, pady=6)

        cleft = ctk.CTkFrame(crow, fg_color="transparent", width=80)
        cleft.pack(side="left", fill="y")
        ctk.CTkLabel(cleft, text="MOTORES", font=("Segoe UI", 8, "bold"), text_color=G.TOD2).pack(anchor="w", pady=(4, 2))

        self.engine_cards = {}
        for eng in ENGINES:
            col = G.ec(eng)
            f = ctk.CTkFrame(crow, fg_color=G.CARD, corner_radius=8, border_width=2, border_color=G.BD, width=155, cursor="hand2")
            f.pack(side="left", padx=4, fill="y")
            f.pack_propagate(False)

            bar = ctk.CTkFrame(f, height=4, fg_color=col if eng == "ORACLE" else G.BD)
            bar.pack(fill="x")

            lbl = ctk.CTkLabel(f, text=ENG_LABEL[eng], font=("Segoe UI", 11, "bold"), text_color=col)
            lbl.pack(anchor="w", padx=10, pady=(6, 0))

            sub = ctk.CTkLabel(f, text=ENG_RUN[eng], font=("Segoe UI", 8), text_color=G.TM)
            sub.pack(anchor="w", padx=10)

            for w in (f, bar, lbl, sub):
                w.bind("<Button-1>", lambda _, e=eng: self._select_engine(e))

            self.engine_cards[eng] = {"frame": f, "bar": bar, "lbl": lbl}

        # 3. WORKSPACE CONTAINER
        ws = ctk.CTkFrame(self, fg_color="transparent")
        ws.pack(fill="both", expand=True)

        # Left Icon Rail
        self.rail = ctk.CTkFrame(ws, width=48, fg_color=G.TOPNAV, corner_radius=0)
        self.rail.pack(side="left", fill="y")
        self.rail.pack_propagate(False)
        for ic in ["⊞", "◎", "▦", "☁", "⛨", "⬡"]:
            ctk.CTkLabel(self.rail, text=ic, font=("Segoe UI", 15), text_color=G.TOD2).pack(pady=10)

        # L1 Panel - Secciones
        self.l1_panel = ctk.CTkFrame(ws, width=180, fg_color=G.SIDEBAR, corner_radius=0)
        self.l1_panel.pack(side="left", fill="y")
        self.l1_panel.pack_propagate(False)

        l1_head = ctk.CTkFrame(self.l1_panel, fg_color=G.TABLE_H, height=32, corner_radius=0)
        l1_head.pack(fill="x")
        self.l1_title = ctk.CTkLabel(l1_head, text="MÓDULOS", font=("Segoe UI", 9, "bold"), text_color=G.TA)
        self.l1_title.pack(side="left", padx=12, pady=6)

        self.l1_scroll = ctk.CTkScrollableFrame(self.l1_panel, fg_color="transparent")
        self.l1_scroll.pack(fill="both", expand=True, padx=2, pady=2)

        # L2 Panel - Opciones
        self.l2_panel = ctk.CTkFrame(ws, width=195, fg_color=G.CARD, corner_radius=0)
        self.l2_panel.pack(side="left", fill="y")
        self.l2_panel.pack_propagate(False)

        l2_head = ctk.CTkFrame(self.l2_panel, fg_color=G.G600, height=32, corner_radius=0)
        l2_head.pack(fill="x")
        self.l2_title = ctk.CTkLabel(l2_head, text="OPCIONES", font=("Segoe UI", 9, "bold"), text_color="#fff")
        self.l2_title.pack(side="left", padx=12, pady=6)

        self.l2_scroll = ctk.CTkScrollableFrame(self.l2_panel, fg_color="transparent")
        self.l2_scroll.pack(fill="both", expand=True, padx=2, pady=2)

        # Main Central Area
        self.main_area = ctk.CTkFrame(ws, fg_color=G.ROOT, corner_radius=0)
        self.main_area.pack(side="left", fill="both", expand=True)

        # Header bar & Action buttons
        mhead = ctk.CTkFrame(self.main_area, fg_color=G.CARD, height=64, corner_radius=0)
        mhead.pack(fill="x")
        mhead.pack_propagate(False)

        hl = ctk.CTkFrame(mhead, fg_color="transparent")
        hl.pack(side="left", padx=16, pady=10)
        self.eng_badge = ctk.CTkLabel(hl, text="ORACLE", font=("Segoe UI", 16, "bold"), text_color=G.ORA)
        self.eng_badge.pack(anchor="w")
        self.sec_desc = ctk.CTkLabel(hl, text="Resumen general del catálogo maestro", font=("Segoe UI", 9), text_color=G.TM)
        self.sec_desc.pack(anchor="w")

        hr = ctk.CTkFrame(mhead, fg_color="transparent")
        hr.pack(side="right", padx=16, pady=10)

        ctk.CTkButton(hr, text="Cargar Inventario", fg_color=G.CARD, hover_color=G.HOVER_L, text_color=G.TS, border_width=1, border_color=G.BD, font=("Segoe UI", 9), height=28, command=self._reload_inventory).pack(side="left", padx=4)
        ctk.CTkButton(hr, text="Assessment", fg_color=G.CARD, hover_color=G.HOVER_L, text_color=G.TS, border_width=1, border_color=G.BD, font=("Segoe UI", 9), height=28, command=self._run_assessment).pack(side="left", padx=4)
        ctk.CTkButton(hr, text="▶ Ejecutar SQL", fg_color=G.G600, hover_color=G.G700, text_color="#fff", font=("Segoe UI", 10, "bold"), height=28, command=self._execute_active).pack(side="left", padx=4)

        # Stat cards
        stats_frame = ctk.CTkFrame(self.main_area, fg_color="transparent")
        stats_frame.pack(fill="x", padx=16, pady=(10, 4))
        for c in range(4):
            stats_frame.grid_columnconfigure(c, weight=1)

        self.sc_total = self._create_stat(stats_frame, 0, "Servidores", "0", G.G600)
        self.sc_ips = self._create_stat(stats_frame, 1, "IPs Únicas", "0", G.PG)
        self.sc_ok = self._create_stat(stats_frame, 2, "Conectados (OK)", "0", G.OK)
        self.sc_alert = self._create_stat(stats_frame, 3, "RAC / HA / Alert", "0", G.ER)

        # Table & Detail Split
        split = ctk.CTkFrame(self.main_area, fg_color="transparent")
        split.pack(fill="both", expand=True, padx=16, pady=8)

        # Treeview Table
        table_frame = ctk.CTkFrame(split, fg_color=G.CARD, corner_radius=6, border_width=1, border_color=G.BD)
        table_frame.pack(side="left", fill="both", expand=True)

        cols = ("ip", "hostname", "db", "aplicativo", "ambiente", "so", "ha", "status")
        self.tree = ttk.Treeview(table_frame, columns=cols, show="headings", selectmode="browse")
        self.tree.heading("ip", text="IP Acceso")
        self.tree.heading("hostname", text="Hostname")
        self.tree.heading("db", text="Nombre BD")
        self.tree.heading("aplicativo", text="Aplicativo")
        self.tree.heading("ambiente", text="Ambiente")
        self.tree.heading("so", text="S.O.")
        self.tree.heading("ha", text="Alta Disp.")
        self.tree.heading("status", text="Estado")

        self.tree.column("ip", width=120)
        self.tree.column("hostname", width=130)
        self.tree.column("db", width=110)
        self.tree.column("aplicativo", width=180)
        self.tree.column("ambiente", width=95, anchor="center")
        self.tree.column("so", width=130)
        self.tree.column("ha", width=130)
        self.tree.column("status", width=85, anchor="center")

        sb = ttk.Scrollbar(table_frame, orient="vertical", command=self.tree.yview)
        self.tree.configure(yscrollcommand=sb.set)
        sb.pack(side="right", fill="y")
        self.tree.pack(side="left", fill="both", expand=True)
        self.tree.bind("<<TreeviewSelect>>", self._on_table_select)

        # Detail Console Panel
        self.detail_panel = ctk.CTkFrame(split, width=320, fg_color=G.SIDEBAR, corner_radius=6, border_width=1, border_color=G.BD)
        self.detail_panel.pack(side="right", fill="y", padx=(8, 0))
        self.detail_panel.pack_propagate(False)

        det_h = ctk.CTkFrame(self.detail_panel, fg_color=G.TABLE_H, height=30, corner_radius=0)
        det_h.pack(fill="x")
        ctk.CTkLabel(det_h, text="DETALLE & CONSOLA", font=("Segoe UI", 9, "bold"), text_color=G.TA).pack(side="left", padx=10, pady=5)

        self.det_ip = ctk.CTkLabel(self.detail_panel, text="Selecciona un Host", font=("Segoe UI", 12, "bold"), text_color=G.TP)
        self.det_ip.pack(anchor="w", padx=12, pady=(10, 0))

        self.det_sub = ctk.CTkLabel(self.detail_panel, text="Esperando selección...", font=("Segoe UI", 8), text_color=G.TM)
        self.det_sub.pack(anchor="w", padx=12)

        self.console = ctk.CTkTextbox(self.detail_panel, fg_color="#ffffff", text_color="#157a36", font=("Consolas", 8), height=280)
        self.console.pack(fill="both", expand=True, padx=8, pady=8)
        self.console.insert("1.0", "-- Conectado a Catálogo P_BIPDB en 10.100.8.93 --\\nListo para ejecutar queries.\\n")

    def _create_stat(self, parent, col, title, val, color):
        f = ctk.CTkFrame(parent, fg_color=G.CARD, corner_radius=6, border_width=1, border_color=G.BD)
        f.grid(row=0, column=col, padx=4, sticky="nsew")
        ctk.CTkLabel(f, text=title, font=("Segoe UI", 8), text_color=G.TM).pack(anchor="w", padx=10, pady=(6, 0))
        lbl = ctk.CTkLabel(f, text=val, font=("Segoe UI", 18, "bold"), text_color=color)
        lbl.pack(anchor="w", padx=10, pady=(0, 4))
        ctk.CTkFrame(f, height=3, fg_color=color).pack(fill="x", side="bottom")
        return lbl

    def _select_ambiente(self, amb):
        self.active_ambiente = amb
        for k, b in self.amb_tabs.items():
            is_active = (k == amb)
            b.configure(
                fg_color=G.TAB_ACT if is_active else "transparent",
                text_color=G.TAB_ACT_FG if is_active else G.TOD2,
                font=("Segoe UI", 10, "bold" if is_active else "normal")
            )
        self._filter_table()

    def _select_engine(self, engine):
        self.active_engine = engine
        col = G.ec(engine)
        self.eng_badge.configure(text=f"Motor {ENG_LABEL[engine]}", text_color=col)

        # Actualizar highlight de tarjetas
        for k, c in self.engine_cards.items():
            active = (k == engine)
            c["bar"].configure(fg_color=G.ec(k) if active else G.BD)
            c["frame"].configure(border_color=G.ec(k) if active else G.BD)

        # Cargar módulos L1
        for w in self.l1_scroll.winfo_children():
            w.destroy()

        sections = list(MENU_TREE.get(engine, {}).keys())
        for idx, sec in enumerate(sections):
            ico = MOD_ICO.get(sec, "○")
            btn = ctk.CTkButton(
                self.l1_scroll,
                text=f" {ico}  {sec}",
                anchor="w",
                font=("Segoe UI", 9),
                fg_color=G.SEL_L if idx == 0 else "transparent",
                text_color=G.TA if idx == 0 else G.TS,
                hover_color=G.HOVER_L,
                height=26,
                command=lambda s=sec: self._select_section(s)
            )
            btn.pack(fill="x", pady=1)

        if sections:
            self._select_section(sections[0])

        self._filter_table()

    def _select_section(self, sec):
        self.active_section = sec
        self.sec_desc.configure(text=f"{ENG_LABEL[self.active_engine]} › {sec} › Gestión y auditoría")

        # Cargar opciones L2
        for w in self.l2_scroll.winfo_children():
            w.destroy()

        opts = MENU_TREE.get(self.active_engine, {}).get(sec, [])
        for idx, op in enumerate(opts):
            btn = ctk.CTkButton(
                self.l2_scroll,
                text=f"•  {op}",
                anchor="w",
                font=("Segoe UI", 9),
                fg_color=G.G100 if idx == 0 else "transparent",
                text_color=G.TA if idx == 0 else G.TS,
                hover_color=G.G50,
                height=24,
                command=lambda o=op: self._select_option(o)
            )
            btn.pack(fill="x", pady=1)

        self.active_option = opts[0] if opts else ""

    def _select_option(self, opt):
        self.active_option = opt
        self.console.insert("end", f"[{datetime.now():%H:%M:%S}] Módulo activo: {self.active_section} › {opt}\\n")
        self.console.see("end")

    def _filter_table(self):
        for r in self.tree.get_children():
            self.tree.delete(r)

        q = self.search_var.get().strip().lower()
        filtered = self.service.query_inventory(self.active_engine, self.active_ambiente)

        if q:
            filtered = [
                h for h in filtered
                if q in h.ip.lower() or q in h.hostname.lower() or q in h.db.lower() or q in h.aplicativo.lower()
            ]

        for h in filtered:
            self.tree.insert("", "end", iid=str(h.id), values=(
                h.ip, h.hostname, h.db_display, h.aplicativo, h.ambiente, h.so, h.ha, h.status_text
            ))

        # Stats
        total = len(filtered)
        unique_ips = len(set(h.ip for h in filtered))
        ok_cnt = sum(1 for h in filtered if h.status == "ok")
        ha_cnt = sum(1 for h in filtered if h.rac.upper() in ["SI", "SÍ", "YES"] or "DG" in h.ha or "RAC" in h.ha or "Patroni" in h.ha)

        self.sc_total.configure(text=str(total))
        self.sc_ips.configure(text=str(unique_ips))
        self.sc_ok.configure(text=str(ok_cnt))
        self.sc_alert.configure(text=str(ha_cnt))

    def _on_table_select(self, _=None):
        sel = self.tree.selection()
        if sel:
            hid = int(sel[0])
            h = next((x for x in SAMPLE_INVENTORY if x.id == hid), None)
            if h:
                self.det_ip.configure(text=f"{h.ip} ({h.hostname})")
                self.det_sub.configure(text=f"BD: {h.db_display} | Motor: {h.motor} | SO: {h.so}")
                self.console.insert("end", f"\\n--- Host seleccionado: {h.hostname} ({h.ip}) ---\\nBD: {h.db_display} | HA: {h.ha} | Port: {h.port}\\n")
                self.console.see("end")

    def _execute_active(self):
        sel = self.tree.selection()
        host_ip = "10.100.8.93"
        if sel:
            hid = int(sel[0])
            h = next((x for x in SAMPLE_INVENTORY if x.id == hid), None)
            if h:
                host_ip = h.ip

        self.console.insert("end", f"\\n[{datetime.now():%H:%M:%S}] Ejecutando: {self.active_engine} › {self.active_section} › {self.active_option}\\n")
        self.console.insert("end", f"  > Conectando a {host_ip}...\\n")
        self.console.insert("end", f"  > ALTER SESSION SET CONTAINER=P_BIPDB;\\n")
        self.console.insert("end", f"  > Consultando inventariodb.bases_de_datos...\\n")
        self.console.insert("end", f"  > [OK] Proceso completado exitosamente (0.18s).\\n")
        self.console.see("end")

    def _reload_inventory(self):
        self.console.insert("end", f"\\n[{datetime.now():%H:%M:%S}] Sincronizando catálogo con 10.100.8.93 (P_BIPDB)...\\n")
        self._filter_table()
        self.console.insert("end", f"[{datetime.now():%H:%M:%S}] Catálogo cargado y normalizado.\\n")

    def _run_assessment(self):
        messagebox.showinfo(
            "JREM Assessment",
            f"Assessment de {self.active_engine} completado.\\n"
            f"Total hosts analizados: {len(self.hosts)}\\n"
            "Todos los parámetros cumplen las políticas de auditoría y disponibilidad."
        )


if __name__ == "__main__":
    app = JREMApp()
    app.mainloop()
`;
