export function BotanicalCorner({
  className = '',
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 240 200"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${flip ? 'scale-x-[-1]' : ''} ${className}`}
    >
      {/* Sage Greenery Stems & Leaves */}
      <g stroke="#5F7249" strokeWidth="1.8" strokeLinecap="round" opacity="0.82">
        <path d="M8 14 C46 42, 74 86, 112 138" />
        <path d="M22 48 C56 46, 94 52, 134 64" />
        <path d="M16 96 C44 102, 68 118, 88 144" />
      </g>

      <g opacity="0.82">
        <ellipse cx="76" cy="40" rx="18" ry="8" transform="rotate(-22 76 40)" fill="#7B8E60" />
        <ellipse cx="104" cy="60" rx="16" ry="7" transform="rotate(14 104 60)" fill="#6B7F52" />
        <ellipse cx="44" cy="96" rx="17" ry="8" transform="rotate(36 44 96)" fill="#7B8E60" />
        <ellipse cx="74" cy="126" rx="15" ry="7" transform="rotate(-14 74 126)" fill="#5F7249" />
        <ellipse cx="20" cy="68" rx="13" ry="6" transform="rotate(64 20 68)" fill="#8B9D70" />
      </g>

      {/* Main Painted Blush Rose Cluster */}
      <g transform="translate(46, 48)">
        <circle cx="0" cy="0" r="24" fill="#E5A2A9" />
        <path d="M-18 -6 C-10 -22, 12 -22, 18 -4 C22 12, 8 22, -8 18 C-20 14, -22 4, -18 -6 Z" fill="#F2BDC2" />
        <path d="M-12 -2 C-6 -14, 10 -14, 13 -1 C15 9, 4 15, -6 11 C-14 8, -14 2, -12 -2 Z" fill="#D47E8B" />
        <path d="M-6 0 C-3 -7, 6 -7, 7 0 C7 6, -3 8, -6 0 Z" fill="#A94F60" />
      </g>

      {/* Secondary Soft Rose Bud */}
      <g transform="translate(86, 86)">
        <circle cx="0" cy="0" r="15" fill="#EAC1C3" />
        <path d="M-10 -2 C-5 -12, 8 -12, 11 0 C12 8, 2 12, -6 9 Z" fill="#D98B96" />
        <circle cx="1" cy="0" r="4" fill="#B55D6D" />
      </g>

      {/* Delicate Ivory Baby's Breath Sprigs */}
      <g fill="#FFFDF8" stroke="#E9D6B5" strokeWidth="0.8" opacity="0.92">
        <circle cx="116" cy="40" r="4" />
        <circle cx="128" cy="48" r="3.5" />
        <circle cx="120" cy="58" r="3" />
        <circle cx="102" cy="110" r="4" />
        <circle cx="112" cy="122" r="3.5" />
        <circle cx="34" cy="126" r="4" />
        <circle cx="24" cy="138" r="3" />
      </g>
    </svg>
  );
}

export function BotanicalTwig({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 18" fill="none" aria-hidden="true" className={`inline-block ${className}`}>
      <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M2 9 C18 9, 38 9, 60 9" />
        <path d="M18 9 C22 4, 28 3, 30 7 C26 10, 21 10, 18 9 Z" />
        <path d="M36 9 C40 14, 46 15, 48 11 C44 8, 39 8, 36 9 Z" />
        <circle cx="60" cy="9" r="1.5" fill="currentColor" />
      </g>
    </svg>
  );
}

