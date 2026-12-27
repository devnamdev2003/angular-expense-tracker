import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { WishlistSaving, SavingType, netSaved } from './wishlist-plan.util';

export type { WishlistSaving, SavingType } from './wishlist-plan.util';

/** Priority levels a wishlist item can have. */
export type WishlistPriority = 'high' | 'medium' | 'low';

/**
 * Interface representing a single Wishlist item.
 */
export interface Wishlist {
    wishlist_id: string;
    name: string;
    price: number;
    priority: WishlistPriority;
    note: string;
    date_added: string;
    /** Optional date (YYYY-MM-DD) by which the user wants to achieve / buy this item */
    target_date: string;
    /** Amount the user plans to put aside each month (0 = no plan) */
    monthly_plan: number;
    /** Money put aside for this wish (deducted from the income balance) */
    savings: WishlistSaving[];
    is_purchased: boolean;
    purchased_date: string;
}

/**
 * Service for managing wishlist items stored in localStorage.
 *
 * Features:
 * - Add / update / delete wishlist items
 * - Mark an item as purchased (or undo it)
 * - Totals for pending and purchased items
 */
@Injectable({ providedIn: 'root' })
export class WishlistService {
    constructor(
        private storageService: StorageService
    ) { }

    private isBrowser(): boolean {
        return typeof window !== 'undefined'
            && typeof window.localStorage !== 'undefined';
    }

    /** Returns all wishlist items, newest first. */
    getAll(): Wishlist[] {
        if (!this.isBrowser()) return [];
        return (this.storageService.getAlWishlist() as Wishlist[]).sort((a, b) => {
            const dateA = new Date(a?.date_added || 0).getTime();
            const dateB = new Date(b?.date_added || 0).getTime();
            return (isNaN(dateB) ? 0 : dateB) - (isNaN(dateA) ? 0 : dateA);
        });
    }

    /** Adds a new wishlist item (an id is generated) and returns that id. */
    add(data: Omit<Wishlist, 'wishlist_id' | 'monthly_plan' | 'savings'> & Partial<Pick<Wishlist, 'monthly_plan' | 'savings'>>): string {
        if (!this.isBrowser()) return '';
        const all = this.getAll();
        const id = crypto.randomUUID();
        all.push({
            ...data,
            wishlist_id: id,
            price: Math.round(Number(data.price) * 100) / 100,
            monthly_plan: Math.max(Number(data.monthly_plan) || 0, 0),
            savings: data.savings ?? []
        });
        this.storageService.updateWishlist(all);
        return id;
    }

    /** Updates an existing wishlist item by id. */
    update(wishlist_id: string, newData: Partial<Wishlist>): void {
        if (!this.isBrowser()) return;
        const all = this.getAll().map(item =>
            item.wishlist_id === wishlist_id
                ? { ...item, ...newData, wishlist_id, price: Math.round(Number(newData.price ?? item.price) * 100) / 100 }
                : item
        );
        this.storageService.updateWishlist(all);
    }

    /** Deletes a wishlist item by id. */
    delete(wishlist_id: string): void {
        if (!this.isBrowser()) return;
        this.storageService.updateWishlist(
            this.getAll().filter(item => item.wishlist_id !== wishlist_id)
        );
    }

    /** Marks an item purchased / not purchased. */
    setPurchased(wishlist_id: string, purchased: boolean, date: string = ''): void {
        this.update(wishlist_id, {
            is_purchased: purchased,
            purchased_date: purchased ? date : ''
        });
    }

    /** Returns one wish by id (or undefined). */
    getById(wishlist_id: string): Wishlist | undefined {
        return this.getAll().find(i => i.wishlist_id === wishlist_id);
    }

    /** Net amount saved for one wish (deposits − withdrawals). */
    getSaved(item: Wishlist | undefined | null): number {
        return item ? netSaved(item.savings) : 0;
    }

    /**
     * Net amount saved across ALL wishes (also bought ones).
     * This is the amount that is deducted from the income balance.
     */
    getTotalSaved(): number {
        return Math.round(this.getAll().reduce((acc, i) => acc + netSaved(i.savings), 0) * 100) / 100;
    }

    /** Sets the monthly plan of a wish (0 clears it). */
    setMonthlyPlan(wishlist_id: string, plan: number): void {
        this.update(wishlist_id, { monthly_plan: Math.max(Math.round(Number(plan) * 100) / 100 || 0, 0) });
    }

    /** Adds a deposit / withdrawal to a wish. Validation is done by the caller. */
    addSaving(wishlist_id: string, data: { amount: number; type: SavingType; date: string; note: string }): void {
        const item = this.getById(wishlist_id);
        if (!item) return;
        const entry: WishlistSaving = {
            saving_id: crypto.randomUUID(),
            amount: Math.round(Number(data.amount) * 100) / 100,
            type: data.type,
            date: data.date,
            note: (data.note || '').trim()
        };
        this.update(wishlist_id, { savings: [...(item.savings || []), entry] });
    }

