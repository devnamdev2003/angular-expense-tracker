import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';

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

    /** Adds a new wishlist item (an id is generated). */
    add(data: Omit<Wishlist, 'wishlist_id'>): void {
        if (!this.isBrowser()) return;
        const all = this.getAll();
        all.push({
            ...data,
            wishlist_id: crypto.randomUUID(),
            price: Math.round(Number(data.price) * 100) / 100
        });
        this.storageService.updateWishlist(all);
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
                is_purchased: r.is_purchased === true,
                purchased_date: typeof r.purchased_date === 'string' ? r.purchased_date : ''
            });
        }
        return result;
    }
}
