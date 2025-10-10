'use client';

import { useUIStore } from '@/lib/stores/ui.store';

export default function ToastContainer() {
  const toasts = useUIStore((state) => state.toasts);
  const removeToast = useUIStore((state) => state.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-4 py-3 rounded border min-w-[300px] ${
            toast.type === 'success'
              ? 'bg-green-900 border-green-700 text-green-100'
              : toast.type === 'error'
              ? 'bg-red-900 border-red-700 text-red-100'
              : 'bg-blue-900 border-blue-700 text-blue-100'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-4 text-lg hover:opacity-75"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}