import React, { useState } from 'react';
import { PYTHON_WINDOWS_CODE } from '../data/pythonScriptTemplate';
import { X, Copy, Check, Download, FileCode, Terminal, Sparkles, Monitor } from 'lucide-react';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface PythonExporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme?: AppTheme;
}

export const PythonExporterModal: React.FC<PythonExporterModalProps> = ({
  isOpen,
  onClose,
  currentTheme = 'verde',
}) => {
  const t = getThemeClasses(currentTheme);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'python' | 'bat' | 'requirements'>('python');

  if (!isOpen) return null;

  const batCode = `@echo off
title JREM DBA v4.0 Enterprise
echo ========================================================
echo Iniciando JREM DBA para Windows (Oracle Catálogo)...
echo Servidor Maestro: 10.100.8.93 / P_BIPDB
echo ========================================================

:: Verificar Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python no esta instalado en este sistema o no esta en el PATH.
    echo Por favor instale Python 3.10+ desde python.org
    pause
    exit /b
)

:: Instalar dependencias si faltan
echo Verificando librerias CustomTkinter y oracledb...
pip install customtkinter oracledb paramiko Pillow --quiet

:: Ejecutar la aplicacion
python jrem_dba_windows.py

pause
`;

  const reqCode = `customtkinter>=5.2.0
oracledb>=2.1.0
paramiko>=3.4.0
Pillow>=10.0.0
`;

  const handleCopyCode = () => {
    const code = activeTab === 'python' ? PYTHON_WINDOWS_CODE : activeTab === 'bat' ? batCode : reqCode;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 select-none">
      <div className={`${t.pageBg} border ${t.tableBorder} rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150`}>
        {/* Banner Header */}
        <div className={`${t.subnavBg} ${t.pageText} px-5 py-3 flex items-center justify-between border-b ${t.tableBorder} flex-shrink-0`}>
          <div className="flex items-center space-x-3">
            <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className={`font-bold text-sm ${t.isDark ? 'text-white' : 'text-[#002244]'} flex items-center gap-2`}>
                <span>Generador de Aplicación Python para Windows (.py / .exe)</span>
                <span className={`text-[10px] px-2 py-0.5 rounded ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder} font-mono`}>
                  CustomTkinter 6 + oracledb
                </span>
              </h2>
              <p className={`text-[11px] ${t.cardSubtext}`}>
                Script nativo con la interfaz exacta, conexión a Oracle 10.100.8.93 y filtrado dinámico por motor y ambiente.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-current opacity-70 hover:opacity-100 hover:bg-black/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs & Toolbar */}
        <div className={`${t.cardInnerBg} border-b ${t.tableBorder} px-4 py-2 flex items-center justify-between flex-shrink-0`}>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('python')}
              className={`px-3 py-1 text-xs font-bold rounded transition-colors cursor-pointer ${
                activeTab === 'python'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardBg} ${t.cardSubtext} border ${t.tableBorder} hover:opacity-80`
              }`}
            >
              jrem_dba_windows.py
            </button>
            <button
              onClick={() => setActiveTab('bat')}
              className={`px-3 py-1 text-xs font-bold rounded transition-colors cursor-pointer ${
                activeTab === 'bat'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardBg} ${t.cardSubtext} border ${t.tableBorder} hover:opacity-80`
              }`}
            >
              run_jrem.bat (Lanzador Windows)
            </button>
            <button
              onClick={() => setActiveTab('requirements')}
              className={`px-3 py-1 text-xs font-bold rounded transition-colors cursor-pointer ${
                activeTab === 'requirements'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardBg} ${t.cardSubtext} border ${t.tableBorder} hover:opacity-80`
              }`}
            >
              requirements.txt
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyCode}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold ${t.cardBg} ${t.pageText} border ${t.tableBorder} hover:opacity-80 transition-colors cursor-pointer`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                if (activeTab === 'python') handleDownload('jrem_dba_windows.py', PYTHON_WINDOWS_CODE);
                else if (activeTab === 'bat') handleDownload('run_jrem.bat', batCode);
                else handleDownload('requirements.txt', reqCode);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1 rounded text-xs font-bold ${t.btnPrimary} text-white shadow-xs transition-all cursor-pointer`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar Archivo</span>
            </button>
          </div>
        </div>

        {/* Instructions banner */}
        <div className={`${t.cardBg} border-b ${t.tableBorder} px-5 py-2 text-xs ${t.cardMetric} flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <span className="font-bold">💡 Para compilar a ejecutable Windows .exe directo:</span>
            <code className={`${t.cardInnerBg} px-2 py-0.5 rounded border ${t.tableBorder} font-mono text-[11px] ${t.pageText}`}>
              pyinstaller --noconsole --onefile --name "JREM_DBA" jrem_dba_windows.py
            </code>
          </div>
        </div>

        {/* Code Content */}
        <div className="flex-1 bg-[#0a2016] text-[#c5efd4] p-4 font-mono text-xs overflow-auto border-b border-[#2e5c3a] scrollbar-thin">
          <pre className="whitespace-pre">
            {activeTab === 'python' ? PYTHON_WINDOWS_CODE : activeTab === 'bat' ? batCode : reqCode}
          </pre>
        </div>

        {/* Footer */}
        <div className={`${t.cardInnerBg} px-5 py-2.5 flex items-center justify-between text-xs ${t.cardSubtext} border-t ${t.tableBorder}`}>
          <span>Compatible con Windows 10/11 y Windows Server 2019/2022 con Python 3.10+</span>
          <button
            onClick={onClose}
            className={`px-4 py-1 rounded ${t.cardBg} hover:opacity-80 border ${t.tableBorder} font-semibold ${t.pageText} transition-colors cursor-pointer`}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
