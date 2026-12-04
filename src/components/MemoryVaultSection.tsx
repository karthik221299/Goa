import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { User } from 'firebase/auth';
import {
  Camera,
  FolderOpen,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  LogOut,
  Info,
  RefreshCw,
} from 'lucide-react';
import { FRIENDS } from '../data/tripData';
import { FriendId, GoaMemory } from '../types';
import { StorybookCharacterHead } from './StorybookCharacters';
import {
  DEFAULT_SHARED_FOLDER_ID,
  DEFAULT_SHARED_FOLDER_URL,
  DriveMediaItem,
  fetchDriveMediaObjectUrl,
  initDriveAuth,
  isGoogleAuthConfigured,
  listDriveFolderMedia,
  openDriveFolderPicker,
  PickedDriveFolder,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  trashDriveFile,
  uploadFileToGoogleDrive,
} from '../utils/driveService';
import {
  deleteMemoryFromDB,
  fileToDataUrl,
  loadMemoriesFromDB,
  saveMemoryToDB,
} from '../utils/memoryStorage';

interface MemoryVaultSectionProps {
  selectedFriendId?: FriendId | null;
}

export const MemoryVaultSection: React.FC<MemoryVaultSectionProps> = ({
  selectedFriendId = null,
}) => {
  const [localMemories, setLocalMemories] = useState<GoaMemory[]>([]);
  const [driveMemories, setDriveMemories] = useState<GoaMemory[]>([]);
  const [loadingMemories, setLoadingMemories] = useState(true);
  const [loadingDrive, setLoadingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  // Track Drive media blob URLs for clean revocation on refresh/unmount
  const blobUrlsRef = useRef<string[]>([]);

  // Upload form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [author, setAuthor] = useState<string>(() => {
    const found = FRIENDS.find((f) => f.id === selectedFriendId);
    return found ? found.name : FRIENDS[0].name;
  });
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Google Drive Auth & Folder state (access token strictly in React state / memory, never localStorage)
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<PickedDriveFolder>({
    id: DEFAULT_SHARED_FOLDER_ID,
    name: 'Goa Shared Trip Album',
  });
  const [uploadToDrive, setUploadToDrive] = useState(true);
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  // Explicit delete confirmation dialog state
  const [confirmDeleteMem, setConfirmDeleteMem] = useState<GoaMemory | null>(null);
  const [deletingDriveFile, setDeletingDriveFile] = useState(false);

  const revokeDriveBlobs = () => {
    blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    blobUrlsRef.current = [];
  };

  const loadFolderFromDrive = useCallback(async (token: string, folderId: string) => {
    setLoadingDrive(true);
    setDriveError(null);
    try {
      const items: DriveMediaItem[] = await listDriveFolderMedia(token, folderId);
      const nextBlobs: string[] = [];

      const hydrated: GoaMemory[] = await Promise.all(
        items.map(async (item) => {
          let mediaUrl = '';
          try {
            mediaUrl = await fetchDriveMediaObjectUrl(token, item.id);
            nextBlobs.push(mediaUrl);
          } catch {
            mediaUrl = '';
          }
          return {
            id: `drive-${item.id}`,
            title: item.name.replace(/\.[^.]+$/, ''),
            caption: item.caption,
            author: item.author,
            mediaType: item.mediaType,
            dataUrl: mediaUrl,
            createdAt: item.createdTime,
            driveFileId: item.id,
            driveWebViewLink:
              item.webViewLink || `https://drive.google.com/file/d/${item.id}/view`,
          };
        })
      );

      revokeDriveBlobs();
      blobUrlsRef.current = nextBlobs;
      setDriveMemories(hydrated);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not read the shared Google Drive folder.';
      setDriveError(msg);
    } finally {
      setLoadingDrive(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    loadMemoriesFromDB().then((loaded) => {
      if (mounted) {
        setLocalMemories(loaded);
        setLoadingMemories(false);
      }
    });

    const unsub = initDriveAuth(
      (user, token) => {
        if (!mounted) return;
        setGoogleUser(user);
        setAccessToken(token);
        setUploadToDrive(true);
      },
      () => {
        if (!mounted) return;
        setGoogleUser(null);
        setAccessToken(null);
        setDriveMemories([]);
        revokeDriveBlobs();
      }
    );

    return () => {
      mounted = false;
      unsub();
      revokeDriveBlobs();
    };
  }, []);

  useEffect(() => {
    if (accessToken && selectedFolder?.id) {
      void loadFolderFromDrive(accessToken, selectedFolder.id);
    }
  }, [accessToken, selectedFolder.id, loadFolderFromDrive]);

  useEffect(() => {
    const found = FRIENDS.find((f) => f.id === selectedFriendId);
    if (found) {
      setAuthor(found.name);
    }
  }, [selectedFriendId]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Merge Drive folder photos & local-only snapshots cleanly without duplicate driveFileIds
  const memories = useMemo(() => {
    const driveIds = new Set(driveMemories.map((d) => d.driveFileId).filter(Boolean));
    const localOnly = localMemories.filter(
      (m) => !m.driveFileId || !driveIds.has(m.driveFileId)
    );
    return [...driveMemories, ...localOnly].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [driveMemories, localMemories]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setUploadStatus(null);
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setUploadStatus(null);
    setDriveError(null);
    try {
      const { user, accessToken: token } = await signInWithGoogleDrive();
      setGoogleUser(user);
      setAccessToken(token);
      setUploadToDrive(true);
      setUploadStatus({
        type: 'info',
        text: `Connected as ${user.email || 'Google user'}. Loading shared Goa folder...`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setUploadStatus({ type: 'error', text: msg });
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await signOutGoogleDrive();
    setGoogleUser(null);
    setAccessToken(null);
    setDriveMemories([]);
    revokeDriveBlobs();
    setDriveError(null);
  };

  const handlePickFolder = async () => {
    if (!accessToken) return;
    setUploadStatus(null);
    try {
      const folder = await openDriveFolderPicker(accessToken);
      if (folder) {
        setSelectedFolder(folder);
        setUploadToDrive(true);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not open Google Picker.';
      setUploadStatus({ type: 'error', text: msg });
    }
  };

  const handleResetDefaultFolder = () => {
    setSelectedFolder({
      id: DEFAULT_SHARED_FOLDER_ID,
      name: 'Goa Shared Trip Album',
    });
  };

  const handleSaveMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadStatus({ type: 'error', text: 'Please select a photo or video first.' });
      return;
    }

    setUploading(true);
    setUploadStatus(null);

    try {
      let driveFileId: string | undefined;
      let driveWebViewLink: string | undefined;

      if (uploadToDrive && accessToken) {
        const driveRes = await uploadFileToGoogleDrive(
          accessToken,
          selectedFile,
          selectedFolder.id,
          caption,
          author
        );
        driveFileId = driveRes.id;
        driveWebViewLink =
          driveRes.webViewLink || `https://drive.google.com/file/d/${driveRes.id}/view`;
      }

      const dataUrl = await fileToDataUrl(selectedFile);
      const isVideo = selectedFile.type.startsWith('video/');

      const newMemory: GoaMemory = {
        id: driveFileId ? `drive-${driveFileId}` : `mem-${Date.now()}`,
        title: selectedFile.name.replace(/\.[^.]+$/, ''),
        caption: caption.trim() || 'Captured somewhere along the Goa coast.',
        author,
        mediaType: isVideo ? 'video' : 'image',
        dataUrl,
        createdAt: new Date().toISOString(),
        driveFileId,
        driveWebViewLink,
      };

      if (!driveFileId) {
        await saveMemoryToDB(newMemory);
        setLocalMemories((prev) => [newMemory, ...prev]);
      } else if (accessToken) {
        // Immediately refresh Drive folder gallery so the newly uploaded photo appears synced
        await loadFolderFromDrive(accessToken, selectedFolder.id);
      }

      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setCaption('');

      setUploadStatus({
        type: 'success',
        text: driveFileId
          ? `Uploaded directly to Google Drive (${selectedFolder.name}) for all six friends.`
          : 'Saved as a local scrapbook preview in this browser (sign in with Google to save to the shared Drive folder).',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setUploadStatus({ type: 'error', text: msg });
    } finally {
      setUploading(false);
    }
  };

  const confirmLocalDeleteOnly = async () => {
    if (!confirmDeleteMem) return;
    await deleteMemoryFromDB(confirmDeleteMem.id);
    setLocalMemories((prev) => prev.filter((m) => m.id !== confirmDeleteMem.id));
    setConfirmDeleteMem(null);
  };

  const confirmDeleteWithDrive = async () => {
    if (!confirmDeleteMem) return;
    setDeletingDriveFile(true);
    try {
      if (confirmDeleteMem.driveFileId && accessToken) {
        await trashDriveFile(accessToken, confirmDeleteMem.driveFileId);
        setDriveMemories((prev) =>
          prev.filter((m) => m.driveFileId !== confirmDeleteMem.driveFileId)
        );
      }
      await deleteMemoryFromDB(confirmDeleteMem.id);
      setLocalMemories((prev) => prev.filter((m) => m.id !== confirmDeleteMem.id));
      setConfirmDeleteMem(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not remove file from Drive.';
      setUploadStatus({ type: 'error', text: msg });
      setConfirmDeleteMem(null);
    } finally {
      setDeletingDriveFile(false);
    }
  };

  const formatIST = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <section
      id="memories"
      className="py-16 sm:py-20 px-4 sm:px-8 border-t border-[#2A2420]/10 bg-[#FBF7F0] paper-grain"
    >
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#2A2420]/12">
          <div>
            <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
              Shared Google Drive Album
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-tight mt-1 tracking-tight">
              OUR LITTLE <span className="italic font-normal text-[#C46B4D]">MEMORIES</span>
            </h2>
            <p className="font-serif text-sm text-[#5C524B] mt-1.5 max-w-lg">
              Upload photos &amp; videos directly into our shared Goa Drive folder, and view every Polaroid uploaded by the six friends.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 self-start sm:self-end">
            <a
              href={DEFAULT_SHARED_FOLDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-sans uppercase tracking-[0.14em] text-[#5E8C9A] hover:text-[#2A2420] underline underline-offset-4"
            >
              <span>Open Drive Folder</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setShowSetupGuide((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-sans uppercase tracking-[0.14em] text-[#5C524B] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>{showSetupGuide ? 'Hide Permissions' : 'Drive Setup & Permissions'}</span>
            </button>
          </div>
        </div>

        {/* Clear Unauthenticated / Local-Fallback Banner */}
        {!accessToken && (
          <div className="mb-6 p-4 bg-[#F5EFE4] border border-[#C46B4D]/35 text-xs sm:text-sm font-serif text-[#2A2420] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="font-semibold text-[#C46B4D]">Google Drive not connected yet:</span>{' '}
              Sign in with Google on the right to view photos inside the shared Goa folder and upload directly to it. Without signing in, snapshots save only as local previews in this browser.
            </div>
            <a
              href={DEFAULT_SHARED_FOLDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-sans text-[11px] uppercase tracking-[0.14em] text-[#5E8C9A] underline underline-offset-4 shrink-0"
            >
              <span>View Folder</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}

        {showSetupGuide && (
          <div className="mb-8 postcard-surface p-5 text-xs sm:text-sm font-serif text-[#5C524B] space-y-2">
            <p className="font-semibold text-[#2A2420]">
              Required OAuth &amp; Shared Folder Permissions
            </p>
            <p>
              1. <strong>Shared Folder Access:</strong> On Google Drive folder{' '}
              <code className="font-mono text-[11px] bg-[#F5EFE4] px-1">
                1PFInK3RSaOowDV7zTvhTzWuQ6IR3TPdX
              </code>
              , click Share and grant <strong>Editor</strong> access to all 6 friends&rsquo; Gmail accounts so everyone can both view and upload photos.
            </p>
            <p>
              2. <strong>OAuth Test Users:</strong> While the GCP OAuth consent screen is in Testing mode, add all 6 friends&rsquo; emails as Test Users (or publish the OAuth app in Google Cloud Console).
            </p>
            <p>
              3. <strong>Token Safety:</strong> Google Sign-In keeps your OAuth access token strictly in session memory during this visit.
            </p>
          </div>
        )}

        {/* Two-Column Upload + Drive Connection Panel */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-12">
          <form
            onSubmit={handleSaveMemory}
            className="md:col-span-7 postcard-surface p-5 sm:p-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="memory-author"
                  className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5"
                >
                  Captured by
                </label>
                <select
                  id="memory-author"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                >
                  {FRIENDS.map((f) => (
                    <option key={f.id} value={f.name}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="memory-caption"
                  className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5"
                >
                  Handwritten caption
                </label>
                <input
                  id="memory-caption"
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="e.g., Sunset chai at Palolem"
                  className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                />
              </div>
            </div>

            {/* File Dropzone */}
            <label className="block border border-dashed border-[#2A2420]/30 hover:border-[#C46B4D] p-5 text-center cursor-pointer bg-[#FBF7F0]/60 transition-colors">
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFilePick}
                className="hidden"
              />
              {previewUrl && selectedFile ? (
                <div className="space-y-2">
                  {selectedFile.type.startsWith('video/') ? (
                    <video
                      src={previewUrl}
                      controls
                      className="max-h-56 mx-auto border border-[#2A2420]/20"
                    />
                  ) : (
                    <img
                      src={previewUrl}
                      alt="Selected memory preview"
                      className="max-h-56 mx-auto object-contain"
                    />
                  )}
                  <p className="text-xs font-sans text-[#5C524B]">{selectedFile.name}</p>
                </div>
              ) : (
                <div className="py-4 flex flex-col items-center gap-2 text-[#5C524B]">
                  <Camera className="w-6 h-6 text-[#C46B4D]" />
                  <span className="font-serif italic text-base text-[#2A2420]">
                    Tap to choose a photo or video from your phone
                  </span>
                  <span className="font-sans text-[11px] uppercase tracking-[0.14em] text-[#5C524B]/80">
                    PNG, JPG, HEIC, MP4, MOV
                  </span>
                </div>
              )}
            </label>

            {accessToken && (
              <label className="flex items-center gap-2.5 text-sm font-serif text-[#2A2420] cursor-pointer">
                <input
                  type="checkbox"
                  checked={uploadToDrive}
                  onChange={(e) => setUploadToDrive(e.target.checked)}
                  className="w-4 h-4 accent-[#5E8C9A]"
                />
                <span>Upload to Google Drive folder: {selectedFolder.name}</span>
              </label>
            )}

            {uploadStatus && (
              <div
                role="status"
                className={`flex items-start gap-2 p-3 text-xs font-serif border ${
                  uploadStatus.type === 'success'
                    ? 'bg-[#E9F0E8] text-[#2A3B28] border-[#7A8E78]/40'
                    : uploadStatus.type === 'error'
                    ? 'bg-[#F8EAE6] text-[#6B2B1B] border-[#C46B4D]/40'
                    : 'bg-[#E6EFF2] text-[#233F48] border-[#5E8C9A]/40'
                }`}
              >
                {uploadStatus.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{uploadStatus.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#2A2420] hover:bg-[#3F3630] disabled:bg-[#2A2420]/30 text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.18em] transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {uploading
                  ? 'Uploading...'
                  : accessToken && uploadToDrive
                  ? 'Upload to Shared Drive'
                  : 'Save Local Preview'}
              </span>
            </button>
          </form>

          {/* Google Drive Connection Column */}
          <div className="md:col-span-5 postcard-surface p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#5E8C9A]">
                Target Drive Folder
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#2A2420] mt-1">
                Goa Shared Album
              </h3>
              <p className="font-serif text-sm text-[#5C524B] mt-2 leading-relaxed">
                Connected directly to the crew&rsquo;s shared Google Drive folder so everyone sees and adds trip photos in one place.
              </p>
            </div>

            {!isGoogleAuthConfigured() ? (
              <p className="text-xs font-serif text-[#5C524B] bg-[#F5EFE4] border border-[#2A2420]/10 p-3">
                Google Drive credentials are not configured here. Local scrapbook previews remain active.
              </p>
            ) : !accessToken ? (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={signingIn}
                  className="gsi-material-button"
                >
                  <div className="gsi-material-button-content-wrapper">
                    <div className="gsi-material-button-icon">
                      <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                      </svg>
                    </div>
                    <span>{signingIn ? 'Connecting...' : 'Sign in with Google'}</span>
                  </div>
                </button>
                <p className="text-xs font-serif italic text-[#5C524B]">
                  Sign in to load &amp; upload inside folder <code className="font-mono text-[10px]">...IR3TPdX</code>.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-[#FBF7F0] border border-[#2A2420]/15 p-3 text-xs font-serif space-y-1">
                  <div className="font-semibold text-[#2A2420]">
                    Signed in: {googleUser?.email || 'Google Account'}
                  </div>
                  <div className="text-[#5C524B]">Folder: {selectedFolder.name}</div>
                </div>

                {driveError && (
                  <div className="p-2.5 bg-[#F8EAE6] border border-[#C46B4D]/40 text-xs font-serif text-[#6B2B1B]">
                    {driveError}. Ensure your account has Editor/Viewer access on the shared Drive folder.
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => loadFolderFromDrive(accessToken, selectedFolder.id)}
                    disabled={loadingDrive}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans uppercase tracking-[0.14em] bg-[#2A2420] text-[#FBF7F0] cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingDrive ? 'animate-spin' : ''}`} />
                    <span>{loadingDrive ? 'Loading...' : 'Refresh'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePickFolder}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-sans uppercase tracking-[0.14em] bg-[#5E8C9A] hover:bg-[#4f7a87] text-[#FBF7F0] cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Switch Folder</span>
                  </button>

                  {selectedFolder.id !== DEFAULT_SHARED_FOLDER_ID && (
                    <button
                      type="button"
                      onClick={handleResetDefaultFolder}
                      className="px-3 py-2 text-xs font-sans uppercase tracking-[0.12em] text-[#C46B4D] border border-[#C46B4D]/30 cursor-pointer"
                    >
                      Use Goa Shared Folder
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleGoogleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-sans uppercase tracking-[0.14em] text-[#5C524B] hover:text-[#2A2420] border border-[#2A2420]/20 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Disconnect</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Polaroid Scrapbook Display */}
        {loadingMemories || loadingDrive ? (
          <p className="font-serif italic text-sm text-[#5C524B] py-8 text-center">
            {loadingDrive ? 'Fetching photos from our shared Google Drive folder...' : 'Opening scrapbook...'}
          </p>
        ) : memories.length === 0 ? (
          <div className="border-y border-[#2A2420]/12 py-12 text-center">
            <p className="font-display italic text-2xl text-[#2A2420]">
              This scrapbook page awaits its first photograph.
            </p>
            <p className="font-serif text-sm text-[#5C524B] mt-1">
              Sign in with Google to view the shared Drive album or upload a photo above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {memories.map((mem, idx) => (
              <motion.article
                key={mem.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35 }}
                whileHover={{ rotate: 0, y: -3 }}
                style={{ rotate: `${idx % 2 === 0 ? -1.1 : 1.1}deg` }}
                className="relative postcard-surface p-3.5 pb-4 flex flex-col justify-between"
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-3.5 washi-tape pointer-events-none"
                />
                <div>
                  <div className="overflow-hidden bg-[#F3EBD9] aspect-[4/3] mb-3 flex items-center justify-center">
                    {!mem.dataUrl ? (
                      <div className="p-4 text-center text-xs font-serif text-[#5C524B]">
                        Preview unavailable — open in Drive
                      </div>
                    ) : mem.mediaType === 'video' ? (
                      <video
                        src={mem.dataUrl}
                        controls
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={mem.dataUrl}
                        alt={mem.caption}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  <p className="font-script text-xl text-[#2A2420] leading-snug">
                    {mem.caption}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] font-sans text-[#5C524B] mt-1.5">
                    {(() => {
                      const matchedFriend = FRIENDS.find(
                        (f) => f.name.toLowerCase() === (mem.author || '').trim().toLowerCase()
                      );
                      return matchedFriend ? (
                        <div className="w-6 h-6 rounded-full bg-[#FBF7F0] border border-[#2A2420]/15 flex items-center justify-center shrink-0">
                          <StorybookCharacterHead id={matchedFriend.id} size={18} />
                        </div>
                      ) : null;
                    })()}
                    <span>{mem.author}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatIST(mem.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#2A2420]/10 text-xs font-sans">
                  {mem.driveWebViewLink ? (
                    <a
                      href={mem.driveWebViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#5E8C9A] hover:underline"
                    >
                      <span>On Google Drive</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-[#5C524B]/80 italic font-serif">
                      Local preview
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setConfirmDeleteMem(mem)}
                    className="inline-flex items-center gap-1 text-[#5C524B]/70 hover:text-[#C46B4D] p-1 cursor-pointer"
                    title="Remove memory"
                    aria-label="Remove memory"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Confirmation Dialog */}
        {confirmDeleteMem && (
          <div className="fixed inset-0 z-50 bg-[#2A2420]/45 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="postcard-surface p-6 max-w-sm w-full space-y-4">
              <h4 className="font-display text-xl font-semibold text-[#2A2420]">
                Remove this memory?
              </h4>
              <p className="font-serif text-sm text-[#5C524B]">
                {confirmDeleteMem.driveFileId
                  ? 'This memory lives in our shared Google Drive album. Choose whether to hide it locally or move it to Drive Trash.'
                  : 'This removes the local preview from your browser scrapbook.'}
              </p>
              <div className="flex flex-wrap justify-end gap-2 font-sans text-xs uppercase tracking-[0.12em]">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteMem(null)}
                  className="px-4 py-2 text-[#5C524B] border border-[#2A2420]/20 cursor-pointer"
                >
                  Cancel
                </button>
                {!confirmDeleteMem.driveFileId ? (
                  <button
                    type="button"
                    onClick={confirmLocalDeleteOnly}
                    className="px-4 py-2 bg-[#C46B4D] text-[#FBF7F0] cursor-pointer"
                  >
                    Remove
                  </button>
                ) : (
                  accessToken && (
                    <button
                      type="button"
                      disabled={deletingDriveFile}
                      onClick={confirmDeleteWithDrive}
                      className="px-4 py-2 bg-[#C46B4D] text-[#FBF7F0] cursor-pointer"
                    >
                      {deletingDriveFile ? 'Trashing...' : 'Move to Drive Trash'}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
