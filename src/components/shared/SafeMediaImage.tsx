import { useEffect, useMemo, useRef, useState } from 'react';
import type { MemoryPhoto } from '../../config/storyConfig';
import { PHOTO_FACE_FRAMING } from '../../data/photoFaceFraming';
import {
  computeFaceCropFromBoxes,
  computeFaceCropLayout,
  type DetectedFaceBox,
  type FaceFocalSpec,
} from '../../utils/faceFraming';

interface SafeMediaImageProps {
  src?: string;
  alt: string;
  motif?: MemoryPhoto['motif'];
  palette?: [string, string];
  className?: string;
  label?: string;
  focal?: FaceFocalSpec;
  faceAware?: boolean;
}

interface BrowserFaceDetector {
  detect(image: HTMLImageElement): Promise<Array<{ boundingBox: DetectedFaceBox }>>;
}

type WindowWithFaceDetector = Window & {
  FaceDetector?: new (opts?: { fastMode?: boolean; maxDetectedFaces?: number }) => BrowserFaceDetector;
};

function lookupFramingBySrc(src?: string): FaceFocalSpec | undefined {
  if (!src || src.startsWith('data:') || src.startsWith('blob:')) return undefined;
  const clean = src.split('?')[0].split('#')[0];
  const base = clean.split('/').pop();
  if (!base) return undefined;
  if (PHOTO_FACE_FRAMING[base]) return PHOTO_FACE_FRAMING[base];
  // Match hashed Vite build asset filenames (e.g. IMG-20251220-WA0017-Bx8k1a.jpg)
  const dotIdx = base.lastIndexOf('.');
  if (dotIdx > 0) {
    const ext = base.slice(dotIdx);
    const stem = base.slice(0, dotIdx);
    const unhashed = stem.replace(/-[A-Za-z0-9_-]{6,12}$/, '') + ext;
    if (PHOTO_FACE_FRAMING[unhashed]) return PHOTO_FACE_FRAMING[unhashed];
  }
  return undefined;
}

