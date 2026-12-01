import { db, TABLES, type Bucket, type Category, type Expense, type Income, type Priority, type Wallet, type WalletType } from './db';
import { allocate, todayISO } from './money';

export type PresetId = 'thirds' | '503020' | '702010';

export const PRESETS: Record<PresetId, { name: string; desc: string; needs: number; savings: number; wants: number }> = {
  thirds: { name: 'التلت التلتة', desc: 'تلت للأساسيات، تلت للادخار، وتلت للحياة', needs: 33, savings: 34, wants: 33 },
  '503020': { name: '50 / 30 / 20', desc: 'نص للأساسيات، 30% للحياة، 20% ادخار', needs: 50, savings: 20, wants: 30 },
  '702010': { name: '70 / 20 / 10', desc: 'للدخل المحدود: 70% أساسيات', needs: 70, savings: 10, wants: 20 },
};

export function presetBuckets(p: { needs: number; savings: number; wants: number }): Bucket[] {
  return [
    { id: 'needs', name: 'الأساسيات', percent: p.needs, color: '#6C9BFF', order: 0 },
    { id: 'savings', name: 'الادخار والاستثمار', percent: p.savings, color: '#34D399', order: 1, isSavings: true },
    { id: 'wants', name: 'الحياة والرغبات', percent: p.wants, color: '#F5B84A', order: 2 },
  ];
}

const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: 'إيجار', bucketId: 'needs', priority: 1 },
  { name: 'أكل وبقالة', bucketId: 'needs', priority: 1 },
  { name: 'فواتير ونت', bucketId: 'needs', priority: 1 },
  { name: 'مواصلات', bucketId: 'needs', priority: 1 },
  { name: 'علاج', bucketId: 'needs', priority: 1 },
  { name: 'أقساط', bucketId: 'needs', priority: 1 },
  { name: 'خروجات', bucketId: 'wants', priority: 3 },
  { name: 'توصيل أكل', bucketId: 'wants', priority: 3 },
  { name: 'لبس', bucketId: 'wants', priority: 2 },
  { name: 'اشتراكات', bucketId: 'wants', priority: 3 },
  { name: 'هدايا', bucketId: 'wants', priority: 2 },
  { name: 'تعليم', bucketId: 'wants', priority: 2 },
  { name: 'ترفيه وتسوق', bucketId: 'wants', priority: 4 },
  { name: 'استثمار', bucketId: 'savings', priority: 2 },
  { name: 'طوارئ', bucketId: 'savings', priority: 1 },
];

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const s = await db.settings.get(key);
  return (s?.value as T) ?? fallback;
}
export const setSetting = (key: string, value: unknown) => db.settings.put({ key, value });

export async function finishOnboarding(opts: {
  wallets: { name: string; type: WalletType; opening: number }[];
  split: { needs: number; savings: number; wants: number };
  presetId: PresetId | 'custom';
  splitOpening: boolean;
}) {
  await db.transaction('rw', db.tables, async () => {
    await db.buckets.bulkPut(presetBuckets(opts.split));
    if ((await db.categories.count()) === 0) await db.categories.bulkAdd(DEFAULT_CATEGORIES as Category[]);
    for (const w of opts.wallets) {
      const id = await db.wallets.add({ name: w.name, type: w.type, opening: opts.splitOpening ? 0 : w.opening });
      if (opts.splitOpening && w.opening > 0) {
        await addIncomeRaw({ amount: w.opening, source: 'رصيد البداية', walletId: id, date: todayISO(), kind: 'opening' });
      }
    }
    await setSetting('preset', opts.presetId);
    await setSetting('onboarded', true);
  });
}

async function addIncomeRaw(i: Omit<Income, 'id' | 'createdAt'>) {
  const buckets = await db.buckets.orderBy('order').toArray();
  const id = await db.incomes.add({ ...i, createdAt: Date.now() });
  const parts = allocate(i.amount, buckets);
  await db.allocations.bulkAdd(parts.map((p) => ({ incomeId: id, bucketId: p.bucketId, amount: p.amount, date: i.date })));
  return { id, parts };
}

export async function saveIncome(i: Omit<Income, 'id' | 'createdAt' | 'kind'>, editId?: number) {
  return db.transaction('rw', db.incomes, db.allocations, db.buckets, async () => {
    if (editId) {
      await db.incomes.delete(editId);
      await db.allocations.where('incomeId').equals(editId).delete();
    }
    return addIncomeRaw({ ...i, kind: 'normal' });
  });
}

export async function saveExpense(
  e: Omit<Expense, 'id' | 'createdAt'>,
  editId?: number,
  cover?: { fromBucket: string; amount: number; kind: 'cover' | 'loan' },
) {
  await db.transaction('rw', db.expenses, db.moves, async () => {
    if (editId) await db.expenses.update(editId, e);
    else await db.expenses.add({ ...e, createdAt: Date.now() });
    if (cover && cover.amount > 0) {
      await db.moves.add({ fromBucket: cover.fromBucket, toBucket: e.bucketId, amount: cover.amount, date: e.date, kind: cover.kind, createdAt: Date.now() });
    }
  });
}

