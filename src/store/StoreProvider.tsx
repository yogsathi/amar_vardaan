'use client';

import React from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, type RootState } from './store';
import { removeToast } from './uiSlice';

function ToastViewport() {
  const toasts = useSelector((state: RootState) => state.ui.toasts);
  const dispatch = useDispatch();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center justify-between gap-3 rounded px-4 py-3 text-sm font-medium text-white shadow-lg ${
            toast.type === 'error'
              ? 'bg-red-700'
              : toast.type === 'success'
                ? 'bg-emerald-700'
                : 'bg-neutral-900'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dispatch(removeToast(toast.id))}
            className="text-white/80 hover:text-white"
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      {children}
      <ToastViewport />
    </Provider>
  );
}
