import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type { UploadedExtraItem } from './useMemoryMedia';
import {
  createDriveFolder,
  deleteDriveFile,
  DriveAuthExpiredError,
  fetchDriveMediaBlobUrl,
  initDriveAuth,
  listDriveFolders,
  listDriveMediaInFolder,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  uploadFileToDriveFolder,
  type DriveFolder,
  type DriveMediaFile,
} from '../utils/googleDrive';

const SELECTED_FOLDER_STORAGE_KEY = 'kavi_sri_drive_folder_v1';

interface SavedFolderPref {
  id: string;
  name: string;
}

function readSavedFolderPref(): SavedFolderPref | null {
  try {
    const raw = window.localStorage.getItem(SELECTED_FOLDER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedFolderPref;
    return parsed?.id && parsed?.name ? parsed : null;
  } catch {
    return null;
  }
}

function saveFolderPref(folder: SavedFolderPref | null) {
  try {
    if (!folder) {
      window.localStorage.removeItem(SELECTED_FOLDER_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SELECTED_FOLDER_STORAGE_KEY, JSON.stringify(folder));
    }
  } catch {
    // Ignore storage errors
  }
}

export interface GoogleDriveMediaState {
  isCheckingAuth: boolean;
  needsAuth: boolean;
  isSigningIn: boolean;
  user: User | null;
  authNotice: string | null;
  folders: DriveFolder[];
  selectedFolder: DriveFolder | null;
  driveFiles: DriveMediaFile[];
  drivePhotos: UploadedExtraItem[];
  driveVideos: UploadedExtraItem[];
  loadingFolders: boolean;
  loadingMedia: boolean;
  uploadingDrive: boolean;
  errorMessage: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshFolders: () => Promise<void>;
  createFolder: (name: string) => Promise<DriveFolder | null>;
  selectFolder: (folder: DriveFolder) => Promise<void>;
  uploadToFolder: (files: FileList | File[]) => Promise<void>;
  deleteFileFromFolder: (fileId: string) => Promise<void>;
}

export function useGoogleDriveMedia(): GoogleDriveMediaState {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [folders, setFolders] = useState<DriveFolder[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<DriveFolder | null>(() =>
    typeof window !== 'undefined' ? readSavedFolderPref() : null
  );
  const [driveFiles, setDriveFiles] = useState<DriveMediaFile[]>([]);
  const [drivePhotos, setDrivePhotos] = useState<UploadedExtraItem[]>([]);
  const [driveVideos, setDriveVideos] = useState<UploadedExtraItem[]>([]);

  const [loadingFolders, setLoadingFolders] = useState(false);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [uploadingDrive, setUploadingDrive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const blobUrlsRef = useRef<string[]>([]);

  const revokeDriveBlobs = useCallback(() => {
    blobUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    blobUrlsRef.current = [];
  }, []);

  const handleDriveError = useCallback((err: unknown) => {
    if (err instanceof DriveAuthExpiredError) {
      setToken(null);
      setNeedsAuth(true);
      setAuthNotice('Your Google Drive session expired. Please sign in again.');
      setErrorMessage(null);
      return;
    }
    const msg = err instanceof Error ? err.message : 'Unable to reach Google Drive.';
    setErrorMessage(msg);
  }, []);

  const loadMediaForFolder = useCallback(
    async (activeToken: string, folder: DriveFolder) => {
      setLoadingMedia(true);
      setErrorMessage(null);
      try {
        const files = await listDriveMediaInFolder(activeToken, folder.id);
        setDriveFiles(files);

        revokeDriveBlobs();
        const nextPhotos: UploadedExtraItem[] = [];
        const nextVideos: UploadedExtraItem[] = [];
        const createdUrls: string[] = [];

        for (const file of files) {
          try {
            const url = await fetchDriveMediaBlobUrl(activeToken, file.id);
            createdUrls.push(url);
            const cleanName = file.name.replace(/\.[^/.]+$/, '');
            if (file.mimeType.startsWith('image/')) {
              nextPhotos.push({ id: `drive-photo-${file.id}`, src: url, name: cleanName });
            } else if (file.mimeType.startsWith('video/')) {
              nextVideos.push({ id: `drive-video-${file.id}`, src: url, name: cleanName });
            }
          } catch (innerErr) {
            if (innerErr instanceof DriveAuthExpiredError) throw innerErr;
          }
        }

        blobUrlsRef.current = createdUrls;
        setDrivePhotos(nextPhotos);
        setDriveVideos(nextVideos);
      } catch (err) {
        handleDriveError(err);
      } finally {
        setLoadingMedia(false);
      }
    },
    [handleDriveError, revokeDriveBlobs]
  );

  const loadFoldersWithToken = useCallback(
    async (activeToken: string) => {
      setLoadingFolders(true);
      setErrorMessage(null);
      try {
        const list = await listDriveFolders(activeToken);
        setFolders(list);

        const saved = readSavedFolderPref();
        const matched = saved ? list.find((f) => f.id === saved.id) : null;
        if (matched) {
          setSelectedFolder(matched);
          await loadMediaForFolder(activeToken, matched);
        } else if (list.length > 0 && !selectedFolder) {
          // Leave unselected until user picks or creates a dedicated folder
          setSelectedFolder(null);
        }
      } catch (err) {
        handleDriveError(err);
      } finally {
        setLoadingFolders(false);
      }
    },
    [handleDriveError, loadMediaForFolder, selectedFolder]
  );

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
        void loadFoldersWithToken(accessToken);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return () => {
      unsubscribe();
      revokeDriveBlobs();
    };
  }, [loadFoldersWithToken, revokeDriveBlobs]);

  const signIn = useCallback(async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setErrorMessage(null);
    try {
      const result = await signInWithGoogleDrive();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
        await loadFoldersWithToken(result.accessToken);
      }
    } catch (err) {
      console.error('Google Drive sign-in failed:', err);
      setAuthNotice('Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setIsSigningIn(false);
    }
  }, [loadFoldersWithToken]);

  const signOut = useCallback(async () => {
    await signOutGoogleDrive();
    revokeDriveBlobs();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setFolders([]);
    setDriveFiles([]);
    setDrivePhotos([]);
    setDriveVideos([]);
  }, [revokeDriveBlobs]);

  const refreshFolders = useCallback(async () => {
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    await loadFoldersWithToken(token);
  }, [token, loadFoldersWithToken]);

  const createFolder = useCallback(
    async (name: string): Promise<DriveFolder | null> => {
      if (!token) {
        setNeedsAuth(true);
        return null;
      }
      setLoadingFolders(true);
      setErrorMessage(null);
      try {
        const created = await createDriveFolder(token, name);
        setFolders((prev) => [created, ...prev]);
        setSelectedFolder(created);
        saveFolderPref(created);
        setDriveFiles([]);
        revokeDriveBlobs();
        setDrivePhotos([]);
        setDriveVideos([]);
        return created;
      } catch (err) {
        handleDriveError(err);
        return null;
      } finally {
        setLoadingFolders(false);
      }
    },
    [token, handleDriveError, revokeDriveBlobs]
  );

  const selectFolder = useCallback(
    async (folder: DriveFolder) => {
      setSelectedFolder(folder);
      saveFolderPref(folder);
      if (!token) {
        setNeedsAuth(true);
        return;
      }
      await loadMediaForFolder(token, folder);
    },
    [token, loadMediaForFolder]
  );

  const uploadToFolder = useCallback(
    async (files: FileList | File[]) => {
      if (!token) {
        setNeedsAuth(true);
        return;
      }
      if (!selectedFolder) {
        setErrorMessage('Please create or select a Google Drive folder first.');
        return;
      }
      const mediaFiles = Array.from(files).filter(
        (f) =>
          f.type.startsWith('image/') ||
          f.type.startsWith('video/') ||
          /\.(jpg|jpeg|png|webp|mp4|webm|mov)$/i.test(f.name)
      );
      if (mediaFiles.length === 0) return;

      setUploadingDrive(true);
      setErrorMessage(null);
      try {
        for (const file of mediaFiles) {
          await uploadFileToDriveFolder(token, selectedFolder.id, file);
        }
        await loadMediaForFolder(token, selectedFolder);
      } catch (err) {
        handleDriveError(err);
      } finally {
        setUploadingDrive(false);
      }
    },
    [token, selectedFolder, loadMediaForFolder, handleDriveError]
  );

  const deleteFileFromFolder = useCallback(
    async (fileId: string) => {
      if (!token || !selectedFolder) return;
      setErrorMessage(null);
      try {
        await deleteDriveFile(token, fileId);
        await loadMediaForFolder(token, selectedFolder);
      } catch (err) {
        handleDriveError(err);
      }
    },
    [token, selectedFolder, loadMediaForFolder, handleDriveError]
  );

  return {
    isCheckingAuth,
    needsAuth,
    isSigningIn,
    user,
    authNotice,
    folders,
    selectedFolder,
    driveFiles,
    drivePhotos,
    driveVideos,
    loadingFolders,
    loadingMedia,
    uploadingDrive,
    errorMessage,
    signIn,
    signOut,
    refreshFolders,
    createFolder,
    selectFolder,
    uploadToFolder,
    deleteFileFromFolder,
  };
}
