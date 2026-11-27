import { UserAccount, UserRole, EngineType } from '../types';

export interface RolePermissionConfig {
  role: UserRole;
  label: string;
  badgeColor: string;
  badgeBg: string;
  description: string;
  allowedViews: string[];
  canManageUsers: boolean;
  canGenerateReports: boolean;
  canExecuteDbaActions: boolean;
  canViewInventory: boolean;
  canViewDashboard: boolean;
}

export const ROLE_DEFINITIONS: Record<UserRole, RolePermissionConfig> = {
  ADMIN: {
    role: 'ADMIN',
    label: 'Administrador del Sistema',
    badgeColor: 'text-purple-400',
    badgeBg: 'bg-purple-500/10 border-purple-500/30',
    description: 'Acceso total y sin restricciones. Puede gestionar usuarios (alta/baja/edición), generar reportes ejecutivos, configurar la plataforma y ejecutar diagnósticos.',
    allowedViews: ['dashboard', 'inventory', 'reports', 'upgrades', 'storage', 'security', 'admin', 'workspace'],
    canManageUsers: true,
    canGenerateReports: true,
    canExecuteDbaActions: true,
    canViewInventory: true,
    canViewDashboard: true,
  },
  DBA: {
    role: 'DBA',
    label: 'DBA / Ingeniero de Datos',
    badgeColor: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/10 border-emerald-500/30',
    description: 'Acceso a toda la operación técnica y diagnóstica (Dashboard, Inventario, Workspace, Upgrades, Storage, Seguridad). No tiene acceso a generación de reportes ejecutivos ni administración de usuarios.',
    allowedViews: ['dashboard', 'inventory', 'upgrades', 'storage', 'security', 'workspace'],
    canManageUsers: false,
    canGenerateReports: false,
    canExecuteDbaActions: true,
    canViewInventory: true,
    canViewDashboard: true,
  },
  OPERADOR: {
    role: 'OPERADOR',
    label: 'Operador / Soporte Técnico',
    badgeColor: 'text-sky-400',
    badgeBg: 'bg-sky-500/10 border-sky-500/30',
    description: 'Acceso a Dashboard global, catálogo de inventario y consulta de métricas operativas. No puede ejecutar diagnósticos invasivos ni administrar la suite.',
    allowedViews: ['dashboard', 'inventory'],
    canManageUsers: false,
    canGenerateReports: false,
    canExecuteDbaActions: false,
    canViewInventory: true,
    canViewDashboard: true,
  },
  LECTURA: {
    role: 'LECTURA',
    label: 'Solo Lectura / Monitoreo',
    badgeColor: 'text-amber-400',
    badgeBg: 'bg-amber-500/10 border-amber-500/30',
    description: 'Acceso exclusivo al Dashboard consolidado de salud de la flota de bases de datos. Ideal para pantallas de monitoreo NOC y gerencia de operaciones.',
    allowedViews: ['dashboard'],
    canManageUsers: false,
    canGenerateReports: false,
    canExecuteDbaActions: false,
    canViewInventory: false,
    canViewDashboard: true,
  },
};

