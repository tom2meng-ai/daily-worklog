import { useEffect, useRef, useState } from 'react';

interface ToastDetail {
  message: string;
}

export function ToastHost() {
  const [message, setMessage] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<ToastDetail>).detail;
      if (!detail?.message) {
        return;
      }
      setMessage(detail.message);
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setMessage('');
      }, 3000);
    };

    window.addEventListener('logops:toast', handler as EventListener);
    return () => {
      window.removeEventListener('logops:toast', handler as EventListener);
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!message) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 rounded-md bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
      {message}
    </div>
  );
}
