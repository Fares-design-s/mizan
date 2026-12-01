'use client';
import { currentMonth, monthLabel, shiftMonth } from '@/lib/money';
import { Icon } from './ui';

export function MonthPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const isNow = value >= currentMonth();
  return (
    <div className="inline-flex items-center gap-1 rounded-2xl bg-panel border border-line p-1">
      <button type="button" aria-label="الشهر اللي فات" onClick={() => onChange(shiftMonth(value, -1))} className="size-10 rounded-xl hover:bg-raise flex items-center justify-center cursor-pointer"><Icon name="chevronR" size={18} /></button>
      <span className="min-w-32 text-center font-semibold">{monthLabel(value)}</span>
      <button type="button" aria-label="الشهر اللي بعده" disabled={isNow} onClick={() => onChange(shiftMonth(value, 1))} className="size-10 rounded-xl hover:bg-raise flex items-center justify-center cursor-pointer disabled:opacity-30"><Icon name="chevronL" size={18} /></button>
    </div>
  );
}
