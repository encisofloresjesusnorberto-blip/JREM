import { Host } from '../types';

export interface MonthlyMetricPoint {
  month: string;
  year: number;
  label: string;
  dataSizeGB: number;
  indexSizeGB: number;
  tempUndoSizesGB: number;
  totalSizeGB: number;
  growthRatePct: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  tps: number;
  iops: number;
  cacheHitRatio: number;
  activeSessionsPeak: number;
  cpuAvgPct: number;
  isProjected?: boolean;
}

export interface CapacityPlanSummary {
  currentTotalGB: number;
  allocatedCapacityGB: number;
  freeSpaceGB: number;
  usedPct: number;
  avgMonthlyGrowthGB: number;
  cagrPct: number;
  daysTo85Pct: number;
  daysToFull: number;
  exhaustionDateStr: string;
  recommendedAction: string;
  topGrowingTables: { table: string; schema: string; sizeGB: number; growthMonthlyGB: number }[];
}

export function generateHistoricalMetricsForHost(host: Host): {
  history: MonthlyMetricPoint[];
  capacityPlan: CapacityPlanSummary;
} {
  // Parse base size from host.peso_db (e.g. "850 GB", "2.35 TB", "120 GB")
  let baseGB = 500;
  const peso = ((host && host.peso_db) || '').toUpperCase();
  if (peso.includes('TB')) {
    const num = parseFloat(peso.replace('TB', '').trim()) || 2.0;
    baseGB = num * 1024;
  } else if (peso.includes('GB')) {
    baseGB = parseFloat(peso.replace('GB', '').trim()) || 500;
  }

  // Base latency from engine
  let baseLatency = 4.2;
  let baseTps = 1200;
  if (host.motor === 'ORACLE') {
    baseLatency = 3.4;
    baseTps = 2400;
  } else if (host.motor === 'POSTGRESQL') {
    baseLatency = 2.8;
    baseTps = 1800;
  } else if (host.motor === 'SQL SERVER') {
    baseLatency = 3.9;
    baseTps = 2100;
  } else if (host.motor === 'MONGODB') {
    baseLatency = 1.9;
    baseTps = 3500;
  } else {
    baseLatency = 3.1;
    baseTps = 1500;
  }

  const months = [
    'Sep 2025', 'Oct 2025', 'Nov 2025', 'Dic 2025',
    'Ene 2026', 'Feb 2026', 'Mar 2026', 'Abr 2026',
    'May 2026', 'Jun 2026', 'Jul 2026', 'Ago 2026',
    // Projections
    'Sep 2026 (P)', 'Oct 2026 (P)', 'Nov 2026 (P)', 'Dic 2026 (P)',
    'Ene 2027 (P)', 'Feb 2027 (P)', 'Mar 2027 (P)', 'Abr 2027 (P)'
  ];

  const history: MonthlyMetricPoint[] = [];
  const startRatio = 0.72; // 12 months ago was ~72% of current size
  const startSize = baseGB * startRatio;
  const monthlyStep = (baseGB - startSize) / 11;

  months.forEach((m, idx) => {
    const isProj = idx >= 12;
    const effectiveIndex = idx;
    const calculatedTotal = isProj 
      ? baseGB + (monthlyStep * 1.15 * (idx - 11))
      : startSize + (monthlyStep * effectiveIndex);
    
    // Add seasonal variations
    const variance = Math.sin(idx * 0.8) * (baseGB * 0.015);
    const totalGB = Math.max(10, Math.round((calculatedTotal + variance) * 10) / 10);
    
    const dataSize = Math.round(totalGB * 0.74 * 10) / 10;
    const indexSize = Math.round(totalGB * 0.18 * 10) / 10;
    const tempUndoSizes = Math.round((totalGB - dataSize - indexSize) * 10) / 10;

    const prevSize = idx > 0 ? history[idx - 1].totalSizeGB : totalGB * 0.97;
    const growthRate = Math.round(((totalGB - prevSize) / prevSize) * 1000) / 10;

    // Latency slightly increases with volume, but improves with indexing
    const latFactor = 1 + (idx * 0.018) + (Math.cos(idx) * 0.05);
    const avgLat = Math.round(baseLatency * latFactor * 10) / 10;
    const p95Lat = Math.round(avgLat * 2.3 * 10) / 10;
    const p99Lat = Math.round(avgLat * 4.1 * 10) / 10;
    const tps = Math.round(baseTps * (1 + (idx * 0.02) + (Math.sin(idx) * 0.08)));
    const iops = Math.round(tps * 1.85);
    const cacheHit = Math.min(99.9, Math.round((98.2 + Math.sin(idx * 0.5) * 1.2) * 10) / 10);
    const activeSessions = Math.round(35 + (idx * 1.4) + Math.cos(idx * 2) * 8);
    const cpuAvg = Math.min(95, Math.round(38 + (idx * 1.1) + Math.sin(idx) * 7));

    history.push({
      month: m,
      year: idx < 4 ? 2025 : idx < 16 ? 2026 : 2027,
      label: m,
      dataSizeGB: dataSize,
      indexSizeGB: indexSize,
      tempUndoSizesGB: tempUndoSizes,
      totalSizeGB: totalGB,
      growthRatePct: growthRate,
      avgLatencyMs: avgLat,
      p95LatencyMs: p95Lat,
      p99LatencyMs: p99Lat,
      tps,
      iops,
      cacheHitRatio: cacheHit,
      activeSessionsPeak: activeSessions,
      cpuAvgPct: cpuAvg,
      isProjected: isProj,
    });
  });

  // Capacity Plan calculations
  const allocatedCapacity = Math.round(baseGB * 1.45);
  const freeSpace = Math.max(0, Math.round((allocatedCapacity - baseGB) * 10) / 10);
  const usedPct = Math.min(100, Math.round((baseGB / allocatedCapacity) * 1000) / 10);
  const avgMonthlyGrowth = Math.round(monthlyStep * 10) / 10;
  const cagr = Math.round(((baseGB / startSize) - 1) * 1000) / 10;

  // Days to 85% and 100%
  const threshold85GB = allocatedCapacity * 0.85;
  const remainingTo85 = Math.max(0, threshold85GB - baseGB);
  const dailyGrowth = avgMonthlyGrowth / 30.4;
  const daysTo85 = dailyGrowth > 0 ? Math.round(remainingTo85 / dailyGrowth) : 999;
  const daysToFull = dailyGrowth > 0 ? Math.round(freeSpace / dailyGrowth) : 999;

  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + daysToFull);
  const exhaustionDateStr = targetDate.toLocaleDateString('es-ES', {
    month: 'long',
    year: 'numeric',
  });

  let recommendedAction = 'Capacidad saludable. Continuar monitoreo de retención y respaldos.';
  if (daysTo85 < 60) {
    recommendedAction = 'CRÍTICO: Solicitar ampliación de LUN/Datafiles de almacenamiento antes de 60 días.';
  } else if (daysTo85 < 180) {
    recommendedAction = 'PRECAUCIÓN: Planificar purga de históricos o aprovisionar +25% de Tablespaces en el Q4.';
  }

  const topGrowingTables = [
    { table: 'TRANSACTIONS_PART_2026', schema: 'APP_CORE', sizeGB: Math.round(baseGB * 0.22), growthMonthlyGB: Math.round(avgMonthlyGrowth * 0.35 * 10) / 10 },
    { table: 'AUDIT_LOG_TRAIL', schema: 'SYS_AUDIT', sizeGB: Math.round(baseGB * 0.14), growthMonthlyGB: Math.round(avgMonthlyGrowth * 0.22 * 10) / 10 },
    { table: 'CUSTOMER_EVENTS_JSON', schema: 'TELEMETRY', sizeGB: Math.round(baseGB * 0.09), growthMonthlyGB: Math.round(avgMonthlyGrowth * 0.16 * 10) / 10 },
    { table: 'INVOICE_DETAILS_HIST', schema: 'BILLING', sizeGB: Math.round(baseGB * 0.07), growthMonthlyGB: Math.round(avgMonthlyGrowth * 0.11 * 10) / 10 },
    { table: 'IDX_TRANS_DATE_STATUS', schema: 'APP_CORE', sizeGB: Math.round(baseGB * 0.05), growthMonthlyGB: Math.round(avgMonthlyGrowth * 0.08 * 10) / 10 },
  ];

  return {
    history,
    capacityPlan: {
      currentTotalGB: Math.round(baseGB * 10) / 10,
      allocatedCapacityGB: allocatedCapacity,
      freeSpaceGB: freeSpace,
      usedPct,
      avgMonthlyGrowthGB: avgMonthlyGrowth,
      cagrPct: cagr,
      daysTo85Pct: daysTo85,
      daysToFull,
      exhaustionDateStr,
      recommendedAction,
      topGrowingTables,
    },
  };
}
