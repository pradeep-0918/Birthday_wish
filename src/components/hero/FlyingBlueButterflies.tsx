import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

export type ButterflyTone =
  | 'crimson-ruby'
  | 'scarlet-monarch'
  | 'gold'
  | 'champagne'
  | 'royal'
  | 'sky'
  | 'sprite';

interface ButterflySpec {
  id: string;
  label: string;
  size: number;
  /** Duration of the 2-beat-plus-glide cycle */
  flapDuration: string;
  flightDuration: string;
  flightDelay: string;
  zIndexClass: string;
  buildPath: (sx: number, sy: number) => string;
  perchedPos: { xPct: number; yPct: number; rot: number };
  tone: ButterflyTone;
}

const BUTTERFLIES: ButterflySpec[] = [
  {
    id: 'gold-jar-crown',
    label: 'Luminous golden fairy butterfly fluttering above the For Kavi Sri memory jar',
    size: 50,
    flapDuration: '0.84s',
    flightDuration: '14.5s',
    flightDelay: '-2.5s',
    zIndexClass: 'z-20',
    tone: 'gold',
    perchedPos: { xPct: 24, yPct: 44, rot: -16 },
    buildPath: (sx, sy) =>
      `M ${155 * sx} ${295 * sy} ` +
      `C ${195 * sx} ${238 * sy}, ${246 * sx} ${255 * sy}, ${242 * sx} ${318 * sy} ` +
      `C ${238 * sx} ${376 * sy}, ${188 * sx} ${394 * sy}, ${156 * sx} ${348 * sy} ` +
      `C ${134 * sx} ${318 * sy}, ${134 * sx} ${320 * sy}, ${155 * sx} ${295 * sy} Z`,
  },
  {
    id: 'crimson-top-roses',
    label: 'Rich crimson-ruby swallowtail butterfly fluttering gently in the sunlit window blossoms',
    size: 52,
    flapDuration: '1.14s',
    flightDuration: '21.5s',
    flightDelay: '-1.8s',
    zIndexClass: 'z-20',
    tone: 'crimson-ruby',
    perchedPos: { xPct: 82, yPct: 28, rot: -18 },
    buildPath: (sx, sy) =>
      `M ${615 * sx} ${165 * sy} ` +
      `C ${675 * sx} ${115 * sy}, ${725 * sx} ${190 * sy}, ${695 * sx} ${255 * sy} ` +
      `C ${665 * sx} ${315 * sy}, ${610 * sx} ${275 * sy}, ${615 * sx} ${215 * sy} ` +
      `C ${620 * sx} ${180 * sy}, ${598 * sx} ${178 * sy}, ${615 * sx} ${165 * sy} Z`,
  },
  {
    id: 'champagne-sunbeam-window',
    label: 'Translucent champagne pearl butterfly gliding through the sunlit beams',
    size: 44,
    flapDuration: '0.96s',
    flightDuration: '17.2s',
    flightDelay: '-8.5s',
    zIndexClass: 'z-20',
    tone: 'champagne',
    perchedPos: { xPct: 22, yPct: 24, rot: 18 },
    buildPath: (sx, sy) =>
      `M ${118 * sx} ${168 * sy} ` +
      `C ${168 * sx} ${110 * sy}, ${248 * sx} ${134 * sy}, ${244 * sx} ${205 * sy} ` +
      `C ${236 * sx} ${264 * sy}, ${160 * sx} ${266 * sy}, ${124 * sx} ${224 * sy} ` +
      `C ${102 * sx} ${196 * sy}, ${100 * sx} ${198 * sy}, ${118 * sx} ${168 * sy} Z`,
  },
  {
    id: 'royal-right-border',
    label: 'Sapphire-azure morpho butterfly gliding beside the sunlit rose arch',
    size: 42,
    flapDuration: '0.90s',
    flightDuration: '18s',
    flightDelay: '-7s',
    zIndexClass: 'z-10',
    tone: 'royal',
    perchedPos: { xPct: 86, yPct: 50, rot: 22 },
    buildPath: (sx, sy) =>
      `M ${625 * sx} ${315 * sy} ` +
      `C ${692 * sx} ${288 * sy}, ${725 * sx} ${365 * sy}, ${690 * sx} ${432 * sy} ` +
      `C ${655 * sx} ${480 * sy}, ${608 * sx} ${420 * sy}, ${618 * sx} ${358 * sy} ` +
      `C ${622 * sx} ${330 * sy}, ${608 * sx} ${325 * sy}, ${625 * sx} ${315 * sy} Z`,
  },
  {
    id: 'scarlet-bottom-roses',
    label: 'Vibrant scarlet-red monarch butterfly floating gently near the lower-right garden roses',
    size: 50,
    flapDuration: '1.20s',
    flightDuration: '23.0s',
    flightDelay: '-5.5s',
    zIndexClass: 'z-20',
    tone: 'scarlet-monarch',
    perchedPos: { xPct: 76, yPct: 74, rot: -22 },
    buildPath: (sx, sy) =>
      `M ${572 * sx} ${505 * sy} ` +
      `C ${648 * sx} ${455 * sy}, ${694 * sx} ${530 * sy}, ${644 * sx} ${590 * sy} ` +
      `C ${594 * sx} ${640 * sy}, ${526 * sx} ${585 * sy}, ${546 * sx} ${530 * sy} ` +
      `C ${560 * sx} ${502 * sy}, ${554 * sx} ${522 * sy}, ${572 * sx} ${505 * sy} Z`,
  },
  {
    id: 'sky-jar-left',
    label: 'Airy periwinkle-sky butterfly fluttering softly beside the memory jar roses',
    size: 40,
    flapDuration: '1.02s',
    flightDuration: '19s',
    flightDelay: '-12s',
    zIndexClass: 'z-20',
    tone: 'sky',
    perchedPos: { xPct: 16, yPct: 48, rot: -14 },
    buildPath: (sx, sy) =>
      `M ${88 * sx} ${335 * sy} ` +
      `C ${132 * sx} ${280 * sy}, ${205 * sx} ${305 * sy}, ${195 * sx} ${370 * sy} ` +
      `C ${185 * sx} ${430 * sy}, ${112 * sx} ${432 * sy}, ${85 * sx} ${384 * sy} ` +
      `C ${70 * sx} ${358 * sy}, ${72 * sx} ${360 * sy}, ${88 * sx} ${335 * sy} Z`,
  },
  {
    id: 'gold-sprite-jar',
    label: 'Dainty golden light sprite butterfly dancing above the jar fairy lights',
    size: 36,
    flapDuration: '0.74s',
    flightDuration: '13.2s',
    flightDelay: '-4.2s',
    zIndexClass: 'z-20',
    tone: 'sprite',
    perchedPos: { xPct: 26, yPct: 35, rot: 14 },
    buildPath: (sx, sy) =>
      `M ${175 * sx} ${218 * sy} ` +
      `C ${210 * sx} ${176 * sy}, ${252 * sx} ${202 * sy}, ${240 * sx} ${258 * sy} ` +
      `C ${228 * sx} ${305 * sy}, ${176 * sx} ${300 * sy}, ${164 * sx} ${258 * sy} ` +
      `C ${156 * sx} ${234 * sy}, ${158 * sx} ${235 * sy}, ${175 * sx} ${218 * sy} Z`,
  },
];

