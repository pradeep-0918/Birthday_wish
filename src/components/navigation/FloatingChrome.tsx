import { useState } from 'react';
import { motion } from 'motion/react';
import { ImagePlus, Menu, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { storyConfig } from '../../config/storyConfig';
import type { AudioControllerState } from '../../hooks/useAudioController';

interface FloatingChromeProps {
  activeChapter: number;
  onSelectChapter: (chapter: number) => void;
  audio: AudioControllerState;
  onOpenMobileMenu: () => void;
  onOpenMediaStudio?: (tab?: 'drive' | 'photos' | 'videos' | 'audio') => void;
  customMediaCount?: number;
  driveConnected?: boolean;
}

export function FloatingChrome({
  activeChapter,
  onSelectChapter,
  audio,
  onOpenMobileMenu,
  onOpenMediaStudio,
  customMediaCount = 0,
  driveConnected = false,
}: FloatingChromeProps) {
  const [volumeOpen, setVolumeOpen] = useState(false);
  const isLightScene = activeChapter <= 5;
  const activeMeta =
    storyConfig.chapters.find((c) => c.id === activeChapter) || storyConfig.chapters[0];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 sm:px-6 pt-2.5 sm:pt-3.5">
      <div
        className={`pointer-events-auto mx-auto flex max-w-[1320px] items-center justify-between gap-4 sm:gap-8 rounded-full border px-4 sm:px-7 py-2 transition-colors duration-500 ${
          isLightScene
            ? 'border-[#C39A56]/35 bg-[#FBF6EC]/94 text-[#3D1120] shadow-[0_10px_28px_rgba(45,14,22,0.08)]'
            : 'border-[#F7C86E]/24 bg-[#191128]/94 text-[#FFF4E9] shadow-[0_12px_32px_rgba(8,4,16,0.42)]'
        }`}
      >
        {/* Zone 1: Single-Line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectChapter(1)}
          className="group flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56D] rounded-full"
        >
          <span
            aria-hidden="true"
            className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
              isLightScene
                ? 'border-[#C39A56]/40 bg-[#FFF9EF] text-[#8F1D2C]'
                : 'border-[#F7C86E]/35 bg-[#251A3B] text-[#F7C86E]'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="2.1" fill="currentColor" />
              <path d="M12 4.5c1.8 2 1.8 4.2 0 5.3-1.8-1.1-1.8-3.3 0-5.3Z" />
              <path d="M12 19.5c1.8-2 1.8-4.2 0-5.3-1.8 1.1-1.8 3.3 0 5.3Z" />
              <path d="M4.5 12c2-1.8 4.2-1.8 5.3 0-1.1 1.8-3.3 1.8-5.3 0Z" />
              <path d="M19.5 12c-2-1.8-4.2-1.8-5.3 0 1.1 1.8 3.3 1.8 5.3 0Z" />
            </svg>
          </span>
          <span
            className={`font-script text-[22px] sm:text-[25px] leading-none transition-colors ${
              isLightScene ? 'text-[#3D1120]' : 'text-[#FFF4E9]'
            }`}
          >
            For Kavi Sri
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Editorial Chapter Links (Zero Dots) */}
        <nav
          aria-label="Chapters"
          className="hidden lg:flex items-center gap-5"
        >
          {storyConfig.chapters.map((ch) => {
            const isActive = ch.id === activeChapter;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                aria-label={`${ch.word}: ${ch.title}`}
                aria-current={isActive ? 'step' : undefined}
                className={`relative px-1 py-1.5 font-ui text-[11px] uppercase tracking-[0.18em] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56D] ${
                  isActive
                    ? isLightScene
                      ? 'font-semibold text-[#7A1727]'
                      : 'font-semibold text-[#F7C86E]'
                    : isLightScene
                    ? 'text-[#6D4B3B]/80 hover:text-[#3D1120]'
                    : 'text-[#FFF4E9]/68 hover:text-[#FFF4E9]'
                }`}
              >
                <span>{ch.short}</span>
                {isActive && (
                  <motion.span
                    layoutId="navUnderline"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] ${
                      isLightScene ? 'bg-[#8F1D2C]' : 'bg-[#F7C86E]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Action Controls */}
        <div className="relative flex items-center gap-2 sm:gap-3 shrink-0">
          {onOpenMediaStudio && (
            <button
              type="button"
              onClick={() =>
                onOpenMediaStudio(
                  activeChapter === 4 ? 'videos' : activeChapter === 6 ? 'audio' : 'drive'
                )
              }
              title="Connect Google Drive or add personal photos, videos and music"
              aria-label="Connect Google Drive or customize photos, videos and music"
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 font-ui text-[11px] tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56D] ${
                isLightScene
                  ? 'text-[#6A2033] hover:text-[#3D1120]'
                  : 'text-[#F4B8CF] hover:text-[#FFF4E9]'
              }`}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>
                {customMediaCount > 0
                  ? `Media (${customMediaCount})`
                  : driveConnected
                  ? 'Drive Synced'
                  : 'Media'}
              </span>
            </button>
          )}

          <span
            aria-hidden="true"
            className={`hidden sm:block h-3.5 w-[1px] ${
              isLightScene ? 'bg-[#C39A56]/35' : 'bg-[#FFF4E9]/20'
            }`}
          />

          <div className="inline-flex items-center gap-0.5">
            <button
              type="button"
              onClick={audio.togglePlay}
              aria-label={audio.isPlaying ? 'Mute birthday melody' : 'Play birthday melody'}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 font-ui text-[11px] tracking-[0.04em] whitespace-nowrap shrink-0 hover:opacity-80 transition cursor-pointer focus:outline-none"
            >
              {audio.isPlaying ? (
                <Volume2 className={`h-3.5 w-3.5 ${isLightScene ? 'text-[#8F1D2C]' : 'text-[#F7C86E]'}`} />
              ) : (
                <VolumeX className="h-3.5 w-3.5 opacity-75" />
              )}
              <span className="hidden min-[380px]:inline">
                {audio.isPlaying ? 'Playing' : 'Music'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setVolumeOpen((v) => !v)}
              aria-label="Adjust audio volume"
              aria-expanded={volumeOpen}
              className="flex h-7 w-7 items-center justify-center rounded-full opacity-75 hover:opacity-100 cursor-pointer focus:outline-none"
            >
              <SlidersHorizontal className="h-3 w-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label={`Open chapters menu (current: ${activeMeta.title})`}
            className={`flex lg:hidden h-8 w-8 items-center justify-center rounded-full border transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B56D] ${
              isLightScene
                ? 'border-[#C39A56]/45 bg-[#FFF9EF] text-[#3D1120] hover:border-[#8F1D2C]'
                : 'border-[#FFF4E9]/20 bg-[#251A3B] text-[#FFF4E9] hover:border-[#F7C86E]'
            }`}
          >
            <Menu className="h-4 w-4" />
          </button>

          {volumeOpen && (
            <div
              className={`absolute right-0 top-11 w-60 rounded-lg border p-3.5 shadow-2xl ${
                isLightScene
                  ? 'border-[#C39A56]/55 bg-[#FFF9EF] text-[#3D1120]'
                  : 'border-[#B7A5E8]/35 bg-[#1B132C] text-[#FFF4E9]'
              }`}
            >
              <div className="flex items-center justify-between font-ui text-[10px] uppercase tracking-[0.16em] opacity-75 mb-2">
                <span>{audio.currentTitle}</span>
                <span className="tabular-nums">{Math.round(audio.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={audio.volume}
                onChange={(e) => audio.setVolume(parseFloat(e.target.value))}
                aria-label="Audio volume"
                className="w-full accent-[#C39A56] cursor-pointer"
              />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
