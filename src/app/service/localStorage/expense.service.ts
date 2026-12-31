import { Injectable } from '@angular/core';
import { Category } from './category.service';
import { StorageService } from './storage.service';

/**
 * Interface representing an expense entry.
 */
export interface Expense {
  /** Unique identifier */
  expense_id: string;

  /** Expense amount */
  amount: number;

  /** Category ID associated with this expense */
  category_id: string;

  /** Date of the expense in YYYY-MM-DD format */
  date: string;

  /** Time of the expense in HH:MM:SS format */
  time: string;

  /** Optional note about the expense */
  note?: string;

  /** Only on expenses saved before payment sources existed */
  payment_mode?: string;

  /** Linked payment source, or null */
  payment_source_id: string | null;

  /** True once the amount was taken from the source, so it can be given back */
  source_deducted?: boolean;

  /** Source name (looked up on read) */
  payment_source_name?: string;

  /** Optional location of the expense */
  location?: string;

  /** Indicates if this is extra spending */
  isExtraSpending?: boolean;

  /** Category name (not part of stored table) */
  category_name: string;

  /** Category icon (not part of stored table) */
  category_icon: string;

  /** Category color (not part of stored table) */
  category_color: string;
}

/**
 * Service for managing expenses stored in localStorage.
 *
 * Features:
 * - Add, update, delete, and retrieve expenses.
 * - Automatically attaches category metadata to each expense.
 * - Supports searching expenses by date range.
 */
@Injectable({ providedIn: 'root' })
export class ExpenseService {

  /**
   * Creates an instance of ExpenseService.
   *
   * @param storageService Service for interacting with localStorage.
   */
  constructor(private storageService: StorageService) { }

  /**
   * Checks if the environment supports localStorage.
   *
   * @returns True if running in a browser with localStorage.
   */
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  /**
   * Retrieves all expenses from localStorage with category metadata attached.
   *
   * @returns Array of formatted {@link Expense} sorted by date (newest first).
   */
  getAll(): Expense[] {
    if (!this.isBrowser()) return [];
    const raw: any[] = this.storageService.getAllExpenses();
    // One-time migration: add an empty payment source, keep the old payment_mode as it is
    const old = raw.some(e => e.payment_source_id === undefined);
    const expenses: Expense[] = raw.map(e => ({ ...e, payment_source_id: e.payment_source_id || null }));
    if (old) localStorage.setItem(this.storageService.getExpenseKey(), JSON.stringify(expenses));
    const sources: any[] = this.storageService.getUser()?.['bank_accounts'] || [];
    const categories: Category[] = this.storageService.getAllCategories();
    const formattedExpense = expenses.map(item => ({
      ...item,
      amount: Math.round(item.amount * 100) / 100,
    }));
    return formattedExpense
      .map(e => {
        const cat = categories.find(c => c.category_id === e.category_id);
        return {
          ...e,
          payment_source_name: sources.find(s => s.id === e.payment_source_id)?.bank_name || (e as any).payment_mode || '',
          category_name: cat?.name || '',
          category_icon: cat?.icon || '',
          category_color: cat?.color || ''
        };
      })
      .sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateB.getTime() - dateA.getTime();
      });
  }

  /** Adds `delta` to a source's balance. Returns false if there is no such source. */
  private adjustSource(id: string | null, delta: number): boolean {
    const user: any = this.storageService.getUser();
    const source = user?.bank_accounts?.find((s: any) => s.id === id);
    if (!source) return false;
    source.balance = Math.round((Number(source.balance) + delta) * 100) / 100;
    source.updated_at = new Date().toISOString();
    localStorage.setItem(this.storageService.getUserKey(), JSON.stringify(user));
    return true;
  }

  /**
   * Adds a new expense to localStorage.
   *
   * @param data Expense data excluding `expense_id`.
   */
  add(data: Omit<Expense, 'expense_id'>): void {
    if (!this.isBrowser()) return;
    const all: Expense[] = this.getAll();
    const expense_id = crypto.randomUUID();
    const amount = Math.round(data.amount * 100) / 100;
    const source_deducted = this.adjustSource(data.payment_source_id, -amount);
    all.push({ ...data, expense_id, amount, source_deducted });
    localStorage.setItem(this.storageService.getExpenseKey(), JSON.stringify(all));
  }

  /**
   * Updates an existing expense by ID.
   *
   * @param expense_id The ID of the expense to update.
   * @param newData Partial data to update the expense with.
   */
  update(expense_id: string, newData: Partial<Expense>): void {
    if (!this.isBrowser()) return;
    let all: Expense[] = this.getAll();
    all = all.map(item => {
      if (item.expense_id !== expense_id) return item;
      const next = { ...item, ...newData };
      // Older expenses that were never deducted stay that way unless their source changes
      const apply = item.source_deducted || item.payment_source_id !== next.payment_source_id;
      if (item.source_deducted) this.adjustSource(item.payment_source_id, item.amount);
      next.source_deducted = !!apply && this.adjustSource(next.payment_source_id, -Number(next.amount));
      return next;
    });
    all = all.map(item => ({ ...item, amount: Math.round(item.amount * 100) / 100 }));
    localStorage.setItem(this.storageService.getExpenseKey(), JSON.stringify(all));
  }

  /**
   * Retrieves a single expense by its ID.
   *
   * @param expense_id The ID of the expense to retrieve.
   * @returns The expense object or null if not found.
   */
  getByExpenseId(expense_id: string): Expense | null {
    if (!this.isBrowser()) return null;
    return this.getAll().find(item => item.expense_id === expense_id) || null;
  }

  /**
   * Deletes an expense by its ID.
   *
   * @param expense_id The ID of the expense to delete.
   */
  delete(expense_id: string): void {
    if (!this.isBrowser()) return;
    let all: Expense[] = this.getAll();
    const removed = all.find(item => item.expense_id === expense_id);
    if (removed?.source_deducted) this.adjustSource(removed.payment_source_id, removed.amount);
    all = all.filter(item => item.expense_id !== expense_id);
    localStorage.setItem(this.storageService.getExpenseKey(), JSON.stringify(all));
  }

  /**
   * Searches expenses within a date range.
   *
   * @param fromDate Start date in YYYY-MM-DD format.
   * @param toDate End date in YYYY-MM-DD format.
   * @returns Array of expenses within the specified date range.
   */
  searchByDateRange(fromDate: string, toDate: string): Expense[] {
    if (!this.isBrowser()) return [];
    const all: Expense[] = this.getAll();
    const from = new Date(fromDate);
    const to = new Date(toDate);

    return all.filter(item => {
      const itemDate = new Date(item.date);
      itemDate.setHours(0, 0, 0, 0);
      from.setHours(0, 0, 0, 0);
      to.setHours(23, 59, 59, 999);
      return itemDate >= from && itemDate <= to;
    });
  }

  /**
   * Bulk-adds expense records into localStorage.
   *
   * 🔹 Behavior:
   * - Generates a new unique `expense_id` for each expense
   * - Rounds the amount to 2 decimal places
   * - Appends imported expenses to existing stored expenses
   *
   * @param data List of expense objects without `expense_id`
   */
  addBulk(data: Omit<Expense, 'expense_id'>[]): void {
    if (!this.isBrowser()) return;

    const all: Expense[] = this.getAll() ?? [];

    const imported: Expense[] = data.map(exp => ({
      ...exp,
      expense_id: crypto.randomUUID(),
      amount: Math.round(exp.amount * 100) / 100,
    }));

    localStorage.setItem(
      this.storageService.getExpenseKey(),
      JSON.stringify([...all, ...imported])
    );
  }
}
