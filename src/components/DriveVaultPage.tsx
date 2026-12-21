import { useState, useEffect, useRef, useCallback, FormEvent, DragEvent } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  Folder,
  FolderPlus,
  Upload,
  Search,
  RefreshCw,
  LogOut,
  FileText,
  Image as ImageIcon,
  Film,
  Music,
  File as FileIcon,
  Download,
  ExternalLink,
  Pencil,
  Trash2,
  ChevronRight,
  AlertCircle,
  Loader2,
  X,
  HardDrive,
} from 'lucide-react';
import {
  initAuth,
  googleSignIn,
  logoutGoogle,
  clearAccessToken,
} from '../lib/googleAuth';
import {
  DriveFile,
  DriveApiError,
  listDriveFiles,
  createDriveFolder,
  uploadFileToDrive,
  renameDriveFile,
  moveDriveFileToTrash,
  downloadDriveFileBlob,
  isFolder,
  formatBytes,
} from '../lib/googleDrive';
import { BrandLogo } from './BrandLogo';
import { GoogleSignInButton } from './GoogleSignInButton';

interface DriveVaultPageProps {
  onBackHome: () => void;
  onOpenVideo: () => void;
}

type MimeFilter = 'all' | 'folders' | 'images' | 'videos' | 'audio' | 'documents';

interface FolderCrumb {
  id: string;
  name: string;
}

const FILTERS: { value: MimeFilter; label: string }[] = [
  { value: 'all', label: 'All Files' },
  { value: 'folders', label: 'Folders' },
  { value: 'images', label: 'Photos' },
  { value: 'videos', label: 'Videos' },
  { value: 'audio', label: 'Audio' },
  { value: 'documents', label: 'Docs & PDF' },
];

