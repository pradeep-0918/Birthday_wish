import React from 'react';
import { CalendarHeart, Camera, Heart, Images, Star } from 'lucide-react';
import type { MemoryCategory } from '../../config/storyConfig';

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  gallery: Images,
  'happy-moments': Heart,
  'fun-times': Star,
  'special-days': CalendarHeart,
};

export function CategoryMenu({
  categories,
  activeId,
  onSelect,
}: {
  categories: MemoryCategory[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="torn-parchment relative p-4 sm:p-5 border border-[#D4BF9E]/70">
      <div className="flex items-center gap-2.5 border-b border-[#8A6B54]/25 pb-2.5 mb-3 px-1">
        <Camera className="h-4 w-4 text-[#5A1E30]" aria-hidden="true" />
        <p className="font-display text-lg sm:text-xl font-semibold text-[#3D1120]">
          Memory Gallery
        </p>
      </div>

      <div
        className="grid grid-cols-2 lg:grid-cols-1 gap-1.5"
        role="tablist"
        aria-label="Memory categories"
      >
        {categories.map((cat) => {
          const Icon = ICONS[cat.id] || Heart;
          const isActive = cat.id === activeId;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelect(cat.id)}
              className={`relative flex items-center gap-2.5 whitespace-nowrap px-3.5 py-2 text-left font-body text-sm sm:text-[15px] transition-all cursor-pointer rounded-sm ${
                isActive
                  ? 'brush-highlight text-[#FAF2E4] font-medium shadow-sm'
                  : 'text-[#3D1120] hover:bg-[#E7D2B1]/60'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-[#FAF2E4]' : 'text-[#5A1E30]/80'
                }`}
              />
              <span className="truncate">{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
