import React from 'react';
import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Memuat data Kota Digital...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/70 p-10 text-center">
      <Loader2 className="mb-3 h-8 w-8 animate-spin text-cyan-400" />
      <p className="text-sm text-slate-300">{message}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-950/30 p-8 text-center">
      <AlertTriangle className="mb-3 h-8 w-8 text-rose-400" />
      <p className="text-sm font-medium text-rose-200">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 rounded-lg bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center">
      <Inbox className="mb-3 h-8 w-8 text-slate-500" />
      <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-slate-400">{description}</p>
    </div>
  );
}
