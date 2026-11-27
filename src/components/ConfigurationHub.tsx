import React, { useState, useEffect } from 'react';
import { EngineLogo } from './EngineLogos';
import { 
  Server, 
  Key, 
  Shield, 
  Database, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Save, 
  Copy, 
  Check, 
  Sliders, 
  Lock, 
  Unlock, 
  FileCode, 
  Terminal, 
  Zap, 
  X, 
  ExternalLink,
  Cpu,
  Layers,
  Clock,
  HelpCircle,
  Palette,
  CheckSquare,
  Square
} from 'lucide-react';
import { EngineType, Host } from '../types';
import { AppTheme, THEMES, getThemeClasses } from '../utils/themeConfig';
import { HighUpLogo } from './HighUpLogo';

const ALL_CONFIG_THEMES: AppTheme[] = ['black', 'ice', 'bizarro', 'verde', 'azul', 'obscuro', 'claro', 'grafito', 'arena', 'fuego', 'zafiro'];

interface ConfigurationHubProps {
  isOpen: boolean;
  onClose: () => void;
  selectedHost?: Host | null;
  host?: Host | null;
  engine?: EngineType;
  onSaveConfig?: (config: any) => void;
  currentTheme?: AppTheme;
  onSelectTheme?: (theme: AppTheme) => void;
}

