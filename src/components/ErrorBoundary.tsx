import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isFirestoreQuota: boolean;
  isPermissionError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      isFirestoreQuota: false,
      isPermissionError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const raw = error?.message || 'Something unexpected went wrong.';
    let parsedError = raw;
    try {
      const json = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
      if (json?.error) {
        parsedError = `${json.error} (${json.operationType || 'read'} on ${json.path || 'database'})`;
      }
    } catch {
      // Plain error message
    }

    const isFirestoreQuota =
      parsedError.includes('Quota exceeded') ||
      parsedError.includes('RESOURCE_EXHAUSTED');
    const isPermissionError =
      parsedError.toLowerCase().includes('permission') ||
      parsedError.toLowerCase().includes('insufficient');

    return {
      hasError: true,
      errorMessage: parsedError,
      isFirestoreQuota,
      isPermissionError,
    };
  }

  render() {
    if (this.state.hasError) {
      const upgradeUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data?openUpgradeDialog=true`;
      return (
        <div className="my-8 max-w-xl mx-auto postcard-surface p-6 text-center space-y-3">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#F8EAE6] text-[#C46B4D]">
            <AlertCircle className="w-5 h-5" />
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#2A2420]">
            Hold on — our Goa scrapbook hit a snag
          </h3>
          <p className="font-serif text-sm text-[#5C524B] break-words">
            {this.state.errorMessage}
          </p>
          {this.state.isFirestoreQuota && (
            <p className="font-serif text-xs text-[#C46B4D]">
              Firestore free-tier daily quota was reached (resets tomorrow) or{' '}
              <a
                href={upgradeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                manage database tier in Firebase Console
              </a>
              .
            </p>
          )}
          {this.state.isPermissionError && (
            <p className="font-serif text-xs text-[#5C524B]">
              Please ensure you are signed in with a verified Google account to sync the shared wishlist.
            </p>
          )}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#2A2420] text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.16em] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reload Invitation</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
