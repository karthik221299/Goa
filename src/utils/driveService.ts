import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const DEFAULT_SHARED_FOLDER_ID = '1PFInK3RSaOowDV7zTvhTzWuQ6IR3TPdX';
export const DEFAULT_SHARED_FOLDER_URL =
  'https://drive.google.com/drive/folders/1PFInK3RSaOowDV7zTvhTzWuQ6IR3TPdX?usp=drive_link';

export const DRIVE_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
];

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
DRIVE_SCOPES.forEach((scope) => provider.addScope(scope));

// Strictly in-memory OAuth access token cache (never stored in localStorage or sessionStorage)
let cachedAccessToken: string | null = null;
let isSigningIn = false;

export const isGoogleAuthConfigured = (): boolean => {
  return Boolean(firebaseConfig?.apiKey && firebaseConfig?.authDomain && firebaseConfig?.projectId);
};

export const initDriveAuth = (
  onAuthenticated: (user: User, accessToken: string) => void,
  onUnauthenticated: () => void
) => {
  return onAuthStateChanged(auth, (user) => {
    if (user && cachedAccessToken) {
      onAuthenticated(user, cachedAccessToken);
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      onUnauthenticated();
    }
  });
};

export const signInWithGoogleDrive = async (): Promise<{ user: User; accessToken: string }> => {
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google sign-in succeeded, but Drive access permission was not granted.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const signOutGoogleDrive = async (): Promise<void> => {
  cachedAccessToken = null;
  await signOut(auth);
};

export const getDriveAccessToken = (): string | null => cachedAccessToken;

// Dynamically load Google Picker API script
let pickerScriptPromise: Promise<void> | null = null;

const loadGooglePickerScript = (): Promise<void> => {
  if (pickerScriptPromise) return pickerScriptPromise;

  pickerScriptPromise = new Promise((resolve, reject) => {
    const win = window as unknown as {
      gapi?: { load: (name: string, opts: { callback: () => void; onerror?: () => void }) => void };
      google?: { picker?: unknown };
    };

    if (win.google?.picker) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (!win.gapi) {
        reject(new Error('Google API script loaded without gapi namespace.'));
        return;
      }
      win.gapi.load('picker', {
        callback: () => resolve(),
        onerror: () => reject(new Error('Failed to load Google Picker library.')),
      });
    };
    script.onerror = () => reject(new Error('Could not reach https://apis.google.com/js/api.js.'));
    document.head.appendChild(script);
  });

  return pickerScriptPromise;
};

export interface PickedDriveFolder {
  id: string;
  name: string;
}

export const openDriveFolderPicker = async (
  accessToken: string
): Promise<PickedDriveFolder | null> => {
  await loadGooglePickerScript();

  const win = window as unknown as {
    google?: {
      picker?: {
        PickerBuilder: new () => {
          addView: (view: unknown) => unknown;
          setOAuthToken: (token: string) => unknown;
          setCallback: (cb: (data: { action: string; docs?: Array<{ id: string; name: string }> }) => void) => unknown;
          setOrigin: (origin: string) => unknown;
          setTitle: (title: string) => unknown;
          build: () => { setVisible: (visible: boolean) => void };
        };
        DocsView: new (viewId: string) => {
          setIncludeFolders: (inc: boolean) => unknown;
          setSelectFolderEnabled: (sel: boolean) => unknown;
          setMimeTypes: (mime: string) => unknown;
        };
        ViewId: { FOLDERS: string };
        Action: { PICKED: string; CANCEL: string };
      };
    };
  };

  const pickerApi = win.google?.picker;
  if (!pickerApi) {
    throw new Error('Google Picker API failed to initialize.');
  }

  return new Promise((resolve) => {
    const pickerOrigin =
      window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
        ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
        : window.location.origin;

    const folderView = new pickerApi.DocsView(pickerApi.ViewId.FOLDERS);
    folderView.setIncludeFolders(true);
    folderView.setSelectFolderEnabled(true);
    folderView.setMimeTypes('application/vnd.google-apps.folder');

    const builder = new pickerApi.PickerBuilder();
    builder.addView(folderView);
    builder.setOAuthToken(accessToken);
    builder.setOrigin(pickerOrigin);
    builder.setTitle('Choose a Google Drive folder for Goa Memories');
    builder.setCallback((data) => {
      if (data.action === pickerApi.Action.PICKED && data.docs && data.docs.length > 0) {
        resolve({ id: data.docs[0].id, name: data.docs[0].name });
      } else if (data.action === pickerApi.Action.CANCEL) {
        resolve(null);
      }
    });

    const picker = builder.build();
    picker.setVisible(true);
  });
};