export const INITIAL_USER_ACCOUNTS: UserAccount[] = [
  {
    id: 'usr-001',
    username: 'admin',
    fullName: 'Jesús Enciso (Super Admin)',
    email: 'jesus.enciso.cns@gmail.com',
    role: 'ADMIN',
    status: 'ACTIVO',
    department: 'Arquitectura & Seguridad DBA',
    lastLogin: 'Hace unos instantes',
    createdAt: '2026-01-10',
    assignedEngines: ['ORACLE', 'POSTGRESQL', 'MARIADB', 'MYSQL', 'MONGODB', 'SQL SERVER'],
    phone: '+52 55 1234 5678',
    notes: 'Administrador principal del sistema. Acceso irrestricto y alta de credenciales.',
    password: 'admin2026',
  },
  {
    id: 'usr-000',
    username: 'demo',
    fullName: 'Usuario Demo Corporativo',
    email: 'demo@jrem-enterprise.com',
    role: 'ADMIN',
    status: 'ACTIVO',
    department: 'Evaluación & Demo Suite JREM',
    lastLogin: 'Hoy',
    createdAt: '2026-01-01',
    assignedEngines: ['ORACLE', 'POSTGRESQL', 'MARIADB', 'MYSQL', 'MONGODB', 'SQL SERVER'],
    phone: '+52 55 0000 0000',
    notes: 'Usuario demo institucional con permisos completos para evaluación.',
    password: 'demo2026',
  },
  {
    id: 'usr-002',
    username: 'dba.oracle',
    fullName: 'Carlos Mendoza Ramos',
    email: 'carlos.mendoza@atalait.com',
    role: 'DBA',
    status: 'ACTIVO',
    department: 'Equipo DBA Nivel 3',
    lastLogin: 'Hoy 08:24 AM',
    createdAt: '2026-02-14',
    assignedEngines: ['ORACLE', 'POSTGRESQL', 'SQL SERVER'],
    phone: '+52 55 9876 5432',
    notes: 'Especialista en RAC, Data Guard y parches PSU/RU.',
    password: 'dba2026',
  },
  {
    id: 'usr-003',
    username: 'operador.noc',
    fullName: 'Laura Ramírez Silva',
    email: 'laura.ramirez@atalait.com',
    role: 'OPERADOR',
    status: 'ACTIVO',
    department: 'Centro de Operaciones NOC / Helpdesk',
    lastLogin: 'Ayer 18:45 PM',
    createdAt: '2026-03-01',
    assignedEngines: ['ORACLE', 'POSTGRESQL', 'MARIADB', 'MYSQL'],
    phone: '+52 55 3344 5566',
    notes: 'Operadora de monitoreo de disponibilidad y tickets preventivos.',
    password: 'noc2026',
  },
  {
    id: 'usr-004',
    username: 'auditor.consulta',
    fullName: 'Mariana Solís Vega',
    email: 'mariana.solis@atalait.com',
    role: 'LECTURA',
    status: 'ACTIVO',
    department: 'Dirección de Operaciones IT',
    lastLogin: '18 Sep 2026',
    createdAt: '2026-04-12',
    assignedEngines: ['ORACLE', 'POSTGRESQL', 'MARIADB', 'MYSQL', 'MONGODB', 'SQL SERVER'],
    phone: '+52 55 7788 9900',
    notes: 'Usuario ejecutivo de solo consulta para dashboards y métricas de salud.',
    password: 'auditor2026',
  },
  {
    id: 'usr-005',
    username: 'dba.postgres',
    fullName: 'Alejandro Gutiérrez',
    email: 'alejandro.g@atalait.com',
    role: 'DBA',
    status: 'ACTIVO',
    department: 'Equipo OpenSource DBA',
    lastLogin: '17 Sep 2026',
    createdAt: '2026-05-20',
    assignedEngines: ['POSTGRESQL', 'MARIADB', 'MYSQL', 'MONGODB'],
    phone: '+52 55 4455 6677',
    notes: 'Administrador de clusters Patroni y Galera.',
    password: 'postgres2026',
  },
  {
    id: 'usr-006',
    username: 'dba.junior',
    fullName: 'Roberto Valdés',
    email: 'roberto.valdes@atalait.com',
    role: 'OPERADOR',
    status: 'INACTIVO',
    department: 'DBA Guardia Nocturna',
    lastLogin: '05 Sep 2026',
    createdAt: '2026-06-01',
    assignedEngines: ['ORACLE', 'SQL SERVER'],
    phone: '+52 55 1122 3344',
    notes: 'Cuenta temporal en periodo de recertificación.',
    password: 'junior2026',
  },
];

export interface DemoCredential {
  username: string;
  password: string;
  role: UserRole;
  label: string;
  description: string;
}

