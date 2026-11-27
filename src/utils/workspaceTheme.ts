import { AppTheme } from '../types';

export interface WorkspaceChartPalette {
  primary: string;
  primaryLight: string;
  secondary: string;
  secondaryLight: string;
  accent: string;
  warning: string;
  danger: string;
  purple: string;
  cyan: string;
  emerald: string;
  areaFill: string;
  areaStroke: string;
  barFill: string;
  pieUtilizado: string;
  pieLibre: string;
  grid: string;
  axisText: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
  badgePrimary: string;
  badgeSuccess: string;
  badgeWarning: string;
  badgeDanger: string;
  indicatorDot: string;
}

export function getWorkspaceChartTheme(theme: AppTheme | string = 'azul'): WorkspaceChartPalette {
  switch (theme) {
    case 'verde':
      return {
        primary: '#065f46',       // Forest emerald 700
        primaryLight: '#059669',  // Emerald 600
        secondary: '#047857',     // Emerald 700
        secondaryLight: '#10b981',
        accent: '#065f46',        // Forest emerald
        warning: '#d97706',
        danger: '#dc2626',
        purple: '#7c3aed',
        cyan: '#0891b2',
        emerald: '#059669',
        areaFill: 'rgba(6, 95, 70, 0.15)',
        areaStroke: '#065f46',
        barFill: '#065f46',
        pieUtilizado: '#d97706',  // Amber / Orange for used DB space
        pieLibre: '#059669',      // Emerald for free DB space
        grid: 'rgba(6, 78, 59, 0.10)',
        axisText: '#166534',
        tooltipBg: '#ffffff',
        tooltipBorder: '#bbf7d0',
        tooltipText: '#064e3b',
        badgePrimary: 'bg-[#dcfce7] text-[#064e3b] border border-[#bbf7d0] font-bold',
        badgeSuccess: 'bg-[#dcfce7] text-[#166534] border border-[#86efac] font-bold',
        badgeWarning: 'bg-amber-50 text-amber-800 border border-amber-300 font-bold',
        badgeDanger: 'bg-red-50 text-red-800 border border-red-300 font-bold',
        indicatorDot: '#065f46',
      };
    case 'azul':
      return {
        primary: '#0284c7',       // Sky 600
        primaryLight: '#38bdf8',  // Sky 400
        secondary: '#2563eb',     // Blue 600
        secondaryLight: '#60a5fa',
        accent: '#f59e0b',        // Amber 500
        warning: '#f59e0b',
        danger: '#ef4444',
        purple: '#a855f7',
        cyan: '#06b6d4',
        emerald: '#10b981',
        areaFill: 'rgba(2, 132, 199, 0.25)',
        areaStroke: '#0284c7',
        barFill: '#0284c7',
        pieUtilizado: '#f59e0b',
        pieLibre: '#0284c7',
        grid: 'rgba(255, 255, 255, 0.08)',
        axisText: '#94a3b8',
        tooltipBg: '#0b192c',
        tooltipBorder: '#1e3a8a',
        tooltipText: '#ffffff',
        badgePrimary: 'bg-sky-500/20 text-sky-300 border border-sky-500/40',
        badgeSuccess: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
        badgeWarning: 'bg-amber-500/20 text-amber-300 border border-amber-500/40',
        badgeDanger: 'bg-rose-500/20 text-rose-300 border border-rose-500/40',
        indicatorDot: '#0284c7',
      };
    case 'claro':
      return {
        primary: '#0f172a',       // Slate 900
        primaryLight: '#0284c7',  // Sky 600
        secondary: '#2563eb',     // Blue 600
        secondaryLight: '#0d9488',
        accent: '#d97706',        // Amber 600
        warning: '#ca8a04',
        danger: '#dc2626',
        purple: '#9333ea',
        cyan: '#0891b2',
        emerald: '#16a34a',
        areaFill: 'rgba(2, 132, 199, 0.15)',
        areaStroke: '#0284c7',
        barFill: '#0f172a',
        pieUtilizado: '#d97706',
        pieLibre: '#16a34a',
        grid: 'rgba(0, 0, 0, 0.08)',
        axisText: '#64748b',
        tooltipBg: '#ffffff',
        tooltipBorder: '#cbd5e1',
        tooltipText: '#0f172a',
        badgePrimary: 'bg-slate-100 text-slate-900 border border-slate-300 font-bold',
        badgeSuccess: 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold',
        badgeWarning: 'bg-amber-50 text-amber-800 border border-amber-300 font-bold',
        badgeDanger: 'bg-red-50 text-red-800 border border-red-300 font-bold',
        indicatorDot: '#0f172a',
      };
    case 'obscuro':
      return {
        primary: '#0e7440',       // Verde fuerte institucional
        primaryLight: '#15803d',
        secondary: '#166534',
        secondaryLight: '#22c55e',
        accent: '#e8940c',
        warning: '#e8940c',
        danger: '#ef4444',
        purple: '#8b5cf6',
        cyan: '#06b6d4',
        emerald: '#0e7440',
        areaFill: 'rgba(14, 116, 64, 0.22)',
        areaStroke: '#0e7440',
        barFill: '#0e7440',
        pieUtilizado: '#e8940c',
        pieLibre: '#0e7440',
        grid: 'rgba(255, 255, 255, 0.07)',
        axisText: '#94a3b8',
        tooltipBg: '#121824',
        tooltipBorder: '#2a3648',
        tooltipText: '#edf1f8',
        badgePrimary: 'bg-[#0e7440]/20 text-[#34d399] border border-[#0e7440]/50',
        badgeSuccess: 'bg-[#0e7440]/20 text-[#34d399] border border-[#0e7440]/50',
        badgeWarning: 'bg-amber-950/60 text-amber-300 border border-amber-500/40',
        badgeDanger: 'bg-rose-950/60 text-rose-300 border border-rose-500/40',
        indicatorDot: '#0e7440',
      };
    case 'grafito':
      return {
        primary: '#e8940c',       // Ámbar grafito
        primaryLight: '#f59e0b',
        secondary: '#c77a06',
        secondaryLight: '#fbbf24',
        accent: '#e8940c',
        warning: '#f59e0b',
        danger: '#ef4444',
        purple: '#a855f7',
        cyan: '#06b6d4',
        emerald: '#10b981',
        areaFill: 'rgba(232, 148, 12, 0.22)',
        areaStroke: '#e8940c',
        barFill: '#e8940c',
        pieUtilizado: '#e8940c',
        pieLibre: '#64748b',
        grid: 'rgba(255, 255, 255, 0.07)',
        axisText: '#94a3b8',
        tooltipBg: '#181a1f',
        tooltipBorder: '#353a43',
        tooltipText: '#edf1f8',
        badgePrimary: 'bg-[#e8940c]/20 text-[#f59e0b] border border-[#e8940c]/50',
        badgeSuccess: 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40',
        badgeWarning: 'bg-[#e8940c]/20 text-[#f59e0b] border border-[#e8940c]/50',
        badgeDanger: 'bg-rose-950/60 text-rose-300 border border-rose-500/40',
        indicatorDot: '#e8940c',
      };
    case 'arena':
      return {
        primary: '#e8940c',       // Ámbar arena
        primaryLight: '#f59e0b',
        secondary: '#b45309',
        secondaryLight: '#d97706',
        accent: '#e8940c',
        warning: '#d97706',
        danger: '#dc2626',
        purple: '#9333ea',
        cyan: '#0891b2',
        emerald: '#16a34a',
        areaFill: 'rgba(232, 148, 12, 0.18)',
        areaStroke: '#e8940c',
        barFill: '#e8940c',
        pieUtilizado: '#e8940c',
        pieLibre: '#94a3b8',
        grid: 'rgba(0, 0, 0, 0.08)',
        axisText: '#7a6a55',
        tooltipBg: '#fcf8f0',
        tooltipBorder: '#ddd1bb',
        tooltipText: '#3a2f22',
        badgePrimary: 'bg-[#f0e8d8] text-[#3a2f22] border border-[#ddd1bb] font-bold',
        badgeSuccess: 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold',
        badgeWarning: 'bg-amber-50 text-amber-800 border border-amber-300 font-bold',
        badgeDanger: 'bg-red-50 text-red-800 border border-red-300 font-bold',
        indicatorDot: '#e8940c',
      };
    case 'fuego':
      return {
        primary: '#facc15',
        primaryLight: '#fefce8',
        secondary: '#c2410c',
        secondaryLight: '#facc15',
        accent: '#facc15',
        warning: '#facc15',
        danger: '#c2410c',
        purple: '#c2410c',
        cyan: '#fefce8',
        emerald: '#facc15',
        areaFill: 'rgba(250, 204, 21, 0.20)',
        areaStroke: '#facc15',
        barFill: '#facc15',
        pieUtilizado: '#c2410c',
        pieLibre: '#facc15',
        grid: 'rgba(194, 65, 12, 0.25)',
        axisText: 'rgba(254, 252, 232, 0.72)',
        tooltipBg: '#21242c',
        tooltipBorder: '#c2410c',
        tooltipText: '#fefce8',
        badgePrimary: 'bg-[#facc15]/15 text-[#facc15] border border-[#facc15]/50 font-bold',
        badgeSuccess: 'bg-[#facc15]/15 text-[#facc15] border border-[#facc15]/45 font-bold',
        badgeWarning: 'bg-[#2f1f18] text-[#facc15] border border-[#c2410c] font-bold',
        badgeDanger: 'bg-[#c2410c]/30 text-[#fefce8] border border-[#c2410c] font-bold',
        indicatorDot: '#facc15',
      };
    default:
      return {
        primary: '#0284c7',
        primaryLight: '#38bdf8',
        secondary: '#0369a1',
        secondaryLight: '#7dd3fc',
        accent: '#f59e0b',
        warning: '#f59e0b',
        danger: '#ef4444',
        purple: '#a855f7',
        cyan: '#06b6d4',
        emerald: '#10b981',
        areaFill: 'rgba(2, 132, 199, 0.2)',
        areaStroke: '#0284c7',
        barFill: '#0284c7',
        pieUtilizado: '#f59e0b',
        pieLibre: '#0284c7',
        grid: 'rgba(255, 255, 255, 0.08)',
        axisText: '#94a3b8',
        tooltipBg: '#0f172a',
        tooltipBorder: '#1e293b',
        tooltipText: '#ffffff',
        badgePrimary: 'bg-sky-500/20 text-sky-300 border border-sky-500/40',
        badgeSuccess: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
        badgeWarning: 'bg-amber-500/20 text-amber-300 border border-amber-500/40',
        badgeDanger: 'bg-rose-500/20 text-rose-300 border border-rose-500/40',
        indicatorDot: '#0284c7',
      };
  }
}
