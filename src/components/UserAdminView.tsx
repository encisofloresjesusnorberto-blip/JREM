import React, { useState, useMemo } from 'react';
import { UserAccount, UserRole, UserAccountStatus, EngineType } from '../types';
import {
  ROLE_DEFINITIONS,
  loadUserAccounts,
  saveUserAccounts,
} from '../data/userAccountsData';
import { AppTheme, THEMES } from '../utils/themeConfig';
import { loginAudio } from '../utils/audioSynth';
import { EngineLogo } from './EngineLogos';
import { UserAdminOverview } from './UserAdminOverview';
import { DatabaseNewsTipsAdmin } from './DatabaseNewsTipsAdmin';
import { ConnectedUsersTelemetryView } from './ConnectedUsersTelemetryView';
import {
  Users,
  UserPlus,
  Shield,
  Search,
  Edit2,
  Trash2,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Check,
  RefreshCw,
  Sliders,
  Sparkles,
  ArrowLeft,
  LayoutDashboard,
  Activity,
} from 'lucide-react';

interface UserAdminViewProps {
  currentUser: UserAccount;
  currentTheme?: AppTheme;
  onUpdateCurrentUser?: (user: UserAccount) => void;
}

const ALL_ENGINES: EngineType[] = ['ORACLE', 'POSTGRESQL', 'MARIADB', 'MYSQL', 'MONGODB', 'SQL SERVER'];

