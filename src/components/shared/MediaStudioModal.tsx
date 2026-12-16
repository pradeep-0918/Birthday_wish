import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Film,
  FolderPlus,
  HardDrive,
  ImagePlus,
  LogOut,
  Music,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { storyConfig } from '../../config/storyConfig';
import type { MemoryMediaState } from '../../hooks/useMemoryMedia';
import type { GoogleDriveMediaState } from '../../hooks/useGoogleDriveMedia';
import type { DriveMediaFile } from '../../utils/googleDrive';
import { playSparkleChime } from '../../utils/soundEffects';

export type MediaStudioTab = 'drive' | 'photos' | 'videos' | 'audio';

interface MediaStudioModalProps {
  open: boolean;
  onClose: () => void;
  media: MemoryMediaState;
  drive: GoogleDriveMediaState;
  initialTab?: MediaStudioTab;
}

export function MediaStudioModal({
  open,
  onClose,
  media,
  drive,
  initialTab = 'drive',
}: MediaStudioModalProps) {
  const [tab, setTab] = useState<MediaStudioTab>(initialTab);
  const [busy, setBusy] = useState(false);
  const [newFolderName, setNewFolderName] = useState('Kavi Sri Birthday Memories');
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<DriveMediaFile | null>(null);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDeleteFile) {
          setConfirmDeleteFile(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, confirmDeleteFile]);

  const handleBulkPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      await media.uploadMultiplePhotos(files);
      playSparkleChime(1.1);
    } finally {
      setBusy(false);
    }
  };

  const handleBulkVideos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      await media.uploadMultipleVideos(files);
      playSparkleChime(1.1);
    } finally {
      setBusy(false);
    }
  };

  const handleAudioPick = async (id: string, files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      await media.uploadMedia(id, file);
      playSparkleChime(1.15);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateDriveFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const created = await drive.createFolder(newFolderName.trim());
    if (created) {
      playSparkleChime(1.1);
    }
  };

  const handleUploadDriveFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    await drive.uploadToFolder(files);
    playSparkleChime(1.12);
  };

  const handleConfirmedDriveDelete = async () => {
    if (!confirmDeleteFile) return;
    const target = confirmDeleteFile;
    setConfirmDeleteFile(null);
    await drive.deleteFileFromFolder(target.id);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Personal Media Studio"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#140B1C]/82 backdrop-blur-md p-4 sm:p-6"
        >
          <motion.div
            initial={{ scale: 0.96, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 8, opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden border border-[#D9B56D]/55 bg-[#FCF6EC] text-[#3D1120] shadow-[0_32px_90px_rgba(12,5,24,0.68)]"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D9B56D]/35 bg-[#F8EFE0] px-6 py-4">
              <div>
                <p className="font-ui text-[10px] uppercase tracking-[0.22em] text-[#8A6B54]">
                  Media Studio · Google Drive &amp; Local Storage
                </p>
                <h2 className="font-display italic text-2xl sm:text-3xl font-semibold text-[#3D1120]">
                  Photos, Videos &amp; Birthday Music
                </h2>
              </div>

              <div className="flex items-center gap-3">
                {media.customCount > 0 && (
                  <button
                    type="button"
                    onClick={() => media.resetAllMedia()}
                    className="inline-flex items-center gap-1.5 border border-[#8F1D2C]/35 px-3 py-1.5 font-ui text-[11px] uppercase tracking-wider text-[#8F1D2C] hover:bg-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Clear Local ({media.customCount})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Media Studio"
                  className="flex h-9 w-9 items-center justify-center bg-[#3D1120] text-[#FFF4E9] hover:bg-[#8F1D2C] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap items-center gap-5 border-b border-[#D9B56D]/30 bg-[#FAF1E4] px-6 py-3">
              {[
                { id: 'drive' as const, label: 'Google Drive Folder', Icon: HardDrive },
                { id: 'photos' as const, label: 'Ch 03 · Local Photos', Icon: ImagePlus },
                { id: 'videos' as const, label: 'Ch 04 · Local Videos', Icon: Film },
                { id: 'audio' as const, label: 'Birthday Music', Icon: Music },
              ].map(({ id, label, Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`inline-flex items-center gap-2 border-b-2 pb-1 font-ui text-xs uppercase tracking-[0.16em] transition cursor-pointer ${
                      active
                        ? 'border-[#8F1D2C] font-semibold text-[#3D1120]'
                        : 'border-transparent text-[#8A6B54] hover:text-[#3D1120]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {tab === 'drive' && (
                <div className="space-y-6">
                  {drive.isCheckingAuth ? (
                    <div className="space-y-4 py-8">
                      <div className="mx-auto h-6 w-48 animate-pulse rounded bg-[#EADBC3]" />
                      <div className="mx-auto h-4 w-72 animate-pulse rounded bg-[#EFE3CF]" />
                    </div>
                  ) : drive.needsAuth ? (
                    <div className="flex flex-col items-center text-center border border-[#D9B56D]/50 bg-[#FFFBF4] px-6 py-10 space-y-5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D9B56D]/50 bg-[#F8EFE0] text-[#8F1D2C]">
                        <HardDrive className="h-6 w-6" />
                      </div>
                      <div className="max-w-md space-y-2">
                        <h3 className="font-display text-2xl font-semibold text-[#3D1120]">
                          Connect Google Drive Folder
                        </h3>
                        <p className="font-body text-sm leading-relaxed text-[#5A1E30]/85">
                          Sign in with Google to create a new folder in Google Drive or choose an existing folder containing Kavi Sri&apos;s photos and videos. Media in your folder appears directly in Chapters 03 and 04.
                        </p>
                      </div>

                      {drive.authNotice && (
                        <p className="font-ui text-xs text-[#8F1D2C] bg-[#FDEEEF] border border-[#8F1D2C]/25 px-4 py-2 rounded">
                          {drive.authNotice}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={drive.signIn}
                        disabled={drive.isSigningIn}
                        className="inline-flex items-center gap-3 rounded-full border border-[#747775]/45 bg-white px-5 py-2.5 font-ui text-sm font-medium text-[#1F1F1F] shadow-sm transition hover:bg-[#F7F8FA] hover:shadow cursor-pointer disabled:opacity-60"
                      >
                        <svg className="h-5 w-5" viewBox="0 0 48 48" aria-hidden="true">
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          />
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          />
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          />
                        </svg>
                        <span>{drive.isSigningIn ? 'Connecting…' : 'Sign in with Google'}</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Connected Account Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D9B56D]/45 bg-[#FFFBF4] px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3B7A4A]" />
                          <div className="min-w-0">
                            <p className="truncate font-ui text-xs font-semibold text-[#3D1120]">
                              Connected as {drive.user?.displayName || drive.user?.email || 'Google Drive User'}
                            </p>
                            <p className="font-ui text-[11px] text-[#8A6B54]">
                              {drive.selectedFolder
                                ? `Active folder: "${drive.selectedFolder.name}" (${drive.drivePhotos.length} photos, ${drive.driveVideos.length} videos)`
                                : 'Create a new folder or pick an existing Drive folder below'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={drive.refreshFolders}
                            className="inline-flex items-center gap-1.5 border border-[#C39A56]/50 px-3 py-1.5 font-ui text-[11px] uppercase tracking-wider text-[#5A1E30] hover:bg-[#F8EFE0] cursor-pointer"
                          >
                            <RefreshCw className="h-3 w-3" />
                            <span>Refresh</span>
                          </button>
                          <button
                            type="button"
                            onClick={drive.signOut}
                            className="inline-flex items-center gap-1.5 border border-[#8F1D2C]/35 px-3 py-1.5 font-ui text-[11px] uppercase tracking-wider text-[#8F1D2C] hover:bg-[#FDEEEF] cursor-pointer"
                          >
                            <LogOut className="h-3 w-3" />
                            <span>Sign out</span>
                          </button>
                        </div>
                      </div>

                      {drive.errorMessage && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#8F1D2C]/35 bg-[#FDEEEF] px-4 py-3 text-xs text-[#8F1D2C]">
                          <span>{drive.errorMessage}</span>
                          <button
                            type="button"
                            onClick={drive.refreshFolders}
                            className="underline font-semibold cursor-pointer"
                          >
                            Retry
                          </button>
                        </div>
                      )}

                      {/* Create New Folder in Google Drive */}
                      <form
                        onSubmit={handleCreateDriveFolder}
                        className="flex flex-col sm:flex-row sm:items-center gap-3 border border-[#D9B56D]/45 bg-white p-4"
                      >
                        <div className="flex-1">
                          <label
                            htmlFor="drive-new-folder"
                            className="block font-ui text-[10px] uppercase tracking-[0.18em] text-[#8A6B54] mb-1"
                          >
                            Create New Folder Inside Google Drive
                          </label>
                          <input
                            id="drive-new-folder"
                            type="text"
                            value={newFolderName}
                            onChange={(e) => setNewFolderName(e.target.value)}
                            placeholder="Folder name (e.g. Kavi Sri Memories)"
                            className="w-full border border-[#D9B56D]/50 bg-[#FFFDF9] px-3 py-2 font-body text-sm text-[#3D1120] focus:border-[#8F1D2C] focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={drive.loadingFolders}
                          className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#3D1120] px-5 py-2.5 font-ui text-xs uppercase tracking-[0.16em] text-[#FFF4E9] hover:bg-[#5B1422] transition cursor-pointer disabled:opacity-60 sm:mt-4"
                        >
                          <FolderPlus className="h-4 w-4 text-[#F7C86E]" />
                          <span>Create Folder</span>
                        </button>
                      </form>

                      {/* Existing Folders Selector */}
                      <div className="space-y-2.5">
                        <h3 className="font-ui text-[11px] uppercase tracking-[0.18em] text-[#8A6B54]">
                          Choose a Google Drive Folder
                        </h3>
                        {drive.loadingFolders ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                            {[1, 2, 3].map((n) => (
                              <div key={n} className="h-12 animate-pulse border border-[#D9B56D]/30 bg-[#EFE3CF]" />
                            ))}
                          </div>
                        ) : drive.folders.length === 0 ? (
                          <p className="border border-dashed border-[#D9B56D]/55 bg-[#FFFBF4] p-5 text-center font-body text-sm text-[#8A6B54]">
                            No folders found in Google Drive yet. Create your first memories folder above.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-44 overflow-y-auto pr-1">
                            {drive.folders.map((folder) => {
                              const active = drive.selectedFolder?.id === folder.id;
                              return (
                                <button
                                  key={folder.id}
                                  type="button"
                                  onClick={() => drive.selectFolder(folder)}
                                  className={`flex items-center justify-between gap-2 border px-3.5 py-2.5 text-left transition cursor-pointer ${
                                    active
                                      ? 'border-[#8F1D2C] bg-[#3D1120] text-[#FFF4E9]'
                                      : 'border-[#D9B56D]/45 bg-white text-[#3D1120] hover:border-[#8F1D2C]'
                                  }`}
                                >
                                  <span className="truncate font-ui text-xs font-medium">{folder.name}</span>
                                  {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#F7C86E]" />}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Selected Folder Media: Upload & View */}
                      {drive.selectedFolder && (
                        <div className="space-y-4 border-t border-[#D9B56D]/35 pt-5">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <h3 className="font-display text-xl font-semibold text-[#3D1120]">
                                Files in &ldquo;{drive.selectedFolder.name}&rdquo;
                              </h3>
                              <p className="font-body text-xs text-[#8A6B54]">
                                Photos sync straight into Chapter 03 and videos sync into Chapter 04.
                              </p>
                            </div>
                            <label className="inline-flex items-center gap-2 bg-[#211832] px-4 py-2.5 font-ui text-xs uppercase tracking-[0.16em] text-[#FFF4E9] hover:bg-[#352652] transition cursor-pointer">
                              <Upload className="h-4 w-4 text-[#F7C86E]" />
                              <span>
                                {drive.uploadingDrive ? 'Uploading to Drive…' : 'Upload Photos / Videos'}
                              </span>
                              <input
                                type="file"
                                multiple
                                accept="image/*,video/*,.jpg,.jpeg,.png,.webp,.mp4,.webm,.mov"
                                className="sr-only"
                                onChange={(e) => handleUploadDriveFiles(e.target.files)}
                              />
                            </label>
                          </div>

                          {drive.loadingMedia ? (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {[1, 2, 3, 4].map((n) => (
                                <div key={n} className="h-28 animate-pulse border border-[#D9B56D]/30 bg-[#EFE3CF]" />
                              ))}
                            </div>
                          ) : drive.driveFiles.length === 0 ? (
                            <p className="border border-dashed border-[#D9B56D]/55 bg-[#FFFBF4] py-8 text-center font-body text-sm text-[#8A6B54]">
                              This folder is currently empty. Upload photos or videos above to display them in Chapters 03 and 04.
                            </p>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                              {drive.driveFiles.map((file) => {
                                const isVideo = file.mimeType.startsWith('video/');
                                const syncedItem = isVideo
                                  ? drive.driveVideos.find((v) => v.id === `drive-video-${file.id}`)
                                  : drive.drivePhotos.find((p) => p.id === `drive-photo-${file.id}`);
                                return (
                                  <div
                                    key={file.id}
                                    className="border border-[#D9B56D]/45 bg-white overflow-hidden"
                                  >
                                    <div className="aspect-square bg-[#EADBC3] flex items-center justify-center overflow-hidden">
                                      {syncedItem ? (
                                        isVideo ? (
                                          <video
                                            src={syncedItem.src}
                                            muted
                                            playsInline
                                            className="h-full w-full object-cover"
                                          />
                                        ) : (
                                          <img
                                            src={syncedItem.src}
                                            alt={file.name}
                                            className="h-full w-full object-cover"
                                          />
                                        )
                                      ) : (
                                        <span className="font-ui text-[10px] uppercase text-[#8A6B54]">
                                          {isVideo ? 'Video' : 'Photo'}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                                      <span className="truncate font-ui text-[11px] text-[#5A1E30]">
                                        {file.name}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteFile(file)}
                                        aria-label={`Delete ${file.name} from Google Drive`}
                                        className="text-[#8F1D2C] hover:opacity-70 cursor-pointer"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {tab === 'photos' && (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#D9B56D]/45 bg-[#FFFBF4] p-5">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#3D1120]">
                        Upload Local Gallery Photographs
                      </h3>
                      <p className="mt-1 font-body text-sm text-[#5A1E30]/80">
                        Select multiple JPG, JPEG, PNG, or WebP photographs at once — they arrange automatically inside Chapter 03.
                      </p>
                    </div>
                    <label className="inline-flex shrink-0 items-center gap-2 bg-[#3D1120] px-5 py-3 font-ui text-xs uppercase tracking-[0.16em] text-[#FFF4E9] hover:bg-[#5B1422] transition cursor-pointer">
                      <Upload className="h-4 w-4 text-[#F7C86E]" />
                      <span>{busy ? 'Saving…' : 'Select Photos'}</span>
                      <input
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp,image/*"
                        className="sr-only"
                        onChange={(e) => handleBulkPhotos(e.target.files)}
                      />
                    </label>
                  </div>

                  {media.uploadedPhotos.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {media.uploadedPhotos.map((item) => (
                        <div
                          key={item.id}
                          className="group relative overflow-hidden border border-[#D9B56D]/45 bg-white"
                        >
                          <div className="aspect-square w-full overflow-hidden bg-[#EADBC3]">
                            <img
                              src={item.src}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                            <span className="truncate font-ui text-[11px] text-[#5A1E30]">
                              {item.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => media.removeMedia(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[#8F1D2C] hover:opacity-70 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="py-8 text-center font-body text-sm text-[#8A6B54]">
                      No local photos uploaded yet. Select photos above or connect a Google Drive folder in the first tab.
                    </p>
                  )}
                </>
              )}

              {tab === 'videos' && (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#D9B56D]/45 bg-[#FFFBF4] p-5">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#3D1120]">
                        Upload Local Gallery Videos
                      </h3>
                      <p className="mt-1 font-body text-sm text-[#5A1E30]/80">
                        Select multiple MP4, WebM, or MOV video files — they appear automatically inside the Chapter 04 filmstrip.
                      </p>
                    </div>
                    <label className="inline-flex shrink-0 items-center gap-2 bg-[#211832] px-5 py-3 font-ui text-xs uppercase tracking-[0.16em] text-[#FFF4E9] hover:bg-[#352652] transition cursor-pointer">
                      <Upload className="h-4 w-4 text-[#F7C86E]" />
                      <span>{busy ? 'Saving…' : 'Select Videos'}</span>
                      <input
                        type="file"
                        multiple
                        accept=".mp4,.webm,.mov,video/*"
                        className="sr-only"
                        onChange={(e) => handleBulkVideos(e.target.files)}
                      />
                    </label>
                  </div>

                  {media.uploadedVideos.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {media.uploadedVideos.map((vid) => (
                        <div
                          key={vid.id}
                          className="flex items-center justify-between gap-3 border border-[#D9B56D]/45 bg-white p-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-14 w-24 shrink-0 overflow-hidden bg-[#140B1C]">
                              <video src={vid.src} muted playsInline className="h-full w-full object-cover" />
                            </div>
                            <span className="truncate font-display text-base font-medium text-[#3D1120]">
                              {vid.name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => media.removeMedia(vid.id)}
                            aria-label={`Remove ${vid.name}`}
                            className="p-2 text-[#8F1D2C] hover:opacity-70 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {storyConfig.chapter04.reels.map((clip) => {
                      const uploadedUrl = media.mediaUrls[clip.id];
                      const uploadedName = media.mediaNames[clip.id];
                      return (
                        <div
                          key={clip.id}
                          className="flex items-center justify-between gap-3 border border-[#D9B56D]/35 bg-white/80 p-3.5"
                        >
                          <div className="min-w-0">
                            <p className="font-display text-lg font-medium text-[#211832] truncate">
                              {clip.label}
                            </p>
                            <p className="truncate font-ui text-[11px] text-[#8A6B54]">
                              {uploadedName || clip.duration}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <label className="border border-[#211832]/30 bg-[#FAF1E4] px-3 py-1.5 font-ui text-[11px] uppercase tracking-wider text-[#211832] hover:bg-[#EFE0C7] cursor-pointer">
                              <span>{uploadedUrl ? 'Replace' : 'Attach'}</span>
                              <input
                                type="file"
                                accept=".mp4,.webm,.mov,video/*"
                                className="sr-only"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) media.uploadMedia(clip.id, f);
                                }}
                              />
                            </label>
                            {uploadedUrl && (
                              <button
                                type="button"
                                onClick={() => media.removeMedia(clip.id)}
                                aria-label={`Remove ${clip.label}`}
                                className="p-1.5 text-[#8F1D2C] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {tab === 'audio' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      id: 'audio-ambient',
                      title: 'Chapters 01–05 Background Track',
                      subtitle: 'Soft instrumental or favourite friendship song.',
                    },
                    {
                      id: 'audio-finale',
                      title: 'Chapter 06 Celebration Song',
                      subtitle: 'Plays gently during the twilight Grand Finale.',
                    },
                  ].map((track) => {
                    const uploadedUrl = media.mediaUrls[track.id];
                    const uploadedName = media.mediaNames[track.id];
                    return (
                      <div
                        key={track.id}
                        className="flex flex-col justify-between border border-[#D9B56D]/50 bg-white p-5"
                      >
                        <div>
                          <Music className="h-5 w-5 text-[#8F1D2C]" />
                          <h3 className="mt-3 font-display text-2xl font-semibold text-[#3D1120]">
                            {track.title}
                          </h3>
                          <p className="mt-1 font-body text-sm text-[#5A1E30]/80">{track.subtitle}</p>
                          {uploadedName && (
                            <p className="mt-2 truncate font-ui text-xs text-[#6D3B6E]">
                              Attached: {uploadedName}
                            </p>
                          )}
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                          <label className="flex-1 inline-flex items-center justify-center gap-2 border border-[#D9B56D] bg-[#FAF0E3] px-3 py-2 font-ui text-xs uppercase tracking-wider text-[#3D1120] hover:bg-[#F3E2CA] cursor-pointer">
                            <Upload className="h-3.5 w-3.5" />
                            <span>{uploadedUrl ? 'Replace Audio' : 'Choose Audio'}</span>
                            <input
                              type="file"
                              accept="audio/*"
                              className="sr-only"
                              onChange={(e) => handleAudioPick(track.id, e.target.files)}
                            />
                          </label>
                          {uploadedUrl && (
                            <button
                              type="button"
                              onClick={() => media.removeMedia(track.id)}
                              aria-label={`Remove ${track.title}`}
                              className="p-2 border border-[#8F1D2C]/30 text-[#8F1D2C] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Explicit Confirmation Dialog Before Deleting from Google Drive */}
            {confirmDeleteFile && (
              <div
                role="alertdialog"
                aria-modal="true"
                aria-label="Confirm Google Drive deletion"
                className="absolute inset-0 z-30 flex items-center justify-center bg-[#140B1C]/75 backdrop-blur-xs p-4"
              >
                <div className="w-full max-w-md border border-[#D9B56D]/60 bg-[#FFFBF4] p-6 shadow-2xl space-y-4">
                  <h3 className="font-display text-2xl font-semibold text-[#3D1120]">
                    Delete from Google Drive?
                  </h3>
                  <p className="font-body text-sm text-[#5A1E30]/90">
                    Are you sure you want to permanently delete &ldquo;{confirmDeleteFile.name}&rdquo; from your Google Drive folder? This action cannot be undone.
                  </p>
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteFile(null)}
                      className="border border-[#C39A56]/55 px-4 py-2 font-ui text-xs uppercase tracking-wider text-[#5A1E30] hover:bg-[#F8EFE0] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmedDriveDelete}
                      className="bg-[#8F1D2C] px-4 py-2 font-ui text-xs uppercase tracking-wider text-[#FFF4E9] hover:bg-[#6E1626] cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
