// Automatic local folder discovery for uploaded photos (JPG/JPEG/PNG/WebP) and videos (MP4/WebM/MOV).
// Simply place files inside src/assets/gallery/ or src/assets/videos/ — no layout code edits required.

const galleryGlob = import.meta.glob<string>(
  '/src/assets/gallery/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true, import: 'default' }
);

const videoGlob = import.meta.glob<string>(
  '/src/assets/videos/*.{mp4,webm,mov,MP4,WEBM,MOV}',
  { eager: true, import: 'default' }
);

export interface DiscoveredPhoto {
  id: string;
  src: string;
  label: string;
  isRealUpload: boolean;
}

export interface DiscoveredVideo {
  id: string;
  src: string;
  label: string;
  duration: string;
  durationSeconds: number;
}

function formatFilenameLabel(filePath: string): string {
  const base = filePath.split('/').pop() || 'Memory';
  return base.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Memory';
}

export function getDiscoveredFolderPhotos(): DiscoveredPhoto[] {
  const entries = Object.entries(galleryGlob)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([filePath, url], index) => ({
      id: `folder-photo-${index + 1}`,
      src: url,
      label: formatFilenameLabel(filePath),
      isRealUpload: true,
    }));

  // Seed with the genuine personal photograph provided by the user if no folder photos exist yet
  if (entries.length === 0) {
    return [
      {
        id: 'real-portrait-1',
        src: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_4.38.54_AM_7fe5a4d1.jpeg',
        label: 'Kavi Sri',
        isRealUpload: true,
      },
    ];
  }

  return entries;
}

export function getDiscoveredFolderVideos(): DiscoveredVideo[] {
  return Object.entries(videoGlob)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([filePath, url], index) => ({
      id: `folder-video-${index + 1}`,
      src: url,
      label: formatFilenameLabel(filePath),
      duration: 'Clip',
      durationSeconds: 30,
    }));
}
