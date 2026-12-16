import { useCallback, useEffect, useRef, useState } from 'react';
import {
  clearAllMemoryBlobs,
  deleteMemoryBlob,
  loadAllMemoryUrls,
  saveMemoryBlob,
} from '../utils/mediaStore';

export interface UploadedExtraItem {
  id: string;
  src: string;
  name: string;
}

export interface MemoryMediaState {
  mediaUrls: Record<string, string>;
  mediaNames: Record<string, string>;
  uploadedPhotos: UploadedExtraItem[];
  uploadedVideos: UploadedExtraItem[];
  customCount: number;
  uploadMedia: (id: string, file: File) => Promise<void>;
  uploadMultiplePhotos: (files: FileList | File[]) => Promise<void>;
  uploadMultipleVideos: (files: FileList | File[]) => Promise<void>;
  removeMedia: (id: string) => Promise<void>;
  resetAllMedia: () => Promise<void>;
}

const PHOTO_PREFIX = 'gallery-photo::';
const VIDEO_PREFIX = 'gallery-video::';

export function useMemoryMedia(): MemoryMediaState {
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
  const [mediaNames, setMediaNames] = useState<Record<string, string>>({});
  const activeUrlsRef = useRef<Record<string, string>>({});

  useEffect(() => {
    let mounted = true;
    loadAllMemoryUrls().then(({ urls, names }) => {
      if (!mounted) {
        Object.values(urls).forEach((u) => URL.revokeObjectURL(u));
        return;
      }
      activeUrlsRef.current = urls;
      setMediaUrls(urls);
      setMediaNames(names);
    });
    return () => {
      mounted = false;
      Object.values(activeUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
      activeUrlsRef.current = {};
    };
  }, []);

  const uploadMedia = useCallback(async (id: string, file: File) => {
    await saveMemoryBlob(id, file, file.name);
    const nextUrl = URL.createObjectURL(file);
    setMediaUrls((prev) => {
      if (prev[id]) {
        URL.revokeObjectURL(prev[id]);
      }
      const next = { ...prev, [id]: nextUrl };
      activeUrlsRef.current = next;
      return next;
    });
    setMediaNames((prev) => ({ ...prev, [id]: file.name }));
  }, []);

  const uploadMultiplePhotos = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files).filter((f) => f.type.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/i.test(f.name));
      const baseTime = Date.now();
      for (let i = 0; i < list.length; i++) {
        const file = list[i];
        const id = `${PHOTO_PREFIX}${baseTime}-${i}`;
        await uploadMedia(id, file);
      }
    },
    [uploadMedia]
  );

  const uploadMultipleVideos = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files).filter((f) => f.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(f.name));
      const baseTime = Date.now();
      for (let i = 0; i < list.length; i++) {
        const file = list[i];
        const id = `${VIDEO_PREFIX}${baseTime}-${i}`;
        await uploadMedia(id, file);
      }
    },
    [uploadMedia]
  );

  const removeMedia = useCallback(async (id: string) => {
    await deleteMemoryBlob(id);
    setMediaUrls((prev) => {
      if (prev[id]) {
        URL.revokeObjectURL(prev[id]);
      }
      const copy = { ...prev };
      delete copy[id];
      activeUrlsRef.current = copy;
      return copy;
    });
    setMediaNames((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }, []);

  const resetAllMedia = useCallback(async () => {
    await clearAllMemoryBlobs();
    Object.values(activeUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    activeUrlsRef.current = {};
    setMediaUrls({});
    setMediaNames({});
  }, []);

  const uploadedPhotos: UploadedExtraItem[] = Object.entries(mediaUrls)
    .filter(([id]) => id.startsWith(PHOTO_PREFIX))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, src]) => ({
      id,
      src,
      name: (mediaNames[id] || 'Photo').replace(/\.[^/.]+$/, ''),
    }));

  const uploadedVideos: UploadedExtraItem[] = Object.entries(mediaUrls)
    .filter(([id]) => id.startsWith(VIDEO_PREFIX))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, src]) => ({
      id,
      src,
      name: (mediaNames[id] || 'Video').replace(/\.[^/.]+$/, ''),
    }));

  return {
    mediaUrls,
    mediaNames,
    uploadedPhotos,
    uploadedVideos,
    customCount: Object.keys(mediaUrls).length,
    uploadMedia,
    uploadMultiplePhotos,
    uploadMultipleVideos,
    removeMedia,
    resetAllMedia,
  };
}
