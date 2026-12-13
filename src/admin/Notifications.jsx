import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

const NotificationContext = createContext(undefined);

export function NotificationProvider({ children }) {
  const [queue, setQueue] = useState([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id) => {
    setQueue((q) => q.filter((n) => n.id !== id));
  }, []);

  const notify = useCallback(
    (type, title, message) => {
      const key = `${type}|${title}|${message}`;
      setQueue((q) => {
        if (q.some((n) => n.key === key)) return q;
        const id = ++idRef.current;
        return [...q, { id, key, type, title, message }];
      });
    },
    []
  );

  const notifyError = useCallback(
    (title, message) => notify('error', title, message),
    [notify]
  );
  const notifySuccess = useCallback(
    (title, message) => notify('success', title, message),
    [notify]
  );

  return (
    <NotificationContext.Provider value={{ notifyError, notifySuccess }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[80] flex flex-col items-center gap-3 px-4">
        {queue.map((n) => (
          <ModalNotification key={n.id} notification={n} onDismiss={dismiss} />
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

function ModalNotification({ notification, onDismiss }) {
  const { type, title, message } = notification;
  const isError = type === 'error';

  return (
    <div
      role="alertdialog"
      aria-modal="false"
      aria-label={title}
      className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-black/5 animate-fadeUp"
    >
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isError ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
        }`}
      >
        {isError ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold text-ink">{title}</p>
        {message && <p className="mt-0.5 text-[13px] leading-relaxed text-ink/60">{message}</p>}
      </div>
      <button
        onClick={() => onDismiss(notification.id)}
        className="rounded-lg p-1.5 text-ink/40 transition-colors hover:bg-black/5 hover:text-ink"
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function useNotify() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotify must be used within NotificationProvider');
  return ctx;
}