export const UserAdminView: React.FC<UserAdminViewProps> = ({
  currentUser,
  currentTheme = 'azul',
  onUpdateCurrentUser,
}) => {
  const themeDef = THEMES[currentTheme] || THEMES.azul;
  const { colors } = themeDef;

  // View mode inside User Administration: 'overview' (first instance), 'manage' (full management interface), 'news_tips' (login tips/news manager), or 'connected_telemetry' (connected users & engine performance)
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'manage' | 'news_tips' | 'connected_telemetry'>('overview');
  const [telemetryFilter, setTelemetryFilter] = useState<{ type: 'role' | 'engine' | 'ambiente' | 'all'; value: string }>({ type: 'all', value: 'ALL' });

  // User Accounts State
  const [users, setUsers] = useState<UserAccount[]>(() => loadUserAccounts());

  // Search & Filter (for Management View)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [selectedUserForAction, setSelectedUserForAction] = useState<UserAccount | null>(null);

  // Notification Banner
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'warn' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'warn' | 'error' = 'success') => {
    if (type === 'success') {
      loginAudio.playSuccessNotificationSound();
    }
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // User Form State (Used for both Create and Edit)
  const [formData, setFormData] = useState<{
    id?: string;
    username: string;
    fullName: string;
    email: string;
    role: UserRole;
    status: UserAccountStatus;
    department: string;
    phone: string;
    notes: string;
    assignedEngines: EngineType[];
    password?: string;
  }>({
    username: '',
    fullName: '',
    email: '',
    role: 'DBA',
    status: 'ACTIVO',
    department: 'Operaciones DBA',
    phone: '',
    notes: '',
    assignedEngines: ['ORACLE', 'POSTGRESQL'],
    password: '',
  });

  // Filtered Users List
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Role Filter
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;

      // Status Filter
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = u.fullName.toLowerCase().includes(q);
        const matchUsername = u.username.toLowerCase().includes(q);
        const matchEmail = u.email.toLowerCase().includes(q);
        const matchDept = u.department.toLowerCase().includes(q);
        return matchName || matchUsername || matchEmail || matchDept;
      }

      return true;
    });
  }, [users, roleFilter, statusFilter, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const total = users.length;
    const activos = users.filter((u) => u.status === 'ACTIVO').length;
    const inactivos = users.filter((u) => u.status === 'INACTIVO' || u.status === 'BLOQUEADO').length;
    const admins = users.filter((u) => u.role === 'ADMIN').length;
    const dbas = users.filter((u) => u.role === 'DBA').length;
    const operadores = users.filter((u) => u.role === 'OPERADOR').length;
    const lectura = users.filter((u) => u.role === 'LECTURA').length;

    return { total, activos, inactivos, admins, dbas, operadores, lectura };
  }, [users]);

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setFormData({
      username: '',
      fullName: '',
      email: '',
      role: 'DBA',
      status: 'ACTIVO',
      department: 'Equipo DBA',
      phone: '+52 55 ',
      notes: '',
      assignedEngines: ['ORACLE', 'POSTGRESQL', 'MARIADB', 'MYSQL'],
      password: 'Temporal#' + Math.floor(1000 + Math.random() * 9000),
    });
    setIsCreateModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (user: UserAccount) => {
    setSelectedUserForAction(user);
    setFormData({
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
      department: user.department,
      phone: user.phone || '',
      notes: user.notes || '',
      assignedEngines: [...user.assignedEngines],
    });
    setIsEditModalOpen(true);
  };

  // Submit Create User
  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username.trim() || !formData.fullName.trim() || !formData.email.trim()) {
      showToast('Por favor completa todos los campos obligatorios.', 'warn');
      return;
    }

    // Check duplicate username
    if (users.some((u) => u.username.toLowerCase() === formData.username.trim().toLowerCase())) {
      showToast(`El usuario "${formData.username}" ya existe en el sistema.`, 'error');
      return;
    }

    const newUser: UserAccount = {
      id: 'usr-' + String(Date.now()).slice(-4),
      username: formData.username.trim().toLowerCase(),
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      role: formData.role,
      status: formData.status,
      department: formData.department.trim(),
      lastLogin: 'Nunca',
      createdAt: new Date().toISOString().slice(0, 10),
      assignedEngines: formData.assignedEngines,
      phone: formData.phone.trim(),
      notes: formData.notes.trim(),
    };

    const updated = [newUser, ...users];
    setUsers(updated);
    saveUserAccounts(updated);
    setIsCreateModalOpen(false);
    showToast(`Usuario "${newUser.fullName}" dado de alta exitosamente con rol ${newUser.role}.`, 'success');
  };

  // Submit Edit User
  const handleEditUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForAction) return;

    const updatedList = users.map((u) => {
      if (u.id === selectedUserForAction.id) {
        return {
          ...u,
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          role: formData.role,
          status: formData.status,
          department: formData.department.trim(),
          phone: formData.phone.trim(),
          notes: formData.notes.trim(),
          assignedEngines: formData.assignedEngines,
        };
      }
      return u;
    });

    setUsers(updatedList);
    saveUserAccounts(updatedList);
    if (currentUser.id === selectedUserForAction.id && onUpdateCurrentUser) {
      const self = updatedList.find((u) => u.id === currentUser.id);
      if (self) onUpdateCurrentUser(self);
    }
    setIsEditModalOpen(false);
    showToast(`Usuario "${formData.fullName}" actualizado correctamente.`, 'success');
  };

  // Toggle User Status (Activo / Bloqueado)
  const handleToggleUserStatus = (user: UserAccount) => {
    if (user.id === currentUser.id) {
      showToast('No puedes bloquear o desactivar tu propia cuenta activa.', 'warn');
      return;
    }

    const nextStatus: UserAccountStatus = user.status === 'ACTIVO' ? 'BLOQUEADO' : 'ACTIVO';
    const updatedList = users.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u));
    setUsers(updatedList);
    saveUserAccounts(updatedList);
    showToast(`Cuenta de "${user.username}" cambiada a estado ${nextStatus}.`, nextStatus === 'ACTIVO' ? 'success' : 'warn');
  };

  // Delete / Baja User
  const handleDeleteUser = (user: UserAccount) => {
    if (user.id === currentUser.id) {
      showToast('No puedes eliminar tu propia cuenta de administrador.', 'error');
      return;
    }

    if (window.confirm(`¿Estás seguro de dar de baja definitiva al usuario "${user.fullName}" (${user.username})?`)) {
      const updatedList = users.filter((u) => u.id !== user.id);
      setUsers(updatedList);
      saveUserAccounts(updatedList);
      showToast(`Usuario "${user.fullName}" eliminado del sistema.`, 'warn');
    }
  };

  // Toggle engine assigned in form
  const handleToggleEngine = (eng: EngineType) => {
    setFormData((prev) => {
      const exists = prev.assignedEngines.includes(eng);
      if (exists) {
        if (prev.assignedEngines.length <= 1) return prev; // At least one engine
        return { ...prev, assignedEngines: prev.assignedEngines.filter((e) => e !== eng) };
      } else {
        return { ...prev, assignedEngines: [...prev.assignedEngines, eng] };
      }
    });
  };

  // If in 'overview' mode (Primera Instancia), render the UserAdminOverview component
  if (activeAdminTab === 'overview') {
    return (
      <UserAdminOverview
        users={users}
        currentUser={currentUser}
        currentTheme={currentTheme}
        onNavigateToManage={() => setActiveAdminTab('manage')}
        onNavigateToNewsTips={() => setActiveAdminTab('news_tips')}
        onOpenCreateUserModal={handleOpenCreateModal}
        onOpenConnectedTelemetry={(filter) => {
          setTelemetryFilter(filter);
          setActiveAdminTab('connected_telemetry');
        }}
      />
    );
  }

  // If in 'connected_telemetry' mode (Nueva Interfaz de Usuarios Conectados y Telemetría), render ConnectedUsersTelemetryView
  if (activeAdminTab === 'connected_telemetry') {
    return (
      <ConnectedUsersTelemetryView
        users={users}
        currentUser={currentUser}
        currentTheme={currentTheme}
        initialFilter={telemetryFilter}
        onBackToOverview={() => setActiveAdminTab('overview')}
        onNavigateToManage={() => setActiveAdminTab('manage')}
      />
    );
  }

  // If in 'news_tips' mode, render the DatabaseNewsTipsAdmin component
  if (activeAdminTab === 'news_tips') {
    return (
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <div
          className="px-4 py-2 border-b flex items-center justify-between flex-shrink-0"
          style={{ backgroundColor: colors.banner, borderColor: colors.borde }}
        >
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveAdminTab('overview')}
              className="p-1.5 rounded-lg border flex items-center justify-center cursor-pointer hover:opacity-80"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.indicador,
              }}
              title="Volver a Telemetría de Usuarios"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-black uppercase text-slate-300">
              Panel de Administración / Contenidos del Login
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveAdminTab('overview')}
              className="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.texto,
              }}
            >
              <LayoutDashboard className="w-3.5 h-3.5 inline mr-1" />
              <span>Telemetría</span>
            </button>
            <button
              onClick={() => {
                setTelemetryFilter({ type: 'all', value: 'ALL' });
                setActiveAdminTab('connected_telemetry');
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.indicador,
              }}
            >
              <Activity className="w-3.5 h-3.5 inline mr-1" />
              <span>Conectados</span>
            </button>
            <button
              onClick={() => setActiveAdminTab('manage')}
              className="px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.texto,
              }}
            >
              <Users className="w-3.5 h-3.5 inline mr-1" />
              <span>Usuarios RBAC</span>
            </button>
          </div>
        </div>

        <DatabaseNewsTipsAdmin
          currentTheme={currentTheme}
          onBackToOverview={() => setActiveAdminTab('overview')}
        />
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 'MANAGE' MODE: Full Management Table, KPIs, Filters, Edit/Create Modals
  // Fully styled using strictly the 6 theme colors!
  // -------------------------------------------------------------------------
  return (
    <div
      id="user-admin-manage-container"
      className="flex-1 flex flex-col h-full overflow-hidden select-none"
      style={{
        backgroundColor: colors.fondo,
        color: colors.texto,
      }}
    >
      {/* 1. Header Banner */}
      <header
        id="user-admin-manage-header"
        className="px-4 py-3 border-b flex-shrink-0 shadow-xs z-10"
        style={{
          backgroundColor: colors.banner,
          borderColor: colors.borde,
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Return to Overview Button */}
            <button
              onClick={() => setActiveAdminTab('overview')}
              className="p-2 rounded-xl border flex items-center justify-center transition-all cursor-pointer hover:opacity-80"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.indicador,
              }}
              title="Volver a Telemetría & Resumen de Usuarios"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight" style={{ color: colors.texto }}>
                  ADMINISTRACIÓN DE USUARIOS & CONTROL RBAC
                </h1>
                <span
                  className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: `${colors.indicador}18`,
                    borderColor: `${colors.indicador}40`,
                    color: colors.indicador,
                  }}
                >
                  Módulo de Administrador
                </span>
              </div>
              <p className="text-[11px] font-medium opacity-75" style={{ color: colors.texto }}>
                Gestión centralizada de cuentas, asignación de roles (ADMIN, DBA, Operador, Lectura) y motores de base de datos
              </p>
            </div>
          </div>

          {/* Action Buttons: Switch to Overview, News Tips, or Create User */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveAdminTab('overview')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.borde,
                color: colors.texto,
              }}
            >
              <LayoutDashboard className="w-3.5 h-3.5" style={{ color: colors.indicador }} />
              <span>Telemetría</span>
            </button>

            <button
              onClick={() => {
                setTelemetryFilter({ type: 'all', value: 'ALL' });
                setActiveAdminTab('connected_telemetry');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer hover:opacity-90"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.indicador,
                color: colors.indicador,
              }}
              title="Supervisar usuarios conectados en vivo y latencia por motor"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Conectados en Vivo</span>
            </button>

            <button
              onClick={() => setActiveAdminTab('news_tips')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer hover:opacity-90"
              style={{
                backgroundColor: colors.superficie,
                borderColor: colors.indicador,
                color: colors.indicador,
              }}
              title="Administrar las noticias, tips técnicos y certificaciones del Login"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Noticias & Tips (Login)</span>
            </button>

            <button
              id="admin-btn-new-user"
              onClick={handleOpenCreateModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer border"
              style={{
                backgroundColor: colors.indicador,
                borderColor: colors.indicador,
                color: themeDef.isDark ? (currentTheme === 'arena' || currentTheme === 'claro' ? '#ffffff' : '#040b18') : '#ffffff',
              }}
            >
              <UserPlus className="w-4 h-4" />
              <span>Dar de Alta Nuevo Usuario</span>
            </button>
          </div>
        </div>

        {/* Toast Notification Banner */}
        {toastMessage && (
          <div
            className="mt-2.5 p-2.5 rounded-lg text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200 border"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.indicador,
              color: colors.texto,
            }}
          >
            <div className="flex items-center gap-2">
              {toastMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: colors.indicador }} />
              ) : (
                <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: colors.indicador }} />
              )}
              <span>{toastMessage.text}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="p-1 hover:opacity-75 cursor-pointer">
              ✕
            </button>
          </div>
        )}
      </header>

      {/* 2. KPI Summary Cards (7 KPI Cards adhering strictly to theme colors) */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 flex-shrink-0">
        <div
          className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
          style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
            Total Cuentas
          </span>
          <span className="text-base font-black font-mono mt-1" style={{ color: colors.texto }}>
            {stats.total}
          </span>
        </div>

        <div
          className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
          style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
            Activos
          </span>
          <span className="text-base font-black font-mono mt-1" style={{ color: colors.indicador }}>
            {stats.activos}
          </span>
        </div>

        <div
          className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
          style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
            Bloqueados / Inact.
          </span>
          <span className="text-base font-black font-mono mt-1 opacity-75" style={{ color: colors.texto }}>
            {stats.inactivos}
          </span>
        </div>

        <div
          className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
          style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: colors.indicador }}>
            Admins
          </span>
          <span className="text-base font-black font-mono mt-1" style={{ color: colors.indicador }}>
            {stats.admins}
          </span>
        </div>

        <div
          className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
          style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
            DBAs
          </span>
          <span className="text-base font-black font-mono mt-1" style={{ color: colors.texto }}>
            {stats.dbas}
          </span>
        </div>

        <div
          className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
          style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
            Operadores
          </span>
          <span className="text-base font-black font-mono mt-1" style={{ color: colors.texto }}>
            {stats.operadores}
          </span>
        </div>

        <div
          className="p-3 rounded-xl border flex flex-col justify-between shadow-2xs"
          style={{ backgroundColor: colors.superficie, borderColor: colors.borde }}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
            Solo Lectura
          </span>
          <span className="text-base font-black font-mono mt-1" style={{ color: colors.texto }}>
            {stats.lectura}
          </span>
        </div>
      </div>

      {/* 3. Search & Filters Strip */}
      <div
        className="px-4 py-2.5 mx-4 mb-2 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs"
        style={{
          backgroundColor: colors.superficie,
          borderColor: colors.borde,
        }}
      >
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" style={{ color: colors.texto }} />
          <input
            type="text"
            id="admin-search-users-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, usuario, email..."
            className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border focus:outline-none"
            style={{
              backgroundColor: colors.fondo,
              borderColor: colors.borde,
              color: colors.texto,
            }}
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end flex-wrap">
          {/* Role Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[11px] font-bold opacity-75">Rol:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="text-xs font-semibold px-2.5 py-1 rounded-md border focus:outline-none"
              style={{
                backgroundColor: colors.fondo,
                borderColor: colors.borde,
                color: colors.texto,
              }}
            >
              <option value="ALL">Todos los Roles ({users.length})</option>
              <option value="ADMIN">Administrador</option>
              <option value="DBA">DBA / Técnico</option>
              <option value="OPERADOR">Operador</option>
              <option value="LECTURA">Solo Lectura</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[11px] font-bold opacity-75">Estado:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-semibold px-2.5 py-1 rounded-md border focus:outline-none"
              style={{
                backgroundColor: colors.fondo,
                borderColor: colors.borde,
                color: colors.texto,
              }}
            >
              <option value="ALL">Todos los Estados</option>
              <option value="ACTIVO">Activos</option>
              <option value="INACTIVO">Inactivos</option>
              <option value="BLOQUEADO">Bloqueados</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Users Table */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div
          className="rounded-xl border overflow-hidden shadow-xs"
          style={{
            backgroundColor: colors.superficie,
            borderColor: colors.borde,
          }}
        >
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr
                className="border-b text-[11px] uppercase tracking-wider"
                style={{
                  backgroundColor: colors.banner,
                  borderColor: colors.borde,
                  color: colors.texto,
                }}
              >
                <th className="py-2.5 px-3.5 font-bold">Usuario / Nombre</th>
                <th className="py-2.5 px-3 font-bold">Rol & Privilegios</th>
                <th className="py-2.5 px-3 font-bold">Contacto / Área</th>
                <th className="py-2.5 px-3 font-bold">Motores Autorizados</th>
                <th className="py-2.5 px-3 font-bold">Estado</th>
                <th className="py-2.5 px-3 font-bold">Último Acceso</th>
                <th className="py-2.5 px-3.5 font-bold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: colors.borde }}>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center opacity-60">
                    No se encontraron usuarios que coincidan con los filtros.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const roleDef = ROLE_DEFINITIONS[user.role];
                  const isCurrent = user.id === currentUser.id;

                  return (
                    <tr
                      key={user.id}
                      className="transition-colors hover:opacity-95"
                      style={{
                        backgroundColor: isCurrent ? `${colors.indicador}0d` : 'transparent',
                        borderColor: colors.borde,
                      }}
                    >
                      {/* User & Full Name */}
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center font-black text-xs uppercase shadow-2xs border"
                            style={{
                              backgroundColor: colors.banner,
                              borderColor: colors.indicador,
                              color: colors.indicador,
                            }}
                          >
                            {user.username.slice(0, 2)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold" style={{ color: colors.texto }}>
                                {user.fullName}
                              </span>
                              {isCurrent && (
                                <span
                                  className="text-[9px] font-black px-1.5 py-0.2 rounded border"
                                  style={{
                                    backgroundColor: `${colors.indicador}20`,
                                    borderColor: `${colors.indicador}40`,
                                    color: colors.indicador,
                                  }}
                                >
                                  TÚ
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] font-mono opacity-65" style={{ color: colors.texto }}>
                              @{user.username}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Role & Permissions Badge */}
                      <td className="py-3 px-3">
                        <div className="space-y-0.5">
                          <span
                            className="inline-block text-[10px] font-black px-2 py-0.5 rounded-full border uppercase tracking-wide"
                            style={{
                              backgroundColor: user.role === 'ADMIN' ? `${colors.indicador}20` : colors.banner,
                              borderColor: user.role === 'ADMIN' ? colors.indicador : colors.borde,
                              color: user.role === 'ADMIN' ? colors.indicador : colors.texto,
                            }}
                          >
                            {roleDef.label}
                          </span>
                          <p className="text-[10px] opacity-70 max-w-[200px] truncate">
                            {user.role === 'ADMIN'
                              ? 'Acceso total + Administración'
                              : user.role === 'DBA'
                              ? 'Operación técnica (Sin Reportes/Admin)'
                              : user.role === 'OPERADOR'
                              ? 'Dashboard + Inventario'
                              : 'Solo Dashboard'}
                          </p>
                        </div>
                      </td>

                      {/* Contact & Dept */}
                      <td className="py-3 px-3">
                        <div>
                          <div className="flex items-center gap-1 text-[11px] font-medium" style={{ color: colors.texto }}>
                            <Mail className="w-3 h-3 opacity-60" />
                            <span>{user.email}</span>
                          </div>
                          <span className="text-[10px] opacity-70 block mt-0.5">
                            {user.department}
                          </span>
                        </div>
                      </td>

                      {/* Engines Assigned */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1 flex-wrap max-w-[180px]">
                          {user.assignedEngines.map((eng) => (
                            <div
                              key={eng}
                              title={eng}
                              className="p-1 rounded border"
                              style={{
                                backgroundColor: colors.fondo,
                                borderColor: colors.borde,
                              }}
                            >
                              <EngineLogo engine={eng} size="sm" showText={false} className="w-3.5 h-3.5" />
                            </div>
                          ))}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border"
                          style={{
                            backgroundColor: user.status === 'ACTIVO' ? `${colors.indicador}18` : `${colors.borde}40`,
                            borderColor: user.status === 'ACTIVO' ? colors.indicador : colors.borde,
                            color: user.status === 'ACTIVO' ? colors.indicador : colors.texto,
                          }}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{
                              backgroundColor: user.status === 'ACTIVO' ? colors.indicador : colors.borde,
                            }}
                          />
                          {user.status}
                        </span>
                      </td>

                      {/* Last Login */}
                      <td className="py-3 px-3">
                        <span className="text-[11px] font-mono opacity-75">
                          {user.lastLogin}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit User */}
                          <button
                            onClick={() => handleOpenEditModal(user)}
                            title="Modificar Usuario"
                            className="p-1.5 rounded-md border transition-all cursor-pointer hover:opacity-80"
                            style={{
                              backgroundColor: colors.fondo,
                              borderColor: colors.borde,
                              color: colors.texto,
                            }}
                          >
                            <Edit2 className="w-3.5 h-3.5" style={{ color: colors.indicador }} />
                          </button>

                          {/* Toggle Lock / Unlock */}
                          <button
                            onClick={() => handleToggleUserStatus(user)}
                            title={user.status === 'ACTIVO' ? 'Bloquear Usuario' : 'Desbloquear Usuario'}
                            disabled={isCurrent}
                            className={`p-1.5 rounded-md border transition-all cursor-pointer ${
                              isCurrent ? 'opacity-40 cursor-not-allowed' : 'hover:opacity-80'
                            }`}
                            style={{
                              backgroundColor: colors.fondo,
                              borderColor: colors.borde,
                              color: colors.texto,
                            }}
                          >
                            {user.status === 'ACTIVO' ? (
                              <Lock className="w-3.5 h-3.5 opacity-75" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5" style={{ color: colors.indicador }} />
                            )}
                          </button>

                          {/* Delete / Baja */}
                          <button
                            onClick={() => handleDeleteUser(user)}
                            title="Dar de Baja / Eliminar"
                            disabled={isCurrent}
                            className={`p-1.5 rounded-md border transition-all cursor-pointer ${
                              isCurrent ? 'opacity-40 cursor-not-allowed' : 'hover:opacity-80'
                            }`}
                            style={{
                              backgroundColor: colors.fondo,
                              borderColor: colors.borde,
                              color: colors.texto,
                            }}
                          >
                            <Trash2 className="w-3.5 h-3.5 opacity-70 hover:opacity-100" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. MODAL: ALTA DE NUEVO USUARIO (Con el estándar exacto de 6 colores del tema activo) */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl border shadow-2xl space-y-4"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.borde,
              color: colors.texto,
            }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: colors.borde }}>
              <div className="flex items-center gap-2.5">
                <div
                  className="p-2 rounded-lg border"
                  style={{
                    backgroundColor: colors.banner,
                    borderColor: colors.borde,
                    color: colors.indicador,
                  }}
                >
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black" style={{ color: colors.texto }}>
                    Alta de Nuevo Usuario Institucional
                  </h3>
                  <p className="text-xs opacity-75">
                    Registra credenciales y define el nivel de autorización en JREM
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 rounded-md border opacity-75 hover:opacity-100 cursor-pointer"
                style={{
                  backgroundColor: colors.fondo,
                  borderColor: colors.borde,
                }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUserSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Username */}
                <div>
                  <label className="block font-bold mb-1" style={{ color: colors.texto }}>
                    Nombre de Usuario (Login) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="ej. dba.miguel"
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                    style={{
                      backgroundColor: colors.fondo,
                      borderColor: colors.borde,
                      color: colors.texto,
                    }}
                  />
                </div>

                {/* Full Name */}
                <div>
                  <label className="block font-bold mb-1" style={{ color: colors.texto }}>
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="ej. Miguel Ángel Torres"
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                    style={{
                      backgroundColor: colors.fondo,
                      borderColor: colors.borde,
                      color: colors.texto,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Email */}
                <div>
                  <label className="block font-bold mb-1" style={{ color: colors.texto }}>
                    Correo Electrónico *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="miguel.torres@atalait.com"
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                    style={{
                      backgroundColor: colors.fondo,
                      borderColor: colors.borde,
                      color: colors.texto,
                    }}
                  />
                </div>

                {/* Department */}
                <div>
                  <label className="block font-bold mb-1" style={{ color: colors.texto }}>
                    Departamento / Área
                  </label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="ej. Equipo DBA N2"
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                    style={{
                      backgroundColor: colors.fondo,
                      borderColor: colors.borde,
                      color: colors.texto,
                    }}
                  />
                </div>
              </div>

              {/* Role Selection with Explanations */}
              <div>
                <label className="block font-bold mb-1.5" style={{ color: colors.texto }}>
                  Rol y Nivel de Acceso *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(['ADMIN', 'DBA', 'OPERADOR', 'LECTURA'] as UserRole[]).map((r) => {
                    const rDef = ROLE_DEFINITIONS[r];
                    const isSelected = formData.role === r;
                    return (
                      <div
                        key={r}
                        onClick={() => setFormData({ ...formData, role: r })}
                        className="p-3 rounded-xl border transition-all cursor-pointer"
                        style={{
                          backgroundColor: isSelected ? `${colors.indicador}18` : colors.fondo,
                          borderColor: isSelected ? colors.indicador : colors.borde,
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-black text-xs" style={{ color: isSelected ? colors.indicador : colors.texto }}>
                            {rDef.label}
                          </span>
                          {isSelected && <Check className="w-4 h-4" style={{ color: colors.indicador }} />}
                        </div>
                        <p className="text-[10px] mt-1 leading-relaxed opacity-75">
                          {rDef.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Engines Authorized */}
              <div>
                <label className="block font-bold mb-1.5" style={{ color: colors.texto }}>
                  Motores de Base de Datos Asignados
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_ENGINES.map((eng) => {
                    const isChecked = formData.assignedEngines.includes(eng);
                    return (
                      <button
                        type="button"
                        key={eng}
                        onClick={() => handleToggleEngine(eng)}
                        className="flex items-center gap-2 p-2 rounded-lg border text-left text-xs transition-colors cursor-pointer"
                        style={{
                          backgroundColor: isChecked ? `${colors.indicador}15` : colors.fondo,
                          borderColor: isChecked ? colors.indicador : colors.borde,
                          color: isChecked ? colors.indicador : colors.texto,
                        }}
                      >
                        <EngineLogo engine={eng} size="sm" showText={false} className="w-4 h-4" />
                        <span className="truncate font-semibold">{eng}</span>
                        {isChecked && <Check className="w-3.5 h-3.5 ml-auto" style={{ color: colors.indicador }} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Initial Temporary Password */}
              <div>
                <label className="block font-bold mb-1" style={{ color: colors.texto }}>
                  Contraseña Temporal Generada
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={formData.password}
                    className="flex-1 px-3 py-2 rounded-lg border font-mono font-bold"
                    style={{
                      backgroundColor: colors.fondo,
                      borderColor: colors.borde,
                      color: colors.indicador,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        password: 'Temporal#' + Math.floor(1000 + Math.random() * 9000),
                      })
                    }
                    className="p-2 rounded-lg border cursor-pointer hover:opacity-80"
                    style={{
                      backgroundColor: colors.fondo,
                      borderColor: colors.borde,
                      color: colors.texto,
                    }}
                    title="Regenerar contraseña aleatoria"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Form Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t" style={{ borderColor: colors.borde }}>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg border cursor-pointer hover:opacity-80"
                  style={{
                    backgroundColor: colors.fondo,
                    borderColor: colors.borde,
                    color: colors.texto,
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg font-bold shadow-xs cursor-pointer border"
                  style={{
                    backgroundColor: colors.indicador,
                    borderColor: colors.indicador,
                    color: themeDef.isDark ? (currentTheme === 'arena' || currentTheme === 'claro' ? '#ffffff' : '#040b18') : '#ffffff',
                  }}
                >
                  Guardar y Dar de Alta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. MODAL: MODIFICAR USUARIO (Con el estándar exacto de 6 colores del tema activo) */}
      {isEditModalOpen && selectedUserForAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl border shadow-2xl space-y-4"
            style={{
              backgroundColor: colors.superficie,
              borderColor: colors.borde,
              color: colors.texto,
            }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: colors.borde }}>
              <div className="flex items-center gap-2.5">
                <div
                  className="p-2 rounded-lg border"
                  style={{
                    backgroundColor: colors.banner,
                    borderColor: colors.borde,
                    color: colors.indicador,
                  }}
                >
                  <Edit2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black" style={{ color: colors.texto }}>
                    Modificar Cuenta de Usuario (@{formData.username})
                  </h3>
                  <p className="text-xs opacity-75">
                    Actualiza roles, permisos de motores o estado de la cuenta
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-md border opacity-75 hover:opacity-100 cursor-pointer"
                style={{
                  backgroundColor: colors.fondo,
                  borderColor: colors.borde,
                }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditUserSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Full Name */}
                <div>
                  <label className="block font-bold mb-1" style={{ color: colors.texto }}>
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                    style={{
                      backgroundColor: colors.fondo,
                      borderColor: colors.borde,
                      color: colors.texto,
                    }}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block font-bold mb-1" style={{ color: colors.texto }}>
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                    style={{
                      backgroundColor: colors.fondo,
                      borderColor: colors.borde,
                      color: colors.texto,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Department */}
                <div>
                  <label className="block font-bold mb-1" style={{ color: colors.texto }}>
                    Departamento / Área
                  </label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                    style={{
                      backgroundColor: colors.fondo,
                      borderColor: colors.borde,
                      color: colors.texto,
                    }}
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block font-bold mb-1" style={{ color: colors.texto }}>
                    Estado de la Cuenta
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as UserAccountStatus })}
                    className="w-full px-3 py-2 rounded-lg border focus:outline-none"
                    style={{
                      backgroundColor: colors.fondo,
                      borderColor: colors.borde,
                      color: colors.texto,
                    }}
                  >
                    <option value="ACTIVO">ACTIVO (Permite acceso normal)</option>
                    <option value="INACTIVO">INACTIVO (Acceso pausado)</option>
                    <option value="BLOQUEADO">BLOQUEADO (Seguridad / Suspensión)</option>
                  </select>
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block font-bold mb-1.5" style={{ color: colors.texto }}>
                  Rol Asignado
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(['ADMIN', 'DBA', 'OPERADOR', 'LECTURA'] as UserRole[]).map((r) => {
                    const rDef = ROLE_DEFINITIONS[r];
                    const isSelected = formData.role === r;
                    return (
                      <div
                        key={r}
                        onClick={() => setFormData({ ...formData, role: r })}
                        className="p-3 rounded-xl border transition-all cursor-pointer"
                        style={{
                          backgroundColor: isSelected ? `${colors.indicador}18` : colors.fondo,
                          borderColor: isSelected ? colors.indicador : colors.borde,
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-black text-xs" style={{ color: isSelected ? colors.indicador : colors.texto }}>
                            {rDef.label}
                          </span>
                          {isSelected && <Check className="w-4 h-4" style={{ color: colors.indicador }} />}
                        </div>
                        <p className="text-[10px] mt-1 leading-relaxed opacity-75">
                          {rDef.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Engines Authorized */}
              <div>
                <label className="block font-bold mb-1.5" style={{ color: colors.texto }}>
                  Motores de Base de Datos Asignados
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_ENGINES.map((eng) => {
                    const isChecked = formData.assignedEngines.includes(eng);
                    return (
                      <button
                        type="button"
                        key={eng}
                        onClick={() => handleToggleEngine(eng)}
                        className="flex items-center gap-2 p-2 rounded-lg border text-left text-xs transition-colors cursor-pointer"
                        style={{
                          backgroundColor: isChecked ? `${colors.indicador}15` : colors.fondo,
                          borderColor: isChecked ? colors.indicador : colors.borde,
                          color: isChecked ? colors.indicador : colors.texto,
                        }}
                      >
                        <EngineLogo engine={eng} size="sm" showText={false} className="w-4 h-4" />
                        <span className="truncate font-semibold">{eng}</span>
                        {isChecked && <Check className="w-3.5 h-3.5 ml-auto" style={{ color: colors.indicador }} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t" style={{ borderColor: colors.borde }}>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-lg border cursor-pointer hover:opacity-80"
                  style={{
                    backgroundColor: colors.fondo,
                    borderColor: colors.borde,
                    color: colors.texto,
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg font-bold shadow-xs cursor-pointer border"
                  style={{
                    backgroundColor: colors.indicador,
                    borderColor: colors.indicador,
                    color: themeDef.isDark ? (currentTheme === 'arena' || currentTheme === 'claro' ? '#ffffff' : '#040b18') : '#ffffff',
                  }}
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
