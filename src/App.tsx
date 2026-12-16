import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  clampChapter,
  getChapterTransitionSpec,
  type ChapterTransitionSpec,
} from './utils/storyLogic';
import { useAudioController } from './hooks/useAudioController';
import { useMemoryMedia } from './hooks/useMemoryMedia';
import { useGoogleDriveMedia } from './hooks/useGoogleDriveMedia';
import { FloatingChrome } from './components/navigation/FloatingChrome';
import { ChapterDrawer } from './components/navigation/ChapterDrawer';
import { ChapterTransitionPortal } from './components/navigation/ChapterTransitionPortal';
import { AtmosphereLayer } from './components/shared/AtmosphereLayer';
import { MediaStudioModal, type MediaStudioTab } from './components/shared/MediaStudioModal';
import Chapter01 from './chapters/Chapter01';
import Chapter02 from './chapters/Chapter02';
import Chapter03 from './chapters/Chapter03';
import Chapter04 from './chapters/Chapter04';
import Chapter05 from './chapters/Chapter05';
import Chapter06 from './chapters/Chapter06';

function getInitialChapter(): number {
  if (typeof window === 'undefined') return 1;
  const params = new URLSearchParams(window.location.search);
  const raw = Number(params.get('chapter'));
  return Number.isFinite(raw) && raw >= 1 ? clampChapter(raw) : 1;
}

const BACKDROP_GRADIENTS: Array<{ chapters: number[]; background: string }> = [
  {
    chapters: [1],
    background: 'linear-gradient(135deg, #FAF0DF 0%, #F3E2C4 52%, #EAD1A7 100%)',
  },
  {
    chapters: [2],
    background: 'linear-gradient(135deg, #FFF8F0 0%, #F7EAD8 52%, #F6D9A0 100%)',
  },
  {
    chapters: [3],
    background: 'linear-gradient(135deg, #FFF8F0 0%, #F5E8DC 52%, #E8DDF5 100%)',
  },
  {
    chapters: [4],
    background: 'linear-gradient(135deg, #FAF2E6 0%, #F4E6CE 52%, #EBD6B4 100%)',
  },
  {
    chapters: [5],
    background: 'linear-gradient(135deg, #FAF2E6 0%, #F5E4CE 52%, #ECD4BE 100%)',
  },
  {
    chapters: [6],
    background: 'linear-gradient(180deg, #241B38 0%, #482A54 55%, #EAAFC1 100%)',
  },
];

