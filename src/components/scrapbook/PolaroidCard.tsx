import { motion } from 'motion/react';
import { Maximize2 } from 'lucide-react';
import type { MemoryPhoto } from '../../config/storyConfig';
import { SafeMediaImage } from '../shared/SafeMediaImage';

interface PolaroidCardProps {
  photo: MemoryPhoto;
  onClick: () => void;
  isFocal?: boolean;
  rotate?: string;
  className?: string;
}

export function PolaroidCard({
  photo,
  onClick,
  isFocal = false,
  rotate = '0deg',
  className = '',
}: PolaroidCardProps) {
  const accessibleLabel = photo.caption ? `Open photo: ${photo.caption}` : 'Open photo in full view';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ duration: 0.2 }}
      style={{ transform: `rotate(${rotate})` }}
      aria-label={accessibleLabel}
      className={`group relative flex flex-col bg-[#FBF2E0] p-2.5 sm:p-3 pb-3.5 shadow-[0_14px_32px_rgba(48,18,22,0.26)] border border-[#DFC9A4] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C39A56] ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 h-5 w-16 bg-[#D9B882]/75 border-x border-[#B38E56]/35 rotate-[-1deg] shadow-sm"
      />

      <div className="relative aspect-[4/4] w-full overflow-hidden bg-[#EADBC3]">
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
          <SafeMediaImage
            src={photo.customSrc}
            alt={photo.caption || 'Kavi Sri memory photograph'}
            motif={photo.motif}
            palette={photo.palette}
            label={photo.date}
            focal={photo.focal}
            className="h-full w-full"
          />
        </div>
      </div>

      {(photo.caption || isFocal) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 px-1 min-h-[22px]">
          {photo.caption ? (
            <span className="font-hand text-xl sm:text-2xl text-[#3B1020] leading-none truncate">
              {photo.caption}
            </span>
          ) : (
            <span className="font-ui text-[10px] uppercase tracking-[0.18em] text-[#8A6B54]/75">
              Photo
            </span>
          )}
          {isFocal && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap font-ui text-[10px] uppercase tracking-wider text-[#8E1F2B]">
              View <Maximize2 className="h-3 w-3" />
            </span>
          )}
        </div>
      )}
    </motion.button>
  );
}
