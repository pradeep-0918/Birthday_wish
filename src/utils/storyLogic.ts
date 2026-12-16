export const TOTAL_CHAPTERS = 6;

export function clampChapter(chapter: number, total = TOTAL_CHAPTERS): number {
  if (!Number.isFinite(chapter)) return 1;
  return Math.min(total, Math.max(1, Math.round(chapter)));
}

export function getNextChapter(current: number, total = TOTAL_CHAPTERS): number | null {
  const safe = clampChapter(current, total);
  return safe < total ? safe + 1 : null;
}

export function cycleIndex(current: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return ((current + delta) % length + length) % length;
}

export function getOrderedPolaroids<T>(
  items: T[],
  focalIndex: number
): Array<{ item: T; originalIndex: number }> {
  if (items.length === 0) return [];
  const safeFocal = cycleIndex(focalIndex, 0, items.length);
  return items.map((_, offset) => {
    const originalIndex = (safeFocal + offset) % items.length;
    return {
      item: items[originalIndex],
      originalIndex,
    };
  });
}

export type AsymmetricPhotoRole = 'hero' | 'tall' | 'wide' | 'accent';

export interface AsymmetricGallerySlot {
  index: number;
  role: AsymmetricPhotoRole;
  offsetClass: string;
}

export function computeAsymmetricGallerySlot(index: number): AsymmetricGallerySlot {
  const cycle = index % 6;
  switch (cycle) {
    case 0:
      return {
        index,
        role: 'hero',
        offsetClass: 'md:col-span-6 md:row-span-2',
      };
    case 1:
      return {
        index,
        role: 'tall',
        offsetClass: 'md:col-span-3 md:translate-y-4',
      };
    case 2:
      return {
        index,
        role: 'accent',
        offsetClass: 'md:col-span-3 md:-translate-y-2',
      };
    case 3:
      return {
        index,
        role: 'wide',
        offsetClass: 'md:col-span-6 md:translate-y-2',
      };
    case 4:
      return {
        index,
        role: 'accent',
        offsetClass: 'md:col-span-4 md:-translate-y-3',
      };
    default:
      return {
        index,
        role: 'tall',
        offsetClass: 'md:col-span-4 md:translate-y-3',
      };
  }
}

export function computeEffectiveAudioVolume(
  baseVolume: number,
  isDucked: boolean,
  duckedCap = 0.12
): number {
  const clamped = Math.min(1, Math.max(0, baseVolume));
  return isDucked ? Math.min(clamped, duckedCap) : clamped;
}

export function evaluateBlowAmplitude(
  bins: ArrayLike<number>,
  threshold = 62
): { avg: number; strength: number; isBlowing: boolean } {
  const limit = Math.min(28, bins.length);
  if (limit === 0) return { avg: 0, strength: 0, isBlowing: false };
  let sum = 0;
  for (let i = 0; i < limit; i++) {
    sum += bins[i];
  }
  const avg = sum / limit;
  const strength = Math.min(1, Math.max(0, avg / 110));
  return {
    avg,
    strength,
    isBlowing: avg > threshold,
  };
}

export function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function splitIntoSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const matches = trimmed.match(/[^.!?]+(?:[.!?]+|$)/g);
  if (!matches) return [trimmed];
  return matches.map((s) => s.trim()).filter(Boolean);
}

export interface LetterStepState {
  pageIndex: number;
  revealedLines: number;
  isPageComplete: boolean;
  isLetterComplete: boolean;
}

export function computeNextLetterStep(
  current: { pageIndex: number; revealedLines: number },
  pageLineCounts: number[]
): LetterStepState {
  const totalPages = pageLineCounts.length;
  if (totalPages === 0) {
    return {
      pageIndex: 0,
      revealedLines: 0,
      isPageComplete: true,
      isLetterComplete: true,
    };
  }

  const safePage = Math.min(totalPages - 1, Math.max(0, current.pageIndex));
  const linesOnPage = Math.max(1, pageLineCounts[safePage] || 1);

  if (current.revealedLines < linesOnPage) {
    const nextLines = current.revealedLines + 1;
    const isPageComplete = nextLines >= linesOnPage;
    return {
      pageIndex: safePage,
      revealedLines: nextLines,
      isPageComplete,
      isLetterComplete: isPageComplete && safePage === totalPages - 1,
    };
  }

  if (safePage < totalPages - 1) {
    return {
      pageIndex: safePage + 1,
      revealedLines: 1,
      isPageComplete: (pageLineCounts[safePage + 1] || 1) <= 1,
      isLetterComplete: false,
    };
  }

  return {
    pageIndex: safePage,
    revealedLines: linesOnPage,
    isPageComplete: true,
    isLetterComplete: true,
  };
}

