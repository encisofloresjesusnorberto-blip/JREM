import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Terminal,
  ShieldCheck,
  Server,
  Database,
  Cpu,
  HardDrive,
  Copy,
  Check,
  HelpCircle,
  BookOpen,
  Play,
  RotateCcw,
  Zap,
  Activity,
  Layers,
  ChevronRight,
  FileText,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { Host, EngineType } from '../types';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { EngineLogo } from './EngineLogos';

interface DatabaseUpgradeRunbookViewProps {
  host: Host;
  currentTheme: AppTheme;
  onBack: () => void;
  onOpenWorkspace?: (host: Host) => void;
}

export const DatabaseUpgradeRunbookView: React.FC<DatabaseUpgradeRunbookViewProps> = ({
  host,
  currentTheme,
  onBack,
  onOpenWorkspace,
}) => {
  const t = getThemeClasses(currentTheme);
  const [currentStage, setCurrentStage] = useState<number>(0);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  // Luminosity glow classes adapted to the 6 themes (glow ONLY when active/selected or on hover/click)
  const getGlow = (isAccent: boolean = false) => {
    switch (currentTheme) {
      case 'verde':
        return isAccent
          ? 'shadow-xs border-[#065f46] bg-[#065f46] text-white'
          : 'hover:shadow-xs hover:border-[#065f46] hover:bg-[#dcfce7]';
      case 'azul':
        return isAccent
          ? 'shadow-[0_0_18px_rgba(56,189,248,0.75)] border-[#38bdf8]'
          : 'hover:shadow-[0_0_14px_rgba(56,189,248,0.5)] hover:border-[#38bdf8]/60 active:shadow-[0_0_16px_rgba(56,189,248,0.75)]';
      case 'obscuro':
        return isAccent
          ? 'shadow-[0_0_20px_rgba(52,211,153,0.85)] border-[#34d399]'
          : 'hover:shadow-[0_0_16px_rgba(52,211,153,0.5)] hover:border-[#34d399]/70 active:shadow-[0_0_18px_rgba(52,211,153,0.8)]';
      case 'grafito':
        return isAccent
          ? 'shadow-[0_0_18px_rgba(232,148,12,0.75)] border-[#e8940c]'
          : 'hover:shadow-[0_0_14px_rgba(232,148,12,0.5)] hover:border-[#e8940c] active:shadow-[0_0_16px_rgba(232,148,12,0.75)]';
      case 'arena':
        return isAccent
          ? 'shadow-[0_0_16px_rgba(232,148,12,0.6)] border-[#e8940c]'
          : 'hover:shadow-[0_0_12px_rgba(232,148,12,0.4)] hover:border-[#e8940c] active:shadow-[0_0_14px_rgba(232,148,12,0.6)]';
      case 'fuego':
        return isAccent
          ? 'shadow-[0_0_16px_rgba(250,204,21,0.45)] border-[#facc15] bg-[#facc15] text-[#16181d]'
          : 'hover:shadow-[0_0_12px_rgba(250,204,21,0.3)] hover:border-[#facc15] active:border-[#c2410c]';
      case 'claro':
      default:
        return isAccent
          ? 'shadow-xs border-slate-900 bg-slate-900 text-white'
          : 'hover:shadow-xs hover:border-slate-400';
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const stages = [
    { num: 0, title: 'Mapa General', subtitle: 'Visión ejecutiva del recorrido', icon: '▣' },
    { num: 1, title: 'Origen · 12c', subtitle: 'Inventario y línea base', icon: '▣' },
    { num: 2, title: 'Pre-migración', subtitle: 'Checks, QA y cifras de control', icon: '⌕' },
    { num: 3, title: 'Oracle 19c', subtitle: 'Instalación y configuración', icon: '⚙' },
    { num: 4, title: 'Decisión', subtitle: 'Elegir método de migración', icon: '◇' },
    { num: 5, title: 'Ejecución', subtitle: 'Ventana, datos y monitoreo', icon: '⇢' },
    { num: 6, title: 'Post-migración', subtitle: 'Validación técnica y funcional', icon: '✓' },
    { num: 7, title: 'Producción', subtitle: 'Cutover, operación y cierre', icon: '🚀' },
  ];

  const modalContents: Record<string, { title: string; content: string }> = {
    about: {
      title: 'Cómo usar el Runbook',
      content:
        'Utilice el menú horizontal de fases o pulse los bloques del flujo. Cada fase contiene las actividades, comandos, criterios de salida y entregables técnicos. Los botones Anterior/Siguiente guían el procedimiento completo hasta la aceptación formal en producción.',
    },
    refs: {
      title: 'Referencias Técnicas Oracle',
      content:
        'Basado en la Guía Oficial de Oracle Database Upgrade 19c: AutoUpgrade (analyze, fixups, deploy), preupgrade checks, DBUA, Data Pump (EXPDP/IMPDP), RMAN y validaciones post-upgrade de diccionario y objetos.',
    },
    autoupgrade: {
      title: 'AutoUpgrade Utility',
      content:
        'Ruta oficial recomendada para actualización automatizada de la misma base. Ejecutar primero en modo analyze (no intrusivo), revisar reportes HTML/XML, ejecutar fixups automáticos y finalmente ejecutar deploy durante la ventana aprobada.',
    },
    dbua: {
      title: 'DBUA (Database Upgrade Assistant)',
      content:
        'Asistente gráfico interactivo para actualizar bases existentes. Verifica prerrequisitos, espacio en tablespaces del sistema, backups y aplica parches del catálogo.',
    },
    datapump: {
      title: 'Data Pump (EXPDP / IMPDP)',
      content:
        'Migración lógica de esquemas, metadatos y objetos. Permite transformar estructuras, omitir tablespaces obsoletos y migrar entre diferentes arquitecturas con paralelismo configurable.',
    },
    rman: {
      title: 'RMAN (Recovery Manager)',
      content:
        'Método de respaldo y restauración física de bloques. Recomendado para bases de gran volumen donde se requiere alta velocidad de transferencia y fidelidad exacta.',
    },
    tts: {
      title: 'Transportable Tablespaces (TTS)',
      content:
        'Acelera la migración moviendo los archivos de datos (datafiles) directamente entre instancias, transfiriendo únicamente los metadatos del diccionario por Data Pump.',
    },
    criteria: {
      title: 'Criterios de Decisión',
      content:
        'Evaluar: 1) Tiempo máximo de downtime permitido (RTO), 2) Tamaño total de datos, 3) Diferencia de versión entre origen y destino, 4) Conservación de DBID vs creación de nuevo SID, y 5) Procedimiento de rollback inmediato.',
    },
  };

  return (
    <div className={`flex-1 flex flex-col ${t.pageBg} ${t.pageText} min-h-0 overflow-y-auto font-sans select-none scrollbar-thin`}>
      {/* 1. Header Bar: Database Context & Action Controls */}
      <div className={`${t.cardBg} border-b ${t.tableBorder} px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 flex-shrink-0 shadow-xs`}>
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${t.btnSecondary}`}
            title="Volver a la Matriz de Upgrades & Parches"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a Parches</span>
          </button>

          <div className="h-4 w-px bg-slate-700/30" />

          {/* Database Identity Chip with Glow */}
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-md ${t.cardInnerBg} border ${t.tableBorder}`}>
              <EngineLogo engine={host.motor} size="sm" showText={false} className="h-5 w-auto" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-black tracking-tight font-mono ${t.pageText}`}>{host.db}</span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${t.badgeOk}`}>
                  {host.ambiente}
                </span>
                <span className="text-[11px] font-mono text-emerald-400 font-bold">
                  {host.version} → 19c RU 19.22
                </span>
              </div>
              <div className={`text-[11px] ${t.cardSubtext} font-mono flex items-center gap-2`}>
                <span>Host: <strong>{host.hostname}</strong> ({host.ip}:{host.puerto})</span>
                <span>•</span>
                <span>RAC: <strong>{host.rac || 'Standalone'}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Actions: Help & Doc Modals */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveModal('about')}
            className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-all cursor-pointer ${t.btnSecondary} flex items-center gap-1`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Cómo usar</span>
          </button>
          <button
            onClick={() => setActiveModal('refs')}
            className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-all cursor-pointer ${t.btnSecondary} flex items-center gap-1`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Referencias</span>
          </button>
        </div>
      </div>

      {/* 2. Hero Flow Bar: Interactive 7-Step Pipeline Diagram */}
      <div className={`${t.cardInnerBg} border-b ${t.tableBorder} px-4 py-3 flex-shrink-0`}>
        <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 scrollbar-none">
          {stages.slice(1).map((s, idx) => {
            const isActive = currentStage === s.num;
            const isCompleted = currentStage > s.num;

            return (
              <React.Fragment key={s.num}>
                <button
                  onClick={() => setCurrentStage(s.num)}
                  className={`flex-1 min-w-[125px] p-2 rounded-lg border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                    isActive
                      ? `${t.cardBg} ${getGlow(true)} font-bold`
                      : isCompleted
                      ? `${t.cardBg} border-emerald-500/40 text-emerald-400 opacity-90`
                      : `${t.cardBg} ${t.tableBorder} opacity-60 hover:opacity-100 ${getGlow(false)}`
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-mono font-black flex-shrink-0 ${
                      isActive
                        ? t.btnPrimary
                        : isCompleted
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : `${t.cardInnerBg} ${t.cardSubtext}`
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : s.num}
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold block truncate">{s.title}</span>
                    <span className={`text-[10px] ${t.cardSubtext} block truncate`}>{s.subtitle}</span>
                  </div>
                </button>

                {idx < 6 && (
                  <span className="text-xs opacity-40 px-0.5 flex-shrink-0">→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Progress Line */}
        <div className="mt-2 w-full bg-slate-700/20 h-1.5 rounded-full overflow-hidden">
          <div
            className="h-full transition-all duration-300 rounded-full"
            style={{
              width: `${((currentStage + 1) / 8) * 100}%`,
              backgroundColor: t.colors.indicador,
              boxShadow: `0 0 8px ${t.colors.indicador}`,
            }}
          />
        </div>
      </div>

      {/* 3. Main Stage Content Area */}
      <div className="p-4 flex-1 space-y-4 max-w-7xl w-full mx-auto">
        {/* STAGE 0: MAPA GENERAL */}
        {currentStage === 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b ${t.tableBorder} pb-2">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono ${t.btnPrimary}`}>0</span>
                  <span>Mapa General del Plan de Migración</span>
                </h2>
                <p className={`text-xs ${t.cardSubtext} mt-0.5`}>
                  Visión ejecutiva del recorrido integral para la base <strong>{host.db}</strong> hacia Oracle 19c.
                </p>
              </div>
              <button
                onClick={() => setCurrentStage(1)}
                className={`h-8 px-3.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnPrimary} flex items-center gap-1.5 ${getGlow(false)}`}
              >
                <span>Iniciar Recorrido</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} ${getGlow(false)} space-y-2`}>
                <div className="flex items-center gap-2 text-xs font-bold font-mono" style={{ color: t.colors.indicador }}>
                  <span className="w-5 h-5 rounded bg-emerald-500/20 flex items-center justify-center">1</span>
                  <span>Origen y Alcance</span>
                </div>
                <p className={`text-xs ${t.cardSubtext} leading-relaxed`}>
                  Oracle {host.version} sobre {host.so}, con inventario de arquitectura RAC ({host.rac || 'Standalone'}), esquemas, tablas críticas y dependencias de red.
                </p>
              </div>

              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} ${getGlow(false)} space-y-2`}>
                <div className="flex items-center gap-2 text-xs font-bold font-mono" style={{ color: t.colors.indicador }}>
                  <span className="w-5 h-5 rounded bg-emerald-500/20 flex items-center justify-center">2</span>
                  <span>Destino y Preparación</span>
                </div>
                <p className={`text-xs ${t.cardSubtext} leading-relaxed`}>
                  Oracle 19c Enterprise con Release Update 19.22 aplicado, ORACLE_HOME independiente, listener y parámetros de kernel validados.
                </p>
              </div>

              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} ${getGlow(false)} space-y-2`}>
                <div className="flex items-center gap-2 text-xs font-bold font-mono" style={{ color: t.colors.indicador }}>
                  <span className="w-5 h-5 rounded bg-emerald-500/20 flex items-center justify-center">3</span>
                  <span>Ruta de Migración & Upgrade</span>
                </div>
                <p className={`text-xs ${t.cardSubtext} leading-relaxed`}>
                  Evaluación técnica entre AutoUpgrade (in-place) vs Data Pump / RMAN (out-of-place) para minimizar ventana de inactividad operativa.
                </p>
              </div>

              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} ${getGlow(false)} space-y-2`}>
                <div className="flex items-center gap-2 text-xs font-bold font-mono" style={{ color: t.colors.indicador }}>
                  <span className="w-5 h-5 rounded bg-emerald-500/20 flex items-center justify-center">4</span>
                  <span>Aceptación y Operación</span>
                </div>
                <p className={`text-xs ${t.cardSubtext} leading-relaxed`}>
                  Validación de integridad de datos, rendimiento contra línea base AWR, respaldo RMAN completo y plan de rollback garantizado.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 1: ORIGEN 12c */}
        {currentStage === 1 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b ${t.tableBorder} pb-2">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono ${t.btnPrimary}`}>1</span>
                  <span>Origen · Inventario & Línea Base</span>
                </h2>
                <p className={`text-xs ${t.cardSubtext} mt-0.5`}>Identificar exactamente el estado actual de {host.db}.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentStage(0)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnSecondary}`}
                >
                  ← Mapa
                </button>
                <button
                  onClick={() => setCurrentStage(2)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnPrimary} flex items-center gap-1 ${getGlow(false)}`}
                >
                  <span>Pre-migración →</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-3`}>
                <h3 className="text-xs font-bold font-mono uppercase flex items-center gap-2" style={{ color: t.colors.indicador }}>
                  <Server className="w-4 h-4" />
                  <span>Inventario Técnico</span>
                </h3>
                <ul className="text-xs space-y-1.5 font-mono list-disc pl-4 text-slate-300">
                  <li>Versión: <strong className="text-white">{host.version}</strong> (Enterprise RAC)</li>
                  <li>DBID: <strong className="text-white">3948192841</strong> • Archivelog: <strong>ENABLED</strong></li>
                  <li>Servidor: <strong className="text-white">{host.hostname}</strong> ({host.ip})</li>
                  <li>Filesystem / ASM: Diskgroups <strong>+DATA</strong> y <strong>+RECO</strong></li>
                  <li>Schemas clave: ERP, CRM, REPORTING, AUDIT</li>
                </ul>
              </div>

              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-3`}>
                <h3 className="text-xs font-bold font-mono uppercase flex items-center gap-2" style={{ color: t.colors.indicador }}>
                  <Activity className="w-4 h-4" />
                  <span>Línea Base (Baseline)</span>
                </h3>
                <ul className="text-xs space-y-1.5 font-mono list-disc pl-4 text-slate-300">
                  <li>Tamaño en disco: <strong className="text-white">1.42 TB</strong> (Crecimiento: 8 GB/día)</li>
                  <li>Throughput promedio: <strong className="text-white">194 MB/s</strong></li>
                  <li>Latencia SQL P95: <strong className="text-white">1.42 ms</strong> en consultas críticas</li>
                  <li>Objetos inválidos actuales: <strong className="text-emerald-400">0</strong> en SYS/SYSTEM</li>
                </ul>
              </div>
            </div>

            {/* SQL Verification snippet */}
            <div className={`${t.cardInnerBg} p-3 rounded-lg border ${t.tableBorder} space-y-2 font-mono text-xs`}>
              <div className="flex items-center justify-between text-[11px] opacity-75">
                <span>SQL de Extracción de Metadatos</span>
                <button
                  onClick={() => handleCopy("select name, open_mode, log_mode from v$database;\nselect owner, count(*) from dba_objects group by owner;", 'sql1')}
                  className="flex items-center gap-1 hover:text-white"
                >
                  {copiedCmd === 'sql1' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCmd === 'sql1' ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
              <pre className="bg-black/40 p-2.5 rounded text-emerald-300 overflow-x-auto text-[11px]">
{`select name, open_mode, log_mode from v$database;
select owner, count(*) from dba_objects group by owner;`}
              </pre>
            </div>
          </div>
        )}

        {/* STAGE 2: PRE-MIGRACIÓN */}
        {currentStage === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b ${t.tableBorder} pb-2">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono ${t.btnPrimary}`}>2</span>
                  <span>Pre-Migración · Checks & Ensayo QA</span>
                </h2>
                <p className={`text-xs ${t.cardSubtext} mt-0.5`}>Evaluar riesgos y compatibilidad antes de tocar datos de {host.db}.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentStage(1)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnSecondary}`}
                >
                  ← Anterior
                </button>
                <button
                  onClick={() => setCurrentStage(3)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnPrimary} flex items-center gap-1 ${getGlow(false)}`}
                >
                  <span>Preparar Destino →</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-3`}>
                <h3 className="text-xs font-bold font-mono uppercase flex items-center gap-2" style={{ color: t.colors.indicador }}>
                  <Terminal className="w-4 h-4" />
                  <span>Oracle Pre-Upgrade Checks</span>
                </h3>
                <p className={`text-xs ${t.cardSubtext}`}>
                  Ejecutar AutoUpgrade en modo analyze (solo lectura) para detectar parámetros obsoletos y tablas que requieren fixups.
                </p>
                <div className="bg-black/40 p-2.5 rounded font-mono text-[11px] text-emerald-300 flex items-center justify-between">
                  <code>java -jar autoupgrade.jar -config config.txt -mode analyze</code>
                  <button
                    onClick={() => handleCopy("java -jar autoupgrade.jar -config config.txt -mode analyze", 'cmd-analyze')}
                    className="hover:text-white"
                  >
                    {copiedCmd === 'cmd-analyze' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-3`}>
                <h3 className="text-xs font-bold font-mono uppercase flex items-center gap-2" style={{ color: t.colors.indicador }}>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Criterios de Salida (Gatekeeper)</span>
                </h3>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex items-center gap-2 p-1.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>RTO máximo: 45 minutos (Rolling RAC)</span>
                  </div>
                  <div className="flex items-center gap-2 p-1.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>RPO objetivo: 0 transacciones perdidas</span>
                  </div>
                  <div className="flex items-center gap-2 p-1.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Snapshot de almacenamiento SAN verificado</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 3: DESTINO ORACLE 19c */}
        {currentStage === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b ${t.tableBorder} pb-2">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono ${t.btnPrimary}`}>3</span>
                  <span>Oracle 19c · Instalación & Configuración</span>
                </h2>
                <p className={`text-xs ${t.cardSubtext} mt-0.5`}>Preparación del ORACLE_HOME 19c y parches RU.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentStage(2)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnSecondary}`}
                >
                  ← Anterior
                </button>
                <button
                  onClick={() => setCurrentStage(4)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnPrimary} flex items-center gap-1 ${getGlow(false)}`}
                >
                  <span>Elegir Método →</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-3`}>
                <h3 className="text-xs font-bold font-mono uppercase text-emerald-400">Servidor Destino / Mismo Servidor</h3>
                <ul className="text-xs space-y-1.5 font-mono list-disc pl-4 text-slate-300">
                  <li>ORACLE_HOME: <code>/u01/app/oracle/product/19.0.0/dbhome_1</code></li>
                  <li>Release Update: <strong>19.22.0.0.240116 (RU-36104443)</strong></li>
                  <li>Java: Versión 1.8.0_391 disponible en JDK home</li>
                  <li>Listener: Puerto 1521 con registro dinámico TNS</li>
                </ul>
              </div>

              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-3`}>
                <h3 className="text-xs font-bold font-mono uppercase text-emerald-400">Verificación OPatch</h3>
                <div className="bg-black/40 p-2.5 rounded font-mono text-[11px] text-emerald-300 flex items-center justify-between">
                  <code>$ORACLE_HOME/OPatch/opatch lsinventory</code>
                  <button
                    onClick={() => handleCopy("$ORACLE_HOME/OPatch/opatch lsinventory", 'cmd-opatch')}
                    className="hover:text-white"
                  >
                    {copiedCmd === 'cmd-opatch' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
                <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>OPatch status: SUCCESS (0 conflictos detectados)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 4: ÁRBOL DE DECISIÓN TÉCNICO */}
        {currentStage === 4 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b ${t.tableBorder} pb-2">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono ${t.btnPrimary}`}>4</span>
                  <span>Árbol de Decisión Técnico · Método de Migración</span>
                </h2>
                <p className={`text-xs ${t.cardSubtext} mt-0.5`}>Seleccione la ruta; pulse en cada opción para ver su justificación técnica.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentStage(3)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnSecondary}`}
                >
                  ← Anterior
                </button>
                <button
                  onClick={() => setCurrentStage(5)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnPrimary} flex items-center gap-1 ${getGlow(false)}`}
                >
                  <span>Ejecutar Migración →</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => setActiveModal('autoupgrade')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${t.cardBg} ${getGlow(false)}`}
              >
                <div className="text-emerald-400 font-mono text-sm font-bold flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  <span>AutoUpgrade (Recomendado)</span>
                </div>
                <p className={`text-xs ${t.cardSubtext} mt-1.5 leading-relaxed`}>
                  Upgrade automatizado con analyze, fixups y deploy. Ideal para conservar el mismo DBID en la misma infraestructura.
                </p>
              </button>

              <button
                onClick={() => setActiveModal('datapump')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${t.cardBg} ${getGlow(false)}`}
              >
                <div className="text-cyan-400 font-mono text-sm font-bold flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  <span>EXPDP / IMPDP (Data Pump)</span>
                </div>
                <p className={`text-xs ${t.cardSubtext} mt-1.5 leading-relaxed`}>
                  Migración lógica de esquemas, objetos y datos con paralelismo para depurar data o cambiar de servidor.
                </p>
              </button>

              <button
                onClick={() => setActiveModal('rman')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${t.cardBg} ${getGlow(false)}`}
              >
                <div className="text-amber-400 font-mono text-sm font-bold flex items-center gap-2">
                  <HardDrive className="w-4 h-4" />
                  <span>RMAN Backup / Restore</span>
                </div>
                <p className={`text-xs ${t.cardSubtext} mt-1.5 leading-relaxed`}>
                  Restauración física de bloques a alta velocidad. Recomendado para bases de gran escala (VLDB).
                </p>
              </button>

              <button
                onClick={() => setActiveModal('tts')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${t.cardBg} ${getGlow(false)}`}
              >
                <div className="text-purple-400 font-mono text-sm font-bold flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  <span>Transportable Tablespaces</span>
                </div>
                <p className={`text-xs ${t.cardSubtext} mt-1.5 leading-relaxed`}>
                  Transporta datafiles reduciendo el tiempo de migración al mínimo; solo exporta metadatos.
                </p>
              </button>

              <button
                onClick={() => setActiveModal('dbua')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${t.cardBg} ${getGlow(false)}`}
              >
                <div className="text-sky-400 font-mono text-sm font-bold flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  <span>DBUA Asistido</span>
                </div>
                <p className={`text-xs ${t.cardSubtext} mt-1.5 leading-relaxed`}>
                  Asistente gráfico tradicional para upgrades in-place con validación interactiva paso a paso.
                </p>
              </button>

              <button
                onClick={() => setActiveModal('criteria')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${t.cardBg} ${getGlow(false)}`}
              >
                <div className="text-rose-400 font-mono text-sm font-bold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Matriz de Criterios</span>
                </div>
                <p className={`text-xs ${t.cardSubtext} mt-1.5 leading-relaxed`}>
                  Comparativa de RTO, RPO, tamaño de dump, red y capacidad de reversibilidad inmediata.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* STAGE 5: EJECUCIÓN & VENTANA */}
        {currentStage === 5 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b ${t.tableBorder} pb-2">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono ${t.btnPrimary}`}>5</span>
                  <span>Ejecución & Ventana de Mantenimiento</span>
                </h2>
                <p className={`text-xs ${t.cardSubtext} mt-0.5`}>Control de tiempos, comandos y checkpoints en tiempo real.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentStage(4)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnSecondary}`}
                >
                  ← Anterior
                </button>
                <button
                  onClick={() => setCurrentStage(6)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnPrimary} flex items-center gap-1 ${getGlow(false)}`}
                >
                  <span>Validar Resultado →</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-2`}>
                <h3 className="text-xs font-bold font-mono uppercase text-cyan-400">Ruta Data Pump</h3>
                <pre className="bg-black/40 p-2.5 rounded font-mono text-[11px] text-emerald-300 overflow-x-auto">
{`expdp "/ as sysdba" directory=DP_DIR dumpfile=full_%U.dmp \\
  logfile=expdp.log full=y parallel=4