export const DEMO_CREDENTIALS: DemoCredential[] = [
  {
    username: 'admin',
    password: 'admin2026',
    role: 'ADMIN',
    label: 'Super Admin',
    description: 'Control total de la suite, alta de usuarios y reportes ejecutivos',
  },
  {
    username: 'demo',
    password: 'demo2026',
    role: 'ADMIN',
    label: 'Usuario Demo',
    description: 'Acceso completo para pruebas y validación funcional',
  },
  {
    username: 'dba.oracle',
    password: 'dba2026',
    role: 'DBA',
    label: 'Ingeniero DBA',
    description: 'Operación y diagnóstico técnico (sin admin de usuarios)',
  },
  {
    username: 'operador.noc',
    password: 'noc2026',
    role: 'OPERADOR',
    label: 'Operador NOC',
    description: 'Monitoreo de disponibilidad y catálogo de inventario',
  },
  {
    username: 'auditor.consulta',
    password: 'auditor2026',
    role: 'LECTURA',
    label: 'Solo Lectura',
    description: 'Visualización exclusiva de dashboards de salud',
  },
];

export function validateCredentials(
  usernameOrEmail: string,
  passwordInput: string
): { success: boolean; user?: UserAccount; error?: string } {
  const users = loadUserAccounts();
  const q = usernameOrEmail.trim().toLowerCase();
  const pwd = passwordInput.trim();

  if (!q) {
    return { success: false, error: 'Ingresa tu usuario o correo institucional.' };
  }
  if (!pwd) {
    return { success: false, error: 'Ingresa tu contraseña de acceso.' };
  }

  const matched = users.find(
    (u) => u.username.toLowerCase() === q || u.email.toLowerCase() === q
  );

  if (!matched) {
    return {
      success: false,
      error: 'Usuario no encontrado en el directorio central. (Puedes usar usuario "admin" o "demo")',
    };
  }

  if (matched.status === 'BLOQUEADO' || matched.status === 'INACTIVO') {
    return {
      success: false,
      error: `La cuenta (${matched.username}) se encuentra en estado ${matched.status}. Contacte al Administrador.`,
    };
  }

  const expectedPassword = matched.password || (matched.username === 'admin' ? 'admin2026' : matched.username === 'demo' ? 'demo2026' : 'demo2026');
  if (pwd !== expectedPassword) {
    return {
      success: false,
      error: `Contraseña incorrecta para el usuario ${matched.username}. (Contraseña demo configurada: "${expectedPassword}")`,
    };
  }

  return { success: true, user: matched };
}

const STORAGE_USERS_KEY = 'jrem_user_accounts_v1';
const STORAGE_AUTH_KEY = 'jrem_auth_session_v1';

export function loadUserAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error loading users from storage', err);
  }
  return INITIAL_USER_ACCOUNTS;
}

export function saveUserAccounts(users: UserAccount[]): void {
  try {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  } catch (err) {
    console.error('Error saving users to storage', err);
  }
}

export function getStoredAuthSession(): UserAccount | null {
  try {
    const raw = localStorage.getItem(STORAGE_AUTH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.username) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error loading session from storage', err);
  }
  return null;
}

export function setStoredAuthSession(user: UserAccount | null): void {
  try {
    if (user) {
      localStorage.setItem(STORAGE_AUTH_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_AUTH_KEY);
    }
  } catch (err) {
    console.error('Error saving session', err);
  }
}

export function canUserAccessModule(role: UserRole, moduleId: string): boolean {
  const perm = ROLE_DEFINITIONS[role];
  if (!perm) return false;

  switch (moduleId) {
    case 'admin':
      return perm.canManageUsers;
    case 'reports':
      return perm.canGenerateReports;
    case 'workspace':
    case 'upgrades':
    case 'storage':
    case 'security':
      return perm.canExecuteDbaActions;
    case 'inventory':
      return perm.canViewInventory;
    case 'dashboard':
      return perm.canViewDashboard;
    default:
      return false;
  }
}
