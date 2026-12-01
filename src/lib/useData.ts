'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
import { db, type Bucket, type Category, type Expense, type Goal, type Income, type Priority, type Wallet, type Wish } from './db';
import { currentMonth, monthKey, shiftMonth } from './money';

const sum = (xs: { amount: number }[]) => xs.reduce((s, x) => s + x.amount, 0);

export function useData() {
  const raw = useLiveQuery(async () => {
    const [wallets, buckets, incomes, allocations, expenses, categories, transfers, moves, goals, deposits, wishes, settings] = await Promise.all([
      db.wallets.toArray(), db.buckets.orderBy('order').toArray(), db.incomes.toArray(), db.allocations.toArray(),
      db.expenses.toArray(), db.categories.toArray(), db.transfers.toArray(), db.moves.toArray(), db.goals.toArray(),
      db.deposits.toArray(), db.wishes.toArray(), db.settings.toArray(),
    ]);
    return { wallets, buckets, incomes, allocations, expenses, categories, transfers, moves, goals, deposits, wishes, settings };
  }, []);

  return useMemo(() => {
    if (!raw) return null;
    const { wallets, buckets, incomes, allocations, expenses, categories, transfers, moves, goals, deposits, wishes, settings } = raw;
    const setting = Object.fromEntries(settings.map((s) => [s.key, s.value])) as Record<string, unknown>;
    const catById = new Map(categories.map((c) => [c.id!, c]));
    const walletById = new Map(wallets.map((w) => [w.id!, w]));
    const bucketById = new Map(buckets.map((b) => [b.id, b]));

    const walletBalance = (w: Wallet) =>
      w.opening +
      sum(incomes.filter((i) => i.walletId === w.id)) -
      sum(expenses.filter((e) => e.walletId === w.id)) -
      transfers.filter((t) => t.fromWallet === w.id).reduce((s, t) => s + t.amount + t.fee, 0) +
      sum(transfers.filter((t) => t.toWallet === w.id));

    const bucketStats = (b: Bucket) => {
      const allocated = sum(allocations.filter((a) => a.bucketId === b.id));
      const spent = sum(expenses.filter((e) => e.bucketId === b.id));
      const toGoals = b.isSavings ? sum(deposits) : 0;
      const movedIn = sum(moves.filter((m) => m.toBucket === b.id));
      const movedOut = sum(moves.filter((m) => m.fromBucket === b.id));
      const available = allocated - spent - toGoals + movedIn - movedOut;
      return { allocated, spent, toGoals, movedIn, movedOut, available };
    };

    const monthStats = (key: string) => {
      const inc = incomes.filter((i) => i.kind !== 'opening' && monthKey(i.date) === key);
      const exp = expenses.filter((e) => monthKey(e.date) === key);
      const byBucket = buckets.map((b) => {
        const allocated = sum(allocations.filter((a) => a.bucketId === b.id && monthKey(a.date) === key && incomes.find((i) => i.id === a.incomeId)?.kind !== 'opening'));
        const spent = sum(exp.filter((e) => e.bucketId === b.id)) + (b.isSavings ? sum(deposits.filter((d) => monthKey(d.date) === key)) : 0);
        return { bucket: b, allocated, spent };
      });
      const byCategory = new Map<number, number>();
      for (const e of exp) byCategory.set(e.categoryId, (byCategory.get(e.categoryId) ?? 0) + e.amount);
      const bySource = new Map<string, number>();
      for (const i of inc) bySource.set(i.source, (bySource.get(i.source) ?? 0) + i.amount);
      const byPriority = ([1, 2, 3, 4] as Priority[]).map((p) => ({ p, amount: sum(exp.filter((e) => e.priority === p)) }));
      return {
        income: sum(inc), spent: sum(exp), incomes: inc, expenses: exp, byBucket, byPriority,
        byCategory: [...byCategory.entries()].map(([id, amount]) => ({ category: catById.get(id), amount })).sort((a, b) => b.amount - a.amount),
        bySource: [...bySource.entries()].map(([source, amount]) => ({ source, amount })).sort((a, b) => b.amount - a.amount),
      };
    };

    const goalSaved = (g: Goal) => sum(deposits.filter((d) => d.goalId === g.id));

    const loans = sum(moves.filter((m) => m.kind === 'loan')) - sum(moves.filter((m) => m.kind === 'repay'));

    const lastIncome = [...incomes].filter((i) => i.kind !== 'opening').sort((a, b) => b.createdAt - a.createdAt)[0];
    const lastIncomeSplit = lastIncome ? allocations.filter((a) => a.incomeId === lastIncome.id) : [];

    type Row = { kind: 'income'; item: Income; date: string; ts: number } | { kind: 'expense'; item: Expense; date: string; ts: number } | { kind: 'transfer'; item: (typeof transfers)[number]; date: string; ts: number };
    const activity: Row[] = [
      ...incomes.map((i) => ({ kind: 'income' as const, item: i, date: i.date, ts: i.createdAt })),
      ...expenses.map((e) => ({ kind: 'expense' as const, item: e, date: e.date, ts: e.createdAt })),
      ...transfers.map((t) => ({ kind: 'transfer' as const, item: t, date: t.date, ts: t.createdAt })),
    ].sort((a, b) => (a.date === b.date ? b.ts - a.ts : a.date < b.date ? 1 : -1));

    const cm = currentMonth();
    return {
      ...raw, setting, catById, walletById, bucketById,
      activeWallets: wallets.filter((w) => !w.archived),
      activeCategories: categories.filter((c) => !c.archived),
      walletBalance, bucketStats, monthStats, goalSaved, loans, lastIncome, lastIncomeSplit, activity,
      totalBalance: wallets.reduce((s, w) => s + walletBalance(w), 0),
      thisMonth: monthStats(cm), prevMonth: monthStats(shiftMonth(cm, -1)), currentMonth: cm,
      waitingWishes: wishes.filter((w) => w.status === 'waiting').sort((a, b) => a.coolUntil - b.coolUntil),
      savedByWishlist: sum(wishes.filter((w) => w.status === 'cancelled').map((w) => ({ amount: w.price }))),
    };
  }, [raw]);
}

export type Data = NonNullable<ReturnType<typeof useData>>;
export type { Category, Wish };
