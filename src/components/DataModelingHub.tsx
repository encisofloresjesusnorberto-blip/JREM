import React, { useState, useMemo } from 'react';
import { 
  Database, 
  Layers, 
  Key, 
  Link2, 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  Download, 
  Code, 
  Eye, 
  Search, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  X, 
  ChevronRight, 
  Sparkles,
  Server,
  FileCode,
  CheckCircle2,
  Table as TableIcon
} from 'lucide-react';
import { EngineType, Host } from '../types';
import { EngineLogo } from './EngineLogos';
import { AppTheme, getThemeClasses } from '../utils/themeConfig';

interface ColumnDef {
  name: string;
  type: string;
  isPk?: boolean;
  isFk?: boolean;
  fkTarget?: string; // e.g. "CLIENTES.ID_CLIENTE"
  isUnique?: boolean;
  isNullable?: boolean;
  comment?: string;
}

interface TableEntity {
  id: string;
  schema: string;
  name: string;
  comment: string;
  tablespace: string;
  rowCount: number;
  sizeMb: number;
  columns: ColumnDef[];
  x: number;
  y: number;
}

const INITIAL_TABLES: TableEntity[] = [
  {
    id: 'tbl_clientes',
    schema: 'FACTURACION',
    name: 'CLIENTES',
    comment: 'Catálogo de clientes empresariales y cuentas corporativas',
    tablespace: 'TS_FACT_DATA',
    rowCount: 45200,
    sizeMb: 68.4,
    x: 40,
    y: 60,
    columns: [
      { name: 'ID_CLIENTE', type: 'NUMBER(10)', isPk: true, isNullable: false, comment: 'Identificador único' },
      { name: 'RFC_TAX_ID', type: 'VARCHAR2(18)', isUnique: true, isNullable: false, comment: 'Registro tributario' },
      { name: 'RAZON_SOCIAL', type: 'VARCHAR2(150)', isNullable: false },
      { name: 'EMAIL_CONTACTO', type: 'VARCHAR2(100)', isNullable: false },
      { name: 'ESTATUS', type: 'VARCHAR2(20)', isNullable: false },
      { name: 'FECHA_ALTA', type: 'TIMESTAMP', isNullable: false },
    ],
  },
  {
    id: 'tbl_facturas',
    schema: 'FACTURACION',
    name: 'FACTURAS',
    comment: 'Cabecera de comprobantes fiscales y facturación electrónica',
    tablespace: 'TS_FACT_DATA',
    rowCount: 382900,
    sizeMb: 512.8,
    x: 380,
    y: 60,
    columns: [
      { name: 'ID_FACTURA', type: 'NUMBER(12)', isPk: true, isNullable: false },
      { name: 'UUID_FISCAL', type: 'VARCHAR2(36)', isUnique: true, isNullable: false },
      { name: 'ID_CLIENTE', type: 'NUMBER(10)', isFk: true, fkTarget: 'CLIENTES.ID_CLIENTE', isNullable: false },
      { name: 'FECHA_EMISION', type: 'TIMESTAMP', isNullable: false },
      { name: 'SUBTOTAL', type: 'NUMBER(14,2)', isNullable: false },
      { name: 'IVA_IMPUESTO', type: 'NUMBER(14,2)', isNullable: false },
      { name: 'TOTAL', type: 'NUMBER(14,2)', isNullable: false },
      { name: 'ESTADO_PAGO', type: 'VARCHAR2(20)', isNullable: false },
    ],
  },
  {
    id: 'tbl_detalle_factura',
    schema: 'FACTURACION',
    name: 'DETALLE_FACTURA',
    comment: 'Renglones y partidas de productos facturados',
    tablespace: 'TS_FACT_DATA',
    rowCount: 1240500,
    sizeMb: 1420.0,
    x: 720,
    y: 60,
    columns: [
      { name: 'ID_DETALLE', type: 'NUMBER(14)', isPk: true, isNullable: false },
      { name: 'ID_FACTURA', type: 'NUMBER(12)', isFk: true, fkTarget: 'FACTURAS.ID_FACTURA', isNullable: false },
      { name: 'ID_PRODUCTO', type: 'NUMBER(10)', isFk: true, fkTarget: 'PRODUCTOS.ID_PRODUCTO', isNullable: false },
      { name: 'CANTIDAD', type: 'NUMBER(8,2)', isNullable: false },
      { name: 'PRECIO_UNITARIO', type: 'NUMBER(12,2)', isNullable: false },
      { name: 'IMPORTE_RENGLON', type: 'NUMBER(14,2)', isNullable: false },
    ],
  },
  {
    id: 'tbl_productos',
    schema: 'INVENTARIO',
    name: 'PRODUCTOS',
    comment: 'Catálogo de SKU, artículos y servicios',
    tablespace: 'TS_INV_DATA',
    rowCount: 18500,
    sizeMb: 32.1,
    x: 720,
    y: 380,
    columns: [
      { name: 'ID_PRODUCTO', type: 'NUMBER(10)', isPk: true, isNullable: false },
      { name: 'SKU_CODIGO', type: 'VARCHAR2(50)', isUnique: true, isNullable: false },
      { name: 'DESCRIPCION', type: 'VARCHAR2(250)', isNullable: false },
      { name: 'PRECIO_LISTA', type: 'NUMBER(12,2)', isNullable: false },
      { name: 'EXISTENCIAS', type: 'NUMBER(10,2)', isNullable: false },
      { name: 'CATEGORIA_ID', type: 'NUMBER(6)', isNullable: false },
    ],
  },
  {
    id: 'tbl_pagos',
    schema: 'FACTURACION',
    name: 'PAGOS_TRANSACCION',
    comment: 'Registro de cobros, transferencias SPEI y tarjetas',
    tablespace: 'TS_FACT_DATA',
    rowCount: 290100,
    sizeMb: 240.6,
    x: 380,
    y: 400,
    columns: [
      { name: 'ID_PAGO', type: 'NUMBER(12)', isPk: true, isNullable: false },
      { name: 'ID_FACTURA', type: 'NUMBER(12)', isFk: true, fkTarget: 'FACTURAS.ID_FACTURA', isNullable: false },
      { name: 'METODO_PAGO', type: 'VARCHAR2(30)', isNullable: false },
      { name: 'MONTO_PAGADO', type: 'NUMBER(14,2)', isNullable: false },
      { name: 'REFERENCIA_BANCARIA', type: 'VARCHAR2(80)' },
      { name: 'FECHA_PAGO', type: 'TIMESTAMP', isNullable: false },
    ],
  },
  {
    id: 'tbl_auditoria',
    schema: 'SEGURIDAD_DBA',
    name: 'AUDITORIA_EVENTOS',
    comment: 'Bitácora unificada de accesos y modificaciones DML/DDL',
    tablespace: 'TS_AUDIT_LOGS',
    rowCount: 4500000,
    sizeMb: 3800.0,
    x: 40,
    y: 380,
    columns: [
      { name: 'ID_EVENTO', type: 'NUMBER(16)', isPk: true, isNullable: false },
      { name: 'DB_USER', type: 'VARCHAR2(60)', isNullable: false },
      { name: 'CLIENT_IP', type: 'VARCHAR2(45)', isNullable: false },
      { name: 'ACCION_EJECUTADA', type: 'VARCHAR2(80)', isNullable: false },
      { name: 'TABLA_AFECTADA', type: 'VARCHAR2(100)' },
      { name: 'TIMESTAMP_EVENTO', type: 'TIMESTAMP', isNullable: false },
      { name: 'SQL_SENTENCIA', type: 'CLOB' },
    ],
  },
];

