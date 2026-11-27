import React from 'react';
import { EngineType } from '../types';

// Oracle: Contenedor clásico / Cilindro de BD (estilo limpio y reconocible)
export const OracleContourIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="white"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
    <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
  </svg>
);

// PostgreSQL: Elefante frontal fiel (adjunto por el usuario - cabeza frontal, orejas redondeadas, trompa con curva hacia la derecha y colmillos)
export const PostgresContourIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    stroke="currentColor"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {/* Oreja Izquierda */}
    <path d="M 40 28 C 30 26 23 32 23 45 C 23 54 28 60 38 60 C 40 60 41 57 41 53" />
    {/* Oreja Derecha */}
    <path d="M 60 28 C 70 26 77 32 77 45 C 77 54 72 60 62 60 C 60 60 59 57 59 53" />
    {/* Cúpula superior de la cabeza */}
    <path d="M 37 32 C 43 25 57 25 63 32" />
    {/* Colmillo izquierdo */}
    <path d="M 39 52 C 37 57 34 63 42 63" />
    {/* Colmillo derecho */}
    <path d="M 61 52 C 63 57 66 63 58 63" />
    {/* Trompa central bajando y curvándose a la derecha al final */}
    <path d="M 43 45 C 43 60 44 70 44 74 C 44 77 48 78 51 77 C 54 76 54 72 51 71 C 48 71 48 74 48 74" />
    {/* Ojos capsulares */}
    <line x1="41" y1="42" x2="41" y2="47" strokeWidth="4.5" stroke="currentColor" />
    <line x1="59" y1="42" x2="59" y2="47" strokeWidth="4.5" stroke="currentColor" />
  </svg>
);

// MySQL: Delfín saltando hacia arriba-izquierda (adjunto por el usuario - hocico redondeado, aleta dorsal, aleta pectoral, cola bífida)
export const MysqlContourIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    stroke="currentColor"
    strokeWidth="4.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {/* Silueta completa del delfín saltando */}
    <path d="M 33 28 C 30 27 27 29 28 32 C 30 38 35 46 38 52 C 36 53 35 56 36 60 C 37 63 41 65 44 61 C 47 57 49 53 50 51 C 56 58 64 69 70 76 L 68 81 C 70 82 74 81 74 77 C 74 75 73 72 71 70 C 73 68 76 66 77 64 C 77 61 74 61 71 63 L 66 65 C 60 55 54 44 50 38 C 53 35 59 34 65 37 C 62 42 59 45 56 46 C 53 43 50 40 46 36 C 41 31 36 29 33 28 Z" />
    <circle cx="36" cy="36" r="2" fill="currentColor" />
  </svg>
);

// MariaDB: León marino / foca descansando hacia la derecha (adjunto por el usuario - cabeza erguida, bigotes, aletas delantera y trasera)
export const MariaDbContourIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    stroke="currentColor"
    strokeWidth="4.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {/* Silueta del lomo, cabeza y base de la foca */}
    <path d="M 76 34 C 77 36 76 39 73 40 C 72 41 71 42 72 43 C 69 44 68 46 68 48 C 65 55 60 62 55 67 C 49 71 42 72 36 72 C 30 72 26 73 21 68 C 19 66 21 63 24 64 C 27 65 29 67 32 66 C 30 63 27 61 24 61 C 21 61 20 59 23 58 C 28 58 35 62 38 60 C 46 56 55 49 61 40 C 64 34 68 30 73 31 C 76 32 76 33 76 34 Z" />
    {/* Aleta delantera en el suelo */}
    <path d="M 57 65 C 57 70 56 75 54 78 C 55 80 58 80 61 78 C 64 75 66 69 64 64" />
    {/* Aleta trasera */}
    <path d="M 64 68 C 67 71 72 73 75 72 C 75 70 72 68 68 66" />
    {/* Ojo y bigotes */}
    <circle cx="69" cy="36" r="2" fill="currentColor" />
    <line x1="72" y1="36" x2="76" y2="36" strokeWidth="3" />
    <line x1="71" y1="39" x2="75" y2="40" strokeWidth="3" />
  </svg>
);

// MongoDB: Hoja botánica con nervadura central vertical (adjunto por el usuario)
export const MongoContourIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    stroke="currentColor"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {/* Contorno limpio de la hoja */}
    <path d="M 50 18 C 34 32 30 52 34 68 C 38 78 45 84 50 84 C 55 84 62 78 66 68 C 70 52 66 32 50 18 Z" />
    {/* Nervadura vertical central y tallo */}
    <line x1="50" y1="36" x2="50" y2="88" strokeWidth="5" />
  </svg>
);

// SQL Server: Servidor / racks de base de datos relacional
export const SqlServerContourIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="white"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect x="3" y="3" width="18" height="5" rx="1.5" />
    <rect x="3" y="10" width="18" height="5" rx="1.5" />
    <rect x="3" y="17" width="18" height="5" rx="1.5" />
    <circle cx="7" cy="5.5" r=".75" fill="white" />
    <circle cx="7" cy="12.5" r=".75" fill="white" />
    <circle cx="7" cy="19.5" r=".75" fill="white" />
    <line x1="12" y1="5.5" x2="17" y2="5.5" />
    <line x1="12" y1="12.5" x2="17" y2="12.5" />
    <line x1="12" y1="19.5" x2="17" y2="19.5" />
  </svg>
);

// Helper function to get the contour icon component by engine type
export const getEngineContourIcon = (engine: EngineType | string): React.FC<{ className?: string }> => {
  const norm = (engine || '').toUpperCase().trim();
  if (norm.includes('ORACLE')) return OracleContourIcon;
  if (norm.includes('POSTGRE')) return PostgresContourIcon;
  if (norm.includes('MARIA')) return MariaDbContourIcon;
  if (norm.includes('MYSQL')) return MysqlContourIcon;
  if (norm.includes('MONGO')) return MongoContourIcon;
  if (norm.includes('SQL SERVER') || norm.includes('MSSQL') || norm.includes('SQLSERVER')) return SqlServerContourIcon;
  return OracleContourIcon;
};
