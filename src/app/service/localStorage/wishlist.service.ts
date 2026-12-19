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
    link: string;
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

    /** Replaces the whole wishlist (used by restore / import). */
    updateAllWishlist(wishlist: Wishlist[]): void {
        if (!this.isBrowser()) return;
        this.storageService.updateWishlist(wishlist);
    }
}
