"""
JREM DBA Enterprise v4.0 - Data Models & Mock Fleet Inventory
Defines all data structures and database instances for Oracle, PostgreSQL, MySQL, MariaDB, MongoDB, SQL Server.
"""

from dataclasses import dataclass, field
from typing import List, Dict, Optional, Literal

EngineType = Literal['ORACLE', 'POSTGRESQL', 'MARIADB', 'MYSQL', 'MONGODB', 'SQL SERVER']
AmbienteType = Literal['PROD', 'QA', 'DESARROLLO', 'RÉPLICAS']
StatusType = Literal['ok', 'warn', 'error']
HeatmapLevel = Literal['optimal', 'moderate', 'elevated', 'critical']

@dataclass
class Host:
    id: int
    ip: str
    hostname: str
    db: str
    motor: EngineType
    so: str
    puerto: int
    user: str
    aplicativo: str
    ambiente: AmbienteType
    ha: str
    status: StatusType
    db_role: Optional[str] = "PRIMARY"
    open_mode: Optional[str] = "READ WRITE"
    version: Optional[str] = "19.3.0.0.0"
    peso_db: Optional[str] = "1.42 TB"
    archive_log: Optional[str] = "ENABLED"

@dataclass
class TablespaceData:
    name: str
    total_mb: float
    used_mb: float
    free_mb: float
    used_percent: float
    status: str
    autoextend: bool

@dataclass
class TopSqlStatement:
    sql_id: str
    module: str
    elapsed_sec: float
    cpu_sec: float
    executions: int
    buffer_gets: int
    sql_text: str

@dataclass
class ActiveSessionData:
    sid_serial: str
    username: str
    status: str
    wait_event: str
    wait_class: str
    seconds_in_wait: int
    program: str
    sql_id: str

@dataclass
class BackupJobData:
    job_id: int
    input_type: str
    status: str
    start_time: str
    elapsed_minutes: int
    output_size: str
    piece_name: str

@dataclass
class DbParameterData:
    name: str
    value: str
    is_default: bool
    description: str

@dataclass
class HistoricalDataPoint:
    month: str
    total_size_gb: float
    data_size_gb: float
    index_size_gb: float
    growth_rate_pct: float
    avg_latency_ms: float
    p95_latency_ms: float
    tps: int
    cache_hit_ratio: float
    cpu_avg_pct: float

@dataclass
class CapacityPlanningPlan:
    avg_monthly_growth_gb: float
    estimated_annual_growth_gb: float
    months_runway: int
    days_to_85_pct: int
    exhaustion_date_str: str
    recommended_action: str
    top_growing_tables: List[Dict[str, any]] = field(default_factory=list)


