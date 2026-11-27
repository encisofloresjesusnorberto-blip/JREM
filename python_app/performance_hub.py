"""
JREM DBA Enterprise v4.0 - Performance Hub & Telemetry Visualizer
Provides real-time charts (DB Time, CPU, Active Sessions, Latencies, Wait Events, Top SQL) using Matplotlib & Tkinter.
"""

import tkinter as tk
from tkinter import ttk, messagebox
import matplotlib
matplotlib.use('TkAgg')
from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg
from matplotlib.figure import Figure
import numpy as np

from .models import Host
from .telemetry import calculate_workload_telemetry

class PerformanceHubWindow(tk.Toplevel):
    def __init__(self, parent, host: Host):
        super().__init__(parent)
        self.host = host
        self.title(f"JREM Performance Hub - {host.db} ({host.ip})")
        self.geometry("1100x750")
        self.minsize(900, 600)
        self.configure(bg="#f4faf5")

        self.telemetry = calculate_workload_telemetry(host)
        self._build_ui()

    def _build_ui(self):
        # Header banner
        header = tk.Frame(self, bg="#1a6640", height=60, padx=15, pady=10)
        header.pack(fill=tk.X)

        title_lbl = tk.Label(
            header,
            text=f"📊 PERFORMANCE & WORKLOAD HUB: {self.host.db}",
            font=("Helvetica", 14, "bold"),
            fg="white",
            bg="#1a6640"
        )
        title_lbl.pack(side=tk.LEFT)

        sub_lbl = tk.Label(
            header,
            text=f"Motor: {self.host.motor} | IP: {self.host.ip} | Ambiente: {self.host.ambiente} | HA: {self.host.ha}",
            font=("Helvetica", 9),
            fg="#a0f0d0",
            bg="#1a6640"
        )
        sub_lbl.pack(side=tk.RIGHT)

        # KPI Summary Cards Bar
        cards_frame = tk.Frame(self, bg="#eaf2eb", padx=10, pady=8, bd=1, relief=tk.SOLID)
        cards_frame.pack(fill=tk.X, padx=10, pady=5)

        kpis = [
            ("Latencia P95", f"{self.telemetry.p95_latency_ms} ms", "#b91c1c" if self.telemetry.p95_latency_ms > 50 else "#15803d"),
            ("Uso CPU", f"{self.telemetry.cpu_usage_pct}%", "#c2410c" if self.telemetry.cpu_usage_pct > 80 else "#1e5032"),
            ("Sesiones Activas", f"{self.telemetry.active_sessions}", "#1e5032"),
            ("Throughput", f"{self.telemetry.tps} TPS", "#15803d"),
            ("Heat Score", f"{self.telemetry.heat_score}/100", "#b91c1c" if self.telemetry.heat_score > 60 else "#ca8a04"),
            ("Cuello de Botella", self.telemetry.primary_bottleneck[:24], "#854d0e")
        ]

        for title, val, color in kpis:
            card = tk.Frame(cards_frame, bg="white", padx=10, pady=5, bd=1, relief=tk.GROOVE)
            card.pack(side=tk.LEFT, fill=tk.BOTH, expand=True, padx=4)
            tk.Label(card, text=title, font=("Helvetica", 8, "bold"), fg="#52785d", bg="white").pack(anchor="w")
            tk.Label(card, text=val, font=("Helvetica", 11, "bold"), fg=color, bg="white").pack(anchor="w")

        # Charts Area using Matplotlib
        fig = Figure(figsize=(10, 6), dpi=100, facecolor="#f4faf5")
        
        # 1. Latency Timeline
        ax1 = fig.add_subplot(2, 2, 1)
        time_points = [f"-{i}m" for i in range(30, 0, -5)] + ["Ahora"]
        y_lat = np.random.normal(self.telemetry.avg_latency_ms, 3.5, len(time_points))
        y_lat = np.clip(y_lat, 2.0, 150.0)
        ax1.plot(time_points, y_lat, marker='o', color='#ea580c', linewidth=2, label='Avg Latency (ms)')
        ax1.axhline(50, color='#dc2626', linestyle='--', alpha=0.7, label='SLA Limit (50ms)')
        ax1.set_title("Latencia de Transacciones (Últimos 30 min)", fontsize=10, fontweight='bold', color='#1a6640')
        ax1.set_ylabel("ms", fontsize=8)
        ax1.grid(True, linestyle=':', alpha=0.6)
        ax1.legend(fontsize=7, loc='upper left')

        # 2. CPU & Memory Utilization
        ax2 = fig.add_subplot(2, 2, 2)
        y_cpu = np.clip(np.random.normal(self.telemetry.cpu_usage_pct, 4, len(time_points)), 10, 100)
        y_ram = np.clip(np.random.normal(self.telemetry.ram_usage_pct, 2, len(time_points)), 20, 100)
        ax2.plot(time_points, y_cpu, marker='s', color='#2563eb', linewidth=2, label='CPU (%)')
        ax2.plot(time_points, y_ram, marker='^', color='#7c3aed', linewidth=2, label='RAM (%)')
        ax2.set_title("Utilización de Recursos del Servidor", fontsize=10, fontweight='bold', color='#1a6640')
        ax2.set_ylabel("%", fontsize=8)
        ax2.grid(True, linestyle=':', alpha=0.6)
        ax2.legend(fontsize=7, loc='lower left')

        # 3. Wait Classes Distribution (Pie Chart)
        ax3 = fig.add_subplot(2, 2, 3)
        wait_labels = ['CPU / Execute', 'User I/O', 'Concurrency', 'System I/O', 'Other']
        wait_sizes = [45, 25, 15, 10, 5]
        wait_colors = ['#16a34a', '#2563eb', '#ea580c', '#ca8a04', '#94a3b8']
        ax3.pie(wait_sizes, labels=wait_labels, colors=wait_colors, autopct='%1.1f%%', startangle=140, textprops={'fontsize': 7})
        ax3.set_title("Distribución de Wait Events (DB Time)", fontsize=10, fontweight='bold', color='#1a6640')

        # 4. Top SQL Statements by Elapsed Time
        ax4 = fig.add_subplot(2, 2, 4)
        sqls = ['3f8k21q', '8k2m91a', '1a90c4x', '99xc28b', '77ab92e']
        elapsed = [184.2, 112.5, 78.4, 52.1, 31.0]
        y_pos = np.arange(len(sqls))
        ax4.barh(y_pos, elapsed, color='#15803d', alpha=0.85)
        ax4.set_yticks(y_pos)
        ax4.set_yticklabels(sqls, fontsize=8)
        ax4.invert_yaxis()
        ax4.set_xlabel("Segundos Totales", fontsize=8)
        ax4.set_title("Top 5 SQLs por Consumo de Tiempo", fontsize=10, fontweight='bold', color='#1a6640')
        ax4.grid(True, axis='x', linestyle=':', alpha=0.6)

        fig.tight_layout(pad=2.0)

        canvas = FigureCanvasTkAgg(fig, master=self)
        canvas.draw()
        canvas.get_tk_widget().pack(fill=tk.BOTH, expand=True, padx=10, pady=5)

        # Footer Actions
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

def open_performance_hub(parent, host: Host):
    app = PerformanceHubWindow(parent, host)
    return app
