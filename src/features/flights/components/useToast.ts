import { useState, useCallback } from 'react';
import { ToastMessage, ToastType } from './Toast';

let toastId = 0;

export const useToast = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback(
    (message: string, type: ToastType, title?: string, duration?: number) => {
      const id = (++toastId).toString();
      const newToast: ToastMessage = {
        id,
        type,
        title,
        message,
        duration: duration || (type === 'error' ? 6000 : 5000),
      };

      setToasts((prev) => [...prev, newToast]);

      return id;
    },
    [],
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  // Convenience methods
  const success = useCallback(
    (message: string, title?: string, duration?: number) => {
      return addToast(message, 'success', title, duration);
    },
    [addToast],
  );

  const error = useCallback(
    (message: string, title?: string, duration?: number) => {
      return addToast(message, 'error', title, duration);
    },
    [addToast],
  );

  const warning = useCallback(
    (message: string, title?: string, duration?: number) => {
      return addToast(message, 'warning', title, duration);
    },
    [addToast],
  );

  const info = useCallback(
    (message: string, title?: string, duration?: number) => {
      return addToast(message, 'info', title, duration);
    },
    [addToast],
  );

  return {
    toasts,
    addToast,
    removeToast,
    clearAll,
    success,
    error,
    warning,
    info,
  };
};