interface DataModelingHubProps {
  isOpen: boolean;
  onClose: () => void;
  engine?: EngineType;
  host?: Host | null;
  currentTheme?: AppTheme;
}

export const DataModelingHub: React.FC<DataModelingHubProps> = ({
  isOpen,
  onClose,
  engine = 'ORACLE',
  host,
  currentTheme = 'verde',
}) => {
  const t = getThemeClasses(currentTheme);
  const [tables, setTables] = useState<TableEntity[]>(INITIAL_TABLES);
  const [selectedTableId, setSelectedTableId] = useState<string>('tbl_facturas');
  const [searchTableQuery, setSearchTableQuery] = useState('');
  const [selectedSchemaFilter, setSelectedSchemaFilter] = useState<string>('TODOS');
  const [activeViewMode, setActiveViewMode] = useState<'erd' | 'ddl' | 'tables'>('erd');
  const [ddlDialect, setDdlDialect] = useState<EngineType>(engine);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [copiedDdl, setCopiedDdl] = useState(false);
  const [isReverseEngineering, setIsReverseEngineering] = useState(false);

  // New Table Modal Form State
  const [isAddingTable, setIsAddingTable] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [newTableSchema, setNewTableSchema] = useState('FACTURACION');
  const [newTableComment, setNewTableComment] = useState('');

  // Generate DDL for dialect
  const generatedDdl = useMemo(() => {
    return tables
      .filter((t) => selectedSchemaFilter === 'TODOS' || t.schema === selectedSchemaFilter)
      .map((t) => {
        const pkCols = t.columns.filter((c) => c.isPk).map((c) => c.name);
        const fkCols = t.columns.filter((c) => c.isFk);

        let ddl = `-- =========================================================\n`;
        ddl += `-- TABLA: ${t.schema}.${t.name}\n`;
        ddl += `-- ${t.comment}\n`;
        ddl += `-- =========================================================\n`;
        ddl += `CREATE TABLE ${t.schema}.${t.name} (\n`;

        const colDefs = t.columns.map((c) => {
          let colStr = `  ${c.name.padEnd(20)} ${c.type}`;
          if (c.isNullable === false) colStr += ` NOT NULL`;
          if (c.isUnique) colStr += ` UNIQUE`;
          return colStr;
        });

        if (pkCols.length > 0) {
          colDefs.push(`  CONSTRAINT PK_${t.name} PRIMARY KEY (${pkCols.join(', ')})`);
        }

        ddl += colDefs.join(',\n');
        ddl += `\n)`;

        if (ddlDialect === 'ORACLE') {
          ddl += ` TABLESPACE ${t.tablespace};\n\n`;
          t.columns.forEach((c) => {
            if (c.comment) {
              ddl += `COMMENT ON COLUMN ${t.schema}.${t.name}.${c.name} IS '${c.comment}';\n`;
            }
          });
        } else {
          ddl += `;\n\n`;
        }

        fkCols.forEach((fk) => {
          if (fk.fkTarget) {
            const [targetTbl, targetCol] = fk.fkTarget.split('.');
            ddl += `ALTER TABLE ${t.schema}.${t.name} ADD CONSTRAINT FK_${t.name}_${fk.name} \n  FOREIGN KEY (${fk.name}) REFERENCES ${t.schema}.${targetTbl}(${targetCol});\n\n`;
          }
        });

        return ddl;
      })
      .join('\n');
  }, [tables, selectedSchemaFilter, ddlDialect]);

  if (!isOpen) return null;

  const schemas = Array.from(new Set(tables.map((t) => t.schema)));

  const filteredTables = tables.filter((t) => {
    if (selectedSchemaFilter !== 'TODOS' && t.schema !== selectedSchemaFilter) return false;
    if (searchTableQuery.trim()) {
      const q = searchTableQuery.toLowerCase();
      const matchName = (t.name || '').toLowerCase().includes(q);
      const matchCols = t.columns.some((c) => (c.name || '').toLowerCase().includes(q));
      return matchName || matchCols;
    }
    return true;
  });

  const selectedTable = tables.find((t) => t.id === selectedTableId) || tables[0];

  const handleCopyDdl = () => {
    navigator.clipboard.writeText(generatedDdl);
    setCopiedDdl(true);
    setTimeout(() => setCopiedDdl(false), 2000);
  };

  const handleReverseEngineer = () => {
    setIsReverseEngineering(true);
    setTimeout(() => {
      setIsReverseEngineering(false);
    }, 1200);
  };

  const handleAddNewTable = () => {
    if (!newTableName.trim()) return;
    const newTbl: TableEntity = {
      id: `tbl_${newTableName.toLowerCase()}`,
      schema: newTableSchema.toUpperCase(),
      name: newTableName.toUpperCase(),
      comment: newTableComment || 'Tabla generada por el diseñador de esquemas',
      tablespace: 'TS_APP_DATA',
      rowCount: 0,
      sizeMb: 0.1,
      x: 200,
      y: 200,
      columns: [
        { name: 'ID_' + newTableName.toUpperCase(), type: 'NUMBER(12)', isPk: true, isNullable: false },
        { name: 'CODIGO', type: 'VARCHAR2(50)', isUnique: true, isNullable: false },
        { name: 'DESCRIPCION', type: 'VARCHAR2(255)', isNullable: true },
        { name: 'FECHA_CREACION', type: 'TIMESTAMP', isNullable: false },
        { name: 'ESTATUS', type: 'VARCHAR2(20)', isNullable: false },
      ],
    };
    setTables((prev) => [...prev, newTbl]);
    setSelectedTableId(newTbl.id);
    setIsAddingTable(false);
    setNewTableName('');
    setNewTableComment('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 select-none animate-in fade-in duration-150">
      <div className={`${t.pageBg} border ${t.tableBorder} rounded-xl shadow-2xl w-full max-w-7xl h-[92vh] max-h-[860px] flex flex-col overflow-hidden`}>
        {/* Banner Header */}
        <div className={`${t.subnavBg} ${t.pageText} px-5 py-3 flex items-center justify-between border-b ${t.tableBorder} flex-shrink-0`}>
          <div className="flex items-center gap-3">
            <div className={`pr-3 border-r ${t.tableBorder} flex items-center shrink-0`}>
              <EngineLogo engine={host?.motor || 'ORACLE'} size="md" showText={false} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`font-bold text-sm ${t.isDark ? 'text-white' : 'text-[#002244]'}`}>
                  Modelado de Base de Datos & Diagramas ERD
                </h2>
                <span className={`text-[10px] ${t.cardInnerBg} ${t.pageText} border ${t.tableBorder} px-2 py-0.5 rounded font-mono font-bold`}>
                  {host ? `${host.db} (${host.motor})` : 'P_BIPDB (ORACLE 19c)'}
                </span>
              </div>
              <p className={`text-[11px] ${t.cardSubtext}`}>
                Diseñador de entidades, relaciones PK/FK, tipos de datos e ingeniería inversa de esquemas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReverseEngineer}
              disabled={isReverseEngineering}
              className={`px-3 py-1.5 rounded ${t.btnPrimary} text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all`}
              title="Importar esquema y relaciones desde la base de datos seleccionada"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isReverseEngineering ? 'animate-spin' : ''}`} />
              <span>{isReverseEngineering ? 'Extrayendo Catálogo...' : 'Ingeniería Inversa BD'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded text-current opacity-70 hover:opacity-100 hover:bg-black/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Action & Filter Toolbar */}
        <div className={`${t.cardInnerBg} border-b ${t.tableBorder} px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs flex-shrink-0`}>
          {/* View Modes */}
          <div className={`flex items-center gap-1 ${t.cardBg} p-1 rounded-lg border ${t.tableBorder}`}>
            <button
              onClick={() => setActiveViewMode('erd')}
              className={`px-3 py-1 rounded font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeViewMode === 'erd'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardSubtext} hover:${t.cardInnerBg}`
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Diagrama ERD Visual</span>
            </button>

            <button
              onClick={() => setActiveViewMode('ddl')}
              className={`px-3 py-1 rounded font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeViewMode === 'ddl'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardSubtext} hover:${t.cardInnerBg}`
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Generador DDL SQL</span>
            </button>

            <button
              onClick={() => setActiveViewMode('tables')}
              className={`px-3 py-1 rounded font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeViewMode === 'tables'
                  ? `${t.btnPrimary} text-white shadow-xs`
                  : `${t.cardSubtext} hover:${t.cardInnerBg}`
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Lista de Tablas ({tables.length})</span>
            </button>
          </div>

          {/* Schema Selector & Search */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className={`flex items-center gap-1 ${t.cardBg} border ${t.tableBorder} px-2 py-1 rounded`}>
              <span className={`text-[11px] font-bold ${t.cardMetric}`}>Esquema:</span>
              <select
                value={selectedSchemaFilter}
                onChange={(e) => setSelectedSchemaFilter(e.target.value)}
                className={`bg-transparent text-xs font-bold ${t.pageText} focus:outline-none cursor-pointer`}
              >
                <option value="TODOS">Todos los Esquemas</option>
                {schemas.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <Search className={`w-3.5 h-3.5 ${t.cardSubtext} absolute left-2.5 top-1/2 -translate-y-1/2`} />
              <input
                type="text"
                placeholder="Buscar tabla o columna..."
                value={searchTableQuery}
                onChange={(e) => setSearchTableQuery(e.target.value)}
                className={`${t.cardBg} border ${t.tableBorder} rounded pl-8 pr-3 py-1 text-xs ${t.pageText} w-48 focus:outline-none`}
              />
            </div>

            <button
              onClick={() => setIsAddingTable(true)}
              className={`px-2.5 py-1 ${t.btnPrimary} text-white font-bold rounded flex items-center gap-1 cursor-pointer transition-all shadow-xs`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva Tabla</span>
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden min-h-0">
          {/* VIEW 1: ERD DIAGRAM VIEW */}
          {activeViewMode === 'erd' && (
            <div className={`flex-1 flex flex-col md:flex-row overflow-hidden min-h-0 ${t.cardInnerBg}`}>
              {/* ERD Canvas */}
              <div className="flex-1 relative overflow-auto p-6 scrollbar-thin">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
                  {filteredTables.map((table) => {
                    const isSelected = selectedTableId === table.id;
                    return (
                      <div
                        key={table.id}
                        onClick={() => setSelectedTableId(table.id)}
                        className={`${t.cardBg} rounded-lg border-2 shadow-xs transition-all duration-150 cursor-pointer overflow-hidden flex flex-col ${
                          isSelected
                            ? `border-current ring-2 ring-emerald-500/40 shadow-md scale-[1.01]`
                            : `${t.tableBorder} hover:border-current`
                        }`}
                      >
                        {/* Table Card Header */}
                        <div
                          className={`px-3.5 py-2 flex items-center justify-between border-b ${t.tableBorder} ${
                            isSelected ? `${t.subnavBg} ${t.pageText}` : `${t.cardInnerBg} ${t.cardMetric}`
                          }`}
                        >
                          <div className="truncate">
                            <span className="text-[9.5px] uppercase font-bold tracking-wider opacity-75 block">
                              {table.schema}
                            </span>
                            <span className="font-bold text-xs truncate flex items-center gap-1.5">
                              <TableIcon className="w-3.5 h-3.5 text-emerald-500" />
                              {table.name}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/10">
                            {table.columns.length} cols
                          </span>
                        </div>

                        {/* Column Items */}
                        <div className="p-2 space-y-1 max-h-56 overflow-y-auto font-mono text-[11px]">
                          {table.columns.map((col, idx) => (
                            <div
                              key={idx}
                              className={`flex items-center justify-between px-2 py-1 rounded ${t.pageBg} hover:${t.cardInnerBg} transition-colors`}
                            >
                              <div className="flex items-center gap-1.5 truncate">
                                {col.isPk && (
                                  <span title="Primary Key" className="text-amber-500 font-bold text-[10px]">
                                    🔑 PK
                                  </span>
                                )}
                                {col.isFk && (
                                  <span title={`Foreign Key to ${col.fkTarget}`} className="text-sky-500 font-bold text-[10px]">
                                    🔗 FK
                                  </span>
                                )}
                                {col.isUnique && (
                                  <span title="Unique Constraint" className="text-emerald-500 font-bold text-[10px]">
                                    ⚡ UIX
                                  </span>
                                )}
                                <span className={`truncate ${col.isPk ? `font-bold ${t.pageText}` : t.cardSubtext}`}>
                                  {col.name}
                                </span>
                              </div>
                              <span className={`text-[10px] ${t.cardSubtext} truncate ml-2`}>
                                {col.type}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Table Footer Info */}
                        <div className={`${t.cardInnerBg} border-t ${t.tableBorder} px-3 py-1.5 flex items-center justify-between text-[10px] ${t.cardSubtext}`}>
                          <span>{table.rowCount.toLocaleString()} filas</span>
                          <span>{table.sizeMb} MB</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Table Inspector Panel */}
              <div className={`w-full md:w-80 ${t.cardBg} border-l ${t.tableBorder} flex flex-col overflow-hidden select-none flex-shrink-0`}>
                <div className={`${t.cardInnerBg} border-b ${t.tableBorder} px-4 py-2.5 flex items-center justify-between flex-shrink-0`}>
                  <div>
                    <span className={`text-[10px] font-bold ${t.cardMetric} uppercase tracking-wider block`}>
                      PROPIEDADES DE ENTIDAD
                    </span>
                    <span className={`font-bold text-xs ${t.pageText}`}>
                      {selectedTable.schema}.{selectedTable.name}
                    </span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {/* Meta Specs */}
                  <div className={`${t.pageBg} p-3 rounded-lg border ${t.tableBorder} space-y-1.5 text-xs`}>
                    <div className="flex justify-between">
                      <span className={t.cardSubtext}>Esquema Propietario:</span>
                      <strong className={`${t.cardMetric} font-mono`}>{selectedTable.schema}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className={t.cardSubtext}>Tablespace Físico:</span>
                      <strong className={`${t.cardMetric} font-mono`}>{selectedTable.tablespace}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className={t.cardSubtext}>Registros Estimados:</span>
                      <strong className={`${t.pageText} font-mono`}>{selectedTable.rowCount.toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className={t.cardSubtext}>Tamaño de Segmento:</span>
                      <strong className={`${t.pageText} font-mono`}>{selectedTable.sizeMb} MB</strong>
                    </div>
                  </div>

                  {/* Relaciones FK */}
                  <div>
                    <h4 className={`text-xs font-bold ${t.cardMetric} mb-2 flex items-center gap-1`}>
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Relaciones & Llaves Foráneas</span>
                    </h4>
                    <div className="space-y-1.5">
                      {selectedTable.columns.filter((c) => c.isFk).length === 0 ? (
                        <p className={`text-[11px] ${t.cardSubtext} italic`}>
                          No tiene llaves foráneas salientes.
                        </p>
                      ) : (
                        selectedTable.columns
                          .filter((c) => c.isFk)
                          .map((fk, i) => (
                            <div
                              key={i}
                              className={`p-2 rounded ${t.pageBg} border ${t.tableBorder} text-xs ${t.pageText} space-y-0.5`}
                            >
                              <div className="font-bold flex items-center justify-between">
                                <span>{fk.name}</span>
                                <ChevronRight className="w-3 h-3 text-sky-500" />
                              </div>
                              <div className="font-mono text-[10px] text-sky-500">
                                Referencia a: <strong>{fk.fkTarget}</strong>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>

                  {/* Description Comment */}
                  <div>
                    <label className={`block text-xs font-bold ${t.cardMetric} mb-1`}>
                      Descripción del Objeto
                    </label>
                    <p className={`text-xs ${t.cardSubtext} ${t.pageBg} p-2.5 rounded border ${t.tableBorder} leading-relaxed`}>
                      {selectedTable.comment}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: DDL CODE GENERATOR */}
          {activeViewMode === 'ddl' && (
            <div className={`flex-1 flex flex-col overflow-hidden p-4 space-y-3 ${t.cardBg}`}>
              <div className="flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold ${t.cardMetric} flex items-center gap-1.5`}>
                    <FileCode className="w-4 h-4 text-emerald-500" />
                    Sentencias DDL Generadas ({tables.length} Tablas)
                  </span>
                  <div className={`flex items-center gap-1 ${t.cardInnerBg} px-2 py-1 rounded border ${t.tableBorder}`}>
                    <span className={`text-[11px] ${t.cardSubtext}`}>Dialecto:</span>
                    <select
                      value={ddlDialect}
                      onChange={(e) => setDdlDialect(e.target.value as EngineType)}
                      className={`bg-transparent text-xs font-bold ${t.pageText} focus:outline-none cursor-pointer`}
                    >
                      <option value="ORACLE">Oracle PL/SQL</option>
                      <option value="POSTGRESQL">PostgreSQL</option>
                      <option value="MYSQL">MySQL / MariaDB</option>
                      <option value="SQL SERVER">SQL Server T-SQL</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyDdl}
                    className={`px-3 py-1.5 rounded ${t.btnPrimary} text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs`}
                  >
                    {copiedDdl ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedDdl ? 'Copiado al Portapapeles' : 'Copiar DDL'}</span>
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto bg-[#0a1811] p-4 rounded-lg border border-[#2e5c3a] font-mono text-xs text-[#a0f0d0] leading-relaxed scrollbar-thin">
                <pre className="whitespace-pre-wrap">{generatedDdl}</pre>
              </div>
            </div>
          )}

          {/* VIEW 3: TABULAR LIST VIEW */}
          {activeViewMode === 'tables' && (
            <div className={`flex-1 overflow-auto p-4 ${t.cardBg}`}>
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className={`${t.subnavBg} border-b ${t.tableBorder} ${t.pageText} text-left`}>
                    <th className="p-2.5">Esquema</th>
                    <th className="p-2.5">Nombre Tabla</th>
                    <th className="p-2.5">Columnas</th>
                    <th className="p-2.5">Tablespace</th>
                    <th className="p-2.5">Filas Est.</th>
                    <th className="p-2.5">Tamaño (MB)</th>
                    <th className="p-2.5">Comentarios</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${t.tableBorder}`}>
                  {filteredTables.map((tItem) => (
                    <tr key={tItem.id} className={`hover:${t.cardInnerBg} transition-colors`}>
                      <td className={`p-2.5 font-bold ${t.cardMetric}`}>{tItem.schema}</td>
                      <td className={`p-2.5 font-mono font-bold ${t.pageText}`}>{tItem.name}</td>
                      <td className={`p-2.5 ${t.cardSubtext}`}>{tItem.columns.length} columnas</td>
                      <td className={`p-2.5 font-mono ${t.cardSubtext}`}>{tItem.tablespace}</td>
                      <td className={`p-2.5 font-mono ${t.pageText}`}>{tItem.rowCount.toLocaleString()}</td>
                      <td className={`p-2.5 font-mono ${t.pageText}`}>{tItem.sizeMb} MB</td>
                      <td className={`p-2.5 ${t.cardSubtext} truncate max-w-xs`}>{tItem.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal: New Table Creation Drawer */}
        {isAddingTable && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className={`${t.cardBg} rounded-xl border ${t.tableBorder} shadow-2xl w-full max-w-md p-5 space-y-4`}>
              <div className={`flex items-center justify-between border-b ${t.tableBorder} pb-2.5`}>
                <h3 className={`text-sm font-bold ${t.cardMetric} flex items-center gap-1.5`}>
                  <Plus className="w-4 h-4" /> Nueva Entidad / Tabla
                </h3>
                <button
                  onClick={() => setIsAddingTable(false)}
                  className={`${t.cardSubtext} hover:${t.pageText} cursor-pointer`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className={`block font-bold ${t.cardMetric} mb-1`}>Nombre de la Tabla *</label>
                  <input
                    type="text"
                    value={newTableName}
                    onChange={(e) => setNewTableName(e.target.value)}
                    placeholder="BITACORA_TRANSFERENCIAS"
                    className={`w-full ${t.pageBg} border ${t.tableBorder} rounded px-3 py-1.5 font-mono uppercase ${t.pageText}`}
                  />
                </div>

                <div>
                  <label className={`block font-bold ${t.cardMetric} mb-1`}>Esquema Propietario</label>
                  <input
                    type="text"
                    value={newTableSchema}
                    onChange={(e) => setNewTableSchema(e.target.value)}
                    placeholder="FACTURACION"
                    className={`w-full ${t.pageBg} border ${t.tableBorder} rounded px-3 py-1.5 font-mono uppercase ${t.pageText}`}
                  />
                </div>

                <div>
                  <label className={`block font-bold ${t.cardMetric} mb-1`}>Descripción / Propósito</label>
                  <textarea
                    rows={2}
                    value={newTableComment}
                    onChange={(e) => setNewTableComment(e.target.value)}
                    placeholder="Registro de auditoría y movimientos de inventario..."
                    className={`w-full ${t.pageBg} border ${t.tableBorder} rounded px-3 py-1.5 ${t.pageText}`}
                  />
                </div>
              </div>

              <div className={`flex items-center justify-end gap-2 pt-2 border-t ${t.tableBorder}`}>
                <button
                  onClick={() => setIsAddingTable(false)}
                  className={`px-3 py-1.5 rounded border ${t.tableBorder} ${t.pageText} text-xs font-semibold cursor-pointer`}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddNewTable}
                  disabled={!newTableName.trim()}
                  className={`px-4 py-1.5 rounded ${t.btnPrimary} text-white text-xs font-bold disabled:opacity-50 cursor-pointer shadow-xs`}
                >
                  Crear Entidad
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
