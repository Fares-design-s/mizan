'use client';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Data } from '@/lib/useData';
import { fmt, periodTick, shiftPeriod } from '@/lib/money';

/** Income vs spending for the last N months or weeks, following the chosen income period. */
export function MonthsChart({ data, count }: { data: Data; count?: number }) {
  const n = count ?? (data.period.type === 'month' ? 6 : 8);
  const rows = Array.from({ length: n }, (_, i) => {
    const key = shiftPeriod(data.currentPeriod, i - (n - 1), data.period);
    const s = data.periodStats(key);
    return { name: periodTick(key, data.period), income: s.income / 100, spent: s.spent / 100 };
  });
  return (
    <div dir="ltr" className="h-56 md:h-64 -mx-2">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} barGap={4} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#1E2733" />
          <XAxis dataKey="name" reversed tick={{ fill: '#9AA8B8', fontSize: 12 }} axisLine={{ stroke: '#2A3545' }} tickLine={false} interval="preserveStartEnd" />
          <YAxis orientation="right" width={52} tick={{ fill: '#9AA8B8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(v))} />
          <Tooltip cursor={{ fill: '#1A2230' }} contentStyle={{ background: '#131922', border: '1px solid #2A3545', borderRadius: 12, direction: 'rtl', fontFamily: 'inherit' }}
            labelStyle={{ color: '#E8EEF5', fontWeight: 600 }}
            formatter={(v, name) => [fmt(Math.round(Number(v) * 100)) + ' ج.م', name === 'income' ? 'دخل' : 'مصروف']} />
          <Bar dataKey="income" fill="#34D399" radius={[6, 6, 0, 0]} maxBarSize={22} />
          <Bar dataKey="spent" fill="#7C8AA0" radius={[6, 6, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
