'use client';
import { useEffect, type ReactNode } from 'react';
import { fmt } from '@/lib/money';

const paths: Record<string, string> = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  jars: 'M7 3h10M8 3v3l-2 3v11a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9l-2-3V3M6 13h12',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  plus: 'M12 5v14M5 12h14',
  x: 'M18 6L6 18M6 6l12 12',
  scale: 'M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0zM8 21h8',
  arrowIn: 'M12 19V5M5 12l7 7 7-7',
  arrowOut: 'M12 5v14M5 12l7-7 7 7',
  swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
  trash: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14',
  edit: 'M4 20h4L19 9l-4-4L4 16v4z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  upload: 'M12 21V9M7 14l5-5 5 5M4 3h16',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  wallet: 'M3 7h18v12H3zM3 7l3-4h12l3 4M16 13h2',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  check: 'M5 12l5 5L20 7',
  phone: 'M7 2h10v20H7zM11 18h2',
  chevronL: 'M15 18l-6-6 6-6',
  chevronR: 'M9 18l6-6-6-6',
  cloud: 'M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 9.1 4.5 4.5 0 0 0 7 18z',
  cloudOff: 'M3 3l18 18M8.5 8.6A4.5 4.5 0 0 0 7 18h9.5M20.4 15.6A4 4 0 0 0 17.5 10a6 6 0 0 0-7.8-4.4',
  refresh: 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
};

export function Icon({ name, size = 20, className = '', stroke = 2 }: { name: keyof typeof paths | string; size?: number; className?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={paths[name] ?? ''} />
    </svg>
  );
}

export function Card({ children, className = '', title, action }: { children: ReactNode; className?: string; title?: ReactNode; action?: ReactNode }) {
  return (
    <section className={`rounded-3xl bg-panel border border-line p-5 md:p-6 flex flex-col gap-4 ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="text-lg md:text-xl font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

type BtnProps = { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'danger' | 'soft'; className?: string; type?: 'button' | 'submit'; disabled?: boolean; ariaLabel?: string };
export function Button({ children, onClick, variant = 'ghost', className = '', type = 'button', disabled, ariaLabel }: BtnProps) {
  const v = {
    primary: 'bg-accent text-bg font-bold hover:brightness-110',
    ghost: 'bg-panel border border-line2 text-ink hover:bg-raise',
    soft: 'bg-raise text-ink hover:brightness-125',
    danger: 'bg-[#2A1517] border border-[#4A2428] text-[#FCA5A5] hover:brightness-125',
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled} aria-label={ariaLabel}
      className={`min-h-11 px-4 rounded-xl text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${v} ${className}`}>
      {children}
    </button>
  );
}

export function Money({ p, className = '', unit = true, sign = false }: { p: number; className?: string; unit?: boolean; sign?: boolean }) {
  return (
    <span className={`inline-flex items-baseline gap-1 ${className}`}>
      <span className="num">{fmt(p, { sign })}</span>
      {unit && <span className="text-[0.55em] font-normal text-mute">ج.م</span>}
    </span>
  );
}

export function Bar({ value, max, color, height = 10 }: { value: number; max: number; color: string; height?: number }) {
  const w = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className="rounded-full bg-line overflow-hidden" style={{ height }}>
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${w}%`, background: color }} />
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center fade-in" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="إغلاق" className="absolute inset-0 bg-black/60 cursor-default" onClick={onClose} />
      <div className="relative w-full md:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl md:rounded-3xl bg-panel border border-line p-5 md:p-6 sheet-in safe-bottom">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="size-10 rounded-full hover:bg-raise flex items-center justify-center text-mute cursor-pointer"><Icon name="x" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** A labelled form row. Use `group` when the children are buttons/chips rather than one input. */
export function Field({ label, children, hint, group }: { label: string; children: ReactNode; hint?: ReactNode; group?: boolean }) {
  const inner = (
    <>
      <span className="text-sm text-mute">{label}</span>
      {children}
      {hint && <span className="text-xs text-mute">{hint}</span>}
    </>
  );
  return group
    ? <div role="group" aria-label={label} className="flex flex-col gap-1.5">{inner}</div>
    : <label className="flex flex-col gap-1.5">{inner}</label>;
}

export const inputCls = 'w-full min-h-11 rounded-xl bg-panel2 border border-line2 px-3.5 text-[15px] text-ink placeholder:text-[#6B7889] focus:outline-none focus:border-accent';

export function Chips<T extends string | number>({ options, value, onChange, label }: { options: { value: T; label: ReactNode; color?: string }[]; value: T; onChange: (v: T) => void; label?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={String(o.value)} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            className={`min-h-10 px-3.5 rounded-full text-sm border transition cursor-pointer ${on ? 'bg-raise border-accent text-ink font-semibold' : 'border-line2 text-soft hover:bg-raise'}`}
            style={on && o.color ? { borderColor: o.color, color: o.color } : undefined}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center gap-2 py-8 px-4">
      <div className="font-semibold">{title}</div>
      {text && <div className="text-sm text-mute max-w-xs">{text}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function Dot({ color, size = 10 }: { color: string; size?: number }) {
  return <span className="inline-block rounded-[4px] shrink-0" style={{ width: size, height: size, background: color }} />;
}