impdp "/ as sysdba" directory=DP_DIR dumpfile=full_%U.dmp \\
  logfile=impdp.log full=y parallel=4`}
                </pre>
              </div>

              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-2`}>
                <h3 className="text-xs font-bold font-mono uppercase text-amber-400">Ruta RMAN Backup / Restore</h3>
                <pre className="bg-black/40 p-2.5 rounded font-mono text-[11px] text-amber-300 overflow-x-auto">
{`RMAN> backup database plus archivelog;
RMAN> restore database;
RMAN> recover database;`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 6: POST-MIGRACIÓN */}
        {currentStage === 6 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b ${t.tableBorder} pb-2">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono ${t.btnPrimary}`}>6</span>
                  <span>Post-Migración · Validación Técnica & Funcional</span>
                </h2>
                <p className={`text-xs ${t.cardSubtext} mt-0.5`}>Comparación rigurosa de evidencia contra la línea base.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentStage(5)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnSecondary}`}
                >
                  ← Anterior
                </button>
                <button
                  onClick={() => setCurrentStage(7)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnPrimary} flex items-center gap-1 ${getGlow(false)}`}
                >
                  <span>Cutover & Cierre →</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-2`}>
                <h3 className="text-xs font-bold font-mono uppercase text-emerald-400">Checks de Base (Diccionario & Objetos)</h3>
                <pre className="bg-black/40 p-2.5 rounded font-mono text-[11px] text-emerald-300 overflow-x-auto">
{`select name, open_mode, database_role from v$database;
select owner, count(*) from dba_invalid_objects group by owner;`}
                </pre>
              </div>

              <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-2`}>
                <h3 className="text-xs font-bold font-mono uppercase text-emerald-400">Cifras de Control de Integridad</h3>
                <ul className="text-xs font-mono space-y-1 text-slate-300 list-disc pl-4">
                  <li>Total registros conciliados: <strong className="text-emerald-400">100% OK</strong></li>
                  <li>Checksums MD5 de tablas críticas: <strong className="text-emerald-400">IDÉNTICOS</strong></li>
                  <li>Jobs de DBMS_SCHEDULER: <strong>Reactivados</strong></li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 7: CUTOVER & CIERRE */}
        {currentStage === 7 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b ${t.tableBorder} pb-2">
              <div>
                <h2 className="text-base font-black flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono ${t.btnPrimary}`}>7</span>
                  <span>Cutover, Producción & Cierre Formal</span>
                </h2>
                <p className={`text-xs ${t.cardSubtext} mt-0.5`}>Liberación de tráfico productivo y formalización del cambio.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentStage(6)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnSecondary}`}
                >
                  ← Validaciones
                </button>
                <button
                  onClick={() => setCurrentStage(0)}
                  className={`h-8 px-3 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${t.btnPrimary} flex items-center gap-1 ${getGlow(false)}`}
                >
                  <span>Ver Mapa Completo ↺</span>
                </button>
              </div>
            </div>

            {/* Timeline T-24h to T+3 */}
            <div className={`${t.cardBg} rounded-xl p-4 border ${t.tableBorder} space-y-3`}>
              <h3 className="text-xs font-bold font-mono uppercase text-emerald-400">Cronograma de Ventana (Cutover Timeline)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs font-mono">
                <div className={`p-2 rounded border ${t.tableBorder} ${t.cardInnerBg}`}>
                  <strong className="text-emerald-400 block">T−24h</strong>
                  <span className={`text-[11px] ${t.cardSubtext}`}>Congelar cambios y confirmar respaldos.</span>
                </div>
                <div className={`p-2 rounded border ${t.tableBorder} ${t.cardInnerBg}`}>
                  <strong className="text-emerald-400 block">T−2h</strong>
                  <span className={`text-[11px] ${t.cardSubtext}`}>Validar servicios y espacio.</span>
                </div>
                <div className={`p-2 rounded border ${t.tableBorder} ${t.cardInnerBg}`}>
                  <strong className="text-amber-400 block">T0</strong>
                  <span className={`text-[11px] ${t.cardSubtext}`}>Detener aplicaciones y jobs.</span>
                </div>
                <div className={`p-2 rounded border ${t.tableBorder} ${t.cardInnerBg}`}>
                  <strong className="text-cyan-400 block">T+1</strong>
                  <span className={`text-[11px] ${t.cardSubtext}`}>Ejecutar upgrade / import.</span>
                </div>
                <div className={`p-2 rounded border ${t.tableBorder} ${t.cardInnerBg}`}>
                  <strong className="text-emerald-400 block">T+2</strong>
                  <span className={`text-[11px] ${t.cardSubtext}`}>Smoke test técnico y funcional.</span>
                </div>
                <div className={`p-2 rounded border ${t.tableBorder} ${t.cardInnerBg}`}>
                  <strong className="text-emerald-400 block">T+3</strong>
                  <span className={`text-[11px] ${t.cardSubtext}`}>Liberar tráfico y monitorear.</span>
                </div>
              </div>
            </div>

            {/* Final Acceptance Banner */}
            <div className={`p-5 rounded-xl border border-emerald-500/40 bg-emerald-950/20 text-center space-y-2 ${getGlow(true)}`}>
              <h3 className="text-base font-black text-emerald-400 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Migración Oracle 12c → 19c Completada Exitosamente</span>
              </h3>
              <p className={`text-xs ${t.cardSubtext}`}>
                Datos íntegros · Aplicaciones validadas · Respaldo RMAN verificado · Monitoreo activo · Documentación completa
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 4. Interactive Detail Modal */}
      {activeModal && modalContents[activeModal] && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`${t.cardBg} border ${t.tableBorder} rounded-xl max-w-lg w-full p-5 space-y-4 shadow-2xl ${getGlow(true)}`}>
            <div className="flex items-center justify-between border-b ${t.tableBorder} pb-2">
              <h3 className="text-sm font-black font-mono flex items-center gap-2" style={{ color: t.colors.indicador }}>
                <BookOpen className="w-4 h-4" />
                <span>{modalContents[activeModal].title}</span>
              </h3>
              <button
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-white text-base font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className={`text-xs ${t.cardSubtext} leading-relaxed font-mono`}>
              {modalContents[activeModal].content}
            </p>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveModal(null)}
                className={`px-3 py-1 rounded text-xs font-mono font-bold cursor-pointer ${t.btnPrimary}`}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
