import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cycleIndex } from '../../utils/storyLogic';

export interface GalleryPhotoItem {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  note?: string;
}

interface PhotoLightboxProps {
  photos: GalleryPhotoItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (idx: number) => void;
}

export function PhotoLightbox({
  photos,
  activeIndex,
  onClose,
  onChangeIndex,
}: PhotoLightboxProps) {
  const touchStartX = useRef<number | null>(null);
  const pushedHistoryRef = useRef(false);
  const photo = activeIndex !== null ? photos[activeIndex] : null;
  const isOpen = Boolean(photo && activeIndex !== null);

  const handleClose = useCallback(() => {
    onClose();
    if (pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      if (window.history.state?.photoLightbox) {
        window.history.back();
      }
    }
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    if (!pushedHistoryRef.current) {
      window.history.pushState({ photoLightbox: true }, '');
      pushedHistoryRef.current = true;
    }

    const onPopState = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        onClose();
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowLeft') onChangeIndex(cycleIndex(activeIndex, -1, photos.length));
      if (e.key === 'ArrowRight') onChangeIndex(cycleIndex(activeIndex, 1, photos.length));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, photos.length, handleClose, onChangeIndex]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {photo && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const diff = e.changedTouches[0].clientX - touchStartX.current;
            if (diff > 50) onChangeIndex(cycleIndex(activeIndex, -1, photos.length));
            if (diff < -50) onChangeIndex(cycleIndex(activeIndex, 1, photos.length));
            touchStartX.current = null;
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`Photograph ${activeIndex + 1} of ${photos.length}`}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-between bg-[#0E0814]/95 backdrop-blur-md p-4 sm:p-7"
        >
          {/* Always-Visible Top Bar Above Everything */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-5xl items-center justify-between gap-3 pt-1"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Back"
              className="inline-flex items-center gap-2 rounded-full border border-[#D9B56D]/65 bg-[#FFF7EC] px-4 py-2 font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#3D1120] shadow-xl hover:bg-[#F7C86E] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C86E]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>

            <span className="font-ui text-xs uppercase tracking-[0.2em] text-[#F4DFC0]/80 tabular-nums">
              {photos.length > 1 ? `${activeIndex + 1} / ${photos.length}` : 'Photo View'}
            </span>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close photo lightbox"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B56D]/55 bg-[#2A1734] px-4 py-2 font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#FFF4E9] shadow-xl hover:border-[#F7C86E] hover:text-[#F7C86E] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C86E]"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>

          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto flex max-h-[76vh] w-full max-w-4xl flex-col items-center justify-center"
          >
            <div className="relative flex max-h-[68vh] w-full items-center justify-center overflow-hidden rounded-sm bg-[#160F1C] border border-[#D9B56D]/40 p-2 sm:p-3 shadow-2xl">
              <img
                src={photo.src}
                alt={photo.alt}
                referrerPolicy="no-referrer"
                className="max-h-[64vh] w-auto max-w-full object-contain"
              />
            </div>

            {(photo.caption || photo.note) && (
              <div className="mt-3 text-center max-w-xl px-3">
                {photo.caption && (
                  <p className="font-hand text-2xl sm:text-3xl text-[#FFF4E9]">{photo.caption}</p>
                )}
                {photo.note && (
                  <p className="mt-0.5 font-body text-xs sm:text-sm text-[#FFF4E9]/75">{photo.note}</p>
                )}
              </div>
            )}
          </motion.div>

          {/* Bottom Controls */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 px-4 pb-1 text-[#FFF4E9]"
          >
            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => onChangeIndex(cycleIndex(activeIndex, -1, photos.length))}
                aria-label="Previous photograph"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF4E9]/25 px-4 py-2 font-ui text-xs uppercase tracking-[0.14em] text-[#FFF4E9]/90 hover:border-[#F7C86E] hover:text-[#F7C86E] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-2 rounded-full border border-[#D9B56D]/65 bg-[#2A1734] px-5 py-2 font-ui text-xs uppercase tracking-[0.14em] text-[#F7C86E] hover:bg-[#3A2148] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Gallery</span>
            </button>

            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => onChangeIndex(cycleIndex(activeIndex, 1, photos.length))}
                aria-label="Next photograph"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF4E9]/25 px-4 py-2 font-ui text-xs uppercase tracking-[0.14em] text-[#FFF4E9]/90 hover:border-[#F7C86E] hover:text-[#F7C86E] cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
