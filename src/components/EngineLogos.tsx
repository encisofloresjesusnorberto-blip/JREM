import React, { useState } from 'react';
import { EngineType } from '../types';

interface EngineLogoProps {
  engine: EngineType | string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'banner' | 'xl' | 'hero' | 'card' | 'noc';
  className?: string;
  showText?: boolean;
  isDark?: boolean;
  customScale?: string;
}

// 1. Official Standard (Light Backgrounds) PNG Logos
export const ENGINE_PNG_LOGOS: Record<string, string> = {
  ORACLE: '/logos/Oracle.png',
  POSTGRESQL: '/logos/Postgres.png',
  MARIADB: '/logos/MariaDB.png',
  MYSQL: '/logos/MySQL.png',
  MONGODB: '/logos/MongoDB.png',
  SQLSERVER: '/logos/SQLServer.png',
  'SQL SERVER': '/logos/SQLServer.png',
  MSSQL: '/logos/SQLServer.png',
};

// 2. Official White (Dark Themes: Obscuro, Black/Red Matte, Ice, Bizarro, Azul, Grafito) PNG Logos
export const ENGINE_PNG_LOGOS_WHITE: Record<string, string> = {
  ORACLE: '/logos/Oracle_White.png',
  POSTGRESQL: '/logos/Postgres_White.png',
  MARIADB: '/logos/MariaDB_White.png',
  MYSQL: '/logos/MySQL_White.png',
  MONGODB: '/logos/Mongo_White.png',
  SQLSERVER: '/logos/SQLServer_White.png',
  'SQL SERVER': '/logos/SQLServer_White.png',
  MSSQL: '/logos/SQLServer_White.png',
};

// 3. Official 6 Compact Engine Icons
export const ENGINE_PNG_ICONS: Record<string, string> = {
  ORACLE: '/img_icon/oracle_icon.png',
  POSTGRESQL: '/img_icon/postgres_icon.png',
  MARIADB: '/img_icon/mariadb_icon.png',
  MYSQL: '/img_icon/mysql_icon.png',
  MONGODB: '/img_icon/mongo_icon.png',
  SQLSERVER: '/img_icon/sqlserver_icon.png',
  'SQL SERVER': '/img_icon/sqlserver_icon.png',
  MSSQL: '/img_icon/sqlserver_icon.png',
};

export const isThemeDark = (theme: string = ''): boolean => {
  let activeTheme = theme;
  if (!activeTheme && typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr) {
      activeTheme = attr;
    } else if (typeof localStorage !== 'undefined') {
      activeTheme = localStorage.getItem('jrem_app_theme') || '';
    }
  }
  const lower = (activeTheme || '').toLowerCase();
  if (lower.includes('claro') || lower.includes('verde') || lower.includes('arena') || lower.includes('zafiro')) {
    return false;
  }
  return true;
};

const getSizeClasses = (size: string = 'md') => {
  switch (size) {
    case 'hero':
    case 'card':
      return 'h-12 sm:h-14 md:h-15 w-auto max-w-[90%] max-h-16';
    case 'noc':
      return 'h-9 sm:h-11 md:h-12 w-auto max-w-[90%] max-h-16';
    case 'xl':
      return 'h-10 sm:h-11 w-auto max-w-full';
    case 'banner':
      return 'h-7 sm:h-8 w-auto max-w-full';
    case 'lg':
      return 'h-6.5 sm:h-7.5 w-auto max-w-full';
    case 'md':
      return 'h-5.5 sm:h-6 w-auto max-w-full';
    case 'sm':
      return 'h-4.5 sm:h-5 w-auto max-w-full';
    case 'xs':
      return 'h-3.5 sm:h-4 w-auto max-w-full';
    default:
      return 'h-5.5 sm:h-6 w-auto max-w-full';
  }
};

// Scale multipliers
export const ENGINE_SCALE_MAP: Record<string, string> = {
  SQLSERVER: 'scale-[1.35]',
  'SQL SERVER': 'scale-[1.35]',
  MSSQL: 'scale-[1.35]',
  POSTGRESQL: 'scale-[1.30]',
  MYSQL: 'scale-[1.25]',
  MARIADB: 'scale-[1.20]',
  ORACLE: 'scale-[1.20]',
  MONGODB: 'scale-100',
};

// Reusable Image with Fallback Renderer
export const EnginePngImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  sizeClass?: string;
  scaleClass?: string;
}> = ({ src, alt, className = '', sizeClass = '', scaleClass = '' }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <span className={`text-xs font-bold px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200 ${className}`}>
        {alt}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={`object-contain transition-transform duration-150 ${sizeClass} ${scaleClass} ${className}`}
      loading="eager"
      decoding="async"
    />
  );
};

// 1. ORACLE DATABASE LOGO
export const OracleLogo: React.FC<{ size?: string; className?: string; showText?: boolean; isDark?: boolean }> = ({
  size = 'md',
  className = '',
  isDark,
}) => {
  const effectiveIsDark = isDark !== undefined ? isDark : isThemeDark();
  const sizeClass = getSizeClasses(size);
  const src = effectiveIsDark ? ENGINE_PNG_LOGOS_WHITE.ORACLE : ENGINE_PNG_LOGOS.ORACLE;
  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <EnginePngImage src={src} alt="Oracle Database" sizeClass={sizeClass} scaleClass="scale-[1.20]" />
    </div>
  );
};