function getFileIcon(mimeType: string) {
  if (mimeType === 'application/vnd.google-apps.folder') {
    return <Folder className="w-5 h-5 text-[#C9A227] shrink-0" />;
  }
  if (mimeType.startsWith('image/')) {
    return <ImageIcon className="w-5 h-5 text-[#DFB83A] shrink-0" />;
  }
  if (mimeType.startsWith('video/')) {
    return <Film className="w-5 h-5 text-[#25D366] shrink-0" />;
  }
  if (mimeType.startsWith('audio/')) {
    return <Music className="w-5 h-5 text-[#9EC5FE] shrink-0" />;
  }
  if (
    mimeType === 'application/pdf' ||
    mimeType.includes('document') ||
    mimeType.includes('spreadsheet') ||
    mimeType.includes('presentation') ||
    mimeType === 'text/plain'
  ) {
    return <FileText className="w-5 h-5 text-[#CFCAC0] shrink-0" />;
  }
  return <FileIcon className="w-5 h-5 text-[#A9A49A] shrink-0" />;
}

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function DriveVaultPage({
  onBackHome,
  onOpenVideo,
}: DriveVaultPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [breadcrumbs, setBreadcrumbs] = useState<FolderCrumb[]>([
    { id: 'root', name: 'My Drive' },
  ]);
  const [mimeFilter, setMimeFilter] = useState<MimeFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Modals requiring explicit user action / confirmation
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [folderBusy, setFolderBusy] = useState(false);

  const [renameTarget, setRenameTarget] = useState<DriveFile | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [renameBusy, setRenameBusy] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DriveFile | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const currentFolder = breadcrumbs[breadcrumbs.length - 1];

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleAuthExpired = useCallback((message?: string) => {
    clearAccessToken();
    setToken(null);
    setNeedsAuth(true);
    setAuthNotice(
      message || 'Your Google Drive session expired. Please sign in again.'
    );
  }, []);

  const fetchFiles = useCallback(async () => {
    if (!token) return;
    setLoadingFiles(true);
    setErrorMsg(null);
    try {
      const results = await listDriveFiles({
        token,
        folderId: currentFolder.id,
        searchQuery: appliedSearch,
        mimeFilter,
      });
      setFiles(results);
    } catch (err: unknown) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to load files from Google Drive.'
      );
    } finally {
      setLoadingFiles(false);
    }
  }, [token, currentFolder.id, appliedSearch, mimeFilter, handleAuthExpired]);

  useEffect(() => {
    if (token && !needsAuth) {
      fetchFiles();
    }
  }, [token, needsAuth, fetchFiles]);

  const showTempNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
    } catch (err: unknown) {
      console.error('Google Drive sign-in error:', err);
      setAuthNotice(
        'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutGoogle();
    setUser(null);
    setToken(null);
    setFiles([]);
    setBreadcrumbs([{ id: 'root', name: 'My Drive' }]);
    setNeedsAuth(true);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAppliedSearch(searchInput.trim());
  };

  const handleOpenFolder = (folder: DriveFile) => {
    setAppliedSearch('');
    setSearchInput('');
    setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
  };

  const handleCrumbClick = (idx: number) => {
    setAppliedSearch('');
    setSearchInput('');
    setBreadcrumbs((prev) => prev.slice(0, idx + 1));
  };

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!token || !fileList || fileList.length === 0) return;
    setIsUploading(true);
    setErrorMsg(null);
    let uploadedCount = 0;
    try {
      for (const file of Array.from(fileList)) {
        await uploadFileToDrive(
          token,
          file,
          file.name,
          file.type || 'application/octet-stream',
          currentFolder.id
        );
        uploadedCount += 1;
      }
      showTempNotice(
        `Uploaded ${uploadedCount} ${uploadedCount === 1 ? 'file' : 'files'} to ${currentFolder.name}.`
      );
      await fetchFiles();
    } catch (err: unknown) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to upload file to Google Drive.'
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!token || needsAuth) return;
    handleUploadFiles(e.dataTransfer.files);
  };

  const handleCreateFolderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!token || !trimmed) return;
    setFolderBusy(true);
    setErrorMsg(null);
    try {
      await createDriveFolder(token, trimmed, currentFolder.id);
      setNewFolderName('');
      setShowFolderModal(false);
      showTempNotice(`Folder "${trimmed}" created.`);
      await fetchFiles();
    } catch (err: unknown) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not create folder.'
      );
    } finally {
      setFolderBusy(false);
    }
  };

  const handleRenameSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = renameValue.trim();
    if (!token || !renameTarget || !trimmed) return;
    setRenameBusy(true);
    setErrorMsg(null);
    try {
      await renameDriveFile(token, renameTarget.id, trimmed);
      showTempNotice(`Renamed "${renameTarget.name}" to "${trimmed}".`);
      setRenameTarget(null);
      setRenameValue('');
      await fetchFiles();
    } catch (err: unknown) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not rename item.'
      );
    } finally {
      setRenameBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!token || !deleteTarget) return;
    setDeleteBusy(true);
    setErrorMsg(null);
    try {
      await moveDriveFileToTrash(token, deleteTarget.id);
      showTempNotice(`Moved "${deleteTarget.name}" to Google Drive Trash.`);
      setDeleteTarget(null);
      await fetchFiles();
    } catch (err: unknown) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not move item to trash.'
      );
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleDownload = async (file: DriveFile) => {
    if (!token) return;
    setErrorMsg(null);
    try {
      const { blob, filename } = await downloadDriveFileBlob(token, file);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      if (err instanceof DriveApiError && err.status === 401) {
        handleAuthExpired();
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to download file.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#F5F3EE] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#080808]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Return to Crisp International Properties home"
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] rounded-sm"
          >
            <BrandLogo size="sm" />
          </button>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenVideo}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#E5E2DB] hover:text-[#C9A227] border border-white/15 hover:border-[#C9A227]/50 rounded-full transition-colors whitespace-nowrap"
            >
              <Film className="w-3.5 h-3.5" />
              Promo Video
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#080808] bg-[#C9A227] hover:bg-[#DFB83A] rounded-full transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Full Website
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* Checking Auth Spinner */}
        {isCheckingAuth && (
          <div className="py-32 flex flex-col items-center justify-center gap-4 text-[#A9A49A]">
            <Loader2 className="w-7 h-7 animate-spin text-[#C9A227]" />
            <p className="text-sm">Checking Google Drive connection...</p>
          </div>
        )}

        {/* Signed-Out Connect Screen (no fake/seeded Drive data) */}
        {!isCheckingAuth && needsAuth && (
          <div className="max-w-xl mx-auto my-10 sm:my-16 p-8 sm:p-12 bg-[#111110] border border-[#C9A227]/30 text-center space-y-6">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#C9A227]/12 border border-[#C9A227]/35 flex items-center justify-center text-[#C9A227]">
              <HardDrive className="w-7 h-7 stroke-[1.5]" />
            </div>

            <div>
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C9A227] mb-2">
                Property Document Vault
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F3EE]">
                Connect Google Drive
              </h1>
              <p className="mt-3 text-sm text-[#A9A49A] leading-relaxed">
                Sign in with Google to browse, upload, organize, and manage your
                Crisp International Properties brochures, title deeds, listing
                photos, and exported promo videos directly inside Google Drive.
              </p>
            </div>

            {authNotice && (
              <div
                role="alert"
                className="px-4 py-3 text-xs text-[#F5D6C6] bg-[#2D1812] border border-[#9E4E34]/50 rounded-sm text-left"
              >
                {authNotice}
              </div>
            )}

            <div className="pt-2">
              <GoogleSignInButton
                onClick={handleLogin}
                disabled={isLoggingIn}
              />
            </div>

            <p className="text-xs text-[#8E8980] leading-relaxed">
              Your Google Drive files are accessed only after you sign in and
              are never stored outside your Google account.
            </p>
          </div>
        )}

        {/* Authenticated Real Google Drive Workspace */}
        {!isCheckingAuth && !needsAuth && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`space-y-6 transition-colors ${
              isDragging ? 'ring-2 ring-[#C9A227] ring-offset-8 ring-offset-[#080808]' : ''
            }`}
          >
            {/* Top Workspace Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10">
              <div>
                <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C9A227] mb-2">
                  Connected to Google Drive
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F3EE] leading-tight">
                  Property Document Vault
                </h1>
                {user && (
                  <p className="mt-2 text-xs text-[#A9A49A]">
                    Signed in as{' '}
                    <span className="text-[#F5F3EE] font-medium">
                      {user.displayName || user.email}
                    </span>
                    {user.displayName && user.email ? ` · ${user.email}` : ''}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => handleUploadFiles(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#080808] bg-[#C9A227] hover:bg-[#DFB83A] rounded-full transition-colors whitespace-nowrap disabled:opacity-60"
                >
                  {isUploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  {isUploading ? 'Uploading...' : 'Upload Files'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNewFolderName('');
                    setShowFolderModal(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#F5F3EE] border border-white/20 hover:border-[#C9A227] hover:text-[#DFB83A] rounded-full transition-colors whitespace-nowrap"
                >
                  <FolderPlus className="w-4 h-4" />
                  New Folder
                </button>

                <button
                  type="button"
                  onClick={fetchFiles}
                  disabled={loadingFiles}
                  aria-label="Refresh files"
                  className="w-10 h-10 rounded-full border border-white/15 hover:border-[#C9A227] text-[#F5F3EE] flex items-center justify-center transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingFiles ? 'animate-spin' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#CFCAC0] border border-white/15 hover:border-red-400/60 hover:text-red-300 rounded-full transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>

            {/* Notices */}
            {statusNotice && (
              <div className="px-4 py-3 text-sm text-[#D8F3E2] bg-[#10261A] border border-[#25D366]/40 rounded-sm">
                {statusNotice}
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 text-sm text-[#F5D6C6] bg-[#2D1812] border border-[#9E4E34]/50 rounded-sm"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#E88A65]" />
                  <span>{errorMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={fetchFiles}
                  className="px-3.5 py-1.5 text-xs font-semibold text-[#080808] bg-[#C9A227] rounded-full whitespace-nowrap shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Breadcrumbs + Search + Filter Bar */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <nav
                  aria-label="Folder breadcrumbs"
                  className="flex items-center gap-1.5 text-sm overflow-x-auto pb-1"
                >
                  {breadcrumbs.map((crumb, idx) => (
                    <div key={crumb.id} className="flex items-center gap-1.5 shrink-0">
                      {idx > 0 && (
                        <ChevronRight className="w-4 h-4 text-white/30" />
                      )}
                      <button
                        type="button"
                        onClick={() => handleCrumbClick(idx)}
                        className={`px-2 py-1 rounded-sm transition-colors ${
                          idx === breadcrumbs.length - 1
                            ? 'text-[#C9A227] font-semibold'
                            : 'text-[#CFCAC0] hover:text-white'
                        }`}
                      >
                        {crumb.name}
                      </button>
                    </div>
                  ))}
                  {appliedSearch && (
                    <span className="text-xs text-[#A9A49A] ml-2">
                      · Search: “{appliedSearch}”
                    </span>
                  )}
                </nav>

                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center gap-2 w-full md:w-auto"
                >
                  <div className="relative flex-1 md:w-72">
                    <Search className="w-4 h-4 text-[#8E8980] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Search Drive files..."
                      className="w-full pl-10 pr-8 py-2 text-sm bg-[#111110] text-[#F5F3EE] placeholder:text-[#6E6A62] border border-white/15 focus:border-[#C9A227] focus:outline-none rounded-full"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setSearchInput('');
                          setAppliedSearch('');
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A9A49A] hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-[#F5F3EE] border border-white/20 hover:border-[#C9A227] rounded-full whitespace-nowrap"
                  >
                    Search
                  </button>
                </form>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10">
                {FILTERS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setMimeFilter(item.value)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 transition-colors ${
                      mimeFilter === item.value
                        ? 'bg-[#C9A227] text-[#080808]'
                        : 'text-[#CFCAC0] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Drag hint banner */}
            {isDragging && (
              <div className="py-6 text-center bg-[#C9A227]/15 border border-dashed border-[#C9A227] text-sm font-medium text-[#DFB83A]">
                Drop files here to upload into {currentFolder.name}
              </div>
            )}

            {/* File Listing Table / Skeleton / Empty State */}
            <div className="bg-[#111110] border border-white/10 overflow-hidden">
              {loadingFiles ? (
                <div className="divide-y divide-white/8">
                  {[0, 1, 2, 3, 4].map((row) => (
                    <div
                      key={row}
                      className="px-6 py-4 flex items-center justify-between gap-4 animate-pulse"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-5 h-5 rounded-sm bg-white/10" />
                        <div className="h-3.5 w-48 max-w-full rounded-sm bg-white/10" />
                      </div>
                      <div className="h-3 w-20 rounded-sm bg-white/10 hidden sm:block" />
                      <div className="h-3 w-24 rounded-sm bg-white/10 hidden md:block" />
                    </div>
                  ))}
                </div>
              ) : files.length === 0 ? (
                <div className="py-20 px-6 text-center space-y-4">
                  <Folder className="w-10 h-10 mx-auto text-[#C9A227]/60 stroke-[1.4]" />
                  <h2 className="font-display text-2xl font-semibold text-[#F5F3EE]">
                    {appliedSearch ? 'No Matching Files Found' : 'This Folder Is Empty'}
                  </h2>
                  <p className="text-sm text-[#A9A49A] max-w-md mx-auto">
                    {appliedSearch
                      ? `Nothing in Google Drive matched "${appliedSearch}".`
                      : 'Upload listing photos, PDF brochures, title documents, or create a folder to organize your property files.'}
                  </p>
                  {!appliedSearch && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#080808] bg-[#C9A227] hover:bg-[#DFB83A] rounded-full"
                    >
                      <Upload className="w-4 h-4" />
                      Upload First File
                    </button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-xs text-[#A9A49A]">
                        <th className="py-3.5 px-5 font-medium">Name</th>
                        <th className="py-3.5 px-4 font-medium hidden sm:table-cell">
                          Size
                        </th>
                        <th className="py-3.5 px-4 font-medium hidden md:table-cell">
                          Modified
                        </th>
                        <th className="py-3.5 px-5 font-medium text-right">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8 text-sm">
                      {files.map((file) => {
                        const folder = isFolder(file);
                        return (
                          <tr
                            key={file.id}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            <td className="py-3.5 px-5">
                              {folder ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenFolder(file)}
                                  className="inline-flex items-center gap-3 text-[#F5F3EE] hover:text-[#DFB83A] font-medium text-left"
                                >
                                  {getFileIcon(file.mimeType)}
                                  <span className="truncate max-w-[240px] sm:max-w-[380px]">
                                    {file.name}
                                  </span>
                                </button>
                              ) : (
                                <div className="inline-flex items-center gap-3 text-[#F5F3EE]">
                                  {getFileIcon(file.mimeType)}
                                  <span className="truncate max-w-[240px] sm:max-w-[380px]">
                                    {file.name}
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#A9A49A] tabular-nums hidden sm:table-cell whitespace-nowrap">
                              {folder ? 'Folder' : formatBytes(file.size)}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#A9A49A] tabular-nums hidden md:table-cell whitespace-nowrap">
                              {formatDate(file.modifiedTime)}
                            </td>
                            <td className="py-3.5 px-5">
                              <div className="flex items-center justify-end gap-1.5">
                                {!folder && (
                                  <button
                                    type="button"
                                    onClick={() => handleDownload(file)}
                                    title="Download file"
                                    aria-label={`Download ${file.name}`}
                                    className="w-8 h-8 rounded-full text-[#CFCAC0] hover:text-[#C9A227] hover:bg-white/5 flex items-center justify-center transition-colors"
                                  >
                                    <Download className="w-4 h-4" />
                                  </button>
                                )}
                                {file.webViewLink && (
                                  <a
                                    href={file.webViewLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Open in Google Drive"
                                    aria-label={`Open ${file.name} in Google Drive`}
                                    className="w-8 h-8 rounded-full text-[#CFCAC0] hover:text-[#C9A227] hover:bg-white/5 flex items-center justify-center transition-colors"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenameTarget(file);
                                    setRenameValue(file.name);
                                  }}
                                  title="Rename"
                                  aria-label={`Rename ${file.name}`}
                                  className="w-8 h-8 rounded-full text-[#CFCAC0] hover:text-[#C9A227] hover:bg-white/5 flex items-center justify-center transition-colors"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(file)}
                                  title="Move to trash"
                                  aria-label={`Move ${file.name} to trash`}
                                  className="w-8 h-8 rounded-full text-[#CFCAC0] hover:text-red-400 hover:bg-white/5 flex items-center justify-center transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* New Folder Modal */}
      {showFolderModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowFolderModal(false)}
        >
          <form
            onSubmit={handleCreateFolderSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#111110] border border-[#C9A227]/35 p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-2xl font-semibold text-[#F5F3EE]">
              Create New Folder
            </h2>
            <div>
              <label
                htmlFor="new-folder-name"
                className="block text-xs text-[#CFCAC0] mb-2"
              >
                Folder name inside {currentFolder.name}
              </label>
              <input
                id="new-folder-name"
                type="text"
                required
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="e.g. Karen Listings 2026"
                className="w-full px-4 py-3 text-sm bg-[#090908] text-[#F5F3EE] border border-white/15 focus:border-[#C9A227] focus:outline-none rounded-sm"
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowFolderModal(false)}
                className="px-4 py-2 text-xs font-medium text-[#CFCAC0] border border-white/15 rounded-full"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={folderBusy || !newFolderName.trim()}
                className="px-5 py-2 text-xs font-semibold text-[#080808] bg-[#C9A227] hover:bg-[#DFB83A] rounded-full disabled:opacity-50"
              >
                {folderBusy ? 'Creating...' : 'Create Folder'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rename Confirmation Modal */}
      {renameTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setRenameTarget(null)}
        >
          <form
            onSubmit={handleRenameSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#111110] border border-[#C9A227]/35 p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-2xl font-semibold text-[#F5F3EE]">
              Confirm Rename
            </h2>
            <p className="text-xs text-[#A9A49A]">
              Update the name of{' '}
              <span className="text-[#F5F3EE] font-medium">
                “{renameTarget.name}”
              </span>{' '}
              in your Google Drive?
            </p>
            <input
              type="text"
              required
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="w-full px-4 py-3 text-sm bg-[#090908] text-[#F5F3EE] border border-white/15 focus:border-[#C9A227] focus:outline-none rounded-sm"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="px-4 py-2 text-xs font-medium text-[#CFCAC0] border border-white/15 rounded-full"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={renameBusy || !renameValue.trim()}
                className="px-5 py-2 text-xs font-semibold text-[#080808] bg-[#C9A227] hover:bg-[#DFB83A] rounded-full disabled:opacity-50"
              >
                {renameBusy ? 'Saving...' : 'Confirm Rename'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Move to Trash Confirmation Modal (mandatory explicit confirmation) */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#111110] border border-[#9E4E34]/60 p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-2xl font-semibold text-[#F5F3EE]">
              Move Item to Trash?
            </h2>
            <p className="text-sm text-[#CFCAC0] leading-relaxed">
              Are you sure you want to move{' '}
              <span className="text-white font-semibold">
                “{deleteTarget.name}”
              </span>{' '}
              {isFolder(deleteTarget) ? '(and its folder contents) ' : ''}to your
              Google Drive Trash? You can restore it from Trash inside Google
              Drive later if needed.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-medium text-[#CFCAC0] border border-white/15 rounded-full"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleteBusy}
                className="px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-full disabled:opacity-50"
              >
                {deleteBusy ? 'Moving...' : 'Move to Trash'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
