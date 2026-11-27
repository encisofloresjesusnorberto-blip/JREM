import React, { useState, useMemo } from 'react';
import { Host, AmbienteType } from '../types';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ArrowUpDown,
  RefreshCw,
  Layers,
  Server,
  Database,
} from 'lucide-react';
import { getHostWorkloadTelemetry } from '../data/workloadTelemetry';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';
import { DropdownPill } from './DropdownPill';

interface HostTableProps {
  hosts: Host[];
  selectedHost: Host | null;
  onSelectHost: (host: Host) => void;
  onOpenWorkspace?: (host: Host) => void;
  onExportCsv: () => void;
  currentTheme?: AppTheme;
  activeAmbiente?: AmbienteType;
  onSelectAmbiente?: (amb: AmbienteType) => void;
}

type SortField = 'default' | 'cpu_desc' | 'tps_desc' | 'db_name';

export const HostTable: React.FC<HostTableProps> = ({
  hosts,
  selectedHost,
  onSelectHost,
  onOpenWorkspace,
  onExportCsv,
  currentTheme = 'azul',
  activeAmbiente = 'GENERAL',
  onSelectAmbiente,
}) => {
  const t = getThemeClasses(currentTheme);
  const [currentPage, setCurrentPage] = useState(0);
  const [sortField, setSortField] = useState<SortField>('default');
  const [jitterSeed, setJitterSeed] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const pageSize = 14;

  // Compute telemetry for all hosts
  const hostsWithTelemetry = useMemo(() => {
    return hosts.map((h) => ({
      host: h,
      telemetry: getHostWorkloadTelemetry(h, jitterSeed),
    }));
  }, [hosts, jitterSeed]);

  // Filter and Sort hosts
  const filteredAndSortedHosts = useMemo(() => {
    let result = [...hostsWithTelemetry];

    // Sort
    switch (sortField) {
      case 'cpu_desc':
        result.sort((a, b) => b.telemetry.cpuUsagePct - a.telemetry.cpuUsagePct);
        break;
      case 'tps_desc':
        result.sort((a, b) => b.telemetry.tps - a.telemetry.tps);
        break;
      case 'db_name':
        result.sort((a, b) => a.host.db.localeCompare(b.host.db));
        break;
      default:
        break;
    }

    return result;
  }, [hostsWithTelemetry, sortField]);

  const totalPages = Math.ceil(filteredAndSortedHosts.length / pageSize) || 1;
  const startIndex = currentPage * pageSize;
  const currentItems = filteredAndSortedHosts.slice(startIndex, startIndex + pageSize);

  const handlePrev = () => {
    if (currentPage > 0) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (startIndex + pageSize < filteredAndSortedHosts.length) setCurrentPage(currentPage + 1);
  };

  const handleRefreshTelemetry = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setJitterSeed((prev) => prev + 1);
      setIsRefreshing(false);
    }, 300);
  };

  const getStatusBadge = (status: string) => {
    return (
      <span className={`inline-flex items-center gap-1 ${t.badgeOk} px-1.5 py-0.5 rounded text-[10px] font-bold`}>
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: t.colors.indicador }}
        />
        {status.toUpperCase()}
      </span>
    );
  };

  const getAmbienteBadge = (ambiente: string) => {
    return (
      <span className={`${t.badgeOk} border ${t.tableBorder} px-1.5 py-0.5 rounded text-[9.5px] font-bold font-mono`}>
        {ambiente === 'DESARROLLO' ? 'DEV' : ambiente === 'RÉPLICAS' ? 'RÉPLICA' : ambiente}
      </span>
    );
  };

  return (
    <div className={`flex-1 ${t.cardBg} border ${t.tableBorder} rounded-lg shadow-xs flex flex-col overflow-hidden min-w-0`}>
      {/* Top Header Bar: Title, Count, Workspace Action & Ambientes Filter */}
      <div className={`${t.railHeaderBg} border-b ${t.tableBorder} px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 select-none shrink-0`}>
        {/* Left: Title & Count & Workspace Action + Ambientes filter */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              INVENTARIO DE HOSTS
            </span>
            <span className={`text-[10px] ${t.cardSubtext} font-mono ${t.cardInnerBg} px-1.5 py-0.5 rounded border ${t.tableBorder} font-semibold`}>
              {filteredAndSortedHosts.length} hosts
            </span>
          </div>

          {/* Ambientes: DropdownPill on mobile, buttons on desktop */}
          {onSelectAmbiente && (
            <>
              <div className="sm:hidden">
                <DropdownPill
                  label="Ambiente"
                  shortLabel="Amb"
                  compact={true}
                  value={activeAmbiente}
                  options={[
                    { id: 'GENERAL', label: 'General (Todos)', badge: 'ALL' },
                    { id: 'PROD', label: 'Producción', badge: 'PRD' },
                    { id: 'QA', label: 'QA / Testing', badge: 'QA' },
                    { id: 'DEV', label: 'Desarrollo', badge: 'DEV' },
                    { id: 'UAT', label: 'UAT / Staging', badge: 'UAT' },
                  ]}
                  onSelect={(amb) => {
                    onSelectAmbiente(amb as AmbienteType);
                    setCurrentPage(0);
                  }}
                  theme={currentTheme}
                  icon={<Layers className="w-3.5 h-3.5" />}
                />
              </div>

              <div className={`hidden sm:flex items-center gap-1 pl-2 border-l ${t.tableBorder}`}>
                <Layers className="w-3 h-3 opacity-60 mr-0.5" />
                <span className={`text-[10px] font-bold ${t.cardSubtext} mr-0.5`}>Ambiente:</span>
                {(['GENERAL', 'PROD', 'QA', 'DEV', 'UAT'] as AmbienteType[]).map((amb) => (
                  <button
                    key={amb}
                    onClick={() => {
                      onSelectAmbiente(amb);
                      setCurrentPage(0);
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-all ${
                      activeAmbiente === amb
                        ? `${t.btnPrimary} text-white shadow-2xs ring-1 ring-white/20`
                        : `${t.cardInnerBg} ${t.cardSubtext} border ${t.tableBorder} hover:${t.pageText}`
                    }`}
                    title={`Filtrar por ambiente ${amb}`}
                  >
                    {amb}
                  </button>
                ))}
              </div>
            </>
          )}

          {selectedHost && onOpenWorkspace && (
            <button
              onClick={() => onOpenWorkspace(selectedHost)}
              className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold ${t.btnPrimary} text-white rounded shadow-xs transition-all cursor-pointer whitespace-nowrap`}
            >
              <span>Abrir Consola ({selectedHost.db})</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Right: Quick host count & active engine status */}
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-mono font-medium ${t.cardSubtext}`}>
            {hosts.filter((h) => h.status === 'ok').length} de {hosts.length} conectados (100% OK)
          </span>
        </div>
      </div>

      {/* Row 2: Controls Toolbar (Sorting, CSV, Pagination, Refresh) */}
      <div className={`${t.cardInnerBg} border-b ${t.tableBorder} px-3 py-1 flex flex-wrap items-center justify-between gap-1.5 select-none shrink-0 text-[10px]`}>
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Sort Selector */}
          <div className={`flex items-center gap-1 ${t.cardBg} border ${t.tableBorder} px-1.5 py-0.5 rounded text-[10px]`}>
            <ArrowUpDown className="w-3 h-3 text-cyan-500" />
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              className={`bg-transparent ${t.pageText} font-semibold outline-none cursor-pointer text-[10px]`}>
              <option value="default">Orden Estándar</option>
              <option value="cpu_desc">Mayor Carga CPU</option>
              <option value="tps_desc">Mayor TPS</option>
              <option value="db_name">Nombre BD (A-Z)</option>
            </select>
          </div>

          {/* Refresh button */}
          <button
            onClick={handleRefreshTelemetry}
            disabled={isRefreshing}
            title="Refrescar telemetría"
            className={`p-1 rounded ${t.btnSecondary} border ${t.tableBorder} transition-colors cursor-pointer disabled:opacity-50`}
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>

          {/* CSV Export */}
          <button
            onClick={onExportCsv}
            title="Exportar a CSV"
            className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold ${t.btnSecondary} border ${t.tableBorder} rounded transition-colors cursor-pointer`}
          >
            <Download className="w-3 h-3" />
            <span>CSV</span>
          </button>

          {/* Compact Pagination */}
          <div className="flex items-center gap-0.5 pl-1">
            <button
              onClick={handlePrev}
              disabled={currentPage === 0}
              className={`p-0.5 px-1 rounded ${t.btnSecondary} border ${t.tableBorder} disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer`}
            >
              <ChevronLeft className="w-3 h-3" />
            </button>

            <span className={`text-[10px] font-mono ${t.cardSubtext} px-1 font-semibold`}>
              {currentPage + 1}/{totalPages}
            </span>

            <button
              onClick={handleNext}
              disabled={startIndex + pageSize >= filteredAndSortedHosts.length}
              className={`p-0.5 px-1 rounded ${t.btnSecondary} border ${t.tableBorder} disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer`}
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Right status text */}
        <div className={`flex items-center gap-2 ${t.cardSubtext} font-mono text-[9.5px]`}>
          <span>Catálogo estandarizado</span>
        </div>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead className={`${t.tableHeaderBg} sticky top-0 z-10 select-none shadow-xs`}>
            <tr>
              <th className={`py-2 px-3 font-bold border-b ${t.tableBorder} text-[11px] whitespace-nowrap`}>IP Acceso</th>
              <th className={`py-2 px-3 font-bold border-b ${t.tableBorder} text-[11px] whitespace-nowrap`}>Hostname</th>
              <th className={`py-2 px-3 font-bold border-b ${t.tableBorder} text-[11px] whitespace-nowrap`}>Nombre BD</th>
              <th className={`py-2 px-3 font-bold border-b ${t.tableBorder} text-[11px] whitespace-nowrap`}>CPU &amp; TPS</th>
              <th className={`py-2 px-3 font-bold border-b ${t.tableBorder} text-[11px] whitespace-nowrap`}>Aplicativo</th>
              <th className={`py-2 px-2.5 font-bold border-b ${t.tableBorder} text-[11px] text-center whitespace-nowrap`}>Ambiente</th>
              <th className={`py-2 px-3 font-bold border-b ${t.tableBorder} text-[11px] whitespace-nowrap`}>S.O.</th>
              <th className={`py-2 px-3 font-bold border-b ${t.tableBorder} text-[11px] whitespace-nowrap`}>Alta Disp. / RAC</th>
              <th className={`py-2 px-2.5 font-bold border-b ${t.tableBorder} text-[11px] text-center whitespace-nowrap`}>Estado</th>
              <th className={`py-2 px-2.5 font-bold border-b ${t.tableBorder} text-[11px] text-center whitespace-nowrap`}>Acción</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${t.tableDivider} font-mono text-[11px]`}>
            {currentItems.length === 0 ? (
              <tr>
                <td colSpan={10} className={`py-10 text-center ${t.cardSubtext} font-sans`}>
                  No se encontraron hosts que coincidan con los filtros activos.
                </td>
              </tr>
            ) : (
              currentItems.map(({ host: h, telemetry }, idx) => {
                const isSelected = selectedHost?.id === h.id;
                const isEven = idx % 2 === 0;

                let rowBgClass = isEven ? t.tableRowEven : t.tableRowOdd;
                let edgeColor = 'border-l-4 border-l-transparent';

                if (isSelected) {
                  rowBgClass = t.tableRowSelected;
                  edgeColor = '';
                }

                return (
                  <tr
                    key={h.id}
                    onClick={() => onSelectHost(h)}
                    onDoubleClick={() => onOpenWorkspace && onOpenWorkspace(h)}
                    title="Haz clic para seleccionar o doble clic para abrir consola de diagnóstico"
                    className={`cursor-pointer transition-colors ${rowBgClass} ${edgeColor}`}
                  >
                    {/* IP - Standardized theme text color */}
                    <td className={`py-2 px-3 font-bold ${t.pageText} whitespace-nowrap`}>
                      {h.ip}
                    </td>

                    {/* Hostname - Standardized theme text color */}
                    <td className={`py-2 px-3 ${t.pageText} font-sans truncate max-w-[140px]`} title={h.hostname}>
                      {h.hostname}
                    </td>

                    {/* DB Name - Standardized theme text color */}
                    <td className={`py-2 px-3 font-bold ${t.pageText} whitespace-nowrap`}>
                      {h.db}
                    </td>

                    {/* CPU & TPS */}
                    <td className={`py-1.5 px-3 ${t.pageText} font-sans whitespace-nowrap`}>
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="font-mono font-semibold">{telemetry.cpuUsagePct}% CPU</span>
                        <span className={`text-[9px] ${t.cardSubtext} font-mono`}>({telemetry.tps} TPS)</span>
                      </div>
                    </td>

                    {/* Aplicativo - Standardized theme text color */}
                    <td className={`py-2 px-3 ${t.pageText} font-sans truncate max-w-[160px]`} title={h.aplicativo}>
                      {h.aplicativo}
                    </td>

                    {/* Ambiente */}
                    <td className="py-2 px-2.5 text-center font-sans whitespace-nowrap">
                      {getAmbienteBadge(h.ambiente)}
                    </td>

                    {/* S.O. - Standardized theme text color */}
                    <td className={`py-2 px-3 ${t.pageText} font-sans truncate max-w-[120px]`} title={h.so}>
                      {h.so}
                    </td>

                    {/* HA / RAC */}
                    <td className={`py-2 px-3 ${t.pageText} font-sans truncate max-w-[130px]`}>
                      {h.ha !== 'NO' ? (
                        <span className="font-semibold" style={{ color: t.colors.indicador }}>● {h.ha}</span>
                      ) : (
                        <span className={t.cardSubtext}>Standalone</span>
                      )}
                    </td>

                    {/* Estado */}
                    <td className="py-2 px-2.5 text-center font-sans whitespace-nowrap">
                      {getStatusBadge(h.status)}
                    </td>

                    {/* Consola BD Button */}
                    <td className="py-2 px-2.5 text-center font-sans whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectHost(h);
                          onOpenWorkspace && onOpenWorkspace(h);
                        }}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded ${t.btnPrimary} text-white transition-colors cursor-pointer shadow-xs`}
                      >
                        Abrir BD
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Fleet Summary Footer */}
      <div className={`${t.railHeaderBg} border-t ${t.tableBorder} px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] select-none shrink-0`}>
        <div className="flex items-center gap-3">
          <span className="font-bold flex items-center gap-1">
            <Server className="w-3 h-3 opacity-70" />
            <span>Flota: {filteredAndSortedHosts.length} servidores</span>
          </span>
          <span className={`text-[10px] ${t.cardSubtext}`}>
            {hosts.filter((h) => h.status === 'ok').length} 100% operativos
          </span>
          <span className={`text-[10px] ${t.cardSubtext}`}>
            {hosts.filter((h) => h.ha !== 'NO').length} instancias RAC / HA
          </span>
        </div>

        <div className="flex items-center gap-3 text-[10px]">
          <span className={t.cardSubtext}>
            Página {currentPage + 1} de {totalPages}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: t.colors.indicador }} />
            <span className="font-semibold">Catálogo Sincronizado</span>
          </span>
        </div>
      </div>
    </div>
  );
};
