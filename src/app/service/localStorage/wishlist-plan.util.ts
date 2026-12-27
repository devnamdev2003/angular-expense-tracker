/**
 * Pure helper functions for the Wishlist "savings plan" feature.
 * No Angular / storage access here so they are easy to test.
 */

export type SavingType = 'deposit' | 'withdraw';

/** One money movement into (deposit) or out of (withdraw) a wish. */
export interface WishlistSaving {
    saving_id: string;
    /** Always a positive number; `type` says which direction it goes. */
    amount: number;
    type: SavingType;
    /** YYYY-MM-DD */
    date: string;
    note: string;
}

export interface MonthGroup {
    /** YYYY-MM */
    key: string;
    /** e.g. "December 2026" */
    label: string;
    /** deposits − withdrawals in this month */
    net: number;
    /** Newest first */
    entries: WishlistSaving[];
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

/** Net money saved: deposits minus withdrawals. */
export function netSaved(savings: WishlistSaving[] | undefined | null): number {
    if (!Array.isArray(savings)) return 0;
    return round2(savings.reduce((acc, s) => acc + (s.type === 'withdraw' ? -1 : 1) * Number(s.amount || 0), 0));
}

/** "2026-12-19" -> "2026-12" */
export function monthKey(date: string): string {
    return (date || '').slice(0, 7);
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2026-12" -> "December 2026" */
export function monthLabel(key: string): string {
    const [y, m] = (key || '').split('-').map(Number);
    if (!y || !m || m < 1 || m > 12) return key || '';
    return `${MONTH_NAMES[m - 1]} ${y}`;
}

/** Whole months from month key `a` to month key `b` (b - a). */
export function monthDiff(a: string, b: string): number {
    const [ay, am] = a.split('-').map(Number);
    const [by, bm] = b.split('-').map(Number);
    return (by * 12 + bm) - (ay * 12 + am);
}

/** Adds `n` months to a month key. */
export function addMonths(key: string, n: number): string {
    const [y, m] = key.split('-').map(Number);
    const total = y * 12 + (m - 1) + n;
    const ny = Math.floor(total / 12);
    const nm = (total % 12) + 1;
    return `${ny}-${String(nm).padStart(2, '0')}`;
}

/**
 * Number of months available to save, counting the current month and the target month.
 * Returns 0 when there is no target date or it is already in the past.
 */
export function monthsLeft(targetDate: string, today: string): number {
    if (!targetDate || !today || targetDate < today) return 0;
    return monthDiff(monthKey(today), monthKey(targetDate)) + 1;
}

/** Monthly amount needed to reach the price by the target date (rounded up). 0 when not applicable. */
export function suggestedMonthly(price: number, saved: number, targetDate: string, today: string): number {
    const remaining = Math.max(Number(price) - Number(saved), 0);
    if (remaining === 0) return 0;
    const months = monthsLeft(targetDate, today);
    if (months === 0) return 0;
    return Math.ceil(remaining / months);
}

/** How many more months it takes to finish at `plan` per month. null when it cannot be worked out. */
export function monthsToFinish(remaining: number, plan: number): number | null {
    if (remaining <= 0) return 0;
    if (!plan || plan <= 0) return null;
    return Math.ceil(remaining / plan);
}

/** Groups savings by month, newest month first, newest entry first (by date, then by when it was added). */
export function groupByMonth(savings: WishlistSaving[] | undefined | null): MonthGroup[] {
    if (!Array.isArray(savings)) return [];
    const map = new Map<string, WishlistSaving[]>();
    for (const s of savings) {
        const k = monthKey(s.date) || 'unknown';
        if (!map.has(k)) map.set(k, []);
        map.get(k)!.push(s);
    }
    return Array.from(map.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([key, entries]) => ({
            key,
            label: monthLabel(key),
            net: netSaved(entries),
            // Newest date first; for the same date the entry added last comes first
            entries: [...entries].sort((x, y) =>
                (y.date || '').localeCompare(x.date || '') || savings.indexOf(y) - savings.indexOf(x))
        }));
}
