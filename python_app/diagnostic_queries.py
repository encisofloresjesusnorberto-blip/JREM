"""
JREM DBA Enterprise v4.0 - Engine Diagnostic Queries Catalog
Full diagnostic SQL statements for Oracle, PostgreSQL, MariaDB, MySQL, MongoDB, and SQL Server.
"""

from typing import Dict, List

ENGINE_DIAGNOSTIC_QUERIES: Dict[str, Dict[str, str]] = {
    "ORACLE": {
        "general": """SELECT banner FROM v$version;
SELECT instance_name, host_name, version, startup_time, status, database_status FROM v$instance;
SELECT name, log_mode, open_mode, database_role, force_logging FROM v$database;""",

        "performance": """SELECT metric_name, value, unit
FROM v$sysmetric
WHERE metric_name IN ('Host CPU Utilization (%)', 'Database CPU Time Ratio', 'Buffer Cache Hit Ratio', 'Library Cache Hit Ratio')
  AND group_id = 2;""",

        "sql": """SELECT sql_id, elapsed_time/1000000 elapsed_sec, cpu_time/1000000 cpu_sec, 
       executions, buffer_gets, disk_reads, substr(sql_text, 1, 100) sql_text
FROM v$sql
WHERE executions > 0
ORDER BY elapsed_time DESC
FETCH FIRST 10 ROWS ONLY;""",

        "storage": """SELECT tablespace_name, 
       ROUND(SUM(bytes)/1024/1024, 2) AS total_mb,
       ROUND(SUM(bytes - NVL(free_bytes, 0))/1024/1024, 2) AS used_mb,
       ROUND(NVL(free_bytes, 0)/1024/1024, 2) AS free_mb,
       ROUND((SUM(bytes - NVL(free_bytes, 0)) / SUM(bytes)) * 100, 2) AS pct_used
FROM dba_data_files df
LEFT JOIN (SELECT tablespace_name, SUM(bytes) free_bytes FROM dba_free_space GROUP BY tablespace_name) fs
USING (tablespace_name)
GROUP BY tablespace_name, free_bytes;""",

        "sessions": """SELECT sid, serial#, username, status, osuser, machine, program, sql_id, event, wait_class, seconds_in_wait
FROM v$session
WHERE type = 'USER' AND status = 'ACTIVE'
ORDER BY seconds_in_wait DESC;""",

        "backups": """SELECT session_recid, command_id, input_type, status, 
       to_char(start_time, 'YYYY-MM-DD HH24:MI') start_time,
       to_char(end_time, 'YYYY-MM-DD HH24:MI') end_time,
       elapsed_seconds/60 elapsed_min, output_bytes_display
FROM v$rman_backup_job_details
ORDER BY start_time DESC
FETCH FIRST 10 ROWS ONLY;""",

        "parameters": """SELECT name, value, isdefault, description
FROM v$parameter
WHERE name IN ('sga_target', 'pga_aggregate_target', 'processes', 'sessions', 'db_block_size', 'open_cursors', 'undo_retention', 'db_create_file_dest')
ORDER BY name;"""
    },

    "POSTGRESQL": {
        "general": """SELECT version();
SELECT current_database(), current_user, inet_server_addr(), inet_server_port(), pg_is_in_recovery();""",

        "performance": """SELECT datname, numbackends, xact_commit, xact_rollback, blks_read, blks_hit,
       ROUND(blks_hit::numeric / (blks_hit + blks_read + 1) * 100, 2) as cache_hit_ratio
FROM pg_stat_database
WHERE datname = current_database();""",

        "sql": """SELECT queryid, substr(query, 1, 80) as query_text, calls, total_exec_time, mean_exec_time, rows
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;""",

        "storage": """SELECT datname, pg_size_pretty(pg_database_size(datname)) AS db_size
FROM pg_database
ORDER BY pg_database_size(datname) DESC;""",

        "sessions": """SELECT pid, usename, client_addr, state, wait_event_type, wait_event, query
FROM pg_stat_activity
WHERE state != 'idle';""",

        "parameters": """SELECT name, setting, unit, short_desc
FROM pg_settings
WHERE name IN ('shared_buffers', 'work_mem', 'maintenance_work_mem', 'max_connections', 'wal_level', 'checkpoint_completion_target');"""
    },

    "MYSQL": {
        "general": """SELECT VERSION(), @@hostname, @@port, @@datadir, @@innodb_version;""",
        "performance": """SHOW GLOBAL STATUS LIKE 'Innodb_buffer_pool_read%';""",
        "storage": """SELECT table_schema "DB Name",
       ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) "Size (MB)"
FROM information_schema.tables
GROUP BY table_schema;""",
        "sessions": """SHOW FULL PROCESSLIST;"""
    },

    "MARIADB": {
        "general": """SELECT VERSION(), @@hostname, @@wsrep_cluster_name, @@wsrep_cluster_status;""",
        "performance": """SHOW STATUS LIKE 'wsrep_local_state_comment';
SHOW STATUS LIKE 'wsrep_flow_control_paused';""",
        "storage": """SELECT table_schema, ROUND(SUM(data_length + index_length)/1024/1024, 2) AS mb FROM information_schema.tables GROUP BY table_schema;""",
        "sessions": """SHOW PROCESSLIST;"""
    },

    "MONGODB": {
        "general": """db.runCommand({ buildInfo: 1 });
rs.status();""",
        "performance": """db.serverStatus().opcounters;
db.currentOp({ "active": true, "secs_running": { "$gt": 3 } });""",
        "storage": """db.stats(1024*1024);
db.adminCommand({ listDatabases: 1 });"""
    },

    "SQL SERVER": {
        "general": """SELECT @@VERSION AS [SQL Server Version], SERVERPROPERTY('MachineName') AS [Host], SERVERPROPERTY('Edition') AS [Edition];""",
        "performance": """SELECT cntr_value AS [Buffer Cache Hit Ratio] FROM sys.dm_os_performance_counters WHERE counter_name = 'Buffer cache hit ratio';""",
        "storage": """SELECT name, size*8/1024 AS [Size_MB] FROM sys.master_files WHERE database_id = DB_ID();""",
        "sessions": """SELECT session_id, status, blocking_session_id, wait_type, wait_time, cpu_time, total_elapsed_time FROM sys.dm_exec_requests;"""
    }
}