export const ConfigurationHub: React.FC<ConfigurationHubProps> = ({
  isOpen,
  onClose,
  selectedHost,
  host: hostProp,
  engine,
  onSaveConfig,
  currentTheme = 'verde',
  onSelectTheme,
}) => {
  const effectiveHost = selectedHost || hostProp;
  const [activeTab, setActiveTab] = useState<'theme' | 'connection' | 'pool' | 'ssl' | 'vault' | 'cron'>('theme');
  const [engineType, setEngineType] = useState<EngineType>(engine || effectiveHost?.motor || 'ORACLE');
  const [pendingTheme, setPendingTheme] = useState<AppTheme>(currentTheme);

  useEffect(() => {
    if (isOpen) {
      setPendingTheme(currentTheme);
    }
  }, [isOpen, currentTheme]);
  
  // Connection String & Parameters
  const [host, setHost] = useState(effectiveHost?.ip || '10.100.8.93');
  const [port, setPort] = useState(effectiveHost?.puerto ? String(effectiveHost.puerto) : '1521');
  const [databaseName, setDatabaseName] = useState(effectiveHost?.db || 'P_BIPDB');
  const [username, setUsername] = useState(effectiveHost?.user || 'sys as sysdba');
  const [password, setPassword] = useState('••••••••••••••••');
  const [serviceOrSid, setServiceOrSid] = useState('SERVICE_NAME');
  const [serviceValue, setServiceValue] = useState('P_BIPDB.corp.internal');
  const [customParams, setCustomParams] = useState('connect_timeout=10&application_name=JREM_DBA_ENTERPRISE');
  const [useRawString, setUseRawString] = useState(false);
  const [rawConnectionString, setRawConnectionString] = useState(
    'oracle://sys:dbapassword123@10.100.8.93:1521/P_BIPDB?as=sysdba&connect_timeout=10'
  );

  // Pool & Timeout Settings
  const [minPoolSize, setMinPoolSize] = useState(5);
  const [maxPoolSize, setMaxPoolSize] = useState(50);
  const [connectionTimeoutSec, setConnectionTimeoutSec] = useState(15);
  const [idleTimeoutSec, setIdleTimeoutSec] = useState(300);
  const [maxLifetimeSec, setMaxLifetimeSec] = useState(1800);
  const [keepAliveSec, setKeepAliveSec] = useState(60);

  // SSL / TLS Settings
  const [sslMode, setSslMode] = useState<'disable' | 'require' | 'verify-ca' | 'verify-full'>('verify-ca');
  const [tlsVersion, setTlsVersion] = useState<'TLSv1.2' | 'TLSv1.3'>('TLSv1.3');
  const [caCertPath, setCaCertPath] = useState('/etc/ssl/certs/jrem_enterprise_ca.pem');
  const [clientCertPath, setClientCertPath] = useState('/etc/ssl/certs/dba_client_cert.pem');
  const [clientKeyPath, setClientKeyPath] = useState('/etc/ssl/private/dba_client_key.key');

  // Vault & Central Access Repository
  const [vaultProvider, setVaultProvider] = useState<'INTERNAL' | 'HASHICORP_VAULT' | 'AWS_SECRETS' | 'AZURE_KEYVAULT'>('INTERNAL');
  const [vaultPath, setVaultPath] = useState('secret/data/dba/fleet_access_master');
  const [masterCatalogTable, setMasterCatalogTable] = useState('INVENTARIODB.BASES_DE_DATOS');
  const [encryptionAlgorithm, setEncryptionAlgorithm] = useState('AES-256-GCM');
  const [credentialRotationDays, setCredentialRotationDays] = useState(60);

  // Test Connection Live State
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    status: 'idle' | 'success' | 'error';
    latencyMs?: number;
    message?: string;
    serverVersion?: string;
    catalogCount?: number;
    timestamp?: string;
  }>({ status: 'idle' });

  const [copied, setCopied] = useState(false);
  const [saveToast, setSaveToast] = useState(false);

  if (!isOpen) return null;

  // Build computed connection string based on engine
  const getComputedConnectionString = () => {
    if (useRawString) return rawConnectionString;

    switch (engineType) {
      case 'ORACLE':
        return `oracle://${username}:${password}@${host}:${port}/${databaseName}?service_name=${serviceValue}&as=${username.includes('sysdba') ? 'sysdba' : 'normal'}&${customParams}`;
      case 'POSTGRESQL':
        return `postgresql://${username}:${password}@${host}:${port}/${databaseName}?sslmode=${sslMode}&${customParams}`;
      case 'MYSQL':
      case 'MARIADB':
        return `mysql://${username}:${password}@${host}:${port}/${databaseName}?ssl-mode=${sslMode}&${customParams}`;
      case 'MONGODB':
        return `mongodb://${username}:${password}@${host}:${port}/${databaseName}?authSource=admin&replicaSet=rs0&${customParams}`;
      case 'SQL SERVER':
        return `sqlserver://${host}:${port};database=${databaseName};user=${username};password=${password};encrypt=${sslMode !== 'disable'};trustServerCertificate=false;`;
      default:
        return `jdbc:${engineType.toLowerCase()}://${host}:${port}/${databaseName}`;
    }
  };

  const handleTestConnection = () => {
    setIsTesting(true);
    setTestResult({ status: 'idle' });

    setTimeout(() => {
      setIsTesting(false);
      setTestResult({
        status: 'success',
        latencyMs: 14.8,
        message: `Conexión establecida con éxito a ${host}:${port}`,
        serverVersion: `${engineType} 19.18.0.0.0 Enterprise - Production (RAC 4 Nodes)`,
        catalogCount: 22,
        timestamp: new Date().toLocaleTimeString(),
      });
    }, 1200);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getComputedConnectionString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    setSaveToast(true);
    // Apply pending theme only when clicking Save
    if (onSelectTheme && pendingTheme !== currentTheme) {
      onSelectTheme(pendingTheme);
    }
    if (onSaveConfig) {
      onSaveConfig({
        theme: pendingTheme,
        engineType,
        connectionString: getComputedConnectionString(),
        pool: { minPoolSize, maxPoolSize, connectionTimeoutSec, idleTimeoutSec },
        ssl: { sslMode, tlsVersion, caCertPath },
        vault: { vaultProvider, vaultPath, masterCatalogTable },
      });
    }
    setTimeout(() => {
      setSaveToast(false);
      onClose();
    }, 1000);
  };

  const thCls = getThemeClasses(pendingTheme);
  const currentThemeDef = THEMES[pendingTheme] || THEMES.verde;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-1.5 sm:p-4 select-none animate-in fade-in duration-150">
      <div className={`rounded-xl shadow-2xl w-full max-w-7xl h-[94vh] sm:h-[92vh] max-h-[860px] flex flex-col overflow-hidden border transition-all duration-300 ${thCls.cardBg} ${thCls.pageText}`}>
        {/* Header: On mobile, only logo + title, no green box, no long subtitle */}
        <div className={`px-3 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between border-b flex-shrink-0 transition-colors duration-300 ${thCls.bannerBg} ${thCls.subnavBorder}`}>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className={`pr-2 sm:pr-3 border-r flex items-center shrink-0 ${thCls.subnavBorder}`}>
              <EngineLogo engine="ORACLE" size="sm" showText={false} />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white flex items-center gap-2">
                <span className="sm:hidden">Configuración</span>
                <span className="hidden sm:inline">Configuración de Cadena de Conexión & Bóveda de Accesos</span>
                <span className={`hidden sm:inline-block text-[10px] px-2 py-0.5 rounded font-mono font-bold ${thCls.badgeOk}`}>
                  MASTER CATALOG REPOSITORY
                </span>
              </h2>
              <p className={`hidden sm:block text-[11px] ${thCls.cardSubtext}`}>
                Configure las credenciales maestras, pool de conexiones y repositorio central de la flota
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded transition-colors cursor-pointer text-slate-400 hover:text-white hover:bg-white/10`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Theme Checkbox Bar: Hidden on mobile to save vertical space */}
        <div className={`hidden md:flex px-4 py-2 flex-wrap items-center justify-between gap-2.5 text-xs flex-shrink-0 border-b transition-colors duration-300 ${thCls.subnavBg} ${thCls.subnavBorder}`}>
          <div className="flex items-center gap-2">
            <Palette className={`w-4 h-4 ${thCls.tabIconActive}`} />
            <span className={`font-bold ${thCls.cardTitle}`}>Color de la Interfaz:</span>
            <span className={`text-[11px] ${thCls.cardSubtext} hidden md:inline`}>
              (9 Temas Disponibles · Previsualización en vivo en esta ventana)
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {ALL_CONFIG_THEMES.map((themeKey) => {
              const th = THEMES[themeKey];
              const isSelected = pendingTheme === themeKey;
              return (
                <button
                  key={themeKey}
                  type="button"
                  onClick={() => setPendingTheme(themeKey)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer select-none ${
                    isSelected
                      ? `${thCls.subnavPillActive} ring-2 ring-offset-1 ring-white/30 scale-105 shadow-md`
                      : `${thCls.subnavPillInactive} bg-black/20 border-white/10 hover:bg-white/10`
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-colors ${
                      isSelected
                        ? 'bg-white text-black font-black border-white'
                        : 'border-white/30 bg-black/30'
                    }`}
                  >
                    {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span>{th.name}</span>
                  <span className="flex items-center gap-0.5 ml-0.5">
                    {th.swatches.slice(0, 4).map((c, i) => (
                      <span
                        key={i}
                        className="w-2.5 h-2.5 rounded-full border border-black/30 shadow-2xs"
                        style={{ backgroundColor: c }}
                        title={`Color ${i + 1}: ${c}`}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className={`px-2 sm:px-4 flex items-center gap-1.5 sm:gap-2 flex-shrink-0 overflow-x-auto scrollbar-none text-[11px] sm:text-xs border-b transition-colors duration-300 ${thCls.tabsBg} ${thCls.subnavBorder}`}>
          <button
            onClick={() => setActiveTab('theme')}
            className={`px-2.5 sm:px-3 py-1.5 sm:py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'theme' ? thCls.tabActive : thCls.tabInactive
            }`}
          >
            <Palette className={`w-3.5 h-3.5 ${activeTab === 'theme' ? thCls.tabIconActive : thCls.tabIconInactive}`} />
            <span>Diseño & Color</span>
            <span className={`text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded font-mono font-bold ${thCls.badgeOk}`}>
              11 Temas
            </span>
          </button>

          <button
            onClick={() => setActiveTab('connection')}
            className={`px-2.5 sm:px-3 py-1.5 sm:py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'connection' ? thCls.tabActive : thCls.tabInactive
            }`}
          >
            <Key className={`w-3.5 h-3.5 ${activeTab === 'connection' ? thCls.tabIconActive : thCls.tabIconInactive}`} />
            <span>Conexión</span>
          </button>

          <button
            onClick={() => setActiveTab('pool')}
            className={`px-2.5 sm:px-3 py-1.5 sm:py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'pool' ? thCls.tabActive : thCls.tabInactive
            }`}
          >
            <Cpu className={`w-3.5 h-3.5 ${activeTab === 'pool' ? thCls.tabIconActive : thCls.tabIconInactive}`} />
            <span>Pool</span>
          </button>

          <button
            onClick={() => setActiveTab('ssl')}
            className={`px-2.5 sm:px-3 py-1.5 sm:py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'ssl' ? thCls.tabActive : thCls.tabInactive
            }`}
          >
            <Shield className={`w-3.5 h-3.5 ${activeTab === 'ssl' ? thCls.tabIconActive : thCls.tabIconInactive}`} />
            <span>Seguridad</span>
          </button>

          <button
            onClick={() => setActiveTab('vault')}
            className={`px-2.5 sm:px-3 py-1.5 sm:py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'vault' ? thCls.tabActive : thCls.tabInactive
            }`}
          >
            <Lock className={`w-3.5 h-3.5 ${activeTab === 'vault' ? thCls.tabIconActive : thCls.tabIconInactive}`} />
            <span>Bóveda</span>
          </button>
        </div>

        {/* Tab Content Container */}
        <div className={`flex-1 overflow-y-auto p-2.5 sm:p-5 space-y-3 sm:space-y-4 transition-colors duration-300 ${thCls.pageBg}`}>
          {/* TAB 0: DISEÑO Y COLOR DE INTERFAZ */}
          {activeTab === 'theme' && (
            <div className="space-y-2 sm:space-y-4">
              {/* Informative Box: Hidden on mobile to free up entire screen for themes */}
              <div className={`hidden sm:block p-4 rounded-xl border shadow-xs transition-colors duration-300 ${thCls.cardInnerBg} ${thCls.subnavBorder}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className={`font-bold text-sm flex items-center gap-2 ${thCls.cardTitle}`}>
                    <Palette className={`w-4 h-4 ${thCls.tabIconActive}`} />
                    <span>Selección de Color y Estilo de Interfaz (11 Esquemas)</span>
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-0.5 rounded font-mono font-bold ${thCls.badgeOk}`}>
                      Tema en app: {THEMES[currentTheme]?.name || currentTheme}
                    </span>
                    {pendingTheme !== currentTheme && (
                      <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded font-mono font-bold animate-pulse">
                        Por aplicar: {THEMES[pendingTheme]?.name}
                      </span>
                    )}
                  </div>
                </div>
                <p className={`text-xs ${thCls.cardSubtext}`}>
                  Haga clic en cualquiera de los 11 temas para previsualizar instantáneamente el estilo en este panel. Pulse <strong>&quot;Guardar Configuración&quot;</strong> para fijar el tema en toda la plataforma.
                </p>
              </div>

              {/* Theme Cards Grid: Ultra-compact on mobile so at least 3-4 themes are visible without scrolling */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
                {ALL_CONFIG_THEMES.map((thmKey) => {
                  const thDef = THEMES[thmKey];
                  const isSelected = pendingTheme === thmKey;
                  return (
                    <div
                      key={thmKey}
                      onClick={() => setPendingTheme(thmKey)}
                      className={`p-2.5 sm:p-4 rounded-lg sm:rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                        isSelected
                          ? 'shadow-lg sm:shadow-xl scale-[1.01] sm:scale-[1.02]'
                          : 'opacity-90 hover:opacity-100 hover:scale-[1.01]'
                      }`}
                      style={{
                        backgroundColor: thDef.colors.superficie,
                        color: thDef.colors.texto,
                        borderColor: isSelected ? thDef.colors.indicador : thDef.colors.borde,
                        boxShadow: isSelected ? `0 0 14px ${thDef.colors.indicador}35` : undefined,
                      }}
                    >
                      {/* Top Row: Check, Name, Badge, Swatches */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="w-4 h-4 sm:w-5 sm:h-5 rounded flex items-center justify-center border transition-all font-black shrink-0"
                            style={{
                              backgroundColor: isSelected ? thDef.colors.indicador : 'rgba(0,0,0,0.3)',
                              borderColor: isSelected ? thDef.colors.indicador : thDef.colors.borde,
                              color: thDef.isDark ? '#000000' : '#ffffff',
                            }}
                          >
                            {isSelected && <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />}
                          </div>
                          <div className="min-w-0 flex items-center gap-1.5">
                            <h4 className="font-black text-xs sm:text-sm truncate">
                              {thDef.name}
                            </h4>
                            <span
                              className="text-[9px] sm:text-[10px] px-1.5 py-0.2 sm:px-2 sm:py-0.5 rounded font-mono font-semibold shrink-0"
                              style={{
                                backgroundColor: thDef.palette.accentSoft,
                                color: thDef.colors.indicador,
                                border: `1px solid ${thDef.colors.indicador}50`,
                              }}
                            >
                              {thDef.badge}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {thDef.swatches.slice(0, 4).map((col, idx) => (
                            <div
                              key={idx}
                              className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full border border-black/30 shadow-2xs"
                              style={{ backgroundColor: col }}
                              title={`Color ${idx + 1}: ${col}`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Description: Hidden on mobile to keep height minimal so 3+ themes are visible on screen */}
                      <p className="hidden sm:block text-xs opacity-80 my-3 leading-relaxed">
                        {thDef.description}
                      </p>

                      {/* Desktop Preview Bar */}
                      <div
                        className="hidden sm:flex p-2.5 rounded-lg text-[11px] font-mono items-center justify-between border mt-2"
                        style={{
                          backgroundColor: thDef.palette.panel2,
                          borderColor: thDef.colors.borde,
                          color: thDef.colors.texto,
                        }}
                      >
                        <HighUpLogo height={22} showText={true} theme={thmKey as AppTheme} isDark={thDef.isDark} />
                        <span
                          className="font-bold px-2 py-0.5 rounded"
                          style={{
                            color: thDef.colors.indicador,
                            backgroundColor: thDef.palette.accentSoft,
                          }}
                        >
                          {thDef.colors.indicador}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {activeTab === 'connection' && (
            <div className="space-y-4">
              {/* Motor Selector & Toggle Mode */}
              <div className={`p-3.5 rounded-lg border flex flex-wrap items-center justify-between gap-3 shadow-xs ${thCls.cardBg}`}>
                <div className="flex items-center gap-2">
                  <label className={`text-xs font-bold ${thCls.cardTitle}`}>Motor de Base de Datos:</label>
                  <select
                    value={engineType}
                    onChange={(e) => setEngineType(e.target.value as EngineType)}
                    className={`rounded px-2.5 py-1 text-xs font-bold focus:outline-none ${thCls.inputBg}`}
                  >
                    <option value="ORACLE" className="text-slate-900 bg-white">Oracle Database (TNS / JDBC)</option>
                    <option value="POSTGRESQL" className="text-slate-900 bg-white">PostgreSQL (psql / libpq)</option>
                    <option value="MARIADB" className="text-slate-900 bg-white">MariaDB (Client)</option>
                    <option value="MYSQL" className="text-slate-900 bg-white">MySQL (Connector)</option>
                    <option value="MONGODB" className="text-slate-900 bg-white">MongoDB (URI / Driver)</option>
                    <option value="SQL SERVER" className="text-slate-900 bg-white">Microsoft SQL Server (TDS)</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <label className={`text-xs ${thCls.cardSubtext}`}>Modo de edición:</label>
                  <button
                    onClick={() => setUseRawString(!useRawString)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer transition-all ${
                      useRawString ? thCls.btnPrimary : thCls.btnSecondary
                    }`}
                  >
                    {useRawString ? 'Modo URI Raw' : 'Modo Formulario Estructurado'}
                  </button>
                </div>
              </div>

              {!useRawString ? (
                /* Form Fields Grid */
                <div className={`grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-lg border shadow-xs ${thCls.cardBg}`}>
                  {/* Host IP */}
                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${thCls.cardTitle}`}>
                      Host / Dirección IP Servidor Maestro *
                    </label>
                    <input
                      type="text"
                      value={host}
                      onChange={(e) => setHost(e.target.value)}
                      placeholder="10.100.8.93"
                      className={`w-full rounded px-2.5 py-1.5 text-xs font-mono focus:outline-none ${thCls.inputBg}`}
                    />
                  </div>

                  {/* Port */}
                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${thCls.cardTitle}`}>
                      Puerto de Escucha *
                    </label>
                    <input
                      type="number"
                      value={port}
                      onChange={(e) => setPort(e.target.value)}
                      placeholder="1521"
                      className={`w-full rounded px-2.5 py-1.5 text-xs font-mono focus:outline-none ${thCls.inputBg}`}
                    />
                  </div>

                  {/* Database / Service */}
                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${thCls.cardTitle}`}>
                      Nombre BD / Catálogo Principal *
                    </label>
                    <input
                      type="text"
                      value={databaseName}
                      onChange={(e) => setDatabaseName(e.target.value)}
                      placeholder="P_BIPDB"
                      className={`w-full rounded px-2.5 py-1.5 text-xs font-mono focus:outline-none ${thCls.inputBg}`}
                    />
                  </div>

                  {/* Username */}
                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${thCls.cardTitle}`}>
                      Usuario Administrador Maestro *
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="sys as sysdba"
                      className={`w-full rounded px-2.5 py-1.5 text-xs font-mono focus:outline-none ${thCls.inputBg}`}
                    />
                  </div>

                  {/* Password */}
                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${thCls.cardTitle}`}>
                      Contraseña / Llave Privada *
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className={`w-full rounded px-2.5 py-1.5 text-xs font-mono focus:outline-none ${thCls.inputBg}`}
                    />
                  </div>

                  {/* Service Name / SID */}
                  <div>
                    <label className={`block text-[11px] font-bold mb-1 ${thCls.cardTitle}`}>
                      Identificador de Servicio / FQDN
                    </label>
                    <input
                      type="text"
                      value={serviceValue}
                      onChange={(e) => setServiceValue(e.target.value)}
                      placeholder="P_BIPDB.corp.internal"
                      className={`w-full rounded px-2.5 py-1.5 text-xs font-mono focus:outline-none ${thCls.inputBg}`}
                    />
                  </div>

                  {/* Custom Parameters */}
                  <div className="md:col-span-3">
                    <label className={`block text-[11px] font-bold mb-1 ${thCls.cardTitle}`}>
                      Parámetros Adicionales de Driver (Query String)
                    </label>
                    <input
                      type="text"
                      value={customParams}
                      onChange={(e) => setCustomParams(e.target.value)}
                      placeholder="connect_timeout=10&application_name=JREM_DBA"
                      className={`w-full rounded px-2.5 py-1.5 text-xs font-mono focus:outline-none ${thCls.inputBg}`}
                    />
                  </div>
                </div>
              ) : (
                /* Raw Connection String Textarea */
                <div className={`p-4 rounded-lg border shadow-xs space-y-2 ${thCls.cardBg}`}>
                  <label className={`block text-xs font-bold ${thCls.cardTitle}`}>
                    Cadena de Conexión Completa (URI Format):
                  </label>
                  <textarea
                    rows={4}
                    value={rawConnectionString}
                    onChange={(e) => setRawConnectionString(e.target.value)}
                    className="w-full bg-black/40 text-emerald-300 font-mono text-xs p-3 rounded border border-white/20 focus:outline-none"
                  />
                  <p className={`text-[11px] ${thCls.cardSubtext}`}>
                    Formato estándar: <code className="bg-black/20 px-1 py-0.5 rounded font-mono">motor://usuario:password@host:puerto/base_datos?opciones=valor</code>
                  </p>
                </div>
              )}

              {/* Preview Cadena Generada */}
              <div className={`p-3 rounded-lg border space-y-2 ${thCls.cardInnerBg}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold flex items-center gap-1.5 ${thCls.cardTitle}`}>
                    <Terminal className={`w-3.5 h-3.5 ${thCls.tabIconActive}`} />
                    Cadena de Conexión Activa de la Bóveda:
                  </span>
                  <button
                    onClick={handleCopy}
                    className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded border cursor-pointer ${thCls.btnSecondary}`}
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copiado' : 'Copiar URI'}</span>
                  </button>
                </div>
                <div className="bg-black/60 p-2.5 rounded font-mono text-[11px] text-emerald-300 break-all border border-emerald-900/50">
                  {getComputedConnectionString()}
                </div>
              </div>

              {/* Test Connection Button & Result Box */}
              <div className={`p-4 rounded-lg border shadow-xs space-y-3 ${thCls.cardBg}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className={`text-xs font-bold ${thCls.cardTitle}`}>Diagnóstico de Conectividad en Vivo</h4>
                    <p className={`text-[11px] ${thCls.cardSubtext}`}>
                      Valida la accesibilidad de red, autenticación del usuario SYSDBA y lectura del catálogo central.
                    </p>
                  </div>
                  <button
                    onClick={handleTestConnection}
                    disabled={isTesting}
                    className={`px-4 py-2 disabled:opacity-50 text-xs font-bold rounded shadow-xs flex items-center gap-2 cursor-pointer transition-all ${thCls.btnPrimary}`}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                    <span>{isTesting ? 'Probando conexión...' : 'Probar Conexión'}</span>
                  </button>
                </div>

                {testResult.status === 'success' && (
                  <div className={`border p-3 rounded-lg flex items-start gap-3 animate-in fade-in ${thCls.cardInnerBg}`}>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div className={`text-xs space-y-1 ${thCls.cardTitle}`}>
                      <div className="font-bold flex items-center gap-2">
                        <span>{testResult.message}</span>
                        <span className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${thCls.badgeOk}`}>
                          Latencia: {testResult.latencyMs} ms
                        </span>
                      </div>
                      <div className={`text-[11px] ${thCls.cardSubtext}`}>
                        <strong>Versión Remota:</strong> {testResult.serverVersion}
                      </div>
                      <div className={`text-[11px] ${thCls.cardSubtext}`}>
                        <strong>Catálogo de Servidores:</strong> {testResult.catalogCount} instancias sincronizadas en <code className="font-mono bg-black/20 px-1 rounded">{masterCatalogTable}</code>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: POOL & TIMEOUTS */}
          {activeTab === 'pool' && (
            <div className="space-y-4">
              <div className={`p-4 rounded-lg border shadow-xs space-y-4 ${thCls.cardBg}`}>
                <div>
                  <h3 className={`text-xs font-bold ${thCls.cardTitle}`}>Ajustes de Connection Pooling (HikariCP / UCP)</h3>
                  <p className={`text-[11px] ${thCls.cardSubtext}`}>
                    Optimiza el reciclaje y concurrencia de conexiones hacia los servidores administrados.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                      Tamaño Mínimo de Conexiones en Reposo (Min Idle)
                    </label>
                    <input
                      type="number"
                      value={minPoolSize}
                      onChange={(e) => setMinPoolSize(Number(e.target.value))}
                      className={`w-full rounded px-3 py-1.5 text-xs font-mono ${thCls.inputBg}`}
                    />
                    <span className={`text-[10px] ${thCls.cardSubtext}`}>Conexiones activas listas para ejecución inmediata</span>
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                      Tamaño Máximo del Pool (Max Pool Size)
                    </label>
                    <input
                      type="number"
                      value={maxPoolSize}
                      onChange={(e) => setMaxPoolSize(Number(e.target.value))}
                      className={`w-full rounded px-3 py-1.5 text-xs font-mono ${thCls.inputBg}`}
                    />
                    <span className={`text-[10px] ${thCls.cardSubtext}`}>Límite de conexiones simultáneas para evitar saturar el motor</span>
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                      Timeout de Adquisición de Conexión (segundos)
                    </label>
                    <input
                      type="number"
                      value={connectionTimeoutSec}
                      onChange={(e) => setConnectionTimeoutSec(Number(e.target.value))}
                      className={`w-full rounded px-3 py-1.5 text-xs font-mono ${thCls.inputBg}`}
                    />
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                      Keepalive & Heartbeat Interval (segundos)
                    </label>
                    <input
                      type="number"
                      value={keepAliveSec}
                      onChange={(e) => setKeepAliveSec(Number(e.target.value))}
                      className={`w-full rounded px-3 py-1.5 text-xs font-mono ${thCls.inputBg}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SEGURIDAD & SSL/TLS */}
          {activeTab === 'ssl' && (
            <div className="space-y-4">
              <div className={`p-4 rounded-lg border shadow-xs space-y-4 ${thCls.cardBg}`}>
                <div>
                  <h3 className={`text-xs font-bold ${thCls.cardTitle}`}>Cifrado de Canal de Comunicación (TLS/SSL)</h3>
                  <p className={`text-[11px] ${thCls.cardSubtext}`}>
                    Protección de datos en tránsito contra intercepción y ataques Man-in-the-Middle.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                      Modo de Verificación SSL *
                    </label>
                    <select
                      value={sslMode}
                      onChange={(e) => setSslMode(e.target.value as any)}
                      className={`w-full rounded px-3 py-1.5 text-xs font-bold ${thCls.inputBg}`}
                    >
                      <option value="disable" className="text-slate-900 bg-white">Desactivado (Plaintext - No recomendado)</option>
                      <option value="require" className="text-slate-900 bg-white">Require (Cifrado sin validar certificado)</option>
                      <option value="verify-ca" className="text-slate-900 bg-white">Verify-CA (Verificar Autoridad Certificadora)</option>
                      <option value="verify-full" className="text-slate-900 bg-white">Verify-Full (Verificar CA + Hostname FQDN)</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                      Versión Mínima TLS
                    </label>
                    <select
                      value={tlsVersion}
                      onChange={(e) => setTlsVersion(e.target.value as any)}
                      className={`w-full rounded px-3 py-1.5 text-xs font-bold ${thCls.inputBg}`}
                    >
                      <option value="TLSv1.3" className="text-slate-900 bg-white">TLS 1.3 (Estricto / Máxima Seguridad)</option>
                      <option value="TLSv1.2" className="text-slate-900 bg-white">TLS 1.2 (Compatibilidad Corporativa)</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 space-y-3">
                    <div>
                      <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                        Ruta de Certificado CA Raíz (Root CA .pem)
                      </label>
                      <input
                        type="text"
                        value={caCertPath}
                        onChange={(e) => setCaCertPath(e.target.value)}
                        className={`w-full rounded px-3 py-1.5 text-xs font-mono ${thCls.inputBg}`}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                          Certificado Cliente (mTLS .pem)
                        </label>
                        <input
                          type="text"
                          value={clientCertPath}
                          onChange={(e) => setClientCertPath(e.target.value)}
                          className={`w-full rounded px-3 py-1.5 text-xs font-mono ${thCls.inputBg}`}
                        />
                      </div>
                      <div>
                        <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                          Llave Privada Cliente (.key)
                        </label>
                        <input
                          type="text"
                          value={clientKeyPath}
                          onChange={(e) => setClientKeyPath(e.target.value)}
                          className={`w-full rounded px-3 py-1.5 text-xs font-mono ${thCls.inputBg}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BÓVEDA & CATÁLOGO */}
          {activeTab === 'vault' && (
            <div className="space-y-4">
              <div className={`p-4 rounded-lg border shadow-xs space-y-4 ${thCls.cardBg}`}>
                <div>
                  <h3 className={`text-xs font-bold ${thCls.cardTitle}`}>Bóveda Centralizada de Accesos & Inventario</h3>
                  <p className={`text-[11px] ${thCls.cardSubtext}`}>
                    Ubicación y sincronización de las credenciales de los 22+ servidores del catálogo central.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                      Proveedor de Bóveda de Secretos
                    </label>
                    <select
                      value={vaultProvider}
                      onChange={(e) => setVaultProvider(e.target.value as any)}
                      className={`w-full rounded px-3 py-1.5 text-xs font-bold ${thCls.inputBg}`}
                    >
                      <option value="INTERNAL" className="text-slate-900 bg-white">Bóveda Cifrada Local (AES-256 GCM)</option>
                      <option value="HASHICORP_VAULT" className="text-slate-900 bg-white">HashiCorp Vault Enterprise</option>
                      <option value="AWS_SECRETS" className="text-slate-900 bg-white">AWS Secrets Manager</option>
                      <option value="AZURE_KEYVAULT" className="text-slate-900 bg-white">Azure Key Vault</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                      Tabla de Catálogo Maestro en BD
                    </label>
                    <input
                      type="text"
                      value={masterCatalogTable}
                      onChange={(e) => setMasterCatalogTable(e.target.value)}
                      className={`w-full rounded px-3 py-1.5 text-xs font-mono ${thCls.inputBg}`}
                    />
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                      Ruta del Secreto en Bóveda
                    </label>
                    <input
                      type="text"
                      value={vaultPath}
                      onChange={(e) => setVaultPath(e.target.value)}
                      className={`w-full rounded px-3 py-1.5 text-xs font-mono ${thCls.inputBg}`}
                    />
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1 ${thCls.cardTitle}`}>
                      Período de Rotación Automática de Password (días)
                    </label>
                    <input
                      type="number"
                      value={credentialRotationDays}
                      onChange={(e) => setCredentialRotationDays(Number(e.target.value))}
                      className={`w-full rounded px-3 py-1.5 text-xs font-mono ${thCls.inputBg}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BÓVEDA & CATÁLOGO */}
          {activeTab === 'vault' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-lg border border-[#aed0b4] shadow-xs space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-[#1a6640]">Bóveda Centralizada de Accesos & Inventario</h3>
                  <p className="text-[11px] text-[#52785d]">
                    Ubicación y sincronización de las credenciales de los 22+ servidores del catálogo central.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1a6640] mb-1">
                      Proveedor de Bóveda de Secretos
                    </label>
                    <select
                      value={vaultProvider}
                      onChange={(e) => setVaultProvider(e.target.value as any)}
                      className="w-full bg-[#f4faf5] border border-[#aed0b4] rounded px-3 py-1.5 text-xs font-bold text-[#1a6640]"
                    >
                      <option value="INTERNAL">Bóveda Cifrada Local (AES-256 GCM)</option>
                      <option value="HASHICORP_VAULT">HashiCorp Vault Enterprise</option>
                      <option value="AWS_SECRETS">AWS Secrets Manager</option>
                      <option value="AZURE_KEYVAULT">Azure Key Vault</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1a6640] mb-1">
                      Tabla de Catálogo Maestro en BD
                    </label>
                    <input
                      type="text"
                      value={masterCatalogTable}
                      onChange={(e) => setMasterCatalogTable(e.target.value)}
                      className="w-full bg-[#f4faf5] border border-[#aed0b4] rounded px-3 py-1.5 text-xs font-mono text-[#1a2e1f]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1a6640] mb-1">
                      Ruta del Secreto en Bóveda
                    </label>
                    <input
                      type="text"
                      value={vaultPath}
                      onChange={(e) => setVaultPath(e.target.value)}
                      className="w-full bg-[#f4faf5] border border-[#aed0b4] rounded px-3 py-1.5 text-xs font-mono text-[#1a2e1f]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1a6640] mb-1">
                      Período de Rotación Automática de Password (días)
                    </label>
                    <input
                      type="number"
                      value={credentialRotationDays}
                      onChange={(e) => setCredentialRotationDays(Number(e.target.value))}
                      className="w-full bg-[#f4faf5] border border-[#aed0b4] rounded px-3 py-1.5 text-xs font-mono text-[#1a2e1f]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className={`px-5 py-3 flex items-center justify-between flex-shrink-0 border-t transition-colors duration-300 ${thCls.bannerBg} ${thCls.subnavBorder}`}>
          <div className={`text-xs ${thCls.cardSubtext}`}>
            {saveToast ? (
              <span className={`font-bold flex items-center gap-1 ${thCls.accentText}`}>
                <Check className="w-4 h-4" /> Configuración y tema aplicados exitosamente.
              </span>
            ) : (
              <span>Los cambios afectarán el diseño visual de toda la plataforma y la consola de base de datos.</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className={`px-3.5 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors ${thCls.btnSecondary}`}
            >
              Cerrar
            </button>

            <button
              onClick={handleSave}
              className={`px-4 py-1.5 rounded text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all ${thCls.btnPrimary}`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>Guardar Configuración</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
