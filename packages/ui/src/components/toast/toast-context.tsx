import {
  createContext,
  useContext,
  useCallback,
  useState,
  useRef,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { ToastItem, type ToastData, type ToastVariant } from './toast';
import styles from './toast.module.scss';

const DEFAULT_DURATION = 5000;

interface ToastOptions {
  duration?: number;
}

interface ToastContextValue {
  success: (message: ReactNode, options?: ToastOptions) => void;
  error: (message: ReactNode, options?: ToastOptions) => void;
  warning: (message: ReactNode, options?: ToastOptions) => void;
  info: (message: ReactNode, options?: ToastOptions) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a <ToastProvider>');
  }
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [exiting, setExiting] = useState<Set<string>>(new Set());
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const counterRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    // Clear auto-dismiss timer
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }

    // Start exit animation
    setExiting((prev) => new Set(prev).add(id));

    // Remove after animation completes
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      setExiting((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 200);
  }, []);

  const addToast = useCallback(
    (variant: ToastVariant, message: ReactNode, options?: ToastOptions) => {
      const id = `toast-${++counterRef.current}`;
      const duration = options?.duration ?? DEFAULT_DURATION;

      const toast: ToastData = { id, variant, message, duration };
      setToasts((prev) => [...prev, toast]);

      // Auto-dismiss
      if (duration > 0) {
        const timer = setTimeout(() => dismiss(id), duration);
        timersRef.current.set(id, timer);
      }
    },
    [dismiss],
  );

  const api: ToastContextValue = {
    success: useCallback(
      (msg: ReactNode, opts?: ToastOptions) => addToast('success', msg, opts),
      [addToast],
    ),
    error: useCallback(
      (msg: ReactNode, opts?: ToastOptions) => addToast('error', msg, opts),
      [addToast],
    ),
    warning: useCallback(
      (msg: ReactNode, opts?: ToastOptions) => addToast('warning', msg, opts),
      [addToast],
    ),
    info: useCallback(
      (msg: ReactNode, opts?: ToastOptions) => addToast('info', msg, opts),
      [addToast],
    ),
    dismiss,
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      {typeof document !== 'undefined' &&
        toasts.length > 0 &&
        createPortal(
          <div className={styles.container} aria-live="polite" aria-label="Notifications">
            {toasts.map((toast) => (
              <ToastItem
                key={toast.id}
                toast={toast}
                onDismiss={dismiss}
                exiting={exiting.has(toast.id)}
              />
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}
