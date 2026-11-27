import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  DatabaseNewsTip,
  loadDatabaseNewsTips,
  DiagramType,
} from '../data/databaseNewsTipsData';
import { LoginThemeKey } from './LoginAnimatedBackground';
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Award,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Database,
  Rocket,
  Shield,
  Layers,
} from 'lucide-react';

interface LoginDatabaseNewsCardProps {
  themeKey?: LoginThemeKey;
  onUserActivity?: () => void;
}

interface ThemeColorSet {
  accent: string;
  badge: string;
  text: string;
  bulletIcon: string;
  progress: string;
  button: string;
  activeDot: string;
  timerBg: string;
  diagramBorder: string;
  glow: string;
}

const LOGIN_THEME_NEWS_PALETTES: Record<LoginThemeKey, ThemeColorSet> = {
  black: {
    accent: '#ef4444',
    badge: 'bg-red-500/20 text-red-200 border-red-500/40',
    text: 'text-red-300',
    bulletIcon: 'text-red-400',
    progress: 'bg-red-500',
    button: 'bg-red-950/40 hover:bg-red-900/70 border-red-500/40 text-red-200 hover:text-white',
    activeDot: 'w-4 bg-red-400 shadow-[0_0_8px_#ef4444]',
    timerBg: 'bg-red-950/70 border-red-500/35 text-red-200',
    diagramBorder: 'border-red-500/30 bg-black/60',
    glow: 'shadow-[0_0_15px_rgba(239,68,68,0.3)]',
  },
  ice: {
    accent: '#06b6d4',
    badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40',
    text: 'text-cyan-300',
    bulletIcon: 'text-cyan-400',
    progress: 'bg-cyan-400',
    button: 'bg-cyan-950/40 hover:bg-cyan-900/70 border-cyan-500/40 text-cyan-200 hover:text-white',
    activeDot: 'w-4 bg-cyan-400 shadow-[0_0_8px_#06b6d4]',
    timerBg: 'bg-cyan-950/70 border-cyan-500/35 text-cyan-200',
    diagramBorder: 'border-cyan-500/30 bg-black/60',
    glow: 'shadow-[0_0_15px_rgba(6,182,212,0.3)]',
  },
  bizarro: {
    accent: '#cbd5e1',
    badge: 'bg-slate-700/40 text-slate-200 border-slate-500/40',
    text: 'text-slate-200',
    bulletIcon: 'text-slate-300',
    progress: 'bg-slate-300',
    button: 'bg-slate-800/60 hover:bg-slate-700/90 border-slate-500/40 text-slate-200 hover:text-white',
    activeDot: 'w-4 bg-slate-200 shadow-[0_0_8px_#cbd5e1]',
    timerBg: 'bg-slate-900/70 border-slate-500/35 text-slate-200',
    diagramBorder: 'border-slate-500/30 bg-black/60',
    glow: 'shadow-[0_0_15px_rgba(203,213,225,0.3)]',
  },
  obscuro: {
    accent: '#818cf8',
    badge: 'bg-indigo-500/20 text-indigo-200 border-indigo-500/40',
    text: 'text-indigo-300',
    bulletIcon: 'text-indigo-400',
    progress: 'bg-indigo-400',
    button: 'bg-indigo-950/40 hover:bg-indigo-900/70 border-indigo-500/40 text-indigo-200 hover:text-white',
    activeDot: 'w-4 bg-indigo-400 shadow-[0_0_8px_#818cf8]',
    timerBg: 'bg-indigo-950/70 border-indigo-500/35 text-indigo-200',
    diagramBorder: 'border-indigo-500/30 bg-black/60',
    glow: 'shadow-[0_0_15px_rgba(129,140,248,0.3)]',
  },
  azul: {
    accent: '#38bdf8',
    badge: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
    text: 'text-sky-300',
    bulletIcon: 'text-sky-400',
    progress: 'bg-sky-400',
    button: 'bg-sky-950/40 hover:bg-sky-900/70 border-sky-500/40 text-sky-200 hover:text-white',
    activeDot: 'w-4 bg-sky-400 shadow-[0_0_8px_#38bdf8]',
    timerBg: 'bg-sky-950/70 border-sky-500/35 text-sky-200',
    diagramBorder: 'border-sky-500/30 bg-black/60',
    glow: 'shadow-[0_0_15px_rgba(56,189,248,0.3)]',
  },
  verde: {
    accent: '#34d399',
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
    text: 'text-emerald-300',
    bulletIcon: 'text-emerald-400',
    progress: 'bg-emerald-400',
    button: 'bg-emerald-950/40 hover:bg-emerald-900/70 border-emerald-500/40 text-emerald-200 hover:text-white',
    activeDot: 'w-4 bg-emerald-400 shadow-[0_0_8px_#34d399]',
    timerBg: 'bg-emerald-950/70 border-emerald-500/35 text-emerald-200',
    diagramBorder: 'border-emerald-500/30 bg-black/60',
    glow: 'shadow-[0_0_15px_rgba(52,211,153,0.3)]',
  },
  grafito: {
    accent: '#fbbf24',
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    text: 'text-amber-300',
    bulletIcon: 'text-amber-400',
    progress: 'bg-amber-400',
    button: 'bg-amber-950/40 hover:bg-amber-900/70 border-amber-500/40 text-amber-200 hover:text-white',
    activeDot: 'w-4 bg-amber-400 shadow-[0_0_8px_#fbbf24]',
    timerBg: 'bg-amber-950/70 border-amber-500/35 text-amber-200',
    diagramBorder: 'border-amber-500/30 bg-black/60',
    glow: 'shadow-[0_0_15px_rgba(251,191,36,0.3)]',
  },
  arena: {
    accent: '#eab308',
    badge: 'bg-yellow-500/20 text-yellow-200 border-yellow-500/40',
    text: 'text-yellow-300',
    bulletIcon: 'text-yellow-400',
    progress: 'bg-yellow-400',
    button: 'bg-yellow-950/40 hover:bg-yellow-900/70 border-yellow-500/40 text-yellow-200 hover:text-white',
    activeDot: 'w-4 bg-yellow-400 shadow-[0_0_8px_#eab308]',
    timerBg: 'bg-yellow-950/70 border-yellow-500/35 text-yellow-200',
    diagramBorder: 'border-yellow-500/30 bg-black/60',
    glow: 'shadow-[0_0_15px_rgba(234,179,8,0.3)]',
  },
  naranja: {
    accent: '#facc15',
    badge: 'bg-[#facc15]/20 text-[#facc15] border-[#c2410c]/60',
    text: 'text-[#facc15]',
    bulletIcon: 'text-[#facc15]',
    progress: 'bg-gradient-to-r from-[#c2410c] to-[#facc15]',
    button: 'bg-[#2f1f18] hover:bg-[#c2410c]/40 border-[#c2410c]/60 text-[#fefce8] hover:text-[#facc15]',
    activeDot: 'w-4 bg-[#facc15] shadow-[0_0_8px_#facc15]',
    timerBg: 'bg-[#21242c] border-[#c2410c]/55 text-[#facc15]',
    diagramBorder: 'border-[#c2410c]/45 bg-[#16181d]/80',
    glow: 'shadow-[0_0_15px_rgba(250,204,21,0.28)]',
  },
  fuego: {
    accent: '#facc15',
    badge: 'bg-[#facc15]/20 text-[#facc15] border-[#c2410c]/60',
    text: 'text-[#facc15]',
    bulletIcon: 'text-[#facc15]',
    progress: 'bg-gradient-to-r from-[#c2410c] to-[#facc15]',
    button: 'bg-[#2f1f18] hover:bg-[#c2410c]/40 border-[#c2410c]/60 text-[#fefce8] hover:text-[#facc15]',
    activeDot: 'w-4 bg-[#facc15] shadow-[0_0_8px_#facc15]',
    timerBg: 'bg-[#21242c] border-[#c2410c]/55 text-[#facc15]',
    diagramBorder: 'border-[#c2410c]/45 bg-[#16181d]/80',
    glow: 'shadow-[0_0_15px_rgba(250,204,21,0.28)]',
  },
  claro: {
    accent: '#60a5fa',
    badge: 'bg-blue-500/20 text-blue-200 border-blue-400/40',
    text: 'text-blue-300',
    bulletIcon: 'text-blue-400',
    progress: 'bg-blue-400',
    button: 'bg-blue-950/40 hover:bg-blue-900/70 border-blue-500/40 text-blue-200 hover:text-white',
    activeDot: 'w-4 bg-blue-400 shadow-[0_0_8px_#60a5fa]',
    timerBg: 'bg-blue-950/70 border-blue-500/35 text-blue-200',
    diagramBorder: 'border-blue-500/30 bg-black/60',
    glow: 'shadow-[0_0_15px_rgba(96,165,250,0.3)]',
  },
  zafiro: {
    accent: '#60a5fa',
    badge: 'bg-blue-500/20 text-blue-200 border-blue-400/40',
    text: 'text-blue-300',
    bulletIcon: 'text-blue-400',
    progress: 'bg-blue-400',
    button: 'bg-blue-950/40 hover:bg-blue-900/70 border-blue-500/40 text-blue-200 hover:text-white',
    activeDot: 'w-4 bg-blue-400 shadow-[0_0_8px_#60a5fa]',
    timerBg: 'bg-blue-950/70 border-blue-500/35 text-blue-200',
    diagramBorder: 'border-blue-500/30 bg-black/60',
    glow: 'shadow-[0_0_15px_rgba(96,165,250,0.3)]',
  },
};

