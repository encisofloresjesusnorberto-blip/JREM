import { Host } from '../types';

export type HeatmapLevel = 'optimal' | 'moderate' | 'elevated' | 'critical';

export interface HostWorkloadTelemetry {
  hostId: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  cpuUsagePct: number;
  ramUsagePct: number;
  activeSessions: number;
  tps: number;
  heatScore: number; // 0 - 100
  heatLevel: HeatmapLevel;
  latencyTrend: 'up' | 'down' | 'stable';
  primaryBottleneck: string;
  statusLabel: string;
  colorTheme: {
    bgLight: string;
    bgBadge: string;
    text: string;
    border: string;
    dotColor: string;
    barColor: string;
    rowHighlight: string;
    badgeBorder: string;
  };
}

/**
 * Deterministic hash generator to keep telemetry realistic yet stable per host.
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Calculates current real-time workload telemetry and heat index for a given host.
 */
export function getHostWorkloadTelemetry(host: Host, jitterSeed = 0): HostWorkloadTelemetry {
  const hash = hashString(`${host.id}_${host.ip}_${host.db}_${host.motor}_${jitterSeed}`);

  // Base metrics based on status and environment
  let baseLatency = 4.2;
  let baseCpu = 28;
  let baseRam = 55;
  let baseSessions = 18;
  let baseTps = 850;

  // Environment multiplier
  if (host.ambiente === 'PROD') {
    baseCpu += 22;
    baseRam += 20;
    baseSessions += 45;
    baseTps += 1600;
  } else if (host.ambiente === 'QA') {
    baseCpu += 10;
    baseRam += 10;
    baseSessions += 15;
    baseTps += 400;
  }

  // Engine characteristics
  if (host.motor === 'MONGODB') {
    baseLatency = 1.8;
    baseTps *= 1.8;
  } else if (host.motor === 'POSTGRESQL') {
    baseLatency = 2.9;
  } else if (host.motor === 'SQL SERVER') {
    baseLatency = 3.6;
  }

  // Inject known critical/warn nodes from status
  if (host.status === 'error') {
    baseLatency += 48 + (hash % 35);
    baseCpu = 86 + (hash % 12);
    baseRam = 88 + (hash % 10);
    baseSessions += 120 + (hash % 80);
  } else if (host.status === 'warn') {
    baseLatency += 22 + (hash % 18);
    baseCpu = 68 + (hash % 18);
    baseRam = 74 + (hash % 16);
    baseSessions += 60 + (hash % 40);
  } else {
    // Healthy variation
    baseLatency += ((hash % 70) / 10);
    baseCpu += (hash % 28);
    baseRam += (hash % 25);
    baseSessions += (hash % 25);
    baseTps += (hash % 800);
  }

  // Specific high-profile database overrides for rich demonstration
  if (host.db === 'P_BIPDB' || host.db === 'P_PRD1DB') {
    baseLatency = 34.5 + (hash % 12);
    baseCpu = 78 + (hash % 14);
    baseSessions = 185 + (hash % 30);
  } else if (host.db === 'MONITORDB' || host.db === 'D_DEV1DB') {
    baseLatency = 2.1 + (hash % 10) / 10;
    baseCpu = 19 + (hash % 10);
  }

  const avgLatencyMs = Number(Math.max(0.8, baseLatency).toFixed(1));
  const p95LatencyMs = Number((avgLatencyMs * (1.6 + ((hash % 40) / 100))).toFixed(1));
  const cpuUsagePct = Math.min(99, Math.max(8, Math.round(baseCpu)));
  const ramUsagePct = Math.min(99, Math.max(20, Math.round(baseRam)));
  const activeSessions = Math.max(2, Math.round(baseSessions));
  const tps = Math.max(50, Math.round(baseTps));

  // Compute composite Heat Score (0 - 100)
  // Weight: 45% Latency factor, 35% CPU factor, 20% Session load
  const latencyFactor = Math.min(100, (avgLatencyMs / 55) * 100);
  const cpuFactor = cpuUsagePct;
  const sessionFactor = Math.min(100, (activeSessions / 150) * 100);
  const heatScore = Math.min(100, Math.round(latencyFactor * 0.45 + cpuFactor * 0.35 + sessionFactor * 0.2));

  // Categorize Heatmap Level
  let heatLevel: HeatmapLevel = 'optimal';
  let statusLabel = 'Óptimo';
  let primaryBottleneck = 'Ninguno (SLA en rango)';
  let colorTheme = {
    bgLight: 'bg-[#f0fdf4]',
    bgBadge: 'bg-[#dcfce7]',
    text: 'text-[#15803d]',
    border: 'border-[#86efac]',
    dotColor: 'bg-[#22c55e]',
    barColor: '#22c55e',
    rowHighlight: 'hover:bg-[#f0fdf4]',
    badgeBorder: 'border-[#bbf7d0]',
  };

  if (heatScore >= 80 || avgLatencyMs >= 45 || cpuUsagePct >= 88) {
    heatLevel = 'critical';
    statusLabel = 'Latencia Crítica';
    primaryBottleneck = cpuUsagePct > 85 ? 'Saturación de CPU & Threads' : 'Alta contención de I/O en Disco';
    colorTheme = {
      bgLight: 'bg-[#fef2f2]',
      bgBadge: 'bg-[#fee2e2]',
      text: 'text-[#b91c1c]',
      border: 'border-[#fca5a5]',
      dotColor: 'bg-[#ef4444]',
      barColor: '#ef4444',
      rowHighlight: 'bg-[#fef2f2]/80 hover:bg-[#fee2e2]',
      badgeBorder: 'border-[#fca5a5]',
    };
  } else if (heatScore >= 60 || avgLatencyMs >= 22 || cpuUsagePct >= 72) {
    heatLevel = 'elevated';
    statusLabel = 'Carga Elevada';
    primaryBottleneck = 'Picos de ejecución SQL & Locks';
    colorTheme = {
      bgLight: 'bg-[#fff7ed]',
      bgBadge: 'bg-[#ffedd5]',
      text: 'text-[#c2410c]',
      border: 'border-[#fdba74]',
      dotColor: 'bg-[#f97316]',
      barColor: '#f97316',
      rowHighlight: 'bg-[#fff7ed]/60 hover:bg-[#ffedd5]',
      badgeBorder: 'border-[#fdba74]',
    };
  } else if (heatScore >= 38 || avgLatencyMs >= 10 || cpuUsagePct >= 50) {
    heatLevel = 'moderate';
    statusLabel = 'Carga Moderada';
    primaryBottleneck = 'Actividad balanceada';
    colorTheme = {
      bgLight: 'bg-[#fefce8]',
      bgBadge: 'bg-[#fef9c3]',
      text: 'text-[#a16207]',
      border: 'border-[#fde047]',
      dotColor: 'bg-[#eab308]',
      barColor: '#eab308',
      rowHighlight: 'bg-[#fefce8]/40 hover:bg-[#fef9c3]',
      badgeBorder: 'border-[#fde047]',
    };
  }

  const trends: ('up' | 'down' | 'stable')[] = ['stable', 'up', 'down', 'stable'];
  const latencyTrend = trends[hash % trends.length];

  return {
    hostId: host.id,
    avgLatencyMs,
    p95LatencyMs,
    cpuUsagePct,
    ramUsagePct,
    activeSessions,
    tps,
    heatScore,
    heatLevel,
    latencyTrend,
    primaryBottleneck,
    statusLabel,
    colorTheme,
  };
}
