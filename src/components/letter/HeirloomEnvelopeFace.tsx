import { useState } from 'react';
import type React from 'react';
import { storyConfig } from '../../config/storyConfig';

interface HeirloomEnvelopeFaceProps {
  opened: boolean;
  envelopeTag: string;
  flapRef: React.RefObject<HTMLDivElement | null>;
  sealRef: React.RefObject<HTMLDivElement | null>;
}

export function HeirloomEnvelopeFace({
  opened,
  envelopeTag,
  flapRef,
  sealRef,
}: HeirloomEnvelopeFaceProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative w-full">
      {/* Artisanal Handmade Cotton Deckle-Edge Envelope Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] border border-[#D4B891]/65 bg-gradient-to-br from-[#FAF3E6] via-[#EFE1CA] to-[#E2CBA8] shadow-[0_24px_56px_rgba(48,16,22,0.2)]">
        {!imgFailed && (
          <img
            src={storyConfig.sceneAssets.ch02LetterCover}
            alt="Handmade cotton rag letter envelope tied with natural linen twine and dried blush rosebuds"
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center scale-[1.06] transition-transform duration-500 group-hover:scale-[1.09]"
          />
        )}

        {/* Translucent Sunlit Vellum Flap Highlight Overlay (Animates 3D on Break) */}
        <div
          ref={flapRef}
          style={{ transformOrigin: 'top center' }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[56%] bg-gradient-to-b from-[#FFFDF9]/18 via-transparent to-transparent"
        />

        {/* Handwritten Calligraphic Addressing Safely Framed Inside Upper Cotton Flap */}
        <div className="pointer-events-none absolute top-[24%] sm:top-[23%] right-[19%] sm:right-[18%] z-20 rotate-[-2deg] text-right">
          <p className="font-hand text-[22px] sm:text-[31px] leading-none text-[#3D1120] drop-shadow-[0_1px_1px_rgba(255,250,240,0.9)] whitespace-nowrap">
            {envelopeTag}
          </p>
        </div>

        {/* Sculpted Crimson & Gold Wax Seal Centered at Pointed Flap Peak */}
        <div className="pointer-events-none absolute top-[62%] left-[52%] -translate-x-1/2 -translate-y-1/2 z-30">
          <div
            ref={sealRef}
            className="relative flex h-[72px] w-[72px] sm:h-[86px] sm:w-[86px] items-center justify-center transition-transform duration-300 group-hover:scale-105"
          >
            <svg viewBox="0 0 110 110" className="h-full w-full" aria-hidden="true">
              <defs>
                <radialGradient id="cottonWaxGrad" cx="35%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#E15462" />
                  <stop offset="40%" stopColor="#A61D2E" />
                  <stop offset="82%" stopColor="#730F1C" />
                  <stop offset="100%" stopColor="#4B0710" />
                </radialGradient>
                <radialGradient id="cottonWaxWell" cx="54%" cy="58%" r="65%">
                  <stop offset="0%" stopColor="#921727" />
                  <stop offset="100%" stopColor="#580913" />
                </radialGradient>
              </defs>

              <circle cx="57" cy="59" r="44" fill="#2A080C" opacity="0.28" />
              <path
                d="M55 8 C71 6, 84 14, 93 25 C102 36, 104 52, 98 67 C93 81, 83 94, 67 99 C52 103, 37 100, 25 92 C13 84, 7 69, 9 54 C11 38, 19 23, 32 14 C40 9, 47 9, 55 8 Z"
                fill="url(#cottonWaxGrad)"
              />
              <path
                d="M24 32 C30 20, 44 14, 59 15"
                fill="none"
                stroke="#FFB2BA"
                strokeOpacity="0.45"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle
                cx="55"
                cy="55"
                r="30"
                fill="url(#cottonWaxWell)"
                stroke="#D59E56"
                strokeOpacity="0.58"
                strokeWidth="1.6"
              />
              <circle
                cx="55"
                cy="55"
                r="24.5"
                fill="none"
                stroke="#520810"
                strokeOpacity="0.55"
                strokeWidth="1"
              />

              <g
                fill="none"
                stroke="#F7D5BE"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d="M55 68 C55 68, 41 59.5, 41 49.5 C41 44.5, 45 41, 49.5 41 C52.4 41, 54.2 42.6, 55 44.6 C55.8 42.6, 57.6 41, 60.5 41 C65 41, 69 44.5, 69 49.5 C69 59.5, 55 68, 55 68 Z"
                  fill="#F7D5BE"
                  fillOpacity="0.16"
                />
                <path d="M46 37 L50 32 L55 35 L60 32 L64 37" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Quiet Single-Line Unboxed Caption Resting Over Desk Surface */}
      <p className="mt-3 text-center font-ui text-[10px] uppercase tracking-[0.24em] text-[#7A5640] whitespace-nowrap">
        {opened ? 'Letter Unsealed' : 'Tap the wax seal to open'}
      </p>
    </div>
  );
}
