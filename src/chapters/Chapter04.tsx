import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Play,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { storyConfig, type CinemaClip } from '../config/storyConfig';
import type { UploadedExtraItem } from '../hooks/useMemoryMedia';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';
import { getDiscoveredFolderVideos } from '../utils/localMediaDiscovery';
import {
  cycleIndex,
  getOrderedPolaroids,
  sortVideosByPriorityOrder,
} from '../utils/storyLogic';
import { CustomVideoPlayer } from '../components/cinema/CustomVideoPlayer';
import { BotanicalCorner } from '../components/shared/BotanicalCorner';
import { playShutterClick, playSparkleChime } from '../utils/soundEffects';

export default function Chapter04({
  onBack,
  onNext,
  onVideoPlayingChange,
  mediaOverrides = {},
  uploadedVideos = [],
  onUploadSingleVideo,
  onUploadMultipleVideos,
  onRemoveUploadedVideo,
}: {
  onBack: () => void;
  onNext: () => void;
  onVideoPlayingChange?: (playing: boolean) => void;
  mediaOverrides?: Record<string, string>;
  uploadedVideos?: UploadedExtraItem[];
  onUploadSingleVideo?: (id: string, file: File) => Promise<void>;
  onUploadMultipleVideos?: (files: FileList) => Promise<void>;
  onRemoveUploadedVideo?: (id: string) => Promise<void>;
  onOpenGoogleDrive?: () => void;
}) {
  const c = storyConfig.chapter04;
  const reduced = useReducedMotionPref();
  const folderVideos = useMemo(() => getDiscoveredFolderVideos(), []);

  const clips = useMemo<
    Array<CinemaClip & { name?: string; isCustomExtra?: boolean }>
  >(() => {
    const customList: Array<CinemaClip & { name?: string; isCustomExtra?: boolean }> =
      uploadedVideos.map((vid, idx) => ({
        id: vid.id,
        name: vid.name,
        label: `Video 0${idx + 1}`,
        duration: '',
        durationSeconds: 30,
        customSrc: vid.src,
        isCustomExtra: vid.id.startsWith('gallery-video::'),
      }));

    const folderList: Array<CinemaClip & { name?: string; isCustomExtra?: boolean }> =
      folderVideos.map((vid) => ({
        id: vid.id,
        name: vid.label,
        label: vid.label,
        duration: vid.duration,
        durationSeconds: vid.durationSeconds,
        customSrc: vid.src,
      }));

    // Pin "Happy Birthday Kavi" as Video 01 and "video.mp4" as Video 02;
    // all remaining clips keep their natural order.
    const orderedReal = sortVideosByPriorityOrder(
      [...customList, ...folderList],
      ['Happy Birthday Kavi', 'video']
    ).map((clip, idx) => ({
      ...clip,
      label: `Video ${String(idx + 1).padStart(2, '0')}`,
    }));

    const baseReels = c.reels.slice(0, 4).map((clip) => ({
      ...clip,
      customSrc: mediaOverrides[clip.id] || clip.customSrc,
    }));

    if (orderedReal.length >= 4) {
      return orderedReal;
    }

    const mergedSlots: Array<CinemaClip & { name?: string; isCustomExtra?: boolean }> = [
      ...orderedReal,
    ];
    for (let i = orderedReal.length; i < 4; i++) {
      const slot = baseReels[i];
      if (slot) {
        mergedSlots.push(slot);
      }
    }
    return mergedSlots;
  }, [uploadedVideos, folderVideos, c.reels, mediaOverrides]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [busyUpload, setBusyUpload] = useState(false);

  const safeIdx = Math.min(activeIdx, Math.max(0, clips.length - 1));
  const orderedClips = useMemo(
    () => getOrderedPolaroids(clips, safeIdx),
    [clips, safeIdx]
  );

  const activeClip = orderedClips[0]?.item || clips[0];
  const upcomingClips = orderedClips.slice(1, 3);
  const hasMultipleClips = clips.length > 1;

  useEffect(() => {
    if (!galleryModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGalleryModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [galleryModalOpen]);

  const handleBulkVideos = async (files: FileList | null) => {
    if (!files || files.length === 0 || !onUploadMultipleVideos) return;
    setBusyUpload(true);
    try {
      await onUploadMultipleVideos(files);
      setActiveIdx(0);
      playSparkleChime(1.1);
    } finally {
      setBusyUpload(false);
    }
  };

  const handleMove = (delta: number) => {
    if (!reduced) playShutterClick();
    setActiveIdx((prev) => cycleIndex(prev, delta, clips.length));
  };

  return (
    <section
      data-testid="chapter-04"
      className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#FAF2E6] via-[#F4E6CE] to-[#EBD6B4] text-[#3D1120] flex flex-col justify-between"
    >
      {/* Warm Sunlit Parchment Radial Wash Matching Chapter 3 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_25%,rgba(255,250,238,0.88)_0%,rgba(244,230,206,0.35)_60%,transparent_100%)]"
      />
      <BotanicalCorner className="absolute -bottom-6 -right-6 z-10 w-52 opacity-50 rotate-180" />

      {/* Main Centered Compact Scrapbook Stage (Never Overflows Vertically Even With 30+ Clips) */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-center px-6 sm:px-12 pt-22 sm:pt-24 pb-6">
        {/* Top Title Strip (No Chapter Label) */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#C39A56]/35 pb-5">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#3D1120]">
              {c.title}{' '}
              <span className="font-hand text-3xl sm:text-4xl font-normal text-[#8F1D2C] ml-1">
                Film Scrapbook
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!reduced) playShutterClick();
                setGalleryModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#C39A56]/60 bg-[#FFF9EF] px-4 py-2 font-ui text-[11px] uppercase tracking-[0.16em] text-[#5A1E30] hover:border-[#8F1D2C] transition cursor-pointer whitespace-nowrap"
            >
              <Expand className="h-3.5 w-3.5 text-[#8F1D2C]" />
              <span>All Videos ({clips.length})</span>
            </button>

            {onUploadMultipleVideos && (
              <label className="inline-flex items-center gap-2 rounded-full border border-[#3D1120]/30 bg-[#3D1120] px-4 py-2 font-ui text-[11px] uppercase tracking-[0.16em] text-[#FFF4E9] hover:bg-[#5B1422] transition cursor-pointer whitespace-nowrap">
                <Upload className="h-3.5 w-3.5 text-[#F7C86E]" />
                <span>{busyUpload ? 'Uploading…' : 'Upload Videos'}</span>
                <input
                  type="file"
                  multiple
                  accept=".mp4,.webm,.mov,video/*"
                  className="sr-only"
                  onChange={(e) => {
                    handleBulkVideos(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
          </div>
        </div>

        {/* Two-Column Scrapbook Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Focal Cream Polaroid Video Player */}
          <div className="lg:col-span-7 relative" data-transition="video-card">
            {activeClip && (
              <motion.div
                key={activeClip.id}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32 }}
                className="relative lg:-rotate-[1deg]"
              >
                <CustomVideoPlayer
                  item={activeClip}
                  onPlaybackChange={onVideoPlayingChange}
                  onUploadSingle={
                    onUploadSingleVideo
                      ? (file) => onUploadSingleVideo(activeClip.id, file)
                      : undefined
                  }
                />

                {(activeClip.isCustomExtra || Boolean(mediaOverrides[activeClip.id])) &&
                  onRemoveUploadedVideo && (
                    <button
                      type="button"
                      onClick={() => onRemoveUploadedVideo(activeClip.id)}
                      aria-label={`Remove video ${safeIdx + 1}`}
                      className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#3D1120]/85 text-[#FFF4E9] hover:bg-[#8F1D2C] transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
              </motion.div>
            )}
          </div>

          {/* Right: 2 Upcoming Tilted Polaroid Preview Cards + Prev/Next Carousel */}
          {hasMultipleClips && (
            <div className="lg:col-span-5 flex flex-col gap-4 max-w-[440px] lg:max-w-none w-full mx-auto">
              <div className="flex items-center justify-between max-w-[330px] w-full mx-auto px-1">
                <span className="font-hand text-2xl text-[#8F1D2C]">Up next</span>
                <span className="font-ui text-[10px] uppercase tracking-[0.2em] text-[#8A6B54] tabular-nums">
                  Reel {String(safeIdx + 1).padStart(2, '0')} of {String(clips.length).padStart(2, '0')}
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-1 gap-4.5">
                {upcomingClips.map(({ item, originalIndex }, i) => {
                  const tilt = i === 0 ? '1.8deg' : '-2.2deg';
                  return (
                    <div
                      key={item.id}
                      data-transition="video-card"
                      style={{ transform: `rotate(${tilt})` }}
                      className="group relative transition-transform duration-300 hover:-translate-y-1 hover:rotate-0 max-w-[330px] w-full mx-auto"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (!reduced) playShutterClick();
                          setActiveIdx(originalIndex);
                        }}
                        aria-label={`Select video ${originalIndex + 1}`}
                        className="relative flex w-full flex-col bg-gradient-to-b from-[#FCF5E6] to-[#F7EBD4] p-2.5 pb-2.5 text-left border border-[#D8BE94] shadow-[0_14px_30px_rgba(48,18,22,0.16)] hover:border-[#8F1D2C] transition cursor-pointer"
                      >
                        {/* Inner Archival Hairline */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-[4px] border border-[#C39A56]/22"
                        />

                        {/* Washi Tape Accent */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 h-4 w-12 bg-[#D9B882]/80 border-x border-[#B38E56]/30 shadow-xs"
                        />

                        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[2px] bg-gradient-to-br from-[#281018] via-[#3A1723] to-[#1D0B12] flex items-center justify-center">
                          {item.customSrc ? (
                            <>
                              <video
                                src={item.customSrc}
                                preload="metadata"
                                muted
                                playsInline
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/22 opacity-0 group-hover:opacity-100 transition">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F7C86E]/80 bg-[#3D1120]/90 text-[#F7C86E] shadow-md">
                                  <Play className="h-4 w-4 fill-current ml-0.5" />
                                </span>
                              </span>
                            </>
                          ) : (
                            <div className="flex flex-col items-center gap-1 text-[#D9B56D]/75">
                              <Film className="h-5 w-5" />
                            </div>
                          )}
                        </div>

                        <div className="mt-2 flex items-center justify-between px-1">
                          <span className="font-ui text-[10px] font-semibold uppercase tracking-[0.18em] tabular-nums text-[#8A6B54]">
                            {String(originalIndex + 1).padStart(2, '0')}
                          </span>
                          <span className="font-hand text-base leading-none text-[#8F1D2C]/85 opacity-80 group-hover:opacity-100 transition">
                            play clip →
                          </span>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Clean Prev / Next Controls Matching Chapter 3 */}
              <div className="flex items-center justify-between pt-1 max-w-[330px] w-full mx-auto">
                <button
                  type="button"
                  onClick={() => handleMove(-1)}
                  aria-label="Previous video"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C39A56]/55 bg-[#FFF9EF] px-4 py-1.5 font-ui text-[11px] uppercase tracking-[0.14em] text-[#5A1E30] hover:border-[#8F1D2C] cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <span className="font-ui text-[11px] uppercase tracking-[0.18em] text-[#8A6B54] tabular-nums">
                  {safeIdx + 1} / {clips.length}
                </span>
                <button
                  type="button"
                  onClick={() => handleMove(1)}
                  aria-label="Next video"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C39A56]/55 bg-[#FFF9EF] px-4 py-1.5 font-ui text-[11px] uppercase tracking-[0.14em] text-[#5A1E30] hover:border-[#8F1D2C] cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation Matching Chapter 3 */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-4 px-6 sm:px-12 pb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 font-ui text-xs uppercase tracking-[0.16em] text-[#5A1E30] hover:text-[#3D1120] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Our Memories</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="group inline-flex items-center gap-3 rounded-full bg-[#3D1120] px-7 py-3 font-body text-sm text-[#FFF4E9] shadow-xl hover:bg-[#5B1422] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C39A56]"
        >
          <span>Continue to Surprise Gift</span>
          <ArrowRight className="h-4 w-4 text-[#F7C86E] transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      {/* Full Video Index Modal (Like Chapter 3 View Gallery) */}
      <AnimatePresence>
        {galleryModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGalleryModalOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="All video memories"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1018]/80 backdrop-blur-md p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.96, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 8, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[86vh] w-full max-w-5xl flex-col overflow-hidden border border-[#DFC9A4] bg-[#FAF2E6] text-[#3D1120] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#C39A56]/35 bg-[#F4E6CE] px-6 py-4">
                <div>
                  <p className="font-ui text-[10px] uppercase tracking-[0.22em] text-[#8F1D2C]">
                    Moments in Motion · {clips.length} Clips
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3D1120]">
                    Video Gallery
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setGalleryModalOpen(false)}
                  aria-label="Close video gallery"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3D1120] text-[#FFF4E9] hover:bg-[#8F1D2C] transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5">
                  {clips.map((clip, idx) => {
                    const active = idx === safeIdx;
                    return (
                      <button
                        key={clip.id}
                        type="button"
                        onClick={() => {
                          if (!reduced) playShutterClick();
                          setActiveIdx(idx);
                          setGalleryModalOpen(false);
                        }}
                        aria-label={`Jump to video ${idx + 1}`}
                        className={`group relative flex flex-col bg-[#FBF2E0] p-2 pb-2 text-left transition cursor-pointer ${
                          active
                            ? 'border-2 border-[#8F1D2C] shadow-lg'
                            : 'border border-[#DFC9A4] hover:border-[#8F1D2C] shadow-sm'
                        }`}
                      >
                        <div className="relative aspect-video w-full overflow-hidden bg-[#241118] flex items-center justify-center">
                          {clip.customSrc ? (
                            <>
                              <video
                                src={clip.customSrc}
                                preload="metadata"
                                muted
                                playsInline
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition">
                                <Play className="h-5 w-5 text-[#F7C86E] fill-current" />
                              </span>
                            </>
                          ) : (
                            <Film className="h-5 w-5 text-[#D9B56D]/70" />
                          )}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between px-0.5">
                          <span
                            className={`font-ui text-[10px] font-semibold uppercase tracking-[0.16em] tabular-nums ${
                              active ? 'text-[#8F1D2C]' : 'text-[#8A6B54]'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {active && (
                            <Play className="h-2.5 w-2.5 text-[#8F1D2C] fill-current" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
