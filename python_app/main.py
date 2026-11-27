"""
JREM DBA Enterprise v4.0 - Master Python Desktop Suite
Main Application Entry Point with Navigation, Inventory Grid, Heatmap, Telemetry, and Workspace links.
"""

import sys
import tkinter as tk
from tkinter import ttk, messagebox, filedialog
import csv

from .models import MOCK_HOSTS, Host, EngineType
from .telemetry import calculate_workload_telemetry
from .database_workspace import open_database_workspace
from .performance_hub import open_performance_hub
from .historical_metrics import open_historical_metrics
from .pdf_report import generate_pdf_report

class JremDbaApp(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("JREM DBA Enterprise v4.0 - Panel de Administración de Bases de Datos")
        self.geometry("1280x820")
        self.minsize(1050, 700)
        self.configure(bg="#f4faf5")

        self.hosts = MOCK_HOSTS
        self.selected_host: Host = self.hosts[0]
        self.engine_filter = "ALL"
        self.env_filter = "ALL"
        self.heat_filter = "ALL"
        self.search_text = ""

        self._init_styles()
        self._build_ui()
        self._refresh_table()

    def _init_styles(self):
        style = ttk.Style()
        style.theme_use("clam")
        style.configure("Treeview", 
                        background="white", 
                        foreground="#1a2e1f", 
                        rowheight=26, 
                        fieldbackground="white", 
                        font=("Helvetica", 9))
        style.configure("Treeview.Heading", 
                        background="#cfe8d2", 
                        foreground="#1a6640", 
                        font=("Helvetica", 9, "bold"))
        style.map("Treeview", 
                  background=[("selected", "#b8d9bc")], 
                  foreground=[("selected", "#1a2e1f")])

    def _build_ui(self):
        # 1. Top Enterprise Banner
        top_bar = tk.Frame(self, bg="#1a6640", height=50, padx=15, pady=8)
        top_bar.pack(fill=tk.X)

        title_box = tk.Frame(top_bar, bg="#1a6640")
        title_box.pack(side=tk.LEFT)

        tk.Label(
            title_box,
            text="JREM DBA ENTERPRISE v4.0",
            font=("Helvetica", 14, "bold"),
            fg="white",
            bg="#1a6640"
        ).pack(side=tk.LEFT)

        tk.Label(
            title_box,
            text=" · Consola Unificada de Gestión de Motores de BD",
            font=("Helvetica", 10),
            fg="#a0f0d0",
            bg="#1a6640"
        ).pack(side=tk.LEFT, padx=(5, 0))

        # Top Action Buttons
        top_actions = tk.Frame(top_bar, bg="#1a6640")
        top_actions.pack(side=tk.RIGHT)

        tk.Button(
            top_actions,
            text="📥 Exportar CSV",
            command=self._export_csv,
            bg="#236b42",
            fg="white",
            font=("Helvetica", 8, "bold"),
            padx=8,
            pady=2,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=3)

        tk.Button(
            top_actions,
            text="🔄 Refrescar Flota",
            command=self._refresh_table,
            bg="#236b42",
            fg="white",
            font=("Helvetica", 8, "bold"),
            padx=8,
            pady=2,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=3)

        # 2. Engine & Environment Filter Bar
        filter_bar = tk.Frame(self, bg="#eaf2eb", bd=1, relief=tk.SOLID, padx=10, pady=6)
        filter_bar.pack(fill=tk.X, padx=10, pady=5)

        # Engine Buttons
        tk.Label(filter_bar, text="Motor:", font=("Helvetica", 9, "bold"), fg="#1a6640", bg="#eaf2eb").pack(side=tk.LEFT, padx=(0, 4))
        engines = [("Todos", "ALL"), ("Oracle", "ORACLE"), ("PostgreSQL", "POSTGRESQL"), ("MariaDB", "MARIADB"), ("MySQL", "MYSQL"), ("MongoDB", "MONGODB"), ("SQL Server", "SQL SERVER")]
        for label, code in engines:
            tk.Button(
                filter_bar,
                text=label,
                command=lambda c=code: self._set_engine_filter(c),
                bg="#1a6640" if self.engine_filter == code else "white",
                fg="white" if self.engine_filter == code else "#1e5032",
                font=("Helvetica", 8, "bold"),
                padx=6,
                pady=1,
                cursor="hand2"
            ).pack(side=tk.LEFT, padx=2)

        # Search Box
        search_frame = tk.Frame(filter_bar, bg="#eaf2eb")
        search_frame.pack(side=tk.RIGHT)
        tk.Label(search_frame, text="Buscar:", font=("Helvetica", 8, "bold"), fg="#1e5032", bg="#eaf2eb").pack(side=tk.LEFT, padx=2)
        self.search_entry = tk.Entry(search_frame, font=("Helvetica", 9), width=18)
        self.search_entry.pack(side=tk.LEFT, padx=2)
        self.search_entry.bind("<KeyRelease>", self._on_search)

        # 3. Heatmap & SLA Telemetry Sub-bar
        heat_bar = tk.Frame(self, bg="#f4faf5", bd=1, relief=tk.GROOVE, padx=10, pady=4)
        heat_bar.pack(fill=tk.X, padx=10, pady=(0, 5))

        tk.Label(heat_bar, text="Filtrar por Carga / Latencia:", font=("Helvetica", 8, "bold"), fg="#1e5032", bg="#f4faf5").pack(side=tk.LEFT, padx=(0, 6))

        heat_filters = [
            ("Todos", "ALL", "#1a6640"),
            ("Crítica >50ms", "critical", "#dc2626"),
            ("Elevada 25-50ms", "elevated", "#ea580c"),
            ("Moderada 10-25ms", "moderate", "#ca8a04"),
            ("Óptima <10ms", "optimal", "#16a34a")
        ]
        for label, code, col in heat_filters:
            tk.Button(
                heat_bar,
                text=label,
                command=lambda c=code: self._set_heat_filter(c),
                bg=col if self.heat_filter == code else "white",
                fg="white" if self.heat_filter == code else col,
                font=("Helvetica", 8, "bold"),
                padx=6,
                pady=1,
                cursor="hand2"
            ).pack(side=tk.LEFT, padx=2)

        # 4. Central Split Pane (Table on Left, Detail Panel on Right)
        main_pane = tk.PanedWindow(self, orient=tk.HORIZONTAL, bg="#aed0b4", sashwidth=4)
        main_pane.pack(fill=tk.BOTH, expand=True, padx=10, pady=5)

        # Left Table Frame
        table_frame = tk.Frame(main_pane, bg="white")
        main_pane.add(table_frame, minsize=600)

        cols = ("IP", "Hostname", "BD", "Latencia", "CPU/TPS", "Motor", "Ambiente", "HA", "Estado")
        self.tree = ttk.Treeview(table_frame, columns=cols, show="headings", selectmode="browse")
        
        col_widths = {"IP": 110, "Hostname": 140, "BD": 110, "Latencia": 100, "CPU/TPS": 100, "Motor": 100, "Ambiente": 80, "HA": 130, "Estado": 70}
        for c in cols:
            self.tree.heading(c, text=c)
            self.tree.column(c, width=col_widths.get(c, 100), anchor="w" if c in ("Hostname", "HA") else "center")

        tree_scroll_y = ttk.Scrollbar(table_frame, orient=tk.VERTICAL, command=self.tree.yview)
        self.tree.configure(yscrollcommand=tree_scroll_y.set)

        self.tree.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        tree_scroll_y.pack(side=tk.RIGHT, fill=tk.Y)

        self.tree.bind("<<TreeviewSelect>>", self._on_select_host)
        self.tree.bind("<Double-1>", self._on_double_click_host)

        # Right Detail Panel Frame
        self.detail_frame = tk.Frame(main_pane, bg="#eaf2eb", width=340, padx=12, pady=10)
        main_pane.add(self.detail_frame, minsize=300)
        self._build_detail_panel()

        # 5. Bottom Status Bar
        status_bar = tk.Frame(self, bg="#1a6640", height=24, padx=10)
        status_bar.pack(fill=tk.X, side=tk.BOTTOM)
        self.status_lbl = tk.Label(status_bar, text="Listo · 15 hosts cargados", font=("Helvetica", 8), fg="white", bg="#1a6640")
        self.status_lbl.pack(side=tk.LEFT)

    def _build_detail_panel(self):
        for widget in self.detail_frame.winfo_children():
            widget.destroy()

        h = self.selected_host
        if not h:
            tk.Label(self.detail_frame, text="Seleccione un host para ver detalles", bg="#eaf2eb", fg="#678a70").pack(pady=20)
            return

        telemetry = calculate_workload_telemetry(h)

        # Header Title
        tk.Label(self.detail_frame, text="DETALLE DE SELECCIÓN", font=("Helvetica", 10, "bold"), fg="#1a6640", bg="#eaf2eb").pack(anchor="w")

        # Main Info Box
        card = tk.Frame(self.detail_frame, bg="white", bd=1, relief=tk.GROOVE, padx=10, pady=8)
        card.pack(fill=tk.X, pady=6)

        tk.Label(card, text=h.ip, font=("Helvetica", 13, "bold"), fg="#1a6640", bg="white").pack(anchor="w")
        tk.Label(card, text=f"{h.db}  ·  {h.motor}", font=("Helvetica", 10, "bold"), fg="#cc3300", bg="white").pack(anchor="w")
        tk.Label(card, text=f"Host: {h.hostname}", font=("Helvetica", 8), fg="#1a2e1f", bg="white").pack(anchor="w", pady=(2,0))
        tk.Label(card, text=f"App: {h.aplicativo}", font=("Helvetica", 8), fg="#52785d", bg="white").pack(anchor="w")

        # Telemetry Card
        t_card = tk.Frame(self.detail_frame, bg="#f4faf5", bd=1, relief=tk.SOLID, padx=10, pady=8)
        t_card.pack(fill=tk.X, pady=4)

        tk.Label(t_card, text="🔥 CARGA TÉRMICA & RENDIMIENTO", font=("Helvetica", 8, "bold"), fg="#1a6640", bg="#f4faf5").pack(anchor="w")
        tk.Label(t_card, text=f"Latencia P95: {telemetry.p95_latency_ms} ms ({telemetry.status_label})", font=("Helvetica", 9, "bold"), fg="#b91c1c" if telemetry.p95_latency_ms > 50 else "#15803d", bg="#f4faf5").pack(anchor="w", pady=2)
        tk.Label(t_card, text=f"CPU: {telemetry.cpu_usage_pct}%  ·  RAM: {telemetry.ram_usage_pct}%  ·  TPS: {telemetry.tps}", font=("Helvetica", 8), fg="#1a2e1f", bg="#f4faf5").pack(anchor="w")
        tk.Label(t_card, text=f"Cuello de Botella: {telemetry.primary_bottleneck}", font=("Helvetica", 7, "bold"), fg="#854d0e", bg="#f4faf5").pack(anchor="w", pady=(3, 0))

        # Action Buttons
        btn_box = tk.Frame(self.detail_frame, bg="#eaf2eb")
        btn_box.pack(fill=tk.X, pady=8)

        tk.Button(
            btn_box,
            text="🗄️ Abrir Consola de Diagnóstico BD",
            command=lambda: open_database_workspace(self, h),
            bg="#1a6640",
            fg="white",
            font=("Helvetica", 9, "bold"),
            pady=5,
            cursor="hand2"
        ).pack(fill=tk.X, pady=2)

        tk.Button(
            btn_box,
            text="📊 Performance Hub (Gráficas en Vivo)",
            command=lambda: open_performance_hub(self, h),
            bg="#236b42",
            fg="white",
            font=("Helvetica", 8, "bold"),
            pady=4,
            cursor="hand2"
        ).pack(fill=tk.X, pady=2)

        tk.Button(
            btn_box,
            text="📈 Capacidad & Históricos (12 Meses)",
            command=lambda: open_historical_metrics(self, h),
            bg="#236b42",
            fg="white",
            font=("Helvetica", 8, "bold"),
            pady=4,
            cursor="hand2"
        ).pack(fill=tk.X, pady=2)

        tk.Button(
            btn_box,
            text="📄 Generar Reporte PDF",
            command=lambda: self._generate_pdf_for_host(h),
            bg="#b45309",
            fg="white",
            font=("Helvetica", 8, "bold"),
            pady=4,
            cursor="hand2"
        ).pack(fill=tk.X, pady=2)

    def _refresh_table(self):
        for item in self.tree.get_children():
            self.tree.delete(item)

        filtered = []
        for h in self.hosts:
            if self.engine_filter != "ALL" and h.motor != self.engine_filter:
                continue
            if self.search_text and self.search_text.lower() not in f"{h.ip} {h.hostname} {h.db} {h.aplicativo}".lower():
                continue
            
            telemetry = calculate_workload_telemetry(h)
            if self.heat_filter != "ALL" and telemetry.heat_level != self.heat_filter:
                continue

            filtered.append((h, telemetry))

        for h, tel in filtered:
            lat_str = f"{tel.avg_latency_ms} ms"
            cpu_tps_str = f"{tel.cpu_usage_pct}% / {tel.tps}"
            row = (h.ip, h.hostname, h.db, lat_str, cpu_tps_str, h.motor, h.ambiente, h.ha, h.status.upper())
            self.tree.insert("", tk.END, iid=str(h.id), values=row)

        self.status_lbl.config(text=f"Mostrando {len(filtered)} de {len(self.hosts)} instancias registradas.")

    def _set_engine_filter(self, code: str):
        self.engine_filter = code
        self._build_ui()
        self._refresh_table()

    def _set_heat_filter(self, code: str):
        self.heat_filter = code
        self._refresh_table()

    def _on_search(self, event):
        self.search_text = self.search_entry.get().strip()
        self._refresh_table()

    def _on_select_host(self, event):
        selected = self.tree.selection()
        if selected:
            host_id = int(selected[0])
            self.selected_host = next((h for h in self.hosts if h.id == host_id), self.hosts[0])
            self._build_detail_panel()

    def _on_double_click_host(self, event):
        if self.selected_host:
            open_database_workspace(self, self.selected_host)

    def _export_csv(self):
        filepath = filedialog.asksaveasfilename(defaultextension=".csv", filetypes=[("Archivos CSV", "*.csv")])
        if filepath:
            with open(filepath, "w", newline="", encoding="utf-8") as f:
                writer = csv.writer(f)
                writer.writerow(["ID", "IP", "Hostname", "BD", "Motor", "Ambiente", "HA", "Status", "Latencia_MS", "CPU_Pct", "TPS"])
                for h in self.hosts:
                    tel = calculate_workload_telemetry(h)
                    writer.writerow([h.id, h.ip, h.hostname, h.db, h.motor, h.ambiente, h.ha, h.status, tel.avg_latency_ms, tel.cpu_usage_pct, tel.tps])
            messagebox.showinfo("Exportación Completada", f"Inventario exportado correctamente a:\n{filepath}")

    def _generate_pdf_for_host(self, host: Host):
        out = f"reporte_{host.db.lower()}.pdf"
        if generate_pdf_report(host, out):
            messagebox.showinfo("Reporte Generado", f"Se generó el reporte PDF en:\n{out}")
        else:
            messagebox.showerror("Error", "No se pudo generar el reporte PDF.")

def main():
    app = JremDbaApp()
    app.mainloop()

if __name__ == "__main__":
    main()