export type TransitionKind =
  | 'tribute-to-letter'
  | 'letter-to-memories'
  | 'memories-to-cinema'
  | 'cinema-to-surprise'
  | 'surprise-to-finale'
  | 'finale-to-tribute'
  | 'soft-warp';

export interface ChapterTransitionSpec {
  kind: TransitionKind;
  headline: string;
  subtitle: string;
  accentColor: string;
  surfaceGradient: string;
  durationMs: number;
  swapDelayMs: number;
  backdropDelayMs: number;
}

export function getChapterTransitionSpec(
  fromChapter: number,
  toChapter: number
): ChapterTransitionSpec {
  const from = clampChapter(fromChapter);
  const to = clampChapter(toChapter);

  if (from === 1 && to === 2) {
    return {
      kind: 'tribute-to-letter',
      headline: 'Petal Veil',
      subtitle: 'A warm breeze carries us to A Beautiful Message…',
      accentColor: '#F6D9A0',
      surfaceGradient:
        'linear-gradient(135deg, rgba(255,248,240,0.99) 0%, rgba(248,221,229,0.97) 48%, rgba(246,217,160,0.97) 100%)',
      durationMs: 1420,
      swapDelayMs: 580,
      backdropDelayMs: 560,
    };
  }
  if (from === 2 && to === 3) {
    return {
      kind: 'letter-to-memories',
      headline: 'Paper Fold',
      subtitle: 'Folding the letter into treasured Polaroids…',
      accentColor: '#E8DDF5',
      surfaceGradient:
        'linear-gradient(135deg, rgba(255,248,240,0.94) 0%, rgba(248,221,229,0.88) 48%, rgba(232,221,245,0.94) 100%)',
      durationMs: 1400,
      swapDelayMs: 500,
      backdropDelayMs: 300,
    };
  }
  if (from === 3 && to === 4) {
    return {
      kind: 'memories-to-cinema',
      headline: 'Warm Reel',
      subtitle: 'Still photographs begin to stir into moving memories…',
      accentColor: '#C39A56',
      surfaceGradient:
        'linear-gradient(135deg, rgba(250,242,230,0.92) 0%, rgba(244,230,206,0.92) 55%, rgba(235,214,180,0.94) 100%)',
      durationMs: 1400,
      swapDelayMs: 550,
      backdropDelayMs: 200,
    };
  }
  if (from === 4 && to === 5) {
    return {
      kind: 'cinema-to-surprise',
      headline: 'Golden Keepsake',
      subtitle: 'Golden warmth gathers softly around your real surprise…',
      accentColor: '#C39A56',
      surfaceGradient:
        'linear-gradient(135deg, rgba(250,242,230,0.92) 0%, rgba(244,230,206,0.92) 55%, rgba(235,214,180,0.94) 100%)',
      durationMs: 1400,
      swapDelayMs: 550,
      backdropDelayMs: 200,
    };
  }
  if (from === 5 && to === 6) {
    return {
      kind: 'surprise-to-finale',
      headline: 'Golden Bloom',
      subtitle: 'Starlight rises for the Grand Birthday Finale…',
      accentColor: '#F5B942',
      surfaceGradient:
        'linear-gradient(180deg, rgba(36,27,56,0.96) 0%, rgba(72,42,84,0.92) 62%, rgba(234,175,193,0.88) 100%)',
      durationMs: 1600,
      swapDelayMs: 600,
      backdropDelayMs: 350,
    };
  }
  if (from === 6 && to === 1) {
    return {
      kind: 'finale-to-tribute',
      headline: 'Seed of Light',
      subtitle: 'Returning gently to the morning garden…',
      accentColor: '#F6D9A0',
      surfaceGradient:
        'radial-gradient(circle at 50% 50%, rgba(246,217,160,0.34) 0%, rgba(36,27,56,0.96) 45%, rgba(20,14,34,0.98) 100%)',
      durationMs: 1900,
      swapDelayMs: 1200,
      backdropDelayMs: 1000,
    };
  }

  return {
    kind: 'soft-warp',
    headline: `Chapter 0${to}`,
    subtitle: 'Turning gently onward…',
    accentColor: to >= 4 ? '#F6D9A0' : '#E8DDF5',
    surfaceGradient:
      to >= 4
        ? 'linear-gradient(180deg, rgba(36,27,56,0.95) 0%, rgba(62,38,80,0.95) 100%)'
        : 'linear-gradient(135deg, rgba(255,248,240,0.95) 0%, rgba(247,232,204,0.94) 100%)',
    durationMs: 900,
    swapDelayMs: 420,
    backdropDelayMs: 180,
  };
}

