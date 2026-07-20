import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

export type Toast = { id: number; message: string; type: 'success' | 'error' | 'info' };
const ToastContext = createContext<{ toasts: Toast[]; push: (m: string, t?: Toast['type']) => void; dismiss: (id: number) => void } | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, push, dismiss }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            onClick={() => dismiss(t.id)}
            className={`px-4 py-3 rounded-xl shadow-lg cursor-pointer text-sm font-medium text-white animate-slide-up ${
              t.type === 'success' ? 'bg-emerald-600' : t.type === 'error' ? 'bg-brand-600' : 'bg-accent-600'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