export default function App() {
  const [activeChapter, setActiveChapter] = useState<number>(getInitialChapter);
  const [backdropChapter, setBackdropChapter] = useState<number>(getInitialChapter);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mediaStudioTab, setMediaStudioTab] = useState<MediaStudioTab | null>(null);
  const [transitionSpec, setTransitionSpec] = useState<ChapterTransitionSpec | null>(null);
  const [transitionNonce, setTransitionNonce] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const pendingTargetRef = useRef<number | null>(null);
  const isTransitioningRef = useRef(false);
  const backdropTimerRef = useRef<number | null>(null);

  const media = useMemoryMedia();
  const drive = useGoogleDriveMedia();

  const audio = useAudioController(activeChapter, {
    customAmbientSrc: media.mediaUrls['audio-ambient'],
    customFinaleSrc: media.mediaUrls['audio-finale'],
  });

  useEffect(() => {
    return () => {
      if (backdropTimerRef.current !== null) {
        window.clearTimeout(backdropTimerRef.current);
      }
    };
  }, []);

  const navigateTo = useCallback(
    (chapterNumber: number) => {
      const safe = clampChapter(chapterNumber);
      if (safe === activeChapter || isTransitioningRef.current) return;

      isTransitioningRef.current = true;
      pendingTargetRef.current = safe;

      const spec = getChapterTransitionSpec(activeChapter, safe);
      if (backdropTimerRef.current !== null) {
        window.clearTimeout(backdropTimerRef.current);
      }
      backdropTimerRef.current = window.setTimeout(() => {
        setBackdropChapter(safe);
      }, spec.backdropDelayMs);

      setTransitionSpec(spec);
      setTransitionNonce((n) => n + 1);
    },
    [activeChapter]
  );

  const handleSwapChapter = useCallback(() => {
    const target = pendingTargetRef.current;
    if (target === null) return;
    setActiveChapter(target);
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleTransitionComplete = useCallback(() => {
    pendingTargetRef.current = null;
    isTransitioningRef.current = false;
    setTransitionSpec(null);
  }, []);

  const mergedPhotos = useMemo(
    () => [...drive.drivePhotos, ...media.uploadedPhotos],
    [drive.drivePhotos, media.uploadedPhotos]
  );

  const mergedVideos = useMemo(
    () => [...drive.driveVideos, ...media.uploadedVideos],
    [drive.driveVideos, media.uploadedVideos]
  );

  const totalCustomCount = media.customCount + drive.drivePhotos.length + drive.driveVideos.length;

  const atmosphereMode = activeChapter === 6 ? 'twilight' : 'warm';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden" data-chapter={activeChapter}>
      {/* Single Active Chapter Backdrop Layer (swapped cleanly beneath transition veil) */}
      <div
        aria-hidden="true"
        style={{
          background:
            BACKDROP_GRADIENTS.find((layer) => layer.chapters.includes(backdropChapter))
              ?.background ?? BACKDROP_GRADIENTS[0].background,
        }}
        className="pointer-events-none fixed inset-0 z-0"
      />

      <AtmosphereLayer
        mode={atmosphereMode}
        activeChapter={activeChapter}
        paused={transitionSpec !== null}
      />

      <FloatingChrome
        activeChapter={activeChapter}
        onSelectChapter={navigateTo}
        audio={audio}
        onOpenMobileMenu={() => setDrawerOpen(true)}
        onOpenMediaStudio={(tab = 'drive') => setMediaStudioTab(tab)}
        customMediaCount={totalCustomCount}
        driveConnected={!drive.needsAuth && Boolean(drive.selectedFolder)}
      />

      <ChapterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeChapter={activeChapter}
        onSelectChapter={navigateTo}
        audio={audio}
        onOpenMediaStudio={() => setMediaStudioTab('drive')}
      />

      <ChapterTransitionPortal
        spec={transitionSpec}
        transitionNonce={transitionNonce}
        stageElement={stageRef.current}
        onSwapChapter={handleSwapChapter}
        onComplete={handleTransitionComplete}
      />

      <main className="relative min-h-screen w-full">
        <div
          ref={stageRef}
          data-transition-entering={transitionSpec?.kind ?? undefined}
          className="min-h-screen w-full"
        >
          {activeChapter === 1 && <Chapter01 onNext={() => navigateTo(2)} />}
          {activeChapter === 2 && <Chapter02 onNext={() => navigateTo(3)} />}
          {activeChapter === 3 && (
            <Chapter03
              onBack={() => navigateTo(2)}
              onNext={() => navigateTo(4)}
              uploadedPhotos={mergedPhotos}
              onUploadMultiplePhotos={media.uploadMultiplePhotos}
              onRemoveUploadedPhoto={media.removeMedia}
              onOpenGoogleDrive={() => setMediaStudioTab('drive')}
            />
          )}
          {activeChapter === 4 && (
            <Chapter04
              onBack={() => navigateTo(3)}
              onNext={() => navigateTo(5)}
              onVideoPlayingChange={audio.duckAudio}
              mediaOverrides={media.mediaUrls}
              uploadedVideos={mergedVideos}
              onUploadSingleVideo={media.uploadMedia}
              onUploadMultipleVideos={media.uploadMultipleVideos}
              onRemoveUploadedVideo={media.removeMedia}
              onOpenGoogleDrive={() => setMediaStudioTab('drive')}
            />
          )}
          {activeChapter === 5 && (
            <Chapter05 onBack={() => navigateTo(4)} onNext={() => navigateTo(6)} />
          )}
          {activeChapter === 6 && (
            <Chapter06
              onBack={() => navigateTo(5)}
              onReplay={() => navigateTo(1)}
              onSelectChapter={navigateTo}
              isAudioPlaying={audio.isPlaying}
              onToggleAudio={audio.togglePlay}
            />
          )}
        </div>
      </main>

      <MediaStudioModal
        open={mediaStudioTab !== null}
        initialTab={mediaStudioTab || 'drive'}
        onClose={() => setMediaStudioTab(null)}
        media={media}
        drive={drive}
      />
    </div>
  );
}
