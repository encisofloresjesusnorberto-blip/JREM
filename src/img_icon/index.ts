/**
 * Catálogo de Iconos Vectoriales del Sistema (img_icon)
 * Incluye los iconos de Motores de BD basados en las especificaciones del usuario:
 * - PostgreSQL: Elefante frontal (Slonik)
 * - MongoDB: Hoja botánica con nervadura vertical
 * - MySQL: Delfín saltando hacia la izquierda (Sakila)
 * - MariaDB: Foca/León marino sentado hacia la derecha (Maria)
 * - Oracle: Cilindro de BD
 * - SQL Server: Racks de base de datos
 * Y los iconos de Ambiente de Monitoreo:
 * - PROD: Cluster de 3 nodos
 * - QA: Martillo de certificación
 * - DEV: Pico de minería
 * - RÉPLICAS: 2 BDs sincronizadas
 * - PRE-PROD: Escudo Staging
 * - GENERAL: Flota global
 */

export const IMG_ICON_PATHS = {
  // Motores Logos PNG Oficiales (Light)
  postgres_logo: '/logos/Postgres.png',
  mongodb_logo: '/logos/MongoDB.png',
  mysql_logo: '/logos/MySQL.png',
  mariadb_logo: '/logos/MariaDB.png',
  oracle_logo: '/logos/Oracle.png',
  sqlserver_logo: '/logos/SQLServer.png',
  // Motores Logos PNG Oficiales (White / Dark themes)
  postgres_white_logo: '/logos/Postgres_White.png',
  mongodb_white_logo: '/logos/Mongo_White.png',
  mysql_white_logo: '/logos/MySQL_White.png',
  mariadb_white_logo: '/logos/MariaDB_White.png',
  oracle_white_logo: '/logos/Oracle_White.png',
  sqlserver_white_logo: '/logos/SQLServer_White.png',
  // Motores Iconos Monitoreo PNG (6 Oficiales)
  postgres_icon: '/img_icon/postgres_icon.png',
  mariadb_icon: '/img_icon/mariadb_icon.png',
  mysql_icon: '/img_icon/mysql_icon.png',
  mongo_icon: '/img_icon/mongo_icon.png',
  oracle_icon: '/img_icon/oracle_icon.png',
  sqlserver_icon: '/img_icon/sqlserver_icon.png',
};

export {
  OracleContourIcon,
  PostgresContourIcon,
  MysqlContourIcon,
  MariaDbContourIcon,
  MongoContourIcon,
  SqlServerContourIcon,
  getEngineContourIcon,
} from '../components/EngineContourIcons';

export {
  ProdClusterIcon,
  QaHammerIcon,
  DevPickaxeIcon,
  ReplicasDbIcon,
  PreprodStageIcon,
  GeneralFleetIcon,
} from '../components/AmbienteDropdown';
