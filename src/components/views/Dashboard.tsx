'use client';
import type { Data } from '@/lib/useData';
import { daysLeftInPeriod, fmt, monthName, periodLabel, PRIORITIES, pctChange, unitWord } from '@/lib/money';
import { Bar, Button, Card, Dot, Empty, Icon, Money } from '../ui';
import { ActivityRow } from '../ActivityRow';
import type { QuickAddInit } from '../QuickAdd';
import { MonthsChart } from '../MonthsChart';
import type { View } from '../AppShell';
import { JarAlerts, JarBadge, PaceCard, StreakCard } from '../Insights';
import { pace, pctText } from '@/lib/insights';

export function Dashboard({ data, openAdd, go }: { data: Data; openAdd: (i: QuickAddInit) => void; go: (v: View) => void }) {
  const m = data.thisPeriod;
  const prev = data.prevPeriod;
  const P = data.period;
  const weekly = P.type === 'week';
  const unit = unitWord(P); // الشهر / الأسبوع
  const left = daysLeftInPeriod(P);
  const incCh = pctChange(m.income, prev.income);
  // Spending is compared at the same point of the last period, not with the whole of it.
  const pc = pace(data);
  const spCh = pc.change;
  const spentPct = m.income ? Math.round((m.spent / m.income) * 100) : 0;
  const q4Pct = m.spent ? Math.round(((m.byPriority.find((x) => x.p === 4)?.amount ?? 0) / m.spent) * 100) : 0;
  const maxCat = m.byCategory[0]?.amount ?? 0;
  const name = weekly ? 'الأسبوع' : monthName(data.currentPeriod);
  const first = weekly ? 'أول أسبوع' : 'أول شهر';
  const leftText = left === 0 ? `آخر يوم في ${unit}` : left === 1 ? `باقي يوم على آخر ${unit}` : left === 2 ? `باقي يومين على آخر ${unit}` : `باقي ${left} ${left <= 10 ? 'أيام' : 'يوم'} على آخر ${unit}`;

  // What's really left to spend: money sitting in the needs and wants jars, whenever it came in.
  const spendable = data.buckets.filter((b) => !b.isSavings).reduce((t, b) => t + data.bucketStats(b).available, 0);

  const kpis = [
    { label: 'الرصيد الكلي', value: data.totalBalance, sub: walletsText(data.activeWallets.length), good: undefined as boolean | undefined },
    { label: `دخل ${name}`, value: m.income, sub: incCh === null ? first : `\u2066${incCh >= 0 ? '+' : '−'}${Math.abs(incCh)}%\u2069 عن ${unit} اللي فات`, good: incCh === null ? undefined : incCh >= 0 },
    { label: `مصروف ${name}`, value: m.spent, sub: spCh === null ? (pc.hasHistory ? `مفيش مصروف وقتها ${unit} اللي فات` : first) : spCh <= 0 ? `${pctText(Math.abs(spCh))} أقل من نفس الوقت ${unit} اللي فات` : `${pctText(spCh)} أكتر من نفس الوقت ${unit} اللي فات`, good: spCh === null ? undefined : spCh <= 0 },
    { label: 'متاح للصرف', value: spendable, sub: `في الأساسيات والرغبات · ${leftText}`, good: spendable < 0 ? false : undefined },
  ];

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <header className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-[28px] font-bold">أهلاً بيك، ده ملخص {weekly ? 'الأسبوع' : monthName(data.currentPeriod)}</h1>
          {weekly && <p className="text-soft text-sm">{periodLabel(data.currentPeriod, P)}</p>}
          <p className="text-mute">{m.income ? `صارف ${spentPct}% من دخلك ${unit} ده` : `سجّل أول دخل ${unit} ده عشان يتقسم على الجرار`}</p>
        </div>
        <div className="hidden md:flex gap-3">
          <Button onClick={() => openAdd({ mode: 'expense' })}><Icon name="plus" size={18} />سجّل مصروف</Button>
          <Button variant="primary" onClick={() => openAdd({ mode: 'income' })}><Icon name="plus" size={18} />سجّل دخل</Button>
        </div>
      </header>

      <JarAlerts data={data} go={go} />

      <section aria-label="أرقام الفترة" className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-3xl bg-panel border border-line p-4 md:p-5 flex flex-col gap-1.5">
            <div className="text-sm text-mute">{k.label}</div>
            <Money p={k.value} className="text-2xl md:text-3xl font-bold" />
            <div className={`text-xs md:text-[13px] ${k.good === true ? 'text-accent' : k.good === false ? 'text-danger' : 'text-mute'}`}>{k.sub}</div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <StreakCard data={data} />
        <PaceCard data={data} />
      </div>

      <Card title="الجرار" action={data.lastIncome && (
        <div className="flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-full bg-raise text-[13px] text-soft">
          <span>آخر دخل اتقسم: {data.lastIncome.source} <span className="num">{fmt(data.lastIncome.amount)}</span> ←</span>
          {data.buckets.map((b, i) => (
            <span key={b.id} className="inline-flex gap-2">{i > 0 && <span>·</span>}<span className="num" style={{ color: b.color }}>{fmt(data.lastIncomeSplit.find((a) => a.bucketId === b.id)?.amount ?? 0)}</span></span>
          ))}
        </div>
      )}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
          {data.buckets.map((b) => {
            const s = data.bucketStats(b);
            const used = s.spent + s.toGoals;
            const total = s.allocated + s.movedIn - s.movedOut;
            return (
              <button type="button" key={b.id} onClick={() => go('buckets')} className="text-right rounded-2xl bg-panel2 border border-line p-4 md:p-5 flex flex-col gap-3 hover:border-line2 cursor-pointer">
                <div className="flex justify-between items-center">
                  <span className="inline-flex items-center gap-2.5 font-semibold"><Dot color={b.color} size={12} />{b.name}</span>
                  <span className="flex items-center gap-1.5"><JarBadge data={data} bucket={b} /><span className="num text-[13px] text-mute px-2.5 py-0.5 rounded-full border border-line2">{b.percent}%</span></span>
                </div>
                <div className="flex items-baseline gap-1.5"><span className="text-[13px] text-mute">متاح</span><Money p={s.available} className={`text-2xl font-bold ${s.available < 0 ? 'text-danger' : ''}`} /></div>
                <Bar value={used} max={total} color={b.color} />
                <div className="flex justify-between text-[13px] text-mute">
                  <span>{b.isSavings ? 'اتحول للأهداف' : 'اتصرف'} <span className="num text-ink">{fmt(b.isSavings ? s.toGoals + s.spent : s.spent)}</span></span>
                  <span>من <span className="num">{fmt(total)}</span></span>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6">
        <Card title="فلوسك جاية منين ورايحة فين">
          {m.income === 0 && m.spent === 0 ? <Empty title={`لسه مفيش حركة ${unit} ده`} text="أول ما تسجل دخل أو مصروف هتلاقي التفاصيل هنا." /> : (
            <>
              <div className="flex flex-col gap-2.5">
                <div className="text-[13px] text-mute">جاية منين · <span className="num">{fmt(m.income)}</span></div>
                {m.income > 0 ? (
                  <div className="flex h-9 rounded-xl overflow-hidden gap-[3px]">
                    {m.bySource.map((s, i) => (
                      <div key={s.source} title={`${s.source}: ${fmt(s.amount)}`} className="flex items-center px-3 text-[13px] font-semibold text-bg min-w-0 overflow-hidden whitespace-nowrap"
                        style={{ flex: s.amount, background: ['#34D399', '#8BE9C1', '#BDF4DC', '#E0FAEE'][i % 4] }}>
                        {s.source} · <span className="num">{fmt(s.amount)}</span>
                      </div>
                    ))}
                  </div>
                ) : <div className="text-sm text-mute">مفيش دخل متسجل {unit} ده</div>}
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="text-[13px] text-mute">رايحة فين · <span className="num">{fmt(m.spent)}</span></div>
                {m.byCategory.slice(0, 7).map((c) => (
                  <div key={c.id} className="grid grid-cols-[96px_minmax(0,1fr)_76px] items-center gap-3 text-sm">
                    <span className="truncate">{c.category?.name ?? 'تصنيف محذوف'}</span>
                    <Bar value={c.amount} max={maxCat} color={data.bucketById.get(c.category?.bucketId ?? '')?.color ?? '#7C8AA0'} />
                    <span className="num text-left text-soft">{fmt(c.amount)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>

        <Card title="مصفوفة الأولويات" action={m.spent > 0 && <span className={`text-[13px] inline-flex items-center gap-1.5 ${q4Pct <= 10 ? 'text-accent' : 'text-danger'}`}>{q4Pct <= 10 ? <><Icon name="checkCircle" size={15} />{`اللي مش مهم تحت الـ${pctText(10)}`}</> : <><Icon name="alert" size={15} />{`اللي مش مهم ${pctText(q4Pct)}، الهدف أقل من ${pctText(10)}`}</>}</span>}>
          <div className="grid grid-cols-2 gap-3">
            {m.byPriority.map(({ p, amount }) => {
              const q = PRIORITIES[p];
              return (
                <div key={p} className="rounded-2xl p-4 flex flex-col gap-1.5 border" style={{ background: q.bg, borderColor: q.border }}>
                  <div className="font-semibold text-[15px]" style={{ color: q.color }}>{q.name}</div>
                  <div className="text-xs text-mute">{q.action}</div>
                  <div className="flex items-baseline justify-between mt-1.5">
                    <span className="num text-xl md:text-[22px] font-bold">{fmt(amount)}</span>
                    <span className="num text-sm text-soft">{m.spent ? Math.round((amount / m.spent) * 100) : 0}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6">
        <Card title={weekly ? 'الدخل والمصروف · آخر 8 أسابيع' : 'الدخل والمصروف · آخر 6 شهور'} action={
          <div className="flex gap-4 text-[13px] text-mute">
            <span className="inline-flex items-center gap-1.5"><Dot color="#34D399" />دخل</span>
            <span className="inline-flex items-center gap-1.5"><Dot color="#7C8AA0" />مصروف</span>
          </div>}>
          <MonthsChart data={data} />
        </Card>

        <Card title="الأهداف وقائمة الرغبات" action={<button type="button" onClick={() => go('goals')} className="text-sm text-mute hover:text-ink cursor-pointer">عرض الكل</button>}>
          {data.goals.filter((g) => !g.done).slice(0, 2).map((g) => {
            const saved = data.goalSaved(g);
            const pct = Math.min(100, Math.round((saved / g.target) * 100));
            return (
              <div key={g.id} className="flex flex-col gap-2">
                <div className="flex justify-between"><span className="font-semibold">{g.name}</span><span className="num text-soft">{fmt(saved)} / {fmt(g.target)}</span></div>
                <Bar value={saved} max={g.target} color="#34D399" height={8} />
                <div className="text-xs text-mute">{pct}%</div>
              </div>
            );
          })}
          {data.goals.length === 0 && <Empty title="مفيش أهداف لسه" text="حط هدف زي صندوق طوارئ أو جهاز جديد، وحوّش له من جرة الادخار." action={<Button onClick={() => go('goals')}>ضيف هدف</Button>} />}
          {data.waitingWishes.length > 0 && <>
            <div className="h-px bg-line" />
            <div className="text-[13px] text-mute">مستنية فترة التفكير (48 ساعة)</div>
            {data.waitingWishes.slice(0, 3).map((w) => {
              const hrs = Math.max(0, Math.ceil((w.coolUntil - Date.now()) / 3600000));
              return (
                <button type="button" key={w.id} onClick={() => go('goals')} className="text-right flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl bg-[#1F1719] border border-[#3A2326] cursor-pointer">
                  <span className="flex flex-col gap-0.5"><span className="font-semibold">{w.name}</span><span className="text-xs text-[#F3A1A1]">{hrs > 0 ? `باقي ${hrs} ساعة على فترة التفكير` : 'خلصت فترة التفكير. لسه عايزها؟'}</span></span>
                  <span className="num">{fmt(w.price)}</span>
                </button>
              );
            })}
          </>}
        </Card>
      </div>

      <Card title="آخر العمليات" action={<button type="button" onClick={() => go('activity')} className="text-sm text-mute hover:text-ink cursor-pointer">عرض الكل</button>}>
        {data.activity.length === 0 ? <Empty title="مفيش عمليات لسه" text="اضغط + وسجّل أول دخل أو مصروف." /> : (
          <div className="flex flex-col">{data.activity.slice(0, 6).map((r) => <ActivityRow key={r.kind + r.item.id} row={r} data={data} onEdit={openAdd} />)}</div>
        )}
      </Card>
    </div>
  );
}

function walletsText(n: number) {
  if (n === 1) return 'في محفظة واحدة';
  if (n === 2) return 'في محفظتين';
  return n <= 10 ? `في ${n} محافظ` : `في ${n} محفظة`;
}