export const deleteExpense = (id: number) => db.expenses.delete(id);
export const deleteIncome = (id: number) =>
  db.transaction('rw', db.incomes, db.allocations, async () => {
    await db.incomes.delete(id);
    await db.allocations.where('incomeId').equals(id).delete();
  });
export const deleteTransfer = (id: number) => db.transfers.delete(id);

export const saveTransfer = (fromWallet: number, toWallet: number, amount: number, fee: number, date: string, note?: string) =>
  db.transfers.add({ fromWallet, toWallet, amount, fee, date, note, createdAt: Date.now() });

export const moveBetweenBuckets = (fromBucket: string, toBucket: string, amount: number, kind: 'repay' | 'sweep' | 'cover') =>
  db.moves.add({ fromBucket, toBucket, amount, date: todayISO(), kind, createdAt: Date.now() });

export const addGoal = (name: string, target: number, deadline?: string) => db.goals.add({ name, target, deadline, createdAt: Date.now() });
export const depositToGoal = (goalId: number, amount: number) => db.deposits.add({ goalId, amount, date: todayISO(), createdAt: Date.now() });
export const deleteGoal = (id: number) =>
  db.transaction('rw', db.goals, db.deposits, async () => {
    await db.goals.delete(id);
    await db.deposits.where('goalId').equals(id).delete();
  });

export const COOL_MS = 48 * 3600 * 1000;
export const addWish = (name: string, price: number, categoryId?: number) =>
  db.wishes.add({ name, price, categoryId, addedAt: Date.now(), coolUntil: Date.now() + COOL_MS, status: 'waiting' });
export const resolveWish = (id: number, status: 'bought' | 'cancelled') => db.wishes.update(id, { status, resolvedAt: Date.now() });
export const deleteWish = (id: number) => db.wishes.delete(id);

export const saveWallet = (w: Wallet) => (w.id ? db.wallets.put(w) : db.wallets.add(w));

/**
 * Fix a wallet whose balance in the app doesn't match reality. The difference is
 * applied to the wallet's starting balance. If the starting balance was split across
 * the buckets, it is re-split at the corrected amount.
 */
export async function correctWalletBalance(walletId: number, target: number, current: number) {
  const diff = target - current;
  if (!diff) return;
  await db.transaction('rw', db.wallets, db.incomes, db.allocations, db.buckets, async () => {
    const w = await db.wallets.get(walletId);
    if (!w) return;
    const opening = (await db.incomes.where('walletId').equals(walletId).toArray()).filter((i) => i.kind === 'opening');
    if (opening.length === 0) {
      await db.wallets.update(walletId, { opening: w.opening + diff });
      return;
    }
    const total = opening.reduce((s, i) => s + i.amount, 0) + diff;
    for (const i of opening) {
      await db.incomes.delete(i.id!);
      await db.allocations.where('incomeId').equals(i.id!).delete();
    }
    if (total > 0) await addIncomeRaw({ amount: total, source: 'رصيد البداية', walletId, date: opening[0].date, kind: 'opening' });
    else if (total < 0) await db.wallets.update(walletId, { opening: w.opening + total });
  });
}
export const saveCategory = (c: Category) => (c.id ? db.categories.put(c) : db.categories.add(c));

export async function updateSplit(split: { needs: number; savings: number; wants: number }, presetId: PresetId | 'custom') {
  await db.transaction('rw', db.buckets, db.settings, async () => {
    await db.buckets.update('needs', { percent: split.needs });
    await db.buckets.update('savings', { percent: split.savings });
    await db.buckets.update('wants', { percent: split.wants });
    await setSetting('preset', presetId);
  });
}

export async function exportBackup() {
  const data: Record<string, unknown[]> = {};
  for (const t of TABLES) data[t] = await db.table(t).toArray();
  return JSON.stringify({ app: 'mizan', version: 1, exportedAt: new Date().toISOString(), data });
}

export async function importBackup(json: string) {
  let parsed;
  try { parsed = JSON.parse(json); } catch { throw new Error('الملف ده مش نسخة احتياطية من ميزان'); }
  if (parsed?.app !== 'mizan' || !parsed.data) throw new Error('الملف ده مش نسخة احتياطية من ميزان');
  await db.transaction('rw', db.tables, async () => {
    for (const t of TABLES) {
      await db.table(t).clear();
      const rows = parsed.data[t];
      if (Array.isArray(rows) && rows.length) await db.table(t).bulkAdd(rows);
    }
  });
}

export async function resetAll() {
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) await t.clear();
  });
}

export async function hashPin(pin: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mizan:' + pin));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export type { Priority };
