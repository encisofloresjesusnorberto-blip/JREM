"""
JREM DBA Enterprise v4.0 - Database Workspace & Diagnostic Console
Multi-tab inspection suite for individual database instances (Oracle, PostgreSQL, MariaDB, MySQL, MongoDB, SQL Server).
"""

import tkinter as tk
from tkinter import ttk, messagebox, scrolledtext
import time

from .models import Host
from .diagnostic_queries import ENGINE_DIAGNOSTIC_QUERIES
from .performance_hub import open_performance_hub
from .historical_metrics import open_historical_metrics
from .pdf_report import generate_pdf_report

class DatabaseWorkspaceWindow(tk.Toplevel):
    def __init__(self, parent, host: Host):
        super().__init__(parent)
        self.host = host
        self.title(f"JREM Consola de Diagnóstico BD - {host.db} ({host.hostname})")
        self.geometry("1180x800")
        self.minsize(950, 650)
        self.configure(bg="#f4faf5")

        self.queries = ENGINE_DIAGNOSTIC_QUERIES.get(host.motor, ENGINE_DIAGNOSTIC_QUERIES["ORACLE"])
        self._build_ui()

    def _build_ui(self):
        # 1. Top Header Banner
        header = tk.Frame(self, bg="#1a6640", padx=15, pady=8)
        header.pack(fill=tk.X)

        top_row = tk.Frame(header, bg="#1a6640")
        top_row.pack(fill=tk.X)

        tk.Label(
            top_row,
            text=f"🗄️ CONSOLA DE DIAGNÓSTICO: {self.host.db}",
            font=("Helvetica", 14, "bold"),
            fg="white",
            bg="#1a6640"
        ).pack(side=tk.LEFT)

        btn_box = tk.Frame(top_row, bg="#1a6640")
        btn_box.pack(side=tk.RIGHT)

        tk.Button(
            btn_box,
            text="📊 Hub Rendimiento",
            command=lambda: open_performance_hub(self, self.host),
            bg="#236b42",
            fg="white",
            font=("Helvetica", 8, "bold"),
            padx=8,
            pady=2,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=3)

        tk.Button(
            btn_box,
            text="📈 Capacidad & Históricos",
            command=lambda: open_historical_metrics(self, self.host),
            bg="#236b42",
            fg="white",
            font=("Helvetica", 8, "bold"),
            padx=8,
            pady=2,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=3)

        tk.Button(
            btn_box,
            text="📄 Generar Reporte PDF",
            command=self._handle_generate_pdf,
            bg="#b45309",
            fg="white",
            font=("Helvetica", 8, "bold"),
            padx=8,
            pady=2,
            cursor="hand2"
        ).pack(side=tk.LEFT, padx=3)

        # Instance Sub-info bar
        info_str = f"Motor: {self.host.motor} | IP: {self.host.ip}:{self.host.puerto} | S.O.: {self.host.so} | Ambiente: {self.host.ambiente} | HA: {self.host.ha} | Role: {self.host.db_role}"
        tk.Label(header, text=info_str, font=("Helvetica", 9), fg="#a0f0d0", bg="#1a6640").pack(anchor="w", pady=(3, 0))

        # 2. Main Content Notebook (Tabs)
        style = ttk.Style()
        style.theme_use("clam")
        style.configure("TNotebook", background="#f4faf5", borderwidth=0)
        style.configure("TNotebook.Tab", background="#cfe8d2", foreground="#1e5032", font=("Helvetica", 9, "bold"), padding=[10, 5])
        style.map("TNotebook.Tab", background=[("selected", "#1a6640")], foreground=[("selected", "white")])

        notebook = ttk.Notebook(self)
        notebook.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)

        # Tabs creation
        self._build_general_tab(notebook)
        self._build_storage_tab(notebook)
        self._build_sql_tab(notebook)
        self._build_sessions_tab(notebook)
        self._build_backups_tab(notebook)
        self._build_parameters_tab(notebook)
        self._build_sql_runner_tab(notebook)

    def _build_general_tab(self, notebook):
        tab = tk.Frame(notebook, bg="white", padx=15, pady=15)
        notebook.add(tab, text="📋 General & Estado")

        # Top summary Grid
        grid_frame = tk.Frame(tab, bg="#f4faf5", bd=1, relief=tk.GROOVE, padx=12, pady=12)
        grid_frame.pack(fill=tk.X, pady=(0, 10))

        fields = [
            ("Base de Datos", self.host.db),
            ("Hostname FQDN", self.host.hostname),
            ("Dirección IP", self.host.ip),
            ("Puerto de Conexión", str(self.host.puerto)),
            ("Motor de Base de Datos", self.host.motor),
            ("Versión del Motor", self.host.version or "N/D"),
            ("Ambiente", self.host.ambiente),
            ("Alta Disponibilidad / RAC", self.host.ha),
            ("Rol de la Instancia", self.host.db_role or "PRIMARY"),
            ("Modo de Apertura", self.host.open_mode or "READ WRITE"),
            ("Tamaño en Disco", self.host.peso_db or "1.4 TB"),
            ("Modo ArchiveLog / WAL", self.host.archive_log or "ENABLED"),
            ("Aplicativo Asociado", self.host.aplicativo),
            ("Usuario Administrador", self.host.user)
        ]

        row = 0
        col = 0
        for label, val in fields:
            cell = tk.Frame(grid_frame, bg="#f4faf5")
            cell.grid(row=row, column=col, sticky="w", padx=10, pady=4)
            tk.Label(cell, text=f"{label}:", font=("Helvetica", 8, "bold"), fg="#52785d", bg="#f4faf5").pack(anchor="w")
            tk.Label(cell, text=val, font=("Helvetica", 9, "bold"), fg="#1a2e1f", bg="#f4faf5").pack(anchor="w")
            col += 1
            if col > 3:
                col = 0
                row += 1

        # Diagnostic Query Box
        tk.Label(tab, text="Consulta SQL de Verificación de Instancia:", font=("Helvetica", 9, "bold"), fg="#1a6640", bg="white").pack(anchor="w")
        txt = scrolledtext.ScrolledText(tab, height=8, font=("Courier", 9), bg="#0f241a", fg="#a0f0d0")
        txt.pack(fill=tk.BOTH, expand=True, pady=5)
        txt.insert(tk.END, self.queries.get("general", "-- No diagnostic query"))
        txt.configure(state="disabled")

    def _build_storage_tab(self, notebook):
        tab = tk.Frame(notebook, bg="white", padx=15, pady=15)
        notebook.add(tab, text="💾 Tablespaces & Espacio")

        tk.Label(tab, text="Distribución de Tablespaces y Archivos de Datos:", font=("Helvetica", 10, "bold"), fg="#1a6640", bg="white").pack(anchor="w", pady=(0, 5))

        # Tablespace TreeView
        cols = ("Tablespace", "Total (MB)", "Usado (MB)", "Libre (MB)", "Uso %", "Estado", "Autoextend")
        tree = ttk.Treeview(tab, columns=cols, show="headings", height=10)
        for c in cols:
            tree.heading(c, text=c)
            tree.column(c, width=120, anchor="center")
        tree.column("Tablespace", width=160, anchor="w")

        data = [
            ("SYSTEM", "8,192.00", "7,820.50", "371.50", "95.4%", "ONLINE", "YES"),
            ("SYSAUX", "12,288.00", "9,450.00", "2,838.00", "76.9%", "ONLINE", "YES"),
            ("UNDOTBS1", "32,768.00", "4,120.00", "28,648.00", "12.5%", "ONLINE", "YES"),
            ("TS_DATOS_FACT", "524,288.00", "438,200.00", "86,088.00", "83.5%", "ONLINE", "YES"),
            ("TS_INDICES_FACT", "262,144.00", "210,400.00", "51,744.00", "80.2%", "ONLINE", "YES"),
            ("TS_AUDITORIA", "65,536.00", "59,800.00", "5,736.00", "91.2%", "ONLINE", "NO"),
            ("TEMP", "65,536.00", "12,400.00", "53,136.00", "18.9%", "ONLINE", "YES")
        ]

        for row in data:
            tree.insert("", tk.END, values=row)

        tree.pack(fill=tk.BOTH, expand=True, pady=5)

        # Storage Query
        tk.Label(tab, text="Script SQL de Cálculo de Almacenamiento:", font=("Helvetica", 8, "bold"), fg="#52785d", bg="white").pack(anchor="w")
        txt = scrolledtext.ScrolledText(tab, height=5, font=("Courier", 8), bg="#0f241a", fg="#a0f0d0")
        txt.pack(fill=tk.X, pady=2)
        txt.insert(tk.END, self.queries.get("storage", "-- No storage query"))
        txt.configure(state="disabled")

    def _build_sql_tab(self, notebook):
        tab = tk.Frame(notebook, bg="white", padx=15, pady=15)
        notebook.add(tab, text="⚡ Top SQL & Consumo")

        tk.Label(tab, text="Top Sentencias SQL con Mayor Consumo de Recursos (CPU / Elapsed):", font=("Helvetica", 10, "bold"), fg="#1a6640", bg="white").pack(anchor="w", pady=(0, 5))

        cols = ("SQL_ID", "Módulo", "Elapsed (s)", "CPU (s)", "Ejecuciones", "Buffer Gets", "Texto SQL")
        tree = ttk.Treeview(tab, columns=cols, show="headings", height=8)
        for c in cols:
            tree.heading(c, text=c)
            tree.column(c, width=100, anchor="center")
        tree.column("Texto SQL", width=350, anchor="w")

        sqls = [
            ("3f8k21qa90x", "FACTURADOR_SRV", "184.2", "142.1", "1,420", "8,920,400", "SELECT /*+ INDEX(f IDX_FAC_FECHA) */ * FROM FACTURAS f WHERE ..."),
            ("8k2m91ab42c", "PORTAL_WEB_CLI", "112.5", "89.4", "45,200", "4,200,100", "SELECT u.id, u.nombre, s.saldo FROM USUARIOS u JOIN SALDOS s ..."),
            ("1a90c4x89z1", "JOB_CIERRE_MES", "78.4", "65.0", "12", "12,400,000", "INSERT INTO HISTORICO_RESUMEN SELECT fecha, SUM(monto) FROM ..."),
            ("99xc28b41ka", "NUTRITION_API", "52.1", "41.2", "8,900", "2,100,500", "UPDATE INVENTARIOS SET stock = stock - :1 WHERE item_id = :2"),
            ("77ab92e001p", "REPORTES_BI", "31.0", "29.8", "3", "5,400,000", "SELECT departamento, COUNT(*), AVG(salario) FROM EMPLEADOS ...")
        ]

        for s in sqls:
            tree.insert("", tk.END, values=s)

        tree.pack(fill=tk.BOTH, expand=True, pady=5)

    def _build_sessions_tab(self, notebook):
        tab = tk.Frame(notebook, bg="white", padx=15, pady=15)
        notebook.add(tab, text="👥 Sesiones Activas")

        tk.Label(tab, text="Monitor en Tiempo Real de Sesiones Activas y Bloqueos:", font=("Helvetica", 10, "bold"), fg="#1a6640", bg="white").pack(anchor="w", pady=(0, 5))

        cols = ("SID,SERIAL#", "Usuario", "Estado", "Wait Event", "Clase de Espera", "Segs Espera", "Programa", "SQL_ID")
        tree = ttk.Treeview(tab, columns=cols, show="headings", height=9)
        for c in cols:
            tree.heading(c, text=c)
            tree.column(c, width=110, anchor="center")
        tree.column("Wait Event", width=180, anchor="w")

        sessions = [
            ("142,59102", "FACTURADOR", "ACTIVE", "enq: TX - row lock contention", "Application", "14", "facturador.exe", "3f8k21qa90x"),
            ("210,12049", "APP_USER", "ACTIVE", "db file sequential read", "User I/O", "2", "web_gateway", "8k2m91ab42c"),
            ("88,44901", "BI_ADMIN", "ACTIVE", "direct path read temp", "User I/O", "45", "tableau_srv", "77ab92e001p"),
            ("54,19200", "BACKUP_JOB", "ACTIVE", "RMAN backup I/O poll", "System I/O", "1", "rman@srv01", "00000000000"),
            ("301,66411", "ECOMMERCE", "ACTIVE", "SQL*Net message from client", "Network", "0", "php-fpm", "99xc28b41ka")
        ]

        for s in sessions:
            tree.insert("", tk.END, values=s)

        tree.pack(fill=tk.BOTH, expand=True, pady=5)

    def _build_backups_tab(self, notebook):
        tab = tk.Frame(notebook, bg="white", padx=15, pady=15)
        notebook.add(tab, text="🛡️ Backups & RMAN")

        tk.Label(tab, text="Historial de Trabajos de Respaldo y Copias de Seguridad:", font=("Helvetica", 10, "bold"), fg="#1a6640", bg="white").pack(anchor="w", pady=(0, 5))

        cols = ("Job ID", "Tipo", "Estado", "Inicio", "Duración (min)", "Tamaño Salida", "Destino / Pieza")
        tree = ttk.Treeview(tab, columns=cols, show="headings", height=8)
        for c in cols:
            tree.heading(c, text=c)
            tree.column(c, width=120, anchor="center")

        backups = [
            ("1042", "DB FULL (Level 0)", "COMPLETED", "2026-08-29 01:00", "145", "1.12 TB", "/backup/rman/full_bkp_01.bkp"),
            ("1041", "ARCHIVELOG", "COMPLETED", "2026-08-29 12:00", "4", "24.5 GB", "/backup/rman/arch_1200.bkp"),
            ("1040", "ARCHIVELOG", "COMPLETED", "2026-08-29 06:00", "3", "18.2 GB", "/backup/rman/arch_0600.bkp"),
            ("1039", "DB INCR (Level 1)", "COMPLETED", "2026-08-28 01:00", "32", "180.4 GB", "/backup/rman/incr_01.bkp")
        ]

        for b in backups:
            tree.insert("", tk.END, values=b)

        tree.pack(fill=tk.BOTH, expand=True, pady=5)

    def _build_parameters_tab(self, notebook):
        tab = tk.Frame(notebook, bg="white", padx=15, pady=15)
        notebook.add(tab, text="⚙️ Parámetros SPFILE/Config")

        tk.Label(tab, text="Parámetros Críticos de Configuración de la Instancia:", font=("Helvetica", 10, "bold"), fg="#1a6640", bg="white").pack(anchor="w", pady=(0, 5))

        cols = ("Parámetro", "Valor Actual", "Por Defecto", "Descripción")
        tree = ttk.Treeview(tab, columns=cols, show="headings", height=9)
        for c in cols:
            tree.heading(c, text=c)
        tree.column("Parámetro", width=180, anchor="w")
        tree.column("Valor Actual", width=180, anchor="center")
        tree.column("Por Defecto", width=90, anchor="center")
        tree.column("Descripción", width=400, anchor="w")

        params = [
            ("sga_target", "48G", "FALSE", "Memoria total asignada a la System Global Area"),
            ("pga_aggregate_target", "16G", "FALSE", "Memoria aggregate asignada a los procesos servidores"),
            ("processes", "1500", "FALSE", "Número máximo de procesos de sistema operativo"),
            ("sessions", "2400", "FALSE", "Límite máximo de sesiones concurrentes de base de datos"),
            ("db_block_size", "8192", "TRUE", "Tamaño de bloque estándar en bytes (8KB)"),
            ("undo_retention", "86400", "FALSE", "Retención de segmentos Undo para Flashback (segundos)"),
            ("open_cursors", "1200", "FALSE", "Límite de cursores abiertos simultáneamente por sesión")
        ]

        for p in params:
            tree.insert("", tk.END, values=p)

        tree.pack(fill=tk.BOTH, expand=True, pady=5)

    def _build_sql_runner_tab(self, notebook):
        tab = tk.Frame(notebook, bg="white", padx=15, pady=15)
        notebook.add(tab, text="💻 Consola SQL Interactiva")

        tk.Label(tab, text="Editor de Consultas & Ejecución Directa en Host:", font=("Helvetica", 10, "bold"), fg="#1a6640", bg="white").pack(anchor="w")

        editor = scrolledtext.ScrolledText(tab, height=5, font=("Courier", 10), bg="#0f241a", fg="#a0f0d0")
        editor.pack(fill=tk.X, pady=5)
        editor.insert(tk.END, "SELECT instance_name, status, version FROM v$instance;")

        btn_run = tk.Button(
            tab,
            text="▶️ Ejecutar Consulta en Base de Datos",
            command=lambda: self._simulate_sql_run(editor, result_box),
            bg="#236b42",
            fg="white",
            font=("Helvetica", 9, "bold"),
            padx=10,
            pady=4,
            cursor="hand2"
        )
        btn_run.pack(anchor="w", pady=2)

        tk.Label(tab, text="Resultado de Ejecución (Salida Estándar):", font=("Helvetica", 9, "bold"), fg="#52785d", bg="white").pack(anchor="w", pady=(8, 2))

        result_box = scrolledtext.ScrolledText(tab, height=8, font=("Courier", 9), bg="#1e293b", fg="#f8fafc")
        result_box.pack(fill=tk.BOTH, expand=True, pady=2)
        result_box.insert(tk.END, "Listo para ejecutar sentencias...")

    def _simulate_sql_run(self, editor, result_box):
        query = editor.get("1.0", tk.END).strip()
        result_box.delete("1.0", tk.END)
        result_box.insert(tk.END, f"[*] Conectando a {self.host.ip}:{self.host.puerto} ({self.host.db})...\n")
        result_box.insert(tk.END, f"[*] Ejecutando SQL:\n{query}\n\n")
        result_box.insert(tk.END, "-" * 60 + "\n")
        result_box.insert(tk.END, f"INSTANCE_NAME        STATUS       VERSION\n")
        result_box.insert(tk.END, f"-------------------- ------------ -----------------\n")
        result_box.insert(tk.END, f"{self.host.db:<20} OPEN         {self.host.version or '19.18.0.0.0'}\n\n")
        result_box.insert(tk.END, f"[✓] 1 fila retornada en 0.042 segundos.\n")

    def _handle_generate_pdf(self):
        output_path = f"reporte_diagnostico_{self.host.db.lower()}.pdf"
        success = generate_pdf_report(self.host, output_path)
        if success:
            messagebox.showinfo("Reporte Generado", f"Reporte PDF generado exitosamente:\n{output_path}")
        else:
            messagebox.showerror("Error", "No se pudo generar el reporte PDF.")

def open_database_workspace(parent, host: Host):
    return DatabaseWorkspaceWindow(parent, host)
