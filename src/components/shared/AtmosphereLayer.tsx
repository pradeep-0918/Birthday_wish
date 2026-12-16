import React, { useMemo } from 'react';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

interface AtmosphereLayerProps {
  mode?: 'warm' | 'cinema' | 'twilight';
  activeChapter?: number;
  paused?: boolean;
}

const PETAL_COUNTS: Record<number, number> = {
  1: 16,
  2: 8,
  3: 6,
  4: 4,
  5: 6,
  6: 9,
};

export function AtmosphereLayer({
  mode = 'warm',
  activeChapter = 1,
  paused = false,
}: AtmosphereLayerProps) {
  const reduced = useReducedMotionPref();

  const motes = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 17 + 9) % 88)}%`,
        top: `${8 + ((i * 23 + 11) % 82)}%`,
        size: 2 + (i % 3),
        duration: `${7 + (i % 4) * 1.8}s`,
        delay: `${-((i * 1.3) % 8)}s`,
      })),
    []
  );

  const petalCount = PETAL_COUNTS[activeChapter] ?? 8;
  const isGoldArc = activeChapter >= 5;

  const petals = useMemo(
    () =>
      Array.from({ length: petalCount }, (_, i) => ({
        id: i,
        left: `${4 + ((i * 13 + 7) % 92)}%`,
        size: isGoldArc ? 7 + (i % 3) * 2 : 10 + (i % 4) * 3,
        duration: `${11 + (i % 5) * 2.2}s`,
        delay: `${-((i * 1.7) % 12)}s`,
        color: isGoldArc
          ? i % 2 === 0
            ? 'rgba(246, 217, 160, 0.72)'
            : 'rgba(245, 185, 66, 0.58)'
          : i % 3 === 0
          ? 'rgba(248, 221, 229, 0.65)'
          : i % 3 === 1
          ? 'rgba(246, 217, 160, 0.55)'
          : 'rgba(255, 248, 240, 0.68)',
      })),
    [petalCount, isGoldArc]
  );

  if (reduced) return null;

  return (
    <div
      data-paused={paused ? 'true' : undefined}
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle Film Grain Wash */}
      <div className="film-grain-overlay absolute inset-0 opacity-35" />

      {/* Ambient Floating Dust Motes */}
      {motes.map((m) => (
        <span
          key={m.id}
          style={
            {
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              '--dur': m.duration,
              '--delay': m.delay,
            } as React.CSSProperties
          }
          className={`animate-float-dust absolute rounded-full ${
            mode === 'twilight'
              ? 'bg-[#FFE7A6]/55 shadow-[0_0_8px_rgba(247,200,110,0.55)]'
              : mode === 'cinema'
              ? 'bg-[#F4B8CF]/35 shadow-[0_0_6px_rgba(244,184,207,0.35)]'
              : 'bg-[#D9B56D]/45 shadow-[0_0_6px_rgba(217,181,109,0.4)]'
          }`}
        />
      ))}

      {/* Emotional-Arc Drifting Petals / Gold Sparks (16 -> 8 -> 6 -> 4 -> 6 gold -> 9) */}
      {petals.map((p) => (
        <span
          key={`petal-${activeChapter}-${p.id}`}
          style={
            {
              left: p.left,
              top: '-4vh',
              width: `${p.size}px`,
              height: isGoldArc ? `${p.size}px` : `${Math.round(p.size * 0.68)}px`,
              backgroundColor: p.color,
              borderRadius: isGoldArc ? '9999px' : '80% 10% 80% 10%',
              boxShadow: isGoldArc ? '0 0 10px rgba(246, 217, 160, 0.7)' : 'none',
              '--dur': p.duration,
              '--delay': p.delay,
            } as React.CSSProperties
          }
          className="animate-drift-petal absolute"
        />
      ))}
    </div>
  );
}
