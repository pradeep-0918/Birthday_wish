import { useState } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import { storyConfig } from '../../config/storyConfig';
import { CustomVideoPlayer } from './CustomVideoPlayer';
import { MotifArtwork } from '../shared/SafeMediaImage';

export function CinemaRecapStage({
  onBackToFilmstrip,
  onPlaybackChange,
}: {
  onBackToFilmstrip: () => void;
  onPlaybackChange: (playing: boolean) => void;
}) {
  const clips = storyConfig.chapter04.recapClips;
  const reels = storyConfig.chapter04.reels;
  const allVideos = [...reels, ...clips];
  const [selectedClip, setSelectedClip] = useState(allVideos[0]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-script text-3xl text-[#E9B4B8]">All Moving Memories ♡</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF2E4]">
            The Memory Cinema Collection
          </h2>
        </div>

        <button
          type="button"
          onClick={onBackToFilmstrip}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#F7C86E]/55 bg-[#1E0914]/85 px-5 py-2.5 font-body text-sm text-[#FAF2E4] hover:border-[#F7C86E] transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 text-[#F7C86E]" />
          <span>Back to Filmstrip Stage</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-8">
        <div className="lg:col-span-7">
          <CustomVideoPlayer item={selectedClip} onPlaybackChange={onPlaybackChange} />
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 max-h-[410px] overflow-y-auto pr-1">
          {allVideos.map((clip) => {
            const active = clip.id === selectedClip.id;
            return (
              <button
                key={clip.id}
                type="button"
                onClick={() => setSelectedClip(clip)}
                className={`group flex items-center gap-3.5 rounded-sm border p-2 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#F7C86E] bg-[#3A0F1D] shadow-[0_0_18px_rgba(247,200,110,0.28)]'
                    : 'border-[#C39A56]/35 bg-[#1C070F]/85 hover:border-[#C39A56]'
                }`}
              >
                <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-sm">
                  <MotifArtwork motif={clip.motif || 'bloom'} />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <Play className="h-4 w-4 text-[#F7C86E] fill-current" />
                  </div>
                  <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 font-ui text-[9px] text-[#FAF2E4] tabular-nums">
                    {clip.duration}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm sm:text-base font-medium text-[#FAF2E4] truncate">
                    {clip.label}
                  </p>
                  <p className="font-body text-xs text-[#FAF2E4]/70 line-clamp-2">
                    {clip.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
