import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextType {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const getStyle = (variant: ToastVariant) => {
    switch (variant) {
      case 'success':
        return { bg: 'var(--color-green-light)', border: 'var(--color-green-border)', color: 'var(--color-green)', icon: <CheckCircle2 size={16} /> };
      case 'error':
        return { bg: 'var(--color-red-light)', border: 'var(--color-red-border)', color: 'var(--color-red)', icon: <AlertCircle size={16} /> };
      case 'warning':
        return { bg: 'var(--color-amber-light)', border: 'var(--color-amber-border)', color: 'var(--color-amber)', icon: <AlertTriangle size={16} /> };
      default:
        return { bg: 'var(--bg-elevated)', border: 'var(--border-strong)', color: 'var(--brand-primary)', icon: <Info size={16} /> };
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        style={{
          position: 'fixed',
          bottom: '1.25rem',
          right: '1.25rem',
          zIndex: 3000,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.55rem',
          maxWidth: '360px',
          width: 'calc(100vw - 2.5rem)',
          pointerEvents: 'none',
        }}
      >
        {toasts.map((t) => {
          const s = getStyle(t.variant);
          return (
            <div
              key={t.id}
              className="animate-in"
              style={{
                pointerEvents: 'auto',
                background: s.bg,
                border: `1px solid ${s.border}`,
                color: s.color,
                padding: '0.78rem 0.95rem',
                borderRadius: '12px',
                boxShadow: 'var(--shadow-lg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.65rem',
                fontSize: '0.84rem',
                fontWeight: 600,
                backdropFilter: 'blur(12px)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ flexShrink: 0, display: 'inline-flex' }}>{s.icon}</span>
                <span>{t.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                style={{ color: 'inherit', opacity: 0.7, flexShrink: 0 }}
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => {} };
  }
  return ctx;
};
