import React, { useEffect, useState } from 'react';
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
} from 'lucide-react';
import { FRIENDS } from '../data/tripData';
import { GoaMemory } from '../types';
import {
  initDriveAuth,
  isGoogleAuthConfigured,
  openDriveFolderPicker,
  PickedDriveFolder,
  signInWithGoogleDrive,
  signOutGoogleDrive,
  uploadFileToGoogleDrive,
} from '../utils/driveService';
import {
  deleteMemoryFromDB,
  fileToDataUrl,
  loadMemoriesFromDB,
  saveMemoryToDB,
} from '../utils/memoryStorage';

export const MemoryVaultSection: React.FC = () => {
  const [memories, setMemories] = useState<GoaMemory[]>([]);
  const [loadingMemories, setLoadingMemories] = useState(true);

  // Upload form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [author, setAuthor] = useState<string>(FRIENDS[0].name);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Google Drive Auth & Picker state (access token strictly in React state / memory, never localStorage)
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<PickedDriveFolder | null>(null);
  const [uploadToDrive, setUploadToDrive] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  // Explicit delete confirmation dialog state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    loadMemoriesFromDB().then((loaded) => {
      if (mounted) {
        setMemories(loaded);
        setLoadingMemories(false);
      }
    });

    const unsub = initDriveAuth(
      (user, token) => {
        if (!mounted) return;
        setGoogleUser(user);
        setAccessToken(token);
      },
      () => {
        if (!mounted) return;
        setGoogleUser(null);
        setAccessToken(null);
        setUploadToDrive(false);
      }
    );

    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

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
    try {
      const { user, accessToken: token } = await signInWithGoogleDrive();
      setGoogleUser(user);
      setAccessToken(token);
      setUploadToDrive(true);
      setUploadStatus({
        type: 'info',
        text: `Signed in as ${user.email || 'Google user'}. Choose a Drive folder or upload directly.`,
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
    setSelectedFolder(null);
    setUploadToDrive(false);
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

      if (uploadToDrive) {
        if (!accessToken) {
          throw new Error('Sign in with Google before uploading to Google Drive.');
        }
        const driveRes = await uploadFileToGoogleDrive(
          accessToken,
          selectedFile,
          selectedFolder?.id || null,
          caption
        );
        driveFileId = driveRes.id;
        driveWebViewLink = driveRes.webViewLink;
      }

      const dataUrl = await fileToDataUrl(selectedFile);
      const isVideo = selectedFile.type.startsWith('video/');

      const newMemory: GoaMemory = {
        id: `mem-${Date.now()}`,
        title: selectedFile.name.replace(/\.[^.]+$/, ''),
        caption: caption.trim() || 'Captured somewhere along the Goa coast.',
        author,
        mediaType: isVideo ? 'video' : 'image',
        dataUrl,
        createdAt: new Date().toISOString(),
        driveFileId,
        driveWebViewLink,
      };

      await saveMemoryToDB(newMemory);
      setMemories((prev) => [newMemory, ...prev]);

      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setCaption('');

      setUploadStatus({
        type: 'success',
        text: driveFileId
          ? `Uploaded to Google Drive${selectedFolder ? ` (${selectedFolder.name})` : ''} and saved to your scrapbook.`
          : 'Saved locally to your browser scrapbook.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setUploadStatus({ type: 'error', text: msg });
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    if (!confirmDeleteId) return;
    await deleteMemoryFromDB(confirmDeleteId);
    setMemories((prev) => prev.filter((m) => m.id !== confirmDeleteId));
    setConfirmDeleteId(null);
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
    <section id="memories" className="py-20 px-5 sm:px-8 border-t border-[#2A2420]/10 bg-[#FBF7F0] paper-grain">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#2A2420]/12">
          <div>
            <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
              Scrapbook &amp; Archive
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-tight mt-1 tracking-tight">
              OUR LITTLE <span className="italic font-normal text-[#C46B4D]">MEMORIES</span>
            </h2>
            <p className="font-serif text-sm text-[#5C524B] mt-2 max-w-lg">
              Drop photos or short clips from the trip into this scrapbook, or connect Google Drive to store them in a shared folder.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSetupGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-sans uppercase tracking-[0.16em] text-[#5C524B] hover:text-[#2A2420] underline underline-offset-4 self-start cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
            <span>{showSetupGuide ? 'Hide Drive Note' : 'About Google Drive'}</span>
          </button>
        </div>

        {showSetupGuide && (
          <div className="mb-8 postcard-surface p-5 text-xs sm:text-sm font-serif text-[#5C524B] space-y-2">
            <p className="font-semibold text-[#2A2420]">
              How Google Drive &amp; Google Picker work here
            </p>
            <p>
              1. Sign in with Google to permit uploading files and browsing your Drive folders. Tokens stay strictly in session memory.
            </p>
            <p>
              2. Pick a shared folder with Google Picker, or save memories locally inside this browser&apos;s scrapbook anytime.
            </p>
          </div>
        )}

        {/* Editorial Two-Column Upload + Drive Stationery Panel */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-14">
          <form
            onSubmit={handleSaveMemory}
            className="md:col-span-7 postcard-surface p-5 sm:p-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="memory-author" className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5">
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
                <label htmlFor="memory-caption" className="block font-sans text-[11px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5">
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
                    Select a photograph or clip to tuck inside
                  </span>
                  <span className="font-sans text-[11px] uppercase tracking-[0.14em] text-[#5C524B]/80">
                    PNG, JPG, MP4, MOV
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
                <span>
                  Also save to Google Drive
                  {selectedFolder ? ` (${selectedFolder.name})` : ' (My Drive)'}
                </span>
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#2A2420] hover:bg-[#3F3630] disabled:bg-[#2A2420]/30 text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.18em] transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Saving...' : 'Save to Scrapbook'}</span>
            </button>
          </form>

          {/* Google Drive Connection Column */}
          <div className="md:col-span-5 postcard-surface p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#5E8C9A]">
                Shared Folder
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#2A2420] mt-1">
                Google Drive Album
              </h3>
              <p className="font-serif text-sm text-[#5C524B] mt-2 leading-relaxed">
                Connect your Google account to pick a shared Drive folder for full-resolution trip photos and videos.
              </p>
            </div>

            {!isGoogleAuthConfigured() ? (
              <p className="text-xs font-serif text-[#5C524B] bg-[#F5EFE4] border border-[#2A2420]/10 p-3">
                Google Drive credentials are not configured in this environment. Local scrapbook uploads remain active.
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
                  Without signing in, uploads remain saved locally in this browser.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-[#FBF7F0] border border-[#2A2420]/15 p-3 text-xs font-serif space-y-1">
                  <div className="font-semibold text-[#2A2420]">
                    Connected: {googleUser?.email || 'Google Account'}
                  </div>
                  <div className="text-[#5C524B]">
                    Folder: {selectedFolder ? selectedFolder.name : 'My Drive (Root)'}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handlePickFolder}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-sans uppercase tracking-[0.14em] bg-[#5E8C9A] hover:bg-[#4f7a87] text-[#FBF7F0] cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Choose Folder</span>
                  </button>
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
        {loadingMemories ? (
          <p className="font-serif italic text-sm text-[#5C524B] py-8 text-center">Opening scrapbook...</p>
        ) : memories.length === 0 ? (
          <div className="border-y border-[#2A2420]/12 py-12 text-center">
            <p className="font-display italic text-2xl text-[#2A2420]">
              This scrapbook page awaits its first photograph.
            </p>
            <p className="font-serif text-sm text-[#5C524B] mt-1">
              Upload a snapshot or video above to pin it here like a polaroid.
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
                style={{ rotate: `${idx % 2 === 0 ? -1.2 : 1.2}deg` }}
                className="relative postcard-surface p-3.5 pb-4 flex flex-col justify-between"
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-3.5 washi-tape pointer-events-none"
                />
                <div>
                  <div className="overflow-hidden bg-[#F3EBD9] aspect-[4/3] mb-3">
                    {mem.mediaType === 'video' ? (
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

                  <p className="font-script text-xl text-[#2A2420] leading-snug">{mem.caption}</p>
                  <div className="flex items-center gap-1.5 text-[11px] font-sans text-[#5C524B] mt-1">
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
                      <span>Open in Drive</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-[#5C524B]/80 italic font-serif">Saved locally</span>
                  )}

                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(mem.id)}
                    className="inline-flex items-center gap-1 text-[#5C524B]/70 hover:text-[#C46B4D] p-1 cursor-pointer"
                    title="Remove memory"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Confirmation Dialog */}
        {confirmDeleteId && (
          <div className="fixed inset-0 z-50 bg-[#2A2420]/45 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="postcard-surface p-6 max-w-sm w-full space-y-4">
              <h4 className="font-display text-xl font-semibold text-[#2A2420]">
                Remove this memory?
              </h4>
              <p className="font-serif text-sm text-[#5C524B]">
                This removes it from your browser scrapbook. Any copy already uploaded to Google Drive remains safely in Drive.
              </p>
              <div className="flex justify-end gap-3 font-sans text-xs uppercase tracking-[0.14em]">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-4 py-2 text-[#5C524B] border border-[#2A2420]/20 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-[#C46B4D] text-[#FBF7F0] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
