"""
JREM DBA Enterprise v4.0 - Live Telemetry & Heatmap Engine
Computes real-time workload, latencies, CPU, TPS, and Heatmap levels.
"""

from dataclasses import dataclass
from typing import Dict, List, Literal
from .models import Host, HeatmapLevel

@dataclass
class HostWorkloadTelemetry:
    avg_latency_ms: float
    p95_latency_ms: float
    cpu_usage_pct: int
    ram_usage_pct: int
    active_sessions: int
    tps: int
    heat_score: int
    heat_level: HeatmapLevel
    status_label: str
    primary_bottleneck: str
    latency_trend: Literal['up', 'down', 'stable']

def calculate_workload_telemetry(host: Host, seed: int = 0) -> HostWorkloadTelemetry:
    """Deterministic, highly realistic telemetry simulator based on host ID and engine."""
    h_id = host.id
    
    # Base profiles
    if h_id == 1:  # P_BIPDB (High load, elevated/critical)
        avg_lat = 41.5 + (seed % 5) * 1.8
        p95_lat = 89.2 + (seed % 4) * 2.1
        cpu = 84 + (seed % 3) * 2
        ram = 89
        sessions = 142 + (seed % 7)
        tps = 4820
        bottleneck = "Row Cache Lock / Contención Enqueue TX"
        trend = 'up'
    elif h_id == 4:  # P_PRD1DB (Exadata under heavy load)
        avg_lat = 58.4 + (seed % 3) * 1.5
        p95_lat = 124.0 + (seed % 5) * 3.0
        cpu = 92
        ram = 94
        sessions = 310
        tps = 8950
        bottleneck = "Cell Multiblock Read / IO Saturation"
        trend = 'up'
    elif h_id == 2:  # ORA11G_CORE
        avg_lat = 32.2 + (seed % 3)
        p95_lat = 64.1
        cpu = 71
        ram = 78
        sessions = 88
        tps = 1450
        bottleneck = "Direct Path Read Temp / Sort Overflow"
        trend = 'stable'
    elif h_id == 7:  # MARIA10_PORTAL
        avg_lat = 28.4
        p95_lat = 52.0
        cpu = 68
        ram = 72
        sessions = 95
        tps = 2100
        bottleneck = "Galera wsrep flow control pause"
        trend = 'up'
    elif h_id == 5:  # PG14_ANALYTICS
        avg_lat = 18.2
        p95_lat = 38.5
        cpu = 54
        ram = 82
        sessions = 42
        tps = 3200
        bottleneck = "WAL Write Lock (Checkpoint spikes)"
        trend = 'down'
    elif h_id == 3:  # ORA12C_FIN
        avg_lat = 12.4
        p95_lat = 22.0
        cpu = 42
        ram = 65
        sessions = 36
        tps = 1850
        bottleneck = "Normal Load / CPU Wait"
        trend = 'stable'
    elif h_id in (8, 9, 10, 11, 12, 13, 14, 15):
        base = 4.5 + (h_id % 7) * 1.2
        avg_lat = round(base, 1)
        p95_lat = round(base * 1.9, 1)
        cpu = 25 + (h_id * 3) % 35
        ram = 45 + (h_id * 4) % 30
        sessions = 15 + (h_id * 2)
        tps = 450 + h_id * 120
        bottleneck = "Sin cuellos de botella detectados"
        trend = 'down' if h_id % 2 == 0 else 'stable'
    else:
        avg_lat = 8.5
        p95_lat = 16.0
        cpu = 35
        ram = 50
        sessions = 20
        tps = 800
        bottleneck = "Operación Nominal"
        trend = 'stable'

    # Compute Heat Score (0-100)
    score = int(min(100, max(5, (avg_lat / 65.0) * 50 + (cpu / 100.0) * 35 + (ram / 100.0) * 15)))

    # Classification
    if avg_lat >= 50.0 or cpu >= 90:
        level: HeatmapLevel = 'critical'
        label = "Crítica (>50ms)"
    elif avg_lat >= 25.0 or cpu >= 75:
        level = 'elevated'
        label = "Elevada (25-50ms)"
    elif avg_lat >= 10.0 or cpu >= 50:
        level = 'moderate'
        label = "Moderada (10-25ms)"
    else:
        level = 'optimal'
        label = "Óptima (<10ms)"

    return HostWorkloadTelemetry(
        avg_latency_ms=round(avg_lat, 1),
        p95_latency_ms=round(p95_lat, 1),
        cpu_usage_pct=int(cpu),
        ram_usage_pct=int(ram),
        active_sessions=int(sessions),
        tps=int(tps),
        heat_score=score,
        heat_level=level,
        status_label=label,
        primary_bottleneck=bottleneck,
        latency_trend=trend
    )
