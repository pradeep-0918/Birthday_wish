import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { storyConfig } from '../config/storyConfig';
import { FlyingBlueButterflies } from '../components/hero/FlyingBlueButterflies';
import { WatercolorHydrangeaCorner } from '../components/shared/BotanicalCorner';
import { TornPaperNote } from '../components/shared/TornPaperNote';
import { WaxSealButton } from '../components/shared/WaxSealButton';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';
import { playSparkleChime, playWaxCrack } from '../utils/soundEffects';

interface DustMote {
  id: number;
  x: number;
  y: number;
  size: number;
  dur: number;
  delay: number;
}

export default function Chapter01({ onNext }: { onNext: () => void }) {
  const c = storyConfig.chapter01;
  const reduced = useReducedMotionPref();

  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const [heroSrc, setHeroSrc] = useState(storyConfig.sceneAssets.ch01Composite);
  const [heroFailed, setHeroFailed] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const isExitingRef = useRef(false);
  const rafPointerRef = useRef<number | null>(null);

  // Preload & decode Chapter 2 backdrop + letter cover so Chapter 1 -> 2 transitions smoothly
  useEffect(() => {
    [storyConfig.sceneAssets.ch02Desk, storyConfig.sceneAssets.ch02LetterCover].forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      img.decode?.().catch(() => {});
    });
    return () => {
      if (rafPointerRef.current !== null) {
        window.cancelAnimationFrame(rafPointerRef.current);
      }
    };
  }, []);

  const sunMotes = useMemo<DustMote[]>(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        x: 42 + ((i * 19) % 54),
        y: 12 + ((i * 23) % 74),
        size: 2.5 + (i % 3),
        dur: 4.8 + (i % 4) * 1.15,
        delay: -(i * 0.6),
      })),
    []
  );

  const handleOpenSurprise = () => {
    isExitingRef.current = true;
    setIsExiting(true);
    if (!reduced) {
      playWaxCrack();
      playSparkleChime(1.08);
    }
    onNext();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (isExitingRef.current) return;
    const x = e.clientX;
    const y = e.clientY;
    if (rafPointerRef.current !== null) return;
    rafPointerRef.current = window.requestAnimationFrame(() => {
      rafPointerRef.current = null;
      if (!isExitingRef.current) {
        setPointerPos({ x, y });
      }
    });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        if (!isExitingRef.current) setPointerPos(null);
      }}
      className="relative min-h-screen w-full overflow-hidden bg-transparent text-[#3D1120] flex flex-col justify-between"
    >
      {/* Warm Sunlit Glow Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_42%,rgba(255,244,210,0.78)_0%,rgba(247,225,184,0.28)_48%,transparent_76%)]"
      />

      {/* Painted Left-Corner Blue Hydrangeas & Cream Roses */}
      <WatercolorHydrangeaCorner
        variant="top-left"
        className="absolute -left-8 top-10 z-10 w-36 sm:w-48 opacity-68"
      />
      <WatercolorHydrangeaCorner
        variant="bottom-left"
        className="absolute -bottom-6 -left-5 z-10 w-52 sm:w-72 opacity-90"
      />

      {/* Right-Side Sunlit Portrait + Memory Jar + Floral Arch + Butterflies */}
      <div
        data-transition="welcome-scene"
        className="pointer-events-none relative mt-15 sm:mt-16 h-[270px] min-[400px]:h-[295px] sm:h-[320px] w-full min-[900px]:!mt-0 min-[900px]:!absolute min-[900px]:!inset-0 min-[900px]:!h-full overflow-hidden"
      >
        {!heroFailed ? (
          <img
            src={heroSrc}
            alt="Kavi Sri smiling in warm golden window light surrounded by royal blue hydrangeas, blush garden roses, and a glowing memory jar"
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => {
              if (heroSrc !== storyConfig.sceneAssets.ch01PortraitFallback) {
                setHeroSrc(storyConfig.sceneAssets.ch01PortraitFallback);
              } else {
                setHeroFailed(true);
              }
            }}
            style={{ animationPlayState: isExiting ? 'paused' : undefined }}
            className="animate-warm-ink-portrait ch01-hero-mask absolute -top-[9%] right-0 h-[118%] w-auto max-w-none aspect-video object-cover"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_60%_45%,#EED4A9_0%,#DFBA88_100%)]" />
        )}

        {/* Warm Ambient Golden Dust Particles */}
        {!reduced &&
          sunMotes.map((m) => (
            <span
              key={m.id}
              aria-hidden="true"
              style={
                {
                  left: `${m.x}%`,
                  top: `${m.y}%`,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                  '--dur': `${m.dur}s`,
                  '--delay': `${m.delay}s`,
                  animationPlayState: isExiting ? 'paused' : undefined,
                } as React.CSSProperties
              }
              className="animate-float-dust absolute z-10 rounded-full bg-[#FFF7D6] shadow-[0_0_8px_rgba(247,200,110,0.85)]"
            />
          ))}

        {/* Fluttering Blue & Golden Butterflies */}
        <div className="absolute inset-y-0 right-0 w-full max-w-[440px] min-[900px]:max-w-none min-[900px]:w-[58%] h-full">
          <FlyingBlueButterflies pointerScreenPos={pointerPos} paused={isExiting} />
        </div>
      </div>

      {/* Main Centered Left-Column Tribute Typography */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-5 sm:px-12 lg:px-14 pt-2 sm:pt-4 min-[900px]:pt-24 lg:pt-28 pb-8 sm:pb-10">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          className="w-full min-w-0 max-w-[545px] min-[900px]:max-w-[460px] lg:max-w-[545px]"
        >
          <div data-transition="welcome-text" className="space-y-4 sm:space-y-5">
            <p className="font-ui text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] sm:tracking-[0.26em] text-[#8F1D2C]">
              {c.eyebrow}
            </p>

            <h1 className="font-display text-[29px] min-[400px]:text-[33px] sm:text-[40px] lg:text-5xl xl:text-[52px] font-semibold uppercase tracking-[0.02em] leading-[1.08] text-[#3D1120] break-words">
              {c.headlineLine1}{' '}
              <br />
              <span className="italic text-[#7D1A2B] lg:whitespace-nowrap">{c.headlineLine2}</span>
            </h1>

            <p className="font-hand text-[22px] sm:text-[26px] lg:text-[28px] leading-snug text-[#5E2836]">
              {c.cursiveLine}
            </p>

            <p className="font-body text-[15px] sm:text-[16px] lg:text-[17px] leading-[1.78] sm:leading-[1.82] text-[#4D2430]/90 max-w-[530px] min-[900px]:max-w-[440px] lg:max-w-[530px]">
              {c.body}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-5">
              <WaxSealButton variant="heirloom" onClick={handleOpenSurprise} shimmer>
                {c.ctaLabel}
              </WaxSealButton>

              <TornPaperNote
                text={c.noteText}
                rotate="-1.5deg"
                className="torn-parchment border border-[#D4B88C]/65"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Clean Bottom Strip (No 01 / 06 Label) */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 sm:px-12 lg:px-14 pb-6">
        <div className="hidden sm:block w-44" aria-hidden="true" />

        <button
          type="button"
          onClick={handleOpenSurprise}
          className="inline-flex items-center gap-1.5 font-ui text-[11px] uppercase tracking-[0.2em] text-[#7A5842] hover:text-[#3D1120] transition cursor-pointer"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
        </button>

        <button
          type="button"
          onClick={handleOpenSurprise}
          className="group inline-flex items-center gap-2 font-ui text-[11px] font-medium uppercase tracking-[0.18em] text-[#5A1E30] hover:text-[#8F1D2C] transition cursor-pointer"
        >
          <span>{c.nextLabel}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </section>
  );
}
