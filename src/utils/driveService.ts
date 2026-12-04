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

export const DRIVE_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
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

export interface DriveUploadResult {
  id: string;
  name: string;
  webViewLink?: string;
}

export const uploadFileToGoogleDrive = async (
  accessToken: string,
  file: File,
  folderId: string | null,
  caption: string
): Promise<DriveUploadResult> => {
  const metadata: { name: string; description: string; parents?: string[] } = {
    name: file.name,
    description: caption || 'Uploaded from SIX IDIOTS — THE GOA CHRONICLES',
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
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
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