export function applyMediaOverrides<T extends { id: string; customSrc?: string }>(
  items: T[],
  overrides: Record<string, string>
): T[] {
  return items.map((item) => {
    const custom = overrides[item.id];
    return custom ? { ...item, customSrc: custom } : item;
  });
}

const PRIORITY_VIDEO_NUMBERS = [31, 32, 30] as const;

export function getVideoPriorityRank(candidate?: string): number {
  if (!candidate) return PRIORITY_VIDEO_NUMBERS.length;
  const numericTokens = candidate.match(/\d+/g);
  if (!numericTokens || numericTokens.length === 0) return PRIORITY_VIDEO_NUMBERS.length;

  for (let pIdx = 0; pIdx < PRIORITY_VIDEO_NUMBERS.length; pIdx++) {
    const target = PRIORITY_VIDEO_NUMBERS[pIdx];
    const matched = numericTokens.some((token) => {
      const val = Number.parseInt(token, 10);
      if (val === target) return true;
      // Support WhatsApp / phone style suffixes like WA0031 or VID20261207_31
      return token.length <= 4 && val === target;
    });
    if (matched) return pIdx;
  }

  return PRIORITY_VIDEO_NUMBERS.length;
}

function getExactKeyRank(
  item: { id?: string; name?: string; label?: string },
  priorityKeys: string[]
): number {
  const normalizedKeys = priorityKeys.map((k) =>
    k.replace(/[_-]+/g, ' ').toLowerCase()
  );
  const allFields = [item.name, item.label, item.id]
    .filter((v): v is string => Boolean(v))
    .map((v) => v.replace(/[_-]+/g, ' ').toLowerCase());
  // Substring matching is restricted to name/label so synthetic ids like
  // "folder-video-3" can't accidentally match a generic key such as "video".
  const textFields = [item.name, item.label]
    .filter((v): v is string => Boolean(v))
    .map((v) => v.replace(/[_-]+/g, ' ').toLowerCase());

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < normalizedKeys.length; i++) {
      const key = normalizedKeys[i];
      const matched =
        pass === 0
          ? allFields.some((f) => f === key)
          : textFields.some((f) => f.includes(key));
      if (matched) return i;
    }
  }
  return priorityKeys.length;
}

export function sortVideosByPriorityOrder<
  T extends { id?: string; name?: string; label?: string }
>(items: T[], priorityKeys?: string[]): T[] {
  return items
    .map((item, idx) => ({
      item,
      idx,
      rank:
        priorityKeys && priorityKeys.length > 0
          ? getExactKeyRank(item, priorityKeys)
          : Math.min(
              getVideoPriorityRank(item.name),
              getVideoPriorityRank(item.label),
              getVideoPriorityRank(item.id)
            ),
    }))
    .sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.idx - b.idx))
    .map((entry) => entry.item);
}

export function moveFirstVideoToLast<T>(items: T[]): T[] {
  if (items.length <= 1) return [...items];
  return [...items.slice(1), items[0]];
}