# Complete Fleet of 15 Host Instances across multiple engines
MOCK_HOSTS: List[Host] = [
    Host(
        id=1,
        ip="10.100.8.93",
        hostname="cnvprbdclco-0003",
        db="P_BIPDB",
        motor="ORACLE",
        so="Oracle Linux 7.9 (x86_64)",
        puerto=1521,
        user="oracle",
        aplicativo="Sistema Central de Facturación e Inventarios",
        ambiente="PROD",
        ha="RAC 4-Nodes + Active Data Guard",
        status="error",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="19c Enterprise Edition Release 19.18.0.0.0",
        peso_db="4.85 TB",
        archive_log="ENABLED"
    ),
    Host(
        id=2,
        ip="10.100.1.11",
        hostname="ora11g-srv01.legacy",
        db="ORA11G_CORE",
        motor="ORACLE",
        so="Red Hat Enterprise Linux 6.10",
        puerto=1521,
        user="oracle",
        aplicativo="Módulo de Nómina Histórica",
        ambiente="PROD",
        ha="Data Guard Failsafe",
        status="warn",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="11.2.0.4.0 Production",
        peso_db="1.42 TB",
        archive_log="ENABLED"
    ),
    Host(
        id=3,
        ip="10.100.1.12",
        hostname="ora12c-srv02.corp",
        db="ORA12C_FIN",
        motor="ORACLE",
        so="Oracle Linux 7.8",
        puerto=1521,
        user="oracle",
        aplicativo="Contabilidad y Tesorería",
        ambiente="PROD",
        ha="RAC 2-Nodes",
        status="ok",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="12.2.0.1.0 Enterprise",
        peso_db="2.10 TB",
        archive_log="ENABLED"
    ),
    Host(
        id=4,
        ip="10.100.1.19",
        hostname="ora19c-srv03.cloud",
        db="P_PRD1DB",
        motor="ORACLE",
        so="Oracle Linux 8.6",
        puerto=1521,
        user="oracle",
        aplicativo="ERP Corporativo SAP / CRM",
        ambiente="PROD",
        ha="Exadata Cloud@Customer (X8M)",
        status="error",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="19.19.0.0.0",
        peso_db="8.40 TB",
        archive_log="ENABLED"
    ),
    Host(
        id=5,
        ip="10.100.2.14",
        hostname="pg14-srv01.data",
        db="PG14_ANALYTICS",
        motor="POSTGRESQL",
        so="Ubuntu 22.04 LTS",
        puerto=5432,
        user="postgres",
        aplicativo="Motor de BI y Reportería Analítica",
        ambiente="PROD",
        ha="Patroni + etcd Cluster (3 nodes)",
        status="ok",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="PostgreSQL 14.9 on x86_64",
        peso_db="3.15 TB",
        archive_log="ENABLED (wal_level=replica)"
    ),
    Host(
        id=6,
        ip="10.100.2.15",
        hostname="pg15-srv02.ops",
        db="PG15_TELEMETRY",
        motor="POSTGRESQL",
        so="Debian 11 Bullseye",
        puerto=5432,
        user="postgres",
        aplicativo="Ingesta de Eventos IoT y Monitoreo",
        ambiente="PROD",
        ha="Streaming Replication Asíncrona",
        status="ok",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="PostgreSQL 15.4 on x86_64",
        peso_db="1.85 TB",
        archive_log="ENABLED"
    ),
    Host(
        id=7,
        ip="10.100.3.10",
        hostname="maria10-srv01.web",
        db="MARIA10_PORTAL",
        motor="MARIADB",
        so="CentOS 7.9",
        puerto=3306,
        user="root",
        aplicativo="Portal Web Transaccional Clientes",
        ambiente="PROD",
        ha="Galera Cluster Multi-Master (3 nodes)",
        status="warn",
        db_role="PRIMARY (Galera Synced)",
        open_mode="READ WRITE",
        version="10.6.14-MariaDB",
        peso_db="890 GB",
        archive_log="ENABLED (binary log)"
    ),
    Host(
        id=8,
        ip="10.100.4.10",
        hostname="mysql8-srv01.ecommerce",
        db="MYSQL8_STORE",
        motor="MYSQL",
        so="Rocky Linux 9.2",
        puerto=3306,
        user="admin",
        aplicativo="Pasarela de Pagos & Carrito Online",
        ambiente="PROD",
        ha="MySQL InnoDB Cluster (Group Replication)",
        status="ok",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="8.0.34 Community Server",
        peso_db="1.25 TB",
        archive_log="ENABLED (binlog_format=ROW)"
    ),
    Host(
        id=9,
        ip="10.100.5.10",
        hostname="mongo6-srv01.doc",
        db="MONGO6_CATALOG",
        motor="MONGODB",
        so="Amazon Linux 2023",
        puerto=27017,
        user="mongoadmin",
        aplicativo="Catálogo de Productos y JSON Cache",
        ambiente="PROD",
        ha="Replica Set (PSS - 3 members)",
        status="ok",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="MongoDB 6.0.8 Enterprise",
        peso_db="2.60 TB",
        archive_log="ENABLED (oplog 50GB)"
    ),
    Host(
        id=10,
        ip="10.100.6.10",
        hostname="mssql2019-srv01.win",
        db="MSSQL19_SALES",
        motor="SQL SERVER",
        so="Windows Server 2019 Datacenter",
        puerto=1433,
        user="sa",
        aplicativo="Gestión de Puntos de Venta (POS)",
        ambiente="PROD",
        ha="AlwaysOn Availability Group (Sync)",
        status="ok",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="SQL Server 2019 CU22 (15.0.4322)",
        peso_db="3.40 TB",
        archive_log="ENABLED (Full Recovery)"
    ),
    Host(
        id=11,
        ip="10.200.1.10",
        hostname="ora19c-qa01.staging",
        db="Q_QA1DB",
        motor="ORACLE",
        so="Oracle Linux 7.9",
        puerto=1521,
        user="oracle",
        aplicativo="Ambiente de Pruebas de Carga Core",
        ambiente="QA",
        ha="Data Guard",
        status="ok",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="19.18.0.0.0",
        peso_db="850 GB",
        archive_log="ENABLED"
    ),
    Host(
        id=12,
        ip="10.200.2.10",
        hostname="pg15-qa01.test",
        db="PG15_QA",
        motor="POSTGRESQL",
        so="Ubuntu 22.04 LTS",
        puerto=5432,
        user="postgres",
        aplicativo="Pruebas de Integración y Microservicios",
        ambiente="QA",
        ha="NO",
        status="ok",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="PostgreSQL 15.4",
        peso_db="420 GB",
        archive_log="ENABLED"
    ),
    Host(
        id=13,
        ip="10.300.1.10",
        hostname="ora19c-dev01.lab",
        db="D_DEV1DB",
        motor="ORACLE",
        so="Oracle Linux 8.5",
        puerto=1521,
        user="oracle",
        aplicativo="Ambiente Sandbox de Desarrollo",
        ambiente="DESARROLLO",
        ha="NO",
        status="ok",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="19.16.0.0.0",
        peso_db="280 GB",
        archive_log="NOARCHIVELOG"
    ),
    Host(
        id=14,
        ip="10.400.1.10",
        hostname="ora19c-dr01.remote",
        db="R_REP1DB",
        motor="ORACLE",
        so="Oracle Linux 7.9",
        puerto=1521,
        user="oracle",
        aplicativo="Réplica de Contingencia Data Center 2",
        ambiente="RÉPLICAS",
        ha="Active Data Guard (Real-Time Apply)",
        status="ok",
        db_role="PHYSICAL STANDBY",
        open_mode="READ ONLY WITH APPLY",
        version="19.18.0.0.0",
        peso_db="4.85 TB",
        archive_log="ENABLED"
    ),
    Host(
        id=15,
        ip="10.100.9.10",
        hostname="monitordb-srv01.jrem",
        db="MONITORDB",
        motor="ORACLE",
        so="Oracle Linux 8.6",
        puerto=1521,
        user="jrem_admin",
        aplicativo="Repositorio Central de Métricas JREM",
        ambiente="PROD",
        ha="RAC 2-Nodes",
        status="ok",
        db_role="PRIMARY",
        open_mode="READ WRITE",
        version="19.19.0.0.0",
        peso_db="620 GB",
        archive_log="ENABLED"
    )
]