export function MotifArtwork({ motif }: { motif: MemoryPhoto['motif'] }) {
  switch (motif) {
    case 'coffee':
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="coffeeWarm" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5D7C6" />
              <stop offset="60%" stopColor="#D69D82" />
              <stop offset="100%" stopColor="#6D343E" />
            </linearGradient>
          </defs>
          <rect width="220" height="180" fill="url(#coffeeWarm)" />
          <circle cx="48" cy="40" r="34" fill="#FFF2D6" opacity="0.45" />
          <rect x="0" y="128" width="220" height="52" fill="#5A2A27" opacity="0.55" />
          <ellipse cx="110" cy="144" rx="74" ry="12" fill="#3B1020" opacity="0.25" />
          <path d="M64 92 h36 v30 a15 15 0 0 1 -15 15 h-6 a15 15 0 0 1 -15 -15 Z" fill="#FAF2E4" stroke="#5A2825" strokeWidth="2.5" />
          <path d="M100 98 c10 0 10 18 0 18" fill="none" stroke="#5A2825" strokeWidth="2.5" />
          <path d="M120 88 h36 v32 a15 15 0 0 1 -15 15 h-6 a15 15 0 0 1 -15 -15 Z" fill="#F2DFC6" stroke="#5A2825" strokeWidth="2.5" />
          <path d="M156 94 c10 0 10 18 0 18" fill="none" stroke="#5A2825" strokeWidth="2.5" />
          <path d="M78 72 c-4 -10 6 -15 2 -25 M138 68 c-4 -10 6 -15 2 -25" stroke="#FAF2E4" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.7" />
          <path d="M110 56 c-6 -9 -18 -5 -15 6 c3 9 15 16 15 16 s12 -7 15 -16 c3 -11 -9 -15 -15 -6 z" fill="#9E2434" opacity="0.88" />
        </svg>
      );
    case 'picnic':
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="220" height="180" fill="#B5C9A3" />
          <rect width="220" height="94" fill="#F4DFC0" opacity="0.85" />
          <circle cx="164" cy="44" r="24" fill="#F7C86E" opacity="0.85" />
          <path d="M0 90 Q110 72 220 92 L220 180 L0 180 Z" fill="#819866" />
          <path d="M34 114 L186 114 L204 166 L16 166 Z" fill="#FAF2E4" stroke="#A63A46" strokeWidth="2" />
          <path d="M62 114 L50 166 M110 114 L110 166 M158 114 L170 166" stroke="#E9B4B8" strokeWidth="4" />
          <circle cx="88" cy="138" r="11" fill="#E5989B" />
          <circle cx="132" cy="134" r="9" fill="#F7C86E" />
        </svg>
      );
    case 'walk':
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="220" height="180" fill="#F3D6B3" />
          <circle cx="152" cy="52" r="32" fill="#FFF0C4" opacity="0.85" />
          <path d="M0 118 Q110 92 220 114 L220 180 L0 180 Z" fill="#9E795E" opacity="0.55" />
          <path d="M88 180 L108 110 L122 110 L152 180 Z" fill="#FAF2E4" opacity="0.5" />
          <circle cx="96" cy="96" r="8" fill="#4A1A28" />
          <path d="M88 106 L104 106 L108 148 L84 148 Z" fill="#4A1A28" />
          <circle cx="120" cy="98" r="7.5" fill="#632638" />
          <path d="M112 108 L128 108 L131 148 L109 148 Z" fill="#632638" />
          <path d="M24 140 C30 92, 60 80, 68 140" fill="#5D7449" opacity="0.6" />
        </svg>
      );
    case 'roadtrip':
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="roadSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5A47D" />
              <stop offset="65%" stopColor="#F7D08A" />
              <stop offset="100%" stopColor="#6D3B3F" />
            </linearGradient>
          </defs>
          <rect width="220" height="180" fill="url(#roadSky)" />
          <circle cx="165" cy="58" r="24" fill="#FFF2C2" opacity="0.9" />
          <path d="M0 118 L220 108 L220 180 L0 180 Z" fill="#4D262D" />
          <path d="M18 148 Q110 128 205 144" stroke="#F7C86E" strokeWidth="2.5" strokeDasharray="8 6" fill="none" />
          <rect x="46" y="102" width="96" height="32" rx="10" fill="#FAF2E4" stroke="#4A1221" strokeWidth="2.5" />
          <path d="M64 102 L78 78 L116 78 L130 102 Z" fill="#E9B4B8" stroke="#4A1221" strokeWidth="2.5" />
          <circle cx="72" cy="134" r="10" fill="#2A0B14" />
          <circle cx="118" cy="134" r="10" fill="#2A0B14" />
        </svg>
      );
    case 'tickets':
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="220" height="180" fill="#5D2446" />
          <circle cx="60" cy="40" r="46" fill="#F7C86E" opacity="0.28" />
          <circle cx="170" cy="140" r="40" fill="#E9B4B8" opacity="0.25" />
          <g transform="rotate(-12 110 90)">
            <rect x="34" y="54" width="152" height="68" rx="6" fill="#FAF2E4" stroke="#C39A56" strokeWidth="2.5" />
            <line x1="76" y1="54" x2="76" y2="122" stroke="#8F1D2C" strokeDasharray="4 4" strokeWidth="2" />
            <text x="130" y="94" textAnchor="middle" fill="#4A1221" fontSize="16" fontWeight="600" fontFamily="Cormorant Garamond, serif">
              ADMIT TWO ♡
            </text>
          </g>
        </svg>
      );
    case 'rain':
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="220" height="180" fill="#6F869B" />
          <rect y="128" width="220" height="52" fill="#485B6D" />
          <path d="M48 92 C48 48, 172 48, 172 92 Z" fill="#9E2434" />
          <path d="M110 92 L110 146 C110 155, 122 155, 122 146" stroke="#FAF2E4" strokeWidth="3" fill="none" strokeLinecap="round" />
          <g stroke="#FAF2E4" strokeWidth="2" strokeLinecap="round" opacity="0.65">
            <line x1="40" y1="24" x2="32" y2="44" />
            <line x1="88" y1="18" x2="80" y2="38" />
            <line x1="142" y1="22" x2="134" y2="42" />
            <line x1="184" y1="34" x2="176" y2="54" />
          </g>
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="220" height="180" fill="#2A1228" />
          <circle cx="110" cy="86" r="56" fill="#F7C86E" opacity="0.32" />
          <circle cx="110" cy="86" r="30" fill="#FFE6A3" opacity="0.38" />
          <rect x="84" y="54" width="52" height="70" rx="6" fill="#FAF2E4" stroke="#C39A56" strokeWidth="2.5" />
          <ellipse cx="110" cy="90" rx="11" ry="18" fill="#F7C86E" />
          <path d="M92 54 L110 34 L128 54" fill="none" stroke="#C39A56" strokeWidth="2.5" />
          <circle cx="44" cy="40" r="3" fill="#F7C86E" />
          <circle cx="176" cy="48" r="2.5" fill="#FAF2E4" />
          <circle cx="158" cy="28" r="2" fill="#F7C86E" />
        </svg>
      );
    case 'sunset':
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="sunSetSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E67B67" />
              <stop offset="55%" stopColor="#F6BF7F" />
              <stop offset="100%" stopColor="#4A1A2C" />
            </linearGradient>
          </defs>
          <rect width="220" height="180" fill="url(#sunSetSky)" />
          <circle cx="110" cy="94" r="34" fill="#FFF2BA" opacity="0.92" />
          <path d="M0 112 L220 112 L220 180 L0 180 Z" fill="#3D1426" opacity="0.72" />
          <path d="M34 128 Q110 120 186 128 M56 142 Q110 136 164 142" stroke="#F7C86E" strokeWidth="2" opacity="0.6" fill="none" />
          <circle cx="88" cy="110" r="7.5" fill="#1E0710" />
          <path d="M76 120 Q88 115 98 124 L98 152 L72 152 Z" fill="#1E0710" />
          <circle cx="132" cy="110" r="7.5" fill="#1E0710" />
          <path d="M122 124 Q132 115 144 120 L148 152 L122 152 Z" fill="#1E0710" />
          <path
            d="M90 122 L97 95 C100 84, 107 86, 110 94 C113 86, 120 84, 123 95 L130 122"
            stroke="#1E0710"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'keepsake':
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="220" height="180" fill="#EAD6B7" />
          <circle cx="160" cy="40" r="44" fill="#FFF2D6" opacity="0.55" />
          <rect x="44" y="50" width="132" height="86" rx="5" fill="#FAF2E4" stroke="#C39A56" strokeWidth="2.5" />
          <path d="M44 50 L110 98 L176 50" fill="none" stroke="#C39A56" strokeWidth="2.2" />
          <circle cx="110" cy="98" r="15" fill="#8F1D2C" />
          <text x="110" y="104" textAnchor="middle" fill="#FAF2E4" fontSize="15">
            ♡
          </text>
        </svg>
      );
    case 'bloom':
    default:
      return (
        <svg viewBox="0 0 220 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="220" height="180" fill="#E8C6C8" />
          <circle cx="70" cy="40" r="50" fill="#FFF4DE" opacity="0.45" />
          <g stroke="#5F7249" strokeWidth="3" fill="none">
            <path d="M110 165 C106 124, 110 100, 110 82" />
            <path d="M84 165 C84 134, 88 118, 92 98" />
            <path d="M136 165 C136 134, 132 118, 128 98" />
          </g>
          <circle cx="88" cy="84" r="22" fill="#E79BA5" />
          <circle cx="88" cy="84" r="11" fill="#B55767" />
          <circle cx="132" cy="86" r="21" fill="#F0B1B8" />
          <circle cx="132" cy="86" r="10" fill="#C46877" />
          <circle cx="110" cy="68" r="24" fill="#F5C3C7" />
          <circle cx="110" cy="68" r="13" fill="#D47483" />
          <circle cx="110" cy="68" r="5.5" fill="#9E3F4F" />
        </svg>
      );
  }
}

