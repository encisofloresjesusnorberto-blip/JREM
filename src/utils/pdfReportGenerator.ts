import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Host } from '../types';
import {
  getMockTablespaces,
  getMockTopSql,
  getMockActiveSessions,
  getMockBackupJobs,
  getMockParameters,
  getMockHealthScores,
} from '../data/databaseDiagnosticsData';
import { generateHistoricalMetricsForHost } from '../data/historicalMetricsData';

export interface PdfReportOptions {
  includeHistorical?: boolean;
  includeSql?: boolean;
  includeStorage?: boolean;
  includeBackups?: boolean;
  includeParameters?: boolean;
}

export function generateDatabaseDiagnosticPdf(
  host: Host,
  options: PdfReportOptions = {
    includeHistorical: true,
    includeSql: true,
    includeStorage: true,
    includeBackups: true,
    includeParameters: true,
  }
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const primaryColor: [number, number, number] = [26, 58, 42]; // #1a3a2a (Forest Slate)
  const accentColor: [number, number, number] = [35, 107, 66]; // #236b42 (Green)

  const tablespaces = getMockTablespaces(host);
  const topSql = getMockTopSql(host);
  const activeSessions = getMockActiveSessions(host);
  const backups = getMockBackupJobs(host);
  const parameters = getMockParameters(host).slice(0, 10);
  const healthDomains = getMockHealthScores(host);
  const overallScore = Math.round(
    healthDomains.reduce((acc, curr) => acc + curr.score, 0) / (healthDomains.length || 1)
  );
  const { history, capacityPlan } = generateHistoricalMetricsForHost(host);

  // Helper for adding headers on subsequent pages
  const addHeaderDecoration = () => {
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, pageWidth, 18, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('JREM DBA ENTERPRISE v4.0 - REPORTE DE DIAGNÓSTICO INTEGRAL', 14, 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(`BD: ${host.db} | ${host.ip} | ${host.ambiente}`, pageWidth - 14, 11, { align: 'right' });
  };

  // Helper for footer on all pages
  const addFooterDecoration = (pageNumber: number, totalPages: number) => {
    doc.setDrawColor(174, 208, 180);
    doc.setLineWidth(0.5);
    doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Generado por JREM DBA Diagnostic System · Fecha: ${new Date().toLocaleString('es-ES')}`,
      14,
      pageHeight - 7
    );
    doc.text(`Página ${pageNumber} de ${totalPages}`, pageWidth - 14, pageHeight - 7, { align: 'right' });
  };

  // ================= PAGE 1: COVER & EXECUTIVE SUMMARY =================
  // Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 42, 'F');

  // Green accent bar
  doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
  doc.rect(0, 42, pageWidth, 3, 'F');

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('REPORTE EJECUTIVO DE DIAGNÓSTICO & CAPACIDAD', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(160, 240, 208);
  doc.text(`Consola de Administración de Base de Datos · Motor: ${host.motor} · Ambiente: ${host.ambiente}`, 14, 26);
  doc.text(`Instancia: ${host.db} (${host.hostname}) · IP: ${host.ip}`, 14, 33);

  // Metadata Card Block
  let currentY = 54;
  doc.setFillColor(244, 250, 245);
  doc.setDrawColor(174, 208, 180);
  doc.roundedRect(14, currentY, pageWidth - 28, 36, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(26, 58, 42);
  doc.text('DATOS DE ARQUITECTURA & SISTEMA:', 18, currentY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);

  // Col 1
  doc.text(`• Base de Datos: ${host.db}`, 18, currentY + 14);
  doc.text(`• Versión: ${host.version}`, 18, currentY + 20);
  doc.text(`• Servidor / Host: ${host.hostname}`, 18, currentY + 26);
  doc.text(`• Sistema Operativo: ${host.so}`, 18, currentY + 32);

  // Col 2
  const midX = 110;
  doc.text(`• Rol DB / Modo: ${host.db_role || 'PRIMARY'} (${host.open_mode || 'READ WRITE'})`, midX, currentY + 14);
  doc.text(`• Alta Disponibilidad: ${host.ha}`, midX, currentY + 20);
  doc.text(`• Tamaño Total: ${host.peso_db}`, midX, currentY + 26);
  doc.text(`• Archive Log: ${host.archive_log || 'ENABLED'}`, midX, currentY + 32);

  currentY += 44;

  // Executive KPI Cards (4 summary cards)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(26, 58, 42);
  doc.text('1. RESUMEN EJECUTIVO & INDICADORES CLAVE (KPIs)', 14, currentY);
  currentY += 6;

  const cardW = (pageWidth - 28 - 9) / 4;
  const cardH = 22;

  // KPI 1: Health Score
  doc.setFillColor(235, 248, 240);
  doc.setDrawColor(163, 226, 187);
  doc.roundedRect(14, currentY, cardW, cardH, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(45, 138, 86);
  doc.text('Health Score Global', 18, currentY + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(21, 122, 54);
  doc.text(`${overallScore}%`, 18, currentY + 15);
  doc.setFontSize(6.5);
  doc.text('Estado Operativo Óptimo', 18, currentY + 19);

  // KPI 2: Latency P95
  const kpi2X = 14 + cardW + 3;
  doc.setFillColor(240, 249, 255);
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(kpi2X, currentY, cardW, cardH, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(3, 105, 161);
  doc.text('Latencia P95 Media', kpi2X + 4, currentY + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(2, 132, 199);
  doc.text(`${history[11]?.p95LatencyMs || 7.8} ms`, kpi2X + 4, currentY + 15);
  doc.setFontSize(6.5);
  doc.text('SLA < 15ms Cumplido', kpi2X + 4, currentY + 19);

  // KPI 3: Storage Runway
  const kpi3X = kpi2X + cardW + 3;
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(253, 230, 138);
  doc.roundedRect(kpi3X, currentY, cardW, cardH, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(180, 83, 9);
  doc.text('Capacidad (Días al 85%)', kpi3X + 4, currentY + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(217, 119, 6);
  doc.text(`${capacityPlan.daysTo85Pct} Días`, kpi3X + 4, currentY + 15);
  doc.setFontSize(6.5);
  doc.text(`Agotamiento: ${capacityPlan.exhaustionDateStr}`, kpi3X + 4, currentY + 19);

  // KPI 4: Cache Hit Ratio
  const kpi4X = kpi3X + cardW + 3;
  doc.setFillColor(245, 243, 255);
  doc.setDrawColor(221, 214, 254);
  doc.roundedRect(kpi4X, currentY, cardW, cardH, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(109, 40, 217);
  doc.text('Buffer Cache Hit Ratio', kpi4X + 4, currentY + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(124, 58, 237);
  doc.text(`${history[11]?.cacheHitRatio || 98.6}%`, kpi4X + 4, currentY + 15);
  doc.setFontSize(6.5);
  doc.text('Eficiencia de Memoria Alta', kpi4X + 4, currentY + 19);

  currentY += 29;

  // Capacity Plan Recommendation Box
  doc.setFillColor(244, 250, 245);
  doc.setDrawColor(174, 208, 180);
  doc.roundedRect(14, currentY, pageWidth - 28, 16, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(35, 107, 66);
  doc.text('RECOMENDACIÓN DE PLANIFICACIÓN DE CAPACIDAD:', 18, currentY + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text(capacityPlan.recommendedAction, 18, currentY + 11.5);

  currentY += 22;

  // 2. Storage Allocations Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(26, 58, 42);
  doc.text('2. ESTADO DE ALMACENAMIENTO & TABLESPACES', 14, currentY);
  currentY += 4;

  const storageRows = tablespaces.slice(0, 7).map((ts) => [
    ts.name,
    ts.status,
    `${ts.totalMb.toLocaleString()} MB`,
    `${ts.usedMb.toLocaleString()} MB`,
    `${ts.freeMb.toLocaleString()} MB`,
    `${ts.usedPercent}%`,
    ts.autoextend ? 'SÍ (Ilimitado)' : 'NO',
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['Tablespace / Filegroup', 'Estado', 'Tamaño Total', 'Usado', 'Libre', '% Usado', 'Autoextend']],
    body: storageRows,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 2, font: 'helvetica' },
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: { fillColor: [248, 252, 249] },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 42 },
      5: { halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 14, right: 14 },
  });

  // ================= PAGE 2: HISTORICAL METRICS & SQL PERFORMANCE =================
  doc.addPage();
  addHeaderDecoration();
  currentY = 26;

  // 3. Historical Trends & Latency Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(26, 58, 42);
  doc.text('3. MÉTRICAS HISTÓRICAS MENSUALES & TENDENCIA DE CRECIMIENTO', 14, currentY);
  currentY += 4;

  const historyRows = history.slice(0, 12).map((pt) => [
    pt.month,
    `${pt.totalSizeGB} GB`,
    `${pt.dataSizeGB} GB`,
    `${pt.indexSizeGB} GB`,
    `${pt.growthRatePct > 0 ? '+' : ''}${pt.growthRatePct}%`,
    `${pt.avgLatencyMs} ms`,
    `${pt.p95LatencyMs} ms`,
    `${pt.tps} TPS`,
    `${pt.cacheHitRatio}%`,
    `${pt.cpuAvgPct}%`,
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['Mes', 'Total GB', 'Datos', 'Índices', 'Crec. %', 'Lat. Media', 'Lat. P95', 'TPS', 'Cache %', 'CPU %']],
    body: historyRows,
    theme: 'grid',
    styles: { fontSize: 7, cellPadding: 1.8, font: 'helvetica' },
    headStyles: {
      fillColor: accentColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: { fillColor: [248, 252, 249] },
    columnStyles: {
      0: { fontStyle: 'bold' },
      1: { fontStyle: 'bold', halign: 'right' },
      4: { halign: 'right', textColor: [21, 122, 54] },
      5: { halign: 'right' },
      6: { halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // Top Growing Segments
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(26, 58, 42);
  doc.text('SEGMENTOS Y TABLAS CON MAYOR CRECIMIENTO MENSUAL:', 14, currentY);
  currentY += 4;

  const growingRows = capacityPlan.topGrowingTables.map((t) => [
    t.schema,
    t.table,
    `${t.sizeGB} GB`,
    `+${t.growthMonthlyGB} GB / mes`,
    `${Math.round((t.growthMonthlyGB / capacityPlan.avgMonthlyGrowthGB) * 100)}% del total`,
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['Esquema / Owner', 'Nombre de Objeto / Tabla', 'Tamaño Actual', 'Tasa Mensual', 'Impacto en Crecimiento']],
    body: growingRows,
    theme: 'striped',
    styles: { fontSize: 7.5, cellPadding: 2, font: 'helvetica' },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // 4. Top SQL Statements
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(26, 58, 42);
  doc.text('4. SENTENCIAS TOP SQL POR TIEMPO TRANSCURRIDO & CONSUMO', 14, currentY);
  currentY += 4;

  const sqlRows = topSql.slice(0, 6).map((sql) => [
    sql.sqlId,
    sql.module || 'APP_CORE',
    `${sql.elapsedSec}s`,
    `${sql.cpuSec}s`,
    sql.executions.toLocaleString(),
    sql.bufferGets.toLocaleString(),
    sql.sqlText.length > 55 ? sql.sqlText.substring(0, 52) + '...' : sql.sqlText,
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['SQL ID', 'Módulo', 'Elapsed', 'CPU', 'Ejecuciones', 'Buffer Gets', 'Fragmento SQL']],
    body: sqlRows,
    theme: 'grid',
    styles: { fontSize: 7, cellPadding: 1.8, font: 'helvetica' },
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: { fillColor: [248, 252, 249] },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 24 },
      2: { fontStyle: 'bold', textColor: [204, 51, 0] },
      6: { cellWidth: 55, font: 'courier' },
    },
    margin: { left: 14, right: 14 },
  });

  // ================= PAGE 3: SESSIONS, BACKUPS & CONFIGURATION =================
  doc.addPage();
  addHeaderDecoration();
  currentY = 26;

  // 5. Active Sessions & Wait Events
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(26, 58, 42);
  doc.text('5. SESIONES ACTIVAS & EVENTOS DE ESPERA (LIVE DIAGNOSTIC)', 14, currentY);
  currentY += 4;

  const sessionRows = activeSessions.slice(0, 6).map((s) => [
    s.sidSerial,
    s.username,
    s.status,
    s.waitEvent,
    s.waitClass,
    `${s.secondsInWait}s`,
    s.program,
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['SID / Serial', 'Usuario', 'Estado', 'Evento de Espera', 'Wait Class', 'Espera', 'Programa / Cliente']],
    body: sessionRows,
    theme: 'grid',
    styles: { fontSize: 7, cellPadding: 1.8, font: 'helvetica' },
    headStyles: {
      fillColor: accentColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: { fillColor: [248, 252, 249] },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 24 },
      3: { textColor: [180, 83, 9] },
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // 6. Backups & Recovery Verification
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(26, 58, 42);
  doc.text('6. VERIFICACIÓN DE RESPALDOS & RECUPERABILIDAD (RMAN / NATIVE)', 14, currentY);
  currentY += 4;

  const backupRows = backups.slice(0, 5).map((b) => [
    `#${b.jobId}`,
    b.inputType,
    b.status,
    b.startTime,
    `${b.elapsedMinutes} min`,
    b.outputSize,
    b.pieceName.length > 30 ? b.pieceName.substring(0, 28) + '...' : b.pieceName,
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['ID Trabajo', 'Tipo Respaldo', 'Estado', 'Fecha Inicio', 'Duración', 'Tamaño', 'Archivo / Backup Piece']],
    body: backupRows,
    theme: 'grid',
    styles: { fontSize: 7, cellPadding: 1.8, font: 'helvetica' },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: { fillColor: [248, 252, 249] },
    columnStyles: {
      0: { fontStyle: 'bold' },
      2: { textColor: [21, 122, 54], fontStyle: 'bold' },
    },
    margin: { left: 14, right: 14 },
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // 7. Key Parameters Overview
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(26, 58, 42);
  doc.text('7. PARÁMETROS CRÍTICOS DE CONFIGURACIÓN & MEMORIA', 14, currentY);
  currentY += 4;

  const paramRows = parameters.slice(0, 7).map((p) => [
    p.name,
    p.value,
    p.isDefault ? 'DEFAULT' : 'CUSTOM',
    p.description.length > 55 ? p.description.substring(0, 52) + '...' : p.description,
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['Nombre Parámetro', 'Valor Configurado', 'Origen', 'Descripción']],
    body: paramRows,
    theme: 'striped',
    styles: { fontSize: 7, cellPadding: 1.8, font: 'helvetica' },
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { fontStyle: 'bold', font: 'courier', cellWidth: 45 },
      1: { fontStyle: 'bold', cellWidth: 40 },
    },
    margin: { left: 14, right: 14 },
  });

  // Apply footers to all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addFooterDecoration(i, totalPages);
  }

  // Save/Download PDF
  const filename = `Reporte_Diagnostico_${host.db}_${host.motor}_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
  return filename;
}
