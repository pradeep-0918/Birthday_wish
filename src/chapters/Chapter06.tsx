import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { storyConfig } from '../config/storyConfig';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';
import { playSparkleChime } from '../utils/soundEffects';
import { FireworksCanvas, type ManualBurstRequest } from '../components/finale/FireworksCanvas';

interface TwilightSpeck {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  rotate: number;
  dur: number;
  delay: number;
}

export default function Chapter06({
  onBack,
  onReplay,
  onSelectChapter,
  isAudioPlaying = false,
  onToggleAudio,
}: {
  onBack: () => void;
  onReplay: () => void;
  onSelectChapter?: (chapter: number) => void;
  isAudioPlaying?: boolean;
  onToggleAudio?: () => void;
}) {
  const c = storyConfig.chapter06;
  const reduced = useReducedMotionPref();
  const [manualBurst, setManualBurst] = useState<ManualBurstRequest | null>(null);

  const specks = useMemo<TwilightSpeck[]>(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const colors = ['#F5D792', '#F4B8CF', '#D9CCFF', '#FFF4E9'];
        return {
          id: i,
          x: 4 + ((i * 17) % 92),
          y: 6 + ((i * 23) % 86),
          w: i % 4 === 0 ? 7 : 3.5,
          h: 3.5,
          color: colors[i % colors.length],
          rotate: (i * 37) % 180,
          dur: 6.5 + (i % 5) * 1.4,
          delay: -(i * 0.5),
        };
      }),
    []
  );

  const handleSkyClick = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const xPct = Math.min(0.95, Math.max(0.05, (e.clientX - rect.left) / rect.width));
    const yPct = Math.min(0.88, Math.max(0.08, (e.clientY - rect.top) / rect.height));
    setManualBurst({ xPct, yPct, nonce: Date.now() });
    if (!reduced) playSparkleChime(1.15);
  };

  const leadWords = c.titleLead.split(' ');

  return (
    <section
      data-testid="chapter-06"
      data-transition="finale-scene"
      onClick={handleSkyClick}
      className="relative min-h-screen w-full overflow-hidden bg-gradient-to-b from-[#241B38] via-[#482A54] to-[#EAAFC1]/85 text-[#FFF4E9] flex flex-col justify-between cursor-crosshair select-none"
    >
      {/* Moonlit Warm Glow & Dusk Rose Horizon Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_76%_16%,rgba(255,226,184,0.22)_0%,rgba(234,175,193,0.14)_36%,transparent_66%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#EAAFC1]/35 via-[#8B5F80]/15 to-transparent"
      />

      {/* Ambient Floating Twilight Confetti & Petals */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {specks.map((s) => (
          <span
            key={s.id}
            style={
              {
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: `${s.w}px`,
                height: `${s.h}px`,
                backgroundColor: s.color,
                transform: `rotate(${s.rotate}deg)`,
                '--dur': `${s.dur}s`,
                '--delay': `${s.delay}s`,
              } as React.CSSProperties
            }
            className="animate-float-dust absolute rounded-full opacity-70"
          />
        ))}
      </div>

      {/* Interactive Sky Fireworks Behind Text (z-10 vs text z-20) */}
      <FireworksCanvas active burstTrigger={1} manualBurst={manualBurst} />

      {/* Centered Serene Grand Finale Typography */}
      <div className="relative z-20 mx-auto flex w-full max-w-[820px] flex-1 flex-col items-center justify-center px-6 pt-20 pb-4 text-center">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4"
        >
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-[#FFF4E9] leading-tight">
            <span className="inline-flex flex-wrap justify-center gap-x-2.5">
              {leadWords.map((w, i) => (
                <span key={i} data-transition="finale-word" className="inline-block">
                  {w}
                </span>
              ))}
            </span>
            <span
              data-transition="finale-word"
              data-transition-glow="true"
              className="mt-1 block font-script text-6xl sm:text-7xl xl:text-[84px] font-normal text-[#F5D792] drop-shadow-[0_0_30px_rgba(247,200,110,0.42)] leading-[1.08]"
            >
              {c.titleName}{' '}
              <span aria-hidden="true" className="text-[#F46B86] text-4xl sm:text-5xl align-middle">
                ♥
              </span>
            </span>
          </h1>

          <div className="mx-auto max-w-[580px] space-y-2.5 pt-1">
            <p className="font-body text-[15px] sm:text-[16.5px] leading-[1.72] text-[#FFF4E9]/88">
              {c.message1}
            </p>
            <p className="font-body text-[15px] sm:text-[16.5px] leading-[1.7] text-[#FFF4E9]/86">
              {c.message2}
            </p>
            <p className="font-body italic text-[14.5px] sm:text-[15.5px] text-[#FFF4E9]/92 pt-0.5">
              {c.italicWish}
            </p>
            <p className="font-script text-3xl sm:text-[34px] text-[#F5D792] pt-0.5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.28)]">
              {c.signature}
            </p>
          </div>

          {/* Primary Actions */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="pt-2.5 flex flex-wrap items-center justify-center gap-3.5 cursor-default"
          >
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#E6C789] px-7 py-2.5 font-ui text-xs sm:text-[13px] font-semibold text-[#2A1424] shadow-[0_12px_32px_rgba(0,0,0,0.34)] transition hover:bg-[#F5D792] hover:-translate-y-0.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4E9]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{c.replayCta}</span>
            </button>

            {onToggleAudio && (
              <button
                type="button"
                onClick={onToggleAudio}
                className="inline-flex items-center gap-2 rounded-full border border-[#FFF4E9]/22 bg-[#2B1B3D]/72 px-6 py-2.5 font-ui text-xs sm:text-[13px] font-medium text-[#FFF4E9] backdrop-blur-md transition hover:border-[#F5D792]/60 hover:bg-[#38234E]/85 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D792]"
              >
                {isAudioPlaying ? (
                  <Volume2 className="h-3.5 w-3.5 text-[#F5D792]" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 opacity-75" />
                )}
                <span>{isAudioPlaying ? 'Music On' : 'Music off'}</span>
              </button>
            )}
          </div>

          <p className="pt-1 font-body italic text-xs sm:text-sm text-[#FFF4E9]/68">
            {c.skyHint}
          </p>
        </motion.div>
      </div>

      {/* Bottom Floating Capsule Navigation Strip */}
      <div className="relative z-20 mx-auto flex w-full justify-center px-6 pb-5">
        <div
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-5 rounded-full border border-[#FFF4E9]/16 bg-[#2F1E3F]/75 px-4 py-2 backdrop-blur-md shadow-[0_12px_36px_rgba(12,6,22,0.4)] cursor-default"
        >
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-2 py-1 font-ui text-xs font-medium text-[#FFF4E9]/88 hover:text-[#F5D792] transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5" aria-label="Chapter progress">
            {storyConfig.chapters.map((ch) => {
              const active = ch.id === 6;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter?.(ch.id)}
                  aria-label={`Go to ${ch.title}`}
                  className={`rounded-full transition-all cursor-pointer ${
                    active
                      ? 'h-3 w-3 bg-[#E6C789] shadow-[0_0_10px_rgba(245,215,146,0.8)]'
                      : 'h-2 w-2 bg-[#E9A6BA]/70 hover:bg-[#FFF4E9]'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E6C789] px-4 py-1.5 font-ui text-xs font-semibold text-[#2A1424] hover:bg-[#F5D792] transition cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Replay</span>
          </button>
        </div>
      </div>
    </section>
  );
}
