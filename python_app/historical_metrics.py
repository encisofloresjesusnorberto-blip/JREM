"""
JREM DBA Enterprise v4.0 - Historical Metrics & Capacity Planning
Visualizes 12-month database growth, runway forecasting, and index degradation using Matplotlib.
"""

import tkinter as tk
from tkinter import ttk
import matplotlib
matplotlib.use('TkAgg')
from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg
from matplotlib.figure import Figure
import numpy as np

from .models import Host, HistoricalDataPoint, CapacityPlanningPlan

def generate_mock_historical_data(host: Host):
    months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    base_gb = 1200.0 if "TB" in (host.peso_db or "") else 350.0
    growth_step = base_gb * 0.045

    points = []
    current = base_gb
    for idx, m in enumerate(months):
        data_sz = current * 0.72
        idx_sz = current * 0.28
        points.append(HistoricalDataPoint(
            month=m,
            total_size_gb=round(current, 1),
            data_size_gb=round(data_sz, 1),
            index_size_gb=round(idx_sz, 1),
            growth_rate_pct=round(4.2 + (idx % 3) * 0.5, 2),
            avg_latency_ms=round(12.5 + (idx % 4) * 2.1, 1),
            p95_latency_ms=round(24.0 + (idx % 4) * 4.2, 1),
            tps=int(1800 + idx * 120),
            cache_hit_ratio=round(98.5 - (idx % 3) * 0.4, 2),
            cpu_avg_pct=round(42.0 + idx * 1.5, 1)
        ))
        current += growth_step

    plan = CapacityPlanningPlan(
        avg_monthly_growth_gb=round(growth_step, 1),
        estimated_annual_growth_gb=round(growth_step * 12, 1),
        months_runway=14,
        days_to_85_pct=210,
        exhaustion_date_str="Noviembre 2027",
        recommended_action="Aprovisionar +2.0 TB de almacenamiento SAN/ASM en Q3.",
        top_growing_tables=[
            {"table": "TBL_FACTURAS_HIST", "schema": "FACTURACION", "monthly_growth_gb": 34.5, "rows": "42.8M"},
            {"table": "LOG_AUDITORIA_TRANS", "schema": "SEGURIDAD", "monthly_growth_gb": 18.2, "rows": "89.1M"},
            {"table": "DETALLE_PEDIDOS", "schema": "VENTAS", "monthly_growth_gb": 12.0, "rows": "15.4M"},
            {"table": "EVENTOS_TELEMETRIA", "schema": "OPS", "monthly_growth_gb": 9.5, "rows": "120.0M"}
        ]
    )

    return points, plan

