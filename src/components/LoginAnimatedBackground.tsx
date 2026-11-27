import React, { useEffect, useRef } from 'react';
import { AppTheme } from '../utils/themeConfig';

export type LoginThemeKey = AppTheme | 'naranja';

// 5 Distinct Holographic AI Neural Matrices with authentic 3D geometries
export type HolographicMatrixType =
  | 'octagon_circle'
  | 'human_heart'
  | 'jarvis'
  | 'ultron'
  | 'quantum_sphere'
  | 'neural_synapse'
  | 'plasma_singularity';

export const HOLOGRAPHIC_MATRIX_LABELS: Record<
  HolographicMatrixType,
  { name: string; subtitle: string; iconSymbol: string; geometryName: string }
> = {
  octagon_circle: {
    name: 'Círculo de Octágonos',
    subtitle: 'Mandala Holográfico de Octágonos Concéntricos',
    iconSymbol: '💠',
    geometryName: 'Matriz Radial Octogonal',
  },
  human_heart: {
    name: 'Corazón Humano Anatómico',
    subtitle: 'Biomecánica Cardíaca & Red Coronaria 3D',
    iconSymbol: '❤️',
    geometryName: 'Morfología Cardíaca Real',
  },
  jarvis: {
    name: 'Mente Cuántica JARVIS',
    subtitle: 'Núcleo Geodésico & Icosaedro Holográfico',
    iconSymbol: '⚛️',
    geometryName: 'Icosaedro Cuántico',
  },
  ultron: {
    name: 'Matriz Sináptica Ultron',
    subtitle: 'Hipercubo Tesseract 4D & Circuitos de Fuego',
    iconSymbol: '⚡',
    geometryName: 'Tesseract Hiperdimensional',
  },
  quantum_sphere: {
    name: 'Esfera Multiespectral',
    subtitle: 'Conciencia Armónica Volumétrica Ondulante',
    iconSymbol: '🌐',
    geometryName: 'Esfera Ondulatoria',
  },
  neural_synapse: {
    name: 'Red de Sinapsis 3D',
    subtitle: 'Doble Hélice & Dendritas Sinápticas',
    iconSymbol: '🧠',
    geometryName: 'Doble Hélice Neuronal',
  },
  plasma_singularity: {
    name: 'Singularidad de Plasma',
    subtitle: 'Vórtice Bipiramidal & Anillo de Acreción',
    iconSymbol: '🔥',
    geometryName: 'Vórtice Relativista',
  },
};

export const ALL_MATRIX_TYPES: HolographicMatrixType[] = [
  'octagon_circle',
  'human_heart',
  'jarvis',
  'ultron',
  'quantum_sphere',
  'neural_synapse',
  'plasma_singularity',
];

export const MATRIX_CYCLE_SECONDS = 120; // Exact 120 seconds cycle requested by user

interface LoginAnimatedBackgroundProps {
  theme: LoginThemeKey;
  isBackgroundMode?: boolean; // When idle > 30s: higher particle density, full bloom
  forcedMatrixType?: HolographicMatrixType | null;
  onMatrixChange?: (matrix: HolographicMatrixType, secondsLeftInCycle: number) => void;
  targetMatrix?: HolographicMatrixType;
  transitionProgress?: number; // 0 to 1
}

// Color palettes for holographic rendering matching the movie-grade reference images
export const LOGIN_THEME_PALETTES: Record<LoginThemeKey, {
  name: string;
  bgGradient: [string, string, string];
  primaryStroke: string;
  secondaryStroke: string;
  accentStroke: string;
  glowColor: string;
  particleColor: string;
  coreGlow: string;
  coreCenter: string;
  tentacleColor: string;
  lightningColor: string;
  isLight: boolean;
}> = {
  // BLACK / RED: Matte Crimson & Deep Slate Charcoal (Refined, non-luminous matte red)
  black: {
    name: 'Rojo Mate',
    bgGradient: ['#09090b', '#121215', '#040405'],
    primaryStroke: '#71717a',
    secondaryStroke: '#52525b',
    accentStroke: '#a1a1aa',
    glowColor: 'rgba(161, 161, 170, 0.15)',
    particleColor: 'rgba(226, 232, 240, 0.85)',
    coreGlow: 'rgba(113, 113, 122, 0.40)',
    coreCenter: '#f8fafc',
    tentacleColor: 'rgba(82, 82, 91, 0.60)',
    lightningColor: '#e2e8f0',
    isLight: false,
  },
  // ICE: Glacial Cryo Skull & Ice Cavern Blue
  ice: {
    name: 'Ice Glacial',
    bgGradient: ['#010610', '#051426', '#000308'],
    primaryStroke: '#00f0ff',
    secondaryStroke: '#38bdf8',
    accentStroke: '#e0f2fe',
    glowColor: 'rgba(0, 240, 255, 0.42)',
    particleColor: 'rgba(224, 242, 254, 0.95)',
    coreGlow: 'rgba(0, 240, 255, 0.8)',
    coreCenter: '#ffffff',
    tentacleColor: 'rgba(0, 240, 255, 0.85)',
    lightningColor: '#e0f2fe',
    isLight: false,
  },
  // BIZARRO: Weathered Matte Steel & Dark Titanium Machine Core
  bizarro: {
    name: 'Bizarro Plata',
    bgGradient: ['#07080a', '#12151b', '#040506'],
    primaryStroke: '#cbd5e1',
    secondaryStroke: '#94a3b8',
    accentStroke: '#f8fafc',
    glowColor: 'rgba(203, 213, 225, 0.32)',
    particleColor: 'rgba(241, 245, 249, 0.92)',
    coreGlow: 'rgba(203, 213, 225, 0.7)',
    coreCenter: '#ffffff',
    tentacleColor: 'rgba(203, 213, 225, 0.78)',
    lightningColor: '#f8fafc',
    isLight: false,
  },
  // OBSCURO: Deep Obsidian Cyber Space with Royal Violet, Indigo & Electric Cyan Sparks
  obscuro: {
    name: 'Obscuro',
    bgGradient: ['#030408', '#0b0c16', '#020204'],
    primaryStroke: '#818cf8',
    secondaryStroke: '#a855f7',
    accentStroke: '#38bdf8',
    glowColor: 'rgba(129, 140, 248, 0.28)',
    particleColor: 'rgba(192, 132, 252, 0.85)',
    coreGlow: 'rgba(168, 85, 247, 0.65)',
    coreCenter: '#ffffff',
    tentacleColor: 'rgba(129, 140, 248, 0.75)',
    lightningColor: '#c084fc',
    isLight: false,
  },
  // AZUL: Hyper-realistic JARVIS Cyan / Blue Holographic Sphere
  azul: {
    name: 'Azul JARVIS',
    bgGradient: ['#010915', '#041830', '#00040a'],
    primaryStroke: '#00f0ff',
    secondaryStroke: '#0284c7',
    accentStroke: '#38bdf8',
    glowColor: 'rgba(0, 240, 255, 0.35)',
    particleColor: 'rgba(56, 189, 248, 0.9)',
    coreGlow: 'rgba(0, 240, 255, 0.75)',
    coreCenter: '#ffffff',
    tentacleColor: 'rgba(0, 240, 255, 0.8)',
    lightningColor: '#e0f2fe',
    isLight: false,
  },
  // VERDE: Emerald Quantum Grid & Matrix Plasma
  verde: {
    name: 'Verde Matrix',
    bgGradient: ['#011209', '#032617', '#000904'],
    primaryStroke: '#10b981',
    secondaryStroke: '#34d399',
    accentStroke: '#059669',
    glowColor: 'rgba(16, 185, 129, 0.3)',
    particleColor: 'rgba(52, 211, 153, 0.85)',
    coreGlow: 'rgba(16, 185, 129, 0.65)',
    coreCenter: '#ffffff',
    tentacleColor: 'rgba(52, 211, 153, 0.75)',
    lightningColor: '#a7f3d0',
    isLight: false,
  },
  // GRAFITO: Gold / Amber Ultron Synapse Core
  grafito: {
    name: 'Grafito Ámbar',
    bgGradient: ['#0a0b0e', '#161822', '#060608'],
    primaryStroke: '#f59e0b',
    secondaryStroke: '#d97706',
    accentStroke: '#fbbf24',
    glowColor: 'rgba(245, 158, 11, 0.32)',
    particleColor: 'rgba(251, 191, 36, 0.85)',
    coreGlow: 'rgba(245, 158, 11, 0.7)',
    coreCenter: '#fffbeb',
    tentacleColor: 'rgba(245, 158, 11, 0.8)',
    lightningColor: '#fef08a',
    isLight: false,
  },
  // ARENA: Authentic Sahara Dunes & Warm Desert Gold
  arena: {
    name: 'Arena Sahara',
    bgGradient: ['#140f07', '#251b0e', '#0b0804'],
    primaryStroke: '#d4af37',
    secondaryStroke: '#b48a3c',
    accentStroke: '#f6d860',
    glowColor: 'rgba(212, 175, 55, 0.28)',
    particleColor: 'rgba(246, 216, 96, 0.85)',
    coreGlow: 'rgba(212, 175, 55, 0.65)',
    coreCenter: '#fef9c3',
    tentacleColor: 'rgba(212, 175, 55, 0.75)',
    lightningColor: '#fef08a',
    isLight: false,
  },
  // NARANJA / FUEGO: Obsidian Charcoal, Corporate Fire Orange & Solar Yellow (6-color palette)
  naranja: {
    name: 'Naranja / Fuego',
    bgGradient: ['#16181d', '#2f1f18', '#21242c'],
    primaryStroke: '#facc15',
    secondaryStroke: '#c2410c',
    accentStroke: '#facc15',
    glowColor: 'rgba(250, 204, 21, 0.34)',
    particleColor: 'rgba(250, 204, 21, 0.9)',
    coreGlow: 'rgba(194, 65, 12, 0.75)',
    coreCenter: '#fefce8',
    tentacleColor: 'rgba(194, 65, 12, 0.85)',
    lightningColor: '#facc15',
    isLight: false,
  },
  fuego: {
    name: 'Naranja Fuego',
    bgGradient: ['#16181d', '#2f1f18', '#21242c'],
    primaryStroke: '#facc15',
    secondaryStroke: '#c2410c',
    accentStroke: '#facc15',
    glowColor: 'rgba(250, 204, 21, 0.34)',
    particleColor: 'rgba(250, 204, 21, 0.9)',
    coreGlow: 'rgba(194, 65, 12, 0.75)',
    coreCenter: '#fefce8',
    tentacleColor: 'rgba(194, 65, 12, 0.85)',
    lightningColor: '#facc15',
    isLight: false,
  },
  // CLARO: Executive Sapphire Slate & Tech Platinum
  claro: {
    name: 'Claro Zafiro',
    bgGradient: ['#eef4fa', '#dbeafe', '#cbd5e1'],
    primaryStroke: '#1d4ed8',
    secondaryStroke: '#2563eb',
    accentStroke: '#0284c7',
    glowColor: 'rgba(37, 99, 235, 0.25)',
    particleColor: 'rgba(30, 64, 175, 0.8)',
    coreGlow: 'rgba(37, 99, 235, 0.6)',
    coreCenter: '#ffffff',
    tentacleColor: 'rgba(37, 99, 235, 0.75)',
    lightningColor: '#93c5fd',
    isLight: true,
  },
  zafiro: {
    name: 'Clara Zafiro',
    bgGradient: ['#eef4fa', '#dbeafe', '#cbd5e1'],
    primaryStroke: '#1d4ed8',
    secondaryStroke: '#2563eb',
    accentStroke: '#0284c7',
    glowColor: 'rgba(37, 99, 235, 0.25)',
    particleColor: 'rgba(30, 64, 175, 0.8)',
    coreGlow: 'rgba(37, 99, 235, 0.6)',
    coreCenter: '#ffffff',
    tentacleColor: 'rgba(37, 99, 235, 0.75)',
    lightningColor: '#93c5fd',
    isLight: true,
  },
};