function getButterflyPalette(tone: ButterflyTone) {
  switch (tone) {
    case 'crimson-ruby':
      return {
        isLuminous: true,
        inner: '#FFCCD2',
        mid: '#E11D48',
        outer: '#9F1239',
        rim: '#4C0519',
        vein: '#4A0817',
        veinHighlight: '#FFE4E6',
        shimmer: '#FB7185',
        accent: '#FFF5F7',
        ocelliRing: '#FDA4AF',
        body: '#2C0710',
        glow: 'rgba(225, 29, 72, 0.5)',
        dustColor: '#FECDD3',
      };
    case 'scarlet-monarch':
      return {
        isLuminous: true,
        inner: '#FFE4DB',
        mid: '#EF4444',
        outer: '#B91C1C',
        rim: '#5C0B0E',
        vein: '#420A0C',
        veinHighlight: '#FFECE8',
        shimmer: '#F87171',
        accent: '#FFF7F2',
        ocelliRing: '#FDE68A',
        body: '#290708',
        glow: 'rgba(239, 68, 68, 0.48)',
        dustColor: '#FECACA',
      };
    case 'gold':
      return {
        isLuminous: true,
        inner: '#FFFDF0',
        mid: '#F8D477',
        outer: '#D69535',
        rim: '#7D460F',
        vein: '#995D1C',
        veinHighlight: '#FFF7D1',
        shimmer: '#FFEB9E',
        accent: '#FFFDF7',
        ocelliRing: '#FEF08A',
        body: '#5C3714',
        glow: 'rgba(248, 206, 102, 0.65)',
        dustColor: '#FFF3BF',
      };
    case 'sprite':
      return {
        isLuminous: true,
        inner: '#FFFFFF',
        mid: '#FFE08A',
        outer: '#E2A63C',
        rim: '#945816',
        vein: '#A1621F',
        veinHighlight: '#FFF9DC',
        shimmer: '#FFF2B8',
        accent: '#FFFFFF',
        ocelliRing: '#FEF9C3',
        body: '#633C16',
        glow: 'rgba(255, 224, 130, 0.72)',
        dustColor: '#FFF7D6',
      };
    case 'champagne':
      return {
        isLuminous: true,
        inner: '#FFFDF6',
        mid: '#FBE3A6',
        outer: '#CCA058',
        rim: '#734F22',
        vein: '#8C6230',
        veinHighlight: '#FFF8E4',
        shimmer: '#FFF1C7',
        accent: '#FFFFFF',
        ocelliRing: '#FDE68A',
        body: '#5A3D1D',
        glow: 'rgba(255, 228, 158, 0.55)',
        dustColor: '#FFF6D8',
      };
    case 'royal':
      return {
        isLuminous: false,
        inner: '#B8E5FF',
        mid: '#3B82F6',
        outer: '#1B3A91',
        rim: '#0F1B4A',
        vein: '#172861',
        veinHighlight: '#D9F1FF',
        shimmer: '#9ED4FF',
        accent: '#F0F9FF',
        ocelliRing: '#BAE6FD',
        body: '#152042',
        glow: 'rgba(59, 130, 246, 0.42)',
        dustColor: '#CFE8FF',
      };
    case 'sky':
    default:
      return {
        isLuminous: false,
        inner: '#E3F6FF',
        mid: '#6DB6FF',
        outer: '#2D60BA',
        rim: '#172E63',
        vein: '#203F85',
        veinHighlight: '#F0FAFF',
        shimmer: '#CBEAFF',
        accent: '#FFFFFF',
        ocelliRing: '#E0F2FE',
        body: '#1D2D52',
        glow: 'rgba(125, 204, 255, 0.42)',
        dustColor: '#E6F5FF',
      };
  }
}

