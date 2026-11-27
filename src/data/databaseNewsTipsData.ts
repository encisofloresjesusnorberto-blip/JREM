export type NewsTipCategory =
  | 'TIP'
  | 'RELEASE'
  | 'CERTIFICATION'
  | 'ARCHITECTURE'
  | 'SECURITY'
  | 'TUNING';

export type DiagramType =
  | 'cluster'
  | 'pipeline'
  | 'shield'
  | 'gauge'
  | 'rocket'
  | 'code'
  | 'brain'
  | 'sparkle';

export interface DatabaseNewsTip {
  id: string;
  category: NewsTipCategory;
  categoryLabel: string;
  engine: string;
  title: string;
  highlightBadge: string;
  summary: string;
  keyPoints: string[];
  diagramType: DiagramType;
  colorTheme: 'cyan' | 'amber' | 'emerald' | 'purple' | 'rose' | 'blue';
  active: boolean;
  publishedDate: string;
  author: string;
}

export const INITIAL_DATABASE_NEWS_TIPS: DatabaseNewsTip[] = [
  {
    id: 'tip-1',
    category: 'RELEASE',
    categoryLabel: '🚀 Nuevo Lanzamiento 2026',
    engine: 'Oracle 23ai Enterprise',
    title: 'Oracle 23ai: AI Vector Search & Búsqueda Semántica Nativa',
    highlightBadge: 'AI Native + RAG DB',
    summary: 'Soporte nativo para incrustaciones vectoriales dentro de tablas relacionales sin necesidad de motores vectoriales externos.',
    keyPoints: [
      'Búsqueda HNSW y IVF con latencias < 2ms',
      'Integración directa con LLMs y modelos locales',
      'JSON Relational Duality Views bidireccionales',
    ],
    diagramType: 'brain',
    colorTheme: 'purple',
    active: true,
    publishedDate: '2026-03-15',
    author: 'JREM Architecture Lab',
  },
  {
    id: 'tip-2',
    category: 'TUNING',
    categoryLabel: '⚡ Optimización & Rendimiento',
    engine: 'PostgreSQL 16/17',
    title: 'Tuning de Memoria: Work_Mem vs Hash Join & Sorts',
    highlightBadge: 'Cero Spilling a Disco',
    summary: 'Ajustar work_mem por sesión evita el volcado de ordenamientos a disco temporal, incrementando x10 la velocidad de reportes.',
    keyPoints: [
      'Monitorear temp_bytes en pg_stat_database',
      'Usar índices BRIN en tablas de series de tiempo',
      'Configurar vacuum_cost_limit para I/O NVMe',
    ],
    diagramType: 'gauge',
    colorTheme: 'cyan',
    active: true,
    publishedDate: '2026-02-28',
    author: 'PostgreSQL Performance Guild',
  },
  {
    id: 'tip-3',
    category: 'CERTIFICATION',
    categoryLabel: '🎓 Certificación Oficial DBA',
    engine: 'Oracle & Multi-Cloud',
    title: 'Ruta de Certificación: Oracle Certified Professional 2026',
    highlightBadge: 'Examen 1Z0-084 RAC & DG',
    summary: 'Nuevo blueprint de certificación enfocado en arquitecturas Multitenant CDB/PDB, Data Guard Far Sync y Migraciones Zero-Downtime.',
    keyPoints: [
      'Dominio de RMAN Cross-Platform Transport',
      'Gestión de ASM Flex Disk Groups',
      'Automatización con Python cx_Oracle & Ansible',
    ],
    diagramType: 'rocket',
    colorTheme: 'amber',
    active: true,
    publishedDate: '2026-01-10',
    author: 'DBA Academy',
  },
  {
    id: 'tip-4',
    category: 'ARCHITECTURE',
    categoryLabel: '🛡️ Alta Disponibilidad & DR',
    engine: 'MariaDB Galera / MySQL',
    title: 'Quorum & Split-Brain Prevention en Galera Cluster 4',
    highlightBadge: 'Quorum 3-Nodos Activo-Activo',
    summary: 'La configuración de un tercer nodo árbitro (garbd) previene estados split-brain en cortes de red entre datacenters.',
    keyPoints: [
      'Sincronización síncrona mediante certificación WSREP',
      'Flow Control adaptativo para evitar stalls',
      'Failover de balanceo con ProxySQL o HAProxy',
    ],
    diagramType: 'cluster',
    colorTheme: 'emerald',
    active: true,
    publishedDate: '2026-03-01',
    author: 'High Availability Core',
  },
  {
    id: 'tip-5',
    category: 'SECURITY',
    categoryLabel: '🔒 Seguridad & Compliance',
    engine: 'SQL Server & Multi-DB',
    title: 'Always Encrypted con Secure Enclaves & TDE Hardware',
    highlightBadge: 'Zero Trust DB Security',
    summary: 'Protección criptográfica de columnas sensibles incluso frente a administradores de infraestructura con privilegios elevados.',
    keyPoints: [
      'Claves administradas en Hardware HSM / Key Vault',
      'Cumplimiento estricto ISO 27001 / PCI-DSS v4.0',
      'Auditoría unificada de accesos a nivel de kernel',
    ],
    diagramType: 'shield',
    colorTheme: 'rose',
    active: true,
    publishedDate: '2026-02-14',
    author: 'Cybersecurity DB Unit',
  },
  {
    id: 'tip-6',
    category: 'TIP',
    categoryLabel: '💡 Tip de Indexación & SQL',
    engine: 'MongoDB Atlas & Sharding',
    title: 'Índices Compuestos: La Regla ESR (Equality, Sort, Range)',
    highlightBadge: 'Index Scan 100% Eficiente',
    summary: 'Ordenar los campos del índice compuesto siguiendo Estricta Igualdad -> Ordenamiento -> Rango minimiza los keysExamined.',
    keyPoints: [
      'Garantiza escaneos de índice cubiertos (Covered Queries)',
      'Reduce consumo de CPU y memoria WiredTiger',
      'Optimiza el enrutamiento de consultas en Shards',
    ],
    diagramType: 'code',
    colorTheme: 'blue',
    active: true,
    publishedDate: '2026-03-20',
    author: 'NoSQL Master Team',
  },
];

const STORAGE_KEY = 'jrem_db_news_tips_v1';

export function loadDatabaseNewsTips(): DatabaseNewsTip[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveDatabaseNewsTips(INITIAL_DATABASE_NEWS_TIPS);
      return INITIAL_DATABASE_NEWS_TIPS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_DATABASE_NEWS_TIPS;
  } catch (err) {
    console.error('Error loading database news/tips:', err);
    return INITIAL_DATABASE_NEWS_TIPS;
  }
}

export function saveDatabaseNewsTips(tips: DatabaseNewsTip[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tips));
    // Dispatch custom event for real-time listeners across tabs/components
    window.dispatchEvent(new CustomEvent('jrem_news_tips_updated', { detail: tips }));
  } catch (err) {
    console.error('Error saving database news/tips:', err);
  }
}

export function resetDatabaseNewsTips(): DatabaseNewsTip[] {
  saveDatabaseNewsTips(INITIAL_DATABASE_NEWS_TIPS);
  return INITIAL_DATABASE_NEWS_TIPS;
}