interface MatrixNode3D {
  id: number;
  pulsePhase: number;
  size: number;
  connections: number[];
  brightness: number;
  // Normalized 3D position generators for each geometry (-1 to 1 space)
  positions: Record<HolographicMatrixType, { x: number; y: number; z: number }>;
}

// 3D Tentacle Curve
interface Tentacle3D {
  baseX: number;
  baseY: number;
  baseZ: number;
  angle: number;
  elevation: number;
  length: number;
  nodesCount: number;
  wavelength: number;
  freq: number;
  speed: number;
  phaseOffset: number;
  strokeWidth: number;
  glowStrength: number;
  direction: 'top-to-bottom' | 'bottom-to-top' | 'center-outward-front' | 'center-outward-back';
}

// Incubator Stasis Bio-Bubbles
interface IncubatorBubble3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  opacity: number;
  wobblePhase: number;
  wobbleSpeed: number;
  colorIdx: number;
}

// Flowing Harmonic Energy Wave
interface HarmonicWave {
  yOffsetRatio: number;
  amplitude: number;
  wavelength: number;
  speed: number;
  phase: number;
  alpha: number;
  strokeWidth: number;
  isFilled: boolean;
}

// Mathematical Smooth Ease In-Out for progressive morphing ("de más a menos")
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const LoginAnimatedBackground: React.FC<LoginAnimatedBackgroundProps> = ({
  theme,
  isBackgroundMode = false,
  forcedMatrixType = null,
  onMatrixChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<LoginThemeKey>(theme);
  const isBgModeRef = useRef<boolean>(isBackgroundMode);
  const forcedMatrixRef = useRef<HolographicMatrixType | null>(forcedMatrixType);

  themeRef.current = theme;
  isBgModeRef.current = isBackgroundMode;
  forcedMatrixRef.current = forcedMatrixType;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    // Morph State Management
    let currentShapeType: HolographicMatrixType = forcedMatrixRef.current || 'octagon_circle';
    let targetShapeType: HolographicMatrixType = 'octagon_circle';
    let morphProgress = 1.0; // 1.0 = fully morphed into currentShapeType
    let morphStartTime = 0;
    let isTransitioning = false;
    let lastNotifiedSeconds = -1;

    // Handle high DPI display sizing
    const handleResize = () => {
      if (!canvas) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // =========================================================================
    // 1. INITIALIZE 240 3D MATRIX NODES WITH AUTHENTIC MATHEMATICAL GEOMETRIES
    // =========================================================================
    const TOTAL_NODES = 240;
    const matrixNodes: MatrixNode3D[] = [];

    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < TOTAL_NODES; i++) {
      // -----------------------------------------------------------------------
      // 1. OCTAGON CIRCLE: Circular Mandala Matrix of Many Nested & Satellite Octagons
      // -----------------------------------------------------------------------
      let octPos: { x: number; y: number; z: number };
      if (i < 64) {
        // Outer Radial Ring of 8 Satellite Octagons arranged in a circle
        const satIdx = Math.floor(i / 8); // 0 to 7
        const vertexIdx = i % 8;
        const satAngle = (satIdx * Math.PI) / 4;
        const satDist = 0.88;
        const satRadius = 0.38;
        const vAngle = satAngle + (vertexIdx * Math.PI) / 4 + Math.PI / 8;
        octPos = {
          x: satDist * Math.cos(satAngle) + satRadius * Math.cos(vAngle),
          y: satDist * Math.sin(satAngle) + satRadius * Math.sin(vAngle),
          z: Math.sin(satIdx * 0.785) * 0.22,
        };
      } else if (i < 128) {
        // Concentric Centered Octagons (8 nested shells)
        const ringIdx = Math.floor((i - 64) / 8); // 0 to 7
        const vIdx = (i - 64) % 8;
        const ringRad = 0.22 + ringIdx * 0.17;
        const rotOffset = (ringIdx % 2 === 1 ? Math.PI / 8 : 0);
        const vAngle = (vIdx * Math.PI) / 4 + rotOffset;
        octPos = {
          x: ringRad * Math.cos(vAngle),
          y: ringRad * Math.sin(vAngle),
          z: Math.cos((ringIdx * Math.PI) / 4) * 0.18,
        };
      } else if (i < 192) {
        // Intermediate Intersecting Octagon Ring (8 mid-tier octagons)
        const midIdx = Math.floor((i - 128) / 8);
        const vIdx = (i - 128) % 8;
        const midAngle = (midIdx * Math.PI) / 4 + Math.PI / 8;
        const midDist = 0.52;
        const midRad = 0.28;
        const vAngle = (vIdx * Math.PI) / 4;
        octPos = {
          x: midDist * Math.cos(midAngle) + midRad * Math.cos(vAngle),
          y: midDist * Math.sin(midAngle) + midRad * Math.sin(vAngle),
          z: (midIdx % 2 === 0 ? 1 : -1) * 0.24,
        };
      } else {
        // Outer Boundary Octagonal Shell & Radial Intersections
        const extraIdx = i - 192;
        const vAngle = (extraIdx / 48) * Math.PI * 4;
        const outerRad = 1.35 + (extraIdx % 3) * 0.14;
        octPos = {
          x: outerRad * Math.cos(vAngle),
          y: outerRad * Math.sin(vAngle),
          z: Math.sin(vAngle * 2) * 0.15,
        };
      }

      // -----------------------------------------------------------------------
      // 2. HUMAN HEART: Real Anatomical 3D Human Heart (Ventricles, Apex, Atria, Aortic Arch, Pulmonary Trunk & Coronary Vessels)
      // -----------------------------------------------------------------------
      let heartPos: { x: number; y: number; z: number };
      if (i < 112) {
        // Myocardium & Ventricles (Left and Right Ventricles tapering to apex)
        const slice = Math.floor(i / 14); // 8 slices: 0 (apex) to 7 (base)
        const ptInSlice = i % 14;
        const tSlice = slice / 7; // 0 to 1
        const yH = -0.90 + tSlice * 0.98; // from apex (-0.90) to base (+0.08)
        const sliceAngle = (ptInSlice / 14) * Math.PI * 2;
        
        // Ventricle cone profile: expanding upwards with left ventricular lateral bulge
        const radiusBase = 0.12 + Math.pow(tSlice, 0.65) * 0.62;
        // Asymmetry: Left ventricle bulges to the left (x < 0), anterior interventricular sulcus indent
        const xBulge = sliceAngle > Math.PI * 0.5 && sliceAngle < Math.PI * 1.5 ? 1.18 : 0.95;
        const zBulge = Math.cos(sliceAngle) > 0 ? 1.10 : 0.85;
        const sulcusIndent = 1.0 - 0.18 * Math.exp(-Math.pow(sliceAngle - Math.PI * 0.45, 2) / 0.15);
        
        // Apex tilt: apex is shifted left (-0.16) and anterior (+0.12)
        const centerShiftX = -0.16 * (1 - tSlice);
        const centerShiftZ = 0.12 * (1 - tSlice);

        heartPos = {
          x: centerShiftX + radiusBase * Math.sin(sliceAngle) * xBulge * sulcusIndent,
          y: yH,
          z: centerShiftZ + radiusBase * Math.cos(sliceAngle) * zBulge * sulcusIndent,
        };
      } else if (i < 156) {
        // Left and Right Atria (Upper rounded chambers)
        const aIdx = i - 112;
        const isRightAtrium = aIdx < 22;
        const aPt = isRightAtrium ? aIdx : aIdx - 22;
        const phi = (aPt / 22) * Math.PI * 2;
        const yA = 0.16 + Math.sin(phi * 2) * 0.14;
        if (isRightAtrium) {
          // Right atrium: positioned on right anterior-superior
          heartPos = {
            x: 0.30 + 0.24 * Math.cos(phi),
            y: yA,
            z: 0.08 + 0.22 * Math.sin(phi),
          };
        } else {
          // Left atrium: positioned on left posterior-superior
          heartPos = {
            x: -0.22 + 0.26 * Math.cos(phi),
            y: yA + 0.05,
            z: -0.18 + 0.22 * Math.sin(phi),
          };
        }
      } else if (i < 196) {
        // Aortic Arch (Arco Aórtico con 3 Ramas Braquiocefálicas)
        const aoIdx = i - 156;
        if (aoIdx < 28) {
          // Sweeping Aortic Arch curve: emerges from center base, loops up, arches left-back and descends
          const u = aoIdx / 27; // 0 to 1
          // Parametric Bezier-like curve for aortic arch
          const aoX = 0.06 * (1 - u) * (1 - u) + 0.02 * 2 * (1 - u) * u - 0.28 * u * u;
          const aoY = 0.15 + Math.sin(u * Math.PI) * 0.85 + (u > 0.6 ? (u - 0.6) * -0.4 : 0);
          const aoZ = 0.05 * (1 - u) + 0.08 * Math.sin(u * Math.PI) - 0.26 * u;
          // Add pipe thickness
          const pAngle = (aoIdx % 4) * (Math.PI / 2);
          const pRad = 0.085;
          heartPos = {
            x: aoX + Math.cos(pAngle) * pRad,
            y: aoY + Math.sin(pAngle) * pRad * 0.5,
            z: aoZ + Math.sin(pAngle) * pRad,
          };
        } else {
          // 3 Supra-aortic branch arteries (Brachiocephalic, Carotid, Subclavian)
          const bIdx = aoIdx - 28;
          const bBranch = Math.floor(bIdx / 4); // 0, 1, 2
          const bStep = bIdx % 4;
          const branchBaseX = bBranch === 0 ? 0.06 : bBranch === 1 ? -0.04 : -0.14;
          const branchBaseY = 0.95 + bStep * 0.06;
          const branchBaseZ = bBranch === 0 ? -0.02 : bBranch === 1 ? -0.08 : -0.14;
          heartPos = {
            x: branchBaseX,
            y: branchBaseY,
            z: branchBaseZ,
          };
        }
      } else if (i < 224) {
        // Pulmonary Trunk & Left/Right Arteries (Tronco Pulmonar que cruza por delante de la aorta)
        const pIdx = i - 196;
        const u = pIdx / 28;
        if (u < 0.5) {
          // Ascending trunk crossing anteriorly
          const t = u * 2;
          heartPos = {
            x: 0.12 * (1 - t) - 0.06 * t,
            y: 0.18 + t * 0.38,
            z: 0.24 * (1 - t) + 0.16 * t,
          };
        } else {
          // Bifurcation into Left & Right branches
          const t = (u - 0.5) * 2;
          const isLeft = (i % 2 === 0);
          heartPos = {
            x: isLeft ? -0.06 - t * 0.32 : -0.06 + t * 0.38,
            y: 0.54 + t * 0.04,
            z: 0.14 - t * 0.22,
          };
        }
      } else {
        // Superior Vena Cava & Coronary Sulcus Vessel Network
        const vIdx = i - 224;
        if (vIdx < 8) {
          // Vena Cava Superior on upper right
          const vT = vIdx / 8;
          heartPos = {
            x: 0.34,
            y: 0.25 + vT * 0.65,
            z: -0.12,
          };
        } else {
          // Anterior Coronary Artery branching down the ventricles
          const cT = (vIdx - 8) / 8;
          heartPos = {
            x: 0.04 - cT * 0.18,
            y: 0.08 - cT * 0.85,
            z: 0.32 - cT * 0.18,
          };
        }
      }

      // -----------------------------------------------------------------------
      // 3. JARVIS: Geodesic Icosahedron & Concentric Quantum Shells
      // -----------------------------------------------------------------------
      const jarvisTheta = (2 * Math.PI * i) / goldenRatio;
      const jarvisPhi = Math.acos(1 - (2 * (i + 0.5)) / TOTAL_NODES);
      const isInnerCore = i % 4 === 0;
      const jarvisRad = isInnerCore ? 0.52 : 1.0 + ((i % 5) - 2) * 0.05;
      const jarvisPos = {
        x: jarvisRad * Math.sin(jarvisPhi) * Math.cos(jarvisTheta),
        y: jarvisRad * Math.sin(jarvisPhi) * Math.sin(jarvisTheta),
        z: jarvisRad * Math.cos(jarvisPhi),
      };

      // -----------------------------------------------------------------------
      // 4. ULTRON: 4D Tesseract (Hipercubo 4D proyectado en 3D con vértices cúbicos anidados)
      // -----------------------------------------------------------------------
      const cubeLayer = i % 3; // 0 = inner cube, 1 = middle frame, 2 = outer shell
      const uScale = cubeLayer === 0 ? 0.45 : cubeLayer === 1 ? 0.85 : 1.25;
      const cubeCornerIdx = i % 8;
      const cx = (cubeCornerIdx & 1 ? 1 : -1) * uScale;
      const cy = (cubeCornerIdx & 2 ? 1 : -1) * uScale;
      const cz = (cubeCornerIdx & 4 ? 1 : -1) * uScale;
      const edgeOffset = ((Math.floor(i / 8) % 6) * 0.12 - 0.3);
      const ultronPos = {
        x: cx + (i % 3 === 0 ? edgeOffset : 0),
        y: cy + (i % 3 === 1 ? edgeOffset : 0),
        z: cz + (i % 3 === 2 ? edgeOffset : 0),
      };

      // -----------------------------------------------------------------------
      // 5. QUANTUM SPHERE: Conciencia Esférica Ondulatoria (Spherical harmonics / breathing ridges)
      // -----------------------------------------------------------------------
      const qTheta = (2 * Math.PI * i) / goldenRatio;
      const qPhi = Math.acos(1 - (2 * (i + 0.5)) / TOTAL_NODES);
      const ripple = 1.0 + 0.32 * Math.sin(qTheta * 3) * Math.cos(qPhi * 4);
      const quantumPos = {
        x: ripple * Math.sin(qPhi) * Math.cos(qTheta),
        y: ripple * Math.sin(qPhi) * Math.sin(qTheta) * 0.9,
        z: ripple * Math.cos(qPhi),
      };

      // -----------------------------------------------------------------------
      // 6. NEURAL SYNAPSE: Doble Hélice ADN & Red Cilíndrica Neuronal
      // -----------------------------------------------------------------------
      const strand = i % 2 === 0 ? 0 : Math.PI;
      const helixHeight = (i / TOTAL_NODES - 0.5) * 2.5;
      const helixAngle = (i / TOTAL_NODES) * Math.PI * 6 + strand;
      const helixRad = 0.75 + (i % 7 === 0 ? 0.4 : 0);
      const isRung = i % 5 === 0;
      const synPos = isRung
        ? {
            x: ((Math.random() - 0.5) * 1.2) * Math.cos(helixAngle),
            y: helixHeight,
            z: ((Math.random() - 0.5) * 1.2) * Math.sin(helixAngle),
          }
        : {
            x: helixRad * Math.cos(helixAngle),
            y: helixHeight,
            z: helixRad * Math.sin(helixAngle),
          };

      // -----------------------------------------------------------------------
      // 7. PLASMA SINGULARITY: Doble Vórtice Bipiramidal & Anillo de Acreción Relativista
      // -----------------------------------------------------------------------
      const isAccretionDisk = i % 3 === 0;
      let plasmaPos: { x: number; y: number; z: number };
      if (isAccretionDisk) {
        const diskAngle = (i / TOTAL_NODES) * Math.PI * 8;
        const diskRad = 0.45 + ((i % 20) / 20) * 0.95;
        plasmaPos = {
          x: diskRad * Math.cos(diskAngle),
          y: ((i % 5) - 2) * 0.04,
          z: diskRad * Math.sin(diskAngle),
        };
      } else {
        const vHeight = (i / TOTAL_NODES - 0.5) * 2.4;
        const vRadius = Math.abs(vHeight) * 0.85 + 0.18;
        const vAngle = i * 0.55;
        plasmaPos = {
          x: vRadius * Math.cos(vAngle),
          y: vHeight,
          z: vRadius * Math.sin(vAngle),
        };
      }

      matrixNodes.push({
        id: i,
        pulsePhase: Math.random() * Math.PI * 2,
        size: Math.random() * 1.1 + 0.65,
        connections: [],
        brightness: Math.random() * 0.4 + 0.6,
        positions: {
          octagon_circle: octPos,
          human_heart: heartPos,
          jarvis: jarvisPos,
          ultron: ultronPos,
          quantum_sphere: quantumPos,
          neural_synapse: synPos,
          plasma_singularity: plasmaPos,
        },
      });
    }

    // Dynamic nearest-neighbor connections for synaptic webbing
    for (let i = 0; i < TOTAL_NODES; i++) {
      const nodeA = matrixNodes[i];
      const connections: number[] = [];
      for (let j = i + 1; j < TOTAL_NODES; j++) {
        if (connections.length < 3 && Math.abs(i - j) <= 8) {
          connections.push(j);
        }
      }
      nodeA.connections = connections;
    }

    // =========================================================================
    // 2. INITIALIZE 3D MULTI-DIRECTIONAL TENTACLES & HARMONIC WAVES
    // =========================================================================
    const totalTentacles = 16;
    const tentacles: Tentacle3D[] = [];

    for (let i = 0; i < totalTentacles; i++) {
      const ang = (i / totalTentacles) * Math.PI * 2;
      const dirType: Tentacle3D['direction'] =
        i % 4 === 0
          ? 'top-to-bottom'
          : i % 4 === 1
          ? 'bottom-to-top'
          : i % 4 === 2
          ? 'center-outward-front'
          : 'center-outward-back';

      tentacles.push({
        baseX: 0,
        baseY: 0,
        baseZ: (Math.random() - 0.5) * 240,
        angle: ang,
        elevation: (Math.random() - 0.5) * Math.PI * 0.8,
        length: Math.random() * 400 + 350,
        nodesCount: 28,
        wavelength: Math.random() * 0.08 + 0.04,
        freq: Math.random() * 2.0 + 1.1,
        speed: Math.random() * 1.3 + 0.7,
        phaseOffset: Math.random() * Math.PI * 2,
        strokeWidth: Math.random() * 2.0 + 1.2,
        glowStrength: Math.random() * 0.3 + 0.6,
        direction: dirType,
      });
    }

    const harmonicWaves: HarmonicWave[] = [
      { yOffsetRatio: 0.28, amplitude: 50, wavelength: 0.0035, speed: 0.65, phase: 0, alpha: 0.15, strokeWidth: 1.8, isFilled: true },
      { yOffsetRatio: 0.45, amplitude: 65, wavelength: 0.0028, speed: 0.45, phase: 2.2, alpha: 0.20, strokeWidth: 2.0, isFilled: true },
      { yOffsetRatio: 0.58, amplitude: 55, wavelength: 0.0042, speed: 0.85, phase: 4.1, alpha: 0.16, strokeWidth: 1.6, isFilled: false },
      { yOffsetRatio: 0.72, amplitude: 75, wavelength: 0.0031, speed: 0.55, phase: 1.5, alpha: 0.18, strokeWidth: 2.2, isFilled: true },
      { yOffsetRatio: 0.85, amplitude: 60, wavelength: 0.0048, speed: 0.75, phase: 3.7, alpha: 0.14, strokeWidth: 1.5, isFilled: false },
    ];

    const totalBubbles = 65;
    const incubatorBubbles: IncubatorBubble3D[] = [];
    for (let i = 0; i < totalBubbles; i++) {
      incubatorBubbles.push({
        x: (Math.random() - 0.5) * 1300,
        y: (Math.random() - 0.5) * 900,
        z: (Math.random() - 0.5) * 700,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -Math.random() * 0.7 - 0.2,
        vz: (Math.random() - 0.5) * 0.35,
        radius: Math.random() * 4.2 + 1.6,
        opacity: Math.random() * 0.45 + 0.3,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 1.5 + 0.8,
        colorIdx: i % 3,
      });
    }

    // 3D Perspective Projection
    const project3D = (
      x: number,
      y: number,
      z: number,
      centerX: number,
      centerY: number,
      fov: number = 580
    ): { x: number; y: number; scale: number; visible: boolean } => {
      const distance = fov + z;
      if (distance <= 10) return { x: centerX, y: centerY, scale: 0.1, visible: false };
      const scale = fov / distance;
      return {
        x: centerX + x * scale,
        y: centerY + y * scale,
        scale,
        visible: true,
      };
    };

    // Watch forced matrix changes triggered manually by button
    let previousForced = forcedMatrixRef.current;

    // =========================================================================
    // MAIN RENDER & MORPH ANIMATION LOOP
    // =========================================================================
    const render = () => {
      const speedMultiplier = isBgModeRef.current ? 1.35 : 1.0;
      time += 0.011 * speedMultiplier;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const palette = LOGIN_THEME_PALETTES[themeRef.current] || LOGIN_THEME_PALETTES.obscuro;
      const isBgMode = isBgModeRef.current;
      const centerX = w * 0.5;
      const centerY = h * 0.5;

      // Check if forced matrix prop changed from user clicking the button
      if (forcedMatrixRef.current && forcedMatrixRef.current !== previousForced) {
        previousForced = forcedMatrixRef.current;
        if (forcedMatrixRef.current !== currentShapeType) {
          targetShapeType = forcedMatrixRef.current;
          isTransitioning = true;
          morphStartTime = time;
          morphProgress = 0;
        }
      }

      // 120-SECOND AUTO-ROTATION CYCLE LOGIC
      // Compute cycle timeline: 120 seconds per shape
      const totalCycleTime = time / (0.011 * 60); // approx elapsed real seconds
      const cycleSeconds = totalCycleTime % MATRIX_CYCLE_SECONDS;
      const secondsLeftInCycle = Math.max(0, Math.ceil(MATRIX_CYCLE_SECONDS - cycleSeconds));

      const autoMatrixIndex = Math.floor(totalCycleTime / MATRIX_CYCLE_SECONDS) % ALL_MATRIX_TYPES.length;
      const nextAutoMatrixIndex = (autoMatrixIndex + 1) % ALL_MATRIX_TYPES.length;
      const computedAutoCurrent = ALL_MATRIX_TYPES[autoMatrixIndex];
      const computedAutoNext = ALL_MATRIX_TYPES[nextAutoMatrixIndex];

      // Auto-morph trigger during the last 6 seconds of the 120s cycle
      const MORPH_TRANSITION_WINDOW = 6.0; // 6 seconds progressive blend
      if (!forcedMatrixRef.current) {
        if (secondsLeftInCycle <= MORPH_TRANSITION_WINDOW) {
          // Smooth progressive morphing into next shape
          const t = (MORPH_TRANSITION_WINDOW - (MATRIX_CYCLE_SECONDS - cycleSeconds)) / MORPH_TRANSITION_WINDOW;
          currentShapeType = computedAutoCurrent;
          targetShapeType = computedAutoNext;
          morphProgress = Math.min(1.0, Math.max(0, t));
        } else {
          currentShapeType = computedAutoCurrent;
          targetShapeType = computedAutoCurrent;
          morphProgress = 1.0;
        }
      } else {
        // Manual override animation handling
        if (isTransitioning) {
          const elapsed = time - morphStartTime;
          const duration = 2.4; // 2.4 seconds smooth ease
          const t = Math.min(1.0, elapsed / duration);
          morphProgress = t;
          if (t >= 1.0) {
            isTransitioning = false;
            currentShapeType = targetShapeType;
            morphProgress = 1.0;
          }
        }
      }

      // Notify parent component of current state and countdown
      if (secondsLeftInCycle !== lastNotifiedSeconds) {
        lastNotifiedSeconds = secondsLeftInCycle;
        if (onMatrixChange) {
          onMatrixChange(
            morphProgress > 0.5 ? targetShapeType : currentShapeType,
            secondsLeftInCycle
          );
        }
      }

      // 1. DRAW DEEP AMBIENT GRADIENT VOID
      const bgGrad = ctx.createLinearGradient(0, 0, w * 0.9, h);
      bgGrad.addColorStop(0, palette.bgGradient[0]);
      bgGrad.addColorStop(0.5, palette.bgGradient[1]);
      bgGrad.addColorStop(1, palette.bgGradient[2]);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. VOLUMETRIC BACKGROUND BLOOM
      const coreGlow1 = ctx.createRadialGradient(
        centerX + Math.sin(time * 0.5) * 70,
        centerY + Math.cos(time * 0.6) * 40,
        15,
        centerX,
        centerY,
        Math.max(w, h) * 0.55
      );
      coreGlow1.addColorStop(0, palette.glowColor);
      coreGlow1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = coreGlow1;
      ctx.fillRect(0, 0, w, h);

      // 3. DRAW HARMONIC FLOWING WAVES
      harmonicWaves.forEach((wave, wIdx) => {
        const baseWaveY = h * wave.yOffsetRatio;
        const waveTime = time * wave.speed + wave.phase;

        ctx.beginPath();
        ctx.moveTo(0, baseWaveY);

        const stepX = 18;
        for (let x = 0; x <= w + stepX; x += stepX) {
          const wave1 = Math.sin(x * wave.wavelength + waveTime) * wave.amplitude;
          const wave2 = Math.cos(x * wave.wavelength * 0.5 + waveTime * 0.7) * (wave.amplitude * 0.4);
          const wave3 = Math.sin(x * 0.001 + waveTime * 0.3) * 20;
          const y = baseWaveY + wave1 + wave2 + wave3;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        if (wave.isFilled) {
          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.closePath();

          const fillGrad = ctx.createLinearGradient(0, baseWaveY - wave.amplitude, 0, h);
          fillGrad.addColorStop(0, palette.glowColor);
          fillGrad.addColorStop(0.6, 'rgba(0,0,0,0.02)');
          fillGrad.addColorStop(1, 'rgba(0,0,0,0)');

          ctx.fillStyle = fillGrad;
          ctx.globalAlpha = wave.alpha * (isBgMode ? 1.3 : 1.0);
          ctx.fill();
        }

        // Wave Outline
        ctx.beginPath();
        for (let x = 0; x <= w + stepX; x += stepX) {
          const wave1 = Math.sin(x * wave.wavelength + waveTime) * wave.amplitude;
          const wave2 = Math.cos(x * wave.wavelength * 0.5 + waveTime * 0.7) * (wave.amplitude * 0.4);
          const wave3 = Math.sin(x * 0.001 + waveTime * 0.3) * 20;
          const y = baseWaveY + wave1 + wave2 + wave3;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = wIdx % 2 === 0 ? palette.primaryStroke : palette.accentStroke;
        ctx.lineWidth = wave.strokeWidth;
        ctx.globalAlpha = wave.alpha * 1.4 * (isBgMode ? 1.2 : 0.85);
        ctx.stroke();
      });

      // Base radius calculation
      const baseRadius = Math.min(w, h) * 0.17;

      // 3D Rotations
      const rotY = time * 0.45;
      const rotX = Math.sin(time * 0.3) * 0.35 + 0.2;
      const rotZ = Math.cos(time * 0.25) * 0.15;

      // Heartbeat pulse rhythm
      const beatCycle = (time * 2.6) % (Math.PI * 2);
      let matrixPulse = 1.0;
      if (beatCycle < 0.5) {
        matrixPulse = 1.0 + Math.sin((beatCycle * Math.PI) / 0.5) * 0.16;
      } else if (beatCycle < 1.0) {
        matrixPulse = 1.0 + Math.sin(((beatCycle - 0.5) * Math.PI) / 0.5) * 0.08;
      }

      // =========================================================================
      // 4. DRAW 3D TENTACLES
      // =========================================================================
      tentacles.forEach((tentacle, tIdx) => {
        const tProgress = time * tentacle.speed + tentacle.phaseOffset;
        const pts: { sx: number; sy: number; sz: number; scale: number; alpha: number }[] = [];

        for (let seg = 0; seg < tentacle.nodesCount; seg++) {
          const segFraction = seg / tentacle.nodesCount;
          const segDist = segFraction * tentacle.length;

          const waveAmp = (segFraction * 60 + 10) * Math.sin(time * 1.5 + seg * 0.2);
          const undulateX = Math.sin(tProgress + seg * tentacle.wavelength * 10) * waveAmp;
          const undulateY = Math.cos(tProgress * 0.8 + seg * tentacle.wavelength * 12) * waveAmp;
          const undulateZ = Math.sin(tProgress * 1.2 + seg * 0.4) * (waveAmp * 1.3);

          let worldX = 0;
          let worldY = 0;
          let worldZ = 0;

          switch (tentacle.direction) {
            case 'top-to-bottom':
              worldX = Math.cos(tentacle.angle) * 110 + undulateX;
              worldY = -h * 0.45 + segDist * 1.4 + undulateY;
              worldZ = tentacle.baseZ + undulateZ;
              break;

            case 'bottom-to-top':
              worldX = Math.cos(tentacle.angle) * 110 + undulateX;
              worldY = h * 0.45 - segDist * 1.4 + undulateY;
              worldZ = tentacle.baseZ + undulateZ;
              break;

            case 'center-outward-front':
              worldX = Math.cos(tentacle.angle) * (segDist * 0.9) + undulateX;
              worldY = Math.sin(tentacle.angle) * (segDist * 0.7) + undulateY;
              worldZ = -140 + segFraction * 400 + undulateZ;
              break;

            case 'center-outward-back':
            default:
              worldX = Math.cos(tentacle.angle) * (segDist * 1.1) + undulateX;
              worldY = Math.sin(tentacle.angle) * (segDist * 0.8) + undulateY;
              worldZ = 40 - segFraction * 360 + undulateZ;
              break;
          }

          const cosY = Math.cos(rotY * 0.3);
          const sinY = Math.sin(rotY * 0.3);
          const rx1 = worldX * cosY - worldZ * sinY;
          const rz1 = worldX * sinY + worldZ * cosY;

          const proj = project3D(rx1, worldY, rz1, centerX, centerY, 580);
          if (proj.visible) {
            const depthAlpha = Math.max(0.12, Math.min(1.0, (proj.scale - 0.35) * 1.4));
            pts.push({
              sx: proj.x,
              sy: proj.y,
              sz: rz1,
              scale: proj.scale,
              alpha: depthAlpha * (1 - segFraction * 0.3),
            });
          }
        }

        if (pts.length > 2) {
          ctx.beginPath();
          ctx.moveTo(pts[0].sx, pts[0].sy);
          for (let i = 1; i < pts.length; i++) {
            const xc = (pts[i - 1].sx + pts[i].sx) / 2;
            const yc = (pts[i - 1].sy + pts[i].sy) / 2;
            ctx.quadraticCurveTo(pts[i - 1].sx, pts[i - 1].sy, xc, yc);
          }

          const headScale = pts[0].scale;
          const tentacleGrad = ctx.createLinearGradient(
            pts[0].sx,
            pts[0].sy,
            pts[pts.length - 1].sx,
            pts[pts.length - 1].sy
          );
          tentacleGrad.addColorStop(0, palette.coreGlow);
          tentacleGrad.addColorStop(0.5, palette.tentacleColor);
          tentacleGrad.addColorStop(1, 'rgba(0,0,0,0)');

          ctx.strokeStyle = tentacleGrad;
          ctx.lineWidth = tentacle.strokeWidth * headScale * (isBgMode ? 1.25 : 1.0);
          ctx.globalAlpha = pts[0].alpha * 0.85 * (isBgMode ? 1.15 : 0.85);
          ctx.stroke();

          // Subtle pulse point
          const pulseIdx = Math.floor(((time * 1.8 + tIdx * 0.5) % 1) * (pts.length - 1));
          if (pts[pulseIdx]) {
            const pulsePt = pts[pulseIdx];
            ctx.beginPath();
            ctx.arc(pulsePt.sx, pulsePt.sy, Math.max(0.7, 1.2 * pulsePt.scale), 0, Math.PI * 2);
            ctx.fillStyle = palette.lightningColor;
            ctx.globalAlpha = pulsePt.alpha * 0.6;
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      });

      // =========================================================================
      // 5. COMPUTE MORPHED 3D NODE COORDINATES ("DE MÁS A MENOS" PROGRESSIVE INTERPOLATION)
      // =========================================================================
      const easedMorph = easeInOutCubic(morphProgress);

      // Compute blend weights for specific geometry structural passes
      const octWeight =
        currentShapeType === 'octagon_circle' && targetShapeType === 'octagon_circle'
          ? 1.0
          : currentShapeType === 'octagon_circle'
          ? 1.0 - easedMorph
          : targetShapeType === 'octagon_circle'
          ? easedMorph
          : 0;

      const heartWeight =
        currentShapeType === 'human_heart' && targetShapeType === 'human_heart'
          ? 1.0
          : currentShapeType === 'human_heart'
          ? 1.0 - easedMorph
          : targetShapeType === 'human_heart'
          ? easedMorph
          : 0;

      // 3D coordinate transformer & projector
      const transformAndProject = (rawX: number, rawY: number, rawZ: number) => {
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const x1 = rawX * cosY + rawZ * sinY;
        const z1 = -rawX * sinY + rawZ * cosY;

        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const y2 = rawY * cosX - z1 * sinX;
        const z2 = rawY * sinX + z1 * cosX;

        const cosZ = Math.cos(rotZ);
        const sinZ = Math.sin(rotZ);
        const x3 = x1 * cosZ - y2 * sinZ;
        const y3 = x1 * sinZ + y2 * cosZ;
        const z3 = z2;

        return project3D(x3, y3, z3, centerX, centerY, 580);
      };

      // -----------------------------------------------------------------------
      // SPECIALIZED RENDER PASS 1: 3D CIRCLE OF MANY OCTAGONS MANDALA
      // -----------------------------------------------------------------------
      if (octWeight > 0.01) {
        ctx.save();

        // 1. Draw Concentric Octagonal Rings (8 nested shells)
        const concentricRadii = [0.22, 0.40, 0.58, 0.76, 0.95, 1.15, 1.35, 1.55];
        concentricRadii.forEach((rad, rIdx) => {
          const rotOffset = rIdx % 2 === 1 ? Math.PI / 8 : 0;
          const zDepth = Math.cos((rIdx * Math.PI) / 4) * 0.18;
          const isDashed = rIdx % 2 === 1;
          const pts: { x: number; y: number; visible: boolean }[] = [];

          for (let v = 0; v < 8; v++) {
            const vAngle = (v * Math.PI) / 4 + rotOffset;
            const px = rad * Math.cos(vAngle) * baseRadius * matrixPulse;
            const py = rad * Math.sin(vAngle) * baseRadius * matrixPulse;
            const pz = zDepth * baseRadius * matrixPulse;
            pts.push(transformAndProject(px, py, pz));
          }

          ctx.beginPath();
          if (isDashed) ctx.setLineDash([6, 10]);
          else ctx.setLineDash([]);
          ctx.strokeStyle = rIdx % 2 === 0 ? palette.primaryStroke : palette.accentStroke;
          ctx.lineWidth = (1.6 - rIdx * 0.12) * (isBgMode ? 1.2 : 1.0);
          ctx.globalAlpha = octWeight * (0.85 - rIdx * 0.06);

          let started = false;
          for (let v = 0; v <= 8; v++) {
            const pt = pts[v % 8];
            if (pt.visible) {
              if (!started) {
                ctx.moveTo(pt.x, pt.y);
                started = true;
              } else {
                ctx.lineTo(pt.x, pt.y);
              }
            }
          }
          if (started) ctx.stroke();
        });

        // 2. Draw 8 Satellite Octagons arranged in a circular ring
        for (let sat = 0; sat < 8; sat++) {
          const satAngle = (sat * Math.PI) / 4;
          const satDist = 0.88;
          const satRadius = 0.38;
          const satZ = Math.sin(sat * 0.785) * 0.22;
          const pts: { x: number; y: number; visible: boolean }[] = [];

          for (let v = 0; v < 8; v++) {
            const vAngle = satAngle + (v * Math.PI) / 4 + Math.PI / 8;
            const px = (satDist * Math.cos(satAngle) + satRadius * Math.cos(vAngle)) * baseRadius * matrixPulse;
            const py = (satDist * Math.sin(satAngle) + satRadius * Math.sin(vAngle)) * baseRadius * matrixPulse;
            const pz = satZ * baseRadius * matrixPulse;
            pts.push(transformAndProject(px, py, pz));
          }

          ctx.beginPath();
          ctx.setLineDash([]);
          ctx.strokeStyle = palette.secondaryStroke;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = octWeight * 0.75;

          let started = false;
          for (let v = 0; v <= 8; v++) {
            const pt = pts[v % 8];
            if (pt.visible) {
              if (!started) {
                ctx.moveTo(pt.x, pt.y);
                started = true;
              } else {
                ctx.lineTo(pt.x, pt.y);
              }
            }
          }
          if (started) ctx.stroke();

          // Satellite center connection to main origin
          const satCenterProj = transformAndProject(
            satDist * Math.cos(satAngle) * baseRadius * matrixPulse,
            satDist * Math.sin(satAngle) * baseRadius * matrixPulse,
            satZ * baseRadius * matrixPulse
          );
          const originProj = transformAndProject(0, 0, 0);
          if (satCenterProj.visible && originProj.visible) {
            ctx.beginPath();
            ctx.setLineDash([4, 8]);
            ctx.moveTo(originProj.x, originProj.y);
            ctx.lineTo(satCenterProj.x, satCenterProj.y);
            ctx.strokeStyle = palette.accentStroke;
            ctx.globalAlpha = octWeight * 0.45;
            ctx.stroke();
          }
        }

        // 3. Radial Octagonal Spokes (8 main axes)
        for (let s = 0; s < 8; s++) {
          const sAngle = (s * Math.PI) / 4;
          const p1 = transformAndProject(
            0.15 * Math.cos(sAngle) * baseRadius * matrixPulse,
            0.15 * Math.sin(sAngle) * baseRadius * matrixPulse,
            0
          );
          const p2 = transformAndProject(
            1.55 * Math.cos(sAngle) * baseRadius * matrixPulse,
            1.55 * Math.sin(sAngle) * baseRadius * matrixPulse,
            0
          );
          if (p1.visible && p2.visible) {
            ctx.beginPath();
            ctx.setLineDash([8, 12]);
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = palette.lightningColor;
            ctx.lineWidth = 1.0;
            ctx.globalAlpha = octWeight * 0.55;
            ctx.stroke();
          }
        }

        ctx.restore();
      }

      // -----------------------------------------------------------------------
      // SPECIALIZED RENDER PASS 2: 3D REAL ANATOMICAL HUMAN HEART
      // -----------------------------------------------------------------------
      if (heartWeight > 0.01) {
        ctx.save();

        // 1. Myocardium Ventricular Contour Slices (Cone tapering down to Apex)
        const heartSlices = 10;
        for (let s = 0; s < heartSlices; s++) {
          const tSlice = s / (heartSlices - 1); // 0 (apex) to 1 (base)
          const yH = -0.90 + tSlice * 0.98;
          const radiusBase = 0.12 + Math.pow(tSlice, 0.65) * 0.62;
          const pts: { x: number; y: number; visible: boolean }[] = [];

          const numPoints = 16;
          for (let p = 0; p < numPoints; p++) {
            const phi = (p / numPoints) * Math.PI * 2;
            const xBulge = phi > Math.PI * 0.5 && phi < Math.PI * 1.5 ? 1.18 : 0.95;
            const zBulge = Math.cos(phi) > 0 ? 1.10 : 0.85;
            const sulcusIndent = 1.0 - 0.18 * Math.exp(-Math.pow(phi - Math.PI * 0.45, 2) / 0.15);

            const centerShiftX = -0.16 * (1 - tSlice);
            const centerShiftZ = 0.12 * (1 - tSlice);

            const hx = (centerShiftX + radiusBase * Math.sin(phi) * xBulge * sulcusIndent) * baseRadius * matrixPulse;
            const hy = yH * baseRadius * matrixPulse;
            const hz = (centerShiftZ + radiusBase * Math.cos(phi) * zBulge * sulcusIndent) * baseRadius * matrixPulse;

            pts.push(transformAndProject(hx, hy, hz));
          }

          ctx.beginPath();
          ctx.setLineDash(s % 2 === 0 ? [] : [4, 6]);
          ctx.strokeStyle = s === 0 ? palette.lightningColor : palette.primaryStroke;
          ctx.lineWidth = s === 0 ? 2.0 : 1.3;
          ctx.globalAlpha = heartWeight * (0.85 - s * 0.04);

          let started = false;
          for (let p = 0; p <= numPoints; p++) {
            const pt = pts[p % numPoints];
            if (pt.visible) {
              if (!started) {
                ctx.moveTo(pt.x, pt.y);
                started = true;
              } else {
                ctx.lineTo(pt.x, pt.y);
              }
            }
          }
          if (started) ctx.stroke();
        }

        // 2. Aortic Arch (Cayado de la Aorta) 3D Sweeping Tube
        const aortaSteps = 24;
        const aortaPts: { x: number; y: number; visible: boolean }[] = [];
        for (let a = 0; a <= aortaSteps; a++) {
          const u = a / aortaSteps;
          const aoX = (0.06 * (1 - u) * (1 - u) + 0.02 * 2 * (1 - u) * u - 0.28 * u * u) * baseRadius * matrixPulse;
          const aoY = (0.15 + Math.sin(u * Math.PI) * 0.85 + (u > 0.6 ? (u - 0.6) * -0.4 : 0)) * baseRadius * matrixPulse;
          const aoZ = (0.05 * (1 - u) + 0.08 * Math.sin(u * Math.PI) - 0.26 * u) * baseRadius * matrixPulse;
          aortaPts.push(transformAndProject(aoX, aoY, aoZ));
        }

        ctx.beginPath();
        ctx.setLineDash([]);
        ctx.strokeStyle = palette.lightningColor;
        ctx.lineWidth = 3.2 * (isBgMode ? 1.2 : 1.0);
        ctx.globalAlpha = heartWeight * 0.92;
        let startedAorta = false;
        aortaPts.forEach((pt) => {
          if (pt.visible) {
            if (!startedAorta) {
              ctx.moveTo(pt.x, pt.y);
              startedAorta = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          }
        });
        if (startedAorta) ctx.stroke();

        // 3 Supra-aortic branch arteries (Tronco braquiocefálico, carótida y subclavia)
        const branches = [
          { bx: 0.06, by1: 0.95, by2: 1.15, bz: -0.02 },
          { bx: -0.04, by1: 0.98, by2: 1.20, bz: -0.08 },
          { bx: -0.14, by1: 0.95, by2: 1.16, bz: -0.14 },
        ];
        branches.forEach((b) => {
          const p1 = transformAndProject(b.bx * baseRadius * matrixPulse, b.by1 * baseRadius * matrixPulse, b.bz * baseRadius * matrixPulse);
          const p2 = transformAndProject(b.bx * baseRadius * matrixPulse, b.by2 * baseRadius * matrixPulse, b.bz * baseRadius * matrixPulse);
          if (p1.visible && p2.visible) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = palette.accentStroke;
            ctx.lineWidth = 2.2;
            ctx.globalAlpha = heartWeight * 0.85;
            ctx.stroke();
          }
        });

        // 3. Pulmonary Trunk crossing in front
        const ptSteps = 16;
        const ptPts: { x: number; y: number; visible: boolean }[] = [];
        for (let p = 0; p <= ptSteps; p++) {
          const u = p / ptSteps;
          const px = (0.12 * (1 - u) - 0.06 * u) * baseRadius * matrixPulse;
          const py = (0.18 + u * 0.38) * baseRadius * matrixPulse;
          const pz = (0.24 * (1 - u) + 0.16 * u) * baseRadius * matrixPulse;
          ptPts.push(transformAndProject(px, py, pz));
        }
        ctx.beginPath();
        ctx.strokeStyle = palette.secondaryStroke;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = heartWeight * 0.82;
        let startedPT = false;
        ptPts.forEach((pt) => {
          if (pt.visible) {
            if (!startedPT) {
              ctx.moveTo(pt.x, pt.y);
              startedPT = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          }
        });
        if (startedPT) ctx.stroke();

        // 4. Anterior Interventricular Coronary Artery (Vascular Tree)
        const coronaryPts: { x: number; y: number; visible: boolean }[] = [];
        for (let c = 0; c <= 12; c++) {
          const t = c / 12;
          const cxP = (0.04 - t * 0.18 + Math.sin(t * 8) * 0.02) * baseRadius * matrixPulse;
          const cyP = (0.08 - t * 0.85) * baseRadius * matrixPulse;
          const czP = (0.32 - t * 0.18) * baseRadius * matrixPulse;
          coronaryPts.push(transformAndProject(cxP, cyP, czP));
        }
        ctx.beginPath();
        ctx.strokeStyle = palette.lightningColor;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = heartWeight * 0.9;
        let startedCoronary = false;
        coronaryPts.forEach((pt) => {
          if (pt.visible) {
            if (!startedCoronary) {
              ctx.moveTo(pt.x, pt.y);
              startedCoronary = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          }
        });
        if (startedCoronary) ctx.stroke();

        ctx.restore();
      }

      const projectedNodes: {
        node: MatrixNode3D;
        x3D: number;
        y3D: number;
        z3D: number;
        sx: number;
        sy: number;
        scale: number;
        depthZ: number;
      }[] = [];

      matrixNodes.forEach((node) => {
        const pA = node.positions[currentShapeType] || node.positions.octagon_circle;
        const pB = node.positions[targetShapeType] || node.positions.octagon_circle;

        // Progressive 3D Vertex Interpolation
        const interpX = pA.x + (pB.x - pA.x) * easedMorph;
        const interpY = pA.y + (pB.y - pA.y) * easedMorph;
        const interpZ = pA.z + (pB.z - pA.z) * easedMorph;

        // Scale by baseRadius and heartbeat pulse
        const rawX = interpX * baseRadius * matrixPulse;
        const rawY = interpY * baseRadius * matrixPulse;
        const rawZ = interpZ * baseRadius * matrixPulse;

        const proj = transformAndProject(rawX, rawY, rawZ);
        if (proj.visible) {
          projectedNodes.push({
            node,
            x3D: rawX,
            y3D: rawY,
            z3D: rawZ,
            sx: proj.x,
            sy: proj.y,
            scale: proj.scale,
            depthZ: rawZ,
          });
        }
      });

      projectedNodes.sort((a, b) => a.depthZ - b.depthZ);

      // 6. DRAW CONCENTRIC HOLOGRAPHIC RINGS
      ctx.save();
      const ringCount = 5;
      for (let r = 0; r < ringCount; r++) {
        const ringRadius = baseRadius * (0.65 + r * 0.28) * matrixPulse;
        const ringRot = time * (0.4 + r * 0.2) * (r % 2 === 0 ? 1 : -1);

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(ringRot);
        ctx.beginPath();
        ctx.ellipse(0, 0, ringRadius, ringRadius * (0.35 + (r % 3) * 0.2), 0, 0, Math.PI * 2);

        if (r % 2 === 0) {
          ctx.setLineDash([8, 14, 2, 10]);
          ctx.strokeStyle = palette.primaryStroke;
          ctx.lineWidth = 1.4;
        } else {
          ctx.setLineDash([20, 10]);
          ctx.strokeStyle = palette.accentStroke;
          ctx.lineWidth = 1.0;
        }

        ctx.globalAlpha = 0.45 + Math.sin(time * 2 + r) * 0.18;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // 7. DRAW SYNAPTIC VECTOR LINES BETWEEN CONNECTED NODES
      ctx.lineWidth = 1.2;
      projectedNodes.forEach((pA) => {
        pA.node.connections.forEach((targetIdx) => {
          const pB = projectedNodes.find((item) => item.node === matrixNodes[targetIdx]);
          if (pB) {
            ctx.beginPath();
            ctx.moveTo(pA.sx, pA.sy);
            ctx.lineTo(pB.sx, pB.sy);

            const lineGrad = ctx.createLinearGradient(pA.sx, pA.sy, pB.sx, pB.sy);
            lineGrad.addColorStop(0, palette.primaryStroke);
            lineGrad.addColorStop(1, palette.secondaryStroke);

            ctx.strokeStyle = lineGrad;
            const avgDepth = (pA.scale + pB.scale) / 2;
            const lineAlpha = Math.max(0.08, Math.min(0.75, (avgDepth - 0.4) * 1.3));
            ctx.globalAlpha = lineAlpha;
            ctx.stroke();
          }
        });
      });

      // 8. ELECTRIC ARCS
      const lightningArcs = 3;
      for (let arc = 0; arc < lightningArcs; arc++) {
        const randSeed = Math.floor((time * 3.5 + arc * 1.7) % projectedNodes.length);
        const node1 = projectedNodes[randSeed];
        const node2 = projectedNodes[(randSeed + 14 + arc * 6) % projectedNodes.length];

        if (node1 && node2 && (node1.scale > 0.85 || node2.scale > 0.85)) {
          ctx.beginPath();
          ctx.moveTo(node1.sx, node1.sy);

          const midX = (node1.sx + node2.sx) / 2 + (Math.random() - 0.5) * 28;
          const midY = (node1.sy + node2.sy) / 2 + (Math.random() - 0.5) * 28;
          ctx.quadraticCurveTo(midX, midY, node2.sx, node2.sy);

          ctx.strokeStyle = palette.lightningColor;
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.75;
          ctx.stroke();
        }
      }

      // 9. CENTRAL QUANTUM CORE
      const coreSize = baseRadius * 0.46 * matrixPulse;
      const coreGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        4,
        centerX,
        centerY,
        coreSize * 2.2
      );
      coreGrad.addColorStop(0, palette.coreCenter);
      coreGrad.addColorStop(0.3, palette.coreGlow);
      coreGrad.addColorStop(0.7, palette.glowColor);
      coreGrad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = coreGrad;
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.arc(centerX, centerY, coreSize * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // 10. DRAW 3D NODES
      projectedNodes.forEach((pNode) => {
        const nodePulse = Math.sin(time * 4 + pNode.node.pulsePhase) * 0.3 + 0.7;
        const rad = Math.max(0.6, pNode.node.size * pNode.scale * 1.1 * nodePulse);

        // Node Halo
        ctx.beginPath();
        ctx.arc(pNode.sx, pNode.sy, rad * 2.0, 0, Math.PI * 2);
        ctx.fillStyle = palette.coreGlow;
        const haloAlpha = Math.max(0.1, Math.min(0.5, (pNode.scale - 0.4) * 0.9));
        ctx.globalAlpha = haloAlpha;
        ctx.fill();

        // Node Center
        ctx.beginPath();
        ctx.arc(pNode.sx, pNode.sy, rad, 0, Math.PI * 2);
        ctx.fillStyle = pNode.scale > 1.05 ? '#ffffff' : palette.particleColor;
        ctx.globalAlpha = Math.max(0.25, Math.min(0.9, pNode.scale * 0.8));
        ctx.fill();
      });

      // 11. DRAW BIO-BUBBLES
      incubatorBubbles.forEach((b) => {
        b.x += b.vx + Math.sin(time * b.wobbleSpeed + b.wobblePhase) * 0.4;
        b.y += b.vy * (isBgMode ? 1.3 : 1.0);
        b.z += b.vz;

        if (b.y < -h * 0.6) b.y = h * 0.6;
        if (b.x < -w * 0.6) b.x = w * 0.6;
        if (b.x > w * 0.6) b.x = -w * 0.6;
        if (b.z < -450) b.z = 450;
        if (b.z > 450) b.z = -450;

        const proj = project3D(b.x, b.y, b.z, centerX, centerY, 580);
        if (proj.visible) {
          const bRad = Math.max(1.2, b.radius * proj.scale);
          const bubbleAlpha = Math.max(0.1, Math.min(0.75, b.opacity * proj.scale));

          ctx.beginPath();
          ctx.arc(proj.x, proj.y, bRad, 0, Math.PI * 2);

          const bubbleGrad = ctx.createRadialGradient(
            proj.x - bRad * 0.3,
            proj.y - bRad * 0.3,
            bRad * 0.1,
            proj.x,
            proj.y,
            bRad
          );
          bubbleGrad.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
          bubbleGrad.addColorStop(0.5, palette.glowColor);
          bubbleGrad.addColorStop(0.85, palette.primaryStroke);
          bubbleGrad.addColorStop(1, 'rgba(255, 255, 255, 0.7)');

          ctx.fillStyle = bubbleGrad;
          ctx.globalAlpha = bubbleAlpha;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(proj.x, proj.y, bRad, 0, Math.PI * 2);
          ctx.strokeStyle = palette.particleColor;
          ctx.lineWidth = 0.8 * proj.scale;
          ctx.globalAlpha = bubbleAlpha * 0.9;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(proj.x - bRad * 0.35, proj.y - bRad * 0.35, Math.max(0.5, bRad * 0.22), 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = bubbleAlpha * 0.85;
          ctx.fill();
        }
      });

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-1000"
      style={{ zIndex: 0 }}
    />
  );
};
