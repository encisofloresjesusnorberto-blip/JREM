import { SqlQueryDef } from '../types';

export const SQL_QUERIES: SqlQueryDef[] = [
  {
    id: 1,
    title: '1. SELECT Maestro del Inventario',
    description: 'Consulta base con todos los atributos de servidores, bases de datos, motor, ambiente, roles y alta disponibilidad.',
    category: 'Inventario General',
    sql: `-- 1. SELECT maestro del inventario
ALTER SESSION SET CONTAINER=P_BIPDB;
SET LINESIZE 300
SET PAGESIZE 500
SET TRIMSPOOL ON
SET WRAP OFF
SET TAB OFF

SELECT
       s.ip_acceso                                  AS ip,
       s.ip_servidor,
       s.hostname,
       b.db,
       m.nombre                                     AS motor,
       a.nombre                                     AS ambiente,
       b.version,
       b.puerto,
       NVL(b.rac, 'NO')                             AS rac,
       NVL(b.alta_disponibilidad, 'NO')             AS ha,
       b.estatus,
       b.ora_database_role                          AS db_role,
       b.ora_open_mode                              AS open_mode,
       s.sistema_operativo                          AS so,
       s.version_so,
       b.peso_db,
       b.archive_log,
       b.cloud_control
FROM inventariodb.bases_de_datos b
LEFT JOIN inventariodb.servidores s
       ON s.id_servidor = b.id_server
LEFT JOIN inventariodb.cat_motor m
       ON m.id_motor = b.id_motor
LEFT JOIN inventariodb.cat_ambiente a
       ON a.id_ambiente = b.id_ambiente
ORDER BY
       m.nombre,
       a.nombre,
       s.ip_acceso,
       b.db;`,
  },
  {
    id: 2,
    title: '2. Filtrar por una IP Específica',
    description: 'Búsqueda por IP de acceso o IP del servidor en el repositorio de catálogo.',
    category: 'Filtros Específicos',
    filterParam: '10.250.11.51',
    sql: `-- 2. Filtrar por una IP
SELECT
       s.ip_acceso,
       s.hostname,
       b.db,
       m.nombre AS motor,
       a.nombre AS ambiente,
       b.version,
       b.rac,
       b.alta_disponibilidad,
       b.estatus
FROM inventariodb.bases_de_datos b
LEFT JOIN inventariodb.servidores s
       ON s.id_servidor = b.id_server
LEFT JOIN inventariodb.cat_motor m
       ON m.id_motor = b.id_motor
LEFT JOIN inventariodb.cat_ambiente a
       ON a.id_ambiente = b.id_ambiente
WHERE s.ip_acceso = '10.250.11.51' OR s.ip_servidor = '10.250.11.51'
ORDER BY b.db;`,
  },
  {
    id: 3,
    title: '3. Buscar por Nombre de Base de Datos',
    description: 'Búsqueda parcial insensible a mayúsculas sobre el nombre de la BD.',
    category: 'Filtros Específicos',
    filterParam: 'PROD',
    sql: `-- 3. Buscar por nombre de BD
SELECT
       b.db,
       s.ip_acceso,
       s.hostname,
       m.nombre AS motor,
       a.nombre AS ambiente,
       b.version,
       b.rac,
       b.alta_disponibilidad,
       b.estatus
FROM inventariodb.bases_de_datos b
LEFT JOIN inventariodb.servidores s
       ON s.id_servidor = b.id_server
LEFT JOIN inventariodb.cat_motor m
       ON m.id_motor = b.id_motor
LEFT JOIN inventariodb.cat_ambiente a
       ON a.id_ambiente = b.id_ambiente
WHERE UPPER(b.db) LIKE UPPER('%PROD%')
ORDER BY b.db;`,
  },
  {
    id: 4,
    title: '4. Filtrar por Motor (ORACLE, POSTGRESQL, etc.)',
    description: 'Filtra las bases de datos registradas por motor de base de datos específico.',
    category: 'Filtros de Motor',
    filterParam: 'ORACLE',
    sql: `-- 4. Filtrar por MOTOR
SELECT
       s.ip_acceso,
       s.hostname,
       b.db,
       m.nombre AS motor,
       a.nombre AS ambiente,
       b.version,
       b.rac,
       b.alta_disponibilidad
FROM inventariodb.bases_de_datos b
JOIN inventariodb.servidores s
     ON s.id_servidor = b.id_server
JOIN inventariodb.cat_motor m
     ON m.id_motor = b.id_motor
LEFT JOIN inventariodb.cat_ambiente a
     ON a.id_ambiente = b.id_ambiente
WHERE UPPER(m.nombre) = 'ORACLE'
ORDER BY
       a.nombre,
       s.ip_acceso,
       b.db;`,
  },
  {
    id: 5,
    title: '5. Filtrar por Ambiente (PROD, QA, DEV, etc.)',
    description: 'Filtra las instancias según su clasificación de ciclo de vida.',
    category: 'Filtros de Ambiente',
    filterParam: 'PROD',
    sql: `-- 5. Filtrar por AMBIENTE
SELECT
       s.ip_acceso,
       s.hostname,
       b.db,
       m.nombre AS motor,
       a.nombre AS ambiente,
       b.version,
       b.rac,
       b.alta_disponibilidad
FROM inventariodb.bases_de_datos b
JOIN inventariodb.servidores s
     ON s.id_servidor = b.id_server
LEFT JOIN inventariodb.cat_motor m
     ON m.id_motor = b.id_motor
LEFT JOIN inventariodb.cat_ambiente a
     ON a.id_ambiente = b.id_ambiente
WHERE UPPER(a.nombre) = 'PROD'
ORDER BY
       m.nombre,
       s.ip_acceso;`,
  },
  {
    id: 6,
    title: '6. Todas las BD en Clúster RAC',
    description: 'Normalización de valores para identificar clústeres RAC (SI, SÍ, YES, Y, RAC).',
    category: 'Alta Disponibilidad',
    sql: `-- 6. Todas las BD RAC
SELECT
       s.ip_acceso,
       s.hostname,
       b.db,
       m.nombre AS motor,
       a.nombre AS ambiente,
       b.version,
       b.rac,
       b.alta_disponibilidad
FROM inventariodb.bases_de_datos b
LEFT JOIN inventariodb.servidores s
       ON s.id_servidor = b.id_server
LEFT JOIN inventariodb.cat_motor m
       ON m.id_motor = b.id_motor
LEFT JOIN inventariodb.cat_ambiente a
       ON a.id_ambiente = b.id_ambiente
WHERE UPPER(TRIM(b.rac)) IN ('SI','SÍ','YES','Y','RAC')
ORDER BY
       s.ip_acceso,
       b.db;`,
  },
  {
    id: 7,
    title: '7. Bases con Alta Disponibilidad (HA)',
    description: 'Excluye configuraciones standalone o sin definir para extraer esquemas HA/DataGuard/AlwaysOn.',
    category: 'Alta Disponibilidad',
    sql: `-- 7. Bases con Alta Disponibilidad
SELECT
       s.ip_acceso,
       s.hostname,
       b.db,
       m.nombre AS motor,
       a.nombre AS ambiente,
       b.rac,
       b.alta_disponibilidad
FROM inventariodb.bases_de_datos b
LEFT JOIN inventariodb.servidores s
       ON s.id_servidor = b.id_server
LEFT JOIN inventariodb.cat_motor m
       ON m.id_motor = b.id_motor
LEFT JOIN inventariodb.cat_ambiente a
       ON a.id_ambiente = b.id_ambiente
WHERE b.alta_disponibilidad IS NOT NULL
AND UPPER(TRIM(b.alta_disponibilidad))
        NOT IN ('NO','N/A','NA','NINGUNA','STANDALONE')
ORDER BY
       m.nombre,
       b.alta_disponibilidad,
       b.db;`,
  },
  {
    id: 8,
    title: '8. SELECT Universal con Múltiples Parámetros CTE',
    description: 'Query parametrizado con CTE en Oracle para combinar IP, BD, Motor, Ambiente, RAC y HA dinámicamente.',
    category: 'Consultas Dinámicas',
    sql: `-- 8. SELECT UNIVERSAL con todos los filtros
WITH parametros AS
(
    SELECT
           CAST(NULL AS VARCHAR2(60))  AS ip,
           CAST(NULL AS VARCHAR2(200)) AS db,
           CAST('ORACLE' AS VARCHAR2(100)) AS motor,
           CAST('PROD' AS VARCHAR2(100)) AS ambiente,
           CAST('SI' AS VARCHAR2(20))  AS rac,
           CAST(NULL AS VARCHAR2(100)) AS ha
    FROM dual
)
SELECT
       s.ip_acceso,
       s.hostname,
       b.db,
       m.nombre AS motor,
       a.nombre AS ambiente,
       b.version,
       b.rac,
       b.alta_disponibilidad,
       b.estatus
FROM inventariodb.bases_de_datos b
LEFT JOIN inventariodb.servidores s
       ON s.id_servidor = b.id_server
LEFT JOIN inventariodb.cat_motor m
       ON m.id_motor = b.id_motor
LEFT JOIN inventariodb.cat_ambiente a
       ON a.id_ambiente = b.id_ambiente
CROSS JOIN parametros p
WHERE (p.ip IS NULL
       OR s.ip_acceso = p.ip
       OR s.ip_servidor = p.ip)
AND   (p.db IS NULL
       OR UPPER(b.db) LIKE '%' || UPPER(p.db) || '%')
AND   (p.motor IS NULL
       OR UPPER(m.nombre) = UPPER(p.motor))
AND   (p.ambiente IS NULL
       OR UPPER(a.nombre) = UPPER(p.ambiente))
AND   (p.rac IS NULL
       OR UPPER(NVL(b.rac,'NO')) = UPPER(p.rac))
AND   (p.ha IS NULL
       OR UPPER(NVL(b.alta_disponibilidad,'NO')) LIKE '%' || UPPER(p.ha) || '%')
ORDER BY
       m.nombre,
       a.nombre,
       s.ip_acceso,
       b.db;`,
  },
  {
    id: 9,
    title: '9. Conteo de Bases de Datos por Motor',
    description: 'Agrupación estadística para medir distribución de carga y licenciamiento.',
    category: 'Métricas & Estadísticas',
    sql: `-- 9. COUNT de bases por MOTOR
SELECT
       NVL(m.nombre, 'DESCONOCIDO') AS motor,
       COUNT(DISTINCT b.id_db)      AS total_bds
FROM inventariodb.bases_de_datos b
LEFT JOIN inventariodb.cat_motor m
       ON m.id_motor = b.id_motor
GROUP BY m.nombre
ORDER BY total_bds DESC;`,
  },
  {
    id: 10,
    title: '10. Conteo de Bases de Datos por Ambiente',
    description: 'Métricas de partición entre PROD, QA, DESARROLLO, RÉPLICAS y PRE-PRODUCCIÓN.',
    category: 'Métricas & Estadísticas',
    sql: `-- 10. COUNT de bases por AMBIENTE
SELECT
       NVL(a.nombre, 'DESCONOCIDO') AS ambiente,
       COUNT(DISTINCT b.id_db)      AS total_bds
FROM inventariodb.bases_de_datos b
LEFT JOIN inventariodb.cat_ambiente a
       ON a.id_ambiente = b.id_ambiente
GROUP BY a.nombre
ORDER BY total_bds DESC;`,
  },
  {
    id: 11,
    title: '11. Matriz Motor + Ambiente',
    description: 'Cruce dimensional entre motor y ambiente de bases de datos.',
    category: 'Métricas & Estadísticas',
    sql: `-- 11. MOTOR + AMBIENTE
ALTER SESSION SET CONTAINER=P_BIPDB;
SET LINES 400
SET PAGES 500

SELECT
       NVL(a.nombre, 'DESCONOCIDO') AS ambiente,
       NVL(m.nombre, 'DESCONOCIDO') AS motor,
       COUNT(DISTINCT b.id_db)      AS total_bds
FROM inventariodb.bases_de_datos b
LEFT JOIN inventariodb.cat_ambiente a
       ON a.id_ambiente = b.id_ambiente
LEFT JOIN inventariodb.cat_motor m
       ON m.id_motor = b.id_motor
GROUP BY
       a.nombre,
       m.nombre
ORDER BY
       a.nombre,
       m.nombre;`,
  },
  {
    id: 12,
    title: '12. Número Real de Servidores por Motor y Ambiente',
    description: 'Resuelve la relación muchos a uno donde una misma IP física o virtual aloja múltiples bases de datos.',
    category: 'Métricas & Estadísticas',
    sql: `-- 12. Número REAL de servidores por MOTOR y AMBIENTE
ALTER SESSION SET CONTAINER=P_BIPDB;
SET LINES 400
SET PAGES 500

SELECT
       NVL(a.nombre, 'DESCONOCIDO')          AS ambiente,
       NVL(m.nombre, 'DESCONOCIDO')          AS motor,
       COUNT(DISTINCT b.id_db)               AS bds,
       COUNT(DISTINCT s.id_servidor)         AS servidores,
       COUNT(
           DISTINCT NVL(s.ip_acceso,
                        s.ip_servidor)
       )                                     AS ips_unicas
FROM inventariodb.bases_de_datos b
LEFT JOIN inventariodb.servidores s
       ON s.id_servidor = b.id_server
LEFT JOIN inventariodb.cat_ambiente a
       ON a.id_ambiente = b.id_ambiente
LEFT JOIN inventariodb.cat_motor m
       ON m.id_motor = b.id_motor
GROUP BY
       a.nombre,
       m.nombre
ORDER BY
       a.nombre,
       m.nombre;`,
  },
];