export function WatercolorHydrangeaCorner({
  className = '',
  variant = 'bottom-left',
}: {
  className?: string;
  variant?: 'top-left' | 'bottom-left';
}) {
  const isTop = variant === 'top-left';
  return (
    <svg
      viewBox="0 0 320 280"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${isTop ? '-scale-y-100' : ''} ${className}`}
    >
      <defs>
        <radialGradient id={`hydWash-${variant}`} cx="32%" cy="68%" r="65%">
          <stop offset="0%" stopColor="#90B4EA" stopOpacity="0.48" />
          <stop offset="60%" stopColor="#D7C7B2" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#F5E9D6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`leafGrad-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#859A69" />
          <stop offset="100%" stopColor="#586C42" />
        </linearGradient>
        <linearGradient id={`goldLeaf-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6C77E" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#B88E46" stopOpacity="0.65" />
        </linearGradient>
      </defs>

      {/* Soft Watercolor Mist Underlay */}
      <circle cx="96" cy="198" r="115" fill={`url(#hydWash-${variant})`} />

      {/* Organic Botanical Stems & Sage/Gold Leaves */}
      <g stroke="#5F7147" strokeWidth="2" strokeLinecap="round" opacity="0.85">
        <path d="M12 268 C52 224, 96 190, 166 154" />
        <path d="M26 268 C40 202, 56 142, 82 88" />
        <path d="M10 218 C64 226, 134 240, 212 256" />
      </g>

      <g opacity="0.9">
        <path d="M148 166 C174 146, 206 148, 218 164 C194 176, 166 178, 148 166 Z" fill={`url(#leafGrad-${variant})`} />
        <path d="M84 128 C70 96, 80 68, 98 62 C104 86, 98 114, 84 128 Z" fill={`url(#leafGrad-${variant})`} />
        <path d="M156 238 C184 224, 218 232, 232 250 C206 258, 174 254, 156 238 Z" fill={`url(#leafGrad-${variant})`} />
        <path d="M116 148 C132 122, 164 114, 178 128 C162 146, 136 154, 116 148 Z" fill={`url(#goldLeaf-${variant})`} />
        <path d="M38 148 C16 122, 18 92, 34 80 C48 100, 50 128, 38 148 Z" fill={`url(#leafGrad-${variant})`} />
      </g>

      {/* Painted Blue Hydrangea Blossom Cluster */}
      {[
        { cx: 56, cy: 190, s: 1.05, c1: '#6D95DC', c2: '#9BBDF0' },
        { cx: 88, cy: 172, s: 0.96, c1: '#537CC9', c2: '#89AFEA' },
        { cx: 42, cy: 158, s: 0.88, c1: '#7BA1E2', c2: '#B8D2F7' },
        { cx: 74, cy: 214, s: 0.94, c1: '#486FBC', c2: '#7CA3E4' },
        { cx: 108, cy: 196, s: 0.86, c1: '#759BE0', c2: '#AFC9F3' },
        { cx: 34, cy: 222, s: 0.9, c1: '#5E86D1', c2: '#95B9ED' },
      ].map((floret, i) => (
        <g
          key={i}
          transform={`translate(${floret.cx}, ${floret.cy}) scale(${floret.s}) rotate(${i * 19})`}
        >
          <ellipse cx="0" cy="-10" rx="8" ry="10" fill={floret.c1} opacity="0.92" />
          <ellipse cx="10" cy="0" rx="10" ry="8" fill={floret.c2} opacity="0.92" />
          <ellipse cx="0" cy="10" rx="8" ry="10" fill={floret.c1} opacity="0.88" />
          <ellipse cx="-10" cy="0" rx="10" ry="8" fill={floret.c2} opacity="0.9" />
          <circle cx="0" cy="0" r="3" fill="#FFF7DE" />
        </g>
      ))}

      {/* Secondary Sky Hydrangea Tuck */}
      {[
        { cx: 66, cy: 122, s: 0.72, c1: '#7CA2E3', c2: '#B5D1F7' },
        { cx: 46, cy: 136, s: 0.68, c1: '#638BD5', c2: '#9EC1F1' },
      ].map((floret, i) => (
        <g key={`top-${i}`} transform={`translate(${floret.cx}, ${floret.cy}) scale(${floret.s}) rotate(${i * 25 + 10})`}>
          <ellipse cx="0" cy="-10" rx="8" ry="10" fill={floret.c1} opacity="0.9" />
          <ellipse cx="10" cy="0" rx="10" ry="8" fill={floret.c2} opacity="0.9" />
          <ellipse cx="0" cy="10" rx="8" ry="10" fill={floret.c1} opacity="0.86" />
          <ellipse cx="-10" cy="0" rx="10" ry="8" fill={floret.c2} opacity="0.88" />
          <circle cx="0" cy="0" r="2.8" fill="#FFF7DE" />
        </g>
      ))}

      {/* Ivory & Champagne Cream Garden Rose */}
      <g transform="translate(124, 232)">
        <circle cx="0" cy="0" r="26" fill="#F2E2CA" />
        <path d="M-20 -7 C-12 -24, 14 -24, 21 -6 C25 12, 9 24, -10 20 C-22 16, -24 4, -20 -7 Z" fill="#FFF7EB" />
        <path d="M-13 -3 C-7 -16, 11 -16, 15 -2 C17 10, 4 17, -7 13 C-16 10, -16 2, -13 -3 Z" fill="#E6C9A2" />
        <path d="M-6 0 C-3 -8, 7 -8, 8 0 C8 7, -3 9, -6 0 Z" fill="#CFA16A" />
      </g>

      {/* Soft Cream Rose Bud */}
      <g transform="translate(166, 206)">
        <circle cx="0" cy="0" r="15" fill="#EFE0C6" />
        <path d="M-11 -2 C-5 -13, 9 -12, 12 0 C13 9, 2 13, -7 10 Z" fill="#FFF8EE" />
        <circle cx="1" cy="0" r="4.5" fill="#D5AD78" />
      </g>

      {/* Baby's Breath Sprigs */}
      <g fill="#FFFDF7" stroke="#E7D4B1" strokeWidth="0.9" opacity="0.94">
        <circle cx="138" cy="176" r="4.2" />
        <circle cx="152" cy="184" r="3.4" />
        <circle cx="192" cy="222" r="3.8" />
        <circle cx="204" cy="232" r="3" />
        <circle cx="96" cy="96" r="3.8" />
        <circle cx="108" cy="108" r="3" />
      </g>
    </svg>
  );
}
