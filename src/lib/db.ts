import Dexie, { type Table } from 'dexie';

/** All money values are stored as integer piasters (1 EGP = 100). */

export type Priority = 1 | 2 | 3 | 4;
export type WalletType = 'cash' | 'bank' | 'mobile' | 'other';

export interface Wallet { id?: number; name: string; type: WalletType; opening: number; archived?: boolean }
export interface Bucket { id: string; name: string; percent: number; color: string; order: number; isSavings?: boolean }
export interface Income { id?: number; amount: number; source: string; walletId: number; date: string; note?: string; kind: 'normal' | 'opening'; createdAt: number }
export interface Allocation { id?: number; incomeId: number; bucketId: string; amount: number; date: string }
export interface Expense { id?: number; amount: number; categoryId: number; bucketId: string; walletId: number; priority: Priority; note?: string; date: string; createdAt: number }
export interface Category { id?: number; name: string; bucketId: string; priority: Priority; archived?: boolean }
export interface Transfer { id?: number; fromWallet: number; toWallet: number; amount: number; fee: number; date: string; note?: string; createdAt: number }
export interface BucketMove { id?: number; fromBucket: string; toBucket: string; amount: number; date: string; kind: 'cover' | 'loan' | 'repay' | 'sweep'; createdAt: number }
export interface Goal { id?: number; name: string; target: number; deadline?: string; createdAt: number; done?: boolean }
export interface GoalDeposit { id?: number; goalId: number; amount: number; date: string; createdAt: number }
export interface Wish { id?: number; name: string; price: number; categoryId?: number; addedAt: number; coolUntil: number; status: 'waiting' | 'bought' | 'cancelled'; resolvedAt?: number }
export interface Setting { key: string; value: unknown }

export class MizanDB extends Dexie {
  wallets!: Table<Wallet, number>;
  buckets!: Table<Bucket, string>;
  incomes!: Table<Income, number>;
  allocations!: Table<Allocation, number>;
  expenses!: Table<Expense, number>;
  categories!: Table<Category, number>;
  transfers!: Table<Transfer, number>;
  moves!: Table<BucketMove, number>;
  goals!: Table<Goal, number>;
  deposits!: Table<GoalDeposit, number>;
  wishes!: Table<Wish, number>;
  settings!: Table<Setting, string>;

  constructor() {
    super('mizan');
    this.version(1).stores({
      wallets: '++id',
      buckets: 'id, order',
      incomes: '++id, date, walletId',
      allocations: '++id, incomeId, bucketId, date',
      expenses: '++id, date, bucketId, categoryId, walletId, priority',
      categories: '++id, bucketId',
      transfers: '++id, date',
      moves: '++id, date',
      goals: '++id',
      deposits: '++id, goalId, date',
      wishes: '++id, status',
      settings: 'key',
    });
  }
}

export const db = new MizanDB();

export const TABLES = ['wallets', 'buckets', 'incomes', 'allocations', 'expenses', 'categories', 'transfers', 'moves', 'goals', 'deposits', 'wishes', 'settings'] as const;
