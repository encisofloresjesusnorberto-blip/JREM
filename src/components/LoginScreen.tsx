import React, { useState, useEffect, useMemo } from 'react';
import { UserAccount, UserRole } from '../types';
import {
  INITIAL_USER_ACCOUNTS,
  DEMO_CREDENTIALS,
  DemoCredential,
  validateCredentials,
} from '../data/userAccountsData';
import { HighUpLogo } from './HighUpLogo';
import { LoginDatabaseNewsCard } from './LoginDatabaseNewsCard';
import { loginAudio, AmbientSoundscape } from '../utils/audioSynth';
import {
  LoginAnimatedBackground,
  LoginThemeKey,
  HolographicMatrixType,
  HOLOGRAPHIC_MATRIX_LABELS,
  ALL_MATRIX_TYPES,
  LOGIN_THEME_PALETTES,
  MATRIX_CYCLE_SECONDS,
} from './LoginAnimatedBackground';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Timer,
  Play,
  Pause,
  Activity,
  ChevronRight,
  Volume2,
  VolumeX,
  KeyRound,
  CheckCircle2,
  Settings,
  X,
  Database,
  Cpu,
  Server,
  Radio,
  Zap,
  Layers,
  Sliders,
} from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (user: UserAccount) => void;
}

// 10 Rich Rotating Themes for Login Screen
const ROTATION_THEMES: LoginThemeKey[] = [
  'black',
  'ice',
  'bizarro',
  'obscuro',
  'azul',
  'verde',
  'grafito',
  'arena',
  'naranja',
  'claro',
];
const ROTATION_INTERVAL_SECONDS = 30;

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
}) => {
  // Login screen theme rotation state
  const [loginThemeIndex, setLoginThemeIndex] = useState<number>(0);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(ROTATION_INTERVAL_SECONDS);
  const [isAutoRotatePaused, setIsAutoRotatePaused] = useState<boolean>(false);

  // Holographic 3D AI Matrix form state (120 seconds cycle with progressive morphing)
  const [currentMatrix, setCurrentMatrix] = useState<HolographicMatrixType>('octagon_circle');
  const [forcedMatrix, setForcedMatrix] = useState<HolographicMatrixType | null>(null);
  const [matrixSecondsLeft, setMatrixSecondsLeft] = useState<number>(MATRIX_CYCLE_SECONDS);

  // Audio mute state & rotating soundscape info
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [activeSoundscape, setActiveSoundscape] = useState<AmbientSoundscape>(loginAudio.getCurrentSoundscape());

  // Wallpaper / Ambient Mode (80% transparent login card when > 30s passed without user interaction)
  const [isBackgroundMode, setIsBackgroundMode] = useState<boolean>(false);
  const [idleSeconds, setIdleSeconds] = useState<number>(0);
  const lastActivityRef = React.useRef<number>(Date.now());

  // Settings dropdown/modal visibility state
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const currentLoginTheme = ROTATION_THEMES[loginThemeIndex];

  // Form State
  const [usernameOrEmail, setUsernameOrEmail] = useState<string>('admin');
  const [password, setPassword] = useState<string>('admin2026');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);

  // Initialize and play ambient audio loop upon entering or interaction
  useEffect(() => {
    setActiveSoundscape(loginAudio.getCurrentSoundscape());
    loginAudio.playAmbientLogin();

    const startAudioOnFirstInteraction = () => {
      loginAudio.playAmbientLogin();
      window.removeEventListener('pointerdown', startAudioOnFirstInteraction);
      window.removeEventListener('keydown', startAudioOnFirstInteraction);
    };

    window.addEventListener('pointerdown', startAudioOnFirstInteraction);
    window.addEventListener('keydown', startAudioOnFirstInteraction);

    return () => {
      loginAudio.stopAmbientLogin(false);
      window.removeEventListener('pointerdown', startAudioOnFirstInteraction);
      window.removeEventListener('keydown', startAudioOnFirstInteraction);
    };
  }, []);

  // Reset idle timer when user interacts with mouse, keyboard or touch
  const handleUserActivity = () => {
    lastActivityRef.current = Date.now();
    setIdleSeconds(0);
    if (isBackgroundMode) {
      setIsBackgroundMode(false);
    }
  };

  // Toggle wallpaper mode manually
  const toggleWallpaperMode = () => {
    setIsBackgroundMode((prev) => !prev);
  };

  // Toggle Audio Mute
  const toggleAudio = () => {
    const newMute = loginAudio.toggleMute();
    setIsAudioMuted(newMute);
  };

  // Cycle to next ambient soundscape manually
  const handleNextSoundscape = () => {
    const next = loginAudio.nextSoundscape();
    setActiveSoundscape(next);
  };

  // 30-Second Theme Rotation & Inactivity Tracker
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Theme rotation timer (unless paused)
      if (!isAutoRotatePaused) {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            setLoginThemeIndex((currentIdx) => (currentIdx + 1) % ROTATION_THEMES.length);
            return ROTATION_INTERVAL_SECONDS;
          }
          return prev - 1;
        });
      }

      // 2. Idle timer based on actual elapsed timestamp
      const elapsed = Math.floor((Date.now() - lastActivityRef.current) / 1000);
      setIdleSeconds(elapsed);
      if (elapsed >= ROTATION_INTERVAL_SECONDS) {
        setIsBackgroundMode(true);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isAutoRotatePaused]);

  // Handle Manual Theme Selection on Login
  const handleSelectThemeManual = (theme: LoginThemeKey) => {
    handleUserActivity();
    const idx = ROTATION_THEMES.indexOf(theme);
    if (idx !== -1) {
      setLoginThemeIndex(idx);
      setSecondsRemaining(ROTATION_INTERVAL_SECONDS);
    }
  };

  // Cycle or choose holographic 3D matrix model with progressive morphing
  const handleNextMatrix = () => {
    handleUserActivity();
    const active = forcedMatrix || currentMatrix;
    const currentIdx = ALL_MATRIX_TYPES.indexOf(active);
    const nextMatrix = ALL_MATRIX_TYPES[(currentIdx + 1) % ALL_MATRIX_TYPES.length];
    setForcedMatrix(nextMatrix);
    setCurrentMatrix(nextMatrix);
  };

  // Quick credential fill helper
  const handleFillCredential = (cred: DemoCredential) => {
    handleUserActivity();
    setUsernameOrEmail(cred.username);
    setPassword(cred.password);
    setErrorMessage(null);
  };

  // Handle standard login form submit with real credential verification
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleUserActivity();
    setErrorMessage(null);
    setIsLoading(true);

    setTimeout(() => {
      const validation = validateCredentials(usernameOrEmail, password);

      if (!validation.success || !validation.user) {
        setErrorMessage(validation.error || 'Credenciales inválidas.');
        setIsLoading(false);
        return;
      }

      // Successful login
      loginAudio.playLoginSuccessSound();
      const updatedUser = {
        ...validation.user,
        lastLogin: 'Ahora mismo',
      };
      setIsLoading(false);
      onLoginSuccess(updatedUser);
    }, 350);
  };

  // Quick 1-click test login for convenience
  const handleQuickLogin = (role: UserRole) => {
    handleUserActivity();
    setErrorMessage(null);
    const cred = DEMO_CREDENTIALS.find((c) => c.role === role) || {
      username: 'admin',
      password: 'admin2026',
      role: 'ADMIN',
      label: 'Admin',
      description: '',
    };
    
    setUsernameOrEmail(cred.username);
    setPassword(cred.password);
    setIsLoading(true);

    setTimeout(() => {
      const validation = validateCredentials(cred.username, cred.password);
      if (validation.success && validation.user) {
        loginAudio.playLoginSuccessSound();
        setIsLoading(false);
        onLoginSuccess({
          ...validation.user,
          lastLogin: 'Ahora mismo',
        });
      } else {
        setErrorMessage(validation.error || 'Error al autenticar usuario.');
        setIsLoading(false);
      }
    }, 250);
  };

  // Accent and UI styling colors based on current rotating theme
  const themeAccents = useMemo(() => {
    switch (currentLoginTheme) {
      // 1. BLACK / RED: Matte Crimson & Deep Slate Charcoal with Soft White Font
      case 'black':
        return {
          cardBg: 'bg-[#181215]/95 border-[#352026] shadow-2xl shadow-black/80',
          leftColBg: 'bg-[#1e1519]/92',
          rightColBg: 'bg-[#140e11]/96 border-[#352026]',
          badge: 'bg-[#991b1b]/20 text-[#d8b4b8] border border-[#b91c1c]/40',
          btnBg: 'bg-[#991b1b] hover:bg-[#7f1d1d] text-white shadow-md border border-[#b91c1c]/50 font-bold',
          focusRing: 'focus:ring-[#c53030]',
          activeTab: 'bg-[#991b1b] text-white shadow-xs border border-[#b91c1c]/50',
          progressColor: 'bg-[#c53030]',
          accentText: 'text-[#d88088]',
          indicatorColor: 'text-[#c53030]',
        };

      // 2. ICE: Glacial Cryo Skull & Cavern Cyan Blue with Platinum Slate Font
      case 'ice':
        return {
          cardBg: 'bg-[#040c17]/95 border-cyan-500/35 shadow-2xl shadow-cyan-950/60',
          leftColBg: 'bg-[#071424]/92',
          rightColBg: 'bg-[#020810]/96 border-cyan-900/40',
          badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40',
          btnBg: 'bg-gradient-to-r from-cyan-600 via-sky-600 to-cyan-700 hover:from-cyan-500 hover:via-sky-500 hover:to-cyan-600 text-white shadow-lg shadow-cyan-950/70 border border-cyan-400/40 font-bold',
          focusRing: 'focus:ring-cyan-500',
          activeTab: 'bg-gradient-to-r from-cyan-600 to-sky-600 text-white shadow-cyan-600/50',
          progressColor: 'bg-cyan-400',
          accentText: 'text-cyan-300',
          indicatorColor: 'text-cyan-300',
        };

      // 3. BIZARRO: Weathered Titanium Metal, Matte Silver & Dark Charcoal Machine
      case 'bizarro':
        return {
          cardBg: 'bg-[#0e1014]/95 border-slate-500/35 shadow-2xl shadow-black/80',
          leftColBg: 'bg-[#14181f]/92',
          rightColBg: 'bg-[#080a0d]/96 border-slate-700/50',
          badge: 'bg-slate-700/40 text-slate-200 border-slate-500/40',
          btnBg: 'bg-gradient-to-r from-slate-700 via-slate-600 to-zinc-700 hover:from-slate-600 hover:via-slate-500 hover:to-zinc-600 text-white shadow-lg shadow-black/60 border border-slate-400/40 font-bold',
          focusRing: 'focus:ring-slate-400',
          activeTab: 'bg-gradient-to-r from-slate-700 to-zinc-600 text-white shadow-slate-600/40',
          progressColor: 'bg-slate-300',
          accentText: 'text-slate-200',
          indicatorColor: 'text-slate-300',
        };

      // 4. OBSCURO: Deep Obsidian Cyber with Royal Indigo-Violet & Cold Platinum
      case 'obscuro':
        return {
          cardBg: 'bg-[#090b12]/92 border-indigo-500/25',
          leftColBg: 'bg-[#0f111d]/90',
          rightColBg: 'bg-[#07080f]/95 border-indigo-900/40',
          badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/35',
          btnBg: 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:via-purple-500 hover:to-indigo-600 shadow-indigo-950/70 border border-indigo-400/30',
          focusRing: 'focus:ring-indigo-500',
          activeTab: 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-indigo-600/40',
          progressColor: 'bg-indigo-400',
          accentText: 'text-indigo-400',
          indicatorColor: 'text-purple-400',
        };

      // 5. AZUL: Oceanic Cyber Blue (Glacial JARVIS Matrix)
      case 'azul':
        return {
          cardBg: 'bg-[#050f1e]/92 border-sky-500/25',
          leftColBg: 'bg-[#08172e]/90',
          rightColBg: 'bg-[#030913]/95 border-sky-900/40',
          badge: 'bg-sky-500/20 text-sky-300 border-sky-500/35',
          btnBg: 'bg-gradient-to-r from-sky-600 via-blue-600 to-sky-700 hover:from-sky-500 hover:via-blue-500 hover:to-sky-600 shadow-sky-950/70 border border-sky-400/30',
          focusRing: 'focus:ring-sky-500',
          activeTab: 'bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-sky-600/40',
          progressColor: 'bg-sky-400',
          accentText: 'text-sky-400',
          indicatorColor: 'text-sky-400',
        };

      // 6. GRAFITO: Luxury Obsidian Gold & Amber Ultron
      case 'grafito':
        return {
          cardBg: 'bg-[#0e0f14]/92 border-amber-500/25',
          leftColBg: 'bg-[#151720]/90',
          rightColBg: 'bg-[#090a0d]/95 border-amber-900/40',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/35',
          btnBg: 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-500 hover:via-orange-500 hover:to-amber-600 shadow-amber-950/70 border border-amber-400/30',
          focusRing: 'focus:ring-amber-500',
          activeTab: 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-amber-600/40',
          progressColor: 'bg-amber-400',
          accentText: 'text-amber-400',
          indicatorColor: 'text-amber-400',
        };

      // 7. ARENA: Authentic Sahara Sand, Desert Bronze & Golden Dunes
      case 'arena':
        return {
          cardBg: 'bg-[#1a140b]/94 border-yellow-600/35 shadow-2xl shadow-yellow-950/40',
          leftColBg: 'bg-[#231a0e]/92',
          rightColBg: 'bg-[#130d06]/96 border-yellow-900/40',
          badge: 'bg-yellow-500/20 text-yellow-200 border-yellow-500/35',
          btnBg: 'bg-gradient-to-r from-yellow-600 via-amber-600 to-yellow-700 hover:from-yellow-500 hover:via-amber-500 hover:to-yellow-600 text-white shadow-lg shadow-yellow-950/60 border border-yellow-400/40 font-bold',
          focusRing: 'focus:ring-yellow-500',
          activeTab: 'bg-gradient-to-r from-yellow-600 to-amber-600 text-white shadow-yellow-600/40',
          progressColor: 'bg-yellow-400',
          accentText: 'text-yellow-400',
          indicatorColor: 'text-yellow-400',
        };

      // 8. NARANJA / FUEGO: Executive Obsidian Charcoal, Corporate Fire Orange & Solar Yellow
      case 'naranja':
        return {
          cardBg: 'bg-[#21242c]/95 border-[#c2410c]/60 shadow-2xl shadow-black/60',
          leftColBg: 'bg-[#2f1f18]/92',
          rightColBg: 'bg-[#16181d]/96 border-[#c2410c]/50',
          badge: 'bg-[#facc15]/20 text-[#facc15] border-[#c2410c]/60',
          btnBg: 'bg-[#facc15] hover:bg-[#facc15]/90 text-[#16181d] shadow-lg shadow-black/50 border border-[#facc15] font-black',
          focusRing: 'focus:ring-[#facc15]',
          activeTab: 'bg-[#facc15] text-[#16181d] shadow-[#facc15]/30 font-bold',
          progressColor: 'bg-gradient-to-r from-[#c2410c] to-[#facc15]',
          accentText: 'text-[#facc15]',
          indicatorColor: 'text-[#facc15]',
        };

      // 9. CLARO: Executive Sapphire Slate & Clean Tech Blue
      case 'claro':
        return {
          cardBg: 'bg-[#0b1323]/95 border-blue-800/35 shadow-2xl shadow-slate-900/30',
          leftColBg: 'bg-[#101b30]/92',
          rightColBg: 'bg-[#070c17]/96 border-blue-900/40',
          badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
          btnBg: 'bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 hover:from-blue-600 hover:via-blue-500 hover:to-sky-500 text-white shadow-md shadow-blue-900/40 border border-blue-400/40 font-bold',
          focusRing: 'focus:ring-blue-500',
          activeTab: 'bg-gradient-to-r from-blue-600 to-sky-600 text-white shadow-blue-600/40',
          progressColor: 'bg-blue-400',
          accentText: 'text-sky-400',
          indicatorColor: 'text-blue-400',
        };

      // 10. VERDE: Emerald Matrix
      case 'verde':
      default:
        return {
          cardBg: 'bg-[#04120b]/92 border-emerald-500/25',
          leftColBg: 'bg-[#071d12]/90',
          rightColBg: 'bg-[#020b06]/95 border-emerald-900/40',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35',
          btnBg: 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:via-teal-500 hover:to-emerald-600 shadow-emerald-950/70 border border-emerald-400/30',
          focusRing: 'focus:ring-emerald-500',
          activeTab: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-600/40',
          progressColor: 'bg-emerald-400',
          accentText: 'text-emerald-400',
          indicatorColor: 'text-emerald-400',
        };
    }
  }, [currentLoginTheme]);

  const activeMatrixMeta = HOLOGRAPHIC_MATRIX_LABELS[forcedMatrix || currentMatrix] || HOLOGRAPHIC_MATRIX_LABELS.jarvis;
  const progressPercent = ((ROTATION_INTERVAL_SECONDS - secondsRemaining) / ROTATION_INTERVAL_SECONDS) * 100;
  const matrixProgressPercent = ((MATRIX_CYCLE_SECONDS - matrixSecondsLeft) / MATRIX_CYCLE_SECONDS) * 100;

  return (
    <div
      onMouseMove={handleUserActivity}
      onKeyDown={handleUserActivity}
      onTouchStart={handleUserActivity}
      className="h-screen max-h-screen w-full flex flex-col justify-between relative overflow-hidden select-none font-sans bg-[#06090e]"
    >
      {/* 3D Holographic AI Neural Matrix Background with 120s Morphing Cycle */}
      <LoginAnimatedBackground
        theme={currentLoginTheme}
        isBackgroundMode={isBackgroundMode}
        forcedMatrixType={forcedMatrix}
        onMatrixChange={(newMatrix, secLeft) => {
          setCurrentMatrix(newMatrix);
          setMatrixSecondsLeft(secLeft);
        }}
      />

      {/* Top Bar: Brand + Single Settings Gear Button (Banner increased +20% in size) */}
      <header className={`relative z-10 w-full px-5 py-3 sm:px-8 sm:py-3.5 flex items-center justify-between flex-wrap gap-2.5 flex-shrink-0 transition-opacity duration-700 ${isBackgroundMode ? 'opacity-35 hover:opacity-100' : 'opacity-100'}`}>
        {/* Brand Logo & Version Pill (Banner size +20%: logo height=48, larger padding and typography) */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-black/65 border border-white/20 backdrop-blur-md shadow-xl">
          <HighUpLogo currentTheme={currentLoginTheme === 'naranja' ? 'arena' : currentLoginTheme} height={48} />
          <span className="text-xs font-mono font-bold text-white drop-shadow-xs hidden sm:inline-block">
            JREM v4.0 Enterprise
          </span>
        </div>

        {/* Header Right: Single Settings / Options Button with Theme Standardization */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="login-settings-toggle-btn"
            onClick={() => {
              handleUserActivity();
              setIsSettingsOpen(!isSettingsOpen);
            }}
            title="Ajustes de Entorno: Temas, Geometría 3D, Audio, Wallpaper y Perfiles Demo"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold backdrop-blur-md shadow-lg transition-all cursor-pointer group active:scale-95 ${
              isSettingsOpen
                ? `${themeAccents.activeTab} ring-2 ring-white/30`
                : 'bg-black/60 hover:bg-black/80 border-white/20 text-slate-200 hover:text-white'
            }`}
          >
            <Settings className={`w-4 h-4 transition-transform duration-300 ${isSettingsOpen ? 'rotate-90 text-white' : `group-hover:rotate-45 ${themeAccents.accentText}`}`} />
            <span className="font-medium hidden sm:inline">Ajustes & Opciones</span>
            <div className={`w-2 h-2 rounded-full animate-pulse shadow-[0_0_6px_currentColor] ${themeAccents.indicatorColor}`} />
          </button>
        </div>
      </header>

      {/* Settings & Environment Options Modal / Dropdown */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-[#090d14]/95 border border-cyan-500/35 shadow-2xl shadow-black/90 overflow-hidden text-slate-100 animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-black/40">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white tracking-wide">
                    Configuración de Entorno & Ajustes Visuales
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Personaliza hologramas 3D, pistas de audio, temas y accesos demo
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
              {/* 1. SELECCIÓN DE TEMAS Y ROTACIÓN */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    Paleta de Temas Visuales (10 Temas Disponibles)
                  </span>
                  {/* Timer & Pause/Resume */}
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/40 border border-white/15 text-[10px] font-mono text-slate-300">
                    <Timer className="w-3 h-3 text-slate-400" />
                    <span>{secondsRemaining}s</span>
                    <button
                      type="button"
                      onClick={() => {
                        handleUserActivity();
                        setIsAutoRotatePaused(!isAutoRotatePaused);
                      }}
                      title={isAutoRotatePaused ? 'Reanudar rotación automática' : 'Pausar rotación automática'}
                      className="text-slate-300 hover:text-white ml-0.5 transition-colors cursor-pointer"
                    >
                      {isAutoRotatePaused ? <Play className="w-3 h-3 text-amber-400" /> : <Pause className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {ROTATION_THEMES.map((thm) => {
                    const def = LOGIN_THEME_PALETTES[thm];
                    const isThmActive = thm === currentLoginTheme;
                    return (
                      <button
                        key={thm}
                        type="button"
                        onClick={() => handleSelectThemeManual(thm)}
                        className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-semibold border transition-all cursor-pointer flex items-center justify-between ${
                          isThmActive
                            ? 'bg-cyan-500/30 border-cyan-400 text-white font-black shadow-xs ring-1 ring-cyan-400/50'
                            : 'bg-black/30 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white'
                        }`}
                      >
                        <span className="capitalize">{def.name}</span>
                        {isThmActive && <CheckCircle2 className="w-3 h-3 text-cyan-300" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. GEOMETRÍA 3D HOLOGRÁFICA */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-purple-300 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-purple-400" />
                    Matriz Holográfica 3D (Ciclo de 120s con Morphing)
                  </span>
                  <span className="text-[10px] font-mono text-purple-200">
                    Cambio en: {matrixSecondsLeft}s
                  </span>
                </div>

                {/* Active Geometry Highlight */}
                <div className="p-2.5 rounded-xl bg-black/40 border border-purple-500/30 mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl animate-pulse">{activeMatrixMeta.iconSymbol}</span>
                    <div>
                      <h4 className="text-xs font-bold text-white">{activeMatrixMeta.name}</h4>
                      <p className="text-[9.5px] text-purple-200">{activeMatrixMeta.subtitle}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleNextMatrix}
                    className="px-2 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-purple-200 text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <span>Siguiente</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>

                {/* 3D Shapes Chips */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {ALL_MATRIX_TYPES.map((mType) => {
                    const mMeta = HOLOGRAPHIC_MATRIX_LABELS[mType];
                    const isSelected = (forcedMatrix || currentMatrix) === mType;
                    return (
                      <button
                        key={mType}
                        type="button"
                        onClick={() => {
                          handleUserActivity();
                          setForcedMatrix(mType);
                          setCurrentMatrix(mType);
                        }}
                        className={`p-1.5 rounded-xl border text-[10px] text-left transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-purple-500/30 border-purple-400 text-purple-100 font-bold ring-1 ring-purple-400/50'
                            : 'bg-black/30 hover:bg-white/10 border-white/10 text-slate-300'
                        }`}
                      >
                        <span className="text-sm">{mMeta.iconSymbol}</span>
                        <span className="truncate">{mMeta.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. AUDIO / PAISAJE SONORO & WALLPAPER */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                    Audio Ambient & Modo Wallpaper
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* Soundscape Controller */}
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleAudio}
                        className={`p-2 rounded-xl border transition-all cursor-pointer ${
                          isAudioMuted
                            ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                            : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        }`}
                      >
                        {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <div className="truncate">
                        <div className="text-[10.5px] font-bold text-white truncate">
                          {isAudioMuted ? 'Audio Silenciado' : activeSoundscape.name}
                        </div>
                        <div className="text-[9px] text-slate-400 truncate">
                          {isAudioMuted ? 'Clic para reproducir' : activeSoundscape.description}
                        </div>
                      </div>
                    </div>
                    {!isAudioMuted && (
                      <button
                        type="button"
                        onClick={handleNextSoundscape}
                        className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[9.5px] font-mono text-cyan-200 cursor-pointer ml-1"
                      >
                        Siguiente
                      </button>
                    )}
                  </div>

                  {/* Wallpaper Mode Toggle */}
                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-[10.5px] font-bold text-white">Modo Wallpaper</div>
                      <div className="text-[9px] text-slate-400">
                        {isBackgroundMode ? 'Transparencia 80% Activa' : 'Atenuación por inactividad 30s'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={toggleWallpaperMode}
                      className={`px-2.5 py-1.5 rounded-xl border text-[10.5px] font-bold transition-all cursor-pointer ${
                        isBackgroundMode
                          ? 'bg-purple-500/30 border-purple-400 text-purple-200'
                          : 'bg-white/10 hover:bg-white/20 border-white/20 text-slate-300'
                      }`}
                    >
                      {isBackgroundMode ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. PERFILES DEMO (1-CLICK) & AUTOCOMPLETADO */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    Perfiles Demo de Prueba Rápida (1-Click)
                  </span>
                  <span className="text-[9px] font-mono text-slate-400">Acceso Instantáneo</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* ADMIN */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsOpen(false);
                      handleQuickLogin('ADMIN');
                    }}
                    className="p-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/25 border border-purple-500/35 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-purple-200">1. Administrador</span>
                      <span className="text-[8.5px] font-mono px-1.5 py-0.5 rounded bg-purple-500/30 text-purple-200 font-bold">
                        Acceso Total
                      </span>
                    </div>
                    <p className="text-[9.5px] text-slate-300 mt-0.5 font-mono">admin / admin2026</p>
                  </button>

                  {/* DBA */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsOpen(false);
                      handleQuickLogin('DBA');
                    }}
                    className="p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/35 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-emerald-200">2. Usuario DBA</span>
                      <span className="text-[8.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-200 font-bold">
                        Técnico / Ops
                      </span>
                    </div>
                    <p className="text-[9.5px] text-slate-300 mt-0.5 font-mono">dba.oracle / dba2026</p>
                  </button>

                  {/* OPERADOR */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsOpen(false);
                      handleQuickLogin('OPERADOR');
                    }}
                    className="p-2.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/25 border border-sky-500/35 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-sky-200">3. Operador NOC</span>
                      <span className="text-[8.5px] font-mono px-1.5 py-0.5 rounded bg-sky-500/30 text-sky-200 font-bold">
                        Monitoreo + Inv
                      </span>
                    </div>
                    <p className="text-[9.5px] text-slate-300 mt-0.5 font-mono">operador.noc / noc2026</p>
                  </button>

                  {/* LECTURA */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsOpen(false);
                      handleQuickLogin('LECTURA');
                    }}
                    className="p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/35 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-amber-200">4. Solo Lectura</span>
                      <span className="text-[8.5px] font-mono px-1.5 py-0.5 rounded bg-amber-500/30 text-amber-200 font-bold">
                        Solo Dashboard
                      </span>
                    </div>
                    <p className="text-[9.5px] text-slate-300 mt-0.5 font-mono">auditor.consulta / auditor2026</p>
                  </button>
                </div>

                {/* Click-to-fill chips */}
                <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center gap-1 flex-wrap">
                  <span className="text-[9px] text-slate-400 mr-1">Rellenar formulario:</span>
                  {DEMO_CREDENTIALS.map((c) => (
                    <button
                      key={c.username}
                      type="button"
                      onClick={() => {
                        handleFillCredential(c);
                        setIsSettingsOpen(false);
                      }}
                      className="px-2 py-0.5 rounded-lg text-[9.5px] font-mono bg-black/40 hover:bg-white/15 border border-white/15 text-slate-300 hover:text-white cursor-pointer"
                    >
                      {c.username}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-2.5 border-t border-white/10 bg-black/40 flex items-center justify-between text-[10px] text-slate-400">
              <span>JREM Suite Enterprise · Configuración Centralizada</span>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="px-3 py-1 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold cursor-pointer transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Login Card Container: Becomes 80% transparent (opacity-20) when in Wallpaper/Background Mode */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-3 sm:px-6 py-3 my-auto min-h-0 overflow-hidden">
        <div
          onClick={handleUserActivity}
          className={`w-full max-w-4xl min-h-[520px] grid grid-cols-1 lg:grid-cols-12 gap-0 rounded-2xl sm:rounded-3xl overflow-hidden border transition-all duration-700 shadow-2xl my-auto ${
            isBackgroundMode
              ? 'opacity-20 backdrop-blur-xs scale-98 cursor-pointer ring-1 ring-white/20'
              : 'opacity-100 backdrop-blur-2xl scale-100'
          } ${themeAccents.cardBg}`}
        >
          {/* Left Column: Login Form (7 cols) - RBAC Banner with +25% Height */}
          <div className={`lg:col-span-7 px-5 sm:px-7 lg:px-8 py-6 sm:py-7 lg:py-8 flex flex-col justify-between text-slate-100 transition-colors duration-500 ${themeAccents.leftColBg}`}>
            <div>
              {/* RBAC Badge with +25% heightened presence */}
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[10px] sm:text-[11px] font-black tracking-widest uppercase px-3.5 py-1 rounded-full border transition-colors shadow-sm ${themeAccents.badge}`}>
                  Control de Acceso RBAC
                </span>
              </div>
              <h2 className="text-2xl sm:text-[26px] font-black tracking-tight text-white leading-tight">
                Iniciar Sesión en JREM Suite
              </h2>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Ingresa tus credenciales institucionales para acceder a la plataforma de monitoreo y gestión de bases de datos.
              </p>

              {/* Error Message if any */}
              {errorMessage && (
                <div className="mt-3 p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2 animate-in fade-in duration-200">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Login Form with increased input heights */}
              <form onSubmit={handleFormSubmit} className="mt-4 space-y-3.5 text-xs">
                {/* User / Email Input */}
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-200 mb-1.5">
                    Usuario o Correo Institucional
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      id="login-username-input"
                      value={usernameOrEmail}
                      onChange={(e) => {
                        handleUserActivity();
                        setUsernameOrEmail(e.target.value);
                      }}
                      placeholder="ej. admin, dba.oracle, operador.noc"
                      required
                      className={`w-full pl-9 pr-3 py-3 rounded-xl bg-black/40 border border-white/20 text-white text-xs sm:text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 ${themeAccents.focusRing} focus:border-transparent transition-all`}
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11.5px] font-bold text-slate-200">
                      Contraseña
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Autenticación SHA-256
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="login-password-input"
                      value={password}
                      onChange={(e) => {
                        handleUserActivity();
                        setPassword(e.target.value);
                      }}
                      placeholder="••••••••••••"
                      required
                      className={`w-full pl-9 pr-10 py-3 rounded-xl bg-black/40 border border-white/20 text-white text-xs sm:text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 ${themeAccents.focusRing} focus:border-transparent transition-all`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        handleUserActivity();
                        setShowPassword(!showPassword);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => {
                        handleUserActivity();
                        setRememberMe(e.target.checked);
                      }}
                      className="rounded bg-black/40 border-slate-600 text-indigo-500 focus:ring-0 w-4 h-4"
                    />
                    <span className="text-xs">Mantener sesión activa</span>
                  </label>
                  <span className="text-xs text-slate-400">
                    Soporte: dba.team@atalait.com
                  </span>
                </div>

                {/* Submit Button (Width reduced by 20%: w-[80%] mx-auto with heightened py-3) */}
                <button
                  type="submit"
                  id="login-submit-btn"
                  disabled={isLoading}
                  className={`w-[80%] mx-auto mt-2.5 py-3 px-5 rounded-xl text-white font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer ${themeAccents.btnBg}`}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Validando credenciales...</span>
                    </div>
                  ) : (
                    <>
                      <span>Acceder a la Plataforma</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Bottom Security Badge (Host IP removed per user request) */}
            <div className="mt-5 pt-3 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className={`w-4 h-4 ${themeAccents.accentText}`} />
                Cifrado TLS 1.3 & Autenticación RBAC Segura
              </span>
              <span className="text-[10.5px] font-mono text-slate-400">Atalait Enterprise</span>
            </div>
          </div>

          {/* Right Column: Database Tips, Version Releases, News & Certifications (Hidden on mobile <lg, visible on desktop) */}
          <div className={`hidden lg:flex lg:col-span-5 px-5 sm:px-6 py-6 sm:py-7 lg:py-8 border-t-0 lg:border-l flex-col justify-between transition-colors duration-500 ${themeAccents.rightColBg}`}>
            <LoginDatabaseNewsCard
              themeKey={currentLoginTheme}
              onUserActivity={handleUserActivity}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className={`relative z-10 text-center py-1.5 text-[10px] text-slate-400 border-t border-white/10 bg-black/60 backdrop-blur-md flex-shrink-0 transition-opacity duration-700 ${isBackgroundMode ? 'opacity-30' : 'opacity-100'}`}>
        © 2026 JREM Suite & Atalait · Todos los derechos reservados.
      </footer>
    </div>
  );
};
