# JREM DBA Enterprise v4.0 - Suite Python GUI

Este paquete contiene la implementación completa en **Python 3** de todas las interfaces, ventanas de diagnóstico, métricas de rendimiento y visualización de gráficos del sistema **JREM DBA Enterprise**.

---

## 📁 Estructura de Archivos Python Generados

| Archivo | Descripción |
| :--- | :--- |
| **`main.py`** | Aplicación de escritorio principal (Tkinter / TTK) con panel de inventario de hosts, filtros de motores (Oracle, Postgres, MySQL, Mongo, etc.), selector de mapa de calor, barra de telemetría y panel de detalles. |
| **`database_workspace.py`** | Consola de diagnóstico individual por base de datos con pestañas de: *General & Estado*, *Tablespaces & Almacenamiento*, *Top SQL por CPU/Elapsed*, *Sesiones Activas & Bloqueos*, *Backups RMAN*, *Parámetros SPFILE* y *Consola SQL Interactiva*. |
| **`performance_hub.py`** | Hub gráfico de rendimiento con gráficos en vivo de **Matplotlib**: línea temporal de latencia transaccional (P95 vs SLA), uso de CPU y RAM, distribución de Wait Classes (DB Time) y ranking de Top SQLs. |
| **`historical_metrics.py`** | Módulo de métricas históricas de 12 meses y planificación de capacidad (*Capacity Planning*): crecimiento apilado de datos vs índices, proyección de agotamiento de espacio (*Runway* en meses), degradación de latencia y desglose de tablas con mayor tasa de inserción. |
| **`telemetry.py`** | Motor de cálculo de telemetría de carga de trabajo, score térmico (*Heat Score 0-100*), niveles de latencia (*Óptima, Moderada, Elevada, Crítica*) y detección de cuellos de botella. |
| **`diagnostic_queries.py`** | Catálogo completo de scripts y consultas SQL de diagnóstico para **Oracle**, **PostgreSQL**, **MySQL**, **MariaDB**, **MongoDB** y **SQL Server**. |
| **`models.py`** | Definición de estructuras de datos (Dataclasses) e inventario simulado de 15 servidores y clusters de base de datos corporativos. |
| **`pdf_report.py`** | Generador de reportes ejecutivos en formato PDF profesional utilizando **ReportLab**. |

---

## 🚀 Instalación y Ejecución

### 1. Requisitos Previos
Asegúrate de tener instalado Python 3.9 o superior.

### 2. Instalar Dependencias
```bash
pip install -r python_app/requirements.txt
```

### 3. Ejecutar la Suite Completa
Para iniciar la interfaz gráfica principal:
```bash
python -m python_app.main
```
o bien dentro del directorio:
```bash
cd python_app
python main.py
```
