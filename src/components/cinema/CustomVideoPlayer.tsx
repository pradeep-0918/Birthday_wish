import React, { useEffect, useRef, useState } from 'react';
import { Film, Maximize2, Pause, Play, Upload, Volume2, VolumeX } from 'lucide-react';
import type { CinemaClip } from '../../config/storyConfig';
import { formatMediaTime } from '../../utils/storyLogic';

interface CustomVideoPlayerProps {
  item: CinemaClip;
  onPlaybackChange?: (playing: boolean) => void;
  onUploadSingle?: (file: File) => void;
}

export function CustomVideoPlayer({
  item,
  onPlaybackChange,
  onUploadSingle,
}: CustomVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [totalSec, setTotalSec] = useState(item.durationSeconds || 24);

  const hasVideo = Boolean(item.customSrc);
  const progress = totalSec > 0 ? Math.min(1, elapsed / totalSec) : 0;

  useEffect(() => {
    setPlaying(false);
    setElapsed(0);
    setTotalSec(item.durationSeconds || 24);
    onPlaybackChange?.(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id, item.customSrc]);

  useEffect(() => {
    return () => onPlaybackChange?.(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const togglePlay = () => {
    if (!hasVideo || !videoRef.current) return;
    const v = videoRef.current;
    if (playing) {
      v.pause();
      setPlaying(false);
      onPlaybackChange?.(false);
    } else {
      v.play()
        .then(() => {
          setPlaying(true);
          onPlaybackChange?.(true);
        })
        .catch(() => {
          setPlaying(false);
          onPlaybackChange?.(false);
        });
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !muted;
    }
    setMuted((m) => !m);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pct = parseFloat(e.target.value);
    const nextSec = pct * totalSec;
    setElapsed(nextSec);
    if (videoRef.current && videoRef.current.duration) {
      videoRef.current.currentTime = pct * videoRef.current.duration;
    }
  };

  const handleFullscreen = () => {
    if (!wrapperRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      wrapperRef.current.requestFullscreen?.().catch(() => {});
    }
  };

  return (
    <div
      ref={wrapperRef}
      data-playing={playing ? 'true' : 'false'}
      className="relative bg-gradient-to-b from-[#FCF5E6] to-[#F7EBD4] p-3.5 sm:p-5 pb-4 border border-[#D8BE94] shadow-[0_22px_50px_rgba(48,18,22,0.22)]"
    >
      {/* Inner Archival Gold Hairline Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[7px] border border-[#C39A56]/25"
      />

      {/* Translucent Washi Tape Strip */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 h-5 w-22 bg-[#D9B882]/82 border-x border-[#B38E56]/35 rotate-[-1.2deg] shadow-sm"
      />

      <div className="relative aspect-video w-full overflow-hidden rounded-[3px] bg-gradient-to-br from-[#281018] via-[#3A1723] to-[#1D0B12] ring-1 ring-[#C39A56]/30 flex items-center justify-center">
        {hasVideo ? (
          <>
            <video
              key={item.customSrc}
              ref={videoRef}
              src={item.customSrc}
              preload="metadata"
              playsInline
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur) && dur > 0) setTotalSec(dur);
              }}
              onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
              onEnded={() => {
                setPlaying(false);
                onPlaybackChange?.(false);
              }}
              className="h-full w-full object-contain bg-[#180A10]"
            />
            {!playing && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label={`Play ${item.label}`}
                className="group absolute inset-0 flex items-center justify-center bg-black/18 transition hover:bg-black/8 cursor-pointer"
              >
                <span
                  data-transition="video-play-btn"
                  className="flex h-16 w-16 items-center justify-center rounded-full border border-[#F7C86E]/85 bg-[#3D1120]/92 text-[#F7C86E] ring-4 ring-[#F7C86E]/20 shadow-[0_10px_30px_rgba(24,6,12,0.55)] transition-transform duration-300 group-hover:scale-108"
                >
                  <Play className="h-6 w-6 fill-current ml-0.5" />
                </span>
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 text-center space-y-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D9B56D]/45 bg-[#FFF4E9]/10 text-[#F7C86E]">
              <Film className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-2xl text-[#FFF4E9]">{item.label}</p>
              <p className="mt-1 font-ui text-[11px] uppercase tracking-[0.18em] text-[#F4E6CE]/70">
                MP4 · WebM · MOV Supported
              </p>
            </div>
            {onUploadSingle && (
              <label className="inline-flex items-center gap-2 rounded-full border border-[#F7C86E]/75 bg-[#FAF2E6] px-5 py-2 font-ui text-xs font-medium uppercase tracking-[0.16em] text-[#3D1120] shadow-md hover:bg-[#FFF9EF] transition cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-[#8F1D2C]" />
                <span>Upload Video</span>
                <input
                  type="file"
                  accept=".mp4,.webm,.mov,video/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadSingle(f);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
          </div>
        )}
      </div>

      {/* Warm Parchment Player Controls Inside Polaroid Chin */}
      <div className="mt-3 flex items-center gap-3.5 px-1 text-[#3D1120]">
        <button
          type="button"
          onClick={togglePlay}
          disabled={!hasVideo}
          aria-label={playing ? 'Pause video' : 'Play video'}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C39A56]/55 bg-[#FFF9EF] text-[#3D1120] disabled:opacity-35 hover:border-[#8F1D2C] hover:text-[#8F1D2C] transition cursor-pointer disabled:cursor-default"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.005"
          value={progress}
          disabled={!hasVideo}
          onChange={handleSeek}
          aria-label="Video timeline"
          className="flex-1 accent-[#8F1D2C] h-1.5 cursor-pointer disabled:opacity-35"
        />

        <span className="font-ui text-[11px] tabular-nums text-[#6E483C]">
          {formatMediaTime(elapsed)} / {formatMediaTime(totalSec)}
        </span>

        <button
          type="button"
          onClick={toggleMute}
          disabled={!hasVideo}
          aria-label={muted ? 'Unmute video' : 'Mute video'}
          className="text-[#5A1E30] disabled:opacity-35 hover:text-[#8F1D2C] cursor-pointer disabled:cursor-default"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={handleFullscreen}
          aria-label="Fullscreen video"
          className="text-[#5A1E30] hover:text-[#8F1D2C] cursor-pointer"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