export function RealisticButterflySvg({
  id,
  size,
  tone,
  flapDuration,
  darting,
}: {
  id: string;
  size: number;
  tone: ButterflyTone;
  flapDuration: string;
  darting: boolean;
}) {
  const height = Math.round(size * 0.96);
  const p = getButterflyPalette(tone);
  const isRed = tone === 'crimson-ruby' || tone === 'scarlet-monarch';
  const activeFlap = darting ? (isRed ? '0.68s' : '0.42s') : flapDuration;

  return (
    <div
      className={`butterfly-perspective relative ${isRed ? 'animate-red-drift' : ''}`}
      style={
        {
          width: `${size}px`,
          height: `${height}px`,
          '--bob-dur': activeFlap,
        } as React.CSSProperties
      }
    >
      {/* Subtle Glowing Sparkle Glints for the Two Red Butterflies */}
      {isRed && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full opacity-55"
            style={{
              background:
                'radial-gradient(circle, rgba(255,226,184,0.42) 0%, rgba(244,63,94,0.22) 48%, transparent 74%)',
            }}
          />
          {[
            { cls: '-left-2 top-[18%]', size: 8, dur: '2.3s', delay: '0s', color: '#FFF4C7' },
            { cls: '-right-2 top-[22%]', size: 7, dur: '2.7s', delay: '-0.8s', color: '#FFE4E6' },
            { cls: 'left-[10%] -bottom-1.5', size: 6, dur: '2.5s', delay: '-1.4s', color: '#FDE68A' },
            { cls: 'right-[8%] -bottom-1', size: 8, dur: '2.9s', delay: '-0.4s', color: '#FFF7ED' },
          ].map((sp, idx) => (
            <svg
              key={idx}
              viewBox="0 0 16 16"
              aria-hidden="true"
              style={
                {
                  width: `${sp.size}px`,
                  height: `${sp.size}px`,
                  '--sparkle-dur': sp.dur,
                  '--sparkle-delay': sp.delay,
                  color: sp.color,
                } as React.CSSProperties
              }
              className={`animate-butterfly-sparkle pointer-events-none absolute ${sp.cls}`}
              fill="currentColor"
            >
              <path d="M8 0 L9.4 6.6 L16 8 L9.4 9.4 L8 16 L6.6 9.4 L0 8 L6.6 6.6 Z" />
            </svg>
          ))}
        </>
      )}

      {/* Trailing Fairy Stardust Motes */}
      <span
        aria-hidden="true"
        style={{ '--dust-dur': '1.4s', '--dust-delay': '0s', backgroundColor: p.dustColor } as React.CSSProperties}
        className="butterfly-dust-mote pointer-events-none absolute -left-1.5 top-[45%] h-1 w-1 rounded-full shadow-[0_0_6px_currentColor]"
      />
      <span
        aria-hidden="true"
        style={{ '--dust-dur': '1.7s', '--dust-delay': '-0.6s', backgroundColor: p.dustColor } as React.CSSProperties}
        className="butterfly-dust-mote pointer-events-none absolute -right-1 top-[58%] h-1 w-1 rounded-full shadow-[0_0_6px_currentColor]"
      />

      <svg viewBox="0 0 120 116" className="h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          {/* Radiant Backlit Luminous Aura */}
          <radialGradient id={`halo-${id}`} cx="50%" cy="48%" r="50%">
            <stop offset="0%" stopColor={isRed ? '#FFE5B4' : p.shimmer} stopOpacity={isRed ? '0.68' : p.isLuminous ? '0.62' : '0.36'} />
            <stop offset="56%" stopColor={p.mid} stopOpacity={isRed ? '0.28' : p.isLuminous ? '0.2' : '0.1'} />
            <stop offset="100%" stopColor={p.mid} stopOpacity="0" />
          </radialGradient>

          {/* Translucent Multi-Tone Iridescent Wing Gradients */}
          <radialGradient id={`wingGradL-${id}`} cx="84%" cy="48%" r="86%">
            <stop offset="0%" stopColor={p.inner} stopOpacity="0.98" />
            <stop offset="36%" stopColor={p.mid} stopOpacity="0.94" />
            <stop offset="76%" stopColor={p.outer} stopOpacity="0.96" />
            <stop offset="100%" stopColor={p.rim} stopOpacity="0.98" />
          </radialGradient>

          <radialGradient id={`wingGradR-${id}`} cx="16%" cy="48%" r="86%">
            <stop offset="0%" stopColor={p.inner} stopOpacity="0.98" />
            <stop offset="36%" stopColor={p.mid} stopOpacity="0.94" />
            <stop offset="76%" stopColor={p.outer} stopOpacity="0.96" />
            <stop offset="100%" stopColor={p.rim} stopOpacity="0.98" />
          </radialGradient>

          {/* Pearlescent Gossamer Sheen */}
          <linearGradient id={`sheen-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
            <stop offset="48%" stopColor={p.shimmer} stopOpacity="0.24" />
            <stop offset="100%" stopColor={p.mid} stopOpacity="0" />
          </linearGradient>

          {/* Contoured Segmented Thorax & Abdomen Gradient */}
          <linearGradient id={`bodyGrad-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.body} />
            <stop offset="55%" stopColor={p.rim} />
            <stop offset="100%" stopColor={p.body} />
          </linearGradient>
        </defs>

        <circle cx="60" cy="54" r="48" fill={`url(#halo-${id})`} />

        {/* Left Sculpted Double-Lobed Forewing & Swallowtail Hindwing */}
        <g
          className="wing-left"
          style={{ '--flap-dur': activeFlap } as React.CSSProperties}
        >
          {/* Arching scalloped forewing silhouette */}
          <path
            d="M57 46 C44 12, 16 2, 5 16 C0 23, 2 31, 6 35 C3 39, 8 46, 15 49 C26 54, 44 53, 56 50 Z"
            fill={`url(#wingGradL-${id})`}
            stroke={p.rim}
            strokeOpacity="0.82"
            strokeWidth="1.05"
          />
          {/* Wing-cell mirror band & gossamer sheen */}
          <path
            d="M54 45 C42 19, 20 10, 10 20 C7 27, 16 42, 50 47 Z"
            fill={`url(#sheen-${id})`}
          />
          <ellipse cx="30" cy="31" rx="12" ry="6.2" transform="rotate(-18 30 31)" fill={p.accent} opacity="0.24" />

          {/* Fluted swallowtail hindwing with twin delicate tail points */}
          <path
            d="M56 52 C37 52, 15 60, 16 74 C17 81, 23 84, 24 91 C25 97, 23 103, 26 104 C30 104, 32 95, 36 89 C41 87, 45 83, 47 78 C52 72, 55 64, 56 58 Z"
            fill={`url(#wingGradL-${id})`}
            stroke={p.rim}
            strokeOpacity="0.82"
            strokeWidth="1"
          />
          <ellipse cx="36" cy="68" rx="9" ry="5" transform="rotate(-32 36 68)" fill={p.accent} opacity="0.22" />

          {/* Bifurcating organic venation lines */}
          <path
            d="M54 44 C41 27, 26 17, 9 18 M53 46 C38 35, 24 31, 9 33 M30 33 C22 38, 17 42, 12 45 M53 48 C40 46, 29 46, 19 47 M54 55 C41 61, 29 68, 19 75 M55 58 C46 68, 39 79, 30 92"
            stroke={p.vein}
            strokeOpacity="0.62"
            strokeWidth="0.85"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M53 45 C40 28, 26 19, 12 19 M54 56 C42 62, 31 69, 21 75"
            stroke={p.veinHighlight}
            strokeOpacity="0.46"
            strokeWidth="0.45"
            fill="none"
            strokeLinecap="round"
          />

          {/* Sub-marginal pearl crescents + iridescent hindwing eyespot */}
          <circle cx="11" cy="18" r="1.65" fill={p.accent} opacity="0.95" />
          <circle cx="8.5" cy="25.5" r="1.35" fill={p.accent} opacity="0.9" />
          <circle cx="10" cy="34" r="1.25" fill={p.accent} opacity="0.86" />
          <circle cx="15.5" cy="42.5" r="1.1" fill={p.accent} opacity="0.82" />
          <circle cx="21.5" cy="76.5" r="1.35" fill={p.accent} opacity="0.88" />
          <circle cx="37" cy="80" r="2.6" fill={p.rim} opacity="0.72" />
          <circle cx="37" cy="80" r="1.7" fill={p.ocelliRing} opacity="0.95" />
          <circle cx="36.5" cy="79.5" r="0.65" fill={p.accent} />
        </g>

        {/* Right Sculpted Double-Lobed Forewing & Swallowtail Hindwing */}
        <g
          className="wing-right"
          style={{ '--flap-dur': activeFlap } as React.CSSProperties}
        >
          <path
            d="M63 46 C76 12, 104 2, 115 16 C120 23, 118 31, 114 35 C117 39, 112 46, 105 49 C94 54, 76 53, 64 50 Z"
            fill={`url(#wingGradR-${id})`}
            stroke={p.rim}
            strokeOpacity="0.82"
            strokeWidth="1.05"
          />
          <path
            d="M66 45 C78 19, 100 10, 110 20 C113 27, 104 42, 70 47 Z"
            fill={`url(#sheen-${id})`}
          />
          <ellipse cx="90" cy="31" rx="12" ry="6.2" transform="rotate(18 90 31)" fill={p.accent} opacity="0.24" />

          <path
            d="M64 52 C83 52, 105 60, 104 74 C103 81, 97 84, 96 91 C95 97, 97 103, 94 104 C90 104, 88 95, 84 89 C79 87, 75 83, 73 78 C68 72, 65 64, 64 58 Z"
            fill={`url(#wingGradR-${id})`}
            stroke={p.rim}
            strokeOpacity="0.82"
            strokeWidth="1"
          />
          <ellipse cx="84" cy="68" rx="9" ry="5" transform="rotate(32 84 68)" fill={p.accent} opacity="0.22" />

          <path
            d="M66 44 C79 27, 94 17, 111 18 M67 46 C82 35, 96 31, 111 33 M90 33 C98 38, 103 42, 108 45 M67 48 C80 46, 91 46, 101 47 M66 55 C79 61, 91 68, 101 75 M65 58 C74 68, 81 79, 90 92"
            stroke={p.vein}
            strokeOpacity="0.62"
            strokeWidth="0.85"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M67 45 C80 28, 94 19, 108 19 M66 56 C78 62, 89 69, 99 75"
            stroke={p.veinHighlight}
            strokeOpacity="0.46"
            strokeWidth="0.45"
            fill="none"
            strokeLinecap="round"
          />

          <circle cx="109" cy="18" r="1.65" fill={p.accent} opacity="0.95" />
          <circle cx="111.5" cy="25.5" r="1.35" fill={p.accent} opacity="0.9" />
          <circle cx="110" cy="34" r="1.25" fill={p.accent} opacity="0.86" />
          <circle cx="104.5" cy="42.5" r="1.1" fill={p.accent} opacity="0.82" />
          <circle cx="98.5" cy="76.5" r="1.35" fill={p.accent} opacity="0.88" />
          <circle cx="83" cy="80" r="2.6" fill={p.rim} opacity="0.72" />
          <circle cx="83" cy="80" r="1.7" fill={p.ocelliRing} opacity="0.95" />
          <circle cx="83.5" cy="79.5" r="0.65" fill={p.accent} />
        </g>

        {/* Contoured Segmented Thorax, Abdomen, Compound Eyes & Arched Clubbed Antennae */}
        <ellipse cx="60" cy="49" rx="2.7" ry="6.2" fill={`url(#bodyGrad-${id})`} />
        <ellipse cx="60" cy="65" rx="2" ry="11.2" fill={`url(#bodyGrad-${id})`} />
        <path
          d="M58.3 61 H61.7 M58.2 65 H61.8 M58.5 69 H61.5"
          stroke={p.shimmer}
          strokeOpacity="0.45"
          strokeWidth="0.7"
        />
        <ellipse cx="60" cy="57" rx="0.8" ry="6.5" fill={p.accent} opacity="0.48" />
        <circle cx="60" cy="40.8" r="2.5" fill={p.body} />
        <circle cx="58.5" cy="40.1" r="0.85" fill="#090D16" />
        <circle cx="61.5" cy="40.1" r="0.85" fill="#090D16" />
        <path
          d="M58.8 39 C55 28, 49.5 20, 44 16.8 M61.2 39 C65 28, 70.5 20, 76 16.8"
          stroke={p.body}
          strokeWidth="1"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="43.8" cy="16.6" r="1.25" fill={p.isLuminous ? '#FFF2B2' : p.shimmer} />
        <circle cx="76.2" cy="16.6" r="1.25" fill={p.isLuminous ? '#FFF2B2' : p.shimmer} />
      </svg>
    </div>
  );
}

