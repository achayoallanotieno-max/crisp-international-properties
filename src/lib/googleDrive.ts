const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  thumbnailLink?: string;
  parents?: string[];
  starred?: boolean;
}

export class DriveApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `Google Drive request failed (${res.status}).`;
    try {
      const data = await res.json();
      if (data?.error?.message) {
        msg = data.error.message;
      }
    } catch {
      // ignore non-json body
    }
    throw new DriveApiError(res.status, msg);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export function isFolder(file: DriveFile): boolean {
  return file.mimeType === 'application/vnd.google-apps.folder';
}

export function formatBytes(bytesStr?: string): string {
  if (!bytesStr) return '—';
  const bytes = Number(bytesStr);
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export interface ListDriveFilesParams {
  token: string;
  folderId?: string;
  searchQuery?: string;
  mimeFilter?: 'all' | 'folders' | 'images' | 'videos' | 'documents' | 'audio';
}

function escapeDriveQuery(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function listDriveFiles({
  token,
  folderId = 'root',
  searchQuery = '',
  mimeFilter = 'all',
}: ListDriveFilesParams): Promise<DriveFile[]> {
  const parts: string[] = ['trashed = false'];

  const trimmed = searchQuery.trim();
  if (trimmed) {
    parts.push(`name contains '${escapeDriveQuery(trimmed)}'`);
  } else {
    parts.push(`'${escapeDriveQuery(folderId)}' in parents`);
  }

  if (mimeFilter === 'folders') {
    parts.push("mimeType = 'application/vnd.google-apps.folder'");
  } else if (mimeFilter === 'images') {
    parts.push("mimeType contains 'image/'");
  } else if (mimeFilter === 'videos') {
    parts.push("mimeType contains 'video/'");
  } else if (mimeFilter === 'audio') {
    parts.push("mimeType contains 'audio/'");
  } else if (mimeFilter === 'documents') {
    parts.push(
      "(mimeType = 'application/pdf' or mimeType contains 'document' or mimeType contains 'spreadsheet' or mimeType contains 'presentation' or mimeType = 'text/plain')"
    );
  }

  const params = new URLSearchParams({
    q: parts.join(' and '),
    pageSize: '60',
    orderBy: 'folder,modifiedTime desc',
    fields:
      'files(id,name,mimeType,size,modifiedTime,webViewLink,thumbnailLink,parents,starred)',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });

  const res = await fetch(`${DRIVE_API}/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await handleResponse<{ files?: DriveFile[] }>(res);
  return data.files ?? [];
}

export async function createDriveFolder(
  token: string,
  name: string,
  parentId = 'root'
): Promise<DriveFile> {
  const res = await fetch(`${DRIVE_API}/files?fields=id,name,mimeType,modifiedTime,webViewLink`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: name.trim(),
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    }),
  });
  return handleResponse<DriveFile>(res);
}

export async function uploadFileToDrive(
  token: string,
  file: Blob,
  fileName: string,
  mimeType: string,
  parentId = 'root'
): Promise<DriveFile> {
  const metadata = {
    name: fileName,
    mimeType: mimeType || 'application/octet-stream',
    parents: [parentId],
  };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', file, fileName);

  const res = await fetch(
    `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    }
  );
  return handleResponse<DriveFile>(res);
}

export async function renameDriveFile(
  token: string,
  fileId: string,
  newName: string
): Promise<DriveFile> {
  const res = await fetch(
    `${DRIVE_API}/files/${encodeURIComponent(fileId)}?fields=id,name,mimeType,size,modifiedTime,webViewLink`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: newName.trim() }),
    }
  );
  return handleResponse<DriveFile>(res);
}

export async function moveDriveFileToTrash(
  token: string,
  fileId: string
): Promise<void> {
  const res = await fetch(`${DRIVE_API}/files/${encodeURIComponent(fileId)}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ trashed: true }),
  });
  await handleResponse<DriveFile>(res);
}

export async function downloadDriveFileBlob(
  token: string,
  file: DriveFile
): Promise<{ blob: Blob; filename: string }> {
  // Handle Google Workspace native files via export
  const exportMap: Record<string, { mime: string; ext: string }> = {
    'application/vnd.google-apps.document': {
      mime: 'application/pdf',
      ext: '.pdf',
    },
    'application/vnd.google-apps.spreadsheet': {
      mime: 'text/csv',
      ext: '.csv',
    },
    'application/vnd.google-apps.presentation': {
      mime: 'application/pdf',
      ext: '.pdf',
    },
  };

  const exportTarget = exportMap[file.mimeType];
  if (exportTarget) {
    const res = await fetch(
      `${DRIVE_API}/files/${encodeURIComponent(file.id)}/export?mimeType=${encodeURIComponent(exportTarget.mime)}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!res.ok) {
      throw new DriveApiError(res.status, `Could not export "${file.name}".`);
    }
    const blob = await res.blob();
    return {
      blob,
      filename: file.name.endsWith(exportTarget.ext)
        ? file.name
        : `${file.name}${exportTarget.ext}`,
    };
  }

  const res = await fetch(
    `${DRIVE_API}/files/${encodeURIComponent(file.id)}?alt=media`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) {
    throw new DriveApiError(res.status, `Could not download "${file.name}".`);
  }
  const blob = await res.blob();
  return { blob, filename: file.name };
}
