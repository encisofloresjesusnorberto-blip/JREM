import React, { useState } from 'react';
import { EngineType, AmbienteType, Host } from '../types';
import { AMBIENTES, INITIAL_HOSTS } from '../data/databaseData';
import { X, RefreshCw, Server, CheckCircle2 } from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface LoadDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentEngine: EngineType;
  currentAmbiente: AmbienteType;
  onLoaded: (hosts: Host[], engine: EngineType, ambiente: AmbienteType, catalog: string, mode: string) => void;
  currentTheme?: AppTheme;
}

export const LoadDialog: React.FC<LoadDialogProps> = ({
  isOpen,
  onClose,
  currentEngine,
  currentAmbiente,
  onLoaded,
  currentTheme = 'verde',
}) => {
  const t = getThemeClasses(currentTheme);
  const [serverIp, setServerIp] = useState('10.100.8.93');
  const [selectedMode, setSelectedMode] = useState<'SSH' | 'JDBC' | 'WMI' | 'AGENTLESS'>('SSH');
  const [selectedAmbiente, setSelectedAmbiente] = useState<AmbienteType>(currentAmbiente);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');

  if (!isOpen) return null;

  const handleStartLoad = () => {
    setIsLoading(true);
    setProgress(0.2);
    setStatusMsg('Conectando a 10.100.8.93 (P_BIPDB)...');

    setTimeout(() => {
      setProgress(0.45);
      setStatusMsg('Autenticando usuario oracle / as sysdba...');
    }, 400);

    setTimeout(() => {
      setProgress(0.7);
      setStatusMsg('Ejecutando SELECT maestro en INVENTARIODB.BASES_DE_DATOS...');
    }, 800);

    setTimeout(() => {
      setProgress(0.9);
      setStatusMsg('Normalizando roles, RAC y Alta Disponibilidad...');
    }, 1200);

    setTimeout(() => {
      setProgress(1.0);
      setStatusMsg('Catálogo cargado con éxito.');
      setIsLoading(false);
      onLoaded(INITIAL_HOSTS, currentEngine, selectedAmbiente, serverIp, selectedMode);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className={`${t.pageBg} border ${t.tableBorder} rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150`}>
        {/* Banner Header */}
        <div className={`${t.subnavBg} ${t.pageText} px-5 py-3 flex items-center justify-between border-b ${t.tableBorder}`}>
          <div className="flex items-center gap-2">
            <div className="p-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Server className="w-4 h-4" />
            </div>
            <h2 className={`font-bold text-xs ${t.isDark ? 'text-white' : 'text-[#002244]'}`}>
              Cargar inventario de hosts
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-current opacity-70 hover:opacity-100 hover:bg-black/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className={`p-5 space-y-4 ${t.pageBg}`}>
          {/* Servidor Catálogo */}
          <div>
            <label className={`block text-xs font-bold ${t.cardMetric} mb-1`}>
              Servidor catálogo (IP)
            </label>
            <input
              type="text"
              value={serverIp}
              onChange={(e) => setServerIp(e.target.value)}
              className={`w-full ${t.cardBg} border ${t.tableBorder} rounded px-3 py-1.5 text-xs ${t.pageText} font-mono focus:outline-none`}
            />
          </div>

          {/* Modo de conexión */}
          <div>
            <label className={`block text-xs font-bold ${t.cardMetric} mb-1`}>
              Modo de conexión
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['SSH', 'JDBC', 'WMI', 'AGENTLESS'] as const).map((m) => {
                const isActive = selectedMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedMode(m)}
                    className={`py-1.5 text-xs font-bold rounded transition-colors cursor-pointer ${
                      isActive
                        ? `${t.btnPrimary} text-white shadow-xs`
                        : `${t.cardBg} ${t.cardSubtext} border ${t.tableBorder} hover:${t.cardInnerBg}`
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ambiente */}
          <div>
            <label className={`block text-xs font-bold ${t.cardMetric} mb-1`}>
              Ambiente de filtrado
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {AMBIENTES.map((amb) => {
                const isActive = selectedAmbiente === amb;
                return (
                  <button
                    key={amb}
                    type="button"
                    onClick={() => setSelectedAmbiente(amb)}
                    className={`py-1.5 px-1 text-[11px] font-bold rounded truncate transition-colors cursor-pointer ${
                      isActive
                        ? `${t.btnPrimary} text-white shadow-xs`
                        : `${t.cardBg} ${t.cardSubtext} border ${t.tableBorder} hover:${t.cardInnerBg}`
                    }`}
                  >
                    {amb}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Progress Bar & Status */}
          {isLoading && (
            <div className="space-y-1.5 pt-2">
              <div className={`h-2 w-full ${t.cardInnerBg} border ${t.tableBorder} rounded-full overflow-hidden`}>
                <div
                  className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              <div className={`text-[11px] ${t.cardMetric} font-semibold flex items-center gap-1.5`}>
                <RefreshCw className="w-3 h-3 animate-spin text-emerald-500" />
                <span>{statusMsg}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`${t.cardInnerBg} border-t ${t.tableBorder} px-5 py-3 flex items-center justify-between`}>
          <button
            onClick={onClose}
            className={`px-3.5 py-1.5 rounded ${t.cardBg} hover:opacity-80 border ${t.tableBorder} font-semibold text-xs ${t.pageText} transition-colors cursor-pointer`}
          >
            Cancelar
          </button>

          <button
            onClick={handleStartLoad}
            disabled={isLoading}
            className={`px-4 py-1.5 rounded ${t.btnPrimary} disabled:opacity-50 text-white font-bold text-xs shadow-xs transition-all cursor-pointer`}
          >
            {isLoading ? 'Cargando...' : '⊕ Cargar inventario'}
          </button>
        </div>
      </div>
    </div>
  );
};
