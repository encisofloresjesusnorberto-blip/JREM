export type EngineType = 'ORACLE' | 'POSTGRESQL' | 'MARIADB' | 'MYSQL' | 'MONGODB' | 'SQL SERVER';

export type AmbienteType = 'GENERAL' | 'DESARROLLO' | 'QA' | 'PROD' | 'RÉPLICAS' | 'PRE-PRODUCCIÓN';

export type HostStatus = 'ok' | 'warn' | 'error' | 'unknown';

export interface Host {
  id: number;
  ip: string;
  ip_servidor?: string;
  hostname: string;
  db: string;
  aplicativo: string;
  ambiente: AmbienteType;
  so: string;
  version_so?: string;
  motor: EngineType;
  version: string;
  puerto: number;
  user: string;
  rac: string;
  ha: string;
  status: HostStatus;
  db_role?: string;
  open_mode?: string;
  peso_db?: string;
  archive_log?: string;
  cloud_control?: string;
  usuarios_so?: string;
}

export interface EngineConfig {
  name: EngineType;
  label: string;
  color: string;
  runner: string;
  defaultPort: number;
  defaultUser: string;
}

export interface SqlQueryDef {
  id: number;
  title: string;
  description: string;
  category: string;
  sql: string;
  filterParam?: string;
}

export interface InventoryStats {
  totalHosts: number;
  totalFiltered: number;
  totalOk: number;
  totalAlerts: number;
  uniqueIps: number;
  totalDatabases: number;
  racCount: number;
  haCount: number;
}

export type UserRole = 'ADMIN' | 'DBA' | 'OPERADOR' | 'LECTURA';

export type UserAccountStatus = 'ACTIVO' | 'INACTIVO' | 'BLOQUEADO';

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserAccountStatus;
  department: string;
  lastLogin: string;
  createdAt: string;
  assignedEngines: EngineType[];
  phone?: string;
  notes?: string;
  password?: string;
}

export interface AuthSession {
  user: UserAccount;
  token: string;
  loginTime: string;
  expiresAt: string;
}

export type { AppTheme } from './utils/themeConfig';
