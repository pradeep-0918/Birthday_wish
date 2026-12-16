import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Gift } from 'lucide-react';
import { storyConfig } from '../config/storyConfig';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';
import { BotanicalCorner, WatercolorHydrangeaCorner } from '../components/shared/BotanicalCorner';
import { playSparkleChime } from '../utils/soundEffects';

export default function Chapter05({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const c = storyConfig.chapter05;
  const reduced = useReducedMotionPref();
  const [lidLiftCount, setLidLiftCount] = useState(0);

  const orbitingDots = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 8;
        return {
          id: i,
          x: Math.round(Math.cos(angle) * 142),
          y: Math.round(Math.sin(angle) * 116),
          size: i % 2 === 0 ? 6.5 : 4.5,
          delay: i * 0.42,
        };
      }),
    []
  );

  const handleGiftTap = () => {
    if (!reduced) {
      playSparkleChime(1.08);
    }
    setLidLiftCount((n) => n + 1);
  };

  const handleUnwrapFinale = () => {
    if (!reduced) playSparkleChime(1.16);
    onNext();
  };

  return (
    <section
      data-testid="chapter-05"
      className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#FAF2E6] via-[#F4E6CE] to-[#EBD6B4] text-[#3D1120] flex flex-col justify-between"
    >
      {/* Warm Sunlit Parchment Radial Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,250,238,0.92)_0%,rgba(244,230,206,0.42)_58%,transparent_100%)]"
      />
      <WatercolorHydrangeaCorner
        variant="top-left"
        className="absolute -left-10 top-12 z-10 w-32 sm:w-44 opacity-50"
      />
      <BotanicalCorner className="absolute -bottom-6 -right-6 z-10 w-52 opacity-50 rotate-180" />

      {/* Centered Sunlit Keepsake Gift Stage */}
      <div className="relative z-20 mx-auto flex w-full max-w-[820px] flex-1 flex-col items-center justify-center px-6 pt-22 sm:pt-24 pb-4 text-center">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-3"
        >
          <h1 className="font-display italic text-4xl sm:text-5xl font-semibold text-[#3D1120] [text-wrap:balance]">
            {c.title}
          </h1>
          <p className="mx-auto max-w-[540px] font-body text-sm sm:text-base leading-[1.75] text-[#4D2430]/88">
            {c.subtitle}
          </p>
        </motion.div>

        {/* Heirloom Keepsake Vignette + Interactive Gift Box */}
        <div className="relative my-6 sm:my-8 flex flex-col items-center justify-center">
          {/* Warm Sunlit Gold Halo */}
          <div
            data-transition="gift-halo"
            aria-hidden="true"
            className="pointer-events-none absolute h-72 w-72 sm:h-84 sm:w-84 rounded-full bg-[radial-gradient(circle,rgba(246,217,160,0.65)_0%,rgba(195,154,86,0.18)_48%,transparent_72%)] blur-md"
          />

          {/* Orbiting Warm Gold Sparkle Dots */}
          {!reduced &&
            orbitingDots.map((dot) => (
              <motion.span
                key={dot.id}
                aria-hidden="true"
                animate={{
                  x: [dot.x, dot.x * 0.92, dot.x],
                  y: [dot.y, dot.y - 10, dot.y],
                  opacity: [0.35, 0.9, 0.35],
                }}
                transition={{
                  duration: 3.8,
                  repeat: Infinity,
                  delay: dot.delay,
                  ease: 'easeInOut',
                }}
                style={{ width: dot.size, height: dot.size }}
                className="pointer-events-none absolute rounded-full bg-[#C39A56] shadow-[0_0_10px_rgba(195,154,86,0.7)]"
              />
            ))}

          {/* Heirloom Parchment Keepsake Card */}
          <button
            type="button"
            data-transition="gift-box"
            onClick={handleGiftTap}
            aria-label="Keepsake physical gift box"
            className="group relative flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C39A56] bg-gradient-to-b from-[#FCF5E6] to-[#F7EAD2] px-10 py-8 sm:px-14 sm:py-10 border border-[#D8BE94] shadow-[0_24px_54px_rgba(48,18,22,0.18)] transition-transform duration-300 hover:-translate-y-0.5"
          >
            {/* Double Gold Inner Framing Hairline */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[7px] border border-[#C39A56]/30"
            />

            {/* Signature Washi Tape Accent */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 h-5 w-20 bg-[#D9B882]/82 border-x border-[#B38E56]/35 rotate-[-1deg] shadow-sm"
            />

            {/* Miniature Handwritten Keepsake Tag Tied to Top-Right */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3.5 z-30 rotate-[7deg] border border-[#D4B687] bg-[#FFFDF8] px-2.5 py-0.5 shadow-sm"
            >
              <span className="font-hand text-[15px] text-[#8F1D2C] whitespace-nowrap">
                For Kavi Sri ♡
              </span>
            </span>

            {/* Warm Golden Glow Peeking Out When Lid Lifts */}
            {lidLiftCount > 0 && !reduced && (
              <motion.div
                key={`glow-${lidLiftCount}`}
                initial={{ opacity: 0.95, scale: 0.6 }}
                animate={{ opacity: 0, scale: 1.5 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                aria-hidden="true"
                className="pointer-events-none absolute top-14 h-24 w-36 rounded-full bg-[radial-gradient(circle,rgba(255,232,166,0.95)_0%,rgba(247,200,110,0.4)_50%,transparent_75%)] blur-sm"
              />
            )}

            {/* Silk Satin Ribbon Bow */}
            <motion.div
              data-transition="gift-bow"
              key={`bow-${lidLiftCount}`}
              animate={
                lidLiftCount > 0 && !reduced ? { y: [0, -14, 0], rotate: [0, -3, 0] } : undefined
              }
              transition={{ duration: 0.52, ease: 'easeOut' }}
              className="relative z-20 -mb-2 flex items-center justify-center"
            >
              <svg viewBox="0 0 128 52" className="h-11 w-28 sm:h-12 sm:w-32 drop-shadow-[0_6px_12px_rgba(48,18,22,0.22)]">
                <defs>
                  <linearGradient id="goldRibbonLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFE8A6" />
                    <stop offset="55%" stopColor="#E6B24A" />
                    <stop offset="100%" stopColor="#C38624" />
                  </linearGradient>
                  <linearGradient id="goldRibbonRight" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FFE8A6" />
                    <stop offset="55%" stopColor="#DDA237" />
                    <stop offset="100%" stopColor="#B87A1D" />
                  </linearGradient>
                </defs>
                {/* Flowing Ribbon Tails */}
                <path
                  d="M58 29 C46 37, 36 44, 24 49 L35 50 C45 45, 53 38, 61 31 Z"
                  fill="url(#goldRibbonLeft)"
                />
                <path
                  d="M70 29 C82 37, 92 44, 104 49 L93 50 C83 45, 75 38, 67 31 Z"
                  fill="url(#goldRibbonRight)"
                />
                {/* Left & Right Satin Loops */}
                <path
                  d="M62 27 C40 2, 10 8, 17 27 C22 39, 46 34, 62 27 Z"
                  fill="url(#goldRibbonLeft)"
                  stroke="#FFF7E4"
                  strokeOpacity="0.6"
                  strokeWidth="1.2"
                />
                <path
                  d="M66 27 C88 2, 118 8, 111 27 C106 39, 82 34, 66 27 Z"
                  fill="url(#goldRibbonRight)"
                  stroke="#FFF7E4"
                  strokeOpacity="0.6"
                  strokeWidth="1.2"
                />
                {/* Center Silk Knot */}
                <ellipse cx="64" cy="27" rx="9" ry="7.5" fill="#FFF3CF" stroke="#C39A56" strokeWidth="1.4" />
              </svg>
            </motion.div>

            {/* Gift Lid */}
            <motion.div
              data-transition="gift-lid"
              key={`lid-${lidLiftCount}`}
              animate={
                lidLiftCount > 0 && !reduced ? { y: [0, -12, 0], rotate: [0, -2.5, 0] } : undefined
              }
              transition={{ duration: 0.52, ease: 'easeOut' }}
              className="relative z-10 h-8 sm:h-9 w-46 sm:w-54 rounded-t-[4px] border border-[#E2BE78]/85 bg-gradient-to-r from-[#8F1D2C] via-[#A9283A] to-[#7A1525] shadow-[0_10px_22px_rgba(48,18,22,0.28)] transition-transform duration-300 group-hover:-translate-y-1 overflow-hidden"
            >
              <div className="mx-auto h-full w-8 bg-gradient-to-b from-[#FFE6A6] via-[#EAB248] to-[#C88924] opacity-95 shadow-inner" />
              <div className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#FFE8A6]/45" />
            </motion.div>

            {/* Gift Base */}
            <div className="relative h-28 sm:h-34 w-42 sm:w-50 rounded-b-[4px] border-x border-b border-[#D9B56D]/75 bg-gradient-to-b from-[#6B1528] via-[#531020] to-[#3A0B17] shadow-[0_18px_38px_rgba(48,18,22,0.3)] flex items-center justify-center overflow-hidden">
              {/* Vertical & Horizontal Satin Bands */}
              <div className="absolute inset-y-0 w-8 bg-gradient-to-b from-[#F9DC9E] via-[#E5A738] to-[#C38221] opacity-95" />
              <div className="absolute inset-x-0 h-5 bg-gradient-to-r from-[#E6C789]/25 via-[#FCE6AC]/65 to-[#E6C789]/25" />

              {/* Center Wax Monogram Seal on Ribbon Intersection */}
              <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#FFE8A6]/80 bg-[#8F1D2C] text-[#FFE8A6] shadow-md">
                <span className="font-script text-base leading-none">K</span>
              </div>
            </div>

            <span className="mt-4 font-hand text-xl text-[#8A6B54] group-hover:text-[#8F1D2C] transition">
              {lidLiftCount > 0 ? 'Surprise awaits inside ♡' : 'Tap the box to peek ✨'}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleUnwrapFinale}
          className="group inline-flex items-center gap-3 rounded-full bg-[#3D1120] border border-[#C39A56]/60 px-7 sm:px-8 py-3.5 font-body text-sm sm:text-[15px] text-[#FFF4E9] shadow-xl hover:bg-[#5B1422] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C39A56] whitespace-nowrap"
        >
          <Gift className="h-4 w-4 text-[#F7C86E]" />
          <span>{c.ctaLabel}</span>
          <ArrowRight className="h-4 w-4 text-[#F7C86E] transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      {/* Bottom Back Link (No Chapter Label) */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1380px] items-center justify-between gap-2 px-4 sm:px-12 pb-5 sm:pb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 sm:gap-2 font-ui text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#5A1E30] hover:text-[#3D1120] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span>Moments in Motion</span>
        </button>
      </div>
    </section>
  );
}