export function FlyingBlueButterflies({
  pointerScreenPos,
  paused = false,
}: {
  pointerScreenPos?: { x: number; y: number } | null;
  paused?: boolean;
}) {
  const reduced = useReducedMotionPref();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [stageSize, setStageSize] = useState({ width: 760, height: 680 });
  const [dartOffsets, setDartOffsets] = useState<Record<string, { dx: number; dy: number }>>({});
  const dartTimersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !pointerScreenPos) return;
    const { x: px, y: py } = pointerScreenPos;
    const threshold = 96;

    BUTTERFLIES.forEach((b) => {
      const el = nodeRefs.current[b.id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cx - px;
      const dy = cy - py;
      const dist = Math.hypot(dx, dy);

      if (dist < threshold && dist > 1) {
        const isRedTone = b.tone === 'crimson-ruby' || b.tone === 'scarlet-monarch';
        const push = isRedTone ? 26 : 42;
        const offsetX = Math.round((dx / dist) * push);
        const offsetY = Math.round((dy / dist) * push);

        setDartOffsets((prev) => ({
          ...prev,
          [b.id]: { dx: offsetX, dy: offsetY },
        }));

        if (dartTimersRef.current[b.id]) {
          window.clearTimeout(dartTimersRef.current[b.id]);
        }
        dartTimersRef.current[b.id] = window.setTimeout(() => {
          setDartOffsets((prev) => {
            const next = { ...prev };
            delete next[b.id];
            return next;
          });
        }, isRedTone ? 920 : 720);
      }
    });
  }, [pointerScreenPos, reduced]);

  useEffect(() => {
    const timers = dartTimersRef.current;
    return () => {
      Object.values(timers).forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const sx = stageSize.width / 760;
  const sy = stageSize.height / 680;
  const sizeScale = Math.max(0.72, Math.min(1.1, stageSize.width / 720));

  return (
    <div
      ref={stageRef}
      data-testid="flying-butterflies"
      data-butterfly-count={BUTTERFLIES.length}
      data-paused={paused ? 'true' : undefined}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {BUTTERFLIES.map((b) => {
        const pathStr = b.buildPath(sx, sy);
        const dart = dartOffsets[b.id];
        const scaledSize = Math.round(b.size * sizeScale);
        const isRedTone = b.tone === 'crimson-ruby' || b.tone === 'scarlet-monarch';

        if (reduced) {
          return (
            <div
              key={b.id}
              data-testid={`butterfly-${b.id}`}
              data-butterfly-tone={b.tone}
              style={{
                left: `${b.perchedPos.xPct}%`,
                top: `${b.perchedPos.yPct}%`,
                transform: `translate(-50%, -50%) rotate(${b.perchedPos.rot}deg)`,
              }}
              className={`absolute ${b.zIndexClass}`}
            >
              <RealisticButterflySvg
                id={b.id}
                size={scaledSize}
                tone={b.tone}
                flapDuration={b.flapDuration}
                darting={false}
              />
            </div>
          );
        }

        return (
          <div
            key={b.id}
            ref={(el) => {
              nodeRefs.current[b.id] = el;
            }}
            data-testid={`butterfly-${b.id}`}
            data-butterfly-tone={b.tone}
            style={
              {
                offsetPath: `path("${pathStr}")`,
                '--flight-dur': b.flightDuration,
                '--flight-delay': b.flightDelay,
              } as React.CSSProperties
            }
            className={`butterfly-flight-node absolute left-0 top-0 ${b.zIndexClass}`}
          >
            <div
              style={{
                transform: dart
                  ? `translate3d(${dart.dx}px, ${dart.dy}px, 0) scale(${isRedTone ? 1.09 : 1.16})`
                  : 'translate3d(0, 0, 0) scale(1)',
                transition: isRedTone
                  ? 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <RealisticButterflySvg
                id={b.id}
                size={scaledSize}
                tone={b.tone}
                flapDuration={b.flapDuration}
                darting={Boolean(dart)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
