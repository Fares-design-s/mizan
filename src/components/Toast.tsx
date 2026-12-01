'use client';
import { useEffect, useState } from 'react';

export function toast(text: string) {
  window.dispatchEvent(new CustomEvent('mizan-toast', { detail: text }));
}

export function Toaster() {
  const [items, setItems] = useState<{ id: number; text: string }[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const id = Date.now() + Math.random();
      setItems((xs) => [...xs, { id, text: (e as CustomEvent<string>).detail }]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 2600);
    };
    window.addEventListener('mizan-toast', on);
    return () => window.removeEventListener('mizan-toast', on);
  }, []);
  return (
    <div aria-live="polite" className="fixed z-[60] left-1/2 -translate-x-1/2 top-[max(16px,env(safe-area-inset-top))] flex flex-col gap-2 items-center pointer-events-none">
      {items.map((t) => (
        <div key={t.id} className="sheet-in rounded-2xl bg-ink text-bg px-4 py-2.5 text-sm font-semibold shadow-lg">{t.text}</div>
      ))}
    </div>
  );
}
