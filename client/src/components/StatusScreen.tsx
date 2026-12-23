import { AlertCircle, RefreshCw } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      <p className="mt-4 text-sm font-medium text-fg-muted">Loading community site…</p>
    </div>
  );
}

export function ErrorScreen({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <div className="surface-card max-w-md p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-fg">Content unavailable</h1>
        <p className="mt-2 text-sm text-fg-muted">{message}</p>
        <button type="button" onClick={onRetry} className="btn-primary mt-6 w-full cursor-pointer">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try Again
        </button>
      </div>
    </div>
  );
}
