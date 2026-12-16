import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ImagePlus, Volume2, VolumeX, X } from 'lucide-react';
import { storyConfig } from '../../config/storyConfig';
import type { AudioControllerState } from '../../hooks/useAudioController';

interface ChapterDrawerProps {
  open: boolean;
  onClose: () => void;
  activeChapter: number;
  onSelectChapter: (chapter: number) => void;
  audio: AudioControllerState;
  onOpenMediaStudio?: () => void;
}

export function ChapterDrawer({
  open,
  onClose,
  activeChapter,
  onSelectChapter,
  audio,
  onOpenMediaStudio,
}: ChapterDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-[#0D0816]/78 backdrop-blur-sm">
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Chapter Index"
        className="ml-auto flex h-full w-84 max-w-[90vw] flex-col justify-between bg-[#150F21] text-[#FFF4E9] p-7 shadow-2xl border-l border-[#D9B56D]/25"
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#FFF4E9]/12 pb-4">
            <div>
              <p className="font-ui text-[10px] uppercase tracking-[0.22em] text-[#D9B56D]">
                Sections
              </p>
              <h2 className="font-script text-3xl text-[#FFF4E9]">
                For Kavi Sri
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation drawer"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#FFF4E9]/20 text-[#FFF4E9] hover:border-[#D9B56D] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav aria-label="All Sections" className="mt-6">
            <ul className="divide-y divide-[#FFF4E9]/10">
              {storyConfig.chapters.map((ch) => {
                const active = ch.id === activeChapter;
                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChapter(ch.id);
                        onClose();
                      }}
                      className={`group flex w-full items-baseline justify-between py-3.5 text-left transition-colors cursor-pointer ${
                        active ? 'text-[#F7C86E]' : 'text-[#FFF4E9]/78 hover:text-[#FFF4E9]'
                      }`}
                    >
                      <div>
                        <span className="font-display text-xl font-medium">
                          {ch.title}
                        </span>
                      </div>
                      <span className="font-ui text-xs tabular-nums opacity-70">{ch.num}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="border-t border-[#FFF4E9]/12 pt-5 space-y-3">
          {onOpenMediaStudio && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMediaStudio();
              }}
              className="flex w-full items-center justify-between border border-[#D9B56D]/40 bg-[#211832] px-4 py-2.5 text-[#FFF4E9] hover:border-[#F7C86E] transition cursor-pointer"
            >
              <span className="font-ui text-[11px] uppercase tracking-[0.14em]">
                Add Photos, Videos &amp; Music
              </span>
              <ImagePlus className="h-4 w-4 text-[#F4B8CF]" />
            </button>
          )}

          <button
            type="button"
            onClick={audio.togglePlay}
            className="flex w-full items-center justify-between border border-[#FFF4E9]/18 px-4 py-2.5 text-[#FFF4E9] hover:border-[#D9B56D] transition cursor-pointer"
          >
            <span className="font-ui text-[11px] uppercase tracking-[0.14em]">
              {audio.isPlaying ? `Playing · ${audio.currentTitle}` : 'Play Soundtrack'}
            </span>
            {audio.isPlaying ? <Volume2 className="h-4 w-4 text-[#F7C86E]" /> : <VolumeX className="h-4 w-4 opacity-70" />}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