class HistoricalMetricsWindow(tk.Toplevel):
    def __init__(self, parent, host: Host):
        super().__init__(parent)
        self.host = host
        self.title(f"JREM Capacidad & Históricos - {host.db} ({host.hostname})")
        self.geometry("1100x780")
        self.minsize(900, 600)
        self.configure(bg="#f4faf5")

        self.history, self.plan = generate_mock_historical_data(host)
        self._build_ui()

    def _build_ui(self):
        # Header
        header = tk.Frame(self, bg="#1e5032", height=60, padx=15, pady=10)
        header.pack(fill=tk.X)

        tk.Label(
            header,
            text=f"📈 CAPACIDAD & TENDENCIA HISTÓRICA: {self.host.db}",
            font=("Helvetica", 13, "bold"),
            fg="white",
            bg="#1e5032"
        ).pack(side=tk.LEFT)

        tk.Label(
            header,
            text=f"Proyección de Runway: {self.plan.months_runway} meses | Agotamiento estimado: {self.plan.exhaustion_date_str}",
            font=("Helvetica", 9, "bold"),
            fg="#fef08a",
            bg="#1e5032"
        ).pack(side=tk.RIGHT)

        # Runway Alert Banner
        alert_bar = tk.Frame(self, bg="#fffbeb", padx=12, pady=6, bd=1, relief=tk.SOLID)
        alert_bar.pack(fill=tk.X, padx=10, pady=5)
        tk.Label(
            alert_bar,
            text=f"💡 Recomendación DBA: {self.plan.recommended_action} (Crecimiento mensual promedio: +{self.plan.avg_monthly_growth_gb} GB/mes)",
            font=("Helvetica", 9, "bold"),
            fg="#92400e",
            bg="#fffbeb"
        ).pack(anchor="w")

        # Matplotlib Charts Area
        fig = Figure(figsize=(10, 6), dpi=100, facecolor="#f4faf5")

        months = [p.month for p in self.history]
        data_sz = [p.data_size_gb for p in self.history]
        idx_sz = [p.index_size_gb for p in self.history]
        total_sz = [p.total_size_gb for p in self.history]
        latencies = [p.p95_latency_ms for p in self.history]
        growth_rates = [p.growth_rate_pct for p in self.history]

        # 1. Stacked Storage Growth
        ax1 = fig.add_subplot(2, 2, 1)
        ax1.bar(months, data_sz, label='Datos (GB)', color='#15803d', alpha=0.85)
        ax1.bar(months, idx_sz, bottom=data_sz, label='Índices (GB)', color='#ca8a04', alpha=0.85)
        ax1.set_title("Crecimiento de Almacenamiento (12 Meses)", fontsize=10, fontweight='bold', color='#1e5032')
        ax1.set_ylabel("Gigabytes (GB)", fontsize=8)
        ax1.grid(True, linestyle=':', alpha=0.6)
        ax1.legend(fontsize=7, loc='upper left')

        # 2. Runway Capacity Projection
        ax2 = fig.add_subplot(2, 2, 2)
        proj_months = months + ['+1m', '+2m', '+3m', '+6m', '+12m']
        proj_values = total_sz + [total_sz[-1] + self.plan.avg_monthly_growth_gb * i for i in [1, 2, 3, 6, 12]]
        threshold_85 = total_sz[-1] * 1.35
        ax2.plot(proj_months, proj_values, marker='o', color='#2563eb', linewidth=2, label='Proyección Tamaño')
        ax2.axhline(threshold_85, color='#dc2626', linestyle='--', label='Capacidad Máxima 85%')
        ax2.set_title("Proyección de Agotamiento de Espacio", fontsize=10, fontweight='bold', color='#1e5032')
        ax2.set_ylabel("GB", fontsize=8)
        ax2.tick_params(axis='x', rotation=45, labelsize=7)
        ax2.grid(True, linestyle=':', alpha=0.6)
        ax2.legend(fontsize=7, loc='upper left')

        # 3. Latency vs Data Volume
        ax3 = fig.add_subplot(2, 2, 3)
        ax3.plot(months, latencies, marker='s', color='#ea580c', linewidth=2, label='P95 Latency (ms)')
        ax3.set_title("Degradación de Latencia P95", fontsize=10, fontweight='bold', color='#1e5032')
        ax3.set_ylabel("ms", fontsize=8)
        ax3.grid(True, linestyle=':', alpha=0.6)
        ax3.legend(fontsize=7)

        # 4. Top Growing Tables
        ax4 = fig.add_subplot(2, 2, 4)
        tbl_names = [t['table'][:16] for t in self.plan.top_growing_tables]
        tbl_growth = [t['monthly_growth_gb'] for t in self.plan.top_growing_tables]
        y_pos = np.arange(len(tbl_names))
        ax4.barh(y_pos, tbl_growth, color='#7c3aed', alpha=0.85)
        ax4.set_yticks(y_pos)
        ax4.set_yticklabels(tbl_names, fontsize=7)
        ax4.invert_yaxis()
        ax4.set_xlabel("GB / Mes", fontsize=8)
        ax4.set_title("Tablas con Mayor Tasa de Crecimiento", fontsize=10, fontweight='bold', color='#1e5032')
        ax4.grid(True, axis='x', linestyle=':', alpha=0.6)

        fig.tight_layout(pad=2.0)

        canvas = FigureCanvasTkAgg(fig, master=self)
        canvas.draw()
        canvas.get_tk_widget().pack(fill=tk.BOTH, expand=True, padx=10, pady=5)

        # Footer
        footer = tk.Frame(self, bg="#eaf2eb", height=40, padx=10, pady=5)
        footer.pack(fill=tk.X)

        close_btn = tk.Button(
            footer,
            text="Cerrar",
            command=self.destroy,
            bg="#236b42",
            fg="white",
            font=("Helvetica", 9, "bold"),
            padx=15,
            pady=3,
            cursor="hand2"
        )
        close_btn.pack(side=tk.RIGHT)

def open_historical_metrics(parent, host: Host):
    return HistoricalMetricsWindow(parent, host)