// 2. POSTGRESQL LOGO
export const PostgresLogo: React.FC<{ size?: string; className?: string; showText?: boolean; isDark?: boolean }> = ({
  size = 'md',
  className = '',
  isDark,
}) => {
  const effectiveIsDark = isDark !== undefined ? isDark : isThemeDark();
  const sizeClass = getSizeClasses(size);
  const src = effectiveIsDark ? ENGINE_PNG_LOGOS_WHITE.POSTGRESQL : ENGINE_PNG_LOGOS.POSTGRESQL;
  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <EnginePngImage src={src} alt="PostgreSQL" sizeClass={sizeClass} scaleClass="scale-[1.30]" />
    </div>
  );
};

// 3. MYSQL LOGO
export const MysqlLogo: React.FC<{ size?: string; className?: string; showText?: boolean; isDark?: boolean }> = ({
  size = 'md',
  className = '',
  isDark,
}) => {
  const effectiveIsDark = isDark !== undefined ? isDark : isThemeDark();
  const sizeClass = getSizeClasses(size);
  const src = effectiveIsDark ? ENGINE_PNG_LOGOS_WHITE.MYSQL : ENGINE_PNG_LOGOS.MYSQL;
  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <EnginePngImage src={src} alt="MySQL" sizeClass={sizeClass} scaleClass="scale-[1.25]" />
    </div>
  );
};

// 4. MARIADB LOGO
export const MariadbLogo: React.FC<{ size?: string; className?: string; showText?: boolean; isDark?: boolean }> = ({
  size = 'md',
  className = '',
  isDark,
}) => {
  const effectiveIsDark = isDark !== undefined ? isDark : isThemeDark();
  const sizeClass = getSizeClasses(size);
  const src = effectiveIsDark ? ENGINE_PNG_LOGOS_WHITE.MARIADB : ENGINE_PNG_LOGOS.MARIADB;
  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <EnginePngImage src={src} alt="MariaDB" sizeClass={sizeClass} scaleClass="scale-[1.20]" />
    </div>
  );
};

// 5. MONGODB LOGO
export const MongodbLogo: React.FC<{ size?: string; className?: string; showText?: boolean; isDark?: boolean }> = ({
  size = 'md',
  className = '',
  isDark,
}) => {
  const effectiveIsDark = isDark !== undefined ? isDark : isThemeDark();
  const sizeClass = getSizeClasses(size);
  const src = effectiveIsDark ? ENGINE_PNG_LOGOS_WHITE.MONGODB : ENGINE_PNG_LOGOS.MONGODB;
  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <EnginePngImage src={src} alt="MongoDB" sizeClass={sizeClass} scaleClass="scale-100" />
    </div>
  );
};

// 6. SQL SERVER LOGO
export const SqlserverLogo: React.FC<{ size?: string; className?: string; showText?: boolean; isDark?: boolean }> = ({
  size = 'md',
  className = '',
  isDark,
}) => {
  const effectiveIsDark = isDark !== undefined ? isDark : isThemeDark();
  const sizeClass = getSizeClasses(size);
  const src = effectiveIsDark ? ENGINE_PNG_LOGOS_WHITE.SQLSERVER : ENGINE_PNG_LOGOS.SQLSERVER;
  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <EnginePngImage src={src} alt="Microsoft SQL Server" sizeClass={sizeClass} scaleClass="scale-[1.35]" />
    </div>
  );
};

// Universal EngineLogo selector (renders official permanent PNG with dark/white support)
export const EngineLogo: React.FC<EngineLogoProps> = ({
  engine,
  size = 'md',
  className = '',
  showText = true,
  isDark,
  customScale,
}) => {
  const eng = String(engine).toUpperCase().trim();
  const effectiveIsDark = isDark !== undefined ? isDark : isThemeDark();
  const sizeClass = getSizeClasses(size);
  const scaleClass = customScale || ENGINE_SCALE_MAP[eng] || 'scale-100';

  // If showText is explicitly false, render the compact engine emblem icon
  if (!showText) {
    const iconSrc = ENGINE_PNG_ICONS[eng] || '/img_icon/oracle_icon.png';
    return (
      <div className={`inline-flex items-center justify-center select-none ${className}`}>
        <img
          src={iconSrc}
          alt={eng}
          className={`object-contain transition-transform duration-150 ${sizeClass} ${scaleClass} ${!effectiveIsDark ? 'invert' : ''}`}
          loading="eager"
          decoding="async"
        />
      </div>
    );
  }

  const src = (effectiveIsDark ? ENGINE_PNG_LOGOS_WHITE[eng] : ENGINE_PNG_LOGOS[eng]) || ENGINE_PNG_LOGOS[eng] || '/logos/Oracle.png';

  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <EnginePngImage src={src} alt={eng} sizeClass={sizeClass} scaleClass={scaleClass} />
    </div>
  );
};

// Compact icon emblem for menus (e.g. Monitoreo sidebar), tables, badges
export const EngineIcon: React.FC<{
  engine: EngineType | string;
  className?: string;
  size?: number;
  scale?: string;
  isDark?: boolean;
}> = ({ engine, className = 'w-7 h-7', size, scale, isDark }) => {
  const eng = String(engine).toUpperCase().trim();
  const effectiveIsDark = isDark !== undefined ? isDark : isThemeDark();
  const src = ENGINE_PNG_ICONS[eng] || '/img_icon/oracle_icon.png';
  const sizeStyle = size ? { width: `${size}px`, height: `${size}px` } : undefined;

  return (
    <div
      style={sizeStyle}
      className={`inline-flex items-center justify-center flex-shrink-0 select-none ${className}`}
    >
      <img
        src={src}
        alt={eng}
        className={`w-full h-full object-contain transition-transform duration-100 ${!effectiveIsDark ? 'invert' : ''} ${scale || ''}`}
        loading="eager"
      />
    </div>
  );
};