export interface DriveMediaItem {
  id: string;
  name: string;
  mimeType: string;
  caption: string;
  author: string;
  mediaType: 'image' | 'video';
  createdTime: string;
  webViewLink?: string;
}

const parseDriveDescription = (
  description: string | undefined,
  fallbackTitle: string
): { author: string; caption: string } => {
  if (!description) {
    return { author: 'Goa Gang', caption: fallbackTitle };
  }
  const match = description.match(/^\[By ([^\]]+)\]\s*(.*)$/i);
  if (match) {
    return {
      author: match[1].trim() || 'Goa Gang',
      caption: match[2].trim() || fallbackTitle,
    };
  }
  return { author: 'Goa Gang', caption: description };
};

export const listDriveFolderMedia = async (
  accessToken: string,
  folderId: string
): Promise<DriveMediaItem[]> => {
  const safeFolderId = folderId.replace(/'/g, "\\'");
  const query = `'${safeFolderId}' in parents and trashed = false and (mimeType contains 'image/' or mimeType contains 'video/')`;
  const url =
    `https://www.googleapis.com/drive/v3/files` +
    `?q=${encodeURIComponent(query)}` +
    `&fields=${encodeURIComponent('files(id,name,mimeType,description,createdTime,webViewLink)')}` +
    `&orderBy=${encodeURIComponent('createdTime desc')}` +
    `&pageSize=60&supportsAllDrives=true&includeItemsFromAllDrives=true`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Could not read shared Drive folder (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    files?: Array<{
      id: string;
      name: string;
      mimeType: string;
      description?: string;
      createdTime?: string;
      webViewLink?: string;
    }>;
  };

  return (data.files || []).map((file) => {
    const cleanTitle = file.name.replace(/\.[^.]+$/, '');
    const parsed = parseDriveDescription(file.description, cleanTitle);
    return {
      id: file.id,
      name: file.name,
      mimeType: file.mimeType,
      caption: parsed.caption,
      author: parsed.author,
      mediaType: file.mimeType.startsWith('video/') ? 'video' : 'image',
      createdTime: file.createdTime || new Date().toISOString(),
      webViewLink: file.webViewLink,
    };
  });
};

export const fetchDriveMediaObjectUrl = async (
  accessToken: string,
  fileId: string
): Promise<string> => {
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Could not fetch Drive media (${response.status})`);
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
};

export interface DriveUploadResult {
  id: string;
  name: string;
  webViewLink?: string;
}

export const uploadFileToGoogleDrive = async (
  accessToken: string,
  file: File,
  folderId: string | null,
  caption: string,
  author: string
): Promise<DriveUploadResult> => {
  const formattedDescription = `[By ${author || 'Goa Gang'}] ${caption.trim() || 'Captured in Goa · Lost & Found in Goa'}`;
  const metadata: { name: string; description: string; parents?: string[] } = {
    name: file.name,
    description: formattedDescription,
  };

  if (folderId) {
    metadata.parents = [folderId];
  }

  const formData = new FormData();
  formData.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  formData.append('file', file);

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Google Drive upload failed (${response.status}): ${errBody}`);
  }

  return (await response.json()) as DriveUploadResult;
};

export const trashDriveFile = async (
  accessToken: string,
  fileId: string
): Promise<void> => {
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ trashed: true }),
    }
  );

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Could not remove file from Google Drive (${response.status}): ${errBody}`);
  }
};
