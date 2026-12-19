import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';

export interface Wishlist {
    wishlist_id: string
}

@Injectable({ providedIn: 'root' })
export class WishlistService {
    constructor(
        private storageService: StorageService
    ) { }


    private isBrowser(): boolean {
        return typeof window !== 'undefined'
            && typeof window.localStorage !== 'undefined';
    }

    getAll(): Wishlist[] {
        if (!this.isBrowser()) return [];
        return this.storageService.getAlWishlist();
    }

    updateAllWishlist(wishlist: Wishlist[]): void {
        if (!this.isBrowser()) return;
        this.storageService.updateWishlist(wishlist);
    }
}