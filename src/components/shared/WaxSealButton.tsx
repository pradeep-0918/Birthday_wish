import React from 'react';
import { ArrowRight, Gift, Mail, Play } from 'lucide-react';

interface WaxSealButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'heirloom' | 'torn' | 'scalloped' | 'burgundy' | 'parchment' | 'framed';
  icon?: 'mail' | 'play' | 'gift' | 'leaf' | 'none';
  sealPosition?: 'left' | 'right';
  className?: string;
  disabled?: boolean;
  shimmer?: boolean;
}

export function WaxSealButton({
  children,
  onClick,
  variant = 'torn',
  icon = 'none',
  sealPosition = 'left',
  className = '',
  disabled = false,
  shimmer = false,
}: WaxSealButtonProps) {
  if (variant === 'heirloom') {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`group relative inline-flex items-center gap-3.5 whitespace-nowrap shrink-0 overflow-hidden rounded-full border border-[#D8B46C] bg-gradient-to-r from-[#4C1223] via-[#6B1A33] to-[#4A1021] px-7 py-3.5 font-display text-[17px] sm:text-[18px] font-semibold tracking-[0.03em] text-[#FFF4E4] shadow-[0_14px_34px_rgba(61,17,32,0.28),inset_0_1px_0_rgba(255,235,190,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F7C86E] hover:shadow-[0_18px_42px_rgba(143,29,44,0.36)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C39A56] disabled:opacity-60 cursor-pointer ${className}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3.5px] rounded-full border border-[#F3D38C]/40"
        />
        {shimmer && (
          <span
            aria-hidden="true"
            className="animate-gold-shimmer pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-transparent via-[#FFE8AD]/35 to-transparent"
          />
        )}
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="relative z-10 h-4 w-4 text-[#F7C86E] transition-transform duration-300 group-hover:rotate-45"
          fill="currentColor"
        >
          <path d="M10 1.5 L11.9 8.1 L18.5 10 L11.9 11.9 L10 18.5 L8.1 11.9 L1.5 10 L8.1 8.1 Z" />
        </svg>
        <span className="relative z-10">{children}</span>
        <ArrowRight className="relative z-10 h-4 w-4 text-[#F7C86E] transition-transform duration-300 group-hover:translate-x-1" />
      </button>
    );
  }

  if (variant === 'scalloped') {
    const IconComp = icon === 'mail' ? Mail : icon === 'play' ? Play : null;
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`group relative inline-flex items-center gap-3 whitespace-nowrap shrink-0 rounded-full border-2 border-[#C39A56]/75 bg-gradient-to-r from-[#4B1325] via-[#691933] to-[#461122] px-7 py-3.5 font-body text-sm sm:text-base font-medium tracking-wide text-[#FAF2E4] shadow-[0_0_26px_rgba(247,200,110,0.28),0_12px_28px_rgba(24,6,14,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F7C86E] hover:shadow-[0_0_34px_rgba(247,200,110,0.48)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C86E] disabled:opacity-60 cursor-pointer ${className}`}
      >
        {/* Subtle inner scalloped vintage border */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3px] rounded-full border border-[#F7C86E]/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-1.5 top-1/2 -translate-y-1/2 h-3 w-3 rotate-45 border-b border-l border-[#C39A56] bg-[#FAF2E4]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 rotate-45 border-t border-r border-[#C39A56] bg-[#FAF2E4]"
        />

        {IconComp && (
          <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#FAF2E4]/15 text-[#F7C86E]">
            <IconComp className={`h-3.5 w-3.5 ${icon === 'play' ? 'fill-current ml-0.5' : ''}`} />
          </span>
        )}
        <span className="relative z-10 flex items-center gap-2.5">
          <span>{children}</span>
          {icon !== 'play' && (
            <ArrowRight className="h-4 w-4 text-[#F7C86E] transition-transform duration-200 group-hover:translate-x-1" />
          )}
        </span>
      </button>
    );
  }

  if (variant === 'framed') {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`group relative inline-flex items-center whitespace-nowrap shrink-0 pl-16 pr-7 py-3.5 font-display text-[17px] font-semibold tracking-[0.02em] text-[#5B1422] transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C39A56] disabled:opacity-60 cursor-pointer ml-2 ${className}`}
      >
        {/* Double-Bordered Cream Parchment Frame */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[4px] border border-[#C39A56]/85 bg-gradient-to-b from-[#FFF9EE] to-[#F1E2C6] shadow-[0_10px_24px_rgba(91,20,34,0.14)] transition-shadow duration-200 group-hover:shadow-[0_12px_30px_rgba(195,154,86,0.42)]"
        >
          {shimmer && (
            <span className="animate-gold-shimmer pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#FFE9A6]/75 to-transparent" />
          )}
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[4px] rounded-[2px] border border-[#C39A56]/50"
        />

        {/* Delicate Ornate Right Corner Scrolls */}
        <svg
          viewBox="0 0 28 28"
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 -right-2 h-6 w-6 text-[#B6893D]/80"
          fill="none"
        >
          <path d="M4 8 C12 4, 22 6, 22 18" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
          <circle cx="19" cy="9" r="1.4" fill="#F7C86E" />
        </svg>
        <svg
          viewBox="0 0 28 28"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 -right-2 h-6 w-6 text-[#B6893D]/80 -scale-y-100"
          fill="none"
        >
          <path d="M4 8 C12 4, 22 6, 22 18" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
          <circle cx="19" cy="9" r="1.4" fill="#F7C86E" />
        </svg>

        {/* Crimson Wax Seal (Gift or Botanical Leaf Stamped) */}
        <span
          aria-hidden="true"
          className="absolute -left-2.5 top-1/2 -translate-y-1/2 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#CA353F] via-[#9B1E28] to-[#630F17] shadow-[0_8px_16px_rgba(48,10,14,0.38),inset_0_1px_3px_rgba(255,212,212,0.45)] ring-[3px] ring-[#801720]/70 transition-transform duration-200 group-hover:scale-105 group-hover:rotate-6"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5B7B9]/40">
            {icon === 'gift' ? (
              <Gift className="h-5 w-5 text-[#FDE3DF]" strokeWidth={1.6} />
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-[#F6C4C4]/90"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 20 V6" />
                <path d="M12 15 C9 14, 7 12, 7 9 C10 9, 12 11, 12 15 Z" />
                <path d="M12 12 C15 11, 17 9, 17 6 C14 6, 12 8, 12 12 Z" />
              </svg>
            )}
          </span>
        </span>

        <span className="relative z-10 flex items-center gap-3">
          <span>{children}</span>
          <ArrowRight className="h-4 w-4 text-[#7A5842] transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </button>
    );
  }

  if (variant === 'torn' || variant === 'parchment') {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`group relative inline-flex items-center whitespace-nowrap shrink-0 pl-14 pr-7 py-3.5 font-body text-sm sm:text-base font-medium tracking-wide text-[#3D1120] transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C39A56] disabled:opacity-60 cursor-pointer ml-2 ${className}`}
      >
        {/* Subtle botanical twig sprig behind the wax seal */}
        <svg
          viewBox="0 0 64 48"
          aria-hidden="true"
          className="pointer-events-none absolute -left-5 top-1/2 -translate-y-1/2 h-14 w-16 text-[#6D7856]/85"
          fill="none"
        >
          <path d="M4 22 C18 24, 30 24, 48 24" stroke="#8A6B54" strokeWidth="1.5" />
          <path d="M8 10 C18 14, 24 18, 32 24" stroke="#8A6B54" strokeWidth="1.3" />
          <path d="M12 38 C20 34, 26 29, 34 24" stroke="#8A6B54" strokeWidth="1.3" />
          <ellipse cx="16" cy="12" rx="5" ry="2.6" transform="rotate(-24 16 12)" fill="currentColor" />
          <ellipse cx="23" cy="36" rx="5" ry="2.6" transform="rotate(24 23 36)" fill="currentColor" />
          <ellipse cx="10" cy="24" rx="4.5" ry="2.4" fill="currentColor" />
        </svg>

        {/* Torn parchment banner */}
        <span
          aria-hidden="true"
          className="torn-parchment pointer-events-none absolute inset-0 border border-[#C39A56]/45 transition-shadow duration-200 group-hover:shadow-[0_12px_30px_rgba(195,154,86,0.38)]"
        />

        {/* Crimson Heart Wax Seal */}
        <span
          aria-hidden="true"
          className={`absolute top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#C42B3A] via-[#8F1D2C] to-[#561018] shadow-[0_6px_14px_rgba(40,8,14,0.5),inset_0_1px_3px_rgba(255,215,215,0.45)] ring-2 ring-[#751621]/75 transition-transform duration-200 group-hover:scale-105 group-hover:rotate-6 ${
            sealPosition === 'left' ? '-left-1' : '-right-1'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 text-[#F6C8C4]/90"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M12 20s-6.5-4.2-8.2-8.4C2.4 8.4 4.8 5 8 5c1.8 0 3.2 1 4 2.3C12.8 6 14.2 5 16 5c3.2 0 5.6 3.4 4.2 6.6C18.5 15.8 12 20 12 20z" />
          </svg>
        </span>

        <span className="relative z-10 flex items-center gap-3">
          <span>{children}</span>
          <ArrowRight className="h-4 w-4 text-[#8A6B54] transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`group relative inline-flex items-center gap-3 whitespace-nowrap shrink-0 rounded-full bg-gradient-to-r from-[#5D1527] via-[#741B31] to-[#561324] text-[#FAF3E8] border border-[#C39A56]/60 px-6 py-3 font-body text-sm sm:text-base font-medium tracking-wide shadow-[0_10px_26px_rgba(74,18,33,0.28)] hover:shadow-[0_12px_32px_rgba(142,31,43,0.38)] hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C39A56] disabled:opacity-60 cursor-pointer ${className}`}
    >
      <span className="relative z-10 flex items-center gap-2.5">
        {children}
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
      </span>
    </button>
  );
}
