import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Expand, Trash2, Upload } from 'lucide-react';
import { storyConfig, type MemoryPhoto } from '../config/storyConfig';
import type { UploadedExtraItem } from '../hooks/useMemoryMedia';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';
import { getDiscoveredFolderPhotos } from '../utils/localMediaDiscovery';
import { cycleIndex, getOrderedPolaroids } from '../utils/storyLogic';
import { playShutterClick, playSparkleChime } from '../utils/soundEffects';
import { CategoryMenu } from '../components/scrapbook/CategoryMenu';
import { PolaroidCard } from '../components/scrapbook/PolaroidCard';
import { PhotoLightbox, type GalleryPhotoItem } from '../components/scrapbook/PhotoLightbox';
import { BotanicalCorner } from '../components/shared/BotanicalCorner';

export default function Chapter03({
  onBack,
  onNext,
  uploadedPhotos = [],
  onUploadMultiplePhotos,
  onRemoveUploadedPhoto,
}: {
  onBack: () => void;
  onNext: () => void;
  uploadedPhotos?: UploadedExtraItem[];
  onUploadMultiplePhotos?: (files: FileList) => Promise<void>;
  onRemoveUploadedPhoto?: (id: string) => Promise<void>;
  onOpenGoogleDrive?: () => void;
}) {
  const c = storyConfig.chapter03;
  const reduced = useReducedMotionPref();

  const [activeCategoryId, setActiveCategoryId] = useState(c.categories[0]?.id || 'gallery');
  const [focalIndex, setFocalIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [busyUpload, setBusyUpload] = useState(false);

  const folderPhotos = useMemo(() => getDiscoveredFolderPhotos(), []);
  const momentCategories = useMemo(
    () => c.categories.filter((cat) => cat.id !== 'gallery'),
    [c.categories]
  );

  // Merge user-uploaded / Drive photos + discovered folder photos + included real photo (no fake SVG cards or forced names)
  const allMemories = useMemo<Array<MemoryPhoto & { isCustomUpload?: boolean }>>(() => {
    const bucketSource = momentCategories.length > 0 ? momentCategories : c.categories;

    const uploadedCards: Array<MemoryPhoto & { isCustomUpload?: boolean }> = uploadedPhotos.map(
      (p, idx) => ({
        id: p.id,
        categoryId: bucketSource[idx % bucketSource.length]?.id || 'happy-moments',
        caption: '',
        date: '',
        note: '',
        motif: 'bloom',
        palette: ['#E9B9B7', '#C39A56'],
        customSrc: p.src,
        isCustomUpload: p.id.startsWith('gallery-photo::'),
      })
    );

    const extraFolderCards: Array<MemoryPhoto & { isCustomUpload?: boolean }> = folderPhotos
      .filter(
        (fp) => !c.photos.some((base) => base.customSrc && base.customSrc === fp.src)
      )
      .map((fp, idx) => ({
        id: fp.id,
        categoryId: bucketSource[idx % bucketSource.length]?.id || 'happy-moments',
        caption: '',
        date: '',
        note: '',
        motif: 'bloom',
        palette: ['#E9B9B7', '#C39A56'],
        customSrc: fp.src,
        focal: fp.focal,
      }));

    return [...uploadedCards, ...c.photos, ...extraFolderCards];
  }, [uploadedPhotos, folderPhotos, momentCategories, c.categories, c.photos]);

  const categoryPhotos = useMemo(() => {
    if (activeCategoryId === 'gallery') {
      return allMemories;
    }
    const filtered = allMemories.filter((p) => p.categoryId === activeCategoryId);
    return filtered.length > 0 ? filtered : allMemories;
  }, [allMemories, activeCategoryId]);

  const orderedCards = useMemo(
    () => getOrderedPolaroids(categoryPhotos, focalIndex),
    [categoryPhotos, focalIndex]
  );

  // Lightbox items include every real photograph across the gallery
  const lightboxItems = useMemo<GalleryPhotoItem[]>(() => {
    const withRealSrc = allMemories.filter((m) => Boolean(m.customSrc));
    if (withRealSrc.length > 0) {
      return withRealSrc.map((m, idx) => ({
        id: m.id,
        src: m.customSrc!,
        alt: m.caption || `Memory photograph ${idx + 1}`,
        caption: m.caption || undefined,
        note: m.note || undefined,
      }));
    }
    return [
      {
        id: 'fallback-kavi',
        src: storyConfig.sceneAssets.ch01PortraitFallback,
        alt: 'Kavi Sri photograph',
      },
    ];
  }, [allMemories]);

  const handleOpenMemory = (photo: MemoryPhoto) => {
    if (!reduced) playShutterClick();
    const realIdx = lightboxItems.findIndex((item) => item.id === photo.id);
    if (realIdx >= 0) {
      setLightboxIndex(realIdx);
      return;
    }
    setLightboxIndex(0);
  };

  const handleBulkSelect = async (files: FileList | null) => {
    if (!files || files.length === 0 || !onUploadMultiplePhotos) return;
    setBusyUpload(true);
    try {
      await onUploadMultiplePhotos(files);
      setFocalIndex(0);
      playSparkleChime(1.1);
    } finally {
      setBusyUpload(false);
    }
  };

  const focalCard = orderedCards[0]?.item;
  const secondaryCards = orderedCards.slice(1, 3);
  const hasMultiplePhotos = categoryPhotos.length > 1;
  const activeCatMeta = c.categories.find((cat) => cat.id === activeCategoryId);

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#FAF2E6] via-[#F4E6CE] to-[#EBD6B4] text-[#3D1120] flex flex-col justify-between">
      {/* Warm Sunlit Parchment Radial Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_25%,rgba(255,250,238,0.88)_0%,rgba(244,230,206,0.35)_60%,transparent_100%)]"
      />
      <BotanicalCorner className="absolute -bottom-6 -right-6 z-10 w-52 opacity-50 rotate-180" />

      {/* Main Centered Scrapbook Stage */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-center px-6 sm:px-12 pt-24 pb-8">
        {/* Top Title Strip */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#C39A56]/35 pb-5">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#3D1120]">
              {c.title}{' '}
              <span className="font-hand text-3xl sm:text-4xl font-normal text-[#8F1D2C] ml-1">
                {c.subtitle}
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (!reduced) playShutterClick();
                setLightboxIndex(0);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#C39A56]/60 bg-[#FFF9EF] px-4 py-2 font-ui text-[11px] uppercase tracking-[0.16em] text-[#5A1E30] hover:border-[#8F1D2C] transition cursor-pointer"
            >
              <Expand className="h-3.5 w-3.5 text-[#8F1D2C]" />
              <span>View Gallery ({lightboxItems.length})</span>
            </button>

            {onUploadMultiplePhotos && (
              <label className="inline-flex items-center gap-2 rounded-full border border-[#3D1120]/30 bg-[#3D1120] px-4 py-2 font-ui text-[11px] uppercase tracking-[0.16em] text-[#FFF4E9] hover:bg-[#5B1422] transition cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-[#F7C86E]" />
                <span>{busyUpload ? 'Uploading…' : 'Upload Photos'}</span>
                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp,image/*"
                  className="sr-only"
                  onChange={(e) => handleBulkSelect(e.target.files)}
                />
              </label>
            )}
          </div>
        </div>

        {/* Two-Column Scrapbook Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Category Menu & Story Context */}
          <div className="lg:col-span-4 space-y-5">
            <CategoryMenu
              categories={c.categories}
              activeId={activeCategoryId}
              onSelect={(id) => {
                setActiveCategoryId(id);
                setFocalIndex(0);
                if (!reduced) playShutterClick();
              }}
            />

            <div className="px-1 space-y-2">
              <p className="font-hand text-2xl text-[#8F1D2C]">{activeCatMeta?.subtitle}</p>
              <p className="font-body text-sm leading-[1.75] text-[#4D2430]/85">
                {c.description}
              </p>
            </div>
          </div>

          {/* Right: Warm Parchment Polaroid Gallery Showcase */}
          <div className="lg:col-span-8">
            <div className={`grid grid-cols-1 gap-6 items-center ${hasMultiplePhotos ? 'md:grid-cols-12' : 'justify-items-center'}`}>
              {focalCard && (
                <div
                  data-transition="polaroid-drop"
                  data-scrapbook-tilt="-3"
                  className={`relative ${hasMultiplePhotos ? 'md:col-span-7' : 'w-full max-w-[440px]'}`}
                >
                  <motion.div
                    key={focalCard.id}
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    <PolaroidCard
                      photo={focalCard}
                      isFocal
                      rotate={hasMultiplePhotos ? '-5deg' : '-2deg'}
                      onClick={() => handleOpenMemory(focalCard)}
                      className="w-full"
                    />
                    {focalCard.isCustomUpload && onRemoveUploadedPhoto && (
                      <button
                        type="button"
                        onClick={() => onRemoveUploadedPhoto(focalCard.id)}
                        aria-label="Remove uploaded photo"
                        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#3D1120]/85 text-[#FFF4E9] hover:bg-[#8F1D2C] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </motion.div>
                </div>
              )}

              {hasMultiplePhotos && (
              <div className="md:col-span-5 flex flex-col gap-5">
                {secondaryCards.map(({ item }, i) => {
                  const tilt = i === 0 ? 2 : 6;
                  return (
                    <div
                      key={item.id}
                      data-transition="polaroid-drop"
                      data-scrapbook-tilt={String(tilt)}
                    >
                      <PolaroidCard
                        photo={item}
                        rotate={`${tilt}deg`}
                        onClick={() => {
                          const idx = categoryPhotos.findIndex((p) => p.id === item.id);
                          if (idx >= 0) setFocalIndex(idx);
                          if (!reduced) playShutterClick();
                        }}
                        className="w-full"
                      />
                    </div>
                  );
                })}

                {categoryPhotos.length > 1 && (
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setFocalIndex((prev) => cycleIndex(prev, -1, categoryPhotos.length));
                        if (!reduced) playShutterClick();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C39A56]/55 bg-[#FFF9EF] px-4 py-1.5 font-ui text-[11px] uppercase tracking-[0.14em] text-[#5A1E30] hover:border-[#8F1D2C] cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Prev</span>
                    </button>
                    <span className="font-ui text-[11px] uppercase tracking-[0.18em] text-[#8A6B54] tabular-nums">
                      {focalIndex + 1} / {categoryPhotos.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setFocalIndex((prev) => cycleIndex(prev, 1, categoryPhotos.length));
                        if (!reduced) playShutterClick();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C39A56]/55 bg-[#FFF9EF] px-4 py-1.5 font-ui text-[11px] uppercase tracking-[0.14em] text-[#5A1E30] hover:border-[#8F1D2C] cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-4 px-6 sm:px-12 pb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 font-ui text-xs uppercase tracking-[0.16em] text-[#5A1E30] hover:text-[#3D1120] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>The Letter</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="group inline-flex items-center gap-3 rounded-full bg-[#3D1120] px-7 py-3 font-body text-sm text-[#FFF4E9] shadow-xl hover:bg-[#5B1422] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C39A56]"
        >
          <span>Continue to Moving Memories</span>
          <ArrowRight className="h-4 w-4 text-[#F7C86E] transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      <PhotoLightbox
        photos={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(idx) => setLightboxIndex(idx)}
      />
    </section>
  );
}