    /**
     * Changes the amount / date / note of an existing saving entry (its type stays the same).
     * Returns false when the change is not allowed (the wish would go below zero).
     */
    updateSaving(wishlist_id: string, saving_id: string, data: { amount: number; date: string; note: string }): boolean {
        const item = this.getById(wishlist_id);
        const entry = item?.savings.find(s => s.saving_id === saving_id);
        if (!item || !entry) return false;
        const updated: WishlistSaving = {
            ...entry,
            amount: Math.round(Number(data.amount) * 100) / 100,
            date: data.date,
            note: (data.note || '').trim()
        };
        if (!(updated.amount > 0)) return false;
        const list = item.savings.map(s => s.saving_id === saving_id ? updated : s);
        if (netSaved(list) < 0) return false;
        this.update(wishlist_id, { savings: list });
        return true;
    }

    /**
     * Checks whether a saving entry can be removed.
     * Removing a deposit must not push the wish below zero (that would create money from nothing).
     */
    canDeleteSaving(wishlist_id: string, saving_id: string): { ok: boolean; reason?: string } {
        const item = this.getById(wishlist_id);
        const entry = item?.savings.find(s => s.saving_id === saving_id);
        if (!item || !entry) return { ok: false, reason: 'Entry not found.' };
        const after = netSaved(item.savings.filter(s => s.saving_id !== saving_id));
        if (after < 0) return { ok: false, reason: 'Remove the later withdrawals first — this wish would go below zero.' };
        return { ok: true };
    }

    /** Deletes a saving entry (returns false if it is not allowed). */
    deleteSaving(wishlist_id: string, saving_id: string): boolean {
        if (!this.canDeleteSaving(wishlist_id, saving_id).ok) return false;
        const item = this.getById(wishlist_id)!;
        this.update(wishlist_id, { savings: item.savings.filter(s => s.saving_id !== saving_id) });
        return true;
    }

    /** Total price of items that are still on the wishlist. */
    getTotalPending(): number {
        return this.getAll()
            .filter(i => !i.is_purchased)
            .reduce((acc, i) => acc + Number(i.price || 0), 0);
    }

    /** Total price of items already purchased. */
    getTotalPurchased(): number {
        return this.getAll()
            .filter(i => i.is_purchased)
            .reduce((acc, i) => acc + Number(i.price || 0), 0);
    }

    /**
     * Replaces the whole wishlist (used by restore / import).
     *
     * Accepts missing / malformed input (for example a backup made before the
     * wishlist existed, or items that only contain an id) and fills in defaults,
     * so a bad file can never corrupt localStorage.
     */
    updateAllWishlist(wishlist: Wishlist[] | null | undefined): void {
        if (!this.isBrowser()) return;
        this.storageService.updateWishlist(this.normalize(wishlist));
    }

    /** Cleans the savings list of one wish (invalid entries are dropped). */
    private normalizeSavings(raw: unknown): WishlistSaving[] {
        if (!Array.isArray(raw)) return [];
        const seen = new Set<string>();
        const out: WishlistSaving[] = [];
        for (const e of raw) {
            if (!e || typeof e !== 'object') continue;
            const r = e as Partial<WishlistSaving>;
            const amount = Number(r.amount);
            if (!isFinite(amount) || amount <= 0) continue;
            let id = typeof r.saving_id === 'string' && r.saving_id ? r.saving_id : crypto.randomUUID();
            if (seen.has(id)) id = crypto.randomUUID();
            seen.add(id);
            out.push({
                saving_id: id,
                amount: Math.round(amount * 100) / 100,
                type: r.type === 'withdraw' ? 'withdraw' : 'deposit',
                date: typeof r.date === 'string' ? r.date : '',
                note: typeof r.note === 'string' ? r.note : ''
            });
        }
        // A wish can never hold negative money: drop the whole list if it would
        return netSaved(out) < 0 ? [] : out;
    }

    /** Turns raw / partial data into a clean Wishlist[] (invalid entries are dropped). */
    private normalize(raw: unknown): Wishlist[] {
        if (!Array.isArray(raw)) return [];
        const priorities: WishlistPriority[] = ['high', 'medium', 'low'];
        const seen = new Set<string>();
        const result: Wishlist[] = [];

        for (const item of raw) {
            if (!item || typeof item !== 'object') continue;
            const r = item as Partial<Wishlist>;
            let id = typeof r.wishlist_id === 'string' && r.wishlist_id ? r.wishlist_id : crypto.randomUUID();
            if (seen.has(id)) id = crypto.randomUUID();
            seen.add(id);

            const price = Number(r.price);
            result.push({
                wishlist_id: id,
                name: typeof r.name === 'string' ? r.name : '',
                price: isFinite(price) && price > 0 ? Math.round(price * 100) / 100 : 0,
                priority: priorities.includes(r.priority as WishlistPriority) ? (r.priority as WishlistPriority) : 'medium',
                note: typeof r.note === 'string' ? r.note : '',
                date_added: typeof r.date_added === 'string' ? r.date_added : '',
                target_date: typeof r.target_date === 'string' ? r.target_date : '',
                monthly_plan: isFinite(Number(r.monthly_plan)) && Number(r.monthly_plan) > 0 ? Math.round(Number(r.monthly_plan) * 100) / 100 : 0,
                savings: this.normalizeSavings(r.savings),
                is_purchased: r.is_purchased === true,
                purchased_date: typeof r.purchased_date === 'string' ? r.purchased_date : ''
            });
        }
        return result;
    }
}