/**
 * Animated High-Tech Schematic Diagrams for Database Topics
 */
const DynamicDiagram: React.FC<{ type: DiagramType; accentColor: string }> = ({
  type,
  accentColor,
}) => {
  switch (type) {
    case 'brain':
      return (
        <div className="relative w-full h-18 rounded-xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 280 60" fill="none">
            {/* Neural Lattice Grid */}
            <line x1="30" y1="30" x2="80" y2="16" stroke={accentColor} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
            <line x1="30" y1="30" x2="80" y2="44" stroke={accentColor} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
            <line x1="80" y1="16" x2="140" y2="30" stroke={accentColor} strokeWidth="1.5" opacity="0.8" />
            <line x1="80" y1="44" x2="140" y2="30" stroke={accentColor} strokeWidth="1.5" opacity="0.8" />
            <line x1="140" y1="30" x2="200" y2="16" stroke={accentColor} strokeWidth="1.5" opacity="0.8" />
            <line x1="140" y1="30" x2="200" y2="44" stroke={accentColor} strokeWidth="1.5" opacity="0.8" />
            <line x1="200" y1="16" x2="250" y2="30" stroke={accentColor} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
            <line x1="200" y1="44" x2="250" y2="30" stroke={accentColor} strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />

            {/* Nodes */}
            <circle cx="30" cy="30" r="5.5" fill="#0f172a" stroke={accentColor} strokeWidth="2" />
            <circle cx="80" cy="16" r="5" fill={accentColor} />
            <circle cx="80" cy="44" r="5" fill={accentColor} />
            <circle cx="140" cy="30" r="8.5" fill="#1e1b4b" stroke="#bef82a" strokeWidth="2" />
            <circle cx="200" cy="16" r="5" fill={accentColor} />
            <circle cx="200" cy="44" r="5" fill={accentColor} />
            <circle cx="250" cy="30" r="5.5" fill="#0f172a" stroke={accentColor} strokeWidth="2" />

            {/* AI Vector Signal */}
            <text x="140" y="33" fill="#bef82a" fontSize="8.5" fontWeight="bold" textAnchor="middle" dominantBaseline="middle">
              AI
            </text>
            <text x="30" y="49" fill="#94a3b8" fontSize="7.5" textAnchor="middle">Query</text>
            <text x="250" y="49" fill="#94a3b8" fontSize="7.5" textAnchor="middle">Vector Top-K</text>
          </svg>
        </div>
      );

    case 'gauge':
      return (
        <div className="relative w-full h-18 rounded-xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-around px-4">
          {/* Dial 1: Buffer Hit */}
          <div className="flex flex-col items-center">
            <div className="relative w-11 h-11 flex items-center justify-center">
              <svg className="w-11 h-11 -rotate-90" viewBox="0 0 36 36">
                <path className="text-white/10" strokeWidth="3.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path stroke={accentColor} strokeDasharray="99.4, 100" strokeWidth="3.5" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <span className="absolute text-[9px] font-mono font-black text-white">99.4%</span>
            </div>
            <span className="text-[8px] font-mono uppercase text-slate-300 mt-0.5">Buffer Cache</span>
          </div>

          {/* Dial 2: Latency */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/30">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-mono font-bold text-emerald-300">&lt; 0.8ms</span>
            </div>
            <span className="text-[8px] font-mono uppercase text-slate-300 mt-1">Latencia NVMe</span>
          </div>

          {/* Dial 3: Sort in Mem */}
          <div className="flex flex-col items-center">
            <div className="relative w-11 h-11 flex items-center justify-center">
              <svg className="w-11 h-11 -rotate-90" viewBox="0 0 36 36">
                <path className="text-white/10" strokeWidth="3.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path stroke="#bef82a" strokeDasharray="100, 100" strokeWidth="3.5" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <span className="absolute text-[9px] font-mono font-black text-[#bef82a]">100%</span>
            </div>
            <span className="text-[8px] font-mono uppercase text-slate-300 mt-0.5">Work_Mem RAM</span>
          </div>
        </div>
      );

    case 'rocket':
      return (
        <div className="relative w-full h-18 rounded-xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Rocket className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <div className="text-xs font-black text-amber-200">Ruta Certificada 2026</div>
              <div className="text-[9px] font-mono text-slate-300">Mastery DBA · RAC & Far Sync</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[9.5px] px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-amber-300">
            <Award className="w-3.5 h-3.5" />
            <span>OCP 1Z0-084</span>
          </div>
        </div>
      );

    case 'cluster':
      return (
        <div className="relative w-full h-18 rounded-xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-around px-4">
          {/* Node 1 */}
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 font-mono font-bold text-[10px]">
              N1
            </div>
            <span className="text-[8px] font-mono text-slate-300 mt-0.5">Master A</span>
          </div>

          {/* Sync line */}
          <div className="flex-1 max-w-[42px] h-[2px] bg-emerald-400/60 relative">
            <div className="w-2 h-2 rounded-full bg-emerald-300 absolute -top-[3px] left-1/2 -translate-x-1/2 animate-ping" />
          </div>

          {/* Node 2 */}
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 font-mono font-bold text-[10px]">
              N2
            </div>
            <span className="text-[8px] font-mono text-slate-300 mt-0.5">Master B</span>
          </div>

          {/* Sync line */}
          <div className="flex-1 max-w-[42px] h-[2px] bg-emerald-400/60 relative">
            <div className="w-2 h-2 rounded-full bg-emerald-300 absolute -top-[3px] left-1/2 -translate-x-1/2 animate-ping" />
          </div>

          {/* Node 3 Árbitro */}
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 font-mono font-bold text-[10px]">
              GARB
            </div>
            <span className="text-[8px] font-mono text-slate-300 mt-0.5">Quorum 3N</span>
          </div>
        </div>
      );

    case 'shield':
      return (
        <div className="relative w-full h-18 rounded-xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-300">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black text-rose-200">Always Encrypted Enclaves</div>
              <div className="text-[9px] font-mono text-slate-300">Zero-Trust & Cifrado Hardware HSM</div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/30 text-rose-300 font-mono text-[9px] font-bold">
            AES-256 TLS
          </span>
        </div>
      );

    case 'code':
    default:
      return (
        <div className="relative w-full h-18 rounded-xl bg-black/50 border border-white/10 overflow-hidden flex items-center justify-between px-4 font-mono text-[9.5px]">
          <div className="space-y-1 text-slate-300">
            <div>
              <span className="text-blue-400">db.collection</span>
              <span className="text-white">.createIndex(</span>
            </div>
            <div className="pl-3 text-emerald-300">
              {'{'} equality: 1, sort: -1, range: 1 {'}'}
            </div>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-blue-500/20 border border-blue-400/40 text-blue-200 font-bold text-[8.5px]">
            ESR Rule
          </div>
        </div>
      );
  }
};

export const LoginDatabaseNewsCard: React.FC<LoginDatabaseNewsCardProps> = ({
  themeKey = 'azul',
  onUserActivity,
}) => {
  const [tips, setTips] = useState<DatabaseNewsTip[]>(() => loadDatabaseNewsTips());
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(15);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Theme palette standardized to the active login theme
  const themePalette = useMemo(() => {
    return LOGIN_THEME_NEWS_PALETTES[themeKey] || LOGIN_THEME_NEWS_PALETTES.azul;
  }, [themeKey]);

  // Sync with localStorage changes / admin updates in real-time
  useEffect(() => {
    const handleUpdate = () => {
      const fresh = loadDatabaseNewsTips();
      setTips(fresh);
    };
    window.addEventListener('jrem_news_tips_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('jrem_news_tips_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const activeTips = useMemo(() => {
    const act = tips.filter((t) => t.active);
    return act.length > 0 ? act : tips;
  }, [tips]);

  const safeIndex = currentIndex % activeTips.length;
  const currentTip = activeTips[safeIndex] || activeTips[0];

  // 15-second rotation timer with automatic forward direction
  useEffect(() => {
    if (activeTips.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setDirection(1);
          setCurrentIndex((idx) => (idx + 1) % activeTips.length);
          return 15;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeTips.length, isPaused]);

  const handleNext = () => {
    if (onUserActivity) onUserActivity();
    setDirection(1);
    setCurrentIndex((idx) => (idx + 1) % activeTips.length);
    setSecondsRemaining(15);
  };

  const handlePrev = () => {
    if (onUserActivity) onUserActivity();
    setDirection(-1);
    setCurrentIndex((idx) => (idx - 1 + activeTips.length) % activeTips.length);
    setSecondsRemaining(15);
  };

  const handleSelectDot = (i: number) => {
    if (onUserActivity) onUserActivity();
    setDirection(i > safeIndex ? 1 : -1);
    setCurrentIndex(i);
    setSecondsRemaining(15);
  };

  const togglePause = () => {
    if (onUserActivity) onUserActivity();
    setIsPaused((p) => !p);
  };

  const progressPercent = ((15 - secondsRemaining) / 15) * 100;

  // Lateral page-flip / slide variants
  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 36 : -36,
      opacity: 0,
      scale: 0.98,
      filter: 'blur(2px)',
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      filter: 'blur(0px)',
      transition: {
        x: { type: 'spring' as const, stiffness: 320, damping: 32 },
        opacity: { duration: 0.28 },
        scale: { duration: 0.28 },
        filter: { duration: 0.2 },
      },
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -36 : 36,
      opacity: 0,
      scale: 0.98,
      filter: 'blur(2px)',
      transition: {
        duration: 0.22,
        ease: [0.2, 0, 0, 1] as const,
      },
    }),
  };

  return (
    <div
      id="login-db-news-tips-card"
      className="flex flex-col justify-between h-full space-y-2.5 select-none"
    >
      {/* 1. Header: Category Badge & Engine Pill (Timer box removed per user request) */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          {/* Category Tag (Enlarged typography) */}
          <span
            className={`text-[11px] sm:text-xs font-black uppercase px-2.5 py-1 rounded-lg border tracking-wide flex items-center gap-1.5 transition-colors duration-300 shadow-sm ${themePalette.badge}`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{currentTip.categoryLabel}</span>
          </span>

          {/* Engine and Highlight Badge */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-white">
              <Database className={`w-4 h-4 ${themePalette.text}`} />
              <span className="tracking-tight">{currentTip.engine}</span>
            </div>
            <span className="text-[10.5px] font-mono font-black px-2 py-0.5 rounded-md bg-white/10 text-white border border-white/15">
              {currentTip.highlightBadge}
            </span>
          </div>
        </div>

        {/* Animated Lateral Transition Container for Main Content */}
        <div className="relative overflow-hidden min-h-[235px]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentTip.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="w-full flex flex-col justify-between"
            >
              {/* Title (Enlarged +25% typography) */}
              <h3 className="text-sm sm:text-base font-black text-white leading-snug tracking-tight mb-2">
                {currentTip.title}
              </h3>

              {/* Dynamic Graphic Schematic */}
              <div className="my-2">
                <DynamicDiagram
                  type={currentTip.diagramType}
                  accentColor={themePalette.accent}
                />
              </div>

              {/* Summary Description (Enlarged +25% typography) */}
              <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed mb-3 font-normal">
                {currentTip.summary}
              </p>

              {/* Key Points Bullet List (Enlarged typography) */}
              {currentTip.keyPoints && currentTip.keyPoints.length > 0 && (
                <div className="p-2.5 sm:p-3 rounded-xl bg-black/55 border border-white/15 space-y-1.5 text-xs sm:text-[12px] text-slate-200">
                  {currentTip.keyPoints.map((pt, pIdx) => (
                    <div key={pIdx} className="flex items-start gap-2">
                      <CheckCircle2 className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${themePalette.bulletIcon}`} />
                      <span className="leading-tight">{pt}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* 2. Footer: Navigation Controls & Dots (Progress bar removed per user request) */}
      <div className="pt-2.5 border-t border-white/10 space-y-2">
        {/* Navigation Dots and Prev/Next buttons */}
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="font-mono text-[11px] text-slate-300 font-semibold">
            {safeIndex + 1} de {activeTips.length} tips
          </span>

          {/* Interactive Dots */}
          <div className="flex items-center gap-1.5">
            {activeTips.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                onClick={() => handleSelectDot(dotIdx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  dotIdx === safeIndex
                    ? `${themePalette.activeDot} w-5`
                    : 'w-2 bg-white/25 hover:bg-white/50'
                }`}
                title={`Ir a tip #${dotIdx + 1}`}
              />
            ))}
          </div>

          {/* Previous / Next Arrows with standardized theme styles */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer active:scale-95 ${themePalette.button}`}
              title="Anterior noticia/tip"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className={`p-1.5 rounded-lg border transition-all cursor-pointer active:scale-95 ${themePalette.button}`}
              title="Siguiente noticia/tip"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