export function SafeMediaImage({
  src,
  alt,
  motif = 'bloom',
  palette = ['#E9B9B7', '#C39A56'],
  className = '',
  label = '',
  focal,
  faceAware = true,
}: SafeMediaImageProps) {
  const [failed, setFailed] = useState(false);
  const [detectedFocal, setDetectedFocal] = useState<FaceFocalSpec | undefined>(undefined);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    setDetectedFocal(undefined);
  }, [src]);

  const resolvedFocal = useMemo(
    () => (faceAware ? focal || lookupFramingBySrc(src) || detectedFocal : undefined),
    [faceAware, focal, src, detectedFocal]
  );

  const cropLayout = useMemo(
    () => (resolvedFocal ? computeFaceCropLayout(resolvedFocal) : null),
    [resolvedFocal]
  );

  const handleImageLoad = async () => {
    if (!faceAware || focal || lookupFramingBySrc(src)) return;
    const img = imgRef.current;
    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    const Detector = (window as WindowWithFaceDetector).FaceDetector;
    if (Detector) {
      try {
        const detector = new Detector({ fastMode: false, maxDetectedFaces: 8 });
        const faces = await detector.detect(img);
        if (faces && faces.length > 0) {
          setDetectedFocal(
            computeFaceCropFromBoxes(
              faces.map((f) => f.boundingBox),
              img.naturalWidth,
              img.naturalHeight
            )
          );
          return;
        }
      } catch {
        // Fallback smoothly to upper-portrait heuristic below
      }
    }

    // Portrait heuristic fallback for dynamic uploads without browser FaceDetector
    if (img.naturalHeight > img.naturalWidth) {
      setDetectedFocal({
        cx: 0.5,
        cy: 0.22,
        zoom: 1.25,
        aspectRatio: img.naturalWidth / img.naturalHeight,
      });
    }
  };

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden select-none ${className}`}
        style={{
          background: `radial-gradient(circle at 28% 22%, ${palette[0]} 0%, ${palette[1]} 92%)`,
        }}
      >
        <MotifArtwork motif={motif} />
        {label && (
          <span className="absolute bottom-2 right-2 rounded-sm bg-[#2A0B14]/65 px-2 py-0.5 font-hand text-xs sm:text-sm text-[#FAF3E8] shadow">
            {label}
          </span>
        )}
      </div>
    );
  }

  if (cropLayout) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onLoad={handleImageLoad}
          onError={() => setFailed(true)}
          style={{
            width: `${cropLayout.widthPct}%`,
            height: `${cropLayout.heightPct}%`,
            left: `${cropLayout.leftPct}%`,
            top: `${cropLayout.topPct}%`,
          }}
          className="absolute max-w-none object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onLoad={handleImageLoad}
      onError={() => setFailed(true)}
      className={`object-cover object-[50%_22%] ${className}`}
      loading="lazy"
    />
  );
}
